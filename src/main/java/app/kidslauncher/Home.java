package app.kidslauncher;

import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.graphics.*;
import android.os.*;
import android.text.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import org.json.JSONObject;
import java.io.*;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;

public final class Home extends Activity {
    private static final int INK=0xff203658, BLUE=0xff22578c, MINT=0xffd5f5e8, SKY=0xffeff7fc;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private Store store;
    private Pin pin;
    private Kiosk kiosk;
    private FrameLayout root;
    private LinearLayout list;
    private WebView web;
    private boolean resumed, parent, sleeping, maintenance, pendingLaunch, pinScreen, arcade;
    /** True while this screen is in front. Watch trusts this over the usage log, which runs a little behind. */
    static boolean visible;
    /** menu: "Mijn apps" is on screen. wantApps: open that menu next. appOver: the last app closed because its time was up. */
    private boolean menu, wantApps, appOver;
    /** Until then, coming back from an Android settings page reopens the setup steps without asking the code again. */
    private long setupUntil;
    private int webVersion;
    private String mode="",lastReason;
    private Dialog dialog;
    private final Runnable timeout=()->{if(resumed)child();};

    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        store=new Store(this);
        pin=new Pin(store.p);
        kiosk=new Kiosk(this);
        root=new FrameLayout(this);
        root.setOnApplyWindowInsetsListener((v,insets)->{
            android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
            v.setPadding(bars.left,bars.top,bars.right,bars.bottom);
            return insets;
        });
        setContentView(root);
    }
    @Override protected void onResume(){
        super.onResume();
        resumed=true;
        visible=true;
        applyBrightness(getWindow());
        maintenance=false;
        wantApps=pendingLaunch;
        pendingLaunch=false;
        store.track(null);
        boolean settingUp=SystemClock.elapsedRealtime()<setupUntil&&pin.configured();
        setupUntil=0;
        if(!settingUp&&kiosk.launcher()&&pin.configured())startForegroundService(new Intent(this,Watch.class));
        else stopService(new Intent(this,Watch.class));
        if(settingUp){parent=true;armTimeout();maintenance();}
        else child();
        handler.post(ticker);
    }
    @Override protected void onPause(){
        resumed=false;
        visible=false;
        handler.removeCallbacks(ticker);
        handler.removeCallbacks(timeout);
        if(!pendingLaunch)store.track(null);
        if(dialog!=null)dialog.dismiss();
        parent=false;
        if(web!=null)web.onPause();
        root.setVisibility(View.INVISIBLE);
        super.onPause();
    }
    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);
        if(resumed)child();
    }
    @Override protected void onDestroy(){
        handler.removeCallbacksAndMessages(null);
        disposeWeb();
        super.onDestroy();
    }
    @Override public void onBackPressed(){
        if(!pin.configured())return;
        if(parent&&detailBack!=null){detailBack.run();return;}
        if(parent&&section!=0&&store.id()>=0){parents();return;}
        if(sleeping)return;
        if(!parent&&!mode.isEmpty()&&web!=null){
            web.evaluateJavascript("arcadeBack()||home(0)",null);
            return;
        }
        child();
    }
    @Override public void onUserInteraction(){
        super.onUserInteraction();
        if(parent||pinScreen)armTimeout();
    }
    private void armTimeout(){
        handler.removeCallbacks(timeout);
        if(pin.configured())handler.postDelayed(timeout,60000);
    }
    private final Runnable ticker=new Runnable(){
        @Override public void run(){
            if(!resumed)return;
            if(!parent&&!pinScreen&&!pendingLaunch&&!maintenance&&!picking){
                String playing="play".equals(mode)&&!menu?arcade?Rules.ARCADE:Rules.GAMES:null;
                store.track(sleeping?null:playing);
                String reason=store.reason(playing);
                if(store.id()<0){handler.postDelayed(this,1000);return;}
                if(reason!=null&&arcade&&store.reason(null)==null)arcadeOver();
                else if(reason!=null&&!reason.equals(lastReason))blocked(reason);
                else if(lastReason!=null&&store.id()>=0&&store.reason(null)==null)child();
                if(kiosk.owner()&&!kiosk.locked()&&!mode.isEmpty())child();
                showTime();
            }
            handler.postDelayed(this,1000);
        }
    };
    /** Sends the remaining play time to the hourglass, only when what it shows changes. */
    private void showTime(){
        if(!attached||web==null||sleeping||!"play".equals(mode))return;
        String app=menu?null:arcade?Rules.ARCADE:Rules.GAMES;
        long minutes=(store.playLeft(app)+Rules.MINUTE-1)/Rules.MINUTE;
        String args=minutes+","+Math.round(store.playShare(app)*100)/100.0;
        if(args.equals(shownTime))return;
        shownTime=args;
        web.evaluateJavascript("showTime("+args+")",null);
    }
    private boolean attached;
    private String shownTime="";
    private void disposeWeb(){
        webVersion++;
        attached=false;
        shownTime="";
        if(web!=null){
            if(web.getParent() instanceof ViewGroup container)container.removeView(web);
            web.destroy();
            web=null;
        }
    }
    /** Kids play full screen; system bars return on a swipe and for every other screen. */
    private void immersive(boolean on){
        WindowInsetsController c=getWindow().getInsetsController();
        if(c==null)return;
        if(on){
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        }else c.show(WindowInsets.Type.systemBars());
    }
    private void clear(){
        store.track(null);
        if(dialog!=null){dialog.dismiss();dialog=null;}
        disposeWeb();
        root.removeAllViews();
        immersive(false);
        root.setVisibility(View.VISIBLE);
        root.setBackgroundColor(SKY);
        mode="";
        arcade=false;
        menu=false;
        lastReason=null;
        pinScreen=false;
        picking=false;
        sleeping=false;
    }
    /** True while "Wie speelt er?" is open, so a bedtime or limit screen does not push it away. */
    private boolean picking;
    private void child(){
        parent=false;
        handler.removeCallbacks(timeout);
        if(!pin.configured()){authenticate(this::parents);return;}
        if(kiosk.owner()){
            try{
                if(!kiosk.locked())kiosk.enter(this);
                else kiosk.restrict();
                if(!kiosk.locked())throw new IllegalStateException();
            }catch(RuntimeException e){
                screen("Kinderslot niet actief",false);
                text("Geef de tablet nog niet aan een kind. Controleer het apparaatbeheer.");
                button("Ouderzone",()->authenticate(this::parents));
                return;
            }
        }else kiosk.pin(this);
        if(store.id()<0){blocked("Nog geen kindprofiel");return;}
        String notice=store.p.getString("notice",null);
        appOver=false;
        if(notice!=null){
            store.p.edit().remove("notice").apply();
            appOver=notice.equals(Rules.APP_OVER);
            if(!appOver)toast(notice);
        }
        String reason=store.reason(null);
        if(reason!=null){blocked(reason);return;}
        game("play");
    }
    private void blocked(String reason){
        clear();
        lastReason=reason;
        boolean night="Het is bedtijd".equals(reason);
        root.setBackgroundResource(night?R.drawable.night:R.drawable.meadow);
        LinearLayout box=column();
        box.setGravity(Gravity.CENTER);
        ImageView buddy=new ImageView(this);
        buddy.setImageResource(friendImage(store.id()));
        buddy.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        box.addView(buddy,new LinearLayout.LayoutParams(dp(170),dp(170)));
        TextView heading=label(reason,32);
        heading.setGravity(Gravity.CENTER);
        heading.setTypeface(Typeface.DEFAULT_BOLD);
        TextView greeting=label(store.id()<0?"Vraag een ouder om een profiel te maken.":"Tot straks, "+store.name(store.id())+"!",20);
        greeting.setGravity(Gravity.CENTER);
        if(night){heading.setTextColor(Color.WHITE);greeting.setTextColor(0xffcfdeff);}
        box.addView(heading);
        box.addView(greeting);
        box.addView(action("Ouders",()->authenticate(this::parents)),new LinearLayout.LayoutParams(dp(175),dp(54)));
        ScrollView scroll=new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.addView(box);
        root.addView(scroll,new FrameLayout.LayoutParams(-1,-1));
        if(store.ids().size()>1){
            FrameLayout.LayoutParams lp=new FrameLayout.LayoutParams(dp(84),dp(84),Gravity.TOP|Gravity.START);
            lp.setMargins(dp(24),dp(24),0,0);
            root.addView(switchButton(),lp);
        }
    }
    /** Round button with the child's own friend and a swap badge; opens "Wie speelt er?". */
    private FrameLayout switchButton(){
        FrameLayout b=new FrameLayout(this);
        android.graphics.drawable.GradientDrawable circle=new android.graphics.drawable.GradientDrawable();
        circle.setShape(android.graphics.drawable.GradientDrawable.OVAL);
        circle.setColor(Color.WHITE);
        b.setBackground(new android.graphics.drawable.RippleDrawable(
                android.content.res.ColorStateList.valueOf(0x30288bbb),circle,null));
        b.setElevation(dp(4));
        ImageView friend=new ImageView(this);
        friend.setImageResource(friendImage(store.id()));
        friend.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        b.addView(friend,new FrameLayout.LayoutParams(dp(72),dp(72),Gravity.CENTER));
        TextView badge=label("⇄",16);
        badge.setTextColor(Color.WHITE);
        badge.setGravity(Gravity.CENTER);
        badge.setPadding(0,0,0,0);
        android.graphics.drawable.GradientDrawable dot=new android.graphics.drawable.GradientDrawable();
        dot.setShape(android.graphics.drawable.GradientDrawable.OVAL);
        dot.setColor(0xff205cae);
        badge.setBackground(dot);
        badge.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        b.addView(badge,new FrameLayout.LayoutParams(dp(32),dp(32),Gravity.BOTTOM|Gravity.END));
        b.setClipChildren(false);
        b.setFocusable(true);
        b.setFilterTouchesWhenObscured(true);
        b.setContentDescription("Wie speelt er? Van kind wisselen");
        b.setOnClickListener(v->players());
        return b;
    }
    private int friendImage(int child){return friendImage(store,child);}
    static int friendImage(Store store,int child){
        int c=store.p.getInt("child."+child+".character",0);
        return FRIENDS[Math.max(0,Math.min(FRIENDS.length-1,c))];
    }
    private int dp(int value){return Math.round(value*getResources().getDisplayMetrics().density);}
    private ImageView mascot(){
        ImageView v=new ImageView(this);
        v.setImageResource(R.drawable.wolkje);
        return v;
    }
    private android.graphics.drawable.GradientDrawable surface(int color,int radius){
        android.graphics.drawable.GradientDrawable d=new android.graphics.drawable.GradientDrawable();
        d.setColor(color);
        d.setCornerRadius(dp(radius));
        return d;
    }
    private LinearLayout column(){
        LinearLayout l=new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setPadding(dp(18),dp(12),dp(18),dp(16));
        return l;
    }
    private boolean wide(){
        return getResources().getConfiguration().screenWidthDp>=900;
    }
    private void screen(String title,boolean back){
        clear();
        root.setBackgroundResource(R.drawable.meadow);
        LinearLayout panel=column();
        panel.setBackground(surface(0xfff9fcff,26));
        panel.setElevation(dp(4));
        int width=wide()&&parent&&!back?1024:740;
        FrameLayout.LayoutParams bounds=new FrameLayout.LayoutParams(
            Math.min(getResources().getDisplayMetrics().widthPixels-dp(40),dp(width)),-1,Gravity.CENTER);
        bounds.setMargins(0,dp(22),0,dp(22));
        root.addView(panel,bounds);
        LinearLayout bar=new LinearLayout(this);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        if(back)bar.addView(action("‹  Terug",this::parents));
        else bar.addView(mascot(),new LinearLayout.LayoutParams(dp(56),dp(56)));
        TextView heading=label(title,23);
        heading.setTypeface(Typeface.DEFAULT_BOLD);
        heading.setAccessibilityHeading(true);
        bar.addView(heading,new LinearLayout.LayoutParams(0,-2,1));
        if(parent)bar.addView(action("Sluiten",this::child));
        panel.addView(bar);
        ScrollView scroll=new ScrollView(this);
        list=column();
        scroll.addView(list);
        panel.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
    }
    private TextView label(String value,int size){
        TextView v=new TextView(this);
        v.setText(value);v.setTextSize(size);v.setTextColor(INK);
        v.setPadding(dp(10),dp(8),dp(10),dp(8));
        return v;
    }
    /** Parent pages read better on a tablet with slightly larger text; each view is scaled once. */
    private void larger(View v){
        if(v instanceof TextView&&!Boolean.TRUE.equals(v.getTag())){
            TextView t=(TextView)v;
            t.setTextSize(android.util.TypedValue.COMPLEX_UNIT_PX,t.getTextSize()*1.15f);
            t.setTag(Boolean.TRUE);
        }
        if(v instanceof android.view.ViewGroup){
            android.view.ViewGroup g=(android.view.ViewGroup)v;
            for(int i=0;i<g.getChildCount();i++)larger(g.getChildAt(i));
        }
    }
    private TextView text(String value){TextView v=label(value,16);list.addView(v);return v;}
    private void styleButton(Button b,int color){
        android.graphics.drawable.GradientDrawable fill=surface(color,15);
        fill.setStroke(dp(1),color==BLUE?BLUE:0xffd5e5f1);
        android.graphics.drawable.RippleDrawable ripple=new android.graphics.drawable.RippleDrawable(
                android.content.res.ColorStateList.valueOf(0x30288bbb),fill,null);
        b.setBackground(new android.graphics.drawable.InsetDrawable(ripple,dp(3),dp(3),dp(3),dp(3)));
    }
    private Button action(String title,Runnable run){
        Button b=new Button(this);
        b.setAllCaps(false);b.setText(title);b.setTextSize(16);b.setMinHeight(dp(54));
        b.setTextColor(INK);
        b.setTypeface(Typeface.create("sans-serif-medium",Typeface.NORMAL));
        b.setStateListAnimator(null);
        b.setBackgroundTintList(null);
        styleButton(b,Color.WHITE);
        b.setPadding(dp(16),dp(10),dp(16),dp(10));
        b.setFilterTouchesWhenObscured(true);
        b.setOnClickListener(v->run.run());
        return b;
    }
    private Button button(String title,Runnable run){
        Button b=action(title,run);
        list.addView(b,new LinearLayout.LayoutParams(-1,-2));return b;
    }
    private void primary(String title,Runnable run){
        Button b=button(title,run);
        b.setTextColor(Color.WHITE);
        styleButton(b,BLUE);
    }
    private void toast(String msg){Toast.makeText(this,msg,Toast.LENGTH_SHORT).show();}
    private EditText input(String hint,String value,int type,int length){
        EditText e=new EditText(this);
        e.setHint(hint);e.setContentDescription(hint);e.setSingleLine(true);e.setInputType(type);
        e.setFilters(new InputFilter[]{new InputFilter.LengthFilter(length)});
        e.setText(value);e.setMinHeight(dp(54));e.setSaveEnabled(false);
        e.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
        e.setTextColor(INK);e.setHintTextColor(0xff526783);
        e.setBackgroundTintList(null);
        android.graphics.drawable.GradientDrawable border=surface(0xfff4f9ff,14);
        border.setStroke(dp(1),0xffaac5dc);
        e.setBackground(border);
        e.setPadding(dp(16),dp(10),dp(16),dp(10));
        e.setOnFocusChangeListener((v,focus)->border.setStroke(dp(focus?2:1),focus?BLUE:0xffaac5dc));
        LinearLayout.LayoutParams space=new LinearLayout.LayoutParams(-1,-2);
        space.setMargins(dp(3),dp(5),dp(3),dp(5));
        list.addView(e,space);return e;
    }
    private void codePanel(boolean setup){
        clear();
        root.setBackgroundResource(R.drawable.meadow);
        ScrollView scroll=new ScrollView(this);
        scroll.setFillViewport(true);
        LinearLayout stage=new LinearLayout(this);
        stage.setGravity(Gravity.CENTER);
        stage.setOrientation(wide()?LinearLayout.HORIZONTAL:LinearLayout.VERTICAL);
        stage.setPadding(dp(20),dp(20),dp(20),dp(20));
        if(wide()){
            LinearLayout art=column();
            art.setGravity(Gravity.CENTER);
            art.addView(mascot(),new LinearLayout.LayoutParams(dp(194),dp(194)));
            TextView brand=label("KidsLauncher",30);
            brand.setTypeface(Typeface.DEFAULT_BOLD);
            art.addView(brand);
            stage.addView(art,new LinearLayout.LayoutParams(dp(328),-2));
        }
        list=column();
        list.setPadding(dp(30),dp(24),dp(30),dp(26));
        list.setBackground(surface(Color.WHITE,26));
        list.setElevation(dp(5));
        if(!wide())list.addView(mascot(),new LinearLayout.LayoutParams(-1,dp(80)));
        TextView heading=label(setup?"Welkom, ouders!":"Alleen voor ouders",26);
        heading.setTypeface(Typeface.DEFAULT_BOLD);
        heading.setAccessibilityHeading(true);
        list.addView(heading);
        text(setup?"Kies een oudercode van zes cijfers. Bewaar die goed. Je hebt de code nodig om het kinderslot te verlaten.":"Vul je oudercode van zes cijfers in.");
        stage.addView(list,new LinearLayout.LayoutParams(Math.min(dp(452),getResources().getDisplayMetrics().widthPixels-dp(40)),-2));
        scroll.addView(stage);
        root.addView(scroll);
    }
    private void authenticate(Runnable next){
        parent=false;
        boolean setup=!pin.configured();
        codePanel(setup);
        pinScreen=true;
        armTimeout();
        int type=InputType.TYPE_CLASS_NUMBER|InputType.TYPE_NUMBER_VARIATION_PASSWORD;
        EditText first=input("Oudercode · 6 cijfers","",type,6);
        EditText again=setup?input("Herhaal de code","",type,6):null;
        TextView message=text("");
        message.setTextColor(0xffa6392b);
        message.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        primary(setup?"Code bewaren":"Bevestigen",()->{
            String value=first.getText().toString();
            first.setText("");
            if(!Rules.validPin(value)){message.setText("Vul zes cijfers in.");return;}
            if(setup&&!value.contentEquals(again.getText())){
                again.setText("");message.setText("De codes verschillen. Probeer opnieuw.");return;
            }
            try{
                if(setup?pin.set(value):pin.check(value)){
                    pinScreen=false;parent=true;armTimeout();next.run();
                }else{
                    long seconds=(pin.waitMs()+999)/1000;
                    message.setText(seconds>0?"Probeer opnieuw over "+seconds+" seconden.":"Code niet aanvaard. Probeer opnieuw.");
                }
            }catch(Exception e){message.setText("De beveiligde opslag is niet beschikbaar. Herstart het toestel.");}
        });
        if(!setup)button("Annuleren",this::child);
    }
    private String asset(String name)throws IOException{
        try(InputStream in=getAssets().open(name);ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] buf=new byte[8192];
            for(int n;(n=in.read(buf))!=-1;)out.write(buf,0,n);
            return out.toString("UTF-8");
        }
    }
    /** Only the arcade is used up: learning games stay available when they have time left. */
    private void arcadeOver(){
        toast("De tijd voor de Spelhal is op.");
        child();
    }
    private void game(String view){game(view,false);}
    private void game(String view,boolean inArcade){
        boolean play=view.equals("play");
        if(play)clear();else panel(view.equals("settings")?4:6);
        mode=view;
        arcade=play&&inArcade;
        menu=play&&!inArcade&&(wantApps||store.reason(Rules.GAMES)!=null);
        wantApps=false;
        int version=webVersion;
        String origin=origin(store.id());
        if(play)immersive(true);else text("Even laden…");
        WebView browser=new WebView(this);
        web=browser;
        browser.setVisibility(View.INVISIBLE);
        browser.setOverScrollMode(View.OVER_SCROLL_NEVER);
        browser.setVerticalScrollBarEnabled(false);
        browser.setBackgroundColor(play?SKY:Color.TRANSPARENT);
        if(play){
            root.addView(browser,new FrameLayout.LayoutParams(-1,-1));
            if(!kiosk.ready()&&!kiosk.pinned()){
                TextView warning=label("Nog niet ingesteld als startscherm",10);
                warning.setBackground(surface(0xd9ffe2a8,12));
                warning.setPadding(dp(10),dp(1),dp(10),dp(1));
                warning.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
                FrameLayout.LayoutParams lp=new FrameLayout.LayoutParams(-2,-2,Gravity.TOP|Gravity.CENTER_HORIZONTAL);
                lp.topMargin=dp(2);
                root.addView(warning,lp);
            }
        }else root.addView(browser,new FrameLayout.LayoutParams(1,1));
        WebSettings settings=browser.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        browser.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest request){
                if(request.isForMainFrame()&&"kids".equals(request.getUrl().getScheme())){
                    route(request.getUrl().getSchemeSpecificPart());
                }
                return true;
            }
            private void route(String task){
                handler.post(()->{
                    if(!resumed||version!=webVersion)return;
                    if(!play){if(parent)parents();else child();return;}
                    if(task.startsWith("friend:")){
                        try{store.p.edit().putInt(store.key()+"character",Integer.parseInt(task.substring(7))).apply();}
                        catch(NumberFormatException ignored){}
                        return;
                    }
                    if(task.startsWith("bright:")){
                        try{setBrightness(Integer.parseInt(task.substring(7)));}
                        catch(NumberFormatException ignored){}
                        return;
                    }
                    if(task.startsWith("open:")){openApp(task.substring(5));return;}
                    switch(task){
                        case "players":players();break;
                        case "pin":authenticate(Home.this::parents);break;
                        case "apps":apps();break;
                        case "arcade":if(store.reason(Rules.ARCADE)==null){arcade=true;menu=false;}else arcadeOver();break;
                        case "learn":arcade=false;menu=false;if(store.reason(Rules.GAMES)!=null)child();break;
                        case "sleep":sleeping=true;store.track(null);break;
                        case "awake":sleeping=false;break;
                    }
                });
            }
            @Override public void onPageFinished(WebView w,String url){
                if(version!=webVersion)return;
                String args=JSONObject.quote(store.name(store.id()))+","+store.value("age",3)+","+
                        !allowedApps().isEmpty()+","+JSONObject.quote(view)+","+(store.ids().size()>1)+","+
                        (store.reason(Rules.ARCADE)==null)+","+(store.reason(Rules.GAMES)==null)+","+inArcade+","+brightness();
                w.evaluateJavascript("attachLauncher("+args+");true",result->{
                    if(version!=webVersion)return;
                    if("true".equals(result)){
                        if(play){attached=true;if(menu)sendApps();showTime();w.setVisibility(View.VISIBLE);}else gameControls(-1);
                        return;
                    }
                    screen("Spellen konden niet laden",false);
                    button("Ouders",()->authenticate(Home.this::parents));
                });
            }
        });
        try{
            String html=asset("index.html");
            for(String part:new String[]{"geluid.js","spelhal.js","schrijven.js","apps.js","kleuren.js"})
                html=html.replace("<script src=\"src/main/assets/"+part+"\"></script>","<script>"+asset(part)+"</script>");
            html=html.replace("</script></html>","\n"+asset("native.js")+"</script></html>");
            browser.loadDataWithBaseURL(origin,html,"text/html","UTF-8",null);
        }catch(IOException e){
            screen("Spellen zijn niet beschikbaar",false);
            button("Ouders",()->authenticate(this::parents));
        }
    }
    /** Opens "Mijn apps" inside the play screen, which is loaded first when needed. */
    private void apps(){
        if(store.reason(null)!=null){blocked(store.reason(null));return;}
        if(!attached||web==null||!"play".equals(mode)){wantApps=true;child();return;}
        menu=true;
        arcade=false;
        store.track(null);
        sendApps();
        showTime();
    }
    /** Approved apps that can be opened now, by name. Empty until the parent finished the setup steps: apps would not be contained. */
    private Map<String,String> allowedApps(){
        Map<String,String> result=new LinkedHashMap<>();
        Set<String> approved=store.approved();
        if(approved.isEmpty()||!kiosk.ready())return result;
        Map<String,String> installed=kiosk.installed();
        approved.stream().filter(installed::containsKey)
                .sorted(Comparator.comparing(installed::get,String.CASE_INSENSITIVE_ORDER))
                .forEach(pkg->result.put(pkg,installed.get(pkg)));
        return result;
    }
    private void sendApps(){
        try{
            org.json.JSONArray list=new org.json.JSONArray();
            for(Map.Entry<String,String> app:allowedApps().entrySet()){
                String pkg=app.getKey();
                long left=store.appLeft(LocalDate.now(),pkg);
                list.put(new JSONObject().put("id",pkg).put("name",app.getValue()).put("icon",iconData(pkg))
                        .put("min",left==Long.MAX_VALUE?JSONObject.NULL:(Object)((left+Rules.MINUTE-1)/Rules.MINUTE))
                        .put("op",store.reason(pkg)!=null));
            }
            JSONObject data=new JSONObject().put("apps",list).put("learn",store.reason(Rules.GAMES)==null)
                    .put("arcade",store.reason(Rules.ARCADE)==null).put("over",appOver);
            appOver=false;
            web.evaluateJavascript("appMenu("+data+")",null);
        }catch(org.json.JSONException e){toast("De apps konden niet laden.");}
    }
    private final Map<String,String> iconCache=new HashMap<>();
    private String iconData(String pkg){
        return iconCache.computeIfAbsent(pkg,k->{
            android.graphics.drawable.Drawable icon;
            try{icon=getPackageManager().getApplicationIcon(k);}
            catch(PackageManager.NameNotFoundException e){icon=getPackageManager().getDefaultActivityIcon();}
            Bitmap image=Bitmap.createBitmap(192,192,Bitmap.Config.ARGB_8888);
            icon.setBounds(0,0,192,192);
            icon.draw(new Canvas(image));
            ByteArrayOutputStream out=new ByteArrayOutputStream();
            image.compress(Bitmap.CompressFormat.PNG,100,out);
            return "data:image/png;base64,"+android.util.Base64.encodeToString(out.toByteArray(),android.util.Base64.NO_WRAP);
        });
    }
    private void openApp(String pkg){
        if(pendingLaunch)return;
        if(!allowedApps().containsKey(pkg)||store.reason(pkg)!=null){apps();return;}
        try{
            pendingLaunch=true;
            startForegroundService(new Intent(this,Watch.class).putExtra("app",pkg));
        }catch(RuntimeException e){pendingLaunch=false;toast("App openen lukt niet.");apps();}
    }
    private static final String[] SECTIONS={"Vandaag","Speeltijd","Apps","Kindprofielen","Spelinstellingen","Gebruik","Leerresultaten","Tablet beheren"};
    private static final int[] ICONS={R.drawable.today,R.drawable.clock,R.drawable.apps,R.drawable.person,
            R.drawable.tune,R.drawable.chart,R.drawable.star,R.drawable.padlock};
    private int section;
    private Runnable detailBack;
    private ScrollView content;
    private TextView pageTitle;

    private void navigate(int index){
        if(!parent){child();return;}
        switch(index){
            case 0: parents(); break;
            case 1: schedule(); break;
            case 2: permissions(); break;
            case 3: profiles(); break;
            case 4: game("settings"); break;
            case 5: report(); break;
            case 6: game("report"); break;
            case 7: authenticate(this::maintenance); break;
        }
    }
    private void panel(int selected){
        if(!parent)throw new IllegalStateException("Parent session required");
        clear();
        section=selected;
        detailBack=null;
        root.setBackgroundResource(R.drawable.meadow);
        LinearLayout frame=column();
        frame.setPadding(0,0,0,0);
        frame.setBackground(surface(Color.WHITE,24));
        frame.setElevation(dp(4));
        frame.setClipToOutline(true);
        FrameLayout.LayoutParams bounds=new FrameLayout.LayoutParams(
                Math.min(dp(1110),getResources().getDisplayMetrics().widthPixels-dp(40)),-1,Gravity.CENTER);
        bounds.setMargins(0,dp(22),0,dp(22));
        root.addView(frame,bounds);
        frame.post(()->larger(frame));

        LinearLayout top=new LinearLayout(this);
        top.setPadding(dp(18),dp(10),dp(18),dp(10));
        top.setGravity(Gravity.CENTER_VERTICAL);
        top.addView(mascot(),new LinearLayout.LayoutParams(dp(54),dp(54)));
        TextView title=label("Ouderzone",23);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        top.addView(title,new LinearLayout.LayoutParams(0,-2,1));
        Button profile=action(store.id()<0?"Kind toevoegen":store.name(store.id())+"  ▾",store.ids().size()>1?this::players:this::profiles);
        if(store.id()>=0)profile.setContentDescription("Wie speelt er? Nu "+store.name(store.id()));
        styleButton(profile,0xffe6f4ff);
        top.addView(profile);
        top.addView(action("Sluiten",this::child));
        frame.addView(top);
        View line=new View(this);
        line.setBackgroundColor(0xffdeebf5);
        frame.addView(line,new LinearLayout.LayoutParams(-1,dp(1)));

        boolean rail=wide();
        LinearLayout body=new LinearLayout(this);
        body.setOrientation(rail?LinearLayout.HORIZONTAL:LinearLayout.VERTICAL);
        frame.addView(body,new LinearLayout.LayoutParams(-1,0,1));
        LinearLayout nav=column();
        nav.setPadding(dp(10),dp(12),dp(10),dp(12));
        nav.setOrientation(rail?LinearLayout.VERTICAL:LinearLayout.HORIZONTAL);
        FrameLayout navScroll=rail?new ScrollView(this):new HorizontalScrollView(this);
        navScroll.setBackgroundColor(0xfff0f7fc);
        navScroll.addView(nav);
        body.addView(navScroll,new LinearLayout.LayoutParams(rail?dp(246):-1,rail?-1:-2));
        for(int i=0;i<SECTIONS.length;i++){
            int index=i;
            Button item=action(SECTIONS[i],()->navigate(index));
            item.setGravity(Gravity.CENTER_VERTICAL|Gravity.START);
            item.setSelected(i==selected);
            item.setEnabled(store.id()>=0||i==3||i==7);
            if(!item.isEnabled())item.setAlpha(.45f);
            item.setCompoundDrawablesRelativeWithIntrinsicBounds(ICONS[i],0,0,0);
            item.setCompoundDrawablePadding(dp(12));
            item.setCompoundDrawableTintList(android.content.res.ColorStateList.valueOf(i==selected?Color.WHITE:BLUE));
            item.setTextColor(i==selected?Color.WHITE:INK);
            if(i==selected)styleButton(item,BLUE);
            else item.setBackground(new android.graphics.drawable.RippleDrawable(
                    android.content.res.ColorStateList.valueOf(0x30288bbb),null,surface(Color.WHITE,14)));
            nav.addView(item,new LinearLayout.LayoutParams(rail?-1:-2,-2));
            if(!rail&&i==selected)item.post(()->navScroll.scrollTo(item.getLeft(),0));
        }

        LinearLayout bodyPanel=column();
        bodyPanel.setPadding(dp(24),dp(12),dp(24),dp(10));
        body.addView(bodyPanel,new LinearLayout.LayoutParams(rail?0:-1,rail?-1:0,1));
        pageTitle=label(SECTIONS[selected],24);
        pageTitle.setTypeface(Typeface.DEFAULT_BOLD);
        pageTitle.setAccessibilityHeading(true);
        bodyPanel.addView(pageTitle);
        content=new ScrollView(this);
        list=column();
        list.setPadding(dp(6),dp(6),dp(6),dp(20));
        content.addView(list);
        bodyPanel.addView(content,new LinearLayout.LayoutParams(-1,0,1));
        TextView state=label(kiosk.ready()?"Kindermodus actief":kiosk.pinned()?"Scherm vastgezet · meldingsbalk en recente apps zijn geblokkeerd. Externe apps blijven uit.":"Nog niet ingesteld als startscherm. Toegelaten apps blijven uit.",14);
        state.setBackground(surface(kiosk.ready()||kiosk.pinned()?MINT:0xffffedc4,12));
        bodyPanel.addView(state,new LinearLayout.LayoutParams(-1,-2));
    }
    private static final int TEAL=0xff008c83, ORANGE=0xffd9822b, PURPLE=0xff7a4fbf, RED=0xffc0453c, GREEN=0xff2f8f4e, PINK=0xffb5446e;
    private static final int[] TINTS={BLUE,TEAL,ORANGE,PURPLE,RED,GREEN,PINK,0xff3c7dd9};
    /** Rounded light card that holds a group of tiles, added to the page list. */
    private LinearLayout card(String title,String sub){
        LinearLayout c=new LinearLayout(this);
        c.setOrientation(LinearLayout.VERTICAL);
        c.setPadding(dp(16),dp(12),dp(16),dp(12));
        android.graphics.drawable.GradientDrawable bg=surface(0xfff6fafd,20);
        bg.setStroke(dp(1),0xffdeebf5);
        c.setBackground(bg);
        if(title!=null){
            TextView t=label(title,18);
            t.setTypeface(Typeface.DEFAULT_BOLD);
            t.setAccessibilityHeading(true);
            t.setPadding(dp(4),dp(4),dp(4),sub==null?dp(8):0);
            c.addView(t);
        }
        if(sub!=null){
            TextView d=label(sub,14);
            d.setTextColor(0xff455f7b);
            d.setPadding(dp(4),dp(2),dp(4),dp(10));
            c.addView(d);
        }
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2);
        lp.bottomMargin=dp(14);
        list.addView(c,lp);
        return c;
    }
    /** Coloured round icon, like the app icons on the Apps page. */
    private ImageView bubble(int icon,int tint,int size){
        ImageView v=new ImageView(this);
        v.setImageResource(icon);
        v.setImageTintList(android.content.res.ColorStateList.valueOf(Color.WHITE));
        android.graphics.drawable.GradientDrawable bg=new android.graphics.drawable.GradientDrawable();
        bg.setShape(android.graphics.drawable.GradientDrawable.OVAL);
        bg.setColor(tint);
        v.setBackground(bg);
        int pad=size/4;
        v.setPadding(pad,pad,pad,pad);
        v.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        return v;
    }
    private TextView pill(String text,int fill,int color){
        TextView v=label(text,14);
        v.setTypeface(Typeface.create("sans-serif-medium",Typeface.NORMAL));
        v.setTextColor(color);
        v.setPadding(dp(12),dp(6),dp(12),dp(6));
        v.setBackground(surface(fill,16));
        return v;
    }
    private TextView pill(String text,boolean on){
        return pill(text,on?MINT:0xffe7edf3,on?0xff135c49:0xff455f7b);
    }
    /** One tappable row: icon, title with subtitle, value pill and chevron. */
    private LinearLayout tile(LinearLayout parentView,View icon,String title,String sub,TextView value,Runnable run){
        LinearLayout row=new LinearLayout(this);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setPadding(dp(12),dp(10),dp(10),dp(10));
        row.setMinimumHeight(dp(68));
        row.setBackground(new android.graphics.drawable.RippleDrawable(
                android.content.res.ColorStateList.valueOf(0x30288bbb),surface(Color.WHITE,15),null));
        if(icon!=null)row.addView(icon,new LinearLayout.LayoutParams(dp(44),dp(44)));
        LinearLayout copy=new LinearLayout(this);
        copy.setOrientation(LinearLayout.VERTICAL);
        TextView t=label(title,17);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setPadding(dp(14),0,dp(8),0);
        copy.addView(t);
        if(sub!=null){
            TextView d=label(sub,14);
            d.setTextColor(0xff455f7b);
            d.setPadding(dp(14),dp(1),dp(8),0);
            copy.addView(d);
        }
        row.addView(copy,new LinearLayout.LayoutParams(0,-2,1));
        if(value!=null)row.addView(value);
        if(run!=null){
            ImageView arrow=new ImageView(this);
            arrow.setImageResource(R.drawable.chevron);
            row.addView(arrow,new LinearLayout.LayoutParams(dp(28),dp(24)));
            row.setFocusable(true);
            row.setFilterTouchesWhenObscured(true);
            row.setOnClickListener(v->{armTimeout();run.run();});
        }
        row.setContentDescription(title+(sub==null?"":", "+sub)+(value==null?"":", "+value.getText()));
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2);
        lp.bottomMargin=dp(6);
        parentView.addView(row,lp);
        return row;
    }
    /** "1 u 05 min", "12 min" or "minder dan 1 min". */
    private static String nice(long ms){
        long min=ms/60000;
        if(min<1)return ms>0?"< 1 min":"0 min";
        if(min<60)return min+" min";
        return min/60+" u "+String.format(Locale.ROOT,"%02d",min%60)+" min";
    }
    /** Screen brightness for this launcher's windows; -1 follows the system setting. */
    private int brightness(){return store.p.getInt("brightness",-1);}
    private void applyBrightness(Window w){
        if(w==null)return;
        WindowManager.LayoutParams a=w.getAttributes();
        int b=brightness();
        a.screenBrightness=b<0?WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE:b/100f;
        w.setAttributes(a);
    }
    /** -1 for automatic; never below 10%, so the screen always stays readable. */
    private void setBrightness(int v){
        store.p.edit().putInt("brightness",v<0?-1:Math.max(10,Math.min(100,v))).apply();
        applyBrightness(getWindow());
    }
    private void brightnessTile(){
        TextView amount=label("",22);
        amount.setTypeface(Typeface.DEFAULT_BOLD);
        amount.setTextColor(BLUE);
        amount.setGravity(Gravity.CENTER);
        amount.setMinWidth(dp(130));
        Runnable show=()->amount.setText(brightness()<0?"Automatisch":brightness()+"%");
        show.run();
        java.util.function.IntConsumer set=v->{
            setBrightness(v);show.run();armTimeout();
        };
        LinearLayout row=tile(list,bubble(R.drawable.sun,ORANGE,dp(44)),"Helderheid","Ook via de batterij op het speelscherm; Automatisch volgt de tablet",null,null);
        Button auto=action("Auto",()->set.accept(-1));
        Button less=action("−",()->{int b=brightness();set.accept(b<0?50:Math.max(10,b-10));});
        Button more=action("+",()->{int b=brightness();set.accept(b<0?60:Math.min(100,b+10));});
        less.setTextSize(22);more.setTextSize(22);
        less.setContentDescription("Helderheid verlagen");more.setContentDescription("Helderheid verhogen");
        auto.setContentDescription("Helderheid automatisch");
        row.addView(auto,new LinearLayout.LayoutParams(-2,dp(58)));
        row.addView(less,new LinearLayout.LayoutParams(dp(62),dp(58)));
        row.addView(amount);
        row.addView(more,new LinearLayout.LayoutParams(dp(62),dp(58)));
    }
    /** − value + control; returns a holder whose [0] is the current value. */
    private int[] stepper(LinearLayout parentView,int icon,int tint,String title,int value,int min,int max,int step,
                          java.util.function.IntFunction<String> show){
        int[] holder={value};
        TextView amount=label(show.apply(value),22);
        amount.setTypeface(Typeface.DEFAULT_BOLD);
        amount.setTextColor(BLUE);
        amount.setGravity(Gravity.CENTER);
        amount.setMinWidth(dp(130));
        LinearLayout row=tile(parentView,bubble(icon,tint,dp(44)),title,null,null,null);
        Button less=action("−",()->{holder[0]=Math.max(min,holder[0]-step);amount.setText(show.apply(holder[0]));armTimeout();});
        Button more=action("+",()->{holder[0]=Math.min(max,holder[0]+step);amount.setText(show.apply(holder[0]));armTimeout();});
        less.setTextSize(22);more.setTextSize(22);
        less.setContentDescription(title+" verlagen");more.setContentDescription(title+" verhogen");
        row.addView(less,new LinearLayout.LayoutParams(dp(62),dp(58)));
        row.addView(amount);
        row.addView(more,new LinearLayout.LayoutParams(dp(62),dp(58)));
        return holder;
    }
    /** Small time chip that opens the clock picker. */
    private Button timeChip(int[] values,int index,String what){
        Button b=action(format(values[index]),null);
        b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setTextColor(BLUE);
        styleButton(b,0xffe6f4ff);
        b.setContentDescription(what+", "+format(values[index]));
        b.setOnClickListener(v->{
            armTimeout();
            dialog=new TimePickerDialog(this,(picker,h,m)->{
                values[index]=h*60+m;
                b.setText(format(values[index]));
                b.setContentDescription(what+", "+format(values[index]));
                armTimeout();
            },values[index]/60,values[index]%60,true);
            dialog.show();
        });
        return b;
    }
    private void timeRange(LinearLayout parentView,int icon,int tint,String title,String sub,int[] values,int from){
        LinearLayout row=tile(parentView,bubble(icon,tint,dp(44)),title,sub,null,null);
        row.addView(timeChip(values,from,title+" vanaf"),new LinearLayout.LayoutParams(dp(104),dp(58)));
        TextView dash=label("–",18);
        row.addView(dash);
        row.addView(timeChip(values,from+1,title+" tot"),new LinearLayout.LayoutParams(dp(104),dp(58)));
    }
    /** Big number tile for results and totals. */
    private LinearLayout stat(String value,String caption,int tint){
        LinearLayout box=new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setPadding(dp(8),dp(14),dp(8),dp(14));
        android.graphics.drawable.GradientDrawable bg=surface(Color.WHITE,18);
        bg.setStroke(dp(2),(tint&0x00ffffff)|0x40000000);
        box.setBackground(bg);
        TextView v=label(value,26);
        v.setTypeface(Typeface.DEFAULT_BOLD);
        v.setTextColor(tint);
        v.setGravity(Gravity.CENTER);
        TextView c=label(caption,13);
        c.setTextColor(0xff455f7b);
        c.setGravity(Gravity.CENTER);
        box.addView(v);box.addView(c);
        box.setContentDescription(value+" "+caption);
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2);
        box.setLayoutParams(lp);
        return wrapStat(box);
    }
    private LinearLayout wrapStat(LinearLayout box){
        LinearLayout outer=new LinearLayout(this);
        outer.setPadding(dp(4),0,dp(4),0);
        outer.addView(box,new LinearLayout.LayoutParams(-1,-2));
        return outer;
    }
    private void group(String title){
        TextView heading=label(title,17);
        heading.setPadding(dp(8),dp(17),dp(8),dp(6));
        heading.setTypeface(Typeface.DEFAULT_BOLD);
        heading.setAccessibilityHeading(true);
        list.addView(heading);
    }
    private void parents(){
        if(!parent){child();return;}
        if(store.id()<0){profiles();return;}
        panel(0);
        store.prune();
        LocalDate today=LocalDate.now();
        long left=store.remaining(today);
        long used=store.used(today,"total");
        LinearLayout summary=column();
        summary.setBackground(surface(0xffe6f4ff,18));
        summary.addView(label("Speeltijd over vandaag",16));
        TextView time=label(nice(left),30);
        time.setTextColor(BLUE);
        time.setTypeface(Typeface.DEFAULT_BOLD);
        summary.addView(time);
        ProgressBar meter=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);
        meter.setProgressTintList(android.content.res.ColorStateList.valueOf(0xff008c83));
        meter.setMax(100);
        meter.setProgress((int)(left*100/Math.max(1,left+used)));
        meter.setContentDescription("Resterende speeltijd");
        summary.addView(meter,new LinearLayout.LayoutParams(-1,dp(14)));
        String reason=store.reason(null);
        summary.addView(label(reason==null?"Vandaag gespeeld · "+nice(used):reason,16));
        list.addView(summary);
        group("Extra speeltijd");
        LinearLayout extras=new LinearLayout(this);
        for(int n:new int[]{5,10,15})extras.addView(action("+ "+n+" min",()->{store.bonus(n);parents();}),new LinearLayout.LayoutParams(0,-2,1));
        list.addView(extras);
        text("Extra tijd verandert de bedtijd en applimieten niet.").setTextSize(14);
        if(store.ids().size()>1){
            group("Wie speelt er?");
            button("Van kind wisselen  ›",this::players);
        }
        group("Scherm");
        brightnessTile();
        group("Pauze");
        primary(store.paused()?"Pauze opheffen":"Spelen nu pauzeren",()->{
            store.p.edit().putBoolean("paused",!store.paused()).apply();
            child();
        });
        text("De ouderzone sluit na één minuut zonder invoer.").setTextSize(14);
    }
    private void updateGame(String key,int value,int index){
        int version=webVersion;
        web.evaluateJavascript("updateGame("+JSONObject.quote(key)+","+value+","+index+")",ok->{
            if(version!=webVersion||!parent)return;
            if(!"true".equals(ok))toast(key.equals("enabled")?"Laat minstens één spel aan.":"Bewaren mislukt.");
            else if(key.equals("character"))store.p.edit().putInt(store.key()+"character",value).apply();
            gameControls(index);
        });
    }
    private void select(String title,String[] options,int current,java.util.function.IntConsumer chosen){
        LinearLayout body=sheet(title,null);
        LinearLayout choices=new LinearLayout(this);
        choices.setOrientation(LinearLayout.VERTICAL);
        for(int i=0;i<options.length;i++){
            int index=i;
            boolean on=i==current;
            Button b=action((on?"✓   ":"")+options[i],()->{dialog.dismiss();armTimeout();if(index!=current)chosen.accept(index);});
            b.setGravity(Gravity.CENTER_VERTICAL|Gravity.START);
            if(on){styleButton(b,MINT);b.setTextColor(0xff135c49);b.setTypeface(Typeface.DEFAULT_BOLD);}
            b.setContentDescription(options[i]+(on?", gekozen":""));
            choices.addView(b,new LinearLayout.LayoutParams(-1,-2));
        }
        ScrollView scroll=new ScrollView(this);
        scroll.addView(choices);
        body.addView(scroll,new LinearLayout.LayoutParams(-1,-2,1));
        sheetButtons(body,"Annuleren",null,0);
        dialog.show();
    }
    /** Ouderzone-styled modal: rounded card on a soft dimmed backdrop with Wolkje and a heading. */
    private LinearLayout sheet(String title,String explanation){
        if(dialog!=null)dialog.dismiss();
        Dialog d=new Dialog(this);
        d.requestWindowFeature(Window.FEATURE_NO_TITLE);
        LinearLayout card=new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(28),dp(24),dp(28),dp(20));
        android.graphics.drawable.GradientDrawable bg=surface(0xfff9fcff,28);
        bg.setStroke(dp(1),0xffd5e5f1);
        card.setBackground(bg);
        card.setElevation(dp(8));
        LinearLayout head=new LinearLayout(this);
        head.setGravity(Gravity.CENTER_VERTICAL);
        ImageView friend=mascot();
        head.addView(friend,new LinearLayout.LayoutParams(dp(64),dp(64)));
        TextView heading=label(title,22);
        heading.setTypeface(Typeface.DEFAULT_BOLD);
        heading.setAccessibilityHeading(true);
        head.addView(heading,new LinearLayout.LayoutParams(0,-2,1));
        card.addView(head);
        if(explanation!=null){
            TextView message=label(explanation,16);
            message.setLineSpacing(dp(3),1f);
            message.setTextColor(0xff455f7b);
            LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2);
            lp.setMargins(0,dp(8),0,dp(4));
            card.addView(message,lp);
        }
        d.setContentView(card);
        Window w=d.getWindow();
        if(w!=null){
            w.setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(Color.TRANSPARENT));
            w.addFlags(WindowManager.LayoutParams.FLAG_SECURE|WindowManager.LayoutParams.FLAG_DIM_BEHIND);
            w.setDimAmount(0.45f);
            applyBrightness(w);
            int width=Math.min(getResources().getDisplayMetrics().widthPixels-dp(48),dp(560));
            w.setLayout(width,ViewGroup.LayoutParams.WRAP_CONTENT);
        }
        d.setOnDismissListener(x->{if(dialog==d)dialog=null;});
        dialog=d;
        return card;
    }
    /** Adds the button row; style 1 = danger (red), 2 = primary (blue), 0 = none. */
    private void sheetButtons(LinearLayout card,String cancel,String confirm,int style){
        LinearLayout row=new LinearLayout(this);
        row.setGravity(Gravity.END);
        row.setPadding(0,dp(16),0,0);
        Dialog d=dialog;
        Button no=action(cancel,()->{d.dismiss();armTimeout();});
        row.addView(no,new LinearLayout.LayoutParams(0,-2,1));
        if(confirm!=null){
            Button yes=action(confirm,null);
            yes.setTypeface(Typeface.DEFAULT_BOLD);
            if(style==1){yes.setTextColor(Color.WHITE);styleButton(yes,0xffc0453c);}
            else{yes.setTextColor(Color.WHITE);styleButton(yes,BLUE);}
            LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,-2,1);
            lp.setMarginStart(dp(10));
            row.addView(yes,lp);
        }
        card.addView(row);
    }
    private void gameControls(int index){
        int version=webVersion;
        web.evaluateJavascript("gameSnapshot()",json->{
            if(!parent||version!=webVersion)return;
            int scroll=content.getScrollY();
            list.removeAllViews();
            try{
                JSONObject data=new JSONObject(json);
                org.json.JSONArray games=data.getJSONArray("games"),skills=data.getJSONArray("skills");
                if(section==4){
                    int age=data.getInt("age");
                    org.json.JSONArray names=data.getJSONArray("names");
                    String[] friends=new String[names.length()];
                    for(int i=0;i<friends.length;i++)friends[i]=names.getString(i);
                    int friend=data.getInt("character");
                    boolean adaptive=data.getBoolean("auto");
                    boolean partial=false;
                    for(int i=0;i<skills.length();i++)partial|=skills.getJSONObject(i).getBoolean("auto");
                    LinearLayout play=card("Spelen","Wijzigingen worden meteen bewaard.");
                    tile(play,bubble(R.drawable.person,BLUE,dp(44)),"Leeftijd","Bepaalt het spelaanbod en startniveau",
                            pill(age+" jaar",0xffe6f4ff,BLUE),
                            ()->select("Leeftijd en startniveau",new String[]{"2 jaar","3 jaar","4 jaar","5 jaar","6 jaar"},age-2,n->updateGame("age",n+2,-1)));
                    ImageView buddy=mascot();
                    tile(play,buddy,"Vriendje","Speelt mee en moedigt aan",pill(friends[friend],0xffe6f4ff,BLUE),
                            ()->select("Vriendje kiezen",friends,friend,n->updateGame("character",n,-1)));
                    tile(play,bubble(R.drawable.chart,TEAL,dp(44)),"Meegroeien","Spelletjes worden vanzelf moeilijker",
                            pill(adaptive?"Aan":partial?"Deels":"Uit",adaptive||partial),()->updateGame("auto",adaptive?0:1,-1));
                    LinearLayout calm=card("Geluid en rust",null);
                    boolean on=data.getBoolean("sound");
                    tile(calm,bubble(R.drawable.tune,PURPLE,dp(44)),"Geluid","Alle geluidjes, neuriën en muziek",pill(on?"Aan":"Uit",on),
                            ()->updateGame("sound",on?0:1,-1));
                    // Saved numbers in the order shown; "Heel zacht" was added later and therefore has the highest number.
                    volumeTile(calm,R.drawable.tune,BLUE,"Geluidjes","Bij antwoorden, knoppen en in de Spelhal",on,
                            new String[]{"Heel zacht","Zacht","Normaal"},new int[]{3,1,2},data.getInt("effectLevel"),"effects");
                    volumeTile(calm,R.drawable.star,TEAL,"Achtergrondmuziek","Een rustig of vrolijk muziekje per scherm",on,
                            new String[]{"Uit","Heel zacht","Zacht","Normaal"},new int[]{0,3,1,2},data.getInt("musicLevel"),"music");
                    volumeTile(calm,R.drawable.tune,PINK,"Stemvolume","Hoe luid het vriendje neuriet",on,
                            new String[]{"Uit","Heel zacht","Zacht","Normaal","Luider"},new int[]{0,4,1,2,3},data.getInt("clickVolume"),"volume");
                    int sleep=data.getInt("sleepMinutes");
                    List<Integer> times=Arrays.asList(1,3,5,10,15);
                    tile(calm,bubble(R.drawable.clock,ORANGE,dp(44)),"Slaapstand","Vriendje gaat slapen als niemand speelt",
                            pill("na "+sleep+" min",0xffe6f4ff,BLUE),
                            ()->select("Slaapstand na",new String[]{"1 min","3 min","5 min","10 min","15 min"},times.indexOf(sleep),n->updateGame("sleep",times.get(n),-1)));
                }else if(index<0){
                    detailBack=null;
                    pageTitle.setText(SECTIONS[6]);
                    int stars=0,played=0,off=0;
                    for(int i=0;i<skills.length();i++){
                        JSONObject s=skills.getJSONObject(i);
                        stars+=s.getInt("stars");
                        if(s.getInt("rounds")>0)played++;
                        if(!s.getBoolean("enabled"))off++;
                    }
                    LinearLayout totals=new LinearLayout(this);
                    totals.addView(stat("★ "+stars,"sterren verdiend",ORANGE),new LinearLayout.LayoutParams(0,-2,1));
                    totals.addView(stat(String.valueOf(played),"spelletjes gespeeld",TEAL),new LinearLayout.LayoutParams(0,-2,1));
                    totals.addView(stat(String.valueOf(games.length()-off),"van "+games.length()+" beschikbaar",BLUE),new LinearLayout.LayoutParams(0,-2,1));
                    LinearLayout.LayoutParams tl=new LinearLayout.LayoutParams(-1,-2);
                    tl.bottomMargin=dp(10);
                    list.addView(totals,tl);
                    LinearLayout all=card("Alle spelletjes","Kies een spel voor scores, niveau en beschikbaarheid.");
                    for(int i=0;i<games.length();i++){
                        int game=i;
                        JSONObject s=skills.getJSONObject(i);
                        boolean enabled=s.getBoolean("enabled");
                        String sub=enabled?"Niveau "+(s.getInt("level")+1)+"  ·  "+s.getInt("rounds")+" rondes":"Staat uit";
                        LinearLayout row=tile(all,bubble(R.drawable.star,enabled?TINTS[i%TINTS.length]:0xffa9b8c7,dp(44)),games.getString(i),sub,
                                pill("★ "+s.getInt("stars"),enabled?0xfffff1d6:0xffe7edf3,enabled?0xff8a5300:0xff455f7b),()->gameControls(game));
                        if(!enabled)row.setAlpha(.7f);
                    }
                    String who=store.name(store.id());
                    LinearLayout hall=card("Spelhal","Elk spel heeft 99 levels.");
                    org.json.JSONArray arcadeGames=data.getJSONArray("arcade");
                    for(int i=0;i<arcadeGames.length();i++){
                        JSONObject g=arcadeGames.getJSONObject(i);
                        tile(hall,bubble(R.drawable.apps,TINTS[i%TINTS.length],dp(44)),g.getString("name"),
                                g.getInt("done")+" van 99 levels klaar",pill("★ "+g.getInt("stars"),0xfffff1d6,0xff8a5300),null);
                    }
                    danger("Levels van de Spelhal wissen",()->confirm("Spelhal van "+who+" wissen?",
                            "Alle levels en sterren in de Spelhal verdwijnen. Elk spel begint weer bij level 1. De leerresultaten blijven bewaard.",
                            "Levels wissen",()->updateGame("resetArcade",0,-1)));
                    danger("Alle leerresultaten van "+who+" wissen",()->confirm("Leerresultaten van "+who+" wissen?",
                            "Alle sterren, scores en rondes van alle leerspelletjes verdwijnen. Niveaus gaan terug naar de start voor deze leeftijd. Welke spelletjes aan staan blijft bewaard.",
                            "Alles wissen",()->updateGame("resetAll",0,-1)));
                }else{
                    detailBack=()->gameControls(-1);
                    pageTitle.setText(games.getString(index));
                    button("‹  Alle leerresultaten",detailBack);
                    JSONObject s=skills.getJSONObject(index);
                    int tries=s.getInt("tries");
                    LinearLayout stats=new LinearLayout(this);
                    stats.addView(stat("★ "+s.getInt("stars"),"sterren",ORANGE),new LinearLayout.LayoutParams(0,-2,1));
                    stats.addView(stat(String.valueOf(s.getInt("rounds")),"rondes",TEAL),new LinearLayout.LayoutParams(0,-2,1));
                    stats.addView(stat(s.getInt("done")+"/"+s.getInt("size"),"afgerond",BLUE),new LinearLayout.LayoutParams(0,-2,1));
                    stats.addView(stat(tries==0?"–":Math.round(s.getInt("correct")*100f/tries)+"%",tries==0?"nog geen beoordeling":"meteen goed",GREEN),
                            new LinearLayout.LayoutParams(0,-2,1));
                    LinearLayout.LayoutParams sl=new LinearLayout.LayoutParams(-1,-2);
                    sl.setMargins(0,dp(6),0,dp(10));
                    list.addView(stats,sl);
                    boolean enabled=s.getBoolean("enabled"),adaptive=s.getBoolean("auto");
                    int level=s.getInt("level");
                    LinearLayout options=card("Spelinstellingen",null);
                    tile(options,bubble(R.drawable.apps,BLUE,dp(44)),"Beschikbaar","Toon dit spel in de kinderomgeving",pill(enabled?"Aan":"Uit",enabled),
                            ()->updateGame("enabled",enabled?0:1,index));
                    tile(options,bubble(R.drawable.chart,TEAL,dp(44)),"Niveau","1 is het makkelijkst, 5 het moeilijkst",pill("Niveau "+(level+1),0xffe6f4ff,BLUE),
                            ()->select("Niveau",new String[]{"1","2","3","4","5"},level,n->updateGame("level",n,index)));
                    tile(options,bubble(R.drawable.star,ORANGE,dp(44)),"Meegroeien","Niveau past zich aan de resultaten aan",pill(adaptive?"Aan":"Uit",adaptive),
                            ()->updateGame("adapt",adaptive?0:1,index));
                    String title=games.getString(index);
                    danger("Voortgang wissen",()->confirm(title+" wissen?","Alle sterren, scores en rondes van dit spel verdwijnen.","Wissen",()->updateGame("reset",0,index)));
                }
                content.scrollTo(0,index<0&&section==6?0:scroll);
                if(index>=0)content.scrollTo(0,0);
            }catch(org.json.JSONException e){text("Laden mislukt. Kies deze pagina opnieuw.");}
        });
    }
    private void volumeTile(LinearLayout card,int icon,int tint,String title,String sub,boolean soundOn,
                            String[] labels,int[] values,int current,String key){
        int index=0;
        for(int i=0;i<values.length;i++)if(values[i]==current)index=i;
        int chosen=index;
        tile(card,bubble(icon,tint,dp(44)),title,soundOn?sub:"Zet eerst Geluid aan",pill(labels[chosen],soundOn&&current>0),
                ()->select(title,labels,chosen,n->updateGame(key,values[n],-1)));
    }
    private void danger(String title,Runnable run){
        Button b=button(title,run);
        b.setTextColor(0xff9a302c);
        styleButton(b,0xffffeeeb);
    }
    private void confirm(String title,String explanation,String action,Runnable run){
        LinearLayout card=sheet(title,explanation);
        sheetButtons(card,"Annuleren",action,1);
        Dialog d=dialog;
        LinearLayout row=(LinearLayout)card.getChildAt(card.getChildCount()-1);
        row.getChildAt(1).setOnClickListener(v->{d.dismiss();if(parent&&resumed){armTimeout();run.run();}});
        d.show();
    }
    /** Three ordinary Android settings turn the app into the tablet's launcher; no accounts or reset involved. */
    private void setupSteps(){
        LinearLayout steps=card("KidsLauncher als startscherm",kiosk.launcher()
                ?"Alles staat goed. De startknop brengt je kind altijd hier terug."
                :"Zet deze drie stappen aan. Accounts en gegevens op de tablet blijven zoals ze zijn.");
        step(steps,R.drawable.padlock,"1. Startscherm","De startknop opent KidsLauncher",kiosk.home(),this::askHome);
        step(steps,R.drawable.clock,"2. Tijdbalk boven apps","Toont de resterende tijd en de knop Terug",kiosk.overlay(),
                ()->openSettings(new Intent(android.provider.Settings.ACTION_MANAGE_OVERLAY_PERMISSION,android.net.Uri.parse("package:"+getPackageName()))));
        step(steps,R.drawable.chart,"3. Gebruikstoegang","Ziet welke app openstaat en sluit wat niet mag",kiosk.usage(),
                ()->openSettings(new Intent(android.provider.Settings.ACTION_USAGE_ACCESS_SETTINGS)));
    }
    private void step(LinearLayout steps,int icon,String title,String sub,boolean done,Runnable run){
        tile(steps,bubble(icon,done?GREEN:ORANGE,dp(44)),title,sub,pill(done?"In orde":"Instellen",done),run);
    }
    private void askHome(){
        android.app.role.RoleManager roles=getSystemService(android.app.role.RoleManager.class);
        openSettings(!kiosk.home()&&roles.isRoleAvailable(android.app.role.RoleManager.ROLE_HOME)
                ?roles.createRequestRoleIntent(android.app.role.RoleManager.ROLE_HOME)
                :new Intent(android.provider.Settings.ACTION_HOME_SETTINGS));
    }
    @SuppressWarnings("deprecation")
    private void openSettings(Intent intent){
        if(!parent)return;
        try{
            if(kiosk.pinned()&&!kiosk.owner())stopLockTask();
            stopService(new Intent(this,Watch.class));
            setupUntil=SystemClock.elapsedRealtime()+180000;
            startActivityForResult(intent,1);
        }catch(RuntimeException e){setupUntil=0;toast("Deze instelling opent niet. Zoek ze op in de Android-instellingen.");}
    }
    private void maintenance(){
        panel(7);
        if(!kiosk.owner())setupSteps();
        text("Je verlaat de kindermodus. Open KidsLauncher opnieuw om terug te keren. Laat het toestel intussen niet bij je kind.");
        Intent launcher=kiosk.maintenanceIntent();
        if(launcher==null){text("Geen systeemlauncher gevonden.");return;}
        primary("Open standaardlauncher",()->{
            try{
                maintenance=true;
                stopService(new Intent(this,Watch.class));
                kiosk.exit(this,launcher);
            }catch(RuntimeException e){
                maintenance=false;toast("De standaardlauncher is niet bereikbaar.");child();
            }
        });
        if(kiosk.owner())danger("Volledig kinderslot verwijderen",()->confirm("Kinderslot verwijderen?",
                "KidsLauncher vergrendelt de tablet dan niet meer en \"Mijn apps\" verdwijnt bij je kind. Profielen, sterren en instellingen blijven bewaard. Opnieuw instellen kan alleen met een computer.",
                "Verwijderen",()->{
                    try{kiosk.release(this);toast("Het kinderslot is verwijderd.");}
                    catch(RuntimeException e){toast("Verwijderen lukt niet.");}
                    parents();
                }));
    }
    private static final int[] FRIENDS={R.drawable.friend_0,R.drawable.friend_1,R.drawable.friend_2,R.drawable.friend_3,
            R.drawable.friend_4,R.drawable.friend_5,R.drawable.friend_6,R.drawable.friend_7,R.drawable.friend_8};
    /** "Wie speelt er?" – kid-friendly profile switch, reachable only from the parent zone. */
    private void players(){
        boolean fromParent=parent;
        if(store.ids().size()<2){child();return;}
        clear();
        if(fromParent)armTimeout();
        if(!fromParent)immersive(true);
        picking=true;
        root.setBackgroundResource(R.drawable.meadow);
        LinearLayout column=new LinearLayout(this);
        column.setOrientation(LinearLayout.VERTICAL);
        column.setGravity(Gravity.CENTER);
        root.addView(column,new FrameLayout.LayoutParams(-1,-1));
        TextView title=label("Wie speelt er?",40);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setTextColor(0xff205cae);
        title.setShadowLayer(dp(2),0,dp(3),0x66ffffff);
        title.setGravity(Gravity.CENTER);
        title.setAccessibilityHeading(true);
        column.addView(title);
        LinearLayout row=new LinearLayout(this);
        row.setGravity(Gravity.CENTER);
        row.setPadding(dp(24),dp(18),dp(24),dp(26));
        HorizontalScrollView scroll=new HorizontalScrollView(this);
        scroll.setHorizontalScrollBarEnabled(false);
        scroll.addView(row);
        column.addView(scroll,new LinearLayout.LayoutParams(-2,-2));
        int n=0;
        for(int index:store.ids()){
            int tint=TINTS[n++%TINTS.length];
            boolean current=index==store.id();
            String name=store.name(index);
            LinearLayout card=new LinearLayout(this);
            card.setOrientation(LinearLayout.VERTICAL);
            card.setGravity(Gravity.CENTER);
            card.setPadding(dp(18),dp(16),dp(18),dp(18));
            android.graphics.drawable.GradientDrawable bg=surface(Color.WHITE,32);
            bg.setStroke(dp(5),current?0xff5fcf98:(tint&0x00ffffff)|0x66000000);
            card.setBackground(new android.graphics.drawable.RippleDrawable(
                    android.content.res.ColorStateList.valueOf(0x30288bbb),bg,null));
            card.setElevation(dp(6));
            ImageView friend=new ImageView(this);
            friend.setImageResource(friendImage(index));
            friend.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
            card.addView(friend,new LinearLayout.LayoutParams(dp(170),dp(170)));
            TextView label=label(name,26);
            label.setTypeface(Typeface.DEFAULT_BOLD);
            label.setGravity(Gravity.CENTER);
            card.addView(label);
            if(current){
                TextView pill=pill("✓  Speelt nu",true);
                card.addView(pill,new LinearLayout.LayoutParams(-2,-2));
            }
            card.setFocusable(true);
            card.setFilterTouchesWhenObscured(true);
            card.setContentDescription(name+(current?", speelt nu":""));
            card.setOnClickListener(v->{
                store.p.edit().putInt("current",index).apply();
                child();
            });
            LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(dp(230),dp(300));
            lp.setMargins(dp(12),0,dp(12),0);
            row.addView(card,lp);
        }
        Button back=action(fromParent?"‹  Terug naar de ouderzone":"‹  Terug",fromParent?this::parents:this::child);
        back.setElevation(dp(3));
        back.setTextSize(19);
        back.setTypeface(Typeface.DEFAULT_BOLD);
        back.setPadding(dp(32),dp(10),dp(32),dp(10));
        LinearLayout.LayoutParams backSize=new LinearLayout.LayoutParams(-2,dp(70));
        backSize.topMargin=dp(28);
        column.addView(back,backSize);
    }
    private void profiles(){
        panel(3);
        List<Integer> ids=store.ids();
        LinearLayout kids=card("Kinderen op deze tablet",ids.isEmpty()?"Voeg een kind toe om te beginnen.":"Tik op een kind om het actief te maken.");
        int n=0;
        for(int index:ids){
            boolean selected=index==store.id();
            String name=store.name(index);
            long today=store.p.getLong("child."+index+".day."+LocalDate.now()+".total",0);
            TextView avatar=label(name.substring(0,1).toUpperCase(Locale.ROOT),20);
            avatar.setTypeface(Typeface.DEFAULT_BOLD);
            avatar.setTextColor(Color.WHITE);
            avatar.setGravity(Gravity.CENTER);
            avatar.setPadding(0,0,0,0);
            android.graphics.drawable.GradientDrawable circle=new android.graphics.drawable.GradientDrawable();
            circle.setShape(android.graphics.drawable.GradientDrawable.OVAL);
            circle.setColor(TINTS[n++%TINTS.length]);
            avatar.setBackground(circle);
            avatar.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
            LinearLayout row=tile(kids,avatar,name,"Vandaag "+nice(today)+" gespeeld",
                    selected?pill("✓  Actief",true):pill("Kiezen",0xffe6f4ff,BLUE),
                    selected?null:()->{store.p.edit().putInt("current",index).apply();parents();});
            if(selected){
                android.graphics.drawable.GradientDrawable on=surface(0xffeefcf5,15);
                on.setStroke(dp(2),0xff5fcf98);
                row.setBackground(on);
            }
            Button remove=action("Verwijderen",()->confirm(name+" verwijderen?",
                    "De voortgang, speeltijd, schema’s en appkeuzes van "+name+" worden van dit toestel gewist. Dit kun je niet ongedaan maken."+
                    (ids.size()==1?" Voeg daarna een kind toe om verder te spelen.":""),"Kind verwijderen",()->removeProfile(index)));
            remove.setContentDescription(name+" verwijderen");
            remove.setTextColor(0xff9a302c);
            styleButton(remove,0xffffeeeb);
            remove.setPadding(dp(22),dp(10),dp(22),dp(10));
            LinearLayout.LayoutParams rl=new LinearLayout.LayoutParams(-2,dp(54));
            rl.setMarginStart(dp(10));
            row.addView(remove,rl);
        }
        if(ids.size()>=12)return;
        LinearLayout add=card("Nieuw kind toevoegen","Elk kind krijgt een eigen speeltijd, apps en voortgang.");
        LinearLayout page=list;
        list=add;
        EditText name=input("Voornaam of bijnaam","",InputType.TYPE_CLASS_TEXT,18);
        TextView ageLabel=label("Leeftijd",15);
        ageLabel.setTypeface(Typeface.DEFAULT_BOLD);
        ageLabel.setPadding(dp(6),dp(10),dp(6),dp(4));
        add.addView(ageLabel);
        int[] chosen={3};
        LinearLayout ages=new LinearLayout(this);
        Button[] chips=new Button[5];
        Runnable paint=()->{
            for(int i=0;i<5;i++){
                boolean on=chosen[0]==i+2;
                chips[i].setTextColor(on?Color.WHITE:INK);
                chips[i].setTypeface(on?Typeface.DEFAULT_BOLD:Typeface.create("sans-serif-medium",Typeface.NORMAL));
                styleButton(chips[i],on?BLUE:Color.WHITE);
                chips[i].setContentDescription((i+2)+" jaar"+(on?", gekozen":""));
            }
        };
        for(int i=0;i<5;i++){
            int years=i+2;
            chips[i]=action(years+" jaar",()->{chosen[0]=years;paint.run();armTimeout();});
            ages.addView(chips[i],new LinearLayout.LayoutParams(0,dp(58),1));
        }
        paint.run();
        add.addView(ages);
        primary("Kind toevoegen",()->{
            String value=name.getText().toString().trim();
            if(!value.matches("\\p{L}[\\p{L}\\p{M}’' -]{0,17}")){name.setError("Gebruik een naam met letters.");return;}
            int next=store.count();
            for(int i:ids)if(store.name(i).equalsIgnoreCase(value)){name.setError("Deze naam bestaat al.");return;}
            store.p.edit().putString("child."+next+".name",value).putInt("child."+next+".age",chosen[0])
                    .putInt("count",next+1).putInt("current",next).apply();
            parents();
        });
        list=page;
    }
    private void removeProfile(int id){
        if(!parent||!store.ids().contains(id))return;
        panel(3);
        text("Profiel verwijderen…");
        int version=webVersion;
        String origin=origin(id);
        WebView browser=new WebView(this);
        web=browser;
        browser.getSettings().setJavaScriptEnabled(true);
        browser.getSettings().setDomStorageEnabled(true);
        browser.getSettings().setAllowFileAccess(false);
        browser.getSettings().setAllowContentAccess(false);
        browser.getSettings().setBlockNetworkLoads(true);
        browser.setWebViewClient(new WebViewClient(){
            @Override public void onPageFinished(WebView w,String url){
                if(version!=webVersion||!parent)return;
                w.evaluateJavascript("localStorage.clear();localStorage.length===0",ok->{
                    if(version!=webVersion||!parent)return;
                    if("true".equals(ok)&&store.remove(id)){
                        WebStorage.getInstance().deleteOrigin(origin.substring(0,origin.length()-1));
                        toast("Profiel verwijderd.");
                    }else toast("Verwijderen is niet volledig gelukt. Probeer opnieuw.");
                    profiles();
                });
            }
        });
        browser.loadDataWithBaseURL(origin,"<!doctype html><title>Profiel</title>","text/html","UTF-8",null);
    }
    private String origin(int id){return "https://child"+id+".kids.invalid/";}
    private int minutes(EditText input,int min){
        try{
            int n=Integer.parseInt(input.getText().toString());
            if(n>=min&&n<=1440)return n;
        }catch(NumberFormatException ignored){}
        input.setError("Vul "+min+" tot 1440 minuten in.");
        input.requestFocus();
        return -1;
    }
    private void schedule(){
        panel(1);
        String who=store.name(store.id());
        LinearLayout limits=card("Hoeveel mag "+who+" spelen?","Eén daglimiet voor alle spelletjes en apps samen.");
        int[] daily=stepper(limits,R.drawable.clock,BLUE,"Per dag",store.value("daily",60),5,600,5,n->n+" min");
        int[] games=stepper(limits,R.drawable.star,ORANGE,"Waarvan leerspelletjes",store.limit(Rules.GAMES),0,600,5,
                n->n==0?"Geen limiet":n+" min");
        int[] arcadeLimit=stepper(limits,R.drawable.apps,PURPLE,"Waarvan Spelhal",store.limit(Rules.ARCADE),0,600,5,
                n->n==0?"Uit":n+" min");
        String[] keys={"weekStart","weekEnd","weekendStart","weekendEnd","bed","wake"};
        int[] values={420,1200,420,1200,1200,420};
        for(int i=0;i<keys.length;i++)values[i]=store.value(keys[i],values[i]);
        LinearLayout when=card("Wanneer mag er gespeeld worden?","Tik op een tijd om die te wijzigen.");
        timeRange(when,R.drawable.today,TEAL,"Schooldagen","maandag – vrijdag",values,0);
        timeRange(when,R.drawable.today,GREEN,"Weekend","zaterdag – zondag",values,2);
        LinearLayout night=card("Bedtijd","Bedtijd gaat altijd voor, ook bij extra speeltijd.");
        timeRange(night,R.drawable.padlock,PURPLE,"Slapen","van bedtijd tot wakker",values,4);
        primary("Bewaren",()->{
            for(int i=0;i<6;i+=2)if(values[i]==values[i+1]){
                toast("Kies verschillende begin- en eindtijden.");return;
            }
            SharedPreferences.Editor edit=store.p.edit().putInt(store.key()+"daily",daily[0])
                    .putInt(store.key()+"limit."+Rules.GAMES,games[0])
                    .putInt(store.key()+"limit."+Rules.ARCADE,arcadeLimit[0]);
            for(int i=0;i<keys.length;i++)edit.putInt(store.key()+keys[i],values[i]);
            edit.apply();
            toast("Speeltijd bewaard.");
            parents();
        });
    }
    private String format(int time){return String.format(Locale.ROOT,"%02d:%02d",time/60,time%60);}
    private void permissions(){
        panel(2);
        text("Kies een app om toegang en speeltijd in te stellen.");
        if(!kiosk.ready()){
            List<String> missing=new ArrayList<>();
            if(!kiosk.home())missing.add("Startscherm");
            if(!kiosk.overlay())missing.add("Tijdbalk boven apps");
            if(!kiosk.usage())missing.add("Gebruikstoegang");
            text("Toegelaten apps zijn nog niet zichtbaar bij je kind."+(missing.isEmpty()?"":" Nog in te stellen: "+String.join(", ",missing)+"."));
            primary("Nu instellen",this::maintenance);
        }
        Map<String,String> installed=kiosk.installed();
        Set<String> approved=store.approved();
        if(installed.isEmpty()){text("Geen geschikte apps gevonden.");return;}
        List<String> sorted=new ArrayList<>(installed.keySet());
        sorted.sort(Comparator.comparing((String pkg)->!approved.contains(pkg))
                .thenComparing(installed::get,String.CASE_INSENSITIVE_ORDER));
        Boolean previous=null;
        for(String pkg:sorted){
            boolean allowed=approved.contains(pkg);
            if(previous==null||allowed!=previous){
                group(allowed?"Toegelaten":"Niet toegelaten");
            }
            previous=allowed;
            int limit=store.limit(pkg);
            String state=allowed?"✓  Toegelaten":"Geblokkeerd";
            String detail=allowed?(limit==0?"Daglimiet van het kind":limit+" min per dag"):"Tik om toegang te wijzigen";
            LinearLayout row=new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setPadding(dp(16),dp(12),dp(14),dp(12));
            row.setBackground(new android.graphics.drawable.RippleDrawable(
                    android.content.res.ColorStateList.valueOf(0x30288bbb),surface(0xfff3f8fc,15),null));
            row.setFocusable(true);
            row.setFilterTouchesWhenObscured(true);
            row.setContentDescription(installed.get(pkg)+", "+state+", "+detail);
            row.setOnClickListener(v->appPolicy(pkg,installed.get(pkg)));
            row.addView(appIcon(pkg),new LinearLayout.LayoutParams(dp(48),dp(48)));
            LinearLayout copy=new LinearLayout(this);
            copy.setOrientation(LinearLayout.VERTICAL);
            TextView title=label(installed.get(pkg),17);
            title.setTypeface(Typeface.DEFAULT_BOLD);
            title.setPadding(dp(14),0,dp(8),dp(2));
            TextView sub=label(detail,14);
            sub.setPadding(dp(14),0,dp(8),0);
            sub.setTextColor(0xff455f7b);
            copy.addView(title);copy.addView(sub);
            row.addView(copy,new LinearLayout.LayoutParams(0,-2,1));
            TextView pill=label(state,13);
            pill.setBackground(surface(allowed?MINT:0xffe1e9f1,18));
            pill.setTextColor(allowed?0xff135c49:INK);
            row.addView(pill);
            ImageView arrow=new ImageView(this);
            arrow.setImageResource(R.drawable.chevron);
            row.addView(arrow,new LinearLayout.LayoutParams(dp(26),dp(24)));
            LinearLayout.LayoutParams bounds=new LinearLayout.LayoutParams(-1,-2);
            bounds.bottomMargin=dp(7);
            list.addView(row,bounds);
        }
    }
    private ImageView appIcon(String pkg){
        ImageView icon=new ImageView(this);
        try{icon.setImageDrawable(getPackageManager().getApplicationIcon(pkg));}
        catch(PackageManager.NameNotFoundException e){icon.setImageDrawable(getPackageManager().getDefaultActivityIcon());}
        return icon;
    }
    private void appPolicy(String pkg,String title){
        panel(2);
        detailBack=this::permissions;
        button("‹  Alle apps",detailBack);
        list.addView(appIcon(pkg),new LinearLayout.LayoutParams(-1,dp(78)));
        TextView heading=text(title);
        heading.setTextSize(21);
        heading.setGravity(Gravity.CENTER);
        heading.setTypeface(Typeface.DEFAULT_BOLD);
        TextView identifier=text(pkg);
        identifier.setGravity(Gravity.CENTER);identifier.setTextSize(13);
        Switch enabled=new Switch(this);
        enabled.setText("Toestaan voor "+store.name(store.id()));
        enabled.setChecked(store.approved().contains(pkg));enabled.setMinHeight(dp(54));
        // Saved at once: a parent should not have to find the save button for this.
        enabled.setOnCheckedChangeListener((v,on)->{
            Set<String> now=store.approved();
            if(on&&kiosk.installed().containsKey(pkg))now.add(pkg);else now.remove(pkg);
            store.p.edit().putStringSet(store.key()+"apps",now).apply();
            toast(!on?title+" is niet meer toegelaten.":kiosk.ready()?title+" staat nu bij Mijn apps.":title+" is toegelaten. Rond eerst Tablet beheren af.");
        });
        list.addView(enabled);
        text("Minuten per dag · 0 betekent geen aparte limiet");
        EditText cap=input("Minuten",String.valueOf(store.limit(pkg)),InputType.TYPE_CLASS_NUMBER,4);
        primary("Bewaren",()->{
            int value=minutes(cap,0);
            if(value<0)return;
            Set<String> approved=store.approved();
            if(enabled.isChecked()&&kiosk.installed().containsKey(pkg))approved.add(pkg);
            else approved.remove(pkg);
            store.p.edit().putStringSet(store.key()+"apps",approved).putInt(store.key()+"limit."+pkg,value).apply();
            permissions();
        });
    }
    private void report(){
        panel(5);
        store.prune();
        Map<String,String> apps=kiosk.installed();
        apps.put(Rules.GAMES,"Leerspelletjes");
        apps.put(Rules.ARCADE,"Spelhal");
        Map<String,?> entries=store.p.getAll();
        Locale nl=Locale.forLanguageTag("nl-BE");
        long[] totals=new long[7];
        long week=0,max=1;
        for(int i=0;i<7;i++){totals[i]=store.used(LocalDate.now().minusDays(i),"total");week+=totals[i];max=Math.max(max,totals[i]);}
        LinearLayout overview=card("Afgelopen 7 dagen",nice(week)+" in totaal  ·  gemiddeld "+nice(week/7)+" per dag");
        LinearLayout chart=new LinearLayout(this);
        chart.setGravity(Gravity.BOTTOM);
        chart.setPadding(dp(4),dp(4),dp(4),0);
        for(int i=6;i>=0;i--){
            LocalDate date=LocalDate.now().minusDays(i);
            LinearLayout col=new LinearLayout(this);
            col.setOrientation(LinearLayout.VERTICAL);
            col.setGravity(Gravity.BOTTOM|Gravity.CENTER_HORIZONTAL);
            TextView v=label(totals[i]>0?String.valueOf(totals[i]/60000):"",13);
            v.setTextColor(0xff455f7b);
            v.setGravity(Gravity.CENTER);
            col.addView(v);
            View bar=new View(this);
            bar.setBackground(surface(i==0?TEAL:0xff8fb8dc,10));
            int h=(int)Math.max(dp(6),totals[i]*dp(120)/max);
            LinearLayout.LayoutParams bl=new LinearLayout.LayoutParams(dp(34),h);
            col.addView(bar,bl);
            String day=i==0?"vandaag":date.getDayOfWeek().getDisplayName(java.time.format.TextStyle.SHORT,nl).replace(".","");
            TextView d=label(day,13);
            d.setGravity(Gravity.CENTER);
            if(i==0)d.setTypeface(Typeface.DEFAULT_BOLD);
            col.addView(d);
            col.setContentDescription(day+": "+nice(totals[i]));
            chart.addView(col,new LinearLayout.LayoutParams(0,week==0?-2:dp(184),1));
        }
        overview.addView(chart);
        if(week==0){
            TextView empty=label("Nog geen speeltijd deze week. Zodra er gespeeld wordt, verschijnen hier de minuten per dag.",15);
            empty.setTextColor(0xff455f7b);
            empty.setGravity(Gravity.CENTER);
            overview.addView(empty);
        }
        TextView unit=label("minuten per dag",13);
        unit.setTextColor(0xff455f7b);
        overview.addView(unit);
        for(int i=0;i<7;i++){
            LocalDate date=LocalDate.now().minusDays(i);
            if(i>0&&totals[i]==0)continue;
            String prefix=store.day(date);
            String title=i==0?"Vandaag":date.format(DateTimeFormatter.ofPattern("EEEE d MMMM",nl));
            title=title.substring(0,1).toUpperCase(nl)+title.substring(1);
            LinearLayout day=card(title,null);
            List<String> used=new ArrayList<>();
            for(String key:entries.keySet()){
                if(!key.startsWith(prefix))continue;
                String pkg=key.substring(prefix.length());
                if(!pkg.equals("total")&&!pkg.equals("bonus")&&store.used(date,pkg)>0)used.add(pkg);
            }
            used.sort(Comparator.comparingLong((String pkg)->-store.used(date,pkg)));
            if(used.isEmpty()){
                TextView none=label("Nog niet gespeeld.",15);
                none.setTextColor(0xff455f7b);
                day.addView(none);
            }
            for(String pkg:used){
                long ms=store.used(date,pkg);
                View icon=pkg.equals(Rules.GAMES)?bubble(R.drawable.star,ORANGE,dp(44)):
                        pkg.equals(Rules.ARCADE)?bubble(R.drawable.apps,PURPLE,dp(44)):appIcon(pkg);
                LinearLayout row=tile(day,icon,apps.getOrDefault(pkg,pkg),null,pill(nice(ms),0xffe6f4ff,BLUE),null);
                ProgressBar meter=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);
                meter.setProgressTintList(android.content.res.ColorStateList.valueOf(pkg.equals(Rules.GAMES)?ORANGE:TEAL));
                meter.setMax(1000);
                meter.setProgress((int)(ms*1000/Math.max(1,totals[i])));
                LinearLayout copy=(LinearLayout)row.getChildAt(1);
                LinearLayout.LayoutParams ml=new LinearLayout.LayoutParams(-1,dp(10));
                ml.setMargins(dp(14),dp(6),dp(12),0);
                copy.addView(meter,ml);
            }
            TextView total=pill("Totaal  "+nice(totals[i]),MINT,0xff135c49);
            LinearLayout.LayoutParams tl=new LinearLayout.LayoutParams(-2,-2);
            tl.gravity=Gravity.END;
            tl.topMargin=dp(4);
            day.addView(total,tl);
        }
    }
}

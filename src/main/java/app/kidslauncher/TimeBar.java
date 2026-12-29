package app.kidslauncher;

import android.content.Context;
import android.graphics.*;
import android.graphics.drawable.*;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.widget.*;

/** Floating bar above an approved app: friend, time left and a way back. Folds itself after five seconds. */
final class TimeBar {
    private final WindowManager windows;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final LinearLayout bar;
    private final TextView name,time,back;
    private final ImageView friend;
    private final float density;
    private final Runnable fold=()->folded(true);
    private boolean small,last;

    /** Returns null when Android does not allow the bar; the app and its time limit work without it. */
    static TimeBar open(Context c,Store store,String pkg,Runnable leave){
        if(!Settings.canDrawOverlays(c))return null;
        try{return new TimeBar(c,store,pkg,leave);}
        catch(RuntimeException e){return null;}
    }
    private TimeBar(Context c,Store store,String pkg,Runnable leave){
        windows=c.getSystemService(WindowManager.class);
        density=c.getResources().getDisplayMetrics().density;
        bar=new LinearLayout(c);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setElevation(dp(6));
        friend=new ImageView(c);
        friend.setImageResource(Home.friendImage(store,store.id()));
        friend.setBackground(shape(0xffffe9a8));
        friend.setContentDescription("Balkje groter of kleiner");
        friend.setOnClickListener(v->{folded(!small);later();});
        name=label(c,title(c,pkg),0xff20355a);
        name.setMaxWidth(dp(260));
        name.setSingleLine();
        name.setEllipsize(android.text.TextUtils.TruncateAt.END);
        time=label(c,"",0xff23518a);
        back=label(c,"Terug",Color.WHITE);
        back.setBackground(shape(0xffc93f1f));
        back.setPadding(dp(24),0,dp(24),0);
        back.setOnClickListener(v->leave.run());
        bar.addView(friend);
        bar.addView(name,new LinearLayout.LayoutParams(-2,-2));
        bar.addView(time,new LinearLayout.LayoutParams(-2,-2));
        bar.addView(back,new LinearLayout.LayoutParams(-2,dp(54)));
        folded(false);
        WindowManager.LayoutParams place=new WindowManager.LayoutParams(-2,-2,WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,PixelFormat.TRANSLUCENT);
        place.gravity=Gravity.TOP|Gravity.CENTER_HORIZONTAL;
        place.y=dp(8);
        place.setTitle("KidsLauncher tijd");
        windows.addView(bar,place);
        later();
    }
    void update(long left){
        time.setText(left<=Rules.MINUTE?"⌛ Nog 1 minuut!":"⌛ "+(left+Rules.MINUTE-1)/Rules.MINUTE+" min");
        boolean now=left<=Rules.MINUTE;
        if(now==last)return;
        last=now;
        folded(false);
        later();
    }
    void close(){
        handler.removeCallbacksAndMessages(null);
        try{windows.removeViewImmediate(bar);}catch(RuntimeException ignored){}
    }
    private void later(){
        handler.removeCallbacks(fold);
        if(!last)handler.postDelayed(fold,5000);
    }
    private void folded(boolean on){
        small=on;
        int size=dp(on?42:54);
        friend.setLayoutParams(new LinearLayout.LayoutParams(size,size));
        name.setVisibility(on?View.GONE:View.VISIBLE);
        back.setVisibility(on?View.GONE:View.VISIBLE);
        time.setTextColor(last?0xff8a3b00:0xff23518a);
        time.setTextSize(on?17:21);
        bar.setBackground(shape(last?0xffffe2a8:0xf5ffffff));
        bar.setPadding(dp(6),dp(5),dp(on?10:6),dp(5));
    }
    private static String title(Context c,String pkg){
        try{return c.getPackageManager().getApplicationInfo(pkg,0).loadLabel(c.getPackageManager()).toString();}
        catch(android.content.pm.PackageManager.NameNotFoundException e){return "";}
    }
    private TextView label(Context c,String value,int color){
        TextView v=new TextView(c);
        v.setText(value);v.setTextColor(color);v.setTextSize(21);
        v.setTypeface(Typeface.DEFAULT_BOLD);
        v.setGravity(Gravity.CENTER);
        v.setPadding(dp(12),0,dp(12),0);
        return v;
    }
    private GradientDrawable shape(int color){
        GradientDrawable d=new GradientDrawable();
        d.setColor(color);d.setCornerRadius(dp(40));
        return d;
    }
    private int dp(int value){return Math.round(value*density);}
}

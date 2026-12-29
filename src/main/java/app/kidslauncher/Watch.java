package app.kidslauncher;

import android.app.*;
import android.content.*;
import android.os.*;

// Times an approved app. As an ordinary launcher it also keeps running to guard the tablet until a parent leaves.
public final class Watch extends Service {
    private final Handler handler=new Handler(Looper.getMainLooper());
    private Store store;
    private Kiosk kiosk;
    private String pkg;
    private boolean interactive;
    private TimeBar bar;

    @Override public IBinder onBind(Intent intent){return null;}
    @Override public void onCreate(){
        store=new Store(this);
        kiosk=new Kiosk(this);
        NotificationManager nm=getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel("timer","Speeltijd",NotificationManager.IMPORTANCE_LOW));
        startForeground(1,new Notification.Builder(this,"timer").setSmallIcon(R.drawable.friend)
                .setContentTitle("KidsLauncher houdt de speeltijd bij").setOngoing(true).build());
        IntentFilter filter=new IntentFilter(Intent.ACTION_SCREEN_OFF);
        filter.addAction(Intent.ACTION_SCREEN_ON);
        if(Build.VERSION.SDK_INT>=33)registerReceiver(screen,filter,RECEIVER_NOT_EXPORTED);
        else registerReceiver(screen,filter);
        interactive=getSystemService(PowerManager.class).isInteractive();
    }
    private final BroadcastReceiver screen=new BroadcastReceiver(){
        @Override public void onReceive(Context c,Intent intent){
            interactive=getSystemService(PowerManager.class).isInteractive();
            tick();
        }
    };
    @Override public int onStartCommand(Intent intent,int flags,int id){
        pkg=intent==null?null:intent.getStringExtra("app");
        try{
            if(pkg==null&&kiosk.launcher()){
                closeBar();
                handler.removeCallbacksAndMessages(null);
                handler.postDelayed(this::tick,1000);
            }
            else if(pkg==null)finishSession("De sessie is beëindigd.");
            else{
                kiosk.open(pkg,store);
                if(bar!=null)bar.close();
                bar=TimeBar.open(this,store,pkg,()->finishSession(null));
                tick();
            }
        }catch(RuntimeException e){finishSession("Deze app kan niet veilig openen.");}
        return START_STICKY;
    }
    private void tick(){
        handler.removeCallbacksAndMessages(null);
        boolean guard=kiosk.launcher();
        if(guard&&interactive&&!Home.visible&&!getSystemService(KeyguardManager.class).isKeyguardLocked()){
            String front=kiosk.front();
            if(!kiosk.harmless(front,pkg!=null)&&!front.equals(pkg)){
                if(pkg!=null)finishSession(null);
                else{goHome();handler.postDelayed(this::tick,1000);}
                return;
            }
        }
        if(pkg==null){
            if(guard)handler.postDelayed(this::tick,1000);
            else stopSelf();
            return;
        }
        store.track(interactive?pkg:null);
        String reason=store.reason(pkg);
        if(reason!=null||!kiosk.ready()||!store.approved().contains(pkg)){
            finishSession(reason);
            return;
        }
        if(bar!=null)bar.update(store.playLeft(pkg));
        handler.postDelayed(this::tick,1000);
    }
    private void closeBar(){if(bar!=null){bar.close();bar=null;}}
    private void finishSession(String reason){
        closeBar();
        store.track(null);
        pkg=null;
        if(reason!=null)store.p.edit().putString("notice",reason).apply();
        kiosk.restrict();
        goHome();
        if(kiosk.launcher())handler.postDelayed(this::tick,1000);
        else stopSelf();
    }
    private void goHome(){
        startActivity(new Intent(this,Home.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP));
    }
    @Override public void onDestroy(){
        closeBar();
        handler.removeCallbacksAndMessages(null);
        unregisterReceiver(screen);
        if(pkg!=null)store.track(null);
        super.onDestroy();
    }
}

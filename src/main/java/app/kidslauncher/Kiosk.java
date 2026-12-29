package app.kidslauncher;

import android.app.*;
import android.app.admin.DevicePolicyManager;
import android.content.*;
import android.content.pm.*;
import android.os.UserManager;
import java.util.*;

final class Kiosk {
    private final Context c;
    private final DevicePolicyManager policy;
    private final ComponentName admin;
    private final String self;
    Kiosk(Context c){
        this.c=c;
        policy=c.getSystemService(DevicePolicyManager.class);
        admin=new ComponentName(c,Admin.class);
        self=c.getPackageName();
    }
    /** Default home screen, chosen by the parent. */
    boolean home(){
        ResolveInfo info=c.getPackageManager().resolveActivity(homeIntent(),PackageManager.MATCH_DEFAULT_ONLY);
        return info!=null&&self.equals(info.activityInfo.packageName);
    }
    boolean overlay(){return android.provider.Settings.canDrawOverlays(c);}
    boolean usage(){
        return c.getSystemService(AppOpsManager.class).unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS,
                android.os.Process.myUid(),self)==AppOpsManager.MODE_ALLOWED;
    }
    /** Ordinary launcher without device ownership: Watch brings the child back from anything that is not allowed. */
    boolean launcher(){return !owner()&&home()&&overlay()&&usage();}
    /** Approved apps may open: either Android locks the tablet, or Watch guards it. */
    boolean ready(){return locked()||launcher();}
    private String front;
    private long seen;
    /** Package of the app on screen, or null when unknown. */
    String front(){
        long now=System.currentTimeMillis();
        android.app.usage.UsageEvents events=c.getSystemService(android.app.usage.UsageStatsManager.class)
                .queryEvents(seen==0?now-600000:seen-2000,now);
        seen=now;
        android.app.usage.UsageEvents.Event e=new android.app.usage.UsageEvents.Event();
        while(events!=null&&events.getNextEvent(e))
            if(e.getEventType()==android.app.usage.UsageEvents.Event.ACTIVITY_RESUMED)front=e.getPackageName();
        return front;
    }
    /** Parts of Android that may appear by themselves, such as the keyboard and permission questions. */
    boolean harmless(String pkg,boolean duringApp){
        if(pkg==null||pkg.equals(self)||pkg.equals("android")||pkg.equals("com.android.systemui"))return true;
        String keyboard=android.provider.Settings.Secure.getString(c.getContentResolver(),"default_input_method");
        if(keyboard!=null&&keyboard.startsWith(pkg+"/"))return true;
        return duringApp&&(pkg.equals("com.google.android.gms")||pkg.endsWith(".permissioncontroller"));
    }
    boolean owner(){return policy.isDeviceOwnerApp(self);}
    boolean locked(){
        return owner() && c.getSystemService(ActivityManager.class).getLockTaskModeState()==ActivityManager.LOCK_TASK_MODE_LOCKED;
    }
    /** Screen pinning without device ownership: blocks the notification shade and recent apps. */
    boolean pinned(){
        return c.getSystemService(ActivityManager.class).getLockTaskModeState()!=ActivityManager.LOCK_TASK_MODE_NONE;
    }
    private long lastPinRequest;
    void pin(Activity a){
        if(launcher()){
            // A pinned screen would keep approved apps from opening.
            if(pinned())try{a.stopLockTask();}catch(RuntimeException ignored){}
            return;
        }
        if(owner()||pinned())return;
        long now=android.os.SystemClock.elapsedRealtime();
        if(lastPinRequest!=0&&now-lastPinRequest<60000)return;
        lastPinRequest=now;
        try{a.startLockTask();}catch(RuntimeException ignored){}
    }
    static Intent homeIntent(){return new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME);}
    void restrict(){
        if(!owner())return;
        policy.setLockTaskPackages(admin,new String[]{self});
        policy.addUserRestriction(admin,UserManager.DISALLOW_CREATE_WINDOWS);
    }
    void enter(Activity a){
        if(!owner())return;
        restrict();
        IntentFilter filter=new IntentFilter(Intent.ACTION_MAIN);
        filter.addCategory(Intent.CATEGORY_HOME);
        filter.addCategory(Intent.CATEGORY_DEFAULT);
        policy.addPersistentPreferredActivity(admin,filter,new ComponentName(c,Home.class));
        policy.setLockTaskFeatures(admin,DevicePolicyManager.LOCK_TASK_FEATURE_HOME |
                DevicePolicyManager.LOCK_TASK_FEATURE_BLOCK_ACTIVITY_START_IN_TASK);
        if(!locked())a.startLockTask();
    }
    Intent maintenanceIntent(){
        for(ResolveInfo info:c.getPackageManager().queryIntentActivities(homeIntent(),PackageManager.MATCH_SYSTEM_ONLY)){
            ActivityInfo a=info.activityInfo;
            if(a.exported&&!"android".equals(a.packageName)&&!self.equals(a.packageName))
                return homeIntent().setComponent(new ComponentName(a.packageName,a.name)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        }
        return null;
    }
    void exit(Activity a, Intent launcher){
        if(locked()||pinned()){
            try{a.stopLockTask();}catch(RuntimeException ignored){}
        }
        if(owner()){
            policy.clearPackagePersistentPreferredActivities(admin,self);
            policy.clearUserRestriction(admin,UserManager.DISALLOW_CREATE_WINDOWS);
        }
        a.startActivity(launcher);
    }
    /** Gives up device ownership for good, so the tablet never needs a factory reset to get rid of the lock. */
    @SuppressWarnings("deprecation")
    void release(Activity a){
        if(!owner())return;
        try{a.stopLockTask();}catch(RuntimeException ignored){}
        policy.setLockTaskPackages(admin,new String[0]);
        policy.clearPackagePersistentPreferredActivities(admin,self);
        policy.clearUserRestriction(admin,UserManager.DISALLOW_CREATE_WINDOWS);
        policy.clearDeviceOwnerApp(self);
    }
    Map<String,String> installed(){
        PackageManager pm=c.getPackageManager();
        Set<String> excluded=new HashSet<>(Arrays.asList(self,"com.android.settings","com.android.vending",
                "com.sec.android.app.samsungapps","com.android.systemui","com.google.android.packageinstaller",
                "com.android.packageinstaller","com.android.permissioncontroller","com.google.android.permissioncontroller"));
        for(ResolveInfo r:pm.queryIntentActivities(homeIntent(),0))excluded.add(r.activityInfo.packageName);
        Map<String,String> apps=new TreeMap<>();
        Intent query=new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
        for(ResolveInfo r:pm.queryIntentActivities(query,0)){
            ActivityInfo a=r.activityInfo;
            if(!a.exported||!a.enabled||excluded.contains(a.packageName)||a.permission!=null)continue;
            apps.put(a.packageName,a.applicationInfo.loadLabel(pm).toString());
        }
        return apps;
    }
    void open(String pkg,Store store){
        if(!ready()||!store.approved().contains(pkg)||store.reason(pkg)!=null||!installed().containsKey(pkg))
            throw new SecurityException();
        Intent intent=c.getPackageManager().getLaunchIntentForPackage(pkg);
        if(intent==null||intent.getComponent()==null||!pkg.equals(intent.getComponent().getPackageName()))
            throw new ActivityNotFoundException();
        if(!owner()){
            c.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED));
            return;
        }
        policy.setLockTaskPackages(admin,new String[]{self,pkg});
        // The time bar floats above the app; restrict() blocks floating windows again afterwards.
        policy.clearUserRestriction(admin,UserManager.DISALLOW_CREATE_WINDOWS);
        ActivityOptions options=ActivityOptions.makeBasic();
        options.setLockTaskEnabled(true);
        c.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TASK),options.toBundle());
    }
}

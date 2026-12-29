package app.kidslauncher;

import android.content.*;
import android.os.SystemClock;
import java.time.*;
import java.util.*;

final class Store {
    final SharedPreferences p;
    Store(Context context) { p = context.getSharedPreferences("family", Context.MODE_PRIVATE); }
    int id() { return p.getInt("current", 0); }
    String key() { return "child." + id() + "."; }
    String name(int i) { return p.getString("child."+i+".name", "Kind"); }
    int count() { return p.getInt("count",1); }
    List<Integer> ids(){
        List<Integer> ids=new ArrayList<>();
        if(!p.getBoolean("firstRemoved",false))ids.add(0);
        for(int i=1;i<count();i++)if(p.contains("child."+i+".name"))ids.add(i);
        return ids;
    }
    boolean remove(int index){
        List<Integer> remaining=ids();
        if(!remaining.remove(Integer.valueOf(index)))return false;
        SharedPreferences.Editor edit=p.edit();
        for(String k:p.getAll().keySet())if(Rules.belongsTo(k,index))edit.remove(k);
        if(index==0)edit.putBoolean("firstRemoved",true);
        edit.putInt("current",Rules.afterRemoval(id(),index,remaining));
        return edit.commit();
    }
    int value(String key,int fallback) { return p.getInt(key()+key, fallback); }
    Set<String> approved() { return new HashSet<>(p.getStringSet(key()+"apps", Collections.emptySet())); }
    boolean paused() { return p.getBoolean("paused",false); }
    String day(LocalDate date) { return key()+"day."+date+"."; }
    long used(LocalDate date,String app) { return p.getLong(day(date)+app,0); }
    long remaining(LocalDate date) {
        return Rules.remaining(value("daily",60),p.getInt(day(date)+"bonus",0),used(date,"total"));
    }
    int limit(String app) { return value("limit."+app,Rules.defaultLimit(app)); }
    long appLeft(LocalDate date,String app) {
        return Rules.unlimited(app,limit(app)) ? Long.MAX_VALUE : Rules.remaining(limit(app),0,used(date,app));
    }
    String reason(String app) {
        LocalDateTime now=LocalDateTime.now();
        LocalDate date=now.toLocalDate();
        String type=Rules.weekend(date)?"weekend":"week";
        return Rules.block(paused(),now,value(type+"Start",420),value(type+"End",1200),
                value("bed",1200),value("wake",420),remaining(date),app==null?Long.MAX_VALUE:appLeft(date,app));
    }
    /** What the child can still play now: day limit, own limit of this part, and bedtime or play window. */
    long playLeft(String app) {
        LocalDateTime now=LocalDateTime.now();
        LocalDate date=now.toLocalDate();
        String type=Rules.weekend(date)?"weekend":"week";
        return Math.min(Math.min(remaining(date),appLeft(date,app)),
                Rules.untilClosed(now,value(type+"Start",420),value(type+"End",1200),value("bed",1200)));
    }
    /** Share of the hourglass that is still full. */
    double playShare(String app) {
        LocalDate date=LocalDate.now();
        long left=playLeft(app);
        long used=used(date,appLeft(date,app)<remaining(date)?app:"total");
        return left/(double)Math.max(1,left+used);
    }
    void bonus(int minutes) {
        String k=day(LocalDate.now())+"bonus";
        p.edit().putInt(k,Math.min(1440,p.getInt(k,0)+minutes)).apply();
    }
    void prune() {
        String prefix=key()+"day.";
        String oldest=day(LocalDate.now().minusDays(6));
        SharedPreferences.Editor edit=p.edit();
        for(String k:p.getAll().keySet()) if(k.startsWith(prefix)&&k.compareTo(oldest)<0) edit.remove(k);
        edit.apply();
    }

    // Only one timer owns the session. Both callers run on the app's main thread.
    private static long since;
    private static String running;
    private static int child;
    void track(String next) {
        long now=SystemClock.elapsedRealtime();
        if(running!=null && child==id() && now>since){
            long delta=now-since;
            LocalDate today=LocalDate.now();
            long afterMidnight=Duration.between(today.atStartOfDay(ZoneId.systemDefault()),ZonedDateTime.now()).toMillis();
            long todayMs=Math.min(delta,Math.max(0,afterMidnight));
            add(today,todayMs);
            if(delta>todayMs)add(today.minusDays(1),delta-todayMs);
        }
        running=next;
        since=now;
        child=id();
    }
    private void add(LocalDate date,long delta) {
        p.edit().putLong(day(date)+"total",used(date,"total")+delta)
                .putLong(day(date)+running,used(date,running)+delta).apply();
    }
}

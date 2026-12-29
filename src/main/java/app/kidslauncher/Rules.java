package app.kidslauncher;

import java.time.*;

final class Rules {
    static final long MINUTE = 60000L;
    static final String GAMES = "games";
    static final String ARCADE = "arcade";
    static final String APP_OVER = "De tijd voor deze app is op";
    /** The arcade starts with its own cap; learning games and apps have none until a parent sets one. */
    static int defaultLimit(String app) { return ARCADE.equals(app) ? 20 : 0; }
    /** Zero means "no separate limit", except for the arcade, where it means "off". */
    static boolean unlimited(String app,int limit) { return limit==0 && !ARCADE.equals(app); }
    static boolean inside(int now, int from, int until) {
        return from < until ? now >= from && now < until : now >= from || now < until;
    }

    static String block(boolean paused, LocalDateTime time, int open, int close, int bed, int wake,
                        long left, long appLeft) {
        int now = time.getHour()*60 + time.getMinute();
        if (paused) return "Even pauze";
        if (inside(now, bed, wake)) return "Het is bedtijd";
        if (!inside(now, open, close)) return "Het is nu geen speeltijd";
        if (left <= 0) return "De speeltijd voor vandaag is op";
        if (appLeft <= 0) return APP_OVER;
        return null;
    }

    static boolean weekend(LocalDate date) {
        return date.getDayOfWeek().getValue() >= 6;
    }

    static long remaining(int limit, int bonus, long used) {
        return Math.max(0, (limit + (long)bonus)*MINUTE - used);
    }

    /** Time until bedtime or the end of the play window, whichever comes first. Only meaningful while playing is allowed. */
    static long untilClosed(LocalDateTime time,int open,int close,int bed) {
        long now=time.toLocalTime().toNanoOfDay()/1000000, day=1440*MINUTE;
        long toBed=Math.floorMod(bed*MINUTE-now,day);
        long toClose=open==close?day:Math.floorMod(close*MINUTE-now,day);
        return Math.min(toBed==0?day:toBed,toClose==0?day:toClose);
    }

    static boolean belongsTo(String key,int id) {
        return id>=0 && key.startsWith("child."+id+".");
    }
    static int afterRemoval(int active,int removed,java.util.List<Integer> remaining) {
        if(active!=removed)return active;
        return remaining.isEmpty()?-1:remaining.get(0);
    }

    static boolean validPin(String text) { return text != null && text.matches("[0-9]{6}"); }

    static long cooldown(int failures) {
        return failures < 5 ? 0 : Math.min(900, 30L << Math.min(failures - 5, 5))*1000;
    }

    static String duration(long ms) {
        long seconds = ms / 1000;
        return seconds/60 + " min " + seconds%60 + " s";
    }
}

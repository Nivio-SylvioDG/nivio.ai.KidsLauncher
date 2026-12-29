package app.kidslauncher;

import org.junit.Test;
import java.time.*;
import static org.junit.Assert.*;

public class RulesTest {
    private String reason(int hour,int minute,long left,long appLeft) {
        return Rules.block(false,LocalDateTime.of(2026,12,19,hour,minute),
                480,1200,1260,420,left,appLeft);
    }
    @Test public void scheduleIncludesStartOnly(){
        assertNotNull(reason(7,59,1,1));
        assertNull(reason(8,0,1,1));
        assertNull(reason(19,59,1,1));
        assertNotNull(reason(20,0,1,1));
        assertTrue(Rules.inside(30,1380,90));
        assertFalse(Rules.inside(90,1380,90));
    }
    @Test public void bedOverridesBonusAndSchedule(){
        assertEquals("Het is bedtijd",reason(21,0,999,999));
        assertEquals("Het is bedtijd",reason(0,0,999,999));
        assertEquals("Het is bedtijd",reason(6,59,999,999));
        assertEquals("Het is nu geen speeltijd",reason(7,0,999,999));
    }
    @Test public void weekendIsLocal(){
        LocalDate sat=LocalDate.of(2026,12,19);
        assertFalse(Rules.weekend(sat.minusDays(1)));
        assertTrue(Rules.weekend(sat));
        assertTrue(Rules.weekend(sat.plusDays(1)));
        assertFalse(Rules.weekend(sat.plusDays(2)));
    }
    @Test public void cutoffAndExtraTime(){
        long hour=60*Rules.MINUTE;
        assertEquals(0,Rules.remaining(60,0,hour+1));
        assertEquals(1,Rules.remaining(60,0,hour-1));
        for(int bonus:new int[]{5,10,15}){
            long left=Rules.remaining(60,bonus,hour);
            assertEquals(bonus*Rules.MINUTE,left);
            assertNull(reason(10,0,left,1));
            assertNotNull(reason(10,0,left,0));
        }
        assertNotNull(reason(10,0,0,Long.MAX_VALUE));
    }
    @Test public void manualPauseWins(){
        assertEquals("Even pauze",Rules.block(true,LocalDateTime.now(),420,1200,1200,420,0,0));
    }
    @Test public void pinShapeAndBackoff(){
        assertFalse(Rules.validPin(null));
        assertFalse(Rules.validPin("x".repeat(6)));
        assertFalse(Rules.validPin("0".repeat(5)));
        assertFalse(Rules.validPin("0".repeat(7)));
        assertTrue(Rules.validPin("0".repeat(6)));
        assertEquals(0,Rules.cooldown(4));
        assertEquals(30000,Rules.cooldown(5));
        assertEquals(60000,Rules.cooldown(6));
        assertEquals(900000,Rules.cooldown(100));
    }

    @Test public void removingChildOnlyMatchesExactNamespace(){
        assertTrue(Rules.belongsTo("child.1.day.2026-12-19.total",1));
        assertTrue(Rules.belongsTo("child.1.apps",1));
        assertFalse(Rules.belongsTo("child.10.name",1));
        assertFalse(Rules.belongsTo("proof",1));
        assertFalse(Rules.belongsTo("child.-1.name",-1));
    }
    @Test public void profileSelectionAfterDeletion(){
        assertEquals(4,Rules.afterRemoval(4,2,java.util.List.of(0,4)));
        assertEquals(4,Rules.afterRemoval(0,0,java.util.List.of(4,8)));
        assertEquals(-1,Rules.afterRemoval(4,4,java.util.List.of()));
    }
    @Test public void hourglassStopsAtBedtimeOrWindow(){
        java.time.LocalDateTime t=java.time.LocalDateTime.of(2026,12,23,19,30,30);
        org.junit.Assert.assertEquals(29*60000L+30000,Rules.untilClosed(t,420,1200,1230));
        org.junit.Assert.assertEquals(14*60000L+30000,Rules.untilClosed(t,420,1200,1185));
        org.junit.Assert.assertEquals(59*60000L+30000,Rules.untilClosed(t,420,420,1230));
        org.junit.Assert.assertEquals(5*60*60000L-30000,Rules.untilClosed(t,420,30,60));
    }
    @Test public void arcadeHasItsOwnCap(){
        assertEquals(20,Rules.defaultLimit(Rules.ARCADE));
        assertEquals(0,Rules.defaultLimit(Rules.GAMES));
        assertTrue(Rules.unlimited(Rules.GAMES,0));
        assertFalse(Rules.unlimited(Rules.ARCADE,0));
        assertFalse(Rules.unlimited(Rules.GAMES,5));
        assertEquals(0,Rules.remaining(0,0,0));
    }
}

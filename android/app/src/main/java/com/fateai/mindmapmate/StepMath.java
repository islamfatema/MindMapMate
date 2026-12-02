package com.fateai.mindmapmate;

/** Pure step arithmetic, kept apart from Android so it can be unit tested. */
final class StepMath {

    static final long RESTART_TOLERANCE_MS = 120000;
    static final long MAX_JUMP = 100000;

    private StepMath() {}

    /**
     * Steps to add for a new sensor total. The sensor counts from the last phone restart.
     *
     * @param lastCount previous total, or -1 when there is none yet
     * @param sameDay whether the previous reading was today
     * @param continuous whether the service has been running since the previous reading
     */
    static long delta(long lastCount, long lastBoot, long count, long boot, boolean sameDay, boolean continuous) {
        if (lastCount < 0) return 0;
        /* After a break that crossed midnight nobody knows which day the steps belong to. */
        if (!sameDay && !continuous) return 0;
        boolean restarted = count < lastCount || Math.abs(boot - lastBoot) > RESTART_TOLERANCE_MS;
        long d = restarted ? count : count - lastCount;
        return d < 0 || d > MAX_JUMP ? 0 : d;
    }
}

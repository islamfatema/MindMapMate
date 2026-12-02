package com.fateai.mindmapmate;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class StepMathTest {

    @Test
    public void firstReadingClaimsNothing() {
        assertEquals(0, StepMath.delta(-1, 0, 5000, 0, false, false));
    }

    @Test
    public void walking() {
        assertEquals(50, StepMath.delta(5000, 0, 5050, 10, true, true));
        assertEquals(50, StepMath.delta(5000, 0, 5050, 10, true, false));
    }

    @Test
    public void phoneRestart() {
        assertEquals(30, StepMath.delta(5000, 0, 30, 9000000, true, false));
        assertEquals(6000, StepMath.delta(5000, 0, 6000, 9000000, true, false));
    }

    @Test
    public void midnight() {
        assertEquals(7, StepMath.delta(100, 0, 107, 0, false, true));
        assertEquals(0, StepMath.delta(100, 0, 900, 0, false, false));
    }

    @Test
    public void impossibleJump() {
        assertEquals(0, StepMath.delta(10, 0, 9000000, 0, true, true));
    }
}

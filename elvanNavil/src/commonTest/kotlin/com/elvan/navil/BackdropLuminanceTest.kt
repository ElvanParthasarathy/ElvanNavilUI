package com.elvan.navil

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

class BackdropLuminanceTest {
    @Test
    fun averageLuminanceHandlesEmptyBlackWhiteAndGrey() {
        assertNull(averageLuminanceFromArgb(intArrayOf()))
        assertEquals(0f, averageLuminanceFromArgb(intArrayOf(0xFF000000.toInt()))!!, 0.001f)
        assertEquals(1f, averageLuminanceFromArgb(intArrayOf(0xFFFFFFFF.toInt()))!!, 0.001f)
        assertEquals(0.502f, averageLuminanceFromArgb(intArrayOf(0xFF808080.toInt()))!!, 0.01f)
        assertEquals(0.5f, averageLuminanceFromArgb(intArrayOf(0xFF000000.toInt(), 0xFFFFFFFF.toInt()))!!, 0.001f)
    }

    @Test
    fun adaptiveAlphaRespondsMonotonicallyToBackdropLuminance() {
        val darkOnBlack = resolveDarkModeAdaptiveAlpha(0f)
        val darkOnWhite = resolveDarkModeAdaptiveAlpha(1f)
        assertEquals(0.62f, darkOnBlack, 0.001f)
        assertTrue(darkOnWhite > darkOnBlack + 0.15f)

        val lightOnBlack = resolveLightModeAdaptiveAlpha(0f)
        val lightOnWhite = resolveLightModeAdaptiveAlpha(1f)
        assertTrue(lightOnBlack > lightOnWhite)
    }
}

package com.elvan.navil


import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.grid.LazyGridState
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class ElvanHeaderStateTest {
    @Test
    fun foldSurvivesARangeChange() {
        // Insets arriving shrink the range: a folded header must stay fully folded, a half one half
        val header = ElvanHeaderState(1f).apply { rangePx = 400f }
        assertEquals(400f, header.collapsedPx)
        header.rangePx = 300f
        assertEquals(300f, header.collapsedPx)
        header.snapToPx(150f)
        header.rangePx = 600f
        assertEquals(300f, header.collapsedPx)
    }

    @Test
    fun snapsAreClampedAndIgnoredWithoutARange() {
        val header = ElvanHeaderState(0f).apply { rangePx = 200f }
        header.snapToPx(-50f)
        assertEquals(0f, header.progress)
        header.snapToPx(900f)
        assertEquals(1f, header.progress)
        header.rangePx = 0f
        header.snapToPx(0f)
        assertEquals(1f, header.progress)
    }

    @Test
    fun pillLiftsOnceThePageScrollsPastTheMark() {
        val header = ElvanHeaderState(0f).apply { rangePx = 200f; pillLiftPx = 150f }
        val atTop = LazyListState(0, 0)
        assertFalse(header.isPillLifted(atTop))
        header.snapToPx(140f)
        assertFalse(header.isPillLifted(atTop))
        assertTrue(header.isPillLifted(LazyListState(0, 20)))
        assertTrue(header.isPillLifted(LazyListState(3, 0)))
    }

    @Test
    fun aGridLiftsThePillLikeAList() {
        val header = ElvanHeaderState(0f).apply { rangePx = 200f; pillLiftPx = 150f }
        assertFalse(header.isPillLifted(LazyGridState(0, 0).asElvanScroll()))
        header.snapToPx(140f)
        assertTrue(header.isPillLifted(LazyGridState(0, 20).asElvanScroll()))
        assertTrue(header.isPillLifted(LazyGridState(3, 0).asElvanScroll()))
        // Wrappers of one state are equal, so the shell's remember() keys don't reset the header each frame
        val grid = LazyGridState()
        assertEquals(grid.asElvanScroll(), grid.asElvanScroll())
    }
}

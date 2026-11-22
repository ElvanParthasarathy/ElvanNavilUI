package com.elvan.navil

import androidx.compose.animation.core.AnimationSpec
import androidx.compose.animation.core.animate
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.setValue

/**
 * The one source of truth for how far the large header has folded, like the offset of a One UI app bar:
 * the expanded title, the pill bar, the page's top spacer and the navbar all read it.
 *
 * Kept as a fraction (0 open, 1 folded), so when the fold range changes (insets arriving on a page's second
 * frame, rotation) the header stays exactly as open as it was, with no leftover offset or title jump.
 */
@Stable
class ElvanHeaderState(initialProgress: Float) {
    var progress by mutableFloatStateOf(initialProgress.coerceIn(0f, 1f))
        private set

    /** Pixels the header travels from open to folded. Set by the shell each composition; 0 for the small fixed header. */
    var rangePx = 0f
        internal set

    /** Page scroll (header fold + list offset) past which the pills sit over content: their frosted shape shows. */
    internal var pillLiftPx = 0f

    val collapsedPx: Float get() = progress * rangePx

    fun snapToPx(px: Float) {
        if (rangePx > 0f) progress = (px / rangePx).coerceIn(0f, 1f)
    }

    fun snapTo(fraction: Float) {
        progress = fraction.coerceIn(0f, 1f)
    }

    suspend fun animateToPx(targetPx: Float, animationSpec: AnimationSpec<Float>, initialVelocity: Float = 0f) {
        animate(collapsedPx, targetPx, initialVelocity, animationSpec) { value, _ -> snapToPx(value) }
    }

    fun isPillLifted(scroll: ElvanScrollPosition): Boolean =
        scroll.firstVisibleItemIndex > 0 || collapsedPx + scroll.firstVisibleItemScrollOffset > pillLiftPx

    fun isPillLifted(list: LazyListState): Boolean = isPillLifted(list.asElvanScroll())
}


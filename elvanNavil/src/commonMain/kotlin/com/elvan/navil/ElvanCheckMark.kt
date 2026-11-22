package com.elvan.navil

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.Dp

/**
 * A round tick that fills smoothly: the empty ring fades into the filled tick with a small pop, and the colour
 * blends between the two, instead of swapping in one frame.
 */
@Composable
fun ElvanCheckMark(
    selected: Boolean,
    selectedTint: Color,
    idleTint: Color,
    size: Dp,
    modifier: Modifier = Modifier
) {
    val on by androidx.compose.animation.core.animateFloatAsState(
        if (selected) 1f else 0f,
        tween(460, easing = CubicBezierEasing(0.34f, 1.35f, 0.64f, 1f)),
        label = "checkMark"
    )
    val tint = androidx.compose.ui.graphics.lerp(idleTint, selectedTint, on)
    Box(modifier.size(size)) {
        Icon(
            MaterialSymbols.Rounded.RadioButtonUnchecked, null, tint = tint,
            modifier = Modifier.matchParentSize().graphicsLayer { alpha = 1f - on }
        )
        Icon(
            MaterialSymbols.Rounded.CheckCircleFill, null, tint = tint,
            modifier = Modifier.matchParentSize().graphicsLayer {
                alpha = on
                val pop = 0.6f + 0.4f * on
                scaleX = pop
                scaleY = pop
            }
        )
    }
}

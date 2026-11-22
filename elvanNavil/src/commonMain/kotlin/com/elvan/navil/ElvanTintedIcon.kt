package com.elvan.navil

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandHorizontally
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkHorizontally
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.ripple
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.elvan.navil.rememberShellColors
import com.elvan.navil.LocalShellColors
import com.elvan.navil.gradientFor
import com.elvan.navil.preventBrokenLigatures
import com.elvan.navil.MaterialSymbols

/**
 * An icon in a round container filled with a soft wash of its own colour, as Samsung's My Files does:
 * a dark, muted circle of the hue with the bright hue on the icon (light mode: a pale circle, a deep icon).
 */
@Composable
fun ElvanTintedIcon(
    icon: ImageVector,
    tint: Color,
    modifier: Modifier = Modifier,
    size: Dp = 40.dp,
    iconSize: Dp = 20.dp,
    borderRadius: Dp = 0.dp,
    contentDescription: String? = null,
    gradientColors: List<Color>? = null
) {
    val colors = LocalShellColors.current
    val dark = colors.isDark
    val effectiveGradient = gradientColors ?: colors.gradientFor(tint)
    val glyph = if (effectiveGradient != null && effectiveGradient.size >= 2) {
        effectiveGradient
    } else {
        listOf(androidx.compose.ui.graphics.lerp(tint, Color.White, if (dark) 0.30f else 0.22f), tint)
    }
    val shape = if (borderRadius > 0.dp) RoundedCornerShape(borderRadius) else CircleShape
    Box(
        modifier = modifier
            .size(size)
            .clip(shape)
            .background(tint.copy(alpha = if (dark) 0.16f else 0.10f)),
        contentAlignment = Alignment.Center
    ) {
        Icon(
            imageVector = icon,
            contentDescription = contentDescription,
            tint = Color.White,
            modifier = Modifier
                .size(iconSize)
                .graphicsLayer(alpha = 0.99f)
                .drawWithCache {
                    val brush = Brush.linearGradient(
                        colors = glyph,
                        start = Offset.Zero,
                        end = Offset(this.size.width, this.size.height)
                    )
                    onDrawWithContent {
                        drawContent()
                        drawRect(brush = brush, blendMode = BlendMode.SrcIn)
                    }
                }
        )
    }
}

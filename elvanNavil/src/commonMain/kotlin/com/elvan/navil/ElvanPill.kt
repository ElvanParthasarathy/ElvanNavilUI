package com.elvan.navil

import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.ripple
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import com.elvan.navil.cssShadow
import com.elvan.navil.ShellColors

/** 0 = no shape behind the buttons (a small ripple around the icon), 1 = the pill is showing (the ripple fills it). */
val LocalElvanPillLift = compositionLocalOf { 1f }

@Composable
fun ElvanPill(
    liftProgress: Float,
    colors: ShellColors,
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    content: @Composable () -> Unit
) {
    val clickModifier = if (onClick != null) {
        Modifier
            .clip(CircleShape)
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = com.elvan.navil.ShellDefaults.ripple(colors, bounded = true),
                onClick = onClick
            )
    } else Modifier

    Box(
        modifier = modifier
            .height(50.dp)
            .widthIn(min = 50.dp)
            .cssShadow(
                alpha = 0.05f * liftProgress,
                blurRadius = 16.dp,
                offsetY = 4.dp
            )
            .border(
                width = 0.5.dp,
                color = colors.floatingBorder.copy(alpha = 0.15f * liftProgress),
                shape = CircleShape
            )
            .then(clickModifier),
        contentAlignment = Alignment.Center
    ) {
        // Frosted glass behind the button, fading in as the page scrolls under it
        if (liftProgress > 0.01f) {
            Box(Modifier.matchParentSize().graphicsLayer { alpha = liftProgress }.frostedGlass(CircleShape, colors, fallbackAlpha = 0.88f))
        }
        Box(
            modifier = Modifier.fillMaxHeight(),
            contentAlignment = Alignment.Center
        ) {
            CompositionLocalProvider(LocalElvanPillLift provides liftProgress.coerceIn(0f, 1f)) { content() }
        }
    }
}

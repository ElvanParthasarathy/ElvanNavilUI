package com.elvan.navil

import androidx.compose.animation.core.AnimationSpec
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.ripple
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.math.abs
import kotlin.math.floor

/**
 * Top-Right floating action button in Landscape mode.
 * - On main screen: displays the Plus Add action button.
 * - Inside subpages: displays the Back Chevron (<) button at the exact same location.
 */
@Composable
fun LandscapeTopActionButton(
    icon: ImageVector,
    contentDescription: String?,
    onClick: () -> Unit,
    colors: ShellColors = rememberShellColors(),
    modifier: Modifier = Modifier,
    alignStart: Boolean = false
) {
    val isDark = colors.isDark
    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (isPressed) 0.92f else 1.0f,
        animationSpec = tween(120, easing = CubicBezierEasing(0.0f, 0.0f, 0.2f, 1.0f)),
        label = "landscapeTopBtnScale"
    )
    // With the keyboard up the first tap only puts the keyboard away; the page stays
    val keyboard = androidx.compose.ui.platform.LocalSoftwareKeyboardController.current
    val focus = androidx.compose.ui.platform.LocalFocusManager.current
    val imeOpen = getImeBottomPadding() > 0.dp

    val desktop = isDesktopWindow
    // Desktop: a 40dp button centred at the top of the slim rail strip
    val size = if (desktop) 40.dp else 60.dp
    val side = if (desktop) (DesktopRailWidth - size) / 2 else 12.dp
    Box(
        modifier = modifier
            .windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Horizontal + WindowInsetsSides.Top))
            .padding(start = if (alignStart) side else 0.dp, end = if (alignStart) 0.dp else side, top = if (desktop) 10.dp else 8.dp)
            .size(size)
            .graphicsLayer {
                scaleX = scale
                scaleY = scale
                clip = false
            }
            .landscapePillSurface(CircleShape, colors)
            .clip(CircleShape)
            .clickable(
                interactionSource = interactionSource,
                indication = ripple(bounded = true, radius = size / 2),
                onClick = { if (imeOpen) { keyboard?.hide(); focus.clearFocus() } else onClick() }
            ),
        contentAlignment = Alignment.Center
    ) {
        Icon(
            imageVector = icon,
            contentDescription = contentDescription,
            tint = colors.textPrimary,
            modifier = Modifier.size(if (desktop) 20.dp else 24.dp)
        )
    }
}

/** Width of the desktop window's fixed left rail strip. */
val DesktopRailWidth = 64.dp

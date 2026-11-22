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
import com.elvan.navil.cssShadow
import com.elvan.navil.frostedGlass
import com.elvan.navil.landscapePillSurface
import com.elvan.navil.LocalAppFontFamily
import com.elvan.navil.ShellColors
import com.elvan.navil.rememberShellColors
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.math.abs
import kotlin.math.floor

/**
 * Vertical nearness metric for smooth icon & label interpolation as the selection pill glides along the Y axis.
 */
private fun pillNearnessVertical(pillTopPx: Float, pillHeightPx: Float, slotHeightPx: Float, index: Int): Float =
    (1f - abs(pillTopPx + pillHeightPx / 2f - (index + 0.5f) * slotHeightPx) / slotHeightPx).coerceIn(0f, 1f)

/**
 * One tab slot in the landscape vertical rail.
 * Places the localized Pure Tamil label DIRECTLY BELOW the icon (vertical stack) so it matches BottomNavBar tabs.
 */
/** One tab of a [SideTabRail]. */
class SideRailItem(
    val icon: ImageVector,
    val activeIcon: ImageVector,
    val label: String,
    val iconSize: androidx.compose.ui.unit.Dp = 22.dp
)

/** The rail for any set of tabs: the main tabs, the recycle bin's, and so on. */
@Composable
fun SideTabRail(
    items: List<SideRailItem>,
    selectedIndex: Int,
    onSelected: (Int, Boolean) -> Unit,
    onInteraction: (Boolean) -> Unit = {},
    onDragProgress: (Float) -> Unit = {},
    hideContent: Boolean = false,
    morphWhenHidden: Boolean = false,
    modifier: Modifier = Modifier
) {
    val tabs = items
    val coroutineScope = rememberCoroutineScope()
    val pageDispatch = remember(coroutineScope) { PillPageDispatch(coroutineScope) }
    DisposableEffect(pageDispatch) { onDispose { pageDispatch.cancel() } }
    val colors = rememberShellColors()
    val isDark = colors.isDark

    val itemCount = tabs.size
    val layoutHeight = 62.dp
    val bgHeight = 70.dp
    val horizontalPadding = 4.dp
    val overlap = (bgHeight - layoutHeight) / 2
    val verticalPadding = horizontalPadding + overlap
    val totalHeight = (layoutHeight * itemCount) + (verticalPadding * 2)

    var isInteracting by remember { mutableStateOf(false) }
    var dragOffsetPx by remember { mutableStateOf<Float?>(null) }
    var touchOffsetFromCenterPx by remember { mutableStateOf(0f) }
    var hoverIndex by remember { mutableStateOf<Int?>(null) }
    var localLockedIndex by remember { mutableStateOf<Int?>(null) }

    val density = LocalDensity.current
    val layoutHeightPx = with(density) { layoutHeight.toPx() }
    val bgHeightPx = with(density) { bgHeight.toPx() }

    val haptics = com.elvan.navil.rememberHaptics()
    val currentOnTabSelected by rememberUpdatedState(onSelected)
    val currentOnInteraction by rememberUpdatedState(onInteraction)
    val currentOnDragProgress by rememberUpdatedState(onDragProgress)


    val actualIndex = selectedIndex.coerceIn(0, items.lastIndex)
    LaunchedEffect(actualIndex) {
        // Acknowledge only this destination; a newer gesture owns its own visual target.
        // Retarget the existing spring without a one-frame snap, including external navigation.
        if (localLockedIndex == actualIndex) localLockedIndex = null
    }

    val activeVisualIndex = if (isInteracting && hoverIndex != null) hoverIndex!! else localLockedIndex ?: actualIndex

    val containerScale by animateFloatAsState(
        targetValue = if (isInteracting) 1.02f else 1.0f,
        animationSpec = PillMotion.press,
        label = "railContainerScale"
    )
    val pillScale by animateFloatAsState(
        targetValue = if (isInteracting) 1.30f else 1.0f,
        animationSpec = PillMotion.press,
        label = "railPillScale"
    )
    val contentAlpha by animateFloatAsState(
        targetValue = if (hideContent) 0f else 1f,
        animationSpec = tween(150),
        label = "railContentAlpha"
    )

    val overlapPx = (bgHeightPx - layoutHeightPx) / 2f
    val maxTopPx = ((itemCount - 1) * layoutHeightPx) - overlapPx
    val minTopPx = -overlapPx

    val targetTopPx = if (isInteracting && dragOffsetPx != null) {
        (dragOffsetPx!! - (bgHeightPx / 2f)).coerceIn(minTopPx, maxTopPx)
    } else {
        ((activeVisualIndex * layoutHeightPx) - overlapPx).coerceIn(minTopPx, maxTopPx)
    }

    val animatedTop = animateFloatAsState(
        targetValue = targetTopPx,
        animationSpec = when {
            isInteracting && dragOffsetPx != null -> PillMotion.follow
            else -> PillMotion.settle
        },
        label = "railPillY"
    )

    val navBarAlpha by animateFloatAsState(
        targetValue = if (hideContent) 0f else 1f,
        animationSpec = tween(200, easing = CubicBezierEasing(0.0f, 0.0f, 0.2f, 1.0f)),
        label = "railAlpha"
    )
    val hideScale by animateFloatAsState(
        targetValue = if (hideContent && morphWhenHidden) 0.88f else 1f,
        animationSpec = tween(220, easing = CubicBezierEasing(0.2f, 0f, 0f, 1f)), label = "railFilterMorph"
    )

    if (navBarAlpha > 0f) {
        Box(
            modifier = modifier
                .graphicsLayer { alpha = navBarAlpha; scaleX = hideScale; scaleY = hideScale; transformOrigin = TransformOrigin(0.5f, 1f) }
                // A camera cut-out on this side keeps the rail clear of it; with none it sits at the edge
                .windowInsetsPadding(WindowInsets.displayCutout.only(WindowInsetsSides.Start))
                .padding(start = 9.dp),
            contentAlignment = Alignment.CenterStart
        ) {
            Box(
                modifier = Modifier
                    .graphicsLayer {
                        scaleX = containerScale
                        scaleY = containerScale
                        clip = false
                    }
                    .width(66.dp)
                    .height(totalHeight),
                contentAlignment = Alignment.Center
            ) {
                // Layer 1: capsule and border
                Box(
                    modifier = Modifier
                        .matchParentSize()
                        .landscapePillSurface(CircleShape, colors)
                )

                // Layer 2: content with the drag gesture
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(horizontal = horizontalPadding, vertical = verticalPadding)
                        .then(
                            if (!hideContent) {
                                Modifier.pointerInput(hideContent) {
                            trackPillTabs(
                                vertical = true,
                                onStart = { position ->
                                    pageDispatch.cancel()
                                    isInteracting = true
                                    haptics.tick()
                                    currentOnInteraction(true)
                                    hoverIndex = floor(position / layoutHeightPx).toInt().coerceIn(0, itemCount - 1)
                                    touchOffsetFromCenterPx = position - (hoverIndex!! * layoutHeightPx + layoutHeightPx / 2f)
                                    dragOffsetPx = null
                                },
                                onDrag = { position ->
                                    val targetCenter = position - touchOffsetFromCenterPx
                                    dragOffsetPx = targetCenter
                                    val crossed = floor(targetCenter / layoutHeightPx).toInt().coerceIn(0, itemCount - 1)
                                    if (crossed != hoverIndex) haptics.tick()
                                    hoverIndex = floor(targetCenter / layoutHeightPx).toInt().coerceIn(0, itemCount - 1)
                                    currentOnDragProgress(targetCenter / layoutHeightPx)
                                },
                                onEnd = { isDrag ->
                                    val finalIndex = hoverIndex
                                    haptics.confirm()
                                    if (finalIndex != null) localLockedIndex = finalIndex
                                    isInteracting = false
                                    currentOnInteraction(false)
                                    dragOffsetPx = null
                                    hoverIndex = null
                                    if (finalIndex != null) pageDispatch.select(animatedTop, ((finalIndex * layoutHeightPx) - overlapPx).coerceIn(minTopPx, maxTopPx)) { currentOnTabSelected(finalIndex, isDrag) }
                                },
                                onCancel = {
                                    isInteracting = false
                                    currentOnInteraction(false)
                                    dragOffsetPx = null
                                    hoverIndex = null
                                }
                            )
                        }
                    } else Modifier
                        ),
                    contentAlignment = Alignment.TopCenter
                ) {
                    Box(
                        modifier = Modifier
                            .graphicsLayer {
                                alpha = contentAlpha
                                clip = false
                            }
                            .height(layoutHeight * itemCount)
                            .fillMaxWidth()
                    ) {
                        // The sliding pill, detached and draggable
                        Box(
                            modifier = Modifier
                                .graphicsLayer { translationY = animatedTop.value }
                                .fillMaxWidth()
                                .height(bgHeight)
                                .graphicsLayer {
                                    val stretch = PillMotion.stretch(targetTopPx, animatedTop.value, bgHeightPx)
                                    scaleY = pillScale * (1f + stretch * 0.35f)
                                    scaleX = pillScale * (1f - stretch * 0.12f)
                                    transformOrigin = TransformOrigin.Center
                                    clip = false
                                }
                                .then(
                                    if (!isDark) Modifier.cssShadow(color = Color.Black, alpha = 0.04f, blurRadius = 4.dp, offsetY = 1.dp) else Modifier
                                )
                                .background(
                                    color = if (isDark) Color(0xFF333333) else Color(0xFFE5E5E5),
                                    shape = CircleShape
                                )
                        )

                        Column(modifier = Modifier.fillMaxSize()) {
                            tabs.forEachIndexed { index, tab ->
                                PillTab(
                                    icon = tab.icon,
                                    activeIcon = tab.activeIcon,
                                    label = tab.label,
                                    near = { pillNearnessVertical(animatedTop.value, bgHeightPx, layoutHeightPx, index) },
                                    idleColor = colors.textSecondary,
                                    activeColor = colors.textPrimary,
                                    iconSize = tab.iconSize,
                                    modifier = Modifier.fillMaxWidth().height(layoutHeight)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

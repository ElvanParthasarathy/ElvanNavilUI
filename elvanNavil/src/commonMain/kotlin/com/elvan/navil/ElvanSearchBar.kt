package com.elvan.navil


import com.elvan.navil.frostedGlass
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.ripple
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.type
import kotlinx.coroutines.launch
import androidx.compose.foundation.indication
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.elvan.navil.cssShadow
import com.elvan.navil.navigationBarsPaddingIfMobile
import com.elvan.navil.Dimens
import com.elvan.navil.LocalAppFontFamily
import com.elvan.navil.ShellColors
import kotlinx.coroutines.delay

/**
 * ElvanSearchBar — Floating bottom search pill.
 * Exact 1:1 Kotlin Compose port of Flutter's ElvanSearchBar (elvan_thaedal_pattai.dart).
 * Height and bottom alignment match BottomNavBar (56.dp) 1:1.
 */
@Composable
fun ElvanSearchBar(
    visible: Boolean,
    query: String,
    onQueryChange: (String) -> Unit,
    onClose: () -> Unit,
    colors: ShellColors,
    modifier: Modifier = Modifier,
    landscape: Boolean = com.elvan.navil.LocalElvanSideBar.current
) {
    val isDark = colors.isDark
    val ff = LocalAppFontFamily.current
    val focusRequester = remember { FocusRequester() }
    val focusManager = LocalFocusManager.current
    var expanded by remember { mutableStateOf(false) }
    // Opening waits for the bar to hide; closing folds at once and the bar returns after it (see the home screens)
    val desktop = com.elvan.navil.isDesktopWindow
    LaunchedEffect(visible) { if (visible && !desktop) delay(140); expanded = visible }

    LaunchedEffect(visible) {
        if (visible) {
            // Desktop: no keyboard animation to wait for, so typing can start at once
            delay(if (desktop) 30 else if (landscape) 420 else 150)
            // Desktop: the field may still be composing; keep asking briefly until it takes focus
            // Desktop: ask again once the field has finished growing, in case the first ask came before it was placed
            repeat(if (desktop) 2 else 1) {
                runCatching { focusRequester.requestFocus() }
                if (desktop) delay(350)
            }
        } else {
            focusManager.clearFocus()
        }
    }

    val imeBottom = com.elvan.navil.getImeBottomPadding()
    val isImeOpen = imeBottom > 0.dp

    BoxWithConstraints(
        modifier = modifier
            .fillMaxWidth()
            .then(
                if (landscape) Modifier else if (isImeOpen) {
                    Modifier.padding(bottom = imeBottom + Dimens.FloatingBarBottomGap)
                } else {
                    Modifier.navigationBarsPaddingIfMobile().padding(bottom = Dimens.FloatingBarBottomGap)
                }
            ),
        contentAlignment = Alignment.Center
    ) {
        val screenWidth = maxWidth
        // Portrait: the pill leaves room for the close circle (56.dp, the size of the bar's round button, plus the gap)
        val closeRoom = 62.dp
        val maxWidthTarget = if (landscape) (screenWidth - 32.dp - closeRoom).coerceIn(8.dp, 480.dp) else (screenWidth - 32.dp - closeRoom).coerceAtLeast(120.dp)
        val minWidth = if (landscape) 56.dp else minOf(284.dp, maxWidthTarget * 0.8f)

        val animatedWidth by animateDpAsState(
            targetValue = if (expanded) maxWidthTarget else minWidth,
            animationSpec = tween(
                durationMillis = 420,
                easing = CubicBezierEasing(0.0f, 0.0f, 0.2f, 1.0f)
            ),
            label = "thaedalPattaiWidth"
        )

        val alpha by animateFloatAsState(
            targetValue = if (expanded) 1f else 0f,
            animationSpec = tween(durationMillis = 320),
            label = "thaedalPattaiAlpha"
        )
        val pillHeight = 52.dp

        if (visible || alpha > 0f) {
            Row(Modifier.width(maxWidthTarget + closeRoom), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.width(maxWidthTarget), contentAlignment = Alignment.Center) {
            Box(
                modifier = Modifier
                    .width(animatedWidth)
                    .height(pillHeight)
                    .graphicsLayer { this.alpha = alpha }
                    .cssShadow(
                        color = Color.Black,
                        alpha = 0.05f,
                        blurRadius = 16.dp,
                        offsetY = 4.dp
                    )
                    .frostedGlass(CircleShape, colors, fallbackAlpha = 0.88f)
                    .border(
                        width = 0.5.dp,
                        color = colors.floatingBorder.copy(alpha = if (isDark) 0.15f else 0.6f),
                        shape = CircleShape
                    )
                    .padding(horizontal = 16.dp),
                contentAlignment = Alignment.CenterStart
            ) {
                if (!landscape || desktop || animatedWidth > 160.dp) Row(
                    modifier = Modifier.fillMaxSize(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = MaterialSymbols.Rounded.Search,
                        contentDescription = null,
                        tint = colors.textSecondary,
                        modifier = Modifier.size(20.dp)
                    )

                    Spacer(modifier = Modifier.width(10.dp))

                    Box(
                        modifier = Modifier.weight(1f),
                        contentAlignment = Alignment.CenterStart
                    ) {
                        if (query.isEmpty()) {
                            Text(
                                text = NavilText.Search.text(),
                                style = TextStyle(
                                    fontFamily = ff,
                                    fontSize = 17.sp,
                                    color = colors.textSecondary.copy(alpha = 0.6f)
                                )
                            )
                        }

                        BasicTextField(
                            value = query,
                            onValueChange = onQueryChange,
                            textStyle = TextStyle(
                                fontFamily = ff,
                                fontSize = 17.sp,
                                color = colors.textPrimary
                            ),
                            singleLine = true,
                            cursorBrush = SolidColor(colors.accent),
                            modifier = Modifier
                                .fillMaxWidth()
                                .focusRequester(focusRequester)
                                .onPreviewKeyEvent { e -> if (e.key == androidx.compose.ui.input.key.Key.Escape && e.type == androidx.compose.ui.input.key.KeyEventType.KeyDown) { onClose(); true } else false }
                        )
                    }

                    val voice = com.elvan.navil.rememberVoiceInput { onQueryChange(it) }
                    if (voice != null) {
                        Box(
                            modifier = Modifier
                                .size(36.dp)
                                .clip(CircleShape)
                                .clickable(
                                    interactionSource = remember { MutableInteractionSource() },
                                    indication = ripple(bounded = true),
                                    onClick = { voice() }
                                ),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = MaterialSymbols.Rounded.Mic,
                                contentDescription = null,
                                tint = colors.textSecondary,
                                modifier = Modifier.size(22.dp)
                            )
                        }
                    }

                }
            }
            }
            Spacer(Modifier.width(10.dp))
            SearchCloseCircle(colors, onClose, Modifier.graphicsLayer { this.alpha = alpha })
            }
        }
    }
}

/** The close circle of a search: the size, glass and border of the bar's round button, so every search closes the same way. */
@Composable
fun SearchCloseCircle(colors: ShellColors, onClose: () -> Unit, modifier: Modifier = Modifier) {
    val source = remember { MutableInteractionSource() }
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    val closeNow by androidx.compose.runtime.rememberUpdatedState(onClose)
    Box(
        modifier = modifier
            .size(52.dp)
            .cssShadow(color = Color.Black, alpha = 0.05f, blurRadius = 16.dp, offsetY = 4.dp)
            .frostedGlass(CircleShape, colors, fallbackAlpha = 0.88f)
            .border(0.5.dp, colors.floatingBorder.copy(alpha = if (colors.isDark) 0.15f else 0.6f), CircleShape)
            .clip(CircleShape)
            .indication(source, ripple(bounded = true, radius = 26.dp))
            // The ripple starts at the touch and it closes when the finger lifts. It listens before anything else on
            // the page, so no other touch handler can take the press away and one tap always closes.
            .pointerInput(Unit) {
                awaitEachGesture {
                    val down = awaitFirstDown(requireUnconsumed = false, pass = androidx.compose.ui.input.pointer.PointerEventPass.Initial)
                    val press = androidx.compose.foundation.interaction.PressInteraction.Press(down.position)
                    scope.launch { source.emit(press) }
                    do { val event = awaitPointerEvent(androidx.compose.ui.input.pointer.PointerEventPass.Initial) } while (event.changes.any { it.pressed })
                    scope.launch { source.emit(androidx.compose.foundation.interaction.PressInteraction.Release(press)) }
                    closeNow()
                }
            }
            .semantics { role = androidx.compose.ui.semantics.Role.Button; onClick { onClose(); true } },
        contentAlignment = Alignment.Center
    ) {
        Icon(MaterialSymbols.Rounded.Close, NavilText.Cancel.text(), tint = colors.textPrimary, modifier = Modifier.size(24.dp))
    }
}

package com.elvan.navil

import com.elvan.navil.ExpressiveLoadingIndicator
import com.elvan.navil.ExpressiveDotsLoader
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.ripple
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.remember
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.runtime.mutableStateOf
import com.elvan.navil.MaterialSymbols
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import com.elvan.navil.cssShadow
import com.elvan.navil.navigationBarsPaddingIfMobile
import com.elvan.navil.Dimens
import com.elvan.navil.LocalAppFontFamily
import com.elvan.navil.ShellColors
import com.elvan.navil.preventBrokenLigatures
import com.elvan.navil.rememberShellColors

data class ElvanFloatingAction(
    val label: String,
    val icon: ImageVector,
    val onClick: () -> Unit,
    val enabled: Boolean = true,
    val isLoading: Boolean = false,
    val isDestructive: Boolean = false,
    val customColor: Color? = null,
    /** A menu this button opens: it sits in the button's slot so it can open from the button. */
    val menu: (@Composable () -> Unit)? = null
)

/** True in phone/tablet landscape: the bar becomes a slim icon column on the trailing edge. */
val LocalElvanSideBar = androidx.compose.runtime.compositionLocalOf { false }
/** Desktop: width of the home screen's free right gutter beside a subpage (0 elsewhere); side toolbars sit in it. */
val LocalDesktopEndGutter = androidx.compose.runtime.compositionLocalOf { 0.dp }

/**
 * Desktop: the page's actions (an editor's Preview and Save, a record's Edit, Print, Share...) shown in the window's top
 * bar instead of a floating column. The frame provides one around the open page; each action bar inside hands its
 * buttons over and takes them back when it leaves, so the bar always shows the page on screen.
 */
class DesktopTopBarActions {
    var actions by mutableStateOf<List<ElvanFloatingAction>>(emptyList())
        private set
    private var owner: Any? = null
    fun publish(token: Any, list: List<ElvanFloatingAction>) { owner = token; actions = list }
    fun clear(token: Any) { if (owner === token) { owner = null; actions = emptyList() } }
}
val LocalDesktopTopBarActions = androidx.compose.runtime.compositionLocalOf<DesktopTopBarActions?> { null }

/** Set by the view and preview pages: their landscape column shows a label under each icon (the home and settings columns stay icons only). */
val LocalElvanSideBarLabels = androidx.compose.runtime.compositionLocalOf { false }

/**
 * Universal Floating Action Bar: the floating pill of the view pages, editors and selection.
 * Laid out like the bottom navigation bar: the pill is as wide as its buttons, and each button is as wide as its
 * label needs (optical spacing, as Samsung's Gallery bar), so it never runs edge to edge. At most five buttons
 * show; any more go into a More menu that opens above the bar.
 */
@Composable
fun ElvanFloatingActionBar(
    actions: List<ElvanFloatingAction>,
    modifier: Modifier = Modifier,
    colors: ShellColors = rememberShellColors(),
    showLabels: Boolean = true,
    barHeight: Dp = 56.dp,
    containerColor: Color? = null
) {
    val isDark = colors.isDark
    val backdropLuminance = LocalBackdropLuminance.current
    val reportSampleTarget = LocalBackdropSampleTarget.current
    val adaptive = rememberAdaptiveGlassPalette(colors, if (containerColor == null) backdropLuminance else null)
    DisposableEffect(reportSampleTarget) {
        onDispose { reportSampleTarget?.invoke(Rect.Zero) }
    }
    val barShadowAlpha = if (adaptive.glassTint != null) adaptive.shadowAlpha else if (isDark) 0.25f else 0.06f

    // Desktop page inside the frame: the buttons go to the top bar
    LocalDesktopTopBarActions.current?.let { topBar ->
        val token = remember { Any() }
        // An empty bar (a hidden selection bar, say) never takes the top bar from the page's real one
        SideEffect { if (actions.isEmpty()) topBar.clear(token) else topBar.publish(token, actions) }
        DisposableEffect(topBar) { onDispose { topBar.clear(token) } }
        return
    }
    if (actions.isEmpty()) return

    // Action controls stay out of the keyboard viewport instead of riding its resize animation.
    if (com.elvan.navil.getImeBottomPadding() > 0.dp) return
    val ff = LocalAppFontFamily.current

    SideEffect {
        ElvanSnackbar.isBottomBarVisible = true
    }

    var moreOpen by remember { mutableStateOf(false) }
    val maxActions = if (LocalElvanSideBar.current) MAX_SIDE_ACTIONS else MAX_BAR_ACTIONS
    val overflow = if (actions.size > maxActions) actions.drop(maxActions - 1) else emptyList()
    val shown = if (overflow.isEmpty()) actions else actions.take(maxActions - 1) + ElvanFloatingAction(
        label = NavilText.More.text(),
        icon = MaterialSymbols.Rounded.MoreVert,
        onClick = { moreOpen = true }
    )

    val labels = LocalElvanSideBarLabels.current
    if (LocalElvanSideBar.current) {
        // Desktop: a smaller column that sits in the home screen's right gutter instead of over the page
        val desktop = com.elvan.navil.isDesktopWindow
        val gutter = LocalDesktopEndGutter.current
        val d = androidx.compose.ui.platform.LocalDensity.current
        Box(
            modifier = Modifier
                .fillMaxSize()
                .windowInsetsPadding(androidx.compose.foundation.layout.WindowInsets.safeDrawing.only(androidx.compose.foundation.layout.WindowInsetsSides.Horizontal + androidx.compose.foundation.layout.WindowInsetsSides.Bottom))
                .then(if (gutter > 0.dp) Modifier.offset(x = gutter - 10.dp).padding(bottom = 10.dp) else Modifier.padding(end = if (desktop) 10.dp else 12.dp, bottom = if (desktop) 10.dp else 12.dp)),
            contentAlignment = Alignment.BottomEnd
        ) {
          androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalDensity provides if (desktop) androidx.compose.ui.unit.Density(d.density * 0.8f, d.fontScale) else d) {
            Column(
                modifier = Modifier
                    .onGloballyPositioned { coords ->
                        if (coords.isAttached) reportSampleTarget?.invoke(coords.boundsInRoot())
                    }
                    // One width with or without labels: the same 60dp as the round back button above it
                    .width(60.dp)
                    .cssShadow(color = Color.Black, alpha = barShadowAlpha, blurRadius = 16.dp, offsetY = 4.dp)
                    .frostedGlass(CircleShape, colors, fallbackAlpha = adaptive.fallbackAlpha, tintColor = adaptive.glassTint)
                    .border(0.5.dp, adaptive.borderColor, CircleShape)
                    .padding(vertical = 4.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                shown.forEachIndexed { index, action ->
                    val itemColor = action.customColor
                        ?: if (action.isDestructive) colors.danger
                        else if (action.enabled) adaptive.textPrimary
                        else adaptive.textSecondary.copy(alpha = 0.35f)
                    Box(
                        modifier = Modifier
                            // Every cell the same round size, labelled or not: the press ripple is a circle
                            .size(54.dp)
                            .clip(CircleShape)
                            .clickable(
                                interactionSource = remember { MutableInteractionSource() },
                                indication = ripple(bounded = true),
                                enabled = action.enabled && !action.isLoading,
                                onClick = action.onClick
                            ),
                        contentAlignment = Alignment.Center
                    ) {
                        // Sideways the column is icons only, like the other landscape toolbars; the label is the spoken description
                        if (action.isLoading) {
                            ExpressiveLoadingIndicator(modifier = Modifier.size(24.dp), color = itemColor, strokeWidth = 2.dp)
                        } else {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Icon(imageVector = action.icon, contentDescription = action.label, tint = itemColor, modifier = Modifier.size(if (labels) 20.dp else 24.dp))
                                if (labels) Text(
                                    text = action.label.preventBrokenLigatures(), maxLines = 1, overflow = TextOverflow.Ellipsis,
                                    style = TextStyle(fontFamily = ff, fontSize = 9.sp, lineHeight = 11.sp, fontWeight = FontWeight.Medium, color = itemColor, textAlign = TextAlign.Center)
                                )
                            }
                        }
                        action.menu?.invoke()
                        if (overflow.isNotEmpty() && index == shown.lastIndex) {
                            ElvanPopupMenu(
                                expanded = moreOpen,
                                onDismissRequest = { moreOpen = false },
                                colors = colors,
                                upward = true,
                                items = overflow.filter { it.enabled }.map { a -> ElvanPopupMenuItem(a.label, a.icon, { moreOpen = false; a.onClick() }) }
                            )
                        }
                    }
                }
            }
          }
        }
        return
    }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .zIndex(100f)
            .navigationBarsPaddingIfMobile()
            .padding(bottom = Dimens.FloatingBarBottomGap),
        contentAlignment = Alignment.Center
    ) {
        Row(
            modifier = Modifier
                .onGloballyPositioned { coords ->
                    if (coords.isAttached) reportSampleTarget?.invoke(coords.boundsInRoot())
                }
                .height(barHeight)
                // With every button weighted alike, the row takes the widest button's width for each of them
                .width(IntrinsicSize.Max)
                .cssShadow(
                    color = Color.Black,
                    alpha = barShadowAlpha,
                    blurRadius = 16.dp,
                    offsetY = 4.dp
                )
                .frostedGlass(CircleShape, colors, fallbackAlpha = adaptive.fallbackAlpha, tintColor = adaptive.glassTint)
                .then(if (containerColor != null) Modifier.background(containerColor, CircleShape) else Modifier)
                .border(
                    width = 0.5.dp,
                    color = adaptive.borderColor,
                    shape = CircleShape
                )
                .padding(4.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            shown.forEachIndexed { index, action ->
                val itemColor = action.customColor
                    ?: if (action.isDestructive) colors.danger
                    else if (action.enabled) adaptive.textPrimary
                    else adaptive.textSecondary.copy(alpha = 0.35f)

                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight()
                        // All buttons the same width, never narrower than a nav-bar tab
                        .widthIn(min = if (showLabels) 62.dp else 58.dp)
                        .clip(CircleShape)
                        .clickable(
                            interactionSource = remember { MutableInteractionSource() },
                            indication = ripple(bounded = true),
                            enabled = action.enabled && !action.isLoading,
                            onClick = action.onClick
                        )
                        .padding(horizontal = if (showLabels) 13.dp else 8.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        if (action.isLoading) {
                            ExpressiveLoadingIndicator(modifier = Modifier.size(22.dp), color = itemColor, strokeWidth = 2.dp)
                        } else {
                            Icon(
                                imageVector = action.icon,
                                contentDescription = action.label,
                                tint = itemColor,
                                modifier = Modifier.size(22.dp)
                            )
                        }
                        if (showLabels) {
                            Spacer(modifier = Modifier.height(1.5.dp))
                            Text(
                                text = action.label.preventBrokenLigatures(),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                style = TextStyle(
                                    fontFamily = ff,
                                    fontSize = 10.sp,
                                    lineHeight = 12.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = itemColor,
                                    textAlign = TextAlign.Center
                                )
                            )
                        }
                    }
                    action.menu?.invoke()
                    if (overflow.isNotEmpty() && index == shown.lastIndex) {
                        ElvanPopupMenu(
                            expanded = moreOpen,
                            onDismissRequest = { moreOpen = false },
                            colors = colors,
                            upward = true,
                            items = overflow.filter { it.enabled }.map { a -> ElvanPopupMenuItem(a.label, a.icon, { moreOpen = false; a.onClick() }) }
                        )
                    }
                }
            }
        }
    }
}

/** The bar shows at most this many buttons; the rest go into More. */
private const val MAX_BAR_ACTIONS = 5

/** The landscape column is shorter and icon-only, so it shows five. */
private const val MAX_SIDE_ACTIONS = 5

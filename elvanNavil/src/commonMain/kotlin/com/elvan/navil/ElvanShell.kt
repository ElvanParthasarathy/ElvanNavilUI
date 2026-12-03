package com.elvan.navil

import com.elvan.navil.smoothScrollToTop

import dev.chrisbanes.haze.hazeSource
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Icon
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.grid.LazyGridState
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.layer.drawLayer
import androidx.compose.ui.graphics.rememberGraphicsLayer
import androidx.compose.ui.input.nestedscroll.NestedScrollConnection
import androidx.compose.ui.input.nestedscroll.NestedScrollSource
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.Velocity
import androidx.compose.ui.unit.dp
import androidx.compose.ui.zIndex
import com.elvan.navil.Dimens
import com.elvan.navil.ShellColors
import com.elvan.navil.rememberShellColors
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

/** The home screen draws its own trailing-edge landscape controls and gutter; a page inside it must not add a second set. */
val LocalElvanLandscapeChromeHandled = compositionLocalOf { false }
/** True inside one pane of a two-pane page: the pane lays out like a narrow page, never like a landscape screen. */
val LocalElvanPaneChrome = compositionLocalOf { false }
/** The side back button of a two-pane page does the going back: the panes draw no chevron of their own. */
val LocalElvanPaneNoBack = compositionLocalOf { false }
val LocalElvanScrollState = compositionLocalOf<LazyListState?> { null }
val LocalElvanTopSpacerHeight = compositionLocalOf<Dp> { 280.dp - Dimens.SectionSpacing }
val LocalElvanHeaderSettledCollapsed = compositionLocalOf { false }
val LocalElvanNavbarAlpha = compositionLocalOf { 1f }
val LocalEdgeMaskOpacity = compositionLocalOf { 1f }
/** The user's last open/folded choice for the large header, shared by every page and Activity (snapshot state, so no syncing). */
object GlobalHeaderState {
    val expanded: MutableState<Boolean> = mutableStateOf(true)
}

/** Override only to give a page its own header choice (the settings search), leaving the pages underneath as they were. */
val LocalGlobalHeaderExpanded = compositionLocalOf<MutableState<Boolean>> { GlobalHeaderState.expanded }

class ElvanShellController(
    val toggleHeader: () -> Unit = {},
    val expandHeader: () -> Unit = {},
    val collapseHeader: () -> Unit = {}
)
val LocalElvanShellController = compositionLocalOf { ElvanShellController() }

private class BackdropSampleState {
    var contentBounds by mutableStateOf(Rect.Zero)
    var barBounds by mutableStateOf(Rect.Zero)
    var requestedTick by mutableIntStateOf(0)
    var lastRecordedTick = -1
    val recorded = Channel<Int>(Channel.CONFLATED)
}

@Composable
fun ElvanShell(
    /** The page's list; a photo page passes [gridState] instead. */
    scrollState: LazyListState? = null,
    title: String = "",
    useNewDesign: Boolean = true,
    showNavbar: Boolean = true,
    onBack: (() -> Unit)? = null,
    leadingIcon: ImageVector? = null,
    leadingActions: (@Composable RowScope.() -> Unit)? = null,
    hasActions: Boolean = false,
    actions: @Composable RowScope.() -> Unit = {},
    navbar: @Composable () -> Unit = {},
    isSearchActive: Boolean = false,
    landscapeSearchAction: (() -> Unit)? = null,
    isSelectionMode: Boolean = false,
    selectedCount: Int = 0,
    isAllSelected: Boolean = false,
    onSelectAll: () -> Unit = {},
    onCancelSelection: () -> Unit = {},
    /** Sideways: the page has a pill shifter at the top, whose gap already clears Select all and Cancel. */
    selectionHasRoom: Boolean = false,
    showBottomFade: Boolean = true,
    hasFloatingBar: Boolean = false,
    /** Sideways the page's own title is left out (the tab pages, the view pages). */
    hideTitleSideways: Boolean = false,
    banners: List<ShellBanner> = emptyList(),
    overlay: @Composable () -> Unit = {},
    floatingBar: @Composable () -> Unit = {},
    /** View pages: the header stays small (title beside the back button), it never grows into the big heading. */
    collapsedOnly: Boolean = false,
    /** A light pull is enough to unfold the large title (search pages, where the list is often short). */
    easyPull: Boolean = false,
    /** A grid page (photos): the header folds and the bars hide over it exactly as over a list. */
    gridState: LazyGridState? = null,
    content: @Composable () -> Unit
) {
    val scroll = remember(scrollState, gridState) {
        gridState?.asElvanScroll() ?: requireNotNull(scrollState) { "ElvanShell needs scrollState or gridState" }.asElvanScroll()
    }
    val colors = rememberShellColors()
    // Whether the landscape action toolbar is really showing (an editor with only a Save has none)
    var toolbarPresent by remember { mutableStateOf(false) }
    var isNavbarVisible by remember { mutableStateOf(true) }
    val coroutineScope = rememberCoroutineScope()

    val selectionTitle = "$selectedCount ${NavilText.Selected.text()}"
    val edgeMaskOpacity = LocalEdgeMaskOpacity.current
    val effectiveTitle = if (isSelectionMode) selectionTitle else title

    val isDesktop = isDesktopWindow
    val statusBarHeight = com.elvan.navil.getStatusBarTopPadding()
    val density = LocalDensity.current

    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        // 
        // Phone/tablet landscape keeps the floating controls; desktop has a sidebar and a plain fixed bar
        val isWide = maxWidth > maxHeight
        val paneChrome = LocalElvanPaneChrome.current
        val screenLayout = com.elvan.navil.platformLayoutPolicy.screenLayout(maxWidth, maxHeight, paneChrome)
        val androidLandscape = screenLayout == com.elvan.navil.ScreenLayout.AndroidLandscape
        val isLandscape = androidLandscape && !paneChrome
        val isCompactHeader = paneChrome || isWide || isDesktop || !useNewDesign || collapsedOnly

        val pillHeight = 50.dp
        val ceiling = if (isDesktop) 16.dp else if (isWide || LocalElvanPaneChrome.current) statusBarHeight + 8.dp else statusBarHeight + 20.dp

        val expandedHeight = if (isCompactHeader) ceiling + pillHeight else 280.dp

        val collisionOffsetDp = expandedHeight - (ceiling + pillHeight)
        val collisionOffsetPx = with(density) { collisionOffsetDp.toPx() }

        // Matches ElvanCollapsedBar (expandedHeight - scrollOffset - 72.dp == ceiling) so title and pills stick together.
        val handoffShrinkOffsetDp = if (isCompactHeader) 0.dp else (expandedHeight - ceiling - 72.dp).coerceAtLeast(0.dp)
        val handoffShrinkOffsetPx = with(density) { handoffShrinkOffsetDp.toPx() }

        val globalHeaderExpanded = LocalGlobalHeaderExpanded.current

        // One header state per list (each home tab keeps its own); it opens as the user last left the header,
        // but a list that is already scrolled keeps it folded, as an app bar can't be open over scrolled content.
        val header = remember(scroll, isCompactHeader) {
            ElvanHeaderState(if (!isCompactHeader && globalHeaderExpanded.value && scroll.isAtTop()) 0f else 1f)
        }
        header.rangePx = handoffShrinkOffsetPx
        header.pillLiftPx = if (isCompactHeader) with(density) { 8.dp.toPx() } else minOf(handoffShrinkOffsetPx, collisionOffsetPx) - with(density) { 4.dp.toPx() }

    LaunchedEffect(header) {
        if (isCompactHeader) return@LaunchedEffect
        snapshotFlow { Triple(scroll.firstVisibleItemIndex > 0, scroll.isAtTop(), header.progress) }.collect { (pastFirst, atTop, progress) ->
            // Programmatic jumps (restored or scrolled-to positions) past the first item fold the header: otherwise the
            // next drag would be spent folding a header nobody can see.
            if (pastFirst && progress < 1f) header.snapTo(1f)
            // The choice is remembered only while the header is in view at the top of the list
            val expanded = if (!atTop) null else when (progress) { 0f -> true; 1f -> false; else -> null }
            if (expanded != null && globalHeaderExpanded.value != expanded) globalHeaderExpanded.value = expanded
        }
    }

    // Another page changed the choice: follow it, without touching the list's scroll position
    LaunchedEffect(header, globalHeaderExpanded.value) {
        if (isCompactHeader) return@LaunchedEffect
        if (!globalHeaderExpanded.value) header.snapTo(1f)
        else if (scroll.isAtTop()) header.snapTo(0f)
    }

    val collapsePx = header.collapsedPx
    val rawScrollOffset = if (scroll.firstVisibleItemIndex == 0) {
        scroll.firstVisibleItemScrollOffset.toFloat()
    } else {
        with(density) { expandedHeight.toPx() }
    }
    val currentScrollOffset = (collapsePx + rawScrollOffset).coerceAtMost(with(density) { expandedHeight.toPx() })

    val topSpacerHeight = if (isCompactHeader) {
        // Sideways the title row and the round button are one 56dp band; the page starts just under it
        if (isLandscape) statusBarHeight + 37.dp else if (!androidLandscape && !isDesktop) ceiling + pillHeight + Dimens.PortraitEdgeGap - Dimens.SectionSpacing else ceiling + pillHeight + 10.dp
    } else {
        (expandedHeight - Dimens.SectionSpacing - with(density) { collapsePx.toDp() }).coerceAtLeast(0.dp)
    }

    // Like an app bar's scrolling behaviour: a drag up folds the header before the list moves; a pull down opens it only once the list is at its top
    val nestedScrollConnection = remember(header, scroll, density, onBack != null, easyPull) {
        object : NestedScrollConnection {
            private var headerDragStart: Float? = null

            private fun moveHeader(delta: Float, source: NestedScrollSource): Offset {
                val previous = header.collapsedPx
                if (source == NestedScrollSource.UserInput && headerDragStart == null) {
                    headerDragStart = previous
                }
                header.snapToPx(previous - delta)
                return Offset(0f, previous - header.collapsedPx)
            }

            override fun onPreScroll(available: Offset, source: NestedScrollSource): Offset {
                val delta = available.y
                val isListAtTop = scroll.isAtTop()

                // 1. Dragging UP: Header collapses FIRST before list scrolls
                if (delta < 0f && header.progress < 1f) {
                    return moveHeader(delta, source)
                }

                // 2. Dragging DOWN: Expand header when list is at top
                if (delta > 0f && isListAtTop && header.progress > 0f) {
                    if (source == NestedScrollSource.UserInput) {
                        // On easy-pull pages the title follows the finger a little faster than it moves
                        val consumed = moveHeader(if (easyPull) delta * 1.6f else delta, source)
                        return if (easyPull) Offset(0f, delta) else consumed
                    } else {
                        return Offset(0f, delta)
                    }
                }

                // 3. Brick Wall Brake
                if (delta > 0f && source != NestedScrollSource.UserInput) {
                    if (isListAtTop && header.progress >= 1f) {
                        return Offset(0f, delta)
                    }
                }

                // 4. Navbar hide/show logic matching Flutter One UI Physics
                if (delta > 2f && !isNavbarVisible) {
                    // Scrolling UP (finger moving down) -> Show immediately!
                    isNavbarVisible = true
                } else if (delta < -2f && isNavbarVisible && header.isPillLifted(scroll)) {
                    // Scrolling DOWN past header (finger moving up) -> Hide!
                    isNavbarVisible = false
                }
                return Offset.Zero
            }

            override fun onPostScroll(consumed: Offset, available: Offset, source: NestedScrollSource): Offset {
                if (available.y > 0f && scroll.isAtTop() && header.progress > 0f) {
                    if (source == NestedScrollSource.UserInput) {
                        return moveHeader(available.y, source)
                    } else {
                        return Offset(0f, available.y)
                    }
                }
                return Offset.Zero
            }

            override suspend fun onPreFling(available: Velocity): Velocity {
                val isListAtTop = scroll.isAtTop()
                val isSubpage = onBack != null
                val flingThreshold = with(density) { if (isSubpage) 80.dp.toPx() else 160.dp.toPx() }
                val dragStart = headerDragStart
                headerDragStart = null
                val range = header.rangePx

                // Released half-way: the header settles fully open or fully folded, never in between
                if (header.progress > 0f && header.progress < 1f && isListAtTop) {
                    val start = header.collapsedPx
                    val pulledToExpand = dragStart != null &&
                        dragStart - start >= with(density) { (if (easyPull) 4.dp else 14.dp).toPx() }
                    val target = when {
                        available.y < -flingThreshold -> range
                        available.y > flingThreshold -> 0f
                        pulledToExpand -> 0f
                        isSubpage && header.progress >= 0.2f -> range
                        header.progress >= 0.5f -> range
                        else -> 0f
                    }
                    val distance = target - start
                    val releaseSpeed = -available.y
                    val initialVelocity = if (releaseSpeed * distance > 0f) {
                        releaseSpeed.coerceIn(-kotlin.math.abs(distance) * 16f, kotlin.math.abs(distance) * 16f)
                    } else 0f
                    header.animateToPx(
                        target,
                        spring(dampingRatio = Spring.DampingRatioNoBouncy, stiffness = 900f, visibilityThreshold = 0.75f),
                        initialVelocity
                    )
                    return available
                }

                // A slow release at the header boundary shouldn't start a second list animation.
                if (isListAtTop && range > 0f &&
                    header.progress >= 1f && available.y in -flingThreshold..0f
                ) return Velocity(0f, available.y)

                if (available.y < -300f) {
                    if (header.isPillLifted(scroll) && isNavbarVisible) {
                        isNavbarVisible = false
                    }
                }
                return Velocity.Zero
            }

            override suspend fun onPostFling(consumed: Velocity, available: Velocity): Velocity {
                if (!isNavbarVisible) isNavbarVisible = true
                return Velocity.Zero
            }
        }
    }

    val isTruePill = header.isPillLifted(scroll)
    LaunchedEffect(isTruePill) {
        if (!isTruePill && !isNavbarVisible) {
            isNavbarVisible = true
        }
    }

    // Restore navbar when scrolling stops (ScrollEndNotification equivalent)
    LaunchedEffect(scroll.isScrollInProgress) {
        if (!scroll.isScrollInProgress && !isNavbarVisible) {
            isNavbarVisible = true
        }
    }

    // Always restore navbar when at the top of the list
    LaunchedEffect(scroll.firstVisibleItemIndex, scroll.firstVisibleItemScrollOffset) {
        if (scroll.firstVisibleItemIndex == 0 && scroll.firstVisibleItemScrollOffset == 0) {
            if (!isNavbarVisible) isNavbarVisible = true
        }
    }

    val navOpacity by animateFloatAsState(
        targetValue = if (isNavbarVisible) 1.0f else 0.0f,
        animationSpec = tween(
            durationMillis = 280,
            easing = if (isNavbarVisible)
                CubicBezierEasing(0.0f, 0.0f, 0.2f, 1.0f)
            else
                CubicBezierEasing(0.4f, 0.0f, 1.0f, 1.0f)
        ),
        label = "navOpacity"
    )

    val effectiveNavOpacity = if (isSearchActive) 1.0f else (if (isTruePill) navOpacity else 1.0f)

    // The header's settled state reaches the shared choice through the snapshotFlow above, so these only move the header
    val shellController = remember(header, scroll) {
        val headerTween = tween<Float>(280, easing = CubicBezierEasing(0.0f, 0.0f, 0.2f, 1.0f))
        ElvanShellController(
            toggleHeader = {
                coroutineScope.launch {
                    if (!scroll.isAtTop()) {
                        scroll.smoothScrollToTop()
                    } else {
                        header.animateToPx(if (header.progress > 0.5f) 0f else header.rangePx, headerTween)
                    }
                }
            },
            expandHeader = {
                coroutineScope.launch {
                    if (!scroll.isAtTop()) {
                        if (scroll.firstVisibleItemIndex > 80) scroll.scrollToItem(60, 0)
                        scroll.smoothScrollToTop()
                    }
                    header.animateToPx(0f, headerTween)
                }
            },
            collapseHeader = {
                coroutineScope.launch { header.animateToPx(header.rangePx, headerTween) }
            }
        )
    }

    val searchClearance by animateDpAsState(
        if (androidLandscape && isSearchActive) 68.dp else if (paneChrome && androidLandscape && LocalLandscapeSettingsHeader.current) Dimens.SettingsPaneHeaderHeight + Dimens.HeaderGap else 0.dp,
        tween(420, easing = CubicBezierEasing(0.2f, 0f, 0.2f, 1f)), label = "searchContentClearance"
    )
    val selectionRoom by animateDpAsState(
        if (androidLandscape && isSelectionMode && !selectionHasRoom && !isSearchActive) 60.dp else 0.dp,
        tween(320, easing = CubicBezierEasing(0.2f, 0f, 0f, 1f)), label = "landscapeSelectionRoom"
    )
    val portraitBottom = Dimens.portraitBottomPadding(
        showNavbar || hasFloatingBar,
        com.elvan.navil.getNavBarBottomPadding()
    )
    CompositionLocalProvider(
        LocalElvanScrollState provides scrollState,
        LocalLandscapeContent provides androidLandscape,
        LocalLandscapeHeaderClearance provides searchClearance,
        LocalLandscapeSelectionRoom provides selectionRoom,
        LocalElvanTopSpacerHeight provides topSpacerHeight,
        LocalElvanHeaderSettledCollapsed provides (isCompactHeader || header.progress >= 1f),
        LocalPortraitPageBottom provides if (!androidLandscape && !isDesktop) portraitBottom else null,
        LocalElvanNavbarAlpha provides if (showNavbar) effectiveNavOpacity else 1f,
        LocalElvanShellController provides shellController,
        LocalElvanSideBar provides isLandscape
    ) {
        val shouldAttachNestedScroll = screenLayout == com.elvan.navil.ScreenLayout.AndroidPortrait
        val shellModifier = if (shouldAttachNestedScroll) {
            Modifier
                .fillMaxSize()
                .background(colors.background)
                .nestedScroll(nestedScrollConnection)
        } else {
            Modifier
                .fillMaxSize()
                .background(colors.background)
        }

        val localHazeState = dev.chrisbanes.haze.rememberHazeState()
        val hazeState = LocalHazeState.current ?: localHazeState
        val menuHost = remember { MenuHostState() }
        val adaptiveBackdropEnabled = LocalAdaptiveBackdrop.current && (showNavbar || hasFloatingBar)
        val backdropSampler = remember { BackdropSampleState() }
        var backdropLuminance by remember { mutableStateOf<Float?>(null) }
        val contentLayer = if (adaptiveBackdropEnabled) rememberGraphicsLayer() else null
        val sampleLayer = if (adaptiveBackdropEnabled) rememberGraphicsLayer() else null
        val hasValidTarget = adaptiveBackdropEnabled &&
            backdropSampler.contentBounds.width > 1f &&
            backdropSampler.barBounds.width > 1f &&
            backdropSampler.barBounds.height > 1f

        if (!adaptiveBackdropEnabled && backdropLuminance != null) {
            LaunchedEffect(Unit) { backdropLuminance = null }
        }

        LaunchedEffect(adaptiveBackdropEnabled, sampleLayer) {
            val layer = sampleLayer ?: return@LaunchedEffect
            while (isActive) {
                backdropSampler.recorded.receive()
                try {
                    val img = layer.toImageBitmap()
                    sampleAverageLuminance(img)?.let { lum ->
                        backdropLuminance = lum
                    }
                } catch (_: Throwable) {
                }
            }
        }

        LaunchedEffect(adaptiveBackdropEnabled, hasValidTarget, scroll, effectiveTitle, isSelectionMode) {
            if (!adaptiveBackdropEnabled || !hasValidTarget) return@LaunchedEffect
            backdropSampler.requestedTick++
            delay(180)
            backdropSampler.requestedTick++
            delay(280)
            backdropSampler.requestedTick++
            snapshotFlow { scroll.isScrollInProgress }.collectLatest { scrolling ->
                if (scrolling) {
                    while (isActive) {
                        backdropSampler.requestedTick++
                        delay(90)
                    }
                } else {
                    backdropSampler.requestedTick++
                    delay(260)
                    backdropSampler.requestedTick++
                }
            }
        }

        LaunchedEffect(adaptiveBackdropEnabled, hasValidTarget, scroll) {
            if (!adaptiveBackdropEnabled || !hasValidTarget) return@LaunchedEffect
            snapshotFlow { scroll.firstVisibleItemIndex to scroll.firstVisibleItemScrollOffset }
                .collectLatest {
                    if (!scroll.isScrollInProgress) {
                        delay(80)
                        backdropSampler.requestedTick++
                    }
                }
        }

        val captureModifier = if (contentLayer != null && sampleLayer != null) {
            Modifier
                .onGloballyPositioned { coords ->
                    if (coords.isAttached) {
                        val b = coords.boundsInRoot()
                        if (backdropSampler.contentBounds != b) backdropSampler.contentBounds = b
                    }
                }
                .drawWithContent {
                    contentLayer.record {
                        this@drawWithContent.drawContent()
                    }
                    drawLayer(contentLayer)
                    val tick = backdropSampler.requestedTick
                    val barRect = backdropSampler.barBounds
                    val contentRect = backdropSampler.contentBounds
                    if (tick != backdropSampler.lastRecordedTick &&
                        contentLayer.size.width > 0 &&
                        contentLayer.size.height > 0 &&
                        barRect.width > 1f &&
                        barRect.height > 1f
                    ) {
                        val sampleW = 24
                        val sampleH = 6
                        val localLeft = barRect.left - contentRect.left
                        val localTop = barRect.top - contentRect.top
                        sampleLayer.record(size = IntSize(sampleW, sampleH)) {
                            drawRect(colors.background)
                            scale(
                                scaleX = sampleW / barRect.width,
                                scaleY = sampleH / barRect.height,
                                pivot = Offset.Zero
                            ) {
                                translate(left = -localLeft, top = -localTop) {
                                    drawLayer(contentLayer)
                                }
                            }
                            if (edgeMaskOpacity > 0.01f) {
                                drawRect(colors.background.copy(alpha = (edgeMaskOpacity * 0.25f).coerceIn(0f, 1f)))
                            }
                        }
                        backdropSampler.lastRecordedTick = tick
                        backdropSampler.recorded.trySend(tick)
                    }
                }
        } else Modifier

    androidx.compose.runtime.CompositionLocalProvider(
        LocalHazeState provides hazeState,
        LocalMenuHost provides menuHost,
        LocalBackdropLuminance provides backdropLuminance,
        LocalBackdropSampleTarget provides (if (adaptiveBackdropEnabled) ({ rect ->
            if (backdropSampler.barBounds != rect) backdropSampler.barBounds = rect
        }) else null)
    ) {
        Box(
            modifier = shellModifier
        ) {
            val chromeHandled = LocalElvanLandscapeChromeHandled.current
            val needsTrailingClearance = (!chromeHandled && (!showNavbar || onBack != null)) ||
                (toolbarPresent && !isSelectionMode) || (androidLandscape && isSelectionMode)
            // Layer 1: Content (100% Full screen, ZERO translation, ZERO bottom clipping)
            Box(
                modifier = Modifier
                    .hazeSource(hazeState)
                    .then(captureModifier)
                    .fillMaxSize()
                    // Subpages and unhandled landscape screens: exactly match the Home screen's horizontal window insets
                    .then(if (isLandscape && !chromeHandled) Modifier.windowInsetsPadding(androidx.compose.foundation.layout.WindowInsets.safeDrawing.only(androidx.compose.foundation.layout.WindowInsetsSides.Horizontal)) else Modifier)
                    // Landscape pages: keep content clear of the trailing-edge back button and action column (matches Home screen end = 80.dp)
                    .then(if (isLandscape && needsTrailingClearance) Modifier.padding(end = if (com.elvan.navil.isDesktopWindow) 64.dp else 80.dp) else Modifier)
                    // Landscape navbar clearance: only when navbar is present (Home screen). Subpages have no left navbar.
                    .then(if (isLandscape && showNavbar && !chromeHandled) Modifier.padding(start = 76.dp) else Modifier)
                    .then(if (!showNavbar) Modifier.imePadding() else Modifier)
            ) {
                content()
            }

            if (!isCompactHeader) {
                // Layer 2: Top Fade Mask (eased curve behind status bar and toolbar; navbar sampler untouched)
                val topEdge = maxOf(edgeMaskOpacity, 0.85f)
                Box(
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        .fillMaxWidth()
                        .height(ceiling + pillHeight + 18.dp)
                        .zIndex(10f)
                        .background(
                            Brush.verticalGradient(
                                0.0f to colors.background.copy(alpha = topEdge),
                                0.22f to colors.background.copy(alpha = 0.76f * topEdge),
                                0.45f to colors.background.copy(alpha = 0.44f * edgeMaskOpacity),
                                0.68f to colors.background.copy(alpha = 0.16f * edgeMaskOpacity),
                                0.86f to colors.background.copy(alpha = 0.04f * edgeMaskOpacity),
                                1.0f to Color.Transparent
                            )
                        )
                )

                // Layer 2.5: The Expanded Header scaling down
                Box(
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        .zIndex(100f)
                ) {
                    ElvanExpandedBar(
                        title = effectiveTitle,
                        colors = colors,
                        scrollOffsetPx = currentScrollOffset,
                        collapseRangePx = handoffShrinkOffsetPx,
                        collisionOffsetPx = collisionOffsetPx,
                        expandedHeight = expandedHeight,
                        hasLeadingWidget = onBack != null || isSelectionMode,
                        onBack = onBack,
                        hasActions = if (isSelectionMode) false else hasActions,
                        actions = actions,
                        isSelectionMode = isSelectionMode,
                        banners = banners
                    )
                }

                // Layer 3: ElvanCollapsedBar (Pill) — Fades in only on card collision
                ElvanCollapsedBar(
                    scrollOffset = currentScrollOffset,
                    collisionOffsetPx = collisionOffsetPx,
                    colors = colors,
                    expandedHeight = expandedHeight,
                    title = null,
                    onBack = onBack,
                    leadingIcon = leadingIcon,
                    navOpacity = effectiveNavOpacity,
                    hasActions = if (isSelectionMode) false else hasActions,
                    actions = actions,
                    isSelectionMode = isSelectionMode,
                    selectedCount = selectedCount,
                    isAllSelected = isAllSelected,
                    onSelectAll = onSelectAll,
                    onCancelSelection = onCancelSelection,
                    leadingActions = leadingActions
                )
            } else {
                // Layer 2: Top Fade Mask — strictly for portrait/desktop, NOT landscape (controls moved to sides)
                if (!isLandscape && !paneChrome) {
                    val topEdge = maxOf(edgeMaskOpacity, 0.85f)
                    Box(
                        modifier = Modifier
                            .align(Alignment.TopCenter)
                            .fillMaxWidth()
                            .height(ceiling + pillHeight + 18.dp)
                            .zIndex(10f)
                            .background(
                                Brush.verticalGradient(
                                    0.0f to colors.background.copy(alpha = topEdge),
                                    0.22f to colors.background.copy(alpha = 0.76f * topEdge),
                                    0.45f to colors.background.copy(alpha = 0.44f * edgeMaskOpacity),
                                    0.68f to colors.background.copy(alpha = 0.16f * edgeMaskOpacity),
                                    0.86f to colors.background.copy(alpha = 0.04f * edgeMaskOpacity),
                                    1.0f to Color.Transparent
                                )
                            )
                    )
                }

                // In landscape the header fades out on scroll (it never slides)
                val isScrolled = scroll.firstVisibleItemIndex > 0 || scroll.firstVisibleItemScrollOffset > 8
                val topBarOffset by animateDpAsState(
                    targetValue = if (isLandscape && isScrolled && !isSelectionMode) -(ceiling + pillHeight + 14.dp) else 0.dp,
                    animationSpec = tween(durationMillis = 220, easing = CubicBezierEasing(0.0f, 0.0f, 0.2f, 1.0f)),
                    label = "landscapeTopBarOffset"
                )
                val topBarAlpha by animateFloatAsState(
                    targetValue = if (isLandscape && isScrolled && !isSelectionMode) 0f else 1f,
                    animationSpec = tween(durationMillis = 180),
                    label = "landscapeTopBarAlpha"
                )

                // Landscape: back sits top-right like the home screen controls; the bar leaves room for it
                val chromeHandled = LocalElvanLandscapeChromeHandled.current
                val backOnSide = isLandscape && onBack != null && landscapeSearchAction == null && !isSelectionMode && !chromeHandled && !isSearchActive
                // With page actions (search, filter...) the back chevron joins their pill; alone it keeps its own round button
                val joinBack = backOnSide && hasActions
                if (backOnSide && !joinBack) {
                    com.elvan.navil.LandscapeTopActionButton(
                        icon = leadingIcon ?: com.elvan.navil.MaterialSymbols.Rounded.ArrowBack,
                        contentDescription = if (leadingIcon != null) NavilText.Cancel.text() else NavilText.Back.text(),
                        onClick = onBack!!,
                        colors = colors,
                        modifier = Modifier.align(Alignment.TopEnd).zIndex(120f)
                    )
                }
                // DesktopHomeFrame owns the page toolbar on desktop. A phone or tablet held sideways keeps this chrome:
                // its home screen also marks chrome as handled, but only for the tab rail and the round back button.
                if (isLandscape && chromeHandled && com.elvan.navil.isDesktopWindow) Unit
                else if (paneChrome && androidLandscape && LocalLandscapeSettingsHeader.current) SettingsPaneHeader(
                    title = effectiveTitle,
                    colors = colors,
                    scrollState = scroll,
                    modifier = Modifier.align(Alignment.TopCenter).zIndex(100f)
                ) else if (isLandscape && !isSelectionMode) ElvanLandscapeChrome(
                    title = "",
                    topInset = statusBarHeight,
                    titleStart = 16.dp,
                    onToolbarPresent = { toolbarPresent = it },
                    titleAlpha = topBarAlpha,
                    hasActions = hasActions && landscapeSearchAction == null,
                    actions = actions,
                    colors = colors,
                    leading = if (joinBack) ({
                        // The same chevron size as the lone round back button of the other landscape pages
                        ElvanTopBarIconButton(onClick = onBack!!, size = 54.dp) {
                            Icon(
                                imageVector = leadingIcon ?: com.elvan.navil.MaterialSymbols.Rounded.ArrowBack,
                                contentDescription = if (leadingIcon != null) NavilText.Cancel.text() else NavilText.Back.text(),
                                tint = colors.textPrimary,
                                modifier = Modifier.size(24.dp)
                            )
                        }
                    }) else null
                ) else if (!paneChrome || isDesktop || isSelectionMode) Box(
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        .then(if (backOnSide) Modifier.padding(end = 78.dp) else Modifier)
                        .graphicsLayer { alpha = topBarAlpha }
                        .zIndex(100f)
                ) {
                    ElvanCollapsedBar(
                        scrollOffset = 0f,
                        collisionOffsetPx = 0f,
                        colors = colors,
                        expandedHeight = expandedHeight,
                        title = effectiveTitle,
                        onBack = if (backOnSide) null else onBack,
                        leadingIcon = leadingIcon,
                        navOpacity = effectiveNavOpacity,
                        hasActions = if (isSelectionMode) false else hasActions,
                        actions = actions,
                        isSelectionMode = isSelectionMode,
                        selectedCount = selectedCount,
                        isAllSelected = isAllSelected,
                        onSelectAll = onSelectAll,
                        onCancelSelection = onCancelSelection,
                        isPinnedAlways = true,
                        leadingActions = leadingActions,
                        scrollLift = if (collapsedOnly) {
                            val past = scroll.firstVisibleItemIndex > 0 || scroll.firstVisibleItemScrollOffset > 0
                            if (past) (scroll.firstVisibleItemScrollOffset / with(density) { 28.dp.toPx() }).coerceIn(0f, 1f).let { if (scroll.firstVisibleItemIndex > 0) 1f else it } else 0f
                        } else null
                    )
                }
            }

            // Layer 4: Bottom Fade Mask and Navbar
            val imeBottom = com.elvan.navil.getImeBottomPadding()
            val navBarsPadding = com.elvan.navil.getNavBarBottomPadding()
            val isImeOpen = imeBottom > 0.dp

            if (showNavbar) {
                if (!isLandscape && isSearchActive && isImeOpen) {
                    // Search active with keyboard: gentle gradient above keyboard, solid only behind keyboard
                    Column(
                        modifier = Modifier
                            .align(Alignment.BottomCenter)
                            .fillMaxWidth()
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(56.dp + 56.dp + 20.dp)
                                .background(
                                    Brush.verticalGradient(
                                        0.0f to Color.Transparent,
                                        0.3f to colors.background.copy(alpha = 0.16f),
                                        0.65f to colors.background.copy(alpha = 0.55f),
                                        1.0f to colors.background
                                    )
                                )
                        )
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(imeBottom)
                                .background(colors.background)
                        )
                    }
                } else {
                    // Standard floating navbar / bottom search pill: Smooth subtle gradient, zero solid box.
                    // Content flows freely beneath the navbar.
                    if (!isLandscape) {
                        val bottomEdge = maxOf(edgeMaskOpacity, 0.85f)
                        Box(
                            modifier = Modifier
                                .align(Alignment.BottomCenter)
                                .fillMaxWidth()
                                .height(72.dp + 56.dp + 16.dp + navBarsPadding)
                                .background(
                                    Brush.verticalGradient(
                                        0.0f to Color.Transparent,
                                        0.25f to colors.background.copy(alpha = 0.06f * edgeMaskOpacity),
                                        0.48f to colors.background.copy(alpha = 0.22f * edgeMaskOpacity),
                                        0.70f to colors.background.copy(alpha = 0.48f * edgeMaskOpacity),
                                        0.86f to colors.background.copy(alpha = 0.74f * bottomEdge),
                                        1.0f to colors.background.copy(alpha = bottomEdge)
                                    )
                                )
                        )
                    }
                }

                Box(
                    modifier = Modifier
                        .then(
                            if (isLandscape) Modifier.fillMaxSize()
                            else Modifier.align(Alignment.BottomCenter).fillMaxWidth()
                        )
                        .graphicsLayer {
                            alpha = effectiveNavOpacity
                        },
                    contentAlignment = if (isLandscape) Alignment.BottomEnd else Alignment.BottomCenter
                ) {
                    navbar()
                }
            } else {
                if (showBottomFade && !isLandscape && !paneChrome) {
                    // Subpages: Bottom Shadow Fade Mask above System Navigation Bar (Layer 4)
                    Box(
                        modifier = Modifier
                            .align(Alignment.BottomCenter)
                            .fillMaxWidth()
                            // With no bar floating there, the fade only softens the list's edge above the system gesture area
                            .height(if (hasFloatingBar) (72.dp + 56.dp + 16.dp + navBarsPadding) else (40.dp + navBarsPadding))
                            .graphicsLayer { alpha = edgeMaskOpacity }
                            .background(
                                Brush.verticalGradient(
                                    0.0f to Color.Transparent,
                                    0.3f to colors.background.copy(alpha = 0.16f),
                                    0.65f to colors.background.copy(alpha = 0.55f),
                                    1.0f to colors.background
                                )
                            )
                    )
                }

                // Subpage floating bar rendered ABOVE the bottom shadow fade mask (Layer 5)
                if (effectiveNavOpacity > 0.01f) {
                    Box(
                        modifier = (if (isLandscape) Modifier.fillMaxSize() else Modifier.align(Alignment.BottomCenter).fillMaxWidth())
                            .graphicsLayer {
                                alpha = effectiveNavOpacity
                            }
                            .zIndex(100f),
                        contentAlignment = if (isLandscape) Alignment.BottomEnd else Alignment.BottomCenter
                    ) {
                        floatingBar()
                    }
                }
            }

            // Full-screen layer above the header and bars (the editors' draft preview)
            if (isLandscape && !(LocalElvanLandscapeChromeHandled.current && com.elvan.navil.isDesktopWindow) && landscapeSearchAction != null && !isSearchActive && !isSelectionMode) {
                Column(
                    Modifier.align(Alignment.TopEnd)
                        .windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Horizontal + WindowInsetsSides.Top))
                        .padding(end = 12.dp, top = 8.dp).width(60.dp)
                        .landscapePillSurface(CircleShape, colors).padding(vertical = 4.dp).zIndex(120f),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    if (onBack != null) Box(Modifier.size(56.dp).clip(CircleShape).clickable(onClick = onBack), contentAlignment = Alignment.Center) {
                        Icon(com.elvan.navil.MaterialSymbols.Rounded.ArrowBack, NavilText.Back.text(), tint = colors.textPrimary, modifier = Modifier.size(28.dp))
                    }
                    Box(Modifier.size(56.dp).clip(CircleShape).clickable(onClick = landscapeSearchAction), contentAlignment = Alignment.Center) {
                        Icon(com.elvan.navil.MaterialSymbols.Rounded.Search, NavilText.Search.text(), tint = colors.textPrimary, modifier = Modifier.size(28.dp))
                    }
                }
            }
            Box(modifier = Modifier.zIndex(150f)) { overlay() }

            // Layer 6: Android System Navigation Bar Touch Shield
            // Blocks touches in the physical system navigation bar area from leaking to the list underneath,
            // while keeping 100% edge-to-edge transparent rendering (Zero visual change).
            if (!isLandscape && navBarsPadding > 0.dp) {
                Box(
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .fillMaxWidth()
                        .height(navBarsPadding)
                        .zIndex(200f)
                        .pointerInput(Unit) {
                            awaitPointerEventScope {
                                while (true) {
                                    val event = awaitPointerEvent(PointerEventPass.Initial)
                                    event.changes.forEach { it.consume() }
                                }
                            }
                        }
                )
            }
            MenuHostLayer(menuHost)
}
        }
    }
    }
}

/** Smooth edge fade gradient (status bar top or gesture bar bottom) matching ElvanShell's subtle edge masks. */
@Composable
fun ElvanEdgeFadeMask(
    topEdge: Boolean,
    height: Dp,
    backgroundColor: Color,
    modifier: Modifier = Modifier,
    alpha: Float = 1f
) {
    val edgeScale = maxOf(LocalEdgeMaskOpacity.current, 0.75f)
    val effectiveAlpha = (alpha * edgeScale).coerceIn(0f, 1f)
    if (effectiveAlpha <= 0.01f) return
    val brush = if (topEdge) {
        Brush.verticalGradient(
            0.0f to backgroundColor,
            0.22f to backgroundColor.copy(alpha = 0.72f),
            0.46f to backgroundColor.copy(alpha = 0.40f),
            0.70f to backgroundColor.copy(alpha = 0.14f),
            0.88f to backgroundColor.copy(alpha = 0.03f),
            1.0f to Color.Transparent
        )
    } else {
        Brush.verticalGradient(
            0.0f to Color.Transparent,
            0.16f to backgroundColor.copy(alpha = 0.04f),
            0.38f to backgroundColor.copy(alpha = 0.16f),
            0.62f to backgroundColor.copy(alpha = 0.40f),
            0.84f to backgroundColor.copy(alpha = 0.72f),
            1.0f to backgroundColor
        )
    }
    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(height)
            .graphicsLayer { this.alpha = effectiveAlpha }
            .background(brush)
    )
}


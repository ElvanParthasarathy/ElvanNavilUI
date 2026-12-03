package com.elvan.navil

import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.navigationBarsIgnoringVisibility
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.statusBarsIgnoringVisibility
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

private var lastKnownStatusBar = 0.dp

/**
 * A new Activity gets its insets a few frames late, so its first frames would lay out for a 0dp status bar and then jump.
 * Until they arrive the height from the previous Activity is used. A bar that is merely hidden still reports its size
 * through the "ignoring visibility" inset, so full-screen pages keep their real 0.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
actual fun getStatusBarTopPadding(): Dp {
    val real = WindowInsets.statusBarsIgnoringVisibility.asPaddingValues().calculateTopPadding()
    if (real > 0.dp) lastKnownStatusBar = real else return lastKnownStatusBar
    return WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
actual fun getStatusBarHeightIgnoringVisibility(): Dp =
    WindowInsets.statusBarsIgnoringVisibility.asPaddingValues().calculateTopPadding()

@OptIn(ExperimentalLayoutApi::class)
@Composable
actual fun getNavBarHeightIgnoringVisibility(): Dp =
    WindowInsets.navigationBarsIgnoringVisibility.asPaddingValues().calculateBottomPadding()

@Composable
actual fun getNavBarBottomPadding(): Dp {
    val composeInsets = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding()
    if (composeInsets > 0.dp) return composeInsets

    val view = androidx.compose.ui.platform.LocalView.current
    val density = androidx.compose.ui.platform.LocalDensity.current
    val rootInsets = androidx.core.view.ViewCompat.getRootWindowInsets(view)
    val navBarsPx = rootInsets?.getInsets(androidx.core.view.WindowInsetsCompat.Type.navigationBars())?.bottom ?: 0
    return with(density) { navBarsPx.toDp() }
}

@Composable
actual fun getImeBottomPadding(): Dp =
    WindowInsets.ime.asPaddingValues().calculateBottomPadding()

@Composable
actual fun Modifier.navigationBarsPaddingIfMobile(): Modifier =
    this.windowInsetsPadding(WindowInsets.navigationBars)

internal actual fun dialogBlurAvailable(): Boolean {
    val view = android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.S
    return view
}

internal actual fun edgeToEdgeDialogProperties(
    dismissOnBackPress: Boolean,
    dismissOnClickOutside: Boolean
) = androidx.compose.ui.window.DialogProperties(
    dismissOnBackPress = dismissOnBackPress,
    dismissOnClickOutside = dismissOnClickOutside,
    usePlatformDefaultWidth = false,
    decorFitsSystemWindows = false
)

@Composable
internal actual fun ConfigureDialogWindow(isDark: Boolean, clearDim: Boolean) {
    val view = androidx.compose.ui.platform.LocalView.current
    fun findDialogWindow(): android.view.Window? {
        var current: android.view.ViewParent? = view.parent
        while (current != null) {
            if (current is androidx.compose.ui.window.DialogWindowProvider) return current.window
            current = current.parent
        }
        var ctx = view.context
        while (ctx is android.content.ContextWrapper) {
            if (ctx is android.app.Dialog) return ctx.window
            ctx = ctx.baseContext
        }
        return null
    }
    fun applySystemBars(window: android.view.Window) {
        val decorView = window.decorView
        androidx.core.view.WindowCompat.setDecorFitsSystemWindows(window, false)
        window.setBackgroundDrawable(android.graphics.drawable.ColorDrawable(android.graphics.Color.TRANSPARENT))
        decorView.setPadding(0, 0, 0, 0)
        window.setLayout(android.view.WindowManager.LayoutParams.MATCH_PARENT, android.view.WindowManager.LayoutParams.MATCH_PARENT)
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.S && window.windowManager.isCrossWindowBlurEnabled) {
            window.addFlags(android.view.WindowManager.LayoutParams.FLAG_BLUR_BEHIND)
            window.attributes = window.attributes.apply { blurBehindRadius = 48 }
        }
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.R) {
            window.attributes = window.attributes.apply {
                layoutInDisplayCutoutMode = android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
            }
        } else if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.P) {
            window.attributes = window.attributes.apply {
                layoutInDisplayCutoutMode = android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
            }
        }
        window.addFlags(android.view.WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS)
        window.clearFlags(android.view.WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION)
        window.clearFlags(android.view.WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS)
        if (clearDim) {
            window.clearFlags(android.view.WindowManager.LayoutParams.FLAG_DIM_BEHIND)
            window.setDimAmount(0f)
            window.setWindowAnimations(0)
        }
        window.navigationBarColor = android.graphics.Color.TRANSPARENT
        window.statusBarColor = android.graphics.Color.TRANSPARENT
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
            window.isNavigationBarContrastEnforced = false
            window.isStatusBarContrastEnforced = false
        }
        androidx.core.view.WindowCompat.getInsetsController(window, decorView).apply {
            isAppearanceLightNavigationBars = !isDark
            isAppearanceLightStatusBars = !isDark
        }
    }
    androidx.compose.runtime.SideEffect { findDialogWindow()?.let(::applySystemBars) }
    androidx.compose.runtime.DisposableEffect(isDark) {
        findDialogWindow()?.let(::applySystemBars)
        view.post { findDialogWindow()?.let(::applySystemBars) }
        onDispose {}
    }
}

package com.elvan.navil

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

@Composable
actual fun getStatusBarTopPadding(): Dp = 0.dp

@Composable
actual fun getNavBarBottomPadding(): Dp = 0.dp

@Composable
actual fun getStatusBarHeightIgnoringVisibility(): Dp = 0.dp

@Composable
actual fun getNavBarHeightIgnoringVisibility(): Dp = 0.dp

@Composable
actual fun getImeBottomPadding(): Dp = 0.dp

@Composable
actual fun Modifier.navigationBarsPaddingIfMobile(): Modifier = this

internal actual fun dialogBlurAvailable(): Boolean = false

internal actual fun edgeToEdgeDialogProperties(
    dismissOnBackPress: Boolean,
    dismissOnClickOutside: Boolean
) = androidx.compose.ui.window.DialogProperties(
    dismissOnBackPress = dismissOnBackPress,
    dismissOnClickOutside = dismissOnClickOutside,
    usePlatformDefaultWidth = false
)

@Composable
internal actual fun ConfigureDialogWindow(isDark: Boolean, clearDim: Boolean) {}

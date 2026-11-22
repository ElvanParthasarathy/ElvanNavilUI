package com.elvan.navil

import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

// The desktop window uses the wide (landscape) layouts; only something narrower than a phone falls back to the portrait one,
// so a list pane beside an open record (tall and narrow) still lays out as part of a wide window, with no bottom bar
actual val platformLayoutPolicy: PlatformLayoutPolicy = object : PlatformLayoutPolicy {
    override val supportsLandscapeControls = true
    override val desktopWindow = true
    override fun screenLayout(width: Dp, height: Dp, inLandscapePane: Boolean): ScreenLayout =
        when {
            inLandscapePane || width > height || width >= 360.dp -> ScreenLayout.AndroidLandscape
            else -> ScreenLayout.AndroidPortrait
        }
}

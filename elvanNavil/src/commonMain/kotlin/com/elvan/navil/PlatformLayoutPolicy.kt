package com.elvan.navil

import androidx.compose.ui.unit.Dp

enum class ScreenLayout { AndroidPortrait, AndroidLandscape, Desktop }

/** Each platform owns its layout rules; a wide desktop window is never Android landscape. */
interface PlatformLayoutPolicy {
    val supportsLandscapeControls: Boolean
    /** A resizable desktop window: slim fixed rail, tighter spacing and short fade transitions instead of the phone's. */
    val desktopWindow: Boolean get() = false
    fun screenLayout(width: Dp, height: Dp, inLandscapePane: Boolean = false): ScreenLayout
}

expect val platformLayoutPolicy: PlatformLayoutPolicy

/** Shorthand for [PlatformLayoutPolicy.desktopWindow]. */
val isDesktopWindow: Boolean get() = platformLayoutPolicy.desktopWindow


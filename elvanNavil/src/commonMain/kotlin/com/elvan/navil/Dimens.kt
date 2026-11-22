package com.elvan.navil

import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.elvan.navil.getImeBottomPadding
import com.elvan.navil.getNavBarBottomPadding

object Dimens {
    /** Final card-to-edge gap; floating controls reserve their own height plus this gap. */
    val PortraitEdgeGap = 12.dp
    fun portraitBottomPadding(hasFloatingBar: Boolean, navigationInset: Dp): Dp =
        navigationInset + PortraitEdgeGap + if (hasFloatingBar) 56.dp + FloatingBarBottomGap else 0.dp

    val LandscapeEdgeGap = 8.dp
    val SettingsPaneHeaderHeight = 40.dp
    val ContentPadding = 12.dp
    val SectionSpacing = 16.dp
    val ItemSpacing = 12.dp
    val CardRadius = 24.dp
    val CardPaddingHorizontal = 20.dp
    val CardPaddingVertical = 16.dp
    val SectionTitleStartPadding = 36.dp // ContentPadding (12.dp) + CardRadius (24.dp) - starts exactly after curve

    val ContentPaddingBottom: Dp
        @Composable
        get() {
            val navBarsPadding = getNavBarBottomPadding()
            val imePadding = getImeBottomPadding()
            return if (imePadding > 0.dp) imePadding + 90.dp else 110.dp + navBarsPadding
        }

    val SubpageContentPaddingBottom: Dp
        @Composable
        get() {
            if (com.elvan.navil.LocalElvanSideBar.current) return 20.dp
            val navBarsPadding = getNavBarBottomPadding()
            val imePadding = getImeBottomPadding()
            return if (imePadding > 0.dp) 24.dp else 32.dp + navBarsPadding
        }

    val ContentPaddingTop = 85.dp
    val HeaderMarginTop = 20.dp
    /** The gap between the bottom floating bars (navigation, search, action bars) and the navigation bar or the keyboard. */
    val FloatingBarBottomGap = 11.dp
    val HeaderGap = 8.dp
    val HeaderPillPadding = 12.dp

    /** Desktop corners: the page itself is a 28dp rounded sheet, so the cards on it step down to at most 20dp. */
    fun radius(phone: Dp): Dp = if (com.elvan.navil.isDesktopWindow) minOf(phone, 20.dp) else phone
}

package com.elvan.navil

import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color

/** One UI's blue, for the places that copy One UI directly: the calendar and the theme previews. */
val OneUiBlue = Color(0xFF387AFF)

@Immutable
data class ShellColors(
    val isDark: Boolean,
    val background: Color,
    val surface: Color,
    val accent: Color,
    val textPrimary: Color,
    val textSecondary: Color,
    val textTertiary: Color,
    val textQuaternary: Color,
    val border: Color,
    val glassBorder: Color,
    val pillBackground: Color,
    val pillBorder: Color,
    // Centralized tokens (eliminate duplication)
    val ripple: Color,
    val floatingBg: Color,
    val floatingBorder: Color,
    val iconBg: Color,
    val divider: Color,
    val icon: Color,
    val iconInactive: Color,
    val modeAccent: Color = if (isDark) Color.White else Color.Black,
    // Mode-aware design system tokens
    val accentBright: Color = accent,
    val accentDark: Color = accent,
    val accentContainer: Color = accent.copy(alpha = 0.15f),
    val iconAccent: Color = accent,
    val error: Color = if (isDark) Color(0xFFFFB4AB) else Color(0xFFBA1A1A),
    val danger: Color = if (isDark) Color(0xFFFF5252) else Color(0xFFE53935),
    val success: Color = if (isDark) Color(0xFF4CAF50) else Color(0xFF2E7D32),
    // Unified entity card icon colors
    val invoiceColor: Color = if (isDark) Color(0xFF5C9DFF) else Color(0xFF1E7BF2),
    val receiptColor: Color = if (isDark) Color(0xFF4FCB8A) else Color(0xFF16A864),
    val itemColor: Color = if (isDark) Color(0xFFF4B94F) else Color(0xFFE8930C),
    val customerColor: Color = if (isDark) Color(0xFFB79CF7) else Color(0xFF8A5CE6),
    // Unified entity gradients for card icons
    val invoiceGradient: List<Color> = if (isDark) listOf(Color(0xFF8CC8FF), Color(0xFF3D86FF)) else listOf(Color(0xFF4AA0FF), Color(0xFF0F58BE)),
    val receiptGradient: List<Color> = if (isDark) listOf(Color(0xFF7DEBB1), Color(0xFF2CA865)) else listOf(Color(0xFF2ED272), Color(0xFF0F7437)),
    val itemGradient: List<Color> = if (isDark) listOf(Color(0xFFFFE073), Color(0xFFDC8E1E)) else listOf(Color(0xFFFFB020), Color(0xFFC46602)),
    val customerGradient: List<Color> = if (isDark) listOf(Color(0xFFDFCEFF), Color(0xFF9774EE)) else listOf(Color(0xFFAC84FA), Color(0xFF6636CA)),
    /** Neram / One UI blue (#0072DE): buttons, switches and text links. A deep blue, not a washed-out one. */
    val link: Color = Color(0xFF0072DE)
)

fun ShellColors.gradientFor(color: Color?): List<Color>? {
    if (color == null || color == Color.Unspecified) return null
    return when (color) {
        invoiceColor, Color(0xFF2F8BFF), Color(0xFF5C9DFF), Color(0xFF1E7BF2), Color(0xFF0072DE) -> invoiceGradient
        receiptColor, Color(0xFF2FB67A), Color(0xFF4FCB8A), Color(0xFF16A864), Color(0xFF16A34A) -> receiptGradient
        itemColor, Color(0xFFF4B94F), Color(0xFFE8930C) -> itemGradient
        customerColor, Color(0xFFB79CF7), Color(0xFF8A5CE6) -> customerGradient
        else -> {
            val dark = isDark
            listOf(
                androidx.compose.ui.graphics.lerp(color, Color.White, if (dark) 0.28f else 0.20f),
                color
            )
        }
    }
}

val LocalShellColors = staticCompositionLocalOf<ShellColors> {
    error("No ShellColors provided")
}

@Composable
fun rememberShellColors(): ShellColors {
    val isDark = NavilTheme.isDark()
    return remember(isDark) {
        if (isDark) {
            ShellColors(
                isDark = true,
                background = Color.Black,
                surface = Color(0xFF111111),
                accent = Color.White,
                textPrimary = Color.White,
                textSecondary = Color.White.copy(alpha = 0.60f),
                textTertiary = Color.White.copy(alpha = 0.50f),
                textQuaternary = Color.White.copy(alpha = 0.24f),
                border = Color(0xFF555555),
                glassBorder = Color(0x1AFFFFFF),
                pillBackground = Color(0xFF1E1E1E),
                pillBorder = Color(0xFF333333),
                ripple = Color.White.copy(alpha = 0.16f),
                floatingBg = Color(0xFF1E1E1E),
                floatingBorder = Color(0xFF333333),
                iconBg = Color.White.copy(alpha = 0.08f),
                divider = Color.White.copy(alpha = 0.04f),
                icon = Color.White,
                iconInactive = Color.White.copy(alpha = 0.50f),
                modeAccent = Color.White,
                accentBright = Color.White,
                accentDark = Color(0xFFE5E5EA),
                accentContainer = Color.White.copy(alpha = 0.12f),
                iconAccent = Color.White,
                error = Color(0xFFFFB4AB),
                // Each kind of card has its own colour on its icon (bright in dark mode)
                invoiceColor = Color(0xFF5C9DFF),
                receiptColor = Color(0xFF4FCB8A),
                itemColor = Color(0xFFF4B94F),
                customerColor = Color(0xFFB79CF7),
                invoiceGradient = listOf(Color(0xFF8CC8FF), Color(0xFF3D86FF)),
                receiptGradient = listOf(Color(0xFF7DEBB1), Color(0xFF2CA865)),
                itemGradient = listOf(Color(0xFFFFE073), Color(0xFFDC8E1E)),
                customerGradient = listOf(Color(0xFFDFCEFF), Color(0xFF9774EE))
            )
        } else {
            ShellColors(
                isDark = false,
                background = Color(0xFFF5F5F7),
                surface = Color.White,
                accent = Color(0xFF1D1D1F),
                textPrimary = Color.Black,
                textSecondary = Color.Black.copy(alpha = 0.64f),
                textTertiary = Color.Black.copy(alpha = 0.56f),
                textQuaternary = Color.Black.copy(alpha = 0.26f),
                border = Color(0xFFAAAAAA),
                glassBorder = Color(0x14000000),
                pillBackground = Color.White,
                pillBorder = Color(0xFFE5E5E7),
                ripple = Color.Black.copy(alpha = 0.08f),
                floatingBg = Color.White,
                floatingBorder = Color.White,
                iconBg = Color.Black.copy(alpha = 0.06f),
                divider = Color.Black.copy(alpha = 0.04f),
                icon = Color.Black,
                iconInactive = Color.Black.copy(alpha = 0.56f),
                modeAccent = Color.Black,
                accentBright = Color(0xFF1D1D1F),
                accentDark = Color.Black,
                accentContainer = Color.Black.copy(alpha = 0.08f),
                iconAccent = Color(0xFF1D1D1F),
                error = Color(0xFFBA1A1A),
                // Light mode: clear, bright tones, not dark ones
                invoiceColor = Color(0xFF1E7BF2),
                receiptColor = Color(0xFF16A864),
                itemColor = Color(0xFFE8930C),
                customerColor = Color(0xFF8A5CE6),
                invoiceGradient = listOf(Color(0xFF4AA0FF), Color(0xFF0F58BE)),
                receiptGradient = listOf(Color(0xFF2ED272), Color(0xFF0F7437)),
                itemGradient = listOf(Color(0xFFFFB020), Color(0xFFC46602)),
                customerGradient = listOf(Color(0xFFAC84FA), Color(0xFF6636CA))
            )
        }
    }
}

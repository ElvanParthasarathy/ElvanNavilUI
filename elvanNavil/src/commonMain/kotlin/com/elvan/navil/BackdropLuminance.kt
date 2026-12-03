package com.elvan.navil

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.lerp

/** Opt-in flag enabling live luminance sampling of shell content behind floating bottom bars. */
val LocalAdaptiveBackdrop = compositionLocalOf { false }

/** Sampled perceived luminance (0f..1f) of the content currently behind the bottom bar, or null when inactive. */
val LocalBackdropLuminance = compositionLocalOf<Float?> { null }

/** Receives the root-space bounds of the floating bar capsule so [ElvanShell] crops only the area behind it. */
internal val LocalBackdropSampleTarget = compositionLocalOf<((Rect) -> Unit)?> { null }

internal expect fun sampleAverageLuminance(bitmap: ImageBitmap): Float?

internal fun averageLuminanceFromArgb(pixels: IntArray): Float? {
    if (pixels.isEmpty()) return null
    var sum = 0.0
    for (argb in pixels) {
        val r = ((argb ushr 16) and 0xFF) / 255f
        val g = ((argb ushr 8) and 0xFF) / 255f
        val b = (argb and 0xFF) / 255f
        sum += 0.2126f * r + 0.7152f * g + 0.0722f * b
    }
    return (sum / pixels.size).toFloat().coerceIn(0f, 1f)
}

internal fun resolveDarkModeAdaptiveAlpha(luminance: Float): Float {
    val l = luminance.coerceIn(0f, 1f)
    return 0.62f + 0.21f * l
}

internal fun resolveLightModeAdaptiveAlpha(luminance: Float): Float {
    val l = luminance.coerceIn(0f, 1f)
    return 0.82f - 0.12f * l
}

@Immutable
internal data class AdaptiveGlassPalette(
    val glassTint: Color?,
    val fallbackAlpha: Float,
    val borderColor: Color,
    val shadowAlpha: Float,
    val pillFill: Color,
    val textPrimary: Color,
    val textSecondary: Color
)

@Composable
internal fun rememberAdaptiveGlassPalette(
    colors: ShellColors,
    backdropLuminance: Float?
): AdaptiveGlassPalette {
    val isDark = colors.isDark
    val minimalBorder = colors.floatingBorder.copy(alpha = if (isDark) 0.15f else 0.6f)
    val defaultPill = if (isDark) Color(0xFF333333) else Color(0xFFE5E5E5)

    if (backdropLuminance == null) {
        return AdaptiveGlassPalette(
            glassTint = null,
            fallbackAlpha = 0.88f,
            borderColor = minimalBorder,
            shadowAlpha = 0.05f,
            pillFill = defaultPill,
            textPrimary = colors.textPrimary,
            textSecondary = colors.textSecondary
        )
    }

    val lum = backdropLuminance.coerceIn(0f, 1f)

    // Keep the navbar strictly in the app's theme polarity (dark in dark mode, light in light mode),
    // deepening smoked glass / highlight contrast smoothly so bright photos behind never glare or wash out text.
    val targetGlassTint = if (isDark) {
        val base = lerp(Color(0xFF1E1E1E), Color(0xFF141416), lum)
        base.copy(alpha = resolveDarkModeAdaptiveAlpha(lum))
    } else {
        val base = lerp(Color.White, Color(0xFFF4F4F7), lum)
        base.copy(alpha = resolveLightModeAdaptiveAlpha(lum))
    }
    val targetPill = if (isDark) {
        Color.White.copy(alpha = 0.14f + 0.06f * lum)
    } else {
        Color.Black.copy(alpha = 0.08f + 0.03f * lum)
    }
    val targetSecondary = if (isDark) {
        Color.White.copy(alpha = 0.64f + 0.16f * lum)
    } else {
        Color.Black.copy(alpha = 0.72f - 0.08f * lum)
    }
    val targetShadow = if (isDark) 0.05f + 0.05f * lum else 0.05f + 0.03f * lum

    val colorSpec = tween<Color>(durationMillis = 200, easing = FastOutSlowInEasing)
    val floatSpec = tween<Float>(durationMillis = 200, easing = FastOutSlowInEasing)

    val glassTint by animateColorAsState(targetGlassTint, colorSpec, label = "adaptiveGlassTint")
    val pillFill by animateColorAsState(targetPill, colorSpec, label = "adaptivePillFill")
    val textSecondary by animateColorAsState(targetSecondary, colorSpec, label = "adaptiveTextSecondary")
    val shadowAlpha by animateFloatAsState(targetShadow, floatSpec, label = "adaptiveShadowAlpha")

    return AdaptiveGlassPalette(
        glassTint = glassTint,
        fallbackAlpha = 0.88f,
        borderColor = minimalBorder,
        shadowAlpha = shadowAlpha,
        pillFill = pillFill,
        textPrimary = colors.textPrimary,
        textSecondary = textSecondary
    )
}

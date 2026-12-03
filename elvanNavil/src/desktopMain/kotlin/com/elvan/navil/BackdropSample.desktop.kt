package com.elvan.navil

import androidx.compose.ui.graphics.ImageBitmap

internal actual fun sampleAverageLuminance(bitmap: ImageBitmap): Float? {
    val w = bitmap.width
    val h = bitmap.height
    if (w <= 0 || h <= 0) return null
    val pixels = IntArray(w * h)
    bitmap.readPixels(pixels)
    return averageLuminanceFromArgb(pixels)
}

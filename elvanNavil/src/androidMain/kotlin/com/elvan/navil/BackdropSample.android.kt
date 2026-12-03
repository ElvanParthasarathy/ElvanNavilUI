package com.elvan.navil

import android.graphics.Bitmap
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asAndroidBitmap

internal actual fun sampleAverageLuminance(bitmap: ImageBitmap): Float? {
    val src = bitmap.asAndroidBitmap()
    // Layer snapshots on API 28+ are backed by HARDWARE bitmaps and cannot be read with getPixels directly
    val readable = if (src.config == Bitmap.Config.HARDWARE) {
        src.copy(Bitmap.Config.ARGB_8888, false) ?: return null
    } else {
        src
    }
    return try {
        val w = readable.width
        val h = readable.height
        if (w <= 0 || h <= 0) return null
        val pixels = IntArray(w * h)
        readable.getPixels(pixels, 0, w, 0, 0, w, h)
        averageLuminanceFromArgb(pixels)
    } finally {
        if (readable !== src) readable.recycle()
    }
}

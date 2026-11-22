package com.elvan.navil

import androidx.compose.runtime.Composable

@Composable
actual fun AppPredictiveBackHandler(enabled: Boolean, onBack: () -> Unit) {
    // Desktop platform does not have a physical back button or gesture navigation
}

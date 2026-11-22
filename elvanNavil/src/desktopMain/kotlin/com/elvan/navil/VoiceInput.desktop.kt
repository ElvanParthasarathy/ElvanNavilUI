package com.elvan.navil


import androidx.compose.runtime.Composable

@Composable
actual fun rememberVoiceInput(onResult: (String) -> Unit): (() -> Unit)? = null

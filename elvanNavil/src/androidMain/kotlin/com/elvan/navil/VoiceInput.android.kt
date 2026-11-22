package com.elvan.navil


import android.content.ActivityNotFoundException
import android.content.Intent
import android.speech.RecognizerIntent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberUpdatedState

/** Uses the phone's own speech dialog, so no microphone permission is needed by the app. */
@Composable
actual fun rememberVoiceInput(onResult: (String) -> Unit): (() -> Unit)? {
    val latest = rememberUpdatedState(onResult)
    val lang = LocalNavilVoiceLanguage.current()
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()?.let { latest.value(it) }
    }
    return {
        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang)
        try { launcher.launch(intent) } catch (_: ActivityNotFoundException) {}
    }
}

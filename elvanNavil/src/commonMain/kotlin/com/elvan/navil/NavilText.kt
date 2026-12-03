package com.elvan.navil

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf

/** The few words the shell writes itself. An app translates them by providing [LocalNavilText]. */
enum class NavilText(val english: String) {
    Add("Add"), All("All"), Back("Back"), Cancel("Cancel"), CancelButton("Cancel"), Discard("Discard"), Edit("Edit"), HidePassword("Hide password"),
    More("More"), Preview("Preview"), Save("Save"), Search("Search..."), Select("Select"), Selected("Selected"), ShowPassword("Show password")
}

/** Called where the word is drawn, so an app's language lookup sees that spot's language. */
val LocalNavilText = staticCompositionLocalOf<@Composable (NavilText) -> String> { { it.english } }

@Composable
fun NavilText.text(): String = LocalNavilText.current(this)

/** Light or dark for every Navil colour; null follows the phone. Snapshot state, so every screen follows a change. */
object NavilTheme {
    var darkOverride: Boolean? by mutableStateOf(null)

    @Composable
    fun isDark(): Boolean = darkOverride ?: isSystemInDarkTheme()
}

/** The language voice typing listens for (a BCP-47 tag), read where the search pill is drawn. */
val LocalNavilVoiceLanguage = staticCompositionLocalOf<@Composable () -> String> { { "en-IN" } }

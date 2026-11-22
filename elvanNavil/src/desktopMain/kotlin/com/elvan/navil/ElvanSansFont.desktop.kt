package com.elvan.navil

import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.platform.Font

// The same Elvan Sans as the phone (the files sit in the desktop resources)
actual val ElvanSansFontFamily: FontFamily = FontFamily(
    Font(resource = "elvan_sans_regular.ttf", weight = FontWeight.Light),
    Font(resource = "elvan_sans_regular.ttf", weight = FontWeight.Normal),
    Font(resource = "elvan_sans_medium.ttf", weight = FontWeight.Medium),
    Font(resource = "elvan_sans_semibold.ttf", weight = FontWeight.SemiBold),
    Font(resource = "elvan_sans_bold.ttf", weight = FontWeight.Bold)
)

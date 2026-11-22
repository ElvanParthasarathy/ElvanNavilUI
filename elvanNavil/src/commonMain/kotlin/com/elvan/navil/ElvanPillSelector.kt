package com.elvan.navil

import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

data class ElvanPillOption<T>(val value: T, val label: String)

@Composable
fun <T> ElvanPillSelector(
    options: List<ElvanPillOption<T>>,
    selected: T,
    onSelected: (T) -> Unit,
    modifier: Modifier = Modifier,
    colors: ShellColors = LocalShellColors.current
) {
    Row(modifier.clip(CircleShape).background(colors.iconBg).padding(4.dp)) {
        options.forEach { option ->
            val active = selected == option.value
            val background by animateColorAsState(if (active) colors.accent else Color.Transparent, label = "pillBackground")
            val foreground by animateColorAsState(if (active) colors.background else colors.textSecondary, label = "pillForeground")
            Text(
                option.label,
                Modifier.clip(CircleShape).background(background).clickable { onSelected(option.value) }
                    .padding(horizontal = 18.dp, vertical = 10.dp),
                color = foreground,
                fontFamily = LocalAppFontFamily.current,
                fontWeight = if (active) FontWeight.SemiBold else FontWeight.Medium
            )
        }
    }
}

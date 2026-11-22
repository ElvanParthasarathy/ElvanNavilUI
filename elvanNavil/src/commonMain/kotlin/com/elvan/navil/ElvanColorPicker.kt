package com.elvan.navil

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

val ElvanColorPalette = listOf(
    Color(0xFF387AFF), Color(0xFF0072DE), Color(0xFF16A864), Color(0xFF4CAF50),
    Color(0xFFF4B94F), Color(0xFFE8930C), Color(0xFFE53935), Color(0xFFFF5252),
    Color(0xFF8A5CE6), Color(0xFFB79CF7), Color(0xFFAD1457), Color(0xFF1D1D1F),
    Color(0xFF5C9DFF), Color(0xFF4FCB8A), Color(0xFFFFE073), Color(0xFFFFFFFF)
)

@Composable
fun ElvanColorPicker(
    selected: Color,
    onSelected: (Color) -> Unit,
    modifier: Modifier = Modifier,
    palette: List<Color> = ElvanColorPalette,
    columns: Int = 4,
    colors: ShellColors = LocalShellColors.current
) {
    require(columns > 0)
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        palette.chunked(columns).forEach { row ->
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                row.forEach { color ->
                    val active = color == selected
                    Box(
                        Modifier.size(52.dp).clip(CircleShape)
                            .background(color)
                            .border(if (active) 3.dp else 1.dp, if (active) colors.accent else colors.pillBorder, CircleShape)
                            .clickable { onSelected(color) },
                        contentAlignment = Alignment.Center
                    ) {
                        if (active) {
                            Text("✓", color = if (color.luminance() > 0.5f) Color.Black else Color.White, fontWeight = FontWeight.Bold, fontSize = 20.sp)
                        }
                    }
                }
                repeat(columns - row.size) { Box(Modifier.size(52.dp)) }
            }
        }
        Row(
            Modifier.fillMaxWidth().clip(CircleShape).background(colors.iconBg).padding(horizontal = 18.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text("Selected", color = colors.textSecondary, fontFamily = LocalAppFontFamily.current)
            Text(selected.toArgbHex(), color = colors.textPrimary, fontFamily = LocalAppFontFamily.current, fontWeight = FontWeight.SemiBold)
        }
    }
}

@Composable
fun ElvanColorPickerSheet(
    visible: Boolean,
    selected: Color,
    onSelected: (Color) -> Unit,
    onDismissRequest: () -> Unit,
    title: String = "Choose colour",
    doneLabel: String = "Done",
    cancelLabel: String = "Cancel",
    palette: List<Color> = ElvanColorPalette,
    colors: ShellColors = LocalShellColors.current
) {
    var draft by remember(visible, selected) { mutableStateOf(selected) }
    ElvanBottomSheet(visible, onDismissRequest, title = title, colors = colors) {
        ElvanColorPicker(draft, { draft = it }, palette = palette, colors = colors)
        ElvanSheetActionRow(cancelLabel, doneLabel, onDismissRequest, { onSelected(draft); onDismissRequest() }, colors = colors)
    }
}

private fun Color.luminance(): Float = 0.2126f * red + 0.7152f * green + 0.0722f * blue

fun Color.toArgbHex(): String {
    fun channel(value: Float) = (value.coerceIn(0f, 1f) * 255f).toInt().toString(16).padStart(2, '0').uppercase()
    return "#${channel(alpha)}${channel(red)}${channel(green)}${channel(blue)}"
}

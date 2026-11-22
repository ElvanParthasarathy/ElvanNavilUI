package com.elvan.navil

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Stable
class ElvanSheetController(initiallyVisible: Boolean = false) {
    var visible by mutableStateOf(initiallyVisible)
        private set

    fun show() { visible = true }
    fun hide() { visible = false }
}

@Composable
fun rememberElvanSheetController(initiallyVisible: Boolean = false): ElvanSheetController =
    remember { ElvanSheetController(initiallyVisible) }

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ElvanBottomSheet(
    visible: Boolean,
    onDismissRequest: () -> Unit,
    modifier: Modifier = Modifier,
    title: String? = null,
    subtitle: String? = null,
    colors: ShellColors = LocalShellColors.current,
    content: @Composable ColumnScope.() -> Unit
) {
    if (!visible) return
    val state = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    ModalBottomSheet(
        onDismissRequest = onDismissRequest,
        sheetState = state,
        containerColor = colors.surface,
        contentColor = colors.textPrimary,
        dragHandle = { ElvanSheetHandle(colors) },
        shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
        modifier = modifier
    ) {
        Column(
            Modifier.fillMaxWidth().padding(horizontal = 20.dp).padding(bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            if (title != null) {
                Text(title, fontFamily = LocalAppFontFamily.current, fontWeight = FontWeight.SemiBold, fontSize = 22.sp)
            }
            if (subtitle != null) {
                Text(subtitle, color = colors.textSecondary, fontFamily = LocalAppFontFamily.current, fontSize = 14.sp)
            }
            content()
        }
    }
}

@Composable
fun ElvanSheetHandle(colors: ShellColors = LocalShellColors.current) {
    Box(
        Modifier.padding(vertical = 12.dp).size(width = 42.dp, height = 5.dp)
            .clip(CircleShape).background(colors.textQuaternary)
    )
}

@Composable
fun ElvanSheetHeader(
    title: String,
    modifier: Modifier = Modifier,
    description: String? = null,
    colors: ShellColors = LocalShellColors.current
) {
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(title, fontFamily = LocalAppFontFamily.current, fontWeight = FontWeight.SemiBold, fontSize = 22.sp)
        if (description != null) Text(description, color = colors.textSecondary, fontFamily = LocalAppFontFamily.current, fontSize = 14.sp)
    }
}

@Composable
fun ElvanSheetActionRow(
    cancelLabel: String,
    confirmLabel: String,
    onCancel: () -> Unit,
    onConfirm: () -> Unit,
    modifier: Modifier = Modifier,
    destructive: Boolean = false,
    confirmEnabled: Boolean = true,
    colors: ShellColors = LocalShellColors.current
) {
    Row(modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        ElvanSheetButton(cancelLabel, onCancel, Modifier.weight(1f), colors.iconBg, colors.textPrimary, true)
        ElvanSheetButton(
            confirmLabel,
            onConfirm,
            Modifier.weight(1f),
            if (destructive) colors.danger else colors.accent,
            if (destructive || colors.isDark) Color.White else colors.background,
            confirmEnabled
        )
    }
}

@Composable
fun ElvanSheetButton(
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    background: Color = LocalShellColors.current.accent,
    foreground: Color = if (LocalShellColors.current.isDark) Color.Black else Color.White,
    enabled: Boolean = true
) {
    Box(
        modifier.height(48.dp).clip(CircleShape).background(background.copy(alpha = if (enabled) 1f else 0.35f))
            .clickable(enabled = enabled, onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Text(label, color = foreground.copy(alpha = if (enabled) 1f else 0.55f), fontFamily = LocalAppFontFamily.current, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
fun ElvanConfirmSheet(
    visible: Boolean,
    title: String,
    message: String,
    confirmLabel: String,
    cancelLabel: String,
    onConfirm: () -> Unit,
    onDismissRequest: () -> Unit,
    destructive: Boolean = false,
    colors: ShellColors = LocalShellColors.current
) {
    ElvanBottomSheet(visible, onDismissRequest, title = title, subtitle = message, colors = colors) {
        Spacer(Modifier.height(4.dp))
        ElvanSheetActionRow(cancelLabel, confirmLabel, onDismissRequest, onConfirm, destructive = destructive, colors = colors)
    }
}

data class ElvanActionSheetItem(
    val title: String,
    val icon: ImageVector? = null,
    val description: String? = null,
    val destructive: Boolean = false,
    val enabled: Boolean = true,
    val onClick: () -> Unit
)

@Composable
fun ElvanActionSheet(
    visible: Boolean,
    title: String,
    items: List<ElvanActionSheetItem>,
    onDismissRequest: () -> Unit,
    colors: ShellColors = LocalShellColors.current
) {
    ElvanBottomSheet(visible, onDismissRequest, title = title, colors = colors) {
        Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(colors.iconBg)) {
            items.forEachIndexed { index, item ->
                Row(
                    Modifier.fillMaxWidth().clickable(enabled = item.enabled) { item.onClick(); onDismissRequest() }
                        .padding(horizontal = 18.dp, vertical = 15.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    if (item.icon != null) Icon(item.icon, null, tint = if (item.destructive) colors.danger else colors.icon, modifier = Modifier.size(22.dp))
                    Column(Modifier.weight(1f)) {
                        Text(item.title, color = if (item.destructive) colors.danger else colors.textPrimary, fontFamily = LocalAppFontFamily.current, fontWeight = FontWeight.Medium)
                        if (item.description != null) Text(item.description, color = colors.textSecondary, fontFamily = LocalAppFontFamily.current, fontSize = 12.sp)
                    }
                }
                if (index != items.lastIndex) HorizontalDivider(color = colors.divider, modifier = Modifier.padding(start = 54.dp))
            }
        }
    }
}

data class ElvanSelectionItem<T>(val value: T, val label: String, val description: String? = null, val icon: ImageVector? = null)

@Composable
fun <T> ElvanSelectionSheet(
    visible: Boolean,
    title: String,
    items: List<ElvanSelectionItem<T>>,
    selected: T?,
    onSelected: (T) -> Unit,
    onDismissRequest: () -> Unit,
    colors: ShellColors = LocalShellColors.current
) {
    ElvanBottomSheet(visible, onDismissRequest, title = title, colors = colors) {
        items.forEach { item ->
            val active = selected == item.value
            Row(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp))
                    .background(if (active) colors.accentContainer else Color.Transparent)
                    .clickable { onSelected(item.value); onDismissRequest() }
                    .padding(horizontal = 16.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                if (item.icon != null) Icon(item.icon, null, tint = colors.icon, modifier = Modifier.size(22.dp))
                Column(Modifier.weight(1f)) {
                    Text(item.label, fontFamily = LocalAppFontFamily.current, fontWeight = if (active) FontWeight.SemiBold else FontWeight.Normal)
                    if (item.description != null) Text(item.description, color = colors.textSecondary, fontFamily = LocalAppFontFamily.current, fontSize = 12.sp)
                }
                Box(Modifier.size(22.dp).clip(CircleShape).background(if (active) colors.accent else colors.iconBg), contentAlignment = Alignment.Center) {
                    if (active) {
                        ElvanCheckMark(true, selectedTint = if (colors.isDark) Color.Black else Color.White, idleTint = colors.textTertiary, size = 22.dp)
                    }
                }
            }
        }
    }
}

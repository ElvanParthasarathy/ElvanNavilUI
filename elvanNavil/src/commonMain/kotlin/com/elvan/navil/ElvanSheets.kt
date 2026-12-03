package com.elvan.navil

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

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

/**
 * Udukkai's floating action card modal (`ElvanActionSheet`): built on a full-screen edge-to-edge [Dialog] with
 * animated scrim and slide-up card (`32.dp` corners, `16.dp` off edges), clean text/filled actions, and optional
 * custom content. Replaces Material 3 `ModalBottomSheet`.
 */
@Composable
fun ElvanActionCard(
    visible: Boolean,
    title: String,
    onDismissRequest: () -> Unit,
    onConfirm: () -> Unit,
    modifier: Modifier = Modifier,
    cancelText: String = NavilText.Cancel.text(),
    confirmText: String = "",
    confirmColor: Color? = null,
    confirmEnabled: Boolean = true,
    isConfirmFilled: Boolean = false,
    dismissible: Boolean = true,
    tertiaryText: String? = null,
    onTertiary: (() -> Unit)? = null,
    tertiaryColor: Color? = null,
    slideDistance: Dp = 300.dp,
    colors: ShellColors = LocalShellColors.current,
    customContent: (@Composable ColumnScope.() -> Unit)? = null
) {
    if (!visible) return
    val ff = LocalAppFontFamily.current
    val haptics = rememberHaptics()
    val confirmed: () -> Unit = { haptics.confirm(); onConfirm() }
    val isDark = colors.isDark
    val glass = remember { dialogBlurAvailable() }
    val cardBg = (if (isDark) Color(0xFF161616) else Color(0xFFFAFAFA)).copy(alpha = if (glass) 0.86f else 0.95f)
    val mainColor = confirmColor ?: colors.accent

    val coroutineScope = rememberCoroutineScope()
    val density = LocalDensity.current
    val isDesktop = isDesktopWindow
    val initialOffsetPx = with(density) { (if (isDesktop) 16.dp else slideDistance).toPx() }
    val sheetOffsetY = remember { Animatable(initialOffsetPx) }
    var isClosing by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        sheetOffsetY.animateTo(
            targetValue = 0f,
            animationSpec = tween(
                durationMillis = if (isDesktop) 180 else 280,
                easing = CubicBezierEasing(0.05f, 0.7f, 0.1f, 1.0f)
            )
        )
    }

    fun dismiss(onComplete: (() -> Unit)? = null) {
        if (isClosing) return
        isClosing = true
        coroutineScope.launch {
            sheetOffsetY.animateTo(
                targetValue = initialOffsetPx,
                animationSpec = tween(
                    durationMillis = if (isDesktop) 120 else 200,
                    easing = CubicBezierEasing(0.3f, 0.0f, 0.8f, 0.15f)
                )
            )
            onDismissRequest()
            onComplete?.invoke()
        }
    }

    Dialog(
        onDismissRequest = { if (dismissible) dismiss() },
        properties = edgeToEdgeDialogProperties(dismissOnBackPress = dismissible, dismissOnClickOutside = dismissible)
    ) {
        ConfigureDialogWindow(isDark = isDark, clearDim = true)
        val scrimAlpha by animateFloatAsState(
            targetValue = if (!isClosing) 0.45f else 0.0f,
            animationSpec = tween(durationMillis = if (!isClosing) 280 else 200),
            label = "actionCardScrim"
        )

        CompositionLocalProvider(LocalShellColors provides colors) {
            BoxWithConstraints(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.Black.copy(alpha = scrimAlpha))
                    .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) {
                        if (dismissible) dismiss()
                    }
            ) {
                val isWide = maxWidth > maxHeight && !isDesktop
                val availableHeight = maxHeight
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = if (isDesktop) Alignment.Center else Alignment.BottomCenter
                ) {
                    val cardModifier = if (isDesktop) {
                        modifier
                            .widthIn(max = if (tertiaryText != null) 360.dp else 460.dp)
                            .fillMaxWidth()
                            .padding(24.dp)
                            .offset { IntOffset(0, sheetOffsetY.value.roundToInt()) }
                            .graphicsLayer { alpha = 1f - sheetOffsetY.value / initialOffsetPx }
                            .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) {}
                    } else {
                        modifier
                            .then(if (isWide) Modifier.widthIn(max = 440.dp) else Modifier)
                            .fillMaxWidth()
                            .heightIn(max = (availableHeight - 32.dp).coerceAtLeast(120.dp))
                            .navigationBarsPadding()
                            .imePadding()
                            .padding(start = 16.dp, end = 16.dp, bottom = 16.dp)
                            .offset { IntOffset(0, sheetOffsetY.value.roundToInt()) }
                            .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) {}
                    }

                    Surface(
                        shape = RoundedCornerShape(32.dp),
                        color = cardBg,
                        shadowElevation = 12.dp,
                        modifier = cardModifier
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .then(if (isWide) Modifier.verticalScroll(rememberScrollState()) else Modifier)
                                .padding(start = 20.dp, end = 20.dp, top = 24.dp, bottom = 16.dp),
                            verticalArrangement = Arrangement.Top,
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            if (title.isNotEmpty()) {
                                Text(
                                    text = title.preventBrokenLigatures(),
                                    style = TextStyle(fontFamily = ff, fontSize = 14.sp, fontWeight = FontWeight.Medium),
                                    color = colors.textPrimary.copy(alpha = 0.55f),
                                    textAlign = TextAlign.Center,
                                    modifier = Modifier.fillMaxWidth()
                                )
                            }

                            if (customContent != null) {
                                if (title.isNotEmpty()) Spacer(modifier = Modifier.height(16.dp))
                                customContent()
                            }

                            Spacer(modifier = Modifier.height(24.dp))

                            if (tertiaryText != null) {
                                Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    TextButton(
                                        onClick = { dismiss { confirmed() } },
                                        enabled = confirmEnabled,
                                        modifier = Modifier.fillMaxWidth().height(48.dp),
                                        shape = RoundedCornerShape(50)
                                    ) {
                                        Text(
                                            confirmText.preventBrokenLigatures(),
                                            style = TextStyle(fontFamily = ff, fontSize = 16.sp, fontWeight = FontWeight.Bold),
                                            color = mainColor.copy(alpha = if (confirmEnabled) 1f else 0.35f)
                                        )
                                    }
                                    TextButton(
                                        onClick = { dismiss { onTertiary?.invoke() } },
                                        modifier = Modifier.fillMaxWidth().height(48.dp),
                                        shape = RoundedCornerShape(50)
                                    ) {
                                        Text(
                                            tertiaryText.preventBrokenLigatures(),
                                            style = TextStyle(fontFamily = ff, fontSize = 16.sp, fontWeight = FontWeight.Bold),
                                            color = tertiaryColor ?: colors.danger
                                        )
                                    }
                                    TextButton(
                                        onClick = { dismiss() },
                                        modifier = Modifier.fillMaxWidth().height(48.dp),
                                        shape = RoundedCornerShape(50)
                                    ) {
                                        Text(
                                            cancelText.preventBrokenLigatures(),
                                            style = TextStyle(fontFamily = ff, fontSize = 16.sp, fontWeight = FontWeight.SemiBold),
                                            color = colors.textPrimary.copy(alpha = 0.6f)
                                        )
                                    }
                                }
                            } else if (confirmText.isBlank()) {
                                TextButton(
                                    onClick = { dismiss() },
                                    modifier = Modifier.fillMaxWidth().height(44.dp),
                                    shape = RoundedCornerShape(50)
                                ) {
                                    Text(
                                        cancelText.preventBrokenLigatures(),
                                        style = TextStyle(fontFamily = ff, fontSize = 16.sp, fontWeight = FontWeight.SemiBold),
                                        color = colors.textPrimary.copy(alpha = 0.65f)
                                    )
                                }
                            } else if (cancelText.isBlank()) {
                                TextButton(
                                    onClick = { dismiss { confirmed() } },
                                    enabled = confirmEnabled,
                                    modifier = Modifier.fillMaxWidth().height(44.dp),
                                    shape = RoundedCornerShape(50)
                                ) {
                                    Text(
                                        confirmText.preventBrokenLigatures(),
                                        style = TextStyle(fontFamily = ff, fontSize = 16.sp, fontWeight = FontWeight.Bold),
                                        color = mainColor.copy(alpha = if (confirmEnabled) 1f else 0.35f)
                                    )
                                }
                            } else {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    TextButton(
                                        onClick = { dismiss() },
                                        modifier = Modifier.weight(1f).height(44.dp),
                                        shape = RoundedCornerShape(50)
                                    ) {
                                        Text(
                                            cancelText.preventBrokenLigatures(),
                                            style = TextStyle(fontFamily = ff, fontSize = 16.sp, fontWeight = FontWeight.SemiBold),
                                            color = colors.textPrimary.copy(alpha = 0.6f),
                                            textAlign = TextAlign.Center,
                                            modifier = Modifier.fillMaxWidth()
                                        )
                                    }
                                    if (isConfirmFilled) {
                                        Button(
                                            onClick = { dismiss { confirmed() } },
                                            enabled = confirmEnabled,
                                            modifier = Modifier.weight(1f).height(44.dp),
                                            shape = RoundedCornerShape(50),
                                            colors = ButtonDefaults.buttonColors(
                                                containerColor = mainColor,
                                                contentColor = if (mainColor == colors.accent) (if (isDark) Color.Black else Color.White) else Color.White
                                            )
                                        ) {
                                            Text(
                                                confirmText.preventBrokenLigatures(),
                                                style = TextStyle(fontFamily = ff, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                                            )
                                        }
                                    } else {
                                        TextButton(
                                            onClick = { dismiss { confirmed() } },
                                            enabled = confirmEnabled,
                                            modifier = Modifier.weight(1f).height(44.dp),
                                            shape = RoundedCornerShape(50)
                                        ) {
                                            Text(
                                                confirmText.preventBrokenLigatures(),
                                                style = TextStyle(fontFamily = ff, fontSize = 16.sp, fontWeight = FontWeight.Bold),
                                                color = mainColor.copy(alpha = if (confirmEnabled) 1f else 0.35f),
                                                textAlign = TextAlign.Center,
                                                maxLines = 1,
                                                modifier = Modifier.fillMaxWidth()
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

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
    ElvanActionCard(
        visible = visible,
        title = title.orEmpty(),
        onDismissRequest = onDismissRequest,
        onConfirm = {},
        modifier = modifier,
        cancelText = "",
        confirmText = "",
        colors = colors
    ) {
        if (subtitle != null) {
            Text(
                subtitle,
                color = colors.textSecondary,
                fontFamily = LocalAppFontFamily.current,
                fontSize = 14.sp,
                textAlign = TextAlign.Center
            )
            Spacer(Modifier.height(12.dp))
        }
        Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp), content = content)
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
    val ff = LocalAppFontFamily.current
    val mainColor = if (destructive) colors.danger else colors.accent
    Row(modifier = modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
        TextButton(onClick = onCancel, modifier = Modifier.weight(1f).height(44.dp), shape = RoundedCornerShape(50)) {
            Text(cancelLabel.preventBrokenLigatures(), style = TextStyle(fontFamily = ff, fontSize = 16.sp, fontWeight = FontWeight.SemiBold), color = colors.textPrimary.copy(alpha = 0.6f))
        }
        TextButton(onClick = onConfirm, enabled = confirmEnabled, modifier = Modifier.weight(1f).height(44.dp), shape = RoundedCornerShape(50)) {
            Text(confirmLabel.preventBrokenLigatures(), style = TextStyle(fontFamily = ff, fontSize = 16.sp, fontWeight = FontWeight.Bold), color = mainColor.copy(alpha = if (confirmEnabled) 1f else 0.35f))
        }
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
        modifier.height(44.dp).clip(CircleShape).background(background.copy(alpha = if (enabled) 1f else 0.35f))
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
    ElvanActionCard(
        visible = visible,
        title = title,
        onDismissRequest = onDismissRequest,
        onConfirm = onConfirm,
        cancelText = cancelLabel,
        confirmText = confirmLabel,
        confirmColor = if (destructive) colors.danger else colors.accent,
        colors = colors
    ) {
        if (message.isNotBlank()) {
            Text(
                message,
                color = colors.textSecondary,
                fontFamily = LocalAppFontFamily.current,
                fontSize = 14.sp,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}

/** Udukkai's unsaved-changes confirmation card: Save (optional), Discard (destructive), and Cancel. */
@Composable
fun ElvanDiscardDialog(
    visible: Boolean,
    title: String,
    onDismissRequest: () -> Unit,
    onDiscard: () -> Unit,
    onSave: (() -> Unit)? = null,
    message: String? = null,
    saveLabel: String = NavilText.Save.text(),
    discardLabel: String = NavilText.Discard.text(),
    cancelLabel: String = NavilText.Cancel.text(),
    colors: ShellColors = LocalShellColors.current
) {
    ElvanActionCard(
        visible = visible,
        title = title,
        onDismissRequest = onDismissRequest,
        onConfirm = onSave ?: onDiscard,
        cancelText = cancelLabel,
        confirmText = if (onSave != null) saveLabel else discardLabel,
        confirmColor = if (onSave != null) colors.accent else colors.danger,
        tertiaryText = if (onSave != null) discardLabel else null,
        onTertiary = if (onSave != null) onDiscard else null,
        tertiaryColor = colors.danger,
        colors = colors
    ) {
        if (!message.isNullOrBlank()) {
            Text(
                message,
                color = colors.textSecondary,
                fontFamily = LocalAppFontFamily.current,
                fontSize = 14.sp,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth()
            )
        }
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
    ElvanActionCard(
        visible = visible,
        title = title,
        onDismissRequest = onDismissRequest,
        onConfirm = {},
        cancelText = NavilText.Cancel.text(),
        confirmText = "",
        colors = colors
    ) {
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
    ElvanActionCard(
        visible = visible,
        title = title,
        onDismissRequest = onDismissRequest,
        onConfirm = {},
        cancelText = NavilText.Cancel.text(),
        confirmText = "",
        colors = colors
    ) {
        Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(4.dp)) {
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
                        Text(item.label, color = colors.textPrimary, fontFamily = LocalAppFontFamily.current, fontWeight = if (active) FontWeight.SemiBold else FontWeight.Normal)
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
}

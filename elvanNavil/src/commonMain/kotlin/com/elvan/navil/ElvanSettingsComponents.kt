package com.elvan.navil


import androidx.compose.animation.*
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.style.TextOverflow
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import com.elvan.navil.LocalAppFontFamily
import com.elvan.navil.ShellColors
import com.elvan.navil.ShellDefaults
import com.elvan.navil.rememberShellColors
import com.elvan.navil.MaterialSymbols
import com.elvan.navil.LocalShellColors
import com.elvan.navil.cssShadow
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.foundation.text.KeyboardActions

/**
 * ElvanSettingsSection — Groups rows inside a single rounded card with slit dividers.
 * Mirrors Flutter / Neram's `ElvanSettingsSection` exactly.
 *
 * Card background: #111111 (Dark) / #FFFFFF (Light)
 * Border Radius: 24.dp
 */
@Composable
fun ElvanSettingsSection(
    modifier: Modifier = Modifier,
    title: String? = null,
    borderRadius: Dp = 24.dp,
    cardColor: Color? = null,
    colors: ShellColors = rememberShellColors(),
    content: @Composable ColumnScope.() -> Unit
) {
    val finalCardColor = cardColor ?: colors.surface

    Column(
        modifier = modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.Start
    ) {
        if (title != null) {
            val ff = LocalAppFontFamily.current
            Text(
                text = title,
                style = TextStyle(
                    fontFamily = ff,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold,
                    letterSpacing = 0.3.sp
                ),
                color = colors.textPrimary.copy(alpha = 0.55f),
                modifier = Modifier.padding(start = 20.dp, bottom = 8.dp)
            )
        }

        val shape = RoundedCornerShape(com.elvan.navil.Dimens.radius(borderRadius))
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .clip(shape),
            shape = shape,
            color = finalCardColor,
            shadowElevation = 0.dp
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                content = content
            )
        }
    }
}

/**
 * ElvanSettingsRow — A single settings item with circular monochrome icon, title, and description.
 * Mirrors Flutter / Neram's `ElvanSettingsRow` exactly.
 *
 * Padding: 16.dp horizontal, 16.dp vertical
 * Icon: 36.dp circle with monochrome background (#FFFFFF 8% in dark, #000000 6% in light)
 * Title: 15.sp, FontWeight.Medium
 * Description: 12.sp, textSecondary (onSurface 50%)
 */
@Composable
fun ElvanSettingsRow(
    title: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    icon: ImageVector? = null,
    iconWidget: (@Composable () -> Unit)? = null,
    description: String? = null,
    customTrailing: (@Composable () -> Unit)? = null,
    iconBgColor: Color? = null,
    iconTint: Color? = null,
    titleColor: Color? = null,
    descColor: Color? = null,
    colors: ShellColors = rememberShellColors()
) {
    val defaultIconBg = iconBgColor ?: colors.iconBg
    val defaultIconTint = iconTint ?: (titleColor ?: colors.textPrimary)
    val ff = LocalAppFontFamily.current

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = ShellDefaults.ripple(colors, bounded = true),
                onClick = onClick
            ),
        color = Color.Transparent
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = if (LocalLandscapeContent.current) 10.dp else 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            // An icon of its own soft colour in a tinted circle (Samsung style); the same icon always gets the same hue
            if (icon != null && iconWidget == null && iconBgColor == null) {
                val hue = iconTint ?: settingsHue(icon, colors.isDark)
                com.elvan.navil.ElvanTintedIcon(icon = icon, tint = hue, size = 36.dp, iconSize = 20.dp)
                Spacer(modifier = Modifier.width(16.dp))
            } else if (icon != null || iconWidget != null) {
                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(iconBgColor ?: defaultIconBg),
                    contentAlignment = Alignment.Center
                ) {
                    if (iconWidget != null) {
                        iconWidget()
                    } else if (icon != null) {
                        Icon(
                            imageVector = icon,
                            contentDescription = null,
                            tint = defaultIconTint,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                }
                Spacer(modifier = Modifier.width(16.dp))
            }

            // Title + Description
            Column(
                modifier = Modifier.weight(1f),
                horizontalAlignment = Alignment.Start
            ) {
                Text(
                    text = title,
                    style = TextStyle(
                        fontFamily = ff,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Medium,
                        lineHeight = 20.sp
                    ),
                    color = titleColor ?: colors.textPrimary
                )
                if (!description.isNullOrEmpty()) {
                    Text(
                        text = description,
                        style = TextStyle(
                            fontFamily = ff,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Normal,
                            lineHeight = 16.sp
                        ),
                        color = descColor ?: colors.textPrimary.copy(alpha = 0.5f),
                        modifier = Modifier.padding(top = 2.dp)
                    )
                }
            }

            if (customTrailing != null) {
                Spacer(modifier = Modifier.width(12.dp))
                customTrailing()
            } else {
                Spacer(modifier = Modifier.width(8.dp))
                Icon(
                    imageVector = MaterialSymbols.Rounded.ChevronRight,
                    contentDescription = null,
                    tint = colors.textPrimary.copy(alpha = 0.35f),
                    modifier = Modifier.size(20.dp)
                )
            }
        }
    }
}

/**
 * ElvanSettingsDivider — A slit line divider between settings rows matching Neram.
 * Color: Colors.white 4% (Dark) / Colors.black 4% (Light)
 * Indent: 16.dp start, 20.dp end
 */
@Composable
fun ElvanSettingsDivider(
    modifier: Modifier = Modifier,
    indent: Dp = 16.dp,
    endIndent: Dp = 20.dp,
    colors: ShellColors = rememberShellColors()
) {
    HorizontalDivider(
        modifier = modifier.padding(start = indent, end = endIndent),
        thickness = 1.dp,
        color = colors.divider
    )
}

/**
 * ElvanSettingsSwitch — Crisp monochrome switch matching Apple / One UI monochrome styling.
 */
@Composable
fun ElvanSettingsSwitch(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    colors: ShellColors = rememberShellColors()
) {
    val isDark = colors.isDark
    val haptics = com.elvan.navil.rememberHaptics()
    Switch(
        checked = checked,
        onCheckedChange = { haptics.toggle(it); onCheckedChange(it) },
        enabled = enabled,
        modifier = modifier,
        colors = SwitchDefaults.colors(
            checkedThumbColor = Color.White,
            checkedTrackColor = colors.link,
            uncheckedThumbColor = if (isDark) Color.White.copy(alpha = 0.6f) else Color.Black.copy(alpha = 0.6f),
            uncheckedTrackColor = if (isDark) Color.White.copy(alpha = 0.12f) else Color.Black.copy(alpha = 0.10f),
            disabledCheckedThumbColor = Color.White.copy(alpha = 0.6f),
            disabledCheckedTrackColor = colors.link.copy(alpha = 0.35f),
            disabledUncheckedThumbColor = (if (isDark) Color.White else Color.Black).copy(alpha = 0.3f),
            disabledUncheckedTrackColor = (if (isDark) Color.White else Color.Black).copy(alpha = 0.06f),
            checkedBorderColor = Color.Transparent,
            uncheckedBorderColor = Color.Transparent,
            disabledCheckedBorderColor = Color.Transparent,
            disabledUncheckedBorderColor = Color.Transparent
        )
    )
}

/**
 * ElvanProfilePillCard — Big Pill Status Card (borderRadius: 999.dp) matching Neram One UI Settings Hub.
 */
@Composable
fun ElvanProfilePillCard(
    title: String,
    subtitle: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    icon: ImageVector? = null,
    iconWidget: (@Composable () -> Unit)? = null,
    trailing: (@Composable () -> Unit)? = null,
    colors: ShellColors = rememberShellColors()
) {
    val cardColor = colors.surface
    val avatarBg = colors.iconBg
    val ff = LocalAppFontFamily.current

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(999.dp))
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = ShellDefaults.ripple(colors, bounded = true),
                onClick = onClick
            ),
        shape = RoundedCornerShape(999.dp),
        color = cardColor,
        shadowElevation = 0.dp
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                // Same box as the home greeting pill: 84dp tall, avatar 11dp from the edge.
                .height(84.dp)
                .padding(start = 11.dp, end = 16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Match the 62dp account circle used on the home greeting pill.
            Surface(
                shape = CircleShape,
                color = avatarBg,
                modifier = Modifier.size(62.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    if (iconWidget != null) {
                        iconWidget()
                    } else if (icon != null) {
                        Icon(
                            imageVector = icon,
                            contentDescription = null,
                            tint = colors.textPrimary,
                            modifier = Modifier.size(26.dp)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.width(16.dp))

            Column(
                modifier = Modifier.weight(1f),
                horizontalAlignment = Alignment.Start
            ) {
                Text(
                    text = title,
                    style = TextStyle(
                        fontFamily = ff,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.SemiBold,
                        lineHeight = 22.sp
                    ),
                    color = colors.textPrimary,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Spacer(modifier = Modifier.height(3.dp))
                Text(
                    text = subtitle,
                    style = TextStyle(
                        fontFamily = ff,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Medium
                    ),
                    color = colors.textSecondary,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }

            if (trailing != null) {
                Spacer(modifier = Modifier.width(12.dp))
                trailing()
            }
        }
    }
}

/**
 * ElvanRadioSettingsRow — A row with title and checkmark matching Flutter / Neram's `ElvanRadioSettingsRow`.
 */
@Composable
fun <T> ElvanRadioSettingsRow(
    title: String,
    value: T,
    groupValue: T?,
    onSelected: (T) -> Unit,
    modifier: Modifier = Modifier,
    description: String? = null,
    fontFamily: FontFamily? = null,
    colors: ShellColors = rememberShellColors()
) {
    val isSelected = value == groupValue
    val ff = fontFamily ?: LocalAppFontFamily.current

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = ShellDefaults.ripple(colors, bounded = true),
                onClick = { onSelected(value) }
            ),
        color = Color.Transparent
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = if (description != null) 12.dp else 16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.Center
            ) {
                Text(
                    text = title,
                    style = TextStyle(
                        fontFamily = ff,
                        fontSize = 16.sp,
                        fontWeight = if (isSelected) FontWeight.SemiBold else FontWeight.Normal,
                        lineHeight = 21.sp
                    ),
                    color = colors.textPrimary
                )
                if (!description.isNullOrEmpty()) {
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = description,
                        style = TextStyle(
                            fontFamily = ff,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Normal,
                            lineHeight = 17.sp
                        ),
                        color = colors.textSecondary
                    )
                }
            }

            // The tick fades and grows in instead of appearing in one frame
            val on by animateFloatAsState(if (isSelected) 1f else 0f, tween(180), label = "radioRowCheck")
            Icon(
                imageVector = MaterialSymbols.Rounded.Check,
                contentDescription = null,
                tint = colors.accent,
                modifier = Modifier.size(22.dp).graphicsLayer {
                    alpha = on
                    scaleX = 0.6f + 0.4f * on
                    scaleY = 0.6f + 0.4f * on
                }
            )
        }
    }
}

/**
 * ElvanSettingsAnimatedExpand — Smoothly expands and collapses between read-only display and edit modes
 * using vertical expand and fade transitions.
 */
@Composable
fun ElvanSettingsAnimatedExpand(
    isEditing: Boolean,
    modifier: Modifier = Modifier,
    displayContent: @Composable () -> Unit,
    editContent: @Composable () -> Unit
) {
    Column(modifier = modifier.fillMaxWidth()) {
        AnimatedVisibility(
            visible = !isEditing,
            enter = fadeIn() + expandVertically(),
            exit = fadeOut() + shrinkVertically()
        ) {
            displayContent()
        }
        AnimatedVisibility(
            visible = isEditing,
            enter = fadeIn() + expandVertically(),
            exit = fadeOut() + shrinkVertically()
        ) {
            editContent()
        }
    }
}

/**
 * ElvanSettingsDisplayRow — Read-only state showing title label, primary value, optional subtitle, and circular edit button.
 * Mirrors Flutter / Neram's `ElvanSettingsDisplayRow` exactly.
 */
@Composable
fun ElvanSettingsDisplayRow(
    title: String,
    primaryValue: String = "",
    value: String = primaryValue,
    modifier: Modifier = Modifier,
    secondaryValue: String? = null,
    onEdit: (() -> Unit)? = null,
    onTap: (() -> Unit)? = null,
    icon: ImageVector = MaterialSymbols.Rounded.Edit,
    iconColor: Color? = null,
    primaryWidget: (@Composable () -> Unit)? = null,
    colors: ShellColors = rememberShellColors()
) {
    val ff = LocalAppFontFamily.current
    val defaultIconBg = colors.iconBg
    val effectiveValue = if (value.isNotEmpty()) value else primaryValue

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .then(
                if (onTap != null) Modifier.clickable(
                    interactionSource = remember { MutableInteractionSource() },
                    indication = ShellDefaults.ripple(colors, bounded = true),
                    onClick = onTap
                ) else Modifier
            ),
        color = Color.Transparent
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(
                modifier = Modifier.weight(1f),
                horizontalAlignment = Alignment.Start
            ) {
                Text(
                    text = title,
                    style = TextStyle(
                        fontFamily = ff,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Normal,
                        lineHeight = 18.sp
                    ),
                    color = colors.textPrimary.copy(alpha = 0.6f)
                )
                Spacer(modifier = Modifier.height(6.dp))
                if (primaryWidget != null) {
                    primaryWidget()
                    Spacer(modifier = Modifier.height(4.dp))
                }
                if (primaryWidget == null || effectiveValue.isNotEmpty()) {
                    Text(
                        text = if (effectiveValue.isEmpty()) "-" else effectiveValue,
                        style = TextStyle(
                            fontFamily = ff,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Medium,
                            lineHeight = 18.sp
                        ),
                        color = colors.textPrimary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
                if (!secondaryValue.isNullOrEmpty()) {
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = secondaryValue,
                        style = TextStyle(
                            fontFamily = ff,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Normal,
                            lineHeight = 16.sp
                        ),
                        color = colors.textPrimary.copy(alpha = 0.6f),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }

            if (onEdit != null) {
                Spacer(modifier = Modifier.width(12.dp))
                Surface(
                    shape = CircleShape,
                    color = iconColor?.copy(alpha = 0.1f) ?: defaultIconBg,
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .clickable(
                            interactionSource = remember { MutableInteractionSource() },
                            indication = ShellDefaults.ripple(colors, bounded = true),
                            onClick = onEdit
                        )
                ) {
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier.fillMaxSize()
                    ) {
                        Icon(
                            imageVector = icon,
                            contentDescription = NavilText.Edit.text(),
                            tint = iconColor ?: colors.textPrimary.copy(alpha = 0.6f),
                            modifier = Modifier.size(20.dp)
                        )
                    }
                }
            }
        }
    }
}

/**
 * ElvanSettingsEditContainer — Tinted container for edit mode forms with Cancel and Save buttons.
 * Mirrors Flutter / Neram's `ElvanSettingsEditContainer` exactly.
 */
@Composable
fun ElvanSettingsEditContainer(
    title: String? = null,
    onCancel: () -> Unit,
    onSave: () -> Unit,
    modifier: Modifier = Modifier,
    cancelText: String? = null,
    saveText: String? = null,
    extraAction: (@Composable () -> Unit)? = null,
    colors: ShellColors = rememberShellColors(),
    content: @Composable ColumnScope.() -> Unit
) {
    val ff = LocalAppFontFamily.current
    val effectiveCancel = cancelText ?: NavilText.Cancel.text()
    val effectiveSave = saveText ?: NavilText.Save.text()

    Column(
        modifier = modifier
            .fillMaxWidth()
            .padding(16.dp),
        horizontalAlignment = Alignment.Start
    ) {
        content()
        Spacer(modifier = Modifier.height(16.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.End,
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (extraAction != null) {
                extraAction()
                Spacer(modifier = Modifier.width(8.dp))
            }
            TextButton(
                onClick = onCancel,
                shape = RoundedCornerShape(50)
            ) {
                Text(
                    text = effectiveCancel,
                    style = TextStyle(
                        fontFamily = ff,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Medium
                    ),
                    color = colors.textPrimary
                )
            }
            Spacer(modifier = Modifier.width(8.dp))
            // Mono pill: clip, then clickable, so the ripple fills the whole pill; its ripple is the text colour
            val saveInk = if (colors.isDark) Color.Black else Color.White
            Box(
                modifier = Modifier
                    .heightIn(min = 40.dp)
                    .clip(RoundedCornerShape(50))
                    .background(colors.accent)
                    .clickable(
                        interactionSource = remember { MutableInteractionSource() },
                        indication = androidx.compose.material3.ripple(color = saveInk.copy(alpha = 0.35f), bounded = true),
                        role = androidx.compose.ui.semantics.Role.Button,
                        onClick = onSave
                    )
                    .padding(horizontal = 24.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = effectiveSave,
                    color = saveInk,
                    style = TextStyle(
                        fontFamily = ff,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold,
                        lineHeightStyle = androidx.compose.ui.text.style.LineHeightStyle(
                            androidx.compose.ui.text.style.LineHeightStyle.Alignment.Center,
                            androidx.compose.ui.text.style.LineHeightStyle.Trim.Both
                        )
                    )
                )
            }
        }
    }
}

/**
 * ElvanSettingsTextField — Pill-shaped text field with dynamic fill color matching Flutter / Neram's `ElvanSettingsTextField`.
 */
@OptIn(ExperimentalFoundationApi::class)
@Composable
fun ElvanSettingsTextField(
    label: String,
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    placeholder: String = "",
    prefixText: String? = null,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    singleLine: Boolean = true,
    minLines: Int = if (singleLine) 1 else 2,
    maxLines: Int = if (singleLine) 1 else 6,
    maxLength: Int? = null,
    readOnly: Boolean = false,
    visualTransformation: androidx.compose.ui.text.input.VisualTransformation = androidx.compose.ui.text.input.VisualTransformation.None,
    onClick: (() -> Unit)? = null,
    trailingIcon: (@Composable () -> Unit)? = null,
    colors: ShellColors = rememberShellColors()
) {
    val ff = LocalAppFontFamily.current
    val fieldBg = colors.iconBg
    val shapeRadius = if (singleLine) 100.dp else 16.dp
    val bringIntoViewRequester = remember { BringIntoViewRequester() }
    val coroutineScope = rememberCoroutineScope()
    var isFocused by remember { mutableStateOf(false) }
    val imeBottom = com.elvan.navil.getImeBottomPadding()

    LaunchedEffect(isFocused, imeBottom) {
        if (isFocused && imeBottom > 0.dp) {
            try {
                bringIntoViewRequester.bringIntoView()
            } catch (_: Exception) {}
        }
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .bringIntoViewRequester(bringIntoViewRequester),
        horizontalAlignment = Alignment.Start
    ) {
        Text(
            text = label,
            style = TextStyle(
                fontFamily = ff,
                fontSize = 12.sp,
                fontWeight = FontWeight.Normal,
                letterSpacing = 0.3.sp
            ),
            color = colors.textPrimary.copy(alpha = 0.5f),
            modifier = Modifier.padding(start = 16.dp, bottom = 8.dp)
        )

        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .then(
                    if (singleLine) {
                        Modifier.height(48.dp)
                    } else {
                        Modifier.heightIn(
                            min = (24 + (minLines * 22)).dp,
                            max = (24 + (maxLines.coerceAtLeast(minLines) * 22)).dp
                        )
                    }
                )
                .clip(RoundedCornerShape(shapeRadius))
                .then(
                    if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier
                ),
            shape = RoundedCornerShape(shapeRadius),
            color = fieldBg,
            shadowElevation = 0.dp
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = if (singleLine) 0.dp else 12.dp),
                verticalAlignment = if (singleLine) Alignment.CenterVertically else Alignment.Top
            ) {
                if (prefixText != null) {
                    Text(
                        text = prefixText,
                        style = TextStyle(
                            fontFamily = ff,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Normal
                        ),
                        color = colors.textPrimary.copy(alpha = 0.6f),
                        modifier = Modifier.padding(end = 4.dp, top = if (singleLine) 0.dp else 2.dp)
                    )
                }

                Box(
                    modifier = Modifier.weight(1f),
                    contentAlignment = if (singleLine) Alignment.CenterStart else Alignment.TopStart
                ) {
                    if (value.isEmpty() && placeholder.isNotEmpty()) {
                        Text(
                            text = placeholder,
                            style = TextStyle(
                                fontFamily = ff,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Normal
                            ),
                            color = colors.textPrimary.copy(alpha = 0.35f)
                        )
                    }

                    if (readOnly) {
                        Text(
                            text = value,
                            style = TextStyle(
                                fontFamily = ff,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Normal
                            ),
                            color = colors.textPrimary,
                            maxLines = if (singleLine) 1 else 4,
                            overflow = TextOverflow.Ellipsis
                        )
                    } else {
                        BasicTextField(
                            value = value,
                            onValueChange = { newVal ->
                                if (maxLength == null || newVal.length <= maxLength) {
                                    onValueChange(newVal)
                                }
                            },
                            singleLine = singleLine,
                            minLines = minLines,
                            maxLines = maxLines,
                            keyboardOptions = keyboardOptions,
                            visualTransformation = visualTransformation,
                            textStyle = TextStyle(
                                fontFamily = ff,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Normal,
                                color = colors.textPrimary
                            ),
                            cursorBrush = SolidColor(colors.textPrimary),
                            modifier = Modifier
                                .fillMaxWidth()
                                .onFocusChanged { focusState ->
                                    isFocused = focusState.isFocused
                                    if (focusState.isFocused) {
                                        coroutineScope.launch {
                                            try { bringIntoViewRequester.bringIntoView() } catch (_: Exception) {}
                                            delay(100)
                                            try { bringIntoViewRequester.bringIntoView() } catch (_: Exception) {}
                                            delay(150)
                                            try { bringIntoViewRequester.bringIntoView() } catch (_: Exception) {}
                                            delay(150)
                                            try { bringIntoViewRequester.bringIntoView() } catch (_: Exception) {}
                                        }
                                    }
                                }
                        )
                    }
                }

                if (trailingIcon != null) {
                    Spacer(modifier = Modifier.width(8.dp))
                    trailingIcon()
                }
            }
        }
    }
}

/**
 * ElvanSimpleSettingsRow — A generic row with title, description, and trailing widget matching Flutter's `ElvanSimpleSettingsRow`.
 */
@Composable
fun ElvanSimpleSettingsRow(
    title: String,
    modifier: Modifier = Modifier,
    description: String? = null,
    descriptionWidget: (@Composable () -> Unit)? = null,
    trailing: (@Composable () -> Unit)? = null,
    onClick: (() -> Unit)? = null,
    colors: ShellColors = rememberShellColors()
) {
    val ff = LocalAppFontFamily.current

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .then(
                if (onClick != null) Modifier.clickable(
                    interactionSource = remember { MutableInteractionSource() },
                    indication = ShellDefaults.ripple(colors, bounded = true),
                    onClick = onClick
                ) else Modifier
            ),
        color = Color.Transparent
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(
                modifier = Modifier.weight(1f),
                horizontalAlignment = Alignment.Start
            ) {
                Text(
                    text = title,
                    style = TextStyle(
                        fontFamily = ff,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Medium,
                        lineHeight = 20.sp
                    ),
                    color = colors.textPrimary
                )
                if (descriptionWidget != null) {
                    Spacer(modifier = Modifier.height(3.dp))
                    descriptionWidget()
                } else if (!description.isNullOrEmpty()) {
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = description,
                        style = TextStyle(
                            fontFamily = ff,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Normal,
                            lineHeight = 16.sp
                        ),
                        color = colors.textPrimary.copy(alpha = 0.5f)
                    )
                }
            }

            if (trailing != null) {
                Spacer(modifier = Modifier.width(16.dp))
                trailing()
            } else if (onClick != null) {
                Spacer(modifier = Modifier.width(8.dp))
                Icon(
                    imageVector = MaterialSymbols.Rounded.ChevronRight,
                    contentDescription = null,
                    tint = colors.textPrimary.copy(alpha = 0.35f),
                    modifier = Modifier.size(20.dp)
                )
            }
        }
    }
}

/**
 * ElvanAuthTextField — Pill-shaped input field matching the login screen style (NeramField):
 * RoundedCornerShape(50), soft shadow in light mode, borderless, with optional password visibility toggle.
 */
@Composable
fun ElvanAuthTextField(
    value: String,
    onValueChange: (String) -> Unit,
    placeholder: String,
    modifier: Modifier = Modifier,
    isPassword: Boolean = false,
    singleLine: Boolean = true,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    keyboardActions: KeyboardActions = KeyboardActions.Default,
    colors: ShellColors = rememberShellColors()
) {
    var visible by remember { mutableStateOf(false) }
    val ff = LocalAppFontFamily.current
    val primary = colors.textPrimary
    val secondary = colors.textPrimary.copy(alpha = 0.5f)
    val bg = if (colors.isDark) Color(0xFF1E1E1E) else Color.White

    TextField(
        value = value,
        onValueChange = onValueChange,
        placeholder = {
            Text(
                placeholder,
                style = TextStyle(fontFamily = ff, fontSize = 14.sp, color = secondary)
            )
        },
        trailingIcon = if (isPassword) {
            {
                IconButton(onClick = { visible = !visible }) {
                    Icon(
                        imageVector = if (visible) MaterialSymbols.Rounded.VisibilityOff else MaterialSymbols.Rounded.Visibility,
                        contentDescription = (if (visible) NavilText.HidePassword else NavilText.ShowPassword).text(),
                        tint = secondary,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }
        } else null,
        visualTransformation = if (isPassword && !visible) PasswordVisualTransformation() else VisualTransformation.None,
        shape = RoundedCornerShape(50),
        colors = TextFieldDefaults.colors(
            focusedTextColor = primary,
            unfocusedTextColor = primary,
            focusedContainerColor = bg,
            unfocusedContainerColor = bg,
            cursorColor = primary,
            focusedIndicatorColor = Color.Transparent,
            unfocusedIndicatorColor = Color.Transparent
        ),
        textStyle = TextStyle(fontFamily = ff, fontSize = 15.sp, color = primary),
        singleLine = singleLine,
        keyboardOptions = keyboardOptions,
        keyboardActions = keyboardActions,
        modifier = modifier
            .fillMaxWidth()
            .then(
                if (colors.isDark) Modifier
                else Modifier.cssShadow(color = Color.Black, alpha = 0.08f, blurRadius = 8.dp, offsetY = 2.dp)
            )
    )
}



/** One colour per kind of setting, the way Samsung Settings colours its icons; the same icon is always the same colour. */
private enum class Hue(val dark: Long, val light: Long) {
    Blue(0xFF5C9DFF, 0xFF1E7BF2), Teal(0xFF4FD1B5, 0xFF0FB397), Green(0xFF6CD27E, 0xFF22AE4F), Lime(0xFFB5D650, 0xFF7DB316),
    Amber(0xFFF4BF63, 0xFFF0A21C), Orange(0xFFFF9A62, 0xFFF4772E), Rose(0xFFF4849F, 0xFFE8507A), Violet(0xFFBFA0F7, 0xFF8E5CEB),
    Indigo(0xFF9EA5F5, 0xFF5C66EC), Grey(0xFFAEB3BA, 0xFF8A919B), Red(0xFFFF7A7A, 0xFFEB4545)
}

private val settingsHues: Map<ImageVector, Hue> by lazy {
    with(MaterialSymbols.Rounded) {
        mapOf(
            Apartment to Hue.Orange, BusinessCenter to Hue.Blue, LocationOn to Hue.Teal, CreditCard to Hue.Indigo, Description to Hue.Blue,
            LightMode to Hue.Amber, Translate to Hue.Violet, Person to Hue.Indigo, Folder to Hue.Green, Info to Hue.Grey,
            CloudUpload to Hue.Blue, Sync to Hue.Teal, Restore to Hue.Green, Schedule to Hue.Violet, Share to Hue.Orange,
            Lock to Hue.Teal, Key to Hue.Amber, Link to Hue.Blue, Logout to Hue.Orange, DeleteForever to Hue.Red,
            Email to Hue.Rose, Code to Hue.Grey, Handyman to Hue.Amber, Payments to Hue.Green, ReceiptFill to Hue.Teal,
            // Menu and print templates: each kind its own colour
            DescriptionFill to Hue.Blue, PrintFill to Hue.Violet, BarChart to Hue.Green, CalendarFill to Hue.Orange, Article to Hue.Amber, Mail to Hue.Rose
        )
    }
}

/** The colour a settings icon gets; other screens use it so the same thing has the same colour everywhere. */
fun settingsHue(icon: ImageVector, dark: Boolean): Color {
    val hue = settingsHues[icon] ?: Hue.entries[(icon.name.hashCode() and 0x7fffffff) % Hue.entries.size]
    return Color(if (dark) hue.dark else hue.light)
}

/**
 * Country and District edit fields. The first (primary language) is read-only and opens the list as a bottom sheet;
 * the second, below it, is read-only and follows the pick. Once "Custom" is chosen (or the list does not apply),
 * both are fields typed by hand, and the arrow on the first still opens the list again.
 */
@Composable
fun ElvanSettingsPickFields(
    label: String,
    primaryLangLabel: String,
    secondaryLangLabel: String,
    isBilingual: Boolean,
    primary: String,
    secondary: String,
    custom: Boolean,
    canPick: Boolean = true,
    onPick: () -> Unit,
    onChange: (primary: String, secondary: String) -> Unit,
    colors: ShellColors = rememberShellColors()
) {
    val typed = custom || !canPick
    ElvanSettingsTextField(
        label = "$label ($primaryLangLabel)",
        value = primary,
        onValueChange = { onChange(it, secondary) },
        placeholder = if (typed) "" else NavilText.Select.text(),
        readOnly = !typed,
        onClick = if (!typed) onPick else null,
        trailingIcon = if (canPick) {
            {
                // A round touch area for the arrow, so its ripple is a circle and not a square
                Box(
                    modifier = Modifier.size(34.dp).then(
                        if (typed) Modifier.clip(CircleShape).clickable(
                            interactionSource = remember { androidx.compose.foundation.interaction.MutableInteractionSource() },
                            indication = com.elvan.navil.ShellDefaults.ripple(colors, bounded = true),
                            onClick = onPick
                        ) else Modifier
                    ),
                    contentAlignment = Alignment.Center
                ) {
                    androidx.compose.material3.Icon(
                        imageVector = MaterialSymbols.Rounded.KeyboardArrowDown,
                        contentDescription = label,
                        tint = colors.textPrimary.copy(alpha = 0.6f),
                        modifier = Modifier.size(22.dp)
                    )
                }
            }
        } else null,
        colors = colors
    )
    if (isBilingual) {
        Spacer(modifier = Modifier.height(12.dp))
        ElvanSettingsTextField(
            label = "$label ($secondaryLangLabel)",
            value = secondary,
            onValueChange = { onChange(primary, it) },
            readOnly = !typed,
            colors = colors
        )
    }
}

package com.elvan.navil

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun ElvanCommonCard(
    title: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    description: String? = null,
    icon: ImageVector? = null,
    iconColor: Color = Color.Unspecified,
    selected: Boolean = false,
    trailing: (@Composable RowScope.() -> Unit)? = null,
    colors: ShellColors = LocalShellColors.current
) {
    Row(
        modifier.fillMaxWidth().clip(RoundedCornerShape(24.dp)).background(colors.surface)
            .clickable(onClick = onClick).padding(horizontal = 18.dp, vertical = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        if (icon != null) {
            val tint = if (iconColor == Color.Unspecified) colors.icon else iconColor
            Box(Modifier.size(46.dp).clip(CircleShape).background(tint.copy(alpha = 0.14f)), contentAlignment = Alignment.Center) {
                Icon(icon, null, tint = tint, modifier = Modifier.size(24.dp))
            }
        }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(title, color = colors.textPrimary, fontFamily = LocalAppFontFamily.current, fontWeight = FontWeight.SemiBold, fontSize = 16.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            if (subtitle != null) Text(subtitle, color = colors.textSecondary, fontFamily = LocalAppFontFamily.current, fontSize = 13.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            if (description != null) Text(description, color = colors.textTertiary, fontFamily = LocalAppFontFamily.current, fontSize = 12.sp, maxLines = 2, overflow = TextOverflow.Ellipsis)
        }
        if (trailing != null) trailing()
        if (selected) ElvanCheckMark(true, colors.accent, colors.textTertiary, 24.dp)
    }
}

@Composable
fun ElvanEmptyState(
    title: String,
    modifier: Modifier = Modifier,
    message: String? = null,
    icon: ImageVector? = null,
    colors: ShellColors = LocalShellColors.current
) {
    Column(modifier.fillMaxWidth().padding(32.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        if (icon != null) Icon(icon, null, tint = colors.textQuaternary, modifier = Modifier.size(48.dp))
        Text(title, color = colors.textPrimary, fontFamily = LocalAppFontFamily.current, fontWeight = FontWeight.SemiBold, fontSize = 18.sp)
        if (message != null) Text(message, color = colors.textSecondary, fontFamily = LocalAppFontFamily.current, fontSize = 14.sp)
    }
}

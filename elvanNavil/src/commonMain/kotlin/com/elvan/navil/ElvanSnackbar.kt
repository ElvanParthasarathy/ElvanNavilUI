package com.elvan.navil

import androidx.compose.animation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import com.elvan.navil.LocalAppFontFamily
import com.elvan.navil.ShellColors
import com.elvan.navil.rememberShellColors
import kotlinx.coroutines.delay

/**
 * Global Snackbar/Toast controller matching Flutter's ElvanSnackbar (elvan_siruseidhi.dart).
 */
object ElvanSnackbar {
    var currentMessage by mutableStateOf<String?>(null)
        private set

    private var messageId by mutableStateOf(0L)

    var isBottomBarVisible by mutableStateOf(true)

    fun show(message: String) {
        currentMessage = message
        messageId++
    }

    fun dismiss() {
        currentMessage = null
    }

    val activeMessageId: Long
        get() = messageId
}

/**
 * Floating pill toast host matching Flutter's ElvanSnackbar appearance:
 * - Rounded pill for one line, rounded square for several lines; slightly translucent
 * - Contrast surface color (onSurface background, surface text)
 * - Auto-dismiss after 2.5 seconds
 */
@Composable
fun ElvanSnackbarHost(
    modifier: Modifier = Modifier,
    bottomPadding: Int = 32,
    colors: ShellColors = rememberShellColors()
) {
    val message = ElvanSnackbar.currentMessage
    val msgId = ElvanSnackbar.activeMessageId
    val ff = LocalAppFontFamily.current

    LaunchedEffect(msgId) {
        if (message != null) {
            delay(2500)
            ElvanSnackbar.dismiss()
        }
    }

    val navBarsPadding = com.elvan.navil.getNavBarBottomPadding()
    // When the floating app BottomNavBar or editor/view floating toolbar is present:
    // Floating bar height (56.dp) + bottom margin (16.dp) + breathing room (18.dp) = 90.dp above system nav bar.
    // When no bottom bar is present (e.g. Settings):
    // Position cleanly above system navigation bar with 24.dp breathing room.
    val effectiveBottomPadding = if (ElvanSnackbar.isBottomBarVisible) {
        navBarsPadding + 90.dp
    } else {
        navBarsPadding + 24.dp
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .zIndex(999f),
        contentAlignment = Alignment.BottomCenter
    ) {
        AnimatedVisibility(
            visible = message != null,
            enter = fadeIn() + slideInVertically { it / 2 },
            exit = fadeOut() + slideOutVertically { it / 2 }
        ) {
            if (message != null) {
                // Pill for one line; a rounded square for several lines (a pill would swallow the corners of long text)
                var multiLine by remember(message) { mutableStateOf(false) }
                Surface(
                    shape = if (multiLine) RoundedCornerShape(20.dp) else RoundedCornerShape(100),
                    color = colors.textPrimary.copy(alpha = 0.9f),
                    shadowElevation = 8.dp,
                    modifier = Modifier
                        .padding(horizontal = 24.dp)
                        .padding(bottom = effectiveBottomPadding)
                ) {
                    Text(
                        text = message,
                        style = TextStyle(
                            fontFamily = ff,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Medium,
                            color = colors.background,
                            textAlign = TextAlign.Center
                        ),
                        modifier = Modifier.padding(horizontal = 24.dp, vertical = 12.dp),
                        onTextLayout = { multiLine = it.lineCount > 1 }
                    )
                }
            }
        }
    }
}

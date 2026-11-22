package com.elvan.navil

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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

data class ElvanDate(val year: Int, val month: Int, val day: Int) : Comparable<ElvanDate> {
    init {
        require(month in 1..12)
        require(day in 1..daysInMonth(year, month))
    }
    override fun compareTo(other: ElvanDate): Int = compareValuesBy(this, other, ElvanDate::year, ElvanDate::month, ElvanDate::day)
}

fun isLeapYear(year: Int): Boolean = year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)
fun daysInMonth(year: Int, month: Int): Int = when (month) {
    2 -> if (isLeapYear(year)) 29 else 28
    4, 6, 9, 11 -> 30
    else -> 31
}

/** Monday = 0, Sunday = 6. Uses the proleptic Gregorian calendar. */
fun weekdayOf(date: ElvanDate): Int {
    var y = date.year
    var m = date.month
    if (m < 3) { y--; m += 12 }
    val k = y % 100
    val j = y / 100
    val h = (date.day + (13 * (m + 1)) / 5 + k + k / 4 + j / 4 + 5 * j) % 7
    return (h + 5) % 7
}

fun previousMonth(year: Int, month: Int): Pair<Int, Int> = if (month == 1) year - 1 to 12 else year to month - 1
fun nextMonth(year: Int, month: Int): Pair<Int, Int> = if (month == 12) year + 1 to 1 else year to month + 1

@Composable
fun ElvanCalendar(
    initialMonth: ElvanDate,
    selected: ElvanDate?,
    onSelected: (ElvanDate) -> Unit,
    modifier: Modifier = Modifier,
    minDate: ElvanDate? = null,
    maxDate: ElvanDate? = null,
    today: ElvanDate? = null,
    monthNames: List<String> = listOf("January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"),
    weekdayNames: List<String> = listOf("M", "T", "W", "T", "F", "S", "S"),
    colors: ShellColors = LocalShellColors.current
) {
    require(monthNames.size == 12)
    require(weekdayNames.size == 7)
    var shownYear by remember(initialMonth) { mutableStateOf(initialMonth.year) }
    var shownMonth by remember(initialMonth) { mutableStateOf(initialMonth.month) }
    val leading = weekdayOf(ElvanDate(shownYear, shownMonth, 1))
    val count = daysInMonth(shownYear, shownMonth)

    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = { val p = previousMonth(shownYear, shownMonth); shownYear = p.first; shownMonth = p.second }) {
                Icon(MaterialSymbols.Rounded.ArrowBack, "Previous month", tint = colors.icon)
            }
            Text(
                "${monthNames[shownMonth - 1]} $shownYear",
                Modifier.weight(1f),
                color = colors.textPrimary,
                fontFamily = LocalAppFontFamily.current,
                fontSize = 20.sp,
                fontWeight = FontWeight.SemiBold
            )
            IconButton(onClick = { val n = nextMonth(shownYear, shownMonth); shownYear = n.first; shownMonth = n.second }) {
                Icon(MaterialSymbols.Rounded.ChevronRight, "Next month", tint = colors.icon)
            }
        }
        Row(Modifier.fillMaxWidth()) {
            weekdayNames.forEach { name ->
                Box(Modifier.weight(1f), contentAlignment = Alignment.Center) {
                    Text(name, color = colors.textSecondary, fontFamily = LocalAppFontFamily.current, fontSize = 12.sp, fontWeight = FontWeight.Medium)
                }
            }
        }
        repeat(6) { row ->
            Row(Modifier.fillMaxWidth()) {
                repeat(7) { column ->
                    val day = row * 7 + column - leading + 1
                    Box(Modifier.weight(1f), contentAlignment = Alignment.Center) {
                        if (day in 1..count) {
                            val date = ElvanDate(shownYear, shownMonth, day)
                            val enabled = (minDate == null || date >= minDate) && (maxDate == null || date <= maxDate)
                            val active = date == selected
                            val isToday = date == today
                            Box(
                                Modifier.size(42.dp).clip(CircleShape)
                                    .background(if (active) OneUiBlue else Color.Transparent)
                                    .clickable(enabled = enabled) { onSelected(date) },
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    day.toString(),
                                    color = when {
                                        !enabled -> colors.textQuaternary
                                        active -> Color.White
                                        else -> colors.textPrimary
                                    },
                                    fontFamily = LocalAppFontFamily.current,
                                    fontWeight = if (active || isToday) FontWeight.SemiBold else FontWeight.Normal
                                )
                                if (isToday && !active) Box(Modifier.align(Alignment.BottomCenter).padding(bottom = 4.dp).size(4.dp).clip(CircleShape).background(OneUiBlue))
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ElvanDatePickerSheet(
    visible: Boolean,
    initialMonth: ElvanDate,
    selected: ElvanDate?,
    onSelected: (ElvanDate) -> Unit,
    onDismissRequest: () -> Unit,
    title: String = "Choose date",
    doneLabel: String = "Done",
    cancelLabel: String = "Cancel",
    minDate: ElvanDate? = null,
    maxDate: ElvanDate? = null,
    today: ElvanDate? = null,
    colors: ShellColors = LocalShellColors.current
) {
    var draft by remember(visible, selected) { mutableStateOf(selected) }
    ElvanBottomSheet(visible, onDismissRequest, title = title, colors = colors) {
        ElvanCalendar(initialMonth, draft, { draft = it }, minDate = minDate, maxDate = maxDate, today = today, colors = colors)
        ElvanSheetActionRow(cancelLabel, doneLabel, onDismissRequest, {
            draft?.let(onSelected)
            onDismissRequest()
        }, confirmEnabled = draft != null, colors = colors)
    }
}

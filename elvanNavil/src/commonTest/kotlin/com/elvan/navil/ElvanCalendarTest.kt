package com.elvan.navil

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class ElvanCalendarTest {
    @Test fun leapYearRules() {
        assertTrue(isLeapYear(2024))
        assertFalse(isLeapYear(2100))
        assertTrue(isLeapYear(2000))
    }

    @Test fun monthLengths() {
        assertEquals(29, daysInMonth(2024, 2))
        assertEquals(28, daysInMonth(2025, 2))
        assertEquals(30, daysInMonth(2025, 9))
    }

    @Test fun knownWeekdaysUseMondayZero() {
        assertEquals(6, weekdayOf(ElvanDate(2026, 11, 22)))
        assertEquals(3, weekdayOf(ElvanDate(2024, 2, 29)))
    }

    @Test fun monthRollover() {
        assertEquals(2025 to 12, previousMonth(2026, 1))
        assertEquals(2027 to 1, nextMonth(2026, 12))
    }
}

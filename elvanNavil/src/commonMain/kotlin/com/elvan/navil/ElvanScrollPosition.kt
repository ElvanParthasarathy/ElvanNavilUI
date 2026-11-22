package com.elvan.navil

import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.grid.LazyGridState
import androidx.compose.runtime.Stable

/** What the shell reads from a page's scrolling, so the header folds the same over a list or a grid. */
@Stable
sealed interface ElvanScrollPosition {
    val firstVisibleItemIndex: Int
    val firstVisibleItemScrollOffset: Int
    val isScrollInProgress: Boolean
    val canScrollBackward: Boolean
    suspend fun scrollToItem(index: Int, scrollOffset: Int = 0)
    suspend fun animateScrollToItem(index: Int, scrollOffset: Int = 0)
}

// Data classes: two wrappers of the same state are equal, so remember() keys stay stable across compositions
private data class ListPosition(val state: LazyListState) : ElvanScrollPosition {
    override val firstVisibleItemIndex get() = state.firstVisibleItemIndex
    override val firstVisibleItemScrollOffset get() = state.firstVisibleItemScrollOffset
    override val isScrollInProgress get() = state.isScrollInProgress
    override val canScrollBackward get() = state.canScrollBackward
    override suspend fun scrollToItem(index: Int, scrollOffset: Int) = state.scrollToItem(index, scrollOffset)
    override suspend fun animateScrollToItem(index: Int, scrollOffset: Int) = state.animateScrollToItem(index, scrollOffset)
}

private data class GridPosition(val state: LazyGridState) : ElvanScrollPosition {
    override val firstVisibleItemIndex get() = state.firstVisibleItemIndex
    override val firstVisibleItemScrollOffset get() = state.firstVisibleItemScrollOffset
    override val isScrollInProgress get() = state.isScrollInProgress
    override val canScrollBackward get() = state.canScrollBackward
    override suspend fun scrollToItem(index: Int, scrollOffset: Int) = state.scrollToItem(index, scrollOffset)
    override suspend fun animateScrollToItem(index: Int, scrollOffset: Int) = state.animateScrollToItem(index, scrollOffset)
}

fun LazyListState.asElvanScroll(): ElvanScrollPosition = ListPosition(this)
fun LazyGridState.asElvanScroll(): ElvanScrollPosition = GridPosition(this)

internal fun ElvanScrollPosition.isAtTop() = firstVisibleItemIndex == 0 && firstVisibleItemScrollOffset == 0

suspend fun ElvanScrollPosition.smoothScrollToTop() {
    if (canScrollBackward) animateScrollToItem(0, 0)
}

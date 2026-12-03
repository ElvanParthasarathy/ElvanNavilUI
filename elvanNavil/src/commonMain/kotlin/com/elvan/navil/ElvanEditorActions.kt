package com.elvan.navil

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector

/**
 * Shared editor action bar: Save and optionally Preview, as a floating Navil pill at the bottom.
 * Used by any Elvan editor — Udukkai invoice/receipt editors, Gallery photo editor, etc.
 *
 * Labels are caller-supplied so the bar stays localization-agnostic.
 *
 * @param onClick        Primary save action.
 * @param modifier       Forwarded to [ElvanFloatingActionBar].
 * @param saveLabel      Label for the save button (e.g. "Save", "சேமி").
 * @param saveIcon       Icon for the save button; defaults to [MaterialSymbols.Rounded.Save].
 * @param enabled        Whether the save button is active.
 * @param isLoading      Replaces the icon with a spinner while true.
 * @param onPreview      Optional preview action shown to the left of Save.
 * @param previewLabel   Label for the preview button (e.g. "Preview", "முன்னோட்டம்").
 * @param previewIcon    Icon for the preview button; defaults to [MaterialSymbols.Rounded.Visibility].
 * @param extraActions   Additional [ElvanFloatingAction]s prepended before Preview and Save.
 */
@Composable
fun ElvanEditorBottomBar(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    saveLabel: String = NavilText.Save.text(),
    saveIcon: ImageVector = MaterialSymbols.Rounded.Save,
    enabled: Boolean = true,
    isLoading: Boolean = false,
    onPreview: (() -> Unit)? = null,
    previewLabel: String = NavilText.Preview.text(),
    previewIcon: ImageVector = MaterialSymbols.Rounded.Visibility,
    extraActions: List<ElvanFloatingAction> = emptyList()
) {
    val actions = buildList {
        addAll(extraActions)
        onPreview?.let {
            add(ElvanFloatingAction(label = previewLabel, icon = previewIcon, onClick = it))
        }
        add(
            ElvanFloatingAction(
                label = saveLabel,
                icon = saveIcon,
                onClick = onClick,
                enabled = enabled,
                isLoading = isLoading
            )
        )
    }
    if (actions.isEmpty()) return
    ElvanFloatingActionBar(actions = actions, modifier = modifier)
}

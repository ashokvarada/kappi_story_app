package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val KaapiColorScheme =
  darkColorScheme(
    primary = Brass,
    onPrimary = DeepEspresso,
    secondary = MintTeal,
    onSecondary = Cream,
    tertiary = Terracotta,
    onTertiary = Cream,
    background = DeepEspresso,
    onBackground = Cream,
    surface = Espresso,
    onSurface = Sandstone,
    outline = Earth,
  )

@Composable
fun KaapiStoryTheme(content: @Composable () -> Unit) {
  MaterialTheme(colorScheme = KaapiColorScheme, typography = AppTypography, content = content)
}

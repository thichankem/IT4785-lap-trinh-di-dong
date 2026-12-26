package com.example.lunchtray.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val LightColors = lightColorScheme(
    primary = Color(0xFF006D3B),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFF97F6B4),
    onPrimaryContainer = Color(0xFF00210E),
    secondary = Color(0xFF4F6353),
    onSecondary = Color(0xFFFFFFFF),
    surface = Color(0xFFFBFDF8),
    onSurface = Color(0xFF191C19),
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF7CD99A),
    onPrimary = Color(0xFF00391C),
    primaryContainer = Color(0xFF00522B),
    onPrimaryContainer = Color(0xFF97F6B4),
    secondary = Color(0xFFB6CCB8),
    onSecondary = Color(0xFF223527),
    surface = Color(0xFF191C19),
    onSurface = Color(0xFFE1E3DE),
)

@Composable
fun LunchTrayTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        content = content
    )
}

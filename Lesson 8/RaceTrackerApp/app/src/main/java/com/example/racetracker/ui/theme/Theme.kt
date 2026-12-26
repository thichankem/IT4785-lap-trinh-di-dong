package com.example.racetracker.ui.theme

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
    surface = Color(0xFFFBFDF8),
    onSurface = Color(0xFF191C19),
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF7CD99A),
    onPrimary = Color(0xFF00391C),
    primaryContainer = Color(0xFF00522B),
    onPrimaryContainer = Color(0xFF97F6B4),
    surface = Color(0xFF191C19),
    onSurface = Color(0xFFE1E3DE),
)

@Composable
fun RaceTrackerTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        content = content
    )
}

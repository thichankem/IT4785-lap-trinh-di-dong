package com.example.mycity.test

import androidx.activity.ComponentActivity
import androidx.compose.material3.windowsizeclass.WindowWidthSizeClass
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import com.example.mycity.R
import com.example.mycity.ui.MyCityApp
import org.junit.Rule
import org.junit.Test

class MyCityAppTest {

    @get:Rule
    val composeTestRule = createAndroidComposeRule<ComponentActivity>()

    @Test
    fun compactDevice_verifyBottomNavigation() {
        composeTestRule.setContent {
            MyCityApp(windowSize = WindowWidthSizeClass.Compact)
        }
        composeTestRule.onNodeWithTag(
            composeTestRule.activity.getString(R.string.navigation_bottom)
        ).assertExists()
    }

    @Test
    fun mediumDevice_verifyNavigationRail() {
        composeTestRule.setContent {
            MyCityApp(windowSize = WindowWidthSizeClass.Medium)
        }
        composeTestRule.onNodeWithTag(
            composeTestRule.activity.getString(R.string.navigation_rail)
        ).assertExists()
    }

    @Test
    fun expandedDevice_verifyNavigationDrawer() {
        composeTestRule.setContent {
            MyCityApp(windowSize = WindowWidthSizeClass.Expanded)
        }
        composeTestRule.onNodeWithTag(
            composeTestRule.activity.getString(R.string.navigation_drawer)
        ).assertExists()
    }
}

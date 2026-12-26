package com.example.courses

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.example.courses.ui.theme.CoursesTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class CoursesUiTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun coursesApp_initialLoad_displaysAppBarAndFirstTopic() {
        composeTestRule.setContent {
            CoursesTheme {
                CoursesApp()
            }
        }

        composeTestRule.onNodeWithText("Courses").assertIsDisplayed()
        composeTestRule.onNodeWithText("Architecture").assertIsDisplayed()
        composeTestRule.onNodeWithText("58").assertIsDisplayed()
    }
}

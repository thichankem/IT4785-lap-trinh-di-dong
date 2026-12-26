package com.example.superheroes

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.example.superheroes.ui.theme.SuperheroesTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

/**
 * Kiểm thử giao diện tự động (UI Tests) cho SuperheroesApp.
 */
@RunWith(AndroidJUnit4::class)
class SuperheroesUiTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun superheroesApp_initialLoad_displaysTopBarAndHero() {
        composeTestRule.setContent {
            SuperheroesTheme {
                SuperheroesApp()
            }
        }

        // Kiểm tra Top App Bar có hiển thị tiêu đề "Superheroes"
        composeTestRule.onNodeWithText("Superheroes").assertIsDisplayed()

        // Kiểm tra siêu anh hùng đầu tiên (Nick the Night and Day) hiển thị
        composeTestRule.onNodeWithText("Nick the Night and Day").assertIsDisplayed()
        composeTestRule.onNodeWithText("The Jetpack Hero").assertIsDisplayed()
    }
}

package com.example.artspace

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.example.artspace.ui.ArtSpaceScreen
import com.example.artspace.ui.theme.ArtSpaceTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

/**
 * Automated UI tests for Art Space app according to Pathway 3 guidelines.
 * Tests initial state display, Next button navigation, Previous button navigation,
 * and boundary wrap-around behavior.
 */
@RunWith(AndroidJUnit4::class)
class ArtSpaceUiTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun initialArtwork_isDisplayedCorrectly() {
        composeTestRule.setContent {
            ArtSpaceTheme {
                ArtSpaceScreen()
            }
        }

        // Verify initial artwork title and navigation buttons exist
        composeTestRule.onNodeWithText("The Starry Night").assertIsDisplayed()
        composeTestRule.onNodeWithText("Previous").assertIsDisplayed()
        composeTestRule.onNodeWithText("Next").assertIsDisplayed()
    }

    @Test
    fun clickingNext_advancesToSecondArtwork() {
        composeTestRule.setContent {
            ArtSpaceTheme {
                ArtSpaceScreen()
            }
        }

        // Click Next
        composeTestRule.onNodeWithText("Next").performClick()

        // Artwork 2 should now be displayed
        composeTestRule.onNodeWithText("Mona Lisa").assertIsDisplayed()
    }

    @Test
    fun clickingPreviousOnFirstArtwork_loopsToLastArtwork() {
        composeTestRule.setContent {
            ArtSpaceTheme {
                ArtSpaceScreen()
            }
        }

        // Click Previous on first artwork (id 1)
        composeTestRule.onNodeWithText("Previous").performClick()

        // Should loop around to the last artwork (Artwork 5)
        composeTestRule.onNodeWithText("The Persistence of Memory").assertIsDisplayed()
    }

    @Test
    fun cyclingNextThroughAllArtworks_loopsBackToFirst() {
        composeTestRule.setContent {
            ArtSpaceTheme {
                ArtSpaceScreen()
            }
        }

        // 5 artworks: 1 -> 2 -> 3 -> 4 -> 5 -> 1
        repeat(5) {
            composeTestRule.onNodeWithText("Next").performClick()
        }

        // Should be back at Artwork 1
        composeTestRule.onNodeWithText("The Starry Night").assertIsDisplayed()
    }
}

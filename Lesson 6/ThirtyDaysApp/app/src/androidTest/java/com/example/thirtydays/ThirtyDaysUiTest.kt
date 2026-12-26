package com.example.thirtydays

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.example.thirtydays.ui.ThirtyDaysScreen
import com.example.thirtydays.ui.theme.ThirtyDaysTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

/**
 * Kiểm thử giao diện tự động (UI Tests) cho Dự án ThirtyDaysApp.
 */
@RunWith(AndroidJUnit4::class)
class ThirtyDaysUiTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun thirtyDaysApp_initialLoad_displaysTitleAndFirstDay() {
        composeTestRule.setContent {
            ThirtyDaysTheme {
                ThirtyDaysScreen()
            }
        }

        // Kiểm tra Top App Bar hiển thị tiêu đề
        composeTestRule.onNodeWithText("30 Days of Wellness").assertIsDisplayed()

        // Kiểm tra ngày đầu tiên được hiển thị
        composeTestRule.onNodeWithText("NGÀY 01").assertIsDisplayed()
        composeTestRule.onNodeWithText("15 Phút Đi Dạo Buổi Sáng").assertIsDisplayed()
    }

    @Test
    fun clickingDayCard_expandsAndShowsDetailedInstruction() {
        composeTestRule.setContent {
            ThirtyDaysTheme {
                ThirtyDaysScreen()
            }
        }

        // Nhấp vào tiêu đề của Ngày 01 để mở rộng thẻ
        composeTestRule.onNodeWithText("15 Phút Đi Dạo Buổi Sáng").performClick()

        // Kiểm tra tiêu đề hướng dẫn chi tiết xuất hiện
        composeTestRule.onNodeWithText("💡 Hướng dẫn chi tiết & Lợi ích sức khỏe:").assertIsDisplayed()
    }

    @Test
    fun clickingCheckbox_updatesProgressIndicator() {
        composeTestRule.setContent {
            ThirtyDaysTheme {
                ThirtyDaysScreen()
            }
        }

        // Kiểm tra ban đầu là 0/30 ngày
        composeTestRule.onNodeWithText("0/30 ngày (0%)").assertIsDisplayed()

        // Nhấp vào nút "Chưa xong" của ngày 1 để hoàn thành
        composeTestRule.onNodeWithText("Chưa xong").performClick()

        // Tiến độ phải cập nhật thành 1/30 ngày (3%)
        composeTestRule.onNodeWithText("1/30 ngày (3%)").assertIsDisplayed()
    }
}

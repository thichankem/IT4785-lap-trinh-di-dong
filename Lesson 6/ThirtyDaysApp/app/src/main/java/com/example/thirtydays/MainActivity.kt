package com.example.thirtydays

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import com.example.thirtydays.ui.ThirtyDaysScreen
import com.example.thirtydays.ui.theme.ThirtyDaysTheme

/**
 * Bài thực hành Lesson 6 - Pathway 3: Project: Create a 30 Days App
 * Môn học: Lập trình di động (IT4785)
 *
 * Ứng dụng "30 Days of Wellness" - Thử thách 30 ngày sống khỏe & tỉnh thức.
 * Dự án trọng tâm đạt chuẩn chất lượng cao nhất của Unit 3 Jetpack Compose.
 */
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            ThirtyDaysTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    ThirtyDaysScreen()
                }
            }
        }
    }
}

package com.example.artspace

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import com.example.artspace.ui.theme.ArtSpaceTheme

/**
 * Bài tập thực hành Lesson 5 - Dự án Art Space
 * Lớp: Lập trình di động (IT4785)
 *
 * Activity chính khởi chạy ứng dụng Art Space.
 */
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            ArtSpaceTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    // Gọi màn hình không gian nghệ thuật Art Space
                    ArtSpaceScreen()
                }
            }
        }
    }
}

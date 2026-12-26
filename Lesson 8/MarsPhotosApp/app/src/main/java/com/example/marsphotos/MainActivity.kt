package com.example.marsphotos

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.marsphotos.ui.screens.MarsPhotosApp
import com.example.marsphotos.ui.screens.MarsViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme {
                Surface {
                    val marsViewModel: MarsViewModel = viewModel(factory = MarsViewModel.Factory)
                    MarsPhotosApp(marsViewModel)
                }
            }
        }
    }
}

package com.example.racetracker.ui

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.setValue
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.delay

/**
 * Đại diện cho một người chơi trong cuộc đua, cập nhật tiến độ bằng coroutine.
 */
class RaceParticipant(
    val name: String,
    val maxProgress: Int = 100,
    val progressDelayMillis: Long = 500L,
    private val progressIncrement: Int = 1,
    private val initialProgress: Int = 0
) {
    init {
        require(maxProgress > 0) { "maxProgress=$maxProgress; phải > 0" }
        require(progressIncrement > 0) { "progressIncrement=$progressIncrement; phải > 0" }
    }

    // Tiến độ hiện tại (Compose tự động recompose khi giá trị thay đổi)
    var currentProgress by mutableIntStateOf(initialProgress)
        private set

    // Chạy vòng lặp tăng tiến độ cho đến khi về đích hoặc bị hủy
    suspend fun run() {
        try {
            while (currentProgress < maxProgress) {
                delay(progressDelayMillis)
                currentProgress += progressIncrement
            }
        } catch (e: CancellationException) {
            throw e // Luôn ném lại CancellationException để coroutine hủy đúng cách
        }
    }

    // Đặt lại tiến độ về 0
    fun reset() {
        currentProgress = 0
    }
}

// Tỉ lệ tiến độ [0f..1f] dùng cho LinearProgressIndicator
val RaceParticipant.progressFactor: Float
    get() = currentProgress / maxProgress.toFloat()

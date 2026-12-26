package com.example.racetracker

import com.example.racetracker.ui.RaceParticipant
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.cancelAndJoin
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class RaceParticipantTest {
    private val raceParticipant = RaceParticipant(
        name = "Test",
        maxProgress = 100,
        progressDelayMillis = 500L,
        initialProgress = 0,
        progressIncrement = 1
    )

    // Kiểm tra tiến độ tăng đúng sau 1 khoảng delay
    @Test
    fun raceParticipant_RaceStarted_ProgressUpdated() = runTest {
        val expectedProgress = 1
        launch { raceParticipant.run() }
        advanceTimeBy(raceParticipant.progressDelayMillis)
        runCurrent()
        assertEquals(expectedProgress, raceParticipant.currentProgress)
    }

    // Kiểm tra tiến độ đạt 100 khi hoàn thành cuộc đua
    @Test
    fun raceParticipant_RaceFinished_ProgressUpdated() = runTest {
        launch { raceParticipant.run() }
        advanceTimeBy(raceParticipant.maxProgress * raceParticipant.progressDelayMillis)
        runCurrent()
        assertEquals(100, raceParticipant.currentProgress)
    }

    // Kiểm tra tạm dừng (hủy coroutine) giữ nguyên tiến độ hiện tại
    @Test
    fun raceParticipant_RacePaused_ProgressUpdated() = runTest {
        val expectedProgress = 5
        val racerJob = launch { raceParticipant.run() }
        advanceTimeBy(expectedProgress * raceParticipant.progressDelayMillis)
        runCurrent()
        racerJob.cancelAndJoin()
        assertEquals(expectedProgress, raceParticipant.currentProgress)
    }

    // Kiểm tra reset đưa tiến độ về 0
    @Test
    fun raceParticipant_RaceReset_ProgressReset() = runTest {
        val racerJob = launch { raceParticipant.run() }
        advanceTimeBy(5 * raceParticipant.progressDelayMillis)
        runCurrent()
        racerJob.cancelAndJoin()
        raceParticipant.reset()
        assertEquals(0, raceParticipant.currentProgress)
    }

    // Kiểm tra ném ngoại lệ khi progressIncrement <= 0
    @Test(expected = IllegalArgumentException::class)
    fun raceParticipant_InvalidIncrement_ThrowsException() {
        RaceParticipant(name = "Invalid", progressIncrement = 0)
    }
}

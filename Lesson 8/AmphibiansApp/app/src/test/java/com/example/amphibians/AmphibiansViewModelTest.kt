package com.example.amphibians

import com.example.amphibians.data.AmphibiansRepository
import com.example.amphibians.model.Amphibian
import com.example.amphibians.ui.screens.AmphibiansUiState
import com.example.amphibians.ui.screens.AmphibiansViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.TestDispatcher
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TestWatcher
import org.junit.runner.Description

@OptIn(ExperimentalCoroutinesApi::class)
class TestDispatcherRule(
    private val testDispatcher: TestDispatcher = UnconfinedTestDispatcher()
) : TestWatcher() {
    override fun starting(description: Description) { Dispatchers.setMain(testDispatcher) }
    override fun finished(description: Description) { Dispatchers.resetMain() }
}

private class FakeAmphibiansRepository : AmphibiansRepository {
    val fakeList = listOf(
        Amphibian("Great Basin Spadefoot", "Toad", "A toad native to North America.", "https://example.com/toad.jpg")
    )
    override suspend fun getAmphibians(): List<Amphibian> = fakeList
}

class AmphibiansViewModelTest {
    @get:Rule
    val testDispatcher = TestDispatcherRule()

    // Kiểm tra ViewModel trả về danh sách lưỡng cư thành công
    @Test
    fun amphibiansViewModel_getAmphibians_verifySuccess() = runTest {
        val repo = FakeAmphibiansRepository()
        val viewModel = AmphibiansViewModel(repo)
        assertEquals(AmphibiansUiState.Success(repo.fakeList), viewModel.amphibiansUiState)
    }
}

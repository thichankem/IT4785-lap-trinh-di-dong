package com.example.marsphotos

import com.example.marsphotos.data.MarsPhotosRepository
import com.example.marsphotos.model.MarsPhoto
import com.example.marsphotos.ui.screens.MarsUiState
import com.example.marsphotos.ui.screens.MarsViewModel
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

// Repository giả lập cho unit test
private class FakeMarsPhotosRepository : MarsPhotosRepository {
    private val fakePhotos = listOf(
        MarsPhoto("1", "https://example.com/1.jpg"),
        MarsPhoto("2", "https://example.com/2.jpg")
    )
    override suspend fun getMarsPhotos(): List<MarsPhoto> = fakePhotos
}

class MarsViewModelTest {
    @get:Rule
    val testDispatcher = TestDispatcherRule()

    // Kiểm tra ViewModel trả về trạng thái Success kèm danh sách ảnh
    @Test
    fun marsViewModel_getMarsPhotos_verifySuccess() = runTest {
        val repo = FakeMarsPhotosRepository()
        val viewModel = MarsViewModel(marsPhotosRepository = repo)
        assertEquals(MarsUiState.Success(repo.getMarsPhotos()), viewModel.marsUiState)
    }
}

package com.example.bookshelf

import com.example.bookshelf.data.BooksRepository
import com.example.bookshelf.model.BookItem
import com.example.bookshelf.model.VolumeInfo
import com.example.bookshelf.ui.screens.BookshelfUiState
import com.example.bookshelf.ui.screens.BookshelfViewModel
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

private class FakeBooksRepository : BooksRepository {
    val fakeBooks = listOf(
        BookItem("1", VolumeInfo(title = "Android Basics with Compose", authors = listOf("Google")))
    )
    override suspend fun getBooks(query: String): List<BookItem> = fakeBooks
}

class BookshelfViewModelTest {
    @get:Rule
    val testDispatcher = TestDispatcherRule()

    // Kiểm tra ViewModel tải sách thành công
    @Test
    fun bookshelfViewModel_fetchBooks_verifySuccess() = runTest {
        val repo = FakeBooksRepository()
        val viewModel = BookshelfViewModel(repo)
        assertEquals(BookshelfUiState.Success(repo.fakeBooks), viewModel.uiState)
    }
}

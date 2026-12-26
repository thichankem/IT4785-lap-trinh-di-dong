package com.example.sports

import com.example.sports.data.LocalSportsDataProvider
import com.example.sports.ui.SportsViewModel
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class SportsViewModelTest {
    private val viewModel = SportsViewModel()

    @Test
    fun sportsViewModel_initialState_showsListPageAndDefaultSport() {
        val state = viewModel.uiState.value
        assertTrue(state.isShowingListPage)
        assertEquals(LocalSportsDataProvider.defaultSport, state.currentSport)
    }

    @Test
    fun sportsViewModel_selectSportAndNavigateToDetail_updatesState() {
        val target = LocalSportsDataProvider.getSportsData()[2]
        viewModel.updateCurrentSport(target)
        viewModel.navigateToDetailPage()
        val state = viewModel.uiState.value
        assertEquals(target, state.currentSport)
        assertFalse(state.isShowingListPage)
    }
}

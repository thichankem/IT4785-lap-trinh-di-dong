package com.example.mycity

import com.example.mycity.data.CityDataProvider
import com.example.mycity.model.CategoryType
import com.example.mycity.ui.CityViewModel
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class CityViewModelTest {
    private val viewModel = CityViewModel()

    @Test
    fun cityViewModel_initialState_loadsCoffeeCategory() {
        val state = viewModel.uiState.value
        assertEquals(CategoryType.Coffee, state.currentCategory)
        assertEquals(4, state.currentCategoryPlaces.size)
        assertTrue(state.isShowingListPage)
    }

    @Test
    fun cityViewModel_selectCategory_updatesPlacesAndResetsToList() {
        viewModel.selectCategory(CategoryType.Restaurants)
        val state = viewModel.uiState.value
        assertEquals(CategoryType.Restaurants, state.currentCategory)
        assertEquals("Phở Thìn Lò Đúc", state.currentPlace.name)
        assertTrue(state.isShowingListPage)
    }

    @Test
    fun cityViewModel_selectPlace_showsDetailPage() {
        val target = CityDataProvider.getPlacesByCategory(CategoryType.Parks).first()
        viewModel.selectCategory(CategoryType.Parks)
        viewModel.selectPlace(target)
        val state = viewModel.uiState.value
        assertEquals(target, state.currentPlace)
        assertFalse(state.isShowingListPage)
    }
}

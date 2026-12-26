package com.example.mycity.ui

import androidx.lifecycle.ViewModel
import com.example.mycity.data.CityDataProvider
import com.example.mycity.model.CategoryType
import com.example.mycity.model.Place
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

class CityViewModel : ViewModel() {

    private val _uiState = MutableStateFlow(CityUiState())
    val uiState: StateFlow<CityUiState> = _uiState.asStateFlow()

    init {
        val grouped = CityDataProvider.allPlaces.groupBy { it.category }
        val initialCategory = CategoryType.Coffee
        val initialPlace = grouped[initialCategory]?.firstOrNull() ?: CityDataProvider.defaultPlace
        _uiState.value = CityUiState(
            currentCategory = initialCategory,
            placesByCategory = grouped,
            currentPlace = initialPlace,
            isShowingListPage = true
        )
    }

    fun selectCategory(category: CategoryType) {
        _uiState.update { state ->
            val firstInCategory = state.placesByCategory[category]?.firstOrNull()
                ?: CityDataProvider.defaultPlace
            state.copy(
                currentCategory = category,
                currentPlace = firstInCategory,
                isShowingListPage = true
            )
        }
    }

    fun selectPlace(place: Place) {
        _uiState.update { state ->
            state.copy(
                currentPlace = place,
                isShowingListPage = false
            )
        }
    }

    fun navigateToList() {
        _uiState.update { state ->
            state.copy(isShowingListPage = true)
        }
    }
}

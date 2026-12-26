package com.example.mycity.ui

import com.example.mycity.data.CityDataProvider
import com.example.mycity.model.CategoryType
import com.example.mycity.model.Place

data class CityUiState(
    val currentCategory: CategoryType = CategoryType.Coffee,
    val placesByCategory: Map<CategoryType, List<Place>> = emptyMap(),
    val currentPlace: Place = CityDataProvider.defaultPlace,
    val isShowingListPage: Boolean = true
) {
    val currentCategoryPlaces: List<Place>
        get() = placesByCategory[currentCategory] ?: emptyList()
}

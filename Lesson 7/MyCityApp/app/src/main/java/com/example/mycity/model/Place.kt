package com.example.mycity.model

import androidx.annotation.DrawableRes

enum class CategoryType(val title: String) {
    Coffee("Cà phê"),
    Restaurants("Ẩm thực"),
    Parks("Công viên & Hồ"),
    Family("Văn hóa & Gia đình"),
    Shopping("Mua sắm & Phố cổ")
}

data class Place(
    val id: Int,
    val name: String,
    val category: CategoryType,
    val address: String,
    val openingHours: String,
    val rating: Double,
    val shortDescription: String,
    val highlights: String,
    @DrawableRes val imageRes: Int
)

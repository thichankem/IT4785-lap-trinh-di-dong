package com.example.superheroes.model

import androidx.annotation.DrawableRes
import androidx.annotation.StringRes

/**
 * Lớp dữ liệu biểu diễn thông tin của một siêu anh hùng.
 *
 * @param nameRes ID tài nguyên chuỗi tên siêu anh hùng.
 * @param descriptionRes ID tài nguyên chuỗi mô tả sức mạnh/đặc điểm.
 * @param imageRes ID tài nguyên ảnh/vector biểu tượng của siêu anh hùng.
 */
data class Hero(
    @StringRes val nameRes: Int,
    @StringRes val descriptionRes: Int,
    @DrawableRes val imageRes: Int
)

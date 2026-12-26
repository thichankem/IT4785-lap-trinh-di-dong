package com.example.sports.model

import androidx.annotation.DrawableRes

data class Sport(
    val id: Int,
    val title: String,
    val subtitle: String,
    val playerCount: Int,
    val olympic: Boolean,
    @DrawableRes val imageResourceId: Int,
    val newsDetails: String
)

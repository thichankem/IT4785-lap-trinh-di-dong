package com.example.amphibians.network

import com.example.amphibians.model.Amphibian
import retrofit2.http.GET

// Retrofit API lấy danh sách loài lưỡng cư
interface AmphibiansApiService {
    @GET("amphibians")
    suspend fun getAmphibians(): List<Amphibian>
}

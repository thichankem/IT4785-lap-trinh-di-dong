package com.example.bookshelf.network

import com.example.bookshelf.model.BookSearchResponse
import retrofit2.http.GET
import retrofit2.http.Query

// Retrofit API gọi Google Books
interface BooksApiService {
    @GET("volumes")
    suspend fun searchBooks(@Query("q") query: String): BookSearchResponse
}

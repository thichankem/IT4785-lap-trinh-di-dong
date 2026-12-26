package com.example.bookshelf.model

import kotlinx.serialization.Serializable

// Phản hồi từ Google Books API
@Serializable
data class BookSearchResponse(
    val items: List<BookItem> = emptyList()
)

@Serializable
data class BookItem(
    val id: String,
    val volumeInfo: VolumeInfo = VolumeInfo()
)

@Serializable
data class VolumeInfo(
    val title: String = "Không có tiêu đề",
    val authors: List<String> = emptyList(),
    val description: String = "Chưa có mô tả.",
    val imageLinks: ImageLinks? = null
) {
    // Chuyển http -> https để Coil tải ảnh an toàn trên Android
    val secureThumbnail: String?
        get() = imageLinks?.thumbnail?.replace("http://", "https://")
}

@Serializable
data class ImageLinks(
    val thumbnail: String? = null
)

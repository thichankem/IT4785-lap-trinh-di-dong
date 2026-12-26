package com.example.thirtydays.model

import androidx.annotation.DrawableRes

/**
 * Lớp dữ liệu đại diện cho một mẹo sống khỏe trong thử thách 30 ngày.
 *
 * @param day Ngày trong tháng (1 đến 30).
 * @param title Tiêu đề hành động/thói quen của ngày.
 * @param category Phân loại (Thể chất, Tinh thần, Dinh dưỡng, Thói quen, Giấc ngủ).
 * @param summary Tóm tắt ngắn gọn mục tiêu trong ngày.
 * @param detailedInstruction Hướng dẫn chi tiết các bước thực hiện và lợi ích sức khỏe.
 * @param duration Thời gian dự kiến để hoàn thành (ví dụ: "15 phút", "Cả ngày").
 * @param imageRes ID ảnh vector minh họa cho hoạt động.
 */
data class WellnessTip(
    val day: Int,
    val title: String,
    val category: String,
    val summary: String,
    val detailedInstruction: String,
    val duration: String,
    @DrawableRes val imageRes: Int
)

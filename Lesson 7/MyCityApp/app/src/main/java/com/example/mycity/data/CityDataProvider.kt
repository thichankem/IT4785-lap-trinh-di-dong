package com.example.mycity.data

import com.example.mycity.R
import com.example.mycity.model.CategoryType
import com.example.mycity.model.Place

object CityDataProvider {
    val allPlaces: List<Place> = listOf(
        // Coffee
        Place(
            id = 1,
            name = "Café Giảng",
            category = CategoryType.Coffee,
            address = "39 Nguyễn Hữu Huân, Hoàn Kiếm",
            openingHours = "07:00 - 22:00",
            rating = 4.8,
            shortDescription = "Nơi khai sinh món cà phê trứng trứ danh của Hà Nội từ năm 1946.",
            highlights = "Cà phê trứng nóng/lạnh béo ngậy, không gian cổ kính trong ngõ nhỏ phố cổ.",
            imageRes = R.drawable.place_coffee
        ),
        Place(
            id = 2,
            name = "Loading T Café",
            category = CategoryType.Coffee,
            address = "Tầng 2, 8 Chân Cầm, Hoàn Kiếm",
            openingHours = "08:00 - 22:00",
            rating = 4.7,
            shortDescription = "Quán cà phê trong biệt thự Pháp cổ với gạch bông và ban công xanh mát.",
            highlights = "Cà phê quế thơm lừng, không gian yên tĩnh đọc sách và làm việc.",
            imageRes = R.drawable.place_coffee
        ),
        Place(
            id = 3,
            name = "Tranquil Books & Coffee",
            category = CategoryType.Coffee,
            address = "5 Nguyễn Quang Bích, Hoàn Kiếm",
            openingHours = "08:00 - 22:30",
            rating = 4.7,
            shortDescription = "Thiên đường cho người yêu sách với kệ sách cao chạm trần.",
            highlights = "Đêm nhạc acoustic cuối tuần, đồ uống pha chế tỉ mỉ.",
            imageRes = R.drawable.place_coffee
        ),
        Place(
            id = 4,
            name = "The Note Coffee",
            category = CategoryType.Coffee,
            address = "64 Lương Văn Can, Hoàn Kiếm",
            openingHours = "07:30 - 23:00",
            rating = 4.6,
            shortDescription = "Ngôi nhà ngập tràn hàng nghìn mảnh giấy nhớ đầy màu sắc bên Hồ Gươm.",
            highlights = "View nhìn thẳng ra Hồ Hoàn Kiếm, trải nghiệm viết lời chúc lưu niệm.",
            imageRes = R.drawable.place_coffee
        ),

        // Restaurants
        Place(
            id = 5,
            name = "Phở Thìn Lò Đúc",
            category = CategoryType.Restaurants,
            address = "13 Lò Đúc, Hai Bà Trưng",
            openingHours = "06:00 - 21:00",
            rating = 4.6,
            shortDescription = "Phở bò tái lăn đậm đà hương vị truyền thống Hà Thành.",
            highlights = "Thịt bò xào lăn thơm mùi tỏi gừng, nước dùng béo ngậy ngập hành lá.",
            imageRes = R.drawable.place_food
        ),
        Place(
            id = 6,
            name = "Bún Chả Hương Liên",
            category = CategoryType.Restaurants,
            address = "24 Lê Văn Hưu, Hai Bà Trưng",
            openingHours = "08:00 - 20:00",
            rating = 4.7,
            shortDescription = "Quán bún chả nổi tiếng từng đón Tổng thống Mỹ Barack Obama.",
            highlights = "Chả nướng than hoa thơm phức, nem cua bể giòn rụm.",
            imageRes = R.drawable.place_food
        ),
        Place(
            id = 7,
            name = "Chả Cá Lã Vọng",
            category = CategoryType.Restaurants,
            address = "14 Chả Cá, Hoàn Kiếm",
            openingHours = "11:00 - 21:30",
            rating = 4.5,
            shortDescription = "Món đặc sản hơn 100 năm tuổi với cá lăng nướng nghệ trên chảo nóng.",
            highlights = "Thưởng thức cùng thì là, hành lá, lạc rang và mắm tôm pha chuẩn vị.",
            imageRes = R.drawable.place_food
        ),
        Place(
            id = 8,
            name = "Bánh Cuốn Bà Hoành",
            category = CategoryType.Restaurants,
            address = "66 Tô Hiến Thành, Hai Bà Trưng",
            openingHours = "06:00 - 20:00",
            rating = 4.6,
            shortDescription = "Bánh cuốn Thanh Trì tráng mỏng mịn ăn kèm chả quế gia truyền.",
            highlights = "Hành phi tự làm giòn tan, nước chấm cà cuống đặc trưng.",
            imageRes = R.drawable.place_food
        ),

        // Parks
        Place(
            id = 9,
            name = "Hồ Hoàn Kiếm",
            category = CategoryType.Parks,
            address = "Quận Hoàn Kiếm, Trung tâm Hà Nội",
            openingHours = "Mở cửa cả ngày",
            rating = 4.9,
            shortDescription = "Trái tim của Thủ đô với Tháp Rùa cổ kính và Cầu Thê Húc đỏ son.",
            highlights = "Đi bộ quanh hồ sáng sớm, ngắm cảnh Đền Ngọc Sơn và phố đi bộ cuối tuần.",
            imageRes = R.drawable.place_park
        ),
        Place(
            id = 10,
            name = "Hồ Tây",
            category = CategoryType.Parks,
            address = "Quận Tây Hồ, Hà Nội",
            openingHours = "Mở cửa cả ngày",
            rating = 4.8,
            shortDescription = "Hồ tự nhiên lớn nhất Hà Nội với cung đường dạo bộ và đạp xe tuyệt đẹp.",
            highlights = "Ngắm hoàng hôn trên đường Thanh Niên, ghé Chùa Trấn Quốc 1.500 năm tuổi.",
            imageRes = R.drawable.place_park
        ),
        Place(
            id = 11,
            name = "Công viên Thống Nhất",
            category = CategoryType.Parks,
            address = "354A Lê Duẩn, Đống Đa",
            openingHours = "05:30 - 22:00",
            rating = 4.6,
            shortDescription = "Lá phổi xanh rộng lớn giữa lòng thành phố với Hồ Bảy Mẫu.",
            highlights = "Không gian chạy bộ, tập thể dục và dã ngoại cuối tuần.",
            imageRes = R.drawable.place_park
        ),
        Place(
            id = 12,
            name = "Vườn Bách Thảo",
            category = CategoryType.Parks,
            address = "3 Hoàng Hoa Thám, Ba Đình",
            openingHours = "05:30 - 21:00",
            rating = 4.5,
            shortDescription = "Khu rừng nhỏ giữa trung tâm với hàng trăm loài cây cổ thụ quý hiếm.",
            highlights = "Không khí trong lành, yên tĩnh cạnh Lăng Chủ tịch Hồ Chí Minh.",
            imageRes = R.drawable.place_park
        ),

        // Family & Culture
        Place(
            id = 13,
            name = "Văn Miếu - Quốc Tử Giám",
            category = CategoryType.Family,
            address = "58 Quốc Tử Giám, Đống Đa",
            openingHours = "08:00 - 17:00",
            rating = 4.9,
            shortDescription = "Trường đại học đầu tiên của Việt Nam với 82 bia Tiến sĩ.",
            highlights = "Kiến trúc Khuê Văn Các, tìm hiểu truyền thống hiếu học ngàn đời.",
            imageRes = R.drawable.place_culture
        ),
        Place(
            id = 14,
            name = "Bảo tàng Dân tộc học",
            category = CategoryType.Family,
            address = "Nguyễn Văn Huyên, Cầu Giấy",
            openingHours = "08:30 - 17:30",
            rating = 4.8,
            shortDescription = "Khám phá văn hóa 54 dân tộc anh em qua không gian trưng bày trong nhà và ngoài trời.",
            highlights = "Nhà Rông Tây Nguyên, nhà sàn Thái, múa rối nước cuối tuần cho trẻ em.",
            imageRes = R.drawable.place_culture
        ),
        Place(
            id = 15,
            name = "Hoàng thành Thăng Long",
            category = CategoryType.Family,
            address = "19C Hoàng Diệu, Ba Đình",
            openingHours = "08:00 - 17:00",
            rating = 4.8,
            shortDescription = "Di sản văn hóa thế giới UNESCO lưu giữ dấu ấn hơn 1.300 năm lịch sử.",
            highlights = "Đoan Môn, Điện Kính Thiên, khu khảo cổ học 18 Hoàng Diệu.",
            imageRes = R.drawable.place_culture
        ),
        Place(
            id = 16,
            name = "Thủy cung Lotte World",
            category = CategoryType.Family,
            address = "272 Võ Chí Công, Tây Hồ",
            openingHours = "09:30 - 22:00",
            rating = 4.7,
            shortDescription = "Thủy cung hiện đại với hàng chục nghìn sinh vật biển đa dạng.",
            highlights = "Đường hầm kính vòm cong, khu tương tác cho trẻ em và show nàng tiên cá.",
            imageRes = R.drawable.place_culture
        ),

        // Shopping
        Place(
            id = 17,
            name = "Chợ Đồng Xuân",
            category = CategoryType.Shopping,
            address = "Đồng Xuân, Hoàn Kiếm",
            openingHours = "06:00 - 18:00",
            rating = 4.4,
            shortDescription = "Khu chợ đầu mối lớn và lâu đời nhất tại khu vực Phố cổ Hà Nội.",
            highlights = "Đa dạng hàng thủ công mỹ nghệ, vải vóc và ẩm thực ngõ Đồng Xuân.",
            imageRes = R.drawable.place_shopping
        ),
        Place(
            id = 18,
            name = "Phố đi bộ Hồ Gươm",
            category = CategoryType.Shopping,
            address = "Khu vực quanh Hồ Hoàn Kiếm",
            openingHours = "19:00 T6 - 24:00 CN",
            rating = 4.8,
            shortDescription = "Không gian văn hóa, nghệ thuật đường phố và chợ đêm sôi động cuối tuần.",
            highlights = "Trò chơi dân gian, biểu diễn âm nhạc đường phố, quầy lưu niệm.",
            imageRes = R.drawable.place_shopping
        ),
        Place(
            id = 19,
            name = "Lotte Mall West Lake",
            category = CategoryType.Shopping,
            address = "272 Võ Chí Công, Tây Hồ",
            openingHours = "09:30 - 22:00",
            rating = 4.8,
            shortDescription = "Tổ hợp mua sắm, giải trí và ẩm thực hàng đầu bên bờ Hồ Tây.",
            highlights = "Hơn 200 thương hiệu quốc tế, rạp chiếu phim, khu vui chơi trẻ em.",
            imageRes = R.drawable.place_shopping
        ),
        Place(
            id = 20,
            name = "Tràng Tiền Plaza",
            category = CategoryType.Shopping,
            address = "24 Hai Bà Trưng, Hoàn Kiếm",
            openingHours = "09:30 - 21:30",
            rating = 4.6,
            shortDescription = "Trung tâm thương mại mang kiến trúc Pháp cổ điển ngay cạnh Hồ Gươm.",
            highlights = "Kiến trúc sang trọng, vị trí đắc địa gần Nhà hát Lớn Hà Nội.",
            imageRes = R.drawable.place_shopping
        )
    )

    val defaultPlace = allPlaces.first()

    fun getPlacesByCategory(category: CategoryType): List<Place> {
        return allPlaces.filter { it.category == category }
    }
}

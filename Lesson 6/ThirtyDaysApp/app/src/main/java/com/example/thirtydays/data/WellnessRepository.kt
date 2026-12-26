package com.example.thirtydays.data

import com.example.thirtydays.R
import com.example.thirtydays.model.WellnessTip

/**
 * Kho dữ liệu cung cấp trọn bộ 30 mẹo cải thiện sức khỏe & thói quen (30 Days of Wellness).
 * Được biên soạn khoa học chia theo 5 nhóm chủ đề: Thể chất, Tinh thần, Dinh dưỡng, Thói quen, Giấc ngủ.
 */
object WellnessRepository {
    val tips = listOf(
        WellnessTip(
            day = 1,
            title = "15 Phút Đi Dạo Buổi Sáng",
            category = "Thể chất",
            summary = "Khởi đầu ngày mới tràn đầy năng lượng với ánh nắng sớm.",
            detailedInstruction = "Dành 15 phút đi bộ ngoài trời vào buổi sáng sớm (trước 8h). Ánh nắng tự nhiên kích thích cơ thể sản sinh Serotonin giúp tinh thần sảng khoái và đồng bộ đồng hồ sinh học.",
            duration = "15 phút",
            imageRes = R.drawable.day_walk
        ),
        WellnessTip(
            day = 2,
            title = "Uống Đủ 2 Lít Nước Trong Ngày",
            category = "Dinh dưỡng",
            summary = "Thanh lọc cơ thể và duy trì độ ẩm tối ưu cho não bộ.",
            detailedInstruction = "Uống 1 cốc nước ấm ngay sau khi thức dậy và chia đều 6-8 cốc nước trong ngày. Nước giúp tăng cường trao đổi chất, cải thiện tập trung và giảm cảm giác mệt mỏi.",
            duration = "Cả ngày",
            imageRes = R.drawable.day_water
        ),
        WellnessTip(
            day = 3,
            title = "Kỹ Thuật 20-20-20 Giảm Mỏi Mắt",
            category = "Thói quen",
            summary = "Bảo vệ đôi mắt khi làm việc với máy tính và điện thoại.",
            detailedInstruction = "Mỗi khi nhìn vào màn hình 20 phút, hãy nhìn vào một vật cách xa 20 feet (khoảng 6 mét) trong ít nhất 20 giây để các cơ quan điều tiết của mắt được thư giãn tối đa.",
            duration = "Cả ngày",
            imageRes = R.drawable.day_screen_break
        ),
        WellnessTip(
            day = 4,
            title = "Thiền Chánh Niệm 5 Phút",
            category = "Tinh thần",
            summary = "Lắng đọng tâm trí và giảm bớt căng thẳng hàng ngày.",
            detailedInstruction = "Ngồi thẳng lưng ở nơi yên tĩnh, nhắm mắt và tập trung quan sát hơi thở vào - ra. Nếu có suy nghĩ xuất hiện, hãy nhẹ nhàng nhận biết và đưa sự chú ý trở lại hơi thở.",
            duration = "5 phút",
            imageRes = R.drawable.day_meditation
        ),
        WellnessTip(
            day = 5,
            title = "Giấc Ngủ Đúng Giờ & Tắt Thiết Bị",
            category = "Giấc ngủ",
            summary = "Tắt mọi màn hình điện tử 45 phút trước khi lên giường.",
            detailedInstruction = "Ánh sáng xanh từ điện thoại ức chế Melatonin (hormone báo hiệu giấc ngủ). Hãy cất điện thoại, đọc sách hoặc nghe nhạc nhẹ để dễ dàng chìm vào giấc ngủ sâu.",
            duration = "45 phút",
            imageRes = R.drawable.day_sleep
        ),
        WellnessTip(
            day = 6,
            title = "Viết Nhật Ký 3 Điều Biết Ơn",
            category = "Tinh thần",
            summary = "Rèn luyện tư duy tích cực bằng cách ghi nhận những điều tốt đẹp.",
            detailedInstruction = "Dành 5 phút cuối ngày viết ra 3 điều dù là nhỏ bé nhất khiến bạn cảm thấy biết ơn hôm nay: một bữa ăn ngon, lời hỏi thăm từ bạn bè hay một buổi chiều nắng đẹp.",
            duration = "5 phút",
            imageRes = R.drawable.day_gratitude
        ),
        WellnessTip(
            day = 7,
            title = "Kéo Giãn Cơ Cổ, Vai & Lưng",
            category = "Thể chất",
            summary = "Giải tỏa sự co cứng sau nhiều giờ ngồi học và làm việc.",
            detailedInstruction = "Thực hiện các động tác xoay cổ nhẹ nhàng, căng cơ vai và duỗi lưng hình chữ V ngược (Downward Dog). Giữ mỗi tư thế 15-20 giây để tăng tuần hoàn máu.",
            duration = "10 phút",
            imageRes = R.drawable.day_stretching
        ),
        WellnessTip(
            day = 8,
            title = "Bổ Sung Rau Xanh & Trái Cây Tươi",
            category = "Dinh dưỡng",
            summary = "Tăng cường vitamin, khoáng chất và chất xơ tự nhiên.",
            detailedInstruction = "Đảm bảo ít nhất 50% đĩa ăn của bạn có rau củ có màu sắc phong phú (xanh thẫm, đỏ, cam). Điều này cung cấp chất chống oxy hóa giúp tăng đề kháng đường ruột.",
            duration = "Các bữa ăn",
            imageRes = R.drawable.day_healthy_meal
        ),
        WellnessTip(
            day = 9,
            title = "Kết Nối Thiên Nhiên (Shinrin-yoku)",
            category = "Thể chất",
            summary = "Hòa mình vào không gian xanh của công viên hoặc vườn cây.",
            detailedInstruction = "Dành thời gian ở gần cây xanh, hít thở không khí tự nhiên và lắng nghe tiếng chim hót. Nghiên cứu chỉ ra không gian xanh giúp hạ nồng độ cortisol (hormone stress) rõ rệt.",
            duration = "20 phút",
            imageRes = R.drawable.day_nature
        ),
        WellnessTip(
            day = 10,
            title = "Đọc 10 Trang Sách Phát Triển Bản Thân",
            category = "Thói quen",
            summary = "Mở rộng góc nhìn và nuôi dưỡng tri thức mỗi ngày.",
            detailedInstruction = "Đọc tối thiểu 10 trang sách về kỹ năng, tư duy hoặc kiến thức chuyên môn. 10 trang mỗi ngày tương đương hơn 15 cuốn sách giá trị sau 1 năm.",
            duration = "20 phút",
            imageRes = R.drawable.day_reading
        ),
        WellnessTip(
            day = 11,
            title = "Kỹ Thuật Thở Sâu 4-7-8",
            category = "Tinh thần",
            summary = "Bình tĩnh lại hệ thần kinh đối giao cảm trong chớp mắt.",
            detailedInstruction = "Hít vào bằng mũi trong 4 giây, giữ hơi thở trong 7 giây, sau đó thở ra từ từ bằng miệng trong 8 giây. Lặp lại 4 chu kỳ khi bạn cảm thấy lo âu hoặc khó ngủ.",
            duration = "3 phút",
            imageRes = R.drawable.day_meditation
        ),
        WellnessTip(
            day = 12,
            title = "Dọn Dẹp & Tối Giản Bàn Làm Việc",
            category = "Thói quen",
            summary = "Không gian gọn gàng mang lại tâm trí sáng suốt và tập trung.",
            detailedInstruction = "Dành 15 phút sắp xếp lại bàn học/bàn làm việc, loại bỏ những vật dụng không cần thiết, lau sạch bề mặt và chỉ để lại các dụng cụ thiết yếu.",
            duration = "15 phút",
            imageRes = R.drawable.day_screen_break
        ),
        WellnessTip(
            day = 13,
            title = "15 Phút Yoga Cho Người Mới Bắt Đầu",
            category = "Thể chất",
            summary = "Cải thiện độ dẻo dai và hơi thở đồng điệu với chuyển động.",
            detailedInstruction = "Thực hiện chuỗi bài tập Yoga Chào Mặt Trời (Surya Namaskar) tốc độ chậm, chú trọng cảm nhận sự kéo giãn của cơ thể và hít thở đều đặn.",
            duration = "15 phút",
            imageRes = R.drawable.day_stretching
        ),
        WellnessTip(
            day = 14,
            title = "Cắt Giảm Đường Tinh Luyện & Nước Ngọt",
            category = "Dinh dưỡng",
            summary = "Ổn định đường huyết và tránh cảm giác sụt giảm năng lượng giữa ngày.",
            detailedInstruction = "Thay thế nước ngọt có ga và trà sữa bằng nước lọc, nước chanh tươi hoặc trà xanh nguyên chất không đường. Cảm nhận sự ổn định của mức năng lượng cả ngày.",
            duration = "Cả ngày",
            imageRes = R.drawable.day_healthy_meal
        ),
        WellnessTip(
            day = 15,
            title = "Xác Định 3 Việc Quan Trọng Nhất (MIT)",
            category = "Thói quen",
            summary = "Tập trung năng lượng vào những việc tạo ra giá trị cao nhất.",
            detailedInstruction = "Mỗi buổi sáng, ghi lại chính xác 3 công việc quan trọng nhất (Most Important Tasks) cần hoàn thành trong ngày và giải quyết chúng trước tiên khi năng lượng cao nhất.",
            duration = "5 phút",
            imageRes = R.drawable.day_reading
        ),
        WellnessTip(
            day = 16,
            title = "Tắm Nước Ấm Thư Giãn Trước Khi Ngủ",
            category = "Giấc ngủ",
            summary = "Điều hòa thân nhiệt giúp cơ thể dễ dàng đi vào giấc ngủ.",
            detailedInstruction = "Tắm nước ấm trước khi đi ngủ khoảng 60-90 phút. Sự giảm nhiệt độ cơ thể sau khi tắm sẽ phát tín hiệu cho não bộ biết đã đến lúc nghỉ ngơi.",
            duration = "15 phút",
            imageRes = R.drawable.day_sleep
        ),
        WellnessTip(
            day = 17,
            title = "Gửi Lời Động Viên / Cảm Ơn Đến Người Thân",
            category = "Tinh thần",
            summary = "Gắn kết tình cảm và lan tỏa sự ấm áp cho những người xung quanh.",
            detailedInstruction = "Nhắn tin hoặc gọi điện cho cha mẹ, người bạn thân hoặc đồng nghiệp để bày tỏ sự trân trọng và hỏi thăm chân thành.",
            duration = "5 phút",
            imageRes = R.drawable.day_gratitude
        ),
        WellnessTip(
            day = 18,
            title = "20 Phút Vận Động Kháng Lực Tại Nhà",
            category = "Thể chất",
            summary = "Tăng cường cơ bắp và đốt cháy năng lượng tích cực.",
            detailedInstruction = "Thực hiện 3 hiệp các bài tập Bodyweight đơn giản: 15 lần Squat, 10 lần Hít đất (Push-up), và 30 giây Plank. Nghỉ 60 giây giữa các hiệp.",
            duration = "20 phút",
            imageRes = R.drawable.day_walk
        ),
        WellnessTip(
            day = 19,
            title = "Ăn Uống Trong Chánh Niệm (Mindful Eating)",
            category = "Dinh dưỡng",
            summary = "Tập trung trọn vẹn vào mùi vị và thưởng thức bữa ăn.",
            detailedInstruction = "Không xem điện thoại, TV khi ăn. Nhai kỹ từng miếng, cảm nhận trọn vẹn hương vị, độ giòn và cảm giác no tự nhiên của dạ dày.",
            duration = "30 phút",
            imageRes = R.drawable.day_healthy_meal
        ),
        WellnessTip(
            day = 20,
            title = "Tách Rời Mạng Xã Hội 60 Phút (Digital Detox)",
            category = "Thói quen",
            summary = "Giải phóng tâm trí khỏi sự quá tải thông tin số.",
            detailedInstruction = "Bật chế độ Máy bay hoặc để điện thoại ở phòng khác trong 1 tiếng. Sử dụng thời gian đó để vẽ tranh, nấu nướng, dọn dẹp hoặc trò chuyện trực tiếp.",
            duration = "60 phút",
            imageRes = R.drawable.day_screen_break
        ),
        WellnessTip(
            day = 21,
            title = "Nghe Nhạc Thư Giãn Sóng Não Alpha",
            category = "Tinh thần",
            summary = "Đưa não bộ về trạng thái thư giãn sâu và kích thích sáng tạo.",
            detailedInstruction = "Nghe 20 phút âm thanh tự nhiên (tiếng mưa, sóng biển) hoặc nhạc không lời tần số 432Hz/528Hz khi nghỉ ngơi hoặc làm việc sáng tạo.",
            duration = "20 phút",
            imageRes = R.drawable.day_meditation
        ),
        WellnessTip(
            day = 22,
            title = "Thưởng Thức Trà Thảo Mộc Hoa Cúc",
            category = "Giấc ngủ",
            summary = "Làm dịu hệ thần kinh với một tách trà hoa cúc ấm.",
            detailedInstruction = "Trà hoa cúc (Chamomile) chứa Apigenin - chất chống oxy hóa liên kết với các thụ thể não giúp giảm chứng mất ngủ và mang lại giấc ngủ êm đềm.",
            duration = "10 phút",
            imageRes = R.drawable.day_water
        ),
        WellnessTip(
            day = 23,
            title = "Đi Thang Bộ Thay Vì Đi Thang Máy",
            category = "Thể chất",
            summary = "Tận dụng mọi cơ hội để vận động cơ thể linh hoạt.",
            detailedInstruction = "Thay vì đi thang máy cho các tầng thấp (1-3 tầng), hãy leo cầu thang bộ. Bài tập cardio đơn giản này giúp săn chắc đùi và tăng nhịp tim khỏe mạnh.",
            duration = "Cả ngày",
            imageRes = R.drawable.day_walk
        ),
        WellnessTip(
            day = 24,
            title = "Bổ Sung Các Loại Hạt Dinh Dưỡng Lành Mạnh",
            category = "Dinh dưỡng",
            summary = "Nạp chất béo tốt Omega-3 cho hoạt động của trí não.",
            detailedInstruction = "Ăn một nắm nhỏ hạnh nhân, óc chó hoặc hạt điều làm bữa phụ buổi chiều thay cho đồ ngọt hoặc đồ ăn nhanh chiên dầu.",
            duration = "5 phút",
            imageRes = R.drawable.day_healthy_meal
        ),
        WellnessTip(
            day = 25,
            title = "Viết Ra Nỗi Lo & Kế Hoạch Ứng Phó (Brain Dump)",
            category = "Tinh thần",
            summary = "Chuyển hóa sự bất an thành những bước hành động cụ thể.",
            detailedInstruction = "Khi cảm thấy căng thẳng, hãy viết toàn bộ suy nghĩ ra trang giấy. Phân loại thành: 'Những việc tôi kiểm soát được' và 'Những việc ngoài tầm kiểm soát'.",
            duration = "10 phút",
            imageRes = R.drawable.day_gratitude
        ),
        WellnessTip(
            day = 26,
            title = "Học Thêm Một Từ Mới / Kiến Thức Mới",
            category = "Thói quen",
            summary = "Tạo thói quen học tập suốt đời và kích hoạt liên kết nơ-ron thần kinh.",
            detailedInstruction = "Dành 15 phút học một mẹo lập trình Kotlin mới, 5 từ vựng ngoại ngữ mới hoặc một thuật ngữ khoa học mà bạn chưa từng biết.",
            duration = "15 phút",
            imageRes = R.drawable.day_reading
        ),
        WellnessTip(
            day = 27,
            title = "Ngủ Đủ 7 Đến 8 Tiếng Trọn Vẹn",
            category = "Giấc ngủ",
            summary = "Phục hồi toàn bộ tế bào cơ thể và củng cố trí nhớ.",
            detailedInstruction = "Giữ phòng ngủ tối, mát mẻ (khoảng 22-24°C) và yên tĩnh. Ngủ đủ giấc giúp cải thiện hệ miễn dịch và duy trì tinh thần minh mẫn vào hôm sau.",
            duration = "8 giờ",
            imageRes = R.drawable.day_sleep
        ),
        WellnessTip(
            day = 28,
            title = "Kéo Giãn Toàn Thân Vào Buổi Sáng",
            category = "Thể chất",
            summary = "Đánh thức mọi nhóm cơ và kích thích lưu thông máu.",
            detailedInstruction = "Ngay khi rời giường, vươn hai tay lên cao, nghiêng người sang trái - phải, uốn cong người chạm mũi chân và xoay khớp hông nhẹ nhàng.",
            duration = "5 phút",
            imageRes = R.drawable.day_stretching
        ),
        WellnessTip(
            day = 29,
            title = "Ăn Bữa Tối Cách Giờ Đi Ngủ Ít Nhất 3 Tiếng",
            category = "Dinh dưỡng",
            summary = "Để dạ dày nghỉ ngơi và không làm gián đoạn giấc ngủ sâu.",
            detailedInstruction = "Tránh ăn các bữa ăn quá no hoặc đồ cay nóng sát giờ ngủ để tránh trào ngược axit và giúp cơ thể dành năng lượng tái tạo mô thay vì tiêu hóa thức ăn.",
            duration = "Buổi tối",
            imageRes = R.drawable.day_healthy_meal
        ),
        WellnessTip(
            day = 30,
            title = "Tổng Kết 30 Ngày & Tự Thưởng Cho Bản Thân",
            category = "Tinh thần",
            summary = "Ghi nhận sự kiên trì và tiếp tục duy trì lối sống lành mạnh.",
            detailedInstruction = "Chúc mừng bạn đã hoàn thành thử thách 30 ngày! Nhìn lại những thói quen tốt đã hình thành, chia sẻ niềm vui với người thân và tự thưởng cho mình một phần quà yêu thích.",
            duration = "30 phút",
            imageRes = R.drawable.day_nature
        )
    )
}

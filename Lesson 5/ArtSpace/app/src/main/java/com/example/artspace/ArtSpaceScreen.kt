package com.example.artspace

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.artspace.ui.theme.ArtSpaceTheme

/**
 * Bài thực hành Lesson 5: Ứng dụng Không gian Nghệ thuật (Art Space App)
 * Môn học: Lập trình di động (IT4785)
 *
 * File này chứa toàn bộ giao diện và logic chuyển tranh nghệ thuật.
 * Cấu trúc gồm 3 thành phần chính theo chuẩn đề bài:
 * 1. ArtworkWall: Khung tranh đổ bóng.
 * 2. ArtworkDescriptor: Hộp hiển thị tên tác phẩm, tác giả và năm sáng tác.
 * 3. DisplayController: 2 nút Previous và Next.
 */

// Lớp dữ liệu đơn giản chứa thông tin của mỗi bức tranh
data class Artwork(
    val imageRes: Int,      // ID ảnh trong thư mục res/drawable
    val title: String,       // Tên bức tranh
    val artist: String,      // Tên họa sĩ
    val year: String         // Năm hoàn thành
)

@Composable
fun ArtSpaceScreen(modifier: Modifier = Modifier) {
    // Danh sách 5 tác phẩm nghệ thuật nổi tiếng thế giới
    val danhSachTranh = remember {
        listOf(
            Artwork(
                imageRes = R.drawable.artwork_starry_night,
                title = "The Starry Night (Đêm đầy sao)",
                artist = "Vincent van Gogh",
                year = "1889"
            ),
            Artwork(
                imageRes = R.drawable.artwork_mona_lisa,
                title = "Mona Lisa (Nàng Mona Lisa)",
                artist = "Leonardo da Vinci",
                year = "1503"
            ),
            Artwork(
                imageRes = R.drawable.artwork_great_wave,
                title = "The Great Wave (Sóng lừng Kanagawa)",
                artist = "Katsushika Hokusai",
                year = "1831"
            ),
            Artwork(
                imageRes = R.drawable.artwork_pearl_earring,
                title = "Girl with a Pearl Earring (Thiếu nữ đeo hoa tai ngọc trai)",
                artist = "Johannes Vermeer",
                year = "1665"
            ),
            Artwork(
                imageRes = R.drawable.artwork_persistence_memory,
                title = "The Persistence of Memory (Sự dai dẳng của ký ức)",
                artist = "Salvador Dalí",
                year = "1931"
            )
        )
    }

    // Biến trạng thái lưu vị trí bức tranh hiện tại (bắt đầu từ vị trí 0)
    var viTriHienTai by remember { mutableIntStateOf(0) }

    // Lấy bức tranh tương ứng với vị trí hiện tại
    val tranhHienTai = danhSachTranh[viTriHienTai]

    // Bố cục toàn màn hình: Cho phép cuộn dọc nếu xoay ngang màn hình điện thoại
    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(16.dp)
            .verticalScroll(rememberScrollState()),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Spacer(modifier = Modifier.height(16.dp))

        // PHẦN 1: KHUNG TRANH TREO TƯỜNG (Artwork Wall)
        ArtworkWall(
            imageRes = tranhHienTai.imageRes,
            contentDescription = tranhHienTai.title
        )

        Spacer(modifier = Modifier.height(24.dp))

        // PHẦN 2: HỘP THÔNG TIN TÁC PHẨM (Artwork Descriptor)
        ArtworkDescriptor(
            title = tranhHienTai.title,
            artist = tranhHienTai.artist,
            year = tranhHienTai.year
        )

        Spacer(modifier = Modifier.height(20.dp))

        // PHẦN 3: BỘ NÚT ĐIỀU KHIỂN (Display Controller)
        DisplayController(
            onPreviousClick = {
                // Nhấn nút Previous: Lùi lại 1 tranh, nếu đang ở tranh đầu thì quay về tranh cuối
                viTriHienTai = if (viTriHienTai > 0) {
                    viTriHienTai - 1
                } else {
                    danhSachTranh.size - 1
                }
            },
            onNextClick = {
                // Nhấn nút Next: Tiến tới 1 tranh, nếu đang ở tranh cuối thì vòng lại tranh đầu
                viTriHienTai = if (viTriHienTai < danhSachTranh.size - 1) {
                    viTriHienTai + 1
                } else {
                    0
                }
            }
        )

        Spacer(modifier = Modifier.height(12.dp))
    }
}

/**
 * Phần 1: Khung tranh (Artwork Wall)
 * Có viền xám nhạt, đổ bóng nổi bật và đệm lót màu trắng bên trong.
 */
@Composable
fun ArtworkWall(
    imageRes: Int,
    contentDescription: String,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier
            .fillMaxWidth()
            .padding(8.dp),
        shape = RoundedCornerShape(4.dp),
        shadowElevation = 10.dp,                      // Đổ bóng khung tranh tạo chiều sâu 3D
        border = BorderStroke(1.dp, Color(0xFFD0D0D0)), // Viền khung tranh
        color = Color.White                           // Nền trắng bên trong khung tranh
    ) {
        Box(
            modifier = Modifier.padding(20.dp),
            contentAlignment = Alignment.Center
        ) {
            Image(
                painter = painterResource(id = imageRes),
                contentDescription = contentDescription,
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 220.dp, max = 340.dp),
                contentScale = ContentScale.Fit
            )
        }
    }
}

/**
 * Phần 2: Hộp thông tin (Artwork Descriptor)
 * Chứa tiêu đề tác phẩm cỡ lớn và tác giả (in đậm) kèm năm sáng tác trong ngoặc đơn.
 */
@Composable
fun ArtworkDescriptor(
    title: String,
    artist: String,
    year: String,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 8.dp),
        color = Color(0xFFECEFF1),      // Màu nền xám xanh nhạt nhẹ nhàng
        shape = RoundedCornerShape(4.dp),
        shadowElevation = 2.dp
    ) {
        Column(
            modifier = Modifier.padding(16.dp)
        ) {
            // Tên bức tranh
            Text(
                text = title,
                fontSize = 22.sp,
                fontWeight = FontWeight.Light,
                color = Color(0xFF1E293B)
            )

            Spacer(modifier = Modifier.height(6.dp))

            // Tên họa sĩ (in đậm) và năm (trong ngoặc)
            Text(
                text = buildAnnotatedString {
                    withStyle(style = SpanStyle(fontWeight = FontWeight.Bold, color = Color(0xFF334155))) {
                        append(artist)
                    }
                    withStyle(style = SpanStyle(fontWeight = FontWeight.Normal, color = Color(0xFF64748B))) {
                        append(" ($year)")
                    }
                },
                fontSize = 15.sp
            )
        }
    }
}

/**
 * Phần 3: Bộ điều khiển (Display Controller)
 * Gồm hai nút Previous và Next đặt ở hai phía màn hình.
 */
@Composable
fun DisplayController(
    onPreviousClick: () -> Unit,
    onNextClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 8.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        // Nút lùi về tranh trước
        Button(
            onClick = onPreviousClick,
            modifier = Modifier.width(135.dp),
            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary)
        ) {
            Text(text = "Previous", fontSize = 15.sp)
        }

        // Nút chuyển sang tranh tiếp theo
        Button(
            onClick = onNextClick,
            modifier = Modifier.width(135.dp),
            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary)
        ) {
            Text(text = "Next", fontSize = 15.sp)
        }
    }
}

@Preview(showBackground = true)
@Composable
fun ArtSpacePreview() {
    ArtSpaceTheme {
        ArtSpaceScreen()
    }
}

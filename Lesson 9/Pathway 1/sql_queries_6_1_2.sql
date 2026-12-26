-- ============================================================================
-- Lesson 9 - Pathway 1: Introduction to SQL
-- Lab 6.1.2: Use SQL to read and write to a database (Bảng: email)
-- ============================================================================

-- 1. Đọc dữ liệu cơ bản với SELECT
SELECT * FROM email;
SELECT subject FROM email;
SELECT subject, sender FROM email;

-- 2. Hàm tổng hợp (Aggregate Functions) và DISTINCT
SELECT COUNT(*) FROM email;                  -- Đếm tổng số email
SELECT MAX(received) FROM email;             -- Thời gian nhận email mới nhất
SELECT sender FROM email;                    -- Danh sách người gửi (có trùng)
SELECT DISTINCT sender FROM email;           -- Danh sách người gửi duy nhất
SELECT COUNT(DISTINCT sender) FROM email;    -- Số lượng người gửi duy nhất

-- 3. Lọc dữ liệu với WHERE và toán tử logic
SELECT * FROM email
WHERE folder = 'inbox';

SELECT * FROM email
WHERE folder = 'inbox' AND read = false;     -- Thư chưa đọc trong inbox

SELECT * FROM email
WHERE folder = 'important' OR starred = true;-- Thư quan trọng hoặc gắn sao

-- 4. Tìm kiếm chuỗi với LIKE
SELECT COUNT(*) FROM email
WHERE subject LIKE '%fool%';                 -- Tiêu đề chứa từ 'fool'

SELECT * FROM email
WHERE subject LIKE '%fool';                  -- Tiêu đề kết thúc bằng 'fool'

SELECT DISTINCT sender FROM email
WHERE sender LIKE 'h%';                      -- Người gửi bắt đầu bằng chữ 'h'

-- 5. Gom nhóm, sắp xếp và giới hạn kết quả
SELECT folder, COUNT(*) FROM email
GROUP BY folder;                             -- Đếm số thư theo từng thư mục

SELECT * FROM email
ORDER BY received DESC;                      -- Mới nhất lên đầu

SELECT * FROM email
WHERE subject LIKE '%fool%'
ORDER BY received ASC;                       -- Cũ nhất lên đầu

SELECT * FROM email
WHERE folder = 'inbox'
ORDER BY received DESC
LIMIT 10;                                    -- Lấy 10 thư mới nhất trong inbox

SELECT * FROM email
WHERE folder = 'inbox'
ORDER BY received DESC
LIMIT 10 OFFSET 10;                          -- Phân trang: bỏ qua 10 thư đầu

-- 6. Thêm, sửa, xóa dữ liệu (INSERT, UPDATE, DELETE)
INSERT INTO email
VALUES (
    NULL,
    'Lorem ipsum dolor sit amet',
    'sender@example.com',
    'inbox',
    false,
    false,
    CURRENT_TIMESTAMP
);

SELECT * FROM email
WHERE sender = 'sender@example.com';

-- Lưu ý: DB gốc codelab có 43 dòng nên bản ghi mới có id = 44 (DB mẫu 5 dòng thì id = 6)
UPDATE email
SET read = true
WHERE id = 44;                               -- Đánh dấu đã đọc email id = 44

SELECT read FROM email
WHERE id = 44;

DELETE FROM email
WHERE id = 44;                               -- Xóa email id = 44

SELECT * FROM email
WHERE id = 44;

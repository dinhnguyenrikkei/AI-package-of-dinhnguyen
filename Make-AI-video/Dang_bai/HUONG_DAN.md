# Hướng dẫn đăng 89 video bằng công cụ hẹn giờ có sẵn

## Trong thư mục này
- `lich_dang.xlsx`: mỗi dòng là một video, gồm ngày giờ đăng, đường dẫn tệp, ảnh bìa, tiêu đề, mô tả, hashtag, và 3 cột "Đã đăng" để đánh dấu.
  - Thứ tự đăng: Bài 1 của lớp 3 đến lớp 8, rồi đến Bài 2…
  - Nhịp đăng: 1 video mỗi ngày lúc 19:30, từ 03/12/2026 đến 01/03/2027.
- `anh_bia\`: ảnh bìa tách từ khung hình đầu (thẻ tên bài), mỗi bài có bản `_doc` (9:16) và `_ngang` (16:9).
- Muốn đổi ngày bắt đầu, giờ đăng hay số video mỗi ngày, chạy lại:
  `python D:\AI\Make-AI-video\engine\dang_bai.py --start 2027-01-05 --gio 20:00 --moi-ngay 2`

## Cách làm hằng tuần (khoảng 30 phút)
Mỗi cuối tuần, mở `lich_dang.xlsx` và hẹn giờ trước các video của tuần sau trên từng nền tảng. Đăng xong video nào thì đánh dấu ở cột "Đã đăng".

### YouTube (YouTube Studio, trên máy tính)
1. Vào studio.youtube.com, chọn **Tạo**, rồi **Tải video lên**.
2. Chọn tệp `film_9x16.mp4` (sẽ thành Shorts) hoặc `film_16x9.mp4` (video ngang).
3. Dán **Tiêu đề** và **Mô tả** từ bảng tính. Với video ngang, tải lên ảnh bìa `_ngang.jpg`.
4. **Đối tượng người xem**: chọn **"Có, nội dung dành cho trẻ em"**. Đây là quy định bắt buộc với kênh dành cho học sinh tiểu học và THCS.
5. Bước **Chế độ hiển thị**: chọn **Lên lịch**, rồi nhập ngày giờ theo bảng tính.
6. Nên gom các video cùng lớp vào một **danh sách phát** (ví dụ "Tin học 7"), để học sinh xem lần lượt từng bài.

### TikTok (TikTok Studio, bản web)
1. Vào tiktok.com, mở **TikTok Studio**, chọn **Tải lên**, rồi chọn tệp `film_9x16.mp4`.
2. Dán **Chú thích TikTok / Facebook Reels** từ bảng tính.
3. Phần **Ảnh bìa**: chọn khung hình đầu, hoặc tải lên ảnh `_doc.jpg`.
4. Chọn **Lên lịch** và nhập ngày giờ. TikTok chỉ cho hẹn trước khoảng **10 ngày**, nên mỗi tuần hẹn giờ cho 7 video tiếp theo là vừa.

### Facebook Reels (Meta Business Suite)
1. Vào business.facebook.com, chọn **Tạo thước phim (Reel)**, rồi tải lên `film_9x16.mp4`.
2. Dán chú thích (dùng chung cột với TikTok), rồi chọn **Lên lịch** và nhập ngày giờ.
3. Nếu Trang đã liên kết với Instagram, có thể đăng cùng lúc lên Instagram Reels.

## Lưu ý
- Xem lại video trước khi hẹn giờ, nhất là 6 bài viết khi không có dữ liệu SGK dạng JSON: Lớp 4 Bài 12, Lớp 5 Bài 8–9, Lớp 8 Bài 8–10.
- Tiêu đề Shorts đã kèm sẵn `#Shorts` và dài không quá 100 ký tự.
- Hashtag gồm lớp, sách, môn và chủ đề (#excel, #scratch, #word…). Muốn thêm hashtag của trường thì sửa danh sách `TOPIC_TAGS` hoặc `tags` trong `dang_bai.py`.

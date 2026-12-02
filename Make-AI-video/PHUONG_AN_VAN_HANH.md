# Phương án vận hành làm video (12/2026)

## Bộ công cụ và vai trò

| Công cụ / skill | Dùng khi nào | Ghi chú |
|---|---|---|
| `video-bai-hoc-tin-hoc` | Viết `lesson.json` cho bài mới: đọc mục tiêu KHBD (`engine\khbd.py`), kịch bản 6–7 cảnh, `at`, phiên âm | Nguồn dữ liệu chung, không đổi |
| `tin-hoc-cartoon` | **Sản xuất chính**: biến `lesson.json` → phim hoạt hình 9:16 + 16:9 (thầy giáo chibi, robot, mèo Scratch) | `Tin_hoc\run_cartoon_batch.py voice / scaffold / render` |
| `lemo-opuscar` | Phim sáng tạo ngoài chương trình học (TVC Rikkei Edu, kênh "Vì sao?", phim ngắn) với 99 phong cách | Không dùng cho loạt bài SGK: tốn công đạo diễn mỗi phim |
| `vietnamese-video-generator` + VieNeu | Giọng clone mặc định `ref_tu-nhien.wav` cho mọi video tiếng Việt | Giọng đã cache theo hash, sửa hình không tạo lại giọng |
| `ponytail` / `ponytail-review` | Mọi lần sửa engine/skill: sửa ít nhất mà trọn vẹn, có bước tự kiểm | |
| CodeGraph | Dò code trong `D:\UNIGO` (đã lập chỉ mục) trước khi grep | `D:\AI` chưa lập chỉ mục — chỉ cần nếu engine lớn thêm |
| `context-optimization` | Phiên dài (render cả loạt): đọc kết quả qua ảnh tile/grep log, không dán log đầy đủ | |
| freellmapi | **Chưa cần cho video.** Hữu ích nếu muốn chạy agent phụ (Hermes, local-ai-agent) bằng model miễn phí để viết nháp kịch bản | Cần bạn tự đăng ký API key các nhà cung cấp; `Repos\freellmapi` hiện chưa được git `D:\AI` theo dõi — tôi chưa commit vì chưa rõ bạn muốn thêm kiểu nào (như các repo khác trong `Repos\`) |

## Quy trình đề xuất cho một bài mới
1. `python engine\khbd.py <lớp> <bài>` → viết `Tin_hoc\Lop_X\Bai_NN_...\lesson.json` (skill `video-bai-hoc-tin-hoc`).
2. `cd Tin_hoc; python check_lesson.py Lop_X/Bai_NN_...` — kiểm tra mốc `at`, icon, cảnh tên bài, quiz đếm ngược, lời kêu gọi đăng ký.
3. `python run_cartoon_batch.py build --lesson Lop_X/Bai_NN_...` (giọng → dựng → render, ghi đè phim cũ). Nhiều bài: ghi vào `_queue.txt` rồi `bash queue_worker.sh` (2 luồng song song được).
4. Xem lại `film_9x16.mp4` (bản chính để đăng Shorts/TikTok), `film_16x9.mp4` để chiếu trên lớp.
5. `python engine\index.py` cập nhật mục lục `Tin_hoc\README.md`.

## Khi sửa bộ dựng chung
Sửa trong `D:\AI\Skills\antigravity-skills\skills\tin-hoc-cartoon\scripts\` (liên kết với bản Gemini), chép sang `~\.claude\skills\tin-hoc-cartoon\`, rồi `build` lại các bài cần thiết. Toàn bộ 89 bài ≈ 3 giờ với 2 luồng.

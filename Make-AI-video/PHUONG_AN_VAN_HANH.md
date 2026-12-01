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
2. Kiểm tra icon: mọi `icon` phải có trong `cartoon_props.js` (thiếu thì vẽ thêm; `warning` = nguy hiểm, `traffic` = đèn giao thông, `eye` = mắt).
3. `cd Tin_hoc; python run_cartoon_batch.py voice --lesson Lop_X/Bai_NN_...` → `scaffold` → xem ảnh tĩnh → `render`.
4. Xem lại `film_9x16.mp4` (bản chính để đăng Shorts/TikTok), `film_16x9.mp4` để chiếu trên lớp.
5. `python engine\index.py` cập nhật mục lục `Tin_hoc\README.md`.

## Khi sửa bộ dựng chung
Sửa trong `D:\AI\Skills\antigravity-skills\skills\tin-hoc-cartoon\scripts\` (liên kết với bản Gemini), chép sang `~\.claude\skills\tin-hoc-cartoon\`, rồi `scaffold` + đặt `verified: pending` cho các bài cần render lại. Toàn bộ 87 bài ≈ 1,5 giờ.

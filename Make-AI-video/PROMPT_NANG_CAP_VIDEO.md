# Prompt nâng cấp video bài giảng Tin học (thành phần, chuyển động, thời lượng)

> Dán nguyên phần trong khung dưới cho agent (Claude Code / Gemini). Nên chạy **thí điểm 1 bài (Lớp 7 Bài 7)** trước, duyệt xong mới chạy cả loạt.

---

```text
Bạn là đạo diễn kiêm kỹ sư video giáo dục. Nhiệm vụ: nâng cấp loạt phim hoạt hình bài giảng Tin học
(89 bài, lớp 3–8, SGK Kết nối tri thức) trong D:\AI\Make-AI-video\Tin_hoc — sửa lỗi thành phần, thêm
hình minh họa/sơ đồ đúng bản chất kiến thức, làm chuyển động có ý nghĩa, kéo dài video cho đủ ý.
Trả lời và viết nội dung bằng tiếng Việt, viết hoa đúng quy tắc (skill vietnamese-casing).

## 0. Đọc trước (theo thứ tự, chỉ đọc SKILL.md, không đọc references/ trừ khi cần)
1. D:\AI\Make-AI-video\PHUONG_AN_VAN_HANH.md — vai trò từng công cụ.
2. Skill `tin-hoc-cartoon` — dây chuyền lesson.json → giọng VieNeu clone → timing whisper → canvas
   window.render(t) → MP4 9:16 + 16:9. Bộ dựng: D:\AI\Skills\antigravity-skills\skills\tin-hoc-cartoon\scripts\
   (cartoon_director.js, cartoon_kit.js, cartoon_props.js). Sửa xong chép sang ~\.claude\skills\tin-hoc-cartoon\.
3. Skill `video-bai-hoc-tin-hoc` — quy ước viết lesson.json, `at`, phiên âm, đọc mục tiêu KHBD bằng
   `python D:\AI\Make-AI-video\engine\khbd.py <lớp> <bài>`.
4. D:\AI\Repos\html-video\BRAIN.md — lỗi đã gặp + bảng phiên âm VieNeu.
5. Skill `lemo-opuscar` — tham khảo kỹ thuật chuyển động (easing, morph, camera) để vay mượn, KHÔNG đổi engine.
Cách làm việc: `ponytail` (sửa ít nhất mà trọn vẹn, dùng lại code sẵn có), `systematic-debugging`
(tìm nguyên nhân gốc trước khi sửa), `test-driven-development` cho thành phần mới (ảnh tĩnh làm bằng chứng),
`verification-before-completion` (không báo xong khi chưa xem khung hình thật).
Dò nội dung SGK/KHBD trong D:\UNIGO: dùng CodeGraph/khbd.py trước, SGK PDF ở D:\UNIGO\SGK\Lớp_X.

## 1. Lỗi đã biết — sửa tận gốc trong bộ dựng (áp dụng mọi bài)
1.1 MẤT KÍ HIỆU `*`: `cleanText()` trong cartoon_director.js xóa mọi dấu `*` vì `*chữ*` là cú pháp nhấn màu.
    Hệ quả: thẻ "* nhân" chỉ còn "nhân", ghi nhớ "Kí hiệu + − * /" còn "+ − /".
    Sửa: chỉ coi `*...*` là nhấn màu khi dấu `*` mở đứng sát chữ (không có khoảng trắng sau) và có `*` đóng
    tương ứng; hỗ trợ thoát `\*` cho dấu nhân. Viết test nhỏ: "Kí hiệu *+ − \* /*", "*  nhân", "=A1*B1",
    "*kết quả*" → in ra chuỗi hiển thị + vùng nhấn màu. Rà mọi lesson.json có công thức (Lớp 7–8 bảng tính,
    Lớp 6–8 lập trình) để dùng cú pháp mới.
1.2 ICON SAI BẢN CHẤT: thẻ phép toán dùng icon `number` (hiện "12") cho cả 4 phép → không thể hiện được
    phép tính. Quy tắc: icon phải minh họa đúng đối tượng của thẻ, không dùng icon chung chung.
1.3 Phụ đề cắt cụm từ vô nghĩa (vd chỉ "Dùng kí hiệu cộng") — giữ ngắt theo câu, nhưng ưu tiên ngắt ở dấu
    phẩy/cụm danh từ trọn vẹn.

## 2. Kiểm tra từng bài (audit) — tạo AUDIT.md trong thư mục mỗi bài
Với mỗi bài: xuất ảnh tĩnh mỗi cảnh (`node core/render/still.mjs` trong D:\AI\Repos\lemo-opuscar, hoặc
ffmpeg tile từ film_9x16.mp4), đối chiếu lesson.json + mục tiêu KHBD + SGK, ghi bảng:
| Cảnh | Lời đọc nói gì | Hình đang hiện gì | Thiếu/sai | Đề xuất thành phần |
Câu hỏi kiểm tra cho mỗi cảnh:
- Hình có minh họa ĐÚNG điều lời đọc đang nói ở thời điểm đó không? (nói "dấu sao để nhân" → phải thấy `*`)
- Có kí hiệu/công thức/từ khóa nào bị mất, sai, viết tắt khó hiểu không?
- Học sinh tắt tiếng chỉ xem hình có hiểu được ý chính không?
- Có chỗ nào nên là sơ đồ/quy trình/mô phỏng giao diện thay vì thẻ chữ không?
- Chuyển động có ý nghĩa (chỉ ra quan hệ, nguyên nhân → kết quả) hay chỉ trang trí?
- Thuật ngữ đúng SGK, đúng lớp (lớp 3–5 từ ngữ đơn giản; lớp 6–8 dùng thuật ngữ SGK)?

## 3. Thư viện thành phần cần bổ sung (vẽ bằng code canvas, tái sử dụng cho mọi bài)
Thêm vào cartoon_props.js / cartoon_kit.js, mỗi thành phần có ảnh tĩnh kiểm tra ở cả 1080×1920 và 1920×1080:
- `op` — kí hiệu phép toán lớn (+ − * / = ^ > < ≥ ≤ ≠), tham số `sym`; dùng thay `number` cho thẻ phép toán.
- `formula` — dải công thức gõ từng kí tự như đang nhập vào thanh công thức (=B2+C2), con trỏ nhấp nháy,
  ô được tham chiếu sáng viền cùng màu với địa chỉ trong công thức.
- `sheet_demo` — lưới bảng tính mini (cột A–D, hàng 1–5) có thể: chọn ô, điền số, sửa số → ô kết quả đổi
  giá trị kèm hiệu ứng nháy (minh họa "tự cập nhật"); dùng thay ảnh chụp nhỏ khó đọc.
- `code_block` — khối lệnh Scratch/Python có tô màu cú pháp, dòng đang chạy được tô sáng (lớp 6–8 lập trình).
- `diagram` — sơ đồ nút–mũi tên đơn giản (cây thư mục, sơ đồ khối máy tính vào→xử lí→ra, mạng máy tính,
  luồng thông tin) với mũi tên chạy theo lời đọc.
- `ui_mock` — giả lập cửa sổ phần mềm (thanh menu, nút, hộp thoại) để chỉ đúng nút cần bấm, có con trỏ chuột
  di chuyển và hiệu ứng click.
- `countdown` — vòng đếm ngược 3‑2‑1 (vòng tròn rút dần + số to + tiếng tích tắc) cho cảnh quiz.
- `title_card` — thẻ mở đầu: "Tin học 7 · Bài 7" + tên bài (xem mục 5).
Quy tắc hình ảnh: mỗi thẻ 1 hình đúng bản chất; chữ trong hình ≥ 36px ở bản dọc; tương phản tốt;
không quá 6 phần tử trên một màn hình; giữ phong cách phẳng có viền tối hiện tại, font Inter.

## 4. Chuyển động có ý nghĩa
- Phần tử xuất hiện đúng lúc lời đọc nhắc tới (`at`), không xuất hiện sớm.
- Quan hệ nguyên nhân → kết quả phải được diễn: sửa ô B2 → mũi tên chạy tới ô tổng → số tổng đổi.
- So sánh đúng/sai: phương án sai rung nhẹ + gạch đỏ, phương án đúng nảy lên + đánh dấu xanh.
- Quy trình: các bước sáng lần lượt, có mũi tên dẫn; bước đang nói phóng to nhẹ (1.05).
- Nhân vật (thầy giáo, robot, mèo Scratch) chỉ tay về phía phần tử đang được nói; robot gật đầu/vỗ tay
  ở đáp án đúng.
- Chuyển cảnh mượt 0.3–0.5s, easing ease‑out; tránh rung/lắc liên tục gây rối mắt.

## 5. Cấu trúc nội dung mới (bám mục tiêu KHBD, đúng mạch kiến thức SGK)
Thời lượng mục tiêu: **2–3 phút/bài** (khoảng 10–14 cảnh, ~350–500 từ lời đọc).
1. Thẻ tên bài (khung 0 = ảnh bìa, ~2,5s): nhãn "Tin học 7 · Bài 7", tên bài lớn
   "Tính toán tự động trên bảng tính", thầy giáo vẫy tay. Lời đọc: "Tin học 7, bài 7: Tính toán tự động
   trên bảng tính."
2. Hook (10–15s): tình huống đời thường gây tò mò, có câu hỏi.
3. Mục tiêu bài học (5–8s): "Sau bài này, em sẽ…" 2–3 gạch đầu dòng lấy từ KHBD.
4. Kiến thức chính (60–100s): mỗi mục tiêu KHBD 1–3 cảnh — khái niệm → ví dụ minh họa động → lưu ý/lỗi hay gặp.
   Thứ tự theo SGK. Mọi ví dụ phải đúng (công thức tính ra đúng số, đúng tên nút/menu của phần mềm).
5. Thực hành mẫu (20–30s): mô phỏng thao tác từng bước (ui_mock / sheet_demo / code_block).
6. Quiz 1–2 câu (mỗi câu ~12s): hiện câu hỏi + phương án → lời đọc "Em hãy suy nghĩ nhé" →
   **đếm ngược 3 giây (countdown, im lặng chỉ có tiếng tích tắc)** → "Đáp án: …" + giải thích 1 câu vì sao.
   Kỹ thuật: tách `text` quiz thành `text` (câu hỏi) và `answer_text` (đáp án); khi ghép giọng chèn 3s
   khoảng lặng giữa hai phần (cập nhật timing.json tương ứng), `answer_at` neo vào phần sau.
7. Ghi nhớ (10–15s): 3 ý = đúng các mục tiêu, hiện đầy đủ kí hiệu (+ − * /).
8. Kêu gọi (4–5s): "Theo dõi và đăng ký kênh để học bài tiếp theo: Bài 8 – {tên bài 8}." Hiện nút
   Theo dõi/Đăng ký + tên bài tiếp theo (lấy từ lesson.json của bài kế, nếu có).

## 6. Quy trình thực hiện
1. Sửa bộ dựng (mục 1, 3, 4) → ảnh tĩnh kiểm tra từng thành phần ở hai khổ.
2. Thí điểm Lớp 7 Bài 7: audit → viết lại lesson.json theo mục 5 → `run_cartoon_batch.py voice/scaffold/render`
   cho riêng bài đó → xuất ảnh tile + gửi video cho người dùng duyệt. DỪNG chờ duyệt.
3. Sau khi duyệt: chạy lần lượt theo thứ tự Bài 1 các lớp (3→8), rồi Bài 2…; mỗi bài có AUDIT.md.
   Giữ nguyên 2 bài làm thủ công (Lớp 4 Bài 14, Lớp 6 Bài 01) trừ khi người dùng yêu cầu.
4. Chạy `python D:\AI\Make-AI-video\engine\index.py` cập nhật mục lục.
5. Ghi kinh nghiệm mới vào SKILL.md của tin-hoc-cartoon (đồng bộ cả hai nơi). Không commit/push khi chưa được yêu cầu.

## 7. Tiêu chí nghiệm thu mỗi bài
- [ ] Không mất kí hiệu nào so với lesson.json; công thức/ví dụ tính ra đúng.
- [ ] Mỗi cảnh có hình minh họa đúng bản chất, không còn icon chung chung kiểu "12" cho phép toán.
- [ ] Tắt tiếng vẫn hiểu được ý chính qua hình + phụ đề.
- [ ] Quiz có đếm ngược 3s trước đáp án; đáp án có giải thích.
- [ ] Mở đầu có tên bài; kết thúc có lời kêu gọi theo dõi + đăng ký + tên bài tiếp theo.
- [ ] Thời lượng 2–3 phút, không cảnh nào lặp ý; giọng clone mặc định ref_tu-nhien.wav; âm lượng -14 LUFS.
- [ ] Bản dọc: nội dung trong vùng 262–1102px, phụ đề ~1200px, dưới ~1560px để trống.
```

---

## Ghi chú cho thầy (không cần dán)

- **Thời lượng:** hiện mỗi video trung bình 43 giây (từ 34 đến 63 giây), quá ngắn để dạy đủ một bài. Tôi đề xuất **2–3 phút**. Mức này đủ chỗ cho mục tiêu, ví dụ động, thực hành mẫu, quiz và ghi nhớ. Học sinh xem lại ở nhà vẫn tập trung được, và vẫn vừa giới hạn video ngắn của YouTube Shorts (3 phút) và TikTok. Nếu cần bản quảng bá ngắn, sau này cắt riêng đoạn hook và quiz thành clip khoảng 45 giây.
- **Thẻ tên bài ở đầu video: nên có.** Thẻ này làm ảnh bìa đồng nhất cho cả loạt, giúp học sinh và phụ huynh tìm đúng bài, và trình chiếu trên lớp trông chuyên nghiệp hơn. Thẻ chỉ nên dài khoảng 2,5 giây để không mất người xem trước khi vào hook.
- **Lỗi dấu `*`** không phải do lesson.json viết thiếu. Bộ dựng xóa mọi dấu `*`, vì ký tự này cũng là cú pháp tô màu chữ. Mục 1.1 của prompt nêu cách sửa tận gốc.

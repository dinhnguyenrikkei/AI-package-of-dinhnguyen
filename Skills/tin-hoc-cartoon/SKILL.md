---
name: tin-hoc-cartoon
description: Produce smooth, cartoon-style Vietnamese educational videos for Tin học (Grades 3–8) using Lemo-Opuscar's deterministic frame-by-frame engine (`window.render(t)`), VieNeu-TTS cloned voice + Whisper word sync, and reusable pure-code cartoon & real-UI primitives. Supports both 16:9 (1920×1080) and 9:16 (1080×1920) from one codebase. Use when upgrading `D:\AI\Make-AI-video\Tin_hoc` lessons or creating new animated Vietnamese IT/coding/software lessons.
---

# Tin Học Cartoon Video (Lemo-Opuscar + VieNeu-TTS)

Tạo video Tin học hoạt hình mượt mà, hình ảnh chính xác tuyệt đối, tiết kiệm token bằng cách dùng lại `scripts/cartoon_kit.js`, `scripts/mix_tin_hoc.py` và giọng clone có sẵn.

**Đường dẫn cố định:**
- Library root: `LIB=D:\AI\Repos\lemo-opuscar`
- Skill root: `SKILL=C:\Users\bmngu\.gemini\config\skills\tin-hoc-cartoon`
- Audio/Voice gốc (nếu cần tạo voice mới): `D:\AI\Make-AI-video\engine\audio.py`
- Giáo án & ảnh SGK gốc: `D:\UNIGO\KHBD_Tin_học\`

> **Quy tắc tiết kiệm token:** KHÔNG đọc lại `lemo-opuscar/README.md`, `DIRECTOR.md`, `TECHNIQUE.md` hay `styles/README.md` mỗi lần làm bài. Chỉ đọc file này + [style-guide.md](references/style-guide.md) (khi cần tra bảng màu/UI) + `lesson.json` của bài đang làm.

---

## Quy trình 5 bước

### Bước 1: Chuẩn bị dự án & Tài nguyên
1. Tạo thư mục dự án (ví dụ `films/<slug>/` hoặc `<lesson_dir>/cartoon/`).
2. Copy `SKILL/assets/fonts/` → `<project>/fonts/` (chứa `Be Vietnam Pro` + `Barlow Condensed` offline).
3. Copy `SKILL/scripts/cartoon_kit.js` → `<project>/cartoon_kit.js` và `SKILL/scripts/mix_tin_hoc.py` → `<project>/mix.py`.
4. **Kiểm tra Voice & Timing (`timing.json`):**
   - Nếu bài lấy từ `D:\AI\Make-AI-video\Tin_hoc\<Lop>\<Bai>\` và **giữ nguyên lời thoại**: copy `timing.json` và `assets/scene_*.mp3` vào `<project>/assets/` — **không cần chạy lại TTS**.
   - Nếu viết lời thoại mới: dùng `D:\AI\Make-AI-video\engine\audio.py` (VieNeu-TTS v3 `ref_tu-nhien.wav` + `faster-whisper`) để sinh `assets/scene_*.mp3` và `timing.json`. Luôn phiên âm từ tiếng Anh/viết tắt sang chữ thường theo `D:\AI\Repos\html-video\BRAIN.md`.
5. **Đối chiếu tính chính xác học thuật:** Nếu bài có thao tác phần mềm (Scratch, Word, Excel, Paint, File Explorer) hoặc phần cứng, kiểm tra tên nút/nhãn tiếng Việt chuẩn từ giáo án `D:\UNIGO\KHBD_Tin_học\` (ưu tiên vẽ lại bằng Canvas/SVG sắc nét theo đúng màu & nhãn SGK).

### Bước 2: Viết kịch bản cảnh động (`film.js` + `index.html`)
1. `index.html` nạp `fonts/fonts.css`, dựng `<canvas id="c">` tự co giãn theo `window.innerWidth` × `window.innerHeight` (để 1 code chạy được cả `1920×1080` lẫn `1080×1920`).
2. `film.js` import `/core/lib.js` và `./cartoon_kit.js`, xuất đúng 5 biến/hàm theo chuẩn Lemo-Opuscar:
   - `window.DUR`: tổng thời lượng từ `timing.json` (`total`).
   - `window.EV`: mảng sự kiện foley `[{ t, type: 'pop'|'snap'|'click'|'whoosh'|'ding'|'boing'|'buzz' }]`.
   - `window.TEXTS(t)`: trả về tất cả chữ đang hiện ở giây `t` để `readcheck.mjs` kiểm tra thời gian đọc.
   - `window.render(t)`: hàm thuần (deterministic — **cấm** `Math.random()`, `Date.now()`, biến trạng thái giữa các frame).
   - `window.READY = true` sau khi `document.fonts.ready` và `timing.json` tải xong.
3. **Nguyên tắc hoạt hình mượt & chính xác:**
   - **Không dùng icon chung chung thay thế vật thể thật.** Đèn giao thông phải vẽ đèn 3 màu phát sáng; Scratch phải vẽ khối lệnh có mấu ghép khớp nhau & đúng màu chuẩn; Word/Excel phải vẽ đúng thanh công cụ & con trỏ/ô tính.
   - **Dàn nhân vật chuẩn (`cartoon_kit.js`):**
     - **Thầy giáo Tin học chibi (`drawTeacher`)**: nhân vật chính dẫn chuyện mọi bài (tóc đen rẽ ngôi, kính vuông đen, má hồng, áo sơ mi navy, tay cầm thước kẻ gỗ có vạch chia, miệng nhép theo giọng clone, tay chỉ bảng/vẫy).
     - **Robot phụ giảng (`drawRobotHelper`, `drawRobotRover`)**: xuất hiện hỗ trợ thầy giáo minh họa ở các bài về dữ liệu, phần cứng, cảm biến, mạch, thuật toán, hoặc bảng tổng kết/thử tài.
     - **Chú Mèo Scratch đặc trưng (`drawScratchCat`)**: **Bắt buộc kết hợp cùng Thầy giáo** trong mọi bài lập trình trực quan Scratch (thầy giáo đứng giảng bên ngoài, chú mèo cam mũi tam giác mõm trắng đuôi chóp trắng chạy/xoay/nói trực tiếp trên Sân khấu Scratch).
   - **Chuyển động có lực:** mọi cảnh xuất hiện dùng `spring` / `back`, hành động kéo thả có anticipation → di chuyển mượt (`eio`) → bật nhẹ khi khớp (`snap` SFX + vòng sáng).
   - **Chính tả tiếng Việt:** tuân thủ Sentence case (`vietnamese-casing`), tuyệt đối không dùng Title Case kiểu tiếng Anh cho câu tiếng Việt.

### Bước 3: Kiểm tra chất lượng trực quan & thời lượng đọc (Bắt buộc)
Chạy từ `D:\AI\Repos\lemo-opuscar` (bằng Git Bash hoặc PowerShell gọi `node`):
```sh
node core/render/events.mjs "<project>"
node core/render/readcheck.mjs "<project>"
node core/render/still.mjs "<project>" --range 1:35:3 --out "<project>/stills_16x9"
.venv/Scripts/python.exe core/render/sheet.py "<project>/sheet_16x9.jpg" "<project>"/stills_16x9/t_*.jpg --cols 4 --w 480
```
- Nếu hỗ trợ bản dọc, chạy thêm kiểm tra khung `1080x1920`:
```sh
node core/render/still.mjs "<project>" --size 1080x1920 --range 1:35:3 --out "<project>/stills_9x16"
.venv/Scripts/python.exe core/render/sheet.py "<project>/sheet_9x16.jpg" "<project>"/stills_9x16/t_*.jpg --cols 4 --w 360
```
- **Dùng `read_file` mở xem trực tiếp `sheet_16x9.jpg` (và `sheet_9x16.jpg`)** để xác nhận: chữ tiếng Việt đủ dấu không vỡ/chồng chéo, nhân vật không che chữ, giao diện phần mềm chuẩn xác 100%. Sửa ngay nếu có lỗi.

### Bước 4: Mix âm thanh & Render MP4 cuối
Chạy qua Git Bash (`C:\Program Files\Git\bin\bash.exe`):
```sh
cd /d/AI/Repos/lemo-opuscar
.venv/bin/python "<project>/mix.py"
# Bản 16:9 mặc định
node core/render/video.mjs "<project>" --fps 24 --workers 3 --out "<project>/out/video_16x9.mp4"
sh core/render/mux.sh "<project>/out/video_16x9.mp4" "<project>/out/mix.wav" "<project>/film_16x9.mp4" 24 0
# Bản 9:16 (khi cần)
node core/render/video.mjs "<project>" --size 1080x1920 --fps 24 --workers 3 --out "<project>/out/video_9x16.mp4"
sh core/render/mux.sh "<project>/out/video_9x16.mp4" "<project>/out/mix.wav" "<project>/film_9x16.mp4" 24 0
```
*(Truyền `grain=0` ở tham số cuối của `mux.sh` để giữ nét hoạt hình vector sắc nét, không bị nhiễu hạt.)*

---

## Chạy hàng loạt (89 bài lớp 3–8)
- `D:\AI\Make-AI-video\Tin_hoc\run_cartoon_batch.py`: `scaffold` (chép `cartoon_*.js` từ skill vào từng bài + sinh `film.js` từ `lesson.json`) → `render` (cả 16:9 và 9:16, ~1 phút/bài). Bài đã `verified` sẽ bỏ qua; sửa skill xong muốn render lại thì đặt `verified: pending` trong `BATCH_STATE.json`.
- Hai bài làm tay (`BESPOKE_KEEP`: Lớp 4 Bài 14, Lớp 6 Bài 1) có `film.js` riêng — scaffold không ghi đè.
- Mục lục: `python D:\AI\Make-AI-video\engine\index.py` → `Tin_hoc\README.md`.

## Kinh nghiệm đã rút ra (2026-12)
- **9:16 là bản chính** (xem trên điện thoại): chữ phải ~1,4× bản ngang (`P` trong `cartoon_director.js`): tiêu đề 62px, nhãn thẻ 46px, mô tả 34px, đáp án quiz 38px. Bố cục dọc: nội dung 262–1102px, phụ đề ~1200px, nhân vật chân ở 1530px; **dưới ~1560px để trống** cho giao diện TikTok/Shorts.
- **Khung 0 = ảnh bìa**: cảnh đầu dựng sẵn hoàn chỉnh từ t=0 (`lt + 1.2` cho cảnh 0), không để khung trống.
- **Phụ đề ngắt theo câu**: `words[i]` khớp 1:1 với token của `text` → đánh dấu `brk` khi token kết thúc bằng dấu câu; `drawCaptions` không bao giờ nối 2 câu.
- **Icon phải đúng nghĩa**: `warning` = biển tam giác "!" (nguy hiểm, virus, tác hại); đèn giao thông là icon riêng `traffic` (đèn đỏ sáng). Icon không có trong `drawProp` sẽ rơi về hình tròn vô nghĩa — trước khi render, đối chiếu danh sách icon trong `lesson.json` với các `case` trong `cartoon_props.js`.
- Soát nhanh cả loạt: trích khung từ MP4 bằng `ffmpeg -vf "fps=8/<dur>,scale=300:-1,tile=8x1"` rồi mở ảnh xem.

## Thành phần mới (12/2026, thí điểm Lớp 7 Bài 7)
- `kind: "title"` — cảnh đầu = ảnh bìa: icon + "TIN HỌC X · BÀI Y" + tên bài (~3 giây). Lời đọc: "Tin học 7, bài 7: {tên bài}."
- `kind: "sheet"` — bảng tính sống: `range` ("B3:E6"), `cells` {"C4":"25","E4":"=C4*D4"}, `steps` theo lời đọc:
  `type` (gõ công thức từng kí tự, ô tham chiếu tô màu như Excel), `edit` (sửa số → ô phụ thuộc tính lại + nháy),
  `copy` (`from`, `to`, `at`, `paste_at`; địa chỉ tự dịch theo vị trí tương đối), `select`, `mark` (`ok` true/false).
  Tính được + − * / ^ và ngoặc; lỗi cú pháp hiện "#LỖI".
- Icon `op:+`, `op:-`, `op:*`, `op:/`, `op:^`… = ô kí hiệu phép toán lớn (không dùng `number` cho phép toán).
- Quiz: `text` = câu hỏi (kết thúc "Em hãy suy nghĩ!"), `answer_text` = "Đáp án …" + giải thích. Pipeline chèn 3 giây im lặng
  có đồng hồ 3‑2‑1 và tiếng tích tắc; `timing.scenes[i].pause` = [bắt đầu, kết thúc]; đáp án không bao giờ hiện trong lúc đếm.
- Recap: `next` = "Bài 8 · {tên bài}" → khung nút ĐĂNG KÝ + bài tiếp theo hiện ở `cta_at`; lời đọc "Theo dõi và đăng ký kênh để học bài tiếp theo: …".
- Dấu nhân: `*chữ*` là nhấn màu; dấu `*` đứng lẻ ("=A1*B1", "* nhân") được giữ; trong cụm nhấn màu dùng dấu sao có gạch chéo ngược đứng trước (JSON viết hai gạch chéo ngược) để hiện dấu nhân.
- `spring(x)` của lemo chỉ nhận hệ số giảm chấn < 1: gọi `spring(x)` mặc định; `spring(x, 14, 10)` trả về NaN (hiệu ứng bị tắt ngầm).
- Bài có "bảng tính" trong tên luôn là chủ đề excel (chữ "biểu thức" từng làm nhận nhầm sang Scratch).
- Thời lượng mục tiêu 2–3 phút/bài, ~12 cảnh: tên bài → hook → mục tiêu → kiến thức theo SGK → thực hành mẫu → 2 quiz → ghi nhớ + đăng ký.
- `kind: "blocks"` — chương trình Scratch: `items` = [{`cat`: events|motion|looks|sound|control|sensing|operators|variables|pen,
  `text`: "di chuyển [10] bước" ([x] = ô giá trị trắng, {x} = ô thả xuống), `at`, `hat`?, `indent`?}]. Khối đang chạy sáng theo lời đọc;
  sân khấu nhỏ: mèo đi theo "di chuyển [n]" (nhân số lần nếu nằm trong "lặp lại [n] lần" có indent) và nói theo "nói [..]". `build: true` = ghép dần.
- Bảng tính (`sheet`): hỗ trợ SUM/AVERAGE/MIN/MAX/COUNT (bỏ qua ô chữ, ô trống), địa chỉ tuyệt đối `$F$4` (giữ nguyên khi sao chép),
  `chart: {labels: "A4:A6", values: "B4:B6", at}` = biểu đồ cột mọc lên cạnh/dưới bảng.
- Icon `op:` nhận mọi kí hiệu/chữ ngắn: `op:B` `op:I` `op:U` (định dạng chữ), `op:@`, `op:%`, `op:â`, `op:Σ`…
- Kiểm tra kịch bản trước khi tạo giọng: `python Tin_hoc\check_lesson.py Lop_X/Bai_NN_...` (mốc `at` có trong lời đọc, icon có thật, có cảnh tên bài, quiz có "Đáp án", recap có đăng ký).
- Chạy hàng loạt: thêm bài vào `Tin_hoc\_queue.txt`, chạy `bash queue_worker.sh` (2 luồng: `QUEUE=_queue2.txt QLOG=_queue_log2.txt`); mỗi bài = `run_cartoon_batch.py build` (giọng mới → dựng → render, ghi đè phim cũ). ~3,7 phút/bài/luồng.
- Phiên âm: chữ số đứng lẻ tự đọc (0–9); mọi khoá trong `pronounce` của bài đều được dùng (tên riêng, phím tắt "Ctrl+C", đuôi tệp ".docx").

---
name: lemo-opuscar
description: Direct and produce original short films, explainers, promos, music videos, documentaries, or 3D/2D animations on ANY topic completely in code using the Lemo-Opuscar 99-style studio engine (Canvas 2D, WebGL2 shaders, Three.js r170, sampled/synthesized music, procedural foley, -14 LUFS mastering). Use whenever the user asks to create a creative video, short film, animated story, product launch, explainer, or custom visual style on any topic (Vietnamese, English, or Chinese), or mentions Lemo-Opuscar / any of its 99 styles.
---

# Lemo-Opuscar — Creative Film Studio

Tạo phim ngắn hoạt hình, phim giải thích, video giới thiệu sản phẩm, MV, tài liệu, 3D/2D hoàn toàn bằng code trên mọi chủ đề, giữ trọn quyền **tự do sáng tạo đạo diễn** của Lemo-Opuscar.

- **Library root:** `LIB=D:\AI\Repos\lemo-opuscar` (đã cài sẵn `core` deps: Playwright, Three.js r170, `.venv` Python).
- **Skill root:** `SKILL=C:\Users\bmngu\.gemini\config\skills\lemo-opuscar`
- **Custom saved styles:** `~/lemo-my-styles/` (nếu tồn tại).
- **Working project:** `D:\AI\Repos\lemo-opuscar\films\<slug>\` (hoặc thư mục dự án người dùng chỉ định; **không** sửa trong `styles/` hay `core/`).

---

## Creative Workflow (6 bước)

### 1. Brief & Chọn Style (Hỏi 1 lần nếu thiếu)
- Xem danh mục 99 style tại [references/style-catalog.md](references/style-catalog.md) (15 nhóm: Watercolor, Impasto, Ink Wash, Ukiyo-e, Whiteboard, Blueprint, Teardown, Mid-century Toon, 80s Cel Anime, Game Show, Pixel RPG, Dark Tech Keynote, Mascot Screencast, Brick Toy, Paper Pop-up, LiDAR, Data Storytelling...).
- Nếu người dùng chưa chọn style: gợi ý **2–3 style hợp chủ đề nhất** (kèm giải thích ngắn lý do) hoặc đề xuất tạo style riêng theo `$LIB/MY-STYLES.md`.
- Xác nhận nhanh trong 1 lượt hỏi những gì chưa rõ: **chủ đề/thông điệp**, **ngôn ngữ** (Việt / Anh / Trung), **thời lượng** (mặc định 30–60s), **tỷ lệ khung hình** (`1920×1080` mặc định, hoặc `1080×1920` dọc), **tư liệu riêng** (giọng thu, nhạc, ảnh, logo), **có cần duyệt storyboard trước không** (mặc định: không).
- *(3 style đánh dấu `✦` là `text-flash-cuts`, `comic-history`, `manga-panels` cần image-gen ngoài; 96 style còn lại vẽ 100% bằng code.)*

### 2. Đạo diễn & Viết `TREATMENT.md` (Trước khi xem demo)
- Đọc `$LIB/styles/<slug>/STYLE.md` để nắm luật bất biến của style (chất liệu, màu sắc, kiểu chữ, chuyển động, camera, bảng âm thanh). Tham khảo thêm `$LIB/DIRECTOR.md` khi cần chiều sâu đạo diễn.
- Viết `<project>/TREATMENT.md` với: **3 phương án cấu trúc** & lựa chọn tối ưu, **logline & cung cảm xúc** (hook trong 3s đầu, cao trào bằng native move của style, kết đọng), **shot list** (≥ 4 kiểu chuyển động camera), **beat sheet**, **cue map** theo nhịp nhạc, **sound design table** (ambience + foley + music + ít nhất 2 khoảng lặng đắt giá).
- *Sau khi có `TREATMENT.md`*, có thể đọc `$LIB/styles/<slug>/DEMO.md` và code trong `demo/` để học kỹ thuật (brush engine, WebGL shader, character rig, nhạc) — tuyệt đối không chép cốt truyện của demo.

### 3. Voice & Typography (Theo ngôn ngữ của phim)
- **Tiếng Việt:**
  - Dùng `python SKILL/scripts/vn_voice.py <project>/lines.json <project>/voices` (dùng **VieNeu-TTS v3** clone giọng `ref_tu-nhien.wav` mặc định, hoặc `ref_ke-chuyen.wav` / `ref_soi-noi.wav` / `ref_tvc.wav` + `faster-whisper` align mốc từng từ → sinh `<id>.wav`, `dur.json`, `words.json`). Nhớ viết thường và phiên âm từ viết tắt/tiếng Anh trong trường `say` (xem `D:\AI\Repos\html-video\BRAIN.md`).
  - Tải font tiếng Việt (`subset=vietnamese`) về `<project>/fonts/` qua `python SKILL/scripts/fetch_vn_fonts.py "<Font1|Font2>" <project>/fonts` (ví dụ `Lora`, `Playfair Display`, `Be Vietnam Pro`, `Barlow Condensed`, `Patrick Hand`, `JetBrains Mono` tùy style). Tuân thủ `vietnamese-casing` (không Title Case tùy tiện).
- **Tiếng Anh:** `$LIB/.venv/Scripts/python.exe $LIB/core/tts/tts.py` (Kokoro) + `asr_check.py`. *(Nếu chưa cài `deps voice`, chạy `sh plugin/skills/lemo-opuscar/scripts/setup.sh deps voice` qua Git Bash).*
- **Tiếng Trung:** `tts_zh.py` (`edge-tts`) + `asr_check.py`.

### 4. Prove the Look (Style Frames / Model Sheet)
- Dựng `index.html` theo contract của `$LIB/core/README.md`:
  - `window.DUR`, `window.render(t)` (thuần xác định — không `Date.now()`, không `Math.random()` thiếu seed, không state nối frame), `window.READY = true`, `window.EV`, `window.TEXTS(t)`.
  - Dùng `window.innerWidth` × `window.innerHeight` để hỗ trợ mượt `--size WxH`. Reach `/core/lib.js`, `/core/three/post.js`, `/core/post/crt.js`, `/node_modules/three/...` bằng đường dẫn tuyệt đối bắt đầu bằng `/`.
- Render 2–3 style frame thật bằng `node core/render/still.mjs "<project>" ...` và mở ảnh kiểm tra bằng `read_file` đối chiếu với `STYLE.md` trước khi code full phim. (Nếu người dùng yêu cầu duyệt storyboard, render sheet 6–9 cảnh và **dừng chờ duyệt**.)

### 5. Sản xuất Hình ảnh + Âm thanh (`timeline` làm nguồn chuẩn duy nhất)
- **Hình ảnh:** Tự do sáng tạo bằng Canvas 2D, WebGL2, hoặc Three.js r170 (`core/lib.js` có `spring`, `back`, `track`, `monotone`, `vnoise`, `mulberry`). Hoạt cảnh nhân vật trên twos (12fps) nếu style yêu cầu, camera mượt 24/30fps.
- **Nhạc & Foley (`mix.py`):** Dùng `core/audio/sfx.py` cho foley khớp chính xác `window.EV`, kết hợp `core/audio/sampler.py` (nhạc cụ thật) / `pluck.py` / hoặc tổng hợp numpy phù hợp sound palette của `STYLE.md`. Tránh piano+strings sáo mòn trừ khi hợp style. Duck nhạc dưới giọng nói, tạo L-cut / J-cut và khoảng lặng trước cao trào.

### 6. Review & Xuất bản
Chạy từ `LIB` (`D:\AI\Repos\lemo-opuscar`), kiểm tra đầy đủ trước khi giao:
```sh
node core/render/events.mjs "<project>"
node core/render/readcheck.mjs "<project>"
node core/render/still.mjs "<project>" --range 0:<dur>:2 --out "<project>/stills"
.venv/bin/python core/render/sheet.py "<project>/sheet.jpg" "<project>"/stills/t_*.jpg --cols 4 --w 480
```
- **Bắt buộc mở `sheet.jpg` xem bằng `read_file`** (và strip 0.2s ở các động tác chính nếu có nhân vật), kiểm tra 1 vòng rồi sửa dứt điểm nếu có lỗi dấu tiếng Việt, lỗi che chữ, lỗi khớp tay/đạo cụ hay khung đen.
- Render & Master (`mux.sh` 2-pass `-14 LUFS`):
```sh
.venv/bin/python "<project>/mix.py"
node core/render/video.mjs "<project>" --fps 24 --workers 3 --out "<project>/out/video.mp4"
sh core/render/mux.sh "<project>/out/video.mp4" "<project>/out/mix.wav" "<project>/<name>.mp4" 24 <grain>
```
*(Đặt `grain=0` cho vector/pixel sắc nét, `1..3` cho phim giấy/cổ điển.)*
- Kiểm tra final MP4 (`ffmpeg -af ebur128` + `blackdetect`), xuất `.srt` (`core/render/srt.py` — đặt tên `subtitles_<lang>.srt` nếu phụ đề đã burn vào hình), lưu `poster.jpg`, `TREATMENT.md`, `CREDITS`, `build.sh`.

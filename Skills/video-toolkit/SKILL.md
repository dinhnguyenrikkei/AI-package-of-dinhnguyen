---
name: video-toolkit
description: Read first for ANY video task on this machine (make, edit, cut, caption, add sound, compress, check, render a short/reel/explainer, Vietnamese "làm video", "dựng video", "video #N", kênh Nguyên học AI, Tin học). Picks which installed tool does which job - Lemo-Opuscar house style, HyperFrames, html-video, ffmpeg-skill, Earshot, Motion Skills - so they are not mixed up. Overrides the "HyperFrames is the default" note in the hyperframes skill for the channel's own videos.
---

# Video toolkit: công cụ nào cho việc nào

Bộ công cụ nằm trong `D:\AI` (repo AI-package-of-dinhnguyen). Cài bằng
`scripts\install-video-tools.ps1`; hướng dẫn cho người: `VIDEO_TOOLKIT.md`.

## 1. Chọn engine dựng hình (chọn MỘT)

| Tình huống | Dùng | Ghi chú |
|---|---|---|
| Video kênh **Nguyên học AI** từ **#9** trở đi (mẹo AI, dọc 9:16, phong cách "Màn hình sống") | **Lemo-Opuscar** `living-screencast` (đọc `styles/living-screencast/STYLE.md`), chép từ dự án mẫu `D:\Video_AI\nhai-style-screencast` (hoặc số mới nhất) | Bắt buộc từ 18/12/2026. Không đổi sang HyperFrames/Remotion. 1080×1920, 30 fps. Giao diện vẽ lại bằng HTML; linh vật là robot pixel màu cam của kênh (KHÔNG dùng Clawd của Anthropic trong bản demo); con trỏ là người dùng, không có bàn tay; giao diện chat chung chung, không giả thương hiệu ChatGPT/Gemini. Quy trình: giọng (VieNeu + `voice/cues.json`) → `index.html` (`render(t)`, `DUR`, `EV`, `READY`) → `node core/render/events.mjs` → `sh tools/render_chunks.sh` → `mix.py` → `sh tools/finish.sh`. Chú ý phụ đề không đè lên cửa sổ đang trượt vào |
| Video kênh Nguyên học AI **#1–#8** (sửa lại bản cũ) | Lemo-Opuscar `ipad-sketch`, dự án `D:\Video_AI\nhai-0N-*` | Chỉ dùng khi sửa video cũ |
| Bài giảng **Tin học** khối 3–8 dạng hoạt hình | Skill `tin-hoc-cartoon` (cũng chạy Lemo-Opuscar) | |
| Video từ HTML có giọng Việt, khi người dùng nói "html-video" | `Repos/html-video` (đọc `BRAIN.md`) | TTS VieNeu/edge-tts |
| Mọi video khác: promo, slideshow, giải thích chung, phụ đề động, website → video, video sản phẩm | **HyperFrames** (skill `hyperframes`, rồi skill con mà nó trỏ tới) | Mặc định cho việc không thuộc hai dòng trên |
| Người dùng yêu cầu rõ **Remotion** | skill `remotion-video` (Motion Skills) | Còn lại ưu tiên HyperFrames |
| Biểu đồ / số liệu chuyển động chính xác | skill `chart-animation` hoặc `animated-infographic` (Motion Skills); có thể xuất ra rồi ghép vào video chính | |
| Lower third trong suốt, overlay cho stream | skill `lower-thirds` | |

Không trộn hai engine trong cùng một cảnh. Muốn ghép, render riêng từng phần ra MP4 rồi ghép bằng ffmpeg-skill.

## 2. Công cụ phụ trợ (dùng kèm engine nào cũng được)

**ffmpeg-skill** (`~/.claude/skills/ffmpeg-skill`, chạy ffmpeg tại máy, không cần khoá):
- Gọi `python ~/.claude/skills/ffmpeg-skill/scripts/<tên>.py --help` (trên Windows dùng `python`, không phải `python3`). Mỗi bước tự kiểm tra đầu ra; đọc kết quả kiểm tra, đừng bỏ qua.
- **Kiểm tra trước khi đăng (bắt buộc với video kênh):**
  `python .../check.py --platform tiktok --lufs -14 --max-mb 10 video.mp4`
  Bảng PASS/WARN/FAIL gồm khung hình, fps, codec, pixel format, màu, dung lượng, LUFS, true peak. Riêng dòng "file size" FAIL với bản gốc là bình thường, vì bản gốc chỉ dùng cho TikTok. Phải kiểm tra lại bản `_up`.
- **Bản tải lên dưới 10 MB** (cho file_upload của Chrome, YouTube, Facebook):
  `python .../export.py --preset tiktok --max-mb 9.5 -o x_up.mp4 x.mp4`
  Lưu ý: preset này đổi sang 30 fps. Đừng thêm `--no-normalize`: nếu bỏ bước chuẩn hoá, AAC 128k đẩy true peak lên −0,6 dB và check.py báo FAIL. Muốn giữ 24 fps thì dùng lệnh x264 2-pass cũ, nhưng phải thêm `-pix_fmt yuv420p` và gắn nhãn màu bt709.
- Cắt, ghép, đổi tỉ lệ khung, tốc độ, cắt khoảng lặng (`silence.py`), phụ đề (`caption.py`), chuẩn hoá âm thanh (`loudness.py`), đóng khung hình (`freeze.py`, `grid.py`) để soát.
- Với pipeline kênh, giữ nguyên `finish.sh`. Chỉ dùng ffmpeg-skill để kiểm tra file cuối và làm bản `_up`.
- Ngày 17/12/2026 đã sửa `finish.sh` của mọi dự án nhai-*: bước mux nay chạy `LEMO_COLOR=bt709 sh core/render/mux.sh ...` để xuất `yuv420p` với nhãn màu bt709. Trước đó file ra `yuvj420p`, và check.py báo FAIL pixel format. Dự án mới chép từ dự án cũ phải giữ `LEMO_COLOR=bt709`.

**Earshot** (lệnh `earshot`, venv `~/.venvs/earshot`, không cần khoá):
- Hiệu ứng âm thanh mới mà `mix.py` chưa có: whoosh, tap, pop, tiếng giấy, bút, chuông thông báo, ambience…
- Ví dụ: `earshot make "a paper swipe, 300 ms" -o sfx/swipe.wav`, `earshot make "a kalimba note in E" -o sfx/k.wav`. Viết yêu cầu bằng tiếng Anh. Dòng đầu của kết quả cho biết âm đã chọn, độ dài, LUFS và các lựa chọn khác (`--sound ID`).
- Earshot có thể đoán nhầm. Ví dụ "a page of a book being turned" từng ra `back/turn`, trong khi âm đúng là `paper/page`. Luôn đọc dòng `also`; khi biết đúng ID thì chạy lại với `--sound family/name`.
- Cách trộn vào `mix.py`: đọc wav, `resample_poly` về `SR`, chuẩn hoá, rồi `add(fol, x, t, gain≈0.2, pan)` trước phần narration. Xem mẫu ở `D:\Video_AI\nhai-test-toolkit\mix.py`.
- Âm thanh do Earshot tạo là của mình, dùng được trên kênh. Đặt file vào thư mục dự án rồi trộn trong `mix.py`; giữ mục tiêu −14 LUFS.
- `earshot llm` gửi âm thanh lên Gemini: KHÔNG dùng trừ khi người dùng cho phép và tự đặt khoá.
- Không cài skill `real-sound`: skill đó cần bộ thu âm có bản quyền mà máy không có.

**Motion Skills** (iArt, chỉ phần skill mã nguồn mở):
- `animation-principles`, `motion-art-direction`: đọc khi chỉnh nhịp chuyển động, easing, độ dừng của camera trong `page.js`.
- `explainer-video`: tham khảo cách dựng kịch bản và storyboard cho video giải thích.
- KHÔNG dùng iArt MCP hay app.iart.ai: đó là dịch vụ trả phí và cần khoá API.

## 3. Quy tắc chung

- Kênh Nguyên học AI vẫn phải qua chuẩn chất lượng: hook mạnh ở t=0, nội dung cụ thể, phụ đề Be Vietnam Pro, một lời kêu gọi hành động, chấm bằng taste-skill.
- Không thêm nhạc có bản quyền. Âm thanh chỉ lấy từ synth trong `mix.py`, Earshot, hoặc file người dùng đưa.
- Công cụ cần khoá API hoặc trả phí: hỏi người dùng trước. AutoClip (`zhouxiaoka/autoclip`) chưa được duyệt; chỉ dùng khi người dùng đồng ý.

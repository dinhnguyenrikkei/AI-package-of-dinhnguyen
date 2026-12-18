# Bộ công cụ dựng video: cài đặt và cách dùng

Cập nhật 17/12/2026. Tài liệu này dành cho người. Agent đọc skill `Skills/video-toolkit/SKILL.md`, được cài vào `~/.claude/skills/video-toolkit`.

## 1. Có gì trong bộ

| Công cụ | Nằm ở | Làm gì | Khoá API / phí |
|---|---|---|---|
| **Lemo-Opuscar** (đã có từ trước) | `Repos/lemo-opuscar`, `Skills/lemo-opuscar` | Engine vẽ của kênh Nguyên học AI (từ video #9: phong cách `living-screencast` "Màn hình sống"; #1–#8: `ipad-sketch`) và video Tin học | Không |
| **HyperFrames** (đã có từ trước) | `Repos/hyperframes` | Dựng video từ HTML/CSS. Có 19 skill: slideshow, phụ đề động, video giải thích, website thành video… | Không |
| **html-video** (đã có từ trước) | `Repos/html-video` | Bản fork riêng: HTML → MP4 với giọng Việt | Không |
| **ffmpeg-skill** (mới) | `Repos/ffmpeg-skill` | 41 công cụ ffmpeg chạy tại máy: cắt, ghép, phụ đề, loudness, **kiểm tra trước khi đăng**, xuất theo nền tảng | Không |
| **Earshot** (mới) | `Repos/earshot` | Tạo hiệu ứng âm thanh từ mô tả bằng chữ (whoosh, giấy, chuông, kalimba, ambience…), không cần mô hình hay internet | Không. Riêng `earshot llm` tuỳ chọn dùng khoá Gemini; mặc định không dùng |
| **Motion Skills** (mới) | `Repos/motion-skills` | 10 skill về chuyển động: nguyên tắc easing, art direction, biểu đồ động, lower third, Remotion | Skill thì miễn phí. Dịch vụ iArt (app, MCP) trả phí và **không** dùng |
| **AutoClip** | chưa thêm | Cắt video dài (podcast, livestream) thành clip ngắn | Cần khoá LLM hoặc Ollama chạy tại máy; đang chờ duyệt |

Trùng chức năng:
- **HyperFrames** đã có từ trước.
- **Remotion:** skill `remotion-video` của Motion Skills trùng với `@remotion` sẵn có và với HyperFrames. Chỉ dùng khi được yêu cầu rõ.
- **ffmpeg-skill:** thay các lệnh ffmpeg tự viết lẻ tẻ (nén bản `_up`, đo LUFS). `finish.sh` của dự án vẫn giữ nguyên.
- **Earshot:** bổ sung cho synth tự viết trong `mix.py` (kalimba, glass), không thay thế.

## 2. Cài trên máy mới (desktop tối nay)

Yêu cầu: Git, Node 18+, Python 3.10+, FFmpeg 6.1+. Nên dùng FFmpeg ≥ 8.1.2 vì bản 8.1.1 có lỗi bảo mật CVE-2026-8461.

```powershell
winget upgrade --id Gyan.FFmpeg -e
```

Nếu chưa có `D:\AI`, clone kèm submodule:

```powershell
git clone --recursive https://github.com/dinhnguyenrikkei/AI-package-of-dinhnguyen.git D:\AI
```

Nếu đã có `D:\AI`, kéo bản mới và lấy các submodule mới:

```powershell
git -C D:\AI pull
```

```powershell
git -C D:\AI submodule update --init Repos/ffmpeg-skill Repos/motion-skills Repos/earshot Repos/hyperframes
```

Rồi chạy script cài (chạy lại bao nhiêu lần cũng được):

```powershell
powershell -ExecutionPolicy Bypass -File D:\AI\scripts\install-video-tools.ps1
```

Script làm các việc sau:
1. Cài `ffmpeg-skill` vào `~/.claude/skills/ffmpeg-skill`, rồi chạy `doctor`.
2. Chép 19 skill HyperFrames và 10 skill Motion Skills vào `~/.claude/skills/`.
3. Tạo venv riêng `~/.venvs/earshot`, cài Earshot vào đó (không đụng tới Python của VieNeu) và thêm lệnh `earshot` vào PATH.
4. Chép skill định tuyến `video-toolkit` cho Claude Code, và cho Antigravity nếu có `~/.gemini/antigravity/skills`.

Kết quả đúng:
- `doctor` của ffmpeg-skill báo `0 required missing`.
- `earshot doctor` báo `problems: []`.

Các dòng cảnh báo `BuildBackendWarning` khi pip cài Earshot là vô hại. Mở terminal mới (hoặc khởi động lại Claude) để PATH và skill mới có hiệu lực.

**Dữ liệu không có trên GitHub:**
- Thư mục dự án video `D:\Video_AI` gồm dự án mẫu `nhai-01-notebooklm`, các video #1–#8 và brand. Cần copy qua Drive/USB nếu muốn làm video kênh trên desktop.
- Các mục ở phần 5 của `SETUP_NEW_MACHINE.md`.

## 3. Cách dùng hằng ngày

Chỉ cần nói với agent như bình thường ("làm video #9", "thêm tiếng giấy lật ở giây 5", "kiểm tra video trước khi đăng"). Skill `video-toolkit` sẽ chọn công cụ:

| Việc | Công cụ |
|---|---|
| Video kênh Nguyên học AI | Lemo-Opuscar `living-screencast`, dự án mẫu `D:\Video_AI\nhai-style-screencast` (không đổi engine) |
| Video Tin học | skill `tin-hoc-cartoon` |
| Video khác (promo, slideshow, phụ đề động…) | HyperFrames |
| Biểu đồ, số liệu chuyển động | `chart-animation`, `animated-infographic` |
| Hiệu ứng âm thanh mới | Earshot |
| Kiểm tra trước khi đăng, nén bản < 10 MB, cắt/ghép/phụ đề | ffmpeg-skill |
| Chỉnh nhịp chuyển động | `animation-principles`, `motion-art-direction` |

Lệnh tự chạy:

```powershell
python $HOME\.claude\skills\ffmpeg-skill\scripts\check.py --platform tiktok --lufs -14 --max-mb 10 video.mp4
```

```powershell
python $HOME\.claude\skills\ffmpeg-skill\scripts\export.py --preset tiktok --max-mb 9.5 -o video_up.mp4 video.mp4
```

```powershell
earshot make "a paper swipe, 300 ms" -o swipe.wav
```

Cập nhật công cụ về sau: `git -C D:\AI submodule update --remote Repos/ffmpeg-skill Repos/motion-skills Repos/earshot Repos/hyperframes`, rồi chạy lại script cài, rồi commit.

## 4. Đã kiểm tra trên laptop (17/12/2026)

- ffmpeg-skill 4.40.18: `doctor` OK, có 94 khả năng. `check.py` chạy trên video #8: loudness −14,3 LUFS và true peak −1,4 dBTP đều PASS. Pixel format FAIL vì `finish.sh` cũ xuất ra `yuvj420p`; đã sửa bằng `LEMO_COLOR=bt709` (xem mục 5).
- `export.py --preset tiktok --max-mb 9.5` tạo được bản 9,7 MB từ video #8.
- Earshot 1.0.0: `doctor` không báo lỗi. `earshot make "a soft paper swipe, 300 ms"` tạo ra `swipe/paper`, dài 0,28 s, −16 LUFS, đầu ra sạch.
- 19 skill HyperFrames, 10 skill Motion Skills, ffmpeg-skill, earshot và video-toolkit đã nằm trong `~/.claude/skills`.

## 5. Dựng thử toàn quy trình (17/12/2026)

- Đã sửa `finish.sh` ở tất cả dự án `D:\Video_AI\nhai-*`: bước mux chạy với `LEMO_COLOR=bt709`, nên video ra đúng `yuv420p` và nhãn màu bt709.
- Bản thử `D:\Video_AI\nhai-test-toolkit` (chép từ #8):
  - Thêm 3 tiếng lật giấy do Earshot tạo (`paper/page`) ở các mốc chuyển bước, rồi chạy `finish.sh` đầy đủ. Mất khoảng 10 phút cho 30,4 giây video.
  - `check.py --platform tiktok` trên file gốc: 0 lỗi (yuv420p, bt709, −14,3 LUFS, −1,4 dBTP).
  - `export.py --preset tiktok --max-mb 9.5` ra bản 9,3 MB, 0 lỗi. Phải để bật chuẩn hoá âm thanh (mặc định): khi tắt bằng `--no-normalize`, true peak lên −0,6 dB và bị FAIL.

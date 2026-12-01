# Giọng đọc cho video

Giọng mặc định: **`giong-trung-am-ap/ref_tu-nhien.wav`**. Đây là đoạn 1 trong file mẫu của bạn: giọng trung tính, tự nhiên, ấm áp, gần gũi.

| File | Phong cách | Dùng khi |
|---|---|---|
| `ref_tu-nhien.wav` | Tự nhiên, ấm áp, gần gũi (**mặc định**) | Video giải thích, khoa học, đời sống |
| `ref_tvc.wav` | Chuyên nghiệp, đĩnh đạc | TVC doanh nghiệp, giới thiệu trường/sản phẩm |
| `ref_soi-noi.wav` | Sôi nổi, tươi sáng | Quảng cáo trẻ trung, khuyến mãi |
| `ref_ke-chuyen.wav` | Sâu lắng, chậm rãi | Kể chuyện, cảm xúc |

`goc.mp3` là file gốc đầy đủ cả 4 đoạn.

## Cách dùng

- Engine: VieNeu-TTS v3 Turbo, chạy trên CPU bằng ONNX, clone giọng tức thì.
- Môi trường cài sẵn tại `D:\AI\Repos\html-video\vieneu\.venv`, được tạo bằng `pip install vieneu`, không dùng `uv sync` vì lockfile bị lỗi 404.
- Gọi giọng: `vieneu_synth.py jobs.json`, chạy bằng python của venv đó.
- Trong `script.json` của mỗi video, đặt `"engine": "vieneu"` và `"voice_ref"` trỏ tới file giọng.
- `gen_audio.py` sẽ lo các bước còn lại:
  - chuẩn hóa chữ (viết thường, phiên âm từ viết tắt);
  - cắt khoảng lặng ở đầu và cuối mỗi cảnh;
  - dùng faster-whisper lấy mốc thời gian, khớp mốc vào chữ của kịch bản để phụ đề đúng chính tả.
- Model nạp mất khoảng 50 giây cho mỗi lô, mỗi câu mất khoảng 10–30 giây.

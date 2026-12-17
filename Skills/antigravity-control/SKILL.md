---
name: antigravity-control
description: Giao việc cho Google Antigravity (agent Gemini) chạy từ Claude Code qua CLI `agy` — chạy một lệnh không tương tác, tiếp tục hội thoại cũ, nhận kết quả JSON. Dùng khi người dùng bảo "nhờ Antigravity", "để Gemini làm", "giao cho agy", hoặc khi muốn ý kiến thứ hai / chạy song song một việc độc lập.
---

# Điều khiển Antigravity từ Claude Code

Antigravity có CLI chính thức `agy` (file: `C:/Users/bmngu/.gemini/bin/agy.exe`). Chế độ `-p/--print` chạy một lượt rồi trả kết quả — Claude gọi như một lệnh shell bình thường.

## Lệnh cơ bản

```bash
AGY="C:/Users/bmngu/.gemini/bin/agy.exe"

# Giao một việc, nhận JSON (conversation_id, status, response, usage)
"$AGY" -p "Tóm tắt README.md trong thư mục này" --output-format json --print-timeout 600s

# Làm việc trong thư mục khác / thêm thư mục
cd /d/Spec_BinhMinh && "$AGY" -p "..." --output-format json
"$AGY" --add-dir "D:/AI/Make-AI-video" -p "..."

# Tiếp tục đúng hội thoại cũ (lấy conversation_id từ JSON lần trước)
"$AGY" -r <conversation_id> -p "Làm tiếp bước 2" --output-format json

# Chọn model / độ suy nghĩ
"$AGY" --model pro --effort high -p "..."
"$AGY" models        # xem danh sách model
```

Kết quả JSON mẫu: `{"conversation_id":"...","status":"SUCCESS","response":"...","num_turns":1}` — đọc trường `response`, lưu `conversation_id` nếu cần hỏi tiếp.

## Quyền khi Antigravity sửa file / chạy lệnh

- Mặc định ở chế độ print, Antigravity chỉ làm được việc không cần duyệt quyền.
- Cho phép sửa file: thêm `--mode accept-edits`.
- **Không** dùng `--dangerously-skip-permissions` trừ khi người dùng yêu cầu rõ trong phiên này.
- Việc chạy lâu: đặt `--print-timeout` (ví dụ `1800s`) và chạy nền.

## Quy tắc phối hợp

1. Viết prompt đầy đủ ngữ cảnh: thư mục, file liên quan, tiêu chí "xong", định dạng trả lời. Antigravity không thấy hội thoại của Claude.
2. Không giao cho Antigravity cùng sửa file mà Claude đang sửa (tránh ghi đè).
3. Coi kết quả của Antigravity là `[INFERRED]` cho tới khi Claude tự kiểm (đọc file / chạy test).
4. Việc xong thì ghi vào `BAN_GIAO.md` của mảng việc và một dòng ở `D:\AI\TRAO_DOI.md` (skill `ban-giao`).
5. Lỗi chưa đăng nhập → báo người dùng chạy `agy login`; không tự vượt qua bước xác thực.

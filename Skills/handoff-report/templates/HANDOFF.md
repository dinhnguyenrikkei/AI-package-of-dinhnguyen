# Handoff: <tên task>

- **Ngày:** <YYYY-MM-DD>
- **Base commit:** `<git rev-parse --short HEAD>`  (dùng để kiểm tra độ tươi)
- **Nhánh:** `<branch>`
- **Trạng thái:** <đang làm | chặn bởi X | xong chờ review>

> Nhãn bắt buộc: `[EXTRACTED]` (đã đọc/chạy thật, kèm file:line hoặc lệnh) · `[INFERRED]` (suy luận, kèm cách kiểm chứng) · `[AMBIGUOUS]` (cần người quyết)

## 1. Tóm tắt
- Đã làm: ...
- Hiện tại: ...
- Kế tiếp: ...

## 2. Điểm nóng (God Nodes)
| File / module | Vì sao nóng | Nhãn |
|---|---|---|
| `path/to/file.py` | bị sửa ở 3 phase, 5 nơi import | [EXTRACTED] `git log --oneline -- path` |

## 3. Ảnh hưởng chéo / Phát hiện ngoài dự kiến
- Sửa `A:12` kéo theo `B:88` vì ... [EXTRACTED]
- Có thể ảnh hưởng `C` nhưng chưa chạy test [INFERRED]

## 4. Tỉ lệ độ tin cậy
EXTRACTED: <n> · INFERRED: <n> · AMBIGUOUS: <n>

## 5. Quyết định và lý do (WHY)
| Quyết định | Lý do | Liên kết code | Nhãn |
|---|---|---|---|
| ... | ... | `file:line` (có comment `# WHY:`) | [EXTRACTED] |

## 6. Câu hỏi cần kiểm chứng ngay
1. <điểm nghẽn cụ thể> -> kiểm chứng bằng: `<lệnh>`
2. ...

## 7. Kiểm tra độ tươi
```powershell
powershell -NoProfile -File D:\AI\Skills\handoff-report\scripts\freshness.ps1 -BaseCommit <Base commit>
```

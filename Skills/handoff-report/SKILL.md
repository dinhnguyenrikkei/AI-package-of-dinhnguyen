---
name: handoff-report
description: Viết bản bàn giao cuối phiên (HANDOFF.md) theo cấu trúc GRAPH_REPORT của Graphify - điểm nóng, ảnh hưởng chéo, gắn nhãn EXTRACTED/INFERRED, câu hỏi cần kiểm chứng, kiểm tra độ tươi. Dùng khi kết thúc phiên, chuyển việc cho agent/subagent khác, hoặc khi mở phiên mới từ một bản bàn giao cũ.
---

# Handoff Report

Bản bàn giao giúp phiên sau (hoặc agent khác) nắm toàn cảnh trong vài phút, và **biết chính xác điều nào đã kiểm chứng, điều nào chỉ là suy luận**. Lấy cảm hứng từ `GRAPH_REPORT.md` của Graphify.

## Khi nào dùng
- Kết thúc phiên làm việc dài / sắp `/clear` / sắp hết context.
- Giao việc cho subagent hoặc agent khác (Hermes, Antigravity, Claude Code).
- **Mở phiên mới từ một bản bàn giao cũ** -> chạy mục "Kiểm tra độ tươi" TRƯỚC khi tin nội dung.

## Quy ước nhãn bằng chứng (bắt buộc)
Mọi khẳng định trong bản bàn giao phải có một nhãn:

| Nhãn | Nghĩa | Yêu cầu kèm theo |
|---|---|---|
| `[EXTRACTED]` | Đã đọc trực tiếp từ code/file hoặc đã chạy lệnh và thấy kết quả | `file:line` hoặc lệnh + kết quả tóm tắt |
| `[INFERRED]` | Suy luận, giả thuyết, chưa chạy kiểm chứng | Lý do suy ra + cách kiểm chứng |
| `[AMBIGUOUS]` | Có thể hiểu nhiều cách, cần người quyết | Các phương án |

Quy tắc: không bao giờ viết `[EXTRACTED]` cho thứ chưa chạy/đọc thật. Khi nghi ngờ -> `[INFERRED]`. Độ tin cậy của một chuỗi lập luận = nhãn của **mắt xích yếu nhất**.

## Quy trình
1. **Thu thập sự thật** (không dựa vào trí nhớ): chạy `scripts/freshness.ps1` để lấy commit hiện tại, file đã đổi, diff stat.
2. Sao chép `templates/HANDOFF.md` vào thư mục task (cạnh `task_plan.md` nếu dùng `planning-with-files`, hoặc `.planning/<task>/`).
3. Điền các mục, mỗi dòng có nhãn. Ưu tiên **ngắn, có điều hướng** (file:line) hơn là dài dòng.
4. Cuối phiên: ghi commit hash hiện tại vào `Base commit` để phiên sau kiểm tra độ tươi.

## Các mục của bản bàn giao
1. **Tóm tắt 3 dòng** - đã làm gì, trạng thái, việc kế tiếp.
2. **Điểm nóng (God Nodes)** - 3-5 file/module trung tâm bị đổi nhiều hoặc nhiều thứ phụ thuộc. Phiên sau đụng vào phải cẩn trọng.
3. **Ảnh hưởng chéo / Phát hiện ngoài dự kiến** - sửa ở A kéo theo B, C (kèm `file:line`).
4. **Tỉ lệ độ tin cậy** - số mục `EXTRACTED` / `INFERRED` / `AMBIGUOUS` (đếm thật, không ước chừng).
5. **Quyết định và lý do (WHY)** - mỗi quyết định có liên kết hai chiều tới file/hàm. Trong code dùng `# WHY:` / `# NOTE:` để lần ngược.
6. **Câu hỏi cần kiểm chứng ngay** - 2-4 điểm nghẽn cụ thể, thay cho mục "Next steps" chung chung. Mỗi câu có lệnh kiểm chứng.
7. **Kiểm tra độ tươi** - `Base commit` + lệnh so sánh với HEAD hiện tại.

## Kiểm tra độ tươi khi nhận bàn giao
```powershell
powershell -NoProfile -File D:\AI\Skills\handoff-report\scripts\freshness.ps1 -BaseCommit <hash-trong-HANDOFF>
```
Nếu có file đã đổi sau `Base commit` nằm trong mục Điểm nóng -> mọi mục liên quan hạ xuống `[INFERRED]` cho tới khi đọc lại.

## Chống lỗi thường gặp
- Chép lại "tôi nghĩ" của phiên trước thành sự thật. -> mọi thứ không có `file:line`/lệnh là `[INFERRED]`.
- Bản bàn giao dài như nhật ký. -> nhật ký thuộc `progress.md`; bàn giao chỉ giữ cái phiên sau cần để hành động.
- Quên Base commit -> không thể biết bản bàn giao đã lệch bao nhiêu.

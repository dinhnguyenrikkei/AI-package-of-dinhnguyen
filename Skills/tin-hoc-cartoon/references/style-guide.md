# Style Guide: Tin Học Toon (`tin-hoc-cartoon`)

Kết hợp tinh hoa từ 3 phong cách pure-code của Lemo-Opuscar:
- **`midcentury-toon`**: nền giấy ấm, nét viền mực đậm rõ, bóng đổ lệch cứng (hard offset shadow), nhân vật thân thiện, cử chỉ tay chỉ dẫn từng bước.
- **`game-show`**: nhịp nảy theo beat nhạc (hop & squash-stretch), thẻ Quiz rực rỡ, hiệu ứng bùng nổ pháo giấy khi đúng đáp án.
- **`living-screencast`**: vẽ lại giao diện phần mềm thật (Scratch, Word, Excel, File Explorer) bằng vector sắc nét + con trỏ chuột mượt + linh vật tương tác trực tiếp trên UI.

---

## 1. Bảng màu theo cấp học

| Thành phần | Lớp 3–5 (Tiểu học — Tươi ấm, thân thiện) | Lớp 6–8 (THCS — Hiện đại, sáng rõ) |
|---|---|---|
| **Nền chính (Paper/Studio)** | `#FFF8EC` → `#F4E9D5` | `#F6F8FC` → `#E8EFFA` |
| **Viền mực (Ink)** | `#231F20` (4–5 px) | `#1E293B` (3.5–4.5 px) |
| **Bóng đổ cứng** | `#D8C7AE` / `rgba(35,31,32,0.18)` | `rgba(30,41,59,0.16)` |
| **Màu nhấn chính** | `#FF7A3D` (Cam san hô) | `#2563EB` (Xanh dương) |
| **Màu phụ trợ** | `#2EC4B6` (Ngọc), `#FFB703` (Vàng nắng), `#8338EC` (Tím) | `#0D9488` (Teal), `#F59E0B` (Hổ phách), `#7C3AED` (Tím) |
| **Đúng / Sai** | `#22C55E` / `#EF4444` | `#16A34A` / `#DC2626` |
| **Nhân vật chính (Thầy giáo Tin học)** | Tóc đen rẽ ngôi `#24262F`, kính vuông `#231F20`, áo sơ mi navy `#23324A`, thước gỗ `#E8B15A`, má hồng `#F898A4` | Giữ nguyên cấu hình nhận diện thầy giáo ở mọi cấp học |
| **Robot phụ giảng** | Thân bạc `#CBD5E1`, màn hình `#1E293B` + sóng xanh `#38BDF8` (Robot đứng & Robot xe 4 bánh) | Giống nhau (hỗ trợ minh họa dữ liệu/phần cứng/thử tài) |
| **Mèo Scratch (chỉ bài Scratch)** | Cam vàng `#FFA41B`, viền `#1D253B`, mõm/bụng/chóp đuôi trắng `#FFFFFF` | Kết hợp cùng Thầy giáo đứng giảng |

---

## 2. Typography tiếng Việt

- **Tiêu đề / Kicker / Số lớn:** `'Barlow Condensed', sans-serif` (weight 800/900).
- **Nội dung / Nhãn UI / Phụ đề:** `'Be Vietnam Pro', sans-serif` (weight 500/700/800).
- **Quy tắc viết hoa:** Luôn viết hoa theo chuẩn tiếng Việt (chỉ viết hoa chữ đầu câu và danh từ riêng như `Scratch`, `Word`, `Excel`, `Telex`, `Backspace`, `Delete`). Không viết hoa mỗi chữ cái đầu.

---

## 3. Màu & Nhãn chuẩn SGK Tin học (Kết nối tri thức)

### Scratch 3.0 (Lớp 4–5)
- **Chuyển động:** `#4C97FF` (viền `#3373CC`) — `di chuyển (10) bước`, `xoay ↻ (15) độ`
- **Hiển thị:** `#9966FF` (viền `#774DCB`) — `nói [Xin chào!] trong (2) giây`
- **Âm thanh:** `#CF63CF` (viền `#BD42BD`) — `phát âm thanh [Meow] đến hết`
- **Sự kiện:** `#FFBF00` (viền `#CC9900`, khối mũ cong phía trên) — `khi bấm vào ⚑`
- **Điều khiển:** `#FFAB19` (viền `#CF8B17`) — `đợi (1) giây`, `lặp lại (10)`
- **Nút điều khiển Sân khấu:** Cờ xanh `#4CBF56`, Nút tròn/bát giác đỏ dừng `#EC5959`.

### Word / Soạn thảo văn bản (Lớp 4–5)
- **Thanh tiêu đề:** `#2B579A` (Word Blue), biểu tượng chữ **W**, trang giấy trắng `#FFFFFF` có thước kẻ & con trỏ nhấp nháy.

### Excel / Bảng tính (Lớp 7–8)
- **Thanh tiêu đề:** `#217346` (Excel Green), tiêu đề cột `A, B, C...`, tiêu đề hàng `1, 2, 3...`, thanh công thức `fx`, khung chọn ô viền `#217346` dày `3px`.

---

## 4. Hợp đồng âm thanh (`window.EV`)

| `type` | Dùng khi nào |
|---|---|
| `pop` | Thẻ kiến thức, bong bóng thoại, nhãn chú thích bật ra |
| `snap` | Hai khối lệnh Scratch khớp mấu vào nhau, hoặc biểu tượng gắn vào vị trí |
| `click` | Con trỏ chuột nhấn vào nút/menu/cờ xanh/nút đỏ |
| `whoosh` | Chuyển cảnh / camera lia nhanh (whip-pan) |
| `boing` | Linh vật nhảy lên hoặc bật nảy vui nhộn |
| `ding` | Đáp án đúng trong Quiz / hoàn thành mục tiêu |
| `buzz` | Minh họa thao tác sai / xóa bỏ |

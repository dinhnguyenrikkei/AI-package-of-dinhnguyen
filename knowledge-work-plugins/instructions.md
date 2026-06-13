# Hướng dẫn tích hợp Claude skill cho doanh nghiệp

Tài liệu này hướng dẫn cách áp dụng và tùy biến các plugin thuộc kho lưu trữ `knowledge-work-plugins` của Anthropic để biến Claude thành chuyên gia trợ lý chuyên sâu cho từng vai trò và phòng ban trong doanh nghiệp.

---

## 1. Tổng quan về Claude skill/plugin cho doanh nghiệp

Các plugin làm việc trí tuệ (knowledge work plugins) được thiết kế dưới dạng tệp cấu hình (file-based) không cần biên dịch hay hạ tầng phức tạp. Mỗi plugin bao gồm bốn phần chính:

*   **Tệp mô tả (Manifest):** Nằm tại `.claude-plugin/plugin.json`, chứa thông tin định danh và mô tả chức năng của plugin.
*   **Kết nối công cụ (Connectors):** Cấu hình trong `.mcp.json` để liên kết Claude với các công cụ nghiệp vụ thông qua giao thức kết nối mô hình (Model Context Protocol - MCP).
*   **Lệnh tắt (Commands):** Các lệnh bắt đầu bằng dấu gạch chéo `/` trong thư mục `commands/` để người dùng gọi trực tiếp (ví dụ: `/start`, `/update`).
*   **Bộ kỹ năng (Skills):** Các chỉ dẫn, quy trình chuẩn nghiệp vụ trong thư mục `skills/` được Claude tự động kích hoạt khi xử lý công việc liên quan.

---

## 2. Các nhóm công cụ hỗ trợ phòng ban doanh nghiệp

Dưới đây là các nhóm kỹ năng được xây dựng sẵn mà doanh nghiệp có thể áp dụng ngay:

| Nhóm phòng ban | Nhiệm vụ hỗ trợ chính | Hệ thống kết nối mẫu (MCP) |
| :--- | :--- | :--- |
| **Năng suất cá nhân và nhóm** (`productivity`) | Quản lý danh sách công việc (`TASKS.md`), ghi nhớ tên dự án, đối tác, tổ chức cuộc họp và đồng bộ trạng thái công việc. | Slack, Notion, Asana, Linear, Jira, Monday, ClickUp, Microsoft 365 |
| **Hỗ trợ bán hàng** (`sales`) | Nghiên cứu khách hàng tiềm năng, chuẩn bị nội dung cuộc họp, soạn thảo thư gửi đối tác, quản lý phễu bán hàng. | HubSpot, Close, Clay, ZoomInfo, Notion, Fireflies |
| **Chăm sóc khách hàng** (`customer-support`) | Phân loại và xử lý yêu cầu hỗ trợ, viết nháp thư trả lời khách hàng, chuyển đổi ca hỗ trợ thành bài viết tri thức nội bộ. | Intercom, HubSpot, Guru, Jira, Notion, Slack |
| **Quản lý sản phẩm** (`product-management`) | Viết tài liệu đặc tả yêu cầu sản phẩm (PRD), lập lộ trình sản phẩm, tổng hợp phản hồi từ người dùng. | Linear, Figma, Amplitude, Pendo, Intercom, Notion |
| **Tiếp thị truyền thông** (`marketing`) | Viết bài viết quảng cáo, lập kế hoạch chiến dịch, phân tích đối thủ cạnh tranh và báo cáo hiệu quả kênh. | Canva, Figma, HubSpot, Ahrefs, SimilarWeb |
| **Tài chính và kế toán** (`finance`) | Hỗ trợ đối chiếu tài khoản, tạo bút toán nhật ký, phân tích biến động tài chính và lập báo cáo. | Snowflake, Databricks, BigQuery, Slack |
| **Phân tích dữ liệu** (`data`) | Viết truy vấn SQL, phân tích thống kê dữ liệu, trực quan hóa và tự động kiểm tra tính chính xác của dữ liệu trước khi xuất bản. | PostgreSQL, BigQuery, Snowflake, Amplitude |
| **Tìm kiếm doanh nghiệp** (`enterprise-search`) | Tìm kiếm thông tin tức thời và đồng thời trên tất cả các công cụ lưu trữ như email, chat, tài liệu văn bản. | Slack, Notion, Guru, Jira, Microsoft 365 |

---

## 3. Quy trình triển khai và cá nhân hóa cho doanh nghiệp

Để các kỹ năng này hoạt động hiệu quả nhất, doanh nghiệp nên thực hiện theo quy trình ba bước sau:

### Bước 1: Thiết lập kết nối dữ liệu an toàn (MCP Connectors)
Chỉnh sửa tệp `.mcp.json` trong mỗi thư mục plugin để định cấu hình các máy chủ kết nối (MCP servers). Điều này giúp Claude có quyền đọc và viết dữ liệu một cách an toàn trên hệ thống nội bộ của doanh nghiệp (ví dụ: HubSpot, Jira, PostgreSQL).

### Bước 2: Cá nhân hóa tài liệu hướng dẫn nghiệp vụ (Skills)
Mỗi doanh nghiệp có quy trình làm việc khác nhau. Bạn nên cập nhật các tệp tin trong thư mục `skills/` của từng plugin để bổ sung:
*   Bảng thuật ngữ viết tắt của doanh nghiệp.
*   Cơ cấu tổ chức và đầu mối liên hệ của các phòng ban.
*   Quy chuẩn thiết kế hoặc viết tài liệu đặc thù của công ty.

### Bước 3: Cài đặt và kích hoạt trên công cụ hỗ trợ
*   **Sử dụng trên Claude Cowork (ứng dụng trên máy tính của Anthropic):**
    Truy cập trực tiếp [claude.com/plugins](https://claude.com/plugins/) để tìm và cài đặt nhanh các plugin mong muốn.
*   **Sử dụng trên Claude Code (dòng lệnh dành cho kỹ sư phát triển):**
    ```bash
    # Thêm kho lưu trữ plugin
    claude plugin marketplace add anthropics/knowledge-work-plugins

    # Cài đặt một plugin cụ thể (ví dụ: sales)
    claude plugin install sales@knowledge-work-plugins
    ```

Sau khi cài đặt thành công, các kỹ năng sẽ tự động kích hoạt mỗi khi có yêu cầu liên quan, hoặc bạn có thể gõ trực tiếp các lệnh như `/start` hoặc `/update`.

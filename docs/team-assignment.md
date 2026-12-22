# Phân công nhóm 3 sinh viên (Team Assignment) — BTL-09 TimeLine

## 1. Bảng phân vai chính & trách nhiệm chéo

| Thành viên | Vai trò chính | Màn hình phụ trách | Trách nhiệm chéo | Nhánh Git |
|---|---|---|---|---|
| **SV1** (Thảo) | Khách + Học sinh + Xác thực | Trang chủ, đăng nhập, 403/404, Dashboard HS, Trục thời gian HS, Sơ đồ nhân quả HS, Quiz / Nộp bài | Giao diện dùng chung (`js/main.js`), responsive khu vực HS | `feat/sv1-*` |
| **SV2** (Đỗ Phạm Phương Uyên) | **Giáo viên (5)** + **Dùng chung (3)** | `teacher-dashboard.html`, `teacher-event-manage.html`, `teacher-timeline-build.html`, `teacher-causality-build.html`, `teacher-assignment.html`, `register.html`, `forgot-password.html`, `notifications.html` | **JavaScript tương tác / dữ liệu / mock API (`teacher-store.js`, `teacher-multitask.js`), review PR** | `feat/sv2-register-notify`, `feat/sv2-teacher-workspace`, `sv2-only` |
| **SV3** (Mai Thị Quyên) | Quản trị viên (3) + Khách (3) + Dùng chung (2) | `admin-dashboard.html`, `admin-user-management.html`, `admin-program-config.html`, `visitor-*`, `profile.html`, `settings.html` | Hệ thống Design Tokens (`css/style.css`), Core API (`js/api.js`, `db.json`), nhất quán toàn dự án | `feat/sv3-core-api-visitor`, `feat/sv3-admin-profile` |

## 2. Quy tắc phối hợp chống xung đột (Merge Conflict)
- **Tách CSS**: SV2 sử dụng thư mục riêng `css/sv2/*.css` để không chạm vào vùng `.ad-*` / `.vs-*` trong `css/style.css`.
- **Tách JS**: Mỗi vai trò đặt module riêng trong `js/modules/`, gọi chung qua `window.SV` (`js/api.js`).
- **Git Flow**: Mọi tính năng tách nhánh từ `dev`, chia nhỏ Conventional Commit (`feat:`, `fix:`, `style:`, `docs:`), mở Pull Request vào `dev` và review chéo trước khi merge `dev → main`.

## 3. Liên kết quản lý công việc (Trello / Notion)
- *(Điền link bảng Trello / Notion của nhóm tại đây trước khi nộp cuối cùng)*
- Danh sách PR của SV2 đã merge vào `dev`:
  - PR #3 (`feat/sv2-register-notify`): 3 trang dùng chung + `teacher-store.js`
  - PR #4 (`feat/sv2-teacher-workspace`): 5 trang Giáo viên + CSS tách riêng + tài liệu
  - PR #5 (`feat/sv2-teacher-workspace`): 8 ảnh mockup PNG trong `design/mockups/sv2/`
  - PR #6 (`feat/sv2-teacher-workspace`): Cập nhật `README.md` hiển thị đầy đủ SV2 + SV3
  - PR #7 (`feat/sv2-teacher-workspace`): Hoàn thiện `docs/ai-usage-report.md`
  - PR #8 (`feat/sv2-teacher-workspace`): Đa nhiệm (`Ctrl+K`, ngăn kéo trượt), tự lưu nháp & chuyển tiếp liên trang

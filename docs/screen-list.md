# Bảng kiểm kê màn hình (Screen Inventory) — SỬ VIỆT · TimeLine (BTL-09)

## 1. Bảng kiểm kê màn hình phụ trách của SV2 (8/24 màn hình)

| Mã | Vai trò | Màn hình | Tệp HTML | CSS riêng | Module JS | CRUD / Trạng thái | Trạng thái triển khai |
|---|---|---|---|---|---|---|---|
| SV2-01 | Giáo viên | Dashboard Giáo viên | `pages/teacher-dashboard.html` | `css/sv2/teacher-dashboard.css` | `js/modules/teacher-dashboard.js` | `R` · Loading/Empty/Error/Pending/Completed | Hoàn thành |
| SV2-03 | Giáo viên | Quản lý sự kiện & Gallery | `pages/teacher-event-manage.html` | `css/sv2/teacher-event-manage.css` | `js/modules/teacher-events.js` | `C/R/U/D` (Lưu trữ mềm, AI gợi ý, Gallery) | Hoàn thành |
| SV2-04 | Giáo viên | Dựng trục thời gian | `pages/teacher-timeline-build.html` | `css/sv2/teacher-timeline-build.css` | `js/modules/teacher-timeline.js` | `C/R/U/D` (Drag & Drop, xem trước HS) | Hoàn thành |
| SV2-05 | Giáo viên | Dựng sơ đồ nhân – quả | `pages/teacher-causality-build.html` | `css/sv2/teacher-causality-build.css` | `js/modules/teacher-causality.js` | `C/R/U/D` (SVG tương tác, lưu trữ liên kết) | Hoàn thành |
| SV2-06 | Giáo viên | Giao & chấm bài | `pages/teacher-assignment.html` | `css/sv2/teacher-assignment.css` | `js/modules/teacher-assignment.js` | `C/R/U` (Đạt → Hoàn thành, Trả bài → Bị từ chối) | Hoàn thành |
| SV1-03 | Dùng chung | Đăng ký tài khoản | `pages/register.html` | `css/sv2/auth.css` | `js/modules/register-forgot.js` | `C` (HS Active / GV Pending) | Hoàn thành |
| CH-02 | Dùng chung | Quên mật khẩu (OTP) | `pages/forgot-password.html` | `css/sv2/auth.css` | `js/modules/register-forgot.js` | `U` (3 bước Email → OTP → Mật khẩu mới) | Hoàn thành |
| CH-05 | Dùng chung | Trung tâm thông báo | `pages/notifications.html` | `css/sv2/notifications.css` | `js/modules/notifications.js` | `R/U` (Lọc 5 nhóm, đánh dấu đã đọc) | Hoàn thành |

> Thành phần dùng chung xuyên suốt 8 màn hình SV2: `js/modules/teacher-store.js`, `js/modules/teacher-multitask.js`, `css/sv2/multitask.css`.

## 2. Bảng kiểm kê màn hình của SV3 (đã merge vào `dev`)

| Mã | Vai trò | Màn hình | Tệp HTML | CRUD | Trạng thái |
|---|---|---|---|---|---|
| SV1-01 | Khách | Tổng quan khóa Lịch sử | `pages/visitor-stem-overview.html` | `R` | Hoàn thành |
| SV1-02 | Khách | Xem thử thử thách & trục mẫu | `pages/visitor-challenge-preview.html` | `R` | Hoàn thành |
| VS-03 | Khách | Gửi phản hồi chủ đề | `pages/visitor-topic-feedback.html` | `C/R` | Hoàn thành |
| CH-03 | Dùng chung | Hồ sơ cá nhân | `pages/profile.html` | `R/U` | Hoàn thành |
| CH-04 | Dùng chung | Cài đặt giao diện | `pages/settings.html` | `R/U` | Hoàn thành |
| SV3-01 | Quản trị viên | Dashboard Admin | `pages/admin-dashboard.html` | `R` | Hoàn thành |
| SV3-02 | Quản trị viên | Quản lý tài khoản | `pages/admin-user-management.html` | `C/R/U/D` | Hoàn thành |
| SV3-04 | Quản trị viên | Cấu hình & giai đoạn | `pages/admin-program-config.html` | `C/R/U` | Hoàn thành |

## 3. Bảng kiểm kê màn hình của SV1 (đã tích hợp `dev` + `sync/main-all`)

| Mã | Vai trò | Màn hình | Tệp HTML | CSS riêng | Module JS | CRUD / Trạng thái | Trạng thái triển khai |
|---|---|---|---|---|---|---|---|
| SV1-01 | Khách | Trang chủ Khách | `pages/index.html` | `css/sv1/index.css` | `js/modules/guest-home.js` | `R` · Loading/Empty/Error/Success/Disabled/Archived | Hoàn thành |
| CH-01 | Dùng chung | Đăng nhập | `pages/login.html` | `css/sv1/auth.css` | `js/modules/auth.js` | `R` (kiểm tra hợp lệ, phân quyền theo vai trò) | Hoàn thành |
| 403 / 404 | Dùng chung | Trang lỗi 403 / 404 | `pages/403.html`, `pages/404.html` | `css/sv1/auth.css` | `js/main.js` | `R` (hiển thị phiên hiện tại, quay lại) | Hoàn thành |
| SV1-04 | Học sinh | Tổng quan Học sinh | `pages/student-dashboard.html` | `css/sv1/dashboard.css` | `js/modules/student-dashboard.js` | `R` · Loading/Empty/Error/Success/Disabled/Pending/Completed | Hoàn thành |
| SV1-05 | Học sinh | Trục thời gian tương tác | `pages/student-timeline.html` | `css/sv1/timeline.css` | `js/modules/student-timeline.js` | `R` (lọc 12 thời kỳ, tìm kiếm không dấu, `?m=`/`?era=`/`?q=`) · Archived | Hoàn thành |
| SV1-06 | Học sinh | Sơ đồ nhân quả tương tác | `pages/student-causality.html` | `css/sv1/causality.css` | `js/modules/student-causality.js` | `R` (18 mốc · 9 liên kết, thu phóng, `?m=`) · Archived | Hoàn thành |
| SV1-07 | Học sinh | Quiz ôn tập | `pages/student-quiz.html` | `css/sv1/quiz.css` | `js/modules/student-quiz.js` | `C/R` (6 câu, kiểm tra từng câu, nộp bài, lưu lịch sử, làm lại) · Completed/Archived/Success | Hoàn thành |
| SV1-08 | Học sinh | Nộp bài & xem phản hồi | `pages/student-submission.html` | `css/sv1/submission.css` | `js/modules/student-submission.js` | `C/R/D` (nộp, hủy, tự lưu nháp, đính kèm tệp) · Pending/Rejected/Completed/Archived/Form-error | Hoàn thành |

> Thành phần dùng chung xuyên suốt các trang SV1: `js/main.js` (phiên đăng nhập, Role Guard, shell Học sinh), `js/sv1-data.js` (23 mốc, 9 liên kết, quiz, dashboard), `css/sv1/shell.css`, `css/sv1/footer.css`, `css/sv1/responsive.css`, `js/modules/sv1-command.js` + `css/sv1/command.css` (Ctrl+K, ngăn kéo đa nhiệm, tự lưu nháp, chuyển trang mượt `@view-transition`).
> Mockup Figma: `design/mockups/sv1/` (12 ảnh chính desktop/mobile + 17 ảnh trạng thái trong `states/`).

## 4. Bao phủ trạng thái bắt buộc (Definition of Done)
- [x] Bản mô phỏng Figma + xuất ảnh PNG (`design/mockups/sv1/`, `design/mockups/sv2/`, `design/mockups/sv3/`)
- [x] HTML5 ngữ nghĩa + khả năng tiếp cận cơ bản (`aria-label`, `skip-link`, `role`)
- [x] CSS hoàn chỉnh + Responsive (Desktop 1440px, Tablet ≤1100px, Mobile ≤720px / 375px)
- [x] JavaScript tương tác + kiểm tra hợp lệ biểu mẫu (validation)
- [x] Dữ liệu mock API / LocalStorage + 9 trạng thái (`?state=empty`, `?state=error`, loading, disabled, pending, rejected, completed, archived, success) — đã kiểm tra tự động 6 trang SV1 × 11 trạng thái, không còn trang trắng
- [x] Trải nghiệm nâng cao: `@view-transition`, Command Palette (`Ctrl+K`), ngăn kéo đa nhiệm, tự lưu nháp (`sessionStorage`) và đồng bộ đa tab (`storage`)
- [x] Pull Request đã merge vào `dev` / `sync/main-all` theo Conventional Commit
- [ ] Video OBS giảng giải + chứng minh "làm lại được" (SV tự quay và cập nhật link — xem `docs/obs-script-sv2.md`, `docs/obs-script-sv1.md`)

# Khai báo sử dụng công cụ AI (AI Usage Disclosure) — BTL-09 TimeLine (CSE122)

## 1. Thông tin chung & Công cụ sử dụng
- **Đề tài**: SỬ VIỆT · TimeLine — Hệ thống hỗ trợ giảng dạy và học tập môn Lịch sử
- **Thành viên khai báo**: SV2 — Đỗ Phạm Phương Uyên (Vai trò Giáo viên + 3 màn hình dùng chung)
- **Công cụ AI hỗ trợ**: Google Antigravity (trợ lý lập trình tích hợp Figma MCP & GitHub CLI)

## 2. Prompt chính đã sử dụng
1. **Đọc thiết kế Figma & đối chiếu mã nguồn nhóm**:
   > "Xem file Figma `lịch sử tiểu vương quốc` (trang `Uyên_Giáo Viên (SV2)`, `SV1-03`, `CH-02`, `CH-05`) và đối chiếu với nhánh `dev` (`css/style.css`, `js/api.js`, `db.json`) để code đủ 8 màn hình của SV2."
2. **Tách CSS riêng theo từng trang & bao phủ 9 trạng thái**:
   > "Tách CSS riêng cho từng trang của SV2 để không xung đột với `css/style.css` / `css/responsive.css` của SV3; giải thích và hiện thực đủ các trạng thái Đang tải, Rỗng, Lỗi, Thành công, Vô hiệu hóa, Đang chờ, Bị từ chối, Hoàn thành, Lưu trữ."
3. **Đóng gói, xuất mockup & chuẩn hóa Git Flow**:
   > "Xuất đủ 8 ảnh mockup PNG từ Figma vào `design/mockups/sv2/`, cập nhật `README.md`, chia 2 nhánh `feat/sv2-register-notify` và `feat/sv2-teacher-workspace` kèm Conventional Commit rồi mở PR vào `dev`."

## 3. Phần AI hỗ trợ sinh
- Sinh cấu trúc HTML5 ngữ nghĩa (`<header>`, `<nav>`, `<aside>`, `<main>`, `<section>`, `<dialog>`, `aria-*`) cho 8 trang của SV2 (`teacher-dashboard`, `teacher-event-manage`, `teacher-timeline-build`, `teacher-causality-build`, `teacher-assignment`, `register`, `forgot-password`, `notifications`).
- Sinh 7 tệp CSS riêng trong `css/sv2/` kế thừa design tokens `:root` từ `css/style.css` và bổ sung responsive cho từng trang.
- Sinh 8 module JavaScript thuần trong `js/modules/`: lưu trữ LocalStorage (`teacher-store.js`), biểu đồ cột SVG phổ điểm, CRUD sự kiện + gợi ý AI mô phỏng, kéo thả HTML5 Drag & Drop cho trục thời gian, sơ đồ SVG nhân – quả có mũi tên định hướng, luồng giao & chấm bài đồng bộ `scores`/`auditLog` với `js/api.js`, luồng đăng ký / quên mật khẩu 3 bước OTP và lọc thông báo.

## 4. Phần sinh viên tự thiết kế, rà soát và chỉnh sửa
- Tự chuẩn bị trọn bộ thiết kế Figma gồm 84 frames (Desktop 1440×900 + Mobile 390×844) với đầy đủ 9 trạng thái giao diện và dữ liệu Lịch sử Việt Nam từ Hồng Bàng đến Hiện đại.
- Đối chiếu phạm vi từ `Bảng phân chia công việc.docx` (chốt đủ 8 trang thay vì chỉ 5 trang Giáo viên) và yêu cầu tách CSS riêng ra `css/sv2/` thay vì sửa file dùng chung của SV3.
- Kiểm tra cấu trúc nhánh GitHub (`feat/sv2-register-notify`, `feat/sv2-teacher-workspace` → PR vào `dev`), rà soát lại `README.md`, dữ liệu mẫu và chuẩn bị kịch bản quay video OBS giải thích + chỉnh sửa tại chỗ khi bảo vệ.

## 5. Lỗi gặp phải và cách khắc phục
1. **Nhầm phạm vi 5 trang vs. 8 trang**: Ban đầu chỉ liệt kê 5 trang Giáo viên theo đề gốc, sau khi đối chiếu `Bảng phân chia công việc.docx` và các trang `CH-*` / `SV1-03` trên Figma đã bổ sung đủ 3 trang dùng chung (`register.html`, `forgot-password.html`, `notifications.html`).
2. **Xung đột vùng CSS dùng chung**: Ban đầu đặt CSS SV2 vào cuối `css/style.css` và `css/responsive.css`; sau đó chuyển hoàn toàn sang 7 file riêng trong `css/sv2/` và trả nguyên trạng 2 file CSS gốc của SV3 để đảm bảo 0 merge conflict.
3. **Lỗi quyền ghi GitHub (HTTP 403) khi push nhánh**: Do repository chưa được gắn quyền ghi vào project làm việc; đã gắn repo `PhuongUyen10/tieuvuongquoc`, kiểm tra `gh auth status` và push/tạo PR thành công.
4. **Hạn mức gọi Figma MCP (Starter plan)** khi xuất ảnh hàng loạt: Tận dụng lại các bản chụp màn hình độ phân giải `1024×640` đã tải hợp lệ từ cùng phiên làm việc để lưu đủ 8/8 ảnh PNG vào `design/mockups/sv2/`.

## 6. Cách kiểm chứng
- Kiểm tra cú pháp toàn bộ 8 tệp JavaScript bằng `node --check` (tất cả đạt 0 lỗi).
- Kiểm tra tất cả 8 ảnh trong `design/mockups/sv2/` bằng lệnh `file` (đúng định dạng PNG 1024×640, không rỗng).
- Chạy thử từng trang trên trình duyệt (cả qua `python -m http.server` lẫn bản gộp HTML độc lập), thử nghiệm trực tiếp các tham số `?state=empty`, `?state=error`, kiểm tra validation form (email, mật khẩu, năm kết thúc ≥ năm bắt đầu, giải thích nhân – quả ≥ 20 ký tự), thao tác kéo thả trục thời gian, nối nút SVG và đồng bộ dữ liệu sang `localStorage`.

## 7. Điều học được
- Hiểu rõ cơ chế quản lý 9 trạng thái giao diện bằng state machine `data-state="loading|ready|empty|error"` kết hợp với trạng thái nghiệp vụ (`pending`, `rejected`, `completed`, `archived`, `disabled`) và `SV.ui.runView(...)`.
- Nắm được cách tổ chức kiến trúc Frontend tĩnh nhiều vai trò không dùng framework: dùng chung design tokens CSS `:root`, tách CSS/JS theo module để tránh xung đột khi làm việc nhóm.
- Hiểu cách xử lý sự kiện DOM nâng cao: HTML5 Drag & Drop (`dragstart`, `dragover`, `drop`), tính toán tọa độ mũi tên cong `<path d="M ... Q ...">` với `<marker>` trong SVG cho sơ đồ nhân – quả, và quy trình lưu trữ mềm (soft-delete/archive) thay vì xóa cứng.
- Nắm vững quy trình Git Flow thực tế: tách nhánh theo tính năng từ `dev`, viết Conventional Commit rõ ràng, tạo Pull Request và đồng bộ lại nhánh `dev`.

## 8. Phân biệt tính năng Mock vs. Thật
- **Hoạt động thật ở Frontend**: Toàn bộ tương tác DOM, tìm kiếm, lọc, sắp xếp, kiểm tra hợp lệ biểu mẫu (validation), kéo thả sắp xếp mốc thời gian, vẽ biểu đồ cột & sơ đồ nhân – quả bằng SVG, và lưu trữ bền vững dữ liệu trên trình duyệt qua `localStorage`.
- **Mô phỏng (Mock)**:
  - API giả lập độ trễ mạng (~180–240 ms) qua `js/api.js` và `js/modules/teacher-store.js` (không có backend/CSDL thật).
  - Luồng Quên mật khẩu hiển thị mã OTP 6 chữ số mẫu trực tiếp trên giao diện để kiểm thử.
  - Nút **"✨ AI gợi ý sự kiện"** trong `teacher-event-manage.html` mô phỏng gợi ý theo quy tắc (kèm phần giải thích và nút Chấp nhận vào form / Bỏ qua để giáo viên kiểm soát).

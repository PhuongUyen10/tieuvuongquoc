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

---

# Khai báo sử dụng công cụ AI — SV1 (Thảo)

## 1. Thông tin chung & Công cụ sử dụng
- **Thành viên khai báo**: SV1 — Thảo (Vai trò Khách + Học sinh + Dùng chung: đăng nhập, trang lỗi 403/404, khung điều hướng & dữ liệu mốc lịch sử)
- **Công cụ AI hỗ trợ**: Qoder (trợ lý lập trình tích hợp Talk To Figma MCP, trình duyệt kiểm thử tự động và GitHub CLI)

## 2. Prompt chính đã sử dụng
1. **Khảo sát thiết kế & mã nguồn trước khi code**:
   > "Khảo sát ảnh mockup Figma trong `design/mockups/sv1/` và `states/`, đọc `css/style.css`, `js/api.js`, `js/sv1-data.js` để nắm quy ước trước khi dựng 8 màn hình SV1."
2. **Dựng giao diện đúng thiết kế, đủ trạng thái**:
   > "Dựng lại bố cục, màu sắc, font, khoảng cách theo Figma cho Trang chủ Khách, Tổng quan, Trục thời gian, Sơ đồ nhân quả, Quiz, Nộp bài; responsive điện thoại/tablet/desktop; phủ đủ 9 trạng thái bằng `SV.ui.runView` và `?state=`."
3. **Hoàn thiện ngang mức SV2/SV3**:
   > "Rà soát lại toàn bộ trang SV1 giống mức hoàn thiện của SV2 và SV3: bổ sung layer trạng thái còn thiếu, đồng bộ URL, lưu lịch sử làm quiz, lưu bài nộp qua mock API, tự lưu nháp biểu mẫu, thêm Command Palette Ctrl+K, ngăn kéo đa nhiệm, chuyển trang mượt và đồng bộ đa tab; viết tài liệu và commit theo Conventional Commit."

## 3. Phần AI hỗ trợ sinh
- 9 trang HTML của SV1 (`index`, `login`, `403`, `404`, `student-dashboard`, `student-timeline`, `student-causality`, `student-quiz`, `student-submission`) với HTML5 ngữ nghĩa, `skip-link`, `aria-label`, `role`.
- 11 tệp CSS trong `css/sv1/` (`shell`, `footer`, `index`, `auth`, `dashboard`, `timeline`, `causality`, `quiz`, `submission`, `command`, `responsive`) kế thừa design tokens `:root`.
- `js/main.js` (phiên đăng nhập, Role Guard, shell Học sinh), `js/sv1-data.js` (23 mốc lịch sử, 9 liên kết nhân quả, tọa độ đồ thị, đề quiz 6 câu, 5 bài tập, 3 bài nộp mẫu) và 7 module trong `js/modules/` (`guest-home`, `auth`, `student-dashboard`, `student-timeline`, `student-causality`, `student-quiz`, `student-submission`, `sv1-command`).
- Tương tác nâng cao: đồ thị SVG nhân quả (mũi tên cong, marker, chọn nút/cạnh bằng chuột và bàn phím, thu phóng), tìm kiếm không dấu, Command Palette `Ctrl+K`, ngăn kéo đa nhiệm, tự lưu nháp (`sessionStorage`), lưu lịch sử quiz (`sviet_sv1_quiz_history_v1`) và đồng bộ đa tab (`storage` event).

## 4. Phần sinh viên tự thiết kế, rà soát và chỉnh sửa
- Chốt phạm vi 8 màn hình Figma SV1 (`SV1-01`, `SV1-04` → `SV1-08`) cùng 3 trang dùng chung không có mockup (đăng nhập, 403, 404); quyết định giữ giao diện đồng bộ với hệ thống.
- Kiểm tra thủ công giao diện trên trình duyệt, đối chiếu với ảnh mockup và yêu cầu từng bước trong đề bài; chọn các khác biệt có chủ đích (biểu đồ CSS thay Canvas, 4 giai đoạn nổi bật thay 3, footer dùng chung…).
- Rà soát nội dung tiếng Việt, mã màn hình, đường dẫn ảnh tương đối và thuộc tính `alt`.

## 5. Lỗi gặp phải và cách khắc phục
1. **Trang trắng khi ép `?state=success`** ở 4 trang dữ liệu (Dashboard, Trục thời gian, Sơ đồ nhân quả, Nộp bài): do thiếu `.layer-success` trong HTML → bổ sung layer và kiểm thử lại ma trận 6 trang × 11 trạng thái.
2. **Chip lọc thời kỳ đang chọn bị mất style / ảnh nền thẻ mốc quá mờ**: chỉnh selector `.era-chip.on`, opacity ảnh nền và giới hạn sticky sidebar theo trang.
3. **Drawer menu mobile không mở**: selector `body.st-nav-open .m-side` không khớp cấu trúc DOM → sửa selector, gọi `ui.initShell()` trong `main.js`.
4. **MCP Talk To Figma bị timeout** khi đọc `get_document_info`: chuyển sang dùng bộ ảnh mockup PNG đã xuất sẵn trong `design/mockups/sv1/` và `states/` làm nguồn đối chiếu.

## 6. Cách kiểm chứng
- Kiểm tra cú pháp toàn bộ tệp JavaScript bằng `bun build --no-bundle` / trình duyệt (không lỗi console).
- Kiểm tra liên kết nội bộ và đường dẫn ảnh bằng script Python quét toàn bộ `pages/*.html` (không link hỏng, không ảnh thiếu).
- Chạy bộ kiểm thử tự động qua Chrome headless (CDP): ma trận 6 trang × 11 trạng thái (không trang trắng, không tràn ngang 1440px), kiểm tra tương tác thật: lọc `?era=`, đồng bộ URL `?m=`/`?q=`, liên kết chéo Sơ đồ nhân quả → Trục thời gian, làm quiz → lưu lịch sử → Dashboard cập nhật, tự lưu nháp và nộp/hủy bài, `Ctrl+K`, ngăn kéo đa nhiệm, ghi chú, responsive 375px.

## 7. Điều học được
- Cách tổ chức state machine `#app.app-view[data-state]` + `data-biz` cho 9 trạng thái giao diện và dùng `SV.ui.runView` để tái sử dụng logic tải/rỗng/lỗi/thành công.
- Kỹ thuật vẽ và tương tác SVG thuần (tọa độ, đường cong bậc hai, `<marker>`, focus bàn phím) không cần thư viện.
- Cách đồng bộ trạng thái giữa các trang tĩnh mà không có backend: `localStorage`/`sessionStorage`, sự kiện `storage`, query string (`?m`, `?era`, `?q`, `?state`).
- Quy trình làm việc nhóm: tách CSS/JS theo vùng, Conventional Commit, không force push, giữ tương thích với phần của SV2/SV3.

## 8. Phân biệt tính năng Mock vs. Thật
- **Hoạt động thật ở Frontend**: tìm kiếm/lọc không dấu, đồ thị nhân quả SVG tương tác và thu phóng, làm quiz + chấm điểm + lưu lịch sử, nộp/hủy bài và tự lưu nháp, đọc ghi dữ liệu mock DB trong `localStorage`, Command Palette và ngăn kéo đa nhiệm.
- **Mô phỏng (Mock)**: mock API `js/api.js` với độ trễ giả lập ~240ms; tài khoản demo `u01` tự đăng nhập khi chưa có phiên; dữ liệu 23 mốc lịch sử và đề quiz là dữ liệu minh họa phục vụ bài tập lớn.

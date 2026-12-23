# Đề xuất dự án (Project Proposal) — SỬ VIỆT · TimeLine (BTL-09 · CSE122)

## 1. Lĩnh vực & Tóm tắt sản phẩm
- **Học phần**: Phát triển ứng dụng Web cơ bản — CSE122
- **Lĩnh vực**: Giáo dục Trung học phổ thông / Giảng dạy & học tập môn Lịch sử Việt Nam
- **Tên sản phẩm**: **SỬ VIỆT · TimeLine**
- **Mô tả**: Hệ thống Web Frontend nhiều trang, nhiều vai trò (Khách, Học sinh, Giáo viên, Quản trị viên) sử dụng dữ liệu mock API (`db.json` ↔ `localStorage`). Hệ thống giúp giáo viên dựng học liệu trực quan (kho sự kiện kèm gallery minh họa, trục thời gian kéo thả, sơ đồ nhân – quả SVG, giao & chấm bài) và giúp học sinh ghi nhớ mốc lịch sử, hiểu quan hệ nguyên nhân – kết quả và tự ôn tập qua quiz.

## 2. Ngữ cảnh & Phát biểu vấn đề
- **P1**: Nhiều mốc thời gian rời rạc khiến học sinh khó nhớ và dễ nhầm lẫn sự kiện.
- **P2**: Học sinh thường học thuộc lòng mốc mà không nắm được mối liên hệ nhân – quả giữa các sự kiện.
- **P3**: Giáo viên tốn thời gian dựng slide và chấm câu hỏi tự luận, thiếu công cụ tương tác tập trung.
- **P4**: Học sinh thiếu nguồn minh họa trực quan gắn liền từng sự kiện lịch sử.

## 3. Mục tiêu sản phẩm
- **O1**: Biến bài toán dạy – học Lịch sử thành sản phẩm Frontend có hành trình người dùng rõ ràng cho 4 vai trò.
- **O2**: Thiết kế đầy đủ giao diện trên Figma (Desktop 1440×900 + Mobile 390×844) bao phủ 9 trạng thái giao diện (`Đang tải`, `Rỗng`, `Lỗi`, `Thành công`, `Vô hiệu hóa`, `Đang chờ`, `Bị từ chối`, `Hoàn thành`, `Đã lưu trữ`).
- **O3**: Hiện thực CRUD có ý nghĩa với cơ chế lưu trữ mềm (soft-delete/archive) thay vì xóa cứng.
- **O4**: Áp dụng 4 cách truyền đạt kiến thức trực quan: Trục thời gian tương tác, Sơ đồ nhân – quả SVG, Quiz kèm giải thích, và Gallery minh họa sự kiện.
- **O5**: Tổ chức làm việc nhóm theo Git Flow (`main` / `dev` / `feat/*` + Pull Request + Conventional Commit) và minh chứng qua video OBS giảng giải.

## 4. Kiến trúc công nghệ
- **Frontend thuần**: HTML5 ngữ nghĩa, CSS3 với Design Tokens (`:root`, hỗ trợ chế độ Giấy sử liệu / Sáng / Tối), JavaScript ES5/ES6 thuần (không cần build).
- **Dữ liệu giả lập**: `db.json` + `js/api.js` + `js/modules/teacher-store.js` đồng bộ tự động qua `localStorage`, giả lập độ trễ mạng (~180–240 ms) và bắt lỗi.
- **Trải nghiệm nâng cao**: Chuyển trang mượt (`@view-transition`), Command Palette (`Ctrl+K`), Ngăn kéo đa nhiệm, tự lưu bản nháp form (`sessionStorage`) và đồng bộ đa tab (`storage` event).

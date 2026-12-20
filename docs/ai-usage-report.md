# Khai báo sử dụng công cụ AI (AI Usage Disclosure) — BTL-09 TimeLine (CSE122)

## 1. Thông tin chung
- **Đề tài**: SỬ VIỆT · TimeLine — Hệ thống hỗ trợ giảng dạy và học tập môn Lịch sử
- **Thành viên khai báo**: SV2 — Đỗ Phạm Phương Uyên (Vai trò Giáo viên + 3 màn hình dùng chung)
- **Công cụ AI hỗ trợ**: Antigravity (trợ lý lập trình tích hợp đọc Figma MCP)

## 2. Prompt chính đã sử dụng
1. Đọc trực tiếp thiết kế Figma (`Uyên_Giáo Viên (SV2)`, `SV1-03`, `CH-02`, `CH-05`) và đối chiếu với `css/style.css`, `js/api.js`, `db.json` trên nhánh `dev`.
2. Sinh mã nguồn HTML5 ngữ nghĩa, CSS tách riêng theo từng trang trong `css/sv2/`, và JavaScript thuần cho 8 màn hình SV2.
3. Rà soát trạng thái Đang tải / Rỗng / Lỗi / Thành công / Vô hiệu hóa / Đang chờ / Bị từ chối / Hoàn thành / Lưu trữ và kiểm tra cú pháp JS.

## 3. Phần AI hỗ trợ sinh vs. Phần sinh viên tự rà soát / chỉnh sửa
- **Phần AI hỗ trợ sinh**: Khung HTML5 ngữ nghĩa cho 8 trang, CSS bố cục `.tc-*` tách riêng theo trang, logic JS cho CRUD sự kiện, kéo thả trục thời gian, vẽ sơ đồ nhân – quả bằng SVG, luồng giao & chấm bài, đăng ký / quên mật khẩu / thông báo.
- **Phần sinh viên rà soát & điều chỉnh**:
  - Cung cấp thiết kế Figma đầy đủ 84 frames desktop + mobile và toàn bộ trạng thái nghiệp vụ.
  - Yêu cầu tách CSS riêng cho từng trang vào `css/sv2/` để không ảnh hưởng `css/style.css` / `css/responsive.css` của nhóm.
  - Kiểm tra đối chiếu giao diện, dữ liệu mẫu lịch sử Việt Nam và chuẩn bị video OBS giảng giải, chứng minh làm lại được.

## 4. Cách kiểm chứng
- Kiểm tra cú pháp toàn bộ 8 file JavaScript bằng `node --check` (0 lỗi).
- Mở chạy thử từng trang qua HTTP cục bộ và bản gộp standalone, kiểm thử các trạng thái `?state=empty`, `?state=error`, validation form, kéo thả trục thời gian, nối nút SVG sơ đồ nhân – quả và đồng bộ điểm `scores` sang `js/api.js`.

## 5. Phân biệt tính năng Mock vs. Thật
- **Hoạt động thật ở Frontend**: Toàn bộ tương tác DOM, tìm kiếm, lọc, sắp xếp, validation biểu mẫu, kéo thả HTML5 Drag & Drop, vẽ biểu đồ & sơ đồ nhân – quả bằng SVG, lưu bền vững qua `localStorage`.
- **Mô phỏng (Mock)**: API giả lập độ trễ (~180–240ms) qua `js/api.js` + `js/modules/teacher-store.js`, mã OTP 6 chữ số hiển thị trực tiếp để demo, và tính năng "✨ AI gợi ý sự kiện" dùng dữ liệu mô phỏng theo quy tắc (có bước xác nhận của giáo viên).

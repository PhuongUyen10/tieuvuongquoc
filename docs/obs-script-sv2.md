# Kịch bản quay Video OBS giảng giải & Luyện sửa nhanh 5 phút (SV2)

> Theo **Mục 18 (30% điểm)**: mỗi trang giao diện đã duyệt = 1 video OBS (5–8 phút) có đủ **khuôn mặt + giọng nói + Figma + code + sửa nhỏ tại chỗ + commit GitHub + chứng minh làm lại được**.

---

## 1. Quy tắc đặt tên file video OBS của SV2
- `SV2-01-teacher-dashboard.mp4`
- `SV2-03-teacher-event-manage.mp4`
- `SV2-04-teacher-timeline-build.mp4`
- `SV2-05-teacher-causality-build.mp4`
- `SV2-06-teacher-assignment.mp4`
- `SV2-07-register-forgot-notifications.mp4` (hoặc tách riêng 3 video cho 3 trang dùng chung)

---

## 2. Cấu trúc 7 bước chuẩn trong MỖI video OBS (5–7 phút)

1. **Giới thiệu (20 giây)**: Bật webcam + mic, nêu họ tên (Đỗ Phạm Phương Uyên — SV2), tên màn hình và mục đích nghiệp vụ.
2. **Mở Figma (45 giây)**: Mở đúng frame trên trang `Uyên_Giáo Viên (SV2)` (hoặc ảnh trong `design/mockups/sv2/`), giải thích vì sao chọn bố cục 2–3 cột, bảng màu giấy sử liệu `#F7F3EA` + đỏ son `#7E1B2C`, và cách thể hiện 9 trạng thái.
3. **Mở đúng bộ 3 file HTML / CSS / JS (45 giây)**:
   - Mở `pages/<tên-trang>.html`, `css/sv2/<tên-trang>.css`, `js/modules/<tên-file>.js`.
   - Chỉ rõ phần `#app.app-view[data-state="loading|ready|empty|error"]` và thẻ ngữ nghĩa (`<header>`, `<aside>`, `<main>`, `<section>`).
4. **Demo chạy thật + giải thích logic JS (2 phút)**:
   - Chạy `python -m http.server 8000` và mở trang trên trình duyệt.
   - Demo thao tác chính (CRUD / kéo thả / nối SVG / chấm bài / đa nhiệm `Ctrl+K` & ngăn kéo trượt).
   - Thêm `?state=empty` và `?state=error` vào URL để demo đủ trạng thái rỗng/lỗi + bấm **Thử tải lại**.
   - Co cửa sổ xuống `390px` (DevTools Mobile) chứng minh responsive không tràn ngang.
5. **Thực hiện 1 thay đổi nhỏ tại chỗ & chạy lại chứng minh (1 phút)** — chọn 1 gợi ý ở mục 3 bên dưới!
6. **Commit thay đổi đó lên GitHub (45 giây)**:
   ```bash
   git checkout feat/sv2-teacher-workspace
   git add <file-vừa-sửa>
   git commit -m "feat(sv2): <mô tả rõ thay đổi nhỏ vừa làm>"
   git push origin feat/sv2-teacher-workspace
   ```
7. **Tổng kết (20 giây)**: Xác nhận commit đã hiện trên GitHub và tóm tắt điều nắm vững.

---

## 3. Gợi ý bài sửa nhanh tại chỗ (5 phút) cho từng trang khi quay OBS / bảo vệ

| Trang | Thay đổi nhỏ dễ làm & dễ giải thích | File & chỗ cần sửa |
|---|---|---|
| `teacher-dashboard.html` | Đổi màu 1 cột biểu đồ phổ điểm hoặc thêm 1 hoạt động mẫu / lọc theo lớp `10A1` | `js/modules/teacher-dashboard.js` (mảng `colors` trong `renderHistogram` hoặc hàm lọc `acts`) |
| `teacher-event-manage.html` | Thêm bộ lọc theo **Trạng thái** (`Công khai / Chờ duyệt / Lưu trữ`) hoặc chuyển bảng sang **Gallery minh họa** mặc định | `pages/teacher-event-manage.html` (thêm `<select>`) + `js/modules/teacher-events.js` (hàm `render`) |
| `teacher-timeline-build.html` | Thêm nút **Di chuyển lên / xuống** (↑/↓) bên cạnh kéo thả cho người dùng bàn phím/mobile | `js/modules/teacher-timeline.js` (hàm `render` + hoán đổi phần tử `milestones[idx]`) |
| `teacher-causality-build.html` | Đổi điều kiện độ dài giải thích từ `20` thành `30` ký tự hoặc thêm loại quan hệ thứ 4 *"Bước ngoặt lịch sử"* | `pages/teacher-causality-build.html` (`<option>`) + `js/modules/teacher-causality.js` (`reason.length >= 30`) |
| `teacher-assignment.html` | Thêm kiểm tra: nếu điểm `< 5` thì tự cảnh báo gợi ý bấm **Yêu cầu làm lại** | `js/modules/teacher-assignment.js` (hàm `handleGrade`) |
| `register.html` | Thêm 1 lớp mới `12A1` vào dropdown Chọn lớp và kiểm tra đăng ký | `pages/register.html` (`<select id="reg-class">`) |

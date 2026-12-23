# Kịch bản quay Video OBS giảng giải & Luyện sửa nhanh 5 phút (SV1)

> Theo **Mục 18 (30% điểm)**: mỗi trang giao diện đã duyệt = 1 video OBS (5–8 phút) có đủ **khuôn mặt + giọng nói + Figma + code + sửa nhỏ tại chỗ + commit GitHub + chứng minh làm lại được**.

---

## 1. Quy tắc đặt tên file video OBS của SV1
- `SV1-01-trang-chu-khach.mp4`
- `SV1-04-student-dashboard.mp4`
- `SV1-05-student-timeline.mp4`
- `SV1-06-student-causality.mp4`
- `SV1-07-student-quiz.mp4`
- `SV1-08-student-submission.mp4`
- `CH-01-login-403-404.mp4` (dùng chung: đăng nhập + trang lỗi)

---

## 2. Cấu trúc 7 bước chuẩn trong MỖI video OBS (5–7 phút)

1. **Giới thiệu (20 giây)**: Bật webcam + mic, nêu họ tên (Thảo — SV1), tên màn hình và mục đích nghiệp vụ.
2. **Mở Figma (45 giây)**: Mở đúng frame trong trang Figma SV1 (hoặc ảnh trong `design/mockups/sv1/sv1-0X-...png` và `design/mockups/sv1/states/`), giải thích bố cục, bảng màu giấy sử liệu `#F7F3EA` + đỏ son `#7E1B2C` + vàng đồng `#C8963E`, font `Be Vietnam Pro` / `Playfair Display`.
3. **Mở đúng bộ 3 file HTML / CSS / JS (45 giây)**:
   - Mở `pages/<tên-trang>.html`, `css/sv1/<tên-trang>.css`, `js/modules/<tên-file>.js`.
   - Chỉ rõ `#app.app-view[data-state="loading|ready|empty|error|success|disabled|biz"]`, các `.layer-*`, `.layer-biz [data-biz]` và thẻ ngữ nghĩa (`<header>`, `<nav>`, `<main>`, `<aside>`, `<section>`).
4. **Demo chạy thật + giải thích logic JS (2 phút)**:
   - Chạy `python3 -m http.server 8000` rồi mở `http://localhost:8000/pages/<tên-trang>.html`.
   - Demo thao tác chính: lọc thời kỳ / tìm kiếm không dấu / `?era=`; chọn mốc trên sơ đồ SVG và thu phóng; làm quiz → nộp → làm lại; nộp bài → hủy → tự lưu nháp; mở `Ctrl+K` và ngăn kéo đa nhiệm.
   - Thêm `?state=empty`, `?state=error`, `?state=success`, `?state=disabled` và trạng thái nghiệp vụ (`?state=pending|rejected|completed|archived`) để demo đủ trạng thái + bấm **Thử tải lại**.
   - Co cửa sổ xuống `375px` (DevTools Mobile) chứng minh responsive không tràn ngang.
5. **Thực hiện 1 thay đổi nhỏ tại chỗ & chạy lại chứng minh (1 phút)** — chọn 1 gợi ý ở mục 3 bên dưới!
6. **Commit thay đổi đó lên GitHub (45 giây)**:
   ```bash
   git add <file-vừa-sửa>
   git commit -m "feat(sv1): <mô tả rõ thay đổi nhỏ vừa làm>"
   git push origin sync/main-all
   ```
7. **Tổng kết (20 giây)**: Xác nhận commit đã hiện trên GitHub và tóm tắt điều nắm vững.

---

## 3. Gợi ý bài sửa nhanh tại chỗ (5 phút) cho từng trang khi quay OBS / bảo vệ

| Trang | Thay đổi nhỏ dễ làm & dễ giải thích | File & chỗ cần sửa |
|---|---|---|
| `index.html` | Thêm 1 giai đoạn nổi bật thứ 5 hoặc đổi câu mô tả hero | `js/modules/guest-home.js` (danh sách `FEATURED` / nội dung hero trong HTML) |
| `login.html` | Thêm 1 tài khoản demo mới (giáo viên) vào hàng nút demo | `pages/login.html` (`[data-demo]`) + `js/modules/auth.js` |
| `student-dashboard.html` | Đổi nhãn lời chào hoặc thêm 1 dòng hoạt động mẫu trong bảng | `js/modules/student-dashboard.js` (`greetingFor`, `activityItems`) |
| `student-timeline.html` | Đổi từ khóa gợi ý ở ô tìm kiếm hoặc sắp xếp thứ tự chip thời kỳ | `pages/student-timeline.html` (`#st-tl-search` placeholder) / `js/modules/student-timeline.js` (`renderChips`) |
| `student-causality.html` | Đổi màu mũi tên gián tiếp hoặc bán kính nút mốc (`r="15"`) | `js/modules/student-causality.js` (`drawGraph`, marker `st-arr-indirect`), `css/sv1/causality.css` |
| `student-quiz.html` | Đổi mốc tính điểm (VD từ 6 câu lên hệ số 10) hoặc thêm câu hỏi thứ 7 | `js/modules/student-quiz.js` (`resultScore = Math.round(...)`) / `js/sv1-data.js` (`QUIZ.questions`) |
| `student-submission.html` | Đổi `MIN_CHARS` từ 40 lên 60 ký tự hoặc bỏ giới hạn đuôi tệp `.html` | `js/modules/student-submission.js` (`MIN_CHARS`, `acceptFile`) |
| `403.html` / `404.html` | Đổi câu hướng dẫn hoặc đổi mã lỗi hiển thị | `pages/403.html`, `pages/404.html` |

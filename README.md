# SỬ VIỆT · TimeLine — BTL-09 (CSE122) · Phần của SV2

Website hỗ trợ giảng dạy và học tập môn Lịch sử Việt Nam bằng **trục thời gian tương tác**, **sơ đồ nhân – quả SVG** và **giao – chấm bài tự luận**.

Nhánh `sv2-only` chứa trọn vẹn phần thực hiện của **SV2 — Đỗ Phạm Phương Uyên** (Giáo viên 5 màn hình + Dùng chung 3 màn hình + Mockup Figma + Tài liệu AI), chạy độc lập trên web tĩnh (HTML5 + CSS + JavaScript thuần, không cần build).

---

## 1. Chạy thử nhanh

Chạy qua HTTP server cục bộ tại thư mục gốc:

```bash
# Cách 1: Python 3
python -m http.server 8000

# Cách 2: Node.js
npx serve .
```

Sau đó mở 8 màn hình của SV2:

### Khu vực Giáo viên (5 trang — Figma `Uyên_Giáo Viên (SV2)`)
- **SV2-01 · Tổng quan lớp học**: <http://localhost:8000/pages/teacher-dashboard.html>
- **SV2-03 · Quản lý sự kiện (CRUD)**: <http://localhost:8000/pages/teacher-event-manage.html>
- **SV2-04 · Dựng trục thời gian**: <http://localhost:8000/pages/teacher-timeline-build.html>
- **SV2-05 · Dựng sơ đồ nhân – quả**: <http://localhost:8000/pages/teacher-causality-build.html>
- **SV2-06 · Giao & chấm bài**: <http://localhost:8000/pages/teacher-assignment.html>

### Màn hình Dùng chung (3 trang)
- **SV1-03 · Đăng ký tài khoản**: <http://localhost:8000/pages/register.html>
- **CH-02 · Quên mật khẩu (OTP 3 bước)**: <http://localhost:8000/pages/forgot-password.html>
- **CH-05 · Trung tâm thông báo**: <http://localhost:8000/pages/notifications.html>

> Mở trực tiếp bằng `file://` vẫn chạy được vì `js/api.js` và `js/modules/teacher-store.js` có sẵn dữ liệu seed lưu vào `localStorage`.

---

## 2. Cấu trúc thư mục (SV2)

```text
.
├── README.md
├── db.json                              # Dữ liệu seed nền tảng dùng chung cho js/api.js
├── css/
│   ├── style.css                        # Design tokens (:root) và khung giao diện nền dùng chung
│   ├── responsive.css                   # Breakpoints responsive nền (1100 / 900 / 720 / 520px)
│   └── sv2/                             # CSS tách riêng theo từng trang của SV2 (kèm responsive riêng)
│       ├── teacher-dashboard.css
│       ├── teacher-event-manage.css
│       ├── teacher-timeline-build.css
│       ├── teacher-causality-build.css
│       ├── teacher-assignment.css
│       ├── auth.css
│       └── notifications.css
├── js/
│   ├── api.js                           # Core mock API & UI helper dùng chung (LocalStorage, toast, runView)
│   └── modules/
│       ├── teacher-store.js             # Kho dữ liệu LocalStorage cho Giáo viên & Thông báo
│       ├── teacher-dashboard.js         # Tổng quan lớp học + biểu đồ cột SVG phổ điểm quiz
│       ├── teacher-events.js            # CRUD sự kiện lịch sử, lọc/sắp xếp, lưu trữ hàng loạt, gợi ý AI
│       ├── teacher-timeline.js          # Dựng trục thời gian kéo thả Drag & Drop + xem trước phía HS
│       ├── teacher-causality.js         # Sơ đồ SVG nhân – quả tương tác + lưu trữ / khôi phục liên kết
│       ├── teacher-assignment.js        # Giao bài, đóng/mở lại, chấm Đạt / Yêu cầu làm lại
│       ├── register-forgot.js           # Đăng ký tài khoản + Quên mật khẩu 3 bước OTP
│       └── notifications.js             # Trung tâm thông báo + lọc 5 danh mục + đánh dấu đã đọc
├── pages/
│   ├── teacher-dashboard.html
│   ├── teacher-event-manage.html
│   ├── teacher-timeline-build.html
│   ├── teacher-causality-build.html
│   ├── teacher-assignment.html
│   ├── register.html
│   ├── forgot-password.html
│   └── notifications.html
├── design/
│   ├── figma-link.txt                   # Link file Figma thiết kế của SV2
│   └── mockups/sv2/                     # 8 ảnh mockup PNG (1024×640) xuất trực tiếp từ Figma
│       ├── SV2-01-teacher-dashboard.png
│       ├── SV2-03-teacher-event-manage.png
│       ├── SV2-04-teacher-timeline-build.png
│       ├── SV2-05-teacher-causality-build.png
│       ├── SV2-06-teacher-assignment.png
│       ├── SV1-03-register.png
│       ├── CH-02-forgot-password.png
│       └── CH-05-notifications.png
└── docs/
    └── ai-usage-report.md               # Khai báo sử dụng công cụ AI (Mục 14 & Mục 21)
```

---

## 3. Chức năng chi tiết theo từng màn hình

1. **Tổng quan lớp học (`teacher-dashboard.html`)**: Banner nhắc bài chờ chấm (tự chuyển Hoàn thành khi chấm hết), 4 thẻ KPI, bảng tiến độ 3 lớp (`10A1`, `10A2`, `11A1`), biểu đồ cột SVG phổ điểm quiz tuần, bảng hoạt động gần đây có tìm kiếm nhanh và nút đặt lại dữ liệu GV.
2. **Quản lý sự kiện (`teacher-event-manage.html`)**: Kho 23 sự kiện lịch sử Việt Nam + bản nháp AI (`ai1`) + bản lưu trữ (`10b`), CRUD đầy đủ, tìm kiếm tên/năm, lọc theo thời kỳ, sắp xếp, lưu trữ hàng loạt / khôi phục, validation năm kết thúc ≥ năm bắt đầu, và tính năng **✨ AI gợi ý sự kiện** mô phỏng có giải thích.
3. **Dựng trục thời gian (`teacher-timeline-build.html`)**: Bố cục 3 cột (Kho sự kiện → Trục đang dựng → Thuộc tính mốc), bấm để thêm mốc, kéo thả **HTML5 Drag & Drop** đổi thứ tự, tự cảnh báo khi sai niên đại, nút **⇅ Tự sắp xếp theo năm**, modal **Xem thử phía HS**, và **Công khai trục**.
4. **Dựng sơ đồ nhân – quả (`teacher-causality-build.html`)**: Sơ đồ SVG tương tác hiển thị các nút sự kiện theo màu thời kỳ và mũi tên cong có hướng. Bấm lần lượt 2 nút để nối Nguyên nhân → Kết quả, bấm mũi tên xem giải thích cơ chế; kiểm tra Nguyên nhân ≠ Kết quả, không trùng liên kết, giải thích ≥ 20 ký tự; hỗ trợ lưu trữ / khôi phục liên kết.
5. **Giao & chấm bài (`teacher-assignment.html`)**: Bảng bài tập đã giao (`Đang mở` / `Đã lưu trữ`), form giao bài mới, khu vực chấm bài với nút **Đạt** (chuyển `Hoàn thành` + đồng bộ điểm vào `scores` & `auditLog` qua `js/api.js`) và **Yêu cầu làm lại** (`Bị từ chối` kèm lý do).
6. **Đăng ký tài khoản (`register.html`)**: Validation real-time (họ tên, email, trùng email, mật khẩu ≥ 8 ký tự gồm chữ & số, xác nhận mật khẩu, điều khoản). Học sinh kích hoạt ngay; Giáo viên lưu ở trạng thái `Đang chờ` Admin duyệt.
7. **Quên mật khẩu (`forgot-password.html`)**: Luồng 3 bước `Email → Mã OTP (6 chữ số demo) → Mật khẩu mới`.
8. **Thông báo (`notifications.html`)**: Lọc theo 5 danh mục (`Tất cả`, `Điểm & phản hồi`, `Hạn nộp`, `Nhân quả`, `Hệ thống`), bấm vào thông báo để đánh dấu đã đọc và nút đánh dấu tất cả đã đọc.

---

## 4. Bao phủ 9 trạng thái giao diện & Cách demo

- **Đang tải / Rỗng / Lỗi**: Mở URL bình thường để thấy `Đang tải` → `Màn chính`; thêm `?state=empty` hoặc `?state=error` vào cuối URL bất kỳ trang nào (VD: `teacher-event-manage.html?state=error`) rồi bấm **Thử tải lại** để kiểm thử.
- **Thành công / Vô hiệu hóa / Đang chờ / Bị từ chối / Hoàn thành / Đã lưu trữ**: Thể hiện trực tiếp qua badge màu, toast phản hồi, nút bị khóa khi dữ liệu chưa hợp lệ (VD: 0 mốc trên trục, Nguyên nhân = Kết quả, chưa nhập điểm/phản hồi) và dòng `.arch` khi lưu trữ mềm.

---

## 5. Tài liệu & Khai báo AI

- Liên kết Figma: `design/figma-link.txt`
- Ảnh mockup PNG (8/8 trang): `design/mockups/sv2/`
- Khai báo công cụ AI đầy đủ theo Mục 14 & Mục 21: `docs/ai-usage-report.md`

# SỬ VIỆT · TimeLine — BTL-09 (CSE122)

Website học Lịch sử Việt Nam bằng **trục thời gian tương tác**, **thử thách trắc nghiệm** và **quản trị nội dung**. Kho bài tập lớn môn CSE122, nhóm thực hiện trên nền web tĩnh (HTML + CSS + JavaScript thuần, không cần build).

Phần trong nhánh này là **phần của SV3 — Mai Thị Quyên** (Quản trị viên + Khách + dùng chung + core API), được dựng theo đúng phân vai và cấu trúc thư mục nhóm.

---

## 1. Chạy thử nhanh

Do trang gọi `fetch('../db.json')`, nên chạy qua HTTP server cục bộ (không bắt buộc cài thêm gì):

```bash
# Cách 1: Python 3 (có sẵn trên macOS/Linux/Windows)
python -m http.server 8000

# Cách 2: Node.js
npx serve .
```

Sau đó mở:

- Khách — Tổng quan: <http://localhost:8000/pages/visitor-stem-overview.html>
- Khách — Xem thử thử thách: <http://localhost:8000/pages/visitor-challenge-preview.html>
- Khách — Gửi phản hồi: <http://localhost:8000/pages/visitor-topic-feedback.html>
- Dùng chung — Hồ sơ (mọi vai trò): <http://localhost:8000/pages/profile.html>
- Dùng chung — Cài đặt (mọi vai trò): <http://localhost:8000/pages/settings.html>
- Quản trị — Tổng quan: <http://localhost:8000/pages/admin-dashboard.html>
- Quản trị — Tài khoản: <http://localhost:8000/pages/admin-user-management.html>
- Quản trị — Cấu hình: <http://localhost:8000/pages/admin-program-config.html>

> Mở trực tiếp bằng `file://` vẫn chạy được: `js/api.js` có sẵn bản seed nhúng (`FALLBACK_DB`) khi `fetch` bị chặn.

---

## 2. Cấu trúc thư mục

```text
.
├── db.json                  # Dữ liệu mẫu dùng chung (users, subjects, projects, tasks, challenges,
│                            #   submissions, scores, feedbacks, config, meta.activity7d, meta.auditLog)
├── css/
│   ├── style.css            # Design tokens, layout, component dùng chung + vùng .ad-* (Admin) & .vs-* (Visitor/Học sinh)
│   └── responsive.css       # Breakpoints 1100 / 900 / 720 / 520px
├── js/
│   ├── api.js               # Core mock API dùng chung: db.json ↔ LocalStorage, CRUD, config, audit, stats, UI helper
│   └── modules/
│       ├── visitor.js       # 3 trang Khách (tổng quan, xem thử + quiz, gửi phản hồi)
│       ├── profile-settings.js # Hồ sơ cá nhân + Cài đặt trải nghiệm + Đổi mật khẩu
│       ├── admin-dashboard.js  # Tổng quan quản trị (KPI, biểu đồ, kiểm duyệt phản hồi, nhật ký)
│       ├── admin-users.js      # Quản lý tài khoản (sửa thông tin, gán lớp/khối, duyệt/từ chối/khóa mềm/lưu trữ/vai trò)
│       └── admin-config.js     # Cấu hình giai đoạn lịch sử, chủ đề hiển thị, ngưỡng huy hiệu
├── pages/
│   ├── visitor-stem-overview.html
│   ├── visitor-challenge-preview.html
│   ├── visitor-topic-feedback.html
│   ├── profile.html
│   ├── settings.html
│   ├── admin-dashboard.html
│   ├── admin-user-management.html
│   └── admin-program-config.html
└── design/
    └── mockups/sv3/         # Ảnh mockup tham chiếu (Figma → PNG) cho các màn SV3 phụ trách
```

Các vùng giao diện dành cho thành viên khác đã được chừa sẵn trong `css/style.css`:

- `.st-*`, `.auth-*` — vùng của **SV1** (học sinh, xác thực).
- `.tc-*`, `.lb-*` — vùng của **SV2** (trắc nghiệm, bảng xếp hạng).
- `.ad-*`, `.vs-*` — vùng của **SV3** (quản trị, khách, hồ sơ, cài đặt).
- Các biến màu/typography dùng chung nằm trong `:root` của `css/style.css`.

---

## 3. Kiến trúc dữ liệu & `js/api.js`

`window.SV = { api, ui, config, ENTITIES, ApiError }`

### Mock API

- Đọc `../db.json` bằng `fetch(..., { cache: 'no-store' })`, chuẩn hoá rồi lưu vào `localStorage` với khóa `sviet_timeline_db_v1`.
- Nếu `fetch` thất bại (ví dụ mở `file://`) → dùng `FALLBACK_DB` nhúng sẵn trong `api.js`.
- Mọi thao tác đi qua `api` đều có **độ trễ giả lập ~240ms (±90ms)**, bắt lỗi và ném `ApiError` có `code`.
- Phương thức chính: `get(resource, query)`, `getById`, `getAll`, `post`, `put`, `patch`, `remove`, `softDelete`, `getConfig`, `updateConfig`, `logAudit`, `stats`, `reset`, `source`, `forcedState`.
- Sau mỗi lần ghi, dữ liệu tự đồng bộ vào `localStorage` và phát sự kiện `sviet:db-changed`.
- Bấm **“Đặt lại dữ liệu mẫu”** ở Tổng quan quản trị (hoặc `api.reset()`) để xoá thay đổi LocalStorage và nạp lại `db.json` gốc.

### Thực thể trong `db.json`

| Khóa | Nội dung |
|---|---|
| `users` | Người dùng (học sinh, giáo viên, quản trị) với trạng thái `active / pending / rejected / disabled / archived` |
| `subjects` | Giai đoạn lịch sử (màu, khoảng năm, trạng thái `active / disabled / archived`, `featured`) |
| `projects`, `tasks` | Đồ án và đầu việc học tập |
| `challenges` | Thử thách theo giai đoạn, gồm câu hỏi trắc nghiệm và `milestoneYear` |
| `submissions` | Bài nộp (`completed / pending / rejected`…) |
| `scores` | Điểm và huy hiệu |
| `feedbacks` | Phản hồi chủ đề từ Khách (`new / reviewed`) |
| `config` | Cấu hình toàn hệ: `badgeThresholds`, `toggles` |
| `meta` | `schemaVersion`, `activity7d`, `auditLog`, `updatedAt` |

### UI helper trong `js/api.js`

`toast`, `escapeHtml`, `formatDate`, `timeOnly`, `initials`, `roleLabel`, `statusInfo`, `statusBadge`, `debounce`, `setViewState`, `runView`, `getPrefs/savePrefs/applyPrefs`, `initShell`, `confirmDialog`.

---

## 4. Trạng thái giao diện & cách demo

Mỗi trang dùng state machine `#app.app-view[data-state="loading|ready|empty|error|success|disabled|biz"]`; các layer trạng thái được dựng **theo đúng frame Figma** (`D:\code\web\btl\mockups\states\`): banner full-width sát trên, padding `30px 36px`, skeleton 5 dòng + hint `Đang đồng bộ dữ liệu từ mock API…`, `.box-empty` nét đứt, `.box-error` kèm mã lỗi + 2 nút **Thử tải lại** / **Xem bản lưu cục bộ**, `.box-success`, `.box-warn`, `.box-arch`.

- **Đang tải**: skeleton hiển thị khi chờ mock API (~240ms); thêm `?state=loading` để giữ skeleton cố định khi quay demo.
- **Rỗng**: thêm `?state=empty` → `.box-empty` "Chưa có dữ liệu" (không nút, giống Figma).
- **Lỗi + thử lại**: thêm `?state=error` → `.box-error` kèm mã lỗi (vd `ERR_SET_500`) + nút **Thử tải lại** (xoá tham số và tải lại) / **Xem bản lưu cục bộ** (mở dữ liệu LocalStorage, hiện toast như Figma).
- **Thành công / Vô hiệu hóa**: `?state=success`, `?state=disabled` hiển thị layer `.box-success` / khối nút khóa demo.
- **Nghiệp vụ** (`data-state="biz"` + `data-biz`): `?state=pending|rejected|completed|archived` tại các trang có frame tương ứng:
  - `admin-user-management.html`: cả 4 trạng thái `pending`, `rejected`, `completed`, `archived`.
  - `admin-dashboard.html`: `pending`.
  - `admin-program-config.html`: `archived`.
  - `visitor-stem-overview.html`, `visitor-challenge-preview.html`: `archived`.
- Ngoài ra các trạng thái nghiệp vụ vẫn hiển thị động trong trang bình thường (badge màu, hành động ở bảng tài khoản, phản hồi, hồ sơ).

Tham số demo hữu ích:

- `profile.html?user=u02` hoặc `?user=u10` — xem hồ sơ người dùng khác (phân quyền hiển thị).
- `visitor-challenge-preview.html?subject=s04` — lọc thử thách theo thời kỳ; `?challenge=c01` — chọn sẵn một thử thách.
- `visitor-topic-feedback.html?subject=s06` — chọn sẵn giai đoạn trong form phản hồi.
- Mọi trang SV3: `?state=loading`, `?state=empty`, `?state=error`, `?state=success`, `?state=disabled` (và các state nghiệp vụ nêu trên).

Tùy chọn giao diện ở `settings.html` được lưu trong `localStorage` (`sviet_prefs_v1`), áp dụng cho **tất cả** các trang SV3 và tự khôi phục khi tải lại:

- Chủ đề: `paper` (Giấy sử liệu) / `light` (Sáng) / `dark` (Tối) → `html[data-theme]`
- Cỡ chữ nội dung 12–20px → `--content-fs`
- Mật độ: `cozy` / `compact` → `html[data-density]`
- Bật/tắt thông báo & hiệu ứng chuyển động → `html[data-motion="off"]`

---

## 5. Chức năng theo trang (phần SV3)

### Khách
- **Tổng quan** (`visitor-stem-overview.html`): hero giới thiệu, thống kê từ dữ liệu thật (mốc, giai đoạn đang hiển thị, thử thách công khai, câu hỏi mẫu), thẻ giai đoạn lọc theo trạng thái, liên kết xem thử/gửi phản hồi; nút đăng ký hiển thị thông báo “thuộc phần SV2”.
- **Xem thử thử thách** (`visitor-challenge-preview.html`): trục thời gian các mốc công khai, lọc theo thời kỳ, xem chi tiết (độ khó, thời gian gợi ý, số câu), làm quiz thử ngay trên trang (chọn đáp án → kiểm tra → giải thích → kết quả, không lưu điểm); chế độ Khách chỉ đọc.
- **Gửi phản hồi** (`visitor-topic-feedback.html`): form có kiểm tra họ tên/email/tiêu đề/nội dung, đếm ký tự, gửi vào bảng `feedbacks` với trạng thái `new`, cập nhật danh sách “Phản hồi gần đây”, ghi audit log; danh sách công khai không lộ email.

### Dùng chung (mọi vai trò)
- **Hồ sơ** (`profile.html`): thẻ tổng quan (học sinh: mốc đã học, điểm TB, chuỗi ngày, lớp; giáo viên/quản trị: ẩn thống kê học tập và ô lớp), chế độ xem → **Chỉnh sửa** mở khóa form, validate (kể cả chặn **trùng email** với tài khoản khác), nút **Lưu thay đổi** chỉ bật khi dữ liệu hợp lệ và thực sự thay đổi, **Hủy** khôi phục dữ liệu gốc; xem người dùng khác bằng `?user=u02|u05|u10`.
- **Cài đặt** (`settings.html`): đổi chủ đề, cỡ chữ, mật độ, bật/tắt thông báo và hiệu ứng; khung xem trước cập nhật trực tiếp; nút **Mặc định** khôi phục thiết lập ban đầu; **Đổi mật khẩu** (mật khẩu hiện tại/mới/xác nhận, kiểm tra mật khẩu hiện tại đúng, mới 8–64 ký tự gồm chữ và số, khác mật khẩu cũ, xác nhận khớp; lưu vào `users` + audit log; hỗ trợ `?user=`). Mật khẩu mẫu ban đầu của mọi tài khoản: `Sviet@123`.

### Quản trị
- **Tổng quan** (`admin-dashboard.html`): KPI, biểu đồ đường 7 ngày (bài nộp & lượt học), biểu đồ vành khuyên cơ cấu vai trò, banner chờ duyệt, kiểm duyệt phản hồi (`Mới ↔ Đã xem`), nhật ký kiểm toán, nút đặt lại dữ liệu mẫu.
- **Quản lý tài khoản** (`admin-user-management.html`): tìm kiếm/lọc theo vai trò & trạng thái, tạo tài khoản (validate họ tên, email, trùng email), **Sửa thông tin** (họ tên, email, vai trò, lớp; chặn trùng email), **gán lớp/khối trực tiếp** cho học sinh ngay trong bảng, đổi vai trò, duyệt/từ chối giáo viên mới, **vô hiệu hóa kèm lý do** (khoá mềm, mở khóa lại được), lưu trữ mềm/khôi phục; chặn thao tác hạ quyền/khoá/lưu trữ **quản trị viên đang hoạt động cuối cùng**.
- **Cấu hình chương trình** (`admin-program-config.html`): bảng giai đoạn lịch sử (màu, mã, khoảng năm), thêm/sửa giai đoạn với kiểm tra số nguyên & **chồng lấn khoảng năm**, tạm ẩn/bật lại/lưu trữ/khôi phục; bật/tắt chủ đề hiển thị (`config.toggles`); cấu hình ngưỡng huy hiệu Đồng/Bạc/Vàng (`config.badgeThresholds`) kèm xem trước; mọi thay đổi ghi audit log.

---

## 6. Dữ liệu demo

- 10 người dùng: 5 học sinh (u01–u04, u09 lưu trữ), 4 giáo viên (u05–u07 chờ duyệt, u08 bị từ chối), 1 quản trị (u10).
- 14 giai đoạn lịch sử: 12 đang hoạt động, 1 tạm ẩn (`s13`), 1 lưu trữ (`s14`).
- 7 thử thách: 6 công khai (c01–c06), 1 lưu trữ (`c07`).
- 5 phản hồi mẫu, 8 bài nộp, điểm và huy hiệu, nhật ký kiểm toán `au01–au05`.
- Tài khoản demo chính: `minhanh@sviet.vn` (học sinh 10A1), `admin@sviet.vn` (quản trị). Mật khẩu mẫu ban đầu của mọi tài khoản: `Sviet@123` (chỉ phục vụ demo mock API; đổi được ở trang Cài đặt).

---

## 7. Responsive

- Breakpoints: `1100px` (topbar gọn, menu hamburger, sidebar thành thanh cuộn ngang), `900px`, `720px` (bảng `.mt-cards` chuyển thành thẻ dọc trên mobile, form 1 cột, modal full-width), `520px`.
- Đã kiểm tra không tràn ngang và không lỗi console ở **390×844** và **1440×900** cho cả 8 trang.

---

## 8. Thiết kế & ghi chú

- Mockup tham chiếu: `design/mockups/sv3/` (SV3-01, SV3-02, SV3-04, CH-03, CH-04, SV1-01, SV1-02).
- Bảng màu & font lấy theo thiết kế Figma: `Be Vietnam Pro`, `Playfair Display`, tông giấy sử liệu `#F7F3EA` / đỏ son `#7E1B2C` / vàng đồng `#C8963E`.
- Không lưu token hay thông tin đăng nhập thật trong kho mã; dữ liệu demo (kể cả mật khẩu mock khi đổi ở trang Cài đặt) chỉ tồn tại trong `localStorage` của trình duyệt.
- Sản phẩm có sử dụng công cụ AI để hỗ trợ soạn mã nguồn và kiểm thử; nhóm đã rà soát, chạy thử và chịu trách nhiệm về nội dung.

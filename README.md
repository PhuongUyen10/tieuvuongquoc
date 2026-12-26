# SỬ VIỆT · TimeLine — BTL-09 (CSE122)

Website học Lịch sử Việt Nam trực quan bằng **trục thời gian tương tác**, **sơ đồ nhân – quả SVG**, **quiz ôn tập** và **hệ thống quản lý lớp học / nội dung**. Dự án bài tập lớn môn **CSE122**, xây dựng trên nền web tĩnh thuần (**HTML5 + CSS3 + JavaScript thuần**, không dùng Bootstrap hay framework ngoài, không cần bước build).

## Phân công tích hợp (3 thành viên · 25 trang)

| Thành viên | Vai trò phụ trách | Số màn hình | Điểm nhấn kỹ thuật |
|---|---|---:|---|
| **SV1 — Thảo** | Khách (Trang chủ), Đăng nhập, Lỗi 403/404, Học sinh | 9 trang | Phiên đăng nhập & Role Guard (`js/main.js`), 23 ảnh lịch sử thật, trục 23 mốc, sơ đồ nhân quả 18 mốc, quiz 6 câu + lịch sử, nộp bài & đa nhiệm `Ctrl+K` |
| **SV2 — Đỗ Phạm Phương Uyên** | Giáo viên (5), Dùng chung: Đăng ký, Quên mật khẩu, Thông báo (3) | 8 trang | CSS tách riêng (`css/sv2/`), Gallery minh họa 25 sự kiện + gợi ý AI, dựng trục kéo thả Drag & Drop, sơ đồ nhân quả SVG, giao & chấm bài đồng bộ 2 chiều Mock API, đa nhiệm `Ctrl+K` & đủ 9 trạng thái trên 8/8 trang |
| **SV3 — Mai Thị Quyên** | Quản trị viên (3), Khách (3), Hồ sơ & Cài đặt (2) | 8 trang | Core Mock API (`js/api.js`, `db.json`), Design System gốc (`css/style.css`, `css/responsive.css`), quản lý người dùng & cấu hình thời kỳ/huy hiệu, đổi chủ đề & mật khẩu |

---

## 1. Chạy thử nhanh

Do các trang đọc dữ liệu mẫu qua `fetch('../db.json')`, nên chạy bằng HTTP server cục bộ tại thư mục gốc dự án:

```bash
# Cách 1: Python 3 (có sẵn trên Windows / macOS / Linux)
python -m http.server 8000

# Cách 2: Node.js
npx serve .
```

Sau đó mở cổng điều hướng chính: **<http://localhost:8000/index.html>** (hoặc mở trực tiếp từng nhóm màn hình):

| Khu vực | Danh sách trang (`http://localhost:8000/pages/...`) |
|---|---|
| **SV1 — Khách, Xác thực & Học sinh (9)** | `index.html`, `login.html`, `403.html`, `404.html`, `student-dashboard.html`, `student-timeline.html`, `student-causality.html`, `student-quiz.html`, `student-submission.html` |
| **SV2 — Giáo viên & Dùng chung (8)** | `teacher-dashboard.html`, `teacher-event-manage.html`, `teacher-timeline-build.html`, `teacher-causality-build.html`, `teacher-assignment.html`, `register.html`, `forgot-password.html`, `notifications.html` |
| **SV3 — Khách, Tài khoản & Quản trị (8)** | `visitor-stem-overview.html`, `visitor-challenge-preview.html`, `visitor-topic-feedback.html`, `profile.html`, `settings.html`, `admin-dashboard.html`, `admin-user-management.html`, `admin-program-config.html` |

> **Chế độ offline (`file://`)**: vẫn chạy được vì `js/api.js` đã nhúng sẵn `FALLBACK_DB` làm nguồn dự phòng khi trình duyệt chặn `fetch`.

---

## 2. Cấu trúc thư mục

```text
.
├── index.html                  # Cổng điều hướng nhanh tại thư mục gốc (hỗ trợ mở trực tiếp / GitHub Pages)
├── db.json                     # Cơ sở dữ liệu mock dùng chung (users, subjects, projects, tasks, challenges,
│                               #   submissions, scores, feedbacks, config, meta.activity7d, meta.auditLog)
├── assets/
│   └── images/lich-su/         # [SV1] 23 ảnh minh họa mốc lịch sử Việt Nam (JPG tối ưu)
├── css/
│   ├── style.css               # Design tokens (:root), layout, 9 lớp trạng thái dùng chung + vùng .ad-* / .vs-* (SV3)
│   ├── responsive.css          # Breakpoints dùng chung (1100 / 900 / 720 / 520px)
│   ├── sv1/                    # [SV1] 11 file CSS tách riêng (shell, footer, index, auth, dashboard, timeline, causality, quiz, submission, command, responsive)
│   └── sv2/                    # [SV2] 8 file CSS tách riêng theo từng trang + multitask.css (tiền tố .tc-*)
├── js/
│   ├── api.js                  # [SV3] Core Mock API (db.json ↔ LocalStorage, CRUD, config, auditLog, stats, UI helpers)
│   ├── main.js                 # [SV1] Phiên đăng nhập, Role Guard, shell Học sinh (window.SV1)
│   ├── sv1-data.js             # [SV1] Dữ liệu Học sinh (23 mốc, 9 liên kết nhân quả, tọa độ đồ thị, quiz, bài tập)
│   └── modules/
│       ├── guest-home.js, auth.js, student-*.js, sv1-command.js            # [SV1] 8 module Khách & Học sinh
│       ├── teacher-store.js, teacher-*.js, register-forgot.js,             # [SV2] 9 module Giáo viên, đa nhiệm
│       │   notifications.js                                                #       & Dùng chung (window.SV2)
│       └── visitor.js, profile-settings.js, admin-*.js                     # [SV3] 5 module Khách, Hồ sơ & Quản trị
├── pages/                      # Toàn bộ 25 trang HTML5 ngữ nghĩa của 3 thành viên
├── design/
│   ├── figma-link.txt          # Liên kết Figma BTL-09
│   └── mockups/
│       ├── sv1/                # [SV1] 12 mockup desktop/mobile + 17 ảnh trạng thái (states/)
│       ├── sv2/                # [SV2] 8 ảnh mockup PNG xuất từ Figma (SV2-01..06, SV1-03, CH-02, CH-05)
│       └── sv3/                # [SV3] 7 ảnh mockup PNG tham chiếu
└── docs/
    ├── project-proposal.md     # Đề cương đề tài
    ├── screen-list.md          # Bảng kiểm kê màn hình SV1 / SV2 / SV3
    ├── team-assignment.md      # Phân công nhóm & quy tắc phối hợp Git
    ├── ai-usage-report.md      # Báo cáo khai báo sử dụng AI (AI Usage Disclosure)
    └── obs-script-sv1.md       # Tài liệu demo phần SV1
```

**Quy ước phân vùng CSS tránh xung đột merge:**
- `.st-*`, `.auth-*` — khu vực **SV1** (`css/sv1/*.css`).
- `.tc-*` — khu vực **SV2** tách riêng từng trang (`css/sv2/*.css`).
- `.ad-*`, `.vs-*` — khu vực **SV3** (`css/style.css`).
- Biến màu, chữ và khoảng cách dùng chung tập trung tại `:root` trong `css/style.css`.

---

## 3. Chức năng chi tiết theo thành viên

### 3.1. Phần của SV1 — Thảo (Khách, Xác thực & Học sinh · 9 trang)
- **Trang chủ Khách (`pages/index.html`)**: hero giới thiệu, 4 thẻ thống kê từ dữ liệu thật (23 mốc · 12 thời kỳ · 9 quan hệ nhân quả · 120 câu hỏi), lưới giai đoạn nổi bật, tìm kiếm lọc trực tiếp và trạng thái rỗng/lưu trữ.
- **Đăng nhập (`pages/login.html`) & Trang lỗi (`pages/403.html`, `pages/404.html`)**: kiểm tra hợp lệ email/mật khẩu, hiện/ẩn mật khẩu, ghi nhớ đăng nhập, phân quyền điều hướng theo vai trò (Học sinh / Giáo viên / Quản trị), chặn tài khoản bị khóa/lưu trữ và tự chuyển tới `403.html` khi sai vai trò.
- **Tổng quan Học sinh (`pages/student-dashboard.html`)**: lời chào theo giờ, 4 thẻ KPI tiến độ, biểu đồ điểm 6 quiz gần nhất, thẻ tiếp tục học, bảng hoạt động lọc theo từ khóa và tự cập nhật khi làm quiz mới.
- **Trục thời gian tương tác (`pages/student-timeline.html`)**: lọc 12 thời kỳ, tìm kiếm không dấu, track 23 mốc kèm ảnh lịch sử thật, thẻ chi tiết mốc + khối nhân quả liên kết, đồng bộ URL `?m=` / `?era=` / `?q=`.
- **Sơ đồ nhân quả (`pages/student-causality.html`)**: đồ thị SVG 18 mốc · 9 liên kết (mũi tên liền/đứt), chọn bằng chuột hoặc bàn phím, thu phóng − / + / Vừa khung, chuyển sang đúng mốc trên trục thời gian.
- **Quiz ôn tập (`pages/student-quiz.html`)**: đề 6 câu, kiểm tra đáp án + giải thích từng câu, bảng tiến độ, lưu lịch sử vào `localStorage` (`sviet_sv1_quiz_history_v1`) và nút **Làm lại đề**.
- **Nộp bài & phản hồi (`pages/student-submission.html`)**: biểu mẫu tự luận (≥ 40 ký tự, đính kèm tệp kéo thả ≤ 10 MB), tự lưu nháp `sessionStorage`, nộp/hủy bài đồng bộ trực tiếp vào Mock API `submissions`.
- **Đa nhiệm (`js/modules/sv1-command.js`)**: `Ctrl/Cmd+K` chuyển nhanh, ngăn kéo đa nhiệm (tra mốc, bài nộp, ghi chú nhanh), đồng bộ đa tab và `@view-transition`.

### 3.2. Phần của SV2 — Đỗ Phạm Phương Uyên (Giáo viên & Dùng chung · 8 trang)
- **Tổng quan lớp (`pages/teacher-dashboard.html`)**: 4 thẻ KPI động (sĩ số 3 lớp 10A1/10A2/11A1, điểm TB khối, số bài chờ chấm đồng bộ live từ `SV.api`, số sự kiện), bảng tiến độ mốc, biểu đồ cột SVG phổ điểm quiz tuần và bảng hoạt động có tìm kiếm nhanh.
- **Quản lý sự kiện & Gallery (`pages/teacher-event-manage.html`)**: CRUD kho 25 sự kiện lịch sử (23 mốc chính + nháp AI `ai1` + bản lưu trữ `10b`), lọc theo thời kỳ, sắp xếp, lưu trữ mềm hàng loạt / khôi phục, nhập URL hình minh họa kèm xem trước, chuyển chế độ **🖼 Gallery minh họa**, nút **✨ AI gợi ý sự kiện** và liên kết chuyển tiếp sang Dựng trục / Nhân quả.
- **Dựng trục thời gian (`pages/teacher-timeline-build.html`)**: bố cục 3 cột (Kho sự kiện → Trục đang dựng kéo thả HTML5 Drag & Drop → Thuộc tính mốc), cảnh báo sai niên đại, tự sắp xếp theo năm, hộp thoại xem trước phía Học sinh và **Công khai trục** (ghi `auditLog`).
- **Dựng sơ đồ nhân – quả (`pages/teacher-causality-build.html`)**: đồ thị SVG tương tác (chọn 2 nút nối Nguyên nhân → Kết quả, bấm mũi tên xem giải thích), kiểm tra trùng & độ dài giải thích ≥ 20 ký tự, lưu trữ mềm / khôi phục, tự đẩy thông báo mới và ghi `auditLog`.
- **Giao & chấm bài (`pages/teacher-assignment.html`)**: giao bài mới, đóng/mở lại bài tập, đồng bộ hai chiều bài nộp từ SV1 (`SV2.syncApiSubmissions`), chấm **Đạt** hoặc **Yêu cầu làm lại** (ghi ngược trạng thái/điểm/phản hồi vào `submissions`, `scores`, `auditLog` và thông báo Học sinh).
- **Đăng ký tài khoản (`pages/register.html`)**: kiểm tra hợp lệ thời gian thực, chặn trùng email, lưu mật khẩu (`password`, `passwordUpdatedAt`) vào `users`; Học sinh kích hoạt ngay, Giáo viên chuyển trạng thái **Đang chờ** Admin duyệt.
- **Quên mật khẩu (`pages/forgot-password.html`)**: luồng 3 bước `Email → Mã OTP 6 số demo → Đặt lại mật khẩu mới`, cập nhật trực tiếp mật khẩu xuống bảng `users` qua `SV.api.patch` và ghi nhật ký bảo mật.
- **Trung tâm thông báo (`pages/notifications.html`)**: lọc 5 danh mục (`Tất cả`, `Điểm & phản hồi`, `Hạn nộp`, `Nhân quả`, `Hệ thống`), bấm đánh dấu đã đọc từng mục hoặc tất cả; tự nhận thông báo mới khi GV chấm bài / thêm liên kết.
- **Đa nhiệm & chuyển tiếp (`js/modules/teacher-multitask.js`, `css/sv2/multitask.css`)**: bảng lệnh nhanh `Ctrl/Cmd+K`, ngăn kéo trượt đa nhiệm, tự lưu nháp form (`sessionStorage`), đồng bộ đa tab (`storage` event) và deep-link liên trang (`?addEvent=`, `?from=`, `?assign=&sub=`).

### 3.3. Phần của SV3 — Mai Thị Quyên (Khách, Tài khoản & Quản trị · 8 trang)
- **Khu vực Khách (`visitor-stem-overview.html`, `visitor-challenge-preview.html`, `visitor-topic-feedback.html`)**: giới thiệu tổng quan từ dữ liệu thật, trục thử thách mẫu chơi thử không lưu điểm và biểu mẫu gửi góp ý chủ đề mới vào bảng `feedbacks` (ẩn email ở danh sách công khai).
- **Hồ sơ (`pages/profile.html`) & Cài đặt (`pages/settings.html`)**: hiển thị phân quyền theo vai trò (`?user=u02|u05|u10`), chỉnh sửa hồ sơ có chặn trùng email, đổi chủ đề (`paper` / `light` / `dark`), cỡ chữ (12–20px), mật độ, tắt hiệu ứng chuyển động (`sviet_prefs_v1`) và chức năng **Đổi mật khẩu** lưu vào `users` + `auditLog`.
- **Tổng quan Quản trị (`pages/admin-dashboard.html`)**: KPI toàn hệ, biểu đồ đường 7 ngày, biểu đồ vành khuyên cơ cấu vai trò, duyệt phản hồi Khách, nhật ký kiểm toán (mobile tự thu gọn + **Xem thêm/Thu gọn**) và nút đặt lại dữ liệu mẫu.
- **Quản lý tài khoản (`pages/admin-user-management.html`)**: CRUD tài khoản, gán lớp/khối trực tiếp, duyệt/từ chối giáo viên chờ duyệt, khóa mềm kèm lý do, lưu trữ/khôi phục và bảo vệ quản trị viên hoạt động cuối cùng.
- **Cấu hình chương trình (`pages/admin-program-config.html`)**: quản lý 14 giai đoạn lịch sử (kiểm tra chồng lấn khoảng năm), bật/tắt chủ đề hiển thị (`config.toggles`) và cấu hình ngưỡng huy hiệu Đồng/Bạc/Vàng (`config.badgeThresholds`).

---

## 4. Kiến trúc dữ liệu & Mock API (`db.json` · `js/api.js`)

Hệ thống dùng chung đối tượng toàn cục `window.SV = { api, ui, config, ENTITIES, ApiError }`:
- Đọc seed từ `db.json`, đồng bộ hai chiều với `localStorage` (`sviet_timeline_db_v1`), giả lập độ trễ mạng `~240ms (±90ms)`, phát sự kiện `sviet:db-changed` và ném `ApiError` có mã lỗi rõ ràng.
- Phương thức lõi: `get`, `getById`, `getAll`, `post`, `put`, `patch`, `remove`, `softDelete`, `getConfig`, `updateConfig`, `logAudit`, `stats`, `reset`, `forcedState`.
- Kho mở rộng SV2 (`js/modules/teacher-store.js`, khóa `sviet_sv2_teacher_v1`) kết nối hai chiều với `SV.api` qua `SV2.syncApiSubmissions()` (đồng bộ bài nộp SV1 ↔ chấm điểm SV2 ↔ nhật ký/hồ sơ SV3).

| Thực thể `db.json` | Nội dung & dữ liệu demo sẵn có |
|---|---|
| `users` | 10 tài khoản: 5 học sinh (`u01–u04`, `u09` lưu trữ), 4 giáo viên (`u05–u07` chờ duyệt, `u08` từ chối), 1 quản trị (`u10`) |
| `subjects` | 14 giai đoạn lịch sử (12 hoạt động, 1 tạm ẩn `s13`, 1 lưu trữ `s14`) |
| `projects`, `tasks` | 6 đồ án liên môn và 8 đầu việc học tập |
| `challenges` | 7 thử thách trắc nghiệm theo mốc lịch sử (6 công khai, 1 lưu trữ `c07`) |
| `submissions`, `scores` | 8 bài nộp mẫu, điểm số & huy hiệu (đồng bộ trực tiếp giữa SV1 nộp bài và SV2 chấm điểm) |
| `feedbacks`, `config`, `meta` | 5 góp ý từ Khách, cấu hình ngưỡng huy hiệu/toggles, thống kê 7 ngày và nhật ký `auditLog` |

**Tài khoản demo nhanh** (mật khẩu mặc định `Sviet@123`, đổi được ở `settings.html` hoặc `forgot-password.html`):
- Học sinh: `minhanh@sviet.vn` (lớp 10A1)
- Giáo viên: `gv.hoa@sviet.vn`
- Quản trị viên: `admin@sviet.vn`

---

## 5. Hệ thống 9 trạng thái giao diện & tham số URL demo

Toàn bộ các trang sử dụng state machine `#app.app-view[data-state="loading|ready|empty|error|success|disabled|biz"]`. Có thể thêm `?state=...` vào cuối URL để kiểm thử nhanh:

- **Trạng thái hệ thống**: `?state=loading` · `?state=empty` · `?state=error` (kèm nút **Thử tải lại**) · `?state=success` · `?state=disabled`
- **Trạng thái nghiệp vụ**: `?state=pending` · `?state=rejected` · `?state=completed` · `?state=archived`
  - **SV2**: hỗ trợ đủ cả **9/9 trạng thái** trên toàn bộ **8/8 trang** kèm nút quay lại giao diện chính.
  - **SV1**: hỗ trợ đầy đủ 5 trạng thái hệ thống + trạng thái nghiệp vụ tương ứng từng trang (`student-submission.html?state=pending|rejected|completed|archived|form-error`, `student-quiz.html?state=completed|archived`, `student-dashboard.html?state=pending|completed`, `index/timeline/causality?state=archived`).
  - **SV3**: hỗ trợ đầy đủ 5 trạng thái hệ thống + trạng thái nghiệp vụ (`admin-user-management.html` đủ 4 trạng thái `pending/rejected/completed/archived`, `admin-dashboard.html?state=pending`, `admin-program-config` & `visitor-*?state=archived`).

**Tham số điều hướng / lọc nhanh hữu ích:**
- **SV1**: `student-timeline.html?m=19&era=s06&q=Nhà%20Lý` · `student-causality.html?m=8`
- **SV2**: `teacher-timeline-build.html?addEvent=6` · `teacher-causality-build.html?from=6` · `teacher-assignment.html?assign=as01&sub=ts01`
- **SV3**: `profile.html?user=u02` (hoặc `u05`, `u10`) · `visitor-challenge-preview.html?subject=s04&challenge=c01` · `visitor-topic-feedback.html?subject=s06`

---

## 6. Responsive & Kiểm thử trình duyệt

| Phân hệ | Kích thước đã kiểm thử | Điểm tối ưu chính |
|---|---|---|
| **SV1 (9 trang)** | `375×812`, `768×1024`, `1440×900` | `css/sv1/responsive.css`: KPI 2 cột, drawer mobile, track 23 mốc tự xuống dòng, bảng chuyển dạng thẻ |
| **SV2 (8 trang + `index.html`)** | `390×844`, `≤ 1100px`, `1440×900` | 0px tràn ngang, 0 lỗi console; bảng `.mt-cards` thành thẻ dọc, sơ đồ SVG & form co gọn trên mobile |
| **SV3 (8 trang)** | `390×844`, `1440×900` | Bảng dài tự thu gọn + nút **Xem thêm / Thu gọn** (`SV.ui.collapseRows`), modal full-width an toàn |

---

## 7. Thiết kế Figma, Tài liệu & Khai báo AI

- **Bảng màu & Typography đồng bộ Figma**: `Playfair Display` (tiêu đề) + `Be Vietnam Pro` (nội dung), tông giấy sử liệu `#F7F3EA`, đỏ son `#7E1B2C`, vàng đồng `#C8963E`.
- **Mockup xuất PNG**: lưu tại `design/mockups/sv1/`, `design/mockups/sv2/` và `design/mockups/sv3/`; liên kết Figma lưu tại `design/figma-link.txt`.
- **Ghi chú tinh chỉnh có chủ đích (SV1)**: biểu đồ điểm quiz vẽ bằng CSS thuần, trang chủ Khách hiển thị 4 giai đoạn nổi bật, sơ đồ nhân quả nối mốc `19 → 21`, khung tư liệu dùng ảnh lịch sử thật làm nền mờ, đồng thời bổ sung nút nổi đa nhiệm `Ctrl+K` đồng bộ trải nghiệm với SV2.
- **Bảo mật dữ liệu mẫu**: không lưu token hay thông tin cá nhân thật trong mã nguồn; mọi dữ liệu nhập thử chỉ lưu cục bộ trong `localStorage` của trình duyệt.
- **Tài liệu nộp bài & Khai báo AI**:
  - Đề cương đề tài: `docs/project-proposal.md`
  - Bảng kiểm kê màn hình: `docs/screen-list.md`
  - Phân công nhóm & quy tắc Git: `docs/team-assignment.md`
  - Báo cáo sử dụng công cụ AI: `docs/ai-usage-report.md`

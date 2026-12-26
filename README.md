# SỬ VIỆT · TimeLine — BTL-09 (CSE122)

Website học Lịch sử Việt Nam bằng **trục thời gian tương tác**, **thử thách trắc nghiệm** và **quản trị nội dung**. Kho bài tập lớn môn CSE122, nhóm thực hiện trên nền web tĩnh (HTML + CSS + JavaScript thuần, không cần build).

Bản hiện tại tích hợp đầy đủ phần của **3 thành viên**:
- **SV1 — Thảo**: Khách (Trang chủ) + Đăng nhập + trang lỗi 403/404 + Học sinh (5 màn hình: Tổng quan, Trục thời gian, Sơ đồ nhân quả, Quiz ôn tập, Nộp bài & phản hồi) + khung điều hướng/phiên đăng nhập & dữ liệu mốc lịch sử + đa nhiệm (Ctrl+K, ngăn kéo, tự lưu nháp, `@view-transition`).
- **SV2 — Đỗ Phạm Phương Uyên**: Giáo viên (5 màn hình) + Dùng chung (3 màn hình: đăng ký, quên mật khẩu, thông báo).
- **SV3 — Mai Thị Quyên**: Quản trị viên (3 màn hình) + Khách (3 màn hình) + Dùng chung (2 màn hình: hồ sơ, cài đặt) + Core API (`js/api.js`, `db.json`, `css/style.css`).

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

### Phần của SV1 — Khách, Học sinh & Dùng chung (9 trang)
- Khách — Trang chủ: <http://localhost:8000/pages/index.html>
- Dùng chung — Đăng nhập: <http://localhost:8000/pages/login.html>
- Dùng chung — Lỗi 403 (không có quyền): <http://localhost:8000/pages/403.html>
- Dùng chung — Lỗi 404 (không tìm thấy trang): <http://localhost:8000/pages/404.html>
- Học sinh — Tổng quan: <http://localhost:8000/pages/student-dashboard.html>
- Học sinh — Trục thời gian tương tác: <http://localhost:8000/pages/student-timeline.html>
- Học sinh — Sơ đồ nhân quả: <http://localhost:8000/pages/student-causality.html>
- Học sinh — Quiz ôn tập: <http://localhost:8000/pages/student-quiz.html>
- Học sinh — Nộp bài & xem phản hồi: <http://localhost:8000/pages/student-submission.html>

### Phần của SV2 — Giáo viên & Dùng chung (8 trang)
- Giáo viên — Tổng quan lớp: <http://localhost:8000/pages/teacher-dashboard.html>
- Giáo viên — Quản lý sự kiện: <http://localhost:8000/pages/teacher-event-manage.html>
- Giáo viên — Dựng trục thời gian: <http://localhost:8000/pages/teacher-timeline-build.html>
- Giáo viên — Dựng sơ đồ nhân – quả: <http://localhost:8000/pages/teacher-causality-build.html>
- Giáo viên — Giao & chấm bài: <http://localhost:8000/pages/teacher-assignment.html>
- Dùng chung — Đăng ký tài khoản: <http://localhost:8000/pages/register.html>
- Dùng chung — Quên mật khẩu: <http://localhost:8000/pages/forgot-password.html>
- Dùng chung — Thông báo: <http://localhost:8000/pages/notifications.html>

### Phần của SV3 — Khách, Hồ sơ & Quản trị (8 trang)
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
├── assets/
│   └── images/lich-su/        # [SV1] 23 ảnh minh họa mốc lịch sử (JPG tối ưu, dùng đường dẫn tương đối)
├── css/
│   ├── style.css            # Design tokens, layout, component dùng chung + vùng .ad-* & .vs-* (SV3)
│   ├── responsive.css       # Breakpoints 1100 / 900 / 720 / 520px dùng chung
│   ├── sv1/                 # [SV1] CSS khung + tách riêng theo từng trang, kèm responsive riêng
│   │   ├── shell.css        # Topbar, sidebar Học sinh, drawer mobile
│   │   ├── footer.css       # Footer dùng chung các trang SV1
│   │   ├── index.css        # Trang chủ Khách
│   │   ├── auth.css         # Đăng nhập + trang trạng thái 403/404
│   │   ├── dashboard.css    # Tổng quan Học sinh
│   │   ├── timeline.css     # Trục thời gian tương tác
│   │   ├── causality.css    # Sơ đồ nhân quả SVG
│   │   ├── quiz.css         # Quiz ôn tập
│   │   ├── submission.css   # Nộp bài tự luận & phản hồi
│   │   ├── command.css      # [SV1] Command Palette, ngăn kéo đa nhiệm, @view-transition
│   │   └── responsive.css   # [SV1] Ghi đè responsive điện thoại/tablet, nạp sau cùng
│   └── sv2/                 # CSS tách riêng theo từng trang của SV2 (kèm responsive riêng)
│       ├── teacher-dashboard.css
│       ├── teacher-event-manage.css
│       ├── teacher-timeline-build.css
│       ├── teacher-causality-build.css
│       ├── teacher-assignment.css
│       ├── auth.css
│       └── notifications.css
├── js/
│   ├── api.js               # Core mock API dùng chung: db.json ↔ LocalStorage, CRUD, config, audit, stats, UI helper
│   ├── sv1-data.js          # [SV1] Dữ liệu Học sinh: 23 mốc lịch sử, 9 liên kết nhân quả, tọa độ đồ thị, quiz, dashboard, bài tập
│   ├── main.js              # [SV1] Phiên đăng nhập, role guard, shell Học sinh, helper dùng chung (window.SV1)
│   └── modules/
│       ├── guest-home.js          # [SV1] Trang chủ Khách: thống kê, giai đoạn nổi bật, tìm kiếm
│       ├── auth.js                # [SV1] Đăng nhập: kiểm tra hợp lệ, phân quyền điều hướng theo vai trò
│       ├── student-dashboard.js   # [SV1] Dashboard Học sinh: KPI, biểu đồ điểm quiz, tiếp tục học, lọc hoạt động
│       ├── student-timeline.js    # [SV1] Trục thời gian: lọc thời kỳ, tìm kiếm không dấu, prev/next, ?m= / ?q=
│       ├── student-causality.js   # [SV1] Sơ đồ nhân quả SVG: chọn mốc/cạnh, thu phóng, bảng liên kết
│       ├── student-quiz.js        # [SV1] Quiz 6 câu: chọn đáp án, kiểm tra từng câu, nộp bài & tính điểm
│       ├── student-submission.js  # [SV1] Nộp bài tự luận: validate, đính kèm tệp, nộp/hủy, lưu mock API, tự lưu nháp
│       ├── sv1-command.js         # [SV1] Ctrl+K chuyển nhanh, ngăn kéo đa nhiệm, ghi chú nhanh, đồng bộ đa tab
│       ├── teacher-store.js       # [SV2] Kho dữ liệu LocalStorage cho Giáo viên & Thông báo
│       ├── teacher-dashboard.js   # [SV2] Tổng quan lớp học + biểu đồ SVG phổ điểm
│       ├── teacher-events.js      # [SV2] CRUD sự kiện lịch sử, lọc/sắp xếp, lưu trữ, gợi ý AI
│       ├── teacher-timeline.js    # [SV2] Dựng trục thời gian kéo thả Drag & Drop + xem trước HS
│       ├── teacher-causality.js   # [SV2] Sơ đồ SVG nhân – quả tương tác + lưu trữ liên kết
│       ├── teacher-assignment.js  # [SV2] Giao bài, chấm Đạt / Yêu cầu làm lại (đồng bộ scores)
│       ├── register-forgot.js     # [SV2] Đăng ký tài khoản + Quên mật khẩu 3 bước OTP
│       ├── notifications.js       # [SV2] Trung tâm thông báo + lọc danh mục + đánh dấu đã đọc
│       ├── visitor.js             # [SV3] 3 trang Khách (tổng quan, xem thử + quiz, gửi phản hồi)
│       ├── profile-settings.js    # [SV3] Hồ sơ cá nhân + Cài đặt trải nghiệm + Đổi mật khẩu
│       ├── admin-dashboard.js     # [SV3] Tổng quan quản trị (KPI, biểu đồ, kiểm duyệt phản hồi, nhật ký)
│       ├── admin-users.js         # [SV3] Quản lý tài khoản (sửa thông tin, gán lớp/khối, duyệt/từ chối/khóa mềm/lưu trữ/vai trò)
│       └── admin-config.js        # [SV3] Cấu hình giai đoạn lịch sử, chủ đề hiển thị, ngưỡng huy hiệu
├── pages/
│   ├── index.html                    # [SV1] Khách — Trang chủ
│   ├── login.html                    # [SV1] Dùng chung — Đăng nhập
│   ├── 403.html                      # [SV1] Dùng chung — Lỗi 403
│   ├── 404.html                      # [SV1] Dùng chung — Lỗi 404
│   ├── student-dashboard.html        # [SV1] Học sinh — Tổng quan
│   ├── student-timeline.html         # [SV1] Học sinh — Trục thời gian tương tác
│   ├── student-causality.html        # [SV1] Học sinh — Sơ đồ nhân quả
│   ├── student-quiz.html             # [SV1] Học sinh — Quiz ôn tập
│   ├── student-submission.html       # [SV1] Học sinh — Nộp bài & xem phản hồi
│   ├── teacher-dashboard.html        # [SV2]
│   ├── teacher-event-manage.html     # [SV2]
│   ├── teacher-timeline-build.html   # [SV2]
│   ├── teacher-causality-build.html  # [SV2]
│   ├── teacher-assignment.html       # [SV2]
│   ├── register.html                 # [SV2]
│   ├── forgot-password.html          # [SV2]
│   ├── notifications.html            # [SV2]
│   ├── visitor-stem-overview.html    # [SV3]
│   ├── visitor-challenge-preview.html# [SV3]
│   ├── visitor-topic-feedback.html   # [SV3]
│   ├── profile.html                  # [SV3]
│   ├── settings.html                 # [SV3]
│   ├── admin-dashboard.html          # [SV3]
│   ├── admin-user-management.html    # [SV3]
│   └── admin-program-config.html     # [SV3]
├── design/
│   ├── figma-link.txt       # Liên kết Figma BTL-09 của SV2
│   └── mockups/
│       ├── sv1/             # [SV1] 12 mockup chính + 17 ảnh trạng thái (states/) xuất từ Figma
│       ├── sv2/             # 8 ảnh mockup PNG xuất từ Figma cho các màn SV2 phụ trách
│       └── sv3/             # 7 ảnh mockup PNG tham chiếu cho các màn SV3 phụ trách
└── docs/
    ├── ai-usage-report.md    # Khai báo sử dụng công cụ AI (AI Usage Disclosure) — SV2 & SV1
    ├── screen-list.md        # Bảng kiểm kê màn hình SV1 / SV2 / SV3
    ├── team-assignment.md    # Phân công nhóm 3 sinh viên
    ├── project-proposal.md   # Đề cương đề tài
    ├── obs-script-sv2.md     # Kịch bản quay video OBS + bài sửa nhanh của SV2
    └── obs-script-sv1.md     # Kịch bản quay video OBS + bài sửa nhanh của SV1
```

Phân vùng CSS để tránh xung đột khi làm việc nhóm:

- `.st-*`, `.auth-*` — vùng dành cho **SV1** (học sinh, xác thực) trong `css/style.css`.
- `.tc-*` — CSS tách riêng theo từng trang của **SV2** trong `css/sv2/*.css`.
- `.ad-*`, `.vs-*` — vùng của **SV3** (quản trị, khách, hồ sơ, cài đặt) trong `css/style.css`.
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

Tham số demo của SV1:

- Mọi trang SV1: `?state=loading`, `?state=empty`, `?state=error`, `?state=success`, `?state=disabled`.
- Trạng thái nghiệp vụ: `index.html?state=archived`; `student-timeline.html?state=archived`; `student-causality.html?state=archived`; `student-quiz.html?state=completed|archived`; `student-submission.html?state=pending|rejected|completed|archived|form-error`; `student-dashboard.html?state=pending|completed`.
- `student-timeline.html?m=19` mở đúng mốc, `?q=Nhà%20Lý` lọc sẵn theo từ khóa, `?era=s06` lọc sẵn theo thời kỳ (chip lọc và URL `?m=` / `?era=` / `?q=` luôn đồng bộ); `student-causality.html?m=8` chọn sẵn mốc trên sơ đồ.
- Trải nghiệm nâng cao SV1 (trên 6 trang `index` + 5 trang Học sinh): **Ctrl/Cmd + K** mở bảng lệnh nhanh (10 trang SV1, 23 mốc lịch sử, 12 thời kỳ, các trạng thái demo của trang hiện tại); nút nổi **⚡ Chuyển nhanh** / **🗂 Đa nhiệm** mở ngăn kéo đa nhiệm (Tra mốc · Bài nộp · Ghi chú nhanh tự lưu ở `localStorage` khóa `sviet_sv1_quick_notes_v1`); chuyển trang mượt bằng `@view-transition`.
- Lịch sử làm quiz lưu ở `localStorage` khóa `sviet_sv1_quiz_history_v1` (tối đa 20 lượt) và tự phản ánh vào Dashboard (điểm trung bình, biểu đồ, số bài hoàn thành, hoạt động gần đây); bài nộp mới lưu vào mock API (`submissions` kèm `studentId`, `source: 'sv1-submission'`) nên khi tải lại vẫn còn thẻ Đang chờ để hủy; bản nháp biểu mẫu nộp bài tự lưu ở `sessionStorage` khóa `sviet_sv1_sub_draft_v1`; dữ liệu đổi từ tab khác tự đồng bộ qua sự kiện `storage`.
- Chưa đăng nhập vẫn xem được khu Học sinh bằng phiên demo Học sinh `u01` (Minh Anh) — cơ chế Role Guard tự đăng nhập demo; đăng nhập đúng vai trò khác (giáo viên/quản trị) sẽ bị chuyển tới `403.html`.

Tùy chọn giao diện ở `settings.html` được lưu trong `localStorage` (`sviet_prefs_v1`), áp dụng cho **tất cả** các trang SV3 và tự khôi phục khi tải lại:

- Chủ đề: `paper` (Giấy sử liệu) / `light` (Sáng) / `dark` (Tối) → `html[data-theme]`
- Cỡ chữ nội dung 12–20px → `--content-fs`
- Mật độ: `cozy` / `compact` → `html[data-density]`
- Bật/tắt thông báo & hiệu ứng chuyển động → `html[data-motion="off"]`

---

## 5. Chức năng theo trang (phần SV1)

### Khách & Dùng chung
- **Trang chủ Khách** (`index.html`): hero giới thiệu, 4 thẻ thống kê từ dữ liệu thật (23 mốc · 12 thời kỳ · 9 quan hệ nhân quả · 120 câu hỏi), lưới giai đoạn nổi bật có màu riêng từng thời kỳ, tìm kiếm lọc trực tiếp các thẻ, các layer trạng thái loading/empty/error/success/disabled/archived.
- **Đăng nhập** (`login.html`): kiểm tra hợp lệ email/mật khẩu, hiện/ẩn mật khẩu, ghi nhớ đăng nhập, tài khoản demo, điều hướng theo vai trò (Học sinh → Tổng quan, Giáo viên → Tổng quan lớp, Quản trị → Tổng quan quản trị), tài khoản bị khóa/lưu trữ bị chặn kèm thông báo.
- **403 / 404** (`403.html`, `404.html`): trang lỗi có mã lỗi lớn, hiển thị phiên hiện tại, nút quay lại / về trang chủ / xem thử trục thời gian; Role Guard tự chuyển tới 403 khi sai vai trò.

### Học sinh (khung topbar + sidebar/drawer mobile dùng chung)
- **Tổng quan** (`student-dashboard.html`): lời chào theo giờ, 4 thẻ KPI (mốc đã học kèm thanh tiến độ, điểm quiz trung bình, bài đang chờ chấm, bài/quiz hoàn thành), biểu đồ điểm 6 quiz gần nhất, thẻ “Tiếp tục học” (mốc 19), bảng “Hoạt động gần đây” lọc trực tiếp theo từ khóa (ô tìm kiếm topbar); tự cập nhật khi làm quiz mới và đồng bộ đa tab.
- **Trục thời gian** (`student-timeline.html`): chip lọc theo 12 thời kỳ kèm số mốc, tìm kiếm không dấu theo tên/năm/mô tả/điểm nhấn, track 23 mốc, thẻ chi tiết mốc (badge năm, thời kỳ, khung tư liệu, mô tả, 3 điểm nhấn), nút Trước/Tiếp theo theo danh sách đang lọc, khối “Nhân quả của mốc này” + nút mở sơ đồ, đồng bộ URL `?m=` / `?era=` / `?q=` (mở đúng bộ lọc thời kỳ và mốc khi chia sẻ liên kết).
- **Sơ đồ nhân quả** (`student-causality.html`): đồ thị SVG 18 mốc · 9 liên kết (6 trực tiếp mũi tên liền, 3 gián tiếp mũi tên đứt), bấm mốc/cạnh bằng chuột hoặc bàn phím (Tab, Enter/Space) để xem mốc & liên kết đầu ra trong bảng bên cạnh, thu phóng − / + / Vừa khung, chú giải, đồng bộ URL `?m=`, nút **Xem mốc NN trên trục thời gian →** mở thẳng mốc đang chọn.
- **Quiz ôn tập** (`student-quiz.html`): đề 6 câu, chọn đáp án, “Kiểm tra đáp án” hiện đáp án đúng + giải thích từng câu, bảng tiến độ 6 câu (đã làm/đúng/sai), nút Nộp bài chỉ mở khi trả lời đủ 6 câu, tính điểm /10, lưu lượt làm vào lịch sử ở `localStorage`, nút **Làm lại đề** đặt lại toàn bộ để làm lượt mới, thông báo kết quả + toast.
- **Nộp bài & phản hồi** (`student-submission.html`): form tự luận (chọn bài tập, nội dung ≥ 40 ký tự, đính kèm tệp .pdf/.zip/.html bằng chọn hoặc kéo thả ≤ 10 MB, xác nhận), validate hiện lỗi đỏ từng trường, tự lưu bản nháp đang nhập vào `sessionStorage` và khôi phục khi quay lại trang, nộp → ghi vào mock API rồi chuyển thẻ “Đang chờ” có nút Hủy bài nộp (hộp thoại xác nhận, xóa khỏi mock API, khôi phục nháp), tải lại trang vẫn giữ bài Đang chờ; danh sách bài nộp của tôi (Hoàn thành / Đang chờ / Đã lưu trữ); đủ layer Đang chờ, Bị từ chối (làm lại), Hoàn thành (khóa sửa), Đã lưu trữ (chỉ xem).
- **Đa nhiệm & chuyển trang mượt** (`js/modules/sv1-command.js`, `css/sv1/command.css`): áp dụng cho 6 trang SV1 — `@view-transition` fade khi đổi trang (tôn trọng `prefers-reduced-motion` và `html[data-motion="off"]`), Command Palette `Ctrl/Cmd+K` tìm không dấu trang/mốc/thời kỳ/trạng thái demo và điều hướng bằng phím ↑ ↓ Enter, ngăn kéo trượt 3 thẻ (Tra mốc 23 mốc kèm liên kết sang Trục thời gian / Nhân quả · Bài nộp của tôi · Ghi chú nhanh tự lưu), đồng bộ đa tab qua `storage` event.

## 6. Chức năng theo trang (phần SV3)

### Khách
- **Tổng quan** (`visitor-stem-overview.html`): hero giới thiệu, thống kê từ dữ liệu thật (mốc, giai đoạn đang hiển thị, thử thách công khai, câu hỏi mẫu), thẻ giai đoạn lọc theo trạng thái, liên kết xem thử/gửi phản hồi; nút đăng ký hiển thị thông báo “thuộc phần SV2”.
- **Xem thử thử thách** (`visitor-challenge-preview.html`): trục thời gian các mốc công khai, lọc theo thời kỳ, xem chi tiết (độ khó, thời gian gợi ý, số câu), làm quiz thử ngay trên trang (chọn đáp án → kiểm tra → giải thích → kết quả, không lưu điểm); chế độ Khách chỉ đọc.
- **Gửi phản hồi** (`visitor-topic-feedback.html`): form có kiểm tra họ tên/email/tiêu đề/nội dung, đếm ký tự, gửi vào bảng `feedbacks` với trạng thái `new`, cập nhật danh sách “Phản hồi gần đây”, ghi audit log; danh sách công khai không lộ email.

### Dùng chung (mọi vai trò)
- **Hồ sơ** (`profile.html`): thẻ tổng quan (học sinh: mốc đã học, điểm TB, chuỗi ngày, lớp; giáo viên/quản trị: ẩn thống kê học tập và ô lớp), chế độ xem → **Chỉnh sửa** mở khóa form, validate (kể cả chặn **trùng email** với tài khoản khác), nút **Lưu thay đổi** chỉ bật khi dữ liệu hợp lệ và thực sự thay đổi, **Hủy** khôi phục dữ liệu gốc; xem người dùng khác bằng `?user=u02|u05|u10`.
- **Cài đặt** (`settings.html`): đổi chủ đề, cỡ chữ, mật độ, bật/tắt thông báo và hiệu ứng; khung xem trước cập nhật trực tiếp; nút **Mặc định** khôi phục thiết lập ban đầu; **Đổi mật khẩu** (mật khẩu hiện tại/mới/xác nhận, kiểm tra mật khẩu hiện tại đúng, mới 8–64 ký tự gồm chữ và số, khác mật khẩu cũ, xác nhận khớp; lưu vào `users` + audit log; hỗ trợ `?user=`). Mật khẩu mẫu ban đầu của mọi tài khoản: `Sviet@123`.

### Quản trị
- **Tổng quan** (`admin-dashboard.html`): KPI, biểu đồ đường 7 ngày (bài nộp & lượt học), biểu đồ vành khuyên cơ cấu vai trò, banner chờ duyệt, kiểm duyệt phản hồi (`Mới ↔ Đã xem`), nhật ký kiểm toán (mobile gọn 4 dòng + **Xem thêm/Thu gọn**), nút đặt lại dữ liệu mẫu.
- **Quản lý tài khoản** (`admin-user-management.html`): tìm kiếm/lọc theo vai trò & trạng thái, tạo tài khoản (validate họ tên, email, trùng email), **Sửa thông tin** (họ tên, email, vai trò, lớp; chặn trùng email), **gán lớp/khối trực tiếp** cho học sinh ngay trong bảng, đổi vai trò, duyệt/từ chối giáo viên mới, **vô hiệu hóa kèm lý do** (khoá mềm, mở khóa lại được), lưu trữ mềm/khôi phục; mobile thu gọn 4 tài khoản + **Xem thêm/Thu gọn**; chặn thao tác hạ quyền/khoá/lưu trữ **quản trị viên đang hoạt động cuối cùng**.
- **Cấu hình chương trình** (`admin-program-config.html`): bảng giai đoạn lịch sử (màu, mã, khoảng năm), thêm/sửa giai đoạn với kiểm tra số nguyên & **chồng lấn khoảng năm**, tạm ẩn/bật lại/lưu trữ/khôi phục; mobile thu gọn 6 giai đoạn + **Xem thêm/Thu gọn**; bật/tắt chủ đề hiển thị (`config.toggles`); cấu hình ngưỡng huy hiệu Đồng/Bạc/Vàng (`config.badgeThresholds`) kèm xem trước; mọi thay đổi ghi audit log.

---

## 7. Dữ liệu demo

- 10 người dùng: 5 học sinh (u01–u04, u09 lưu trữ), 4 giáo viên (u05–u07 chờ duyệt, u08 bị từ chối), 1 quản trị (u10).
- 14 giai đoạn lịch sử: 12 đang hoạt động, 1 tạm ẩn (`s13`), 1 lưu trữ (`s14`).
- 7 thử thách: 6 công khai (c01–c06), 1 lưu trữ (`c07`).
- 5 phản hồi mẫu, 8 bài nộp, điểm và huy hiệu, nhật ký kiểm toán `au01–au05`.
- Dữ liệu SV1 (`js/sv1-data.js`): 23 mốc lịch sử, 9 liên kết nhân quả, tọa độ 18 nút đồ thị, đề quiz 6 câu, 5 bài tập tự luận, 3 bài nộp mẫu (Chiếu dời đô, Điện Biên Phủ, Lam Sơn).
- Tài khoản demo chính: `minhanh@sviet.vn` (học sinh 10A1), `admin@sviet.vn` (quản trị). Mật khẩu mẫu ban đầu của mọi tài khoản: `Sviet@123` (chỉ phục vụ demo mock API; đổi được ở trang Cài đặt).

---

## 8. Responsive

- Breakpoints: `1100px` (topbar gọn, menu hamburger, sidebar thành thanh cuộn ngang), `900px`, `720px` (bảng `.mt-cards` chuyển thành thẻ dọc trên mobile, form 1 cột, modal full-width), `520px`.
- Đã kiểm tra không tràn ngang và không lỗi console ở **390×844** và **1440×900** cho cả 8 trang.
- Riêng SV1 có thêm `css/sv1/responsive.css` nạp sau cùng để tinh chỉnh điện thoại/tablet: KPI và thống kê 2 cột, bảng hoạt động thành thẻ, track 23 mốc xuống dòng 11 mốc/hàng, đồ thị nhân quả co gọn, sơ đồ 1 cột, danh sách bài nộp thành thẻ; đã kiểm tra ở **375×812**, **768×1024** và **1440×900**.

---

## 9. Thiết kế & ghi chú

- Mockup tham chiếu: `design/mockups/sv3/` (SV3-01, SV3-02, SV3-04, CH-03, CH-04, SV1-01, SV1-02) và `design/mockups/sv1/` (SV1-01, SV1-04 → SV1-08, kèm 17 ảnh trạng thái trong `states/`).
- Khác biệt SV1 có chủ đích so với ảnh mockup: biểu đồ điểm quiz vẽ bằng CSS (không cần Canvas), trang chủ Khách hiển thị 4 giai đoạn nổi bật (mockup 3), sơ đồ nhân quả nối mốc 19 → 21 (“Đại thắng Mùa Xuân 1975”, 18 mốc/9 liên kết) thay vì nút 20 như một mockup, footer dùng chung không có trong mockup, lời chào Dashboard đổi theo giờ, khung tư liệu mốc dùng ảnh lịch sử thật làm nền mờ; các trang Đăng nhập, 403, 404 không có mockup Figma và được thiết kế đồng bộ với hệ thống; nút nổi **Chuyển nhanh / Đa nhiệm** (Ctrl+K) và ngăn kéo trượt giống SV2 được bổ sung sau khi đối chiếu sản phẩm, không có trong mockup SV1.
- Bảng màu & font lấy theo thiết kế Figma: `Be Vietnam Pro`, `Playfair Display`, tông giấy sử liệu `#F7F3EA` / đỏ son `#7E1B2C` / vàng đồng `#C8963E`.
- Không lưu token hay thông tin đăng nhập thật trong kho mã; dữ liệu demo (kể cả mật khẩu mock khi đổi ở trang Cài đặt) chỉ tồn tại trong `localStorage` của trình duyệt.
- Sản phẩm có sử dụng công cụ AI để hỗ trợ soạn mã nguồn và kiểm thử; nhóm đã rà soát, chạy thử và chịu trách nhiệm về nội dung. Xem chi tiết khai báo tại `docs/ai-usage-report.md`.

---

## 10. Phần của SV2 — Đỗ Phạm Phương Uyên (Giáo viên + Dùng chung)

### Danh sách 8 màn hình phụ trách

- **Giáo viên (5 màn hình — đối chiếu Figma `Uyên_Giáo Viên (SV2)`)**:
  - `pages/teacher-dashboard.html` (`css/sv2/teacher-dashboard.css`, `js/modules/teacher-dashboard.js`): Tổng quan lớp 10A1/10A2/11A1, 4 thẻ KPI, bảng tiến độ mốc, biểu đồ SVG phổ điểm quiz tuần, bảng hoạt động gần đây có tìm kiếm nhanh.
  - `pages/teacher-event-manage.html` (`css/sv2/teacher-event-manage.css`, `js/modules/teacher-events.js`): Kho 23 sự kiện lịch sử + bản nháp AI (`ai1`) + bản lưu trữ (`10b`), CRUD đầy đủ, lọc theo thời kỳ, sắp xếp, lưu trữ hàng loạt / khôi phục, validation năm và gợi ý sự kiện AI mô phỏng.
  - `pages/teacher-timeline-build.html` (`css/sv2/teacher-timeline-build.css`, `js/modules/teacher-timeline.js`): Bố cục 3 cột (Kho sự kiện → Trục đang dựng kéo thả Drag & Drop → Thuộc tính mốc), tự sắp xếp theo năm, cảnh báo sai niên đại, modal xem trước phía Học sinh và công khai trục.
  - `pages/teacher-causality-build.html` (`css/sv2/teacher-causality-build.css`, `js/modules/teacher-causality.js`): Sơ đồ SVG nhân – quả tương tác (bấm 2 nút để nối Nguyên nhân → Kết quả, bấm mũi tên xem giải thích), kiểm tra trùng & giải thích ≥ 20 ký tự, lưu trữ / khôi phục liên kết.
  - `pages/teacher-assignment.html` (`css/sv2/teacher-assignment.css`, `js/modules/teacher-assignment.js`): Giao bài mới, đóng/mở lại bài cũ, chấm bài **Đạt** (tự đồng bộ điểm sang `scores` & `auditLog` của `js/api.js`) hoặc **Yêu cầu làm lại** (`Bị từ chối` kèm lý do).
- **Dùng chung (3 màn hình)**:
  - `pages/register.html` (`css/sv2/auth.css`, `js/modules/register-forgot.js`): Đăng ký tài khoản Học sinh (vào học ngay) hoặc Giáo viên (`Đang chờ` Admin duyệt, ghi trực tiếp vào `users` của `js/api.js`).
  - `pages/forgot-password.html` (`css/sv2/auth.css`, `js/modules/register-forgot.js`): Luồng khôi phục mật khẩu 3 bước `Email → Mã OTP (6 số demo) → Mật khẩu mới`.
  - `pages/notifications.html` (`css/sv2/notifications.css`, `js/modules/notifications.js`): Trung tâm thông báo, lọc theo 5 danh mục, bấm đánh dấu đã đọc / đánh dấu tất cả đã đọc.

### Dữ liệu & Trạng thái SV2

- Lưu trữ cục bộ trong `localStorage` (`sviet_sv2_teacher_v1`) qua `js/modules/teacher-store.js`, đồng bộ `subjects`, `users`, `scores` và `auditLog` với `js/api.js`.
- Đầy đủ 9 trạng thái: `Đang tải` / `Rỗng` (`?state=empty`) / `Lỗi` (`?state=error`) / `Thành công` / `Vô hiệu hóa` / `Đang chờ` / `Bị từ chối` / `Hoàn thành` / `Đã lưu trữ`.
- Liên kết Figma tham chiếu lưu tại `design/figma-link.txt`, ảnh mockup xuất PNG tại `design/mockups/sv2/` (đủ 8 màn hình SV2).

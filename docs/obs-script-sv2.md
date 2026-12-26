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
| `teacher-assignment.html` | Thêm kiểm tra: nếu điểm `< 5` thì tự cảnh báo gợi ý bấm **Yêu cầu làm lại** | `js/modules/teacher-assignment.js` (hàm `handleGrade`, dòng 105) |
| `register.html` | Thêm 1 lớp mới `12A1` vào dropdown Chọn lớp và kiểm tra đăng ký | `pages/register.html` (`<select id="reg-class">`, dòng 87–92) |
| `forgot-password.html` | Hiện thêm thời hạn hiệu lực `5 phút` trong hộp thông báo mã OTP | `js/modules/register-forgot.js` (dòng 205) |
| `notifications.html` | Thêm bộ lọc chip **Chưa đọc** (`data-cat="unread"`) để lọc nhanh thông báo mới | `pages/notifications.html` (dòng 46–52) + `js/modules/notifications.js` (dòng 23–25) |

---

## 4. Bài mẫu Live-Code 5 phút chi tiết từng dòng (chỉ cần đọc & gõ theo khi quay OBS)

> **Mẹo để quay 1 lần ăn ngay**: mở sẵn VS Code (hoặc trình soạn thảo) cạnh trình duyệt Chrome ở địa chỉ `http://localhost:8000/pages/...`. Trước khi bấm **Start Recording**, chạy sẵn lệnh `python -m http.server 8000` trong thư mục `tieuvuongquoc`.

### Bài 1 — `teacher-dashboard.html` (Đổi bảng màu cột biểu đồ + hiển thị rõ lớp nổi bật)
- **Mở file**: `js/modules/teacher-dashboard.js` tại **dòng 21**
- **Đoạn cũ**:
  ```js
  var colors = ['#DC2626', '#D97706', '#C8963E', '#2F6B4F', '#7E1B2C', '#5B4A8A'];
  ```
- **Sửa thành** (đổi cột điểm `8–10` và `10` sang sắc ngọc/vàng sử liệu nổi bật hơn):
  ```js
  var colors = ['#DC2626', '#D97706', '#C8963E', '#2F6B4F', '#0F766E', '#7E1B2C'];
  ```
- **Lời nói mẫu (20 giây)**: *"Ở hàm `renderHistogram`, mỗi thanh cột SVG lấy màu từ mảng `colors` theo chỉ số `idx`. Em đổi màu 2 cột điểm cao 8–10 và 10 rồi bấm F5 để chứng minh biểu đồ SVG cập nhật ngay mà không cần thư viện ngoài."*

### Bài 2 — `teacher-event-manage.html` (Chuyển mặc định sang chế độ Gallery minh họa hoặc thêm lọc trạng thái)
- **Mở file**: `js/modules/teacher-events.js` tại **dòng 31**
- **Đoạn cũ**:
  ```js
  var viewMode = 'table';
  ```
- **Sửa thành** (hoặc demo đổi qua lại `gallery` ↔ `table`):
  ```js
  var viewMode = 'gallery';
  ```
- **Lời nói mẫu**: *"Biến trạng thái `viewMode` điều khiển việc hiển thị giữa bảng CRUD và lưới Gallery minh họa. Khi em đổi sang `'gallery'` và reload trang, toàn bộ 25 sự kiện tự dựng thành lưới thẻ ảnh trực quan kèm năm và nhãn trạng thái."*

### Bài 3 — `teacher-timeline-build.html` (Yêu cầu tối thiểu 3 mốc mới cho Công khai trục)
- **Mở file**: `js/modules/teacher-timeline.js` tại **dòng 231–236**
- **Thêm ngay dưới dòng 232** (`if (!store.timeline.milestones.length) return;`):
  ```js
      if (store.timeline.milestones.length < 3) {
        SV.ui.toast('Trục thời gian cần tối thiểu 3 mốc lịch sử trước khi công khai!', 'warn');
        return;
      }
  ```
- **Lời nói mẫu**: *"Em vừa bổ sung ràng buộc nghiệp vụ trong nút Công khai: nếu trục có dưới 3 mốc thì chặn công khai và hiện toast cảnh báo, đảm bảo học sinh luôn có đủ chuỗi mốc để học."*

### Bài 4 — `teacher-causality-build.html` (Thêm loại quan hệ thứ 4 *"Bước ngoặt lịch sử"* & nâng chuẩn giải thích lên 30 ký tự)
- **Mở file 1**: `pages/teacher-causality-build.html` tại **dòng 105–109**, thêm 1 `<option>`:
  ```html
  <option value="Bước ngoặt lịch sử">Bước ngoặt lịch sử</option>
  ```
- **Mở file 2**: `js/modules/teacher-causality.js` tại **dòng 147** và **dòng 204**, đổi `20` → `30`:
  ```js
  var okReason = reason.length >= 30;
  ```
- **Lời nói mẫu**: *"Em thêm loại quan hệ 'Bước ngoặt lịch sử' vào HTML và nâng điều kiện kiểm tra hợp lệ từ 20 lên 30 ký tự trong JS. Bây giờ thử gõ 22 ký tự sẽ thấy form báo đỏ, gõ đủ 30 ký tự sẽ nối mũi tên lên sơ đồ SVG ngay."*

### Bài 5 — `teacher-assignment.html` (Cảnh báo nếu GV nhập điểm < 5 mà bấm Chấm Đạt)
- **Mở file**: `js/modules/teacher-assignment.js` tại **dòng 118** (ngay sau `if (!okScore || !okFb) { ... return; }`), thêm:
  ```js
    if (targetStatus === 'completed' && score < 5) {
      SV.ui.toast('Điểm dưới 5 nên bấm "Yêu cầu làm lại" thay vì Chấm Đạt.', 'warn');
      return;
    }
  ```
- **Lời nói mẫu**: *"Trong hàm `handleGrade`, em thêm điều kiện kiểm tra điểm dưới 5 không thể bấm Chấm Đạt mà phải chuyển sang Yêu cầu làm lại (trạng thái Bị từ chối), tránh nhầm lẫn khi chấm bài."*

### Bài 6 — `register.html` (Thêm lớp `12A1` vào danh sách chọn lớp)
- **Mở file**: `pages/register.html` tại **dòng 87–92**, thêm 1 dòng trong `<select id="reg-class">`:
  ```html
  <option value="12A1">12A1</option>
  ```
- **Lời nói mẫu**: *"Em bổ sung lớp `12A1` vào dropdown chọn lớp của biểu mẫu đăng ký, sau đó đăng ký thử 1 tài khoản học sinh lớp 12A1 để chứng minh dữ liệu lưu đúng xuống `SV.api` (`users`)."*

### Bài 7 — `forgot-password.html` (Bổ sung ghi chú hạn mã OTP 5 phút)
- **Mở file**: `js/modules/register-forgot.js` tại **dòng 205**
- **Sửa chuỗi `otpInfo.innerHTML`** thêm `· hiệu lực 5 phút`:
  ```js
  otpInfo.innerHTML = 'Đã gửi mã OTP tới <b>' + SV.ui.escapeHtml(email) + '</b> (hiệu lực 5 phút). Mã demo để kiểm thử: <span class="tc-otp-hint">' + expectedOtp + '</span>';
  ```

### Bài 8 — `notifications.html` (Thêm tab lọc nhanh *"Chưa đọc"*)
- **Mở file 1**: `pages/notifications.html` tại **dòng 47**, thêm ngay sau nút `Tất cả`:
  ```html
  <button type="button" class="era-chip" data-cat="unread" role="tab" aria-selected="false">Chưa đọc</button>
  ```
- **Mở file 2**: `js/modules/notifications.js` tại **dòng 23–25**, sửa hàm lọc:
  ```js
    var items = store.notifications.filter(function (n) {
      if (activeCat === 'unread') return !n.read;
      return activeCat === 'all' || n.cat === activeCat;
    });
  ```
- **Lời nói mẫu**: *"Em thêm chip lọc 'Chưa đọc' ở HTML và xử lý nhánh `activeCat === 'unread'` trong `notifications.js`. Bấm vào tab Chưa đọc sẽ lọc đúng các thông báo mới; bấm vào 1 thông báo để đánh dấu đã đọc thì nó lập tức biến mất khỏi danh sách chưa đọc."*

---

## 5. Lệnh Git & Checklist trước khi dừng quay OBS

Chạy ngay trong terminal trên màn hình sau khi live-code xong:
```bash
git checkout feat/sv2-teacher-workspace
git status
git add <tệp-vừa-sửa>
git commit -m "feat(sv2): demo live-code <tên-tính-năng-vừa-sửa>"
git push origin feat/sv2-teacher-workspace
```

**Checklist kiểm tra nhanh trước khi bấm Stop Recording:**
- [ ] Có **khuôn mặt webcam** ở góc màn hình + **giọng nói rõ ràng** xuyên suốt video.
- [ ] Đã mở **Figma** (hoặc ảnh `design/mockups/sv2/`) đối chiếu với trang web thật.
- [ ] Đã demo `?state=empty`, `?state=error` và co màn hình xuống `390px` (Mobile).
- [ ] Đã **sửa code trực tiếp**, F5 thấy kết quả mới trên trình duyệt.
- [ ] Đã **commit & push** lên GitHub và mở tab GitHub cho thầy thấy commit vừa hiện.


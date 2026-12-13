PHẦN I. ĐỀ XUẤT DỰ ÁN
TimeLine – Hệ thống hỗ trợ giảng dạy và học tập môn Lịch sử

1. Bối cảnh và vấn đề
Lịch sử THPT có nhiều mốc thời gian, nhân vật và sự kiện. Học sinh dễ nhầm lẫn, học thuộc nhưng chưa hiểu quan hệ nhân – quả; thiếu tư liệu minh họa gắn với bối cảnh. Giáo viên mất thời gian dựng slide và chấm câu hỏi, thiếu kênh tương tác để học sinh tự ôn. TimeLine hướng tới giải quyết các vấn đề này bằng học liệu trực quan.
2. Mục tiêu
Nghiệp vụ — Hoàn thiện luồng dạy – học và CRUD/trạng thái cho thời kỳ, sự kiện, timeline, quan hệ nhân quả, bài tập và bài nộp.
Giao diện — Đủ 4 vai trò, 16 màn hình nền tảng và các màn hình chung cần thiết; điều hướng nhất quán, responsive.
Kỹ thuật — Dùng JavaScript/DOM, tìm kiếm, lọc, validation, dữ liệu mock API; tổ chức nhóm bằng Git/GitHub và Trello/Jira/Notion.
3. Phạm vi và chức năng
Khách (3 trang) — Xem giới thiệu, xem thử trục thời gian công khai, đăng ký tài khoản.
Học sinh (5 trang) — Theo dõi tiến độ, khám phá timeline và sơ đồ nhân quả, làm quiz, nộp bài và xem điểm.
Giáo viên (5 trang) — Quản lý thời kỳ/sự kiện, dựng timeline và sơ đồ nhân quả, giao và chấm bài.
Quản trị viên (3 trang) — Theo dõi hệ thống, quản lý tài khoản, vai trò, lớp và cấu hình giai đoạn/chủ đề.
Dự kiến bổ sung 7 trang dùng chung (đăng nhập, quên mật khẩu, hồ sơ, cài đặt, thông báo, 403, 404). Chi tiết tên file và CRUD được quản lý trong screen-list.docx.
4. Luồng nghiệp vụ chính
Khách xem thử → đăng ký/đăng nhập → dashboard theo vai trò. Giáo viên tạo sự kiện → dựng timeline/sơ đồ → học sinh xem và làm quiz. Giáo viên giao bài → học sinh nộp → giáo viên chấm → học sinh xem phản hồi. Admin quản lý tài khoản và cấu hình dùng chung.

5. Điểm sáng tạo và truyền đạt kiến thức
Trục thời gian tương tác — Dải mốc theo trình tự lịch sử; kéo/phóng to, lọc giai đoạn, chọn sự kiện để đọc chi tiết và xem ảnh.
Sơ đồ nhân – quả — Các nút sự kiện nối bằng mũi tên có nhãn; truy vết chuỗi và phóng to nhánh để hiểu vì sao sự kiện xảy ra.
Quiz kèm giải thích — Trắc nghiệm mốc, nhân vật, diễn biến; tính điểm, giải thích đáp án và liên hệ với timeline.
Gallery minh họa — Ảnh tư liệu gắn sự kiện, có chú thích và lọc theo giai đoạn; hỗ trợ hình dung bối cảnh.
MVP bắt buộc tối thiểu ba cách truyền đạt trực quan: timeline, sơ đồ nhân – quả và quiz. Gallery là cách bổ trợ.
6. Công nghệ và dữ liệu
Figma/Canva dùng để thiết kế mockup và luồng người dùng. HTML5/CSS xây giao diện ngữ nghĩa, responsive; JavaScript xử lý DOM, CRUD, validation và tương tác. Dữ liệu qua JSON Server, MockAPI hoặc LocalStorage; thống nhất api.js và db.json nếu dùng JSON Server.
9 thực thể gợi ý: users (tài khoản), periods (giai đoạn), events (sự kiện), timelines (trục thời gian), causalityLinks (liên kết nhân quả), quizQuestions (câu hỏi), quizResults (kết quả), assignments (bài giao), submissions (bài nộp). Mỗi thực thể có 5–8 bản ghi mẫu, id và timestamps. Ưu tiên lưu trữ, hủy hoặc vô hiệu hóa thay vì xóa khi phù hợp.
7. Phạm vi nâng cao
AI không bắt buộc triển khai. Ba ý tưởng theo đề: gợi ý sắp xếp/tóm tắt sự kiện, truy vết nhân quả và tạo câu hỏi ôn tập để giáo viên duyệt. Nếu thực hiện, phải có kiểm tra đầu vào, giải thích kết quả và cho phép người dùng sửa/từ chối/lưu.
8. Sản phẩm bàn giao và nghiệm thu
Website đủ màn hình đã duyệt, luồng nghiệp vụ hoạt động, CRUD có ý nghĩa, mock API/JSON, responsive, tìm kiếm/lọc và validation. Xử lý tải/rỗng/lỗi và trạng thái nghiệp vụ phù hợp; có khả năng tiếp cận cơ bản. Bàn giao mockup, GitHub, bảng công việc, README, khai báo AI. Mỗi màn hình đã duyệt có 1 video OBS; mỗi sinh viên làm ít nhất một luồng end-to-end và chứng minh làm lại được.


PHẦN II. BẢNG TỔNG HỢP PHÂN CHIA PHẠM VI (SCOPE) CHO 3 THÀNH VIÊN
NGUYÊN TẮC PHÂN CHIA CÔNG BẰNG & TOÀN DIỆN • Tổng 24 màn hình chia đều chính xác 8 màn hình/thành viên (bao gồm cả màn hình dùng chung lẫn màn hình theo vai trò). • Bảo toàn nguyên vẹn các màn hình đã gán sẵn trong Bảng kiểm kê đặc tả gốc cho SV1, SV2, SV3. • Mỗi thành viên đều phải tự tay thực hiện trọn vẹn quy trình 10 bước từ thiết kế Figma/Canva đến quay video OBS giảng giải.

Thành viên	Vai trò & Tỷ trọng	Danh sách 8 tệp .html phụ trách	Tệp .js & Thực thể db.json	Điểm nhấn kỹ thuật & Truyền đạt kiến thức
SV1	Học sinh (4) + Dùng chung (4)  Tổng: 8/24 màn hình	Dùng chung (4): 1. pages/index.html 2. pages/login.html 3. pages/403.html 4. pages/404.html  Học sinh (4): 5. pages/student-dashboard.html 6. pages/student-challenge-arena.html 7. pages/student-project.html 8. pages/student-submission.html	Tệp JS: • js/main.js (Navbar, Role Guard, Session) • js/modules/auth.js • js/modules/student-dashboard.js • js/modules/student-arena.js • js/modules/student-project.js  Thực thể db.json: • projects (R) • tasks (C/R/U) • challenges (R) • submissions (C/R/U) • scores (R)	• Cách 1 (SVG): Sơ đồ kết nối liên môn Lịch Sử  tương tác (student-project.html). • Cách 2 & 5: Đồng hồ đếm ngược giải thử thách theo bước + Trắc nghiệm nhanh có giải thích (student-challenge-arena.html). • Cách 3 & 4: Biểu đồ tiến độ Canvas + Lật thẻ Flashcard (student-dashboard.html). • (Tùy chọn AI-1): AI Hướng dẫn thử thách.
SV2	Giáo viên (5) + Dùng chung (3)  Tổng: 8/24 màn hình	Dùng chung (3): 1. pages/register.html 2. pages/forgot-password.html 3. pages/notifications.html  Giáo viên (5): 4. pages/teacher-dashboard.html 5. pages/teacher-project-design.html 6. pages/teacher-challenge-manage.html 7. pages/teacher-grading.html 8. pages/teacher-leaderboard.html	Tệp JS: • js/leaderboard.js (Xếp hạng dùng chung) • js/modules/teacher-projects.js • js/modules/teacher-challenges.js • js/modules/teacher-grading.js • js/modules/notifications.js  Thực thể db.json: • projects (C/R/U/D - Lưu trữ) • tasks (C/R/U/D) • challenges (C/R/U/D - Vô hiệu hóa) • submissions (R/U - Chấm điểm) • scores (C/R/U)	• Cách 3 (Canvas): Bảng thành tích & biểu đồ xếp hạng lớp vẽ bằng Canvas (teacher-leaderboard.html). • CRUD 4 thao tác: Thiết kế dự án liên môn & phân bổ nhiệm vụ theo phân môn Lịch Sử • Luồng trạng thái: Duyệt bài Đang chờ → Hoàn thành / Bị từ chối và tự động ghi điểm vào scores. • (Tùy chọn AI-2): AI Chấm sơ bộ dự án.
SV3	Quản trị viên (3) + Khách (3) + Dùng chung (2)  Tổng: 8/24 màn hình	Dùng chung (2): 1. pages/profile.html 2. pages/settings.html  Khách (3): 3. pages/visitor-stem-overview.html 4. pages/visitor-challenge-preview.html 5. pages/visitor-topic-feedback.html  Quản trị viên (3): 6. pages/admin-dashboard.html 7. pages/admin-user-management.html 8. pages/admin-program-config.html	Tệp JS: • js/api.js (Core Fetch wrapper, State handler) • js/modules/admin-users.js • js/modules/admin-config.js • js/modules/visitor.js • js/modules/profile-settings.js  Thực thể db.json: • users (C/R/U/D - Lưu trữ/Khóa) • subjects (C/R/U/D - Vô hiệu hóa) • feedbacks / topics (C/R từ Khách) • Thống kê tổng hợp toàn bộ db.json	• Kiến trúc lõi: Xây dựng js/api.js chuẩn hóa 9 trạng thái dữ liệu và đồng bộ db.json ↔ LocalStorage. • Quản trị & Phân quyền: CRUD tài khoản theo vai trò, gán lớp/khối, cấu hình mô-đun liên môn & huy hiệu. • Trải nghiệm Khách: Xem thử thách công khai & gửi góp ý chủ đề Lịch Sử • (Tùy chọn AI-3): AI Đề xuất lộ trình.

PHẦN III. CHECKLIST THỰC THI 10 BƯỚC BẮT BUỘC CHO TỪNG THÀNH VIÊN
A. Checklist 10 bước cho SV1 (Học sinh & Điều hướng lõi)
Bước	Hạng mục quy trình	Đầu việc cụ thể & Tiêu chí nghiệm thu (Definition of Done)
Bước 1	Bản mô phỏng (Figma/Canva)	[ ] Thiết kế wireframe/mockup cho 8 màn hình (index, login, 403, 404, student-dashboard, student-challenge-arena, student-project, student-submission). Gắn link vào design/figma-link.txt và lưu ảnh xuất vào design/mockups/sv1/.
Bước 2	HTML5 ngữ nghĩa	[ ] Tạo đủ 8 file HTML đúng tên trong pages/. Sử dụng thẻ ngữ nghĩa (<header>, <nav>, <main>, <section>, <article>, <svg>, <canvas>), đầy đủ thuộc tính alt, aria-label, label gắn với input.
Bước 3	CSS đồng bộ	[ ] Dùng biến màu/typography trong css/style.css; viết CSS riêng tại khu vực SV1 với tiền tố class .st-* và .auth-* (thẻ Flashcard lật 3D, giao diện đồng hồ thử thách, sơ đồ SVG).
Bước 4	JavaScript trọng tâm	[ ] js/main.js: Kiểm tra session đăng nhập, điều hướng đúng vai trò và chặn truy cập trái phép sang 403.html. [ ] student-project.html: Tương tác click trên sơ đồ SVG liên môn Lịch Sử để lọc nhiệm vụ và cập nhật tiến độ tasks. [ ] student-challenge-arena.html: Đồng hồ đếm ngược (setInterval), chuyển 4 bước giải (Quan sát → Giả thuyết → Thực hiện → Kết luận), tự động khóa bài khi Hết giờ, kèm vòng Trắc nghiệm nhanh có giải thích. [ ] student-dashboard.html: Vẽ biểu đồ tiến độ học tập bằng <canvas> và hiệu ứng lật thẻ Flashcard. [ ] Validation: Kiểm tra định dạng email/mật khẩu (login.html) và đường dẫn/nội dung bài nộp (student-submission.html).
Bước 5	Tích hợp dữ liệu & Trạng thái	[ ] Kết nối db.json qua js/api.js (fallback LocalStorage). Hiển thị đầy đủ các trạng thái: Đang tải (spinner/skeleton), Rỗng (chưa có dự án/bài nộp), Lỗi mạng, Đang chờ chấm, Hoàn thành, Hết giờ.
Bước 6	Responsive	[ ] Kiểm thử và tinh chỉnh hiển thị trên Desktop (1440px), Tablet (768px), Mobile (375px) trong css/responsive.css (vùng SV1).
Bước 7	Nhánh Git	[ ] Tách nhánh từ dev theo đúng tên: • feat/sv1-auth-common (cho 4 trang dùng chung & main.js) • feat/sv1-student-portal (cho 4 trang Học sinh)
Bước 8	Commit rõ ràng	[ ] Chia nhỏ commit theo từng bước tính năng, ví dụ: • feat(sv1): create semantic html for student-challenge-arena • feat(sv1): implement countdown timer and SVG Lịch Sử map • style(sv1): responsive layout for student-dashboard
Bước 9	Pull Request & Review	[ ] Tạo PR từ feat/sv1-* vào dev; tag SV2 và SV3 review chéo; tự xử lý merge conflict (nếu có) trước khi merge.
Bước 10	Video OBS giảng giải	[ ] Quay video màn hình + webcam (5–8 phút) bằng OBS: 1. Demo luồng đăng nhập Học sinh → làm thử thách có đồng hồ chạy thật → nộp bài dự án. 2. Giải thích code đồng hồ đếm ngược, vẽ Canvas và sơ đồ SVG. 3. Chứng minh "làm lại được": Live-code thêm 1 thẻ Flashcard hoặc sửa 1 điều kiện validation ngay trên video.

B. Checklist 10 bước cho SV2 (Giáo viên & Hệ thống Bảng xếp hạng)
Bước	Hạng mục quy trình	Đầu việc cụ thể & Tiêu chí nghiệm thu (Definition of Done)
Bước 1	Bản mô phỏng (Figma/Canva)	[ ] Thiết kế wireframe/mockup cho 8 màn hình (register, forgot-password, notifications, teacher-dashboard, teacher-project-design, teacher-challenge-manage, teacher-grading, teacher-leaderboard). Lưu ảnh vào design/mockups/sv2/.
Bước 2	HTML5 ngữ nghĩa	[ ] Tạo đủ 8 file HTML đúng tên trong pages/. Sử dụng cấu trúc <table> chuẩn (<thead>, <tbody>) cho bảng chấm điểm, <form> có fieldset/legend cho thiết kế dự án và thẻ <canvas> cho bảng xếp hạng.
Bước 3	CSS đồng bộ	[ ] Dùng chung Design System trong css/style.css; viết CSS riêng tại khu vực SV2 với tiền tố class .tc-* và .lb-* (badge trạng thái Đang chờ/Hoàn thành/Bị từ chối, bảng rubric chấm điểm).
Bước 4	JavaScript trọng tâm	[ ] teacher-project-design.html: CRUD dự án (projects) và thêm/xóa động nhiệm vụ con (tasks) gắn nhãn Lịch Sử; hỗ trợ Lưu trữ (soft-delete). [ ] teacher-challenge-manage.html: Tạo/sửa thử thách (challenges), thang điểm, thời gian làm bài và nút Vô hiệu hóa / Kích hoạt. [ ] teacher-grading.html: Đọc danh sách submissions, chấm điểm theo rubric, nhập nhận xét, chuyển trạng thái Đang chờ → Hoàn thành hoặc Bị từ chối và tự động cập nhật điểm sang thực thể scores. [ ] js/leaderboard.js & teacher-leaderboard.html: Vẽ biểu đồ cột/đường thành tích lớp bằng <canvas>, lọc theo lớp/môn và xuất dữ liệu dùng chung cho Học sinh. [ ] Validation: Kiểm tra mật khẩu xác nhận khớp (register.html), điểm chấm hợp lệ (0 <= score <= maxScore), hạn nộp lớn hơn ngày hiện tại.
Bước 5	Tích hợp dữ liệu & Trạng thái	[ ] Bao phủ đầy đủ trạng thái: Đang tải, Rỗng (chưa có bài nộp cần chấm), Lỗi API, Đang chờ, Hoàn thành, Bị từ chối, Vô hiệu hóa, Lưu trữ.
Bước 6	Responsive	[ ] Tối ưu bảng chấm điểm (scroll ngang mượt hoặc chuyển dạng card trên mobile) và biểu đồ Canvas trên Desktop, Tablet, Mobile.
Bước 7	Nhánh Git	[ ] Tách nhánh từ dev theo đúng tên: • feat/sv2-register-notify (cho register, forgot-password, notifications) • feat/sv2-teacher-workspace (cho 5 trang Giáo viên & leaderboard.js)
Bước 8	Commit rõ ràng	[ ] Chia nhỏ commit theo từng tính năng: • feat(sv2): implement teacher project design with dynamic STEM tasks • feat(sv2): add grading workflow and auto-update scores entity • feat(sv2): build canvas leaderboard chart in leaderboard.js
Bước 9	Pull Request & Review	[ ] Tạo PR vào dev; review chéo PR của SV1 và SV3 (đối chiếu khớp schema giữa teacher-grading và student-submission).
Bước 10	Video OBS giảng giải	[ ] Quay video màn hình + webcam (5–8 phút) bằng OBS: 1. Demo luồng Giáo viên tạo dự án liên môn → giao thử thách → chấm bài của Học sinh → kiểm tra bảng xếp hạng Canvas tự cập nhật. 2. Giải thích logic CRUD kèm Lưu trữ/Vô hiệu hóa và luồng đồng bộ submissions → scores. 3. Chứng minh "làm lại được": Live-code bổ sung 1 tiêu chí chấm điểm hoặc sửa bộ lọc trên bảng xếp hạng Canvas.

C. Checklist 10 bước cho SV3 (Quản trị viên, Khách & Lõi API)
Bước	Hạng mục quy trình	Đầu việc cụ thể & Tiêu chí nghiệm thu (Definition of Done)
Bước 1	Bản mô phỏng (Figma/Canva)	[ ] Thiết kế wireframe/mockup cho 8 màn hình (profile, settings, visitor-stem-overview, visitor-challenge-preview, visitor-topic-feedback, admin-dashboard, admin-user-management, admin-program-config). Lưu ảnh vào design/mockups/sv3/.
Bước 2	HTML5 ngữ nghĩa	[ ] Tạo đủ 8 file HTML đúng tên trong pages/. Xây dựng landing giới thiệu Lịch Sử trực quan cho Khách, bảng quản lý tài khoản và form cấu hình hệ thống chuẩn ngữ nghĩa cho Admin.
Bước 3	CSS đồng bộ	[ ] Khởi tạo bộ biến Design System gốc (:root màu sắc, font, spacing, button, badge, modal, toast) trong css/style.css cho cả nhóm dùng chung; viết CSS riêng tại khu vực SV3 với tiền tố .ad-* và .vs-*.
Bước 4	JavaScript trọng tâm	[ ] js/api.js: Xây dựng lớp giao tiếp API dùng chung (GET, POST, PUT, PATCH, DELETE), tự động đồng bộ db.json với LocalStorage để giữ dữ liệu khi reload trang, kèm hàm giả lập độ trễ (loading) và bắt lỗi (error). [ ] admin-user-management.html: CRUD tài khoản (users), lọc theo vai trò (Học sinh, Giáo viên, Quản trị viên), gán lớp/khối và khóa/lưu trữ tài khoản. [ ] admin-program-config.html: Quản lý các phân môn STEM (subjects), bật/tắt trạng thái Vô hiệu hóa mô-đun và cấu hình mốc điểm đạt huy hiệu. [ ] visitor-challenge-preview.html & visitor-topic-feedback.html: Cho phép Khách chơi thử thách mẫu (chế độ dùng thử không lưu điểm) và gửi form góp ý chủ đề STEM mới. [ ] profile.html & settings.html: Cập nhật thông tin cá nhân, đổi mật khẩu, cài đặt giao diện/thông báo cho mọi vai trò.
Bước 5	Tích hợp dữ liệu & Trạng thái	[ ] Khởi tạo dữ liệu mẫu chuẩn cho cả 7 thực thể trong db.json; kiểm thử đầy đủ trạng thái Đang tải, Rỗng, Lỗi, Vô hiệu hóa, Lưu trữ.
Bước 6	Responsive	[ ] Hoàn thiện hệ thống Grid/Flex chuẩn trong css/responsive.css và kiểm thử 8 màn hình trên Desktop, Tablet, Mobile.
Bước 7	Nhánh Git	[ ] Tách nhánh từ dev theo đúng tên: • feat/sv3-core-api-visitor (cho api.js, style.css nền tảng & 3 trang Khách) • feat/sv3-admin-profile (cho 3 trang Admin & profile, settings)
Bước 8	Commit rõ ràng	[ ] Chia nhỏ commit rõ ràng: • chore(sv3): setup design tokens in style.css and core api.js • feat(sv3): build visitor challenge preview and topic feedback form • feat(sv3): implement admin user CRUD and soft-delete status
Bước 9	Pull Request & Review	[ ] Merge PR nền tảng (api.js + style.css + db.json) vào dev đầu tiên để SV1, SV2 kéo về làm chuẩn; review chéo các PR của SV1 và SV2.
Bước 10	Video OBS giảng giải	[ ] Quay video màn hình + webcam (5–8 phút) bằng OBS: 1. Demo luồng Khách xem giới thiệu Lịch Sử, chơi thử thách mẫu, gửi góp ý → Admin đăng nhập quản lý người dùng và cấu hình phân môn/huy hiệu. 2. Giải thích kiến trúc js/api.js (cơ chế fallback LocalStorage và quản lý trạng thái Loading/Empty/Error). 3. Chứng minh "làm lại được": Live-code thêm 1 trường dữ liệu mới (ví dụ: lớp học hoặc số điện thoại) vào form quản lý người dùng và lưu xuống LocalStorage/db.json.

PHẦN IV. QUY TẮC PHỐI HỢP & CHỐNG XUNG ĐỘT (MERGE CONFLICT)
1. Nguyên tắc "Khởi tạo nền tảng trước – Phân tách module sau" (Sprint 0)
Giai đoạn khóa khung: Ngày 1 (Trước khi tách nhánh tính năng): SV3 tạo khung chuẩn cho db.json (đủ 7 thực thể), css/style.css (biến :root và component dùng chung) và js/api.js, sau đó merge vào nhánh dev.
Giai đoạn phát triển song song: Từ Ngày 2 trở đi: SV1 và SV2 chạy lệnh git pull origin dev rồi mới tách nhánh feat/sv1-* và feat/sv2-* để đảm bảo toàn nhóm dùng chung một chuẩn API và Design System.
2. Phân vùng sở hữu tệp dùng chung (File Ownership & Zone Locking)
Quy tắc tệp JavaScript (js/): Mỗi thành viên chỉ viết code nghiệp vụ trong thư mục con js/modules/ của mình (student-*.js, teacher-*.js, admin-*.js, visitor-*.js). Với 3 file lõi dùng chung: SV1 sở hữu js/main.js, SV2 sở hữu js/leaderboard.js, SV3 sở hữu js/api.js. Nếu cần bổ sung hàm tiện ích dùng chung, phải báo trước trên nhóm để chủ sở hữu file thêm vào cuối file theo block phân cách.
Quy tắc tệp CSS (css/): Tệp css/style.css và css/responsive.css được chia làm 4 phân vùng rõ ràng bằng comment; mỗi người chỉ chỉnh sửa trong phân vùng của mình và bắt buộc dùng tiền tố class riêng (.st-*, .auth-* cho SV1; .tc-*, .lb-* cho SV2; .ad-*, .vs-* cho SV3).
Quy tắc tệp dữ liệu (db.json): Khóa cứng tên trường (schema) của 7 thực thể (users, subjects, projects, tasks, challenges, submissions, scores) ngay từ Sprint 0. Trong quá trình test CRUD, mọi thao tác thêm/sửa/xóa đều ghi qua LocalStorage thông qua js/api.js, không tự ý sửa tay file db.json khi chưa thống nhất.
3. Quy trình Git Flow, Review chéo & Xử lý Conflict
Bảo vệ nhánh chính: Bật Branch Protection Rule trên GitHub: Cấm push trực tiếp vào nhánh main và dev; mọi thay đổi đều phải đi qua Pull Request (PR).
Đồng bộ hằng ngày: Trước khi code mỗi ngày và trước khi mở PR, chạy: git checkout dev → git pull origin dev → git checkout <nhánh-cá-nhân> → git merge dev để cập nhật code mới nhất của đồng đội.
Tiêu chuẩn Pull Request: Mỗi PR chỉ nên gói gọn 1 nhóm chức năng (< 500 dòng code thay đổi) và bắt buộc có ít nhất 1 thành viên khác Approve (SV1 ↔ SV2 ↔ SV3 review xoay vòng). Nếu phát sinh conflict ở CSS hoặc db.json, người tạo PR tự xử lý conflict tại máy cá nhân (giữ cả 2 phần code theo đúng vùng comment), kiểm thử lại giao diện rồi mới bấm Merge vào dev.
v

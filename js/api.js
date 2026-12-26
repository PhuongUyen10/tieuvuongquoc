/* ============================================================
   SỬ VIỆT · TimeLine — js/api.js
   [SV3 CORE] Fetch wrapper + LocalStorage sync + state handler
   Expose: window.SV = { api, ui, config, ENTITIES, ApiError }
   ============================================================ */
(function () {
  'use strict';

  var DB_URL = '../db.json';
  var STORAGE_KEY = 'sviet_timeline_db_v1';
  var PREFS_KEY = 'sviet_prefs_v1';
  var ENTITIES = ['users', 'subjects', 'projects', 'tasks', 'challenges', 'submissions', 'scores', 'feedbacks'];
  var ID_PREFIX = {
    users: 'u', subjects: 's', projects: 'p', tasks: 't',
    challenges: 'c', submissions: 'sub', scores: 'sc', feedbacks: 'fb'
  };

  /* Bản seed nhúng sẵn — dùng khi fetch db.json thất bại (ví dụ mở bằng file://) */
  var FALLBACK_DB = {"meta":{"schemaVersion":1,"project":"SỬ VIỆT · TimeLine BTL-09","description":"Mock database cho hệ thống TimeLine – 7 thực thể lõi (users, subjects, projects, tasks, challenges, submissions, scores) + feedbacks & config phục vụ SV3.","updatedAt":"2026-12-19T08:00:00.000Z","activity7d":[{"day":"T2","date":"2026-12-14","submissions":12,"visits":40},{"day":"T3","date":"2026-12-15","submissions":18,"visits":52},{"day":"T4","date":"2026-12-16","submissions":9,"visits":47},{"day":"T5","date":"2026-12-17","submissions":22,"visits":66},{"day":"T6","date":"2026-12-18","submissions":16,"visits":58},{"day":"T7","date":"2026-12-19","submissions":27,"visits":74},{"day":"CN","date":"2026-12-20","submissions":21,"visits":69}],"auditLog":[{"id":"au01","time":"2026-12-19T22:05:00+07:00","actor":"Admin","action":"Duyệt tài khoản GV","target":"gv.hoa@sviet.vn → Hoạt động"},{"id":"au02","time":"2026-12-19T21:40:00+07:00","actor":"GV Hoa","action":"Chấm bài Đạt 8.5","target":"Tự luận Chiếu dời đô · Minh Anh"},{"id":"au03","time":"2026-12-19T20:12:00+07:00","actor":"Hệ thống","action":"Ẩn học liệu lưu trữ","target":"Trục Nhà Hồ (bản gộp cũ)"},{"id":"au04","time":"2026-12-19T19:03:00+07:00","actor":"Admin","action":"Từ chối hồ sơ GV","target":"gv.thieu@sviet.vn · thiếu minh chứng"},{"id":"au05","time":"2026-12-19T16:20:00+07:00","actor":"GV Hoa","action":"Thêm liên kết nhân quả","target":"Bạch Đằng 938 → Đinh Bộ Lĩnh"}]},"users":[{"id":"u01","name":"Nguyễn Minh Anh","email":"minhanh@sviet.vn","role":"student","className":"10A1","status":"active","phone":"0901000001","favoriteMilestone":"Bạch Đằng 938","bio":"Mình thích giai đoạn Trần và những câu chuyện về hào khí Đông A.","milestonesLearned":17,"streakDays":6,"joinedAt":"2026-09-02T08:00:00.000Z","createdAt":"2026-09-02T08:00:00.000Z","updatedAt":"2026-12-18T20:10:00.000Z"},{"id":"u02","name":"Trần Quốc Bảo","email":"quocbao@sviet.vn","role":"student","className":"10A2","status":"active","phone":"0901000002","favoriteMilestone":"Chiến thắng Điện Biên Phủ","bio":"Thích tìm hiểu về các trận đánh lịch sử.","milestonesLearned":12,"streakDays":3,"joinedAt":"2026-09-05T08:00:00.000Z","createdAt":"2026-09-05T08:00:00.000Z","updatedAt":"2026-12-17T09:20:00.000Z"},{"id":"u03","name":"Lê Thu Hà","email":"thuha@sviet.vn","role":"student","className":"11A1","status":"active","phone":"0901000003","favoriteMilestone":"Hai Bà Trưng khởi nghĩa","bio":"Yêu thích lịch sử Việt Nam và vẽ sơ đồ tư duy.","milestonesLearned":20,"streakDays":8,"joinedAt":"2026-09-06T08:00:00.000Z","createdAt":"2026-09-06T08:00:00.000Z","updatedAt":"2026-12-18T16:45:00.000Z"},{"id":"u04","name":"Phạm Văn Dũng","email":"vandung@sviet.vn","role":"student","className":"10A1","status":"disabled","phone":"0901000004","favoriteMilestone":"Đinh Bộ Lĩnh dẹp loạn","bio":"","milestonesLearned":5,"streakDays":0,"statusReason":"Vi phạm quy định nộp bài nhiều lần.","statusChangedAt":"2026-12-12T10:00:00.000Z","joinedAt":"2026-09-10T08:00:00.000Z","createdAt":"2026-09-10T08:00:00.000Z","updatedAt":"2026-12-12T10:00:00.000Z"},{"id":"u05","name":"Hoàng Thị Hoa","email":"gv.hoa@sviet.vn","role":"teacher","className":"—","status":"pending","phone":"0901000005","favoriteMilestone":"Chiếu dời đô 1010","bio":"Giáo viên Lịch sử THPT.","milestonesLearned":0,"streakDays":0,"joinedAt":"2026-12-14T08:12:00.000Z","createdAt":"2026-12-14T08:12:00.000Z","updatedAt":"2026-12-14T08:12:00.000Z"},{"id":"u06","name":"Ngô Văn Nam","email":"gv.nam@sviet.vn","role":"teacher","className":"—","status":"pending","phone":"0901000006","favoriteMilestone":"Quang Trung đại phá quân Thanh","bio":"Giáo viên Lịch sử THPT.","milestonesLearned":0,"streakDays":0,"joinedAt":"2026-12-14T10:40:00.000Z","createdAt":"2026-12-14T10:40:00.000Z","updatedAt":"2026-12-14T10:40:00.000Z"},{"id":"u07","name":"Đỗ Thị Lan","email":"gv.lan@sviet.vn","role":"teacher","className":"—","status":"pending","phone":"0901000007","favoriteMilestone":"Lam Sơn khởi nghĩa","bio":"Giáo viên Lịch sử THPT.","milestonesLearned":0,"streakDays":0,"joinedAt":"2026-12-14T15:03:00.000Z","createdAt":"2026-12-14T15:03:00.000Z","updatedAt":"2026-12-14T15:03:00.000Z"},{"id":"u08","name":"Vũ Thiếu Minh","email":"gv.thieu@sviet.vn","role":"teacher","className":"—","status":"rejected","phone":"0901000008","favoriteMilestone":"","bio":"","milestonesLearned":0,"streakDays":0,"statusReason":"Thiếu minh chứng công tác tại trường.","statusChangedAt":"2026-12-13T19:03:00.000Z","joinedAt":"2026-12-12T09:15:00.000Z","createdAt":"2026-12-12T09:15:00.000Z","updatedAt":"2026-12-13T19:03:00.000Z"},{"id":"u09","name":"Spam Bot","email":"spam.bot@sviet.vn","role":"student","className":"—","status":"archived","phone":"","favoriteMilestone":"","bio":"","milestonesLearned":0,"streakDays":0,"statusReason":"Đăng nội dung sai lệch, khóa và lưu trữ vĩnh viễn.","statusChangedAt":"2026-12-12T11:30:00.000Z","joinedAt":"2026-12-11T07:00:00.000Z","createdAt":"2026-12-11T07:00:00.000Z","updatedAt":"2026-12-12T11:30:00.000Z"},{"id":"u10","name":"Quản Trị Viên","email":"admin@sviet.vn","role":"admin","className":"—","status":"active","phone":"0901000010","favoriteMilestone":"Lịch sử Việt Nam toàn thời kỳ","bio":"Quản trị hệ thống TimeLine.","milestonesLearned":23,"streakDays":12,"joinedAt":"2026-08-15T08:00:00.000Z","createdAt":"2026-08-15T08:00:00.000Z","updatedAt":"2026-12-19T07:00:00.000Z"}],"subjects":[{"id":"s01","code":"hong-bang","name":"Hồng Bàng – Văn Lang","startYear":-2879,"endYear":-258,"color":"#B45309","status":"active","featured":true,"description":"Thời đại Hùng Vương dựng nước","createdAt":"2026-12-01T08:00:00.000Z","updatedAt":"2026-12-01T08:00:00.000Z"},{"id":"s02","code":"au-lac","name":"Âu Lạc","startYear":-257,"endYear":-179,"color":"#A16207","status":"active","featured":false,"description":"An Dương Vương và thành Cổ Loa","createdAt":"2026-12-01T08:00:00.000Z","updatedAt":"2026-12-01T08:00:00.000Z"},{"id":"s03","code":"bac-thuoc","name":"Bắc thuộc","startYear":40,"endYear":542,"color":"#6D28D9","status":"active","featured":false,"description":"Hai Bà Trưng, Bà Triệu, Lý Bí và nước Vạn Xuân","createdAt":"2026-12-01T08:00:00.000Z","updatedAt":"2026-12-01T08:00:00.000Z"},{"id":"s04","code":"tu-chu-ngo","name":"Tự chủ – Ngô","startYear":905,"endYear":968,"color":"#0F766E","status":"active","featured":true,"description":"Họ Khúc mở nền tự chủ, Ngô Quyền và chiến thắng Bạch Đằng 938","createdAt":"2026-12-01T08:00:00.000Z","updatedAt":"2026-12-01T08:00:00.000Z"},{"id":"s05","code":"dinh-tien-le","name":"Đinh – Tiền Lê","startYear":968,"endYear":1009,"color":"#7E1B2C","status":"active","featured":false,"description":"Đinh Bộ Lĩnh dẹp loạn 12 sứ quân, lập nước Đại Cồ Việt","createdAt":"2026-12-01T08:00:00.000Z","updatedAt":"2026-12-01T08:00:00.000Z"},{"id":"s06","code":"nha-ly","name":"Nhà Lý","startYear":1009,"endYear":1225,"color":"#C8963E","status":"active","featured":true,"description":"Dời đô về Thăng Long & phục hưng Đại Việt","createdAt":"2026-12-01T08:00:00.000Z","updatedAt":"2026-12-01T08:00:00.000Z"},{"id":"s07","code":"tran-ho","name":"Trần – Hồ","startYear":1225,"endYear":1407,"color":"#1D4ED8","status":"active","featured":false,"description":"Ba lần kháng chiến chống Nguyên – Mông, hào khí Đông A","createdAt":"2026-12-01T08:00:00.000Z","updatedAt":"2026-12-01T08:00:00.000Z"},{"id":"s08","code":"lam-son-le-so","name":"Lam Sơn – Lê sơ","startYear":1418,"endYear":1527,"color":"#DB2777","status":"active","featured":false,"description":"Lê Lợi và Bình Ngô đại cáo, thời kỳ thịnh trị Hồng Đức","createdAt":"2026-12-01T08:00:00.000Z","updatedAt":"2026-12-01T08:00:00.000Z"},{"id":"s09","code":"nam-bac-tay-son","name":"Nam – Bắc & Tây Sơn","startYear":1527,"endYear":1802,"color":"#4D7C0F","status":"active","featured":false,"description":"Phân tranh Đàng Trong – Đàng Ngoài và Quang Trung đại phá quân Thanh","createdAt":"2026-12-01T08:00:00.000Z","updatedAt":"2026-12-01T08:00:00.000Z"},{"id":"s10","code":"nha-nguyen","name":"Nhà Nguyễn","startYear":1802,"endYear":1858,"color":"#475569","status":"active","featured":false,"description":"Thống nhất lãnh thổ & Kinh đô Huế","createdAt":"2026-12-01T08:00:00.000Z","updatedAt":"2026-12-01T08:00:00.000Z"},{"id":"s11","code":"phap-thuoc","name":"Pháp thuộc","startYear":1858,"endYear":1945,"color":"#7C3AED","status":"active","featured":false,"description":"Phong trào Cần Vương và các xu hướng cứu nước mới","createdAt":"2026-12-01T08:00:00.000Z","updatedAt":"2026-12-01T08:00:00.000Z"},{"id":"s12","code":"hien-dai","name":"Hiện đại (1945–nay)","startYear":1945,"endYear":2026,"color":"#0E7490","status":"active","featured":true,"description":"Tuyên ngôn Độc lập, kháng chiến, Đổi mới và hội nhập","createdAt":"2026-12-01T08:00:00.000Z","updatedAt":"2026-12-01T08:00:00.000Z"},{"id":"s13","code":"tien-su-hoa-binh","name":"Tiền sử – Văn hóa Hòa Bình","startYear":-12000,"endYear":-2879,"color":"#8A621E","status":"disabled","featured":false,"description":"Chủ đề đang tạm ẩn để rà soát học liệu.","createdAt":"2026-12-02T08:00:00.000Z","updatedAt":"2026-12-15T09:00:00.000Z"},{"id":"s14","code":"lich-su-dia-phuong","name":"Chủ đề cũ: Lịch sử địa phương","startYear":2020,"endYear":2026,"color":"#9CA3AF","status":"archived","featured":false,"description":"Phiên bản chủ đề cũ đã lưu trữ, ẩn khỏi trục công khai.","createdAt":"2026-11-20T08:00:00.000Z","updatedAt":"2026-12-16T11:00:00.000Z"}],"projects":[{"id":"p01","name":"Liên môn Lịch sử – Văn học: Hào khí Đông A","subjectId":"s07","teacherId":"u05","term":"HK1 2026–2027","status":"active","description":"Kết nối sự kiện lịch sử nhà Trần với tác phẩm văn học trung đại.","createdAt":"2026-12-05T08:00:00.000Z","updatedAt":"2026-12-16T10:00:00.000Z"},{"id":"p02","name":"Bản đồ hành trình kháng chiến chống Pháp","subjectId":"s11","teacherId":"u05","term":"HK1 2026–2027","status":"active","description":"Sơ đồ hóa các mốc 1858–1954 trên nền tảng số.","createdAt":"2026-12-06T08:00:00.000Z","updatedAt":"2026-12-15T10:00:00.000Z"},{"id":"p03","name":"Thuyết trình: Vì sao Bạch Đằng 938 là bước ngoặt?","subjectId":"s04","teacherId":"u06","term":"HK1 2026–2027","status":"active","description":"Phân tích nguyên nhân – kết quả – ý nghĩa.","createdAt":"2026-12-07T08:00:00.000Z","updatedAt":"2026-12-14T10:00:00.000Z"},{"id":"p04","name":"Góc nhìn mới về Chiếu dời đô","subjectId":"s06","teacherId":"u06","term":"HK1 2026–2027","status":"active","description":"Tranh biện về tầm nhìn chiến lược của Lý Công Uẩn.","createdAt":"2026-12-08T08:00:00.000Z","updatedAt":"2026-12-13T10:00:00.000Z"},{"id":"p05","name":"Sản phẩm số: Dòng thời gian địa phương","subjectId":"s12","teacherId":"u07","term":"HK1 2026–2027","status":"archived","description":"Dự án mẫu đã lưu trữ từ học kỳ trước.","createdAt":"2026-11-01T08:00:00.000Z","updatedAt":"2026-12-12T10:00:00.000Z"},{"id":"p06","name":"Cuộc thi kể chuyện lịch sử bằng tranh","subjectId":"s09","teacherId":"u07","term":"HK1 2026–2027","status":"active","description":"Học sinh tái hiện sự kiện bằng infographic.","createdAt":"2026-12-09T08:00:00.000Z","updatedAt":"2026-12-17T10:00:00.000Z"}],"tasks":[{"id":"t01","projectId":"p01","title":"Đọc Hịch tướng sĩ và gạch ý chính","assigneeId":"u01","dueDate":"2026-12-20","status":"done","createdAt":"2026-12-05T08:30:00.000Z","updatedAt":"2026-12-17T08:30:00.000Z"},{"id":"t02","projectId":"p01","title":"Vẽ sơ đồ quan hệ Lịch sử – Văn học","assigneeId":"u02","dueDate":"2026-12-21","status":"doing","createdAt":"2026-12-05T08:30:00.000Z","updatedAt":"2026-12-18T08:30:00.000Z"},{"id":"t03","projectId":"p02","title":"Sưu tầm tư liệu 1858–1884","assigneeId":"u03","dueDate":"2026-12-22","status":"done","createdAt":"2026-12-06T08:30:00.000Z","updatedAt":"2026-12-16T08:30:00.000Z"},{"id":"t04","projectId":"p02","title":"Thiết kế mốc thời gian 1945–1954","assigneeId":"u01","dueDate":"2026-12-23","status":"todo","createdAt":"2026-12-06T08:30:00.000Z","updatedAt":"2026-12-15T08:30:00.000Z"},{"id":"t05","projectId":"p03","title":"Lập dàn ý thuyết trình","assigneeId":"u02","dueDate":"2026-12-19","status":"done","createdAt":"2026-12-07T08:30:00.000Z","updatedAt":"2026-12-17T08:30:00.000Z"},{"id":"t06","projectId":"p04","title":"Tìm dẫn chứng về vị trí Đại La","assigneeId":"u03","dueDate":"2026-12-20","status":"doing","createdAt":"2026-12-08T08:30:00.000Z","updatedAt":"2026-12-18T08:30:00.000Z"},{"id":"t07","projectId":"p06","title":"Phác thảo tranh sự kiện Quang Trung","assigneeId":"u01","dueDate":"2026-12-24","status":"doing","createdAt":"2026-12-09T08:30:00.000Z","updatedAt":"2026-12-18T15:30:00.000Z"},{"id":"t08","projectId":"p06","title":"Hoàn thiện infographic và nộp bài","assigneeId":"u02","dueDate":"2026-12-26","status":"todo","createdAt":"2026-12-09T08:30:00.000Z","updatedAt":"2026-12-17T08:30:00.000Z"}],"challenges":[{"id":"c01","title":"Bạch Đằng 938 – Ai thắng?","subjectId":"s04","grade":"Khối 10","difficulty":"Khó","timeLimit":300,"milestoneYear":"938","status":"active","public":true,"description":"Vận dụng hiểu biết về trận Bạch Đằng năm 938 để trả lời 3 câu hỏi nhanh.","questions":[{"id":"c01q1","prompt":"Ai là người chỉ huy trận thủy chiến trên sông Bạch Đằng năm 938?","options":["Ngô Quyền","Đinh Bộ Lĩnh","Lê Hoàn","Lý Thường Kiệt"],"answer":0,"explanation":"Ngô Quyền chỉ huy trận Bạch Đằng năm 938, đánh tan quân Nam Hán."},{"id":"c01q2","prompt":"Chiến thuật nổi bật của Ngô Quyền trên sông Bạch Đằng là gì?","options":["Đánh trực diện ban ngày","Cắm bãi cọc ngầm chờ thủy triều rút","Đốt kho lương của địch","Đào hào bao vây thành"],"answer":1,"explanation":"Ngô Quyền cho đóng cọc ngầm, lợi dụng thủy triều lên xuống để tiêu diệt chiến thuyền Nam Hán."},{"id":"c01q3","prompt":"Ý nghĩa lịch sử quan trọng nhất của chiến thắng Bạch Đằng 938 là gì?","options":["Mở ra thời kỳ phong kiến tự chủ lâu dài","Kết thúc ách đô hộ hơn 1000 năm, mở kỷ nguyên độc lập","Thống nhất đất nước dưới triều Nguyễn","Đánh tan quân Nguyên – Mông"],"answer":1,"explanation":"Chiến thắng Bạch Đằng chấm dứt hơn 1000 năm Bắc thuộc, mở ra kỷ nguyên độc lập tự chủ."}],"createdAt":"2026-12-08T09:00:00.000Z","updatedAt":"2026-12-18T09:00:00.000Z"},{"id":"c02","title":"Hai Bà Trưng khởi nghĩa","subjectId":"s03","grade":"Khối 10","difficulty":"Trung bình","timeLimit":240,"milestoneYear":"40","status":"active","public":true,"description":"Kiểm tra nhanh kiến thức về cuộc khởi nghĩa đầu tiên chống ách đô hộ phương Bắc.","questions":[{"id":"c02q1","prompt":"Hai Bà Trưng phất cờ khởi nghĩa vào năm nào?","options":["Năm 40","Năm 248","Năm 542","Năm 938"],"answer":0,"explanation":"Khởi nghĩa Hai Bà Trưng bùng nổ năm 40 sau Công nguyên."},{"id":"c02q2","prompt":"Hai Bà Trưng đóng đô ở đâu sau khi đánh đuổi Thái thú Tô Định?","options":["Thăng Long","Mê Linh","Cổ Loa","Hoa Lư"],"answer":1,"explanation":"Sau thắng lợi, Trưng Trắc lên ngôi vua, đóng đô ở Mê Linh."},{"id":"c02q3","prompt":"Cuộc khởi nghĩa Hai Bà Trưng có ý nghĩa gì?","options":["Mở ra nền tự chủ hơn 1000 năm","Là cuộc khởi nghĩa vũ trang đầu tiên giành lại quyền tự chủ","Lật đổ nhà Lương","Chấm dứt thời kỳ Bắc thuộc"],"answer":1,"explanation":"Đây là cuộc khởi nghĩa vũ trang đầu tiên trong thời kỳ Bắc thuộc, khẳng định ý chí độc lập."}],"createdAt":"2026-12-08T09:00:00.000Z","updatedAt":"2026-12-17T09:00:00.000Z"},{"id":"c03","title":"Dời đô về Thăng Long","subjectId":"s06","grade":"Khối 10","difficulty":"Dễ","timeLimit":180,"milestoneYear":"1010","status":"active","public":true,"description":"Tìm hiểu Chiếu dời đô của Lý Công Uẩn và sự phát triển của Đại Việt.","questions":[{"id":"c03q1","prompt":"Ai ban Chiếu dời đô năm 1010?","options":["Lý Thái Tổ (Lý Công Uẩn)","Lý Thường Kiệt","Trần Thủ Độ","Lê Lợi"],"answer":0,"explanation":"Năm 1010, Lý Công Uẩn ban Chiếu dời đô từ Hoa Lư về Đại La."},{"id":"c03q2","prompt":"Đại La được đổi tên thành gì sau khi dời đô?","options":["Hoa Lư","Thăng Long","Huế","Vạn Xuân"],"answer":1,"explanation":"Đại La được đổi tên thành Thăng Long – nơi rồng bay lên."},{"id":"c03q3","prompt":"Quốc hiệu Đại Việt được đặt từ năm nào?","options":["Năm 1009","Năm 1010","Năm 1054","Năm 1225"],"answer":2,"explanation":"Năm 1054, vua Lý Thánh Tông đổi quốc hiệu thành Đại Việt."}],"createdAt":"2026-12-08T09:00:00.000Z","updatedAt":"2026-12-16T09:00:00.000Z"},{"id":"c04","title":"Ba lần kháng chiến chống Nguyên – Mông","subjectId":"s07","grade":"Khối 10","difficulty":"Khó","timeLimit":360,"milestoneYear":"1288","status":"active","public":true,"description":"Ôn tập hào khí Đông A và nghệ thuật quân sự nhà Trần.","questions":[{"id":"c04q1","prompt":"Nhà Trần đã mấy lần đánh bại quân Nguyên – Mông?","options":["1 lần","2 lần","3 lần","4 lần"],"answer":2,"explanation":"Quân dân nhà Trần ba lần kháng chiến thắng lợi trước quân Nguyên – Mông (1258, 1285, 1287–1288)."},{"id":"c04q2","prompt":"Hội nghị Diên Hồng năm 1284 thể hiện điều gì?","options":["Ý chí quyết tâm chống giặc của toàn dân","Sự chia rẽ trong triều đình","Kế hoạch mở rộng lãnh thổ","Chính sách ngoại giao hòa hoãn"],"answer":0,"explanation":"Hội nghị Diên Hồng cho thấy tinh thần đoàn kết, quyết tâm của vua tôi nhà Trần và bô lão cả nước."},{"id":"c04q3","prompt":"Bài thơ 'Nam quốc sơn hà' gắn với cuộc kháng chiến nào?","options":["Chống Tống thời Lý","Chống Nguyên – Mông thời Trần","Chống Minh thời Lê sơ","Chống Pháp thời Nguyễn"],"answer":0,"explanation":"Bài thơ 'Nam quốc sơn hà' được cho là của Lý Thường Kiệt trong cuộc kháng chiến chống Tống."}],"createdAt":"2026-12-08T09:00:00.000Z","updatedAt":"2026-12-15T09:00:00.000Z"},{"id":"c05","title":"Quang Trung đại phá quân Thanh","subjectId":"s09","grade":"Khối 10","difficulty":"Trung bình","timeLimit":240,"milestoneYear":"1789","status":"active","public":true,"description":"Kiểm tra mốc thời gian và chiến công của phong trào Tây Sơn.","questions":[{"id":"c05q1","prompt":"Vua Quang Trung đại phá quân Thanh vào năm nào?","options":["Năm 1777","Năm 1785","Năm 1789","Năm 1802"],"answer":2,"explanation":"Chiến thắng Ngọc Hồi – Đống Đa mùa xuân năm Kỷ Dậu 1789."},{"id":"c05q2","prompt":"Tướng giặc nào phải thắt cổ tự tử sau thất bại?","options":["Sầm Nghi Đống","Tôn Sĩ Nghị","Thoát Hoan","Ô Mã Nhi"],"answer":0,"explanation":"Sầm Nghi Đống thắt cổ tự tử tại Đống Đa."},{"id":"c05q3","prompt":"Quang Trung là niên hiệu của ai?","options":["Nguyễn Nhạc","Nguyễn Huệ","Nguyễn Lữ","Nguyễn Ánh"],"answer":1,"explanation":"Nguyễn Huệ lên ngôi Hoàng đế năm 1788 với niên hiệu Quang Trung."}],"createdAt":"2026-12-08T09:00:00.000Z","updatedAt":"2026-12-14T09:00:00.000Z"},{"id":"c06","title":"Tuyên ngôn Độc lập 1945","subjectId":"s12","grade":"Khối 11","difficulty":"Dễ","timeLimit":180,"milestoneYear":"1945","status":"active","public":true,"description":"Ghi nhớ thời khắc lịch sử ngày 2/9/1945 tại Quảng trường Ba Đình.","questions":[{"id":"c06q1","prompt":"Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập vào ngày nào?","options":["2/9/1945","19/8/1945","30/4/1975","7/5/1954"],"answer":0,"explanation":"Ngày 2/9/1945 tại Quảng trường Ba Đình, Hà Nội."},{"id":"c06q2","prompt":"Bản Tuyên ngôn Độc lập khai sinh ra nhà nước nào?","options":["Việt Nam Dân chủ Cộng hòa","Việt Nam Cộng hòa","Cộng hòa xã hội chủ nghĩa Việt Nam","Đại Việt"],"answer":0,"explanation":"Nước Việt Nam Dân chủ Cộng hòa ra đời ngày 2/9/1945."},{"id":"c06q3","prompt":"Tác phẩm nào được coi là bản tuyên ngôn độc lập thứ hai của dân tộc?","options":["Bình Ngô đại cáo","Hịch tướng sĩ","Chiếu dời đô","Nam quốc sơn hà"],"answer":0,"explanation":"'Bình Ngô đại cáo' của Nguyễn Trãi được coi là bản tuyên ngôn độc lập thứ hai."}],"createdAt":"2026-12-08T09:00:00.000Z","updatedAt":"2026-12-13T09:00:00.000Z"},{"id":"c07","title":"Thử thách nháp lưu trữ","subjectId":"s01","grade":"Khối 10","difficulty":"Dễ","timeLimit":120,"milestoneYear":"-2879","status":"archived","public":false,"description":"Thử thách cũ đã lưu trữ, không hiển thị công khai.","questions":[],"createdAt":"2026-12-01T09:00:00.000Z","updatedAt":"2026-12-16T09:00:00.000Z"}],"submissions":[{"id":"sub01","projectId":"p01","challengeId":"c01","studentId":"u01","title":"Bài tự luận: Bạch Đằng 938 – bước ngoặt lịch sử","content":"Phân tích ba yếu tố: thủy triều, bãi cọc ngầm và tinh thần đoàn kết.","status":"completed","score":8.5,"feedback":"Lập luận chặt chẽ, dẫn chứng phong phú.","submittedAt":"2026-12-13T09:00:00.000Z","gradedAt":"2026-12-14T10:00:00.000Z","createdAt":"2026-12-13T09:00:00.000Z","updatedAt":"2026-12-14T10:00:00.000Z"},{"id":"sub02","projectId":"p02","challengeId":"c02","studentId":"u02","title":"Sơ đồ kháng chiến chống Pháp","content":"Trình bày các mốc 1858–1884 theo trục thời gian.","status":"pending","score":null,"feedback":"","submittedAt":"2026-12-14T11:00:00.000Z","gradedAt":null,"createdAt":"2026-12-14T11:00:00.000Z","updatedAt":"2026-12-14T11:00:00.000Z"},{"id":"sub03","projectId":"p03","challengeId":"c03","studentId":"u03","title":"Thuyết trình: Chiếu dời đô","content":"Phân tích tầm nhìn chiến lược của Lý Công Uẩn.","status":"completed","score":9.0,"feedback":"Thuyết trình thuyết phục, có liên hệ thực tiễn.","submittedAt":"2026-12-15T08:30:00.000Z","gradedAt":"2026-12-16T09:00:00.000Z","createdAt":"2026-12-15T08:30:00.000Z","updatedAt":"2026-12-16T09:00:00.000Z"},{"id":"sub04","projectId":"p04","challengeId":"c04","studentId":"u01","title":"Bài tự luận: Hào khí Đông A","content":"Trình bày ba lần kháng chiến chống Nguyên – Mông.","status":"pending","score":null,"feedback":"","submittedAt":"2026-12-16T14:00:00.000Z","gradedAt":null,"createdAt":"2026-12-16T14:00:00.000Z","updatedAt":"2026-12-16T14:00:00.000Z"},{"id":"sub05","projectId":"p06","challengeId":"c05","studentId":"u02","title":"Infographic Quang Trung đại phá quân Thanh","content":"Mô tả trận Ngọc Hồi – Đống Đa.","status":"rejected","score":6.0,"feedback":"Cần bổ sung mốc thời gian và nguồn tư liệu.","submittedAt":"2026-12-17T09:00:00.000Z","gradedAt":"2026-12-18T10:00:00.000Z","createdAt":"2026-12-17T09:00:00.000Z","updatedAt":"2026-12-18T10:00:00.000Z"},{"id":"sub06","projectId":"p06","challengeId":"c06","studentId":"u03","title":"Bài viết: Tuyên ngôn Độc lập 1945","content":"Nêu hoàn cảnh ra đời và giá trị lịch sử.","status":"completed","score":8.0,"feedback":"Đầy đủ ý, trình bày rõ ràng.","submittedAt":"2026-12-18T08:00:00.000Z","gradedAt":"2026-12-18T15:00:00.000Z","createdAt":"2026-12-18T08:00:00.000Z","updatedAt":"2026-12-18T15:00:00.000Z"},{"id":"sub07","projectId":"p01","challengeId":"c01","studentId":"u01","title":"Ghi chú: Bạch Đằng 938","content":"Tóm tắt diễn biến và ý nghĩa.","status":"completed","score":9.5,"feedback":"Rất tốt!","submittedAt":"2026-12-19T07:15:00.000Z","gradedAt":"2026-12-19T07:50:00.000Z","createdAt":"2026-12-19T07:15:00.000Z","updatedAt":"2026-12-19T07:50:00.000Z"},{"id":"sub08","projectId":"p02","challengeId":"c03","studentId":"u03","title":"Bản đồ số: Chiếu dời đô","content":"Sơ đồ hóa hành trình dời đô từ Hoa Lư về Thăng Long.","status":"completed","score":8.5,"feedback":"Bố cục đẹp, nội dung chính xác.","submittedAt":"2026-12-19T07:30:00.000Z","gradedAt":"2026-12-19T08:00:00.000Z","createdAt":"2026-12-19T07:30:00.000Z","updatedAt":"2026-12-19T08:00:00.000Z"}],"scores":[{"id":"sc01","studentId":"u01","submissionId":"sub01","challengeId":"c01","score":8.5,"maxScore":10,"rubric":{"noiDung":4.5,"LapLuan":2.5,"TrinhBay":1.5},"badge":"silver","gradedAt":"2026-12-14T10:00:00.000Z","createdAt":"2026-12-14T10:00:00.000Z","updatedAt":"2026-12-14T10:00:00.000Z"},{"id":"sc02","studentId":"u03","submissionId":"sub03","challengeId":"c03","score":9.0,"maxScore":10,"rubric":{"noiDung":4.5,"LapLuan":3.0,"TrinhBay":1.5},"badge":"gold","gradedAt":"2026-12-16T09:00:00.000Z","createdAt":"2026-12-16T09:00:00.000Z","updatedAt":"2026-12-16T09:00:00.000Z"},{"id":"sc03","studentId":"u02","submissionId":"sub05","challengeId":"c05","score":6.0,"maxScore":10,"rubric":{"noiDung":3.0,"LapLuan":1.5,"TrinhBay":1.5},"badge":"bronze","gradedAt":"2026-12-18T10:00:00.000Z","createdAt":"2026-12-18T10:00:00.000Z","updatedAt":"2026-12-18T10:00:00.000Z"},{"id":"sc04","studentId":"u03","submissionId":"sub06","challengeId":"c06","score":8.0,"maxScore":10,"rubric":{"noiDung":4.0,"LapLuan":2.5,"TrinhBay":1.5},"badge":"silver","gradedAt":"2026-12-18T15:00:00.000Z","createdAt":"2026-12-18T15:00:00.000Z","updatedAt":"2026-12-18T15:00:00.000Z"},{"id":"sc05","studentId":"u01","submissionId":"sub07","challengeId":"c01","score":9.5,"maxScore":10,"rubric":{"noiDung":5.0,"LapLuan":3.0,"TrinhBay":1.5},"badge":"gold","gradedAt":"2026-12-19T07:50:00.000Z","createdAt":"2026-12-19T07:50:00.000Z","updatedAt":"2026-12-19T07:50:00.000Z"},{"id":"sc06","studentId":"u03","submissionId":"sub08","challengeId":"c03","score":8.5,"maxScore":10,"rubric":{"noiDung":4.5,"LapLuan":2.5,"TrinhBay":1.5},"badge":"silver","gradedAt":"2026-12-19T08:00:00.000Z","createdAt":"2026-12-19T08:00:00.000Z","updatedAt":"2026-12-19T08:00:00.000Z"}],"feedbacks":[{"id":"fb01","name":"Nguyễn Hoàng Yến","email":"yen.nguyen@example.com","subjectId":"s05","title":"Thêm chủ đề về Hoa Lư","content":"Mình mong có thêm thử thách và sơ đồ nhân quả về kinh đô Hoa Lư thời Đinh – Tiền Lê.","status":"new","createdAt":"2026-12-18T09:10:00.000Z","updatedAt":"2026-12-18T09:10:00.000Z"},{"id":"fb02","name":"Trần Đức Anh","email":"ducanh.tran@example.com","subjectId":"s08","title":"Mốc thời gian Lê sơ chi tiết hơn","content":"Nên bổ sung các cải cách của Lê Thánh Tông và Hồng Đức thiện chính theo từng năm.","status":"reviewed","createdAt":"2026-12-16T14:20:00.000Z","updatedAt":"2026-12-17T08:00:00.000Z"},{"id":"fb03","name":"Lê Minh Châu","email":"minhchau.le@example.com","subjectId":"s12","title":"Góp ý phần Đổi mới 1986","content":"Phần hiện đại nên có thêm câu hỏi về Đại hội VI và ý nghĩa công cuộc Đổi mới.","status":"new","createdAt":"2026-12-17T10:05:00.000Z","updatedAt":"2026-12-17T10:05:00.000Z"},{"id":"fb04","name":"Phạm Gia Hân","email":"giahan.pham@example.com","subjectId":"s03","title":"Bổ sung Bà Triệu 248","content":"Mình muốn thấy một thử thách riêng cho khởi nghĩa Bà Triệu và Lý Bí – Vạn Xuân.","status":"reviewed","createdAt":"2026-12-15T16:40:00.000Z","updatedAt":"2026-12-16T09:30:00.000Z"},{"id":"fb05","name":"Đỗ Quang Khải","email":"quangkhai.do@example.com","subjectId":"s09","title":"Trận Rạch Gầm – Xoài Mút","content":"Đề nghị thêm tư liệu về chiến thắng Rạch Gầm – Xoài Mút năm 1785 của Quang Trung.","status":"new","createdAt":"2026-12-19T06:45:00.000Z","updatedAt":"2026-12-19T06:45:00.000Z"}],"config":{"id":"main","siteName":"SỬ VIỆT · TimeLine","badgeThresholds":{"bronze":20,"silver":40,"gold":60},"toggles":{"causalHints":true,"guestCausality":false,"hideArchived":true},"updatedAt":"2026-12-19T08:00:00.000Z"}};

  var config = { latency: 240, latencyJitter: 90 };
  var db = null;
  var dbSource = 'network';

  function ApiError(message, code) {
    var err = Error.call(this, message);
    this.name = 'ApiError';
    this.message = message || 'Đã có lỗi xảy ra.';
    this.code = code || 'ERR';
    this.stack = err.stack;
  }
  ApiError.prototype = Object.create(Error.prototype);
  ApiError.prototype.constructor = ApiError;

  function clone(value) {
    if (typeof structuredClone === 'function') return structuredClone(value);
    return JSON.parse(JSON.stringify(value));
  }
  function nowISO() { return new Date().toISOString(); }
  function wait(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
  function delay() {
    var jitter = config.latencyJitter || 0;
    var ms = config.latency + Math.round((Math.random() - 0.5) * 2 * jitter);
    return wait(Math.max(0, ms));
  }
  function emit(resource, action, id) {
    try {
      window.dispatchEvent(new CustomEvent('sviet:db-changed', {
        detail: { resource: resource, action: action, id: id }
      }));
    } catch (e) { /* older browsers */ }
  }

  function isValidDb(data) {
    if (!data || typeof data !== 'object') return false;
    if (!data.meta || data.meta.schemaVersion !== 1) return false;
    if (!ENTITIES.every(function (k) { return Array.isArray(data[k]); })) return false;
    return !!(data.config && typeof data.config === 'object');
  }
  function readLocal() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return isValidDb(parsed) ? parsed : null;
    } catch (e) { return null; }
  }
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (e) { /* quota / private mode */ }
  }
  function fetchSeed() {
    return fetch(DB_URL, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!isValidDb(data)) throw new Error('db.json sai cấu trúc');
        dbSource = 'fetch';
        return data;
      })
      .catch(function () {
        dbSource = 'fallback';
        return clone(FALLBACK_DB);
      });
  }
  function ensureDb() {
    if (db) return Promise.resolve(db);
    var local = readLocal();
    if (local) { db = local; dbSource = 'localStorage'; return Promise.resolve(db); }
    return fetchSeed().then(function (seed) {
      db = seed;
      persist();
      return db;
    });
  }
  function table(resource) {
    if (ENTITIES.indexOf(resource) === -1) {
      throw new ApiError('Tài nguyên không hợp lệ: ' + resource, 'BAD_RESOURCE');
    }
    return db[resource];
  }
  function nextId(resource, rows) {
    var prefix = ID_PREFIX[resource] || 'id';
    var re = new RegExp('^' + prefix + '(\\d+)$');
    var max = 0;
    rows.forEach(function (row) {
      var m = re.exec(String(row && row.id || ''));
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return prefix + String(max + 1).padStart(2, '0');
  }

  /* ---------- Reading ---------- */
  function get(resource, query) {
    return delay().then(function () { return ensureDb(); }).then(function () {
      if (resource === 'config') return clone(db.config);
      var rows = table(resource);
      if (query && typeof query === 'object') {
        var keys = Object.keys(query);
        rows = rows.filter(function (row) {
          return keys.every(function (k) { return row[k] === query[k]; });
        });
      }
      return clone(rows);
    });
  }
  function getById(resource, id) {
    return delay().then(function () { return ensureDb(); }).then(function () {
      var found = table(resource).find(function (row) { return row.id === id; });
      return found ? clone(found) : null;
    });
  }
  function getAll() {
    return delay().then(function () { return ensureDb(); }).then(function () { return clone(db); });
  }

  /* ---------- Writing ---------- */
  function post(resource, data) {
    if (!data || typeof data !== 'object') return Promise.reject(new ApiError('Dữ liệu không hợp lệ.', 'BAD_DATA'));
    return delay().then(function () { return ensureDb(); }).then(function () {
      var rows = table(resource);
      var ts = nowISO();
      var row = Object.assign({}, clone(data), {
        id: data.id || nextId(resource, rows),
        createdAt: data.createdAt || ts,
        updatedAt: ts
      });
      rows.push(row);
      persist();
      emit(resource, 'create', row.id);
      return clone(row);
    });
  }
  function put(resource, id, data) {
    if (!data || typeof data !== 'object') return Promise.reject(new ApiError('Dữ liệu không hợp lệ.', 'BAD_DATA'));
    return delay().then(function () { return ensureDb(); }).then(function () {
      var rows = table(resource);
      var index = rows.findIndex(function (row) { return row.id === id; });
      if (index < 0) throw new ApiError('Không tìm thấy bản ghi ' + id + '.', 'NOT_FOUND');
      var prev = rows[index];
      var ts = nowISO();
      rows[index] = Object.assign({}, clone(data), {
        id: id,
        createdAt: prev.createdAt || ts,
        updatedAt: ts
      });
      persist();
      emit(resource, 'update', id);
      return clone(rows[index]);
    });
  }
  function patch(resource, id, changes) {
    if (!changes || typeof changes !== 'object') return Promise.reject(new ApiError('Dữ liệu không hợp lệ.', 'BAD_DATA'));
    return delay().then(function () { return ensureDb(); }).then(function () {
      var rows = table(resource);
      var index = rows.findIndex(function (row) { return row.id === id; });
      if (index < 0) throw new ApiError('Không tìm thấy bản ghi ' + id + '.', 'NOT_FOUND');
      var prev = rows[index];
      rows[index] = Object.assign({}, prev, clone(changes), { id: id, updatedAt: nowISO() });
      persist();
      emit(resource, 'update', id);
      return clone(rows[index]);
    });
  }
  function remove(resource, id) {
    return delay().then(function () { return ensureDb(); }).then(function () {
      var rows = table(resource);
      var index = rows.findIndex(function (row) { return row.id === id; });
      if (index < 0) throw new ApiError('Không tìm thấy bản ghi ' + id + '.', 'NOT_FOUND');
      var removed = rows.splice(index, 1)[0];
      persist();
      emit(resource, 'delete', id);
      return clone(removed);
    });
  }
  function softDelete(resource, id, status, extra) {
    return patch(resource, id, Object.assign({ status: status || 'archived' }, extra || {}));
  }

  /* ---------- Config & audit ---------- */
  function getConfig() {
    return delay().then(function () { return ensureDb(); }).then(function () { return clone(db.config); });
  }
  function updateConfig(changes) {
    return delay().then(function () { return ensureDb(); }).then(function () {
      var cur = db.config || {};
      var next = Object.assign({}, cur, clone(changes || {}));
      if (changes && changes.badgeThresholds) {
        next.badgeThresholds = Object.assign({}, cur.badgeThresholds || {}, clone(changes.badgeThresholds));
      }
      if (changes && changes.toggles) {
        next.toggles = Object.assign({}, cur.toggles || {}, clone(changes.toggles));
      }
      next.id = cur.id || 'main';
      next.updatedAt = nowISO();
      db.config = next;
      persist();
      emit('config', 'update', 'main');
      return clone(next);
    });
  }
  function logAudit(entry) {
    return ensureDb().then(function () {
      if (!Array.isArray(db.meta.auditLog)) db.meta.auditLog = [];
      var log = db.meta.auditLog;
      var max = 0;
      log.forEach(function (row) {
        var m = /^au(\d+)$/.exec(String(row && row.id || ''));
        if (m) max = Math.max(max, parseInt(m[1], 10));
      });
      var row = {
        id: 'au' + String(max + 1).padStart(2, '0'),
        time: nowISO(),
        actor: (entry && entry.actor) || 'Admin',
        action: (entry && entry.action) || 'Cập nhật hệ thống',
        target: (entry && entry.target) || ''
      };
      log.unshift(row);
      if (log.length > 30) log.length = 30;
      persist();
      emit('meta', 'audit', row.id);
      return clone(row);
    });
  }

  /* ---------- Aggregates ---------- */
  function getStats() {
    return ensureDb().then(function () {
      var users = db.users;
      var subjects = db.subjects;
      var challenges = db.challenges;
      var submissions = db.submissions;
      var scores = db.scores;
      var feedbacks = db.feedbacks;
      var byRole = { student: 0, teacher: 0, admin: 0 };
      var byStatus = {};
      users.forEach(function (u) {
        if (byRole[u.role] !== undefined) byRole[u.role] += 1;
        byStatus[u.status] = (byStatus[u.status] || 0) + 1;
      });
      var bySubStatus = {};
      submissions.forEach(function (s) {
        bySubStatus[s.status] = (bySubStatus[s.status] || 0) + 1;
      });
      var scoreSum = scores.reduce(function (acc, s) {
        var v = s.total !== undefined ? s.total : (s.score !== undefined ? s.score : (s.value || 0));
        return acc + (Number(v) || 0);
      }, 0);
      var questionCount = challenges.reduce(function (acc, c) {
        return acc + (Array.isArray(c.questions) ? c.questions.length : 0);
      }, 0);
      return {
        generatedAt: nowISO(),
        dbSource: dbSource,
        usersTotal: users.length,
        usersByRole: byRole,
        usersByStatus: byStatus,
        pendingUsers: byStatus.pending || 0,
        pendingTeachers: users.filter(function (u) { return u.role === 'teacher' && u.status === 'pending'; }).length,
        donut: {
          students: users.filter(function (u) { return u.role === 'student' && u.status !== 'pending'; }).length,
          teachers: users.filter(function (u) { return u.role === 'teacher' && u.status !== 'pending'; }).length,
          admins: users.filter(function (u) { return u.role === 'admin'; }).length,
          pending: users.filter(function (u) { return u.status === 'pending'; }).length
        },
        subjectsTotal: subjects.length,
        subjectsActive: subjects.filter(function (s) { return s.status === 'active'; }).length,
        subjectsDisabled: subjects.filter(function (s) { return s.status === 'disabled'; }).length,
        subjectsArchived: subjects.filter(function (s) { return s.status === 'archived'; }).length,
        challengesTotal: challenges.length,
        challengesPublic: challenges.filter(function (c) { return c.status === 'active' && c.public; }).length,
        projectsTotal: db.projects.length,
        tasksTotal: db.tasks.length,
        submissionsTotal: submissions.length,
        submissionsByStatus: bySubStatus,
        feedbacksTotal: feedbacks.length,
        feedbacksNew: feedbacks.filter(function (f) { return f.status === 'new'; }).length,
        scoresAvg: scores.length ? Math.round((scoreSum / scores.length) * 10) / 10 : 0,
        activity7d: clone(db.meta.activity7d || []),
        auditLog: clone(db.meta.auditLog || []),
        quizQuestionsTotal: questionCount
      };
    });
  }

  /* ---------- Reset & forced demo states ---------- */
  function reset() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    db = null;
    return ensureDb().then(function () {
      emit('*', 'reset', '');
      return clone(db);
    });
  }
  function forcedState() {
    var fromUrl = null;
    try { fromUrl = new URLSearchParams(location.search).get('state'); } catch (e) { /* ignore */ }
    if (fromUrl) return String(fromUrl).trim().toLowerCase();
    try { return localStorage.getItem('sviet_force_state') || null; } catch (e) { return null; }
  }

  var api = {
    config: config,
    getConfigUrl: function () { return DB_URL; },
    source: function () { return dbSource; },
    get: get,
    getById: getById,
    getAll: getAll,
    post: post,
    put: put,
    patch: patch,
    remove: remove,
    softDelete: softDelete,
    getConfig: getConfig,
    updateConfig: updateConfig,
    logAudit: logAudit,
    stats: getStats,
    reset: reset,
    forcedState: forcedState
  };

  /* ============================================================
     UI helpers — toast, view states, prefs, shell
     ============================================================ */
  var ROLE_LABELS = { student: 'Học sinh', teacher: 'Giáo viên', admin: 'Quản trị' };
  var STATUS_MAP = {
    active: ['Hoạt động', 'b-ok'],
    pending: ['Chờ duyệt', 'b-warn'],
    rejected: ['Bị từ chối', 'b-err'],
    disabled: ['Vô hiệu hóa', 'b-arch'],
    archived: ['Lưu trữ', 'b-arch'],
    completed: ['Hoàn thành', 'b-ok'],
    new: ['Mới', 'b-info'],
    reviewed: ['Đã xem', 'b-ok'],
    draft: ['Bản nháp', 'b-mut']
  };
  var DEFAULT_PREFS = {
    theme: 'paper',
    fontSize: 14,
    density: 'cozy',
    grade: true,
    due: true,
    system: false,
    motion: true
  };

  var toastTimer = null;
  function toast(message, type, ms) {
    var el = document.getElementById('sv-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'sv-toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.className = 'toast show' + (type ? ' ts-' + type : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, ms || 2800);
  }

  function escapeHtml(value) {
    return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function formatDate(value, withTime) {
    if (!value) return '—';
    var d = new Date(value);
    if (isNaN(d.getTime())) return String(value);
    var p = function (n) { return String(n).padStart(2, '0'); };
    var date = p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear();
    return withTime ? date + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) : date;
  }
  function timeOnly(value) {
    if (!value) return '—';
    var d = new Date(value);
    if (isNaN(d.getTime())) return String(value);
    var p = function (n) { return String(n).padStart(2, '0'); };
    return p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'SV';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  function roleLabel(role) { return ROLE_LABELS[role] || role || '—'; }
  function statusInfo(status) {
    var hit = STATUS_MAP[status];
    return hit ? { label: hit[0], cls: hit[1] } : { label: status || '—', cls: 'b-mut' };
  }
  function statusBadge(status) {
    var info = statusInfo(status);
    return '<span class="bd ' + info.cls + '">' + escapeHtml(info.label) + '</span>';
  }
  function debounce(fn, ms) {
    var timer = null;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(ctx, args); }, ms || 200);
    };
  }

  function setViewState(root, state, detail) {
    if (!root) return;
    root.dataset.state = state;
    if (state !== 'biz') root.removeAttribute('data-biz');
    root.setAttribute('aria-busy', state === 'loading' ? 'true' : 'false');
    if (detail) {
      var el = root.querySelector('[data-state-detail]');
      if (el) el.textContent = detail;
    }
  }

  var BIZ_STATES = ['pending', 'rejected', 'completed', 'archived'];

  function runView(root, loader, opts) {
    opts = opts || {};
    if (!root) return Promise.resolve();
    setViewState(root, 'loading');
    root.querySelectorAll('[data-retry]').forEach(function (btn) {
      btn.onclick = function (ev) { ev.preventDefault(); retry(); };
    });
    root.querySelectorAll('[data-local-backup]').forEach(function (btn) {
      btn.onclick = function (ev) {
        ev.preventDefault();
        toast('Đã mở bản lưu cục bộ (mock).', '', 2200);
        retry();
      };
    });
    function retry() {
      try { localStorage.removeItem('sviet_force_state'); } catch (e) { /* ignore */ }
      try {
        var u = new URL(location.href);
        if (u.searchParams.has('state')) {
          u.searchParams.delete('state');
          history.replaceState(null, '', u.toString());
        }
      } catch (e) { /* ignore */ }
      runView(root, loader, opts);
    }
    if (forcedState() === 'loading') return Promise.resolve();
    return new Promise(function (resolve) { requestAnimationFrame(function () { setTimeout(resolve, 30); }); })
      .then(function () {
        var forced = forcedState();
        if (forced === 'loading') return null;
        if (forced === 'error') {
          throw new ApiError(opts.errorDetail || 'Không thể tải dữ liệu. Vui lòng kiểm tra kết nối và thử lại.');
        }
        return loader().then(function (data) {
          if (forced === 'success' || forced === 'disabled') {
            setViewState(root, forced);
            return data;
          }
          if (BIZ_STATES.indexOf(forced) !== -1 && root.querySelector('.layer-biz [data-biz="' + forced + '"]')) {
            root.dataset.biz = forced;
            setViewState(root, 'biz');
            return data;
          }
          if (forced === 'empty' || (typeof opts.isEmpty === 'function' && opts.isEmpty(data))) {
            setViewState(root, 'empty');
            if (typeof opts.onEmpty === 'function') opts.onEmpty(data);
            return data;
          }
          opts.render(data);
          setViewState(root, 'ready');
          if (typeof opts.onReady === 'function') opts.onReady(data);
          return data;
        });
      })
      .catch(function (err) {
        if (!(err instanceof ApiError)) console.warn('[SV] runView:', err);
        var el = root.querySelector('[data-state-detail]');
        if (el) el.textContent = (err && err.message) ? err.message : 'Đã có lỗi xảy ra. Vui lòng thử lại.';
        setViewState(root, 'error');
        if (typeof opts.onError === 'function') opts.onError(err);
      });
  }

  function getPrefs() {
    var stored = {};
    try { stored = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {}; } catch (e) { stored = {}; }
    return Object.assign({}, DEFAULT_PREFS, stored);
  }
  function applyPrefs(prefs) {
    var p = prefs || getPrefs();
    var root = document.documentElement;
    root.dataset.theme = p.theme;
    root.dataset.density = p.density;
    root.dataset.motion = p.motion ? 'on' : 'off';
    root.style.setProperty('--content-fs', Number(p.fontSize || 14) + 'px');
    return p;
  }
  function savePrefs(changes) {
    var next = Object.assign({}, getPrefs(), changes || {});
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(next)); } catch (e) { /* ignore */ }
    applyPrefs(next);
    try { window.dispatchEvent(new CustomEvent('sviet:prefs-changed', { detail: next })); } catch (e) { /* ignore */ }
    return next;
  }

  function initShell() {
    var toggles = Array.prototype.slice.call(document.querySelectorAll('[data-shell-toggle]'));
    var nav = document.querySelector('.m-nav');
    if (nav && !nav.id) nav.id = 'sv-main-nav';
    function closeNav() {
      if (!nav) return;
      nav.classList.remove('open');
      toggles.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    }
    toggles.forEach(function (btn) {
      if (nav) btn.setAttribute('aria-controls', nav.id);
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', function () {
        if (!nav) return;
        var open = nav.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(open));
      });
    });
    document.addEventListener('click', function (ev) {
      var toastEl = ev.target.closest('[data-toast]');
      if (toastEl) {
        ev.preventDefault();
        toast(toastEl.getAttribute('data-toast'), '', 2200);
        return;
      }
      if (!nav || !nav.classList.contains('open')) return;
      if (nav.contains(ev.target) || ev.target.closest('[data-shell-toggle]')) return;
      closeNav();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && nav && nav.classList.contains('open')) closeNav();
    });
    applyPrefs();
  }

  function confirmDialog(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var dlg = document.createElement('dialog');
      dlg.className = 'ad-modal';
      dlg.setAttribute('aria-label', opts.title || 'Xác nhận');
      dlg.innerHTML =
        '<div class="ad-modal-head"><h2>' + escapeHtml(opts.title || 'Xác nhận') + '</h2>' +
        '<button type="button" class="ad-modal-close" data-cancel aria-label="Đóng">✕</button></div>' +
        '<div class="ad-modal-body"><p style="font-size:12.5px;line-height:1.65;color:var(--muted)">' +
        escapeHtml(opts.message || '') + '</p></div>' +
        '<div class="ad-modal-foot">' +
        '<button type="button" class="bt bt-o" data-cancel>' + escapeHtml(opts.cancelText || 'Hủy') + '</button>' +
        '<button type="button" class="bt bt-p" data-ok>' + escapeHtml(opts.confirmText || 'Xác nhận') + '</button>' +
        '</div>';
      document.body.appendChild(dlg);
      function done(value) {
        try { dlg.close(); } catch (e) { /* ignore */ }
        dlg.remove();
        resolve(value);
      }
      dlg.querySelectorAll('[data-cancel]').forEach(function (b) {
        b.addEventListener('click', function () { done(false); });
      });
      dlg.querySelector('[data-ok]').addEventListener('click', function () { done(true); });
      dlg.addEventListener('cancel', function (ev) { ev.preventDefault(); done(false); });
      try { dlg.showModal(); } catch (e) { dlg.remove(); resolve(window.confirm((opts.title || '') + '\n' + (opts.message || ''))); }
    });
  }

  function collapseRows(table, opts) {
    if (!table) return;
    opts = opts || {};
    var limit = Math.max(1, Number(opts.limit) || 4);
    var body = table.tBodies && table.tBodies[0];
    if (!body) return;
    var wrap = table.closest('.table-wrap') || table.parentElement;
    if (!wrap) return;

    var old = wrap.querySelector('.table-more');
    if (old) old.remove();
    table.classList.remove('mt-collapsible', 'is-collapsed');

    var rows = Array.prototype.slice.call(body.rows).filter(function (row) {
      return !row.classList.contains('ad-empty-row');
    });
    rows.forEach(function (row) { row.classList.remove('mt-row-hidden'); });
    if (rows.length <= limit) return;

    table.classList.add('mt-collapsible', 'is-collapsed');
    rows.slice(limit).forEach(function (row) { row.classList.add('mt-row-hidden'); });

    if (!table.id) table.id = 'mt-table-' + Math.random().toString(36).slice(2, 7);
    var more = document.createElement('div');
    more.className = 'table-more';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bt bt-o bt-sm table-more-btn';
    btn.setAttribute('aria-controls', table.id);
    more.appendChild(btn);
    wrap.appendChild(more);

    function sync() {
      var expanded = !table.classList.contains('is-collapsed');
      btn.textContent = expanded ? 'Thu gọn' : ('Xem thêm ' + (rows.length - limit) + ' mục');
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    }
    btn.addEventListener('click', function () {
      var collapsed = table.classList.toggle('is-collapsed');
      sync();
      if (collapsed) {
        var top = table.getBoundingClientRect().top + window.pageYOffset - 12;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
    sync();
  }

  var ui = {
    toast: toast,
    escapeHtml: escapeHtml,
    formatDate: formatDate,
    timeOnly: timeOnly,
    initials: initials,
    roleLabel: roleLabel,
    statusInfo: statusInfo,
    statusBadge: statusBadge,
    debounce: debounce,
    setViewState: setViewState,
    runView: runView,
    collapseRows: collapseRows,
    getPrefs: getPrefs,
    savePrefs: savePrefs,
    applyPrefs: applyPrefs,
    initShell: initShell,
    confirmDialog: confirmDialog,
    DEFAULT_PREFS: DEFAULT_PREFS
  };

  window.SV = {
    api: api,
    ui: ui,
    config: config,
    ENTITIES: ENTITIES,
    ApiError: ApiError
  };
})();

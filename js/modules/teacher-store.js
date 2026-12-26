/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/teacher-store.js
   [SV2] Shared store for teacher workspace + notifications.
   Persists in localStorage and integrates with window.SV.api.
   ============================================================ */
(function () {
  'use strict';

  var STORE_KEY = 'sviet_sv2_teacher_v1';

  var SEED = {
    classes: [
      { id: '10A1', name: '10A1', size: 32, progress: 74, avgScore: 8.1 },
      { id: '10A2', name: '10A2', size: 31, progress: 61, avgScore: 7.6 },
      { id: '11A1', name: '11A1', size: 33, progress: 83, avgScore: 7.9 }
    ],
    quizHistogram: [
      { label: '0–2', count: 2 },
      { label: '2–4', count: 6 },
      { label: '4–6', count: 18 },
      { label: '6–8', count: 34 },
      { label: '8–10', count: 28 },
      { label: '10', count: 8 }
    ],
    recentActivities: [
      { student: 'Minh Anh', className: '10A1', action: 'Nộp tự luận Điện Biên Phủ', time: '21:02' },
      { student: 'Quốc Bảo', className: '10A2', action: 'Hoàn thành quiz Nhà Lý', time: '20:44' },
      { student: 'Thu Hà', className: '11A1', action: 'Xem sơ đồ nhân quả Đổi Mới', time: '20:10' },
      { student: 'Văn Dũng', className: '10A1', action: 'Mở mốc 14 – Tây Sơn', time: '19:32' }
    ],
    events: [
      { id: '1', code: '01', name: 'Thời đại Hùng Vương dựng nước', periodId: 's01', startYear: -2879, endYear: -258, status: 'active', description: 'Hình thành nhà nước Văn Lang – nền văn minh sông Hồng.' },
      { id: '2', code: '02', name: 'An Dương Vương và thành Cổ Loa', periodId: 's02', startYear: -257, endYear: -179, status: 'active', description: 'Nhà nước Âu Lạc và công trình thành Cổ Loa.' },
      { id: '3', code: '03', name: 'Khởi nghĩa Hai Bà Trưng', periodId: 's03', startYear: 40, endYear: 43, status: 'active', description: 'Cuộc khởi nghĩa vũ trang đầu tiên chống ách đô hộ nhà Hán.' },
      { id: '4', code: '04', name: 'Khởi nghĩa Bà Triệu', periodId: 's03', startYear: 248, endYear: 248, status: 'active', description: 'Khởi nghĩa chống nhà Ngô tại Cửu Chân.' },
      { id: '5', code: '05', name: 'Lý Bí và nước Vạn Xuân', periodId: 's03', startYear: 542, endYear: 602, status: 'active', description: 'Lý Bí dựng nước Vạn Xuân, khẳng định ý chí độc lập.' },
      { id: '6', code: '06', name: 'Khúc Thừa Dụ & Chiến thắng Bạch Đằng', periodId: 's04', startYear: 905, endYear: 938, status: 'active', description: 'Họ Khúc mở nền tự chủ; Ngô Quyền đại thắng Bạch Đằng 938 chấm dứt 1000 năm Bắc thuộc.' },
      { id: '7', code: '07', name: 'Đinh Bộ Lĩnh dẹp loạn 12 sứ quân', periodId: 's05', startYear: 968, endYear: 1009, status: 'active', description: 'Thống nhất đất nước, lập nhà nước Đại Cồ Việt đóng đô tại Hoa Lư.' },
      { id: '8', code: '08', name: 'Dời đô về Thăng Long & Phục hưng Đại Việt', periodId: 's06', startYear: 1009, endYear: 1225, status: 'active', description: 'Lý Công Uẩn ban Chiếu dời đô (1010), mở kỷ nguyên văn minh Thăng Long.' },
      { id: '9', code: '09', name: 'Ba lần kháng chiến chống Nguyên – Mông', periodId: 's07', startYear: 1225, endYear: 1400, status: 'active', description: 'Hào khí Đông A với các chiến thắng Đông Bộ Đầu, Chương Dương, Bạch Đằng 1288.' },
      { id: 'ai1', code: 'ai1', name: 'Hội nghị Diên Hồng (nháp AI)', periodId: 's07', startYear: 1285, endYear: 1285, status: 'pending', description: 'Nháp AI gợi ý từ khóa "kháng chiến Nguyên Mông". GV rà soát nguồn Đại Việt sử ký toàn thư trước khi gửi duyệt.' },
      { id: '10', code: '10', name: 'Cải cách Hồ Quý Ly & Thành nhà Hồ', periodId: 's07', startYear: 1400, endYear: 1407, status: 'active', description: 'Cải cách hành chính, tiền giấy, xây dựng Tây Đô.' },
      { id: '10b', code: '10b', name: 'Thành nhà Hồ (bản nháp 2025)', periodId: 's07', startYear: 1400, endYear: 1400, status: 'archived', description: 'Bản nháp cũ đã lưu trữ để giữ vết kiểm toán.' },
      { id: '11', code: '11', name: 'Lê Lợi và Bình Ngô đại cáo', periodId: 's08', startYear: 1418, endYear: 1427, status: 'active', description: 'Khởi nghĩa Lam Sơn giành thắng lợi, Nguyễn Trãi viết Bình Ngô đại cáo.' },
      { id: '12', code: '12', name: 'Thời kỳ thịnh trị Hồng Đức', periodId: 's08', startYear: 1428, endYear: 1527, status: 'active', description: 'Hoàn thiện bộ máy nhà nước và Luật Hồng Đức dưới triều Lê Thánh Tông.' },
      { id: '13', code: '13', name: 'Phân tranh Đàng Trong – Đàng Ngoài', periodId: 's09', startYear: 1527, endYear: 1777, status: 'active', description: 'Cục diện Trịnh – Nguyễn phân tranh và quá trình mở cõi về phương Nam.' },
      { id: '14', code: '14', name: 'Quang Trung đại phá quân Thanh', periodId: 's09', startYear: 1771, endYear: 1802, status: 'active', description: 'Phong trào Tây Sơn và đại thắng Ngọc Hồi – Đống Đa (1789).' },
      { id: '15', code: '15', name: 'Thống nhất lãnh thổ & Kinh đô Huế', periodId: 's10', startYear: 1802, endYear: 1884, status: 'active', description: 'Triều Nguyễn xác lập cương vực thống nhất, xây dựng Kinh thành Huế.' },
      { id: '16', code: '16', name: 'Phong trào Cần Vương & Khởi nghĩa Yên Thế', periodId: 's11', startYear: 1858, endYear: 1896, status: 'active', description: 'Các phong trào yêu nước chống thực dân Pháp cuối thế kỷ XIX.' },
      { id: '17', code: '17', name: 'Xu hướng cứu nước mới & Nguyễn Ái Quốc ra đi', periodId: 's11', startYear: 1900, endYear: 1930, status: 'active', description: 'Phan Bội Châu, Phan Châu Trinh và hành trình tìm đường cứu nước (1911–1930).' },
      { id: '18', code: '18', name: 'Tuyên ngôn Độc lập & Nước VNDCCH', periodId: 's12', startYear: 1945, endYear: 1945, status: 'active', description: 'Cách mạng tháng Tám và ngày 2/9/1945 tại Quảng trường Ba Đình.' },
      { id: '19', code: '19', name: 'Chiến thắng Điện Biên Phủ', periodId: 's12', startYear: 1946, endYear: 1954, status: 'active', description: 'Chiến thắng 07/05/1954 lừng lẫy năm châu, dẫn tới Hiệp định Giơ-ne-vơ.' },
      { id: '20', code: '20', name: 'Đại thắng Mùa Xuân 1975', periodId: 's12', startYear: 1954, endYear: 1975, status: 'active', description: 'Chiến dịch Hồ Chí Minh giải phóng miền Nam, thống nhất đất nước.' },
      { id: '21', code: '21', name: 'Khôi phục đất nước & Bảo vệ biên giới', periodId: 's12', startYear: 1976, endYear: 1985, status: 'active', description: 'Hàn gắn vết thương chiến tranh và bảo vệ toàn vẹn lãnh thổ.' },
      { id: '22', code: '22', name: 'Đại hội VI & Mở cửa hội nhập kinh tế', periodId: 's12', startYear: 1986, endYear: 2006, status: 'active', description: 'Công cuộc Đổi Mới toàn diện từ năm 1986.' },
      { id: '23', code: '23', name: 'Hội nhập sâu rộng & Kỷ nguyên vươn mình', periodId: 's12', startYear: 2007, endYear: 2026, status: 'active', description: 'Gia nhập WTO (2007), chuyển đổi số và phát triển bền vững.' }
    ],
    timeline: {
      title: 'Trục thời gian — Học kỳ I · Lớp 10A1',
      status: 'draft',
      milestones: [
        { eventId: '6', label: 'Khúc Thừa Dụ & Chiến thắng Bạch Đằng', year: 905, note: 'Nhấn mạnh vai trò trận thủy chiến Bạch Đằng 938 chấm dứt thời kỳ Bắc thuộc.' },
        { eventId: '7', label: 'Đinh Bộ Lĩnh dẹp loạn 12 sứ quân', year: 968, note: 'Đặt câu hỏi: Vì sao cần thống nhất đất nước ngay sau khi giành độc lập?' },
        { eventId: '8', label: 'Dời đô về Thăng Long & Phục hưng Đại Việt', year: 1009, note: 'Phân tích tầm nhìn chiến lược của Lý Công Uẩn trong Chiếu dời đô.' },
        { eventId: '9', label: 'Ba lần kháng chiến chống Nguyên – Mông', year: 1225, note: 'Liên hệ Hội nghị Diên Hồng và bài học đoàn kết toàn dân.' }
      ]
    },
    causalityLinks: [
      { id: 'cl01', fromId: '3', toId: '4', type: 'Điều kiện tiền đề', reason: 'Khởi nghĩa Hai Bà Trưng khẳng định ý chí tự chủ, truyền cảm hứng cho khởi nghĩa Bà Triệu năm 248.', status: 'active' },
      { id: 'cl02', fromId: '5', toId: '6', type: 'Điều kiện tiền đề', reason: 'Nhà nước Vạn Xuân đặt tiền đề cho phong trào tự chủ của họ Khúc và chiến thắng Bạch Đằng 938.', status: 'active' },
      { id: 'cl03', fromId: '6', toId: '7', type: 'Tác động trực tiếp', reason: 'Chiến thắng Bạch Đằng mở ra kỷ nguyên độc lập, đòi hỏi thống nhất đất nước trước loạn 12 sứ quân.', status: 'active' },
      { id: 'cl04', fromId: '8', toId: '9', type: 'Điều kiện tiền đề', reason: 'Nền văn minh Thăng Long và tiềm lực Đại Việt thời Lý tạo nền tảng vững chắc cho hào khí Đông A thời Trần.', status: 'active' },
      { id: 'cl05', fromId: '11', toId: '12', type: 'Tác động trực tiếp', reason: 'Thắng lợi khởi nghĩa Lam Sơn lập triều Lê sơ, tạo hòa bình để xây dựng thời kỳ thịnh trị Hồng Đức.', status: 'active' },
      { id: 'cl06', fromId: '14', toId: '15', type: 'Tác động trực tiếp', reason: 'Phong trào Tây Sơn xóa bỏ ranh giới sông Gianh, mở đường cho thống nhất lãnh thổ thời Nguyễn.', status: 'active' },
      { id: 'cl07', fromId: '17', toId: '18', type: 'Tác động trực tiếp', reason: 'Con đường cứu nước mới và sự ra đời của Đảng chuẩn bị trực tiếp cho Cách mạng tháng Tám 1945.', status: 'active' },
      { id: 'cl08', fromId: '19', toId: '20', type: 'Hệ quả gián tiếp', reason: 'Chiến thắng Điện Biên Phủ kết thúc kháng chiến chống Pháp, tạo hậu phương miền Bắc cho Đại thắng 1975.', status: 'active' },
      { id: 'cl09', fromId: '22', toId: '23', type: 'Tác động trực tiếp', reason: 'Đường lối Đổi Mới 1986 mở cửa nền kinh tế, tạo bước đệm để Việt Nam gia nhập WTO và hội nhập sâu rộng.', status: 'active' },
      { id: 'cl10', fromId: '8', toId: '10', type: 'Hệ quả gián tiếp', reason: 'Liên kết thử nghiệm cũ (Chiếu dời đô → Quốc Tử Giám) đã lưu trữ để đối chiếu.', status: 'archived' }
    ],
    assignments: [
      { id: 'as01', title: 'Tự luận: Ý nghĩa Bạch Đằng 938', className: '10A1', dueDate: '2026-12-16T23:59', status: 'open', prompt: 'Phân tích ý nghĩa lịch sử của chiến thắng Bạch Đằng năm 938 đối với tiến trình độc lập dân tộc.' },
      { id: 'as02', title: 'Tự luận: Nhân quả Điện Biên Phủ', className: '10A2', dueDate: '2026-12-16T23:59', status: 'open', prompt: 'Làm rõ mối quan hệ nhân – quả giữa chiến thắng Điện Biên Phủ (07/05/1954) và Hiệp định Giơ-ne-vơ.' },
      { id: 'as03', title: 'Tự luận: Chiếu dời đô', className: '10A1', dueDate: '2026-12-10T23:59', status: 'open', prompt: 'Vì sao Lý Công Uẩn chọn Đại La (Thăng Long) làm kinh đô mới năm 1010?' },
      { id: 'as04', title: 'Tự luận: Khởi nghĩa Lam Sơn', className: '11A1', dueDate: '2026-12-01T23:59', status: 'archived', prompt: 'Trình bày nghệ thuật quân sự "lấy ít địch nhiều" trong khởi nghĩa Lam Sơn.' }
    ],
    teacherSubmissions: [
      { id: 'ts01', assignmentId: 'as01', studentId: 'u01', studentName: 'Nguyễn Minh Anh', className: '10A1', content: 'Bạch Đằng 938 chấm dứt hơn 1000 năm Bắc thuộc. Ngô Quyền đã vận dụng quy luật thủy triều và trận địa cọc ngầm để đánh tan thủy quân Nam Hán, khẳng định quyền tự chủ của dân tộc.', status: 'pending', score: null, feedback: '' },
      { id: 'ts02', assignmentId: 'as01', studentId: 'u04', studentName: 'Phạm Văn Dũng', className: '10A1', content: 'Ngô Quyền dùng cọc ngầm trên sông Bạch Đằng khiến thuyền giặc bị mắc cạn và vỡ khi triều rút. Từ đó nước ta bước vào thời kỳ phong kiến độc lập tự chủ lâu dài.', status: 'pending', score: null, feedback: '' },
      { id: 'ts03', assignmentId: 'as02', studentId: 'u02', studentName: 'Trần Quốc Bảo', className: '10A2', content: 'Chiến thắng Điện Biên Phủ đã đập tan tập đoàn cứ điểm mạnh nhất của Pháp ở Đông Dương, buộc thực dân Pháp phải ngồi vào bàn đàm phán ký Hiệp định Giơ-ne-vơ.', status: 'pending', score: null, feedback: '' },
      { id: 'ts04', assignmentId: 'as03', studentId: 'u01', studentName: 'Nguyễn Minh Anh', className: '10A1', content: 'Đại La nằm ở trung tâm đất nước, địa thế rồng cuộn hổ ngồi, thuận lợi giao thương đường thủy lẫn đường bộ và phát triển lâu dài.', status: 'completed', score: 8.5, feedback: 'Lập luận mạch lạc, có dẫn chứng từ Chiếu dời đô; có thể bổ sung thêm vai trò Quốc Tử Giám sau này.' }
    ],
    notifications: [
      { id: 'n01', cat: 'grade', icon: '🎓', title: 'Bài “Chiếu dời đô” đã được chấm 8.5', desc: 'GV Hoàng Thị Hoa gửi phản hồi: lập luận mạch lạc, bổ sung vai trò Quốc Tử Giám.', time: '21:40 · hôm nay', read: false },
      { id: 'n02', cat: 'deadline', icon: '⏰', title: 'Còn 2 ngày: hạn nộp “Nhân quả Điện Biên Phủ”', desc: 'Hạn 23:59 · 16/12/2026. Đừng quên xác nhận trước khi gửi.', time: '19:02 · hôm nay', read: false },
      { id: 'n03', cat: 'causality', icon: '🔗', title: 'GV thêm liên kết nhân quả mới', desc: 'Bạch Đằng 938 → Đinh Bộ Lĩnh thống nhất (tác động trực tiếp).', time: '16:20 · hôm nay', read: false },
      { id: 'n04', cat: 'grade', icon: '🎓', title: 'Quiz “Nhà Trần – Đông A” đạt 8.5', desc: 'Xem lại đáp án và giải thích từng câu trong màn Quiz.', time: 'hôm qua', read: true },
      { id: 'n05', cat: 'system', icon: '🛠', title: 'Bảo trì mock API 02:00–02:30', desc: 'Dữ liệu cục bộ vẫn xem được; thao tác ghi sẽ đồng bộ sau bảo trì.', time: 'hôm qua', read: true },
      { id: 'n06', cat: 'deadline', icon: '⏰', title: 'Bài “Khởi nghĩa Lam Sơn” đã hết hạn', desc: 'Bài nộp cũ chuyển Đã lưu trữ, điểm cuối 7.5 giữ nguyên.', time: '12/12', read: true },
      { id: 'n07', cat: 'causality', icon: '🔗', title: 'Sơ đồ nhân quả được kiểm duyệt', desc: 'Admin duyệt 2 liên kết mới của GV; hiển thị cho toàn hệ.', time: '11/12', read: true },
      { id: 'n08', cat: 'system', icon: '🛠', title: 'Chào mừng bạn đến Sử Việt', desc: 'Bắt đầu từ trục thời gian mốc 01 – Hùng Vương dựng nước.', time: '02/09', read: true }
    ]
  };

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.events) && Array.isArray(parsed.assignments)) {
          return parsed;
        }
      }
    } catch (e) { /* ignore */ }
    var fresh = clone(SEED);
    save(fresh);
    return fresh;
  }

  function save(data) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
    return data;
  }

  function reset() {
    var fresh = clone(SEED);
    save(fresh);
    return fresh;
  }

  function formatYear(y) {
    var n = Number(y);
    if (isNaN(n)) return String(y || '');
    if (n < 0) return Math.abs(n) + ' TCN';
    return String(n);
  }

  function formatYearRange(startYear, endYear) {
    var s = Number(startYear);
    var e = Number(endYear);
    if (isNaN(s)) return '—';
    if (isNaN(e) || s === e) return formatYear(s);
    if (e >= 2026) return s + ' – Nay';
    if (s < 0 && e < 0) return Math.abs(s) + ' – ' + Math.abs(e) + ' TCN';
    return formatYear(s) + ' – ' + formatYear(e);
  }

  function formatDue(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    var dd = String(d.getDate()).padStart(2, '0');
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    return dd + '/' + mm + '/' + d.getFullYear();
  }

  function wait(ms) {
    var d = ms || 180;
    try {
      var ov = localStorage.getItem('sviet_sv2_demo_latency');
      if (ov !== null && ov !== '' && !isNaN(Number(ov))) d = Math.max(0, Number(ov));
    } catch (e) { /* ignore */ }
    return new Promise(function (resolve) { setTimeout(resolve, d); });
  }

  var EVENT_IMAGES = {
    '1': '../assets/images/lich-su/01-hong-bang-van-lang.jpg',
    '2': '../assets/images/lich-su/02-au-lac.jpg',
    '3': '../assets/images/lich-su/03-khoi-nghia-hai-ba-trung.jpg',
    '4': '../assets/images/lich-su/04-khoi-nghia-ba-trieu.jpg',
    '5': '../assets/images/lich-su/05-ly-bi-nuoc-van-xuan.jpg',
    '6': '../assets/images/lich-su/06-tu-chu-ngo-bach-dang.jpg',
    '7': '../assets/images/lich-su/07-dinh-tien-le-co-do-hoa-lu.jpg',
    '8': '../assets/images/lich-su/08-nha-ly-chieu-doi-do.jpg',
    '9': '../assets/images/lich-su/09-nha-tran-khang-chien-nguyen-mong.jpg',
    'ai1': '../assets/images/lich-su/09-nha-tran-khang-chien-nguyen-mong.jpg',
    '10': '../assets/images/lich-su/10-thanh-nha-ho.jpg',
    '10b': '../assets/images/lich-su/10-thanh-nha-ho.jpg',
    '11': '../assets/images/lich-su/11-khoi-nghia-lam-son.jpg',
    '12': '../assets/images/lich-su/12-le-loi-binh-ngo-dai-cao.jpg',
    '13': '../assets/images/lich-su/13-nha-mac-nam-bac-trieu.jpg',
    '14': '../assets/images/lich-su/14-khoi-nghia-tay-son.jpg',
    '15': '../assets/images/lich-su/15-nha-nguyen-kinh-thanh-hue.jpg',
    '16': '../assets/images/lich-su/16-phap-xam-luoc-da-nang.jpg',
    '17': '../assets/images/lich-su/17-phong-trao-yeu-nuoc-dau-the-ky-xx.jpg',
    '18': '../assets/images/lich-su/18-tuyen-ngon-doc-lap-1945.jpg',
    '19': '../assets/images/lich-su/20-dien-bien-phu-1954.jpg',
    '20': '../assets/images/lich-su/21-dai-thang-mua-xuan-1975.jpg',
    '21': '../assets/images/lich-su/19-toan-quoc-khang-chien-1946.jpg',
    '22': '../assets/images/lich-su/22-cong-cuoc-doi-moi.jpg',
    '23': '../assets/images/lich-su/23-viet-nam-gia-nhap-wto.jpg'
  };

  function eventFallbackSvg(ev, color) {
    var bg = (color || '#7E1B2C').replace('#', '%23');
    var yr = encodeURIComponent(formatYearRange(ev && ev.startYear, ev && ev.endYear));
    var code = encodeURIComponent('#' + (ev && ev.code ? ev.code : '01'));
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 140'%3E" +
      "%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='" + bg + "'/%3E%3Cstop offset='1' stop-color='%235A1120'/%3E%3C/linearGradient%3E%3C/defs%3E" +
      "%3Crect width='320' height='140' rx='10' fill='url(%23g)'/%3E" +
      "%3Ccircle cx='286' cy='24' r='44' fill='%23C8963E' opacity='.22'/%3E" +
      "%3Ctext x='18' y='34' font-family='sans-serif' font-size='13' font-weight='700' fill='%23FDE68A'%3E" + code + "%3C/text%3E" +
      "%3Ctext x='18' y='92' font-family='Georgia,serif' font-size='28' font-weight='700' fill='%23FFFDF8'%3E" + yr + "%3C/text%3E" +
      "%3Ctext x='18' y='118' font-family='sans-serif' font-size='11' fill='%23FFF6E8' opacity='.85'%3ET%C6%B0%20li%E1%BB%87u%20minh%20h%E1%BB%8Da%20S%E1%BB%AC%20VI%E1%BB%86T%3C/text%3E%3C/svg%3E";
  }

  function eventThumb(ev, color) {
    var raw = ev && ev.imageUrl ? String(ev.imageUrl).trim() : '';
    if (raw && (/^https?:\/\//i.test(raw) || /^\.\.\/assets\//.test(raw))) {
      return raw;
    }
    var idKey = ev && (ev.id || ev.eventId) ? String(ev.id || ev.eventId) : '';
    if (idKey && EVENT_IMAGES[idKey]) {
      return EVENT_IMAGES[idKey];
    }
    return eventFallbackSvg(ev, color);
  }

  function syncApiSubmissions(store, apiSubs, apiUsers) {
    if (!store || !Array.isArray(apiSubs)) return false;
    var userMap = {};
    (apiUsers || []).forEach(function (u) { userMap[u.id] = u; });
    var apiIdSet = {};
    var changed = false;

    apiSubs.forEach(function (s) {
      if (!s || s.source !== 'sv1-submission') return;
      apiIdSet[s.id] = true;
      var existing = store.teacherSubmissions.find(function (t) { return t.apiSubId === s.id; });
      if (existing) {
        if (existing.status !== s.status || existing.score !== s.score || existing.content !== (s.content || existing.content)) {
          existing.status = s.status;
          existing.score = s.score;
          if (s.content) existing.content = s.content;
          if (s.feedback) existing.feedback = s.feedback;
          changed = true;
        }
        return;
      }

      var normTitle = String(s.title || '').trim().toLowerCase();
      var assign = store.assignments.find(function (a) {
        return String(a.title || '').trim().toLowerCase() === normTitle;
      });
      var stu = userMap[s.studentId] || null;
      var stuClass = (stu && stu.className && stu.className !== '—') ? stu.className : '10A1';
      if (!assign) {
        assign = {
          id: 'as-sync-' + s.id,
          title: s.title || 'Bài tự luận học sinh nộp',
          className: stuClass,
          dueDate: '2026-12-30T23:59',
          status: 'open',
          prompt: s.title || ''
        };
        store.assignments.unshift(assign);
      }

      store.teacherSubmissions.unshift({
        id: 'ts-api-' + s.id,
        apiSubId: s.id,
        assignmentId: assign.id,
        studentId: s.studentId || 'u01',
        studentName: stu ? stu.name : 'Học sinh SV1',
        className: stuClass,
        content: s.content || '(Học sinh đính kèm tệp ' + (s.fileName || '') + ')',
        status: s.status || 'pending',
        score: s.score !== undefined ? s.score : null,
        feedback: s.feedback || ''
      });
      if (Array.isArray(store.recentActivities)) {
        var hhmm = (window.SV && SV.ui && SV.ui.timeOnly && s.submittedAt) ? SV.ui.timeOnly(s.submittedAt) : 'vừa xong';
        store.recentActivities.unshift({
          student: stu ? stu.name : 'Học sinh',
          className: stuClass,
          action: 'Nộp ' + (s.title || 'bài tự luận'),
          time: hhmm
        });
      }
      changed = true;
    });

    // Prune SV1-synced submissions if student canceled them via api.remove
    var beforeLen = store.teacherSubmissions.length;
    store.teacherSubmissions = store.teacherSubmissions.filter(function (t) {
      if (String(t.id || '').indexOf('ts-api-') === 0 && t.apiSubId && !apiIdSet[t.apiSubId]) {
        return false;
      }
      return true;
    });
    if (store.teacherSubmissions.length !== beforeLen) changed = true;

    if (changed) save(store);
    return changed;
  }

  window.SV2 = {
    load: load,
    save: save,
    reset: reset,
    formatYear: formatYear,
    formatYearRange: formatYearRange,
    formatDue: formatDue,
    wait: wait,
    eventThumb: eventThumb,
    eventFallbackSvg: eventFallbackSvg,
    syncApiSubmissions: syncApiSubmissions
  };
})();

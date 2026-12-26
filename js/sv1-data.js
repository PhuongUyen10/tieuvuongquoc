/* ============================================================
   SỬ VIỆT · TimeLine — js/sv1-data.js
   [SV1] Dữ liệu biên soạn cho Học sinh: 23 mốc lịch sử, 9 quan hệ
   nhân – quả, đề quiz 6 câu, dữ liệu demo Dashboard & Nộp bài.
   Expose: window.SV1_DATA
   ============================================================ */
(function () {
  'use strict';

  var IMG = '../assets/images/lich-su/';

  var MILESTONES = [
    {
      n: 1, year: -2879, yearLabel: '-2879', subjectId: 's01', badge: '2879 – 258 TCN',
      title: 'Nhà nước Văn Lang thành lập',
      desc: 'Thời đại Hùng Vương dựng nước: nhà nước đầu tiên của người Việt ra đời, đóng đô ở Phong Châu.',
      highlights: [
        { l: 'Kinh đô', v: 'Phong Châu (Phú Thọ)' },
        { l: 'Tổ chức', v: '15 bộ do Hùng Vương đứng đầu' },
        { l: 'Văn hóa', v: 'Trống đồng Đông Sơn' }
      ],
      img: IMG + '01-hong-bang-van-lang.jpg',
      imgAlt: 'Tư liệu thời đại Hùng Vương – nhà nước Văn Lang'
    },
    {
      n: 2, year: -257, yearLabel: '-257', subjectId: 's02', badge: '257 – 179 TCN',
      title: 'An Dương Vương lập nước Âu Lạc',
      desc: 'Thục Phán thống nhất Âu Việt – Lạc Việt, lập nước Âu Lạc và xây thành Cổ Loa kiên cố.',
      highlights: [
        { l: 'Kinh đô', v: 'Cổ Loa' },
        { l: 'Kỹ thuật', v: 'Nỏ Liên Châu, mũi tên đồng' },
        { l: 'Bài học', v: 'Ngựa sắt – Mị Châu – Trọng Thủy' }
      ],
      img: IMG + '02-au-lac.jpg',
      imgAlt: 'Tư liệu thành Cổ Loa – nhà nước Âu Lạc'
    },
    {
      n: 3, year: 40, yearLabel: '40', subjectId: 's03', badge: '40 – 43',
      title: 'Khởi nghĩa Hai Bà Trưng',
      desc: 'Cuộc khởi nghĩa vũ trang đầu tiên chống ách đô hộ phương Bắc, giành lại quyền tự chủ cho đất nước.',
      highlights: [
        { l: 'Lãnh đạo', v: 'Trưng Trắc – Trưng Nhị' },
        { l: 'Kinh đô', v: 'Mê Linh' },
        { l: 'Ý nghĩa', v: 'Khẳng định ý chí độc lập' }
      ],
      img: IMG + '03-khoi-nghia-hai-ba-trung.jpg',
      imgAlt: 'Tư liệu khởi nghĩa Hai Bà Trưng năm 40'
    },
    {
      n: 4, year: 248, yearLabel: '248', subjectId: 's03', badge: '248',
      title: 'Khởi nghĩa Bà Triệu',
      desc: 'Bà Triệu phất cờ khởi nghĩa trên đất Cửu Chân, tiếp nối tinh thần bất khuất chống đô hộ.',
      highlights: [
        { l: 'Lãnh đạo', v: 'Triệu Thị Trinh' },
        { l: 'Địa bàn', v: 'Cửu Chân – Giao Châu' },
        { l: 'Hình ảnh', v: '“Voi ba đánh đuổi giặc”' }
      ],
      img: IMG + '04-khoi-nghia-ba-trieu.jpg',
      imgAlt: 'Tư liệu khởi nghĩa Bà Triệu năm 248'
    },
    {
      n: 5, year: 542, yearLabel: '542', subjectId: 's03', badge: '542 – 602',
      title: 'Lý Bí khởi nghĩa, lập nước Vạn Xuân',
      desc: 'Lý Bí đánh đuổi quân Lương, lên ngôi Hoàng đế và đặt tên nước là Vạn Xuân.',
      highlights: [
        { l: 'Quốc hiệu', v: 'Vạn Xuân' },
        { l: 'Kinh đô', v: 'Long Biên' },
        { l: 'Nối tiếp', v: 'Triệu Quang Phục – Lý Phật Tử' }
      ],
      img: IMG + '05-ly-bi-nuoc-van-xuan.jpg',
      imgAlt: 'Tư liệu Lý Bí lập nước Vạn Xuân năm 544'
    },
    {
      n: 6, year: 905, yearLabel: '905', subjectId: 's04', badge: '905 – 938',
      title: 'Khúc Thừa Dụ giành quyền tự chủ',
      desc: 'Họ Khúc mở nền tự chủ, đặt cơ sở cho thời kỳ độc lập lâu dài của dân tộc.',
      highlights: [
        { l: 'Nhân vật', v: 'Khúc Thừa Dụ' },
        { l: 'Chức danh', v: 'Tiết độ sứ Tĩnh Hải' },
        { l: 'Ý nghĩa', v: 'Chấm dứt quyền đô hộ trực tiếp' }
      ],
      img: IMG + '06-tu-chu-ngo-bach-dang.jpg',
      imgAlt: 'Tư liệu thời kỳ Tự chủ – Ngô, chủ đề chiến thắng Bạch Đằng 938'
    },
    {
      n: 7, year: 968, yearLabel: '968', subjectId: 's05', badge: '968 – 1009',
      title: 'Đinh Bộ Lĩnh dẹp loạn 12 sứ quân, lập nước Đại Cồ Việt',
      desc: 'Đinh Bộ Lĩnh thống nhất đất nước, lên ngôi Hoàng đế và đóng đô ở Hoa Lư.',
      highlights: [
        { l: 'Quốc hiệu', v: 'Đại Cồ Việt' },
        { l: 'Kinh đô', v: 'Hoa Lư' },
        { l: 'Chính sách', v: 'Tiền đồng thống nhất' }
      ],
      img: IMG + '07-dinh-tien-le-co-do-hoa-lu.jpg',
      imgAlt: 'Tư liệu kinh đô Hoa Lư thời Đinh – Tiền Lê'
    },
    {
      n: 8, year: 1009, yearLabel: '1009', subjectId: 's06', badge: '1009 – 1225',
      title: 'Dời đô về Thăng Long & Phục hưng Đại Việt',
      desc: 'Lý Công Uẩn ban Chiếu dời đô (1010), đổi quốc hiệu Đại Việt (1054), xây dựng Văn Miếu – Quốc Tử Giám.',
      highlights: [
        { l: 'Chiếu dời đô', v: 'Năm 1010' },
        { l: 'Quốc hiệu', v: 'Đại Việt (1054)' },
        { l: 'Giáo dục', v: 'Văn Miếu – Quốc Tử Giám' }
      ],
      img: IMG + '08-nha-ly-chieu-doi-do.jpg',
      imgAlt: 'Tư liệu Chiếu dời đô về Thăng Long thời nhà Lý'
    },
    {
      n: 9, year: 1225, yearLabel: '1225', subjectId: 's07', badge: '1225 – 1407',
      title: 'Ba lần kháng chiến chống Nguyên – Mông',
      desc: 'Quân dân nhà Trần ba lần đánh bại quân Nguyên – Mông (1258, 1285, 1287–1288), khẳng định hào khí Đông A.',
      highlights: [
        { l: 'Hội nghị', v: 'Diên Hồng (1284)' },
        { l: 'Tác phẩm', v: 'Hịch tướng sĩ' },
        { l: 'Chiến thắng', v: 'Bạch Đằng 1288' }
      ],
      img: IMG + '09-nha-tran-khang-chien-nguyen-mong.jpg',
      imgAlt: 'Tư liệu ba lần kháng chiến chống Nguyên – Mông thời nhà Trần'
    },
    {
      n: 10, year: 1400, yearLabel: '1400', subjectId: 's07', badge: '1400 – 1407',
      title: 'Nhà Hồ và cải cách Hồ Quý Ly',
      desc: 'Hồ Quý Ly lập nhà Hồ, thực hiện nhiều cải cách và cho xây dựng thành Tây Đô.',
      highlights: [
        { l: 'Công trình', v: 'Thành Tây Đô (thành nhà Hồ)' },
        { l: 'Tiền tệ', v: 'Tiền giấy Giao Chỉ thông bảo' },
        { l: 'Giáo dục', v: 'Mở rộng thi cử' }
      ],
      img: IMG + '10-thanh-nha-ho.jpg',
      imgAlt: 'Tư liệu thành nhà Hồ – công trình thời nhà Hồ'
    },
    {
      n: 11, year: 1418, yearLabel: '1418', subjectId: 's08', badge: '1418 – 1527',
      title: 'Khởi nghĩa Lam Sơn bùng nổ',
      desc: 'Lê Lợi phất cờ khởi nghĩa ở Lam Sơn, mở đầu cuộc đấu tranh giải phóng đất nước khỏi ách đô hộ nhà Minh.',
      highlights: [
        { l: 'Lãnh đạo', v: 'Lê Lợi – Nguyễn Trãi' },
        { l: 'Hội thề', v: 'Lũng Nhai (1416)' },
        { l: 'Chiến thắng', v: 'Chi Lăng – Xương Giang' }
      ],
      img: IMG + '11-khoi-nghia-lam-son.jpg',
      imgAlt: 'Tư liệu khởi nghĩa Lam Sơn năm 1418'
    },
    {
      n: 12, year: 1428, yearLabel: '1428', subjectId: 's08', badge: '1428 – 1527',
      title: 'Lê Lợi lập triều Lê, ban Bình Ngô đại cáo',
      desc: 'Đất nước sạch bóng quân thù, triều Lê sơ khai sinh, mở ra thời kỳ thịnh trị Hồng Đức.',
      highlights: [
        { l: 'Tác phẩm', v: 'Bình Ngô đại cáo' },
        { l: 'Chính sách', v: 'Lộc điền – Quân điền' },
        { l: 'Thời thịnh trị', v: 'Hồng Đức' }
      ],
      img: IMG + '12-le-loi-binh-ngo-dai-cao.jpg',
      imgAlt: 'Tư liệu Lê Lợi ban Bình Ngô đại cáo năm 1428'
    },
    {
      n: 13, year: 1527, yearLabel: '1527', subjectId: 's09', badge: '1527 – 1802',
      title: 'Nhà Mạc thành lập – Nam Bắc triều',
      desc: 'Mạc Đăng Dung thay nhà Lê, đất nước bước vào thời kỳ phân tranh Nam – Bắc triều.',
      highlights: [
        { l: 'Người sáng lập', v: 'Mạc Đăng Dung' },
        { l: 'Thời kỳ', v: 'Nam Bắc triều' },
        { l: 'Căn cứ', v: 'Thăng Long – Cao Bằng' }
      ],
      img: IMG + '13-nha-mac-nam-bac-trieu.jpg',
      imgAlt: 'Tư liệu nhà Mạc và thời kỳ Nam Bắc triều'
    },
    {
      n: 14, year: 1771, yearLabel: '1771', subjectId: 's09', badge: '1771 – 1802',
      title: 'Phong trào Tây Sơn bùng nổ',
      desc: 'Nguyễn Nhạc – Nguyễn Huệ – Nguyễn Lữ dựng cờ Tây Sơn, lật đổ các tập đoàn phong kiến.',
      highlights: [
        { l: 'Lãnh đạo', v: 'Ba anh em Tây Sơn' },
        { l: 'Chiến thắng', v: 'Rạch Gầm – Xoài Mút (1785)' },
        { l: 'Đại phá quân Thanh', v: 'Mùa xuân 1789' }
      ],
      img: IMG + '14-khoi-nghia-tay-son.jpg',
      imgAlt: 'Tư liệu phong trào Tây Sơn bùng nổ năm 1771'
    },
    {
      n: 15, year: 1802, yearLabel: '1802', subjectId: 's10', badge: '1802 – 1858',
      title: 'Nhà Nguyễn thành lập, kinh đô Huế',
      desc: 'Nguyễn Ánh lên ngôi Hoàng đế, thống nhất lãnh thổ và xây dựng kinh đô Huế.',
      highlights: [
        { l: 'Niên hiệu', v: 'Gia Long' },
        { l: 'Kinh đô', v: 'Phú Xuân – Huế' },
        { l: 'Thành tựu', v: 'Hoàn thiện lãnh thổ' }
      ],
      img: IMG + '15-nha-nguyen-kinh-thanh-hue.jpg',
      imgAlt: 'Tư liệu kinh thành Huế thời nhà Nguyễn'
    },
    {
      n: 16, year: 1858, yearLabel: '1858', subjectId: 's11', badge: '1858 – 1945',
      title: 'Pháp nổ súng xâm lược Đà Nẵng',
      desc: 'Nguyễn Tri Phương cùng quân dân Đà Nẵng chiến đấu anh dũng, mở đầu cuộc kháng chiến chống Pháp.',
      highlights: [
        { l: 'Thời gian', v: '01/9/1858' },
        { l: 'Chỉ huy', v: 'Nguyễn Tri Phương' },
        { l: 'Chiến tuyến', v: 'Pháo đài An Hải' }
      ],
      img: IMG + '16-phap-xam-luoc-da-nang.jpg',
      imgAlt: 'Tư liệu Pháp nổ súng xâm lược Đà Nẵng năm 1858'
    },
    {
      n: 17, year: 1900, yearLabel: '1900', subjectId: 's11', badge: '1900 – 1945',
      title: 'Phong trào yêu nước đầu thế kỷ XX',
      desc: 'Các xu hướng cứu nước mới xuất hiện: Đông Du, Duy Tân, Việt Nam Quốc dân Đảng.',
      highlights: [
        { l: 'Phan Bội Châu', v: 'Phong trào Đông Du' },
        { l: 'Phan Châu Trinh', v: 'Xu hướng Duy Tân' },
        { l: 'Mốc son', v: 'Đảng Cộng sản Việt Nam ra đời (1930)' }
      ],
      img: IMG + '17-phong-trao-yeu-nuoc-dau-the-ky-xx.jpg',
      imgAlt: 'Tư liệu phong trào yêu nước đầu thế kỷ XX'
    },
    {
      n: 18, year: 1945, yearLabel: '1945', subjectId: 's12', badge: '2/9/1945',
      title: 'Tuyên ngôn Độc lập – Nước VNDCCH ra đời',
      desc: 'Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập tại Quảng trường Ba Đình, khai sinh nước Việt Nam Dân chủ Cộng hòa.',
      highlights: [
        { l: 'Thời gian', v: '02/9/1945' },
        { l: 'Địa điểm', v: 'Quảng trường Ba Đình' },
        { l: 'Ý nghĩa', v: 'Khai sinh nước VNDCCH' }
      ],
      img: IMG + '18-tuyen-ngon-doc-lap-1945.jpg',
      imgAlt: 'Tư liệu Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập năm 1945'
    },
    {
      n: 19, year: 1946, yearLabel: '1946', subjectId: 's12', badge: '1946 – 1954',
      title: 'Chiến thắng Điện Biên Phủ',
      desc: 'Chín năm kháng chiến trường kỳ kết thúc bằng chiến thắng lừng lẫy năm châu, chấn động địa cầu tại Điện Biên Phủ.',
      highlights: [
        { l: 'Điểm nhấn 01 · Chiến dịch', v: '56 ngày đêm' },
        { l: 'Điểm nhấn 02 · Mốc thắng lợi', v: '07/05/1954' },
        { l: 'Điểm nhấn 03 · Ngoại giao', v: 'Hiệp định Giơ-ne-vơ' }
      ],
      img: IMG + '19-toan-quoc-khang-chien-1946.jpg',
      imgAlt: 'Tư liệu Toàn quốc kháng chiến 1946 – mở đầu cuộc kháng chiến chống Pháp 1946–1954'
    },
    {
      n: 20, year: 1954, yearLabel: '1954', subjectId: 's12', badge: '21/7/1954',
      title: 'Hiệp định Giơ-ne-vơ được ký kết',
      desc: 'Hiệp định Giơ-ne-vơ chấm dứt chiến tranh ở Đông Dương, lấy vĩ tuyến 17 làm giới tuyến quân sự tạm thời.',
      highlights: [
        { l: 'Thời gian', v: '21/7/1954' },
        { l: 'Nội dung', v: 'Đình chỉ chiến sự, giới tuyến vĩ tuyến 17' },
        { l: 'Ý nghĩa', v: 'Mở ra thời kỳ hòa bình tạm thời' }
      ],
      img: IMG + '20-dien-bien-phu-1954.jpg',
      imgAlt: 'Tư liệu Chiến thắng Điện Biên Phủ 1954 – tiền đề ký kết Hiệp định Giơ-ne-vơ'
    },
    {
      n: 21, year: 1976, yearLabel: '1976', subjectId: 's12', badge: '1975 – 1976',
      title: 'Đại thắng Mùa Xuân 1975',
      desc: 'Chiến dịch Hồ Chí Minh toàn thắng (30/4/1975) giải phóng miền Nam; Tổng tuyển cử 25/4/1976 bầu Quốc hội chung.',
      highlights: [
        { l: 'Chiến dịch', v: 'Hồ Chí Minh (1975)' },
        { l: 'Ngày giải phóng', v: '30/4/1975' },
        { l: 'Thống nhất', v: 'Tổng tuyển cử 25/4/1976' }
      ],
      img: IMG + '21-dai-thang-mua-xuan-1975.jpg',
      imgAlt: 'Tư liệu Đại thắng Mùa Xuân 1975'
    },
    {
      n: 22, year: 1986, yearLabel: '1986', subjectId: 's12', badge: '1986',
      title: 'Công cuộc Đổi mới',
      desc: 'Đại hội VI đề ra đường lối Đổi mới, đưa đất nước vượt qua khủng hoảng, từng bước hội nhập.',
      highlights: [
        { l: 'Mốc', v: 'Đại hội VI (1986)' },
        { l: 'Kinh tế', v: 'Kinh tế nhiều thành phần' },
        { l: 'Ngoại giao', v: 'Mở cửa, bình thường hóa quan hệ' }
      ],
      img: IMG + '22-cong-cuoc-doi-moi.jpg',
      imgAlt: 'Tư liệu công cuộc Đổi mới năm 1986'
    },
    {
      n: 23, year: 2007, yearLabel: '2007', subjectId: 's12', badge: '11/1/2007',
      title: 'Việt Nam gia nhập WTO',
      desc: 'Việt Nam chính thức là thành viên thứ 150 của Tổ chức Thương mại Thế giới, đánh dấu hội nhập sâu rộng.',
      highlights: [
        { l: 'Thời gian', v: '11/1/2007' },
        { l: 'Thành viên', v: 'Thứ 150 của WTO' },
        { l: 'Ý nghĩa', v: 'Hội nhập kinh tế toàn cầu' }
      ],
      img: IMG + '23-viet-nam-gia-nhap-wto.jpg',
      imgAlt: 'Tư liệu Việt Nam gia nhập WTO năm 2007'
    }
  ];

  /* 9 quan hệ nhân – quả đã kiểm duyệt (from/to = số thứ tự mốc) */
  var LINKS = [
    { id: 'lk1', from: 3, to: 4, type: 'indirect', desc: 'Tinh thần khởi nghĩa Hai Bà Trưng cổ vũ nhân dân Giao Châu tiếp tục đấu tranh, tạo tiền đề cho khởi nghĩa Bà Triệu năm 248.' },
    { id: 'lk2', from: 5, to: 6, type: 'indirect', desc: 'Thất bại của nước Vạn Xuân để lại bài học về đoàn kết; tinh thần tự chủ được nối tiếp đến phong trào họ Khúc đầu thế kỷ X.' },
    { id: 'lk3', from: 6, to: 7, type: 'direct', desc: 'Họ Khúc đặt nền móng tự chủ, tạo tiền đề để Đinh Bộ Lĩnh dẹp loạn 12 sứ quân, thống nhất đất nước và lập nước Đại Cồ Việt năm 968.' },
    { id: 'lk4', from: 8, to: 9, type: 'indirect', desc: 'Dời đô về Thăng Long xây dựng trung tâm chính trị – kinh tế vững mạnh, tích lũy thế lực để nhà Trần ba lần đánh bại Nguyên – Mông.' },
    { id: 'lk5', from: 11, to: 12, type: 'direct', desc: 'Khởi nghĩa Lam Sơn (1418) kết thúc thắng lợi cuối năm 1427; Lê Lợi lên ngôi, ban Bình Ngô đại cáo năm 1428, mở ra triều Lê sơ.' },
    { id: 'lk6', from: 14, to: 15, type: 'direct', desc: 'Sau khi nhà Tây Sơn suy yếu, Nguyễn Ánh tập hợp lực lượng, đánh bại Tây Sơn và lập nhà Nguyễn năm 1802, thống nhất đất nước.' },
    { id: 'lk7', from: 17, to: 18, type: 'direct', desc: 'Phong trào yêu nước đầu thế kỷ XX tích lũy kinh nghiệm đấu tranh, chuẩn bị tiền đề cho Cách mạng Tháng Tám và Tuyên ngôn Độc lập 1945.' },
    { id: 'lk8', from: 19, to: 21, type: 'direct', desc: 'Điện Biên Phủ 1954 giải phóng miền Bắc, xây dựng căn cứ địa hậu phương lớn cho cuộc kháng chiến chống Mỹ đi tới đại thắng 30/4/1975.' },
    { id: 'lk9', from: 22, to: 23, type: 'direct', desc: 'Công cuộc Đổi mới từ 1986 tạo nền tảng kinh tế – pháp lý để Việt Nam hội nhập sâu rộng và gia nhập WTO năm 2007.' }
  ];

  /* Toạ độ nút trên sơ đồ nhân – quả (viewBox 1020 × 555) */
  var GRAPH_POS = {
    2: [80, 119], 3: [79, 279], 4: [202, 384], 5: [202, 172],
    6: [343, 91], 7: [479, 91], 8: [479, 243], 9: [617, 172],
    11: [761, 91], 12: [911, 91], 14: [761, 278], 15: [917, 278],
    17: [202, 472], 18: [345, 472], 19: [479, 472], 21: [621, 472],
    22: [761, 472], 23: [911, 472]
  };

  var QUIZ = {
    title: 'Mốc son độc lập & thống nhất',
    questions: [
      {
        prompt: 'Năm 938 gắn liền với chiến thắng nào trên sông Bạch Đằng?',
        options: ['Như Nguyệt', 'Bạch Đằng', 'Đống Đa', 'Chi Lăng'],
        answer: 1,
        explanation: 'Năm 938, Ngô Quyền chỉ huy trận thủy chiến trên sông Bạch Đằng, đánh tan quân Nam Hán, khép lại hơn 1000 năm Bắc thuộc.'
      },
      {
        prompt: 'Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập vào ngày nào?',
        options: ['19/8/1945', '2/9/1945', '7/5/1954', '30/4/1975'],
        answer: 1,
        explanation: 'Ngày 2/9/1945 tại Quảng trường Ba Đình (Hà Nội), Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập, khai sinh nước Việt Nam Dân chủ Cộng hòa.'
      },
      {
        prompt: 'Chiến thắng nào buộc Pháp phải ký Hiệp định Giơ-ne-vơ năm 1954?',
        options: ['Bạch Đằng', 'Rạch Gầm – Xoài Mút', 'Điện Biên Phủ', 'Đống Đa'],
        answer: 2,
        explanation: 'Chiến thắng Điện Biên Phủ (7/5/1954) đánh bại nỗ lực quân sự cuối cùng của Pháp, buộc Pháp ký Hiệp định Giơ-ne-vơ ngày 21/7/1954.'
      },
      {
        prompt: 'Ngày 30/4/1975 gắn với sự kiện nào?',
        options: ['Toàn quốc kháng chiến', 'Chiến dịch Hồ Chí Minh toàn thắng, giải phóng miền Nam', 'Tổng tuyển cử bầu Quốc hội chung', 'Đại hội Đảng lần thứ VI'],
        answer: 1,
        explanation: 'Chiến dịch Hồ Chí Minh toàn thắng ngày 30/4/1975, giải phóng miền Nam, kết thúc cuộc kháng chiến chống Mỹ.'
      },
      {
        prompt: 'Quốc hội chung của nước Việt Nam thống nhất được bầu vào ngày nào?',
        options: ['2/9/1945', '25/4/1976', '30/4/1975', '19/5/1976'],
        answer: 1,
        explanation: 'Ngày 25/4/1976, nhân dân cả nước bầu Quốc hội chung; kỳ họp đầu tiên (24/6 – 3/7/1976) đặt tên nước là Cộng hòa xã hội chủ nghĩa Việt Nam.'
      },
      {
        prompt: 'Năm 1946 gắn với sự kiện nào?',
        options: ['Tuyên ngôn Độc lập', 'Toàn quốc kháng chiến bùng nổ', 'Chiến thắng Điện Biên Phủ', 'Hiệp định Giơ-ne-vơ'],
        answer: 1,
        explanation: 'Ngày 19/12/1946, Chủ tịch Hồ Chí Minh ra Lời kêu gọi toàn quốc kháng chiến — cuộc kháng chiến trường kỳ chống thực dân Pháp bắt đầu.'
      }
    ]
  };

  var DASHBOARD = {
    classLine: 'Lớp 10A1 · Tiếp tục từ mốc 19 – Chiến thắng Điện Biên Phủ',
    avgScore: '8.4',
    avgDelta: '0.6',
    pendingCount: 2,
    doneCount: 5,
    quizChart: [
      { label: 'Lam Sơn', value: 9, color: '#7E1B2C' },
      { label: 'Nhà Trần', value: 8.5, color: '#C8963E' },
      { label: 'Nhà Lý', value: 8, color: '#0F766E' },
      { label: 'Bạch Đằng', value: 9.5, color: '#1D4ED8' },
      { label: 'Đổi Mới', value: 7.5, color: '#DB2777' },
      { label: '1945', value: 8, color: '#0E7490' }
    ],
    continueCard: {
      title: 'Tiếp tục học',
      year: '1954',
      caption: 'Điện Biên Phủ – 56 ngày đêm',
      text: 'Bạn đã xem 60% hồ sơ mốc 19. Còn sơ đồ nhân quả và 5 câu quiz.',
      cta: 'Học tiếp mốc 19',
      href: 'student-timeline.html?m=19'
    },
    activity: [
      { time: '21:02', text: 'Nộp tự luận Nhân quả Điện Biên Phủ', score: '—', status: 'pending' },
      { time: '20:40', text: 'Xem hồ sơ mốc 19 (60%)', score: '—', status: 'learning' },
      { time: '19:15', text: 'Quiz Nhà Trần – Đông A', score: '8.5', status: 'completed' },
      { time: '18:02', text: 'Xem sơ đồ nhân quả Bạch Đằng → Đinh', score: '—', status: 'completed' },
      { time: '17:20', text: 'Tự luận Chiếu dời đô được chấm', score: '8.5', status: 'completed' }
    ],
    pendingList: [
      { title: 'Tự luận: Ý nghĩa Bạch Đằng 938', time: '13/12 20:12' },
      { title: 'Tự luận: Nhân quả Điện Biên Phủ', time: '14/12 21:02' }
    ],
    completedList: [
      { title: 'Quiz: Khởi nghĩa Lam Sơn', score: '9.0' },
      { title: 'Quiz: Nhà Trần – Đông A', score: '8.5' },
      { title: 'Tự luận: Chiếu dời đô', score: '8.0' }
    ]
  };

  var ASSIGNMENTS = [
    'Tự luận: Nhân quả Điện Biên Phủ',
    'Tự luận: Ý nghĩa Bạch Đằng 938',
    'Tự luận: Chiếu dời đô',
    'Tự luận: Khởi nghĩa Lam Sơn',
    'Tự luận: Hào khí Đông A'
  ];

  var SUBMISSIONS_SEED = [
    {
      id: 'seed-chieu-doi-do', title: 'Tự luận: Chiếu dời đô', status: 'completed', score: 8.5,
      submittedAt: '2026-12-12T09:30:00+07:00', fileName: '', fileSize: '',
      content: 'Chiếu dời đô (1010) cho thấy tầm nhìn chiến lược của Lý Công Uẩn khi chọn Đại La làm kinh đô mới: vị trí trung tâm, giao thông thuận lợi, đất đai màu mỡ. Đến năm 1054, quốc hiệu Đại Việt được đặt, mở ra thời kỳ phục hưng.',
      feedback: 'Lập luận mạch lạc, dẫn chứng 1010 → 1054 tốt. Bổ sung thêm vai trò Quốc Tử Giám để trọn vẹn hơn.'
    },
    {
      id: 'seed-dbp', title: 'Tự luận: Nhân quả Điện Biên Phủ', status: 'pending', score: null,
      submittedAt: '2026-12-14T21:58:00+07:00', fileName: 'dinhbienphu.pdf', fileSize: '1.2 MB',
      content: 'Chiến thắng Điện Biên Phủ (07/05/1954) buộc Pháp ký Hiệp định Giơ-ne-vơ, chấm dứt chiến tranh ở Đông Dương và tạo tiền đề cho cuộc kháng chiến chống Mỹ đi tới đại thắng Mùa Xuân 1975.',
      feedback: ''
    },
    {
      id: 'seed-lam-son', title: 'Tự luận: Khởi nghĩa Lam Sơn', status: 'archived', score: 7.5,
      submittedAt: '2026-11-28T20:10:00+07:00', fileName: '', fileSize: '',
      content: 'Khởi nghĩa Lam Sơn (1418–1427) đi từ khởi nghĩa địa phương phát triển thành chiến tranh giải phóng dân tộc dưới sự lãnh đạo của Lê Lợi và Nguyễn Trãi.',
      feedback: 'Bài làm đạt yêu cầu; bài đã quá hạn chấm nên tự chuyển sang lưu trữ.'
    }
  ];

  window.SV1_DATA = {
    MILESTONES: MILESTONES,
    LINKS: LINKS,
    GRAPH_POS: GRAPH_POS,
    QUIZ: QUIZ,
    DASHBOARD: DASHBOARD,
    ASSIGNMENTS: ASSIGNMENTS,
    SUBMISSIONS_SEED: SUBMISSIONS_SEED,
    STATS: { milestones: 23, periods: 12, links: 9, questions: 120 }
  };
})();

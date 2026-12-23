/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/admin-dashboard.js
   [SV3] Quản trị: tổng quan hệ thống, biểu đồ, kiểm duyệt phản hồi,
         nhật ký kiểm toán
   ============================================================ */
(function () {
  'use strict';
  if (!window.SV) return;
  var api = SV.api, ui = SV.ui;
  ui.initShell();

  var root = document.getElementById('app');
  if (!root) return;

  var state = { stats: null, feedbacks: [], subjects: [], busy: false };
  var bound = false;

  function loader() {
    return Promise.all([api.stats(), api.get('feedbacks'), api.get('subjects')]).then(function (res) {
      return { stats: res[0], feedbacks: res[1], subjects: res[2] };
    });
  }
  var viewOpts = {
    errorDetail: 'ERR_ADMIN_503 — không tải được số liệu tổng quan hệ thống.',
    render: function (data) {
      state.stats = data.stats;
      state.feedbacks = data.feedbacks.slice().sort(function (a, b) {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
      state.subjects = data.subjects;
      if (!bound) { bind(); bound = true; }
      renderAll();
    }
  };
  ui.runView(root, loader, viewOpts);

  function renderAll() {
    renderUpdated();
    renderPending();
    renderKpis();
    renderLine();
    renderDonut();
    renderFeedbacks();
    renderAudit();
    renderDbMeta();
  }

  function renderUpdated() {
    var el = document.getElementById('ad-updated');
    if (el) {
      var now = new Date();
      var p = function (n) { return String(n).padStart(2, '0'); };
      el.textContent = '7 ngày gần nhất · cập nhật ' + p(now.getHours()) + ':' + p(now.getMinutes()) + ' · ' + p(now.getDate()) + '/' + p(now.getMonth() + 1) + '/' + now.getFullYear();
    }
  }

  function renderPending() {
    var el = document.getElementById('ad-pending-banner');
    if (!el) return;
    var s = state.stats;
    if (!s.pendingTeachers) {
      el.hidden = true;
      el.innerHTML = '';
      return;
    }
    el.hidden = false;
    el.innerHTML = '<b>Đang chờ phê duyệt:</b> ' + s.pendingTeachers +
      ' tài khoản giáo viên mới đăng ký đang chờ duyệt. ' +
      '<a class="bt bt-h bt-xs" href="admin-user-management.html" style="margin-left:8px">Duyệt ngay</a>';
  }

  function renderKpis() {
    var el = document.getElementById('ad-kpis');
    if (!el) return;
    var s = state.stats;
    var cards = [
      { v: s.usersTotal, l: 'Người dùng', d: s.pendingUsers ? '▲ ' + s.pendingUsers + ' đang chờ duyệt' : 'Không có hàng chờ duyệt', cls: 'hue', up: !!s.pendingUsers },
      { v: s.subjectsActive, l: 'Thời kỳ đang hiển thị', d: s.subjectsArchived + ' lưu trữ · ' + s.subjectsDisabled + ' tạm ẩn', cls: 'jade', up: false },
      { v: s.challengesPublic, l: 'Thử thách công khai', d: s.quizQuestionsTotal + ' câu hỏi mẫu', cls: 'gold', up: false },
      { v: s.submissionsTotal, l: 'Bài nộp toàn hệ', d: (s.submissionsByStatus.completed || 0) + ' hoàn thành · ' + (s.submissionsByStatus.pending || 0) + ' chờ chấm', cls: 'sky', up: false }
    ];
    el.innerHTML = cards.map(function (c) {
      return '<article class="mc ad-kpi"><div class="stat-v ' + c.cls + '">' + ui.escapeHtml(c.v) + '</div>' +
        '<div class="stat-l">' + ui.escapeHtml(c.l) + '</div>' +
        '<div class="stat-d ' + (c.up ? 'up' : '') + '" style="color:' + (c.up ? '' : 'var(--muted)') + ';font-weight:600">' + ui.escapeHtml(c.d) + '</div></article>';
    }).join('');
  }

  function renderLine() {
    var el = document.getElementById('ad-line');
    if (!el) return;
    var days = (state.stats && state.stats.activity7d) || [];
    if (!days.length) {
      el.innerHTML = '<div class="box-empty"><div class="t">Chưa có dữ liệu hoạt động</div><div class="d">Biểu đồ 7 ngày sẽ hiển thị khi có dữ liệu bài nộp và lượt học.</div></div>';
      return;
    }
    var W = 560, top = 26, base = 170, left = 30, right = 530;
    var maxVal = 1;
    days.forEach(function (d) {
      maxVal = Math.max(maxVal, Number(d.submissions) || 0, Number(d.visits) || 0);
    });
    maxVal = Math.ceil(maxVal / 10) * 10;
    if (maxVal <= 0) maxVal = 10;
    var stepX = days.length > 1 ? (right - left) / (days.length - 1) : 0;
    function yOf(v) { return base - ((Number(v) || 0) / maxVal) * (base - top); }
    function xOf(i) { return left + stepX * i; }

    var svg = '<svg viewBox="0 0 560 200" style="width:100%;height:auto" role="img" aria-label="Biểu đồ đường hoạt động 7 ngày: bài nộp và lượt học">';
    for (var g = 0; g <= 4; g++) {
      var gy = base - (base - top) * g / 4;
      svg += '<line x1="' + left + '" y1="' + gy + '" x2="' + right + '" y2="' + gy + '" stroke="var(--border)"></line>';
    }
    days.forEach(function (d, i) {
      svg += '<text x="' + xOf(i).toFixed(1) + '" y="188" text-anchor="middle" font-size="10" fill="var(--muted)">' + ui.escapeHtml(d.day || '') + '</text>';
    });

    function series(key, color, label) {
      var pts = days.map(function (d, i) { return xOf(i).toFixed(1) + ',' + yOf(d[key]).toFixed(1); }).join(' ');
      var out = '<polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></polyline>';
      days.forEach(function (d, i) {
        var x = xOf(i).toFixed(1), y = yOf(d[key]).toFixed(1);
        out += '<circle cx="' + x + '" cy="' + y + '" r="4" fill="' + color + '"></circle>' +
          '<text x="' + x + '" y="' + (y - 9) + '" text-anchor="middle" font-size="10" font-weight="700" fill="' + color + '">' + ui.escapeHtml(d[key]) + '</text>';
      });
      return out;
    }
    svg += series('submissions', 'var(--primary)', 'Bài nộp');
    svg += series('visits', 'var(--sky)', 'Lượt học');
    svg += '</svg>';
    svg += '<div class="ad-chart-legend">' +
      '<span><i style="background:var(--primary)"></i>Bài nộp</span>' +
      '<span><i style="background:var(--sky)"></i>Lượt học</span>' +
      '<span style="margin-left:auto">Đỉnh 7 ngày: ' + days.reduce(function (m, d) { return Math.max(m, Number(d.submissions) || 0); }, 0) + ' bài nộp</span>' +
      '</div>';
    el.innerHTML = svg;
  }

  function renderDonut() {
    var el = document.getElementById('ad-donut');
    if (!el) return;
    var d = (state.stats && state.stats.donut) || { students: 0, teachers: 0, admins: 0, pending: 0 };
    var segs = [
      { key: 'students', label: 'Học sinh', value: d.students, color: 'var(--primary)' },
      { key: 'teachers', label: 'Giáo viên', value: d.teachers, color: 'var(--jade)' },
      { key: 'admins', label: 'Quản trị', value: d.admins, color: 'var(--hue)' },
      { key: 'pending', label: 'Chờ duyệt', value: d.pending, color: '#D97706' }
    ];
    var total = segs.reduce(function (acc, s) { return acc + (Number(s.value) || 0); }, 0);
    var R = 52, C = 2 * Math.PI * R;
    var offset = 0;
    var circles = '';
    if (total > 0) {
      segs.forEach(function (s) {
        var v = Number(s.value) || 0;
        if (!v) return;
        var len = C * (v / total);
        circles += '<circle cx="70" cy="70" r="' + R + '" fill="none" stroke="' + s.color + '" stroke-width="22" ' +
          'stroke-dasharray="' + len.toFixed(4) + ' ' + Math.max(0, C - len).toFixed(4) + '" ' +
          'stroke-dashoffset="' + (-offset).toFixed(4) + '" transform="rotate(-90 70 70)"></circle>';
        offset += len;
      });
    } else {
      circles = '<circle cx="70" cy="70" r="' + R + '" fill="none" stroke="var(--border)" stroke-width="22"></circle>';
    }
    var legend = segs.map(function (s) {
      return '<div class="ad-role-row"><i style="background:' + s.color + '"></i>' + ui.escapeHtml(s.label) +
        '<b style="color:' + s.color + '">' + ui.escapeHtml(s.value) + '</b></div>';
    }).join('');
    el.innerHTML =
      '<svg viewBox="0 0 140 140" style="width:150px;height:150px;max-width:100%" role="img" aria-label="Biểu đồ cơ cấu vai trò: ' + total + ' người dùng">' +
      circles +
      '<text x="70" y="66" text-anchor="middle" font-size="20" font-weight="800" fill="var(--text)">' + total + '</text>' +
      '<text x="70" y="84" text-anchor="middle" font-size="9" fill="var(--muted)">người dùng</text>' +
      '</svg>' +
      '<div class="ad-role-legend">' + legend + '</div>';
  }

  function subjectBadge(subjectId) {
    var s = state.subjects.find(function (x) { return x.id === subjectId; });
    if (!s) return '<span class="bd b-mut">Chung</span>';
    var color = (typeof s.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(s.color)) ? s.color : '#7E1B2C';
    return '<span class="bd" style="background:' + color + '14;color:' + color + ';border-color:' + color + '55">' + ui.escapeHtml(s.name) + '</span>';
  }

  function renderFeedbacks() {
    var el = document.getElementById('ad-feedbacks');
    if (!el) return;
    var countEl = document.getElementById('ad-fb-count');
    var newCount = state.feedbacks.filter(function (f) { return f.status !== 'reviewed'; }).length;
    if (countEl) countEl.innerHTML = '<span class="bd ' + (newCount ? 'b-info' : 'b-mut') + '">' + newCount + ' mới / ' + state.feedbacks.length + ' tổng</span>';
    if (!state.feedbacks.length) {
      el.innerHTML = '<div class="box-empty"><div class="t">Chưa có phản hồi từ khách</div><div class="d">Phản hồi gửi từ trang “Gửi phản hồi chủ đề” sẽ xuất hiện tại đây để admin kiểm duyệt.</div></div>';
      return;
    }
    var rows = state.feedbacks.slice(0, 10).map(function (fb) {
      var isNew = fb.status !== 'reviewed';
      var content = String(fb.content || '');
      var shortContent = content.length > 200 ? content.slice(0, 200) + '…' : content;
      return '<article class="ad-feedback-item">' +
        '<div class="ad-fb-main">' +
        '<div class="ad-feedback-meta">' + subjectBadge(fb.subjectId) + ui.statusBadge(fb.status || 'new') +
        '<span>' + ui.escapeHtml(ui.formatDate(fb.createdAt, true)) + '</span><span class="mono">' + ui.escapeHtml(fb.id) + '</span></div>' +
        '<h3>' + ui.escapeHtml(fb.title || 'Phản hồi') + '</h3>' +
        '<p>' + ui.escapeHtml(shortContent) + '</p>' +
        '<div class="ad-feedback-meta" style="margin-top:4px"><span>' + ui.escapeHtml(fb.name || 'Ẩn danh') + ' · ' + ui.escapeHtml(fb.email || '') + '</span></div>' +
        '</div>' +
        '<div class="ad-actions">' +
        (isNew
          ? '<button type="button" class="bt bt-j bt-xs" data-ad-fb-review="' + ui.escapeHtml(fb.id) + '">Đánh dấu đã xem</button>'
          : '<button type="button" class="bt bt-o bt-xs" data-ad-fb-reopen="' + ui.escapeHtml(fb.id) + '">Mở lại: Mới</button>') +
        '</div>' +
        '</article>';
    }).join('');
    el.innerHTML = rows + (state.feedbacks.length > 10 ? '<p class="hintline" style="margin-top:8px">Hiển thị 10 phản hồi mới nhất / ' + state.feedbacks.length + '.</p>' : '');
  }

  function renderAudit() {
    var el = document.getElementById('ad-audit');
    if (!el) return;
    var logs = (state.stats && state.stats.auditLog) || [];
    if (!logs.length) {
      el.innerHTML = '<tr class="ad-empty-row"><td colspan="4" class="ad-empty-cell">Chưa có hoạt động nào được ghi nhận.</td></tr>';
      ui.collapseRows(el.closest('table'), { limit: 4 });
      return;
    }
    el.innerHTML = logs.slice(0, 8).map(function (row) {
      return '<tr><td data-label="Thời gian">' + ui.escapeHtml(ui.formatDate(row.time)) + ' · ' + ui.escapeHtml(ui.timeOnly(row.time)) + '</td>' +
        '<td data-label="Tác nhân"><b>' + ui.escapeHtml(row.actor) + '</b></td>' +
        '<td data-label="Hành động">' + ui.escapeHtml(row.action) + '</td>' +
        '<td data-label="Đối tượng">' + ui.escapeHtml(row.target) + '</td></tr>';
    }).join('');
    ui.collapseRows(el.closest('table'), { limit: 4 });
  }

  function renderDbMeta() {
    var el = document.getElementById('ad-db-source');
    if (el && state.stats) {
      var map = { fetch: 'db.json qua fetch', localStorage: 'LocalStorage (đã đồng bộ)', fallback: 'bản seed nhúng sẵn', network: 'db.json' };
      el.textContent = 'Mock API 200 OK · nguồn dữ liệu: ' + (map[state.stats.dbSource] || state.stats.dbSource || 'db.json') + '.';
    }
  }

  function bind() {
    var fbBox = document.getElementById('ad-feedbacks');
    if (fbBox) {
      fbBox.addEventListener('click', function (ev) {
        var reviewBtn = ev.target.closest('[data-ad-fb-review]');
        var reopenBtn = ev.target.closest('[data-ad-fb-reopen]');
        if (reviewBtn) setFeedbackStatus(reviewBtn.getAttribute('data-ad-fb-review'), 'reviewed');
        else if (reopenBtn) setFeedbackStatus(reopenBtn.getAttribute('data-ad-fb-reopen'), 'new');
      });
    }
    var resetBtn = document.getElementById('ad-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (state.busy) return;
        ui.confirmDialog({
          title: 'Đặt lại dữ liệu mẫu',
          message: 'Xóa toàn bộ thay đổi đang lưu trong LocalStorage và tải lại db.json gốc từ máy chủ? Hành động này không thể hoàn tác.',
          confirmText: 'Đặt lại dữ liệu',
          cancelText: 'Hủy'
        }).then(function (ok) {
          if (!ok) return;
          state.busy = true;
          api.reset().then(function () {
            ui.setViewState(root, 'loading');
            ui.runView(root, loader, viewOpts);
            ui.toast('Đã đặt lại dữ liệu mẫu về db.json gốc.', 'ok');
          }).catch(function () {
            ui.toast('Không đặt lại được dữ liệu.', 'err');
          }).then(function () { state.busy = false; });
        });
      });
    }
  }

  function setFeedbackStatus(id, status) {
    if (state.busy) return;
    var fb = state.feedbacks.find(function (f) { return f.id === id; });
    if (!fb) return;
    state.busy = true;
    api.patch('feedbacks', id, { status: status }).then(function (updated) {
      state.feedbacks = state.feedbacks.map(function (f) { return f.id === id ? updated : f; });
      var action = status === 'reviewed' ? 'Đánh dấu đã xem phản hồi' : 'Mở lại phản hồi';
      return api.logAudit({ actor: 'Admin', action: action, target: fb.title + ' · ' + fb.name }).then(function () {
        return api.stats();
      });
    }).then(function (stats) {
      state.stats = stats || state.stats;
      renderAll();
      ui.toast(status === 'reviewed' ? 'Đã đánh dấu phản hồi “' + fb.title + '” là đã xem.' : 'Đã mở lại phản hồi “' + fb.title + '”.', 'ok');
    }).catch(function (err) {
      ui.toast('Không cập nhật được phản hồi: ' + (err && err.message ? err.message : 'lỗi không xác định'), 'err');
    }).then(function () { state.busy = false; });
  }
})();

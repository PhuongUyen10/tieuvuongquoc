/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/student-dashboard.js
   [SV1-04] Tổng quan Học sinh: lời chào, KPI, biểu đồ quiz,
   tiếp tục học, hoạt động gần đây + tìm kiếm nhanh
   ============================================================ */
(function () {
  'use strict';

  if (!window.SV || !window.SV1 || !window.SV1_DATA) return;
  if (document.body.dataset.page !== 'student-dashboard') return;

  var api = SV.api, ui = SV.ui, DATA = window.SV1_DATA, D = DATA.DASHBOARD;
  var app = document.getElementById('app');
  var kpisEl = document.getElementById('st-kpis');
  var barsEl = document.getElementById('st-bars');
  var actBody = document.getElementById('st-activity-body');
  var actHint = document.getElementById('st-activity-hint');
  var actEmpty = document.getElementById('st-activity-empty');
  var searchInput = document.getElementById('st-top-search');

  var STATUS = {
    pending: { label: 'Đang chờ', cls: 'b-warn' },
    learning: { label: 'Đang học', cls: 'b-info' },
    completed: { label: 'Hoàn thành', cls: 'b-ok' }
  };

  function greetingFor(hour) {
    if (hour < 11) return 'Chào buổi sáng';
    if (hour < 14) return 'Chào buổi trưa';
    if (hour < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
  }

  function renderHead(user) {
    var first = String(user.name || '').trim().split(/\s+/).pop() || 'bạn';
    var el = document.getElementById('st-greeting');
    var sub = document.getElementById('st-classline');
    if (el) el.textContent = greetingFor(new Date().getHours()) + ', ' + first + ' 👋';
    if (sub) {
      var cls = user.className && user.className !== '—' ? 'Lớp ' + user.className : 'Học sinh';
      sub.textContent = cls + ' · Tiếp tục từ mốc 19 – Chiến thắng Điện Biên Phủ';
    }
  }

  function renderKpis(user) {
    var total = DATA.MILESTONES.length;
    var learned = Math.max(0, Math.min(Number(user.milestonesLearned || 0), total));
    var pct = total ? Math.round((learned / total) * 100) : 0;
    kpisEl.innerHTML = '' +
      '<article class="st-kpi">' +
        '<div class="st-kpi-v">' + learned + '/' + total + '</div>' +
        '<div class="st-kpi-l">Mốc đã học</div>' +
        '<div class="st-kpi-bar" role="img" aria-label="Đã học ' + learned + ' trên ' + total + ' mốc, đạt ' + pct + '%"><i style="width:' + pct + '%"></i></div>' +
      '</article>' +
      '<article class="st-kpi">' +
        '<div class="st-kpi-v">' + ui.escapeHtml(D.avgScore) + '</div>' +
        '<div class="st-kpi-l">Điểm quiz trung bình</div>' +
        '<div class="st-kpi-d up">▲ ' + ui.escapeHtml(D.avgDelta) + ' so với tuần trước</div>' +
      '</article>' +
      '<article class="st-kpi">' +
        '<div class="st-kpi-v gold">' + D.pendingCount + '</div>' +
        '<div class="st-kpi-l">Bài đang chờ chấm</div>' +
        '<div class="st-kpi-d warn">Đang chờ phản hồi GV</div>' +
      '</article>' +
      '<article class="st-kpi">' +
        '<div class="st-kpi-v jade">' + D.doneCount + '</div>' +
        '<div class="st-kpi-l">Bài / quiz hoàn thành</div>' +
        '<div class="st-kpi-d up">Đạt yêu cầu tuần</div>' +
      '</article>';
  }

  function renderBars() {
    var label = 'Biểu đồ cột điểm 6 quiz gần nhất (thang 10): ' + D.quizChart.map(function (q) {
      return q.label + ' ' + q.value;
    }).join('; ') + '.';
    barsEl.setAttribute('aria-label', label);
    barsEl.innerHTML = D.quizChart.map(function (q) {
      var p = Math.max(0, Math.min(1, q.value / 10));
      return '' +
        '<div class="st-col" aria-hidden="true">' +
          '<div class="st-col-track">' +
            '<span class="st-col-v">' + ui.escapeHtml(q.value) + '</span>' +
            '<i class="st-col-fill" style="--p:' + p + ';--c:' + ui.escapeHtml(q.color) + '"></i>' +
          '</div>' +
          '<span class="st-col-l">' + ui.escapeHtml(q.label) + '</span>' +
        '</div>';
    }).join('');
  }

  function renderContinue() {
    var c = D.continueCard;
    var year = document.getElementById('st-continue-year');
    var cap = document.getElementById('st-continue-cap');
    var text = document.getElementById('st-continue-text');
    var cta = document.getElementById('st-continue-cta');
    if (year) year.textContent = c.year;
    if (cap) cap.textContent = c.caption;
    if (text) text.textContent = c.text;
    if (cta) { cta.textContent = c.cta; cta.href = c.href; }
  }

  function renderActivity() {
    actBody.innerHTML = D.activity.map(function (a) {
      var st = STATUS[a.status] || { label: a.status, cls: 'b-mut' };
      var q = (a.time + ' ' + a.text + ' ' + a.score + ' ' + st.label).toLowerCase();
      return '' +
        '<tr data-q="' + ui.escapeHtml(q) + '">' +
          '<td data-label="Thời gian">' + ui.escapeHtml(a.time) + '</td>' +
          '<td data-label="Hoạt động">' + ui.escapeHtml(a.text) + '</td>' +
          '<td data-label="Kết quả">' + ui.escapeHtml(a.score) + '</td>' +
          '<td data-label="Trạng thái"><span class="bd ' + st.cls + '">' + ui.escapeHtml(st.label) + '</span></td>' +
        '</tr>';
    }).join('');
  }

  function applyFilter(keyword) {
    var kw = String(keyword || '').trim().toLowerCase();
    var rows = actBody.querySelectorAll('tr');
    var shown = 0;
    Array.prototype.forEach.call(rows, function (tr) {
      var hit = !kw || (tr.dataset.q || '').indexOf(kw) !== -1;
      tr.hidden = !hit;
      if (hit) shown += 1;
    });
    if (actHint) actHint.textContent = kw ? 'Hiển thị ' + shown + '/' + rows.length + ' hoạt động' : '';
    if (actEmpty) actEmpty.hidden = shown > 0;
  }

  if (searchInput) {
    searchInput.addEventListener('input', ui.debounce(function () { applyFilter(searchInput.value); }, 120));
  }
  window.addEventListener('st-search', function (ev) { applyFilter(ev.detail); });

  SV1.guard('student').then(function (user) {
    if (!user) return;
    SV1.initShell(user);

    ui.runView(app, function () {
      return Promise.all([api.getById('users', user.id), api.get('subjects')]).then(function (res) {
        return { user: res[0] || user, subjects: res[1] || [] };
      });
    }, {
      errorDetail: 'ERR_SYNC_502 — không đồng bộ được tiến độ và điểm quiz.',
      render: function (data) {
        renderHead(data.user);
        renderKpis(data.user);
        renderBars();
        renderContinue();
        renderActivity();
        if (searchInput && searchInput.value) applyFilter(searchInput.value);
      }
    });
  });
})();

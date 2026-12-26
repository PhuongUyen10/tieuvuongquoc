/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/teacher-dashboard.js
   [SV2-01] Dashboard Giáo viên: KPIs, class progress, quiz histogram SVG, recent activity
   ============================================================ */
(function () {
  'use strict';

  var store = null;
  var searchQuery = '';

  function renderHistogram(bins) {
    var wrap = document.getElementById('tc-hist-chart');
    if (!wrap) return;
    var maxVal = Math.max.apply(null, bins.map(function (b) { return b.count; }).concat([1]));
    var w = 540, h = 198, padL = 24, padR = 16, padT = 26, padB = 30;
    var chartW = w - padL - padR;
    var chartH = h - padT - padB;
    var slot = chartW / bins.length;
    var barW = Math.min(48, slot * 0.56);

    var colors = ['#DC2626', '#D97706', '#C8963E', '#2F6B4F', '#7E1B2C', '#5B4A8A'];
    var parts = [
      '<svg class="tc-bar-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Biểu đồ phổ điểm quiz tuần">'
    ];
    // baseline
    parts.push('<line x1="' + padL + '" y1="' + (padT + chartH) + '" x2="' + (w - padR) + '" y2="' + (padT + chartH) + '" stroke="var(--border2)" stroke-width="1"/>');

    bins.forEach(function (b, idx) {
      var bh = Math.max(4, Math.round((b.count / maxVal) * chartH));
      var x = padL + idx * slot + (slot - barW) / 2;
      var y = padT + chartH - bh;
      var col = colors[idx % colors.length];
      parts.push(
        '<g>' +
          '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh + '" rx="6" fill="' + col + '" opacity="0.9"/>' +
          '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 7).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="800" fill="var(--text)">' + b.count + '</text>' +
          '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (padT + chartH + 18) + '" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--muted)">' + SV.ui.escapeHtml(b.label) + '</text>' +
        '</g>'
      );
    });
    parts.push('</svg>');
    wrap.innerHTML = parts.join('');
  }

  function render() {
    if (!store) return;

    var totalStudents = store.classes.reduce(function (s, c) { return s + c.size; }, 0);
    var avgScore = (store.classes.reduce(function (s, c) { return s + c.avgScore; }, 0) / Math.max(1, store.classes.length)).toFixed(1);
    var pendingSubs = store.teacherSubmissions.filter(function (s) { return s.status === 'pending'; }).length;
    var activeEvents = store.events.filter(function (e) { return e.status === 'active'; }).length;

    // Banner
    var banner = document.getElementById('tc-pending-banner');
    if (pendingSubs > 0) {
      banner.className = 'box-warn';
      banner.innerHTML =
        '<div><b>Đang chờ chấm:</b> ' + pendingSubs + ' bài tự luận của học sinh đang ở trạng thái <b>Đang chờ</b> — quá hạn chấm 2 ngày sẽ nhắc nhở.</div>' +
        '<a class="bt bt-j bt-xs" href="teacher-assignment.html">Chấm ngay</a>';
    } else {
      banner.className = 'box-success';
      banner.innerHTML =
        '<div><b>Hoàn thành:</b> Tất cả bài tự luận đã được chấm xong — điểm và phản hồi đã gửi tới học sinh.</div>' +
        '<a class="bt bt-o bt-xs" href="teacher-assignment.html">Giao bài mới</a>';
    }

    // KPIs
    var kpis = [
      { v: totalStudents, l: 'Học sinh 3 lớp', cls: '' },
      { v: avgScore, l: 'Điểm trung bình khối', cls: 'jade' },
      { v: pendingSubs, l: 'Bài chờ chấm', cls: 'gold' },
      { v: activeEvents, l: 'Sự kiện đã dựng', cls: 'sky' }
    ];
    document.getElementById('tc-kpis').innerHTML = kpis.map(function (k) {
      return '<div class="mc tc-kpi-card"><div class="stat-v ' + k.cls + '">' + k.v + '</div><div class="stat-l">' + k.l + '</div></div>';
    }).join('');

    // Classes table
    document.getElementById('tc-class-tbody').innerHTML = store.classes.map(function (c) {
      return (
        '<tr>' +
          '<td data-label="Lớp"><b>' + SV.ui.escapeHtml(c.name) + '</b></td>' +
          '<td data-label="Sĩ số">' + c.size + '</td>' +
          '<td data-label="Tiến độ mốc"><div class="tc-progress-cell"><div class="bar-h"><i style="width:' + c.progress + '%"></i></div><span>' + c.progress + '%</span></div></td>' +
          '<td data-label="Điểm TB"><b>' + c.avgScore.toFixed(1) + '</b></td>' +
        '</tr>'
      );
    }).join('');

    renderHistogram(store.quizHistogram);

    // Recent activities (with quick search)
    var q = searchQuery.trim().toLowerCase();
    var acts = store.recentActivities.filter(function (a) {
      if (!q) return true;
      return (a.student + ' ' + a.className + ' ' + a.action).toLowerCase().indexOf(q) !== -1;
    });
    document.getElementById('tc-act-count').textContent = acts.length + ' hoạt động';
    document.getElementById('tc-act-tbody').innerHTML = acts.length
      ? acts.map(function (a) {
          return (
            '<tr>' +
              '<td data-label="Học sinh"><b>' + SV.ui.escapeHtml(a.student) + '</b></td>' +
              '<td data-label="Lớp"><span class="bd b-mut">' + SV.ui.escapeHtml(a.className) + '</span></td>' +
              '<td data-label="Hoạt động">' + SV.ui.escapeHtml(a.action) + '</td>' +
              '<td data-label="Lúc" class="mono">' + SV.ui.escapeHtml(a.time) + '</td>' +
            '</tr>'
          );
        }).join('')
      : '<tr><td colspan="4" class="ad-empty-cell" style="text-align:center;color:var(--muted);padding:18px">Không tìm thấy hoạt động khớp từ khóa.</td></tr>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    SV.ui.initShell();
    var app = document.getElementById('app');

    var searchEl = document.getElementById('tc-quick-search');
    if (searchEl) {
      searchEl.addEventListener('input', SV.ui.debounce(function () {
        searchQuery = searchEl.value;
        render();
      }, 160));
    }

    var resetBtn = document.getElementById('tc-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        SV.ui.confirmDialog({
          title: 'Đặt lại dữ liệu Giáo viên?',
          message: 'Khôi phục toàn bộ sự kiện, trục thời gian, liên kết nhân quả và bài chấm về dữ liệu mẫu ban đầu.',
          confirmText: 'Đặt lại'
        }).then(function (ok) {
          if (!ok) return;
          store = SV2.reset();
          render();
          SV.ui.toast('Đã khôi phục dữ liệu mẫu Giáo viên.', 'ok');
        });
      });
    }

    SV.ui.runView(app, function () {
      var apiLoad = (SV.api && SV.api.get)
        ? Promise.all([
            SV.api.get('submissions').catch(function () { return null; }),
            SV.api.get('users').catch(function () { return []; })
          ])
        : Promise.resolve([null, []]);
      return Promise.all([apiLoad, SV2.wait(200)]).then(function (res) {
        store = SV2.load();
        if (SV2.syncApiSubmissions && Array.isArray(res[0][0])) {
          SV2.syncApiSubmissions(store, res[0][0], res[0][1]);
        }
        return store;
      });
    }, {
      isEmpty: function (d) { return !d || !d.classes.length; },
      render: function () { render(); },
      errorDetail: 'ERR_DASH_503 — Không thể tải tổng quan lớp học.'
    });
  });
})();

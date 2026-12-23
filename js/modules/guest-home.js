/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/guest-home.js
   [SV1-01] Trang chủ Khách: thống kê, giai đoạn nổi bật, tìm kiếm
   ============================================================ */
(function () {
  'use strict';

  if (!window.SV || !window.SV1_DATA) return;
  var api = SV.api, ui = SV.ui;
  var DATA = window.SV1_DATA;

  var page = document.body.dataset.page;
  if (page !== 'guest-home') return;

  var app = document.getElementById('app');
  var statsEl = document.getElementById('st-stats');
  var featuredEl = document.getElementById('st-featured');
  var emptyEl = document.getElementById('st-search-empty');
  var searchInput = document.getElementById('st-search');
  var searchForm = document.getElementById('st-search-form');

  ui.initShell();

  function milestonesOf(subjectId) {
    return DATA.MILESTONES.filter(function (m) { return m.subjectId === subjectId; });
  }

  function renderStats(periods) {
    var items = [
      { v: DATA.MILESTONES.length, l: 'Mốc sự kiện công khai' },
      { v: periods, l: 'Thời kỳ / giai đoạn' },
      { v: DATA.LINKS.length, l: 'Quan hệ nhân – quả' },
      { v: DATA.STATS.questions, l: 'Câu hỏi trắc nghiệm' }
    ];
    statsEl.innerHTML = items.map(function (it) {
      return '<div class="st-stat"><b>' + ui.escapeHtml(it.v) + '</b><span>' + ui.escapeHtml(it.l) + '</span></div>';
    }).join('');
  }

  function renderFeatured(subjects) {
    featuredEl.innerHTML = subjects.map(function (s) {
      var ms = milestonesOf(s.id);
      var range;
      if (ms.length > 1) range = ms[0].yearLabel + '–' + ms[ms.length - 1].yearLabel;
      else if (ms.length === 1) range = ms[0].yearLabel + '–' + ms[0].yearLabel;
      else range = s.startYear + '–' + s.endYear;
      var q = (s.name + ' ' + (s.description || '') + ' ' + s.code + ' ' + range).toLowerCase();
      return '' +
        '<article class="st-period-card" style="--pc:' + ui.escapeHtml(s.color) + '" data-q="' + ui.escapeHtml(q) + '">' +
          '<div class="st-period-head">' +
            '<h3>' + ui.escapeHtml(s.name) + '</h3>' +
            '<span class="st-period-badge">' + ms.length + ' mốc</span>' +
          '</div>' +
          '<div class="st-period-visual"><span>' + ui.escapeHtml(range) + '</span></div>' +
          '<p>' + ui.escapeHtml(s.description || '') + '</p>' +
          '<a class="bt bt-o bt-sm" href="visitor-challenge-preview.html?subject=' + encodeURIComponent(s.id) + '">Xem thử thời kỳ</a>' +
        '</article>';
    }).join('');
  }

  function applyFilter(keyword) {
    var kw = String(keyword || '').trim().toLowerCase();
    var cards = featuredEl.querySelectorAll('.st-period-card');
    var shown = 0;
    Array.prototype.forEach.call(cards, function (card) {
      var hit = !kw || (card.dataset.q || '').indexOf(kw) !== -1;
      card.hidden = !hit;
      if (hit) shown += 1;
    });
    if (emptyEl) emptyEl.hidden = !(kw && shown === 0);
  }

  if (searchInput) {
    searchInput.addEventListener('input', ui.debounce(function () { applyFilter(searchInput.value); }, 120));
  }
  if (searchForm) {
    searchForm.addEventListener('submit', function (ev) { ev.preventDefault(); applyFilter(searchInput.value); });
  }

  ui.runView(app, function () {
    return api.get('subjects');
  }, {
    errorDetail: 'ERR_CONTENT_502 — không tải được danh sách giai đoạn công khai.',
    isEmpty: function (subjects) {
      return !subjects.filter(function (s) { return s.status === 'active' && s.featured; }).length;
    },
    render: function (subjects) {
      var active = subjects.filter(function (s) { return s.status === 'active'; });
      var featured = active.filter(function (s) { return s.featured; })
        .sort(function (a, b) { return a.startYear - b.startYear; });
      renderStats(active.length);
      renderFeatured(featured);
      if (searchInput && searchInput.value) applyFilter(searchInput.value);
    }
  });
})();

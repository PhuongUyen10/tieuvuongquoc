/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/student-timeline.js
   [SV1-05] Trục thời gian tương tác: lọc thời kỳ, tìm kiếm,
   track 23 mốc, thẻ chi tiết + liên kết nhân quả của mốc
   ============================================================ */
(function () {
  'use strict';

  if (!window.SV || !window.SV1 || !window.SV1_DATA) return;
  if (document.body.dataset.page !== 'student-timeline') return;

  var ui = SV.ui, DATA = window.SV1_DATA;
  var MILESTONES = DATA.MILESTONES, LINKS = DATA.LINKS;
  var byN = {};
  MILESTONES.forEach(function (m) { byN[m.n] = m; });

  var app = document.getElementById('app');
  var chipsEl = document.getElementById('st-era-chips');
  var trackEl = document.getElementById('st-track-list');
  var layoutEl = document.getElementById('st-tl-layout');
  var cardEl = document.getElementById('st-tl-card');
  var causeBody = document.getElementById('st-cause-body');
  var causeLink = document.getElementById('st-cause-link');
  var emptyEl = document.getElementById('st-tl-empty');
  var pageSearch = document.getElementById('st-tl-search');
  var searchForm = document.getElementById('st-tl-search-form');
  var topSearch = document.getElementById('st-top-search');
  var prevBtn = document.getElementById('st-prev');
  var nextBtn = document.getElementById('st-next');

  var subjects = {};
  var eraList = [];
  var state = { era: 'all', query: '', current: null, booted: false };
  var cardN = null;

  function esc(v) { return ui.escapeHtml(v); }

  function norm(str) {
    return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }

  function subjectOf(m) { return subjects[m.subjectId] || null; }

  function matchQuery(m) {
    var q = norm(state.query).trim();
    if (!q) return true;
    var subj = subjectOf(m);
    var hay = norm([
      m.yearLabel, m.badge, m.title, m.desc, subj ? subj.name : ''
    ].concat((m.highlights || []).map(function (h) { return h.l + ' ' + h.v; })).join(' '));
    return q.split(/\s+/).every(function (tok) { return hay.indexOf(tok) !== -1; });
  }

  function visible() {
    return MILESTONES.filter(function (m) {
      return (state.era === 'all' || m.subjectId === state.era) && matchQuery(m);
    });
  }

  function idxIn(list) {
    for (var i = 0; i < list.length; i += 1) { if (list[i].n === state.current) return i; }
    return -1;
  }

  function renderChips() {
    var html = '<button type="button" class="era-chip' + (state.era === 'all' ? ' on' : '') +
      '" data-era="all" aria-pressed="' + (state.era === 'all') + '">Tất cả (' + MILESTONES.length + ')</button>';
    eraList.forEach(function (e) {
      var on = state.era === e.id;
      html += '<button type="button" class="era-chip' + (on ? ' on' : '') + '" data-era="' + esc(e.id) +
        '" aria-pressed="' + on + '">' + esc(e.name) + ' (' + e.count + ')</button>';
    });
    chipsEl.innerHTML = html;
  }

  function syncChips() {
    Array.prototype.forEach.call(chipsEl.querySelectorAll('.era-chip'), function (chip) {
      var on = chip.dataset.era === state.era;
      chip.classList.toggle('on', on);
      chip.setAttribute('aria-pressed', String(on));
    });
  }

  function renderTrack() {
    trackEl.innerHTML = MILESTONES.map(function (m) {
      var subj = subjectOf(m);
      var color = subj ? subj.color : '#7E1B2C';
      return '<li><button type="button" class="st-dot" data-n="' + m.n + '" style="--c:' + esc(color) +
        '" aria-label="Mốc ' + m.n + ': ' + esc(m.title) + ' (' + esc(m.yearLabel) + ')" aria-pressed="false">' +
        '<i></i><span>' + esc(m.yearLabel) + '</span></button></li>';
    }).join('');
  }

  function pointHtml(h) {
    var parts = String(h.l || '').split(' · ');
    var label = parts[0];
    var key = parts.slice(1).join(' · ');
    var val = key ? key + ': ' + h.v : h.v;
    return '<div class="st-tl-point"><span>' + esc(label) + '</span><b>' + esc(val) + '</b></div>';
  }

  function renderCard(m) {
    var subj = subjectOf(m);
    var html = '' +
      '<div class="st-tl-card-head">' +
        '<span class="st-tl-badge">' + esc(m.badge) + '</span>' +
        (subj ? '<span class="st-tl-era">' + esc(subj.name) + '</span>' : '') +
      '</div>' +
      '<h2 class="st-tl-name">' + esc(m.title) + '</h2>' +
      '<div class="st-tl-visual">' +
        (m.img ? '<img src="' + esc(m.img) + '" alt="' + esc(m.imgAlt || m.title) + '" loading="lazy">' : '') +
        '<b>' + esc(m.yearLabel) + '</b>' +
        '<span>Khung tư liệu / minh họa mốc ' + m.n + '</span>' +
      '</div>' +
      '<p class="st-tl-desc">' + esc(m.desc) + '</p>' +
      '<div class="st-tl-points">' + (m.highlights || []).map(pointHtml).join('') + '</div>';
    cardEl.innerHTML = html;
  }

  function renderCause(m) {
    var outs = LINKS.filter(function (l) { return l.from === m.n; });
    var html = outs.map(function (l) {
      var target = byN[l.to];
      if (!target) return '';
      var isDirect = l.type === 'direct';
      return '<div class="st-cause-box' + (isDirect ? '' : ' ind') + '">' +
        '<div class="st-cause-tag">→ DẪN TỚI · ' + (isDirect ? 'TRỰC TIẾP' : 'GIÁN TIẾP') + '</div>' +
        '<b>' + esc(target.title) + '</b>' +
        '<p>' + esc(l.desc) + '</p>' +
      '</div>';
    }).join('');
    if (!html) {
      html = '<div class="st-cause-box ind">' +
        '<div class="st-cause-tag">→ DẪN TỚI</div>' +
        '<b>Chưa có liên kết nhân quả</b>' +
        '<p>Mốc này chưa có quan hệ nhân – quả nào được kiểm duyệt.</p>' +
      '</div>';
    }
    causeBody.innerHTML = html;
    causeLink.href = 'student-causality.html?m=' + m.n;
  }

  function syncUrl() {
    try {
      var u = new URL(location.href);
      u.searchParams.set('m', String(state.current));
      if (state.era && state.era !== 'all') u.searchParams.set('era', state.era);
      else u.searchParams.delete('era');
      var q = String(state.query || '').trim();
      if (q) u.searchParams.set('q', q);
      else u.searchParams.delete('q');
      history.replaceState(null, '', u.toString());
    } catch (e) { /* ignore */ }
  }

  function syncTrack() {
    var list = visible();
    var visSet = {};
    list.forEach(function (m) { visSet[m.n] = true; });
    Array.prototype.forEach.call(trackEl.querySelectorAll('.st-dot'), function (dot) {
      var n = parseInt(dot.dataset.n, 10);
      var vis = !!visSet[n];
      var on = n === state.current;
      dot.classList.toggle('off', !vis);
      dot.classList.toggle('on', on);
      dot.disabled = !vis;
      dot.setAttribute('aria-pressed', String(on));
    });
  }

  function updateNav() {
    var list = visible();
    var i = idxIn(list);
    prevBtn.disabled = i <= 0;
    nextBtn.disabled = i === -1 || i >= list.length - 1;
  }

  function refresh(selectFirstIfHidden) {
    var list = visible();
    var visSet = {};
    list.forEach(function (m) { visSet[m.n] = true; });

    if (selectFirstIfHidden && list.length && !visSet[state.current]) {
      state.current = list[0].n;
    }

    syncTrack();

    if (!list.length) {
      layoutEl.hidden = true;
      emptyEl.hidden = false;
      prevBtn.disabled = true;
      nextBtn.disabled = true;
      syncUrl();
      return;
    }

    emptyEl.hidden = true;
    layoutEl.hidden = false;

    if (cardN !== state.current && byN[state.current]) {
      cardN = state.current;
      renderCard(byN[state.current]);
      renderCause(byN[state.current]);
    }
    syncUrl();
    updateNav();
  }

  function select(n) {
    if (!byN[n]) return;
    state.current = n;
    refresh(false);
  }

  function step(delta) {
    var list = visible();
    var i = idxIn(list);
    var next = list[i + delta];
    if (!next) return;
    select(next.n);
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.innerWidth <= 900 && cardEl.scrollIntoView) {
      cardEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    }
  }

  /* --- Sự kiện (gắn 1 lần duy nhất) --- */
  chipsEl.addEventListener('click', function (ev) {
    var chip = ev.target.closest('.era-chip');
    if (!chip) return;
    state.era = chip.dataset.era;
    syncChips();
    refresh(true);
  });

  trackEl.addEventListener('click', function (ev) {
    var dot = ev.target.closest('.st-dot');
    if (!dot || dot.disabled) return;
    select(parseInt(dot.dataset.n, 10));
  });

  var onSearch = ui.debounce(function (value) {
    state.query = value;
    refresh(true);
  }, 120);

  if (searchForm) {
    searchForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      state.query = pageSearch.value;
      refresh(true);
    });
  }
  if (pageSearch) {
    pageSearch.addEventListener('input', function () {
      if (topSearch && topSearch.value !== pageSearch.value) topSearch.value = pageSearch.value;
      onSearch(pageSearch.value);
    });
  }
  if (topSearch) {
    topSearch.addEventListener('input', function () {
      if (pageSearch.value !== topSearch.value) pageSearch.value = topSearch.value;
      onSearch(topSearch.value);
    });
  }

  prevBtn.addEventListener('click', function () { step(-1); });
  nextBtn.addEventListener('click', function () { step(1); });

  SV1.guard('student').then(function (user) {
    if (!user) return;
    SV1.initShell(user);

    ui.runView(app, function () {
      return SV.api.get('subjects').then(function (list) { return { subjects: list || [] }; });
    }, {
      errorDetail: 'ERR_TRACK_502 — không tải được trục thời gian và bộ lọc thời kỳ.',
      isEmpty: function () { return MILESTONES.length === 0; },
      render: function (data) {
        var counts = {};
        MILESTONES.forEach(function (m) { counts[m.subjectId] = (counts[m.subjectId] || 0) + 1; });
        subjects = {};
        eraList = [];
        (data.subjects || []).forEach(function (s) {
          if (s.status !== 'active' || !counts[s.id]) return;
          subjects[s.id] = { name: s.name, color: s.color };
          eraList.push({ id: s.id, name: s.name, color: s.color, count: counts[s.id] });
        });

        if (!state.booted) {
          state.booted = true;
          var params = new URLSearchParams(location.search);
          var q = params.get('q') || '';
          if (q) {
            state.query = q;
            if (pageSearch) pageSearch.value = q;
            if (topSearch) topSearch.value = q;
          }
          var eraParam = params.get('era') || 'all';
          state.era = eraList.some(function (e) { return e.id === eraParam; }) ? eraParam : 'all';
          var mParam = parseInt(params.get('m'), 10);
          state.current = byN[mParam] ? mParam : 19;
        }

        renderChips();
        renderTrack();
        refresh(true);
      }
    });
  });
})();

/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/student-causality.js
   [SV1-06] Sơ đồ nhân quả tương tác: vẽ SVG 18 mốc / 9 liên kết,
   chọn mốc / mũi tên, bảng cơ chế tác động, thu phóng
   ============================================================ */
(function () {
  'use strict';

  if (!window.SV || !window.SV1 || !window.SV1_DATA) return;
  if (document.body.dataset.page !== 'student-causality') return;

  var ui = SV.ui, DATA = window.SV1_DATA;
  var MILESTONES = DATA.MILESTONES, LINKS = DATA.LINKS, POS = DATA.GRAPH_POS;
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var byN = {};
  MILESTONES.forEach(function (m) { byN[m.n] = m; });

  var app = document.getElementById('app');
  var svg = document.getElementById('st-graph-svg');
  var canvas = document.getElementById('st-graph-canvas');
  var panel = document.getElementById('st-cs-panel');
  var zoomOut = document.getElementById('st-zoom-out');
  var zoomIn = document.getElementById('st-zoom-in');
  var zoomFit = document.getElementById('st-zoom-fit');

  var GRAPH_NODES = MILESTONES.filter(function (m) { return !!POS[m.n]; }).map(function (m) { return m.n; });
  var GRAPH_LINKS = LINKS.filter(function (l) { return !!POS[l.from] && !!POS[l.to]; });

  var subjects = {};
  var state = { current: 8, zoom: 1, booted: false };
  var ZOOM_STEP = 1.25, ZOOM_MAX = 2.2;

  function esc(v) { return ui.escapeHtml(v); }
  function pad2(n) { return String(n).padStart(2, '0'); }

  function subjectOf(n) {
    var m = byN[n];
    return m && subjects[m.subjectId] ? subjects[m.subjectId] : null;
  }
  function colorOf(n) {
    var s = subjectOf(n);
    return s ? s.color : '#7E1B2C';
  }

  /* --- Hình học cạnh cong --- */
  function edgeGeometry(a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1];
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var x1 = a[0] + ux * 19, y1 = a[1] + uy * 19;
    var x2 = b[0] - ux * 23, y2 = b[1] - uy * 23;
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    var nx = -uy, ny = ux;
    if (ny > 0) { nx = -nx; ny = -ny; }
    var k = Math.min(66, Math.max(26, len * 0.36));
    var cx = mx + nx * k, cy = my + ny * k;
    return 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1);
  }

  function drawGraph() {
    var html = '';
    html += '<defs>' +
      '<marker id="st-arr-direct" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">' +
        '<path d="M0 0 L10 5 L0 10 z" fill="#7E1B2C"/></marker>' +
      '<marker id="st-arr-indirect" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">' +
        '<path d="M0 0 L10 5 L0 10 z" fill="#C8963E"/></marker>' +
      '</defs>';

    html += '<g class="st-edges">';
    GRAPH_LINKS.forEach(function (l) {
      var from = byN[l.from], to = byN[l.to];
      if (!from || !to) return;
      var d = edgeGeometry(POS[l.from], POS[l.to]);
      var isDirect = l.type === 'direct';
      html += '<g class="st-gedge ' + (isDirect ? 'direct' : 'indirect') + '" data-from="' + l.from + '" data-to="' + l.to + '"' +
        ' tabindex="0" role="button" aria-label="Liên kết ' + (isDirect ? 'trực tiếp' : 'gián tiếp') + ': ' + esc(from.title) + ' dẫn tới ' + esc(to.title) + '">' +
        '<path class="st-ghit" d="' + d + '" fill="none" stroke="transparent" stroke-width="14" pointer-events="stroke"/>' +
        '<path class="st-gline" d="' + d + '" marker-end="url(#st-arr-' + (isDirect ? 'direct' : 'indirect') + ')"/>' +
        '</g>';
    });
    html += '</g>';

    html += '<g class="st-nodes">';
    GRAPH_NODES.forEach(function (n) {
      var m = byN[n], p = POS[n];
      var color = colorOf(n);
      var label = 'Mốc ' + n + ': ' + m.title + ' (' + m.yearLabel + ')';
      html += '<g class="st-gnode" data-n="' + n + '" tabindex="0" role="button" aria-label="' + esc(label) + '">' +
        '<circle class="st-gring" cx="' + p[0] + '" cy="' + p[1] + '" r="21"/>' +
        '<circle class="st-gball" cx="' + p[0] + '" cy="' + p[1] + '" r="15" fill="' + esc(color) + '"/>' +
        '<text x="' + p[0] + '" y="' + (p[1] + 4) + '">' + n + '</text>' +
        '<text class="st-gyear" x="' + p[0] + '" y="' + (p[1] + 36) + '">' + esc(m.yearLabel) + '</text>' +
        '</g>';
    });
    html += '</g>';

    svg.innerHTML = html;
  }

  /* --- Bảng mốc đang chọn --- */
  function renderPanel(n) {
    var m = byN[n];
    if (!m) return;
    var subj = subjectOf(n);
    var outs = LINKS.filter(function (l) { return l.from === n; });
    var boxes = outs.map(function (l) {
      var target = byN[l.to];
      if (!target) return '';
      var isDirect = l.type === 'direct';
      return '<div class="st-cs-box' + (isDirect ? '' : ' ind') + '">' +
        '<div class="st-cs-tag">→ KẾT QUẢ · ' + (isDirect ? 'TRỰC TIẾP' : 'GIÁN TIẾP') + '</div>' +
        '<b>' + esc(target.title) + '</b>' +
        '<p>' + esc(l.desc) + '</p>' +
      '</div>';
    }).join('');

    if (!boxes) {
      boxes = '<div class="st-cs-box none">' +
        '<div class="st-cs-tag">→ KẾT QUẢ</div>' +
        '<b>Chưa có liên kết nhân quả</b>' +
        '<p>Mốc này chưa dẫn tới mốc nào được kiểm duyệt trên sơ đồ.</p>' +
      '</div>';
    }

    panel.innerHTML = '' +
      '<div class="st-cs-panel-head">' +
        '<span class="st-cs-milestone">Mốc ' + pad2(n) + '</span>' +
        (subj ? '<span class="st-cs-era" style="--c:' + esc(subj.color) + '">' + esc(subj.name) + '</span>' : '') +
      '</div>' +
      '<h2 class="st-cs-name">' + esc(m.title) + '</h2>' +
      '<p class="st-cs-desc">' + esc(m.desc) + '</p>' +
      '<div class="st-cs-links-title">Liên kết (' + outs.length + ')</div>' +
      '<div class="st-cs-links">' + boxes + '</div>' +
      '<a class="bt bt-o bt-sm st-cs-tl-link" href="student-timeline.html?m=' + n + '">Xem mốc ' + pad2(n) + ' trên trục thời gian →</a>';
  }

  function syncGraph() {
    var nodes = svg.querySelectorAll('.st-gnode');
    Array.prototype.forEach.call(nodes, function (g) {
      var on = parseInt(g.dataset.n, 10) === state.current;
      g.classList.toggle('on', on);
      g.setAttribute('aria-pressed', String(on));
    });
  }

  function syncUrl() {
    try {
      var u = new URL(location.href);
      u.searchParams.set('m', String(state.current));
      history.replaceState(null, '', u.toString());
    } catch (e) { /* ignore */ }
  }

  function select(n) {
    if (!byN[n] || !POS[n]) return;
    state.current = n;
    var edges = svg.querySelectorAll('.st-gedge');
    Array.prototype.forEach.call(edges, function (g) {
      g.classList.toggle('hl', parseInt(g.dataset.from, 10) === n);
    });
    syncGraph();
    renderPanel(n);
    syncUrl();
  }

  /* --- Thu phóng --- */
  function applyZoom() {
    svg.style.width = (state.zoom * 100) + '%';
    zoomOut.disabled = state.zoom <= 1.001;
    zoomIn.disabled = state.zoom >= ZOOM_MAX - 0.001;
  }
  function setZoom(next) {
    state.zoom = Math.max(1, Math.min(ZOOM_MAX, next));
    applyZoom();
  }

  zoomIn.addEventListener('click', function () { setZoom(state.zoom * ZOOM_STEP); });
  zoomOut.addEventListener('click', function () { setZoom(state.zoom / ZOOM_STEP); });
  zoomFit.addEventListener('click', function () {
    state.zoom = 1;
    applyZoom();
    canvas.scrollLeft = 0;
    canvas.scrollTop = 0;
  });

  /* --- Sự kiện đồ thị --- */
  function activate(target) {
    var node = target.closest('.st-gnode');
    if (node) { select(parseInt(node.dataset.n, 10)); return; }
    var edge = target.closest('.st-gedge');
    if (edge) { select(parseInt(edge.dataset.from, 10)); }
  }

  svg.addEventListener('click', function (ev) { activate(ev.target); });
  svg.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    var el = ev.target.closest('.st-gnode, .st-gedge');
    if (!el) return;
    ev.preventDefault();
    activate(el);
  });

  SV1.guard('student').then(function (user) {
    if (!user) return;
    SV1.initShell(user);

    ui.runView(app, function () {
      return SV.api.get('subjects').then(function (list) { return { subjects: list || [] }; });
    }, {
      errorDetail: 'ERR_GRAPH_502 — không dựng được sơ đồ nhân quả và bảng mốc.',
      isEmpty: function () { return GRAPH_NODES.length === 0 || GRAPH_LINKS.length === 0; },
      render: function (data) {
        subjects = {};
        (data.subjects || []).forEach(function (s) {
          if (s.status === 'active') subjects[s.id] = { name: s.name, color: s.color };
        });

        drawGraph();

        if (!state.booted) {
          state.booted = true;
          var mParam = parseInt(new URLSearchParams(location.search).get('m'), 10);
          state.current = (mParam && POS[mParam]) ? mParam : 8;
        }

        applyZoom();
        select(state.current);
      }
    });
  });
})();

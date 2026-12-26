/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/teacher-causality.js
   [SV2-05] Dựng sơ đồ nhân – quả: interactive SVG graph, node-pick, validation, archive/restore
   ============================================================ */
(function () {
  'use strict';

  var store = null;
  var periods = [];
  var pickStep = 'from'; // 'from' | 'to'

  function periodColor(periodId) {
    var p = periods.find(function (x) { return x.id === periodId; });
    return (p && p.color) ? p.color : '#7E1B2C';
  }

  function eventById(id) {
    return store.events.find(function (e) { return e.id === id; });
  }

  function graphEvents() {
    return store.events.filter(function (e) { return e.status === 'active'; });
  }

  function computePositions(evs) {
    // 4 clean rows of 6 nodes across 720x440 SVG canvas
    var cols = 6;
    var startX = 64, gapX = 118, startY = 66, gapY = 104;
    var map = {};
    evs.forEach(function (e, i) {
      var row = Math.floor(i / cols);
      var col = i % cols;
      map[e.id] = {
        x: startX + col * gapX + (row % 2 === 1 ? 26 : 0),
        y: startY + row * gapY,
        event: e
      };
    });
    return map;
  }

  function renderGraph() {
    var box = document.getElementById('cs-graph-box');
    var evs = graphEvents();
    var pos = computePositions(evs);
    var fromVal = document.getElementById('cs-from').value;
    var toVal = document.getElementById('cs-to').value;
    var activeLinks = store.causalityLinks.filter(function (l) { return l.status === 'active'; });

    var svgW = 760, svgH = 460;
    var out = [
      '<svg class="tc-graph-svg" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" aria-label="Sơ đồ nhân quả lịch sử">',
      '<defs>' +
        '<marker id="arrow-direct" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#7E1B2C"/></marker>' +
        '<marker id="arrow-pre" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#5B4A8A"/></marker>' +
      '</defs>'
    ];

    // Draw edges first
    activeLinks.forEach(function (l) {
      var a = pos[l.fromId], b = pos[l.toId];
      if (!a || !b) return;
      var dx = b.x - a.x, dy = b.y - a.y;
      var dist = Math.hypot(dx, dy) || 1;
      var r = 24;
      var x1 = a.x + (dx / dist) * r;
      var y1 = a.y + (dy / dist) * r;
      var x2 = b.x - (dx / dist) * (r + 5);
      var y2 = b.y - (dy / dist) * (r + 5);
      var mx = (x1 + x2) / 2 - (dy / dist) * 18;
      var my = (y1 + y2) / 2 + (dx / dist) * 18;
      var isDirect = l.type === 'Tác động trực tiếp';
      var stroke = isDirect ? '#7E1B2C' : '#5B4A8A';
      var marker = isDirect ? 'url(#arrow-direct)' : 'url(#arrow-pre)';
      var dash = isDirect ? '' : ' stroke-dasharray="5 4"';
      out.push(
        '<path class="tc-graph-edge" data-edge="' + l.id + '" d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Q ' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" fill="none" stroke="' + stroke + '" stroke-width="2.2"' + dash + ' marker-end="' + marker + '"/>'
      );
    });

    // Draw nodes
    evs.forEach(function (e) {
      var p = pos[e.id];
      var col = periodColor(e.periodId);
      var cls = 'tc-graph-node' + (e.id === fromVal ? ' is-cause' : '') + (e.id === toVal ? ' is-effect' : '');
      out.push(
        '<g class="' + cls + '" data-node="' + e.id + '" tabindex="0" role="button" aria-label="Sự kiện ' + SV.ui.escapeHtml(e.code + ' ' + e.name) + '">' +
          '<title>' + SV.ui.escapeHtml(e.code + ' · ' + e.name + ' (' + SV2.formatYear(e.startYear) + ')') + '</title>' +
          '<circle cx="' + p.x + '" cy="' + p.y + '" r="21" fill="' + col + '" stroke="#FFFDF8" stroke-width="2.5"/>' +
          '<text x="' + p.x + '" y="' + (p.y + 4) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#FFFFFF">' + SV.ui.escapeHtml(e.code) + '</text>' +
          '<text x="' + p.x + '" y="' + (p.y + 34) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--muted)">' + SV.ui.escapeHtml(String(e.startYear)) + '</text>' +
        '</g>'
      );
    });

    out.push('</svg>');
    box.innerHTML = out.join('');
  }

  function renderList() {
    var showArch = document.getElementById('cs-show-arch').checked;
    var activeLinks = store.causalityLinks.filter(function (l) { return l.status === 'active'; });
    var visible = store.causalityLinks.filter(function (l) { return showArch || l.status === 'active'; });

    document.getElementById('cs-count-badge').textContent = activeLinks.length + ' liên kết';
    var listEl = document.getElementById('cs-list');
    if (!visible.length) {
      listEl.innerHTML = '<div class="box-empty"><div class="t">Chưa có liên kết nào</div><div class="d">Hãy chọn Nguyên nhân &amp; Kết quả ở biểu mẫu phía trên.</div></div>';
      return;
    }

    listEl.innerHTML = visible.map(function (l) {
      var a = eventById(l.fromId);
      var b = eventById(l.toId);
      var code = (a ? a.code : l.fromId) + '→' + (b ? b.code : l.toId);
      var title = a ? a.name : l.reason;
      var isArch = l.status === 'archived';
      var btn = isArch
        ? '<button type="button" class="bt bt-j bt-xs" data-restore="' + l.id + '">Khôi phục</button>'
        : '<button type="button" class="bt bt-o bt-xs" data-archive="' + l.id + '" title="Lưu trữ liên kết" aria-label="Lưu trữ liên kết">✕</button>';
      return (
        '<div class="tc-link-row' + (isArch ? ' arch' : '') + '">' +
          '<span class="tc-link-code">' + SV.ui.escapeHtml(code) + '</span>' +
          '<span class="tc-link-desc" title="' + SV.ui.escapeHtml(l.reason) + '">' + SV.ui.escapeHtml(title) + '</span>' +
          (isArch ? '<span class="bd b-arch">Lưu trữ</span>' : '') +
          btn +
        '</div>'
      );
    }).join('');
  }

  function populateSelects() {
    var evs = graphEvents();
    var opts = evs.map(function (e) {
      return '<option value="' + e.id + '">' + SV.ui.escapeHtml(e.code + ' · ' + e.name + ' (' + SV2.formatYear(e.startYear) + ')') + '</option>';
    }).join('');
    document.getElementById('cs-from').innerHTML = '<option value="">-- Chọn nguyên nhân --</option>' + opts;
    document.getElementById('cs-to').innerHTML = '<option value="">-- Chọn kết quả --</option>' + opts;
  }

  function updateValidationUI() {
    var fromVal = document.getElementById('cs-from').value;
    var toVal = document.getElementById('cs-to').value;
    var reason = document.getElementById('cs-reason').value.trim();
    var cnt = document.getElementById('cs-char-count');
    cnt.textContent = reason.length + ' / 20 ký tự';
    cnt.className = 'vs-char-count' + (reason.length >= 20 ? '' : ' warn');

    var same = fromVal && toVal && fromVal === toVal;
    document.getElementById('cs-submit-btn').disabled = !!same;
    renderGraph();
  }

  document.addEventListener('DOMContentLoaded', function () {
    SV.ui.initShell();
    var app = document.getElementById('app');

    document.getElementById('cs-from').addEventListener('change', updateValidationUI);
    document.getElementById('cs-to').addEventListener('change', updateValidationUI);
    document.getElementById('cs-reason').addEventListener('input', updateValidationUI);
    document.getElementById('cs-show-arch').addEventListener('change', renderList);

    // Click node or edge in SVG
    document.getElementById('cs-graph-box').addEventListener('click', function (ev) {
      var edge = ev.target.closest('[data-edge]');
      if (edge) {
        var link = store.causalityLinks.find(function (l) { return l.id === edge.dataset.edge; });
        if (link) {
          var a = eventById(link.fromId), b = eventById(link.toId);
          var det = document.getElementById('cs-edge-detail');
          det.hidden = false;
          det.innerHTML = '<b>' + SV.ui.escapeHtml((a ? a.name : '') + ' → ' + (b ? b.name : '')) + '</b> (' + SV.ui.escapeHtml(link.type) + ')<br>' + SV.ui.escapeHtml(link.reason);
        }
        return;
      }
      var node = ev.target.closest('[data-node]');
      if (!node) return;
      var id = node.dataset.node;
      var hint = document.getElementById('cs-pick-hint');
      if (pickStep === 'from') {
        document.getElementById('cs-from').value = id;
        pickStep = 'to';
        hint.textContent = 'Đã chọn Nguyên nhân · bấm nút tiếp theo để chọn Kết quả';
      } else {
        document.getElementById('cs-to').value = id;
        pickStep = 'from';
        hint.textContent = 'Đã chọn cặp Nguyên nhân → Kết quả · nhập giải thích ≥ 20 ký tự';
      }
      updateValidationUI();
    });

    document.getElementById('cs-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var fromId = document.getElementById('cs-from').value;
      var toId = document.getElementById('cs-to').value;
      var type = document.getElementById('cs-type').value;
      var reason = document.getElementById('cs-reason').value.trim();

      var dup = store.causalityLinks.some(function (l) {
        return l.status === 'active' && l.fromId === fromId && l.toId === toId;
      });
      var okFrom = !!fromId;
      var okTo = !!toId && toId !== fromId && !dup;
      var okReason = reason.length >= 20;

      document.getElementById('cs-f-from').classList.toggle('bad', !okFrom);
      document.getElementById('cs-f-to').classList.toggle('bad', !okTo);
      document.getElementById('cs-f-reason').classList.toggle('bad', !okReason);

      if (!okFrom || !okTo || !okReason) {
        SV.ui.toast(dup ? 'Liên kết này đã tồn tại trên sơ đồ.' : 'Kiểm tra lại Nguyên nhân, Kết quả và giải thích ≥ 20 ký tự.', 'err');
        return;
      }

      var fromEv = store.events.find(function (e) { return e.id === fromId; });
      var toEv = store.events.find(function (e) { return e.id === toId; });
      var linkDesc = (fromEv ? fromEv.name : fromId) + ' → ' + (toEv ? toEv.name : toId);
      store.causalityLinks.push({
        id: 'cl' + Date.now(),
        fromId: fromId,
        toId: toId,
        type: type,
        reason: reason,
        status: 'active'
      });
      if (Array.isArray(store.notifications)) {
        store.notifications.unshift({
          id: 'n' + Date.now(),
          cat: 'causality',
          icon: '🔗',
          title: 'GV thêm liên kết nhân quả mới',
          desc: linkDesc + ' (' + type + ').',
          time: 'vừa xong',
          read: false
        });
      }
      SV2.save(store);
      if (SV.api.logAudit) {
        SV.api.logAudit({
          actor: 'GV Hoàng Thị Hoa',
          action: 'Thêm liên kết nhân quả',
          target: linkDesc
        }).catch(function () { /* ignore */ });
      }
      document.getElementById('cs-form').reset();
      pickStep = 'from';
      updateValidationUI();
      renderList();
      SV.ui.toast('Thành công: Liên kết nhân quả đã tạo và hiển thị trên sơ đồ.', 'ok');
    });

    document.getElementById('cs-list').addEventListener('click', function (ev) {
      var arch = ev.target.closest('[data-archive]');
      if (arch) {
        var l = store.causalityLinks.find(function (x) { return x.id === arch.dataset.archive; });
        if (l) {
          l.status = 'archived';
          SV2.save(store);
          renderGraph();
          renderList();
          SV.ui.toast('Đã lưu trữ liên kết (ẩn khỏi sơ đồ học sinh).', 'warn');
        }
        return;
      }
      var res = ev.target.closest('[data-restore]');
      if (res) {
        var l2 = store.causalityLinks.find(function (x) { return x.id === res.dataset.restore; });
        if (l2) {
          l2.status = 'active';
          SV2.save(store);
          renderGraph();
          renderList();
          SV.ui.toast('Đã khôi phục liên kết lên sơ đồ.', 'ok');
        }
      }
    });

    SV.ui.runView(app, function () {
      return Promise.all([SV.api.get('subjects'), SV2.wait(180)]).then(function (r) {
        periods = r[0] || [];
        store = SV2.load();
        return store.causalityLinks;
      });
    }, {
      isEmpty: function (rows) { return !rows; },
      render: function () {
        populateSelects();
        var fromParam = new URLSearchParams(location.search).get('from');
        if (fromParam && eventById(fromParam)) {
          document.getElementById('cs-from').value = fromParam;
          pickStep = 'to';
          document.getElementById('cs-pick-hint').textContent = 'Đã chọn sẵn Nguyên nhân · bấm 1 nút trên sơ đồ để chọn Kết quả';
          setTimeout(function () { SV.ui.toast('Đã chọn sẵn Nguyên nhân từ màn hình trước.', 'ok'); }, 220);
        }
        renderGraph();
        renderList();
      },
      errorDetail: 'ERR_LINK_500 — không tải được danh sách liên kết.'
    });
  });
})();

/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/sv1-command.js
   [SV1 Multitask & Smooth Transitions]
   1. Command Palette (Ctrl/Cmd+K): nhảy nhanh 6 trang SV1, 23 mốc lịch sử,
      12 thời kỳ và các trạng thái demo của trang hiện tại
   2. Ngăn kéo Đa nhiệm (Mốc · Bài nộp · Ghi chú nhanh lưu LocalStorage)
   3. Ghi chú nhanh tự lưu + đồng bộ đa tab (storage event)
   4. Chuyển trang mượt bằng @view-transition (khai báo trong command.css)
   ============================================================ */
(function () {
  'use strict';

  if (!window.SV || !window.SV1) return;

  var NOTE_KEY = 'sviet_sv1_quick_notes_v1';
  var QUIZ_HISTORY_KEY = 'sviet_sv1_quiz_history_v1';
  var OWN_SOURCE = 'sv1-submission';

  var PAGES = [
    { group: 'Học sinh (5 màn hình)', icon: '🏠', title: 'Tổng quan Học sinh', url: 'student-dashboard.html', sub: 'SV1-04 · KPI & tiến độ' },
    { group: 'Học sinh (5 màn hình)', icon: '🕰', title: 'Trục thời gian tương tác', url: 'student-timeline.html', sub: 'SV1-05 · 23 mốc · 12 thời kỳ' },
    { group: 'Học sinh (5 màn hình)', icon: '🔗', title: 'Sơ đồ nhân quả', url: 'student-causality.html', sub: 'SV1-06 · 18 mốc · 9 liên kết' },
    { group: 'Học sinh (5 màn hình)', icon: '❓', title: 'Quiz ôn tập', url: 'student-quiz.html', sub: 'SV1-07 · Đề 6 câu' },
    { group: 'Học sinh (5 màn hình)', icon: '📝', title: 'Nộp bài & xem phản hồi', url: 'student-submission.html', sub: 'SV1-08 · Tự luận & trạng thái' },
    { group: 'Khách & Dùng chung', icon: '🏛', title: 'Trang chủ Khách', url: 'index.html', sub: 'SV1-01 · Giới thiệu & khám phá' },
    { group: 'Khách & Dùng chung', icon: '🔑', title: 'Đăng nhập', url: 'login.html', sub: 'Phân quyền theo vai trò' },
    { group: 'Khách & Dùng chung', icon: '👤', title: 'Hồ sơ cá nhân', url: 'profile.html', sub: 'CH-03 · Thông tin & chỉnh sửa' },
    { group: 'Khách & Dùng chung', icon: '⚙️', title: 'Cài đặt giao diện', url: 'settings.html', sub: 'CH-04 · Chủ đề, cỡ chữ, mật khẩu' },
    { group: 'Khách & Dùng chung', icon: '🔔', title: 'Trung tâm thông báo', url: 'notifications.html', sub: 'CH-05 · Lọc & đánh dấu đọc' }
  ];

  var STATE_LABELS = {
    empty: 'Xem trạng thái Rỗng (?state=empty)',
    error: 'Xem trạng thái Lỗi (?state=error)',
    success: 'Xem trạng thái Thành công (?state=success)',
    disabled: 'Xem trạng thái Tạm khóa (?state=disabled)'
  };
  var BIZ_LABELS = {
    pending: 'Đang chờ', rejected: 'Bị từ chối', completed: 'Hoàn thành',
    archived: 'Đã lưu trữ', 'form-error': 'Lỗi biểu mẫu'
  };

  function esc(s) {
    return (window.SV && SV.ui && SV.ui.escapeHtml) ? SV.ui.escapeHtml(s) : String(s || '');
  }
  function unaccent(str) {
    return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }
  function readDB() {
    try { return JSON.parse(localStorage.getItem('sviet_timeline_db_v1') || 'null') || {}; } catch (e) { return {}; }
  }

  function eras() {
    var ms = (window.SV1_DATA && SV1_DATA.MILESTONES) || [];
    var counts = {};
    ms.forEach(function (m) { counts[m.subjectId] = (counts[m.subjectId] || 0) + 1; });
    return (readDB().subjects || []).filter(function (s) {
      return s.status === 'active' && counts[s.id];
    }).map(function (s) {
      return { id: s.id, name: s.name, count: counts[s.id], color: s.color };
    });
  }

  /* ---------- 1. Command Palette (Ctrl+K) ---------- */
  var cmdDialog = null;

  function buildCommandItems(query) {
    var q = unaccent((query || '').trim());
    var groups = {};
    var order = [];

    function push(group, item) {
      if (q && unaccent(item.title + ' ' + item.sub + ' ' + group).indexOf(q) === -1) return;
      if (!groups[group]) { groups[group] = []; order.push(group); }
      groups[group].push(item);
    }

    PAGES.forEach(function (p) { push(p.group, p); });

    var base = location.pathname.split('/').pop() || 'index.html';
    push('Trạng thái demo (trang hiện tại)', { icon: '✅', title: 'Màn chính (Ready)', url: base, sub: 'Tắt chế độ demo lỗi/rỗng' });
    Object.keys(STATE_LABELS).forEach(function (st) {
      push('Trạng thái demo (trang hiện tại)', {
        icon: st === 'empty' ? '📭' : st === 'error' ? '⚠️' : st === 'success' ? '✅' : '⛔',
        title: STATE_LABELS[st], url: base + '?state=' + st, sub: 'Demo trạng thái ' + st
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.layer-biz [data-biz]'), function (sec) {
      var st = sec.dataset.biz;
      push('Trạng thái demo (trang hiện tại)', {
        icon: '🗂', title: 'Xem nghiệp vụ: ' + (BIZ_LABELS[st] || st), url: base + '?state=' + st, sub: '?state=' + st
      });
    });

    eras().forEach(function (e) {
      push('Lọc nhanh theo thời kỳ (Trục thời gian)', {
        icon: '🏷', title: e.name + ' (' + e.count + ' mốc)',
        url: 'student-timeline.html?era=' + encodeURIComponent(e.id), sub: 'Mở trục đã lọc thời kỳ'
      });
    });

    ((window.SV1_DATA && SV1_DATA.MILESTONES) || []).forEach(function (m) {
      push('Mốc lịch sử (23 mốc)', {
        icon: '📜', title: 'Mốc ' + String(m.n).padStart(2, '0') + ' · ' + m.title,
        url: 'student-timeline.html?m=' + m.n, sub: m.yearLabel
      });
    });

    if (!order.length) {
      return '<div class="box-empty" style="margin:12px"><div class="t">Không tìm thấy kết quả phù hợp</div><div class="d">Thử “trục thời gian”, “Điện Biên Phủ”, “quiz” hoặc “empty”…</div></div>';
    }
    return order.map(function (g) {
      return '<div class="st-cmd-group">' + esc(g) + '</div>' +
        groups[g].map(function (it) {
          return '<button type="button" class="st-cmd-item" data-go="' + esc(it.url) + '">' +
            '<span>' + esc(it.icon) + ' ' + esc(it.title) + '</span>' +
            '<small>' + esc(it.sub) + '</small>' +
          '</button>';
        }).join('');
    }).join('');
  }

  function openCmd() {
    if (!cmdDialog) {
      cmdDialog = document.createElement('dialog');
      cmdDialog.className = 'st-cmd-modal';
      cmdDialog.setAttribute('aria-label', 'Chuyển nhanh SV1');
      cmdDialog.innerHTML =
        '<div class="st-cmd-head">' +
          '<span aria-hidden="true">⚡</span>' +
          '<input type="search" id="st-cmd-input" placeholder="Gõ tên trang, mốc lịch sử, thời kỳ hoặc trạng thái demo…" aria-label="Tìm nhanh">' +
          '<button type="button" class="st-cmd-close" id="st-cmd-close" aria-label="Đóng">✕</button>' +
        '</div>' +
        '<div class="st-cmd-list" id="st-cmd-list" role="listbox"></div>';
      document.body.appendChild(cmdDialog);

      var inp = cmdDialog.querySelector('#st-cmd-input');
      var list = cmdDialog.querySelector('#st-cmd-list');
      inp.addEventListener('input', function () { list.innerHTML = buildCommandItems(inp.value); });
      list.addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-go]');
        if (!btn) return;
        cmdDialog.close();
        window.location.href = btn.dataset.go;
      });
      cmdDialog.querySelector('#st-cmd-close').addEventListener('click', function () { cmdDialog.close(); });
      cmdDialog.addEventListener('click', function (ev) {
        if (ev.target === cmdDialog) cmdDialog.close();
      });
      cmdDialog.addEventListener('keydown', function (ev) {
        if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
        var items = Array.prototype.slice.call(list.querySelectorAll('.st-cmd-item'));
        if (!items.length) return;
        ev.preventDefault();
        var at = items.indexOf(document.activeElement);
        var next = ev.key === 'ArrowDown' ? Math.min(items.length - 1, at + 1) : Math.max(0, at - 1);
        items[next].focus();
      });
    }
    var input = cmdDialog.querySelector('#st-cmd-input');
    input.value = '';
    cmdDialog.querySelector('#st-cmd-list').innerHTML = buildCommandItems('');
    try { cmdDialog.showModal(); } catch (e) { /* ignore */ }
    setTimeout(function () { input.focus(); }, 30);
  }

  /* ---------- 2. Ngăn kéo Đa nhiệm ---------- */
  var drawerEl = null;
  var backdropEl = null;
  var drawerTab = 'milestones';

  function ownSubmissions() {
    var list = ((window.SV1_DATA && SV1_DATA.SUBMISSIONS_SEED) || []).slice();
    var session = SV1.session.get();
    var uid = session ? session.userId : '';
    (readDB().submissions || []).forEach(function (s) {
      if (s.source !== OWN_SOURCE || s.studentId !== uid) return;
      if (list.some(function (x) { return x.id === s.id; })) return;
      list.unshift(s);
    });
    return list;
  }

  var SUB_STATUS = {
    completed: { label: 'Hoàn thành', cls: 'b-ok' },
    pending: { label: 'Đang chờ', cls: 'b-warn' },
    archived: { label: 'Đã lưu trữ', cls: 'b-arch' },
    rejected: { label: 'Bị từ chối', cls: 'b-err' }
  };

  function renderDrawerBody() {
    if (!drawerEl) return;
    var body = drawerEl.querySelector('#st-drawer-body');

    if (drawerTab === 'milestones') {
      var ms = (window.SV1_DATA && SV1_DATA.MILESTONES) || [];
      body.innerHTML =
        '<input class="inp" id="st-dr-search" type="search" placeholder="Tra cứu nhanh 23 mốc lịch sử…" aria-label="Tra cứu mốc">' +
        '<div id="st-dr-ms-list" style="display:flex;flex-direction:column;gap:8px"></div>';
      function paintMs(q) {
        var ql = unaccent((q || '').trim());
        var filtered = ms.filter(function (m) {
          return !ql || unaccent(m.n + ' ' + m.title + ' ' + m.year + ' ' + m.yearLabel + ' ' + m.desc).indexOf(ql) !== -1;
        });
        var listEl = body.querySelector('#st-dr-ms-list');
        listEl.innerHTML = filtered.slice(0, 23).map(function (m) {
          return '<div class="st-drawer-card">' +
            '<b>Mốc ' + String(m.n).padStart(2, '0') + ' · ' + esc(m.title) + '</b>' +
            '<span style="color:var(--muted)">' + esc(m.yearLabel) + ' · ' + esc(m.badge || '') + '</span>' +
            '<div class="st-drawer-links">' +
              '<a class="bt bt-o bt-sm" href="student-timeline.html?m=' + m.n + '">→ Trục thời gian</a>' +
              '<a class="bt bt-o bt-sm" href="student-causality.html?m=' + m.n + '">→ Nhân quả</a>' +
            '</div>' +
          '</div>';
        }).join('') || '<div class="box-empty"><div class="t">Không có mốc khớp.</div></div>';
      }
      paintMs('');
      body.querySelector('#st-dr-search').addEventListener('input', function (ev) { paintMs(ev.target.value); });
    } else if (drawerTab === 'submissions') {
      var subs = ownSubmissions();
      body.innerHTML = subs.length ? subs.map(function (s) {
        var st = SUB_STATUS[s.status] || { label: s.status || 'Nháp', cls: 'b-mut' };
        return '<div class="st-drawer-card">' +
          '<div class="m-row between"><b>' + esc(s.title) + '</b><span class="bd ' + st.cls + '">' + esc(st.label) + '</span></div>' +
          '<span style="color:var(--muted)">' + (s.score !== null && s.score !== undefined ? 'Điểm: ' + Number(s.score).toFixed(1) + ' · ' : '') +
            'Gửi ' + esc(SV.ui.timeOnly(s.submittedAt)) + ' · ' + esc(SV.ui.formatDate(s.submittedAt)) + '</span>' +
          '<div class="st-drawer-links"><a class="bt bt-o bt-sm" href="student-submission.html">→ Mở trang nộp bài</a></div>' +
        '</div>';
      }).join('') : '<div class="box-empty"><div class="t">Chưa có bài nộp</div><div class="d">Bạn chưa nộp bài tự luận nào.</div></div>';
    } else {
      var savedNote = '';
      try { savedNote = localStorage.getItem(NOTE_KEY) || ''; } catch (e) { /* ignore */ }
      body.innerHTML =
        '<div class="m-row between"><b>Ghi chú ôn tập nhanh</b><span class="st-draft-badge" id="st-note-status">Tự lưu</span></div>' +
        '<p class="hintline">Ghi chú này tự lưu trong trình duyệt và đi theo bạn xuyên suốt các trang SV1.</p>' +
        '<textarea class="inp" id="st-quick-note" rows="12" placeholder="VD: Ôn lại chuỗi Bạch Đằng 938 → Đinh Bộ Lĩnh thống nhất đất nước; xem lại câu 4 đề quiz…">' + esc(savedNote) + '</textarea>';
      body.querySelector('#st-quick-note').addEventListener('input', function (ev) {
        try { localStorage.setItem(NOTE_KEY, ev.target.value); } catch (e) { /* ignore */ }
        var statusEl = body.querySelector('#st-note-status');
        if (statusEl) statusEl.textContent = 'Đã lưu · ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      });
    }
  }

  function toggleDrawer(open) {
    if (!drawerEl) {
      backdropEl = document.createElement('div');
      backdropEl.className = 'st-drawer-backdrop';
      backdropEl.addEventListener('click', function () { toggleDrawer(false); });

      drawerEl = document.createElement('aside');
      drawerEl.className = 'st-drawer';
      drawerEl.setAttribute('aria-label', 'Bảng đa nhiệm Học sinh');
      drawerEl.innerHTML =
        '<div class="st-drawer-head">' +
          '<h2>🗂 Đa nhiệm · Học sinh</h2>' +
          '<button type="button" class="st-cmd-close" id="st-dr-close" aria-label="Đóng">✕</button>' +
        '</div>' +
        '<div class="st-drawer-tabs" role="tablist">' +
          '<button type="button" class="st-drawer-tab on" data-tab="milestones">📜 Tra mốc</button>' +
          '<button type="button" class="st-drawer-tab" data-tab="submissions">✍️ Bài nộp</button>' +
          '<button type="button" class="st-drawer-tab" data-tab="notes">📝 Ghi chú nhanh</button>' +
        '</div>' +
        '<div class="st-drawer-body" id="st-drawer-body"></div>';

      document.body.appendChild(backdropEl);
      document.body.appendChild(drawerEl);

      drawerEl.querySelector('#st-dr-close').addEventListener('click', function () { toggleDrawer(false); });
      drawerEl.querySelector('.st-drawer-tabs').addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-tab]');
        if (!btn) return;
        drawerTab = btn.dataset.tab;
        Array.prototype.forEach.call(drawerEl.querySelectorAll('[data-tab]'), function (b) {
          b.classList.toggle('on', b === btn);
        });
        renderDrawerBody();
      });
    }
    var next = open !== undefined ? open : !drawerEl.classList.contains('open');
    if (next) renderDrawerBody();
    drawerEl.classList.toggle('open', next);
    backdropEl.classList.toggle('open', next);
  }

  /* ---------- 3. Đồng bộ đa tab ---------- */
  function initMultiTabSync() {
    window.addEventListener('storage', function (ev) {
      if (!ev.key) return;
      if (ev.key === 'sviet_timeline_db_v1') {
        if (window.SV && SV.ui) {
          SV.ui.toast('Dữ liệu vừa được cập nhật từ tab khác — tự động đồng bộ!', 'ok');
        }
        setTimeout(function () { window.location.reload(); }, 650);
      } else if (ev.key === QUIZ_HISTORY_KEY && document.body.dataset.page !== 'student-dashboard') {
        if (window.SV && SV.ui) {
          SV.ui.toast('Điểm quiz vừa được cập nhật từ tab khác.', 'ok');
        }
      }
    });
  }

  /* ---------- 4. Gắn thanh nổi & phím tắt ---------- */
  function mountDock() {
    var dock = document.createElement('div');
    dock.className = 'st-mt-dock';
    dock.innerHTML =
      '<button type="button" class="st-mt-fab" id="st-open-cmd" title="Chuyển nhanh giữa các trang SV1 (Ctrl+K)">⚡ Chuyển nhanh <span class="st-mt-kbd">Ctrl K</span></button>' +
      '<button type="button" class="st-mt-fab primary" id="st-open-drawer" title="Mở ngăn kéo đa nhiệm (tra mốc, bài nộp, ghi chú)">🗂 Đa nhiệm</button>';
    document.body.appendChild(dock);

    dock.querySelector('#st-open-cmd').addEventListener('click', openCmd);
    dock.querySelector('#st-open-drawer').addEventListener('click', function () { toggleDrawer(true); });

    document.addEventListener('keydown', function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        openCmd();
      } else if (ev.key === 'Escape' && drawerEl && drawerEl.classList.contains('open')) {
        toggleDrawer(false);
      }
    });
  }

  function boot() {
    if (!document.querySelector('.app-view')) return;
    initMultiTabSync();
    mountDock();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.SV1Command = { open: openCmd, openDrawer: function () { toggleDrawer(true); } };
})();

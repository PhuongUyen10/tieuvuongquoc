/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/teacher-multitask.js
   [SV2 Multitask & Smooth Transitions]
   1. Command Palette (Ctrl+K) nhảy nhanh 8 trang / sự kiện / bài tập / trạng thái
   2. Slide-over Multitask Drawer (Sự kiện · Bài chờ chấm · Ghi chú GV lưu LocalStorage)
   3. Auto-Save bản nháp form đang nhập dở (sessionStorage)
   4. Đồng bộ đa tab thời gian thực (window 'storage' event)
   ============================================================ */
(function () {
  'use strict';

  var NOTE_KEY = 'sviet_sv2_quick_notes_v1';
  var DRAFT_PREFIX = 'sviet_sv2_draft_';

  var PAGES = [
    { group: 'Giáo viên (5 màn hình)', icon: '🏠', title: 'Tổng quan lớp học', url: 'teacher-dashboard.html', sub: 'SV2-01 · KPI & phổ điểm' },
    { group: 'Giáo viên (5 màn hình)', icon: '📜', title: 'Quản lý sự kiện lịch sử', url: 'teacher-event-manage.html', sub: 'SV2-03 · CRUD & AI gợi ý' },
    { group: 'Giáo viên (5 màn hình)', icon: '🕰', title: 'Dựng trục thời gian', url: 'teacher-timeline-build.html', sub: 'SV2-04 · Kéo thả mốc' },
    { group: 'Giáo viên (5 màn hình)', icon: '🔗', title: 'Dựng sơ đồ nhân – quả', url: 'teacher-causality-build.html', sub: 'SV2-05 · Sơ đồ SVG' },
    { group: 'Giáo viên (5 màn hình)', icon: '📤', title: 'Giao & chấm bài', url: 'teacher-assignment.html', sub: 'SV2-06 · Chấm Đạt / Trả bài' },
    { group: 'Dùng chung (3 màn hình)', icon: '📝', title: 'Đăng ký tài khoản', url: 'register.html', sub: 'SV1-03 · Học sinh / Giáo viên' },
    { group: 'Dùng chung (3 màn hình)', icon: '🔑', title: 'Quên mật khẩu (OTP)', url: 'forgot-password.html', sub: 'CH-02 · 3 bước OTP' },
    { group: 'Dùng chung (3 màn hình)', icon: '🔔', title: 'Trung tâm thông báo', url: 'notifications.html', sub: 'CH-05 · Lọc & đánh dấu đọc' }
  ];

  function esc(s) {
    return (window.SV && SV.ui && SV.ui.escapeHtml) ? SV.ui.escapeHtml(s) : String(s || '');
  }

  function loadStore() {
    return window.SV2 ? SV2.load() : { events: [], assignments: [], teacherSubmissions: [], notifications: [] };
  }

  /* ---------- 1. Auto-save form drafts ---------- */
  function initDraftAutoSave() {
    var forms = document.querySelectorAll('#ev-form, #cs-form, #as-new-form, #as-grade-form, #reg-form');
    forms.forEach(function (form) {
      var key = DRAFT_PREFIX + (document.body.dataset.page || '') + '_' + form.id;
      var fields = Array.prototype.slice.call(form.querySelectorAll('input[type="text"], input[type="number"], input[type="email"], textarea, select'));
      if (!fields.length) return;

      // Restore draft if present and fields empty
      try {
        var saved = JSON.parse(sessionStorage.getItem(key) || 'null');
        if (saved && typeof saved === 'object') {
          var restored = false;
          fields.forEach(function (el) {
            if (el.id && saved[el.id] !== undefined && !el.value) {
              el.value = saved[el.id];
              restored = true;
            }
          });
          if (restored && window.SV && SV.ui) {
            SV.ui.toast('Đã khôi phục bản nháp bạn đang nhập dở.', 'ok');
          }
        }
      } catch (e) { /* ignore */ }

      function persistDraft() {
        var data = {};
        var hasVal = false;
        fields.forEach(function (el) {
          if (el.id && el.value) { data[el.id] = el.value; hasVal = true; }
        });
        try {
          if (hasVal) sessionStorage.setItem(key, JSON.stringify(data));
          else sessionStorage.removeItem(key);
        } catch (e) { /* ignore */ }
      }

      form.addEventListener('input', persistDraft);
      form.addEventListener('submit', function () {
        try { sessionStorage.removeItem(key); } catch (e) { /* ignore */ }
      });
      form.addEventListener('reset', function () {
        try { sessionStorage.removeItem(key); } catch (e) { /* ignore */ }
      });
    });
  }

  /* ---------- 2. Multi-tab real-time sync ---------- */
  function initMultiTabSync() {
    window.addEventListener('storage', function (ev) {
      if (ev.key === 'sviet_sv2_teacher_v1' || ev.key === 'sviet_timeline_db_v1') {
        if (window.SV && SV.ui) {
          SV.ui.toast('Dữ liệu vừa được cập nhật từ tab khác — tự động đồng bộ!', 'ok');
        }
        setTimeout(function () { window.location.reload(); }, 650);
      }
    });
  }

  /* ---------- 3. Command Palette (Ctrl+K) ---------- */
  var cmdDialog = null;

  function buildCommandItems(query) {
    var q = (query || '').trim().toLowerCase();
    var store = loadStore();
    var groups = {};

    function push(group, item) {
      if (q && (item.title + ' ' + item.sub).toLowerCase().indexOf(q) === -1) return;
      if (!groups[group]) groups[group] = [];
      groups[group].push(item);
    }

    PAGES.forEach(function (p) { push(p.group, p); });

    // Demo state shortcuts for current page
    var base = location.pathname.split('/').pop() || 'teacher-dashboard.html';
    push('Chuyển trạng thái demo (trang hiện tại)', { icon: '✅', title: 'Màn chính (Ready)', url: base, sub: 'Tắt chế độ demo lỗi/rỗng' });
    push('Chuyển trạng thái demo (trang hiện tại)', { icon: '📭', title: 'Xem trạng thái Rỗng (?state=empty)', url: base + '?state=empty', sub: 'Demo màn Rỗng' });
    push('Chuyển trạng thái demo (trang hiện tại)', { icon: '⚠️', title: 'Xem trạng thái Lỗi (?state=error)', url: base + '?state=error', sub: 'Demo màn Lỗi API' });

    // Quick jump to events (into timeline or causality)
    (store.events || []).filter(function (e) { return e.status === 'active'; }).slice(0, 12).forEach(function (e) {
      push('Đưa sự kiện lên Trục thời gian', {
        icon: '🕰',
        title: e.code + ' · ' + e.name,
        url: 'teacher-timeline-build.html?addEvent=' + encodeURIComponent(e.id),
        sub: 'Mở Dựng trục và gắn mốc ' + (window.SV2 ? SV2.formatYear(e.startYear) : e.startYear)
      });
    });

    // Quick jump to pending submissions
    (store.teacherSubmissions || []).filter(function (s) { return s.status === 'pending'; }).forEach(function (s) {
      push('Chấm nhanh bài đang chờ', {
        icon: '✍️',
        title: s.studentName + ' (' + s.className + ')',
        url: 'teacher-assignment.html?assign=' + encodeURIComponent(s.assignmentId) + '&sub=' + encodeURIComponent(s.id),
        sub: s.content.slice(0, 56) + '…'
      });
    });

    var keys = Object.keys(groups);
    if (!keys.length) {
      return '<div class="box-empty" style="margin:12px"><div class="t">Không tìm thấy kết quả phù hợp</div></div>';
    }
    return keys.map(function (g) {
      return '<div class="tc-cmd-group">' + esc(g) + '</div>' +
        groups[g].map(function (it) {
          return '<button type="button" class="tc-cmd-item" data-go="' + esc(it.url) + '">' +
            '<span>' + esc(it.icon) + ' ' + esc(it.title) + '</span>' +
            '<small>' + esc(it.sub) + '</small>' +
          '</button>';
        }).join('');
    }).join('');
  }

  function openCmd() {
    if (!cmdDialog) {
      cmdDialog = document.createElement('dialog');
      cmdDialog.className = 'tc-cmd-modal';
      cmdDialog.setAttribute('aria-label', 'Chuyển nhanh đa nhiệm');
      cmdDialog.innerHTML =
        '<div class="tc-cmd-head">' +
          '<span aria-hidden="true">⚡</span>' +
          '<input type="search" id="tc-cmd-input" placeholder="Gõ tên trang, sự kiện, học sinh hoặc trạng thái demo…">' +
          '<button type="button" class="ad-modal-close" id="tc-cmd-close" aria-label="Đóng">✕</button>' +
        '</div>' +
        '<div class="tc-cmd-list" id="tc-cmd-list"></div>';
      document.body.appendChild(cmdDialog);

      var inp = cmdDialog.querySelector('#tc-cmd-input');
      var list = cmdDialog.querySelector('#tc-cmd-list');
      inp.addEventListener('input', function () { list.innerHTML = buildCommandItems(inp.value); });
      list.addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-go]');
        if (!btn) return;
        cmdDialog.close();
        window.location.href = btn.dataset.go;
      });
      cmdDialog.querySelector('#tc-cmd-close').addEventListener('click', function () { cmdDialog.close(); });
      cmdDialog.addEventListener('click', function (ev) {
        if (ev.target === cmdDialog) cmdDialog.close();
      });
    }
    var input = cmdDialog.querySelector('#tc-cmd-input');
    input.value = '';
    cmdDialog.querySelector('#tc-cmd-list').innerHTML = buildCommandItems('');
    try { cmdDialog.showModal(); } catch (e) { /* fallback */ }
    setTimeout(function () { input.focus(); }, 30);
  }

  /* ---------- 4. Slide-over Multitask Drawer ---------- */
  var drawerEl = null;
  var backdropEl = null;
  var drawerTab = 'events';

  function renderDrawerBody() {
    if (!drawerEl) return;
    var body = drawerEl.querySelector('#tc-drawer-body');
    var store = loadStore();

    if (drawerTab === 'events') {
      var evs = (store.events || []).filter(function (e) { return e.status === 'active'; });
      body.innerHTML =
        '<input class="inp" id="tc-dr-search" type="search" placeholder="Tra cứu nhanh sự kiện…">' +
        '<div id="tc-dr-ev-list" style="display:flex;flex-direction:column;gap:8px"></div>';
      function paintEv(q) {
        var ql = (q || '').trim().toLowerCase();
        var filtered = evs.filter(function (e) {
          return !ql || (e.code + ' ' + e.name + ' ' + e.startYear).toLowerCase().indexOf(ql) !== -1;
        });
        body.querySelector('#tc-dr-ev-list').innerHTML = filtered.slice(0, 18).map(function (e) {
          return (
            '<div class="tc-drawer-card">' +
              '<b>' + esc(e.code + ' · ' + e.name) + '</b>' +
              '<span style="color:var(--muted)">Năm: ' + esc(window.SV2 ? SV2.formatYearRange(e.startYear, e.endYear) : e.startYear) + '</span>' +
              '<div class="tc-drawer-links">' +
                '<a class="bt bt-o bt-xs" href="teacher-timeline-build.html?addEvent=' + encodeURIComponent(e.id) + '">→ Đưa lên trục</a>' +
                '<a class="bt bt-o bt-xs" href="teacher-causality-build.html?from=' + encodeURIComponent(e.id) + '">→ Nối nhân quả</a>' +
              '</div>' +
            '</div>'
          );
        }).join('') || '<div class="box-empty"><div class="t">Không có sự kiện khớp.</div></div>';
      }
      paintEv('');
      body.querySelector('#tc-dr-search').addEventListener('input', function (ev) { paintEv(ev.target.value); });
    } else if (drawerTab === 'grading') {
      var pending = (store.teacherSubmissions || []).filter(function (s) { return s.status === 'pending'; });
      body.innerHTML = pending.length
        ? pending.map(function (s) {
            return (
              '<div class="tc-drawer-card">' +
                '<div class="m-row between"><b>' + esc(s.studentName) + ' · ' + esc(s.className) + '</b><span class="bd b-warn">Đang chờ</span></div>' +
                '<div style="color:var(--muted)">' + esc(s.content.slice(0, 100)) + '…</div>' +
                '<div class="tc-drawer-links">' +
                  '<a class="bt bt-j bt-xs" href="teacher-assignment.html?assign=' + encodeURIComponent(s.assignmentId) + '&sub=' + encodeURIComponent(s.id) + '">Chấm ngay →</a>' +
                '</div>' +
              '</div>'
            );
          }).join('')
        : '<div class="box-success"><b>Tuyệt vời!</b> Không còn bài nộp nào đang chờ chấm.</div>';
    } else {
      var savedNote = '';
      try { savedNote = localStorage.getItem(NOTE_KEY) || ''; } catch (e) { /* ignore */ }
      body.innerHTML =
        '<div class="m-row between"><b>Ghi chú giảng dạy nhanh</b><span class="tc-draft-badge" id="tc-note-status">Tự lưu</span></div>' +
        '<p class="hintline">Ghi chú này tự lưu và đi theo bạn xuyên suốt cả 8 màn hình SV2.</p>' +
        '<textarea class="inp" id="tc-quick-note" rows="12" placeholder="VD: Nhắc lớp 10A1 bổ sung dẫn chứng Bạch Đằng 938; thêm mốc 1785 vào trục Tây Sơn…">' + esc(savedNote) + '</textarea>';
      body.querySelector('#tc-quick-note').addEventListener('input', function (ev) {
        try { localStorage.setItem(NOTE_KEY, ev.target.value); } catch (e) { /* ignore */ }
        var st = body.querySelector('#tc-note-status');
        if (st) st.textContent = 'Đã lưu · ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      });
    }
  }

  function toggleDrawer(open) {
    if (!drawerEl) {
      backdropEl = document.createElement('div');
      backdropEl.className = 'tc-drawer-backdrop';
      backdropEl.addEventListener('click', function () { toggleDrawer(false); });

      drawerEl = document.createElement('aside');
      drawerEl.className = 'tc-drawer';
      drawerEl.setAttribute('aria-label', 'Bảng đa nhiệm Giáo viên');
      drawerEl.innerHTML =
        '<div class="tc-drawer-head">' +
          '<h2>🗂 Đa nhiệm · Giáo viên</h2>' +
          '<button type="button" class="ad-modal-close" id="tc-dr-close" aria-label="Đóng">✕</button>' +
        '</div>' +
        '<div class="tc-drawer-tabs" role="tablist">' +
          '<button type="button" class="era-chip on" data-tab="events">📜 Tra sự kiện</button>' +
          '<button type="button" class="era-chip" data-tab="grading">✍️ Chờ chấm</button>' +
          '<button type="button" class="era-chip" data-tab="notes">📝 Ghi chú nhanh</button>' +
        '</div>' +
        '<div class="tc-drawer-body" id="tc-drawer-body"></div>';

      document.body.appendChild(backdropEl);
      document.body.appendChild(drawerEl);

      drawerEl.querySelector('#tc-dr-close').addEventListener('click', function () { toggleDrawer(false); });
      drawerEl.querySelector('.tc-drawer-tabs').addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-tab]');
        if (!btn) return;
        drawerTab = btn.dataset.tab;
        drawerEl.querySelectorAll('[data-tab]').forEach(function (b) { b.classList.toggle('on', b === btn); });
        renderDrawerBody();
      });
    }
    var next = open !== undefined ? open : !drawerEl.classList.contains('open');
    if (next) renderDrawerBody();
    drawerEl.classList.toggle('open', next);
    backdropEl.classList.toggle('open', next);
  }

  /* ---------- 5. Mount floating dock & keyboard shortcut ---------- */
  function mountDock() {
    var dock = document.createElement('div');
    dock.className = 'tc-mt-dock';
    dock.innerHTML =
      '<button type="button" class="tc-mt-fab" id="tc-open-cmd" title="Chuyển nhanh giữa 8 trang (Ctrl+K)">⚡ Chuyển nhanh <span class="tc-mt-kbd">Ctrl K</span></button>' +
      '<button type="button" class="tc-mt-fab primary" id="tc-open-drawer" title="Mở ngăn kéo đa nhiệm (tra sự kiện, bài chờ chấm, ghi chú)">🗂 Đa nhiệm</button>';
    document.body.appendChild(dock);

    dock.querySelector('#tc-open-cmd').addEventListener('click', openCmd);
    dock.querySelector('#tc-open-drawer').addEventListener('click', function () { toggleDrawer(true); });

    document.addEventListener('keydown', function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        openCmd();
      } else if (ev.key === 'Escape' && drawerEl && drawerEl.classList.contains('open')) {
        toggleDrawer(false);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initDraftAutoSave();
    initMultiTabSync();
    mountDock();
  });
})();

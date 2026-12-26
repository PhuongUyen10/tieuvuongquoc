/* ============================================================
   SỬ VIỆT · TimeLine — js/main.js
   [SV1] Phiên đăng nhập, phân quyền (Role Guard), điều hướng dùng chung
   cho trang Khách & Học sinh. Expose: window.SV1
   ============================================================ */
(function () {
  'use strict';

  if (!window.SV) return;

  var api = SV.api;
  var ui = SV.ui;
  var SESSION_KEY = 'sviet_session_v1';
  var DEFAULT_DEMO_USER = 'u01';

  /* ---------- Lưu trữ cục bộ của SV1 ---------- */
  function readLS(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeLS(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }

  /* ---------- Phiên đăng nhập ---------- */
  var session = {
    get: function () { return readLS(SESSION_KEY, null); },
    set: function (user, remember) {
      var s = {
        userId: user.id, name: user.name, email: user.email, role: user.role,
        className: user.className || '', remember: !!remember, at: Date.now()
      };
      writeLS(SESSION_KEY, s);
      return s;
    },
    clear: function () {
      try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
    }
  };

  /* ---------- Role Guard ----------
     - Chưa đăng nhập: dùng phiên demo Học sinh u01 (Minh Anh) để xem thử.
     - Sai vai trò: chuyển tới 403.html.
     - Tài khoản bị khóa / lưu trữ: đăng xuất và về trang đăng nhập. */
  function guard(role) {
    var s = session.get();
    if (!s) {
      return api.getById('users', DEFAULT_DEMO_USER).then(function (u) {
        if (!u) return null;
        session.set(u, false);
        return u;
      });
    }
    return api.getById('users', s.userId).then(function (u) {
      if (!u) { session.clear(); location.replace('login.html'); return null; }
      if (u.status !== 'active') {
        session.clear();
        location.replace('login.html?reason=' + encodeURIComponent(u.status));
        return null;
      }
      if (role && u.role !== role) {
        location.replace('403.html?from=' + encodeURIComponent(location.pathname.split('/').pop() || ''));
        return null;
      }
      return u;
    }).catch(function () {
      /* Mock API lỗi: vẫn cho xem với thông tin phiên đã lưu */
      return { id: s.userId, name: s.name, email: s.email, role: s.role, className: s.className || '', status: 'active', demo: true };
    });
  }

  /* ---------- Điền thông tin người dùng vào shell ---------- */
  function fillUser(user) {
    var roots = document.querySelectorAll('[data-st-ava]');
    Array.prototype.forEach.call(roots, function (el) {
      el.textContent = ui.initials(user.name);
      el.setAttribute('title', user.name + ' · ' + ui.roleLabel(user.role));
    });
    var names = document.querySelectorAll('[data-st-name]');
    Array.prototype.forEach.call(names, function (el) { el.textContent = user.name; });
    var classes = document.querySelectorAll('[data-st-class]');
    Array.prototype.forEach.call(classes, function (el) { el.textContent = user.className && user.className !== '—' ? 'Lớp ' + user.className : ''; });
    var firstNames = document.querySelectorAll('[data-st-firstname]');
    Array.prototype.forEach.call(firstNames, function (el) { el.textContent = String(user.name || '').trim().split(/\s+/).pop(); });
    var streaks = document.querySelectorAll('[data-st-streak]');
    Array.prototype.forEach.call(streaks, function (el) { el.textContent = String(user.streakDays || 0); });
  }

  /* ---------- Shell Học sinh: drawer sidebar + đăng xuất + tìm kiếm ---------- */
  function initShell(user) {
    if (ui.initShell) ui.initShell();
    if (user) fillUser(user);

    var body = document.body;
    var burger = document.querySelector('[data-st-burger]');
    var backdrop = document.querySelector('[data-st-backdrop]');
    function setDrawer(open) {
      body.classList.toggle('st-nav-open', open);
      if (burger) burger.setAttribute('aria-expanded', String(open));
      if (backdrop) backdrop.hidden = !open;
    }
    if (burger) {
      burger.addEventListener('click', function () {
        setDrawer(!body.classList.contains('st-nav-open'));
      });
    }
    if (backdrop) backdrop.addEventListener('click', function () { setDrawer(false); });
    var sideCloses = document.querySelectorAll('[data-st-side-close]');
    Array.prototype.forEach.call(sideCloses, function (btn) {
      btn.addEventListener('click', function () { setDrawer(false); });
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && body.classList.contains('st-nav-open')) setDrawer(false);
    });

    var logouts = document.querySelectorAll('[data-st-logout]');
    Array.prototype.forEach.call(logouts, function (btn) {
      btn.addEventListener('click', function (ev) {
        ev.preventDefault();
        session.clear();
        location.href = 'index.html';
      });
    });

    /* Ô tìm kiếm trên topbar: lọc trực tiếp nếu trang khai báo data-search-live,
       ngược lại chuyển sang trục thời gian kèm từ khóa. */
    var forms = document.querySelectorAll('form[data-st-search]');
    Array.prototype.forEach.call(forms, function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var input = form.querySelector('input');
        var q = input ? input.value.trim() : '';
        if (form.hasAttribute('data-search-live')) {
          try { window.dispatchEvent(new CustomEvent('st-search', { detail: q })); } catch (e) { /* ignore */ }
          if (input) input.blur();
          return;
        }
        location.href = 'student-timeline.html' + (q ? '?q=' + encodeURIComponent(q) : '');
      });
    });

    var years = document.querySelectorAll('[data-st-year]');
    Array.prototype.forEach.call(years, function (el) { el.textContent = String(new Date().getFullYear()); });
  }

  /* ---------- Tiện ích dùng chung cho các module SV1 ---------- */
  function milestones() { return (window.SV1_DATA && window.SV1_DATA.MILESTONES) || []; }
  function milestone(n) {
    var list = milestones();
    for (var i = 0; i < list.length; i++) if (list[i].n === Number(n)) return list[i];
    return list[0] || null;
  }

  /* Nút quay lại + thông tin phiên trên trang 403/404 */
  document.addEventListener('click', function (ev) {
    var back = ev.target.closest('[data-history-back]');
    if (!back) return;
    ev.preventDefault();
    if (history.length > 1) history.back();
    else location.href = 'index.html';
  });
  (function fillSessionInfo() {
    var s = session.get();
    var els = document.querySelectorAll('[data-st-session-info]');
    if (!s || !els.length) return;
    Array.prototype.forEach.call(els, function (el) {
      el.textContent = s.name + ' (' + ui.roleLabel(s.role) + ' · ' + s.email + ')';
    });
  })();

  window.SV1 = {
    session: session,
    guard: guard,
    initShell: initShell,
    readLS: readLS,
    writeLS: writeLS,
    milestone: milestone,
    milestones: milestones
  };
})();

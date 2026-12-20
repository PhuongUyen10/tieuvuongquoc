/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/notifications.js
   [SV2] Notifications center: filter by category, click to mark read, mark all read.
   ============================================================ */
(function () {
  'use strict';

  var activeCat = 'all';
  var store = null;

  function render() {
    var listEl = document.getElementById('nt-list');
    var subEl = document.getElementById('nt-sub');
    var markAllBtn = document.getElementById('nt-mark-all');
    if (!listEl || !store) return;

    var unreadCount = store.notifications.filter(function (n) { return !n.read; }).length;
    subEl.textContent = unreadCount > 0
      ? unreadCount + ' thông báo chưa đọc · bấm vào thông báo để đánh dấu đã đọc'
      : 'Tất cả thông báo đã được đọc';
    markAllBtn.disabled = unreadCount === 0;

    var items = store.notifications.filter(function (n) {
      return activeCat === 'all' || n.cat === activeCat;
    });

    if (!items.length) {
      listEl.innerHTML =
        '<div class="box-empty"><span class="bd b-empty">Rỗng</span>' +
        '<div class="t">Không có thông báo trong mục này</div>' +
        '<div class="d">Hãy chuyển sang bộ lọc “Tất cả” để xem toàn bộ lịch sử thông báo.</div></div>';
      return;
    }

    listEl.innerHTML = items.map(function (n) {
      var badge = n.read
        ? '<span class="bd b-mut">Đã đọc</span>'
        : '<span class="bd b-info">Mới</span>';
      return (
        '<button type="button" class="tc-notif-item' + (n.read ? '' : ' unread') + '" data-id="' + SV.ui.escapeHtml(n.id) + '">' +
          '<span class="tc-notif-ico" aria-hidden="true">' + SV.ui.escapeHtml(n.icon) + '</span>' +
          '<span class="tc-notif-body">' +
            '<span class="tc-notif-title">' + SV.ui.escapeHtml(n.title) + '</span>' +
            '<span class="tc-notif-desc">' + SV.ui.escapeHtml(n.desc) + '</span>' +
          '</span>' +
          '<span class="tc-notif-meta">' +
            '<span>' + SV.ui.escapeHtml(n.time) + '</span>' +
            badge +
          '</span>' +
        '</button>'
      );
    }).join('');

    listEl.querySelectorAll('.tc-notif-item').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.dataset.id;
        var item = store.notifications.find(function (x) { return x.id === id; });
        if (item && !item.read) {
          item.read = true;
          SV2.save(store);
          render();
          SV.ui.toast('Đã đánh dấu đã đọc.', 'ok');
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    SV.ui.initShell();
    var app = document.getElementById('app');

    document.getElementById('nt-filters').addEventListener('click', function (ev) {
      var chip = ev.target.closest('[data-cat]');
      if (!chip) return;
      activeCat = chip.dataset.cat;
      document.querySelectorAll('#nt-filters .era-chip').forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('on', on);
        c.setAttribute('aria-selected', String(on));
      });
      render();
    });

    document.getElementById('nt-mark-all').addEventListener('click', function () {
      if (!store) return;
      store.notifications.forEach(function (n) { n.read = true; });
      SV2.save(store);
      render();
      SV.ui.toast('Đã đánh dấu tất cả thông báo là đã đọc.', 'ok');
    });

    SV.ui.runView(app, function () {
      return SV2.wait(200).then(function () {
        store = SV2.load();
        return store.notifications;
      });
    }, {
      isEmpty: function (rows) { return !rows || rows.length === 0; },
      render: function () { render(); },
      errorDetail: 'ERR_NOTIF_500 — Không thể tải danh sách thông báo.'
    });
  });
})();

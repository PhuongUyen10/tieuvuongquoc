/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/teacher-events.js
   [SV2-03] Quản lý sự kiện lịch sử: CRUD, filter, sort, archive/restore, AI suggestion
   ============================================================ */
(function () {
  'use strict';

  var store = null;
  var periods = [];
  var selectedIds = {};

  function periodById(id) {
    return periods.find(function (p) { return p.id === id; }) || { name: 'Khác', color: '#8A621E' };
  }

  function statusBadge(st) {
    if (st === 'active') return '<span class="bd b-ok">Công khai</span>';
    if (st === 'pending') return '<span class="bd b-warn">Đang chờ duyệt</span>';
    if (st === 'rejected') return '<span class="bd b-err">Bị từ chối</span>';
    return '<span class="bd b-arch">Đã lưu trữ</span>';
  }

  function setBad(id, bad) {
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('bad', !!bad);
    var inp = el.querySelector('.inp');
    if (inp) inp.setAttribute('aria-invalid', bad ? 'true' : 'false');
  }

  var viewMode = 'table';

  function updateImgPreview() {
    var box = document.getElementById('ev-img-preview');
    if (!box) return;
    var url = document.getElementById('ev-image').value.trim();
    var p = periodById(document.getElementById('ev-period').value);
    var evId = document.getElementById('ev-id').value;
    var fakeEv = {
      id: evId,
      code: evId ? '#' + evId : 'Mới',
      startYear: document.getElementById('ev-start').value || 938,
      endYear: document.getElementById('ev-end').value || 938,
      imageUrl: url
    };
    var src = SV2.eventThumb(fakeEv, p.color);
    var fb = SV2.eventFallbackSvg ? SV2.eventFallbackSvg(fakeEv, p.color) : src;
    box.innerHTML = '<img src="' + SV.ui.escapeHtml(src) + '" data-fb="' + SV.ui.escapeHtml(fb) + '" onerror="this.onerror=null;this.src=this.dataset.fb" alt="Xem trước hình minh họa sự kiện">';
  }

  function validateForm() {
    var name = document.getElementById('ev-name').value.trim();
    var period = document.getElementById('ev-period').value;
    var startRaw = document.getElementById('ev-start').value.trim();
    var endRaw = document.getElementById('ev-end').value.trim();
    var imgRaw = document.getElementById('ev-image').value.trim();
    var start = Number(startRaw);
    var end = Number(endRaw);

    var okName = name.length >= 4;
    var okPeriod = !!period;
    var okStart = startRaw !== '' && !isNaN(start);
    var okEnd = endRaw !== '' && !isNaN(end) && (!okStart || end >= start);
    var okImg = imgRaw === '' || /^https?:\/\/.+/i.test(imgRaw) || /^\.\.\/assets\/.+/.test(imgRaw);

    setBad('ev-f-name', !okName);
    setBad('ev-f-period', !okPeriod);
    setBad('ev-f-start', !okStart);
    setBad('ev-f-end', !okEnd);
    setBad('ev-f-image', !okImg);

    return okName && okPeriod && okStart && okEnd && okImg;
  }

  function resetForm() {
    document.getElementById('ev-id').value = '';
    document.getElementById('ev-form').reset();
    document.getElementById('ev-form-title').textContent = 'Tạo sự kiện mới';
    document.getElementById('ev-mode-badge').textContent = 'Tạo mới';
    document.getElementById('ev-mode-badge').className = 'bd b-info';
    ['ev-f-name', 'ev-f-period', 'ev-f-start', 'ev-f-end', 'ev-f-image'].forEach(function (id) { setBad(id, false); });
    updateImgPreview();
  }

  function fillForm(ev) {
    document.getElementById('ev-id').value = ev.id;
    document.getElementById('ev-name').value = ev.name;
    document.getElementById('ev-period').value = ev.periodId;
    document.getElementById('ev-start').value = ev.startYear;
    document.getElementById('ev-end').value = ev.endYear;
    document.getElementById('ev-image').value = ev.imageUrl || '';
    document.getElementById('ev-desc').value = ev.description || '';
    document.getElementById('ev-form-title').textContent = 'Chỉnh sửa sự kiện #' + ev.code;
    document.getElementById('ev-mode-badge').textContent = 'Đang sửa';
    document.getElementById('ev-mode-badge').className = 'bd b-warn';
    ['ev-f-name', 'ev-f-period', 'ev-f-start', 'ev-f-end', 'ev-f-image'].forEach(function (id) { setBad(id, false); });
    updateImgPreview();
    document.getElementById('ev-name').focus();
  }

  function updateBulkBtn() {
    var count = Object.keys(selectedIds).filter(function (k) { return selectedIds[k]; }).length;
    var btn = document.getElementById('ev-bulk-archive');
    btn.disabled = count === 0;
    btn.textContent = count > 0 ? 'Lưu trữ mục chọn (' + count + ')' : 'Lưu trữ mục chọn';
  }

  function render() {
    if (!store) return;
    var q = document.getElementById('ev-search').value.trim().toLowerCase();
    var pFilter = document.getElementById('ev-period-filter').value;
    var sortBy = document.getElementById('ev-sort').value;

    var activeCount = store.events.filter(function (e) { return e.status === 'active'; }).length;
    var pendingCount = store.events.filter(function (e) { return e.status === 'pending'; }).length;
    var archCount = store.events.filter(function (e) { return e.status === 'archived'; }).length;
    document.getElementById('ev-side-stats').textContent = activeCount + ' công khai · ' + pendingCount + ' chờ duyệt · ' + archCount + ' lưu trữ.';

    var rows = store.events.filter(function (e) {
      if (pFilter !== 'all' && e.periodId !== pFilter) return false;
      if (!q) return true;
      var hay = (e.code + ' ' + e.name + ' ' + e.startYear + ' ' + e.endYear + ' ' + periodById(e.periodId).name).toLowerCase();
      return hay.indexOf(q) !== -1;
    }).slice();

    rows.sort(function (a, b) {
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'vi');
      if (sortBy === 'status') return a.status.localeCompare(b.status);
      return Number(a.startYear) - Number(b.startYear);
    });

    var tbody = document.getElementById('ev-tbody');
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="ad-empty-cell" style="text-align:center;color:var(--muted);padding:20px">Không có sự kiện khớp bộ lọc hiện tại.</td></tr>';
      return;
    }

    tbody.innerHTML = rows.map(function (e) {
      var p = periodById(e.periodId);
      var checked = selectedIds[e.id] ? ' checked' : '';
      var isArch = e.status === 'archived';
      var thumb = SV2.eventThumb(e, p.color);
      var fb = SV2.eventFallbackSvg ? SV2.eventFallbackSvg(e, p.color) : thumb;
      var archBtn = isArch
        ? '<button type="button" class="bt bt-j bt-xs" data-act="restore" data-id="' + e.id + '">Khôi phục</button>'
        : '<button type="button" class="bt bt-o bt-xs" data-act="archive" data-id="' + e.id + '">Lưu trữ</button>';
      return (
        '<tr class="' + (isArch ? 'arch' : '') + '">' +
          '<td data-label=""><input type="checkbox" class="tc-check" data-pick="' + e.id + '"' + checked + ' aria-label="Chọn ' + SV.ui.escapeHtml(e.name) + '"></td>' +
          '<td data-label="#" class="mono"><b>' + SV.ui.escapeHtml(e.code) + '</b></td>' +
          '<td data-label="Sự kiện"><div class="tc-ev-cell"><img class="tc-ev-thumb" src="' + SV.ui.escapeHtml(thumb) + '" data-fb="' + SV.ui.escapeHtml(fb) + '" onerror="this.onerror=null;this.src=this.dataset.fb" alt="" loading="lazy"><b>' + SV.ui.escapeHtml(e.name) + '</b></div></td>' +
          '<td data-label="Thời kỳ"><span class="tc-era-tag"><i class="tc-era-dot" style="background:' + SV.ui.escapeHtml(p.color) + '"></i>' + SV.ui.escapeHtml(p.name) + '</span></td>' +
          '<td data-label="Năm" class="mono">' + SV.ui.escapeHtml(SV2.formatYearRange(e.startYear, e.endYear)) + '</td>' +
          '<td data-label="Trạng thái">' + statusBadge(e.status) + '</td>' +
          '<td data-label="Thao tác"><div class="tc-row-actions">' +
            '<button type="button" class="bt bt-o bt-xs" data-act="edit" data-id="' + e.id + '">Sửa</button>' +
            (isArch ? '' : '<a class="bt bt-o bt-xs" href="teacher-timeline-build.html?addEvent=' + encodeURIComponent(e.id) + '" title="Đưa sự kiện lên Trục thời gian">🕰</a>') +
            (isArch ? '' : '<a class="bt bt-o bt-xs" href="teacher-causality-build.html?from=' + encodeURIComponent(e.id) + '" title="Nối quan hệ Nhân – quả từ sự kiện này">🔗</a>') +
            archBtn +
            '<button type="button" class="bt bt-o bt-xs" data-act="delete" data-id="' + e.id + '">Xóa</button>' +
          '</div></td>' +
        '</tr>'
      );
    }).join('');

    var tableWrap = document.getElementById('ev-table-wrap');
    var galEl = document.getElementById('ev-gallery');
    if (tableWrap && galEl) {
      tableWrap.hidden = viewMode !== 'table';
      galEl.hidden = viewMode !== 'gallery';
      if (viewMode === 'gallery') {
        galEl.innerHTML = rows.map(function (e) {
          var p = periodById(e.periodId);
          var isArch = e.status === 'archived';
          var thumb = SV2.eventThumb(e, p.color);
          var fb = SV2.eventFallbackSvg ? SV2.eventFallbackSvg(e, p.color) : thumb;
          return (
            '<article class="tc-gal-card' + (isArch ? ' arch' : '') + '">' +
              '<img src="' + SV.ui.escapeHtml(thumb) + '" data-fb="' + SV.ui.escapeHtml(fb) + '" onerror="this.onerror=null;this.src=this.dataset.fb" alt="' + SV.ui.escapeHtml(e.name) + '" loading="lazy">' +
              '<div class="tc-gal-body">' +
                '<div class="m-row between"><span class="tc-era-tag"><i class="tc-era-dot" style="background:' + SV.ui.escapeHtml(p.color) + '"></i>' + SV.ui.escapeHtml(p.name) + '</span>' + statusBadge(e.status) + '</div>' +
                '<h3>' + SV.ui.escapeHtml(e.code + ' · ' + e.name) + '</h3>' +
                '<p>' + SV.ui.escapeHtml(e.description || 'Chưa có mô tả chi tiết.') + '</p>' +
                '<div class="tc-row-actions">' +
                  '<button type="button" class="bt bt-o bt-xs" data-gal-edit="' + e.id + '">Sửa</button>' +
                  (isArch ? '' : '<a class="bt bt-o bt-xs" href="teacher-timeline-build.html?addEvent=' + encodeURIComponent(e.id) + '">🕰 Trục</a>') +
                  (isArch ? '' : '<a class="bt bt-o bt-xs" href="teacher-causality-build.html?from=' + encodeURIComponent(e.id) + '">🔗 Nhân quả</a>') +
                '</div>' +
              '</div>' +
            '</article>'
          );
        }).join('');
      }
    }
    updateBulkBtn();
  }

  function populatePeriods() {
    var filterSel = document.getElementById('ev-period-filter');
    var formSel = document.getElementById('ev-period');
    filterSel.innerHTML = '<option value="all">Mọi thời kỳ</option>' + periods.map(function (p) {
      return '<option value="' + SV.ui.escapeHtml(p.id) + '">' + SV.ui.escapeHtml(p.name) + '</option>';
    }).join('');
    formSel.innerHTML = periods.map(function (p) {
      return '<option value="' + SV.ui.escapeHtml(p.id) + '">' + SV.ui.escapeHtml(p.name) + '</option>';
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    SV.ui.initShell();
    var app = document.getElementById('app');

    document.getElementById('ev-search').addEventListener('input', SV.ui.debounce(render, 150));
    document.getElementById('ev-period-filter').addEventListener('change', render);
    document.getElementById('ev-sort').addEventListener('change', render);

    document.getElementById('ev-new-btn').addEventListener('click', function () {
      resetForm();
      document.getElementById('ev-name').focus();
    });
    document.getElementById('ev-cancel-btn').addEventListener('click', resetForm);

    // AI suggestion demo (Input -> Result -> Explanation -> Accept/Reject)
    var aiPanel = document.getElementById('ev-ai-panel');
    document.getElementById('ev-ai-btn').addEventListener('click', function () {
      aiPanel.hidden = false;
      aiPanel.innerHTML =
        '<div class="mc-h" style="margin-bottom:6px"><span>✨ Gợi ý sự kiện mới (AI mô phỏng)</span><span class="bd b-warn">Cần GV kiểm duyệt</span></div>' +
        '<p style="font-size:12.5px;margin-bottom:8px"><b>Đề xuất:</b> <em>Chiến thắng Rạch Gầm – Xoài Mút (1785)</em> · Thời kỳ: Nam – Bắc &amp; Tây Sơn.<br>' +
        '<span style="color:var(--muted)">Giải thích: Sự kiện bản lề khẳng định tài thao lược của Nguyễn Huệ trước chiến thắng Ngọc Hồi – Đống Đa (1789), giúp học sinh nối chuỗi nhân – quả giai đoạn Tây Sơn.</span></p>' +
        '<div class="m-row">' +
          '<button type="button" class="bt bt-j bt-xs" id="ev-ai-accept">Chấp nhận vào form</button>' +
          '<button type="button" class="bt bt-o bt-xs" id="ev-ai-dismiss">Bỏ qua</button>' +
        '</div>';
      document.getElementById('ev-ai-accept').addEventListener('click', function () {
        resetForm();
        document.getElementById('ev-name').value = 'Chiến thắng Rạch Gầm – Xoài Mút';
        document.getElementById('ev-period').value = 's09';
        document.getElementById('ev-start').value = 1785;
        document.getElementById('ev-end').value = 1785;
        document.getElementById('ev-desc').value = 'Nguyễn Huệ đánh tan 5 vạn quân Xiêm xâm lược trên sông Tiền năm 1785.';
        aiPanel.hidden = true;
        SV.ui.toast('Đã điền gợi ý vào form — kiểm tra lại rồi bấm Lưu sự kiện.', 'ok');
      });
      document.getElementById('ev-ai-dismiss').addEventListener('click', function () {
        aiPanel.hidden = true;
      });
    });

    document.getElementById('ev-select-all').addEventListener('change', function (ev) {
      var checked = ev.target.checked;
      document.querySelectorAll('#ev-tbody [data-pick]').forEach(function (cb) {
        cb.checked = checked;
        selectedIds[cb.dataset.pick] = checked;
      });
      updateBulkBtn();
    });

    document.getElementById('ev-bulk-archive').addEventListener('click', function () {
      var ids = Object.keys(selectedIds).filter(function (k) { return selectedIds[k]; });
      if (!ids.length) return;
      store.events.forEach(function (e) {
        if (ids.indexOf(e.id) !== -1) e.status = 'archived';
      });
      selectedIds = {};
      document.getElementById('ev-select-all').checked = false;
      SV2.save(store);
      render();
      SV.ui.toast('Đã lưu trữ ' + ids.length + ' sự kiện được chọn.', 'ok');
    });

    document.getElementById('ev-tbody').addEventListener('change', function (ev) {
      var cb = ev.target.closest('[data-pick]');
      if (!cb) return;
      selectedIds[cb.dataset.pick] = cb.checked;
      updateBulkBtn();
    });

    document.getElementById('ev-tbody').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-act]');
      if (!btn) return;
      var id = btn.dataset.id;
      var act = btn.dataset.act;
      var item = store.events.find(function (e) { return e.id === id; });
      if (!item) return;

      if (act === 'edit') {
        fillForm(item);
      } else if (act === 'archive') {
        item.status = 'archived';
        SV2.save(store);
        if (SV.api.logAudit) {
          SV.api.logAudit({ actor: 'GV Hoàng Thị Hoa', action: 'Lưu trữ sự kiện', target: item.name }).catch(function () { /* ignore */ });
        }
        render();
        SV.ui.toast('Đã lưu trữ sự kiện “' + item.name + '”.', 'warn');
      } else if (act === 'restore') {
        item.status = 'active';
        SV2.save(store);
        if (SV.api.logAudit) {
          SV.api.logAudit({ actor: 'GV Hoàng Thị Hoa', action: 'Khôi phục sự kiện', target: item.name }).catch(function () { /* ignore */ });
        }
        render();
        SV.ui.toast('Đã khôi phục sự kiện “' + item.name + '”.', 'ok');
      } else if (act === 'delete') {
        SV.ui.confirmDialog({
          title: 'Xóa sự kiện?',
          message: 'Khuyến nghị dùng Lưu trữ thay vì xóa vĩnh viễn. Bạn vẫn muốn xóa “' + item.name + '”?',
          confirmText: 'Xóa'
        }).then(function (ok) {
          if (!ok) return;
          store.events = store.events.filter(function (e) { return e.id !== id; });
          SV2.save(store);
          if (SV.api.logAudit) {
            SV.api.logAudit({ actor: 'GV Hoàng Thị Hoa', action: 'Xóa sự kiện', target: item.name }).catch(function () { /* ignore */ });
          }
          render();
          SV.ui.toast('Đã xóa sự kiện.', 'warn');
        });
      }
    });

    document.getElementById('ev-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!validateForm()) {
        SV.ui.toast('Vui lòng sửa các trường bị báo đỏ trước khi lưu.', 'err');
        return;
      }
      var id = document.getElementById('ev-id').value;
      var payload = {
        name: document.getElementById('ev-name').value.trim(),
        periodId: document.getElementById('ev-period').value,
        startYear: Number(document.getElementById('ev-start').value),
        endYear: Number(document.getElementById('ev-end').value),
        imageUrl: document.getElementById('ev-image').value.trim(),
        description: document.getElementById('ev-desc').value.trim()
      };

      if (id) {
        var existing = store.events.find(function (e) { return e.id === id; });
        if (existing) Object.assign(existing, payload);
        SV2.save(store);
        if (SV.api.logAudit) {
          SV.api.logAudit({ actor: 'GV Hoàng Thị Hoa', action: 'Cập nhật sự kiện', target: payload.name }).catch(function () { /* ignore */ });
        }
        render();
        resetForm();
        SV.ui.toast('Đã cập nhật sự kiện.', 'ok');
      } else {
        var nextNum = store.events.length + 1;
        store.events.push(Object.assign({
          id: 'ev' + Date.now(),
          code: String(nextNum),
          status: 'pending'
        }, payload));
        SV2.save(store);
        if (SV.api.logAudit) {
          SV.api.logAudit({ actor: 'GV Hoàng Thị Hoa', action: 'Thêm sự kiện mới (chờ duyệt)', target: payload.name }).catch(function () { /* ignore */ });
        }
        render();
        resetForm();
        SV.ui.toast('Thành công: Sự kiện đã lưu vào kho ở trạng thái Đang chờ duyệt.', 'ok');
      }
    });

    var viewBtn = document.getElementById('ev-view-toggle');
    if (viewBtn) {
      viewBtn.addEventListener('click', function () {
        viewMode = viewMode === 'table' ? 'gallery' : 'table';
        viewBtn.setAttribute('aria-pressed', String(viewMode === 'gallery'));
        viewBtn.textContent = viewMode === 'gallery' ? '📋 Dạng bảng' : '🖼 Gallery minh họa';
        render();
      });
    }
    var galEl = document.getElementById('ev-gallery');
    if (galEl) {
      galEl.addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-gal-edit]');
        if (!btn) return;
        var item = store.events.find(function (e) { return e.id === btn.dataset.galEdit; });
        if (item) fillForm(item);
      });
    }
    ['ev-image', 'ev-period', 'ev-start', 'ev-end'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', updateImgPreview);
      if (el) el.addEventListener('change', updateImgPreview);
    });

    SV.ui.runView(app, function () {
      return Promise.all([SV.api.get('subjects'), SV2.wait(180)]).then(function (res) {
        periods = res[0] || [];
        store = SV2.load();
        return store.events;
      });
    }, {
      isEmpty: function (rows) { return !rows || rows.length === 0; },
      render: function () {
        populatePeriods();
        updateImgPreview();
        render();
      },
      errorDetail: 'ERR_EVENT_504 — không tải được kho sự kiện.'
    });
  });
})();

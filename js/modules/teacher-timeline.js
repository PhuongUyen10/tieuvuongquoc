/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/teacher-timeline.js
   [SV2-04] Dựng trục thời gian: click pool to add, drag-drop reorder, edit properties, preview & publish
   ============================================================ */
(function () {
  'use strict';

  var store = null;
  var selectedIdx = 0;
  var dragFromIdx = null;

  function isOutOfOrder(list) {
    for (var i = 1; i < list.length; i++) {
      if (Number(list[i].year) < Number(list[i - 1].year)) return true;
    }
    return false;
  }

  function syncPropertyForm() {
    var list = store.timeline.milestones;
    var labelEl = document.getElementById('tl-label');
    var noteEl = document.getElementById('tl-note');
    var yearEl = document.getElementById('tl-year');
    var applyBtn = document.getElementById('tl-apply-btn');
    var hintEl = document.getElementById('tl-prop-hint');

    if (!list.length || selectedIdx < 0 || selectedIdx >= list.length) {
      labelEl.value = '';
      noteEl.value = '';
      yearEl.value = '';
      labelEl.disabled = noteEl.disabled = yearEl.disabled = applyBtn.disabled = true;
      hintEl.textContent = 'Chưa chọn mốc';
      return;
    }

    var m = list[selectedIdx];
    labelEl.disabled = noteEl.disabled = yearEl.disabled = applyBtn.disabled = false;
    labelEl.value = m.label;
    noteEl.value = m.note || '';
    yearEl.value = m.year;
    hintEl.textContent = 'Mốc #' + (selectedIdx + 1);
  }

  function render() {
    if (!store) return;
    var list = store.timeline.milestones;
    var usedIds = {};
    list.forEach(function (m) { usedIds[m.eventId] = true; });

    // Status & publish button
    var pubBtn = document.getElementById('tl-publish-btn');
    pubBtn.disabled = list.length === 0;
    document.getElementById('tl-count-badge').textContent = list.length + ' mốc';
    var stText = store.timeline.status === 'published' ? 'Đã công khai' : (store.timeline.status === 'pending' ? 'Đang chờ duyệt' : 'Bản nháp');
    document.getElementById('tl-side-status').textContent = stText + ' · ' + list.length + ' mốc';

    // Chronological warning
    var warnEl = document.getElementById('tl-order-warn');
    if (isOutOfOrder(list)) {
      warnEl.hidden = false;
      warnEl.innerHTML = '<b>Cảnh báo niên đại:</b> Thứ tự các mốc hiện chưa tăng dần theo năm. Hãy kéo thả lại hoặc bấm <b>⇅ Tự sắp xếp theo năm</b> trước khi công khai.';
    } else {
      warnEl.hidden = true;
    }

    // Event pool
    var q = document.getElementById('tl-pool-search').value.trim().toLowerCase();
    var poolEvents = store.events.filter(function (e) {
      if (e.status === 'archived') return false;
      if (!q) return true;
      return (e.code + ' ' + e.name + ' ' + e.startYear).toLowerCase().indexOf(q) !== -1;
    });
    document.getElementById('tl-pool-count').textContent = poolEvents.length + ' sự kiện';
    document.getElementById('tl-pool').innerHTML = poolEvents.map(function (e) {
      var inTl = !!usedIds[e.id];
      return (
        '<button type="button" class="tc-pool-item' + (inTl ? ' in-tl' : '') + '" data-add="' + e.id + '"' + (inTl ? ' disabled' : '') + '>' +
          '<span class="tc-plus">' + (inTl ? '✓' : '+') + '</span>' +
          '<span>' + SV.ui.escapeHtml(e.code) + ' · ' + SV.ui.escapeHtml(e.name) + '</span>' +
        '</button>'
      );
    }).join('');

    // Timeline list
    var listEl = document.getElementById('tl-list');
    if (!list.length) {
      listEl.innerHTML = '<div class="box-empty"><span class="bd b-empty">Trục trống</span><div class="t">Chưa có mốc nào trên trục</div><div class="d">Bấm vào sự kiện ở cột “Kho sự kiện” bên trái để thêm mốc đầu tiên.</div></div>';
    } else {
      listEl.innerHTML = list.map(function (m, idx) {
        var sel = idx === selectedIdx ? ' selected' : '';
        var evObj = store.events.find(function (e) { return e.id === m.eventId; }) || { id: m.eventId, code: String(idx + 1), startYear: m.year, endYear: m.year };
        var thumb = SV2.eventThumb(evObj);
        var fb = SV2.eventFallbackSvg ? SV2.eventFallbackSvg(evObj) : thumb;
        return (
          '<div class="tc-tl-item' + sel + '" draggable="true" data-idx="' + idx + '">' +
            '<span class="tc-drag-handle" aria-hidden="true" title="Kéo để sắp xếp">≡</span>' +
            '<img class="tc-tl-thumb" src="' + SV.ui.escapeHtml(thumb) + '" data-fb="' + SV.ui.escapeHtml(fb) + '" onerror="this.onerror=null;this.src=this.dataset.fb" alt="" loading="lazy">' +
            '<span class="tc-year-pill">' + SV.ui.escapeHtml(SV2.formatYear(m.year)) + '</span>' +
            '<div class="tc-tl-title">' +
              SV.ui.escapeHtml(m.label) +
              (m.note ? '<span class="tc-tl-note">' + SV.ui.escapeHtml(m.note) + '</span>' : '') +
            '</div>' +
            '<button type="button" class="bt bt-o bt-xs" data-select="' + idx + '">Sửa</button>' +
            '<button type="button" class="bt bt-o bt-xs" data-remove="' + idx + '" aria-label="Xóa mốc">✕</button>' +
          '</div>'
        );
      }).join('');
    }

    syncPropertyForm();
  }

  document.addEventListener('DOMContentLoaded', function () {
    SV.ui.initShell();
    var app = document.getElementById('app');

    document.getElementById('tl-pool-search').addEventListener('input', SV.ui.debounce(render, 140));

    document.getElementById('tl-pool').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-add]');
      if (!btn || btn.disabled) return;
      var event = store.events.find(function (e) { return e.id === btn.dataset.add; });
      if (!event) return;
      store.timeline.milestones.push({
        eventId: event.id,
        label: event.name,
        year: event.startYear,
        note: event.description || ''
      });
      selectedIdx = store.timeline.milestones.length - 1;
      SV2.save(store);
      render();
      SV.ui.toast('Đã thêm mốc “' + event.name + '” vào trục.', 'ok');
    });

    var listEl = document.getElementById('tl-list');
    listEl.addEventListener('click', function (ev) {
      var rem = ev.target.closest('[data-remove]');
      if (rem) {
        var idx = Number(rem.dataset.remove);
        store.timeline.milestones.splice(idx, 1);
        if (selectedIdx >= store.timeline.milestones.length) selectedIdx = store.timeline.milestones.length - 1;
        SV2.save(store);
        render();
        SV.ui.toast('Đã gỡ mốc khỏi trục.', 'warn');
        return;
      }
      var sel = ev.target.closest('[data-select]') || ev.target.closest('.tc-tl-item');
      if (sel) {
        selectedIdx = Number(sel.dataset.select !== undefined ? sel.dataset.select : sel.dataset.idx);
        render();
      }
    });

    // HTML5 Drag & Drop reorder
    listEl.addEventListener('dragstart', function (ev) {
      var item = ev.target.closest('.tc-tl-item');
      if (!item) return;
      dragFromIdx = Number(item.dataset.idx);
      item.classList.add('dragging');
      ev.dataTransfer.effectAllowed = 'move';
    });
    listEl.addEventListener('dragend', function () {
      dragFromIdx = null;
      listEl.querySelectorAll('.tc-tl-item').forEach(function (el) { el.classList.remove('dragging', 'drag-over'); });
    });
    listEl.addEventListener('dragover', function (ev) {
      ev.preventDefault();
      var item = ev.target.closest('.tc-tl-item');
      if (!item) return;
      listEl.querySelectorAll('.tc-tl-item').forEach(function (el) { el.classList.remove('drag-over'); });
      item.classList.add('drag-over');
    });
    listEl.addEventListener('drop', function (ev) {
      ev.preventDefault();
      var item = ev.target.closest('.tc-tl-item');
      if (!item || dragFromIdx === null) return;
      var toIdx = Number(item.dataset.idx);
      if (toIdx === dragFromIdx) return;
      var moved = store.timeline.milestones.splice(dragFromIdx, 1)[0];
      store.timeline.milestones.splice(toIdx, 0, moved);
      selectedIdx = toIdx;
      SV2.save(store);
      render();
      SV.ui.toast('Đã đổi thứ tự mốc trên trục.', 'ok');
    });

    // Apply milestone edits
    document.getElementById('tl-prop-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (selectedIdx < 0 || selectedIdx >= store.timeline.milestones.length) return;
      var label = document.getElementById('tl-label').value.trim();
      var yearRaw = document.getElementById('tl-year').value.trim();
      var year = Number(yearRaw);
      var okL = label.length > 0;
      var okY = yearRaw !== '' && !isNaN(year);
      document.getElementById('tl-f-label').classList.toggle('bad', !okL);
      document.getElementById('tl-f-year').classList.toggle('bad', !okY);
      if (!okL || !okY) return;

      var m = store.timeline.milestones[selectedIdx];
      m.label = label;
      m.note = document.getElementById('tl-note').value.trim();
      m.year = year;
      SV2.save(store);
      render();
      SV.ui.toast('Đã cập nhật thuộc tính mốc.', 'ok');
    });

    // Sort chronologically
    document.getElementById('tl-sort-btn').addEventListener('click', function () {
      store.timeline.milestones.sort(function (a, b) { return Number(a.year) - Number(b.year); });
      selectedIdx = 0;
      SV2.save(store);
      render();
      SV.ui.toast('Đã sắp xếp toàn bộ mốc theo trình tự niên đại.', 'ok');
    });

    // Preview modal
    var dlg = document.getElementById('tl-preview-modal');
    document.getElementById('tl-preview-btn').addEventListener('click', function () {
      var track = document.getElementById('tl-preview-track');
      var list = store.timeline.milestones;
      track.innerHTML = list.length
        ? list.map(function (m, idx) {
            var evObj = store.events.find(function (e) { return e.id === m.eventId; }) || { id: m.eventId, code: String(idx + 1), startYear: m.year, endYear: m.year };
            var thumb = SV2.eventThumb(evObj);
            var fb = SV2.eventFallbackSvg ? SV2.eventFallbackSvg(evObj) : thumb;
            return '<div class="tc-preview-node">' +
              '<img class="tc-preview-img" src="' + SV.ui.escapeHtml(thumb) + '" data-fb="' + SV.ui.escapeHtml(fb) + '" onerror="this.onerror=null;this.src=this.dataset.fb" alt="' + SV.ui.escapeHtml(m.label) + '">' +
              '<div class="yr">' + SV.ui.escapeHtml(SV2.formatYear(m.year)) + '</div>' +
              '<div class="nm">' + SV.ui.escapeHtml(m.label) + '</div>' +
              '<div class="nt">' + SV.ui.escapeHtml(m.note || 'Chưa có ghi chú giảng dạy.') + '</div>' +
            '</div>';
          }).join('')
        : '<div class="box-empty" style="width:100%"><div class="t">Trục chưa có mốc nào để xem trước.</div></div>';
      try { dlg.showModal(); } catch (e) { /* fallback */ }
    });
    document.getElementById('tl-preview-close').addEventListener('click', function () { dlg.close(); });
    document.getElementById('tl-preview-ok').addEventListener('click', function () { dlg.close(); });

    // Publish timeline
    document.getElementById('tl-publish-btn').addEventListener('click', function () {
      if (!store.timeline.milestones.length) return;
      if (isOutOfOrder(store.timeline.milestones)) {
        SV.ui.toast('Thứ tự mốc đang sai niên đại — hãy bấm Tự sắp xếp theo năm trước!', 'warn');
        return;
      }
      store.timeline.status = 'published';
      SV2.save(store);
      if (SV.api.logAudit) {
        SV.api.logAudit({
          actor: 'GV Hoàng Thị Hoa',
          action: 'Công khai trục thời gian',
          target: store.timeline.title + ' (' + store.timeline.milestones.length + ' mốc)'
        }).catch(function () { /* ignore */ });
      }
      render();
      SV.ui.toast('Thành công: Trục thời gian đã công khai cho Học sinh!', 'ok');
    });

    SV.ui.runView(app, function () {
      return SV2.wait(180).then(function () {
        store = SV2.load();
        var addId = new URLSearchParams(location.search).get('addEvent');
        if (addId) {
          var existingIdx = store.timeline.milestones.findIndex(function (m) { return m.eventId === addId; });
          if (existingIdx !== -1) {
            selectedIdx = existingIdx;
          } else {
            var evObj = store.events.find(function (e) { return e.id === addId; });
            if (evObj) {
              store.timeline.milestones.push({ eventId: evObj.id, label: evObj.name, year: evObj.startYear, note: evObj.description || '' });
              selectedIdx = store.timeline.milestones.length - 1;
              SV2.save(store);
              setTimeout(function () { SV.ui.toast('Đã chuyển tiếp & gắn mốc “' + evObj.name + '” lên trục.', 'ok'); }, 220);
            }
          }
        }
        return store.timeline;
      });
    }, {
      isEmpty: function (t) { return !t; },
      render: function () { render(); },
      errorDetail: 'ERR_TL_500 — không tải được trục đang dựng.'
    });
  });
})();

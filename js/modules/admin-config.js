/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/admin-config.js
   [SV3] Quản trị: giai đoạn lịch sử (subjects), chủ đề hiển thị,
         ngưỡng huy hiệu (config)
   ============================================================ */
(function () {
  'use strict';
  if (!window.SV) return;
  var api = SV.api, ui = SV.ui;
  ui.initShell();

  var root = document.getElementById('app');
  var tbody = document.getElementById('cf-list');
  if (!root || !tbody) return;

  var BASE_PALETTE = [
    '#B45309', '#A16207', '#6D28D9', '#0F766E', '#7E1B2C', '#C8963E',
    '#1D4ED8', '#DB2777', '#4D7C0F', '#475569', '#7C3AED', '#0E7490'
  ];
  var TOGGLE_MAP = [
    { id: 'cf-t1', key: 'causalHints', label: 'Hiện chú thích nhân quả trên trục' },
    { id: 'cf-t2', key: 'guestCausality', label: 'Cho phép Khách xem sơ đồ nhân quả' },
    { id: 'cf-t3', key: 'hideArchived', label: 'Tự ẩn học liệu lưu trữ khỏi công khai' }
  ];

  var state = {
    subjects: [],
    config: { toggles: { causalHints: true, guestCausality: false, hideArchived: true }, badgeThresholds: { bronze: 20, silver: 40, gold: 60 } },
    selectedId: 's06',
    mode: 'edit',
    color: '#C8963E',
    busy: false,
    bound: false
  };

  var els = {
    title: document.getElementById('cf-title'),
    meta: document.getElementById('cf-meta'),
    name: document.getElementById('cf-name'),
    from: document.getElementById('cf-from'),
    to: document.getElementById('cf-to'),
    colors: document.getElementById('cf-colors'),
    save: document.getElementById('cf-save'),
    reset: document.getElementById('cf-reset'),
    add: document.getElementById('cf-add'),
    error: document.getElementById('cf-error'),
    count: document.getElementById('cf-count')
  };

  ui.runView(root, function () {
    return Promise.all([api.get('subjects'), api.get('config')]);
  }, {
    errorDetail: 'ERR_CFG_500 — không tải được cấu hình hệ thống.',
    render: function (res) {
      state.subjects = sortSubjects(res[0]);
      state.config = res[1] || state.config;
      if (!state.subjects.some(function (s) { return s.id === state.selectedId; })) {
        state.selectedId = state.subjects.length ? state.subjects[0].id : null;
      }
      state.mode = state.selectedId ? 'edit' : 'create';
      var sel = currentSubject();
      state.color = sel ? safeColor(sel.color) : '#C8963E';
      if (!state.bound) { bind(); state.bound = true; }
      renderAll();
    }
  });

  function $(sel, r) { return (r || document).querySelector(sel); }
  function $$(sel, r) { return Array.prototype.slice.call((r || document).querySelectorAll(sel)); }
  function safeColor(c, fb) { return (typeof c === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c)) ? c : (fb || '#7E1B2C'); }
  function sortSubjects(list) {
    return list.slice().sort(function (a, b) { return Number(a.startYear) - Number(b.startYear); });
  }
  function currentSubject() {
    return state.subjects.find(function (s) { return s.id === state.selectedId; }) || null;
  }
  function currentPalette() {
    var palette = BASE_PALETTE.slice();
    state.subjects.forEach(function (s) {
      var c = safeColor(s.color, '');
      if (c && palette.indexOf(c) === -1) palette.push(c);
    });
    if (state.color && palette.indexOf(state.color) === -1) palette.push(state.color);
    return palette;
  }

  function bind() {
    tbody.addEventListener('click', onTableClick);
    if (els.add) els.add.addEventListener('click', startCreate);
    if (els.colors) els.colors.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-cfh]');
      if (!btn) return;
      state.color = btn.getAttribute('data-cfh');
      renderPalette();
    });
    if (els.save) els.save.addEventListener('click', onSave);
    if (els.reset) els.reset.addEventListener('click', function () {
      var sel = currentSubject();
      if (state.mode === 'create') {
        if (state.subjects.length) {
          state.mode = 'edit';
          state.selectedId = sel ? sel.id : state.subjects[0].id;
          state.color = safeColor(currentSubject().color);
          renderAll();
        }
      } else {
        state.color = sel ? safeColor(sel.color) : '#C8963E';
        renderAll();
        ui.toast('Đã khôi phục giá trị đang lưu.', '', 1700);
      }
    });
    [els.name, els.from, els.to].forEach(function (input) {
      if (!input) return;
      input.addEventListener('input', function () {
        var fld = input.closest('.fld');
        if (fld) fld.classList.remove('bad');
        input.setAttribute('aria-invalid', 'false');
        if (els.error) els.error.hidden = true;
      });
    });

    TOGGLE_MAP.forEach(function (item) {
      var btn = document.getElementById(item.id);
      if (!btn) return;
      btn.addEventListener('click', function () { toggleConfig(item.key, item.label, btn); });
    });

    var thSave = document.getElementById('cf-th-save');
    if (thSave) thSave.addEventListener('click', saveThresholds);
    ['cf-bronze', 'cf-silver', 'cf-gold'].forEach(function (id) {
      var input = document.getElementById(id);
      if (!input) return;
      input.addEventListener('input', function () {
        var fld = input.closest('.fld');
        if (fld) fld.classList.remove('bad');
        input.setAttribute('aria-invalid', 'false');
        updateThresholdPreview();
      });
    });
  }

  function renderAll() {
    renderTable();
    renderForm();
    renderToggles();
    renderThresholds();
  }

  /* ---------- Left: table of historical periods ---------- */
  function renderTable() {
    if (els.count) els.count.textContent = state.subjects.length + ' giai đoạn';
    if (!state.subjects.length) {
      tbody.innerHTML = '<tr class="ad-empty-row"><td colspan="5" class="ad-empty-cell">Chưa có giai đoạn nào — bấm “+ Thêm giai đoạn” để tạo mới.</td></tr>';
      ui.collapseRows(tbody.closest('table'), { limit: 6 });
      return;
    }
    tbody.innerHTML = state.subjects.map(function (s) {
      var color = safeColor(s.color);
      var arch = s.status === 'archived';
      var actions = '<button type="button" class="bt ' + (s.id === state.selectedId && state.mode === 'edit' ? 'bt-p' : 'bt-o') + ' bt-xs" data-cf-sel="' + ui.escapeHtml(s.id) + '">Sửa</button>';
      if (s.status === 'active') {
        actions += ' <button type="button" class="bt bt-o bt-xs" data-cf-status="disabled" data-cf-target="' + ui.escapeHtml(s.id) + '" title="Tạm ẩn khỏi công khai">Tạm ẩn</button>';
      } else if (s.status === 'disabled') {
        actions += ' <button type="button" class="bt bt-j bt-xs" data-cf-status="active" data-cf-target="' + ui.escapeHtml(s.id) + '">Bật lại</button>';
        actions += ' <button type="button" class="bt bt-o bt-xs" data-cf-status="archived" data-cf-target="' + ui.escapeHtml(s.id) + '">Lưu trữ</button>';
      } else if (s.status === 'archived') {
        actions += ' <button type="button" class="bt bt-j bt-xs" data-cf-status="active" data-cf-target="' + ui.escapeHtml(s.id) + '">Khôi phục</button>';
      }
      return '<tr class="' + (arch ? 'arch' : '') + '" data-cf-row="' + ui.escapeHtml(s.id) + '">' +
        '<td><span class="swatch" style="background:' + color + '"></span></td>' +
        '<td data-label="">' + '<b>' + ui.escapeHtml(s.name) + '</b>' +
        '<div class="hintline" style="margin-top:2px">' + ui.escapeHtml(s.code) + ' · ' + ui.statusBadge(s.status) + '</div></td>' +
        '<td data-label="Khoảng năm" class="mono" style="font-size:11px">' + ui.escapeHtml(String(s.startYear)) + ' – ' + ui.escapeHtml(String(s.endYear)) + '</td>' +
        '<td data-label="Mã màu" class="mono" style="font-size:11px">' + ui.escapeHtml(color.toUpperCase()) + '</td>' +
        '<td data-label="Thao tác"><div class="ad-actions">' + actions + '</div></td>' +
        '</tr>';
    }).join('');
    ui.collapseRows(tbody.closest('table'), { limit: 6 });
  }

  function onTableClick(ev) {
    var selBtn = ev.target.closest('[data-cf-sel]');
    if (selBtn) {
      selectSubject(selBtn.getAttribute('data-cf-sel'));
      return;
    }
    var statusBtn = ev.target.closest('[data-cf-status]');
    if (statusBtn) {
      changeStatus(statusBtn.getAttribute('data-cf-target'), statusBtn.getAttribute('data-cf-status'));
    }
  }

  function selectSubject(id) {
    var subj = state.subjects.find(function (s) { return s.id === id; });
    if (!subj) return;
    state.selectedId = id;
    state.mode = 'edit';
    state.color = safeColor(subj.color);
    if (els.error) els.error.hidden = true;
    renderTable();
    renderForm();
  }

  function startCreate() {
    state.mode = 'create';
    state.selectedId = null;
    state.color = '#C8963E';
    if (els.error) els.error.hidden = true;
    renderTable();
    renderForm();
    if (els.name) { els.name.focus(); els.name.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }

  /* ---------- Right: edit / create form ---------- */
  function renderForm() {
    var sel = state.mode === 'edit' ? currentSubject() : null;
    if (els.title) els.title.textContent = state.mode === 'create' ? 'Thêm giai đoạn lịch sử' : 'Sửa giai đoạn';
    if (els.meta) {
      els.meta.innerHTML = state.mode === 'create'
        ? '<span class="hintline">Giai đoạn mới sẽ hiển thị công khai ngay sau khi lưu.</span>'
        : (sel ? '<span class="hintline">Mã <span class="mono">' + ui.escapeHtml(sel.code) + '</span> · ' + ui.statusBadge(sel.status) +
          ' · cập nhật ' + ui.escapeHtml(ui.formatDate(sel.updatedAt, true)) + '</span>' : '');
    }
    if (els.name) els.name.value = sel ? (sel.name || '') : '';
    if (els.from) els.from.value = sel ? String(sel.startYear) : '';
    if (els.to) els.to.value = sel ? String(sel.endYear) : '';
    [els.name, els.from, els.to].forEach(function (input) {
      if (!input) return;
      var fld = input.closest('.fld');
      if (fld) fld.classList.remove('bad');
      input.setAttribute('aria-invalid', 'false');
    });
    if (els.save) {
      els.save.disabled = false;
      els.save.textContent = state.mode === 'create' ? 'Lưu giai đoạn mới' : 'Lưu cấu hình';
    }
    if (els.reset) els.reset.textContent = state.mode === 'create' ? 'Hủy thêm' : 'Hoàn tác';
    if (els.error) els.error.hidden = true;
    renderPalette();
  }

  function renderPalette() {
    if (!els.colors) return;
    els.colors.innerHTML = currentPalette().map(function (c) {
      var on = String(c).toLowerCase() === String(state.color).toLowerCase();
      return '<button type="button" class="swatch' + (on ? ' on' : '') + '" data-cfh="' + ui.escapeHtml(c) + '" style="background:' + safeColor(c) + '" aria-label="Màu ' + ui.escapeHtml(c) + '" aria-pressed="' + (on ? 'true' : 'false') + '"></button>';
    }).join('');
  }

  function markBad(input, message) {
    if (!input) return;
    var fld = input.closest('.fld');
    if (fld) {
      fld.classList.add('bad');
      var err = fld.querySelector('.err');
      if (err && message) err.textContent = message;
    }
    input.setAttribute('aria-invalid', 'true');
  }

  function overlaps(subjectId, from, to) {
    return state.subjects.find(function (o) {
      if (o.id === subjectId) return false;
      if (o.status === 'archived') return false;
      var a = Number(o.startYear), b = Number(o.endYear);
      return a < to && from < b;
    }) || null;
  }

  function validateForm() {
    var name = els.name ? els.name.value.trim() : '';
    var fromRaw = els.from ? els.from.value.trim() : '';
    var toRaw = els.to ? els.to.value.trim() : '';
    var errors = [];

    if (name.length < 3 || name.length > 80) {
      markBad(els.name, 'Tên từ 3–80 ký tự.');
      errors.push(els.name);
    }
    var isInt = function (v) { return /^-?\d+$/.test(v); };
    var from = isInt(fromRaw) ? parseInt(fromRaw, 10) : NaN;
    var to = isInt(toRaw) ? parseInt(toRaw, 10) : NaN;
    if (!isInt(fromRaw)) {
      markBad(els.from, 'Năm bắt đầu phải là số nguyên (có thể âm, ví dụ -2879).');
      errors.push(els.from);
    }
    if (!isInt(toRaw)) {
      markBad(els.to, 'Năm kết thúc phải là số nguyên.');
      errors.push(els.to);
    }
    if (isInt(fromRaw) && isInt(toRaw) && to <= from) {
      markBad(els.to, 'Năm kết thúc phải lớn hơn năm bắt đầu.');
      errors.push(els.to);
    } else if (isInt(fromRaw) && isInt(toRaw)) {
      var other = overlaps(state.mode === 'edit' && state.selectedId ? state.selectedId : null, from, to);
      if (other) {
        markBad(els.from, 'Khoảng năm chồng lấn với “' + other.name + '” (' + other.startYear + ' – ' + other.endYear + ').');
        if (errors.indexOf(els.from) === -1) errors.push(els.from);
      }
    }
    return { valid: errors.length === 0, errors: errors, name: name, from: from, to: to };
  }

  function nextCode() {
    var max = 0;
    state.subjects.forEach(function (s) {
      var m = /(\d+)$/.exec(String(s.code || ''));
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    var n = max + 1;
    var code = 'GD' + String(n).padStart(2, '0');
    while (state.subjects.some(function (s) { return s.code === code; })) {
      n += 1;
      code = 'GD' + String(n).padStart(2, '0');
    }
    return code;
  }

  function onSave() {
    if (state.busy) return;
    if (els.error) els.error.hidden = true;
    var res = validateForm();
    if (!res.valid) {
      if (res.errors[0]) res.errors[0].focus();
      ui.toast('Vui lòng kiểm tra lại các trường được đánh dấu.', 'warn');
      return;
    }
    state.busy = true;
    if (els.save) { els.save.disabled = true; els.save.textContent = 'Đang lưu…'; }

    var payload = { name: res.name, startYear: res.from, endYear: res.to, color: state.color };
    var promise;
    var wasCreate = state.mode === 'create';
    if (wasCreate) {
      promise = api.post('subjects', Object.assign({}, payload, {
        code: nextCode(),
        status: 'active',
        featured: false,
        description: 'Giai đoạn lịch sử được quản trị viên thêm mới.'
      })).then(function (created) {
        state.subjects = sortSubjects(state.subjects.concat([created]));
        state.selectedId = created.id;
        state.mode = 'edit';
        api.logAudit({ actor: 'Admin', action: 'Thêm giai đoạn lịch sử', target: created.name + ' (' + created.startYear + ' – ' + created.endYear + ')' });
        return created;
      });
    } else {
      var id = state.selectedId;
      promise = api.patch('subjects', id, payload).then(function (updated) {
        state.subjects = sortSubjects(state.subjects.map(function (s) { return s.id === id ? updated : s; }));
        api.logAudit({ actor: 'Admin', action: 'Cập nhật giai đoạn lịch sử', target: updated.name + ' (' + updated.startYear + ' – ' + updated.endYear + ')' });
        return updated;
      });
    }

    promise.then(function (saved) {
      state.color = safeColor(saved.color);
      renderAll();
      ui.toast(wasCreate ? 'Đã thêm giai đoạn “' + saved.name + '”.' : 'Đã lưu cấu hình giai đoạn “' + saved.name + '”.', 'ok');
    }).catch(function (err) {
      if (els.error) {
        els.error.hidden = false;
        els.error.textContent = 'Lưu cấu hình thất bại: ' + (err && err.message ? err.message : 'lỗi không xác định') + '. Vui lòng thử lại.';
      }
      ui.toast('Không lưu được cấu hình. Vui lòng thử lại.', 'err');
    }).then(function () {
      state.busy = false;
      if (els.save) {
        els.save.disabled = false;
        els.save.textContent = state.mode === 'create' ? 'Lưu giai đoạn mới' : 'Lưu cấu hình';
      }
    });
  }

  /* ---------- Row status actions: ẩn / bật / lưu trữ / khôi phục ---------- */
  function changeStatus(id, targetStatus) {
    if (state.busy) return;
    var subj = state.subjects.find(function (s) { return s.id === id; });
    if (!subj || subj.status === targetStatus) return;

    if (targetStatus === 'disabled' || targetStatus === 'archived') {
      ui.confirmDialog({
        title: targetStatus === 'archived' ? 'Lưu trữ giai đoạn' : 'Tạm ẩn giai đoạn',
        message: targetStatus === 'archived'
          ? 'Lưu trữ giai đoạn “' + subj.name + '”? Giai đoạn sẽ bị ẩn khỏi trang công khai và có thể khôi phục sau.'
          : 'Tạm ẩn giai đoạn “' + subj.name + '” khỏi trang công khai? Bạn có thể bật lại hoặc lưu trữ sau.',
        confirmText: targetStatus === 'archived' ? 'Lưu trữ' : 'Tạm ẩn',
        cancelText: 'Hủy'
      }).then(function (ok) {
        if (ok) applyStatusChange(subj, targetStatus);
      });
      return;
    }
    if (targetStatus === 'active') {
      var from = Number(subj.startYear), to = Number(subj.endYear);
      var other = overlaps(subj.id, from, to);
      if (other) {
        ui.toast('Không thể bật “' + subj.name + '”: khoảng năm chồng lấn với “' + other.name + '”.', 'err', 3600);
        return;
      }
      applyStatusChange(subj, 'active');
    }
  }

  function applyStatusChange(subj, targetStatus) {
    state.busy = true;
    var actionLabel = targetStatus === 'active' ? (subj.status === 'archived' ? 'Khôi phục giai đoạn' : 'Bật lại giai đoạn')
      : targetStatus === 'archived' ? 'Lưu trữ giai đoạn' : 'Tạm ẩn giai đoạn';
    api.patch('subjects', subj.id, { status: targetStatus }).then(function (updated) {
      state.subjects = sortSubjects(state.subjects.map(function (s) { return s.id === subj.id ? updated : s; }));
      if (state.selectedId === subj.id && state.mode === 'edit') state.color = safeColor(updated.color);
      renderAll();
      api.logAudit({ actor: 'Admin', action: actionLabel, target: updated.name + ' → ' + ui.statusInfo(targetStatus).label });
      ui.toast('Đã cập nhật trạng thái: ' + updated.name + ' → ' + ui.statusInfo(targetStatus).label + '.', 'ok');
    }).catch(function (err) {
      ui.toast('Không đổi được trạng thái: ' + (err && err.message ? err.message : 'lỗi không xác định'), 'err');
    }).then(function () { state.busy = false; });
  }

  /* ---------- Display toggles ---------- */
  function renderToggles() {
    var toggles = (state.config && state.config.toggles) || {};
    TOGGLE_MAP.forEach(function (item) {
      var btn = document.getElementById(item.id);
      if (!btn) return;
      var on = !!toggles[item.key];
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label', (on ? 'Đang bật: ' : 'Đang tắt: ') + item.label);
    });
  }

  function toggleConfig(key, label, btn) {
    if (state.busy) return;
    state.busy = true;
    var prev = !!(state.config.toggles && state.config.toggles[key]);
    var next = !prev;
    var optimistic = Object.assign({}, state.config.toggles || {});
    optimistic[key] = next;
    state.config = Object.assign({}, state.config, { toggles: optimistic });
    renderToggles();
    var patch = {};
    patch[key] = next;
    api.updateConfig({ toggles: patch }).then(function (cfg) {
      state.config = cfg;
      renderToggles();
      var text = (next ? 'Bật' : 'Tắt') + ': ' + label;
      ui.toast('Đã lưu cấu hình — ' + text + '.', 'ok');
      api.logAudit({ actor: 'Admin', action: 'Cập nhật cấu hình hiển thị', target: label + ': ' + (next ? 'BẬT' : 'TẮT') });
    }).catch(function (err) {
      var reverted = Object.assign({}, state.config.toggles || {});
      reverted[key] = prev;
      state.config = Object.assign({}, state.config, { toggles: reverted });
      renderToggles();
      ui.toast('Không lưu được cấu hình: ' + (err && err.message ? err.message : 'lỗi không xác định'), 'err');
    }).then(function () { state.busy = false; });
  }

  /* ---------- Badge thresholds ---------- */
  function readThresholds() {
    var b = document.getElementById('cf-bronze');
    var s = document.getElementById('cf-silver');
    var g = document.getElementById('cf-gold');
    return { fields: [b, s, g], raw: [b && b.value.trim(), s && s.value.trim(), g && g.value.trim()] };
  }

  function renderThresholds() {
    var th = (state.config && state.config.badgeThresholds) || { bronze: 20, silver: 40, gold: 60 };
    var b = document.getElementById('cf-bronze');
    var s = document.getElementById('cf-silver');
    var g = document.getElementById('cf-gold');
    if (b) b.value = th.bronze;
    if (s) s.value = th.silver;
    if (g) g.value = th.gold;
    [b, s, g].forEach(function (input) {
      if (!input) return;
      var fld = input.closest('.fld');
      if (fld) fld.classList.remove('bad');
      input.setAttribute('aria-invalid', 'false');
    });
    updateThresholdPreview();
  }

  function updateThresholdPreview() {
    var box = document.getElementById('cf-th-preview');
    if (!box) return;
    var vals = ['cf-bronze', 'cf-silver', 'cf-gold'].map(function (id) {
      var el = document.getElementById(id);
      var n = parseInt(el && el.value, 10);
      return isNaN(n) ? '?' : n;
    });
    box.innerHTML =
      '<span class="bd" style="background:#FEF3C7;color:#92400E;border-color:#FDE68A">🥉 Đồng ≥ ' + ui.escapeHtml(vals[0]) + ' điểm</span>' +
      '<span class="bd" style="background:#F1F5F9;color:#334155;border-color:#CBD5E1">🥈 Bạc ≥ ' + ui.escapeHtml(vals[1]) + ' điểm</span>' +
      '<span class="bd" style="background:#FEF9C3;color:#854D0E;border-color:#FDE047">🥇 Vàng ≥ ' + ui.escapeHtml(vals[2]) + ' điểm</span>';
  }

  function markThBad(input, msg) {
    if (!input) return;
    var fld = input.closest('.fld');
    if (fld) {
      fld.classList.add('bad');
      var err = fld.querySelector('.err');
      if (err) err.textContent = msg;
    }
    input.setAttribute('aria-invalid', 'true');
  }

  function saveThresholds() {
    if (state.busy) return;
    var read = readThresholds();
    var bEl = read.fields[0], sEl = read.fields[1], gEl = read.fields[2];
    read.fields.forEach(function (input) {
      if (!input) return;
      var fld = input.closest('.fld');
      if (fld) fld.classList.remove('bad');
      input.setAttribute('aria-invalid', 'false');
    });
    var nums = read.raw.map(function (v) { return /^\d+$/.test(v) ? parseInt(v, 10) : NaN; });
    var errs = [];
    var labels = ['Đồng', 'Bạc', 'Vàng'];
    nums.forEach(function (n, i) {
      if (isNaN(n) || n < 1 || n > 1000) {
        markThBad(read.fields[i], 'Ngưỡng phải là số nguyên từ 1 đến 1000.');
        errs.push(read.fields[i]);
      }
    });
    if (!errs.length && !(nums[0] < nums[1] && nums[1] < nums[2])) {
      markThBad(sEl, 'Cần Đồng < Bạc < Vàng (hiện tại ' + nums[0] + ' / ' + nums[1] + ' / ' + nums[2] + ').');
      errs.push(sEl);
    }
    if (errs.length) {
      if (errs[0]) errs[0].focus();
      ui.toast('Vui lòng kiểm tra ngưỡng huy hiệu.', 'warn');
      return;
    }
    state.busy = true;
    var btn = document.getElementById('cf-th-save');
    if (btn) { btn.disabled = true; btn.textContent = 'Đang lưu…'; }
    api.updateConfig({ badgeThresholds: { bronze: nums[0], silver: nums[1], gold: nums[2] } }).then(function (cfg) {
      state.config = cfg;
      renderThresholds();
      ui.toast('Đã lưu ngưỡng huy hiệu: ' + labels[0] + ' ' + nums[0] + ' · ' + labels[1] + ' ' + nums[1] + ' · ' + labels[2] + ' ' + nums[2] + '.', 'ok');
      api.logAudit({ actor: 'Admin', action: 'Cập nhật ngưỡng huy hiệu', target: nums.join(' / ') });
    }).catch(function (err) {
      ui.toast('Không lưu được ngưỡng huy hiệu: ' + (err && err.message ? err.message : 'lỗi không xác định'), 'err');
    }).then(function () {
      state.busy = false;
      if (btn) { btn.disabled = false; btn.textContent = 'Lưu ngưỡng'; }
    });
  }
})();

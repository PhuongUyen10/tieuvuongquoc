/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/admin-users.js
   [SV3] Quản trị: CRUD tài khoản, duyệt GV, khóa mềm (soft-delete)
   ============================================================ */
(function () {
  'use strict';
  if (!window.SV) return;
  var api = SV.api, ui = SV.ui;
  ui.initShell();

  var root = document.getElementById('app');
  var tbody = document.getElementById('um-list');
  if (!root || !tbody) return;

  var state = {
    users: [],
    filters: { search: '', role: '', status: '' },
    busy: false,
    justCreatedId: null
  };

  var CLASS_OPTIONS = ['10A1', '10A2', '11A1', '12A1'];

  var els = {
    search: document.getElementById('um-search'),
    role: document.getElementById('um-role'),
    status: document.getElementById('um-status'),
    summary: document.getElementById('um-summary'),
    pendingBanner: document.getElementById('um-pending-banner'),
    form: document.getElementById('um-form'),
    name: document.getElementById('um-name'),
    email: document.getElementById('um-email'),
    roleNew: document.getElementById('um-role-new'),
    clsNew: document.getElementById('um-cls-new'),
    create: document.getElementById('um-create'),
    errBox: document.getElementById('um-error')
  };

  ui.runView(root, function () {
    return api.get('users');
  }, {
    errorDetail: 'ERR_USER_500 — không tải được danh sách tài khoản.',
    isEmpty: function (users) { return !users.length; },
    render: function (users) {
      state.users = users.slice();
      bind();
      renderAll();
    }
  });

  function bind() {
    if (els.search) {
      els.search.addEventListener('input', ui.debounce(function () {
        state.filters.search = els.search.value.trim().toLowerCase();
        renderAll();
      }, 160));
    }
    if (els.role) {
      els.role.addEventListener('change', function () {
        state.filters.role = els.role.value;
        renderAll();
      });
    }
    if (els.status) {
      els.status.addEventListener('change', function () {
        state.filters.status = els.status.value;
        renderAll();
      });
    }
    var newBtn = document.getElementById('um-new');
    if (newBtn) {
      newBtn.addEventListener('click', function () {
        if (els.form) {
          els.form.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (els.name) setTimeout(function () { els.name.focus(); }, 250);
        }
      });
    }
    var pendingFilter = document.getElementById('um-pending-filter');
    if (pendingFilter) {
      pendingFilter.addEventListener('click', function () {
        if (els.status) els.status.value = 'pending';
        state.filters.status = 'pending';
        renderAll();
        tbody.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    tbody.addEventListener('click', onTableClick);
    tbody.addEventListener('change', onTableChange);
    if (els.form) {
      els.form.addEventListener('submit', onCreate);
      if (els.name) els.name.addEventListener('input', function () { clearBad('um-name'); });
      if (els.email) els.email.addEventListener('input', function () { clearBad('um-email'); });
    }
    if (els.errBox) els.errBox.hidden = true;
  }

  function filteredUsers() {
    var f = state.filters;
    return state.users.filter(function (u) {
      if (f.role && u.role !== f.role) return false;
      if (f.status && u.status !== f.status) return false;
      if (f.search) {
        var hay = [u.name, u.email, u.className, u.id].join(' ').toLowerCase();
        if (hay.indexOf(f.search) === -1) return false;
      }
      return true;
    });
  }

  function counts() {
    var c = { total: state.users.length, active: 0, pending: 0, rejected: 0, disabled: 0, archived: 0 };
    state.users.forEach(function (u) { if (c[u.status] !== undefined) c[u.status] += 1; });
    c.pendingTeachers = state.users.filter(function (u) { return u.role === 'teacher' && u.status === 'pending'; }).length;
    return c;
  }

  function renderAll() {
    renderSummary();
    renderPendingBanner();
    renderList();
  }

  function renderSummary() {
    if (!els.summary) return;
    var c = counts();
    els.summary.innerHTML =
      '<span class="ad-pill">Tổng <b>' + c.total + '</b></span>' +
      '<span class="ad-pill">Hoạt động <b>' + c.active + '</b></span>' +
      '<span class="ad-pill">Chờ duyệt <b>' + c.pending + '</b></span>' +
      '<span class="ad-pill">Bị từ chối <b>' + c.rejected + '</b></span>' +
      '<span class="ad-pill">Vô hiệu hóa <b>' + c.disabled + '</b></span>' +
      '<span class="ad-pill">Lưu trữ <b>' + c.archived + '</b></span>';
  }

  function renderPendingBanner() {
    if (!els.pendingBanner) return;
    var c = counts();
    if (!c.pendingTeachers) {
      els.pendingBanner.hidden = true;
      return;
    }
    els.pendingBanner.hidden = false;
    els.pendingBanner.innerHTML = '<b>Đang chờ duyệt:</b> ' + c.pendingTeachers +
      ' tài khoản giáo viên mới đăng ký đang chờ duyệt. ' +
      '<button type="button" class="bt bt-h bt-xs" id="um-pending-filter" style="margin-left:8px">Xem hàng chờ</button>';
    var btn = document.getElementById('um-pending-filter');
    if (btn) {
      btn.addEventListener('click', function () {
        if (els.status) els.status.value = 'pending';
        state.filters.status = 'pending';
        renderAll();
        tbody.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  function roleOptions(selected) {
    return ['student', 'teacher', 'admin'].map(function (r) {
      return '<option value="' + r + '"' + (r === selected ? ' selected' : '') + '>' + ui.escapeHtml(ui.roleLabel(r)) + '</option>';
    }).join('');
  }

  function actionButtons(u) {
    var btns = ['<button type="button" class="bt bt-o bt-xs" data-um-edit="' + ui.escapeHtml(u.id) + '">Sửa</button>'];
    if (u.status === 'pending') {
      btns.push('<button type="button" class="bt bt-j bt-xs" data-um-approve="' + ui.escapeHtml(u.id) + '">Duyệt</button>');
      btns.push('<button type="button" class="bt bt-o bt-xs" data-um-reject="' + ui.escapeHtml(u.id) + '">Từ chối</button>');
    } else if (u.status === 'rejected') {
      btns.push('<button type="button" class="bt bt-j bt-xs" data-um-approve="' + ui.escapeHtml(u.id) + '">Duyệt lại</button>');
      btns.push('<button type="button" class="bt bt-o bt-xs" data-um-archive="' + ui.escapeHtml(u.id) + '">Lưu trữ</button>');
    } else if (u.status === 'disabled') {
      btns.push('<button type="button" class="bt bt-j bt-xs" data-um-toggle="' + ui.escapeHtml(u.id) + '">Mở khóa</button>');
      btns.push('<button type="button" class="bt bt-o bt-xs" data-um-archive="' + ui.escapeHtml(u.id) + '">Lưu trữ</button>');
    } else if (u.status === 'archived') {
      btns.push('<button type="button" class="bt bt-j bt-xs" data-um-restore="' + ui.escapeHtml(u.id) + '">Khôi phục</button>');
    } else {
      btns.push('<button type="button" class="bt bt-o bt-xs" data-um-toggle="' + ui.escapeHtml(u.id) + '">Vô hiệu hóa</button>');
      btns.push('<button type="button" class="bt bt-o bt-xs" data-um-archive="' + ui.escapeHtml(u.id) + '">Lưu trữ</button>');
    }
    return btns.join(' ');
  }

  function classOptions(selected) {
    var opts = CLASS_OPTIONS.slice();
    if (selected && selected !== '—' && opts.indexOf(selected) === -1) opts.push(selected);
    return opts.map(function (c) {
      return '<option value="' + ui.escapeHtml(c) + '"' + (c === selected ? ' selected' : '') + '>' + ui.escapeHtml(c) + '</option>';
    }).join('') + '<option value="—"' + (selected === '—' || !selected ? ' selected' : '') + '>— Chưa xếp lớp</option>';
  }

  function renderList() {
    var rows = filteredUsers();
    if (!rows.length) {
      var hasFilter = state.filters.search || state.filters.role || state.filters.status;
      tbody.innerHTML = '<tr class="ad-empty-row"><td colspan="6" class="ad-empty-cell">' +
        '<div style="font-weight:700;color:var(--text);margin-bottom:4px">Không tìm thấy tài khoản phù hợp</div>' +
        '<div>' + (hasFilter ? 'Thử từ khóa khác hoặc xóa bộ lọc để xem toàn bộ ' + state.users.length + ' tài khoản.' : 'Chưa có tài khoản nào trong hệ thống.') + '</div>' +
        (hasFilter ? '<div style="margin-top:8px"><button type="button" class="bt bt-o bt-xs" data-um-clear-filters>Xóa bộ lọc</button></div>' : '') +
        '</td></tr>';
      ui.collapseRows(tbody.closest('table'), { limit: 4 });
      return;
    }

    tbody.innerHTML = rows.map(function (u) {
      var arch = u.status === 'archived' || u.status === 'disabled';
      var isStudent = u.role === 'student';
      var clsCell = isStudent
        ? '<select class="inp ad-role-select" data-um-class="' + ui.escapeHtml(u.id) + '" aria-label="Lớp của ' + ui.escapeHtml(u.name) + '">' + classOptions(u.className || '—') + '</select>'
        : '<span class="hintline">—</span>';
      var avatarTone = u.role === 'teacher' ? 'background:var(--jade)' : (u.role === 'admin' ? 'background:var(--hue)' : 'background:var(--primary)');
      var statusTitle = u.statusReason ? ' title="' + ui.escapeHtml(u.statusReason) + '"' : '';
      var reasonLine = u.statusReason && arch
        ? '<div class="hintline" style="margin-top:2px;max-width:170px">' + ui.escapeHtml(u.statusReason) + '</div>'
        : '';
      return '<tr class="' + (arch ? 'arch' : '') + '" data-um-row="' + ui.escapeHtml(u.id) + '">' +
        '<td><div class="ad-user-main"><span class="ad-user-avatar" style="' + avatarTone + '">' + ui.escapeHtml(ui.initials(u.name)) + '</span>' +
        '<div><div class="ad-user-name">' + ui.escapeHtml(u.name) + (u.id === state.justCreatedId ? ' <span class="bd b-ok" style="margin-left:4px">Mới tạo</span>' : '') + '</div>' +
        '<div class="hintline">' + ui.escapeHtml(u.id) + ' · tham gia ' + ui.escapeHtml(ui.formatDate(u.joinedAt || u.createdAt)) + '</div></div></div></td>' +
        '<td data-label="Email"><span class="ad-user-email">' + ui.escapeHtml(u.email) + '</span></td>' +
        '<td data-label="Vai trò"><select class="inp ad-role-select" data-um-role="' + ui.escapeHtml(u.id) + '" aria-label="Vai trò của ' + ui.escapeHtml(u.name) + '">' + roleOptions(u.role) + '</select></td>' +
        '<td data-label="Lớp / khối">' + clsCell + '</td>' +
        '<td data-label="Trạng thái"><span' + statusTitle + '>' + ui.statusBadge(u.status) + '</span>' + reasonLine + '</td>' +
        '<td data-label="Thao tác"><div class="ad-actions">' + actionButtons(u) + '</div></td>' +
        '</tr>';
    }).join('');
    ui.collapseRows(tbody.closest('table'), { limit: 4 });
  }

  function findUser(id) {
    return state.users.find(function (u) { return u.id === id; }) || null;
  }
  function applyUser(updated) {
    var idx = state.users.findIndex(function (u) { return u.id === updated.id; });
    if (idx >= 0) state.users[idx] = updated;
    else state.users.push(updated);
  }
  function activeAdminCount() {
    return state.users.filter(function (u) { return u.role === 'admin' && u.status === 'active'; }).length;
  }
  function isLastActiveAdmin(user) {
    return user && user.role === 'admin' && user.status === 'active' && activeAdminCount() <= 1;
  }

  function onTableClick(ev) {
    if (ev.target.closest('[data-um-clear-filters]')) {
      clearFilters();
      return;
    }
    var el = ev.target.closest('button');
    if (!el) return;
    if (el.dataset.umEdit) handleEdit(el.dataset.umEdit);
    else if (el.dataset.umApprove) handleApprove(el.dataset.umApprove);
    else if (el.dataset.umReject) handleReject(el.dataset.umReject);
    else if (el.dataset.umToggle) handleToggle(el.dataset.umToggle);
    else if (el.dataset.umArchive) handleArchive(el.dataset.umArchive);
    else if (el.dataset.umRestore) handleRestore(el.dataset.umRestore);
  }

  function onTableChange(ev) {
    var clsSel = ev.target.closest('[data-um-class]');
    if (clsSel) {
      handleClassChange(clsSel.getAttribute('data-um-class'), clsSel.value, clsSel);
      return;
    }
    var sel = ev.target.closest('[data-um-role]');
    if (!sel) return;
    var id = sel.getAttribute('data-um-role');
    handleRoleChange(id, sel.value, sel);
  }

  function clearFilters() {
    state.filters = { search: '', role: '', status: '' };
    if (els.search) els.search.value = '';
    if (els.role) els.role.value = '';
    if (els.status) els.status.value = '';
    renderAll();
  }

  function busyGuard() {
    if (state.busy) return true;
    state.busy = true;
    return false;
  }

  function runAction(promise, okMessage, okType) {
    return promise.then(function (updated) {
      applyUser(updated);
      state.justCreatedId = null;
      renderAll();
      ui.toast(okMessage, okType || 'ok');
    }).catch(function (err) {
      ui.toast('Thao tác thất bại: ' + (err && err.message ? err.message : 'lỗi không xác định'), 'err');
      renderAll();
    }).then(function () { state.busy = false; });
  }

  function handleApprove(id) {
    var u = findUser(id);
    if (!u || busyGuard()) return;
    runAction(
      api.patch('users', id, { status: 'active', statusReason: '' }).then(function (updated) {
        api.logAudit({ actor: 'Admin', action: 'Duyệt tài khoản ' + (updated.role === 'teacher' ? 'GV' : ui.roleLabel(updated.role)), target: updated.email + ' → Hoạt động' });
        return updated;
      }),
      'Đã duyệt tài khoản ' + u.name + ' → Hoạt động.'
    );
  }

  function handleReject(id) {
    var u = findUser(id);
    if (!u || busyGuard()) return;
    state.busy = false;
    ui.confirmDialog({
      title: 'Từ chối tài khoản',
      message: 'Từ chối hồ sơ của ' + u.name + ' (' + u.email + ')? Tài khoản sẽ chuyển sang trạng thái “Bị từ chối” và có thể duyệt lại sau.',
      confirmText: 'Từ chối',
      cancelText: 'Quay lại'
    }).then(function (ok) {
      if (!ok || busyGuard()) return;
      runAction(
        api.patch('users', id, { status: 'rejected', statusReason: 'Hồ sơ chưa đạt yêu cầu' }).then(function (updated) {
          api.logAudit({ actor: 'Admin', action: 'Từ chối hồ sơ GV', target: updated.email + ' · thiếu minh chứng' });
          return updated;
        }),
        'Đã từ chối hồ sơ ' + u.name + '.',
        'warn'
      );
    });
  }

  function handleToggle(id) {
    var u = findUser(id);
    if (!u || busyGuard()) return;
    state.busy = false;
    if (u.status === 'disabled' || u.status === 'archived') {
      runAction(
        api.patch('users', id, { status: 'active', statusReason: '' }).then(function (updated) {
          api.logAudit({ actor: 'Admin', action: 'Mở khóa tài khoản', target: updated.email + ' → Hoạt động' });
          return updated;
        }),
        'Đã mở khóa tài khoản ' + u.name + '.'
      );
      return;
    }
    if (isLastActiveAdmin(u)) {
      ui.toast('Không thể vô hiệu hóa quản trị viên đang hoạt động cuối cùng.', 'err');
      return;
    }
    openDisableDialog(u).then(function (reason) {
      if (reason === null || busyGuard()) return;
      runAction(
        api.patch('users', id, { status: 'disabled', statusReason: reason || 'Vi phạm quy định cộng đồng' }).then(function (updated) {
          api.logAudit({ actor: 'Admin', action: 'Vô hiệu hóa tài khoản', target: updated.email + ' · ' + (updated.statusReason || '') });
          return updated;
        }),
        'Đã vô hiệu hóa tài khoản ' + u.name + ' (xóa mềm — có thể mở khóa lại).',
        'warn'
      );
    });
  }

  function openDisableDialog(u) {
    return new Promise(function (resolve) {
      var dlg = document.createElement('dialog');
      dlg.className = 'ad-modal';
      dlg.innerHTML =
        '<div class="ad-modal-head"><h2>Vô hiệu hóa tài khoản</h2><button type="button" class="ad-modal-close" data-cancel aria-label="Đóng">✕</button></div>' +
        '<div class="ad-modal-body">' +
        '<p style="font-size:12.5px;line-height:1.65;color:var(--muted)">Khóa mềm tài khoản <b>' + ui.escapeHtml(u.name) + '</b> (' + ui.escapeHtml(u.email) + '). Dữ liệu bài nộp được giữ nguyên, có thể mở khóa lại bất cứ lúc nào.</p>' +
        '<div class="fld"><label for="um-reason">Lý do vô hiệu hóa</label>' +
        '<textarea class="inp" id="um-reason" rows="2" maxlength="160" placeholder="Ví dụ: vi phạm quy định cộng đồng"></textarea>' +
        '<span class="hint">Không bắt buộc · tối đa 160 ký tự</span></div>' +
        '</div>' +
        '<div class="ad-modal-foot">' +
        '<button type="button" class="bt bt-o" data-cancel>Hủy</button>' +
        '<button type="button" class="bt bt-p" data-ok>Vô hiệu hóa</button>' +
        '</div>';
      document.body.appendChild(dlg);
      function done(value) {
        try { dlg.close(); } catch (e) { /* ignore */ }
        dlg.remove();
        resolve(value);
      }
      dlg.querySelectorAll('[data-cancel]').forEach(function (b) {
        b.addEventListener('click', function () { done(null); });
      });
      dlg.querySelector('[data-ok]').addEventListener('click', function () {
        var ta = dlg.querySelector('#um-reason');
        done((ta && ta.value.trim()) || 'Vi phạm quy định cộng đồng');
      });
      dlg.addEventListener('cancel', function (ev) { ev.preventDefault(); done(null); });
      try { dlg.showModal(); } catch (e) { dlg.remove(); resolve(window.prompt('Lý do vô hiệu hóa (không bắt buộc):', '') || null); }
    });
  }

  function handleArchive(id) {
    var u = findUser(id);
    if (!u || busyGuard()) return;
    state.busy = false;
    if (isLastActiveAdmin(u)) {
      ui.toast('Không thể lưu trữ quản trị viên đang hoạt động cuối cùng.', 'err');
      return;
    }
    ui.confirmDialog({
      title: 'Lưu trữ tài khoản (xóa mềm)',
      message: 'Tài khoản ' + u.name + ' (' + u.email + ') sẽ chuyển sang trạng thái “Lưu trữ” và ẩn khỏi danh sách mặc định nhưng vẫn giữ toàn bộ dữ liệu. Có thể khôi phục sau.',
      confirmText: 'Lưu trữ',
      cancelText: 'Hủy'
    }).then(function (ok) {
      if (!ok || busyGuard()) return;
      runAction(
        api.softDelete('users', id, 'archived', { statusReason: 'Lưu trữ mềm bởi Admin' }).then(function (updated) {
          api.logAudit({ actor: 'Admin', action: 'Lưu trữ tài khoản', target: updated.email + ' (xóa mềm)' });
          return updated;
        }),
        'Đã lưu trữ tài khoản ' + u.name + '.',
        'warn'
      );
    });
  }

  function handleRestore(id) {
    var u = findUser(id);
    if (!u || busyGuard()) return;
    runAction(
      api.patch('users', id, { status: 'active', statusReason: '' }).then(function (updated) {
        api.logAudit({ actor: 'Admin', action: 'Khôi phục tài khoản', target: updated.email + ' → Hoạt động' });
        return updated;
      }),
      'Đã khôi phục tài khoản ' + u.name + '.'
    );
  }

  function handleRoleChange(id, newRole, selectEl) {
    var u = findUser(id);
    if (!u || busyGuard()) return;
    state.busy = false;
    if (u.role === newRole) return;
    if (u.role === 'admin' && newRole !== 'admin' && isLastActiveAdmin(u)) {
      ui.toast('Không thể hạ quyền quản trị viên đang hoạt động cuối cùng.', 'err');
      if (selectEl) selectEl.value = u.role;
      return;
    }
    var patch = { role: newRole };
    if (newRole === 'student') {
      if (!u.className || u.className === '—') patch.className = '10A1';
    } else {
      patch.className = '—';
    }
    runAction(
      api.patch('users', id, patch).then(function (updated) {
        api.logAudit({ actor: 'Admin', action: 'Gán vai trò ' + ui.roleLabel(updated.role), target: updated.email });
        return updated;
      }),
      'Đã đổi vai trò của ' + u.name + ' thành ' + ui.roleLabel(newRole) + '.'
    );
  }

  function handleClassChange(id, newClass, selectEl) {
    var u = findUser(id);
    if (!u || busyGuard()) return;
    state.busy = false;
    if (u.role !== 'student') return;
    if ((u.className || '—') === newClass) return;
    runAction(
      api.patch('users', id, { className: newClass }).then(function (updated) {
        api.logAudit({ actor: 'Admin', action: 'Gán lớp/khối', target: updated.email + ' → ' + newClass });
        return updated;
      }),
      'Đã gán lớp ' + newClass + ' cho ' + u.name + '.'
    );
  }

  function handleEdit(id) {
    var u = findUser(id);
    if (!u || busyGuard()) return;
    state.busy = false;
    openEditDialog(u).then(function (payload) {
      if (!payload || busyGuard()) return;
      runAction(
        api.patch('users', id, payload).then(function (updated) {
          api.logAudit({ actor: 'Admin', action: 'Cập nhật tài khoản', target: updated.email + ' · ' + updated.name });
          return updated;
        }),
        'Đã cập nhật thông tin tài khoản ' + payload.name + '.'
      );
    });
  }

  function openEditDialog(u) {
    return new Promise(function (resolve) {
      var dlg = document.createElement('dialog');
      dlg.className = 'ad-modal';
      dlg.setAttribute('aria-label', 'Sửa tài khoản');
      dlg.innerHTML =
        '<div class="ad-modal-head"><h2>Sửa tài khoản ' + ui.escapeHtml(u.id) + '</h2><button type="button" class="ad-modal-close" data-cancel aria-label="Đóng">✕</button></div>' +
        '<div class="ad-modal-body">' +
        '<div class="box-error" data-edit-err role="alert" hidden></div>' +
        '<div class="grid g2" style="gap:12px">' +
        '<div class="fld" id="em-name-f"><label for="em-name">Họ và tên <em>*</em></label>' +
        '<input class="inp" id="em-name" type="text" maxlength="60" autocomplete="off" value="' + ui.escapeHtml(u.name) + '">' +
        '<span class="err">Họ tên từ 2–60 ký tự.</span></div>' +
        '<div class="fld" id="em-email-f"><label for="em-email">Email <em>*</em></label>' +
        '<input class="inp" id="em-email" type="email" autocomplete="off" value="' + ui.escapeHtml(u.email) + '">' +
        '<span class="err" id="em-email-err">Email không hợp lệ hoặc đã tồn tại.</span></div>' +
        '<div class="fld"><label for="em-role">Vai trò</label>' +
        '<select class="inp" id="em-role">' + roleOptions(u.role) + '</select></div>' +
        '<div class="fld" id="em-cls-f"><label for="em-cls">Lớp / khối</label>' +
        '<select class="inp" id="em-cls">' + classOptions(u.className || '—') + '</select></div>' +
        '</div></div>' +
        '<div class="ad-modal-foot">' +
        '<button type="button" class="bt bt-o" data-cancel>Hủy</button>' +
        '<button type="button" class="bt bt-p" data-ok>Lưu thay đổi</button>' +
        '</div>';
      document.body.appendChild(dlg);

      var nameEl = dlg.querySelector('#em-name');
      var emailEl = dlg.querySelector('#em-email');
      var roleEl = dlg.querySelector('#em-role');
      var clsEl = dlg.querySelector('#em-cls');
      var clsF = dlg.querySelector('#em-cls-f');
      var errBox = dlg.querySelector('[data-edit-err]');

      function syncClsField() {
        if (clsF) clsF.hidden = roleEl.value !== 'student';
      }
      syncClsField();
      roleEl.addEventListener('change', syncClsField);

      function markBad(fldId, isBad) {
        var fld = dlg.querySelector('#' + fldId);
        if (!fld) return;
        fld.classList.toggle('bad', !!isBad);
        var input = fld.querySelector('.inp');
        if (input) input.setAttribute('aria-invalid', isBad ? 'true' : 'false');
      }
      [nameEl, emailEl].forEach(function (input) {
        input.addEventListener('input', function () {
          var fld = input.closest('.fld');
          if (fld) fld.classList.remove('bad');
          input.setAttribute('aria-invalid', 'false');
          if (errBox) errBox.hidden = true;
        });
      });

      function done(value) {
        try { dlg.close(); } catch (e) { /* ignore */ }
        dlg.remove();
        resolve(value);
      }
      dlg.querySelectorAll('[data-cancel]').forEach(function (b) {
        b.addEventListener('click', function () { done(null); });
      });
      dlg.addEventListener('cancel', function (ev) { ev.preventDefault(); done(null); });
      dlg.querySelector('[data-ok]').addEventListener('click', function () {
        if (errBox) errBox.hidden = true;
        var name = nameEl.value.trim();
        var email = emailEl.value.trim().toLowerCase();
        var role = roleEl.value;
        var cls = clsEl ? clsEl.value : '—';

        var nameBad = name.length < 2 || name.length > 60;
        var emailFormatBad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
        var emailDup = !emailFormatBad && state.users.some(function (x) {
          return x.id !== u.id && String(x.email || '').toLowerCase() === email;
        });
        var emailBad = emailFormatBad || emailDup;
        var emailErr = dlg.querySelector('#em-email-err');
        if (emailErr) emailErr.textContent = emailDup ? 'Email đã được dùng bởi tài khoản khác.' : 'Email không hợp lệ.';

        markBad('em-name-f', nameBad);
        markBad('em-email-f', emailBad);

        if (isLastActiveAdmin(u) && role !== 'admin') {
          if (errBox) {
            errBox.hidden = false;
            errBox.textContent = 'Không thể hạ quyền quản trị viên đang hoạt động cuối cùng.';
          }
          return;
        }
        if (nameBad || emailBad) {
          var firstBad = nameBad ? nameEl : emailEl;
          if (firstBad) firstBad.focus();
          return;
        }
        done({
          name: name,
          email: email,
          role: role,
          className: role === 'student' ? (cls || '—') : '—'
        });
      });
      try { dlg.showModal(); } catch (e) { dlg.remove(); resolve(null); }
      if (nameEl) setTimeout(function () { nameEl.focus(); }, 60);
    });
  }

  function clearBad(fldId) {
    var fld = document.getElementById(fldId);
    if (!fld) return;
    fld.classList.remove('bad');
    var input = fld.querySelector('.inp');
    if (input) input.setAttribute('aria-invalid', 'false');
  }
  function markBad(fldId) {
    var fld = document.getElementById(fldId);
    if (!fld) return;
    fld.classList.add('bad');
    var input = fld.querySelector('.inp');
    if (input) input.setAttribute('aria-invalid', 'true');
  }

  function onCreate(ev) {
    ev.preventDefault();
    if (state.busy) return;
    if (els.errBox) els.errBox.hidden = true;

    var name = els.name ? els.name.value.trim() : '';
    var email = els.email ? els.email.value.trim().toLowerCase() : '';
    var role = els.roleNew ? els.roleNew.value : 'student';
    var cls = els.clsNew ? els.clsNew.value : '10A1';

    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    var duplicate = state.users.some(function (u) { return String(u.email || '').toLowerCase() === email; });
    var nameOk = name.length >= 2;
    if (!nameOk) markBad('um-name-f'); else clearBad('um-name-f');
    if (!emailOk || duplicate) markBad('um-email-f'); else clearBad('um-email-f');

    if (!nameOk || !emailOk || duplicate) {
      var firstBad = !nameOk ? els.name : els.email;
      if (firstBad) firstBad.focus();
      ui.toast(duplicate ? 'Email đã tồn tại trong hệ thống.' : 'Vui lòng kiểm tra lại họ tên và email.', 'warn');
      return;
    }

    state.busy = true;
    if (els.create) { els.create.disabled = true; els.create.textContent = 'Đang tạo…'; }

    var ts = new Date().toISOString();
    var payload = {
      name: name,
      email: email,
      role: role,
      className: role === 'student' ? cls : '—',
      status: 'active',
      phone: '',
      favoriteMilestone: '',
      bio: '',
      milestonesLearned: 0,
      streakDays: 0,
      joinedAt: ts
    };

    api.post('users', payload).then(function (created) {
      state.justCreatedId = created.id;
      applyUser(created);
      api.logAudit({ actor: 'Admin', action: 'Tạo tài khoản ' + ui.roleLabel(role), target: created.email + ' · ' + created.id });
      renderAll();
      if (els.form) els.form.reset();
      clearBad('um-name-f');
      clearBad('um-email-f');
      ui.toast('Đã tạo tài khoản ' + created.name + ' (' + ui.roleLabel(created.role) + ') — Hoạt động ngay.', 'ok');
      state.justCreatedId = created.id;
      renderList();
      setTimeout(function () {
        if (state.justCreatedId === created.id) {
          state.justCreatedId = null;
          renderList();
        }
      }, 4000);
    }).catch(function (err) {
      if (els.errBox) {
        els.errBox.hidden = false;
        els.errBox.textContent = 'Tạo tài khoản thất bại: ' + (err && err.message ? err.message : 'lỗi không xác định') + '. Vui lòng thử lại.';
      }
      ui.toast('Không tạo được tài khoản. Vui lòng thử lại.', 'err');
    }).then(function () {
      state.busy = false;
      if (els.create) { els.create.disabled = false; els.create.textContent = 'Tạo tài khoản'; }
    });
  }
})();

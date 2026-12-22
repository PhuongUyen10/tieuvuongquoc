/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/profile-settings.js
   [SV3] Hồ sơ học sinh (xem/sửa) + Cài đặt trải nghiệm học
   ============================================================ */
(function () {
  'use strict';
  if (!window.SV) return;
  var api = SV.api, ui = SV.ui;
  ui.initShell();

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var page = document.body.dataset.page;
  if (page === 'profile') initProfile();
  else if (page === 'settings') initSettings();

  /* ------------------------------------------------------------
     CH-03 · Hồ sơ cá nhân (profile.html)
     ------------------------------------------------------------ */
  function initProfile() {
    var root = document.getElementById('app');
    if (!root) return;

    var userId = 'u01';
    try {
      var q = new URLSearchParams(location.search).get('user');
      if (q) userId = q;
    } catch (e) { /* ignore */ }

    var editMode = false;
    var original = {};
    var currentUser = null;
    var lastSubs = [];
    var lastScores = [];
    var allUsers = [];

    var els = {
      edit: $('#pf-edit'),
      save: $('#pf-save'),
      cancel: $('#pf-cancel'),
      name: $('#pf-name'),
      email: $('#pf-email'),
      emailErr: $('#pf-email-err'),
      cls: $('#pf-cls'),
      clsF: $('#pf-cls-f'),
      fav: $('#pf-fav'),
      bio: $('#pf-bio'),
      hint: $('#pf-hint'),
      error: $('#pf-error'),
      form: $('#pf-form'),
      stats: $('#pf-stats'),
      statsNote: $('#pf-stats-note'),
      topAva: $('#pf-top-ava')
    };

    ui.runView(root, function () {
      return Promise.all([api.getById('users', userId), api.get('submissions'), api.get('scores'), api.get('users')])
        .then(function (res) {
          if (!res[0]) throw new SV.ApiError('Không tìm thấy hồ sơ người dùng “' + userId + '”.', 'NOT_FOUND');
          return { user: res[0], submissions: res[1], scores: res[2], users: res[3] };
        });
    }, {
      errorDetail: 'Không tải được hồ sơ người dùng. Vui lòng thử lại.',
      render: function (data) {
        currentUser = data.user;
        lastSubs = data.submissions || [];
        lastScores = data.scores || [];
        allUsers = data.users || [];
        renderProfileView(data.user, lastSubs, lastScores);
        fillForm(data.user);
        original = readForm();
        setEditMode(false);
        bind();
      }
    });

    function averageScore(scores) {
      if (!scores.length) return '—';
      var sum = scores.reduce(function (acc, s) { return acc + (Number(s.score) || 0); }, 0);
      return (Math.round((sum / scores.length) * 10) / 10).toFixed(1);
    }

    function renderProfileView(user, submissions, scores) {
      var isStudent = user.role === 'student';
      var mineSubs = submissions.filter(function (s) { return s.studentId === user.id; });
      var completed = mineSubs.filter(function (s) { return s.status === 'completed'; }).length;
      var pending = mineSubs.filter(function (s) { return s.status === 'pending'; }).length;
      var rejected = mineSubs.filter(function (s) { return s.status === 'rejected'; }).length;
      var myScores = scores.filter(function (s) { return s.studentId === user.id; });

      var ava = $('#pf-avatar');
      if (ava) ava.textContent = ui.initials(user.name);
      if (els.topAva) {
        els.topAva.textContent = ui.initials(user.name);
        els.topAva.title = ui.roleLabel(user.role);
        els.topAva.setAttribute('aria-label', ui.roleLabel(user.role));
      }
      var dn = $('#pf-display-name');
      if (dn) dn.textContent = user.name;
      var roleLine = $('#pf-role-line');
      if (roleLine) {
        roleLine.textContent = ui.roleLabel(user.role) + (isStudent && user.className && user.className !== '—' ? ' · Lớp ' + user.className : '');
      }
      if (els.stats) els.stats.hidden = !isStudent;
      if (els.statsNote) els.statsNote.hidden = isStudent;
      if (els.clsF) els.clsF.hidden = !isStudent;

      var badges = $('#pf-badges');
      if (badges) {
        var html = '';
        if (user.status && user.status !== 'active') html += ui.statusBadge(user.status);
        if (isStudent) {
          html += '<span class="bd b-ok">Hoàn thành ' + completed + ' bài</span>';
          html += '<span class="bd ' + (pending ? 'b-warn' : 'b-mut') + '">' + pending + ' chờ chấm</span>';
          if (rejected) html += '<span class="bd b-err">' + rejected + ' bị từ chối</span>';
        } else {
          html += '<span class="bd b-info">' + ui.escapeHtml(ui.roleLabel(user.role)) + '</span>';
          if (user.status === 'active') html += '<span class="bd b-ok">Đang hoạt động</span>';
        }
        badges.innerHTML = html;
      }
      var learned = $('#pf-stat-learned');
      if (learned) learned.textContent = (user.milestonesLearned || 0) + '/23';
      var avg = $('#pf-stat-avg');
      if (avg) avg.textContent = averageScore(myScores);
      var streak = $('#pf-stat-streak');
      if (streak) streak.textContent = (user.streakDays || 0) + ' 🔥';
      var joined = $('#pf-joined');
      if (joined) {
        joined.textContent = 'Tham gia ' + ui.formatDate(user.joinedAt || user.createdAt) + ' · ' + (user.email || '');
      }
      var editBtn = els.edit;
      if (editBtn) editBtn.textContent = editMode ? 'Đang chỉnh sửa' : 'Chỉnh sửa';
    }

    function fillForm(user) {
      if (els.name) els.name.value = user.name || '';
      if (els.email) els.email.value = user.email || '';
      if (els.fav) els.fav.value = user.favoriteMilestone || '';
      if (els.bio) els.bio.value = user.bio || '';
      if (els.cls) {
        if (user.role !== 'student') {
          els.cls.value = '';
        } else {
          var cls = user.className || '';
          var exists = $$('option', els.cls).some(function (o) { return o.value === cls; });
          if (cls && !exists) {
            var opt = document.createElement('option');
            opt.value = cls;
            opt.textContent = cls;
            els.cls.appendChild(opt);
          }
          if (!cls) {
            var optNone = document.createElement('option');
            optNone.value = '';
            optNone.textContent = '—';
            els.cls.appendChild(optNone);
          }
          els.cls.value = cls;
        }
      }
    }

    function readForm() {
      var isStudent = !!(currentUser && currentUser.role === 'student');
      return {
        name: els.name ? els.name.value.trim() : '',
        email: els.email ? els.email.value.trim() : '',
        className: isStudent ? (els.cls ? els.cls.value : '') : (currentUser ? (currentUser.className || '—') : '—'),
        favoriteMilestone: els.fav ? els.fav.value.trim() : '',
        bio: els.bio ? els.bio.value.trim() : ''
      };
    }

    function setFieldBad(input, isBad) {
      if (!input) return;
      var fld = input.closest('.fld');
      if (fld) fld.classList.toggle('bad', !!isBad);
      input.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    }

    function validate(values) {
      var bad = null;
      var nameBad = values.name.length < 2 || values.name.length > 60;
      setFieldBad(els.name, nameBad);
      if (nameBad && !bad) bad = els.name;

      var emailFormatBad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email);
      var emailDup = !emailFormatBad && allUsers.some(function (u) {
        return u.id !== (currentUser && currentUser.id) && String(u.email || '').toLowerCase() === values.email.toLowerCase();
      });
      var emailBad = emailFormatBad || emailDup;
      if (els.emailErr) els.emailErr.textContent = emailDup ? 'Email đã được dùng bởi tài khoản khác.' : 'Email không hợp lệ.';
      setFieldBad(els.email, emailBad);
      if (emailBad && !bad) bad = els.email;

      var favBad = values.favoriteMilestone.length > 80;
      setFieldBad(els.fav, favBad);
      if (favBad && !bad) bad = els.fav;

      var bioBad = values.bio.length > 300;
      setFieldBad(els.bio, bioBad);
      if (bioBad && !bad) bad = els.bio;
      return bad;
    }

    function isDirty(values) {
      return Object.keys(values).some(function (k) { return values[k] !== original[k]; });
    }

    function updateSaveState() {
      if (!editMode) {
        if (els.save) {
          els.save.disabled = true;
          els.save.classList.add('bt-d');
          els.save.classList.remove('bt-p');
        }
        if (els.hint) els.hint.textContent = 'Nút Lưu chỉ mở khi có trường được sửa.';
        return;
      }
      var values = readForm();
      var dirty = isDirty(values);
      var bad = validate(values);
      var canSave = !!dirty && !bad;

      if (els.save) {
        els.save.disabled = !canSave;
        els.save.classList.toggle('bt-d', !canSave);
        els.save.classList.toggle('bt-p', canSave);
      }
      if (els.hint) {
        if (!dirty) els.hint.textContent = 'Chưa có thay đổi nào — hãy sửa một trường để mở nút Lưu.';
        else if (bad) els.hint.textContent = 'Có trường chưa hợp lệ, vui lòng kiểm tra thông báo bên dưới.';
        else els.hint.textContent = 'Có thay đổi chưa lưu — bấm “Lưu thay đổi” để cập nhật hồ sơ.';
      }
    }

    function setEditMode(on) {
      editMode = !!on;
      [els.name, els.email, els.cls, els.fav, els.bio].forEach(function (el) {
        if (!el) return;
        el.disabled = !editMode;
        if (!editMode) {
          var fld = el.closest('.fld');
          if (fld) fld.classList.remove('bad');
          el.setAttribute('aria-invalid', 'false');
        }
      });
      if (els.edit) els.edit.textContent = editMode ? 'Đang chỉnh sửa' : 'Chỉnh sửa';
      if (els.edit) els.edit.disabled = editMode;
      if (els.cancel) {
        els.cancel.hidden = !editMode;
        els.cancel.disabled = !editMode;
      }
      if (els.error) els.error.hidden = true;
      updateSaveState();
      if (editMode && els.name) els.name.focus();
    }

    function bind() {
      if (els.edit) {
        els.edit.addEventListener('click', function () {
          original = readForm();
          setEditMode(true);
          ui.toast('Đã mở khóa chỉnh sửa hồ sơ.', '', 1800);
        });
      }
      if (els.cancel) {
        els.cancel.addEventListener('click', function () {
          fillForm(currentUser);
          original = readForm();
          setEditMode(false);
          ui.toast('Đã hủy các thay đổi chưa lưu.', '', 1800);
        });
      }
      [els.name, els.email, els.cls, els.fav, els.bio].forEach(function (el) {
        if (!el) return;
        var evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, updateSaveState);
      });
      if (els.form) {
        els.form.addEventListener('submit', function (ev) {
          ev.preventDefault();
          if (!editMode) return;
          saveProfile();
        });
      }
      if (els.save) {
        els.save.addEventListener('click', function (ev) {
          ev.preventDefault();
          if (!editMode) return;
          saveProfile();
        });
      }
    }

    function saveProfile() {
      var values = readForm();
      var bad = validate(values);
      if (bad) {
        bad.focus();
        ui.toast('Vui lòng sửa trường chưa hợp lệ trước khi lưu.', 'warn');
        return;
      }
      if (!isDirty(values)) {
        ui.toast('Không có thay đổi nào để lưu.', '', 1800);
        return;
      }
      if (els.error) els.error.hidden = true;
      var saveBtn = els.save;
      if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Đang lưu…'; }

      api.patch('users', currentUser.id, values).then(function (updated) {
        currentUser = updated;
        allUsers = allUsers.map(function (u) { return u.id === updated.id ? updated : u; });
        original = readForm();
        if (saveBtn) saveBtn.textContent = 'Lưu thay đổi';
        setEditMode(false);
        renderProfileView(updated, lastSubs, lastScores);
        ui.toast('Đã cập nhật hồ sơ thành công.', 'ok');
        try { api.logAudit({ actor: ui.roleLabel(updated.role) + ' ' + updated.name, action: 'Cập nhật hồ sơ', target: updated.email }); } catch (e) { /* ignore */ }
      }).catch(function (err) {
        if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = 'Lưu thay đổi'; }
        updateSaveState();
        if (els.error) {
          els.error.hidden = false;
          els.error.textContent = 'Lưu hồ sơ thất bại: ' + (err && err.message ? err.message : 'lỗi không xác định') + '. Vui lòng thử lại.';
        }
        ui.toast('Không lưu được hồ sơ. Vui lòng thử lại.', 'err');
      });
    }
  }

  /* ------------------------------------------------------------
     CH-04 · Cài đặt trải nghiệm học (settings.html)
     ------------------------------------------------------------ */
  function initSettings() {
    var root = document.getElementById('app');
    if (!root) return;

    var prefs = ui.getPrefs();
    var bound = false;
    var pwBound = false;
    var currentUser = null;
    var userId = 'u01';
    try {
      var q = new URLSearchParams(location.search).get('user');
      if (q) userId = q;
    } catch (e) { /* ignore */ }

    ui.runView(root, function () {
      return Promise.all([api.get('config'), api.getById('users', userId)]).then(function (res) {
        if (!res[1]) throw new SV.ApiError('Không tìm thấy tài khoản “' + userId + '” để đổi mật khẩu.', 'NOT_FOUND');
        return { config: res[0], user: res[1] };
      });
    }, {
      errorDetail: 'Không tải được cài đặt. Vui lòng thử lại.',
      render: function (data) {
        currentUser = data.user;
        var toggles = (data.config && data.config.toggles) || {};
        var note = $('#set-sys-note');
        if (note) {
          note.textContent = 'Cấu hình toàn hệ hiện tại: chú thích nhân quả ' + (toggles.causalHints ? 'BẬT' : 'TẮT') +
            ' · khách xem sơ đồ nhân quả ' + (toggles.guestCausality ? 'BẬT' : 'TẮT') +
            ' · tự ẩn lưu trữ ' + (toggles.hideArchived ? 'BẬT' : 'TẮT') + '.';
        }
        var acc = $('#pw-account');
        if (acc && currentUser) {
          acc.textContent = currentUser.name + ' · ' + ui.roleLabel(currentUser.role) + ' · ' + currentUser.email;
        }
        syncControls();
        if (!bound) { bindControls(); bound = true; }
        if (!pwBound) { bindPassword(); pwBound = true; }
        renderNotifPreview();
      }
    });

    function markPwBad(fldId, isBad) {
      var fld = document.getElementById(fldId);
      if (!fld) return;
      fld.classList.toggle('bad', !!isBad);
      var input = fld.querySelector('.inp');
      if (input) input.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    }

    function bindPassword() {
      var form = $('#pw-form');
      if (!form) return;
      var cur = $('#pw-current');
      var nw = $('#pw-new');
      var cf = $('#pw-confirm');
      var submit = $('#pw-submit');
      var reset = $('#pw-reset');
      var successBox = $('#pw-success');
      var errorBox = $('#pw-error');

      function clearPwErrors() {
        markPwBad('pw-current-f', false);
        markPwBad('pw-new-f', false);
        markPwBad('pw-confirm-f', false);
        if (errorBox) errorBox.hidden = true;
      }

      [cur, nw, cf].forEach(function (input) {
        if (!input) return;
        input.addEventListener('input', function () {
          var fld = input.closest('.fld');
          if (fld) fld.classList.remove('bad');
          input.setAttribute('aria-invalid', 'false');
        });
      });

      if (reset) {
        reset.addEventListener('click', function () {
          form.reset();
          clearPwErrors();
          if (successBox) successBox.hidden = true;
        });
      }

      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (!currentUser) return;
        if (successBox) successBox.hidden = true;
        if (errorBox) errorBox.hidden = true;

        var curVal = cur ? cur.value : '';
        var newVal = nw ? nw.value : '';
        var cfVal = cf ? cf.value : '';
        var expected = currentUser.password || 'Sviet@123';

        var curBad = curVal !== expected;
        var newBad = newVal.length < 8 || newVal.length > 64 || !/[A-Za-z]/.test(newVal) || !/\d/.test(newVal) || newVal === expected;
        var cfBad = cfVal !== newVal || !cfVal;

        markPwBad('pw-current-f', curBad);
        markPwBad('pw-new-f', newBad);
        markPwBad('pw-confirm-f', cfBad);

        var newErr = $('#pw-new-err');
        if (newErr) newErr.textContent = newVal === expected ? 'Mật khẩu mới phải khác mật khẩu hiện tại.' : 'Mật khẩu mới từ 8–64 ký tự, gồm chữ và số.';

        if (curBad || newBad || cfBad) {
          var firstBad = curBad ? cur : (newBad ? nw : cf);
          if (firstBad) firstBad.focus();
          ui.toast('Vui lòng kiểm tra lại thông tin đổi mật khẩu.', 'warn');
          return;
        }

        var btnText = submit ? submit.textContent : '';
        if (submit) { submit.disabled = true; submit.textContent = 'Đang lưu…'; }
        var ts = new Date().toISOString();
        api.patch('users', currentUser.id, { password: newVal, passwordUpdatedAt: ts }).then(function (updated) {
          currentUser = updated;
          form.reset();
          clearPwErrors();
          if (successBox) {
            successBox.hidden = false;
            successBox.textContent = 'Đã đổi mật khẩu cho ' + updated.name + ' (' + updated.email + ') lúc ' + ui.formatDate(ts, true) + '.';
          }
          ui.toast('Đổi mật khẩu thành công.', 'ok');
          try { api.logAudit({ actor: ui.roleLabel(updated.role) + ' ' + updated.name, action: 'Đổi mật khẩu', target: updated.email }); } catch (e) { /* ignore */ }
        }).catch(function (err) {
          if (errorBox) {
            errorBox.hidden = false;
            errorBox.textContent = 'Đổi mật khẩu thất bại: ' + (err && err.message ? err.message : 'lỗi không xác định') + '. Vui lòng thử lại.';
          }
          ui.toast('Không đổi được mật khẩu. Vui lòng thử lại.', 'err');
        }).then(function () {
          if (submit) { submit.disabled = false; submit.textContent = btnText || 'Đổi mật khẩu'; }
        });
      });
    }

    function syncControls() {
      prefs = ui.getPrefs();
      ui.applyPrefs(prefs);

      $$('#set-themes .era-chip').forEach(function (btn) {
        var on = btn.dataset.theme === prefs.theme;
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var range = $('#set-fs');
      if (range) range.value = prefs.fontSize;
      var fsVal = $('#set-fs-val');
      if (fsVal) fsVal.textContent = prefs.fontSize + 'px';

      $$('#set-density .era-chip').forEach(function (btn) {
        var on = btn.dataset.den === prefs.density;
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      $$('[data-set]').forEach(function (btn) {
        var key = btn.dataset.set;
        var on = !!prefs[key];
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.setAttribute('aria-label', (on ? 'Đang bật ' : 'Đang tắt ') + (btn.closest('.fld') ? btn.closest('.fld').textContent.replace(/\s+/g, ' ').trim() : key));
      });
      updatePreviewThemeLabel();
    }

    function renderNotifPreview() {
      var box = $('#set-notifs');
      if (!box) return;
      prefs = ui.getPrefs();
      var items = [];
      if (prefs.grade) items.push('<span class="bd b-ok">📊 Điểm mới: 8.5 — Tự luận Chiếu dời đô</span>');
      if (prefs.due) items.push('<span class="bd b-warn">🔔 Nhắc hạn nộp: còn 2 ngày</span>');
      if (prefs.system) items.push('<span class="bd b-info">📢 Hệ thống: bảo trì 23:00 hôm nay</span>');
      if (!items.length) {
        box.innerHTML = '<span class="hintline">Đang tắt tất cả thông báo mẫu — bật lại ở danh sách bên trái để xem trước.</span>';
      } else {
        box.innerHTML = items.join('');
      }
    }

    function updatePreviewThemeLabel() {
      var label = $('#set-preview-theme');
      if (!label) return;
      var map = { paper: 'Giấy sử liệu', light: 'Sáng', dark: 'Tối' };
      label.textContent = map[prefs.theme] || prefs.theme;
    }

    function bindControls() {
      var themeBox = $('#set-themes');
      if (themeBox) {
        themeBox.addEventListener('click', function (ev) {
          var btn = ev.target.closest('[data-theme]');
          if (!btn) return;
          ui.savePrefs({ theme: btn.dataset.theme });
          syncControls();
          updatePreviewThemeLabel();
          ui.toast('Đã đổi chủ đề: ' + btn.textContent.trim() + '.', 'ok', 1800);
        });
      }
      var range = $('#set-fs');
      if (range) {
        range.addEventListener('input', function () {
          ui.savePrefs({ fontSize: Number(range.value) || 14 });
          syncControls();
        });
      }
      var denBox = $('#set-density');
      if (denBox) {
        denBox.addEventListener('click', function (ev) {
          var btn = ev.target.closest('[data-den]');
          if (!btn) return;
          ui.savePrefs({ density: btn.dataset.den });
          syncControls();
          ui.toast('Mật độ thẻ: ' + btn.textContent.trim() + '.', 'ok', 1800);
        });
      }
      $$('[data-set]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var key = btn.dataset.set;
          var cur = ui.getPrefs();
          var patch = {};
          patch[key] = !cur[key];
          ui.savePrefs(patch);
          syncControls();
          renderNotifPreview();
        });
      });
      var resetBtn = $('#set-reset');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          ui.savePrefs(Object.assign({}, ui.DEFAULT_PREFS));
          syncControls();
          renderNotifPreview();
          updatePreviewThemeLabel();
          ui.toast('Đã khôi phục cài đặt mặc định.', 'ok');
        });
      }
    }
  }
})();

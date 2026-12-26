/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/register-forgot.js
   [SV2] Validation & mock API flow for register.html & forgot-password.html
   ============================================================ */
(function () {
  'use strict';

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var PASS_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

  function setBad(id, bad, msg) {
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('bad', !!bad);
    var inp = el.querySelector('.inp');
    if (inp) inp.setAttribute('aria-invalid', bad ? 'true' : 'false');
    if (msg) {
      var err = el.querySelector('.err');
      if (err) err.textContent = msg;
    }
  }

  /* ---------- Register page ---------- */
  function initRegister() {
    var form = document.getElementById('reg-form');
    if (!form) return;

    var nameEl = document.getElementById('reg-name');
    var emailEl = document.getElementById('reg-email');
    var passEl = document.getElementById('reg-pass');
    var pass2El = document.getElementById('reg-pass2');
    var roleEl = document.getElementById('reg-role');
    var classEl = document.getElementById('reg-class');
    var agreeEl = document.getElementById('reg-agree');
    var roleHint = document.getElementById('reg-role-hint');
    var classField = document.getElementById('f-class');
    var statusBox = document.getElementById('reg-status');
    var submitBtn = document.getElementById('reg-submit');

    function updateRoleUI() {
      var isTeacher = roleEl.value === 'teacher';
      roleHint.textContent = isTeacher
        ? 'Giáo viên: tạo tài khoản ở trạng thái Đang chờ Admin duyệt.'
        : 'Học sinh: đăng ký xong vào học ngay.';
      classField.style.opacity = isTeacher ? '.6' : '1';
      classEl.disabled = isTeacher;
      document.querySelectorAll('[data-role-pick]').forEach(function (card) {
        var on = card.dataset.rolePick === roleEl.value;
        card.classList.toggle('on', on);
        card.setAttribute('aria-checked', String(on));
      });
    }
    roleEl.addEventListener('change', updateRoleUI);
    document.querySelectorAll('[data-role-pick]').forEach(function (card) {
      card.addEventListener('click', function () {
        roleEl.value = card.dataset.rolePick;
        updateRoleUI();
      });
    });
    document.querySelectorAll('[data-reg-fill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var isTeacher = btn.dataset.regFill === 'teacher';
        var tag = String(Date.now()).slice(-4);
        roleEl.value = isTeacher ? 'teacher' : 'student';
        nameEl.value = isTeacher ? 'Trần Minh Khôi (GV)' : 'Phạm Bảo Ngọc';
        emailEl.value = (isTeacher ? 'gv.khoi.' : 'baongoc.') + tag + '@sviet.vn';
        passEl.value = 'Sviet2026';
        pass2El.value = 'Sviet2026';
        if (!isTeacher) classEl.value = '10A1';
        agreeEl.checked = true;
        updateRoleUI();
        validateAll();
        SV.ui.toast('Đã điền nhanh dữ liệu mẫu ' + (isTeacher ? 'Giáo viên (chờ duyệt)' : 'Học sinh') + '.', 'ok');
      });
    });
    updateRoleUI();

    function validateAll() {
      var ok = true;
      var nameOk = nameEl.value.trim().length >= 2;
      setBad('f-name', !nameOk);
      if (!nameOk) ok = false;

      var emailOk = EMAIL_RE.test(emailEl.value.trim());
      setBad('f-email', !emailOk, 'Vui lòng nhập email đúng định dạng (VD: ten@domain.com).');
      if (!emailOk) ok = false;

      var passOk = PASS_RE.test(passEl.value);
      setBad('f-pass', !passOk);
      if (!passOk) ok = false;

      var pass2Ok = pass2El.value === passEl.value && pass2El.value.length > 0;
      setBad('f-pass2', !pass2Ok);
      if (!pass2Ok) ok = false;

      var agreeOk = agreeEl.checked;
      setBad('f-agree', !agreeOk);
      if (!agreeOk) ok = false;

      return ok;
    }

    [nameEl, emailEl, passEl, pass2El].forEach(function (el) {
      el.addEventListener('blur', validateAll);
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      statusBox.hidden = true;
      if (!validateAll()) {
        SV.ui.toast('Vui lòng kiểm tra lại các trường bị báo đỏ.', 'err');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang xử lý…';

      var email = emailEl.value.trim().toLowerCase();
      var role = roleEl.value;

      SV.api.get('users').then(function (users) {
        var dup = users.some(function (u) { return String(u.email || '').toLowerCase() === email; });
        if (dup) {
          setBad('f-email', true, 'Email này đã được đăng ký trong hệ thống.');
          SV.ui.toast('Email đã tồn tại.', 'err');
          submitBtn.disabled = false;
          submitBtn.textContent = 'Đăng ký';
          return null;
        }
        var nowIso = new Date().toISOString();
        return SV.api.post('users', {
          name: nameEl.value.trim(),
          email: email,
          password: passEl.value,
          passwordUpdatedAt: nowIso,
          role: role,
          className: role === 'teacher' ? '—' : classEl.value,
          status: role === 'teacher' ? 'pending' : 'active',
          phone: '',
          favoriteMilestone: '',
          bio: role === 'teacher' ? 'Giáo viên Lịch sử THPT (mới đăng ký).' : 'Học sinh mới đăng ký.',
          milestonesLearned: 0,
          streakDays: 0,
          joinedAt: nowIso
        });
      }).then(function (created) {
        if (!created) return;
        if (SV.api.logAudit) {
          SV.api.logAudit({
            actor: created.name,
            action: role === 'teacher' ? 'Đăng ký tài khoản GV (chờ duyệt)' : 'Đăng ký tài khoản Học sinh',
            target: created.email
          }).catch(function () { /* ignore */ });
        }
        if (role === 'teacher') {
          statusBox.className = 'box-warn';
          statusBox.innerHTML =
            '<span class="bd b-warn" style="margin-bottom:6px">Đang chờ duyệt</span><br>' +
            '<b>Tài khoản Giáo viên đã gửi tới Admin!</b><br>' +
            'Hồ sơ <b>' + SV.ui.escapeHtml(created.name) + '</b> (' + SV.ui.escapeHtml(created.email) + ') đang chờ Quản trị viên kiểm duyệt. ' +
            '<a href="notifications.html">Xem trong Quản lý tài khoản →</a>';
          SV.ui.toast('Đã gửi yêu cầu tạo tài khoản Giáo viên (Đang chờ duyệt).', 'warn');
        } else {
          statusBox.className = 'box-success';
          statusBox.innerHTML =
            '<span class="bd b-ok" style="margin-bottom:6px">Thành công</span><br>' +
            '<b>Chào mừng ' + SV.ui.escapeHtml(created.name) + '!</b> Tài khoản Học sinh lớp ' + SV.ui.escapeHtml(created.className) + ' đã sẵn sàng. ' +
            '<a href="teacher-dashboard.html">Đi tới Hồ sơ cá nhân →</a>';
          SV.ui.toast('Đăng ký tài khoản Học sinh thành công!', 'ok');
        }
        statusBox.hidden = false;
        form.reset();
        updateRoleUI();
        submitBtn.disabled = false;
        submitBtn.textContent = 'Đăng ký';
      }).catch(function (err) {
        SV.ui.toast(err.message || 'Không thể đăng ký lúc này.', 'err');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Đăng ký';
      });
    });
  }

  /* ---------- Forgot password page ---------- */
  function initForgot() {
    var s1 = document.getElementById('fp-step1');
    if (!s1) return;

    var s2 = document.getElementById('fp-step2');
    var s3 = document.getElementById('fp-step3');
    var alertBox = document.getElementById('fp-alert');
    var otpInfo = document.getElementById('fp-otp-info');
    var stepsWrap = document.getElementById('fp-steps');

    var targetUser = null;
    var expectedOtp = '';

    function goStep(step) {
      s1.hidden = step !== 1;
      s2.hidden = step !== 2;
      s3.hidden = step !== 3;
      stepsWrap.querySelectorAll('.vs-step').forEach(function (el) {
        var n = Number(el.dataset.step);
        el.classList.toggle('on', n === step);
        el.classList.toggle('done', n < step);
      });
    }

    document.querySelectorAll('[data-fp-fill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var inp = document.getElementById('fp-email');
        if (!inp) return;
        inp.value = btn.dataset.fpFill || '';
        setBad('fp-f-email', false);
        inp.focus();
        SV.ui.toast('Đã điền nhanh email mẫu ' + inp.value + '.', 'ok');
      });
    });

    s1.addEventListener('submit', function (ev) {
      ev.preventDefault();
      alertBox.hidden = true;
      var email = document.getElementById('fp-email').value.trim().toLowerCase();
      if (!EMAIL_RE.test(email)) {
        setBad('fp-f-email', true, 'Email không đúng định dạng.');
        return;
      }
      setBad('fp-f-email', false);
      var btn = document.getElementById('fp-send-otp');
      btn.disabled = true;
      btn.textContent = 'Đang gửi…';

      SV.api.get('users').then(function (users) {
        var found = users.find(function (u) { return String(u.email || '').toLowerCase() === email; });
        if (!found) {
          setBad('fp-f-email', true, 'Không tìm thấy tài khoản với email này (thử: minhanh@sviet.vn hoặc gv.hoa@sviet.vn).');
          btn.disabled = false;
          btn.textContent = 'Gửi mã OTP';
          return;
        }
        targetUser = found;
        expectedOtp = String(Math.floor(100000 + Math.random() * 900000));
        otpInfo.innerHTML = 'Đã gửi mã OTP tới <b>' + SV.ui.escapeHtml(email) + '</b>. Mã demo để kiểm thử: <span class="tc-otp-hint">' + expectedOtp + '</span>';
        goStep(2);
        SV.ui.toast('Đã gửi mã OTP (mã demo hiển thị trong khung xanh).', 'ok');
        btn.disabled = false;
        btn.textContent = 'Gửi mã OTP';
      });
    });

    document.getElementById('fp-back1').addEventListener('click', function () {
      goStep(1);
    });

    s2.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var code = document.getElementById('fp-otp').value.trim();
      if (code !== expectedOtp) {
        setBad('fp-f-otp', true, 'Mã OTP chưa đúng. Vui lòng nhập đúng 6 số ở trên.');
        return;
      }
      setBad('fp-f-otp', false);
      goStep(3);
      SV.ui.toast('Xác thực OTP thành công!', 'ok');
    });

    s3.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var p1 = document.getElementById('fp-pass').value;
      var p2 = document.getElementById('fp-pass2').value;
      var ok1 = PASS_RE.test(p1);
      var ok2 = p2 === p1 && p2.length > 0;
      setBad('fp-f-pass', !ok1);
      setBad('fp-f-pass2', !ok2);
      if (!ok1 || !ok2) return;

      var saveBtn = s3.querySelector('button[type="submit"]');
      if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Đang lưu…'; }

      var ts = new Date().toISOString();
      var req = (targetUser && targetUser.id && SV.api && SV.api.patch)
        ? SV.api.patch('users', targetUser.id, { password: p1, passwordUpdatedAt: ts })
        : Promise.resolve(null);

      req.then(function () {
        if (targetUser && SV.api && SV.api.logAudit) {
          SV.api.logAudit({
            actor: targetUser.name || targetUser.email,
            action: 'Đặt lại mật khẩu qua OTP',
            target: targetUser.email
          }).catch(function () { /* ignore */ });
        }
        alertBox.className = 'box-success';
        alertBox.innerHTML =
          '<span class="bd b-ok" style="margin-bottom:6px">Hoàn tất</span><br>' +
          'Đã cập nhật mật khẩu mới cho tài khoản <b>' + SV.ui.escapeHtml(targetUser ? targetUser.email : '') + '</b> (đã lưu vào bảng <code>users</code>). ' +
          '<a href="teacher-dashboard.html">Đi tới Khu vực Giáo viên →</a>';
        alertBox.hidden = false;
        s3.hidden = true;
        stepsWrap.querySelectorAll('.vs-step').forEach(function (el) { el.classList.remove('on'); el.classList.add('done'); });
        SV.ui.toast('Đặt lại mật khẩu thành công!', 'ok');
      }).catch(function (err) {
        SV.ui.toast((err && err.message) || 'Không thể cập nhật mật khẩu lúc này.', 'err');
      }).then(function () {
        if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = 'Cập nhật mật khẩu'; }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    SV.ui.initShell();
    initRegister();
    initForgot();
    var app = document.getElementById('app');
    if (app && SV.ui && SV.ui.runView && SV.api && SV.api.forcedState && SV.api.forcedState()) {
      SV.ui.runView(app, function () { return Promise.resolve(true); }, {
        render: function () {},
        errorDetail: document.getElementById('reg-form')
          ? 'ERR_REG_503 — không thể kết nối mock API đăng ký.'
          : 'ERR_OTP_502 — không thể gửi mã OTP xác thực.'
      });
    }
  });
})();

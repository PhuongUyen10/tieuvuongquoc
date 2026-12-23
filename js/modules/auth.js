/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/auth.js
   [SV1] Đăng nhập: kiểm tra hợp lệ, khóa/chờ duyệt, điều hướng theo vai trò
   ============================================================ */
(function () {
  'use strict';

  if (!window.SV || !window.SV1) return;
  var api = SV.api, ui = SV.ui;

  var page = document.body.dataset.page;
  if (page !== 'login') return;

  var form = document.getElementById('login-form');
  if (!form) return;

  var emailInput = document.getElementById('login-email');
  var pwdInput = document.getElementById('login-password');
  var rememberInput = document.getElementById('login-remember');
  var submitBtn = document.getElementById('login-submit');
  var alertEl = document.getElementById('login-alert');
  var toggleBtn = document.getElementById('login-pwd-toggle');
  var fldEmail = document.getElementById('fld-email');
  var fldPwd = document.getElementById('fld-password');

  var REMEMBER_KEY = 'sviet_remember_email';
  var params = new URLSearchParams(location.search);
  var busy = false;

  function alertMsg(text, type) {
    alertEl.textContent = text;
    alertEl.className = 'auth-alert show' + (type ? ' ' + type : '');
  }
  function clearAlert() {
    alertEl.className = 'auth-alert';
    alertEl.textContent = '';
  }
  function markBad(fld, input, bad) {
    fld.classList.toggle('bad', bad);
    input.setAttribute('aria-invalid', bad ? 'true' : 'false');
  }
  function setBusy(on) {
    busy = on;
    submitBtn.disabled = on;
    submitBtn.textContent = on ? 'Đang kiểm tra…' : 'Đăng nhập';
  }

  /* Thông báo điều hướng từ trang khác (?reason= / ?registered=1 / ?reset=1) */
  (function showEntryNotice() {
    var reason = params.get('reason');
    if (params.get('registered') === '1') {
      alertMsg('Đăng ký thành công! Hãy đăng nhập bằng tài khoản vừa tạo để bắt đầu học.', 'ok');
    } else if (params.get('reset') === '1') {
      alertMsg('Đặt lại mật khẩu thành công. Hãy đăng nhập bằng mật khẩu mới.', 'ok');
    } else if (reason === 'login') {
      alertMsg('Vui lòng đăng nhập để tiếp tục vào khu vực Học sinh.', 'info');
    } else if (reason === 'disabled') {
      alertMsg('Tài khoản đang bị tạm khóa. Vui lòng liên hệ quản trị viên để được hỗ trợ.');
    } else if (reason === 'pending') {
      alertMsg('Tài khoản đang chờ quản trị viên duyệt. Vui lòng quay lại sau.');
    } else if (reason === 'rejected') {
      alertMsg('Hồ sơ tài khoản đã bị từ chối. Vui lòng liên hệ quản trị viên để biết thêm chi tiết.');
    } else if (reason === 'archived') {
      alertMsg('Tài khoản đã bị lưu trữ và không thể đăng nhập.');
    }
  })();

  /* Ghi nhớ email đăng nhập lần trước */
  try {
    var remembered = localStorage.getItem(REMEMBER_KEY);
    if (remembered) {
      emailInput.value = remembered;
      if (rememberInput) rememberInput.checked = true;
    }
  } catch (e) { /* ignore */ }
  if (params.get('email')) emailInput.value = params.get('email');

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      var show = pwdInput.type === 'password';
      pwdInput.type = show ? 'text' : 'password';
      toggleBtn.textContent = show ? 'Ẩn' : 'Hiện';
      toggleBtn.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
      toggleBtn.setAttribute('aria-pressed', String(show));
    });
  }

  emailInput.addEventListener('input', function () {
    if (fldEmail.classList.contains('bad')) markBad(fldEmail, emailInput, false);
  });
  pwdInput.addEventListener('input', function () {
    if (fldPwd.classList.contains('bad')) markBad(fldPwd, pwdInput, false);
  });

  function validate() {
    var email = emailInput.value.trim();
    var pwd = pwdInput.value;
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    var pwdOk = pwd.length > 0;
    markBad(fldEmail, emailInput, !emailOk);
    markBad(fldPwd, pwdInput, !pwdOk);
    return emailOk && pwdOk;
  }

  function failAlert(text, markPwd) {
    alertMsg(text);
    if (markPwd) markBad(fldPwd, pwdInput, true);
    ui.toast('Chưa thể đăng nhập: kiểm tra thông tin báo đỏ.', 'err');
    setBusy(false);
  }

  function statusMessage(user) {
    var base;
    if (user.status === 'disabled') base = 'Tài khoản đang bị tạm khóa' + (user.statusReason ? ' — ' + user.statusReason : '') + '. Vui lòng liên hệ quản trị viên.';
    else if (user.status === 'pending') base = 'Tài khoản đang chờ quản trị viên duyệt. Bạn sẽ đăng nhập được khi hồ sơ được chấp thuận.';
    else if (user.status === 'rejected') base = 'Hồ sơ tài khoản đã bị từ chối' + (user.statusReason ? ' — ' + user.statusReason : '') + '.';
    else if (user.status === 'archived') base = 'Tài khoản đã bị lưu trữ và không thể đăng nhập.';
    else base = 'Tài khoản chưa sẵn sàng để đăng nhập.';
    return base;
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (busy) return;
    clearAlert();
    if (!validate()) {
      alertMsg('Vui lòng nhập đúng email và mật khẩu.');
      ui.toast('Chưa thể đăng nhập: kiểm tra các trường báo đỏ.', 'err');
      (fldEmail.classList.contains('bad') ? emailInput : pwdInput).focus();
      return;
    }
    var email = emailInput.value.trim().toLowerCase();
    var pwd = pwdInput.value;
    setBusy(true);

    api.get('users').then(function (users) {
      var user = null;
      for (var i = 0; i < users.length; i++) {
        if (String(users[i].email || '').toLowerCase() === email) { user = users[i]; break; }
      }
      if (!user) { failAlert('Email hoặc mật khẩu không đúng. Vui lòng thử lại.', true); return; }
      if (user.status !== 'active') { failAlert(statusMessage(user), false); return; }
      var expected = user.password || 'Sviet@123';
      if (pwd !== expected) { failAlert('Email hoặc mật khẩu không đúng. Vui lòng thử lại.', true); return; }

      SV1.session.set(user, rememberInput && rememberInput.checked);
      try {
        if (rememberInput && rememberInput.checked) localStorage.setItem(REMEMBER_KEY, user.email);
        else localStorage.removeItem(REMEMBER_KEY);
      } catch (e) { /* ignore */ }

      var next = params.get('next') || '';
      var target = 'index.html';
      if (user.role === 'student') {
        target = /^student-[a-z-]+\.html([?#].*)?$/.test(next) ? next : 'student-dashboard.html';
      } else if (user.role === 'teacher') {
        target = 'teacher-dashboard.html';
      } else if (user.role === 'admin') {
        target = /^admin-[a-z-]+\.html([?#].*)?$/.test(next) ? next : 'admin-dashboard.html';
      }
      ui.toast('Đăng nhập thành công — Xin chào ' + user.name + '!', 'ok');
      setTimeout(function () { location.href = target; }, 450);
    }).catch(function () {
      failAlert('Không thể kết nối dữ liệu (mock API). Vui lòng thử lại sau ít giây.');
    });
  });
})();

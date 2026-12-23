/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/student-submission.js
   [SV1-08] Nộp bài tự luận: chọn bài tập, kiểm tra hợp lệ,
   đính kèm tệp, nộp bài → Đang chờ (có thể hủy), danh sách bài nộp
   ============================================================ */
(function () {
  'use strict';

  if (!window.SV || !window.SV1 || !window.SV1_DATA) return;
  if (document.body.dataset.page !== 'student-submission') return;

  var api = SV.api, ui = SV.ui, DATA = window.SV1_DATA;
  var MIN_CHARS = 40;

  var app = document.getElementById('app');
  var form = document.getElementById('st-sub-form');
  var selectEl = document.getElementById('st-sub-assign');
  var bodyEl = document.getElementById('st-sub-body');
  var consentEl = document.getElementById('st-sub-consent');
  var fileInput = document.getElementById('st-sub-file');
  var dropEl = document.getElementById('st-drop');
  var fileHint = document.getElementById('st-sub-file-hint');
  var submitBtn = document.getElementById('st-sub-submit');
  var doneEl = document.getElementById('st-sub-done');
  var doneTitle = document.getElementById('st-done-title');
  var doneMeta = document.getElementById('st-done-meta');
  var cancelBtn = document.getElementById('st-cancel-sub');
  var listEl = document.getElementById('st-subs-list');

  var SUB_STATUS = {
    completed: { label: 'Hoàn thành', cls: 'b-ok' },
    pending: { label: 'Đang chờ', cls: 'b-warn' },
    archived: { label: 'Đã lưu trữ', cls: 'b-arch' },
    rejected: { label: 'Bị từ chối', cls: 'b-err' },
    draft: { label: 'Nháp', cls: 'b-mut' }
  };

  var subs = DATA.SUBMISSIONS_SEED.slice();
  var attached = null;
  var busy = false;
  var pendingId = null;
  var draft = null;

  function esc(v) { return ui.escapeHtml(v); }

  function fileSizeText(bytes) {
    if (!bytes && bytes !== 0) return '';
    if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + ' MB';
    return Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  function scoreText(score) {
    if (score === null || score === undefined) return '—';
    return Number(score).toFixed(1);
  }

  function metaText(sub) {
    var parts = ['Gửi ' + ui.timeOnly(sub.submittedAt) + ' · ' + ui.formatDate(sub.submittedAt)];
    if (sub.fileName) parts.push('tệp ' + sub.fileName + (sub.fileSize ? ' (' + sub.fileSize + ')' : ''));
    return parts.join(' · ');
  }

  function renderList() {
    if (!subs.length) {
      listEl.innerHTML = '<div class="box-empty" style="margin-top:12px"><div class="t">Chưa có bài nộp</div><div class="d">Bạn chưa nộp bài tự luận nào.</div></div>';
      return;
    }
    listEl.innerHTML = subs.map(function (s) {
      var st = SUB_STATUS[s.status] || { label: s.status, cls: 'b-mut' };
      return '<div class="st-sub-item">' +
        '<div class="st-sub-row"><span class="lb">Bài</span><span class="st-sub-name">' + esc(s.title) + '</span></div>' +
        '<div class="st-sub-row"><span class="lb">Trạng thái</span><span class="st-sub-badge"><span class="bd ' + st.cls + '">' + esc(st.label) + '</span></span></div>' +
        '<div class="st-sub-row"><span class="lb">Điểm</span><span class="st-sub-score">' + esc(scoreText(s.score)) + '</span></div>' +
        '</div>';
    }).join('');
  }

  function fillAssignments() {
    var current = selectEl.value;
    selectEl.innerHTML = '<option value="">-- Chọn bài tập --</option>' + DATA.ASSIGNMENTS.map(function (name) {
      return '<option value="' + esc(name) + '">' + esc(name) + '</option>';
    }).join('');
    selectEl.value = current || '';
  }

  function setBad(id, bad) {
    var el = document.getElementById(id);
    if (el) el.classList.toggle('bad', !!bad);
  }

  function validate() {
    var bad = [];
    var noAssign = !selectEl.value;
    var shortBody = bodyEl.value.trim().length < MIN_CHARS;
    var noConsent = !consentEl.checked;
    setBad('fld-assign', noAssign);
    setBad('fld-body', shortBody);
    setBad('fld-consent', noConsent);
    selectEl.setAttribute('aria-invalid', String(noAssign));
    bodyEl.setAttribute('aria-invalid', String(shortBody));
    if (noAssign) bad.push(selectEl);
    if (shortBody) bad.push(bodyEl);
    if (noConsent) bad.push(consentEl);
    return bad;
  }

  function clearErrors() {
    setBad('fld-assign', false);
    setBad('fld-body', false);
    setBad('fld-consent', false);
    selectEl.removeAttribute('aria-invalid');
    bodyEl.removeAttribute('aria-invalid');
  }

  function updateFileHint() {
    if (attached) {
      fileHint.textContent = 'Đã đính kèm: ' + attached.name + ' (' + fileSizeText(attached.size) + ') — bấm để đổi tệp.';
    } else {
      fileHint.textContent = 'Chưa có tệp nào (không bắt buộc nếu đã viết tự luận).';
    }
  }

  function acceptFile(f) {
    if (!f) return;
    if (!/\.(pdf|zip|html)$/i.test(f.name)) {
      ui.toast('Chỉ nhận tệp .pdf / .zip / .html.', 'err', 2400);
      return;
    }
    if (f.size > 10 * 1048576) {
      ui.toast('Tệp vượt quá 10 MB — vui lòng chọn tệp nhỏ hơn.', 'err', 2600);
      return;
    }
    attached = f;
    updateFileHint();
  }

  function setBusy(flag) {
    busy = flag;
    submitBtn.disabled = flag;
    submitBtn.textContent = flag ? 'Đang gửi…' : 'Nộp bài';
  }

  function resetForm() {
    form.reset();
    attached = null;
    fileInput.value = '';
    updateFileHint();
    clearErrors();
  }

  function showPending(sub) {
    doneTitle.textContent = sub.title;
    doneMeta.textContent = metaText(sub);
    doneEl.hidden = false;
    form.hidden = true;
    pendingId = sub.id;
  }

  function restoreDraft() {
    if (!draft) { resetForm(); return; }
    selectEl.value = draft.assign || '';
    bodyEl.value = draft.body || '';
    consentEl.checked = !!draft.consent;
    attached = draft.file || null;
    updateFileHint();
  }

  /* --- Đính kèm tệp --- */
  dropEl.addEventListener('click', function () { fileInput.click(); });
  fileInput.addEventListener('change', function () {
    acceptFile(fileInput.files && fileInput.files[0]);
    fileInput.value = '';
  });
  ['dragenter', 'dragover'].forEach(function (type) {
    dropEl.addEventListener(type, function (ev) {
      ev.preventDefault();
      dropEl.classList.add('dragover');
    });
  });
  ['dragleave', 'dragend'].forEach(function (type) {
    dropEl.addEventListener(type, function () { dropEl.classList.remove('dragover'); });
  });
  dropEl.addEventListener('drop', function (ev) {
    ev.preventDefault();
    dropEl.classList.remove('dragover');
    if (ev.dataTransfer && ev.dataTransfer.files) acceptFile(ev.dataTransfer.files[0]);
  });

  /* --- Xóa lỗi khi người dùng sửa --- */
  selectEl.addEventListener('change', function () { setBad('fld-assign', false); selectEl.removeAttribute('aria-invalid'); });
  bodyEl.addEventListener('input', function () { if (bodyEl.value.trim().length >= MIN_CHARS) { setBad('fld-body', false); bodyEl.removeAttribute('aria-invalid'); } });
  consentEl.addEventListener('change', function () { if (consentEl.checked) setBad('fld-consent', false); });

  /* --- Gửi bài --- */
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (busy) return;
    var bad = validate();
    if (bad.length) {
      bad[0].focus();
      ui.toast('Chưa thể nộp bài: kiểm tra các trường báo đỏ.', 'err', 2800);
      return;
    }

    var payload = {
      title: selectEl.value,
      content: bodyEl.value.trim(),
      fileName: attached ? attached.name : '',
      fileSize: attached ? fileSizeText(attached.size) : '',
      status: 'pending',
      score: null,
      submittedAt: new Date().toISOString()
    };

    draft = { assign: selectEl.value, body: bodyEl.value, consent: true, file: attached };
    setBusy(true);

    api.post('submissions', payload).then(function (created) {
      var sub = {
        id: (created && created.id) ? created.id : 'sub-' + Date.now(),
        title: payload.title,
        status: 'pending',
        score: null,
        submittedAt: payload.submittedAt,
        fileName: payload.fileName,
        fileSize: payload.fileSize
      };
      subs.unshift(sub);
      setBusy(false);
      resetForm();
      showPending(sub);
      renderList();
      ui.toast('Đã nộp bài — đang chờ giáo viên chấm.', 'ok', 2600);
    }, function () {
      setBusy(false);
      ui.toast('Chưa thể nộp bài do lỗi kết nối. Vui lòng thử lại.', 'err', 2800);
    });
  });

  /* --- Hủy bài nộp đang chờ --- */
  cancelBtn.addEventListener('click', function () {
    var sub = subs.filter(function (s) { return s.id === pendingId; })[0];
    ui.confirmDialog({
      title: 'Hủy bài nộp?',
      message: 'Bài “' + (sub ? sub.title : '') + '” sẽ bị rút khỏi hàng đợi chấm và trở về nháp. Bạn có thể chỉnh sửa rồi nộp lại.',
      confirmText: 'Hủy bài nộp',
      cancelText: 'Giữ nguyên'
    }).then(function (ok) {
      if (!ok) return;
      subs = subs.filter(function (s) { return s.id !== pendingId; });
      pendingId = null;
      doneEl.hidden = true;
      form.hidden = false;
      restoreDraft();
      renderList();
      ui.toast('Đã hủy bài nộp, bạn có thể chỉnh sửa và nộp lại.', '', 2600);
    });
  });

  SV1.guard('student').then(function (user) {
    if (!user) return;
    SV1.initShell(user);

    ui.runView(app, function () {
      return api.get('subjects').then(function () { return { ok: true }; });
    }, {
      errorDetail: 'ERR_SUBMIT_502 — không tải được biểu mẫu nộp bài và danh sách bài nộp.',
      isEmpty: function () { return DATA.ASSIGNMENTS.length === 0; },
      render: function () {
        fillAssignments();
        updateFileHint();
        renderList();
        if (api.forcedState() === 'form-error') {
          validate();
          ui.toast('Chưa thể nộp bài: kiểm tra các trường báo đỏ.', 'err', 2800);
        }
      }
    });
  });
})();

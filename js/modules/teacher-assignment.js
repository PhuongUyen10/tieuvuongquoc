/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/teacher-assignment.js
   [SV2-06] Giao & chấm bài: create assignment, archive/reopen, grade pass/reject -> sync scores
   ============================================================ */
(function () {
  'use strict';

  var store = null;
  var activeAssignId = null;
  var activeSubId = null;

  function subStatusBadge(st) {
    if (st === 'completed') return '<span class="bd b-ok">Hoàn thành</span>';
    if (st === 'rejected') return '<span class="bd b-err">Bị từ chối</span>';
    return '<span class="bd b-warn">Đang chờ</span>';
  }

  function renderAssignments() {
    var tbody = document.getElementById('as-tbody');
    var pendingTotal = store.teacherSubmissions.filter(function (s) { return s.status === 'pending'; }).length;
    document.getElementById('as-side-stats').textContent = pendingTotal + ' bài đang chờ chấm · ' + store.assignments.length + ' bài tập.';
    document.getElementById('as-count-hint').textContent = store.assignments.length + ' bài tập';

    tbody.innerHTML = store.assignments.map(function (a) {
      var subs = store.teacherSubmissions.filter(function (s) { return s.assignmentId === a.id; });
      var isArch = a.status === 'archived';
      var stBadge = isArch ? '<span class="bd b-arch">Đã lưu trữ</span>' : '<span class="bd b-ok">Đang mở</span>';
      var toggleBtn = isArch
        ? '<button type="button" class="bt bt-j bt-xs" data-reopen="' + a.id + '">Mở lại</button>'
        : '<button type="button" class="bt bt-o bt-xs" data-close="' + a.id + '">Đóng</button>';
      return (
        '<tr class="' + (isArch ? 'arch' : '') + '">' +
          '<td data-label="Bài tập"><b>' + SV.ui.escapeHtml(a.title) + '</b></td>' +
          '<td data-label="Lớp">' + SV.ui.escapeHtml(a.className) + '</td>' +
          '<td data-label="Hạn nộp" class="mono">' + SV.ui.escapeHtml(SV2.formatDue(a.dueDate)) + '</td>' +
          '<td data-label="Nộp"><b>' + subs.length + '</b></td>' +
          '<td data-label="Trạng thái">' + stBadge + '</td>' +
          '<td data-label="Thao tác"><div class="tc-row-actions">' +
            '<button type="button" class="bt bt-p bt-xs" data-grade="' + a.id + '">Chấm</button>' +
            toggleBtn +
          '</div></td>' +
        '</tr>'
      );
    }).join('');
  }

  function renderGrading() {
    var assign = store.assignments.find(function (a) { return a.id === activeAssignId; }) || store.assignments[0];
    if (!assign) return;
    activeAssignId = assign.id;

    document.getElementById('as-active-title').textContent = assign.title;
    var subs = store.teacherSubmissions.filter(function (s) { return s.assignmentId === assign.id; });
    document.getElementById('as-sub-count').textContent = subs.length + ' bài nộp';

    var listEl = document.getElementById('as-sub-list');
    var contentEl = document.getElementById('as-sub-content');
    var scoreEl = document.getElementById('as-score');
    var fbEl = document.getElementById('as-fb');
    var passBtn = document.getElementById('as-pass-btn');
    var rejBtn = document.getElementById('as-reject-btn');

    if (!subs.length) {
      activeSubId = null;
      listEl.innerHTML = '<div class="box-empty"><span class="bd b-empty">Rỗng</span><div class="t">Chưa có bài nộp</div><div class="d">Bài tập này hiện chưa có học sinh nộp bài.</div></div>';
      contentEl.textContent = 'Chưa có bài nộp để hiển thị.';
      scoreEl.value = '';
      fbEl.value = '';
      scoreEl.disabled = fbEl.disabled = passBtn.disabled = rejBtn.disabled = true;
      return;
    }

    var current = subs.find(function (s) { return s.id === activeSubId; }) || subs[0];
    activeSubId = current.id;

    listEl.innerHTML = subs.map(function (s) {
      var on = s.id === current.id ? ' on' : '';
      return (
        '<button type="button" class="tc-sub-item' + on + '" data-sub="' + s.id + '">' +
          '<span class="tc-sub-head"><span>' + SV.ui.escapeHtml(s.studentName) + '</span>' + subStatusBadge(s.status) + '</span>' +
          '<span class="tc-sub-excerpt">' + SV.ui.escapeHtml(s.content.slice(0, 88)) + (s.content.length > 88 ? '…' : '') + '</span>' +
          (s.score !== null && s.score !== undefined ? '<span class="mono" style="font-size:11.5px;color:var(--primary-d)">Điểm: ' + s.score + '/10</span>' : '') +
        '</button>'
      );
    }).join('');

    contentEl.innerHTML =
      '<div class="m-row between" style="margin-bottom:6px"><b>' + SV.ui.escapeHtml(current.studentName) + ' · Lớp ' + SV.ui.escapeHtml(current.className) + '</b>' + subStatusBadge(current.status) + '</div>' +
      '<div>' + SV.ui.escapeHtml(current.content) + '</div>';

    scoreEl.disabled = fbEl.disabled = false;
    scoreEl.value = current.score !== null && current.score !== undefined ? current.score : '';
    fbEl.value = current.feedback || '';
    updateGradeButtons();
  }

  function updateGradeButtons() {
    var scoreRaw = document.getElementById('as-score').value.trim();
    var fb = document.getElementById('as-fb').value.trim();
    var disabled = !activeSubId || scoreRaw === '' || fb.length === 0;
    document.getElementById('as-pass-btn').disabled = disabled;
    document.getElementById('as-reject-btn').disabled = !activeSubId || fb.length === 0;
  }

  function handleGrade(targetStatus) {
    var sub = store.teacherSubmissions.find(function (s) { return s.id === activeSubId; });
    if (!sub) return;
    var scoreRaw = document.getElementById('as-score').value.trim();
    var score = Number(scoreRaw);
    var fb = document.getElementById('as-fb').value.trim();

    var okScore = targetStatus === 'rejected' ? (scoreRaw === '' || (!isNaN(score) && score >= 0 && score <= 10)) : (scoreRaw !== '' && !isNaN(score) && score >= 0 && score <= 10);
    var okFb = fb.length >= 10;

    document.getElementById('as-f-score').classList.toggle('bad', !okScore);
    document.getElementById('as-f-fb').classList.toggle('bad', !okFb);
    if (!okScore || !okFb) {
      SV.ui.toast('Kiểm tra lại điểm (0–10) và phản hồi (≥ 10 ký tự).', 'err');
      return;
    }

    sub.status = targetStatus;
    sub.score = scoreRaw !== '' ? score : null;
    sub.feedback = fb;
    var assignObj = store.assignments.find(function (a) { return a.id === sub.assignmentId; });
    var assignTitle = assignObj ? assignObj.title : document.getElementById('as-active-title').textContent;
    var gradedAt = new Date().toISOString();

    // Push live notification + recent activity
    if (Array.isArray(store.notifications)) {
      store.notifications.unshift({
        id: 'n' + Date.now(),
        cat: 'grade',
        icon: targetStatus === 'completed' ? '🎓' : '↩',
        title: targetStatus === 'completed'
          ? ('Bài “' + assignTitle + '” đã chấm ' + sub.score + ' điểm')
          : ('Yêu cầu sửa lại bài “' + assignTitle + '”'),
        desc: sub.studentName + ' · ' + fb,
        time: 'vừa xong',
        read: false
      });
    }
    if (Array.isArray(store.recentActivities)) {
      var now = new Date();
      var hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      store.recentActivities.unshift({
        student: sub.studentName,
        className: sub.className || '10A1',
        action: targetStatus === 'completed' ? ('Được chấm Đạt ' + sub.score + ' · ' + assignTitle) : ('Trả bài sửa lại · ' + assignTitle),
        time: hhmm
      });
    }
    SV2.save(store);

    // Sync to shared SV.api submissions, scores & auditLog
    if (SV.api) {
      if (sub.apiSubId && SV.api.patch) {
        SV.api.patch('submissions', sub.apiSubId, {
          status: targetStatus,
          score: sub.score,
          feedback: fb,
          gradedAt: gradedAt
        }).catch(function () { /* ignore */ });
      } else if (SV.api.post) {
        SV.api.post('submissions', {
          projectId: 'p01',
          challengeId: 'c01',
          studentId: sub.studentId || 'u01',
          title: assignTitle,
          content: sub.content,
          status: targetStatus,
          score: sub.score,
          feedback: fb,
          submittedAt: gradedAt,
          gradedAt: gradedAt,
          source: 'sv2-grading'
        }).then(function (createdSub) {
          if (createdSub && createdSub.id) {
            sub.apiSubId = createdSub.id;
            SV2.save(store);
          }
        }).catch(function () { /* ignore */ });
      }

      if (targetStatus === 'completed' && sub.score !== null) {
        var badge = sub.score >= 9 ? 'gold' : (sub.score >= 7.5 ? 'silver' : 'bronze');
        SV.api.post('scores', {
          studentId: sub.studentId || 'u01',
          submissionId: sub.apiSubId || sub.id,
          challengeId: 'c01',
          score: sub.score,
          maxScore: 10,
          badge: badge,
          gradedAt: gradedAt
        }).catch(function () { /* ignore */ });
        if (SV.api.logAudit) {
          SV.api.logAudit({
            actor: 'GV Hoàng Thị Hoa',
            action: 'Chấm bài Đạt ' + sub.score,
            target: sub.studentName + ' · ' + assignTitle
          }).catch(function () { /* ignore */ });
        }
        SV.ui.toast('Hoàn thành: Đã chấm ' + sub.score + ' điểm và đồng bộ mock API tới ' + sub.studentName + '.', 'ok');
      } else {
        if (SV.api.logAudit) {
          SV.api.logAudit({
            actor: 'GV Hoàng Thị Hoa',
            action: 'Yêu cầu làm lại',
            target: sub.studentName + ' · ' + fb.slice(0, 48)
          }).catch(function () { /* ignore */ });
        }
        SV.ui.toast('Đã trả bài (Bị từ chối) kèm lý do để ' + sub.studentName + ' sửa lại.', 'warn');
      }
    }

    renderAssignments();
    renderGrading();
  }

  document.addEventListener('DOMContentLoaded', function () {
    SV.ui.initShell();
    var app = document.getElementById('app');

    document.getElementById('as-tbody').addEventListener('click', function (ev) {
      var g = ev.target.closest('[data-grade]');
      if (g) {
        activeAssignId = g.dataset.grade;
        activeSubId = null;
        renderGrading();
        document.getElementById('as-grading-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      var cl = ev.target.closest('[data-close]');
      if (cl) {
        var a = store.assignments.find(function (x) { return x.id === cl.dataset.close; });
        if (a) { a.status = 'archived'; SV2.save(store); renderAssignments(); SV.ui.toast('Đã đóng và lưu trữ bài tập.', 'warn'); }
        return;
      }
      var ro = ev.target.closest('[data-reopen]');
      if (ro) {
        var a2 = store.assignments.find(function (x) { return x.id === ro.dataset.reopen; });
        if (a2) { a2.status = 'open'; SV2.save(store); renderAssignments(); SV.ui.toast('Đã mở lại bài tập.', 'ok'); }
      }
    });

    document.getElementById('as-sub-list').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-sub]');
      if (!btn) return;
      activeSubId = btn.dataset.sub;
      renderGrading();
    });

    document.getElementById('as-score').addEventListener('input', updateGradeButtons);
    document.getElementById('as-fb').addEventListener('input', updateGradeButtons);
    document.getElementById('as-pass-btn').addEventListener('click', function () { handleGrade('completed'); });
    document.getElementById('as-reject-btn').addEventListener('click', function () { handleGrade('rejected'); });

    document.getElementById('as-new-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var title = document.getElementById('as-title').value.trim();
      var due = document.getElementById('as-due').value;
      var cls = document.getElementById('as-class').value;
      var okT = title.length >= 5;
      var okD = !!due;
      document.getElementById('as-f-title').classList.toggle('bad', !okT);
      document.getElementById('as-f-due').classList.toggle('bad', !okD);
      if (!okT || !okD) {
        SV.ui.toast('Vui lòng nhập tiêu đề (≥ 5 ký tự) và hạn nộp.', 'err');
        return;
      }
      var created = {
        id: 'as' + Date.now(),
        title: title,
        className: cls,
        dueDate: due,
        status: 'open',
        prompt: title
      };
      store.assignments.unshift(created);
      activeAssignId = created.id;
      SV2.save(store);
      if (SV.api && SV.api.logAudit) {
        SV.api.logAudit({
          actor: 'GV Hoàng Thị Hoa',
          action: 'Giao bài tập mới',
          target: title + ' · Lớp ' + cls
        }).catch(function () { /* ignore */ });
      }
      document.getElementById('as-new-form').reset();
      document.getElementById('as-due').value = '2026-12-20T23:59';
      renderAssignments();
      renderGrading();
      SV.ui.toast('Thành công: Đã giao bài mới cho lớp ' + cls + '.', 'ok');
    });

    SV.ui.runView(app, function () {
      var apiLoad = (SV.api && SV.api.get)
        ? Promise.all([
            SV.api.get('submissions').catch(function () { return null; }),
            SV.api.get('users').catch(function () { return []; })
          ])
        : Promise.resolve([null, []]);
      return Promise.all([apiLoad, SV2.wait(180)]).then(function (res) {
        store = SV2.load();
        if (SV2.syncApiSubmissions && Array.isArray(res[0][0])) {
          SV2.syncApiSubmissions(store, res[0][0], res[0][1]);
        }
        var params = new URLSearchParams(location.search);
        var qAssign = params.get('assign');
        var qSub = params.get('sub');
        if (qAssign && store.assignments.some(function (a) { return a.id === qAssign; })) {
          activeAssignId = qAssign;
        } else if (store.assignments.length) {
          activeAssignId = store.assignments[0].id;
        }
        if (qSub) activeSubId = qSub;
        return store.assignments;
      });
    }, {
      isEmpty: function (rows) { return !rows || rows.length === 0; },
      render: function () {
        renderAssignments();
        renderGrading();
        if (new URLSearchParams(location.search).get('sub')) {
          var sec = document.getElementById('as-grading-section');
          if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      },
      errorDetail: 'ERR_ASSIGN_502 — không tải được hàng đợi chấm.'
    });
  });
})();

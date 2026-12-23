/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/visitor.js
   [SV3] Khách: tổng quan, xem thử thách, gửi phản hồi
   ============================================================ */
(function () {
  'use strict';
  if (!window.SV) return;
  var api = SV.api, ui = SV.ui;
  ui.initShell();

  var MILESTONES_TOTAL = 23;
  var MILESTONES_LABEL = { 938: 'Bạch Đằng 938' };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function safeColor(color, fallback) {
    return (typeof color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(color)) ? color : (fallback || '#7E1B2C');
  }
  function yearText(y) { return String(y === null || y === undefined ? '—' : y); }
  function showAuthNotice() {
    ui.toast('Đăng ký (phần SV2) / Đăng nhập (phần SV1) chưa nối trong bản SV3.', 'warn', 3200);
  }
  function bindAuthNotices(root) {
    $$('[data-coming-soon]', root || document).forEach(function (btn) {
      btn.addEventListener('click', showAuthNotice);
    });
  }

  var page = document.body.dataset.page;
  if (page === 'visitor-overview') initOverview();
  else if (page === 'visitor-challenge') initChallengePreview();
  else if (page === 'visitor-feedback') initFeedback();

  /* ------------------------------------------------------------
     SV3-VS-01 · Tổng quan giới thiệu (visitor-stem-overview.html)
     ------------------------------------------------------------ */
  function initOverview() {
    var root = document.getElementById('app');
    if (!root) return;
    bindAuthNotices(root);

    ui.runView(root, function () {
      return Promise.all([api.get('subjects'), api.get('challenges'), api.stats()]).then(function (res) {
        var subjects = res[0].filter(function (s) { return s.status === 'active'; })
          .sort(function (a, b) { return Number(a.startYear) - Number(b.startYear); });
        var activeIds = {};
        subjects.forEach(function (s) { activeIds[s.id] = true; });
        var challenges = res[1].filter(function (c) {
          return c.status === 'active' && c.public && activeIds[c.subjectId];
        });
        return { subjects: subjects, challenges: challenges, stats: res[2] };
      });
    }, {
      errorDetail: 'ERR_MOCK_TIMEOUT_504 — không tải được danh sách thời kỳ công khai. Thử tải lại hoặc xem bản lưu cục bộ.',
      isEmpty: function (d) { return !d.subjects.length; },
      render: renderOverview
    });

    function renderOverview(data) {
      var stats = data.stats;
      var statsEl = $('#vo-stats');
      if (statsEl) {
        var cards = [
          { v: MILESTONES_TOTAL, l: 'Mốc lịch sử lớn', d: 'Từ năm -2879 đến hiện đại', tone: 'hue' },
          { v: stats.subjectsActive, l: 'Thời kỳ đang hiển thị', d: stats.subjectsArchived ? ('Đã ẩn ' + stats.subjectsArchived + ' lưu trữ') : 'Công khai cho khách xem', tone: 'jade' },
          { v: stats.challengesPublic, l: 'Thử thách công khai', d: 'Trắc nghiệm tương tác tự kiểm tra', tone: 'gold' },
          { v: stats.quizQuestionsTotal, l: 'Câu hỏi mẫu', d: 'Giải thích đáp án ngay sau mỗi câu', tone: 'sky' }
        ];
        statsEl.innerHTML = cards.map(function (c) {
          return '<article class="mc"><div class="stat-v ' + c.tone + '">' + ui.escapeHtml(c.v) + '</div>' +
            '<div class="stat-l">' + ui.escapeHtml(c.l) + '</div>' +
            '<div class="hintline" style="margin-top:5px">' + ui.escapeHtml(c.d) + '</div></article>';
        }).join('');
      }

      var bySubject = {};
      data.challenges.forEach(function (c) {
        if (!bySubject[c.subjectId]) bySubject[c.subjectId] = { count: 0, questions: 0 };
        bySubject[c.subjectId].count += 1;
        bySubject[c.subjectId].questions += Array.isArray(c.questions) ? c.questions.length : 0;
      });

      var erasEl = $('#vo-eras');
      if (erasEl) {
        erasEl.innerHTML = data.subjects.map(function (s) {
          var info = bySubject[s.id] || { count: 0, questions: 0 };
          var color = safeColor(s.color);
          var range = yearText(s.startYear) + ' – ' + yearText(s.endYear);
          return '<article class="mc vs-era-card" style="--ec:' + color + '">' +
            '<div class="mc-h"><span>' + ui.escapeHtml(s.name) + '</span>' +
            '<span class="bd ' + (info.count ? 'b-ok' : 'b-mut') + '">' + (info.count ? info.count + ' thử thách' : 'Đang biên soạn') + '</span></div>' +
            '<div class="vs-visual" style="background:linear-gradient(140deg,' + color + ',#241511)">' +
            '<div class="big">' + ui.escapeHtml(s.startYear) + '</div>' +
            '<div class="cap">' + ui.escapeHtml(range) + ' · ' + ui.escapeHtml(s.code) + '</div></div>' +
            '<p>' + ui.escapeHtml(s.description || '') + '</p>' +
            '<div class="m-row between" style="margin-top:auto">' +
            '<span class="hintline">' + (info.questions ? info.questions + ' câu hỏi mẫu' : 'Chưa có câu hỏi mẫu') + '</span>' +
            (info.count
              ? '<a class="bt bt-o bt-sm" href="visitor-challenge-preview.html?subject=' + encodeURIComponent(s.id) + '">Xem thử thời kỳ →</a>'
              : '<span class="bd b-mut">Sắp mở</span>') +
            '</div></article>';
        }).join('');
      }

      var chipsEl = $('#vo-all-eras');
      if (chipsEl) {
        chipsEl.innerHTML = data.subjects.map(function (s) {
          return '<a class="era-chip" href="visitor-challenge-preview.html?subject=' + encodeURIComponent(s.id) + '">' +
            ui.escapeHtml(s.name) + '</a>';
        }).join('');
      }

      var noteEl = $('#vo-archive-note');
      if (noteEl) {
        noteEl.textContent = stats.subjectsArchived
          ? 'Hệ thống tự ẩn ' + stats.subjectsArchived + ' giai đoạn lưu trữ khỏi khu vực công khai — khách chỉ thấy các thời kỳ đang hoạt động.'
          : 'Tất cả giai đoạn đang hoạt động đều được hiển thị công khai cho khách.';
      }
    }
  }

  /* ------------------------------------------------------------
     SV3-VS-02 · Xem thử thách công khai (visitor-challenge-preview.html)
     ------------------------------------------------------------ */
  function initChallengePreview() {
    var root = document.getElementById('app');
    if (!root) return;
    bindAuthNotices(root);

    var state = {
      subjects: [], challenges: [], byId: {},
      filter: '', selectedId: null,
      quiz: null
    };

    function freshQuiz() {
      return { started: false, finished: false, idx: 0, selected: null, locked: false, answers: [] };
    }

    ui.runView(root, function () {
      return Promise.all([api.get('subjects'), api.get('challenges')]).then(function (res) {
        var activeSubjects = res[0].filter(function (s) { return s.status === 'active'; });
        var activeIds = {};
        activeSubjects.forEach(function (s) { activeIds[s.id] = true; });
        var challenges = res[1].filter(function (c) {
          return c.status === 'active' && c.public && activeIds[c.subjectId];
        }).sort(function (a, b) { return Number(a.milestoneYear) - Number(b.milestoneYear); });
        return { subjects: activeSubjects, challenges: challenges };
      });
    }, {
      errorDetail: 'ERR_PREVIEW_403 — nguồn mẫu công khai tạm gián đoạn.',
      isEmpty: function (d) { return !d.challenges.length; },
      render: function (data) {
        state.subjects = data.subjects;
        state.challenges = data.challenges;
        state.byId = {};
        data.challenges.forEach(function (c) { state.byId[c.id] = c; });

        var params;
        try { params = new URLSearchParams(location.search); } catch (e) { params = new URLSearchParams(''); }
        var wantedSubject = params.get('subject') || '';
        if (wantedSubject && state.challenges.some(function (c) { return c.subjectId === wantedSubject; })) {
          state.filter = wantedSubject;
        }
        var wantedChallenge = params.get('challenge') || '';
        var pool = filteredChallenges();
        if (wantedChallenge && pool.some(function (c) { return c.id === wantedChallenge; })) {
          state.selectedId = wantedChallenge;
        } else if (pool.length) {
          state.selectedId = pool[0].id;
        }
        state.quiz = freshQuiz();

        var chips = $('#vc-eras');
        if (chips) chips.addEventListener('click', onChipClick);
        var track = $('#vc-track');
        if (track) track.addEventListener('click', onTrackClick);
        var detail = $('#vc-detail');
        if (detail) detail.addEventListener('click', onDetailClick);

        renderChips();
        renderTrack();
        renderDetail();
        updateUnlockCard();
      }
    });

    function filteredChallenges() {
      if (!state.filter) return state.challenges;
      return state.challenges.filter(function (c) { return c.subjectId === state.filter; });
    }
    function subjectOf(challenge) {
      for (var i = 0; i < state.subjects.length; i++) {
        if (state.subjects[i].id === challenge.subjectId) return state.subjects[i];
      }
      return { id: challenge.subjectId, name: 'Khác', color: '#7E1B2C' };
    }

    function renderChips() {
      var el = $('#vc-eras');
      if (!el) return;
      var html = '<button type="button" class="era-chip' + (state.filter === '' ? ' on' : '') + '" data-vc-era="" aria-pressed="' + (state.filter === '' ? 'true' : 'false') + '">Tất cả (' + state.challenges.length + ')</button>';
      state.subjects.forEach(function (s) {
        var count = state.challenges.filter(function (c) { return c.subjectId === s.id; }).length;
        if (!count) return;
        var on = state.filter === s.id;
        html += '<button type="button" class="era-chip' + (on ? ' on' : '') + '" data-vc-era="' + ui.escapeHtml(s.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          ui.escapeHtml(s.name) + ' (' + count + ')</button>';
      });
      el.innerHTML = html;
    }

    function renderTrack() {
      var el = $('#vc-track');
      if (!el) return;
      var list = filteredChallenges();
      if (!list.length) {
        el.innerHTML = '<div class="box-empty" style="min-width:260px"><div class="t">Chưa có thử thách</div><div class="d">Thời kỳ này đang được biên soạn nội dung.</div></div>';
        return;
      }
      el.innerHTML = list.map(function (c) {
        var s = subjectOf(c);
        var color = safeColor(s.color);
        var on = c.id === state.selectedId;
        return '<button type="button" class="vs-tnode' + (on ? ' on' : '') + '" data-vc-node="' + ui.escapeHtml(c.id) + '" ' +
          'style="background:' + color + '" aria-label="' + ui.escapeHtml(yearText(c.milestoneYear) + ' · ' + c.title) + '" ' +
          'aria-pressed="' + (on ? 'true' : 'false') + '" title="' + ui.escapeHtml(c.title) + '">' +
          '<span class="yr">' + ui.escapeHtml(yearText(c.milestoneYear)) + '</span></button>';
      }).join('');
    }

    function currentChallenge() {
      return state.byId[state.selectedId] || null;
    }

    function renderDetail() {
      var el = $('#vc-detail');
      if (!el) return;
      var c = currentChallenge();
      if (!c) {
        el.innerHTML = '<div class="box-empty"><div class="t">Không có thử thách để xem</div><div class="d">Hãy chọn thời kỳ khác hoặc bấm “Tất cả”.</div></div>';
        return;
      }
      var s = subjectOf(c);
      var color = safeColor(s.color);
      var year = yearText(c.milestoneYear);
      var qCount = Array.isArray(c.questions) ? c.questions.length : 0;
      var timeLabel = c.timeLimit ? Math.round(Number(c.timeLimit) / 60) + ' phút' : 'Không giới hạn';
      el.innerHTML =
        '<div class="m-row between" style="margin-bottom:4px">' +
        '<span class="vs-detail-year">' + ui.escapeHtml(year) + '</span>' +
        '<span class="bd" style="background:' + color + '1a;color:' + color + ';border-color:' + color + '55">' + ui.escapeHtml(s.name) + '</span>' +
        '</div>' +
        '<h2 style="font:700 21px/1.3 var(--font-serif);margin:10px 0 6px">' + ui.escapeHtml(c.title) + '</h2>' +
        '<div class="vs-visual" style="background:linear-gradient(140deg,' + color + ',#241511);min-height:96px;margin:8px 0 10px">' +
        '<div class="big">' + ui.escapeHtml(year) + '</div>' +
        '<div class="cap">Thử thách tương tác · ' + ui.escapeHtml(c.grade || 'Khối 10') + '</div></div>' +
        '<p style="font-size:12.5px;color:var(--muted);line-height:1.7">' + ui.escapeHtml(c.description || '') + '</p>' +
        '<div class="grid g3" style="margin-top:10px">' +
        '<div class="vs-hl"><div class="l">Độ khó</div><div class="v">' + ui.escapeHtml(c.difficulty || 'Trung bình') + '</div></div>' +
        '<div class="vs-hl"><div class="l">Thời gian gợi ý</div><div class="v">' + ui.escapeHtml(timeLabel) + '</div></div>' +
        '<div class="vs-hl"><div class="l">Số câu hỏi</div><div class="v">' + qCount + ' câu trắc nghiệm</div></div>' +
        '</div>' +
        '<div class="vs-player" id="vc-player" style="margin-top:12px"></div>';
      renderPlayer();
    }

    function renderPlayer() {
      var el = $('#vc-player');
      if (!el) return;
      var c = currentChallenge();
      if (!c) { el.innerHTML = ''; return; }
      var questions = Array.isArray(c.questions) ? c.questions : [];
      var qz = state.quiz;

      if (!questions.length) {
        el.innerHTML = '<div class="box-empty"><div class="t">Chưa có câu hỏi mẫu</div><div class="d">Thử thách này đang được biên soạn câu hỏi.</div></div>';
        return;
      }

      if (!qz.started) {
        el.innerHTML =
          '<div class="m-row between">' +
          '<div><b style="font-size:13px">Sẵn sàng làm thử?</b>' +
          '<div class="hintline" style="margin-top:3px">' + questions.length + ' câu trắc nghiệm · xem giải thích ngay sau mỗi câu · không lưu điểm.</div></div>' +
          '<button type="button" class="bt bt-p" id="vc-start">Bắt đầu làm thử</button>' +
          '</div>';
        return;
      }

      if (qz.finished) {
        var correct = qz.answers.filter(function (a) { return a.correct; }).length;
        var ratio = correct / questions.length;
        var msg = ratio === 1 ? 'Xuất sắc! Bạn trả lời đúng toàn bộ câu hỏi mẫu.'
          : ratio >= 0.6 ? 'Khá tốt! Xem lại phần giải thích để nắm chắc hơn nhé.'
            : 'Cần ôn thêm một chút — thử làm lại và đọc kỹ giải thích sau mỗi câu.';
        el.innerHTML =
          '<div class="vs-result">' +
          '<span class="bd b-info">Kết quả xem thử · không lưu</span>' +
          '<div class="vs-score">' + correct + '/' + questions.length + '</div>' +
          '<p style="font-size:12.5px;color:var(--muted);line-height:1.65;max-width:420px;margin:0 auto 12px">' + ui.escapeHtml(msg) + '</p>' +
          '<div class="m-row" style="justify-content:center">' +
          '<button type="button" class="bt bt-p" data-vc-restart>Làm lại</button>' +
          '<a class="bt bt-o" href="visitor-topic-feedback.html?subject=' + encodeURIComponent(c.subjectId) + '">Góp ý chủ đề</a>' +
          '</div>' +
          '<p class="hintline" style="margin-top:10px">Bản xem thử chỉ đọc — đăng ký tài khoản để lưu điểm và xem bảng xếp hạng.</p>' +
          '</div>';
        return;
      }

      var q = questions[qz.idx];
      var options = Array.isArray(q.options) ? q.options : [];
      var answer = Number(q.answer !== undefined ? q.answer : q.correct);
      var steps = questions.map(function (_, i) {
        var cls = i < qz.idx ? 'done' : (i === qz.idx ? 'on' : '');
        return '<span class="vs-step ' + cls + '"><i>' + (i < qz.idx ? '✓' : (i + 1)) + '</i>Câu ' + (i + 1) + '</span>';
      }).join('');

      var optsHtml = options.map(function (opt, i) {
        var cls = '';
        if (qz.locked) {
          if (i === answer) cls = ' good';
          else if (i === qz.selected) cls = ' badp';
        } else if (i === qz.selected) {
          cls = ' sel';
        }
        var key = 'ABCD'.charAt(i % 4);
        return '<button type="button" class="vs-option' + cls + '" data-vc-opt="' + i + '"' +
          (qz.locked ? ' disabled' : '') +
          ' aria-pressed="' + (i === qz.selected ? 'true' : 'false') + '">' +
          '<span class="key">' + key + '</span><span>' + ui.escapeHtml(opt) + '</span></button>';
      }).join('');

      var feedback = '';
      if (qz.locked) {
        var ok = qz.selected === answer;
        feedback =
          '<div class="box-' + (ok ? 'success' : 'error') + ' vs-explanation" role="status">' +
          '<b>' + (ok ? 'Chính xác! ' : 'Chưa đúng. Đáp án đúng là ' + 'ABCD'.charAt(answer % 4) + '. ') + '</b>' +
          ui.escapeHtml(q.explanation || '') +
          '<div style="margin-top:10px"><button type="button" class="bt bt-p bt-sm" data-vc-next>' +
          (qz.idx === questions.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo →') + '</button></div></div>';
      }

      el.innerHTML =
        '<div class="vs-steps" aria-label="Tiến độ làm bài">' + steps + '</div>' +
        '<div class="hintline">Câu ' + (qz.idx + 1) + ' / ' + questions.length + '</div>' +
        '<div class="vs-question">' + ui.escapeHtml(q.prompt) + '</div>' +
        '<div class="vs-options" role="group" aria-label="Các phương án">' + optsHtml + '</div>' +
        feedback +
        (qz.locked ? '' :
          '<div class="m-row between" style="margin-top:12px">' +
          '<span class="hintline">Chọn một đáp án rồi bấm Kiểm tra.</span>' +
          '<button type="button" class="bt bt-p bt-sm" id="vc-check"' + (qz.selected === null ? ' disabled' : '') + '>Kiểm tra</button>' +
          '</div>');
    }

    function updateUnlockCard() {
      var c = currentChallenge();
      var info = $('#vc-unlock-info');
      if (info && c) {
        var s = subjectOf(c);
        info.textContent = 'Đang xem thử: ' + c.title + ' · ' + s.name + '. Bản xem thử không lưu kết quả.';
      }
    }

    function selectChallenge(id) {
      if (!state.byId[id]) return;
      state.selectedId = id;
      state.quiz = freshQuiz();
      renderTrack();
      renderDetail();
      updateUnlockCard();
    }

    function onChipClick(ev) {
      var btn = ev.target.closest('[data-vc-era]');
      if (!btn) return;
      state.filter = btn.getAttribute('data-vc-era') || '';
      var pool = filteredChallenges();
      state.selectedId = pool.length ? pool[0].id : null;
      state.quiz = freshQuiz();
      renderChips();
      renderTrack();
      renderDetail();
      updateUnlockCard();
    }
    function onTrackClick(ev) {
      var btn = ev.target.closest('[data-vc-node]');
      if (!btn) return;
      selectChallenge(btn.getAttribute('data-vc-node'));
    }
    function onDetailClick(ev) {
      var c = currentChallenge();
      if (!c) return;
      var qz = state.quiz;
      var questions = Array.isArray(c.questions) ? c.questions : [];

      var startBtn = ev.target.closest('#vc-start');
      if (startBtn) {
        state.quiz = { started: true, finished: false, idx: 0, selected: null, locked: false, answers: [] };
        renderPlayer();
        return;
      }
      var restartBtn = ev.target.closest('[data-vc-restart]');
      if (restartBtn) {
        state.quiz = { started: true, finished: false, idx: 0, selected: null, locked: false, answers: [] };
        renderPlayer();
        return;
      }
      var optBtn = ev.target.closest('[data-vc-opt]');
      if (optBtn && qz.started && !qz.locked && !qz.finished) {
        qz.selected = Number(optBtn.getAttribute('data-vc-opt'));
        renderPlayer();
        return;
      }
      var checkBtn = ev.target.closest('#vc-check');
      if (checkBtn && qz.started && !qz.locked && !qz.finished && qz.selected !== null) {
        var q = questions[qz.idx];
        var answer = Number(q.answer !== undefined ? q.answer : q.correct);
        qz.answers[qz.idx] = { chosen: qz.selected, correct: qz.selected === answer };
        qz.locked = true;
        renderPlayer();
        return;
      }
      var nextBtn = ev.target.closest('[data-vc-next]');
      if (nextBtn && qz.locked) {
        if (qz.idx < questions.length - 1) {
          qz.idx += 1;
          qz.selected = null;
          qz.locked = false;
        } else {
          qz.finished = true;
        }
        renderPlayer();
      }
    }
  }

  /* ------------------------------------------------------------
     SV3-VS-03 · Gửi phản hồi chủ đề (visitor-topic-feedback.html)
     ------------------------------------------------------------ */
  function initFeedback() {
    var root = document.getElementById('app');
    var form = $('#vf-form');
    if (!root || !form) return;

    var subjects = [];
    var submitting = false;

    var fields = {
      name: { input: $('#vf-name'), fld: $('#vf-name-f') },
      email: { input: $('#vf-email'), fld: $('#vf-email-f') },
      subject: { input: $('#vf-subject'), fld: $('#vf-subject-f') },
      title: { input: $('#vf-title'), fld: $('#vf-title-f') },
      content: { input: $('#vf-content'), fld: $('#vf-content-f') }
    };

    ui.runView(root, function () {
      return Promise.all([api.get('subjects'), api.get('feedbacks')]).then(function (res) {
        var activeSubjects = res[0].filter(function (s) { return s.status === 'active'; })
          .sort(function (a, b) { return Number(a.startYear) - Number(b.startYear); });
        var feedbacks = res[1].slice().sort(function (a, b) {
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        });
        return { subjects: activeSubjects, feedbacks: feedbacks };
      });
    }, {
      errorDetail: 'ERR_FB_500 — không tải được dữ liệu phản hồi.',
      render: function (data) {
        subjects = data.subjects;
        renderSubjectOptions();
        renderRecent(data.feedbacks);
        bindForm();
      }
    });

    function renderSubjectOptions() {
      var select = fields.subject.input;
      if (!select) return;
      var options = ['<option value="">Chung / chủ đề khác</option>'];
      subjects.forEach(function (s) {
        options.push('<option value="' + ui.escapeHtml(s.id) + '">' + ui.escapeHtml(s.name) + ' (' + ui.escapeHtml(yearText(s.startYear) + ' – ' + yearText(s.endYear)) + ')</option>');
      });
      select.innerHTML = options.join('');
      try {
        var wanted = new URLSearchParams(location.search).get('subject');
        if (wanted && subjects.some(function (s) { return s.id === wanted; })) select.value = wanted;
      } catch (e) { /* ignore */ }
    }

    function subjectBadge(subjectId, cls) {
      var s = subjects.find(function (x) { return x.id === subjectId; });
      if (!s) return '<span class="bd b-mut">Chung</span>';
      var color = safeColor(s.color);
      return '<span class="bd" style="background:' + color + '14;color:' + color + ';border-color:' + color + '55">' + ui.escapeHtml(s.name) + '</span>';
    }

    function renderRecent(feedbacks) {
      var el = $('#vf-recent');
      if (!el) return;
      var countEl = $('#vf-recent-count');
      if (countEl) countEl.textContent = feedbacks.length + ' phản hồi';
      if (!feedbacks.length) {
        el.innerHTML = '<div class="box-empty"><div class="t">Chưa có phản hồi nào</div><div class="d">Hãy là người đầu tiên góp ý cho đội ngũ biên soạn nội dung.</div></div>';
        return;
      }
      el.innerHTML = feedbacks.slice(0, 8).map(function (fb) {
        var content = String(fb.content || '');
        var shortContent = content.length > 160 ? content.slice(0, 160) + '…' : content;
        return '<article class="vs-fb-item">' +
          '<div class="vs-fb-meta">' + subjectBadge(fb.subjectId) + ui.statusBadge(fb.status || 'new') +
          '<span>' + ui.escapeHtml(ui.formatDate(fb.createdAt)) + '</span></div>' +
          '<h3>' + ui.escapeHtml(fb.title || 'Phản hồi') + '</h3>' +
          '<p>' + ui.escapeHtml(shortContent) + '</p>' +
          '<div class="vs-fb-meta" style="margin-top:4px"><span>— ' + ui.escapeHtml(fb.name || 'Ẩn danh') + '</span></div>' +
          '</article>';
      }).join('');
    }

    function setBad(key, isBad, message) {
      var f = fields[key];
      if (!f || !f.input) return;
      if (f.fld) {
        f.fld.classList.toggle('bad', !!isBad);
        if (message) {
          var errEl = f.fld.querySelector('.err');
          if (errEl && !errEl.dataset.defaultText) errEl.dataset.defaultText = errEl.textContent;
        }
      }
      f.input.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    }

    function validate() {
      var errors = [];
      var name = fields.name.input.value.trim();
      var email = fields.email.input.value.trim();
      var title = fields.title.input.value.trim();
      var content = fields.content.input.value.trim();

      if (name.length < 2) { setBad('name', true); errors.push(fields.name.input); } else setBad('name', false);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setBad('email', true); errors.push(fields.email.input); } else setBad('email', false);
      if (title.length < 5 || title.length > 100) { setBad('title', true); errors.push(fields.title.input); } else setBad('title', false);
      if (content.length < 10 || content.length > 600) { setBad('content', true); errors.push(fields.content.input); } else setBad('content', false);
      return errors;
    }

    function updateCount() {
      var input = fields.content.input;
      var counter = $('#vf-count');
      if (!input || !counter) return;
      var len = input.value.length;
      counter.textContent = len + '/600 ký tự';
      counter.classList.toggle('warn', len > 520 && len <= 600);
      counter.classList.toggle('over', len > 600);
    }

    function bindForm() {
      var countEl = $('#vf-count');
      if (fields.content.input) {
        fields.content.input.addEventListener('input', function () {
          updateCount();
          if (fields.content.fld.classList.contains('bad')) setBad('content', false);
        });
        updateCount();
      }
      ['name', 'email', 'title'].forEach(function (key) {
        var input = fields[key].input;
        if (!input) return;
        input.addEventListener('input', function () {
          if (fields[key].fld && fields[key].fld.classList.contains('bad')) setBad(key, false);
        });
      });
      form.addEventListener('submit', onSubmit);
      var resetBtn = $('#vf-reset');
      if (resetBtn) resetBtn.addEventListener('click', function () {
        form.reset();
        Object.keys(fields).forEach(function (k) { setBad(k, false); });
        updateCount();
        var success = $('#vf-success'); if (success) success.hidden = true;
        var errBox = $('#vf-error'); if (errBox) errBox.hidden = true;
      });
    }

    function onSubmit(ev) {
      ev.preventDefault();
      if (submitting) return;
      var errBox = $('#vf-error');
      if (errBox) errBox.hidden = true;
      var successBox = $('#vf-success');
      if (successBox) successBox.hidden = true;

      var errors = validate();
      if (errors.length) {
        errors[0].focus();
        ui.toast('Vui lòng kiểm tra lại các trường được đánh dấu.', 'warn');
        return;
      }

      var payload = {
        name: fields.name.input.value.trim(),
        email: fields.email.input.value.trim(),
        subjectId: fields.subject.input ? fields.subject.input.value : '',
        title: fields.title.input.value.trim(),
        content: fields.content.input.value.trim(),
        status: 'new'
      };
      var submitBtn = $('#vf-submit');
      submitting = true;
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Đang gửi…'; }

      api.post('feedbacks', payload).then(function (created) {
        if (successBox) {
          successBox.hidden = false;
          successBox.innerHTML = '<b>Đã gửi phản hồi thành công!</b> Mã phản hồi <span class="mono">' + ui.escapeHtml(created.id) + '</span> · trạng thái <span class="bd b-info">Mới</span> — đội ngũ biên soạn sẽ xem xét trong mục Kiểm duyệt của quản trị viên.';
        }
        ui.toast('Cảm ơn bạn đã gửi phản hồi!', 'ok');
        try { api.logAudit({ actor: 'Khách', action: 'Gửi phản hồi chủ đề', target: payload.title + ' · ' + payload.name }); } catch (e) { /* ignore */ }
        form.reset();
        Object.keys(fields).forEach(function (k) { setBad(k, false); });
        updateCount();
        return api.get('feedbacks');
      }).then(function (feedbacks) {
        var sorted = (feedbacks || []).slice().sort(function (a, b) {
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        });
        renderRecent(sorted);
      }).catch(function (err) {
        if (errBox) {
          errBox.hidden = false;
          errBox.textContent = 'Gửi phản hồi thất bại: ' + (err && err.message ? err.message : 'lỗi không xác định') + '. Vui lòng thử lại.';
        }
        ui.toast('Không gửi được phản hồi. Vui lòng thử lại.', 'err');
      }).then(function () {
        submitting = false;
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Gửi phản hồi'; }
      });
    }
  }
})();

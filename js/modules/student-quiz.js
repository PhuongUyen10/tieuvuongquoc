/* ============================================================
   SỬ VIỆT · TimeLine — js/modules/student-quiz.js
   [SV1-07] Quiz ôn tập: điều hướng 6 câu, chọn đáp án,
   kiểm tra đáp án, nộp bài và hiện điểm + lời giải
   ============================================================ */
(function () {
  'use strict';

  if (!window.SV || !window.SV1 || !window.SV1_DATA) return;
  if (document.body.dataset.page !== 'student-quiz') return;

  var ui = SV.ui, QUIZ = window.SV1_DATA.QUIZ;
  var questions = QUIZ.questions || [];
  var N = questions.length;
  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  var app = document.getElementById('app');
  var countEl = document.getElementById('st-quiz-count');
  var deckEl = document.getElementById('st-quiz-deck');
  var progEl = document.getElementById('st-quiz-prog');
  var progFill = document.getElementById('st-quiz-prog-fill');
  var promptEl = document.getElementById('st-quiz-prompt');
  var optsEl = document.getElementById('st-qopts');
  var expEl = document.getElementById('st-quiz-exp');
  var checkBtn = document.getElementById('st-quiz-check');
  var answeredEl = document.getElementById('st-quiz-answered');
  var resultEl = document.getElementById('st-quiz-result');
  var navEl = document.getElementById('st-qnav');
  var submitBtn = document.getElementById('st-quiz-submit');

  var answers = [];
  var checked = [];
  for (var i = 0; i < N; i += 1) { answers.push(null); checked.push(false); }
  var idx = 0;
  var submitted = false;
  var resultScore = null;
  var resultCorrect = 0;

  var HISTORY_KEY = 'sviet_sv1_quiz_history_v1';

  function readHistory() {
    try {
      var list = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function saveAttempt(score, correct) {
    var list = readHistory();
    list.push({ at: Date.now(), score: score, correct: correct, total: N, title: QUIZ.title });
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(-20))); } catch (e) { /* ignore */ }
  }
  function resetQuiz() {
    for (var i = 0; i < N; i += 1) { answers[i] = null; checked[i] = false; }
    idx = 0;
    submitted = false;
    resultScore = null;
    resultCorrect = 0;
    resultEl.hidden = true;
    resultEl.innerHTML = '';
  }

  function esc(v) { return ui.escapeHtml(v); }

  function answeredCount() {
    return answers.filter(function (a) { return a !== null; }).length;
  }

  function isRevealed(i) { return submitted || checked[i]; }

  function scrollToCard() {
    if (!window.matchMedia || window.innerWidth > 900) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var card = document.querySelector('.st-quiz-card');
    if (card && card.scrollIntoView) card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function render() {
    var q = questions[idx];
    if (!q) return;
    var ans = answeredCount();

    countEl.textContent = 'Câu ' + (idx + 1) + '/' + N;
    deckEl.textContent = 'Đề: ' + QUIZ.title;
    progFill.style.width = (N ? (ans / N) * 100 : 0) + '%';
    progEl.setAttribute('aria-valuenow', String(ans));
    progEl.setAttribute('aria-valuemax', String(N));
    promptEl.textContent = q.prompt;

    var revealed = isRevealed(idx);
    optsEl.innerHTML = q.options.map(function (opt, oi) {
      var cls = 'st-qopt';
      var mark = '';
      if (revealed) {
        if (oi === q.answer) {
          cls += ' ok';
          mark = '<span class="mark">✓ Đáp án đúng</span>';
        } else if (answers[idx] === oi) {
          cls += ' bad';
          mark = '<span class="mark">✗ Bạn chọn</span>';
        }
      } else if (answers[idx] === oi) {
        cls += ' sel';
      }
      return '<button type="button" class="' + cls + '" data-oi="' + oi + '"' +
        (revealed ? ' disabled' : '') + ' aria-pressed="' + (answers[idx] === oi) + '">' +
        '<span class="k">' + LETTERS[oi] + '</span>' +
        '<span>' + esc(opt) + '</span>' + mark +
        '</button>';
    }).join('');

    if (revealed) {
      var ok = answers[idx] === q.answer;
      expEl.innerHTML = '<div class="st-qexp ' + (ok ? 'ok' : 'bad') + '">' +
        '<b>' + (ok ? 'Chính xác!' : 'Chưa đúng.') + '</b> ' +
        (ok ? '' : 'Đáp án đúng: ' + LETTERS[q.answer] + ' – ' + esc(q.options[q.answer]) + '. ') +
        esc(q.explanation) + '</div>';
    } else {
      expEl.innerHTML = '';
    }

    checkBtn.disabled = revealed || submitted || answers[idx] === null;
    answeredEl.textContent = 'Đã trả lời ' + ans + '/' + N + ' câu';

    navEl.innerHTML = questions.map(function (qq, qi) {
      var cls = 'st-qnum';
      if (qi === idx) cls += ' cur';
      if (isRevealed(qi)) cls += (answers[qi] === qq.answer ? ' ok' : ' bad');
      else if (answers[qi] !== null) cls += ' done';
      return '<button type="button" class="' + cls + '" data-i="' + qi + '"' +
        (qi === idx ? ' aria-current="true"' : '') +
        ' aria-label="Câu ' + (qi + 1) + (answers[qi] !== null ? ', đã trả lời' : ', chưa trả lời') + '">' +
        (qi + 1) + '</button>';
    }).join('');

    submitBtn.disabled = submitted || ans < N;
    submitBtn.textContent = submitted ? 'Đã nộp ✓' : 'Nộp bài';

    if (submitted && resultScore !== null) {
      resultEl.hidden = false;
      resultEl.innerHTML = '<b>Thành công:</b> Nộp bài quiz thành công — điểm <b>' +
        resultScore.toFixed(1) + '/10</b> (' + resultCorrect + '/' + N + ' câu đúng). ' +
        'Đáp án đúng đã hiển thị bên dưới. Kết quả đã lưu vào lịch sử làm bài.' +
        '<div><button type="button" class="bt bt-o bt-sm st-quiz-retake" id="st-quiz-retake">Làm lại đề</button></div>';
    }
  }

  optsEl.addEventListener('click', function (ev) {
    var btn = ev.target.closest('.st-qopt');
    if (!btn || btn.disabled || isRevealed(idx)) return;
    answers[idx] = parseInt(btn.dataset.oi, 10);
    render();
  });

  checkBtn.addEventListener('click', function () {
    if (checkBtn.disabled) return;
    checked[idx] = true;
    render();
  });

  navEl.addEventListener('click', function (ev) {
    var btn = ev.target.closest('.st-qnum');
    if (!btn) return;
    idx = parseInt(btn.dataset.i, 10);
    render();
    scrollToCard();
  });

  submitBtn.addEventListener('click', function () {
    if (submitBtn.disabled) return;
    if (answeredCount() < N) {
      ui.toast('Chưa đủ đáp án: hãy chọn đáp án cho cả ' + N + ' câu trước khi nộp.', 'err', 2600);
      return;
    }
    var correct = 0;
    questions.forEach(function (q, qi) { if (answers[qi] === q.answer) correct += 1; });
    resultCorrect = correct;
    resultScore = Math.round((correct / N) * 100) / 10;
    submitted = true;
    saveAttempt(resultScore, correct);
    render();
    ui.toast('Đã nộp bài — ' + resultScore.toFixed(1) + '/10 (' + correct + '/' + N + ' câu đúng).', 'ok', 2800);
    if (resultEl.scrollIntoView) resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  resultEl.addEventListener('click', function (ev) {
    if (!ev.target.closest('#st-quiz-retake')) return;
    resetQuiz();
    render();
    scrollToCard();
    ui.toast('Đã đặt lại đề — bắt đầu lượt làm mới.', 'ok', 2200);
  });

  SV1.guard('student').then(function (user) {
    if (!user) return;
    SV1.initShell(user);

    ui.runView(app, function () {
      return SV.api.get('challenges').then(function () { return { total: N }; });
    }, {
      errorDetail: 'ERR_QUIZ_502 — không tải được đề quiz và tiến độ làm bài.',
      isEmpty: function () { return N === 0; },
      render: function () {
        deckEl.textContent = 'Đề: ' + QUIZ.title;
        render();
      }
    });
  });
})();

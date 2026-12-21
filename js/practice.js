/* ==========================================================================
   LUYỆN TẬP: Khởi động · Bài tập cuối tiết · Bài tập về nhà · Bảng xếp hạng lớp
   --------------------------------------------------------------------------
   Câu hỏi được TỰ SINH từ dữ liệu có sẵn của từng bài (câu trắc nghiệm trong
   bài + từ điển thuật ngữ), nên bài nào có từ vựng là có luyện tập ngay,
   không phải soạn thêm. Tiến độ lưu trên máy học sinh (localStorage).
   Bảng xếp hạng không cần máy chủ: mỗi học sinh có "mã hồ sơ" để dán vào
   máy của giáo viên hoặc của bạn, bảng sẽ tự xếp hạng.
   ========================================================================== */
(function () {
  'use strict';
  const D = window.TEXTBOOK;
  const GLOSS = D.glossary;
  const KEY = 'sgk.prog';
  const BOARD = 'sgk.board';
  const fmt = () => window.TextbookFmt;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plain = (s) => fmt().plain(s);
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  const MODES = {
    'khoi-dong': { vi: 'Khởi động', en: 'Warm-up', note: 'Warm-up bằng tiếng Anh: làm quen thuật ngữ trước khi đọc bài.', xp: 2, icon: '🔥' },
    'cuoi-tiet': { vi: 'Bài tập cuối tiết', en: 'End-of-lesson test', note: 'Câu hỏi của bài và từ vựng, có giải thích từng câu.', xp: 5, icon: '✅' },
    've-nha': { vi: 'Bài tập về nhà', en: 'Homework', note: 'Gõ từ, điền từ, ôn câu hỏi. Nộp bài rồi lấy mã gửi giáo viên.', xp: 10, icon: '🏠' },
    /* Bài do giáo viên giao bằng mã (không hiện thành thẻ riêng trong trang luyện tập). */
    /* Bài do giáo viên soạn bằng trợ lý AI (ai.js) và chia sẻ qua mã AI1.… */
    'bai-ai': { vi: 'Bài do AI soạn', en: 'AI-made quiz', note: '', xp: 5, icon: '🤖', hidden: true },
    'bai-giao': { vi: 'Bài giáo viên giao', en: 'Assigned quiz', note: '', xp: 5, icon: '📋', hidden: true }
  };
  /* Các phần luyện tập thường (thẻ lớn) và các trò chơi khởi động (games.js đăng ký thêm). */
  const shown = (game) => Object.keys(MODES).filter((m) => !MODES[m].hidden && !!MODES[m].game === !!game);
  const RUNNERS = {};   // id chế độ → hàm (host, ctx) vẽ trò chơi

  /* ---------- Hồ sơ học sinh (lưu trên máy) ---------- */
  const day = (d) => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function load() {
    try {
      const p = JSON.parse(window.localStorage.getItem(KEY));
      if (p && typeof p === 'object') return Object.assign({ nick: '', xp: 0, days: [], best: {} }, p);
    } catch (e) { /* trình duyệt chặn lưu trữ */ }
    return { nick: '', xp: 0, days: [], best: {} };
  }
  let prog = load();
  function save() { try { window.localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* bỏ qua */ } }
  const level = () => Math.floor(prog.xp / 100) + 1;
  /* Báo kết quả của một thuật ngữ cho bộ ôn từ thông minh (review.js). Không có review.js thì bỏ qua. */

  /* ---------- Âm thanh (Web Audio, không cần file); bật/tắt bằng nút 🔊, nhớ lựa chọn ---------- */
  const SFXK = 'sgk.sound';
  const sfxOn = () => { try { return window.localStorage.getItem(SFXK) !== '0'; } catch (e) { return true; } };
  let actx = null;
  function tone(f, t0, dur, type, vol) {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function sfx(name) {
    if (!sfxOn()) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      actx = actx || new AC(); if (actx.state === 'suspended') actx.resume();
      const t = actx.currentTime;
      if (name === 'ok') { tone(660, t, 0.12); tone(880, t + 0.09, 0.2); }
      else if (name === 'bad') { tone(220, t, 0.18, 'sawtooth', 0.08); tone(165, t + 0.12, 0.25, 'sawtooth', 0.08); }
      else if (name === 'done') { [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.11, 0.25, 'triangle', 0.14)); }
    } catch (e) { /* trình duyệt chặn âm thanh thì bỏ qua */ }
  }
  const sfxBtn = () => '<button type="button" class="sfxbtn" data-sfx aria-pressed="' + sfxOn() + '" aria-label="Bật hoặc tắt âm thanh">' + (sfxOn() ? '🔊' : '🔇') + '</button>';
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-sfx]'); if (!b) return;
    try { window.localStorage.setItem(SFXK, sfxOn() ? '0' : '1'); } catch (er) { /* bỏ qua */ }
    document.querySelectorAll('[data-sfx]').forEach((x) => { x.textContent = sfxOn() ? '🔊' : '🔇'; x.setAttribute('aria-pressed', String(sfxOn())); });
    sfx('ok');
  });
  const mark = (key, ok) => { sfx(ok ? 'ok' : 'bad'); if (key && window.SRS) window.SRS.grade(key, !!ok); };
  function streak() {
    const set = {}; prog.days.forEach((d) => { set[d] = true; });
    const d = new Date(); let n = 0;
    if (!set[day(d)]) d.setDate(d.getDate() - 1);
    while (set[day(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const hwDone = () => Object.keys(prog.best).filter((k) => prog.best[k]['ve-nha']).length;

  /* Cộng XP theo phần điểm TIẾN BỘ so với lần tốt nhất trước (không "cày" bằng làm lại). */
  function record(lessonKey, mode, score, total) {
    sfx('done');
    const b = (prog.best[lessonKey] = prog.best[lessonKey] || {});
    const old = b[mode] ? b[mode].s : 0;
    const gain = Math.max(0, score - old) * MODES[mode].xp;
    if (!b[mode] || score >= b[mode].s) b[mode] = { s: score, t: total, d: day() };
    prog.xp += gain;
    if (prog.days.indexOf(day()) < 0) prog.days.push(day());
    save();
    /* Báo cho thanh bên cập nhật thẻ XP. */
    try { document.dispatchEvent(new CustomEvent('sgk:progress', { detail: { kind: 'record', mode: mode, score: score, total: total } })); } catch (e) { /* trình duyệt cũ */ }
    return gain;
  }

  /* ---------- Dữ liệu từ bài học ---------- */
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  const pick = (a, n) => shuffle(a).slice(0, n);

  function vocabKeys(content) {
    const keys = [];
    const add = (k) => { if (GLOSS[k] && keys.indexOf(k) < 0) keys.push(k); };
    content.pages.forEach((p) => p.blocks.forEach((b) => { if (b.t === 'vocab') b.keys.forEach(add); }));
    if (!keys.length) {
      const re = /\{([^{}|"]+?)(?:\|([^{}"]+?))?\}/g; const text = JSON.stringify(content.pages); let m;
      while ((m = re.exec(text))) add((m[2] || m[1]).trim().toLowerCase().replace(/\s+/g, '-'));
    }
    return keys;
  }
  function quizItems(content) {
    const out = [];
    content.pages.forEach((p) => p.blocks.forEach((b) => { if (b.t === 'quiz') b.items.forEach((q) => out.push(q)); }));
    return out;
  }

  const wordOf = (k) => plain(GLOSS[k].word);
  const norm = (s) => String(s).toLowerCase().replace(/[-_/.,;:!?()'"“”‘’]/g, ' ').replace(/\s+/g, ' ').trim();

  function distractors(pool, correctKey, field, n) {
    const right = field(GLOSS[correctKey]);
    const seen = {}; seen[right] = true;
    const out = [];
    shuffle(pool).concat(shuffle(Object.keys(GLOSS))).forEach((k) => {
      if (out.length >= n || k === correctKey || !GLOSS[k]) return;
      const v = field(GLOSS[k]);
      if (!v || seen[v]) return;
      seen[v] = true; out.push(v);
    });
    return out;
  }
  function mcQuestion(k, pool, dir) {
    const e = GLOSS[k];
    const field = dir === 'en2vi' ? (x) => x.vi : (x) => plain(x.word);
    const right = field(e);
    const options = shuffle([right].concat(distractors(pool, k, field, 3)));
    return {
      kind: 'mc', key: k, dir: dir, options: options, answer: options.indexOf(right),
      whyVi: '“' + plain(e.word) + '” nghĩa là “' + e.vi + '”. ' + (e.ctx ? e.ctx : ''), whyEn: e.ex ? e.ex.en : ''
    };
  }
  function typeQuestion(k) { return { kind: 'type', sub: 'word', key: k, answers: [norm(wordOf(k))] }; }
  function fillQuestion(k) {
    const e = GLOSS[k]; if (!e.ex || !e.ex.en) return null;
    const w = wordOf(k).replace(/^to\s+/i, '');
    const esc2 = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp('\\b' + esc2 + '[a-z]{0,3}\\b', 'i');
    const m = e.ex.en.match(re);
    if (!m) return null;
    return { kind: 'type', sub: 'fill', key: k, sentence: e.ex.en.replace(re, '_____'), hintVi: e.ex.vi, answers: [norm(m[0]), norm(w), norm(wordOf(k))] };
  }
  function mcFromQuiz(q) {
    return { kind: 'mc', quiz: true, pvi: q.vi, pen: q.en, options: q.options.map((o) => ({ vi: o.vi, en: o.en })), answer: q.answer, whyVi: q.whyVi, whyEn: q.whyEn };
  }

  /* Mức 2: chế độ English-first. Khởi động luôn bằng tiếng Anh; các bài khác theo công tắc ở trang luyện tập. */
  const efOn = (mode) => mode === 'khoi-dong' || (function () { try { return window.localStorage.getItem('sgk.enfirst') === '1'; } catch (e) { return false; } })();
  function build(content, mode) {
    const ef = efOn(mode);
    return build0(content, mode).map((q) => { q.ef = ef; return q; });
  }
  function build0(content, mode) {
    const keys = vocabKeys(content);
    const qs = quizItems(content);
    if (mode === 'khoi-dong') return pick(keys, 6).map((k) => mcQuestion(k, keys, 'en2vi'));
    if (mode === 'cuoi-tiet') {
      const a = pick(qs, 6).map(mcFromQuiz);
      const b = pick(keys, 4).map((k, i) => mcQuestion(k, keys, i % 2 ? 'vi2en' : 'en2vi'));
      return a.concat(b);
    }
    const typed = pick(keys, 5).map(typeQuestion);
    const fills = shuffle(keys).map(fillQuestion).filter(Boolean).slice(0, 5);
    const review = pick(qs, 4).map(mcFromQuiz);
    return typed.concat(fills, review);
  }


  /* ---------- Lời khen / động viên (nhiều kiểu, hơi "bựa" cho vui) ---------- */
  const OKS = [
    'Chuẩn không cần chỉnh! 👌', 'Đúng rồi! Não bạn vừa bật 5G 📶', 'Ngon lành cành đào 🍑', 'Ê, có lén đọc sách đúng không? 👀',
    'Quá dữ! Google cũng phải xin vía 😎', 'Đỉnh nóc, kịch trần, bay phấp phới! 🚀', 'Thầy cô mà thấy chắc rơi nước mắt 🥹', 'Mượt như CPU mới mua! ⚡',
    'Cao thủ ẩn mình đây rồi! 🥷', 'Hết nước chấm! 🤌', 'Đúng! RAM trong đầu bạn còn trống nhiều ghê 🧠', 'Quá chuẩn! Cho bạn một điểm cộng… tinh thần 🎖️',
    'Giỏi dữ vậy, chắc ăn nhiều cá! 🐟', 'Bạn là thiên tài hay do may? Thôi cứ là thiên tài đi 😏', 'Xịn xò con bò! 🐮', 'Đáp án vừa nhìn thấy bạn đã tự đứng dậy chào 🙇',
    'Chính xác! Máy chấm điểm cũng phải gật đầu 🤖', 'Không phải bàn, đúng rồi! ✅', 'Đúng ý quá, ai dạy bạn vậy? 😆', 'Khen thật lòng: câu này làm đẹp lắm! 🌟'
  ];
  const COMBO = {
    3: 'Combo x3! Bạn đang nóng máy rồi đó 🔥', 4: 'Bốn câu liền! Ai cản được bạn? 🚂', 5: 'x5! Bạn đang cháy phừng phừng! 🔥🔥', 6: 'x6! Đừng dừng lại, máy đang nóng ♨️',
    7: 'x7! Thần đồng xuất hiện! 🧙', 8: 'x8! Cho em xin chữ kí 🖊️', 9: 'x9! Chỉ còn một bước nữa là huyền thoại 👑', 10: 'x10! Bạn là ChatGPT phiên bản người à? 🤯'
  };
  const BADS = [
    'Ối! Não đang buffering… 🌀', 'Sai 1 xíu thôi, não đang tải bản cập nhật ⏳', 'Thiên tài cũng có lúc lỗi 404 😅', 'Trật rồi, nhưng tinh thần vẫn đỉnh! 💪',
    'Đáp án nó trốn kĩ quá, đúng không? 🙈', 'Không sao, coi như thu thập kinh nghiệm +1 📈', 'Hụt chân nhẹ thôi, đứng dậy đi tiếp! 🦵', 'Sai là để nhớ lâu mà 😌',
    'Câu này khó tính thật, bỏ qua cho nó! 😤', 'Hơi lệch sóng, chỉnh lại là xong 📻', 'Nhầm rồi! Nhưng nhầm có phong cách 😎', 'Đừng buồn, máy tính còn bị treo nữa là 🖥️'
  ];
  const RES = [
    { min: 100, icon: '🏆', t: 'Điểm tuyệt đối!', subs: ['Bạn chắc không phải AI đó chứ? 🤖', 'Thầy cô nghe tin chắc phát ngất vì vui 🥹', 'Chuẩn không cần chỉnh, cả bài!'] },
    { min: 80, icon: '🎉', t: 'Quá đỉnh!', subs: ['Ra đường thầy cô cũng phải chào! 😎', 'Chỉ sai tí xíu thôi, thiên tài cũng cần chừa lỗi cho vui.', 'Một chút nữa là chạm tới đỉnh rồi đó!'] },
    { min: 50, icon: '👏', t: 'Ổn áp rồi!', subs: ['Thêm chút nữa là thành cao thủ! 🥋', 'Làm lại một lần là lên hạng liền.', 'Khá lắm, nhưng bạn còn giấu nghề đúng không?'] },
    { min: 0, icon: '💪', t: 'Lệch sóng một chút!', subs: ['Ai cũng có ngày như vậy, làm lại nào! 🔄', 'Đọc lại bài rồi quay lại báo thù nhé 😤', 'Không sao, thất bại là mẹ của… điểm cao! 😆'] }
  ];
  const lastOf = {};
  function pickFrom(key, arr) {
    let i = Math.floor(Math.random() * arr.length);
    if (arr.length > 1 && i === lastOf[key]) i = (i + 1) % arr.length;
    lastOf[key] = i; return arr[i];
  }
  /* ok: đúng/sai; combo: số câu đúng liên tiếp tính cả câu này */
  function cheer(ok, combo) {
    if (!ok) return pickFrom('bad', BADS);
    if (combo >= 3 && Math.random() < 0.8) return COMBO[Math.min(combo, 10)];
    return pickFrom('ok', OKS);
  }
  function cheerResult(pct) {
    const r = RES.find((x) => pct >= x.min);
    return { icon: r.icon, title: r.t, sub: pickFrom('res' + r.min, r.subs) };
  }

  /* ---------- Giao diện câu hỏi ---------- */
  const viBtn = () => '<button type="button" class="prac__vbtn" data-vi>🇻🇳 Xem tiếng Việt</button>';
  const revealVi = (root) => { $$('.prac__vi, .opt__vi', root || document).forEach((n) => { n.hidden = false; }); $$('[data-vi]', root || document).forEach((n) => { n.hidden = true; }); };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-vi]'); if (b) revealVi(b.closest('.prac, [data-prac]') || document); });
  document.addEventListener('change', (e) => { const c = e.target && e.target.matches && e.target.matches('[data-ef]'); if (c) { try { window.localStorage.setItem('sgk.enfirst', e.target.checked ? '1' : '0'); } catch (er) { /* bỏ qua */ } } });
  function promptHTML(q, i, withNo) {
    const no = withNo ? '<b class="q__no">Câu ' + (i + 1) + '.</b> ' : '';
    if (q.ef && q.kind === 'mc' && q.quiz && q.pen) return '<p class="prac__en" lang="en">' + no + esc(plain(q.pen)) + '</p>' + viBtn() + '<p class="prac__vi" hidden>' + fmt().vi(q.pvi) + '</p>';
    if (q.kind === 'mc' && q.quiz) return '<p class="vi">' + no + fmt().vi(q.pvi) + '</p>';
    const e = GLOSS[q.key];
    if (q.ef) {
      if (q.kind === 'mc' && q.dir === 'en2vi') return '<p class="prac__en" lang="en">' + no + 'Which Vietnamese meaning is correct?</p><p class="prac__word" lang="en"><span>' + esc(plain(e.word)) + '</span> <span class="prac__ipa">' + esc(e.ipa || '') + '</span> <button type="button" class="btn-icon prac__say" data-say="' + esc(plain(e.word)) + '" aria-label="Nghe phát âm">🔊</button></p>';
      if (q.kind === 'mc') return '<p class="prac__en" lang="en">' + no + 'Choose the English word that means:</p><p class="prac__word"><span>' + esc(e.vi) + '</span></p>';
      if (q.sub === 'word') return '<p class="prac__en" lang="en">' + no + 'Type the English word that means:</p><p class="prac__word"><span>' + esc(e.vi) + '</span> <span class="prac__ipa">' + esc(e.ipa || '') + '</span></p>';
      return '<p class="prac__en" lang="en">' + no + 'Fill in the blank:</p><p class="prac__sent" lang="en">' + esc(q.sentence) + '</p><p class="en prac__hint" lang="en">Hint (Vietnamese): ' + esc(q.hintVi || e.vi) + '</p>';
    }
    if (q.kind === 'mc' && q.dir === 'en2vi') {
      return '<p class="vi">' + no + 'Từ nào có nghĩa tiếng Việt đúng?</p><p class="prac__word" lang="en"><span>' + esc(plain(e.word)) + '</span> <span class="prac__ipa">' + esc(e.ipa || '') + '</span>' +
        ' <button type="button" class="btn-icon prac__say" data-say="' + esc(plain(e.word)) + '" aria-label="Nghe phát âm">🔊</button></p>';
    }
    if (q.kind === 'mc') return '<p class="vi">' + no + 'Chọn từ tiếng Anh có nghĩa:</p><p class="prac__word"><span>' + esc(e.vi) + '</span></p>';
    if (q.sub === 'word') return '<p class="vi">' + no + 'Gõ từ tiếng Anh có nghĩa:</p><p class="prac__word"><span>' + esc(e.vi) + '</span> <span class="prac__ipa">' + esc(e.ipa || '') + '</span></p>';
    return '<p class="vi">' + no + 'Điền từ còn thiếu vào chỗ trống:</p><p class="prac__sent" lang="en">' + esc(q.sentence) + '</p><p class="en prac__hint">Gợi ý: ' + esc(q.hintVi || e.vi) + '</p>';
  }
  function optionHTML(q, o, oi) {
    const body = q.ef && q.quiz && o.en ? '<span lang="en">' + esc(plain(o.en)) + '</span><span class="opt__vi" hidden>' + esc(plain(o.vi)) + '</span>' : q.quiz ? '<span class="vi">' + fmt().vi(o.vi) + '</span>' : '<span class="vi">' + esc(o) + '</span>';
    return '<button type="button" class="opt" data-i="' + oi + '"><span class="opt__k" aria-hidden="true">' + 'ABCD'.charAt(oi) + '</span><span class="opt__body">' + body + '</span><span class="opt__mark" aria-hidden="true"></span></button>';
  }
  const whyHTML = (q) => (q.whyVi || q.whyEn) ?
    '<div class="prac__why">' + (q.whyVi ? '<p class="vi">' + fmt().vi(q.whyVi) + '</p>' : '') + (q.whyEn ? '<p class="en" lang="en">' + esc(plain(q.whyEn)) + '</p>' : '') + '</div>' : '';
  const isRight = (q, v) => q.kind === 'mc' ? v === q.answer : q.answers.indexOf(norm(v || '')) >= 0;
  const answerText = (q) => q.kind === 'mc' ? (q.quiz ? plain(q.options[q.answer].vi) : q.options[q.answer]) : wordOf(q.key);

  /* ----- Chế độ từng câu (Khởi động, Cuối tiết): chấm ngay ----- */
  function runSteps(host, ctx) {
    const qs = ctx.qs ? ctx.qs() : build(ctx.content, ctx.mode);
    if (!qs.length) { host.innerHTML = '<p class="prac__empty">Bài này chưa có đủ dữ liệu để tạo câu hỏi.</p>'; return; }
    let i = 0, right = 0, combo = 0;
    const log = [];
    function onKey(e) {
      if (!host.isConnected) { document.removeEventListener('keydown', onKey); return; }
      if (e.target && e.target.closest && e.target.closest('input,textarea,select')) return;
      const n = $('[data-next]', host);
      if (e.key === 'Enter' && n) { e.preventDefault(); n.click(); return; }
      const k = Number(e.key);
      if (k >= 1 && k <= 4) { const o = $$('.opt', host)[k - 1]; if (o && !o.disabled) o.click(); }
    }
    document.addEventListener('keydown', onKey);
    function ask() {
      const q = qs[i];
      host.innerHTML = '<div class="prac__bar"><span class="prac__prog" role="progressbar" aria-valuemin="0" aria-valuemax="' + qs.length + '" aria-valuenow="' + i + '"><i style="width:' + (i / qs.length * 100) + '%"></i></span><span class="prac__cnt">' + (i + 1) + '/' + qs.length + '</span>' + sfxBtn() + '</div>' +
        '<div class="prac__q">' + promptHTML(q, i, false) + '</div>' +
        '<div class="q__opts q__opts--2">' + q.options.map((o, oi) => optionHTML(q, o, oi)).join('') + '</div>' +
        '<div class="prac__fb" aria-live="polite"></div>';
      $$('.opt', host).forEach((o) => o.addEventListener('click', () => {
        const v = Number(o.dataset.i); const ok = v === q.answer;
        if (ok) right++;
        combo = ok ? combo + 1 : 0;
        mark(q.key, ok);
        log.push(ok);
        revealVi(host);
        $$('.opt', host).forEach((x, xi) => { x.disabled = true; x.classList.toggle('is-right', xi === q.answer); x.classList.toggle('is-wrong', xi === v && !ok); });
        $('.prac__fb', host).innerHTML = '<div class="fbbar ' + (ok ? 'is-ok' : 'is-bad') + '"><div class="fbbar__in"><div class="fbbar__msg"><p class="prac__verdict ' + (ok ? 'is-ok' : 'is-bad') + '">' + (ok ? '✔ ' + esc(cheer(true, combo)) : '✘ ' + esc(cheer(false, 0)) + '<span class="prac__ans">Đáp án đúng: <b>' + esc(answerText(q)) + '</b></span>') + '</p>' + whyHTML(q) + '</div>' +
          '<button type="button" class="btn btn--go btn--lg fbbar__btn" data-next>' + (i === qs.length - 1 ? 'XEM KẾT QUẢ' : 'TIẾP TỤC') + '</button></div></div>';
        const n = $('[data-next]', host); n.focus({ preventScroll: true });
        try { $$('.opt', host)[q.answer].scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (er) { /* bỏ qua */ }
        n.addEventListener('click', () => { i++; if (i < qs.length) { ask(); window.scrollTo(0, 0); } else finish(); });
      }));
    }
    function finish() {
      document.removeEventListener('keydown', onKey);
      const gain = record(ctx.key, ctx.mode, right, qs.length);
      host.innerHTML = resultHTML(ctx, right, qs.length, gain);
      wireResult(host, ctx);
    }
    ask();
  }

  function resultHTML(ctx, s, t, gain, extra) {
    const pct = Math.round(s / t * 100);
    const cr = cheerResult(pct); const msg = cr.icon + ' ' + cr.title + ' ' + cr.sub;
    return '<div class="prac__result"><p class="prac__big">' + s + '<small>/' + t + '</small></p><p class="prac__msg">' + msg + '</p>' +
      '<p class="prac__xp">+' + gain + ' XP' + (gain ? '' : ' (chưa vượt điểm cũ nên không cộng thêm)') + '</p>' + (extra || '') + tokenHTML(ctx, s, t) +
      '<div class="prac__act"><button type="button" class="btn btn--ghost" data-retry>Làm lại</button>' +
      '<a class="btn btn--ghost" href="#/' + ctx.grade.slug + '/' + ctx.meta.slug + '">Đọc bài</a>' +
      '<a class="btn btn--primary" href="#/' + ctx.grade.slug + '/' + ctx.meta.slug + '/luyen-tap">Các phần luyện tập</a></div></div>';
  }
  /* "Mã kết quả" (KQ1.…) gửi giáo viên: chứa biệt danh, mã bài, điểm, ngày và mã kiểm tra. */
  function tokenHTML(ctx, s, t) {
    if (!ctx.tokenFor || !window.Classroom) return '';
    const code = window.Classroom.token({ n: prog.nick || 'Ẩn danh', a: ctx.tokenFor, s: s, t: t });
    return '<div class="prac__code" data-tok data-a="' + esc(ctx.tokenFor) + '" data-s="' + s + '" data-t="' + t + '"><p><b>Mã kết quả</b> (gửi cho giáo viên):</p>' +
      '<label class="tok__nick">Biệt danh trong mã <input type="text" maxlength="20" data-tok-nick value="' + esc(prog.nick) + '" placeholder="VD: CaoThuToan"></label>' +
      '<textarea readonly rows="2" data-tok-out aria-label="Mã kết quả">' + esc(code) + '</textarea>' +
      '<button type="button" class="btn btn--ghost btn--sm" data-tok-copy>Sao chép mã</button></div>';
  }
  function wireResult(host, ctx) {
    const r = $('[data-retry]', host); if (r) r.addEventListener('click', () => runMode(host, ctx));
    const c = $('[data-copy]', host); if (c) c.addEventListener('click', () => copyText(c.dataset.copy, c));
    const box = $('[data-tok]', host);
    if (box) {
      const out = $('[data-tok-out]', box);
      $('[data-tok-nick]', box).addEventListener('input', (e) => {
        prog.nick = e.target.value.trim().slice(0, 20); save();
        out.value = window.Classroom.token({ n: prog.nick || 'Ẩn danh', a: box.dataset.a, s: Number(box.dataset.s), t: Number(box.dataset.t) });
      });
      $('[data-tok-copy]', box).addEventListener('click', (e) => copyText(out.value, e.currentTarget));
    }
  }
  function copyText(text, btn) {
    const done = () => { if (btn) { const o = btn.textContent; btn.textContent = 'Đã sao chép'; setTimeout(() => { btn.textContent = o; }, 1500); } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => fallback());
    else fallback();
    function fallback() { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) { /* bỏ qua */ } t.remove(); done(); }
  }

  /* ----- Bài tập về nhà: làm hết rồi nộp ----- */
  const enc = (o) => 'SGK1.' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  function dec(s) {
    try {
      s = s.trim(); if (s.indexOf('SGK1.') !== 0) return null;
      let b = s.slice(5).replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '=';
      return JSON.parse(decodeURIComponent(escape(atob(b))));
    } catch (e) { return null; }
  }
  function runHomework(host, ctx) {
    const qs = build(ctx.content, 've-nha');
    if (!qs.length) { host.innerHTML = '<p class="prac__empty">Bài này chưa có đủ dữ liệu để tạo bài tập.</p>'; return; }
    const items = qs.map((q, i) => {
      const input = q.kind === 'mc'
        ? '<div class="q__opts q__opts--2">' + q.options.map((o, oi) => optionHTML(q, o, oi)).join('') + '</div>'
        : '<input class="prac__in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Câu trả lời của câu ' + (i + 1) + '">';
      return '<li class="q prac__item" data-i="' + i + '"><div class="prac__q">' + promptHTML(q, i, true) + '</div>' + input + '<div class="prac__fb" aria-live="polite"></div></li>';
    }).join('');
    host.innerHTML = '<p class="prac__intro">Làm tất cả ' + qs.length + ' câu rồi bấm <b>Nộp bài</b>. Câu để trống tính là sai.</p><ol class="quiz prac__list">' + items + '</ol>' +
      '<div class="prac__act"><button type="button" class="btn btn--primary" data-submit>Nộp bài</button></div><div data-out></div>';
    const picked = {};
    $$('.prac__item', host).forEach((li) => {
      const i = Number(li.dataset.i);
      $$('.opt', li).forEach((o) => o.addEventListener('click', () => {
        picked[i] = Number(o.dataset.i);
        $$('.opt', li).forEach((x) => x.classList.toggle('is-picked', x === o));
      }));
    });
    $('[data-submit]', host).addEventListener('click', () => {
      let right = 0;
      $$('.prac__item', host).forEach((li) => {
        const i = Number(li.dataset.i); const q = qs[i];
        const v = q.kind === 'mc' ? picked[i] : $('.prac__in', li).value;
        const ok = isRight(q, v); if (ok) right++;
        mark(q.key, ok);
        if (q.kind === 'mc') $$('.opt', li).forEach((x, xi) => { x.disabled = true; x.classList.toggle('is-right', xi === q.answer); x.classList.toggle('is-wrong', xi === picked[i] && !ok); });
        else { const inp = $('.prac__in', li); inp.disabled = true; inp.classList.add(ok ? 'is-right' : 'is-wrong'); }
        $('.prac__fb', li).innerHTML = '<p class="prac__verdict ' + (ok ? 'is-ok' : 'is-bad') + '">' + (ok ? '✔ Đúng' : '✘ Sai. Đáp án: ' + esc(answerText(q))) + '</p>' + (ok ? '' : whyHTML(q));
      });
      $('[data-submit]', host).hidden = true;
      const gain = record(ctx.key, 've-nha', right, qs.length);
      const out = resultHTML(ctx, right, qs.length, gain);
      const o = $('[data-out]', host); o.innerHTML = out; wireResult(o, ctx); o.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  function runMode(host, ctx) {
    if (window.Guard && !RUNNERS[ctx.mode]) {
      /* Bài kiểm tra: rời màn hình thì xoá bài và phải làm lại từ đầu (sau khi nhập lại mật khẩu). */
      const again = () => { if (document.body.contains(host)) { host.innerHTML = ''; runMode2(host, ctx); } };
      window.Guard.exam(host, { kind: 'bài luyện tập', ref: (ctx.key || '') + ' / ' + (ctx.mode || ''), done: () => !!host.querySelector('[data-retry]'), onLeave: () => { host.innerHTML = '<p class="prac__intro">Bài làm đã bị xoá vì bạn rời màn hình.</p>'; }, onRestart: again, fullscreen: false, alive: () => document.body.contains(host) && !host.querySelector('[data-retry]') });
    }
    runMode2(host, ctx);
  }
  function runMode2(host, ctx) {
    if (RUNNERS[ctx.mode]) RUNNERS[ctx.mode](host, ctx);
    else if (ctx.mode === 've-nha') runHomework(host, ctx);
    else runSteps(host, ctx);
  }
  /* Kết thúc một trò chơi: ghi điểm, cộng XP và hiện kết quả chung (có nút Làm lại). */
  function finishGame(host, ctx, score, total) {
    const gain = record(ctx.key, ctx.mode, score, total);
    host.innerHTML = resultHTML(ctx, score, total, gain);
    wireResult(host, ctx);
    return gain;
  }
  /* Mã bài tập để giáo viên chấm: bài cuối tiết (-CT) và bài về nhà (-VN) của từng bài học. */
  const tokenFor = (key, mode) => !window.Classroom ? '' : window.Classroom.codeOf(key) + ({ 'khoi-dong': '-KD', 'cuoi-tiet': '-CT', 've-nha': '-VN' }[mode] || '');
  /* Trò chơi không sinh mã kết quả (chỉ tích XP). */
  const tokenForMode = (key, mode) => (MODES[mode] && MODES[mode].game ? '' : tokenFor(key, mode));

  /* ---------- Các trang ---------- */
  const cell = (b, m) => b && b[m] ? '<span class="chip chip--ok">' + b[m].s + '/' + b[m].t + '</span>' : '';
  const lessonTitle = (c) => 'Bài ' + c.number + '. ' + c.title.vi;

  /* Trang các phần luyện tập của một bài */
  /* Câu hỏi AI luyện thêm: hiện khi máy có bộ câu hỏi AI của bài này (đã lưu hoặc đi kèm dự án). Chạy hoàn toàn offline. */
  function extraAI(g, meta, key) {
    const sets = window.AI && window.AI.forLesson ? window.AI.forLesson(key) : [];
    if (!sets.length) return '';
    const n = sets.reduce((a, x) => a + x.items.length, 0);
    return '<div class="join"><h2 class="prac__h prac__h--sm">Luyện thêm với câu hỏi AI</h2><p class="prac__note">Máy này có ' + n + ' câu do AI soạn cho bài này, duyệt bởi giáo viên.</p>' +
      sets.slice(0, 3).map((x) => '<a class="btn btn--ghost btn--sm" href="#/' + g.slug + '/' + meta.slug + '/bai-ai/' + esc(x.id) + '">🤖 ' + x.items.length + ' câu (' + esc(x.id) + ')</a>').join(' ') + '</div>';
  }
  let hubCtx = null;
  /* Phiếu bài tập tiếng Anh: mở cửa sổ in được, có phần đáp án riêng cho giáo viên. */
  function worksheet(h) {
    const content = h.content, qs = quizItems(content), keys = vocabKeys(content).slice(0, 12);
    const title = (content && content.title && content.title.en) || '';
    const L = 'ABCD';
    const body = qs.map((q, i) => '<li><p>' + esc(plain(q.en || q.vi)) + '</p><ol type="A">' + q.options.map((o) => '<li>' + esc(plain(o.en || o.vi)) + '</li>').join('') + '</ol></li>').join('');
    const key = qs.map((q, i) => (i + 1) + '. ' + L.charAt(q.answer)).join('  ·  ');
    const vocab = keys.map((k) => '<tr><td lang="en">' + esc(wordOf(k)) + '</td><td>' + esc(GLOSS[k].ipa || '') + '</td><td></td></tr>').join('');
    const w = window.open('', '_blank'); if (!w) { alert('Trình duyệt đang chặn cửa sổ mới. Hãy cho phép cửa sổ bật lên rồi thử lại.'); return; }
    w.document.write('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Worksheet</title><style>body{font:14px/1.5 Arial,sans-serif;max-width:760px;margin:24px auto;padding:0 16px;color:#111}h1{font-size:20px;margin:0}h2{font-size:15px;border-bottom:2px solid #111;padding-bottom:2px;margin-top:22px}.f{display:flex;gap:24px;margin:14px 0}.f span{flex:1;border-bottom:1px solid #111;padding-bottom:14px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #888;padding:5px 8px;text-align:left}ol{padding-left:22px}li p{margin:8px 0 2px;font-weight:600}li ol{font-weight:400}.k{page-break-before:always}button{padding:6px 14px;margin-bottom:10px}@media print{button{display:none}}</style></head><body><button onclick="window.print()">🖨️ Print</button><h1>Worksheet: ' + esc(title) + '</h1><div class="f"><span>Name:</span><span>Class:</span><span>Date:</span></div>' +
      (vocab ? '<h2>Part A. Key vocabulary — write the Vietnamese meaning</h2><table><tr><th>English</th><th>Pronunciation</th><th>Vietnamese</th></tr>' + vocab + '</table>' : '') +
      (body ? '<h2>Part B. Choose the best answer</h2><ol>' + body + '</ol>' : '') + '<div class="k"><h2>Answer key (teacher)</h2><p>' + key + '</p></div></body></html>');
    w.document.close();
  }
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-ws-en]') && hubCtx) worksheet(hubCtx); });
  function hub(g, meta, content, key, ws, mode) {
    const b = prog.best[key] || {};
    const join = window.Classroom ? '<div class="join"><h2 class="prac__h prac__h--sm">Bài giáo viên giao</h2>' + window.Classroom.joinForm() + '</div>' : '';
    const card = (m) =>
      '<a class="hubcard hubcard--' + m + '" href="#/' + g.slug + '/' + meta.slug + '/' + m + '"><span class="hubcard__ico" aria-hidden="true">' + MODES[m].icon + '</span>' +
      '<span class="hubcard__t">' + MODES[m].vi + '<small class="en" lang="en">' + MODES[m].en + '</small></span><span class="hubcard__n">' + MODES[m].note + '</span>' + cell(b, m) + '</a>';
    const fast = window.Duo && window.Duo.hasQuestions(content) ? '<a class="btn btn--go btn--lg hubgo" href="#/' + g.slug + '/' + meta.slug + '/hoc-nhanh"><span>⚡ Học nhanh 10 câu</span></a>' : '';
    hubCtx = { content: content, meta: meta, g: g };
    const efOnNow = (function () { try { return window.localStorage.getItem('sgk.enfirst') === '1'; } catch (e) { return false; } })();
    const hasQ = quizItems(content).length > 0 || vocabKeys(content).length > 0;
    const efBar = hasQ ? '<div class="efbar"><label class="efbar__sw"><input type="checkbox" data-ef' + (efOnNow ? ' checked' : '') + '><span>🇬🇧 Làm bài bằng tiếng Anh</span></label><button type="button" class="btn btn--ghost btn--sm" data-ws-en>🖨️ Phiếu bài tập tiếng Anh</button></div>' : '';
    const games = shown(true);
    const gameSec = '<div class="hub hub--games">' + games.map(card).join('') + '</div>';
    if (mode === 'tro-choi') {
      return (ws ? '<h2 class="ws__h">Trò chơi khởi động<small class="en" lang="en">Warm-up games</small></h2>' : head(g, content, 'Trò chơi khởi động', meta)) +
        '<p class="prac__intro">Chơi vài phút trước khi đọc bài, hoặc ôn lại từ vựng đúng lúc sắp quên. Mỗi trò chơi đều tích điểm XP.</p>' + gameSec;
    }
    return (ws ? '<h2 class="ws__h">Bài tập và trắc nghiệm<small class="en" lang="en">Exercises and quizzes</small></h2>' : head(g, content, 'Luyện tập', meta)) + fast + efBar + '<div class="hub">' + shown(false).map(card).join('') + '</div>' + extraAI(g, meta, key) + join;
  }
  function head(g, content, sub, meta) {
    return '<header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Trang chủ</a>›<a href="#/' + g.slug + '">' + esc(g.label || 'Lớp ' + g.id) + '</a>›' +
      (meta ? '<a href="#/' + g.slug + '/' + meta.slug + '">Bài ' + esc(content.number) + '</a>›' : '') + '<span aria-current="page">' + esc(sub) + '</span></nav>' +
      '<h1 class="lessons__title"><span class="vi">' + esc(content ? lessonTitle(content) : sub) + '</span>' + (content ? '<span class="en" lang="en">' + esc(content.title.en) + '</span>' : '') + '</h1></header>';
  }

  /* Bảng điểm toàn lớp + hồ sơ + xếp hạng */
  function readBoard() { try { return JSON.parse(window.localStorage.getItem(BOARD)) || {}; } catch (e) { return {}; } }
  function writeBoard(b) { try { window.localStorage.setItem(BOARD, JSON.stringify(b)); } catch (e) { /* bỏ qua */ } }
  const AVC = ['#1cb0f6', '#58cc02', '#ff9600', '#ce82ff', '#ff4b4b', '#14b8a6', '#0ea5e9', '#84cc16', '#f43f5e', '#6366f1', '#0f172a', '#eab308', 'linear-gradient(135deg,#111 50%,#fff 50%)', 'linear-gradient(135deg,#0b0b0f,#7c3aed)', 'repeating-conic-gradient(#111 0 25%,#fff 0 50%) 0 0/14px 14px', 'linear-gradient(135deg,#ff4b4b,#ff9600,#eab308,#58cc02,#1cb0f6,#ce82ff)', 'linear-gradient(135deg,#fde68a,#eab308,#b45309)', 'linear-gradient(135deg,#14b8a6,#6366f1,#ec4899)'];
  const myEntry = () => { const u = window.Auth && window.Auth.user && window.Auth.user(); const o = { n: prog.nick || (u && u.name) || 'Tôi', xp: prog.xp, st: streak(), hw: hwDone(), d: day() }; if (u && u.avatar) o.a = u.avatar; if (u && typeof u.hue === 'number') o.h = u.hue; return o; };
  const AVD = ['🦊', '🐼', '🐯', '🐸', '🦉', '🐙', '🦄', '🚀', '⚡', '🌟', '🎮', '📚', '🔬', '😎', '🤓', '😀'];
  const hs = (t) => { let h = 7; String(t).split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h; };
  const avOf = (e) => { const us = (window.Auth && window.Auth.users && window.Auth.users()) || [], l = us.find((x) => x.username === e.n || x.name === e.n || x.nick === e.n) || {}, a = l.avatar || e.a, h = typeof l.hue === 'number' ? l.hue : e.h; return '<span class="rkav" style="background:' + (AVC[h] || '#1f46d0') + '" aria-hidden="true">' + esc(a || String(e.n || '?').trim().charAt(0).toUpperCase()) + '</span>'; };
  function boardHTML() {
    const b = readBoard(); const me = myEntry(); me.me = true;
    const rows = Object.keys(b).map((k) => b[k]).filter((e) => e.n !== me.n).concat([me]).sort((a, c) => c.xp - a.xp || c.hw - a.hw);
    return '<table class="board"><thead><tr><th>Hạng</th><th>Biệt danh</th><th>XP</th><th>Chuỗi ngày</th><th>Bài về nhà</th></tr></thead><tbody>' +
      rows.map((e, i) => '<tr' + (e.me ? ' class="is-me"' : '') + '><td>' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</td><td><span class="rkcell">' + avOf(e) + esc(e.n) + (e.me ? ' (bạn)' : '') + '</span></td><td>' + e.xp + '</td><td>' + e.st + '</td><td>' + e.hw + '</td></tr>').join('') +
      '</tbody></table>';
  }
  function dashboard(g) {
    const all = g.topics.reduce((a, t) => a.concat(t.lessons), []).filter((l) => l.content && D.lessons[l.content]);
    const dot = (b, m, t) => '<span class="pl__dot' + (b && b[m] ? ' is-on' : '') + '" title="' + t + (b && b[m] ? ': ' + b[m].s + '/' + b[m].t : ': chưa làm') + '"></span>';
    const rows = all.map((l) => {
      const c = D.lessons[l.content]; const b = prog.best[l.content] || {};
      const fast = window.Duo && window.Duo.hasQuestions(c);
      return '<li class="pl"><a class="pl__main" href="#/' + g.slug + '/' + l.slug + '/luyen-tap"><span class="pl__no">' + esc(c.number) + '</span><span class="pl__t">' + esc(c.title.vi) + '</span>' +
        '<span class="pl__dots" aria-hidden="true">' + dot(b, 'khoi-dong', 'Khởi động') + dot(b, 'cuoi-tiet', 'Cuối tiết') + dot(b, 've-nha', 'Về nhà') + '</span></a>' +
        (fast ? '<a class="btn btn--go btn--sm pl__go" href="#/' + g.slug + '/' + l.slug + '/hoc-nhanh" aria-label="Học nhanh bài ' + esc(c.number) + '">⚡</a>' : '<span class="pl__go pl__go--off"></span>') + '</li>';
    }).join('');
    const stat = (n, l) => '<div class="stat"><b>' + n + '</b><span>' + l + '</span></div>';
    return head(g, null, 'Luyện tập') +
      '<div class="stats stats--mini">' + stat(prog.xp, 'XP') + stat('Cấp ' + level(), (100 - prog.xp % 100) + ' XP nữa lên cấp') + stat(streak(), 'ngày liên tiếp') + '</div>' +
      '<h2 class="prac__h">Chọn bài để luyện</h2><p class="prac__note pl__legend"><span class="pl__dot is-on"></span> đã làm: khởi động, cuối tiết, về nhà. Bấm ⚡ để học nhanh 10 câu.</p><ul class="pl__list">' + rows + '</ul>' +
      rankPanel(all.length, '', true);
  }
  /* Hồ sơ + bảng xếp hạng (dùng cho trang của khối lớp và cho tab "Bảng xếp hạng"). */
  function rankPanel(lessonCount, middle, folded) {
    const stat = (n, l) => '<div class="stat"><b>' + n + '</b><span>' + l + '</span></div>';
    return '<section class="pracdash">' + (folded ? '<details class="rankfold"><summary>🏆 Hồ sơ và bảng xếp hạng lớp</summary>' : '<div class="stats">' + stat(prog.xp, 'điểm XP') + stat('Cấp ' + level(), (100 - prog.xp % 100) + ' XP nữa lên cấp') + stat(streak(), 'ngày học liên tiếp') + '</div>') +
      '<h2 class="prac__h">Hồ sơ của bạn</h2><form class="nickform" data-nick><label>Biệt danh (không dùng họ tên thật)<input type="text" maxlength="20" value="' + esc(prog.nick) + '" placeholder="VD: CaoThuToan"></label><button class="btn btn--primary btn--sm" type="submit">Lưu</button></form>' +
      (middle || '') +
      '<h2 class="prac__h">Bảng xếp hạng lớp</h2><p class="prac__intro">Không cần máy chủ: mỗi bạn sao chép <b>mã hồ sơ</b> của mình gửi cho cả lớp (hoặc giáo viên), rồi dán các mã vào ô dưới để cùng xếp hạng.</p>' +
      '<div class="prac__code"><p><b>Mã hồ sơ của bạn</b></p><textarea readonly rows="2" data-mycode aria-label="Mã hồ sơ"></textarea><button type="button" class="btn btn--ghost btn--sm" data-copymine>Sao chép mã</button></div>' +
      '<div class="prac__code"><p><b>Dán mã của các bạn</b> (mỗi mã một dòng)</p><textarea rows="3" data-paste placeholder="SGK1...." aria-label="Dán mã hồ sơ của bạn bè"></textarea>' +
      '<button type="button" class="btn btn--primary btn--sm" data-addboard>Thêm vào bảng</button> <button type="button" class="btn btn--ghost btn--sm" data-clearboard>Xoá bảng</button><p class="prac__msg" data-boardmsg aria-live="polite"></p></div>' +
      '<div data-board>' + boardHTML() + '</div><p class="prac__note">Dữ liệu chỉ lưu trên máy này. Xoá dữ liệu trình duyệt sẽ mất điểm.</p>' + (folded ? '</details>' : '') + '</section>';
  }
  function mountDashboard(root) {
    const mc = () => { $('[data-mycode]', root).value = enc(myEntry()); };
    mc();
    $('[data-nick]', root).addEventListener('submit', (e) => { e.preventDefault(); prog.nick = $('input', e.target).value.trim(); save(); mc(); $('[data-board]', root).innerHTML = boardHTML(); });
    $('[data-copymine]', root).addEventListener('click', (e) => copyText($('[data-mycode]', root).value, e.currentTarget));
    $('[data-addboard]', root).addEventListener('click', () => {
      const b = readBoard(); let n = 0;
      $('[data-paste]', root).value.split(/\s+/).forEach((line) => { const o = dec(line); if (o && typeof o.n === 'string' && typeof o.xp === 'number') { b[o.n] = { n: o.n.slice(0, 20), xp: o.xp | 0, st: o.st | 0, hw: o.hw | 0, d: o.d, a: typeof o.a === 'string' ? o.a.slice(0, 8) : undefined, h: Number.isInteger(o.h) ? o.h : undefined }; n++; } });
      writeBoard(b); $('[data-boardmsg]', root).textContent = n ? 'Đã thêm ' + n + ' mã.' : 'Không đọc được mã nào. Kiểm tra lại, mã bắt đầu bằng SGK1.';
      $('[data-board]', root).innerHTML = boardHTML();
      if (n) $('[data-paste]', root).value = '';
    });
    $('[data-clearboard]', root).addEventListener('click', () => { writeBoard({}); $('[data-board]', root).innerHTML = boardHTML(); $('[data-boardmsg]', root).textContent = 'Đã xoá bảng.'; });
  }

  /* ---------- Lối vào cho app.js ---------- */
  window.Practice = {
    modes: MODES,
    summary() { return { xp: prog.xp, level: level(), streak: streak(), hw: hwDone() }; },
    best(key) { return prog.best[key] || {}; },
    /* ---- Dành cho games.js ---- */
    /* Khung làm bài nhanh ở thanh bên: một câu ngẫu nhiên, đúng được +1 XP (tối đa 10 XP mỗi ngày). */
    quick(content) { return pick(build(content, 'khoi-dong').concat(quizItems(content).map(mcFromQuiz)), 1)[0] || null; },
    bonus(n) {
      const d = day();
      if (!prog.bonus || prog.bonus.d !== d) prog.bonus = { d: d, n: 0 };
      const give = Math.max(0, Math.min(n, 10 - prog.bonus.n));
      if (!give) return 0;
      prog.bonus.n += give; prog.xp += give;
      if (prog.days.indexOf(d) < 0) prog.days.push(d);
      save();
      try { document.dispatchEvent(new CustomEvent('sgk:progress', { detail: { kind: 'quick' } })); } catch (e) { /* trình duyệt cũ */ }
      return give;
    },
    /* Cộng XP thưởng (nhiệm vụ, huy hiệu). Người gọi tự bảo đảm chỉ cộng một lần. */
    award(n) { n = Math.max(0, n | 0); if (!n) return 0; prog.xp += n; save(); try { document.dispatchEvent(new CustomEvent('sgk:progress', { detail: { kind: 'award' } })); } catch (e) { /* bỏ qua */ } return n; },
    mark: mark,
    /* Số liệu cho huy hiệu (quests.js): số bài đạt điểm tuyệt đối, các chế độ đã chơi, XP, chuỗi ngày. */
    stats() {
      let perfect = 0; const modes = {};
      Object.keys(prog.best).forEach((k) => Object.keys(prog.best[k]).forEach((m) => { modes[m] = true; const b = prog.best[k][m]; if (b && b.t && b.s === b.t) perfect++; }));
      return { perfect: perfect, modes: Object.keys(modes), xp: prog.xp, streak: streak() };
    },
    registerMode(id, def, runner) { MODES[id] = Object.assign({ game: true }, def); RUNNERS[id] = runner; },
    vocabKeys: vocabKeys, build: build, shuffle: shuffle, finish: finishGame, record: record,
    promptHTML: promptHTML, optionHTML: optionHTML, whyHTML: whyHTML, answerText: answerText,
    isRight: isRight, norm: norm, cheer: cheer, cheerResult: cheerResult, sfxBtn: sfxBtn,
    /* Trả về { html, mount(root), title } cho một địa chỉ luyện tập. */
    /* ws = true: dùng trong khung hai cột (không in tiêu đề riêng, vì đã có thanh tab). */
    page(g, meta, mode, arg, ws) {
      if (!meta) return { title: 'Luyện tập và xếp hạng | Sách song ngữ', html: dashboard(g), mount: mountDashboard };
      const content = D.lessons[meta.content];
      const ctx = { grade: g, meta: meta, content: content, key: meta.content, mode: mode, tokenFor: tokenForMode(meta.content, mode) };
      if (mode === 'xep-hang') {
        const all = g.topics.reduce((a, t) => a.concat(t.lessons), []).filter((l) => l.content && D.lessons[l.content]);
        return { title: 'Bảng xếp hạng | ' + lessonTitle(content), html: '<h2 class="ws__h">Bảng xếp hạng<small class="en" lang="en">Leaderboard</small></h2>' + rankPanel(all.length, ''), mount: mountDashboard };
      }
      const isGame = MODES[mode] && MODES[mode].game;
      const back = '<p class="prac__back"><a href="#/' + g.slug + '/' + meta.slug + '/' + (isGame ? 'tro-choi' : 'luyen-tap') + '">‹ ' + (isGame ? 'Trò chơi khởi động' : 'Bài tập và trắc nghiệm') + '</a></p>';
      const top = (name) => ws ? back + '<h2 class="ws__h">' + esc(name) + '<small class="en" lang="en">' + esc(MODES[mode] ? MODES[mode].en : '') + '</small></h2>' : head(g, content, name, meta);
      if (mode === 'bai-giao' && window.Classroom) {
        const p = window.Classroom.parseCode(arg);
        if (!p || p.key !== meta.content) {
          return { title: 'Bài giáo viên giao | ' + lessonTitle(content), html: top('Bài giáo viên giao') + '<p class="prac__empty">Mã bài tập không đúng hoặc không thuộc bài này. Hỏi lại giáo viên rồi nhập lại mã.</p>' + window.Classroom.joinForm(), mount() {} };
        }
        const all = quizItems(content);
        ctx.tokenFor = p.code;
        ctx.qs = () => p.idx.map((i) => mcFromQuiz(all[i]));
        return {
          title: 'Bài ' + p.code + ' | ' + lessonTitle(content),
          html: top('Bài giáo viên giao') + '<p class="prac__intro">Mã bài tập <code>' + esc(p.code) + '</code>, ' + p.idx.length + ' câu. Làm xong em nhận một mã kết quả để gửi giáo viên.</p><section class="prac" data-prac></section>',
          mount(root) { runMode($('[data-prac]', root), ctx); }
        };
      }
      if (mode === 'bai-ai' && window.AI) {
        const set = window.AI.get(arg);
        if (!set || set.key !== meta.content) {
          return { title: 'Bài do AI soạn | ' + lessonTitle(content), html: top('Bài do AI soạn') + '<p class="prac__empty">Chưa có bộ câu hỏi này trên máy. Dán mã AI1 của giáo viên vào ô “Bài giáo viên giao”.</p>' + (window.Classroom ? window.Classroom.joinForm() : ''), mount() {} };
        }
        ctx.tokenFor = set.id;
        ctx.qs = () => set.items.map(mcFromQuiz);
        return {
          title: 'Bài ' + set.id + ' | ' + lessonTitle(content),
          html: top('Bài do AI soạn') + '<p class="prac__intro">Bộ câu hỏi <code>' + esc(set.id) + '</code>, ' + set.items.length + ' câu do trợ lý AI soạn và giáo viên duyệt. Làm xong em nhận mã kết quả để gửi giáo viên.</p><section class="prac" data-prac></section>',
          mount(root) { runMode($('[data-prac]', root), ctx); }
        };
      }
      if (!MODES[mode] || mode === 'tro-choi') return { title: (mode === 'tro-choi' ? 'Trò chơi khởi động' : 'Luyện tập') + ' | ' + lessonTitle(content), html: hub(g, meta, content, meta.content, ws, mode), mount() {} };
      return {
        title: MODES[mode].vi + ' | ' + lessonTitle(content),
        html: top(MODES[mode].vi) + '<section class="prac" data-prac></section>',
        mount(root) { runMode($('[data-prac]', root), ctx); }
      };
    }
  };
})();

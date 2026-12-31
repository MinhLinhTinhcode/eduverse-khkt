/* ==========================================================================
   HỌC NHANH (kiểu Duolingo): mỗi màn hình một câu, nút to, đúng sai báo ngay,
   câu sai được hỏi lại ở cuối, có tim, thanh tiến độ, XP và chuỗi ngày.
   + LỘ TRÌNH: các bài của một môn xếp thành đường đi, bấm một cái là học.
   Câu hỏi lấy từ Practice.build (câu trắc nghiệm trong bài + từ điển thuật ngữ),
   nên bài nào có dữ liệu là học nhanh được ngay, không cần soạn thêm.
   ========================================================================== */
(function () {
  'use strict';
  const P = window.Practice;
  const D = window.TEXTBOOK;
  if (!P || !D) return;
  const fmt = () => window.TextbookFmt;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plain = (s) => fmt().plain(s);
  /* Chữ có công thức $…$ thì vẽ công thức, không để lộ mã LaTeX. */
  const rich = (s) => (/(^|[^\\])\$/.test(String(s)) ? fmt().vi(String(s).replace(/\{([^{}|$]+)\|[^{}$]+\}/g, '$1')) : esc(plain(s)));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const MODE = 'cuoi-tiet';
  const LAST = 'sgk.duo.last';
  const HEARTS = 5;

  let root = null;   // lớp phủ toàn màn hình
  let S = null;      // trạng thái buổi học hiện tại
  let onClose = null;

  /* ---------- Chọn câu hỏi cho một buổi (tối đa 10 câu) ---------- */
  function session(content) {
    const mc = P.build(content, MODE);
    const typed = P.build(content, 've-nha').filter((q) => q.kind === 'type');
    const qs = P.shuffle(mc).slice(0, 8);
    typed.slice(0, 2).forEach((q, i) => qs.splice(Math.min(qs.length, 3 + i * 3), 0, q));
    return qs.slice(0, 10);
  }
  const hasQuestions = (content) => !!content && session(content).length >= 3;

  function title(q) {
    if (q.kind === 'mc' && q.quiz) return 'Chọn đáp án đúng';
    if (q.kind === 'mc') return q.dir === 'en2vi' ? 'Chọn nghĩa đúng' : 'Chọn từ tiếng Anh đúng';
    return q.sub === 'fill' ? 'Điền từ còn thiếu' : 'Gõ từ tiếng Anh';
  }
  function promptBody(q) {
    /* Bỏ dòng hướng dẫn đầu của Practice.promptHTML, vì tiêu đề lớn đã nói rồi. */
    const html = P.promptHTML(q, 0, false);
    const box = document.createElement('div'); box.innerHTML = html;
    if (!(q.kind === 'mc' && q.quiz)) { const first = box.firstElementChild; if (first && first.classList.contains('vi')) first.remove(); }
    return box.innerHTML;
  }
  function optHTML(q, o, i) {
    const body = q.quiz
      ? '<span class="duo__ot"><span class="vi">' + fmt().vi(o.vi) + '</span>' + (o.en && o.en !== o.vi ? '<span class="en" lang="en">' + rich(o.en) + '</span>' : '') + '</span>'
      : '<span class="duo__ot"><span class="vi">' + esc(o) + '</span></span>';
    return '<button type="button" class="duo__opt" data-i="' + i + '"><span class="duo__k" aria-hidden="true">' + (i + 1) + '</span>' + body + '</button>';
  }

  /* ---------- Khung lớp phủ ---------- */
  function open(g, meta, cb) {
    close(true);
    const content = D.lessons[meta.content];
    const qs = session(content);
    if (qs.length < 3) { if (window.alert) window.alert('Bài này chưa đủ dữ liệu để học nhanh.'); return; }
    try { window.localStorage.setItem(LAST, JSON.stringify({ g: g.slug, l: meta.slug })); } catch (e) { /* bỏ qua */ }
    onClose = cb || null;
    S = { g: g, meta: meta, content: content, key: meta.content, total: qs.length, queue: qs.slice(), i: 0, done: 0, first: 0, hearts: HEARTS, t0: Date.now(), phase: 'ask', sel: null, firstTry: new Set() };
    qs.forEach((q, i) => { q._id = i; });
    root = document.createElement('div');
    root.className = 'duo'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Học nhanh: ' + plain(content.title.vi));
    document.body.appendChild(root);
    document.body.classList.add('duo-open');
    root.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('hashchange', onHash);
    render();
  }
  /* Địa chỉ đổi sang trang khác (nút Quay lại, bấm liên kết): đóng hộp bài tập. */
  function onHash() { if (!/\/hoc-nhanh(\/|$)/.test(window.location.hash)) close(true); }
  function close(silent) {
    if (!root) return;
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('hashchange', onHash);
    const wasQuick = /\/hoc-nhanh(\/|$)/.test(window.location.hash), gs = S && S.g && S.g.slug;
    root.remove(); root = null;
    if (wasQuick && gs) { try { window.history.replaceState(null, '', '#/' + gs); } catch (e) { /* bỏ qua */ } }
    document.body.classList.remove('duo-open');
    const cb = onClose, completed = !!(S && S.phase === 'result'); onClose = null; S = null;
    if (!silent) { try { document.dispatchEvent(new CustomEvent('duo:closed')); } catch (e) { /* trình duyệt cũ */ } }
    if (!silent && cb) cb(completed);
  }

  const heartsHTML = () => '<span class="duo__hearts" aria-label="Còn ' + S.hearts + ' tim">♥ ' + S.hearts + '</span>';
  function head() {
    const pct = Math.round(S.done / S.total * 100);
    return '<header class="duo__top"><button type="button" class="duo__x" data-exit aria-label="Thoát">✕</button>' +
      '<div class="duo__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + Math.max(pct, 4) + '%"></i></div>' + (P.sfxBtn ? P.sfxBtn() : '') + '</header>';
  }

  function render() {
    if (!root) return;
    if (S.phase === 'result') return renderResult();
    if (S.phase === 'out') return renderOut();
    const q = S.queue[S.i];
    const typed = q.kind === 'type';
    const body = typed
      ? promptBody(q) + '<input class="duo__in" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Gõ câu trả lời" aria-label="Câu trả lời của em">'
      : promptBody(q) + '<div class="duo__opts">' + q.options.map((o, i) => optHTML(q, o, i)).join('') + '</div>';
    root.innerHTML = head() +
      '<main class="duo__main"><h2 class="duo__q">' + title(q) + (q._retry ? ' <small class="duo__again">Làm lại câu sai</small>' : '') + '</h2><div class="duo__body">' + body + '</div></main>' +
      '<footer class="duo__foot" data-foot><div class="duo__foot-in"><button type="button" class="duo__skip" data-skip>BỎ QUA</button>' +
      '<button type="button" class="duo__go" data-check disabled>KIỂM TRA</button></div></footer>';
    S.phase = 'ask'; S.sel = null;
    const inp = $('.duo__in', root);
    if (inp) { inp.addEventListener('input', () => { S.sel = inp.value.trim() ? inp.value : null; $('[data-check]', root).disabled = !S.sel; }); setTimeout(() => inp.focus(), 30); }
  }

  function select(i) {
    if (S.phase !== 'ask') return;
    S.sel = i;
    $$('.duo__opt', root).forEach((b) => b.classList.toggle('is-sel', Number(b.dataset.i) === i));
    $('[data-check]', root).disabled = false;
  }

  function check(skip) {
    if (!root || S.phase !== 'ask') return;
    const q = S.queue[S.i];
    if (S.sel == null && !skip) return;
    const ok = skip ? false : (q.kind === 'mc' ? S.sel === q.answer : P.isRight(q, S.sel));
    S.phase = 'fb';
    if (q.kind === 'mc') {
      $$('.duo__opt', root).forEach((b) => {
        const i = Number(b.dataset.i); b.disabled = true;
        b.classList.toggle('is-right', i === q.answer);
        b.classList.toggle('is-wrong', !ok && i === S.sel);
        b.classList.remove('is-sel');
      });
    } else { const inp = $('.duo__in', root); if (inp) { inp.disabled = true; inp.classList.add(ok ? 'is-right' : 'is-wrong'); } }
    P.mark(q.key, ok);
    S.combo = ok ? (S.combo || 0) + 1 : 0;
    if (ok) { S.done++; if (!q._retry) S.firstTry.add(q._id); }
    else {
      /* Không trừ tim: làm sai thì câu đó quay lại, không bị dừng giữa chừng. */
      const again = Object.assign({}, q, { _retry: true });
      S.queue.push(again);
    }
    const foot = $('[data-foot]', root);
    foot.className = 'duo__foot ' + (ok ? 'is-ok' : 'is-bad');
    const why = P.whyHTML(q);
    foot.innerHTML = '<div class="duo__foot-in duo__foot-in--fb"><div class="duo__fb"><p class="duo__verdict"><span class="duo__ico" aria-hidden="true">' + (ok ? '✓' : '✕') + '</span> ' +
      (ok ? esc(P.cheer(true, S.combo)) : esc(P.cheer(false, 0)) + '<span class="duo__ans">Đáp án đúng: <b>' + esc(P.answerText(q)) + '</b></span>') + '</p>' + (why ? '<div class="duo__why">' + why + '</div>' : '') + '</div>' +
      '<button type="button" class="duo__go" data-next autofocus>TIẾP TỤC</button></div>';
    const hs = $('.duo__hearts', root); if (hs) { hs.outerHTML = heartsHTML(); if (!ok) { const h2 = $('.duo__hearts', root); h2.classList.add('is-hit'); } }
    const nb = $('[data-next]', root); if (nb) nb.focus();
  }
  const OKS = ['Chính xác!', 'Giỏi lắm!', 'Tuyệt vời!', 'Đúng rồi!', 'Quá đỉnh!'];
  const pickOk = () => OKS[Math.floor(Math.random() * OKS.length)];

  function next() {
    if (!root || S.phase !== 'fb') return;
    if (S.hearts <= 0) { S.phase = 'out'; return render(); }
    S.i++;
    if (S.i >= S.queue.length) { S.phase = 'result'; return render(); }
    render();
  }

  /* ---------- Màn hình kết thúc ---------- */
  function renderResult() {
    const right = S.firstTry.size, total = S.total;
    const gain = P.record(S.key, MODE, right, total);
    const sum = P.summary();
    const secs = Math.round((Date.now() - S.t0) / 1000);
    const pct = Math.round(right / total * 100);
    const nxt = nextLesson();
    const cr = P.cheerResult(pct);
    const confetti = Array.from({ length: 26 }, (_, i) => '<i style="left:' + (Math.round(Math.random() * 100)) + '%;animation-delay:' + (Math.random() * .6).toFixed(2) + 's;--c:' + ['#58cc02', '#1cb0f6', '#ffc800', '#ff4b4b', '#ce82ff'][i % 5] + '"></i>').join('');
    root.innerHTML = '<div class="duo__confetti" aria-hidden="true">' + confetti + '</div>' +
      '<main class="duo__main duo__main--res"><p class="duo__trophy" aria-hidden="true">' + cr.icon + '</p>' +
      '<h2 class="duo__q duo__q--c">' + esc(cr.title) + '</h2><p class="duo__sub">' + esc(cr.sub) + '</p>' +
      '<div class="duo__stats"><div class="duo__st duo__st--xp"><b>+' + gain + '</b><span>XP</span></div>' +
      '<div class="duo__st duo__st--acc"><b>' + pct + '%</b><span>Chính xác</span></div>' +
      '<div class="duo__st duo__st--t"><b>' + Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') + '</b><span>Thời gian</span></div></div>' +
      (gain ? '' : '<p class="duo__note">Điểm chưa vượt lần tốt nhất nên chưa cộng XP. Làm lại để phá kỉ lục nhé.</p>') +
      '<p class="duo__streak">🔥 Chuỗi <b>' + sum.streak + '</b> ngày · Cấp <b>' + sum.level + '</b> · ' + sum.xp + ' XP</p></main>' +
      '<footer class="duo__foot is-ok"><div class="duo__foot-in duo__foot-in--res">' +
      '<button type="button" class="duo__skip" data-again>LÀM LẠI</button>' +
      (nxt ? '<button type="button" class="duo__skip" data-nextlesson>BÀI TIẾP</button>' : '') +
      '<button type="button" class="duo__go" data-done>TIẾP TỤC</button></div></footer>';
    const b = $('[data-done]', root); if (b) b.focus();
  }
  function renderOut() {
    root.innerHTML = head() + '<main class="duo__main duo__main--res"><p class="duo__trophy" aria-hidden="true">💔</p><h2 class="duo__q duo__q--c">Hết tim rồi!</h2>' +
      '<p class="duo__note">Đọc lại bài một chút rồi thử lại, em sẽ làm tốt hơn.</p></main>' +
      '<footer class="duo__foot is-bad"><div class="duo__foot-in duo__foot-in--res"><button type="button" class="duo__skip" data-exit-now>THOÁT</button>' +
      '<button type="button" class="duo__go" data-again>THỬ LẠI</button></div></footer>';
  }
  function nextLesson() {
    const all = S.g.topics.reduce((a, t) => a.concat(t.lessons), []).filter((l) => l.content && D.lessons[l.content]);
    const i = all.findIndex((l) => l.slug === S.meta.slug);
    return i >= 0 && i < all.length - 1 && hasQuestions(D.lessons[all[i + 1].content]) ? all[i + 1] : null;
  }

  function confirmExit() {
    if (!root || $('.duo__dlg', root)) return;
    if (S.phase === 'result' || S.phase === 'out') { close(); return; }
    const d = document.createElement('div'); d.className = 'duo__dlg';
    d.innerHTML = '<div class="duo__dlg-in" role="alertdialog" aria-label="Thoát bài học"><p class="duo__trophy" aria-hidden="true">😢</p><h3>Thoát bây giờ?</h3><p>Em sẽ mất tiến độ của buổi học này.</p>' +
      '<button type="button" class="duo__go" data-stay>Ở LẠI HỌC</button><button type="button" class="duo__skip duo__skip--red" data-exit-now>THOÁT</button></div>';
    root.appendChild(d);
    const b = $('[data-stay]', d); if (b) b.focus();
  }

  function onClick(e) {
    const t = e.target.closest ? e.target.closest('button,[data-say]') : null;
    if (!t) return;
    if (t.dataset.say !== undefined) return;   // phát âm do app.js xử lí
    if (t.classList.contains('duo__opt')) { select(Number(t.dataset.i)); return; }
    if (t.hasAttribute('data-check')) { check(false); return; }
    if (t.hasAttribute('data-skip')) { check(true); return; }
    if (t.hasAttribute('data-next')) { next(); return; }
    if (t.hasAttribute('data-exit')) { confirmExit(); return; }
    if (t.hasAttribute('data-stay')) { const d = $('.duo__dlg', root); if (d) d.remove(); return; }
    if (t.hasAttribute('data-exit-now')) { close(); return; }
    if (t.hasAttribute('data-done')) { close(); return; }
    if (t.hasAttribute('data-again')) { const g = S.g, m = S.meta, cb = onClose; close(true); open(g, m, cb); return; }
    if (t.hasAttribute('data-nextlesson')) {
      const g = S.g, nx = nextLesson(), cb = onClose; close(true);
      if (nx) open(g, nx, cb);
    }
  }
  function onKey(e) {
    if (!root) return;
    const dlg = $('.duo__dlg', root);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (dlg) dlg.remove(); else confirmExit(); return; }
    if (dlg) return;
    const typing = e.target && e.target.tagName === 'INPUT';
    if (e.key === 'Enter') {
      if (e.target && e.target.tagName === 'BUTTON' && !e.target.classList.contains('duo__opt')) return;   // nút tự xử lí
      e.preventDefault();
      if (S.phase === 'ask') { if (S.sel != null) check(false); }
      else if (S.phase === 'fb') next();
      else if (S.phase === 'result') close();
      return;
    }
    if (!typing && S.phase === 'ask' && /^[1-9]$/.test(e.key)) {
      const q = S.queue[S.i];
      if (q && q.kind === 'mc' && Number(e.key) <= q.options.length) { e.preventDefault(); select(Number(e.key) - 1); }
    }
  }

  /* ======================================================================
     LỘ TRÌNH: các bài xếp thành đường đi
     ====================================================================== */
  const HUES = ['#58cc02', '#1cb0f6', '#ce82ff', '#ff9600', '#ff4b4b', '#00cd9c'];
  const SHADE = { '#58cc02': '#46a302', '#1cb0f6': '#1899d6', '#ce82ff': '#a560e8', '#ff9600': '#d97a00', '#ff4b4b': '#d33131', '#00cd9c': '#00a77e' };
  const OFFS = [0, 46, 76, 46, 0, -46, -76, -46];

  function lessonState(l) {
    if (!(l.content && D.lessons[l.content])) return 'soon';
    const b = P.best(l.content)[MODE];
    if (b && b.t && b.s / b.t >= 0.8) return 'done';
    return b ? 'started' : 'new';
  }
  function pathHTML(g) {
    const sum = P.summary();
    const flat = g.topics.reduce((a, t) => a.concat(t.lessons), []);
    const cur = flat.find((l) => { const s = lessonState(l); return s === 'new' || s === 'started'; });
    let n = 0;
    const secs = g.topics.map((t, ti) => {
      const hue = HUES[ti % HUES.length];
      const nodes = t.lessons.map((l) => {
        const st = lessonState(l);
        const off = OFFS[n % OFFS.length]; n++;
        const isCur = cur && l.slug === cur.slug;
        const icon = st === 'done' ? '✓' : st === 'soon' ? '🔒' : '★';
        const best = st === 'soon' ? null : P.best(l.content)[MODE];
        const ring = best && best.t ? '<i class="gp__ring" style="--p:' + Math.round(best.s / best.t * 100) + '"></i>' : '';
        return '<li class="gp__row" style="--off:' + off + 'px"><button type="button" class="gp__n gp__n--' + st + (isCur ? ' is-cur' : '') + '" data-gp="' + esc(l.slug) + '" ' + (st === 'soon' ? 'aria-disabled="true"' : '') +
          ' aria-label="Bài ' + esc(l.number) + ': ' + esc(l.vi) + (st === 'done' ? ' (đã hoàn thành)' : st === 'soon' ? ' (đang cập nhật)' : '') + '">' + ring + '<span class="gp__ic">' + icon + '</span>' +
          (isCur ? '<span class="gp__start">BẮT ĐẦU</span>' : '') + '</button><span class="gp__lbl"><b>Bài ' + esc(l.number) + '</b> ' + esc(l.vi) + '</span></li>';
      }).join('');
      return '<section class="gp__sec" style="--hue:' + hue + ';--shade:' + SHADE[hue] + '"><header class="gp__banner"><div><small>Chủ đề ' + (ti + 1) + '</small><h2>' + esc(t.vi) + '</h2></div>' +
        '</header><ol class="gp__path">' + nodes + '</ol></section>';
    }).join('');
    const go = cur ? '<button type="button" class="gp__resume" data-gp="' + esc(cur.slug) + '">▶ Bài ' + esc(cur.number) + '</button>' : '';
    return '<div class="gp"><div class="gp__hud"><span class="gp__chip gp__chip--fire" title="Chuỗi ngày học liên tiếp">🔥 <b>' + sum.streak + '</b></span>' +
      '<span class="gp__chip gp__chip--xp" title="Điểm kinh nghiệm">⚡ <b>' + window.Num.fmt(sum.xp) + '</b> XP</span><span class="gp__chip gp__chip--lv">Cấp <b>' + sum.level + '</b></span>' + go + '</div>' + secs + '</div>';
  }

  function sheet(g, slug, anchor) {
    const l = g.topics.reduce((a, t) => a.concat(t.lessons), []).find((x) => x.slug === slug);
    if (!l) return;
    closeSheet();
    const st = lessonState(l);
    const box = document.createElement('div'); box.className = 'gp__sheet'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Bài ' + l.number);
    if (st === 'soon') {
      box.innerHTML = '<p class="gp__st-t"><b>Bài ' + esc(l.number) + '.</b> ' + esc(l.vi) + '</p><p class="gp__st-s">Bài này đang được cập nhật, quay lại sau nhé.</p>';
    } else {
      const content = D.lessons[l.content];
      const ok = hasQuestions(content);
      const b = P.best(l.content)[MODE];
      box.innerHTML = '<p class="gp__st-t"><b>Bài ' + esc(l.number) + '.</b> ' + esc(l.vi) + '</p><p class="gp__st-s en" lang="en">' + esc(l.en) + '</p>' +
        (b ? '<p class="gp__st-s">Điểm tốt nhất: <b>' + b.s + '/' + b.t + '</b></p>' : '') +
        (ok ? '<button type="button" class="duo__go" data-gp-start="' + esc(slug) + '">HỌC NHANH ⚡ ' + (b ? '(làm lại)' : '+XP') + '</button>' : '') +
        '<a class="gp__alt" href="#/' + esc(g.slug) + '/' + esc(slug) + '">📖 Đọc bài trong sách</a>' +
        '<a class="gp__alt" href="#/' + esc(g.slug) + '/' + esc(slug) + '/luyen-tap">📝 Luyện tập và trò chơi</a>';
    }
    const host = anchor.closest('.gp__row');
    host.appendChild(box);
    const first = $('.duo__go,.gp__alt', box); if (first) first.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function closeSheet() { $$('.gp__sheet').forEach((s) => s.remove()); }

  function mountPath(host, g) {
    host.addEventListener('click', (e) => {
      const n = e.target.closest('[data-gp]');
      if (n) {
        const open1 = $('.gp__sheet', n.closest('.gp__row') || host);
        if (n.classList.contains('gp__resume')) {
          const slug = n.dataset.gp; const l = g.topics.reduce((a, t) => a.concat(t.lessons), []).find((x) => x.slug === slug);
          if (l && hasQuestions(D.lessons[l.content])) { startLesson(g, l); return; }
          const target = $('.gp__n[data-gp="' + slug + '"]', host); if (target) sheet(g, slug, target); return;
        }
        if (open1) { closeSheet(); return; }
        sheet(g, n.dataset.gp, n);
        return;
      }
      const s = e.target.closest('[data-gp-start]');
      if (s) {
        const l = g.topics.reduce((a, t) => a.concat(t.lessons), []).find((x) => x.slug === s.dataset.gpStart);
        if (l) startLesson(g, l);
        return;
      }
      if (!e.target.closest('.gp__sheet')) closeSheet();
    });
  }
  function startLesson(g, l) {
    closeSheet();
    open(g, l);
  }

  function last() { try { return JSON.parse(window.localStorage.getItem(LAST)); } catch (e) { return null; } }

  window.Duo = { open: open, pathHTML: pathHTML, mountPath: mountPath, hasQuestions: hasQuestions, last: last };
})();

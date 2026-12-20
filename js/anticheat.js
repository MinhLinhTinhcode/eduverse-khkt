/* ==========================================================================
   CHỐNG GIAN LẬN  ·  window.Guard
   --------------------------------------------------------------------------
   Lưu ý trung thực: trình duyệt chạy trên máy học sinh nên các biện pháp này chỉ
   là rào cản làm khó việc gian lận, không thể ngăn tuyệt đối. Phần chấm điểm vẫn
   nằm ở máy chủ nên không thể sửa điểm từ trình duyệt.
   • Cả trang: chặn F12, Ctrl+Shift+I/J/C, Ctrl+U.
   • Guard.exam(vùng, {onLeave}): chế độ làm bài, cấm sao chép / bôi đen / dán / chuột phải
     / in, và khi rời màn hình (đổi tab, thu nhỏ, mở công cụ nhà phát triển) thì gọi onLeave
     để làm lại từ đầu.
   • Guard.typing(ô nhập, {max}): chặn dán và chặn gõ quá 100 từ/phút (≈ 8,3 kí tự/giây).
   • Guard.cooldown(nút, giây): đếm ngược giữa hai lần gửi.
   ========================================================================== */
(function () {
  'use strict';
  const BAD = (e) => {
    const k = String(e.key || '').toLowerCase(), c = e.ctrlKey || e.metaKey;
    return e.key === 'F12' || (c && e.shiftKey && (k === 'i' || k === 'j' || k === 'c' || k === 'k')) || (c && !e.shiftKey && k === 'u') || (e.metaKey && e.altKey && (k === 'i' || k === 'j' || k === 'u'));
  };
  document.addEventListener('keydown', (e) => { if (BAD(e)) { e.preventDefault(); e.stopPropagation(); } }, true);

  let cur = null;
  const toast = (t) => { const n = document.createElement('div'); n.className = 'gd__toast'; n.setAttribute('role', 'alert'); n.textContent = t; document.body.appendChild(n); window.setTimeout(() => n.remove(), 4200); };
  const stopExam = () => {
    if (!cur) return;
    document.documentElement.classList.remove('is-exam');
    cur.off.forEach((f) => { try { f(); } catch (x) { /* bỏ qua */ } });
    window.clearInterval(cur.tm); cur = null;
  };
  function exam(root, opt) {
    stopExam();
    opt = opt || {};
    const off = [], on = (t, ev, fn, cap) => { t.addEventListener(ev, fn, cap); off.push(() => t.removeEventListener(ev, fn, cap)); };
    const inRoot = (e) => !!(root && root.contains(e.target));
    document.documentElement.classList.add('is-exam');
    ['copy', 'cut', 'paste', 'dragstart', 'selectstart', 'contextmenu'].forEach((ev) => on(document, ev, (e) => { e.preventDefault(); if (ev === 'copy' || ev === 'paste' || ev === 'cut') toast('Đang làm bài: không được sao chép hoặc dán.'); }, true));
    on(document, 'keydown', (e) => { const k = String(e.key || '').toLowerCase(); if ((e.ctrlKey || e.metaKey) && ['c', 'x', 'v', 'a', 'p', 's'].indexOf(k) >= 0) { e.preventDefault(); toast('Đang làm bài: phím tắt này bị tắt.'); } }, true);
    on(window, 'beforeprint', (e) => { e.preventDefault(); });
    let leaving = 0;
    const left = (why) => {
      if (!cur || leaving) return; leaving = 1;
      window.setTimeout(() => { leaving = 0; }, 800);
      toast(why + (opt.leaveText || ' Bài làm bị xoá, bạn phải làm lại từ đầu.'));
      if (opt.onLeave) opt.onLeave(why);
    };
    on(document, 'visibilitychange', () => { if (document.hidden) left('Bạn đã rời khỏi màn hình làm bài.'); });
    on(window, 'blur', () => { if (!document.hasFocus() && !(document.activeElement && document.activeElement.tagName === 'IFRAME')) left('Cửa sổ làm bài mất tiêu điểm.'); });
    const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const tm = window.setInterval(() => {
      if (!touch && (window.outerWidth - window.innerWidth > 220 || window.outerHeight - window.innerHeight > 260)) left('Phát hiện công cụ nhà phát triển (F12) đang mở.');
      if (!document.getElementById('main') || (opt.alive && !opt.alive())) stopExam();
    }, 1000);
    on(window, 'hashchange', stopExam);
    cur = { off: off, tm: tm };
    return stopExam;
  }

  /* Chặn dán và gõ quá nhanh trong ô nhập. */
  function typing(el, opt) {
    if (!el || el.__gd) return; el.__gd = 1;
    opt = opt || {}; const LIM = opt.cps || 8.3, WIN = 5000; let log = [], until = 0;
    el.addEventListener('paste', (e) => { e.preventDefault(); toast('Không được dán nội dung vào ô này, hãy tự gõ.'); });
    el.addEventListener('drop', (e) => e.preventDefault());
    el.addEventListener('beforeinput', (e) => {
      const t = e.inputType || ''; if (t.indexOf('insertFromPaste') === 0 || t === 'insertFromDrop') { e.preventDefault(); return; }
      if (t.indexOf('insert') !== 0 || e.isComposing) return;
      const now = Date.now(), n = String(e.data == null ? '\n' : e.data).length;
      if (now < until) { e.preventDefault(); return; }
      log = log.filter((x) => now - x[0] < WIN); log.push([now, n]);
      const total = log.reduce((s, x) => s + x[1], 0);
      if (total > LIM * (WIN / 1000) && log.length > 10) { e.preventDefault(); until = now + 3000; log = []; toast('Bạn gõ quá nhanh (trên 100 từ/phút). Hãy gõ chậm lại.'); }
    });
  }

  function cooldown(btn, sec, quiet) {
    if (!btn) return; let n = sec; const lab = btn.dataset.lab || btn.textContent; btn.dataset.lab = lab; btn.disabled = true;
    const t = window.setInterval(() => { n--; if (n <= 0 || !document.body.contains(btn)) { window.clearInterval(t); btn.disabled = false; btn.textContent = lab; return; } if (!quiet) btn.textContent = lab + ' (' + n + ')'; }, 1000);
    if (!quiet) btn.textContent = lab + ' (' + n + ')';
  }

  window.Guard = { exam: exam, stop: stopExam, typing: typing, cooldown: cooldown, toast: toast };
})();

/* ==========================================================================
   CHỐNG GIAN LẬN  ·  window.Guard
   --------------------------------------------------------------------------
   Lưu ý trung thực: trình duyệt chạy trên máy học sinh nên các biện pháp này chỉ
   là rào cản làm khó việc gian lận, không thể ngăn tuyệt đối. Phần chấm điểm vẫn
   nằm ở máy chủ nên không thể sửa điểm từ trình duyệt.
   • Cả trang: chặn F12, Ctrl+Shift+I/J/C, Ctrl+U.
   • Guard.exam(vùng, {onLeave, onRestart, onViolation}): chế độ làm bài, cấm sao chép / bôi đen / dán /
     chuột phải / in, bắt toàn màn hình (máy tính). Khi rời màn hình (đổi tab, thu nhỏ, thoát toàn
     màn hình, mở công cụ nhà phát triển) thì xoá bài làm (onLeave), khoá màn hình bằng ô nhập lại
     mật khẩu tài khoản, nhập đúng mới làm lại từ đầu (onRestart).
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

  /* Toàn trang (như OLM, FSEL): không sao chép, không bôi đen, không chuột phải ngoài ô nhập. */
  const typing_ = (t) => !!(t && t.closest && t.closest('input,textarea,[contenteditable="true"],select'));
  ['copy', 'cut', 'dragstart', 'selectstart', 'contextmenu'].forEach((ev) => document.addEventListener(ev, (e) => { if (!typing_(e.target)) { e.preventDefault(); if (ev === 'copy' || ev === 'cut') toast('Nội dung trên EduVerse không cho sao chép.'); } }, true));
  document.addEventListener('keydown', (e) => { const k = String(e.key || '').toLowerCase(); if ((e.ctrlKey || e.metaKey) && ['c', 'x', 'a', 's', 'p'].indexOf(k) >= 0 && !typing_(e.target)) { e.preventDefault(); } }, true);
  const report = (kind, ref, why) => { try { if (window.Cloud && window.Cloud.enabled && window.Cloud.enabled() && window.Auth && window.Auth.user && window.Auth.user()) window.Cloud.call('POST', '/cheat/report', { kind: kind || 'khac', ref: String(ref || '').slice(0, 80), why: String(why || '').slice(0, 120) }); } catch (x) { /* bỏ qua */ } };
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
    let leaving = 0, locked = 0;
    const left = (why) => {
      if (!cur || leaving || locked) return; leaving = 1;
      window.setTimeout(() => { leaving = 0; }, 800);
      report(opt.kind, opt.ref, why);
      if (opt.onViolation) { try { opt.onViolation(why); } catch (x) { /* bỏ qua */ } }
      const U = window.Auth && window.Auth.user && window.Auth.user();
      if (opt.relock === false || !U || U.cloud || !window.Auth.checkPin) { toast(why + (opt.leaveText || ' Bài làm bị xoá, bạn phải làm lại từ đầu.')); if (opt.onLeave) opt.onLeave(why); return; }
      /* Khoá màn hình: che hết nội dung và bắt nhập lại mật khẩu tài khoản rồi mới làm lại từ đầu. */
      locked = 1; if (opt.onLeave) opt.onLeave(why);
      const ov = document.createElement('div'); ov.className = 'gd__lock'; ov.setAttribute('role', 'alertdialog'); ov.setAttribute('aria-modal', 'true');
      ov.innerHTML = '<form class="gd__card" autocomplete="off"><h2>🔒 Bạn đã rời màn hình làm bài</h2><p>' + why + ' Bài làm đã bị xoá. Hãy nhập mật khẩu tài khoản <b>' + String(U.nick || U.name || U.username || '').replace(/[<>&]/g, '') + '</b> để làm lại từ đầu.</p><input type="password" name="pw" placeholder="Mật khẩu tài khoản" autocomplete="current-password" required><p class="gd__err" role="alert"></p><button type="submit" class="btn btn--primary">Mở khoá và làm lại</button></form>';
      document.body.appendChild(ov); off.push(() => ov.remove());
      const inp = ov.querySelector('input'); window.setTimeout(() => inp.focus(), 50);
      ov.querySelector('form').onsubmit = (e) => { e.preventDefault(); const r = window.Auth.checkPin(inp.value); if (!r.ok) { ov.querySelector('.gd__err').textContent = r.error || 'Mật khẩu chưa đúng.'; inp.value = ''; inp.focus(); return; } ov.remove(); locked = 0; if (opt.onRestart) opt.onRestart(); };
    };
    on(document, 'visibilitychange', () => { if (document.hidden) left('Bạn đã rời khỏi màn hình làm bài.'); });
    on(window, 'blur', () => { if (!document.hasFocus() && !(document.activeElement && document.activeElement.tagName === 'IFRAME')) left('Cửa sổ làm bài mất tiêu điểm.'); });
    const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    let lastDone = false;
    const tm = window.setInterval(() => {
      try { lastDone = !!(opt.done && opt.done()); } catch (x) { /* bỏ qua */ }
      if (!touch && (window.outerWidth - window.innerWidth > 220 || window.outerHeight - window.innerHeight > 260)) left('Phát hiện công cụ nhà phát triển (F12) đang mở.');
      if (!document.getElementById('main') || (opt.alive && !opt.alive())) stopExam();
    }, 1000);
    on(window, 'hashchange', () => { if (!lastDone && cur && !locked) report(opt.kind, opt.ref, 'Thoát khỏi trang làm bài giữa chừng.'); stopExam(); });
    let fs = 0;
    if (!touch && document.fullscreenEnabled && opt.fullscreen !== false) {
      on(document, 'pointerdown', () => { if (!fs && !document.fullscreenElement && !locked) { const p = document.documentElement.requestFullscreen(); if (p && p.then) p.then(() => { fs = 1; }, () => {}); } }, true);
      on(document, 'fullscreenchange', () => { if (fs && !document.fullscreenElement) { fs = 0; left('Bạn đã thoát chế độ toàn màn hình.'); } });
    }
    off.push(() => { fs = 0; if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); });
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

  window.Guard = { report: report, exam: exam, stop: stopExam, typing: typing, cooldown: cooldown, toast: toast };
})();

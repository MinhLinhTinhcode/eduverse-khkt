/* ==========================================================================
   HIỆU ỨNG: thông báo thành tựu, lên cấp, nhận XP, pháo giấy, đồng xu rơi
   ========================================================================== */
(function () {
  'use strict';
  const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const $new = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function layer() {
    let l = document.getElementById('fxlayer');
    if (!l) { l = $new('div', 'fxlayer'); l.id = 'fxlayer'; document.body.appendChild(l); }
    return l;
  }

  /* Pháo giấy */
  function confetti(n, ox, oy) {
    if (reduce) return;
    const l = layer(), C = ['#ff4b4b', '#ff9600', '#eab308', '#58cc02', '#1cb0f6', '#ce82ff', '#f43f5e'];
    n = n || 70;
    for (let i = 0; i < n; i++) {
      const p = $new('i', 'fxconf'), a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 360;
      p.style.cssText = 'left:' + (ox == null ? 50 : ox) + 'vw;top:' + (oy == null ? 40 : oy) + 'vh;background:' + C[i % C.length] + ';--dx:' + Math.round(Math.cos(a) * v) + 'px;--dy:' + Math.round(Math.sin(a) * v - 140) + 'px;--r:' + Math.round(Math.random() * 720 - 360) + 'deg;animation-duration:' + (1.6 + Math.random() * 1.2) + 's';
      l.appendChild(p); window.setTimeout(() => p.remove(), 3200);
    }
  }

  /* Thẻ thông báo (xếp hàng, hiện lần lượt) */
  const queue = []; let showing = false;
  function popup(o) { queue.push(o); if (!showing) next(); }
  function next() {
    const o = queue.shift(); if (!o) { showing = false; return; }
    showing = true;
    const el = $new('div', 'fxpop fxpop--' + (o.kind || 'info'), '<span class="fxpop__i" aria-hidden="true">' + esc(o.icon || '🏆') + '</span><span class="fxpop__t"><b>' + esc(o.title) + '</b>' + (o.sub ? '<small>' + esc(o.sub) + '</small>' : '') + '</span>');
    el.setAttribute('role', 'status'); el.tabIndex = 0;
    layer().appendChild(el);
    if (o.confetti) confetti(o.confetti, 50, 14);
    const done = () => { if (!el.parentNode) return; el.classList.add('is-out'); window.setTimeout(() => { el.remove(); next(); }, 320); };
    el.addEventListener('click', done); window.setTimeout(done, o.ms || 4600);
  }

  /* Thành tích mới */
  function achievement(a, hidden) {
    window.setTimeout(() => mini({ ico: a.ico, en: a.vi, vi: String((hidden ? a.secret : a.hint) || '').split(' · ')[0], hint: (a.av || a.plate || a.frame) ? 'Phần thưởng ở Cửa hàng' : '', xu: 0, col: hidden ? '#f59e0b' : a.plate ? '#a855f7' : '#1cb0f6', confetti: hidden ? 90 : 0 }), 0);
  }

  /* Lên cấp: toàn màn hình */
  function levelUp(lv) {
    const l = layer(), box = $new('div', 'fxlv', '<div class="fxlv__card"><div class="fxlv__ring" aria-hidden="true"></div><p class="fxlv__k">LÊN CẤP!</p><p class="fxlv__n">' + lv + '</p><p class="fxlv__s">Bạn đã đạt cấp ' + lv + '. Tiếp tục nào!</p></div>');
    box.setAttribute('role', 'alert'); box.tabIndex = 0;
    l.appendChild(box); confetti(140, 50, 45);
    const done = () => { if (!box.parentNode) return; box.classList.add('is-out'); window.setTimeout(() => box.remove(), 350); };
    box.addEventListener('click', done); window.setTimeout(done, 3600);
  }

  /* +N XP bay lên */
  function xp(n) {
    if (!(n > 0)) return;
    const e = $new('div', 'fxxp', '+' + n + ' XP ⭐'); layer().appendChild(e); window.setTimeout(() => e.remove(), 1700);
  }
  function floatAt(text, x, y) {
    const e = $new('div', 'fxxp fxxp--at', esc(text)); e.style.left = x + 'px'; e.style.top = y + 'px'; layer().appendChild(e); window.setTimeout(() => e.remove(), 1500);
  }

  /* Đồng xu rơi: 5–10 phút một lần; hiếm khi có tia chớp rơi rất nhanh (thành tích ẩn) */
  let timer = null;
  const wait = () => (5 + Math.random() * 5) * 60000;
  function schedule(ms) { if (timer) window.clearTimeout(timer); timer = window.setTimeout(tick, ms == null ? wait() : ms); }
  function tick() {
    if (document.visibilityState !== 'visible') { schedule(30000); return; }
    spawn(Math.random() < 0.12); schedule();
  }
  function spawn(rare) {
    const b = $new('button', 'fxdrop ' + (rare ? 'fxdrop--bolt' : 'fxdrop--coin'), rare ? '⚡' : '🪙');
    b.type = 'button'; b.setAttribute('aria-label', rare ? 'Tia chớp rơi nhanh, bấm để bắt' : 'Đồng xu rơi, bấm để nhặt 10 xu');
    b.style.left = (6 + Math.random() * 84) + 'vw';
    if (reduce) b.style.top = (20 + Math.random() * 40) + 'vh';
    layer().appendChild(b);
    const life = rare ? 2400 : (reduce ? 12000 : 9500);
    const gone = window.setTimeout(() => b.remove(), life);
    b.addEventListener('click', (e) => {
      window.clearTimeout(gone); const r = b.getBoundingClientRect(); b.remove();
      if (rare) { if (window.Coins) window.Coins.unlockHidden('storm'); }
      else { if (window.Coins) window.Coins.addBonus(10); floatAt('+10 xu 🪙', r.left, r.top); confetti(18, (r.left + r.width / 2) / window.innerWidth * 100, (r.top / window.innerHeight) * 100); }
      e.stopPropagation();
    });
  }
  /* Thành tựu nhỏ kiểu game kinh dị sinh tồn: bảng tối đập vào, rung màn hình, chữ giật nhiễu */
  function thud() {
    try {
      if (window.localStorage.getItem('sgk.sound') === '0') return;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const c = new AC(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.28);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.35 * (window.Prefs ? window.Prefs.vol() / 0.7 : 1)), t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.36); window.setTimeout(() => c.close(), 600);
    } catch (e) { /* bỏ qua */ }
  }
  function mini(m) {
    const l = layer(), el = $new('div', 'fxmn', '<div class="fxmn__tag">ACHIEVEMENT UNLOCKED</div><div class="fxmn__row"><span class="fxmn__ic" aria-hidden="true">' + esc(m.ico) + '</span><span class="fxmn__t"><b data-t="' + esc(m.en) + '">' + esc(m.en) + '</b><small>' + esc(m.vi) + ' · ' + esc(m.hint) + (m.xu ? ' · +' + m.xu + ' xu' : '') + '</small></span></div><i class="fxmn__bar" aria-hidden="true"></i>');
    el.setAttribute('role', 'status'); el.tabIndex = 0; if (m.col) el.style.setProperty('--tc', m.col);
    if (!reduce) { const f = $new('div', 'fxmn__flash'); if (m.col) f.style.setProperty('--tc', m.col); l.appendChild(f); window.setTimeout(() => f.remove(), 700); document.body.classList.add('fx-shake'); window.setTimeout(() => document.body.classList.remove('fx-shake'), 420); }
    l.appendChild(el); thud(); if (m.confetti && !reduce) confetti(m.confetti, window.innerWidth - 160, 120);
    const done = () => { if (!el.parentNode) return; el.classList.add('is-out'); window.setTimeout(() => el.remove(), 380); };
    el.addEventListener('click', done); window.setTimeout(done, 4300);
  }
  /* Gợn sóng + bàn tay chạm khi bấm nút (chuột/cảm ứng) */
  document.addEventListener('pointerdown', (e) => {
    if (reduce || e.button > 0) return;
    const t = e.target.closest && e.target.closest('.btn, .opt, .ac, .rkpg__t, .shp__tabs a'); if (!t || t.disabled) return;
    const r = t.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, s = document.createElement('span');
    s.className = 'rip'; s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    t.appendChild(s); window.setTimeout(() => s.remove(), 600);
    if (e.pointerType === 'touch' || e.pointerType === 'mouse') { const h = document.createElement('span'); h.className = 'hand'; h.setAttribute('aria-hidden', 'true'); h.textContent = '👆'; h.style.left = e.clientX + 'px'; h.style.top = e.clientY + 'px'; document.body.appendChild(h); window.setTimeout(() => h.remove(), 520); }
  }, true);
  schedule();
  window.Fx = { mini: mini, confetti: confetti, popup: popup, achievement: achievement, levelUp: levelUp, xp: xp, spawn: spawn, floatAt: floatAt, schedule: schedule };
})();

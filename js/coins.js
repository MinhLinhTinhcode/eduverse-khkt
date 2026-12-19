/* ==========================================================================
   XU THƯỞNG VÀ CỬA HÀNG
   --------------------------------------------------------------------------
   Xu được TÍNH RA từ tiến độ sẵn có (không cộng dồn rời rạc), nên không bao giờ
   bị tính hai lần và đồng bộ đám mây vẫn đúng:

     xu kiếm được = XP / 2          (làm đúng, hoàn thành bài, nhiệm vụ ngày)
                  + 3 xu mỗi ngày có học
                  + 20 xu mỗi huy hiệu
                  + thưởng mốc chuỗi ngày (3 / 7 / 14 / 30 ngày liên tiếp)
     số dư = xu kiếm được − giá các món đã mua

   Chỉ danh sách món đã mua và số xu đã báo được lưu ở khoá "sgk.coins"
   (tự đồng bộ đám mây cùng các khoá sgk.* khác).
   ========================================================================== */
(function () {
  'use strict';
  const KEY = 'sgk.coins';
  const ls = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  if (!ls) return;
  const rd = (k, d) => { try { const v = JSON.parse(ls.getItem(k)); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } };

  /* ---------- Cửa hàng ---------- */
  const AV = [['🐧', 'Cánh cụt', 30], ['🦋', 'Bướm', 30], ['🐢', 'Rùa', 30], ['🦁', 'Sư tử', 60], ['🌈', 'Cầu vồng', 60], ['🔥', 'Lửa', 60], ['🎯', 'Mục tiêu', 80], ['🧠', 'Bộ não', 80], ['🪐', 'Hành tinh', 100], ['🐉', 'Rồng', 120], ['👑', 'Vương miện', 150], ['🏆', 'Cúp vàng', 200]];
  const HU = [['#0ea5e9', 'Xanh đại dương', 40], ['#84cc16', 'Xanh chanh', 40], ['#f43f5e', 'Hồng đào', 40], ['#6366f1', 'Chàm', 60], ['#0f172a', 'Đêm', 80], ['#eab308', 'Vàng nắng', 80]];
  const ITEMS = AV.map((a) => ({ id: 'av:' + a[0], kind: 'avatar', val: a[0], vi: a[1], price: a[2] }))
    .concat(HU.map((h, i) => ({ id: 'hue:' + (6 + i), kind: 'hue', val: 6 + i, color: h[0], vi: h[1], price: h[2] })));

  /* ---------- Thành tích (mở khoá bằng thành tích, không mua được) ---------- */
  const SPECIAL = [['linear-gradient(135deg,#111 50%,#fff 50%)', 'Đen – Trắng'], ['linear-gradient(135deg,#0b0b0f,#7c3aed)', 'Đen – Tím'], ['repeating-conic-gradient(#111 0 25%,#fff 0 50%) 0 0/14px 14px', 'Ca-rô'],
    ['linear-gradient(135deg,#ff4b4b,#ff9600,#eab308,#58cc02,#1cb0f6,#ce82ff)', 'Cầu vồng'], ['linear-gradient(135deg,#fde68a,#eab308,#b45309)', 'Vàng kim'], ['linear-gradient(135deg,#14b8a6,#6366f1,#ec4899)', 'Cực quang']];
  const bookOf = (slug) => {
    const D = window.TEXTBOOK, P = window.Practice, g = D && D.grades.find((x) => x.slug === slug); if (!g || !P) return [0, 999];
    const ls = (g.topics || []).reduce((a, t) => a.concat(t.lessons), []).filter((l) => l.content && D.lessons[l.content]);
    return [ls.filter((l) => { const b = P.best(l.content); return !!(b && b['cuoi-tiet']); }).length, ls.length || 999];
  };
  const ACH = [
    { id: 'tin9', ico: '💻', vi: 'Thạc sĩ Tin học', hint: 'Hoàn thành toàn bộ sách Tin học 9', av: ['🤖', 'Rô-bốt'], hue: 12, prog: () => bookOf('lop-9') },
    { id: 'run50', ico: '🎯', vi: 'Bách phát bách trúng', hint: 'Trả lời đúng liên tiếp 50 câu', av: ['🧙', 'Pháp sư'], hue: 13, prog: () => [Math.min(st().best, 50), 50] },
    { id: 'toan9', ico: '📐', vi: 'Nhà toán học', hint: 'Hoàn thành toàn bộ sách Toán 9', av: ['🧮', 'Bàn tính'], hue: 14, prog: () => bookOf('toan-9') },
    { id: 'str30', ico: '🔥', vi: 'Lửa không tắt', hint: 'Học liên tiếp 30 ngày', av: ['🦅', 'Đại bàng'], hue: 15, prog: () => [Math.min(breakdown().streak, 30), 30] },
    { id: 'bdg20', ico: '🏅', vi: 'Nhà sưu tập', hint: 'Mở 20 huy hiệu', av: ['💎', 'Kim cương'], hue: 16, prog: () => [Math.min(breakdown().nBadges, 20), 20] },
    { id: 'khtn9', ico: '🔬', vi: 'Nhà khoa học', hint: 'Hoàn thành toàn bộ sách KHTN 9', av: ['🧬', 'ADN'], hue: 17, prog: () => bookOf('khtn-9') },
    { id: 'xp5k', ico: '⭐', vi: 'Ngôi sao sáng', hint: 'Đạt 5000 XP', av: ['🛸', 'Đĩa bay'], hue: null, prog: () => [Math.min(breakdown().rawXp, 5000), 5000] }
  ];
  ACH.forEach((a) => {
    ITEMS.push({ id: 'av:' + a.av[0], kind: 'avatar', val: a.av[0], vi: a.av[1], price: 0, ach: a.id });
    if (a.hue != null) ITEMS.push({ id: 'hue:' + a.hue, kind: 'hue', val: a.hue, color: SPECIAL[a.hue - 12][0], vi: SPECIAL[a.hue - 12][1], price: 0, ach: a.id });
  });
  const BYID = {}; ITEMS.forEach((i) => { BYID[i.id] = i; });

  /* ---------- Tính xu ---------- */
  const longest = (days) => {
    const s = Array.from(new Set((days || []).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))).sort();
    let best = 0, run = 0, prev = null;
    s.forEach((d) => { const t = Date.parse(d + 'T00:00:00Z'); run = prev != null && t - prev === 864e5 ? run + 1 : 1; prev = t; if (run > best) best = run; });
    return best;
  };
  const MILE = [[3, 15], [7, 40], [14, 80], [30, 200]];
  function breakdown() {
    const p = rd('sgk.prog', {}), b = rd('sgk.badges', {});
    const xp = Math.max(0, p.xp | 0), days = Array.isArray(p.days) ? new Set(p.days).size : 0, badges = Object.keys(b).length, st = longest(p.days);
    const mile = MILE.filter((m) => st >= m[0]).reduce((a, m) => a + m[1], 0);
    return { xp: Math.floor(xp / 2), days: days * 3, badges: badges * 20, mile: mile, streak: st, nDays: days, nBadges: badges, rawXp: xp };
  }
  const st = () => { const s = rd(KEY, {}); return { own: Array.isArray(s.own) ? s.own.filter((i) => BYID[i] && !BYID[i].ach) : [], seen: s.seen | 0, ach: Array.isArray(s.ach) ? s.ach : [], run: s.run | 0, best: s.best | 0 }; };
  const save = (s) => { try { ls.setItem(KEY, JSON.stringify({ own: s.own, seen: s.seen, ach: s.ach, run: s.run, best: s.best })); } catch (e) { /* bỏ qua */ } };
  const earned = () => { const x = breakdown(); return x.xp + x.days + x.badges + x.mile; };
  const spent = (s) => s.own.reduce((a, i) => a + (BYID[i] ? BYID[i].price : 0), 0);
  const balance = () => Math.max(0, earned() - spent(st()));
  const achDone = (a) => { const p = a.prog(); return p[0] >= p[1]; };
  const owns = (id) => { const it = BYID[id], s = st(); if (!it) return false; return it.ach ? s.ach.indexOf(it.ach) >= 0 : s.own.indexOf(id) >= 0; };
  const hintOf = (id) => { const it = BYID[id], a = it && it.ach && ACH.find((x) => x.id === it.ach); return a ? a.hint : ''; };

  function toast(msg) {
    const box = document.getElementById('toast'); if (!box) return;
    box.textContent = msg; box.classList.add('is-show'); window.setTimeout(() => box.classList.remove('is-show'), 3200);
  }
  /* Báo "+N xu" khi có tiến triển mới (số đã báo lưu ở seen) */
  function checkAch() {
    const s = st(), got = [];
    ACH.forEach((a) => { if (s.ach.indexOf(a.id) < 0 && achDone(a)) { s.ach.push(a.id); got.push(a); } });
    if (got.length) { save(s); got.forEach((a, i) => window.setTimeout(() => toast('🏆 Thành tích: ' + a.vi + '! Đã mở ảnh “' + a.av[1] + '”' + (a.hue != null ? ' và màu “' + SPECIAL[a.hue - 12][1] + '”' : '') + '. Xem ở Cửa hàng.'), 3400 * (i + 1))); }
  }
  function notify() {
    checkAch();
    const s = st(), e = earned();
    if (!ls.getItem(KEY)) { s.seen = e; save(s); return; }   // lần đầu trên tài khoản này: lấy mốc, không báo cả núi xu cũ
    if (e > s.seen) { const d = e - s.seen; s.seen = e; save(s); toast('🪙 +' + d + ' xu · số dư ' + balance()); refresh(); }
    else if (e < s.seen) { s.seen = e; save(s); }
  }
  function refresh() { document.querySelectorAll('[data-coin-bal]').forEach((el) => { el.textContent = balance(); }); }

  function buy(id) {
    const it = BYID[id]; if (!it) return { ok: false, error: 'Không có món này.' };
    if (it.ach) return { ok: false, error: 'Món này mở bằng thành tích: ' + hintOf(id) + '.' };
    const s = st(); if (s.own.indexOf(id) >= 0) return { ok: false, error: 'Bạn đã có món này rồi.' };
    if (balance() < it.price) return { ok: false, error: 'Chưa đủ xu: cần ' + it.price + ', bạn có ' + balance() + '.' };
    s.own.push(id); save(s); refresh(); return { ok: true, item: it };
  }

  /* Chuỗi câu đúng liên tiếp: mọi câu trả lời đều đi qua sự kiện sgk:srs (ok = đúng/sai) */
  document.addEventListener('sgk:srs', (e) => {
    const ok = !!(e.detail && e.detail.ok), s = st();
    s.run = ok ? s.run + 1 : 0; if (s.run > s.best) s.best = s.run;
    save(s); window.setTimeout(notify, 80);
  });
  document.addEventListener('sgk:progress', () => window.setTimeout(notify, 60));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') notify(); });
  window.addEventListener('hashchange', () => window.setTimeout(notify, 200));
  window.setInterval(notify, 5000);
  window.setTimeout(notify, 300);

  window.Coins = { items: ITEMS, ach: ACH, special: SPECIAL, hint: hintOf, run: () => { const s = st(); return { run: s.run, best: s.best }; }, achDone: achDone, achGot: () => st().ach, balance: balance, earned: earned, breakdown: breakdown, owns: owns, buy: buy, own: () => st().own, rules: MILE, notify: notify };
})();

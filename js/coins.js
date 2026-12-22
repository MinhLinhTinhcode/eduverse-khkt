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
  const FREE_AV = ['😀', '🦊', '🐼'], FREE_HUE = [0, 1];
  const OLD_AV = [['😎', 'Ngầu', 20], ['🤓', 'Mọt sách', 20], ['🐯', 'Hổ', 20], ['🐸', 'Ếch', 20], ['🦉', 'Cú', 20], ['🐙', 'Bạch tuộc', 20], ['🚀', 'Tên lửa', 30], ['⚡', 'Tia chớp', 30], ['🌟', 'Ngôi sao', 30], ['🎮', 'Tay cầm', 30], ['📚', 'Sách', 30], ['🔬', 'Kính hiển vi', 30]];
  const OLD_HU = [['#ff9600', 'Cam', 20], ['#ce82ff', 'Tím', 20], ['#ff4b4b', 'Đỏ', 20], ['#14b8a6', 'Ngọc', 20]];
  const AV = [['🐧', 'Cánh cụt', 30], ['🦋', 'Bướm', 30], ['🐢', 'Rùa', 30], ['🦁', 'Sư tử', 60], ['🌈', 'Cầu vồng', 60], ['🔥', 'Lửa', 60], ['🎯', 'Mục tiêu', 80], ['🧠', 'Bộ não', 80]];
  const HU = [['#0ea5e9', 'Xanh đại dương', 40], ['#84cc16', 'Xanh chanh', 40], ['#f43f5e', 'Hồng đào', 40], ['#6366f1', 'Chàm', 60], ['#0f172a', 'Đêm', 80], ['#eab308', 'Vàng nắng', 80]];
  const ITEMS = OLD_AV.concat(AV).map((a) => ({ id: 'av:' + a[0], kind: 'avatar', val: a[0], vi: a[1], price: a[2] }))
    .concat(OLD_HU.map((h, i) => ({ id: 'hue:' + (2 + i), kind: 'hue', val: 2 + i, color: h[0], vi: h[1], price: h[2] })))
    .concat(HU.map((h, i) => ({ id: 'hue:' + (6 + i), kind: 'hue', val: 6 + i, color: h[0], vi: h[1], price: h[2] })));
  /* ---------- Thanh tên (như khung tên trong Discord): màu + hoạ tiết + hiệu ứng ---------- */
  const PL = [
    ['sakura', 'Hoa anh đào', 180, '🌸'], ['ocean', 'Đại dương', 150, '🌊'], ['forest', 'Rừng xanh', 150, '🍃'], ['sunset', 'Hoàng hôn', 210, '🌅'],
    ['stars', 'Đêm sao', 240, '✨'], ['flame', 'Ngọn lửa', 300, '🔥'], ['neon', 'Neon', 360, '💠']
  ];
  /* ---------- Viền ảnh đại diện (không có viền mặc định, phải mua) ---------- */
  const FR = [['gold', 'Vòng vàng', 160], ['mint', 'Bạc hà', 160], ['rose', 'Hồng phấn', 180], ['royal', 'Hoàng gia', 240], ['ice', 'Băng giá', 280], ['fire', 'Lửa cháy', 340], ['neonf', 'Neon đôi', 380], ['spin', 'Cầu vồng xoay', 450]];
  FR.forEach((f) => ITEMS.push({ id: 'frame:' + f[0], kind: 'frame', val: f[0], vi: f[1], price: f[2] }));
  PL.forEach((p) => ITEMS.push({ id: 'plate:' + p[0], kind: 'plate', val: p[0], vi: p[1], price: p[2], ico: p[3] }));

  /* ---------- Thành tích (mở khoá bằng thành tích, không mua được) ---------- */
  const SPECIAL = [['linear-gradient(135deg,#111 50%,#fff 50%)', 'Đen – Trắng'], ['linear-gradient(135deg,#0b0b0f,#7c3aed)', 'Đen – Tím'], ['repeating-conic-gradient(#111 0 25%,#fff 0 50%) 0 0/14px 14px', 'Ca-rô'],
    ['linear-gradient(135deg,#ff4b4b,#ff9600,#eab308,#58cc02,#1cb0f6,#ce82ff)', 'Cầu vồng'], ['linear-gradient(135deg,#fde68a,#eab308,#b45309)', 'Vàng kim'], ['linear-gradient(135deg,#14b8a6,#6366f1,#ec4899)', 'Cực quang']];
  const bookOf = (slug) => {
    const D = window.TEXTBOOK, P = window.Practice, g = D && D.grades.find((x) => x.slug === slug); if (!g || !P) return [0, 999];
    const ls = (g.topics || []).reduce((a, t) => a.concat(t.lessons), []).filter((l) => l.content && D.lessons[l.content]);
    return [ls.filter((l) => { const b = P.best(l.content); return !!(b && b['cuoi-tiet']); }).length, ls.length || 999];
  };
  const firstLesson = () => { const D = window.TEXTBOOK, P = window.Practice; if (!D || !P) return [0, 1]; return [Object.keys(D.lessons || {}).some((k) => { const b = P.best(k); return !!(b && b['cuoi-tiet']); }) ? 1 : 0, 1]; };
  const sNum = (f) => { try { return f() | 0; } catch (e) { return 0; } };
  const ACH = [
    { id: 'str14', ico: '🐲', vi: 'Dragon Breath', hint: 'Rồng lửa · Học liên tiếp 14 ngày', av: ['🐉', 'Rồng'], hue: null, plate: null, prog: () => [Math.min(breakdown().streak, 14), 14] },
    { id: 'lv10', ico: '👑', vi: 'The King', hint: 'Vương giả · Đạt cấp 10 (900 XP)', av: ['👑', 'Vương miện'], hue: null, plate: null, prog: () => [Math.min(breakdown().rawXp, 900), 900] },
    { id: 'days30', ico: '🏆', vi: 'Grindset', hint: 'Chăm chỉ · Học đủ 30 ngày (không cần liên tiếp)', av: ['🏆', 'Cúp vàng'], hue: null, plate: null, frame: ['rkgold', 'Hạng Vàng'], prog: () => [Math.min(breakdown().nDays, 30), 30] },
    { id: 'rev500', ico: '🔭', vi: 'Star Gazer', hint: 'Nhà thiên văn · Trả lời 500 lượt thuật ngữ', av: ['🪐', 'Hành tinh'], hue: null, plate: null, prog: () => [Math.min(sNum(() => window.SRS.totals().reviews), 500), 500] },
    { id: 'perf10', ico: '💯', vi: 'Flawless', hint: 'Hoàn hảo · Đạt điểm tối đa 10 bài', av: ['🦄', 'Kì lân'], hue: null, plate: null, prog: () => [Math.min(sNum(() => window.Practice.stats().perfect), 10), 10] },
    { id: 'first', ico: '👣', vi: 'Tutorial Complete', hint: 'Bước đầu tiên · Hoàn thành bài học đầu tiên', av: ['👟', 'Giày chạy'], hue: null, plate: null, prog: firstLesson },
    { id: 'tin9', ico: '💻', vi: 'Hello, World', hint: 'Thạc sĩ Tin học · Hoàn thành toàn bộ sách Tin học 9', av: ['🤖', 'Rô-bốt'], hue: 12, plate: ['mono', 'Đen – Trắng'], prog: () => bookOf('lop-9') },
    { id: 'run50', ico: '🎯', vi: 'Aimbot (Legit)', hint: 'Bách phát bách trúng · Trả lời đúng liên tiếp 50 câu', av: ['🧙', 'Pháp sư'], hue: 13, plate: ['galaxy', 'Dải ngân hà'], frame: ['rkplat', 'Hạng Bạch kim'], prog: () => [Math.min(st().best, 50), 50] },
    { id: 'toan9', ico: '📐', vi: 'Big Math Energy', hint: 'Nhà toán học · Hoàn thành toàn bộ sách Toán 9', av: ['🧮', 'Bàn tính'], hue: 14, plate: ['checker', 'Ca-rô chuyển động'], prog: () => bookOf('toan-9') },
    { id: 'str30', ico: '🔥', vi: 'Eternal Flame', hint: 'Lửa không tắt · Học liên tiếp 30 ngày', av: ['🦅', 'Đại bàng'], hue: 15, plate: ['rainbow', 'Cầu vồng chảy'], prog: () => [Math.min(breakdown().streak, 30), 30] },
    { id: 'bdg20', ico: '🏅', vi: 'Loot Goblin', hint: 'Nhà sưu tập · Mở 20 huy hiệu', av: ['💎', 'Kim cương'], hue: 16, plate: ['gold', 'Vàng kim lấp lánh'], prog: () => [Math.min(breakdown().nBadges, 20), 20] },
    { id: 'khtn9', ico: '🔬', vi: 'Mad Scientist', hint: 'Nhà khoa học · Hoàn thành toàn bộ sách KHTN 9', av: ['🧬', 'ADN'], hue: 17, plate: ['aurora', 'Cực quang'], prog: () => bookOf('khtn-9') },
    { id: 'storm', ico: '⚡', vi: 'Speedrunner', hint: 'Thành tích ẩn', secret: 'Tia chớp · Bắt được thứ gì đó rơi cực nhanh', hidden: true, av: ['🌠', 'Sao băng'], hue: null, plate: ['storm', 'Bão sét'], frame: ['rklegend', 'Hạng Huyền thoại'], prog: () => [st().ach.indexOf('storm') >= 0 ? 1 : 0, 1] },
    { id: 'owl', ico: '🌙', vi: '3AM Grind', hint: 'Thành tích ẩn', secret: 'Cú đêm · Trả lời đúng một câu trong khoảng 0–4 giờ sáng', hidden: true, av: ['🌙', 'Trăng khuyết'], hue: null, plate: ['midnight', 'Nửa đêm'], prog: () => [st().ach.indexOf('owl') >= 0 ? 1 : 0, 1] },
    { id: 'plot', ico: '🌀', vi: 'Plot Twist', hint: 'Thành tích ẩn', secret: 'Cú lật kèo · Sai liên tiếp 3 câu rồi đúng câu tiếp theo', hidden: true, av: ['🃏', 'Joker'], hue: null, plate: ['glitch', 'Nhiễu sóng'], prog: () => [st().ach.indexOf('plot') >= 0 ? 1 : 0, 1] },
    { id: 'cheat', ico: '🎮', vi: 'Cheat Code', hint: 'Thành tích ẩn', secret: 'Mã bí mật · Gõ ↑↑↓↓←→←→BA hoặc chạm logo 7 lần liên tiếp', hidden: true, av: ['👾', 'Quái vật pixel'], hue: null, plate: ['matrix', 'Mã xanh'], prog: () => [st().ach.indexOf('cheat') >= 0 ? 1 : 0, 1] },
    { id: 'grass', ico: '🌱', vi: 'Touch Grass', hint: 'Thành tích ẩn', secret: 'Hít cỏ · Quay lại học sau ít nhất 7 ngày vắng mặt', hidden: true, av: ['🌱', 'Mầm cỏ'], hue: null, plate: ['meadow', 'Đồng cỏ'], prog: () => [st().ach.indexOf('grass') >= 0 ? 1 : 0, 1] },
    { id: 'flash', ico: '💡', vi: 'Flashbang', hint: 'Thành tích ẩn', secret: 'Chói mắt · Đổi sáng/tối 5 lần trong 6 giây', hidden: true, av: ['🕶️', 'Kính râm'], hue: null, frame: ['rkcyber', 'Vòng điện'], prog: () => [st().ach.indexOf('flash') >= 0 ? 1 : 0, 1] },
    { id: 'marathon', ico: '🏃', vi: 'Marathon', hint: 'Thành tích ẩn', secret: 'Chạy bền · Học tổng cộng 60 phút trong một ngày', hidden: true, av: ['🔥', 'Ngọn lửa bền'], hue: null, frame: ['rkflame', 'Vòng lửa'], prog: () => [st().ach.indexOf('marathon') >= 0 ? 1 : 0, 1] },
    { id: 'smooth', ico: '🎤', vi: 'Smooth Talker', hint: 'Giao tiếp · Làm quiz Giao tiếp trong lớp đúng 8/8 câu', secret: 'Nói như người bản xứ · Quiz Giao tiếp đúng 8/8', av: ['🎤', 'Micro vàng'], hue: null, frame: ['rksakura', 'Hoa anh đào'], prog: () => [st().ach.indexOf('smooth') >= 0 ? 1 : 0, 1] },
    { id: 'polyglot', ico: '🌍', vi: 'Polyglot', hint: 'Giao tiếp · Đánh dấu thuộc 50 câu giao tiếp', secret: 'Đa ngôn ngữ · Thuộc 50 câu giao tiếp', av: ['🌍', 'Vòng quanh thế giới'], hue: null, frame: ['rkroyal', 'Vương miện'], prog: () => { let n = 0; try { n = Object.keys((JSON.parse(ls.getItem('sgk.talk') || '{}').k) || {}).length; } catch (x) { /* bỏ qua */ } return [Math.min(50, n), 50]; } },
    { id: 'xp5k', ico: '⭐', vi: 'Main Character', hint: 'Ngôi sao sáng · Đạt 5000 XP', av: ['🛸', 'Đĩa bay'], hue: null, plate: ['comet', 'Sao chổi'], frame: ['rkdiamond', 'Hạng Kim cương'], prog: () => [Math.min(breakdown().rawXp, 5000), 5000] }
  ];
  /* Thành tựu nhỏ: tên tiếng Anh kiểu meme, giải thích bằng tiếng Việt */
  const MINI = [
    { id: 'cook3', ico: '🍳', en: 'LET HIM COOK', vi: 'Để cậu ấy nấu', hint: 'Đúng liên tiếp 3 câu', run: 3, xu: 5, frame: ['rkbronze', 'Hạng Đồng'] },
    { id: 'sigma10', ico: '🗿', en: 'SIGMA BRAIN', vi: 'Não Sigma', hint: 'Đúng liên tiếp 10 câu', run: 10, xu: 20, frame: ['rksilver', 'Hạng Bạc'] }
  ];
  ACH.forEach((a) => {
    ITEMS.push({ id: 'av:' + a.av[0], kind: 'avatar', val: a.av[0], vi: a.av[1], price: 0, ach: a.id });
    if (a.plate) ITEMS.push({ id: 'plate:' + a.plate[0], kind: 'plate', val: a.plate[0], vi: a.plate[1], price: 0, ach: a.id });
    if (a.frame) ITEMS.push({ id: 'frame:' + a.frame[0], kind: 'frame', val: a.frame[0], vi: a.frame[1], price: 0, ach: a.id });
    if (a.hue != null) ITEMS.push({ id: 'hue:' + a.hue, kind: 'hue', val: a.hue, color: SPECIAL[a.hue - 12][0], vi: SPECIAL[a.hue - 12][1], price: 0, ach: a.id });
  });
  MINI.forEach((m) => { if (m.frame) ITEMS.push({ id: 'frame:' + m.frame[0], kind: 'frame', val: m.frame[0], vi: m.frame[1], price: 0, ach: m.id }); });
  const BYID = {}; ITEMS.forEach((i) => { BYID[i.id] = i; });


  /* ---------- Hàng tên (dùng cho bảng xếp hạng và cửa hàng) ---------- */
  const HUE_CSS = ['#1cb0f6', '#58cc02', '#ff9600', '#ce82ff', '#ff4b4b', '#14b8a6', '#0ea5e9', '#84cc16', '#f43f5e', '#6366f1', '#0f172a', '#eab308'].concat(SPECIAL.map((x) => x[0]));
  const escH = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  function row(u, o) {
    o = o || {};
    const pl = /^[a-z]{2,12}$/.test(u.plate || '') ? u.plate : 'plain', lv = Math.floor((u.xp | 0) / 100) + 1, tag = o.tag || 'li';
    const nick = String(u.nick || u.name || '?'), av = u.avatar || nick.trim().charAt(0).toUpperCase();
    const rank = o.rank == null ? '' : '<span class="plate__n">' + (o.rank < 3 ? ['🥇', '🥈', '🥉'][o.rank] : o.rank + 1) + '</span>';
    return '<' + tag + (/^#\d{1,9}$/.test(u.username || '') ? ' data-user="' + u.username + '"' : '') + ' class="plate pl-' + pl + (o.me ? ' is-me' : '') + (o.big ? ' plate--big' : '') + (o.rank == null ? ' plate--norank' : '') + '">' + rank +
      '<span class="plate__av' + (/^[a-z]{2,12}$/.test(u.frame || '') ? ' fr-' + u.frame : '') + '" style="background:' + (HUE_CSS[u.hue] || '#1f46d0') + '" aria-hidden="true">' + escH(av) + '</span>' +
      '<span class="plate__nm"><b>' + escH(nick) + '</b><i class="plate__tag">Cấp ' + lv + '</i></span>' +
      '<span class="plate__xp">' + (o.xpText != null ? o.xpText : (u.xp | 0) + ' XP') + '</span></' + tag + '>';
  }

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
    const xp = Math.max(0, p.xp | 0), days = Array.isArray(p.days) ? new Set(p.days).size : 0, badges = Object.keys(b).length, strk = longest(p.days);
    const mile = MILE.filter((m) => strk >= m[0]).reduce((a, m) => a + m[1], 0);
    return { xp: Math.floor(xp / 2), days: days * 3, badges: badges * 20, mile: mile, bonus: st().bonus, streak: strk, nDays: days, nBadges: badges, rawXp: xp };
  }
  const st = () => { const s = rd(KEY, {}); return { own: Array.isArray(s.own) ? s.own.filter((i) => BYID[i] && !BYID[i].ach) : [], seen: s.seen | 0, gift: Array.isArray(s.gift) ? s.gift : [], ach: Array.isArray(s.ach) ? s.ach : [], run: s.run | 0, best: s.best | 0, bonus: s.bonus | 0, lv: s.lv | 0, mini: Array.isArray(s.mini) ? s.mini : [] }; };
  const save = (s) => { try { ls.setItem(KEY, JSON.stringify({ own: s.own, seen: s.seen, gift: s.gift, ach: s.ach, run: s.run, best: s.best, bonus: s.bonus, lv: s.lv, mini: s.mini })); } catch (e) { /* bỏ qua */ } };
  const earned = () => { const x = breakdown(); return x.xp + x.days + x.badges + x.mile + x.bonus; };
  const spent = (s) => s.own.reduce((a, i) => a + (BYID[i] && s.gift.indexOf(i) < 0 ? BYID[i].price : 0), 0);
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
    if (got.length && window.Fx) { save(s); got.forEach((a) => window.Fx.achievement(a, false)); }
    else if (got.length) { save(s); got.forEach((a, i) => window.setTimeout(() => toast('🏆 Thành tích: ' + a.vi + '! Đã mở ảnh “' + a.av[1] + '”' + (a.hue != null ? ', màu “' + SPECIAL[a.hue - 12][1] + '”' : '') + ' và thanh tên “' + a.plate[1] + '”' + '. Xem ở Cửa hàng.'), 3400 * (i + 1))); }
  }
  function grandfather() {
    try {
      const u = window.Auth && window.Auth.user && window.Auth.user(); if (!u) return;
      const s = st(); let ch = false;
      [['av:' + u.avatar, FREE_AV.indexOf(u.avatar) >= 0 || !u.avatar], ['hue:' + u.hue, FREE_HUE.indexOf(u.hue) >= 0 || typeof u.hue !== 'number']].forEach((x) => {
        const it = BYID[x[0]]; if (it && !it.ach && !x[1] && s.own.indexOf(it.id) < 0) { s.own.push(it.id); s.gift.push(it.id); ch = true; }
      });
      if (ch) save(s);
    } catch (e) { /* bỏ qua */ }
  }
  function unlockHidden(id) {
    const a = ACH.find((x) => x.id === id), s = st(); if (!a || s.ach.indexOf(id) >= 0) { if (a && id === 'storm' && window.Fx) window.Fx.popup({ kind: 'info', icon: '⚡', title: 'Bạn đã bắt được tia chớp rồi!', sub: 'Phần thưởng đã ở trong Cửa hàng.' }); return false; }
    s.ach.push(id); save(s);
    if (window.Fx) window.Fx.achievement(a, true); else toast('🏆 Thành tích ẩn: ' + a.vi);
    return true;
  }
  function addBonus(n) {
    const s = st(); s.bonus += n; s.seen += n; save(s); refresh();
    toast('🪙 +' + n + ' xu · số dư ' + balance());
  }
  let xpMem = null, lvLock = false;
  function levelCheck() {
    const s = st(), lv = Math.floor(breakdown().rawXp / 100) + 1;
    if (!s.lv) { s.lv = lv; save(s); return; }
    if (lv > s.lv) { s.lv = lv; save(s); if (window.Fx) window.Fx.levelUp(lv); }
  }
  function xpFloat() {
    const x = breakdown().rawXp;
    if (xpMem == null) { xpMem = x; return; }
    if (x > xpMem && window.Fx) window.Fx.xp(x - xpMem);
    xpMem = x;
  }
  function notify() {
    levelCheck();
    grandfather(); checkAch();
    const s = st(), e = earned();
    if (!ls.getItem(KEY)) { s.seen = e; s.lv = Math.floor(breakdown().rawXp / 100) + 1; save(s); return; }   // lần đầu trên tài khoản này: lấy mốc, không báo cả núi xu cũ
    if (e > s.seen) { const d = e - s.seen; s.seen = e; save(s); toast('🪙 +' + d + ' xu · số dư ' + balance()); refresh(); }
    else if (e < s.seen) { s.seen = e; save(s); }
  }
  /* Thanh kinh nghiệm ở trang chủ: chạy đầy rồi quay về 0 khi lên cấp */
  let xbBusy = false;
  function xpBar() {
    const bar = document.querySelector('[data-xpb]'); if (!bar || xbBusy) return;
    const x = breakdown().rawXp, lv = Math.floor(x / 100) + 1, pc = x % 100, old = Number(bar.dataset.lv) || lv;
    const fill = bar.querySelector('.xpb__t i'), L = bar.querySelector('.xpb__l b'), R = bar.querySelector('.xpb__r b');
    const set = () => { fill.style.width = pc + '%'; L.textContent = lv; R.textContent = pc; bar.dataset.lv = lv; };
    if (lv > old) {
      xbBusy = true; fill.style.width = '100%'; bar.classList.add('is-up');
      window.setTimeout(() => { fill.style.transition = 'none'; fill.style.width = '0%'; void fill.offsetWidth; fill.style.transition = ''; set(); bar.classList.remove('is-up'); xbBusy = false; }, 900);
    } else set();
  }
  function refresh() { document.querySelectorAll('[data-coin-bal]').forEach((el) => { el.textContent = balance(); }); }

  function buy(id) {
    const it = BYID[id]; if (!it) return { ok: false, error: 'Không có món này.' };
    if (it.ach) return { ok: false, error: 'Món này mở bằng thành tích: ' + hintOf(id) + '.' };
    const s = st(); if (s.own.indexOf(id) >= 0) return { ok: false, error: 'Bạn đã có món này rồi.' };
    if (balance() < it.price) return { ok: false, error: 'Chưa đủ xu: cần ' + it.price + ', bạn có ' + balance() + '.' };
    s.own.push(id); save(s); refresh(); return { ok: true, item: it };
  }

  let missRun = 0;
  /* Cheat Code: gõ ↑↑↓↓←→←→BA hoặc chạm logo 7 lần trong 4 giây */
  const KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let kp = 0;
  document.addEventListener('keydown', (e) => { const k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key; kp = k === KON[kp] ? kp + 1 : (k === KON[0] ? 1 : 0); if (kp === KON.length) { kp = 0; unlockHidden('cheat'); } });
  let taps = [];
  document.addEventListener('click', (e) => { if (!(e.target.closest && e.target.closest('.brand'))) return; const t = Date.now(); taps = taps.filter((x) => t - x < 4000); taps.push(t); if (taps.length >= 7) { taps = []; e.preventDefault(); unlockHidden('cheat'); } });
  /* Flashbang: đổi sáng/tối 5 lần trong 6 giây */
  let flips = [];
  document.addEventListener('click', (e) => { if (!(e.target.closest && e.target.closest('[data-theme-toggle]'))) return; const t = Date.now(); flips = flips.filter((x) => t - x < 6000); flips.push(t); if (flips.length >= 5) { flips = []; window.setTimeout(() => unlockHidden('flash'), 400); } });
  /* Marathon: học tổng cộng 60 phút trong một ngày (chỉ tính lúc tab đang mở và có thao tác) */
  let lastAct = Date.now();
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((ev) => document.addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true }));
  window.setInterval(() => {
    try {
      if (document.visibilityState !== 'visible' || Date.now() - lastAct > 60000) return;
      const day = new Date().toISOString().slice(0, 10); let o = {}; try { o = JSON.parse(ls.getItem('sgk.mar') || '{}'); } catch (x) { o = {}; }
      if (o.d !== day) o = { d: day, s: 0 };
      o.s += 30; ls.setItem('sgk.mar', JSON.stringify(o));
      if (o.s >= 3600) unlockHidden('marathon');
    } catch (x) { /* bỏ qua */ }
  }, 30000);
  /* Touch Grass: quay lại sau ít nhất 7 ngày */
  try { const last = +ls.getItem('sgk.lastvisit') || 0, now = Date.now(); if (last && now - last >= 7 * 864e5) window.setTimeout(() => unlockHidden('grass'), 2500); ls.setItem('sgk.lastvisit', String(now)); } catch (x) { /* bỏ qua */ }
  /* Chuỗi câu đúng liên tiếp: mọi câu trả lời đều đi qua sự kiện sgk:srs (ok = đúng/sai) */
  document.addEventListener('sgk:srs', (e) => {
    const ok = !!(e.detail && e.detail.ok), s = st();
    let twist = false; if (!ok) missRun++; else { twist = missRun >= 3; missRun = 0; }
    s.run = ok ? s.run + 1 : 0; if (s.run > s.best) s.best = s.run;
    const fresh = MINI.filter((m) => s.run >= m.run && s.mini.indexOf(m.id) < 0);
    fresh.forEach((m) => { s.mini.push(m.id); if (s.ach.indexOf(m.id) < 0) s.ach.push(m.id); });
    save(s); window.setTimeout(notify, 80);
    if (twist) window.setTimeout(() => unlockHidden('plot'), 0);
    fresh.forEach((m, i) => window.setTimeout(() => { if (window.Fx) window.Fx.mini(Object.assign({ col: '#9aa3b5' }, m)); if (m.xu) addBonus(m.xu); }, 700 + i * 900));
  });
  document.addEventListener('sgk:progress', () => window.setTimeout(() => { xpFloat(); notify(); xpBar(); }, 60));
  /* Nhật ký hoạt động theo ngày (cho lịch học ở trang cá nhân): mỗi câu trả lời / bài làm cộng 1 */
  const bumpAct = () => {
    try {
      const a = rd('sgk.act', {}), d = new Date(), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      a[k] = (a[k] | 0) + 1;
      const ks = Object.keys(a).sort(); while (ks.length > 400) delete a[ks.shift()];
      ls.setItem('sgk.act', JSON.stringify(a));
    } catch (e) { /* bỏ qua */ }
  };
  document.addEventListener('sgk:srs', bumpAct);
  document.addEventListener('sgk:progress', (e) => { const k = e && e.detail && e.detail.kind; if (k === 'record' || k === 'quick') bumpAct(); });
  document.addEventListener('sgk:srs', (e) => { try { const h = new Date().getHours(); if (e.detail && e.detail.ok && h < 4) unlockHidden('owl'); } catch (x) { /* bỏ qua */ } });
  window.setTimeout(xpFloat, 400);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') notify(); });
  window.addEventListener('hashchange', () => window.setTimeout(notify, 200));
  window.setInterval(notify, 5000);
  window.setTimeout(notify, 300);

  (function () { const s = st(); let ch = false; MINI.forEach((m) => { if (s.best >= m.run && s.mini.indexOf(m.id) < 0) { s.mini.push(m.id); ch = true; } if (s.mini.indexOf(m.id) >= 0 && s.ach.indexOf(m.id) < 0) { s.ach.push(m.id); ch = true; } }); if (ch) save(s); })();
  window.Coins = { mini: MINI, miniGot: () => st().mini, book: bookOf, unlockHidden: unlockHidden, addBonus: addBonus, row: row, hueCss: HUE_CSS, freeAv: FREE_AV, freeHue: FREE_HUE, items: ITEMS, ach: ACH, special: SPECIAL, hint: hintOf, run: () => { const s = st(); return { run: s.run, best: s.best }; }, achDone: achDone, achGot: () => st().ach, balance: balance, earned: earned, breakdown: breakdown, owns: owns, buy: buy, own: () => st().own, rules: MILE, notify: notify };
})();

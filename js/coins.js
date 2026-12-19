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
  const st = () => { const s = rd(KEY, {}); return { own: Array.isArray(s.own) ? s.own.filter((i) => BYID[i]) : [], seen: s.seen | 0 }; };
  const save = (s) => { try { ls.setItem(KEY, JSON.stringify({ own: s.own, seen: s.seen })); } catch (e) { /* bỏ qua */ } };
  const earned = () => { const x = breakdown(); return x.xp + x.days + x.badges + x.mile; };
  const spent = (s) => s.own.reduce((a, i) => a + BYID[i].price, 0);
  const balance = () => Math.max(0, earned() - spent(st()));
  const owns = (id) => st().own.indexOf(id) >= 0;

  function toast(msg) {
    const box = document.getElementById('toast'); if (!box) return;
    box.textContent = msg; box.classList.add('is-show'); window.setTimeout(() => box.classList.remove('is-show'), 3200);
  }
  /* Báo "+N xu" khi có tiến triển mới (số đã báo lưu ở seen) */
  function notify() {
    const s = st(), e = earned();
    if (!ls.getItem(KEY)) { s.seen = e; save(s); return; }   // lần đầu trên tài khoản này: lấy mốc, không báo cả núi xu cũ
    if (e > s.seen) { const d = e - s.seen; s.seen = e; save(s); toast('🪙 +' + d + ' xu · số dư ' + balance()); refresh(); }
    else if (e < s.seen) { s.seen = e; save(s); }
  }
  function refresh() { document.querySelectorAll('[data-coin-bal]').forEach((el) => { el.textContent = balance(); }); }

  function buy(id) {
    const it = BYID[id]; if (!it) return { ok: false, error: 'Không có món này.' };
    const s = st(); if (s.own.indexOf(id) >= 0) return { ok: false, error: 'Bạn đã có món này rồi.' };
    if (balance() < it.price) return { ok: false, error: 'Chưa đủ xu: cần ' + it.price + ', bạn có ' + balance() + '.' };
    s.own.push(id); save(s); refresh(); return { ok: true, item: it };
  }

  document.addEventListener('sgk:progress', () => window.setTimeout(notify, 60));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') notify(); });
  window.addEventListener('hashchange', () => window.setTimeout(notify, 200));
  window.setInterval(notify, 5000);
  window.setTimeout(notify, 300);

  window.Coins = { items: ITEMS, balance: balance, earned: earned, breakdown: breakdown, owns: owns, buy: buy, own: () => st().own, rules: MILE, notify: notify };
})();

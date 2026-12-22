/* ==========================================================================
   TRANG CÁ NHÂN  (#/tai-khoan)
   --------------------------------------------------------------------------
   Gộp mọi thứ của một tài khoản vào một trang: hồ sơ, số liệu, lịch học trong
   năm (như biểu đồ hoạt động của các trang luyện thi), tiến độ từng môn, thành
   tích, bộ sưu tập huy hiệu và những món đang dùng. Mọi số liệu lấy từ dữ liệu
   đã có trên máy (sgk.prog, sgk.badges, sgk.coins, sgk.act) nên không cần máy chủ.
   ========================================================================== */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rd = (k, d) => { try { const v = JSON.parse(window.localStorage.getItem(k)); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } };
  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const dmy = (t) => { const d = new Date(t); return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); };
  const ROLE = { student: 'Học sinh', teacher: 'Giáo viên' };

  function heat() {
    const prog = rd('sgk.prog', {}), act = rd('sgk.act', {}), days = Array.isArray(prog.days) ? prog.days : [];
    const cnt = {}; days.forEach((d) => { cnt[d] = 1; }); Object.keys(act).forEach((d) => { cnt[d] = Math.max(cnt[d] || 0, act[d] | 0); });
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const start = new Date(today); start.setDate(start.getDate() - 52 * 7 - ((today.getDay() + 6) % 7));   // thứ Hai, 52 tuần trước
    const lvl = (n) => (n <= 0 ? 0 : n < 5 ? 1 : n < 15 ? 2 : n < 30 ? 3 : 4);
    let cols = '', months = '', total = 0, activeDays = 0, lastM = -1;
    for (let w = 0; w < 53; w++) {
      let col = '', lab = '';
      for (let i = 0; i < 7; i++) {
        const d = new Date(start); d.setDate(start.getDate() + w * 7 + i);
        if (d > today) { col += '<i class="prf__c is-future"></i>'; continue; }
        const k = ymd(d), n = cnt[k] || 0; total += n; if (n) activeDays++;
        col += '<i class="prf__c l' + lvl(n) + '" title="' + (n ? n + ' lượt học' : 'Chưa học') + ' · ' + d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear() + '"></i>';
        if (i === 0 && d.getMonth() !== lastM) { lastM = d.getMonth(); lab = 'T' + (d.getMonth() + 1); }
      }
      cols += '<div class="prf__w">' + col + '</div>'; months += '<span>' + lab + '</span>';
    }
    return { html: '<div class="prf__heat"><div class="prf__days" aria-hidden="true"><span>T2</span><span></span><span>T4</span><span></span><span>T6</span><span></span><span>CN</span></div><div><div class="prf__mo" aria-hidden="true">' + months + '</div><div class="prf__grid" role="img" aria-label="Lịch học trong năm qua">' + cols + '</div></div></div>', total: total, activeDays: activeDays };
  }

  function render(H) {
    const u = window.Auth && window.Auth.user && window.Auth.user(), C = window.Coins, P = window.Practice;
    const shell = (inner) => { H.app.innerHTML = H.nav(null) + '<main id="main" class="shop prf"><header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Trang chủ</a><span aria-hidden="true">›</span><span aria-current="page">Tài khoản</span></nav></header>' + inner + '</main>'; window.scrollTo(0, 0); };
    if (!u) { shell('<h1 class="lessons__title"><span class="vi">Tài khoản</span></h1><p class="shp__note">Bạn chưa đăng nhập.</p><p><button type="button" class="btn btn--primary" data-auth-open="login">Đăng nhập hoặc tạo tài khoản</button></p>'); return; }
    const s = P ? P.summary() : { xp: 0, level: 1, streak: 0 }, prog = rd('sgk.prog', {}), bd = C ? C.breakdown() : { streak: 0, nBadges: 0, nDays: 0 };
    const best = prog.best || {}, lessons = Object.keys(best).filter((k) => best[k] && best[k]['cuoi-tiet']).length;
    const tries = Object.keys(best).reduce((a, k) => a + Object.keys(best[k] || {}).length, 0);
    const got = rd('sgk.badges', {}), BG = (window.Quests && window.Quests.badges) || [];
    const nb = BG.filter((b) => got[b.id]).length;
    const hm = heat();
    const lvPct = s.xp % 100;
    const stat = (ico, v, l, cls) => '<div class="prf__s ' + (cls || '') + '"><span class="prf__si" aria-hidden="true">' + ico + '</span><div><b>' + v + '</b><small>' + l + '</small></div></div>';
    const GN = window.Grade ? window.Grade.cur() : '9';
    const subj = [['💻', 'Tin học ' + GN, 'lop-' + GN], ['📐', 'Toán ' + GN, 'toan-' + GN], ['🔬', 'KHTN ' + GN, 'khtn-' + GN]].map((x) => {
      const b = C ? C.book(x[2]) : [0, 999], tot = b[1] === 999 ? 0 : b[1], pct = tot ? Math.round(b[0] / tot * 100) : 0;
      return '<li><span class="prf__pn">' + x[0] + ' ' + x[1] + '</span><span class="prf__pb" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></span><span class="prf__pv">' + b[0] + '/' + (tot || '—') + ' bài</span></li>';
    }).join('');
    const ach = C ? C.ach.map((a) => {
      const done = C.achGot().indexOf(a.id) >= 0 || C.achDone(a), p = a.prog(), pct = Math.min(100, Math.round(p[0] / p[1] * 100));
      if (a.hidden && !done) return '<li class="prf__a is-lock"><span class="prf__ai">❓</span><div><b>Thành tích ẩn</b><small>Hãy khám phá!</small></div></li>';
      return '<li class="prf__a' + (done ? ' is-got' : ' is-lock') + '"><span class="prf__ai">' + (done ? a.ico : '🔒') + '</span><div><b>' + esc(a.vi) + '</b><small>' + esc(a.hint === 'Thành tích ẩn' ? a.secret : a.hint) + '</small>' + (done ? '' : '<span class="prf__pb prf__pb--s"><i style="width:' + pct + '%"></i></span>') + '</div></li>';
    }).join('') : '';
    const bItems = BG.map((b) => ({ id: b.id, ico: b.ico, vi: b.vi, need: b.need, on: !!got[b.id], date: got[b.id] && got[b.id] !== true ? String(got[b.id]) : '' }));
    const plate = C ? C.row({ nick: u.name, avatar: u.avatar, hue: u.hue, plate: u.plate, frame: u.frame, xp: s.xp }, { tag: 'div', me: true }) : '';
    const hueC = C ? C.hueCss[typeof u.hue === 'number' ? u.hue : 0] : '#1f46d0';
    const avLetter = u.avatar || String(u.name || '?').trim().split(/\s+/).pop().charAt(0).toUpperCase();
    shell('<section class="prf__hero"><div class="prf__ava ' + (/^[a-z]{2,12}$/.test(u.frame || '') ? 'fr-' + u.frame : '') + '" style="background:' + hueC + '" aria-hidden="true">' + esc(avLetter) + '</div>' +
      '<div class="prf__id"><h1>' + esc(u.name) + (u.admin ? ' <i class="soc__gv">' + ((u.level | 0) >= 3 ? 'Chủ' : u.level == 2 ? 'Dev' : 'Admin') + '</i>' : u.role === 'teacher' ? ' <i class="soc__gv">GV</i>' : '') + '</h1><span class="bx__pins" data-bx-pins></span><p>@' + esc(u.username) + ' · ' + (ROLE[u.role] || 'Học sinh') + (u.created ? ' · tham gia ' + dmy(u.created) : '') + '</p>' +
      '<div class="prf__lv"><b>Cấp ' + s.level + '</b><span class="prf__pb"><i style="width:' + lvPct + '%"></i></span><small>' + lvPct + '/100 XP</small></div>' +
      '<p class="prf__btns"><button type="button" class="btn btn--primary btn--sm" data-auth-open="profile" data-auth-direct>✏️ Sửa hồ sơ</button><a class="btn btn--ghost btn--sm" href="#/cua-hang">🛒 Cửa hàng</a>' + (u.admin ? '<a class="btn btn--ghost btn--sm" href="#/quan-tri">🛠️ Quản trị</a>' : '') + '<button type="button" class="btn btn--ghost btn--sm" data-auth-logout>Đăng xuất</button></p></div></section>' +
      '<section class="prf__stats">' + stat('⭐', window.Num.fmt(s.xp), 'Điểm XP', 's-xp') + stat('🔥', s.streak, 'Chuỗi ngày (dài nhất ' + bd.streak + ')', 's-fire') + stat('✅', lessons, 'Bài hoàn thành', 's-ok') + stat('📝', tries, 'Lượt làm bài', 's-test') + stat('🪙', C ? C.balance() : 0, 'Xu hiện có', 's-coin') + stat('🎖️', nb + '/' + BG.length, 'Huy hiệu', 's-bdg') + '</section>' +
      '<section class="adm__box"><h2 class="hm-sub"><span class="vi">' + hm.total + ' lượt học trong năm qua</span><span class="en" lang="en">' + hm.activeDays + ' ngày có học</span></h2>' + hm.html + '<p class="prf__lg">Ít <i class="prf__c l0"></i><i class="prf__c l1"></i><i class="prf__c l2"></i><i class="prf__c l3"></i><i class="prf__c l4"></i> Nhiều</p></section>' +
      '<div class="prf__cols"><div>' +
        (window.Grade ? '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Khối lớp của bạn</span></h2>' + window.Grade.chips() + '</section>' : '') +
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Tiến độ theo môn</span></h2><ul class="prf__subj">' + subj + '</ul></section>' +
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Thành tích</span><span class="en" lang="en">' + (C ? C.ach.filter((a) => C.achGot().indexOf(a.id) >= 0 || C.achDone(a)).length : 0) + '/' + (C ? C.ach.length : 0) + '</span></h2><ul class="prf__al">' + ach + '</ul></section>' +
      '</div><div>' +
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Bộ sưu tập huy hiệu</span><span class="en" lang="en">Bấm vào huy hiệu để xem và ghim</span></h2><div data-bx></div><p class="shp__note" data-cb-note></p></section>' +
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Đang dùng</span></h2><p class="shp__note">Thanh tên của bạn trong bảng xếp hạng:</p>' + plate + '<p class="shp__note"><a href="#/cua-hang/vien">Đổi viền</a> · <a href="#/cua-hang/thanh-ten">Đổi thanh tên</a> · <a href="#/cua-hang/avatar">Đổi ảnh đại diện</a></p></section>' +
      '</div></div>');
    /* Huy hiệu thi đấu do máy chủ trao: tải về rồi gộp vào bộ sưu tập */
    const bx = window.BadgeUI ? window.BadgeUI.mount(document.querySelector('[data-bx]'), { items: bItems, pinsBox: document.querySelector('[data-bx-pins]') }) : null;
    const CL = (window.CBadges && window.CBadges.list) || [];
    const cItems = (codes) => CL.map((b) => ({ id: b[0], ico: b[1], vi: b[2], need: b[3], on: codes.indexOf(b[0]) >= 0 }));
    if (bx && window.CBadges && window.Cloud && window.Cloud.enabled && window.Cloud.enabled()) {
      window.Cloud.call('GET', '/badges').then((r) => {
        if (!r || !r.ok) return;
        bx.set(bItems.concat(cItems(r.badges.map((b) => b.code))));
        const n = document.querySelector('[data-cb-note]'); if (n) n.textContent = 'Thách đấu: thắng ' + r.pvp.wins + ' / ' + r.pvp.played + ' trận.';
      });
    } else { const n = document.querySelector('[data-cb-note]'); if (n) n.textContent = 'Bật ☁ để nhận thêm huy hiệu từ cuộc thi, thách đấu và nhóm học.'; }
  }
  window.Profile = { render: render };
})();

/* ==========================================================================
   HỒ SƠ NGƯỜI KHÁC · BẠN BÈ · NHẮN TIN
   --------------------------------------------------------------------------
   #/nguoi-dung/<tên>   hồ sơ công khai (chỉ biệt danh, cấp, huy hiệu, thành tích)
   #/ban-be             kết bạn, lời mời, danh sách bạn bè, danh sách chặn
   #/nhan-tin[/<tên>]   nhắn tin kiểu Discord (chỉ giữa bạn bè)
   An toàn: chỉ nhắn được cho bạn bè; có chặn, xoá tin của mình và báo cáo tin (admin
   xem ở trang Quản trị). Tin nhắn cập nhật bằng cách hỏi máy chủ mỗi ~2,5 giây.
   ========================================================================== */
(function () {
  'use strict';
  let H = null, stops = [];
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const call = (m, p, b) => window.Cloud.call(m, p, b);
  const me = () => (window.Auth && window.Auth.user && window.Auth.user()) || null;
  const C = () => window.Coins;
  const hueOf = (h) => (C() && C().hueCss[h]) || '#1f46d0';
  const lvOf = (xp) => Math.floor((xp | 0) / 100) + 1;
  const stopAll = () => { stops.forEach((f) => { try { f(); } catch (e) { /* bỏ qua */ } }); stops = []; };
  const every = (fn, ms) => { const id = window.setInterval(() => { if (!document.hidden) fn(); }, ms); stops.push(() => window.clearInterval(id)); };
  const alive = (pre) => (window.location.hash || '').indexOf(pre) === 0;
  const ago = (t) => { if (!t) return ''; const s = Math.max(0, (Date.now() - t) / 1000); if (s < 60) return 'vừa xong'; if (s < 3600) return Math.floor(s / 60) + ' phút trước'; if (s < 86400) return Math.floor(s / 3600) + ' giờ trước'; return Math.floor(s / 86400) + ' ngày trước'; };
  const hm = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const dayKey = (t) => { const d = new Date(t); return d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(); };
  const dayLabel = (t) => { const d = new Date(t), n = new Date(); if (dayKey(t) === dayKey(n.getTime())) return 'Hôm nay'; if (dayKey(t) === dayKey(n.getTime() - 864e5)) return 'Hôm qua'; return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); };
  const ava = (u, cls) => '<span class="fr__av ' + (cls || '') + (/^[a-z]{2,12}$/.test(u.frame || '') ? ' fr-' + u.frame : '') + '" style="background:' + hueOf(u.hue) + '" aria-hidden="true">' + esc(u.avatar || String(u.nick || '?').trim().charAt(0).toUpperCase()) + '</span>';
  const dot = (u) => '<i class="fr__dot' + (u.online ? ' is-on' : '') + '" title="' + (u.online ? 'Đang online' : 'Ngoại tuyến') + '"></i>';
  const link = (u) => '#/nguoi-dung/' + encodeURIComponent(u.username || u.nick);

  function shell(title, en, inner, tab, wide) {
    H.app.innerHTML = H.nav(null) + '<main id="main" class="shop soc fr' + (wide ? ' fr--wide' : '') + '"><header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Trang chủ</a><span aria-hidden="true">›</span><span aria-current="page">' + esc(title) + '</span></nav>' +
      (title ? '<h1 class="lessons__title"><span class="vi">' + esc(title) + '</span><span class="en" lang="en">' + esc(en) + '</span></h1>' : '') +
      (tab ? '<p class="soc__tabs"><a href="#/ban-be" class="' + (tab === 'b' ? 'is-on' : '') + '">👥 Bạn bè <i class="fr__badge" data-fr-req hidden></i></a><a href="#/nhan-tin" class="' + (tab === 'n' ? 'is-on' : '') + '">💬 Nhắn tin <i class="fr__badge" data-fr-badge hidden></i></a></p>' : '') + '</header>' + inner + '</main>';
    window.scrollTo(0, 0);
  }
  function gate(title, en, tab) {
    if (!me()) { shell(title, en, '<p class="shp__note">Hãy đăng nhập tài khoản để dùng tính năng này.</p>', tab); return false; }
    if (!window.Cloud || !window.Cloud.enabled()) { shell(title, en, '<p class="shp__note">Tính năng này cần đám mây. Bấm nút ☁ ở góc trái dưới và đăng nhập đám mây bằng tài khoản của bạn.</p>', tab); return false; }
    return true;
  }
  const toast = (t) => { if (H && H.toast) H.toast(t); };

  /* ---------- Huy hiệu số tin chưa đọc ---------- */
  function refreshBadge() {
    if (!window.Cloud || !window.Cloud.enabled || !window.Cloud.enabled() || !me()) return;
    call('GET', '/summary').then((r) => {
      if (!r || !r.ok) return;
      lastSum = r; applyBadge();
      if (r.pvp || document.querySelector('[data-pv]')) loadPvp();
    });
  }
  let lastSum = null;
  function applyBadge() {
    const r = lastSum; if (!r) return;
    document.querySelectorAll('[data-fr-badge]').forEach((e) => { e.textContent = r.unread > 99 ? '99+' : r.unread; e.hidden = !r.unread; });
    document.querySelectorAll('[data-fr-req]').forEach((e) => { e.textContent = r.requests; e.hidden = !r.requests; });
    document.querySelectorAll('[data-fr-home]').forEach((e) => { const n = r.unread + r.requests; e.textContent = n > 99 ? '99+' : n; e.hidden = !n; });
  }
  window.FriendsBadge = { apply: applyBadge, refresh: refreshBadge };

  /* ======================================================================
     THÁCH ĐẤU 1–1
     ====================================================================== */
  const SUBJ_VI = { '': 'Tất cả môn', tin: 'Tin học', toan: 'Toán', khtn: 'KHTN' };
  function openPvp(peer) {
    const d = document.createElement('dialog'); d.className = 'rkmodal adm__dlg';
    d.innerHTML = '<form class="adm__edit" autocomplete="off"><h3>⚔️ Thách đấu ' + esc(peer.nick) + '</h3><p class="auth__hint">10 câu trắc nghiệm, 15 giây mỗi câu. Ai đúng nhiều và nhanh hơn thì thắng. Đối thủ cần nhận lời trong 10 phút.</p>' +
      '<label>Môn<select name="subj">' + Object.keys(SUBJ_VI).map((k) => '<option value="' + k + '">' + SUBJ_VI[k] + '</option>').join('') + '</select></label>' +
      '<p class="adm__msg" data-pvm role="status"></p><div class="adm__act"><button type="submit" class="btn btn--primary">Gửi lời thách đấu</button><button type="button" class="btn btn--ghost" data-x>Đóng</button></div></form>';
    document.body.appendChild(d); d.showModal(); d.addEventListener('close', () => d.remove());
    d.querySelector('[data-x]').onclick = () => d.close();
    d.querySelector('form').onsubmit = (e) => {
      e.preventDefault(); const m = d.querySelector('[data-pvm]');
      const bank = window.Social && window.Social.bank ? window.Social.bank() : [], sub = e.target.elements.subj.value, pool = bank.filter((q) => !sub || q.subj === sub);
      if (pool.length < 5) { m.textContent = 'Chưa có đủ câu hỏi cho môn này.'; m.className = 'adm__msg is-bad'; return; }
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
      const qs = pool.slice(0, 10).map((q) => ({ q: q.q, o: q.o, a: q.a }));
      call('POST', '/pvp/challenge', { to: peer.username, questions: qs }).then((z) => {
        if (!z.ok) { m.textContent = z.error || 'Không gửi được.'; m.className = 'adm__msg is-bad'; return; }
        d.close(); toast('Đã gửi lời thách đấu. Chờ ' + peer.nick + ' nhận lời nhé!'); waiting[z.id] = 1; loadPvp();
      });
    };
  }

  const waiting = {};
  let pvTimer = 0;
  function loadPvp() {
    if (!window.Cloud || !window.Cloud.enabled || !window.Cloud.enabled() || !me()) return;
    call('GET', '/pvp/inbox').then((r) => {
      if (!r || !r.ok) return;
      let box = document.querySelector('[data-pv]');
      const here = (id) => (window.location.hash || '').indexOf('#/cuoc-thi/' + id) === 0;
      const act = r.active.filter((x) => !here(x.id));
      Object.keys(waiting).forEach((id) => { const a = r.active.find((x) => String(x.id) === id); if (a) { delete waiting[id]; if (!here(a.id)) { toast(a.with.nick + ' đã nhận lời! Vào phòng thi đấu nào.'); window.location.hash = '#/cuoc-thi/' + a.id; } } else if (!r.outgoing.some((x) => String(x.id) === id)) delete waiting[id]; });
      r.outgoing.forEach((x) => { waiting[x.id] = 1; });
      const n = r.incoming.length + r.outgoing.length + act.length;
      if (!n) { if (box) box.remove(); return; }
      if (!box) { box = document.createElement('aside'); box.className = 'pv'; box.setAttribute('data-pv', ''); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
      box.innerHTML =
        r.incoming.map((x) => '<div class="pv__c"><span class="pv__i">⚔️</span><p><b>' + esc(x.from.nick) + '</b> thách đấu bạn!<small>' + x.nq + ' câu · 15 giây mỗi câu</small></p><button type="button" class="btn btn--primary btn--sm" data-pv-yes="' + x.id + '">Nhận</button><button type="button" class="btn btn--ghost btn--sm" data-pv-no="' + x.id + '">Từ chối</button></div>').join('') +
        act.map((x) => '<div class="pv__c is-live"><span class="pv__i">🔥</span><p>Trận với <b>' + esc(x.with.nick) + '</b><small>' + (x.live ? 'Đang diễn ra' : 'Sắp bắt đầu') + '</small></p><a class="btn btn--primary btn--sm" href="#/cuoc-thi/' + x.id + '">Vào phòng</a></div>').join('') +
        r.outgoing.map((x) => '<div class="pv__c"><span class="pv__i">⏳</span><p>Đang chờ <b>' + esc(x.to.nick) + '</b> nhận lời…</p><button type="button" class="btn btn--ghost btn--sm" data-pv-no="' + x.id + '">Huỷ</button></div>').join('');
      box.onclick = (e) => {
        const y = e.target.closest('[data-pv-yes]'), no = e.target.closest('[data-pv-no]');
        if (y) call('POST', '/pvp/accept', { id: Number(y.dataset.pvYes) }).then((z) => { if (z.ok) { window.location.hash = '#/cuoc-thi/' + z.id; loadPvp(); } else { toast(z.error || 'Không nhận được.'); loadPvp(); } });
        else if (no) call('POST', '/pvp/decline', { id: Number(no.dataset.pvNo) }).then(() => { delete waiting[no.dataset.pvNo]; loadPvp(); });
      };
      window.clearTimeout(pvTimer); pvTimer = window.setTimeout(() => { if (!document.hidden) loadPvp(); else if (document.querySelector('[data-pv]')) pvTimer = window.setTimeout(loadPvp, 6000); }, 4000);
    });
  }

  /* ======================================================================
     HỒ SƠ NGƯỜI KHÁC
     ====================================================================== */
  function profile(name) {
    if (!gate('Hồ sơ', 'Profile', null)) return;
    shell('', '', '<p class="shp__note">Đang tải…</p>', null);
    call('GET', '/u?name=' + encodeURIComponent(name)).then((r) => {
      if (!r.ok) { shell('Hồ sơ', 'Profile', '<p class="shp__note">' + esc(r.error || 'Không tìm thấy người này.') + '</p><p><a href="#/ban-be">← Bạn bè</a></p>', null); return; }
      if (r.rel === 'self') { window.location.hash = '#/tai-khoan'; return; }
      const u = r.user, st = r.stats, Q = (window.Quests && window.Quests.badges) || [], A = (C() && C().ach) || [];
      const bd = Q.map((b) => st.badges[b.id] ? '<li class="prf__b is-on" title="' + esc(b.vi) + '"><span class="prf__hx">' + b.ico + '</span><small>' + esc(b.vi) + '</small></li>' : '<li class="prf__b"><span class="prf__hx">🔒</span><small>' + esc(b.vi) + '</small></li>').join('');
      const nb = Q.filter((b) => st.badges[b.id]).length, got = A.filter((a) => st.ach.indexOf(a.id) >= 0 && !a.hidden);
      const act = { friend: '<a class="btn btn--primary" href="#/nhan-tin/' + encodeURIComponent(u.username) + '">💬 Nhắn tin</a><button type="button" class="btn btn--ghost" data-fr-act="pvp">⚔️ Thách đấu</button><button type="button" class="btn btn--ghost" data-fr-act="remove">Huỷ kết bạn</button>',
        none: '<button type="button" class="btn btn--primary" data-fr-act="request">➕ Kết bạn</button>',
        out: '<button type="button" class="btn btn--ghost" data-fr-act="remove">Đã gửi lời mời · Huỷ</button>',
        in: '<button type="button" class="btn btn--primary" data-fr-act="accept">✔ Chấp nhận lời mời</button><button type="button" class="btn btn--ghost" data-fr-act="remove">Từ chối</button>',
        blocked: '<button type="button" class="btn btn--ghost" data-fr-act="unblock">Bỏ chặn</button>' }[r.rel] || '';
      const plate = C() ? C().row({ nick: u.nick, avatar: u.avatar, hue: u.hue, plate: u.plate, frame: u.frame, xp: u.xp }, { tag: 'div' }) : '';
      shell('', '', '<p><a class="btn btn--ghost btn--sm" href="#/ban-be">← Bạn bè</a></p><section class="prf__hero">' + ava(u, 'prf__ava fr__av--xl') + '<div class="prf__id"><h1>' + esc(u.nick) + (u.admin ? ' <i class="soc__gv">Quản trị</i>' : u.role === 'teacher' ? ' <i class="soc__gv">GV</i>' : '') + '</h1><p>' + dot(u) + (u.online ? 'Đang online' : 'Ngoại tuyến') + ' · tham gia ' + new Date(u.created).toLocaleDateString('vi-VN') + '</p>' +
        '<div class="prf__lv"><b>Cấp ' + lvOf(u.xp) + '</b><span class="prf__pb"><i style="width:' + ((u.xp | 0) % 100) + '%"></i></span><small>' + window.Num.fmt(u.xp | 0) + ' XP</small></div><p class="prf__btns" data-fr-actions>' + act + '</p></div></section>' +
        '<section class="prf__stats"><div class="prf__s s-xp"><span class="prf__si">⭐</span><div><b>' + window.Num.fmt(u.xp | 0) + '</b><small>Điểm XP</small></div></div><div class="prf__s s-fire"><span class="prf__si">🔥</span><div><b>' + st.streak + '</b><small>Chuỗi dài nhất</small></div></div><div class="prf__s s-ok"><span class="prf__si">📅</span><div><b>' + st.days + '</b><small>Ngày có học</small></div></div><div class="prf__s s-bdg"><span class="prf__si">🎖️</span><div><b>' + nb + '/' + Q.length + '</b><small>Huy hiệu</small></div></div></section>' +
        '<div class="prf__cols"><div><section class="adm__box"><h2 class="hm-sub"><span class="vi">Thanh tên</span></h2>' + plate + '</section><section class="adm__box"><h2 class="hm-sub"><span class="vi">Thành tích</span></h2>' + (got.length ? '<ul class="prf__al">' + got.map((a) => '<li class="prf__a is-got"><span class="prf__ai">' + a.ico + '</span><div><b>' + esc(a.vi) + '</b><small>' + esc(a.hint) + '</small></div></li>').join('') + '</ul>' : '<p class="shp__note">Chưa có thành tích công khai nào.</p>') + '</section></div>' +
        '<div><section class="adm__box"><h2 class="hm-sub"><span class="vi">Bộ sưu tập huy hiệu</span><span class="en" lang="en">' + nb + '/' + Q.length + '</span></h2><ul class="prf__bg">' + bd + '</ul></section>' +
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Huy hiệu thi đấu</span></h2>' + (window.CBadges ? window.CBadges.html(st.cbadges) : '') + '</section>' +
        (r.rel === 'blocked' ? '' : '<p class="shp__note"><button type="button" class="soc__x" data-fr-act="block">🚫 Chặn người này</button></p>') + '</div></div>', null);
      const run = (act2) => { if (act2 === 'pvp') { openPvp(u); return; } const path = { request: '/friend/request', accept: '/friend/accept', remove: '/friend/remove', block: '/block', unblock: '/unblock' }[act2];
        if (act2 === 'block' && !window.confirm('Chặn người này? Hai bạn sẽ không còn là bạn bè và không thấy nhau.')) return;
        call('POST', path, { name: u.username }).then((z) => { if (!z.ok) { toast(z.error || 'Không thực hiện được.'); return; } if (act2 === 'block') { window.location.hash = '#/ban-be'; return; } profile(name); }); };
      document.querySelectorAll('[data-fr-act]').forEach((b) => { b.onclick = () => run(b.dataset.frAct); });
    });
  }

  /* ======================================================================
     BẠN BÈ
     ====================================================================== */
  function hub() {
    if (!gate('Bạn bè', 'Friends', 'b')) return;
    shell('Bạn bè', 'Friends', '<p class="shp__note">Đang tải…</p>', 'b');
    const load = () => call('GET', '/friends').then((r) => {
      if (!r.ok) { shell('Bạn bè', 'Friends', '<p class="shp__note">' + esc(r.error || 'Không tải được.') + '</p>', 'b'); return; }
      const card = (u, btns) => '<li class="fr__card"><a class="fr__who" href="' + link(u) + '"><span class="fr__avw">' + ava(u) + dot(u) + '</span><span><b>' + esc(u.nick) + (u.role === 'teacher' ? ' <i class="soc__gv">GV</i>' : '') + '</b><small>Cấp ' + lvOf(u.xp) + (u.online ? ' · đang online' : '') + '</small></span></a><span class="fr__btns">' + btns + '</span></li>';
      const fr = r.friends.slice().sort((a, b) => (b.online - a.online) || (b.last - a.last) || a.nick.localeCompare(b.nick));
      const sec = (t, n, body) => '<section class="adm__box"><h2 class="hm-sub"><span class="vi">' + t + '</span><span class="en" lang="en">' + n + '</span></h2><ul class="fr__list">' + body + '</ul></section>';
      shell('Bạn bè', 'Friends',
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Thêm bạn</span></h2><form class="fr__add" data-fr-add autocomplete="off"><input name="name" placeholder="Nhập tên đăng nhập của bạn bè" maxlength="40" required><button type="submit" class="btn btn--primary">Gửi lời mời</button></form><p class="adm__msg" data-fr-msg role="status"></p></section>' +
        (r.incoming.length ? sec('Lời mời kết bạn', r.incoming.length, r.incoming.map((u) => card(u, '<button type="button" class="btn btn--primary btn--sm" data-fr-do="accept" data-u="' + esc(u.username) + '">Chấp nhận</button><button type="button" class="btn btn--ghost btn--sm" data-fr-do="remove" data-u="' + esc(u.username) + '">Từ chối</button>')).join('')) : '') +
        sec('Bạn bè', r.friends.length + ' người · ' + r.friends.filter((u) => u.online).length + ' đang online', fr.length ? fr.map((u) => card(u, '<a class="btn btn--primary btn--sm" href="#/nhan-tin/' + encodeURIComponent(u.username) + '">💬 Nhắn tin' + (u.unread ? ' <i class="fr__badge">' + u.unread + '</i>' : '') + '</a>')).join('') : '<li class="shp__note">Chưa có bạn bè. Nhập tên đăng nhập ở trên, hoặc bấm vào ảnh đại diện của ai đó trên bảng xếp hạng, diễn đàn hay cuộc thi để kết bạn.</li>') +
        (r.outgoing.length ? sec('Lời mời đã gửi', r.outgoing.length, r.outgoing.map((u) => card(u, '<button type="button" class="btn btn--ghost btn--sm" data-fr-do="remove" data-u="' + esc(u.username) + '">Huỷ lời mời</button>')).join('')) : '') +
        (r.blocked.length ? sec('Đã chặn', r.blocked.length, r.blocked.map((u) => '<li class="fr__card"><b>' + esc(u.nick) + '</b><span class="fr__btns"><button type="button" class="btn btn--ghost btn--sm" data-fr-do="unblock" data-u="' + esc(u.username) + '">Bỏ chặn</button></span></li>').join('')) : ''), 'b');
      refreshBadge();
      const f = $('[data-fr-add]'), msg = (t, bad) => { const m = $('[data-fr-msg]'); m.textContent = t; m.className = 'adm__msg' + (bad ? ' is-bad' : ''); };
      f.onsubmit = (e) => { e.preventDefault(); call('POST', '/friend/request', { name: f.elements.name.value }).then((z) => { if (!z.ok) { msg(z.error || 'Không gửi được.', true); return; } msg(z.state === 'friend' ? 'Hai bạn đã là bạn bè!' : 'Đã gửi lời mời. Chờ bạn ấy chấp nhận nhé.'); window.setTimeout(load, 600); }); };
      document.querySelectorAll('[data-fr-do]').forEach((b) => { b.onclick = () => { const p = { accept: '/friend/accept', remove: '/friend/remove', unblock: '/unblock' }[b.dataset.frDo]; call('POST', p, { name: b.dataset.u }).then((z) => { if (!z.ok) toast(z.error || 'Không thực hiện được.'); load(); }); }; });
    });
    load();
  }

  /* ======================================================================
     NHẮN TIN (giao diện tối kiểu Discord, màu EduVerse)
     ====================================================================== */
  const EMO = ['😀', '😂', '🥳', '😍', '🤔', '😮', '😢', '😡', '👍', '👏', '🙏', '💪', '🔥', '⭐', '🎉', '❤️', '💯', '📚', '🧠', '✅'];
  const onlyEmoji = (t) => { try { const s = t.replace(/\s/g, ''); return s.length > 0 && s.length <= 14 && /^(\p{Extended_Pictographic}|\u200d|\ufe0f)+$/u.test(s) && (s.match(/\p{Extended_Pictographic}/gu) || []).length <= 3; } catch (e) { return false; } };

  function chat(name) {
    if (!gate('Nhắn tin', 'Messages', name ? null : 'n')) return;
    let list = [], peer = null, lastId = 0, seen = {}, friend = true, filter = '', loadedFor = '';
    const view = () => H.app.querySelector('.dm');
    function paintList() {
      const el = $('[data-dm-list]'); if (!el) return;
      const q = filter.trim().toLowerCase();
      const items = list.filter((u) => !q || u.nick.toLowerCase().indexOf(q) >= 0).sort((a, b) => (b.unread > 0) - (a.unread > 0) || (b.last - a.last) || (b.online - a.online) || a.nick.localeCompare(b.nick));
      el.innerHTML = items.map((u) => '<li><a class="dm__it' + (peer && peer.username === u.username ? ' is-on' : '') + '" href="#/nhan-tin/' + encodeURIComponent(u.username) + '"><span class="fr__avw">' + ava(u, 'fr__av--s') + dot(u) + '</span><span class="dm__nm"><b>' + esc(u.nick) + '</b><small>' + (u.unread ? '<i class="fr__badge">' + u.unread + '</i> tin mới' : u.last ? ago(u.last) : u.online ? 'đang online' : 'chưa nhắn') + '</small></span></a></li>').join('') || '<li class="dm__empty">Chưa có bạn bè phù hợp.<br><a href="#/ban-be">Thêm bạn</a></li>';
    }
    function frame() {
      shell('', '', '<div class="dm' + (name ? ' has-chat' : '') + '"><aside class="dm__side"><div class="dm__sh"><b>Tin nhắn</b><a href="#/ban-be" title="Quản lý bạn bè">👥</a></div><input class="dm__q" type="search" placeholder="Tìm bạn bè" data-dm-q><ul class="dm__list" data-dm-list></ul></aside>' +
        '<section class="dm__main" data-dm-main>' + (name ? '<div class="dm__ph">Đang tải…</div>' : '<div class="dm__ph"><span>💬</span><h2>Chọn một người bạn để bắt đầu trò chuyện</h2><p>Chỉ bạn bè mới nhắn tin được cho nhau.</p><a class="btn btn--primary" href="#/ban-be">Thêm bạn</a></div>') + '</section><aside class="dm__info" data-dm-info></aside></div>', null, true);
      $('[data-dm-q]').oninput = (e) => { filter = e.target.value; paintList(); };
    }
    function bubble(m, prev, first) {
      const who = m.mine ? me() : peer, big = onlyEmoji(m.body);
      return (first ? '<div class="dm__day"><span>' + dayLabel(m.created_at) + '</span></div>' : '') +
        '<div class="dm__m' + (m.mine ? ' is-mine' : '') + (prev && prev.mine === m.mine && m.created_at - prev.created_at < 300000 && !first ? ' is-cont' : '') + '" data-mid="' + m.id + '">' +
        (m.mine ? '' : '<a class="dm__ma" href="' + link(peer) + '">' + ava(peer, 'fr__av--s') + '</a>') +
        '<div class="dm__mb"><div class="dm__txt' + (big ? ' is-big' : '') + '">' + esc(m.body).replace(/\n/g, '<br>') + '</div><small class="dm__t">' + hm(m.created_at) + '</small></div>' +
        '<span class="dm__act">' + (m.mine ? '<button type="button" data-dm-del="' + m.id + '" title="Xoá tin nhắn">🗑</button>' : '<button type="button" data-dm-rep="' + m.id + '" title="Báo cáo tin nhắn">🚩</button>') + '</span></div>';
    }
    let lastMsg = null, lastDay = null;
    function append(msgs) {
      const box = $('[data-dm-msgs]'); if (!box) return;
      const near = box.scrollHeight - box.scrollTop - box.clientHeight < 140;
      let html = '';
      msgs.forEach((m) => { if (seen[m.id]) return; seen[m.id] = 1; const first = lastDay !== dayKey(m.created_at); html += bubble(m, lastMsg, first); lastMsg = m; lastDay = dayKey(m.created_at); if (m.id > lastId) lastId = m.id; });
      if (html) { box.insertAdjacentHTML('beforeend', html); if (near || msgs.length > 3) box.scrollTop = box.scrollHeight; }
    }
    function openPeer() {
      const main = $('[data-dm-main]');
      main.innerHTML = '<header class="dm__hd"><a class="dm__back" href="#/nhan-tin" aria-label="Quay lại">←</a><a class="dm__who" href="' + link(peer) + '"><span class="fr__avw">' + ava(peer, 'fr__av--s') + dot(peer) + '</span><span><b>' + esc(peer.nick) + '</b><small data-dm-st>' + (peer.online ? 'Đang online' : 'Ngoại tuyến') + '</small></span></a>' + (friend ? '<button type="button" class="btn btn--ghost btn--sm dm__pvp" data-dm-pvp>⚔️ Thách đấu</button>' : '') + '</header>' +
        '<div class="dm__msgs" data-dm-msgs></div>' +
        (friend ? '<form class="dm__cmp" data-dm-form autocomplete="off"><div class="dm__emo" data-dm-emo hidden>' + EMO.map((e) => '<button type="button" data-emo="' + e + '">' + e + '</button>').join('') + '</div><button type="button" class="dm__eb" data-dm-eb title="Biểu tượng cảm xúc">😊</button><textarea rows="1" maxlength="500" placeholder="Nhắn cho ' + esc(peer.nick) + '… (Enter để gửi, Shift+Enter xuống dòng)" data-dm-in></textarea><button type="submit" class="dm__send" aria-label="Gửi">➤</button></form>' : '<p class="dm__off">Hai bạn không còn là bạn bè nên không nhắn tin được. <a href="' + link(peer) + '">Xem hồ sơ</a></p>');
      const info = $('[data-dm-info]'); const pl = C() ? C().row({ nick: peer.nick, avatar: peer.avatar, hue: peer.hue, plate: peer.plate, frame: peer.frame, xp: peer.xp }, { tag: 'div' }) : '';
      info.innerHTML = '<div class="dm__card">' + ava(peer, 'fr__av--xl') + '<h3>' + esc(peer.nick) + '</h3><p>Cấp ' + lvOf(peer.xp) + ' · ' + window.Num.fmt(peer.xp | 0) + ' XP</p>' + pl + '<p><a class="btn btn--ghost btn--sm" href="' + link(peer) + '">Xem hồ sơ</a></p><p><button type="button" class="soc__x" data-dm-rm>Huỷ kết bạn</button> · <button type="button" class="soc__x" data-dm-bl>Chặn</button></p></div>';
      view().classList.add('has-chat'); paintList();
      const inp = $('[data-dm-in]');
      if (inp) {
        const grow = () => { inp.style.height = 'auto'; inp.style.height = Math.min(120, inp.scrollHeight) + 'px'; };
        inp.oninput = grow; if (window.Guard) window.Guard.typing(inp);
        inp.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('[data-dm-form]').requestSubmit(); } };
        $('[data-dm-eb]').onclick = () => { const t = $('[data-dm-emo]'); t.hidden = !t.hidden; };
        $('[data-dm-emo]').onclick = (e) => { const b = e.target.closest('[data-emo]'); if (b) { inp.value += b.dataset.emo; inp.focus(); } };
        $('[data-dm-form]').onsubmit = (e) => {
          e.preventDefault(); const text = inp.value.trim(); if (!text) return; inp.value = ''; grow(); $('[data-dm-emo]').hidden = true;
          call('POST', '/dm/send', { to: peer.username, body: text }).then((r) => { if (!r.ok) { toast(r.error || 'Không gửi được.'); inp.value = text; return; } append([r.message]); if (window.Guard) window.Guard.cooldown($('[data-dm-form] button[type=submit]'), 10, true); });
        };
        inp.focus();
      }
      const pb = $('[data-dm-pvp]'); if (pb) pb.onclick = () => openPvp(peer);
      $('[data-dm-rm]').onclick = () => { if (window.confirm('Huỷ kết bạn với ' + peer.nick + '?')) call('POST', '/friend/remove', { name: peer.username }).then(() => { window.location.hash = '#/ban-be'; }); };
      $('[data-dm-bl]').onclick = () => { if (window.confirm('Chặn ' + peer.nick + '?')) call('POST', '/block', { name: peer.username }).then(() => { window.location.hash = '#/ban-be'; }); };
      main.onclick = (e) => {
        const d = e.target.closest('[data-dm-del]'); if (d && window.confirm('Xoá tin nhắn này?')) { call('POST', '/dm/delete', { id: Number(d.dataset.dmDel) }).then((r) => { if (r.ok) { const row = $('[data-mid="' + d.dataset.dmDel + '"]'); if (row) row.remove(); } else toast(r.error || 'Không xoá được.'); }); return; }
        const p = e.target.closest('[data-dm-rep]'); if (p) { const why = window.prompt('Báo cáo tin nhắn này cho quản trị viên. Lí do (không bắt buộc):', ''); if (why !== null) call('POST', '/dm/report', { id: Number(p.dataset.dmRep), reason: why }).then((r) => toast(r.ok ? 'Đã gửi báo cáo. Cảm ơn bạn.' : (r.error || 'Không báo cáo được.'))); }
      };
    }
    function pollMsgs() {
      if (!alive('#/nhan-tin/') || !peer) return;
      call('GET', '/dm?with=' + encodeURIComponent(peer.username) + (lastId ? '&after=' + lastId : '')).then((r) => {
        if (!r.ok || !alive('#/nhan-tin/')) return;
        const was = friend; friend = r.friend; peer = Object.assign(peer, r.peer);
        const st = $('[data-dm-st]'); if (st) st.textContent = peer.online ? 'Đang online' : 'Ngoại tuyến';
        if (was !== friend) { openPeer(); lastMsg = null; lastDay = null; seen = {}; lastId = 0; return pollMsgs(); }
        append(r.messages);
      });
    }
    function loadPeer() {
      const target = list.find((u) => u.username === name || u.nick === name);
      if (!target) { $('[data-dm-main]').innerHTML = '<div class="dm__ph"><span>🔒</span><h2>Bạn cần kết bạn trước</h2><p>Chỉ bạn bè mới nhắn tin được cho nhau.</p><a class="btn btn--primary" href="#/nguoi-dung/' + encodeURIComponent(name) + '">Xem hồ sơ</a></div>'; return; }
      peer = target; loadedFor = name; friend = true; lastId = 0; seen = {}; lastMsg = null; lastDay = null;
      openPeer(); pollMsgs();
    }
    frame();
    const loadList = (first) => call('GET', '/friends').then((r) => {
      if (!r.ok || !alive('#/nhan-tin')) return;
      list = r.friends; if (peer) { const p = list.find((u) => u.username === peer.username); if (p) { p.unread = 0; } }
      paintList();
      if (first && name) loadPeer();
      refreshBadge();
    });
    loadList(true);
    every(() => { if (!alive('#/nhan-tin')) { stopAll(); return; } loadList(false); }, 7000);
    every(pollMsgs, 2500);
  }

  function render(parts, helpers) {
    H = helpers; stopAll();
    if (parts[0] === 'nguoi-dung') profile(decodeURIComponent(parts[1] || ''));
    else if (parts[0] === 'nhan-tin') chat(parts[1] ? decodeURIComponent(parts[1]) : '');
    else hub();
  }

  /* Bấm vào ảnh/tên người khác ở bất kỳ đâu ([data-user]) để mở hồ sơ. Trong thẻ xếp hạng nhỏ ở trang chủ, bấm vẫn mở bảng lớn. */
  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('[data-user]'); if (!t || t.closest('[data-rank-list]')) return;
    const u = t.getAttribute('data-user'); if (!u) return;
    e.preventDefault(); const d = t.closest('dialog'); if (d && d.close) d.close();
    window.location.hash = '#/nguoi-dung/' + encodeURIComponent(u);
  });
  window.addEventListener('hashchange', () => window.setTimeout(refreshBadge, 400));
  window.setInterval(() => { if (!document.hidden) refreshBadge(); }, 25000); window.setTimeout(refreshBadge, 2500); window.setTimeout(() => { if (window.CBadges) window.CBadges.check(); }, 3500);
  window.Friends = { render: render, refresh: refreshBadge };
})();

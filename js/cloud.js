/* ==========================================================================
   ĐỒNG BỘ ĐÁM MÂY (Cloudflare D1)  ·  tuỳ chọn, mặc định TẮT
   --------------------------------------------------------------------------
   - Nạp NGAY SAU js/auth.js. Nếu không có máy chủ /api (mở file://, GitHub Pages…)
     thì mô-đun tự im lặng, ứng dụng vẫn chạy như cũ với localStorage.
   - Khi người dùng bật: tài khoản + toàn bộ khoá "sgk.*" (XP, thẻ ôn từ, nhiệm vụ,
     huy hiệu…) được lưu lên D1 và nạp lại khi đăng nhập ở máy khác.
   - Mã phiên lưu ở khoá "eduverse_cloud" (không bắt đầu bằng sgk. nên không bị tách theo tài khoản).
   - Khoá API AI (sgk.ai.cfg) và bộ nhớ đệm KHÔNG bao giờ gửi lên máy chủ.
   ========================================================================== */
(function () {
  'use strict';
  const KEY = 'eduverse_cloud', ON = 'eduverse_cloud_on', META = 'eduverse_cloud_meta_';
  const NO_SYNC = { 'sgk.ai.cfg': 1, 'sgk.ai.cache': 1, 'sgk.board': 1 };
  let LS = null; try { LS = window.localStorage; } catch (e) { return; }
  const proto = window.Storage && window.Storage.prototype; if (!proto || !window.Auth) return;
  const raw = { get: proto.getItem, set: proto.setItem, del: proto.removeItem };   // đã gồm bộ chặn của auth.js
  const rg = (k) => { try { return raw.get.call(LS, k); } catch (e) { return null; } };

  let available = false, busy = false, applying = false, internal = false, timer = null;
  const dirty = {};
  const sess = () => { try { return JSON.parse(rg(KEY)) || null; } catch (e) { return null; } };
  const setSess = (s) => { try { if (s) raw.set.call(LS, KEY, JSON.stringify(s)); else raw.del.call(LS, KEY); } catch (e) { /* bỏ qua */ } };
  const isOn = () => rg(ON) === '1';
  const curUser = () => (window.Auth.user() || {}).username || null;
  const linked = () => { const s = sess(); return !!(s && s.token && s.username && s.username === curUser()); };
  const metaGet = () => { try { return JSON.parse(rg(META + curUser())) || {}; } catch (e) { return {}; } };
  const metaSet = (m) => { try { raw.set.call(LS, META + curUser(), JSON.stringify(m)); } catch (e) { /* bỏ qua */ } };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = (m) => { try { window.Auth.notice(m); } catch (e) { /* bỏ qua */ } };

  async function api(method, path, body, keepalive) {
    const s = sess(), h = { 'content-type': 'application/json' };
    if (s && s.token) h.authorization = 'Bearer ' + s.token;
    let res;
    try { res = await fetch('/api' + path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined, keepalive: !!keepalive }); }
    catch (e) { return { ok: false, status: 0, error: 'Không kết nối được máy chủ.' }; }
    let j = null; try { j = await res.json(); } catch (e) { j = { ok: false, error: 'Máy chủ trả lời không đúng định dạng.' }; }
    j.status = res.status;
    if (res.status === 401 && s && path !== '/login') { setSess(null); }
    return j;
  }

  /* ---------- Gộp dữ liệu ---------- */
  function mergeProg(a, b) {
    let x, y; try { x = JSON.parse(a) || {}; y = JSON.parse(b) || {}; } catch (e) { return a || b; }
    const out = Object.assign({}, y, x);
    out.xp = Math.max(Number(x.xp) || 0, Number(y.xp) || 0);
    out.days = Array.from(new Set([].concat(x.days || [], y.days || []))).sort();
    out.best = Object.assign({}, y.best || {});
    Object.keys(x.best || {}).forEach((l) => {
      out.best[l] = Object.assign({}, out.best[l] || {});
      Object.keys(x.best[l] || {}).forEach((m) => {
        const p = out.best[l][m], q = x.best[l][m], f = (v) => (v && v.t > 0 ? v.s / v.t : -1);
        if (!p || f(q) >= f(p)) out.best[l][m] = q;
      });
    });
    return JSON.stringify(out);
  }

  /* Xu: danh sách món đã mua là hợp của hai bên (mua ở máy nào cũng giữ) */
  function mergeCoins(a, b) {
    try {
      const x = JSON.parse(a) || {}, y = JSON.parse(b) || {}, own = Array.from(new Set([].concat(x.own || [], y.own || [])));
      return JSON.stringify({ own: own, seen: Math.max(x.seen | 0, y.seen | 0), ach: Array.from(new Set([].concat(x.ach || [], y.ach || []))), gift: Array.from(new Set([].concat(x.gift || [], y.gift || []))), bonus: Math.max(x.bonus | 0, y.bonus | 0), lv: Math.max(x.lv | 0, y.lv | 0), run: Math.max(x.run | 0, y.run | 0), best: Math.max(x.best | 0, y.best | 0), mini: Array.from(new Set([].concat(x.mini || [], y.mini || []))) });
    } catch (e) { return b; }
  }
  async function pull() {
    const r = await api('GET', '/data'); if (!r.ok) return r;
    const meta = metaGet(), push = {}; applying = true;
    try {
      Object.keys(r.items).forEach((k) => {
        if (NO_SYNC[k]) return;
        const sv = r.items[k].v, st = r.items[k].t, lv = LS.getItem(k);
        let val = sv;
        if (lv != null && lv !== sv) {
          if (k === 'sgk.prog') { val = mergeProg(lv, sv); if (val !== sv) push[k] = val; }
          else if (k === 'sgk.coins') { val = mergeCoins(lv, sv); if (val !== sv) push[k] = val; }
          else if ((meta[k] || 0) > st) { val = lv; push[k] = lv; }
        }
        if (val !== lv) LS.setItem(k, val);
        meta[k] = Math.max(meta[k] || 0, st);
      });
    } finally { applying = false; }
    metaSet(meta);
    Object.keys(push).forEach((k) => { dirty[k] = 1; });
    await pushAllLocalOnly(r.items);
    flush(true);
    return r;
  }

  /* Khoá sgk.* của tài khoản hiện tại có trên máy nhưng chưa có trên máy chủ */
  async function pushAllLocalOnly(serverItems) {
    const u = curUser(); if (!u) return;
    const p = 'u.' + u + '.', names = [];
    try { for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k && k.indexOf(p + 'sgk.') === 0) names.push(k.slice(p.length)); } } catch (e) { /* bỏ qua */ }
    names.forEach((k) => { if (!NO_SYNC[k] && !serverItems[k]) dirty[k] = 1; });
  }

  async function flush(now) {
    if (timer) { clearTimeout(timer); timer = null; }
    if (busy || !linked()) return;
    const keys = Object.keys(dirty); if (!keys.length) return;
    busy = true;
    const items = {}; keys.forEach((k) => { const v = LS.getItem(k); items[k] = v == null ? null : v; delete dirty[k]; });
    const r = await api('PUT', '/data', { items: items }, !!now);
    busy = false;
    if (r.ok) { const m = metaGet(); keys.forEach((k) => { m[k] = r.now; }); metaSet(m); setStatus('Đã đồng bộ ' + new Date().toLocaleTimeString('vi-VN')); }
    else { keys.forEach((k) => { dirty[k] = 1; }); setStatus(r.error || 'Chưa đồng bộ được, sẽ thử lại.'); }
  }
  const later = () => { if (timer) clearTimeout(timer); timer = setTimeout(() => flush(false), 2500); };


  /* ---------- Hồ sơ: ảnh đại diện, màu, tên ---------- */
  let ptimer = null, lastProf = '';
  const profOf = (u) => JSON.stringify([u.name || '', u.avatar || '', typeof u.hue === 'number' ? u.hue : -1, u.plate || '', u.frame || '']);
  async function syncProfile() {
    if (!isOn() || !linked()) return;
    const me = window.Auth.user(); if (!me) return;
    const r = await api('GET', '/me'); if (!r.ok || !r.user) return;
    const sv = r.user, loc = { avatar: me.avatar || null, hue: typeof me.hue === 'number' ? me.hue : null };
    /* Máy chủ đã có ảnh/màu thì lấy về máy; máy chủ chưa có thì đẩy lên. */
    const patch = {};
    if (sv.avatar && sv.avatar !== loc.avatar) patch.avatar = sv.avatar;
    if (typeof sv.hue === 'number' && sv.hue !== loc.hue) patch.hue = sv.hue;
    if (sv.plate && sv.plate !== me.plate) patch.plate = sv.plate;
    if (sv.frame && sv.frame !== me.frame) patch.frame = sv.frame;
    if (!!sv.admin !== !!me.admin) patch.admin = !!sv.admin;
    if ((sv.level | 0) !== (me.level | 0)) patch.level = sv.level | 0;
    if ((sv.role === 'teacher' || sv.role === 'student') && sv.role !== me.role) patch.role = sv.role;
    if (Object.keys(patch).length && window.Auth.update) { applying = true; try { window.Auth.update(patch); } finally { applying = false; } }
    const me2 = window.Auth.user() || me;
    lastProf = profOf(me2);
    if ((!sv.avatar && me2.avatar) || (sv.hue == null && typeof me2.hue === 'number') || (!sv.plate && me2.plate) || (!sv.frame && me2.frame)) pushProfile();
  }
  async function pushProfile() {
    const me = window.Auth.user(); if (!me || !isOn() || !linked()) return;
    const now = profOf(me); if (now === lastProf) return;
    const b = { name: me.name }; if (me.avatar) b.avatar = me.avatar; if (typeof me.hue === 'number') b.hue = me.hue;
    if (me.plate) b.plate = me.plate;
    if (me.frame) b.frame = me.frame;
    const r = await api('PUT', '/profile', b);
    if (r.ok) lastProf = now;
  }
  const laterProf = () => { if (ptimer) clearTimeout(ptimer); ptimer = setTimeout(pushProfile, 1200); };
  window.addEventListener('eduverse-profile', () => { if (!applying && isOn() && linked()) laterProf(); });

  /* ---------- Bắt thay đổi sgk.* ---------- */
  function track(name, orig) {
    proto[name] = function (k) {
      const r = orig.apply(this, arguments);
      try { if (this === LS && !applying && typeof k === 'string' && k.indexOf('sgk.') === 0 && !NO_SYNC[k] && isOn() && linked()) { dirty[k] = 1; later(); } } catch (e) { /* bỏ qua */ }
      return r;
    };
  }
  track('setItem', proto.setItem); track('removeItem', proto.removeItem);
  window.addEventListener('online', () => { if (Object.keys(dirty).length) flush(false); });
  window.addEventListener('pagehide', () => { flush(true); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(true); });

  /* ---------- Gắn vào đăng ký / đăng nhập cục bộ ---------- */
  const A = window.Auth, oReg = A.register, oLogin = A.login;
  /* auth.js tải lại trang ngay sau khi đăng ký/đăng nhập, nên việc nói chuyện với máy chủ
     được hoãn sang lần tải kế tiếp (lúc đó tài khoản đã là tài khoản hiện tại). Việc cần làm
     được ghi tạm vào sessionStorage (mất khi đóng tab, xoá ngay khi dùng, hết hạn sau 2 phút). */
  const PEND = 'eduverse_cloud_pend';
  const stash = (o) => { try { o.t = Date.now(); window.sessionStorage.setItem(PEND, JSON.stringify(o)); } catch (e) { /* bỏ qua */ } };
  A.register = function (o) {
    const r = oReg.apply(A, arguments);
    if (r && r.ok && !internal && isOn()) stash({ op: 'register', u: r.user.username, pin: String(o.pin || ''), name: r.user.name, role: r.user.role });
    return r;
  };
  A.login = function (u, pin) {
    const r = oLogin.apply(A, arguments);
    if (r && r.ok && !internal && isOn()) stash({ op: 'login', u: r.user.username, pin: String(pin || '') });
    return r;
  };
  /* Đổi mật khẩu trên máy thì đổi luôn trên máy chủ (nếu tài khoản có trên đám mây), để hai nơi luôn khớp. */
  const oChange = A.changePin;
  A.changePin = function (oldPin, newPin) {
    const r = oChange.apply(A, arguments);
    if (r && r.ok && isOn()) serverPw(curUser(), String(oldPin || ''), String(newPin || ''));
    return r;
  };
  async function serverPw(user, oldPin, newPin) {
    try {
      let tok = null; const s0 = sess();
      if (s0 && s0.token && s0.username === user) tok = s0.token;
      else { const lg = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username: user, pin: oldPin }) }).then((x) => x.json()); if (lg && lg.ok) tok = lg.token; }
      if (!tok) return;
      await fetch('/api/pin', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: JSON.stringify({ oldPin: oldPin, newPin: newPin }) });
    } catch (e) { /* bỏ qua */ }
  }
  async function runPending() {
    let p = null;
    try { p = JSON.parse(window.sessionStorage.getItem(PEND)); window.sessionStorage.removeItem(PEND); } catch (e) { p = null; }
    if (!p || Date.now() - p.t > 120000 || p.u !== curUser() || !isOn()) return false;
    if (p.op === 'pull') { if (linked()) await pull(); return true; }
    if (p.op === 'push') { if (linked()) { Object.keys(guest()).forEach((k) => { dirty[k] = 1; }); await flush(false); } return true; }
    let c = p.op === 'register' ? await api('POST', '/register', { name: p.name, username: p.u, role: p.role, pin: p.pin }) : await api('POST', '/login', { username: p.u, pin: p.pin });
    if (!c.ok && p.op === 'login' && c.status === 404) { say('Tài khoản này chưa có trên đám mây. Bấm ☁ để tạo.'); return true; }
    if (!c.ok && p.op === 'register' && c.status === 409) { say('Tên này đã có trên đám mây. Bấm ☁ để đăng nhập hoặc chọn tên khác.'); return true; }
    if (!c.ok) { say(c.error || 'Không kết nối được đám mây.'); return true; }
    setSess({ token: c.token, username: c.user.username });
    if (p.op === 'register') { Object.keys(guest()).forEach((k) => { dirty[k] = 1; }); await flush(false); say('Đã tạo tài khoản đám mây.'); } else { await pull(); }
    return true;
  }
  function guest() { const o = {}, u = curUser(); if (!u) return o; const p = 'u.' + u + '.'; try { for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k && k.indexOf(p + 'sgk.') === 0) { const b = k.slice(p.length); if (!NO_SYNC[b]) o[b] = 1; } } } catch (e) { /* bỏ qua */ } return o; }

  /* ---------- Hộp thoại ☁ ---------- */
  let dlg = null, statusEl = null;
  function setStatus(t) { if (statusEl) statusEl.textContent = t; }
  function build() {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'cloudbtn'; btn.setAttribute('aria-label', 'Lưu đám mây'); btn.title = 'Lưu tài khoản và tiến độ lên đám mây'; btn.textContent = '☁';
    btn.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:60;width:44px;height:44px;border-radius:50%;border:2px solid #1cb0f6;background:#fff;color:#1cb0f6;font-size:22px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.18)';
    btn.addEventListener('click', openDlg);
    document.body.appendChild(btn);
  }
  function openDlg() {
    if (!dlg) { dlg = document.createElement('dialog'); dlg.style.cssText = 'border:0;border-radius:16px;padding:20px;max-width:420px;width:92vw;box-shadow:0 12px 40px rgba(0,0,0,.3)'; document.body.appendChild(dlg); dlg.addEventListener('click', onClick); }
    render(); if (!dlg.open) dlg.showModal();
  }
  function render() {
    const on = isOn(), s = sess(), me = window.Auth.user(), is = linked();
    const inp = 'display:block;width:100%;box-sizing:border-box;margin:4px 0 10px;padding:9px;border:2px solid #d0d7de;border-radius:10px;font-size:16px';
    const bt = (a, t, c) => '<button type="button" data-a="' + a + '" style="margin:4px 6px 0 0;padding:9px 14px;border:0;border-radius:10px;font-weight:700;cursor:pointer;background:' + (c || '#1cb0f6') + ';color:#fff">' + t + '</button>';
    let h = '<h2 style="margin:0 0 6px;font-size:20px">☁ Lưu trên đám mây</h2>';
    if (!on) {
      h += '<p style="margin:0 0 10px;line-height:1.5">Khi bật, tên, mật khẩu (đã mã hoá) và tiến độ học được lưu trên máy chủ để dùng ở nhiều thiết bị. Chỉ bật khi có sự đồng ý của học sinh và phụ huynh/giáo viên. Không nhập thông tin nhạy cảm.</p>' + bt('on', 'Bật lưu đám mây');
    } else {
      h += '<p id="cloud-st" style="margin:0 0 10px;color:#555">' + esc(is ? 'Đang liên kết với tài khoản đám mây "' + s.username + '".' : 'Chưa đăng nhập đám mây.') + '</p>';
      if (!is) {
        h += '<label>Tên đăng nhập<input data-f="u" autocomplete="username" value="' + esc(me ? me.username : '') + '" style="' + inp + '"></label>' +
          '<label>Mật khẩu<input data-f="p" type="password" maxlength="64" autocomplete="current-password" style="' + inp + '"></label>' +
          '<label data-reg style="display:none">Họ và tên (chỉ khi tạo mới)<input data-f="n" value="' + esc(me ? me.name : '') + '" style="' + inp + '"></label>' +
          bt('login', 'Đăng nhập đám mây') + bt('reg', 'Tạo tài khoản đám mây', '#58cc02');
      } else { h += bt('sync', 'Đồng bộ ngay') + bt('out', 'Đăng xuất đám mây', '#ff9600'); }
      h += bt('off', 'Tắt', '#8b949e');
    }
    h += '<p style="margin:12px 0 0"><button type="button" data-a="close" style="border:0;background:none;color:#555;cursor:pointer;text-decoration:underline">Đóng</button></p>';
    dlg.innerHTML = h; statusEl = dlg.querySelector('#cloud-st');
  }
  const fv = (f) => { const e = dlg.querySelector('[data-f="' + f + '"]'); return e ? e.value : ''; };
  async function onClick(e) {
    const a = e.target && e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
    if (a === 'close') return dlg.close();
    if (a === 'on') { try { raw.set.call(LS, ON, '1'); } catch (er) { /* bỏ qua */ } return render(); }
    if (a === 'off') { try { raw.set.call(LS, ON, '0'); } catch (er) { /* bỏ qua */ } return render(); }
    if (a === 'sync') { setStatus('Đang đồng bộ…'); const r = await pull(); return setStatus(r.ok ? 'Đã đồng bộ.' : (r.error || 'Lỗi')); }
    if (a === 'out') { await api('POST', '/logout'); setSess(null); return render(); }
    const u = fv('u').trim().toLowerCase(), p = fv('p');
    if (a === 'reg') { const row = dlg.querySelector('[data-reg]'); if (row && row.style.display === 'none') { row.style.display = 'block'; return setStatus('Nhập họ và tên rồi bấm "Tạo tài khoản đám mây" lần nữa.'); } }
    setStatus('Đang xử lý…');
    const r = a === 'reg' ? await api('POST', '/register', { name: fv('n'), username: u, pin: p, role: (window.Auth.user() || {}).role || 'student' }) : await api('POST', '/login', { username: u, pin: p });
    if (!r.ok) return setStatus(r.error || 'Không thực hiện được.');
    setSess({ token: r.token, username: r.user.username });
    internal = true;
    try {
      const have = window.Auth.users().some((x) => x.username === r.user.username);
      if (!have) { const g = oReg.call(A, { name: r.user.name, username: r.user.username, role: r.user.role, pin: p, migrate: false }); if (!g.ok) { internal = false; return setStatus(g.error); } }
      else if (curUser() !== r.user.username) { const g = oLogin.call(A, r.user.username, p); if (!g.ok) { internal = false; return setStatus('Tài khoản trên máy này có mật khẩu khác với đám mây: ' + g.error); } }
    } finally { internal = false; }
    stash({ op: a === 'reg' ? 'push' : 'pull', u: r.user.username });
    window.location.reload();
  }

  /* ---------- Khởi động ---------- */
  api('GET', '/ping').then((r) => {
    available = !!(r && r.ok);
    if (!available) return;
    if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
    runPending().catch(() => false).then((did) => { if (!did && isOn() && linked()) pull(); syncProfile(); });
  });

  /* Đăng nhập tài khoản chỉ có trên đám mây (máy này chưa có): trả về {ok} hoặc {ok:false,error}, thành công thì tải lại trang. */
  async function remoteLogin(u, p) {
    u = String(u || '').trim().toLowerCase();
    if (!available) return { ok: false, error: 'Chưa kết nối được máy chủ. Kiểm tra mạng rồi thử lại.' };
    const r = await api('POST', '/login', { username: u, pin: p });
    if (!r.ok) return { ok: false, error: r.status === 404 ? 'Không tìm thấy tên đăng nhập này.' : (r.error || 'Sai tên đăng nhập hoặc mật khẩu.') };
    setSess({ token: r.token, username: r.user.username });
    internal = true;
    try {
      const have = window.Auth.users().some((x) => x.username === r.user.username);
      const g = have ? oLogin.call(A, r.user.username, p) : oReg.call(A, { name: r.user.name, username: r.user.username, role: r.user.role, pin: p, migrate: false });
      if (!g.ok) return { ok: false, error: g.error };
      if (!have) { const g2 = oLogin.call(A, r.user.username, p); if (g2 && !g2.ok && curUser() !== r.user.username) return { ok: false, error: g2.error }; }
    } finally { internal = false; }
    stash({ op: 'pull', u: r.user.username });
    return { ok: true };
  }
  window.Cloud = {
    remoteLogin: remoteLogin,
    available: () => available, enabled: () => isOn() && linked(), sync: pull,
    lessons: (subject) => api('GET', '/lessons' + (subject ? '?subject=' + encodeURIComponent(subject) : '')),
    lesson: (id) => api('GET', '/lessons/' + encodeURIComponent(id)),
    glossary: (q) => api('GET', '/glossary?q=' + encodeURIComponent(q || '')),
    leaderboard: () => api('GET', '/leaderboard'),
    rankMore: () => api('GET', '/rank/more'),
    admin: (method, path, body) => api(method, '/admin' + path, body),
    call: (method, path, body) => api(method, path, body)
  };
})();

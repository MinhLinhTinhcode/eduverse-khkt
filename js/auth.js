/* ==========================================================================
   TÀI KHOẢN CỤC BỘ (Local account system)
   --------------------------------------------------------------------------
   Không có máy chủ. Mọi thứ nằm trong localStorage của trình duyệt.

   - Danh sách tài khoản:  eduverse_users  (mảng {username, name, role, salt, hash, created})
   - Tài khoản đang dùng:  eduverse_session (username) — không có thì là "Khách".
   - TÁCH DỮ LIỆU THEO NGƯỜI DÙNG: các mô-đun cũ đều lưu dưới khoá "sgk.*". Mô-đun
     này chặn getItem/setItem/removeItem của localStorage và đổi "sgk.x" thành
     "u.<username>.sgk.x" khi đang đăng nhập, nên XP, cấp độ, thẻ ôn từ, nhiệm vụ,
     bài tập đã giao, kết quả… của mỗi người nằm riêng mà KHÔNG phải sửa các mô-đun cũ.
     Vì vậy auth.js phải nạp TRƯỚC mọi mô-đun khác đọc dữ liệu.
     Khách (chưa đăng nhập) dùng khoá cũ không tiền tố, nên dữ liệu cũ không mất.
     Ngoại lệ dùng chung cả máy: sgk.board (bảng xếp hạng trên máy).
   - Đăng nhập / đăng xuất / khôi phục xong sẽ tải lại trang để mọi mô-đun nạp lại
     đúng dữ liệu của người đó.

   GHI CHÚ AN TOÀN (nói thẳng): đây là tài khoản trên MỘT TRÌNH DUYỆT, không phải
   tài khoản trên máy chủ. Mã PIN 4 số chỉ ngăn người khác vô tình dùng nhầm tài
   khoản, không chống được người cố ý (dữ liệu nằm trong localStorage, mã PIN chỉ có
   10 000 khả năng). Ai đăng ký "Giáo viên" cũng được. "Mã tài khoản" chứa dấu vết
   PIN và toàn bộ tiến độ, hãy giữ kín như mật khẩu. Không đưa dữ liệu nhạy cảm vào.

   API: Auth.user(), Auth.users(), Auth.register(o), Auth.login(u, pin), Auth.logout(),
        Auth.exportToken(), Auth.importToken(text, {overwrite}), Auth.level(),
        Auth.chip(variant), Auth.loginButton(variant), Auth.open(tab), Auth.notice(msg)
   ========================================================================== */
(function () {
  'use strict';
  const USERS = 'eduverse_users', SESSION = 'eduverse_session', LOCK = 'eduverse_lock';
  const SHARED = { 'sgk.board': 1 };                          // dùng chung cả máy
  const NO_EXPORT = { 'sgk.ai.cfg': 1, 'sgk.ai.cache': 1 };   // khoá API và bộ nhớ đệm không đưa vào mã
  const NAME_RE = /^[a-z0-9_]{3,20}$/, PIN_RE = /^\d{4}$/, TOKEN = 'EVA1.';
  /* Mật khẩu mới: 6–64 kí tự, có ít nhất 1 chữ và 1 số. PIN 4 số cũ vẫn đăng nhập được nhưng sẽ được nhắc đổi. */
  const pwErr = (v) => { v = String(v || ''); if (v.length < 6 || v.length > 64) return 'Mật khẩu cần từ 6 đến 64 kí tự.'; if (!/[A-Za-z\u00C0-\u1EF9]/.test(v) || !/\d/.test(v)) return 'Mật khẩu cần có ít nhất 1 chữ cái và 1 chữ số.'; return ''; };
  const UPG = 'eduverse_pw_old';
  const ROLE_VI = { student: 'Học sinh', teacher: 'Giáo viên' }, ROLE_SHORT = { student: 'HS', teacher: 'GV' };

  /* ---------- Truy cập localStorage nguyên bản (không qua bộ chặn) ---------- */
  let LS = null;
  try { LS = window.localStorage; } catch (e) { LS = null; }
  const proto = window.Storage && window.Storage.prototype;
  const rawGet = proto && proto.getItem, rawSet = proto && proto.setItem, rawDel = proto && proto.removeItem;
  const rg = (k) => { try { return LS ? rawGet.call(LS, k) : null; } catch (e) { return null; } };
  const rs = (k, v) => { try { if (LS) rawSet.call(LS, k, v); return true; } catch (e) { return false; } };
  const rd = (k) => { try { if (LS) rawDel.call(LS, k); } catch (e) { /* bỏ qua */ } };
  const rkeys = () => { const a = []; try { for (let i = 0; LS && i < LS.length; i++) a.push(LS.key(i)); } catch (e) { /* bỏ qua */ } return a; };
  const readJSON = (k, d) => { try { const v = JSON.parse(rg(k)); return v == null ? d : v; } catch (e) { return d; } };

  /* ---------- Băm PIN (cyrb53 lặp nhiều vòng; đủ để không lưu PIN dạng rõ) ---------- */
  function cyrb53(str, seed) {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }
  const hashPin = (pin, salt, username) => { let h = salt + ':' + username + ':' + pin; for (let i = 0; i < 3000; i++) h = cyrb53(h, i & 7); return h; };
  const makeSalt = () => { try { const a = new Uint32Array(3); window.crypto.getRandomValues(a); return Array.prototype.map.call(a, (n) => n.toString(36)).join(''); } catch (e) { return Math.random().toString(36).slice(2) + Date.now().toString(36); } };

  /* ---------- Danh sách tài khoản ---------- */
  const listUsers = () => { const a = readJSON(USERS, []); return Array.isArray(a) ? a.filter((u) => u && NAME_RE.test(u.username || '')) : []; };
  const saveUsers = (a) => rs(USERS, JSON.stringify(a));
  const findUser = (name) => listUsers().find((u) => u.username === name) || null;

  let current = null;
  { const s = rg(SESSION); if (s) current = findUser(s); }

  /* ---------- Bộ chặn: đổi khoá sgk.* theo tài khoản đang dùng ---------- */
  const prefix = (u) => 'u.' + u + '.';
  const mapKey = (k) => (current && typeof k === 'string' && k.indexOf('sgk.') === 0 && !SHARED[k] ? prefix(current.username) + k : k);
  if (proto && rawGet) {
    const wrap = (name, orig) => {
      proto[name] = function (k, v) {
        if (this === LS) k = mapKey(k);
        return arguments.length > 1 ? orig.call(this, k, v) : orig.call(this, k);
      };
    };
    wrap('getItem', rawGet); wrap('setItem', rawSet); wrap('removeItem', rawDel);
  }

  /* Khoá dữ liệu của một tài khoản: {"sgk.prog": "...", ...} */
  function dataOf(username, forExport) {
    const p = prefix(username), out = {};
    rkeys().forEach((k) => { if (k.indexOf(p) === 0) { const base = k.slice(p.length); if (base.indexOf('sgk.') === 0 && !(forExport && NO_EXPORT[base])) out[base] = rg(k); } });
    return out;
  }
  function clearData(username) { const p = prefix(username); rkeys().forEach((k) => { if (k.indexOf(p) === 0) rd(k); }); }
  function writeData(username, d) { const p = prefix(username); Object.keys(d).forEach((k) => rs(p + k, d[k])); }
  /* Dữ liệu "Khách" hiện có trên máy này (khoá không tiền tố). */
  function guestData() { const o = {}; rkeys().forEach((k) => { if (k.indexOf('sgk.') === 0 && !SHARED[k] && !NO_EXPORT[k]) o[k] = rg(k); }); return o; }

  const progOf = (username) => { try { return JSON.parse(rg(prefix(username) + 'sgk.prog')) || {}; } catch (e) { return {}; } };
  const levelOf = (username) => Math.floor((Number(progOf(username).xp) || 0) / 100) + 1;
  const xpOf = (username) => Number(progOf(username).xp) || 0;

  const reload = () => { window.location.reload(); };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BASE_AV = ['😀', '😎', '🤓', '🦊', '🐼', '🐯', '🐸', '🦉', '🐙', '🦄', '🚀', '⚡', '🌟', '🎮', '📚', '🔬'];
  const AVATARS = BASE_AV.concat(['🐧', '🦋', '🐢', '🦁', '🌈', '🔥', '🎯', '🧠', '🪐', '🐉', '👑', '🏆', '🤖', '🧙', '🧮', '🦅', '💎', '🧬', '🛸', '👟', '🌠', '🌙']);   // 12 ảnh mua bằng xu, 7 ảnh mở bằng thành tích
  const HUES = ['#1cb0f6', '#58cc02', '#ff9600', '#ce82ff', '#ff4b4b', '#14b8a6', '#0ea5e9', '#84cc16', '#f43f5e', '#6366f1', '#0f172a', '#eab308',
    'linear-gradient(135deg,#111 50%,#fff 50%)', 'linear-gradient(135deg,#0b0b0f,#7c3aed)', 'repeating-conic-gradient(#111 0 25%,#fff 0 50%) 0 0/14px 14px', 'linear-gradient(135deg,#ff4b4b,#ff9600,#eab308,#58cc02,#1cb0f6,#ce82ff)', 'linear-gradient(135deg,#fde68a,#eab308,#b45309)', 'linear-gradient(135deg,#14b8a6,#6366f1,#ec4899)'];   // 6 màu mua bằng xu, 6 màu mở bằng thành tích
  const FREE_AV = ['😀', '🦊', '🐼'], FREE_HUE = [0, 1];   // ảnh và màu mặc định (còn lại mua bằng xu hoặc mở bằng thành tích)
  const owned = (id) => { try { return !window.Coins || window.Coins.owns(id); } catch (e) { return true; } };
  const priceOf = (id) => { try { const it = window.Coins && window.Coins.items.find((x) => x.id === id); return it ? it.price : 0; } catch (e) { return 0; } };
  const lockMsg = (id) => { try { const h = window.Coins && window.Coins.hint(id); return h ? 'Món này mở bằng thành tích: ' + h + '.' : 'Món này cần ' + priceOf(id) + ' xu. Mua ở Cửa hàng.'; } catch (e) { return 'Món này chưa mở.'; } };
  const avText = (u) => (u.avatar && AVATARS.indexOf(u.avatar) >= 0 ? u.avatar : initial(u.name));
  const avHTML = (u, lg) => '<span class="acct__av' + (lg ? ' acct__av--lg' : '') + (/^[a-z]{2,12}$/.test(u.frame || '') ? ' fr-' + u.frame : '') + '"' + (typeof u.hue === 'number' && HUES[u.hue] ? ' style="background:' + HUES[u.hue] + '"' : '') + ' aria-hidden="true">' + esc(avText(u)) + '</span>';
  const initial = (n) => (String(n || '?').trim().split(/\s+/).pop() || '?').charAt(0).toUpperCase();

  /* ---------- Khoá tạm khi nhập sai PIN nhiều lần ---------- */
  function lockLeft(username) { const l = readJSON(LOCK, {})[username]; return l && l.until > Date.now() ? Math.ceil((l.until - Date.now()) / 1000) : 0; }
  function failPin(username) {
    const all = readJSON(LOCK, {}), l = all[username] || { n: 0, until: 0 };
    l.n += 1; if (l.n >= 5) { l.until = Date.now() + 30000; l.n = 0; }
    all[username] = l; rs(LOCK, JSON.stringify(all));
  }
  function okPin(username) { const all = readJSON(LOCK, {}); delete all[username]; rs(LOCK, JSON.stringify(all)); }

  /* ======================================================================
     Nghiệp vụ
     ====================================================================== */
  function register(o) {
    const name = String(o.name || '').trim().replace(/\s+/g, ' ');
    const username = String(o.username || '').trim().toLowerCase();
    const role = o.role === 'teacher' ? 'teacher' : 'student', pin = String(o.pin || '');
    if (name.length < 2 || name.length > 50) return { ok: false, error: 'Họ và tên cần từ 2 đến 50 kí tự.' };
    if (!NAME_RE.test(username)) return { ok: false, error: 'Tên đăng nhập gồm 3–20 kí tự: chữ thường không dấu, số hoặc dấu gạch dưới, viết liền.' };
    { const pe = pwErr(pin); if (pe) return { ok: false, error: pe }; }
    if (findUser(username)) return { ok: false, error: 'Tên đăng nhập này đã có trên máy. Hãy chọn tên khác.' };
    const salt = makeSalt();
    const acc = { username: username, name: name, role: role, salt: salt, hash: hashPin(pin, salt, username), created: Date.now() };
    const all = listUsers(); all.push(acc);
    if (!saveUsers(all)) return { ok: false, error: 'Trình duyệt đang chặn lưu dữ liệu, không tạo được tài khoản.' };
    clearData(username);
    const base = o.migrate ? guestData() : {};
    base['sgk.role'] = role;
    base['sgk.teacher.on'] = JSON.stringify(role === 'teacher');
    let prog = {}; try { prog = JSON.parse(base['sgk.prog'] || '{}') || {}; } catch (e) { prog = {}; }
    if (!prog.nick) prog.nick = username;                    // biệt danh = tên đăng nhập, không phải họ tên thật
    base['sgk.prog'] = JSON.stringify(Object.assign({ xp: 0, days: [], best: {} }, prog));
    writeData(username, base);
    rs(SESSION, username);
    return { ok: true, user: acc };
  }

  function login(username, pin) {
    const acc = findUser(String(username || '').toLowerCase());
    if (!acc) return { ok: false, error: 'Không tìm thấy tài khoản này.' };
    const left = lockLeft(acc.username);
    if (left) return { ok: false, error: 'Nhập sai nhiều lần. Hãy thử lại sau ' + left + ' giây.' };
    if (hashPin(String(pin || ''), acc.salt, acc.username) !== acc.hash) { failPin(acc.username); return { ok: false, error: 'Mật khẩu chưa đúng.' }; }
    okPin(acc.username);
    try { if (PIN_RE.test(String(pin || ''))) window.sessionStorage.setItem(UPG, String(pin)); else window.sessionStorage.removeItem(UPG); } catch (e) { /* bỏ qua */ }
    rs(prefix(acc.username) + 'sgk.role', acc.role);
    rs(SESSION, acc.username);
    return { ok: true, user: acc };
  }

  function logout() { rd(SESSION); }

  /* ---------- Cập nhật hồ sơ ---------- */
  function updateUser(patch) {
    if (!current) return false;
    const all = listUsers().map((u) => (u.username === current.username ? Object.assign({}, u, patch) : u));
    if (!saveUsers(all)) return false;
    current = findUser(current.username);
    try { window.dispatchEvent(new CustomEvent('eduverse-profile')); } catch (e) { /* bỏ qua */ }
    try { refreshChips(); } catch (e) { /* bỏ qua */ }
    return true;
  }
  function checkPin(pin) {
    const left = lockLeft(current.username);
    if (left) return { ok: false, error: 'Nhập sai nhiều lần. Hãy thử lại sau ' + left + ' giây.' };
    if (hashPin(String(pin || ''), current.salt, current.username) !== current.hash) { failPin(current.username); return { ok: false, error: 'Mật khẩu hiện tại chưa đúng.' }; }
    okPin(current.username); return { ok: true };
  }
  function changePin(oldPin, newPin) {
    if (!current) return { ok: false, error: 'Chưa đăng nhập.' };
    const c = checkPin(oldPin); if (!c.ok) return c;
    { const pe = pwErr(newPin); if (pe) return { ok: false, error: pe }; }
    if (String(newPin) === String(oldPin)) return { ok: false, error: 'Mật khẩu mới cần khác mật khẩu cũ.' };
    const salt = makeSalt();
    return updateUser({ salt: salt, hash: hashPin(String(newPin), salt, current.username) }) ? { ok: true } : { ok: false, error: 'Không lưu được, trình duyệt đang chặn.' };
  }
  function resetProgress() {
    const u = current; clearData(u.username);
    const base = { 'sgk.role': u.role, 'sgk.teacher.on': JSON.stringify(u.role === 'teacher'), 'sgk.prog': JSON.stringify({ nick: u.username, xp: 0, days: [], best: {} }) };
    writeData(u.username, base);
  }
  function deleteAccount() {
    const u = current; saveUsers(listUsers().filter((x) => x.username !== u.username)); clearData(u.username); logout();
  }

  /* ---------- Mã chuyển thiết bị ---------- */
  const b64 = (s) => window.btoa(unescape(encodeURIComponent(s)));
  const unb64 = (s) => decodeURIComponent(escape(window.atob(s)));
  function exportToken() {
    if (!current) return '';
    const u = { username: current.username, name: current.name, role: current.role, salt: current.salt, hash: current.hash };
    if (current.avatar) u.avatar = current.avatar; if (typeof current.hue === 'number') u.hue = current.hue; if (current.plate) u.plate = current.plate; if (current.frame) u.frame = current.frame;
    const d = dataOf(current.username, true);
    const body = { v: 1, t: Date.now(), xp: xpOf(current.username), u: u, d: d };
    body.c = cyrb53(JSON.stringify(u) + JSON.stringify(d), 11);
    return TOKEN + b64(JSON.stringify(body));
  }
  function parseToken(text) {
    const t = String(text || '').replace(/\s+/g, '');
    if (t.indexOf(TOKEN) !== 0) return { ok: false, error: 'Đây không phải mã tài khoản (phải bắt đầu bằng EVA1.).' };
    let body;
    try { body = JSON.parse(unb64(t.slice(TOKEN.length))); } catch (e) { return { ok: false, error: 'Mã bị sai hoặc bị cắt mất. Hãy sao chép lại đủ toàn bộ mã.' }; }
    if (!body || body.v !== 1 || !body.u || !body.d || typeof body.d !== 'object') return { ok: false, error: 'Mã không đúng định dạng.' };
    const u = body.u;
    if (!NAME_RE.test(u.username || '') || !u.name || !u.salt || !u.hash || (u.role !== 'student' && u.role !== 'teacher')) return { ok: false, error: 'Thông tin tài khoản trong mã không hợp lệ.' };
    if (body.c !== cyrb53(JSON.stringify(u) + JSON.stringify(body.d), 11)) return { ok: false, error: 'Mã bị sửa hoặc hỏng, không khôi phục được.' };
    const keys = Object.keys(body.d);
    if (keys.some((k) => k.indexOf('sgk.') !== 0 || typeof body.d[k] !== 'string')) return { ok: false, error: 'Dữ liệu trong mã không hợp lệ.' };
    return { ok: true, body: body };
  }
  function importToken(text, opts) {
    const r = parseToken(text); if (!r.ok) return r;
    const u = r.body.u, exists = findUser(u.username);
    if (exists && !(opts && opts.overwrite)) return { ok: false, exists: true, username: u.username, error: 'Tài khoản "' + u.username + '" đã có trên máy này.' };
    const acc = { username: u.username, name: String(u.name).slice(0, 50), role: u.role, salt: u.salt, hash: u.hash, created: Date.now() };
    if (AVATARS.indexOf(u.avatar) >= 0) acc.avatar = u.avatar; if (typeof u.hue === 'number' && HUES[u.hue]) acc.hue = u.hue; if (/^[a-z]{2,12}$/.test(u.plate || '')) acc.plate = u.plate; if (/^[a-z]{2,12}$/.test(u.frame || '')) acc.frame = u.frame;
    const all = listUsers().filter((x) => x.username !== acc.username); all.push(acc);
    if (!saveUsers(all)) return { ok: false, error: 'Trình duyệt đang chặn lưu dữ liệu.' };
    clearData(acc.username); writeData(acc.username, r.body.d);
    rs(prefix(acc.username) + 'sgk.role', acc.role);
    rs(SESSION, acc.username);
    return { ok: true, user: acc };
  }

  /* ======================================================================
     Giao diện: nút / thẻ trên thanh điều hướng và hộp thoại <dialog>
     ====================================================================== */
  function notice(msg) {
    const box = document.getElementById('toast'); if (!box) { return; }
    box.textContent = msg; box.classList.add('is-show');
    window.setTimeout(() => box.classList.remove('is-show'), 3600);
  }
  function chip(variant) {
    if (!current) return '';
    return '<button type="button" class="acct' + (variant === 'compact' ? ' acct--compact' : '') + '" data-auth-open="profile" aria-haspopup="dialog" title="Hồ sơ và tài khoản">' +
      avHTML(current) +
      '<span class="acct__t"><b>' + esc(current.name) + '</b><small>' + ROLE_SHORT[current.role] + ' · Cấp ' + levelOf(current.username) + '</small></span></button>';
  }
  function loginButton(variant) {
    return '<button type="button" class="btn btn--primary btn--sm acct__login" data-auth-open="login">' +
      '<span aria-hidden="true">🔐</span><span class="acct__lt">' + (variant === 'compact' ? 'Đăng nhập' : 'Đăng nhập / Tạo tài khoản') + '</span></button>';
  }

  let dlg = null;
  function ensureDialog() {
    if (dlg && dlg.isConnected) return dlg;
    dlg = document.createElement('dialog');
    dlg.className = 'auth'; dlg.setAttribute('aria-labelledby', 'auth-title');
    document.body.appendChild(dlg);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });          // bấm nền để đóng
    return dlg;
  }
  const field = (id, label, input, hint) => '<label class="auth__f" for="' + id + '"><span>' + label + '</span>' + input + (hint ? '<small>' + hint + '</small>' : '') + '</label>';
  const msg = (id) => '<p class="auth__msg" id="' + id + '" role="alert" aria-live="assertive"></p>';

  function tabsHTML(active) {
    const t = (id, label) => '<button type="button" class="auth__tab' + (active === id ? ' is-on' : '') + '" role="tab" aria-selected="' + (active === id) + '" data-auth-tab="' + id + '">' + label + '</button>';
    return '<div class="auth__tabs" role="tablist">' + t('login', 'Đăng nhập') + t('register', 'Tạo tài khoản mới') + t('restore', 'Khôi phục từ mã') + '</div>';
  }
  function panelLogin() {
    const us = listUsers();
    const list = us.map((u, i) => '<label class="auth__acct"><input type="radio" name="auth-who" value="' + esc(u.username) + '"' + (i === 0 ? ' checked' : '') + '>' +
      avHTML(u) + '<span class="auth__who"><b>' + esc(u.name) + '</b><small>@' + esc(u.username) + ' · ' + ROLE_VI[u.role] + ' · Cấp ' + levelOf(u.username) + '</small></span></label>').join('');
    return '<form class="auth__form" data-auth-login autocomplete="off">' +
      (us.length ? '<div class="auth__list" role="radiogroup" aria-label="Chọn tài khoản">' + list + '</div>' : '') +
      field('auth-user-l', us.length ? 'Hoặc nhập tên đăng nhập khác (tài khoản ở máy khác)' : 'Tên đăng nhập', '<input id="auth-user-l" name="user" type="text" maxlength="20" autocapitalize="off" spellcheck="false" autocomplete="username"' + (us.length ? '' : ' required') + '>', us.length ? 'Để trống nếu muốn dùng tài khoản đã chọn ở trên.' : 'Tên đăng nhập bạn đã tạo, ví dụ hocsinh01.') +
      field('auth-pin', 'Mật khẩu', '<input id="auth-pin" name="pin" type="password" maxlength="64" autocomplete="current-password" required>') +
      msg('auth-msg-l') + '<div class="auth__act"><button type="submit" class="btn btn--primary">Đăng nhập</button><button type="button" class="btn btn--ghost" data-auth-close>Dùng với tư cách Khách</button></div></form>';
  }
  function panelRegister() {
    const hasGuest = Object.keys(guestData()).length > 0 && !current;
    return '<form class="auth__form" data-auth-register autocomplete="off">' +
      field('auth-name', 'Họ và tên thật', '<input id="auth-name" name="name" type="text" maxlength="50" autocomplete="off" required>') +
      field('auth-user', 'Tên đăng nhập', '<input id="auth-user" name="username" type="text" maxlength="20" autocapitalize="off" spellcheck="false" autocomplete="off" required>', 'Viết liền, không dấu: chữ thường, số hoặc dấu gạch dưới (3–20 kí tự).') +
      field('auth-pin2', 'Mật khẩu', '<input id="auth-pin2" name="pin" type="password" minlength="6" maxlength="64" autocomplete="new-password" required>', 'Từ 6 kí tự, có ít nhất 1 chữ cái và 1 chữ số. Hãy nhớ mật khẩu này, mình không xem lại được.') +
      (hasGuest ? '<label class="auth__chk"><input type="checkbox" name="migrate" checked><span>Chuyển điểm XP và tiến độ đang có trên máy này (Khách) vào tài khoản mới</span></label>' : '') +
      msg('auth-msg-r') + '<div class="auth__act"><button type="submit" class="btn btn--primary">Tạo tài khoản</button></div></form>';
  }
  function panelRestore() {
    return '<form class="auth__form" data-auth-restore>' +
      '<p class="auth__hint">Dán <b>mã tài khoản</b> (bắt đầu bằng <code>EVA1.</code>) xuất từ thiết bị khác. Tài khoản và tiến độ sẽ được khôi phục trên máy này.</p>' +
      field('auth-code', 'Mã tài khoản', '<textarea id="auth-code" name="code" rows="4" spellcheck="false" autocomplete="off" required></textarea>') +
      msg('auth-msg-s') + '<div class="auth__act"><button type="submit" class="btn btn--primary">Khôi phục</button></div></form>';
  }
  let ptab = 'me';
  const PTABS = [['me', '👤 Hồ sơ'], ['badges', '🏅 Thành tích'], ['set', '⚙️ Cài đặt'], ['move', '📲 Chuyển máy']];
  const fmtDate = (t) => { const d = new Date(t || Date.now()); return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); };
  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const stat = (n, l, i) => '<div><dt>' + (i ? '<span aria-hidden="true">' + i + '</span> ' : '') + l + '</dt><dd>' + n + '</dd></div>';

  function tabMe(u) {
    const pr = progOf(u.username), xp = Number(pr.xp) || 0, lv = Math.floor(xp / 100) + 1, into = xp % 100;
    const days = Array.isArray(pr.days) ? pr.days : [], have = {}; days.forEach((d) => { have[d] = 1; });
    const st = window.Practice && window.Practice.stats ? window.Practice.stats() : { streak: 0, modes: [] };
    const tot = window.SRS && window.SRS.totals ? window.SRS.totals() : { reviews: 0, mastered: 0 };
    const lessons = Object.keys(pr.best || {}).length;
    const cells = []; const now = new Date();
    for (let i = 27; i >= 0; i--) { const d = new Date(now); d.setDate(now.getDate() - i); const k = ymd(d); cells.push('<li class="cal__d' + (have[k] ? ' is-on' : '') + (i === 0 ? ' is-today' : '') + '" title="' + k + (have[k] ? ': đã học' : '') + '"></li>'); }
    const last28 = cells.filter((c) => c.indexOf('is-on') > -1).length;
    return '<div class="auth__lv"><p class="auth__lvt"><b>Cấp ' + lv + '</b><span>' + into + '/100 XP · còn ' + (100 - into) + ' XP lên cấp ' + (lv + 1) + '</span></p><span class="auth__lvb" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + into + '"><i style="width:' + into + '%"></i></span></div>' +
      '<dl class="auth__stats auth__stats--6">' + stat(xp, 'Điểm XP', '⭐') + stat(st.streak || 0, 'Chuỗi ngày', '🔥') + stat(days.length, 'Ngày đã học', '📅') + stat(lessons, 'Bài đã làm', '📝') + stat(tot.mastered || 0, 'Từ thành thạo', '🧠') + stat(tot.reviews || 0, 'Lượt trả lời từ', '💬') + '</dl>' +
      '<section class="auth__sec"><h3>28 ngày gần nhất <small>(học ' + last28 + ' ngày)</small></h3><ul class="cal" aria-label="Lịch học 28 ngày">' + cells.join('') + '</ul></section>' +
      '<p class="auth__hint">Tham gia từ ' + fmtDate(u.created) + '. Dữ liệu chỉ lưu trên trình duyệt này, hãy xuất mã ở tab “Chuyển máy” để sao lưu.</p>';
  }
  function tabBadges() {
    const Q = window.Quests;
    if (!Q || !Q.badges) return '<p class="auth__hint">Chưa tải được phần huy hiệu.</p>';
    let have = {}; try { have = JSON.parse(window.localStorage.getItem('sgk.badges') || '{}') || {}; } catch (e) { have = {}; }
    const n = Q.badges.filter((b) => have[b.id]).length;
    return '<p class="auth__hint">Đã mở <b>' + n + '/' + Q.badges.length + '</b> huy hiệu. Bấm vào huy hiệu để xem cách mở.</p><ul class="bgrid">' +
      Q.badges.map((b) => '<li class="bgrid__i' + (have[b.id] ? ' is-on' : '') + '"><span class="bgrid__ico" aria-hidden="true">' + (have[b.id] ? b.ico : '🔒') + '</span><b>' + esc(b.vi) + '</b><small>' + (have[b.id] ? 'Mở ngày ' + esc(have[b.id]) : esc(b.need)) + '</small></li>').join('') + '</ul>';
  }
  function tabSet(u) {
    const soundOn = (() => { try { return window.localStorage.getItem('sgk.sound') !== '0'; } catch (e) { return true; } })();
    const avs = '<button type="button" class="avp' + (!u.avatar ? ' is-on' : '') + '" data-auth-av="" aria-label="Dùng chữ cái đầu của tên">' + esc(initial(u.name)) + '</button>' +
      AVATARS.map((a) => { const lock = FREE_AV.indexOf(a) < 0 && !owned('av:' + a); return '<button type="button" class="avp' + (u.avatar === a ? ' is-on' : '') + (lock ? ' is-lock' : '') + '" data-auth-av="' + a + '" aria-label="Ảnh đại diện ' + a + (lock ? ', chưa mở' : '') + '">' + a + (lock ? '<i aria-hidden="true">🔒</i>' : '') + '</button>'; }).join('');
    const hues = HUES.map((h, i) => { const lock = FREE_HUE.indexOf(i) < 0 && !owned('hue:' + i); return '<button type="button" class="hue' + (u.hue === i ? ' is-on' : '') + (lock ? ' is-lock' : '') + '" style="background:' + h + '" data-auth-hue="' + i + '" aria-label="Màu ' + (i + 1) + (lock ? ', chưa mở' : '') + '"></button>'; }).join('');
    return '<section class="auth__sec auth__sec--first"><h3>Ảnh đại diện</h3><div class="avp__row">' + avs + '</div><div class="avp__row avp__row--c" aria-label="Màu nền">' + hues + '</div></section>' +
      '<section class="auth__sec"><h3>Tên hiển thị</h3><form class="auth__form" data-auth-rename>' + field('auth-rn', 'Họ và tên', '<input id="auth-rn" name="name" type="text" maxlength="50" value="' + esc(u.name) + '" required>') + msg('auth-msg-n') + '<div class="auth__act"><button type="submit" class="btn btn--primary btn--sm">Lưu tên</button></div></form></section>' +
      '<section class="auth__sec"><h3>Đổi mật khẩu</h3><form class="auth__form" data-auth-chpin autocomplete="off"><div class="auth__two">' +
      field('auth-op', 'Mật khẩu hiện tại', '<input id="auth-op" name="oldpin" type="password" maxlength="64" autocomplete="current-password" required>') + field('auth-np', 'Mật khẩu mới', '<input id="auth-np" name="newpin" type="password" minlength="6" maxlength="64" autocomplete="new-password" required>') + '</div>' +
      msg('auth-msg-p') + '<div class="auth__act"><button type="submit" class="btn btn--primary btn--sm">Đổi mật khẩu</button></div></form></section>' +
      '<section class="auth__sec"><h3>Khối lớp</h3><p class="auth__hint">Chọn lớp bạn đang học. Trang chủ và tiến độ sẽ hiện đúng khối này.</p>' + (window.Grade ? window.Grade.chips() : '') + '</section>' +
      '<section class="auth__sec"><h3>Âm thanh</h3><label class="auth__chk"><input type="checkbox" data-auth-sound' + (soundOn ? ' checked' : '') + '><span>Phát âm thanh khi trả lời đúng, sai và khi hoàn thành bài</span></label></section>' +
      '<section class="auth__sec auth__danger"><h3>Khu vực nguy hiểm</h3><p class="auth__hint">Hai thao tác này không hoàn tác được. Nên xuất mã sao lưu ở tab “Chuyển máy” trước.</p>' +
      '<form class="auth__form" data-auth-danger autocomplete="off">' + field('auth-dp', 'Nhập mật khẩu để xác nhận', '<input id="auth-dp" name="pin" type="password" maxlength="64" required>') + msg('auth-msg-d') +
      '<div class="auth__act"><button type="submit" class="btn btn--ghost btn--sm" value="reset">🧹 Xoá toàn bộ tiến độ</button><button type="submit" class="btn btn--sm auth__del" value="delete">🗑️ Xoá tài khoản</button></div></form></section>';
  }
  function tabMove() {
    const token = exportToken();
    return '<section class="auth__sec auth__sec--first"><h3>Mã chuyển thiết bị</h3><p class="auth__hint">Sao chép mã này sang điện thoại hoặc máy tính khác, rồi chọn “Khôi phục từ mã” để dùng tiếp. <b>Giữ kín mã</b> như mật khẩu. Mã không chứa khoá API Gemini.</p>' +
      '<div class="auth__act"><button type="button" class="btn btn--ghost btn--sm" data-auth-export>📤 Xuất mã tài khoản</button></div>' +
      '<div data-auth-exportbox hidden><textarea class="auth__code" readonly rows="4" aria-label="Mã tài khoản" data-auth-token>' + esc(token) + '</textarea>' +
      '<div class="auth__act"><button type="button" class="btn btn--primary btn--sm" data-auth-copy>Sao chép mã</button><button type="button" class="btn btn--ghost btn--sm" data-auth-download>Tải về tệp .txt</button></div></div></section>' +
      '<section class="auth__sec"><h3>Khôi phục từ mã</h3>' + panelRestore() + '</section>';
  }
  function panelProfile() {
    const u = current;
    const body = ptab === 'badges' ? tabBadges() : ptab === 'set' ? tabSet(u) : ptab === 'move' ? tabMove() : tabMe(u);
    return '<div class="auth__me">' + avHTML(u, true) +
      '<div><h2 id="auth-title" class="auth__name">' + esc(u.name) + '</h2><p class="auth__sub">@' + esc(u.username) + ' · <span class="auth__role auth__role--' + u.role + '">' + ROLE_VI[u.role] + '</span> · Cấp ' + levelOf(u.username) + '</p></div></div>' +
      '<div class="auth__tabs auth__tabs--p" role="tablist">' + PTABS.map((t) => '<button type="button" class="auth__tab' + (ptab === t[0] ? ' is-on' : '') + '" role="tab" aria-selected="' + (ptab === t[0]) + '" data-auth-ptab="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>' +
      '<div class="auth__panel auth__panel--p">' + body + '</div>' +
      '<div class="auth__act auth__act--end"><button type="button" class="btn btn--ghost" data-auth-switch>Đổi tài khoản</button><button type="button" class="btn btn--primary" data-auth-logout>Đăng xuất</button></div>';
  }

  function open(tab, sub) {
    const d = ensureDialog();
    if (sub) ptab = sub;
    if (current && tab !== 'login' && tab !== 'register' && tab !== 'restore') tab = 'profile';
    if (current && tab === 'profile') {
      d.innerHTML = '<div class="auth__box">' + closeBtn() + panelProfile() + '</div>';
    } else {
      tab = tab === 'register' || tab === 'restore' ? tab : 'login';
      d.innerHTML = '<div class="auth__box">' + closeBtn() + '<h2 id="auth-title" class="auth__title">Tài khoản</h2><p class="auth__lead">Mỗi tài khoản có điểm XP, cấp độ và bài tập riêng trên thiết bị này. Chưa cần thì cứ dùng với tư cách Khách.</p>' +
        tabsHTML(tab) + '<div class="auth__panel">' + (tab === 'register' ? panelRegister() : tab === 'restore' ? panelRestore() : panelLogin()) + '</div></div>';
    }
    if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } }
    const f = d.querySelector(current && d.querySelector('.auth__tabs--p') ? 'button.auth__tab.is-on' : 'input:not([type=radio]):not([type=checkbox]), textarea, button.auth__tab.is-on');
    if (f && f.focus) { try { f.focus(); } catch (e) { /* bỏ qua */ } }
  }
  const closeBtn = () => '<button type="button" class="auth__x" data-auth-close aria-label="Đóng">×</button>';
  const setMsg = (id, text) => { const m = dlg && dlg.querySelector('#' + id); if (m) m.textContent = text || ''; };

  document.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-auth-open],[data-auth-tab],[data-auth-close],[data-auth-logout],[data-auth-switch],[data-auth-export],[data-auth-copy],[data-auth-download],[data-auth-ptab],[data-auth-av],[data-auth-hue]') : null;
    if (!t) return;
    if (t.dataset.authPtab !== undefined) { open('profile', t.dataset.authPtab); return; }
    if (t.dataset.authAv !== undefined && t.dataset.authAv && FREE_AV.indexOf(t.dataset.authAv) < 0 && !owned('av:' + t.dataset.authAv)) { notice(lockMsg('av:' + t.dataset.authAv)); return; }
    if (t.dataset.authHue !== undefined && FREE_HUE.indexOf(Number(t.dataset.authHue)) < 0 && !owned('hue:' + Number(t.dataset.authHue))) { notice(lockMsg('hue:' + Number(t.dataset.authHue))); return; }
    if (t.dataset.authAv !== undefined) { if (updateUser({ avatar: t.dataset.authAv })) { open('profile', 'set'); refreshChips(); } return; }
    if (t.dataset.authHue !== undefined) { if (updateUser({ hue: Number(t.dataset.authHue) })) { open('profile', 'set'); refreshChips(); } return; }
    if (t.dataset.authOpen === 'profile' && t.dataset.authDirect === undefined && !t.closest('dialog')) { window.location.hash = '#/tai-khoan'; return; }
    if (t.dataset.authOpen !== undefined) { open(t.dataset.authOpen, t.dataset.authOpen === 'profile' ? 'me' : undefined); return; }
    if (t.dataset.authTab !== undefined) { open(t.dataset.authTab); return; }
    if (t.dataset.authClose !== undefined) { if (dlg) dlg.close(); return; }
    if (t.dataset.authLogout !== undefined) { logout(); reload(); return; }
    if (t.dataset.authSwitch !== undefined) { logout(); reload(); return; }
    if (t.dataset.authExport !== undefined) { const box = dlg.querySelector('[data-auth-exportbox]'); box.hidden = false; const ta = box.querySelector('textarea'); ta.value = exportToken(); ta.focus(); ta.select(); return; }
    if (t.dataset.authCopy !== undefined) {
      const ta = dlg.querySelector('[data-auth-token]'); ta.focus(); ta.select();
      const done = () => { t.textContent = 'Đã sao chép ✔'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, () => { try { document.execCommand('copy'); done(); } catch (x) { /* người dùng tự Ctrl+C */ } });
      else { try { document.execCommand('copy'); done(); } catch (x) { /* người dùng tự Ctrl+C */ } }
      return;
    }
    if (t.dataset.authDownload !== undefined) {
      const ta = dlg.querySelector('[data-auth-token]'), blob = new Blob([ta.value], { type: 'text/plain;charset=utf-8' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'ma-tai-khoan-' + (current ? current.username : 'eduverse') + '.txt'; document.body.appendChild(a); a.click(); a.remove();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
  });

  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (f.matches && f.matches('[data-auth-login]')) {
      e.preventDefault();
      const who = f.querySelector('input[name=auth-who]:checked'), typed = String(f.elements.user && f.elements.user.value || '').trim().toLowerCase();
      const uname = typed || (who ? who.value : ''), pw = f.elements.pin.value;
      const fail = (m) => { setMsg('auth-msg-l', m); f.elements.pin.value = ''; f.elements.pin.focus(); };
      if (!uname) { fail('Hãy nhập tên đăng nhập.'); return; }
      if (listUsers().some((x) => x.username === uname)) { const r = login(uname, pw); if (r.ok) reload(); else fail(r.error); return; }
      if (!window.Cloud || !window.Cloud.remoteLogin) { fail('Tài khoản này chưa có trên máy. Hãy dùng "Khôi phục từ mã" hoặc kết nối mạng.'); return; }
      setMsg('auth-msg-l', 'Đang đăng nhập…');
      window.Cloud.remoteLogin(uname, pw).then((r) => { if (r.ok) reload(); else fail(r.error); });
    } else if (f.matches && f.matches('[data-auth-register]')) {
      e.preventDefault();
      const r = register({ name: f.elements.name.value, username: f.elements.username.value, pin: f.elements.pin.value, migrate: !!(f.elements.migrate && f.elements.migrate.checked) });
      if (r.ok) reload(); else setMsg('auth-msg-r', r.error);
    } else if (f.matches && f.matches('[data-auth-rename]')) {
      e.preventDefault();
      const name = String(f.elements.name.value || '').trim().replace(/\s+/g, ' ');
      if (name.length < 2 || name.length > 50) { setMsg('auth-msg-n', 'Họ và tên cần từ 2 đến 50 kí tự.'); return; }
      if (updateUser({ name: name })) { open('profile', 'set'); refreshChips(); notice('Đã lưu tên mới.'); }
    } else if (f.matches && f.matches('[data-auth-chpin]')) {
      e.preventDefault();
      const r = changePin(f.elements.oldpin.value, f.elements.newpin.value);
      if (r.ok) { open('profile', 'set'); notice('Đã đổi mật khẩu. Mã chuyển máy cũ vẫn dùng mật khẩu cũ, hãy xuất lại mã mới.'); }
      else { setMsg('auth-msg-p', r.error); f.elements.oldpin.value = ''; f.elements.newpin.value = ''; }
    } else if (f.matches && f.matches('[data-auth-danger]')) {
      e.preventDefault();
      const act = e.submitter ? e.submitter.value : '';
      const c = checkPin(f.elements.pin.value); if (!c.ok) { setMsg('auth-msg-d', c.error); f.elements.pin.value = ''; return; }
      if (act === 'reset') { if (window.confirm('Xoá toàn bộ điểm XP, tiến độ và huy hiệu của tài khoản này? Không hoàn tác được.')) { resetProgress(); reload(); } }
      else if (act === 'delete') { if (window.confirm('Xoá hẳn tài khoản “' + current.username + '” cùng toàn bộ dữ liệu trên máy này? Không hoàn tác được.')) { deleteAccount(); reload(); } }
    } else if (f.matches && f.matches('[data-auth-restore]')) {
      e.preventDefault();
      const code = f.elements.code.value, parsed = parseToken(code);
      if (!parsed.ok) { setMsg('auth-msg-s', parsed.error); return; }
      const run = (over) => { const r = importToken(code, { overwrite: over }); if (r.ok) reload(); else setMsg('auth-msg-s', r.error); };
      if (findUser(parsed.body.u.username)) {
        const m = f.querySelector('.auth__msg');
        m.innerHTML = 'Tài khoản “' + esc(parsed.body.u.username) + '” đã có trên máy này. Khôi phục sẽ <b>ghi đè</b> tiến độ hiện có. <button type="button" class="auth__link" data-auth-yes>Ghi đè và khôi phục</button>';
        m.querySelector('[data-auth-yes]').addEventListener('click', () => run(true));
      } else run(false);
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target && e.target.matches && e.target.matches('[data-auth-sound]')) { try { window.localStorage.setItem('sgk.sound', e.target.checked ? '1' : '0'); } catch (er) { /* bỏ qua */ } }
  });
  /* Vẽ lại thẻ tài khoản trên thanh trên cùng sau khi đổi tên hoặc ảnh. */
  function refreshChips() {
    document.querySelectorAll('.acct[data-auth-open]').forEach((el) => { el.outerHTML = chip(el.classList.contains('acct--compact') ? 'compact' : ''); });
  }

  /* Đổi tài khoản ở tab khác: tải lại để dữ liệu khớp. */
  window.addEventListener('storage', (e) => { if (e.key === SESSION) reload(); });

  /* ---------- Nhắc đổi PIN 4 số cũ sang mật khẩu ---------- */
  function upgradePrompt() {
    let old = null; try { old = window.sessionStorage.getItem(UPG); } catch (e) { old = null; }
    if (!current || !old || !PIN_RE.test(old) || document.getElementById('pwup')) return;
    const d = document.createElement('dialog'); d.id = 'pwup'; d.className = 'rkmodal adm__dlg';
    d.innerHTML = '<form class="adm__edit" data-pwup autocomplete="off"><h3>🔐 Đổi PIN 4 số sang mật khẩu</h3><p class="auth__hint">Tài khoản của bạn đang dùng PIN 4 số, rất dễ bị đoán. Hãy đặt mật khẩu mới (từ 6 kí tự, có chữ và số).</p>' +
      '<label>Mật khẩu mới<input name="a" type="password" minlength="6" maxlength="64" autocomplete="new-password" required></label>' +
      '<label>Nhập lại mật khẩu<input name="b" type="password" minlength="6" maxlength="64" autocomplete="new-password" required></label>' +
      '<p class="adm__msg" data-pwup-m role="status"></p><div class="adm__act"><button type="submit" class="btn btn--primary">Đổi mật khẩu</button><button type="button" class="btn btn--ghost" data-pwup-x>Để sau</button></div></form>';
    document.body.appendChild(d); d.showModal();
    const m = (t) => { d.querySelector('[data-pwup-m]').textContent = t; d.querySelector('[data-pwup-m]').className = 'adm__msg is-bad'; };
    d.querySelector('[data-pwup-x]').onclick = () => { try { window.sessionStorage.removeItem(UPG); } catch (x) { /* bỏ qua */ } d.close(); d.remove(); };
    d.querySelector('form').onsubmit = (e) => {
      e.preventDefault(); const f = e.target.elements;
      if (f.a.value !== f.b.value) { m('Hai lần nhập chưa giống nhau.'); return; }
      const r = changePin(old, f.a.value); if (!r.ok) { m(r.error); return; }
      try { window.sessionStorage.removeItem(UPG); } catch (x) { /* bỏ qua */ }
      d.close(); d.remove(); notice('Đã đổi sang mật khẩu mới.');
    };
  }
  window.setTimeout(upgradePrompt, 1500);

  window.Auth = {
    user: () => current, isLoggedIn: () => !!current, users: listUsers,
    register: register, login: login, logout: logout,
    exportToken: exportToken, importToken: importToken, changePin: changePin, update: updateUser, level: () => (current ? levelOf(current.username) : 0),
    chip: chip, loginButton: loginButton, open: open, notice: notice, checkPin: (p) => (current ? checkPin(p) : { ok: true })
  };
})();

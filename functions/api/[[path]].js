/* EduVerse API trên Cloudflare Pages Functions + D1 (SQLite).
   Mọi đường dẫn /api/* đi qua file này.  Binding D1 tên "DB" (xem wrangler.toml).
   Biến bí mật tuỳ chọn:  PEPPER  (chuỗi ngẫu nhiên dài, trộn thêm vào việc băm PIN). */

const SESSION_DAYS = 30;
const NAME_RE = /^[a-z0-9_]{3,20}$/, PIN_RE = /^\d{4}$/;
const MAX_KEYS = 300, MAX_VALUE = 400000, MAX_TOTAL = 3000000;
const NO_SYNC = new Set(['sgk.ai.cfg', 'sgk.ai.cache', 'sgk.board']);   // khoá API và bộ nhớ đệm không lưu lên máy chủ

const enc = new TextEncoder();
const json = (obj, status = 200, extra = {}) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });
const fail = (status, error) => json({ ok: false, error }, status);

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const randHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));

async function hashPin(pin, salt, username, env) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pin + ':' + (env.PEPPER || '')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt + ':' + username), iterations: 100000 }, key, 256);
  return hex(bits);
}
const safeEq = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

async function body(request) { try { const t = await request.text(); if (t.length > 4000000) return null; return JSON.parse(t || '{}'); } catch (e) { return null; } }

function publicUser(u) { return { username: u.username, name: u.name, role: u.role, avatar: u.avatar || null, hue: u.hue == null ? null : u.hue, plate: u.plate || null, frame: u.frame || null, admin: !!u.is_admin, created: u.created_at }; }

async function newSession(env, userId) {
  const token = randHex(32), now = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now),
    env.DB.prepare('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?,?,?,?)').bind(await sha256(token), userId, now, now + SESSION_DAYS * 86400000)
  ]);
  return token;
}

async function auth(request, env) {
  const h = request.headers.get('authorization') || '';
  const m = /^Bearer ([a-f0-9]{64})$/.exec(h); if (!m) return null;
  const row = await env.DB.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(await sha256(m[1]), Date.now()).first();
  return row ? { user: row, token: m[1] } : null;
}

/* Kiểm tra PIN kèm khoá tạm: sai 5 lần liên tiếp thì khoá, mỗi đợt khoá dài gấp đôi (tối đa 15 phút). */
async function checkPin(env, u, pin) {
  const now = Date.now();
  if (u.locked_until > now) return { ok: false, status: 429, error: 'Nhập sai nhiều lần. Hãy thử lại sau ' + Math.ceil((u.locked_until - now) / 1000) + ' giây.' };
  const good = safeEq(await hashPin(String(pin || ''), u.salt, u.username, env), u.pin_hash);
  if (good) { if (u.failed_n) await env.DB.prepare('UPDATE users SET failed_n = 0, locked_until = 0 WHERE id = ?').bind(u.id).run(); return { ok: true }; }
  const n = u.failed_n + 1, lock = n % 5 === 0 ? now + Math.min(900000, 30000 * Math.pow(2, n / 5 - 1)) : 0;
  await env.DB.prepare('UPDATE users SET failed_n = ?, locked_until = ? WHERE id = ?').bind(n, lock, u.id).run();
  return { ok: false, status: 401, error: 'Mã PIN chưa đúng.' };
}

/* Rút kết quả từng bài từ sgk.prog -> bảng lesson_progress, và xp -> users */
async function syncProg(env, userId, raw, now) {
  let p; try { p = JSON.parse(raw); } catch (e) { return []; }
  if (!p || typeof p !== 'object') return [];
  const st = [env.DB.prepare('UPDATE users SET xp = ?, nick = COALESCE(?, nick) WHERE id = ?').bind(Math.max(0, Math.floor(Number(p.xp) || 0)), typeof p.nick === 'string' ? p.nick.slice(0, 24) : null, userId)];
  const best = p.best && typeof p.best === 'object' ? p.best : {};
  Object.keys(best).slice(0, 200).forEach((lid) => {
    const modes = best[lid]; if (!modes || typeof modes !== 'object') return;
    let pct = 0; Object.keys(modes).forEach((m) => { const b = modes[m]; if (b && b.t > 0) pct = Math.max(pct, Math.round(100 * (b.s || 0) / b.t)); });
    st.push(env.DB.prepare('INSERT INTO lesson_progress (user_id, lesson_id, best_json, best_pct, updated_at) VALUES (?,?,?,?,?) ON CONFLICT(user_id, lesson_id) DO UPDATE SET best_json = excluded.best_json, best_pct = excluded.best_pct, updated_at = excluded.updated_at')
      .bind(userId, String(lid).slice(0, 60), JSON.stringify(modes).slice(0, 4000), Math.min(100, pct), now));
  });
  return st;
}

async function adminOnly(request, env) {
  const a = await auth(request, env);
  if (!a) return { err: fail(401, 'Chưa đăng nhập hoặc phiên đã hết hạn.') };
  if (!a.user.is_admin) return { err: fail(403, 'Chỉ quản trị viên mới dùng được chức năng này.') };
  return a;
}

const routes = {
  async 'GET /ping'(ctx) { const r = await ctx.env.DB.prepare('SELECT count(*) AS n FROM lessons').first(); return json({ ok: true, lessons: r ? r.n : 0 }); },

  async 'POST /register'({ request, env }) {
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu gửi lên không hợp lệ.');
    const name = String(b.name || '').trim().replace(/\s+/g, ' '), username = String(b.username || '').trim().toLowerCase(), pin = String(b.pin || '');
    const role = 'student';   // tài khoản giáo viên chỉ do quản trị viên tạo
    if (name.length < 2 || name.length > 50) return fail(400, 'Họ và tên cần từ 2 đến 50 kí tự.');
    if (!NAME_RE.test(username)) return fail(400, 'Tên đăng nhập gồm 3–20 kí tự: chữ thường không dấu, số hoặc dấu gạch dưới.');
    if (!PIN_RE.test(pin)) return fail(400, 'Mã PIN gồm đúng 4 chữ số.');
    if (await env.DB.prepare('SELECT 1 FROM users WHERE username = ?').bind(username).first()) return fail(409, 'Tên đăng nhập này đã có. Hãy chọn tên khác.');
    const salt = randHex(16), now = Date.now();
    const r = await env.DB.prepare('INSERT INTO users (username, name, role, salt, pin_hash, nick, created_at, last_login) VALUES (?,?,?,?,?,?,?,?)')
      .bind(username, name, role, salt, await hashPin(pin, salt, username, env), username, now, now).run();
    const id = r.meta.last_row_id;
    return json({ ok: true, token: await newSession(env, id), user: { username, name, role, avatar: null, hue: null, created: now } });
  },

  async 'POST /login'({ request, env }) {
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu gửi lên không hợp lệ.');
    const u = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(String(b.username || '').trim().toLowerCase()).first();
    if (!u) return fail(404, 'Không tìm thấy tài khoản này.');
    const c = await checkPin(env, u, b.pin); if (!c.ok) return fail(c.status, c.error);
    await env.DB.prepare('UPDATE users SET last_login = ? WHERE id = ?').bind(Date.now(), u.id).run();
    return json({ ok: true, token: await newSession(env, u.id), user: publicUser(u) });
  },

  async 'POST /logout'({ request, env }) {
    const a = await auth(request, env); if (a) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(a.token)).run();
    return json({ ok: true });
  },

  async 'GET /me'({ request, env }) { const a = await auth(request, env); return a ? json({ ok: true, user: publicUser(a.user) }) : fail(401, 'Chưa đăng nhập hoặc phiên đã hết hạn.'); },

  async 'PUT /profile'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const name = b.name == null ? a.user.name : String(b.name).trim().replace(/\s+/g, ' ');
    if (name.length < 2 || name.length > 50) return fail(400, 'Họ và tên cần từ 2 đến 50 kí tự.');
    const avatar = b.avatar == null ? a.user.avatar : String(b.avatar).slice(0, 8);
    const hue = Number.isInteger(b.hue) && b.hue >= 0 && b.hue < 24 ? b.hue : a.user.hue;
    const plate = b.plate == null ? a.user.plate : (/^[a-z]{2,12}$/.test(String(b.plate)) ? String(b.plate) : null);
    const frame = b.frame == null ? a.user.frame : (/^[a-z]{2,12}$/.test(String(b.frame)) ? String(b.frame) : null);
    await env.DB.prepare('UPDATE users SET name = ?, avatar = ?, hue = ?, plate = ?, frame = ? WHERE id = ?').bind(name, avatar, hue, plate || null, frame || null, a.user.id).run();
    return json({ ok: true });
  },

  async 'POST /pin'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    if (!PIN_RE.test(String(b.newPin || ''))) return fail(400, 'Mã PIN mới gồm đúng 4 chữ số.');
    const c = await checkPin(env, a.user, b.oldPin); if (!c.ok) return fail(c.status, c.error);
    const salt = randHex(16);
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET salt = ?, pin_hash = ? WHERE id = ?').bind(salt, await hashPin(String(b.newPin), salt, a.user.username, env), a.user.id),
      env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?').bind(a.user.id, await sha256(a.token))   // đăng xuất các thiết bị khác
    ]);
    return json({ ok: true });
  },

  async 'POST /delete-account'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const c = await checkPin(env, a.user, b.pin); if (!c.ok) return fail(c.status, c.error);
    await env.DB.batch([   // ON DELETE CASCADE xoá luôn phiên, dữ liệu và kết quả
      env.DB.prepare('DELETE FROM users WHERE id = ?').bind(a.user.id)
    ]);
    return json({ ok: true });
  },

  /* ----- Dữ liệu học của người dùng ----- */
  async 'GET /data'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const rs = await env.DB.prepare('SELECT key, value, updated_at FROM user_data WHERE user_id = ?').bind(a.user.id).all();
    const items = {}; (rs.results || []).forEach((r) => { items[r.key] = { v: r.value, t: r.updated_at }; });
    return json({ ok: true, items, now: Date.now() });
  },

  async 'PUT /data'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b || !b.items || typeof b.items !== 'object') return fail(400, 'Dữ liệu không hợp lệ.');
    const keys = Object.keys(b.items); if (keys.length > MAX_KEYS) return fail(413, 'Quá nhiều khoá dữ liệu trong một lần gửi.');
    const now = Date.now(), st = []; let total = 0, prog = null;
    for (const k of keys) {
      if (!/^sgk\.[A-Za-z0-9_.\-]{1,60}$/.test(k) || NO_SYNC.has(k)) continue;
      const v = b.items[k];
      if (v === null) { st.push(env.DB.prepare('DELETE FROM user_data WHERE user_id = ? AND key = ?').bind(a.user.id, k)); continue; }
      if (typeof v !== 'string' || v.length > MAX_VALUE) return fail(413, 'Dữ liệu của khoá ' + k + ' quá lớn.');
      total += v.length; if (total > MAX_TOTAL) return fail(413, 'Tổng dữ liệu gửi lên quá lớn.');
      st.push(env.DB.prepare('INSERT INTO user_data (user_id, key, value, updated_at) VALUES (?,?,?,?) ON CONFLICT(user_id, key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at').bind(a.user.id, k, v, now));
      if (k === 'sgk.prog') prog = v;
    }
    if (prog !== null) st.push(...await syncProg(env, a.user.id, prog, now));
    if (st.length) await env.DB.batch(st);
    return json({ ok: true, saved: keys.length, now });
  },

  /* ----- Bài học và từ điển (công khai, chỉ đọc) ----- */
  async 'GET /lessons'({ url, env }) {
    const subject = url.searchParams.get('subject');
    const rs = subject
      ? await env.DB.prepare('SELECT id, grade_id, subject, subject_en, topic_vi, topic_en, slug, number, title_vi, title_en, sort_order, body_bytes FROM lessons WHERE subject = ? ORDER BY sort_order').bind(subject).all()
      : await env.DB.prepare('SELECT id, grade_id, subject, subject_en, topic_vi, topic_en, slug, number, title_vi, title_en, sort_order, body_bytes FROM lessons ORDER BY sort_order').all();
    return json({ ok: true, lessons: rs.results || [] }, 200, { 'cache-control': 'public, max-age=300' });
  },

  async 'GET /lessons/:id'({ params, env }) {
    const meta = await env.DB.prepare('SELECT * FROM lessons WHERE id = ?').bind(params.id).first();
    if (!meta) return fail(404, 'Không có bài học này.');
    const rs = await env.DB.prepare('SELECT body FROM lesson_chunks WHERE lesson_id = ? ORDER BY seq').bind(params.id).all();
    let content = null; try { content = JSON.parse((rs.results || []).map((r) => r.body).join('')); } catch (e) { return fail(500, 'Nội dung bài bị lỗi, hãy nạp lại seed_lesson_bodies.sql.'); }
    return json({ ok: true, lesson: meta, content }, 200, { 'cache-control': 'public, max-age=300' });
  },

  async 'GET /glossary'({ url, env }) {
    const qs = (url.searchParams.get('q') || '').trim().slice(0, 40).replace(/[%_]/g, '');
    const rs = qs
      ? await env.DB.prepare('SELECT * FROM glossary WHERE word LIKE ? OR vi LIKE ? ORDER BY word LIMIT 50').bind(qs + '%', '%' + qs + '%').all()
      : await env.DB.prepare('SELECT * FROM glossary ORDER BY word LIMIT 50').all();
    return json({ ok: true, words: rs.results || [] }, 200, { 'cache-control': 'public, max-age=300' });
  },

  /* ----- Bảng xếp hạng: chỉ biệt danh (mặc định = tên đăng nhập) và XP, không lộ họ tên ----- */
  async 'GET /leaderboard'({ env }) {
    const rs = await env.DB.prepare("SELECT COALESCE(nick, username) AS nick, avatar, hue, plate, frame, xp FROM users WHERE role = 'student' AND xp > 0 ORDER BY xp DESC LIMIT 20").all();
    return json({ ok: true, top: rs.results || [] }, 200, { 'cache-control': 'public, max-age=60' });
  },


  /* ----- Quản trị: chỉ tài khoản có is_admin = 1 ----- */
  async 'GET /admin/users'({ request, env }) {
    const a = await adminOnly(request, env); if (a.err) return a.err;
    const rs = await env.DB.prepare('SELECT username, name, role, avatar, hue, plate, frame, xp, is_admin, created_at, last_login FROM users ORDER BY is_admin DESC, role DESC, xp DESC LIMIT 500').all();
    return json({ ok: true, users: rs.results || [] });
  },

  async 'POST /admin/create-teacher'({ request, env }) {
    const a = await adminOnly(request, env); if (a.err) return a.err;
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu gửi lên không hợp lệ.');
    const name = String(b.name || '').trim().replace(/\s+/g, ' '), username = String(b.username || '').trim().toLowerCase(), pin = String(b.pin || '');
    if (name.length < 2 || name.length > 50) return fail(400, 'Họ và tên cần từ 2 đến 50 kí tự.');
    if (!NAME_RE.test(username)) return fail(400, 'Tên đăng nhập gồm 3–20 kí tự: chữ thường không dấu, số hoặc dấu gạch dưới.');
    if (!PIN_RE.test(pin)) return fail(400, 'Mã PIN gồm đúng 4 chữ số.');
    if (await env.DB.prepare('SELECT 1 FROM users WHERE username = ?').bind(username).first()) return fail(409, 'Tên đăng nhập này đã có.');
    const salt = randHex(16), now = Date.now();
    await env.DB.prepare('INSERT INTO users (username, name, role, salt, pin_hash, nick, created_at, last_login) VALUES (?,?,?,?,?,?,?,?)')
      .bind(username, name, 'teacher', salt, await hashPin(pin, salt, username, env), username, now, now).run();
    return json({ ok: true });
  },

  async 'POST /admin/update'({ request, env }) {
    const a = await adminOnly(request, env); if (a.err) return a.err;
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu gửi lên không hợp lệ.');
    const t = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(String(b.username || '').toLowerCase()).first();
    if (!t) return fail(404, 'Không tìm thấy tài khoản.');
    const self = t.id === a.user.id, has = (k) => Object.prototype.hasOwnProperty.call(b, k);
    let name = t.name, role = t.role, avatar = t.avatar, hue = t.hue, plate = t.plate, frame = t.frame;
    if (has('name')) { name = String(b.name || '').trim().replace(/\s+/g, ' '); if (name.length < 2 || name.length > 50) return fail(400, 'Họ và tên cần từ 2 đến 50 kí tự.'); }
    if (has('role')) { if (b.role !== 'student' && b.role !== 'teacher') return fail(400, 'Vai trò không hợp lệ.'); if (self && b.role !== t.role) return fail(400, 'Không đổi vai trò của chính mình.'); role = b.role; }
    if (has('avatar')) avatar = b.avatar ? String(b.avatar).slice(0, 8) : null;
    if (has('hue')) hue = Number.isInteger(b.hue) && b.hue >= 0 && b.hue < 24 ? b.hue : null;
    if (has('plate')) plate = /^[a-z]{2,12}$/.test(String(b.plate || '')) ? String(b.plate) : null;
    if (has('frame')) frame = /^[a-z]{2,12}$/.test(String(b.frame || '')) ? String(b.frame) : null;
    const st = [env.DB.prepare('UPDATE users SET name = ?, role = ?, avatar = ?, hue = ?, plate = ?, frame = ? WHERE id = ?').bind(name, role, avatar, hue, plate, frame, t.id)];
    if (has('pin') && b.pin !== '') {
      if (!PIN_RE.test(String(b.pin))) return fail(400, 'Mã PIN gồm đúng 4 chữ số.');
      const salt = randHex(16);
      st.push(env.DB.prepare('UPDATE users SET salt = ?, pin_hash = ?, failed_n = 0, locked_until = 0 WHERE id = ?').bind(salt, await hashPin(String(b.pin), salt, t.username, env), t.id));
      if (!self) st.push(env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(t.id));
    }
    await env.DB.batch(st);
    return json({ ok: true });
  },

  async 'POST /admin/delete'({ request, env }) {
    const a = await adminOnly(request, env); if (a.err) return a.err;
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu gửi lên không hợp lệ.');
    const t = await env.DB.prepare('SELECT id, is_admin FROM users WHERE username = ?').bind(String(b.username || '').toLowerCase()).first();
    if (!t) return fail(404, 'Không tìm thấy tài khoản.');
    if (t.id === a.user.id || t.is_admin) return fail(400, 'Không xoá được tài khoản quản trị.');
    await env.DB.batch([
      env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(t.id),
      env.DB.prepare('DELETE FROM user_data WHERE user_id = ?').bind(t.id),
      env.DB.prepare('DELETE FROM lesson_progress WHERE user_id = ?').bind(t.id),
      env.DB.prepare('DELETE FROM users WHERE id = ?').bind(t.id)
    ]);
    return json({ ok: true });
  },

  /* ----- Thống kê cho giáo viên: số bài đã làm của chính mình & tổng quan lớp (cần đăng nhập giáo viên) ----- */
  async 'GET /stats'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    if (a.user.role !== 'teacher' && !a.user.is_admin) return fail(403, 'Chỉ tài khoản giáo viên xem được thống kê chung.');
    const u = await env.DB.prepare("SELECT count(*) AS n, COALESCE(sum(xp),0) AS xp FROM users WHERE role = 'student'").first();
    const l = await env.DB.prepare('SELECT lesson_id, count(*) AS students, round(avg(best_pct)) AS avg_pct FROM lesson_progress GROUP BY lesson_id ORDER BY students DESC LIMIT 20').all();
    return json({ ok: true, students: u.n, total_xp: u.xp, lessons: l.results || [] });
  }
};

export async function onRequest(context) {
  const { request, env } = context, url = new URL(request.url);
  if (!env.DB) return fail(500, 'Chưa gắn cơ sở dữ liệu D1 (binding tên DB).');
  const path = url.pathname.replace(/^\/api/, '').replace(/\/+$/, '') || '/';
  if (request.method === 'OPTIONS') return new Response(null, { status: 204 });
  let key = request.method + ' ' + path, params = {};
  if (!routes[key]) { const m = /^\/lessons\/([A-Za-z0-9_\-]{1,60})$/.exec(path); if (m && request.method === 'GET') { key = 'GET /lessons/:id'; params = { id: m[1] }; } }
  const fn = routes[key];
  if (!fn) return fail(404, 'Không có đường dẫn này.');
  try { return await fn({ request, env, url, params }); }
  catch (e) { return fail(500, 'Lỗi máy chủ: ' + (e && e.message ? e.message : e)); }
}

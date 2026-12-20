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

const MAT_SUBJ = new Set(['tin', 'toan', 'khtn', 'khac']);
function matInput(b) {
  if (!b) return { err: 'Dữ liệu không hợp lệ.' };
  const title = String(b.title || '').trim().replace(/\s+/g, ' ').slice(0, 120), subject = String(b.subject || ''), grade = Number(b.grade) | 0, kind = b.kind === 'link' ? 'link' : 'text';
  const text = String(b.body || '').trim().slice(0, 8000), url = String(b.url || '').trim().slice(0, 500);
  if (title.length < 3) return { err: 'Tiêu đề cần ít nhất 3 kí tự.' };
  if (!MAT_SUBJ.has(subject)) return { err: 'Hãy chọn môn.' };
  if (grade !== 0 && !(grade >= 6 && grade <= 9)) return { err: 'Lớp không hợp lệ.' };
  if (kind === 'link' && !/^https?:\/\/[^\s]+$/i.test(url)) return { err: 'Liên kết phải bắt đầu bằng http:// hoặc https://.' };
  if (kind === 'text' && text.length < 10) return { err: 'Nội dung cần ít nhất 10 kí tự.' };
  return { title: title, subject: subject, grade: grade, kind: kind, body: text, url: kind === 'link' ? url : null };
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


  /* =========================================================
     CUỘC THI THỜI GIAN THỰC: đồng hồ do máy chủ giữ, máy học sinh hỏi lại mỗi ~2 giây.
     Câu hỏi chuyển tự động theo giờ máy chủ; đáp án đúng chỉ gửi sau khi hết giờ câu đó.
     ========================================================= */
  async 'GET /contests'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const rs = await env.DB.prepare('SELECT c.id, c.title, c.start_at, c.qsec, c.nq, (SELECT count(*) FROM contest_players p WHERE p.contest_id = c.id) AS players FROM contests c ORDER BY c.start_at DESC LIMIT 30').all();
    return json({ ok: true, now: Date.now(), contests: rs.results || [] }, 200, { 'cache-control': 'no-store' });
  },

  async 'POST /contests'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    if (a.user.role !== 'teacher' && !a.user.is_admin) return fail(403, 'Chỉ giáo viên hoặc quản trị viên được tạo cuộc thi.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const title = String(b.title || '').trim().slice(0, 80); if (title.length < 3) return fail(400, 'Tên cuộc thi cần ít nhất 3 kí tự.');
    const qsec = Math.max(10, Math.min(120, Number(b.qsec) | 0 || 30)), inMin = Math.max(1, Math.min(1440, Number(b.in_min) | 0 || 2));
    const qs = (Array.isArray(b.questions) ? b.questions : []).slice(0, 40).map((q) => ({ q: String((q && q.q) || '').trim().slice(0, 300), o: (Array.isArray(q && q.o) ? q.o : []).slice(0, 4).map((x) => String(x || '').trim().slice(0, 150)), a: Number(q && q.a) }))
      .filter((q) => q.q && q.o.length >= 2 && q.o.every((x) => x) && Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length);
    if (qs.length < 3) return fail(400, 'Cần ít nhất 3 câu hỏi hợp lệ (mỗi câu có 2–4 đáp án và một đáp án đúng).');
    const now = Date.now();
    const r = await env.DB.prepare('INSERT INTO contests (title, creator_id, start_at, qsec, nq, questions, created_at) VALUES (?,?,?,?,?,?,?)').bind(title, a.user.id, now + inMin * 60000, qsec, qs.length, JSON.stringify(qs), now).run();
    return json({ ok: true, id: r.meta.last_row_id });
  },

  async 'GET /contest'({ request, env, url }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const id = Number(url.searchParams.get('id')) | 0;
    const c = await env.DB.prepare('SELECT * FROM contests WHERE id = ?').bind(id).first(); if (!c) return fail(404, 'Không có cuộc thi này.');
    const qs = JSON.parse(c.questions), now = Date.now(), ms = c.qsec * 1000, end = c.start_at + qs.length * ms;
    const phase = now < c.start_at ? 'lobby' : now < end ? 'live' : 'ended';
    const qi = phase === 'live' ? Math.floor((now - c.start_at) / ms) : phase === 'ended' ? qs.length - 1 : -1;
    const mine = (await env.DB.prepare('SELECT qi, choice, ok, pts FROM contest_answers WHERE contest_id = ? AND user_id = ?').bind(id, a.user.id).all()).results || [];
    const joined = !!(await env.DB.prepare('SELECT 1 FROM contest_players WHERE contest_id = ? AND user_id = ?').bind(id, a.user.id).first());
    const bd = (await env.DB.prepare("SELECT p.user_id AS uid, COALESCE(u.nick, u.username) AS nick, u.avatar, u.hue, u.frame, COALESCE(SUM(x.pts),0) AS score, COALESCE(SUM(x.ok),0) AS correct FROM contest_players p JOIN users u ON u.id = p.user_id LEFT JOIN contest_answers x ON x.contest_id = p.contest_id AND x.user_id = p.user_id WHERE p.contest_id = ? GROUP BY p.user_id ORDER BY score DESC, correct DESC, nick LIMIT 300").bind(id).all()).results || [];
    const pos = bd.findIndex((x) => x.uid === a.user.id);
    const out = { ok: true, now: now, id: c.id, title: c.title, start_at: c.start_at, qsec: c.qsec, nq: qs.length, phase: phase, qi: qi, end_at: end, joined: joined, players: bd.length,
      board: bd.slice(0, 15).map((x) => ({ nick: x.nick, avatar: x.avatar, hue: x.hue, frame: x.frame, score: x.score, correct: x.correct, me: x.uid === a.user.id })),
      me: { rank: pos >= 0 ? pos + 1 : null, score: pos >= 0 ? bd[pos].score : 0, correct: pos >= 0 ? bd[pos].correct : 0, answers: mine.map((m) => ({ qi: m.qi, choice: m.choice })) } };
    if (phase === 'live') {
      const q = qs[qi]; out.q = { q: q.q, o: q.o }; out.q_end = c.start_at + (qi + 1) * ms;
      if (qi > 0) { const pq = qs[qi - 1], my = mine.find((m) => m.qi === qi - 1); out.reveal = { qi: qi - 1, q: pq.q, o: pq.o, a: pq.a, choice: my ? my.choice : null, ok: my ? !!my.ok : false, pts: my ? my.pts : 0 }; }
    }
    if (phase === 'ended') out.review = qs.map((q, i) => { const my = mine.find((m) => m.qi === i); return { q: q.q, o: q.o, a: q.a, choice: my ? my.choice : null, pts: my ? my.pts : 0 }; });
    if (a.user.id === c.creator_id || a.user.is_admin) out.manage = true;
    return json(out, 200, { 'cache-control': 'no-store' });
  },

  async 'POST /contest/join'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const c = await env.DB.prepare('SELECT id, start_at, qsec, nq FROM contests WHERE id = ?').bind(Number(b.id) | 0).first(); if (!c) return fail(404, 'Không có cuộc thi này.');
    if (Date.now() >= c.start_at + c.nq * c.qsec * 1000) return fail(400, 'Cuộc thi đã kết thúc.');
    await env.DB.prepare('INSERT OR IGNORE INTO contest_players (contest_id, user_id, joined_at) VALUES (?,?,?)').bind(c.id, a.user.id, Date.now()).run();
    return json({ ok: true });
  },

  async 'POST /contest/answer'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const c = await env.DB.prepare('SELECT * FROM contests WHERE id = ?').bind(Number(b.id) | 0).first(); if (!c) return fail(404, 'Không có cuộc thi này.');
    const qs = JSON.parse(c.questions), ms = c.qsec * 1000, now = Date.now();
    if (now < c.start_at) return fail(400, 'Cuộc thi chưa bắt đầu.');
    const qi = Math.floor((now - c.start_at) / ms); if (qi >= qs.length) return fail(400, 'Cuộc thi đã kết thúc.');
    if ((Number(b.qi) | 0) !== qi) return fail(409, 'Câu này đã hết giờ.');
    const choice = Number(b.choice); if (!Number.isInteger(choice) || choice < 0 || choice >= qs[qi].o.length) return fail(400, 'Đáp án không hợp lệ.');
    const ok = choice === qs[qi].a ? 1 : 0, left = (c.start_at + (qi + 1) * ms - now) / ms, pts = ok ? 100 + Math.round(50 * Math.max(0, Math.min(1, left))) : 0;
    const r = await env.DB.batch([
      env.DB.prepare('INSERT OR IGNORE INTO contest_players (contest_id, user_id, joined_at) VALUES (?,?,?)').bind(c.id, a.user.id, now),
      env.DB.prepare('INSERT OR IGNORE INTO contest_answers (contest_id, user_id, qi, choice, ok, pts, at) VALUES (?,?,?,?,?,?,?)').bind(c.id, a.user.id, qi, choice, ok, pts, now)
    ]);
    return json({ ok: true, accepted: r[1].meta.changes === 1 });
  },

  async 'POST /contest/delete'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const c = await env.DB.prepare('SELECT id, creator_id FROM contests WHERE id = ?').bind(Number(b.id) | 0).first(); if (!c) return fail(404, 'Không có cuộc thi này.');
    if (c.creator_id !== a.user.id && !a.user.is_admin) return fail(403, 'Bạn không có quyền xoá cuộc thi này.');
    await env.DB.batch([env.DB.prepare('DELETE FROM contest_answers WHERE contest_id = ?').bind(c.id), env.DB.prepare('DELETE FROM contest_players WHERE contest_id = ?').bind(c.id), env.DB.prepare('DELETE FROM contests WHERE id = ?').bind(c.id)]);
    return json({ ok: true });
  },

  /* =========================================================
     DIỄN ĐÀN: bài viết, bình luận, mỗi người thích mỗi bình luận đúng 1 lần (khoá chính + không tự thích bình luận của mình).
     Chỉ người đã đăng nhập đọc và viết; chỉ hiện biệt danh, không hiện họ tên.
     ========================================================= */
  async 'GET /forum/posts'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const rs = await env.DB.prepare("SELECT p.id, p.title, p.created_at, p.last_at, p.ccount, COALESCE(u.nick, u.username) AS nick, u.avatar, u.hue, u.frame, (SELECT COALESCE(SUM(likes),0) FROM comments c WHERE c.post_id = p.id) AS likes FROM posts p JOIN users u ON u.id = p.user_id ORDER BY p.last_at DESC LIMIT 40").all();
    return json({ ok: true, posts: rs.results || [] }, 200, { 'cache-control': 'no-store' });
  },

  async 'POST /forum/post'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const title = String(b.title || '').trim().replace(/\s+/g, ' ').slice(0, 100), text = String(b.body || '').trim().slice(0, 2000);
    if (title.length < 3) return fail(400, 'Tiêu đề cần ít nhất 3 kí tự.'); if (text.length < 3) return fail(400, 'Nội dung cần ít nhất 3 kí tự.');
    const now = Date.now(), last = await env.DB.prepare('SELECT max(created_at) AS t FROM posts WHERE user_id = ?').bind(a.user.id).first();
    if (last && last.t && now - last.t < 30000) return fail(429, 'Đợi một chút rồi hãy đăng bài tiếp.');
    const r = await env.DB.prepare('INSERT INTO posts (user_id, title, body, created_at, last_at, ccount) VALUES (?,?,?,?,?,0)').bind(a.user.id, title, text, now, now).run();
    return json({ ok: true, id: r.meta.last_row_id });
  },

  async 'GET /forum/post'({ request, env, url }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const id = Number(url.searchParams.get('id')) | 0;
    const p = await env.DB.prepare("SELECT p.id, p.title, p.body, p.created_at, p.user_id, COALESCE(u.nick, u.username) AS nick, u.avatar, u.hue, u.frame, u.role FROM posts p JOIN users u ON u.id = p.user_id WHERE p.id = ?").bind(id).first();
    if (!p) return fail(404, 'Không có bài này.');
    const cs = (await env.DB.prepare("SELECT c.id, c.body, c.created_at, c.likes, c.user_id, COALESCE(u.nick, u.username) AS nick, u.avatar, u.hue, u.frame, u.role, EXISTS(SELECT 1 FROM comment_likes l WHERE l.comment_id = c.id AND l.user_id = ?) AS liked FROM comments c JOIN users u ON u.id = c.user_id WHERE c.post_id = ? ORDER BY c.created_at ASC LIMIT 300").bind(a.user.id, id).all()).results || [];
    const view = (x) => ({ id: x.id, body: x.body, created_at: x.created_at, likes: x.likes, liked: !!x.liked, nick: x.nick, avatar: x.avatar, hue: x.hue, frame: x.frame, teacher: x.role === 'teacher', mine: x.user_id === a.user.id });
    return json({ ok: true, admin: !!a.user.is_admin, mod: !!(a.user.is_admin || a.user.role === 'teacher'), post: { id: p.id, title: p.title, body: p.body, created_at: p.created_at, nick: p.nick, avatar: p.avatar, hue: p.hue, frame: p.frame, teacher: p.role === 'teacher', mine: p.user_id === a.user.id }, comments: cs.map(view) }, 200, { 'cache-control': 'no-store' });
  },

  async 'POST /forum/comment'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const text = String(b.body || '').trim().slice(0, 1000); if (text.length < 1) return fail(400, 'Hãy viết nội dung bình luận.');
    const p = await env.DB.prepare('SELECT id FROM posts WHERE id = ?').bind(Number(b.post_id) | 0).first(); if (!p) return fail(404, 'Không có bài này.');
    const now = Date.now(), last = await env.DB.prepare('SELECT max(created_at) AS t FROM comments WHERE user_id = ?').bind(a.user.id).first();
    if (last && last.t && now - last.t < 6000) return fail(429, 'Bạn bình luận nhanh quá, đợi vài giây nhé.');
    await env.DB.batch([env.DB.prepare('INSERT INTO comments (post_id, user_id, body, created_at, likes) VALUES (?,?,?,?,0)').bind(p.id, a.user.id, text, now), env.DB.prepare('UPDATE posts SET ccount = ccount + 1, last_at = ? WHERE id = ?').bind(now, p.id)]);
    return json({ ok: true });
  },

  async 'POST /forum/like'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const c = await env.DB.prepare('SELECT id, user_id FROM comments WHERE id = ?').bind(Number(b.comment_id) | 0).first(); if (!c) return fail(404, 'Không có bình luận này.');
    if (c.user_id === a.user.id) return fail(400, 'Bạn không thể thích bình luận của chính mình.');
    await env.DB.batch([
      env.DB.prepare('INSERT OR IGNORE INTO comment_likes (comment_id, user_id, created_at) VALUES (?,?,?)').bind(c.id, a.user.id, Date.now()),
      env.DB.prepare('UPDATE comments SET likes = (SELECT count(*) FROM comment_likes WHERE comment_id = ?) WHERE id = ?').bind(c.id, c.id)
    ]);
    const n = await env.DB.prepare('SELECT likes FROM comments WHERE id = ?').bind(c.id).first();
    return json({ ok: true, likes: n ? n.likes : 0, liked: true });
  },

  async 'GET /forum/ranking'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const us = (await env.DB.prepare("SELECT COALESCE(u.nick, u.username) AS nick, u.avatar, u.hue, u.frame, SUM(c.likes) AS likes, count(*) AS n FROM comments c JOIN users u ON u.id = c.user_id GROUP BY c.user_id HAVING SUM(c.likes) > 0 ORDER BY likes DESC, n ASC LIMIT 20").all()).results || [];
    const cm = (await env.DB.prepare("SELECT c.id, c.post_id, c.body, c.likes, COALESCE(u.nick, u.username) AS nick, u.avatar, u.hue, u.frame FROM comments c JOIN users u ON u.id = c.user_id WHERE c.likes > 0 ORDER BY c.likes DESC, c.created_at ASC LIMIT 10").all()).results || [];
    return json({ ok: true, users: us, comments: cm }, 200, { 'cache-control': 'no-store' });
  },

  async 'POST /forum/delete'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const mod = a.user.is_admin || a.user.role === 'teacher', id = Number(b.id) | 0;
    if (b.kind === 'post') {
      const p = await env.DB.prepare('SELECT id, user_id FROM posts WHERE id = ?').bind(id).first(); if (!p) return fail(404, 'Không có bài này.');
      if (p.user_id !== a.user.id && !mod) return fail(403, 'Bạn không có quyền xoá bài này.');
      await env.DB.batch([env.DB.prepare('DELETE FROM comment_likes WHERE comment_id IN (SELECT id FROM comments WHERE post_id = ?)').bind(id), env.DB.prepare('DELETE FROM comments WHERE post_id = ?').bind(id), env.DB.prepare('DELETE FROM posts WHERE id = ?').bind(id)]);
      return json({ ok: true });
    }
    const c = await env.DB.prepare('SELECT id, user_id, post_id FROM comments WHERE id = ?').bind(id).first(); if (!c) return fail(404, 'Không có bình luận này.');
    if (c.user_id !== a.user.id && !mod) return fail(403, 'Bạn không có quyền xoá bình luận này.');
    await env.DB.batch([env.DB.prepare('DELETE FROM comment_likes WHERE comment_id = ?').bind(id), env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(id), env.DB.prepare('UPDATE posts SET ccount = MAX(0, ccount - 1) WHERE id = ?').bind(c.post_id)]);
    return json({ ok: true });
  },


  /* =========================================================
     HỌC LIỆU: giáo viên/quản trị viên đăng bài viết hoặc liên kết, phân loại theo môn và lớp.
     ========================================================= */
  async 'GET /materials'({ request, env, url }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const subj = String(url.searchParams.get('subject') || ''), grade = Number(url.searchParams.get('grade')) | 0;
    let sql = "SELECT m.id, m.title, m.subject, m.grade, m.kind, m.created_at, m.updated_at, m.user_id, COALESCE(u.nick, u.username) AS nick FROM materials m JOIN users u ON u.id = m.user_id WHERE 1=1";
    const p = [];
    if (MAT_SUBJ.has(subj)) { sql += ' AND m.subject = ?'; p.push(subj); }
    if (grade >= 6 && grade <= 9) { sql += ' AND (m.grade = ? OR m.grade = 0)'; p.push(grade); }
    sql += ' ORDER BY m.updated_at DESC LIMIT 200';
    const rs = await env.DB.prepare(sql).bind(...p).all();
    return json({ ok: true, can: !!(a.user.is_admin || a.user.role === 'teacher'), me: a.user.id, items: (rs.results || []).map((x) => ({ id: x.id, title: x.title, subject: x.subject, grade: x.grade, kind: x.kind, created_at: x.created_at, updated_at: x.updated_at, nick: x.nick, mine: x.user_id === a.user.id })) }, 200, { 'cache-control': 'no-store' });
  },

  async 'GET /material'({ request, env, url }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const m = await env.DB.prepare("SELECT m.*, COALESCE(u.nick, u.username) AS nick FROM materials m JOIN users u ON u.id = m.user_id WHERE m.id = ?").bind(Number(url.searchParams.get('id')) | 0).first();
    if (!m) return fail(404, 'Không có học liệu này.');
    return json({ ok: true, item: { id: m.id, title: m.title, subject: m.subject, grade: m.grade, kind: m.kind, body: m.body, url: m.url, created_at: m.created_at, updated_at: m.updated_at, nick: m.nick, mine: m.user_id === a.user.id, can: m.user_id === a.user.id || !!a.user.is_admin } }, 200, { 'cache-control': 'no-store' });
  },

  async 'POST /materials'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    if (a.user.role !== 'teacher' && !a.user.is_admin) return fail(403, 'Chỉ giáo viên hoặc quản trị viên được đăng học liệu.');
    const v = matInput(await body(request)); if (v.err) return fail(400, v.err);
    const n = await env.DB.prepare('SELECT count(*) AS n FROM materials WHERE user_id = ?').bind(a.user.id).first();
    if (n && n.n >= 300) return fail(400, 'Bạn đã đăng quá nhiều học liệu.');
    const now = Date.now();
    const r = await env.DB.prepare('INSERT INTO materials (user_id, title, subject, grade, kind, body, url, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?)').bind(a.user.id, v.title, v.subject, v.grade, v.kind, v.body, v.url, now, now).run();
    return json({ ok: true, id: r.meta.last_row_id });
  },

  async 'POST /material/update'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); const v = matInput(b); if (v.err) return fail(400, v.err);
    const m = await env.DB.prepare('SELECT id, user_id FROM materials WHERE id = ?').bind(Number(b.id) | 0).first(); if (!m) return fail(404, 'Không có học liệu này.');
    if (m.user_id !== a.user.id && !a.user.is_admin) return fail(403, 'Bạn không có quyền sửa học liệu này.');
    await env.DB.prepare('UPDATE materials SET title = ?, subject = ?, grade = ?, kind = ?, body = ?, url = ?, updated_at = ? WHERE id = ?').bind(v.title, v.subject, v.grade, v.kind, v.body, v.url, Date.now(), m.id).run();
    return json({ ok: true });
  },

  async 'POST /material/delete'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const m = await env.DB.prepare('SELECT id, user_id FROM materials WHERE id = ?').bind(Number(b.id) | 0).first(); if (!m) return fail(404, 'Không có học liệu này.');
    if (m.user_id !== a.user.id && !a.user.is_admin) return fail(403, 'Bạn không có quyền xoá học liệu này.');
    await env.DB.prepare('DELETE FROM materials WHERE id = ?').bind(m.id).run();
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

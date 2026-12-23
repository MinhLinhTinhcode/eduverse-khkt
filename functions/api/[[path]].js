/* EduVerse API trên Cloudflare Pages Functions + D1 (SQLite).
   Mọi đường dẫn /api/* đi qua file này.  Binding D1 tên "DB" (xem wrangler.toml).
   Biến bí mật tuỳ chọn:  PEPPER  (chuỗi ngẫu nhiên dài, trộn thêm vào việc băm mật khẩu). */

const SESSION_DAYS = 30;
const NAME_RE = /^[a-z0-9_]{3,20}$/;
/* Mật khẩu mới: 6–64 kí tự, có ít nhất 1 chữ và 1 số. Đăng nhập vẫn nhận PIN 4 số cũ (đã lưu) để tài khoản cũ còn vào được. */
const pwErr = (v) => { v = String(v || ''); if (v.length < 6 || v.length > 64) return 'Mật khẩu cần từ 6 đến 64 kí tự.'; if (!/[A-Za-z\u00C0-\u1EF9]/.test(v) || !/\d/.test(v)) return 'Mật khẩu cần có ít nhất 1 chữ cái và 1 chữ số.'; return ''; };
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

function publicUser(u) { return { username: u.username, name: u.name, role: u.role, avatar: u.avatar || null, hue: u.hue == null ? null : u.hue, plate: u.plate || null, frame: u.frame || null, admin: !!u.is_admin, level: u.is_admin | 0, created: u.created_at }; }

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
  return { ok: false, status: 401, error: 'Mật khẩu chưa đúng.' };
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

/* Bạn cùng lớp = người cùng ít nhất một nhóm học với ?1 (là thành viên hoặc chủ nhóm). */
const CLASSMATES = 'SELECT gm2.user_id FROM group_members gm1 JOIN group_members gm2 ON gm2.group_id = gm1.group_id WHERE gm1.user_id = ?1 '
  + 'UNION SELECT gm.user_id FROM groups g JOIN group_members gm ON gm.group_id = g.id WHERE g.owner = ?1 '
  + 'UNION SELECT g.owner FROM groups g JOIN group_members gm ON gm.group_id = g.id WHERE gm.user_id = ?1';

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


/* ---------- Bạn bè và nhắn tin ---------- */
const pair = (a, b) => (a < b ? [a, b] : [b, a]);
const USER_COLS = "id, username, COALESCE(nick, username) AS nick, avatar, hue, plate, frame, xp, role, is_admin, last_seen, created_at";
async function findUser(env, name) {
  const n = String(name || '').trim().toLowerCase().slice(0, 40); if (!n) return null;
  if (/^#\d{1,9}$/.test(n)) return (await env.DB.prepare('SELECT ' + USER_COLS + ' FROM users WHERE id = ?').bind(Number(n.slice(1))).first()) || null;
  return (await env.DB.prepare('SELECT ' + USER_COLS + ' FROM users WHERE username = ? OR lower(nick) = ? ORDER BY (username = ?) DESC LIMIT 1').bind(n, n, n).first()) || null;
}
async function blockState(env, me, other) {
  const r = (await env.DB.prepare('SELECT blocker FROM blocks WHERE (blocker = ? AND blocked = ?) OR (blocker = ? AND blocked = ?)').bind(me, other, other, me).all()).results || [];
  return { byMe: r.some((x) => x.blocker === me), byThem: r.some((x) => x.blocker === other) };
}
async function relation(env, me, other) {
  if (me === other) return 'self';
  const b = await blockState(env, me, other); if (b.byMe) return 'blocked'; if (b.byThem) return 'none';
  const [x, y] = pair(me, other), f = await env.DB.prepare('SELECT status, requester FROM friendships WHERE user_a = ? AND user_b = ?').bind(x, y).first();
  if (!f) return 'none'; if (f.status === 'accepted') return 'friend'; return f.requester === me ? 'out' : 'in';
}
const cardOf = (u, now) => ({ username: '#' + u.id, nick: (u.nick && !/^\d+$/.test(String(u.nick))) ? u.nick : ('Bạn #' + u.id), avatar: u.avatar, hue: u.hue, plate: u.plate, frame: u.frame, xp: u.xp, role: u.role, admin: !!u.is_admin, online: !!(u.last_seen && now - u.last_seen < 150000) });
async function touch(env, user, now) { if (!user.last_seen || now - user.last_seen > 60000) await env.DB.prepare('UPDATE users SET last_seen = ? WHERE id = ?').bind(now, user.id).run(); }
async function needFriend(env, me, name) {
  const t = await findUser(env, name); if (!t) return { err: fail(404, 'Không tìm thấy người này.') };
  if (t.id === me) return { err: fail(400, 'Đây là chính bạn.') };
  const rel = await relation(env, me, t.id); if (rel !== 'friend') return { err: fail(403, 'Bạn cần kết bạn trước khi nhắn tin.') };
  return { t: t };
}


/* ---------- Huy hiệu, nhóm học, thách đấu ---------- */
async function giveBadge(env, userId, code, ref) {
  await env.DB.prepare('INSERT OR IGNORE INTO badges (user_id, code, earned_at, ref) VALUES (?,?,?,?)').bind(userId, code, Date.now(), ref || null).run();
}
/* Trao huy hiệu đúng một lần khi cuộc thi kết thúc (cột done làm khoá chống trao lặp). */
async function awardContest(env, c, nq) {
  const r = await env.DB.prepare('UPDATE contests SET done = 1 WHERE id = ? AND done = 0').bind(c.id).run();
  if (!r.meta.changes) return;
  const bd = ((await env.DB.prepare('SELECT p.user_id AS uid, COALESCE(SUM(x.pts),0) AS score, COALESCE(SUM(x.ok),0) AS correct, count(x.qi) AS n FROM contest_players p LEFT JOIN contest_answers x ON x.contest_id = p.contest_id AND x.user_id = p.user_id WHERE p.contest_id = ? GROUP BY p.user_id ORDER BY score DESC, correct DESC').bind(c.id).all()).results || []).filter((x) => x.n > 0);
  if (c.kind === 'pvp') {
    let win = null; if (bd.length === 2 && bd[0].score !== bd[1].score) win = bd[0].uid;
    await env.DB.prepare('UPDATE contests SET winner = ? WHERE id = ?').bind(win, c.id).run();
    for (const x of bd) {
      await giveBadge(env, x.uid, 'pvp_first', c.id);
      if (x.uid === win) { const w = await env.DB.prepare("SELECT count(*) AS n FROM contests WHERE kind = 'pvp' AND winner = ?").bind(x.uid).first(); const n = w ? w.n : 0; if (n >= 1) await giveBadge(env, x.uid, 'pvp_w1', c.id); if (n >= 5) await giveBadge(env, x.uid, 'pvp_w5', c.id); if (n >= 10) await giveBadge(env, x.uid, 'pvp_w10', c.id); }
    }
    return;
  }
  for (let i = 0; i < bd.length; i++) {
    const x = bd[i]; await giveBadge(env, x.uid, 'ct_join', c.id);
    if (bd.length >= 2 && i === 0 && x.score > 0) await giveBadge(env, x.uid, 'ct_win', c.id);
    if (bd.length >= 3 && i < 3 && x.score > 0) await giveBadge(env, x.uid, 'ct_top3', c.id);
    if (nq >= 5 && x.correct === nq) await giveBadge(env, x.uid, 'ct_perfect', c.id);
    const k = await env.DB.prepare('SELECT count(DISTINCT x.contest_id) AS n FROM contest_answers x JOIN contests t ON t.id = x.contest_id AND t.done = 1 WHERE x.user_id = ?').bind(x.uid).first();
    const n = k ? k.n : 0; if (n >= 5) await giveBadge(env, x.uid, 'ct_5', c.id); if (n >= 15) await giveBadge(env, x.uid, 'ct_15', c.id);
  }
}
async function groupRole(env, gid, user) {
  const g = await env.DB.prepare('SELECT * FROM groups WHERE id = ?').bind(gid).first(); if (!g) return { g: null };
  if (g.owner === user.id) return { g: g, role: 'owner' };
  if (user.is_admin) return { g: g, role: 'admin' };
  const m = await env.DB.prepare('SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?').bind(gid, user.id).first();
  return { g: g, role: m ? 'member' : null };
}
async function canSeeContest(env, c, user) {
  if (c.kind === 'pvp') return c.creator_id === user.id || c.opp_id === user.id;
  if (c.kind === 'group') { if (c.creator_id === user.id || user.is_admin) return true; return !!(await env.DB.prepare('SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?').bind(c.group_id, user.id).first()); }
  return true;
}
const CODE_AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => { const a = crypto.getRandomValues(new Uint8Array(6)); return [...a].map((n) => CODE_AL[n % CODE_AL.length]).join(''); };
const cleanQs = (arr, max) => (Array.isArray(arr) ? arr : []).slice(0, max).map((q) => ({ q: String((q && q.q) || '').trim().slice(0, 300), o: (Array.isArray(q && q.o) ? q.o : []).slice(0, 4).map((x) => String(x || '').trim().slice(0, 150)), a: Number(q && q.a) }))
  .filter((q) => q.q && q.o.length >= 2 && q.o.every((x) => x) && Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length);

/* Cấp bậc: 0 học sinh, 1 giáo viên, 2 admin / dev, 3 chủ. is_admin: 0 không, 1 admin, 2 dev, 3 chủ. */
const rankOf = (u) => ((u.is_admin | 0) >= 3 ? 3 : (u.is_admin | 0) ? 2 : u.role === 'teacher' ? 1 : 0);
const LEVELS = { student: { rank: 0, role: 'student', admin: 0 }, teacher: { rank: 1, role: 'teacher', admin: 0 }, admin: { rank: 2, role: 'teacher', admin: 1 }, dev: { rank: 2, role: 'teacher', admin: 2 }, owner: { rank: 3, role: 'teacher', admin: 3 } };
async function adminOnly(request, env) {
  const a = await auth(request, env);
  if (!a) return { err: fail(401, 'Chưa đăng nhập hoặc phiên đã hết hạn.') };
  if (!a.user.is_admin) return { err: fail(403, 'Chỉ quản trị viên mới dùng được chức năng này.') };
  return a;
}

const routes = {
  async 'GET /ping'(ctx) { const r = await ctx.env.DB.prepare('SELECT count(*) AS n FROM lessons').first(); return json({ ok: true, lessons: r ? r.n : 0 }); },

  /* Trợ lý AI giải thích thuật ngữ cho học sinh. Cần khoá Gemini miễn phí đặt ở Cloudflare (biến bí mật GEMINI_API_KEY);
     chưa đặt thì trả off:true và web hiện "chưa bật". Chỉ cho người đã đăng nhập, giới hạn 25 lượt/ngày mỗi tài khoản (tính theo bộ nhớ máy chủ, đủ để chặn lạm dụng). */
  async 'POST /ai/explain'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Hãy đăng nhập để hỏi trợ lý.');
    if (!env.GEMINI_API_KEY) return json({ ok: false, off: true, error: 'Trợ lý AI chưa được bật.' });
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu gửi lên không hợp lệ.');
    const word = String(b.word || '').slice(0, 80), vi = String(b.vi || '').slice(0, 120), ctx = String(b.ctx || '').slice(0, 400), q = String(b.q || '').slice(0, 300);
    if (!word && !q) return fail(400, 'Thiếu nội dung cần giải thích.');
    const day = new Date().toISOString().slice(0, 10), k = a.user.id + ':' + day;
    globalThis.__aiUse = globalThis.__aiUse || {};
    for (const x of Object.keys(globalThis.__aiUse)) if (x.slice(-10) !== day) delete globalThis.__aiUse[x];
    if ((globalThis.__aiUse[k] || 0) >= 25) return fail(429, 'Hôm nay bạn đã hỏi 25 lần rồi. Mai hỏi tiếp nhé.');
    globalThis.__aiUse[k] = (globalThis.__aiUse[k] || 0) + 1;
    const prompt = 'Bạn là gia sư thân thiện cho học sinh lớp 9 Việt Nam, đang học SGK song ngữ Việt–Anh. ' +
      'Trả lời bằng tiếng Việt, tối đa 90 từ, câu ngắn, dễ hiểu, có 1 ví dụ đời thường. Nếu là thuật ngữ tiếng Anh thì nêu nghĩa, cách nhớ, cách dùng. Không dùng tiêu đề, không dùng ký hiệu markdown.\n' +
      (word ? 'Thuật ngữ: ' + word + (vi ? ' (nghĩa trong sách: ' + vi + ')' : '') + '\n' : '') + (ctx ? 'Ngữ cảnh trong bài: ' + ctx + '\n' : '') + (q ? 'Câu hỏi của học sinh: ' + q + '\n' : 'Hãy giải thích thuật ngữ này.\n');
    try {
      const model = env.GEMINI_MODEL || 'gemini-2.5-flash';
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.4, maxOutputTokens: 400 } })
      });
      if (!r.ok) return fail(502, 'Trợ lý đang bận, thử lại sau một lát.');
      const j = await r.json();
      const t = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts ? j.candidates[0].content.parts.map((x) => x.text || '').join('').trim() : '';
      if (!t) return fail(502, 'Trợ lý chưa trả lời được, hãy thử lại.');
      return json({ ok: true, text: t.replace(/[*#`]/g, '') });
    } catch (e) { return fail(502, 'Không kết nối được trợ lý AI.'); }
  },

  async 'POST /register'({ request, env }) {
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu gửi lên không hợp lệ.');
    const name = String(b.name || '').trim().replace(/\s+/g, ' '), username = String(b.username || '').trim().toLowerCase(), pin = String(b.pin || '');
    const role = 'student';   // tài khoản giáo viên chỉ do quản trị viên tạo
    if (name.length < 2 || name.length > 50) return fail(400, 'Họ và tên cần từ 2 đến 50 kí tự.');
    if (!NAME_RE.test(username)) return fail(400, 'Tên đăng nhập gồm 3–20 kí tự: chữ thường không dấu, số hoặc dấu gạch dưới.');
    { const pe = pwErr(pin); if (pe) return fail(400, pe); }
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
    { const pe = pwErr(b.newPin); if (pe) return fail(400, pe); }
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

  /* ----- Bảng xếp hạng: chỉ trong lớp (nhóm học) của người đang đăng nhập, chỉ biệt danh và XP, không lộ họ tên.
     Chưa đăng nhập: 401. Không cho lưu đệm công khai (an toàn trẻ em, CLAUDE.md mục 9). ----- */
  async 'GET /leaderboard'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Hãy đăng nhập để xem bảng xếp hạng của lớp.');
    const rs = await env.DB.prepare("SELECT COALESCE(nick, username) AS nick, ('#' || id) AS username, avatar, hue, plate, frame, xp FROM users WHERE role = 'student' AND xp > 0 AND (id = ?1 OR id IN (" + CLASSMATES + ")) ORDER BY xp DESC LIMIT 20").bind(a.user.id).all();
    return json({ ok: true, scope: 'class', top: rs.results || [] }, 200, { 'cache-control': 'private, no-store' });
  },


  /* ----- Hai bảng xếp hạng thêm (lượt thích, học liệu): cũng chỉ trong lớp ----- */
  async 'GET /rank/more'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Hãy đăng nhập để xem bảng xếp hạng của lớp.');
    const sel = "COALESCE(u.nick, 'Bạn #' || u.id) AS nick, ('#' || u.id) AS username, u.avatar, u.hue, u.plate, u.frame, u.xp";
    const inClass = ' (u.id = ?1 OR u.id IN (' + CLASSMATES + ')) ';
    const likes = (await env.DB.prepare('SELECT ' + sel + ', SUM(c.likes) AS n FROM comments c JOIN users u ON u.id = c.user_id WHERE' + inClass + 'GROUP BY c.user_id HAVING SUM(c.likes) > 0 ORDER BY n DESC, u.xp DESC LIMIT 20').bind(a.user.id).all()).results || [];
    const mats = (await env.DB.prepare('SELECT ' + sel + ', COUNT(*) AS n FROM materials m JOIN users u ON u.id = m.user_id WHERE' + inClass + 'GROUP BY m.user_id ORDER BY n DESC, u.xp DESC LIMIT 20').bind(a.user.id).all()).results || [];
    return json({ ok: true, scope: 'class', likes, materials: mats }, 200, { 'cache-control': 'private, no-store' });
  },

  /* ----- Quản trị theo cấp bậc: chủ (is_admin=3) > admin (1) / dev (2) > giáo viên > học sinh.
         Cấp trên tạo, xem, sửa, xoá được cấp dưới; avatar, màu nền ảnh và viền chỉ dev / chủ được sửa. ----- */
  async 'GET /admin/users'({ request, env }) {
    const a = await adminOnly(request, env); if (a.err) return a.err;
    const my = rankOf(a.user);
    const rs = await env.DB.prepare('SELECT username, name, role, avatar, hue, plate, frame, xp, is_admin, created_at, last_login FROM users ORDER BY is_admin DESC, role DESC, xp DESC LIMIT 800').all();
    const users = (rs.results || []).filter((u) => rankOf(u) < my || u.username === a.user.username).map((u) => Object.assign(u, { rank: rankOf(u), self: u.username === a.user.username }));
    return json({ ok: true, users, me: { rank: my, kind: a.user.is_admin | 0, style: (a.user.is_admin | 0) >= 2, creates: my >= 3 ? ['student', 'teacher', 'admin', 'dev'] : ['student', 'teacher'] } });
  },

  async 'POST /admin/create'({ request, env }) {
    const a = await adminOnly(request, env); if (a.err) return a.err;
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu gửi lên không hợp lệ.');
    const name = String(b.name || '').trim().replace(/\s+/g, ' '), username = String(b.username || '').trim().toLowerCase(), pin = String(b.pin || '');
    const kind = String(b.role || 'teacher'), lv = LEVELS[kind];
    if (!lv) return fail(400, 'Cấp tài khoản không hợp lệ.');
    if (lv.rank >= rankOf(a.user)) return fail(403, 'Bạn chỉ tạo được tài khoản ở cấp thấp hơn mình.');
    if (name.length < 2 || name.length > 50) return fail(400, 'Họ và tên cần từ 2 đến 50 kí tự.');
    if (!NAME_RE.test(username)) return fail(400, 'Tên đăng nhập gồm 3–20 kí tự: chữ thường không dấu, số hoặc dấu gạch dưới.');
    { const pe = pwErr(pin); if (pe) return fail(400, pe); }
    if (await env.DB.prepare('SELECT 1 FROM users WHERE username = ?').bind(username).first()) return fail(409, 'Tên đăng nhập này đã có.');
    const salt = randHex(16), now = Date.now();
    await env.DB.prepare('INSERT INTO users (username, name, role, is_admin, salt, pin_hash, nick, created_at, last_login) VALUES (?,?,?,?,?,?,?,?,?)')
      .bind(username, name, lv.role, lv.admin, salt, await hashPin(pin, salt, username, env), username, now, now).run();
    return json({ ok: true });
  },

  async 'POST /admin/create-teacher'({ request, env }) {
    const a = await adminOnly(request, env); if (a.err) return a.err;
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu gửi lên không hợp lệ.');
    b.role = 'teacher';
    return routes['POST /admin/create']({ request: new Request(request.url, { method: 'POST', headers: request.headers, body: JSON.stringify(b) }), env });
  },

  async 'POST /admin/update'({ request, env }) {
    const a = await adminOnly(request, env); if (a.err) return a.err;
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu gửi lên không hợp lệ.');
    const t = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(String(b.username || '').toLowerCase()).first();
    if (!t) return fail(404, 'Không tìm thấy tài khoản.');
    const self = t.id === a.user.id, my = rankOf(a.user), has = (k) => Object.prototype.hasOwnProperty.call(b, k);
    if (!self && rankOf(t) >= my) return fail(403, 'Bạn chỉ sửa được tài khoản ở cấp thấp hơn mình.');
    const styleOk = (a.user.is_admin | 0) >= 2;
    if ((has('avatar') || has('hue') || has('frame')) && !styleOk) {
      const ch = (has('avatar') && (b.avatar ? String(b.avatar).slice(0, 8) : null) !== (t.avatar || null)) || (has('frame') && (/^[a-z]{2,12}$/.test(String(b.frame || '')) ? String(b.frame) : null) !== (t.frame || null)) || (has('hue') && (Number.isInteger(b.hue) && b.hue >= 0 && b.hue < 24 ? b.hue : null) !== (t.hue == null ? null : t.hue));
      if (ch) return fail(403, 'Chỉ dev hoặc chủ mới sửa được avatar và viền.');
    }
    let name = t.name, role = t.role, adm = t.is_admin | 0, avatar = t.avatar, hue = t.hue, plate = t.plate, frame = t.frame;
    if (has('name')) { name = String(b.name || '').trim().replace(/\s+/g, ' '); if (name.length < 2 || name.length > 50) return fail(400, 'Họ và tên cần từ 2 đến 50 kí tự.'); }
    if (has('role')) {
      const lv = LEVELS[String(b.role)]; if (!lv) return fail(400, 'Vai trò không hợp lệ.');
      const same = lv.admin === adm && (lv.admin || lv.role === t.role);
      if (!same) { if (self) return fail(400, 'Không đổi vai trò của chính mình.'); if (lv.rank >= my) return fail(403, 'Bạn chỉ đặt được cấp thấp hơn mình.'); role = lv.role; adm = lv.admin; }
    }
    if (styleOk) {
      if (has('avatar')) avatar = b.avatar ? String(b.avatar).slice(0, 8) : null;
      if (has('hue')) hue = Number.isInteger(b.hue) && b.hue >= 0 && b.hue < 24 ? b.hue : null;
      if (has('frame')) frame = /^[a-z]{2,12}$/.test(String(b.frame || '')) ? String(b.frame) : null;
    }
    if (has('plate')) plate = /^[a-z]{2,12}$/.test(String(b.plate || '')) ? String(b.plate) : null;
    const st = [env.DB.prepare('UPDATE users SET name = ?, role = ?, is_admin = ?, avatar = ?, hue = ?, plate = ?, frame = ? WHERE id = ?').bind(name, role, adm, avatar, hue, plate, frame, t.id)];
    if (has('pin') && b.pin !== '') {
      { const pe = pwErr(b.pin); if (pe) return fail(400, pe); }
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
    const t = await env.DB.prepare('SELECT id, is_admin, role FROM users WHERE username = ?').bind(String(b.username || '').toLowerCase()).first();
    if (!t) return fail(404, 'Không tìm thấy tài khoản.');
    if (t.id === a.user.id) return fail(400, 'Không xoá được chính mình.');
    if (rankOf(t) >= rankOf(a.user)) return fail(403, 'Bạn chỉ xoá được tài khoản ở cấp thấp hơn mình.');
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
    const rs = await env.DB.prepare("SELECT c.id, c.title, c.start_at, c.qsec, c.nq, c.kind, (SELECT name FROM groups g WHERE g.id = c.group_id) AS gname, (SELECT count(*) FROM contest_players p WHERE p.contest_id = c.id) AS players FROM contests c WHERE c.kind = 'open' OR (c.kind = 'group' AND (c.creator_id = ? OR ? = 1 OR EXISTS (SELECT 1 FROM group_members m WHERE m.group_id = c.group_id AND m.user_id = ?))) ORDER BY c.start_at DESC LIMIT 30").bind(a.user.id, a.user.is_admin ? 1 : 0, a.user.id).all();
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
    const now = Date.now(); let gid = null;
    if (b.group_id) { const gr = await groupRole(env, Number(b.group_id) | 0, a.user); if (!gr.g || (gr.role !== 'owner' && gr.role !== 'admin')) return fail(403, 'Bạn không phải chủ nhóm này.'); gid = gr.g.id; }
    const r = await env.DB.prepare('INSERT INTO contests (title, creator_id, start_at, qsec, nq, questions, created_at, kind, group_id) VALUES (?,?,?,?,?,?,?,?,?)').bind(title, a.user.id, now + inMin * 60000, qsec, qs.length, JSON.stringify(qs), now, gid ? 'group' : 'open', gid).run();
    return json({ ok: true, id: r.meta.last_row_id });
  },

  async 'GET /contest'({ request, env, url }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const id = Number(url.searchParams.get('id')) | 0;
    const c = await env.DB.prepare('SELECT * FROM contests WHERE id = ?').bind(id).first(); if (!c) return fail(404, 'Không có cuộc thi này.');
    if (!(await canSeeContest(env, c, a.user))) return fail(403, 'Bạn không có quyền vào phòng này.');
    const qs = JSON.parse(c.questions), now = Date.now(), ms = c.qsec * 1000, end = c.start_at + qs.length * ms;
    if (c.kind === 'pvp' && !c.acc) return fail(400, 'Lời thách đấu này chưa được nhận.');
    const phase = now < c.start_at ? 'lobby' : now < end ? 'live' : 'ended';
    if (phase === 'ended' && !c.done) await awardContest(env, c, qs.length);
    const qi = phase === 'live' ? Math.floor((now - c.start_at) / ms) : phase === 'ended' ? qs.length - 1 : -1;
    const mine = (await env.DB.prepare('SELECT qi, choice, ok, pts FROM contest_answers WHERE contest_id = ? AND user_id = ?').bind(id, a.user.id).all()).results || [];
    const joined = !!(await env.DB.prepare('SELECT 1 FROM contest_players WHERE contest_id = ? AND user_id = ?').bind(id, a.user.id).first());
    const bd = (await env.DB.prepare("SELECT p.user_id AS uid, COALESCE(u.nick, 'Bạn #' || u.id) AS nick, ('#' || u.id) AS username, u.avatar, u.hue, u.frame, COALESCE(SUM(x.pts),0) AS score, COALESCE(SUM(x.ok),0) AS correct FROM contest_players p JOIN users u ON u.id = p.user_id LEFT JOIN contest_answers x ON x.contest_id = p.contest_id AND x.user_id = p.user_id WHERE p.contest_id = ? GROUP BY p.user_id ORDER BY score DESC, correct DESC, nick LIMIT 300").bind(id).all()).results || [];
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
    out.kind = c.kind;
    if (c.kind === 'pvp') {
      const oid = c.creator_id === a.user.id ? c.opp_id : c.creator_id, ou = await env.DB.prepare('SELECT ' + USER_COLS + ' FROM users WHERE id = ?').bind(oid).first();
      if (ou) out.opp = cardOf(ou, now);
      out.manage = false;
      if (phase === 'ended') { const fresh = await env.DB.prepare('SELECT winner FROM contests WHERE id = ?').bind(c.id).first(); out.result = !fresh || !fresh.winner ? 'tie' : fresh.winner === a.user.id ? 'win' : 'lose'; }
    }
    return json(out, 200, { 'cache-control': 'no-store' });
  },

  async 'POST /contest/join'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const c = await env.DB.prepare('SELECT id, start_at, qsec, nq, kind, group_id, creator_id, opp_id, acc FROM contests WHERE id = ?').bind(Number(b.id) | 0).first(); if (!c) return fail(404, 'Không có cuộc thi này.');
    if (!(await canSeeContest(env, c, a.user)) || (c.kind === 'pvp' && !c.acc)) return fail(403, 'Bạn không có quyền vào phòng này.');
    if (Date.now() >= c.start_at + c.nq * c.qsec * 1000) return fail(400, 'Cuộc thi đã kết thúc.');
    await env.DB.prepare('INSERT OR IGNORE INTO contest_players (contest_id, user_id, joined_at) VALUES (?,?,?)').bind(c.id, a.user.id, Date.now()).run();
    return json({ ok: true });
  },

  async 'POST /contest/answer'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const c = await env.DB.prepare('SELECT * FROM contests WHERE id = ?').bind(Number(b.id) | 0).first(); if (!c) return fail(404, 'Không có cuộc thi này.');
    if (!(await canSeeContest(env, c, a.user)) || (c.kind === 'pvp' && !c.acc)) return fail(403, 'Bạn không có quyền vào phòng này.');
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
    const rs = await env.DB.prepare("SELECT p.id, p.title, p.created_at, p.last_at, p.ccount, COALESCE(u.nick, 'Bạn #' || u.id) AS nick, ('#' || u.id) AS username, u.avatar, u.hue, u.frame, (SELECT COALESCE(SUM(likes),0) FROM comments c WHERE c.post_id = p.id) AS likes FROM posts p JOIN users u ON u.id = p.user_id ORDER BY p.last_at DESC LIMIT 40").all();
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
    const p = await env.DB.prepare("SELECT p.id, p.title, p.body, p.created_at, p.user_id, COALESCE(u.nick, 'Bạn #' || u.id) AS nick, ('#' || u.id) AS username, u.avatar, u.hue, u.frame, u.role FROM posts p JOIN users u ON u.id = p.user_id WHERE p.id = ?").bind(id).first();
    if (!p) return fail(404, 'Không có bài này.');
    const cs = (await env.DB.prepare("SELECT c.id, c.body, c.created_at, c.likes, c.user_id, COALESCE(u.nick, 'Bạn #' || u.id) AS nick, ('#' || u.id) AS username, u.avatar, u.hue, u.frame, u.role, EXISTS(SELECT 1 FROM comment_likes l WHERE l.comment_id = c.id AND l.user_id = ?) AS liked FROM comments c JOIN users u ON u.id = c.user_id WHERE c.post_id = ? ORDER BY c.created_at ASC LIMIT 300").bind(a.user.id, id).all()).results || [];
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
    const us = (await env.DB.prepare("SELECT COALESCE(u.nick, 'Bạn #' || u.id) AS nick, ('#' || u.id) AS username, u.avatar, u.hue, u.frame, SUM(c.likes) AS likes, count(*) AS n FROM comments c JOIN users u ON u.id = c.user_id GROUP BY c.user_id HAVING SUM(c.likes) > 0 ORDER BY likes DESC, n ASC LIMIT 20").all()).results || [];
    const cm = (await env.DB.prepare("SELECT c.id, c.post_id, c.body, c.likes, COALESCE(u.nick, 'Bạn #' || u.id) AS nick, ('#' || u.id) AS username, u.avatar, u.hue, u.frame FROM comments c JOIN users u ON u.id = c.user_id WHERE c.likes > 0 ORDER BY c.likes DESC, c.created_at ASC LIMIT 10").all()).results || [];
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
    let sql = "SELECT m.id, m.title, m.subject, m.grade, m.kind, m.created_at, m.updated_at, m.user_id, COALESCE(u.nick, 'Bạn #' || u.id) AS nick FROM materials m JOIN users u ON u.id = m.user_id WHERE 1=1";
    const p = [];
    if (MAT_SUBJ.has(subj)) { sql += ' AND m.subject = ?'; p.push(subj); }
    if (grade >= 6 && grade <= 9) { sql += ' AND (m.grade = ? OR m.grade = 0)'; p.push(grade); }
    sql += ' ORDER BY m.updated_at DESC LIMIT 200';
    const rs = await env.DB.prepare(sql).bind(...p).all();
    return json({ ok: true, can: !!(a.user.is_admin || a.user.role === 'teacher'), me: a.user.id, items: (rs.results || []).map((x) => ({ id: x.id, title: x.title, subject: x.subject, grade: x.grade, kind: x.kind, created_at: x.created_at, updated_at: x.updated_at, nick: x.nick, mine: x.user_id === a.user.id })) }, 200, { 'cache-control': 'no-store' });
  },

  async 'GET /material'({ request, env, url }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const m = await env.DB.prepare("SELECT m.*, COALESCE(u.nick, 'Bạn #' || u.id) AS nick FROM materials m JOIN users u ON u.id = m.user_id WHERE m.id = ?").bind(Number(url.searchParams.get('id')) | 0).first();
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


  /* =========================================================
     HỒ SƠ NGƯỜI KHÁC, BẠN BÈ, NHẮN TIN. Chỉ nhắn được cho bạn bè; có chặn và báo cáo.
     ========================================================= */
  async 'GET /u'({ request, env, url }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const t = await findUser(env, url.searchParams.get('name')); if (!t) return fail(404, 'Không tìm thấy người này.');
    const rel = await relation(env, a.user.id, t.id), b = await blockState(env, a.user.id, t.id);
    if (b.byThem) return fail(404, 'Không tìm thấy người này.');
    const ud = (await env.DB.prepare("SELECT key, value FROM user_data WHERE user_id = ? AND key IN ('sgk.badges','sgk.coins','sgk.prog')").bind(t.id).all()).results || [];
    const get = (k) => { const r = ud.find((x) => x.key === k); try { return r ? JSON.parse(r.value) : null; } catch (e) { return null; } };
    const prog = get('sgk.prog') || {}, days = Array.isArray(prog.days) ? Array.from(new Set(prog.days.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))).sort() : [];
    let best = 0, run = 0, prev = null; days.forEach((d) => { const x = Date.parse(d + 'T00:00:00Z'); run = prev != null && x - prev === 864e5 ? run + 1 : 1; prev = x; if (run > best) best = run; });
    const coins = get('sgk.coins') || {}, badges = get('sgk.badges') || {};
    const cb = (await env.DB.prepare('SELECT code FROM badges WHERE user_id = ?').bind(t.id).all()).results || [];
    return json({ ok: true, rel: rel, user: Object.assign(cardOf(t, Date.now()), { created: t.created_at }), stats: { days: days.length, streak: best, badges: badges, ach: Array.isArray(coins.ach) ? coins.ach.slice(0, 30) : [], cbadges: cb.map((x) => x.code) } }, 200, { 'cache-control': 'no-store' });
  },

  async 'GET /friends'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const me = a.user.id, now = Date.now(); await touch(env, a.user, now);
    const rows = (await env.DB.prepare("SELECT f.status, f.requester, u.id, u.username, COALESCE(u.nick, 'Bạn #' || u.id) AS nick, ('#' || u.id) AS username, u.avatar, u.hue, u.plate, u.frame, u.xp, u.role, u.is_admin, u.last_seen FROM friendships f JOIN users u ON u.id = CASE WHEN f.user_a = ? THEN f.user_b ELSE f.user_a END WHERE f.user_a = ? OR f.user_b = ?").bind(me, me, me).all()).results || [];
    const un = (await env.DB.prepare("SELECT sender, count(*) AS n FROM messages WHERE (user_a = ? OR user_b = ?) AND sender <> ? AND id > COALESCE((SELECT last_read FROM dm_reads r WHERE r.user_id = ? AND r.other_id = messages.sender), 0) GROUP BY sender").bind(me, me, me, me).all()).results || [];
    const last = (await env.DB.prepare("SELECT CASE WHEN user_a = ? THEN user_b ELSE user_a END AS other, max(created_at) AS t FROM messages WHERE user_a = ? OR user_b = ? GROUP BY other").bind(me, me, me).all()).results || [];
    const blocked = (await env.DB.prepare("SELECT ('#' || u.id) AS username, COALESCE(u.nick, 'Bạn #' || u.id) AS nick FROM blocks b JOIN users u ON u.id = b.blocked WHERE b.blocker = ?").bind(me).all()).results || [];
    const mk = (r) => Object.assign(cardOf(r, now), { unread: (un.find((x) => x.sender === r.id) || {}).n || 0, last: (last.find((x) => x.other === r.id) || {}).t || 0 });
    return json({ ok: true, friends: rows.filter((r) => r.status === 'accepted').map(mk), incoming: rows.filter((r) => r.status === 'pending' && r.requester !== me).map((r) => cardOf(r, now)), outgoing: rows.filter((r) => r.status === 'pending' && r.requester === me).map((r) => cardOf(r, now)), blocked: blocked }, 200, { 'cache-control': 'no-store' });
  },

  async 'GET /summary'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const me = a.user.id; await touch(env, a.user, Date.now());
    const un = await env.DB.prepare("SELECT count(*) AS n FROM messages WHERE (user_a = ? OR user_b = ?) AND sender <> ? AND id > COALESCE((SELECT last_read FROM dm_reads r WHERE r.user_id = ? AND r.other_id = messages.sender), 0) AND EXISTS (SELECT 1 FROM friendships f WHERE f.user_a = messages.user_a AND f.user_b = messages.user_b AND f.status = 'accepted')").bind(me, me, me, me).first();
    const rq = await env.DB.prepare("SELECT count(*) AS n FROM friendships WHERE (user_a = ? OR user_b = ?) AND status = 'pending' AND requester <> ?").bind(me, me, me).first();
    const now = Date.now(), pv = await env.DB.prepare("SELECT count(*) AS n FROM contests WHERE kind = 'pvp' AND ((acc = 0 AND opp_id = ? AND start_at > ?) OR (acc = 1 AND (creator_id = ? OR opp_id = ?) AND start_at + nq * qsec * 1000 > ?))").bind(me, now, me, me, now).first();
    return json({ ok: true, unread: un ? un.n : 0, requests: rq ? rq.n : 0, pvp: pv ? pv.n : 0 }, 200, { 'cache-control': 'no-store' });
  },

  async 'POST /friend/request'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const t = await findUser(env, b.name); if (!t) return fail(404, 'Không tìm thấy tài khoản này. Hãy nhập đúng tên đăng nhập.');
    const me = a.user.id; if (t.id === me) return fail(400, 'Bạn không thể kết bạn với chính mình.');
    const bl = await blockState(env, me, t.id); if (bl.byMe) return fail(400, 'Bạn đang chặn người này. Hãy bỏ chặn trước.'); if (bl.byThem) return fail(404, 'Không tìm thấy tài khoản này.');
    const [x, y] = pair(me, t.id), f = await env.DB.prepare('SELECT status, requester FROM friendships WHERE user_a = ? AND user_b = ?').bind(x, y).first();
    if (f) {
      if (f.status === 'accepted') return json({ ok: true, state: 'friend' });
      if (f.requester !== me) { await env.DB.prepare("UPDATE friendships SET status = 'accepted' WHERE user_a = ? AND user_b = ?").bind(x, y).run(); return json({ ok: true, state: 'friend' }); }
      return json({ ok: true, state: 'out' });
    }
    const n = await env.DB.prepare("SELECT count(*) AS n FROM friendships WHERE requester = ? AND status = 'pending'").bind(me).first();
    if (n && n.n >= 30) return fail(400, 'Bạn đang có quá nhiều lời mời chờ. Hãy đợi họ trả lời.');
    await env.DB.prepare("INSERT INTO friendships (user_a, user_b, status, requester, created_at) VALUES (?,?,'pending',?,?)").bind(x, y, me, Date.now()).run();
    return json({ ok: true, state: 'out' });
  },

  async 'POST /friend/accept'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); const t = b && await findUser(env, b.name); if (!t) return fail(404, 'Không tìm thấy người này.');
    const [x, y] = pair(a.user.id, t.id);
    const r = await env.DB.prepare("UPDATE friendships SET status = 'accepted' WHERE user_a = ? AND user_b = ? AND status = 'pending' AND requester <> ?").bind(x, y, a.user.id).run();
    return r.meta.changes ? json({ ok: true }) : fail(404, 'Không có lời mời này.');
  },

  async 'POST /friend/remove'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); const t = b && await findUser(env, b.name); if (!t) return fail(404, 'Không tìm thấy người này.');
    const [x, y] = pair(a.user.id, t.id);
    await env.DB.prepare('DELETE FROM friendships WHERE user_a = ? AND user_b = ?').bind(x, y).run();
    return json({ ok: true });
  },

  async 'POST /block'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); const t = b && await findUser(env, b.name); if (!t) return fail(404, 'Không tìm thấy người này.');
    if (t.id === a.user.id) return fail(400, 'Không chặn được chính mình.');
    if (t.is_admin) return fail(400, 'Không chặn được quản trị viên.');
    const [x, y] = pair(a.user.id, t.id);
    await env.DB.batch([env.DB.prepare('INSERT OR IGNORE INTO blocks (blocker, blocked, created_at) VALUES (?,?,?)').bind(a.user.id, t.id, Date.now()), env.DB.prepare('DELETE FROM friendships WHERE user_a = ? AND user_b = ?').bind(x, y)]);
    return json({ ok: true });
  },

  async 'POST /unblock'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); const t = b && await findUser(env, b.name); if (!t) return fail(404, 'Không tìm thấy người này.');
    await env.DB.prepare('DELETE FROM blocks WHERE blocker = ? AND blocked = ?').bind(a.user.id, t.id).run();
    return json({ ok: true });
  },

  async 'GET /dm'({ request, env, url }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const me = a.user.id, t = await findUser(env, url.searchParams.get('with')); if (!t) return fail(404, 'Không tìm thấy người này.');
    const bl = await blockState(env, me, t.id); if (bl.byMe || bl.byThem) return fail(403, 'Không xem được cuộc trò chuyện này.');
    const rel = await relation(env, me, t.id), [x, y] = pair(me, t.id), after = Number(url.searchParams.get('after')) | 0;
    let rs;
    if (after > 0) rs = (await env.DB.prepare('SELECT id, sender, body, created_at FROM messages WHERE user_a = ? AND user_b = ? AND id > ? ORDER BY id ASC LIMIT 100').bind(x, y, after).all()).results || [];
    else rs = ((await env.DB.prepare('SELECT id, sender, body, created_at FROM messages WHERE user_a = ? AND user_b = ? ORDER BY id DESC LIMIT 60').bind(x, y).all()).results || []).reverse();
    if (rs.length) { const top = rs[rs.length - 1].id; await env.DB.prepare('INSERT INTO dm_reads (user_id, other_id, last_read) VALUES (?,?,?) ON CONFLICT(user_id, other_id) DO UPDATE SET last_read = MAX(last_read, excluded.last_read)').bind(me, t.id, top).run(); }
    await touch(env, a.user, Date.now());
    return json({ ok: true, friend: rel === 'friend', peer: cardOf(t, Date.now()), messages: rs.map((m) => ({ id: m.id, mine: m.sender === me, body: m.body, created_at: m.created_at })) }, 200, { 'cache-control': 'no-store' });
  },

  async 'POST /dm/send'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const f = await needFriend(env, a.user.id, b.to); if (f.err) return f.err;
    const text = String(b.body || '').replace(/\r/g, '').trim().slice(0, 500); if (!text) return fail(400, 'Hãy nhập nội dung tin nhắn.');
    const now = Date.now(), rc = await env.DB.prepare('SELECT count(*) AS n FROM messages WHERE sender = ? AND created_at > ?').bind(a.user.id, now - 10000).first();
    if (rc && rc.n >= 1 && !a.user.is_admin) return fail(429, 'Mỗi 10 giây chỉ gửi được 1 tin nhắn, đợi chút nhé.');
    const [x, y] = pair(a.user.id, f.t.id);
    const r = await env.DB.prepare('INSERT INTO messages (user_a, user_b, sender, body, created_at) VALUES (?,?,?,?,?)').bind(x, y, a.user.id, text, now).run();
    return json({ ok: true, message: { id: r.meta.last_row_id, mine: true, body: text, created_at: now } });
  },

  async 'POST /dm/delete'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const r = await env.DB.prepare('DELETE FROM messages WHERE id = ? AND sender = ?').bind(Number(b.id) | 0, a.user.id).run();
    return r.meta.changes ? json({ ok: true }) : fail(404, 'Không xoá được tin nhắn này.');
  },

  async 'POST /dm/report'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const m = await env.DB.prepare('SELECT id, user_a, user_b, sender, body FROM messages WHERE id = ?').bind(Number(b.id) | 0).first();
    if (!m || (m.user_a !== a.user.id && m.user_b !== a.user.id) || m.sender === a.user.id) return fail(404, 'Không báo cáo được tin nhắn này.');
    if (await env.DB.prepare('SELECT 1 FROM reports WHERE reporter = ? AND msg_id = ?').bind(a.user.id, m.id).first()) return json({ ok: true });
    await env.DB.prepare('INSERT INTO reports (reporter, target, msg_id, snippet, reason, created_at, done) VALUES (?,?,?,?,?,?,0)').bind(a.user.id, m.sender, m.id, String(m.body).slice(0, 500), String(b.reason || '').slice(0, 200), Date.now()).run();
    return json({ ok: true });
  },

  async 'GET /admin/reports'({ request, env }) {
    const a = await adminOnly(request, env); if (a.err) return a.err;
    const rs = (await env.DB.prepare("SELECT r.id, r.snippet, r.reason, r.created_at, COALESCE(t.nick, 'Bạn #' || t.id) AS target, t.username AS target_user, COALESCE(p.nick, 'Bạn #' || p.id) AS reporter FROM reports r JOIN users t ON t.id = r.target JOIN users p ON p.id = r.reporter WHERE r.done = 0 ORDER BY r.created_at DESC LIMIT 50").all()).results || [];
    return json({ ok: true, reports: rs });
  },

  async 'POST /admin/report-done'({ request, env }) {
    const a = await adminOnly(request, env); if (a.err) return a.err;
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    await env.DB.prepare('UPDATE reports SET done = 1 WHERE id = ?').bind(Number(b.id) | 0).run();
    return json({ ok: true });
  },


  /* =========================================================
     HUY HIỆU CUỘC THI
     ========================================================= */
  async 'GET /badges'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const rs = (await env.DB.prepare('SELECT code, earned_at FROM badges WHERE user_id = ? ORDER BY earned_at').bind(a.user.id).all()).results || [];
    const w = await env.DB.prepare("SELECT count(*) AS n FROM contests WHERE kind = 'pvp' AND winner = ?").bind(a.user.id).first();
    const g = await env.DB.prepare("SELECT count(*) AS n FROM contests WHERE kind = 'pvp' AND done = 1 AND (creator_id = ? OR opp_id = ?)").bind(a.user.id, a.user.id).first();
    return json({ ok: true, badges: rs, pvp: { wins: w ? w.n : 0, played: g ? g.n : 0 } }, 200, { 'cache-control': 'no-store' });
  },

  /* =========================================================
     THÁCH ĐẤU 1–1 (chỉ giữa bạn bè). Một trận là một "cuộc thi riêng" có hai người.
     ========================================================= */
  async 'POST /pvp/challenge'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const f = await needFriend(env, a.user.id, b.to); if (f.err) return f.err;
    const qs = cleanQs(b.questions, 10); if (qs.length < 5) return fail(400, 'Chưa có đủ câu hỏi để thách đấu.');
    const now = Date.now();
    const dup = await env.DB.prepare("SELECT id FROM contests WHERE kind = 'pvp' AND acc = 0 AND start_at > ? AND ((creator_id = ? AND opp_id = ?) OR (creator_id = ? AND opp_id = ?))").bind(now, a.user.id, f.t.id, f.t.id, a.user.id).first();
    if (dup) return fail(400, 'Đang có một lời thách đấu chờ trả lời giữa hai bạn.');
    const mine = await env.DB.prepare("SELECT count(*) AS n FROM contests WHERE kind = 'pvp' AND acc = 0 AND start_at > ? AND creator_id = ?").bind(now, a.user.id).first();
    if (mine && mine.n >= 3) return fail(400, 'Bạn đang có quá nhiều lời thách đấu chờ trả lời.');
    const r = await env.DB.prepare("INSERT INTO contests (title, creator_id, start_at, qsec, nq, questions, created_at, kind, opp_id, acc) VALUES (?,?,?,?,?,?,?,'pvp',?,0)").bind('Thách đấu', a.user.id, now + 600000, 15, qs.length, JSON.stringify(qs), now, f.t.id).run();
    return json({ ok: true, id: r.meta.last_row_id });
  },

  async 'GET /pvp/inbox'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const me = a.user.id, now = Date.now();
    const rows = (await env.DB.prepare("SELECT c.id, c.creator_id, c.opp_id, c.acc, c.start_at, c.nq, c.qsec, u.id AS uid, COALESCE(u.nick, 'Bạn #' || u.id) AS nick, u.avatar, u.hue, u.plate, u.frame, u.xp, u.role, u.is_admin, u.last_seen FROM contests c JOIN users u ON u.id = CASE WHEN c.creator_id = ? THEN c.opp_id ELSE c.creator_id END WHERE c.kind = 'pvp' AND (c.creator_id = ? OR c.opp_id = ?) AND ((c.acc = 0 AND c.start_at > ?) OR (c.acc = 1 AND c.start_at + c.nq * c.qsec * 1000 > ?)) ORDER BY c.created_at DESC LIMIT 20").bind(me, me, me, now, now).all()).results || [];
    const card = (r) => cardOf({ id: r.uid, nick: r.nick, avatar: r.avatar, hue: r.hue, plate: r.plate, frame: r.frame, xp: r.xp, role: r.role, is_admin: r.is_admin, last_seen: r.last_seen }, now);
    return json({ ok: true, incoming: rows.filter((r) => !r.acc && r.opp_id === me).map((r) => ({ id: r.id, from: card(r), nq: r.nq })), outgoing: rows.filter((r) => !r.acc && r.creator_id === me).map((r) => ({ id: r.id, to: card(r) })), active: rows.filter((r) => r.acc).map((r) => ({ id: r.id, with: card(r), start_at: r.start_at, live: now >= r.start_at })) }, 200, { 'cache-control': 'no-store' });
  },

  async 'POST /pvp/accept'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const now = Date.now();
    const r = await env.DB.prepare("UPDATE contests SET acc = 1, start_at = ? WHERE id = ? AND kind = 'pvp' AND opp_id = ? AND acc = 0 AND start_at > ?").bind(now + 8000, Number(b.id) | 0, a.user.id, now).run();
    return r.meta.changes ? json({ ok: true, id: Number(b.id) | 0 }) : fail(404, 'Lời thách đấu này đã hết hạn hoặc không còn.');
  },

  async 'POST /pvp/decline'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const id = Number(b.id) | 0;
    const r = await env.DB.prepare("DELETE FROM contests WHERE id = ? AND kind = 'pvp' AND acc = 0 AND (creator_id = ? OR opp_id = ?)").bind(id, a.user.id, a.user.id).run();
    return json({ ok: !!r.meta.changes });
  },

  /* =========================================================
     NHÓM HỌC: giáo viên tạo nhóm có mã, học sinh vào bằng mã
     ========================================================= */
  async 'GET /groups'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const rs = (await env.DB.prepare("SELECT g.id, g.name, g.owner, g.code, g.kind, g.about, g.created_at, (SELECT count(*) FROM group_members m WHERE m.group_id = g.id) AS members, COALESCE(o.nick, 'Bạn #' || o.id) AS owner_nick FROM groups g JOIN users o ON o.id = g.owner WHERE g.owner = ? OR g.id IN (SELECT group_id FROM group_members WHERE user_id = ?) ORDER BY g.created_at DESC").bind(a.user.id, a.user.id).all()).results || [];
    return json({ ok: true, groups: rs.map((g) => ({ id: g.id, name: g.name, members: g.members, owner_nick: g.owner_nick, kind: g.kind || 'class', about: g.about || '', mine: g.owner === a.user.id ? 'owner' : 'member', code: g.owner === a.user.id ? g.code : null })) }, 200, { 'cache-control': 'no-store' });
  },

  async 'POST /groups'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const study = b.kind === 'study', teacher = a.user.role === 'teacher' || a.user.is_admin;
    if (!study && !teacher) return fail(403, 'Chỉ giáo viên hoặc quản trị viên được tạo lớp học. Bạn có thể tạo nhóm học tập.');
    const name = String(b.name || '').trim().replace(/\s+/g, ' ').slice(0, 40); if (name.length < 3) return fail(400, 'Tên nhóm cần ít nhất 3 kí tự.');
    const about = String(b.about || '').replace(/\r/g, '').trim().slice(0, 400);
    const n = await env.DB.prepare('SELECT count(*) AS n FROM groups WHERE owner = ? AND kind = ?').bind(a.user.id, study ? 'study' : 'class').first();
    if (n && n.n >= (study ? 5 : 20)) return fail(400, study ? 'Bạn tạo được tối đa 5 nhóm học tập.' : 'Mỗi giáo viên tạo tối đa 20 lớp.');
    let code = newCode(); for (let i = 0; i < 5 && await env.DB.prepare('SELECT 1 FROM groups WHERE code = ?').bind(code).first(); i++) code = newCode();
    const r = await env.DB.prepare('INSERT INTO groups (name, code, owner, created_at, kind, about, is_public) VALUES (?,?,?,?,?,?,?)').bind(name, code, a.user.id, Date.now(), study ? 'study' : 'class', about, study && b.is_public ? 1 : 0).run();
    if (study) await giveBadge(env, a.user.id, 'grp_make', r.meta.last_row_id);
    return json({ ok: true, id: r.meta.last_row_id, code: code });
  },

  async 'GET /groups/discover'({ request, env, url }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const q = String(url.searchParams.get('q') || '').trim().slice(0, 30).replace(/[%_]/g, ' ');
    const rs = (await env.DB.prepare("SELECT g.id, g.name, g.about, (SELECT count(*) FROM group_members m WHERE m.group_id = g.id) AS members, COALESCE(o.nick, 'Bạn #' || o.id) AS owner_nick FROM groups g JOIN users o ON o.id = g.owner WHERE g.kind = 'study' AND g.is_public = 1 AND g.owner <> ? AND g.id NOT IN (SELECT group_id FROM group_members WHERE user_id = ?) AND (? = '' OR g.name LIKE ? OR g.about LIKE ?) ORDER BY g.created_at DESC LIMIT 30").bind(a.user.id, a.user.id, q, '%' + q + '%', '%' + q + '%').all()).results || [];
    return json({ ok: true, groups: rs }, 200, { 'cache-control': 'no-store' });
  },

  async 'POST /groups/update'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const gr = await groupRole(env, Number(b.id) | 0, a.user); if (!gr.g || (gr.role !== 'owner' && gr.role !== 'admin')) return fail(403, 'Bạn không phải chủ nhóm.');
    const name = String(b.name || gr.g.name).trim().replace(/\s+/g, ' ').slice(0, 40); if (name.length < 3) return fail(400, 'Tên nhóm cần ít nhất 3 kí tự.');
    const about = String(b.about == null ? gr.g.about || '' : b.about).replace(/\r/g, '').trim().slice(0, 400);
    const pub = gr.g.kind === 'study' && b.is_public ? 1 : 0;
    await env.DB.prepare('UPDATE groups SET name = ?, about = ?, is_public = ? WHERE id = ?').bind(name, about, pub, gr.g.id).run();
    return json({ ok: true });
  },

  async 'POST /groups/join'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const code = String(b.code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    let g = null;
    if (b.id) g = await env.DB.prepare("SELECT id, owner, kind FROM groups WHERE id = ? AND kind = 'study' AND is_public = 1").bind(Number(b.id) | 0).first();
    else if (code.length === 6) g = await env.DB.prepare('SELECT id, owner, kind FROM groups WHERE code = ?').bind(code).first();
    if (!g) return fail(404, 'Mã nhóm chưa đúng. Hãy hỏi lại người tạo nhóm.');
    if (g.owner === a.user.id) return json({ ok: true, id: g.id });
    const have = await env.DB.prepare('SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?').bind(g.id, a.user.id).first();
    if (!have) {
      const mine = await env.DB.prepare('SELECT count(*) AS n FROM group_members WHERE user_id = ?').bind(a.user.id).first(); if (mine && mine.n >= 10) return fail(400, 'Bạn chỉ vào được tối đa 10 nhóm.');
      const size = await env.DB.prepare('SELECT count(*) AS n FROM group_members WHERE group_id = ?').bind(g.id).first(); const cap = g.kind === 'study' ? 50 : 200; if (size && size.n >= cap) return fail(400, 'Nhóm này đã đủ ' + cap + ' thành viên.');
      await env.DB.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id, joined_at) VALUES (?,?,?)').bind(g.id, a.user.id, Date.now()).run();
      await giveBadge(env, a.user.id, 'grp_join', g.id);
    }
    return json({ ok: true, id: g.id });
  },

  async 'GET /group'({ request, env, url }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const gid = Number(url.searchParams.get('id')) | 0, gr = await groupRole(env, gid, a.user);
    if (!gr.g || !gr.role) return fail(404, 'Không có nhóm này hoặc bạn chưa là thành viên.');
    const boss = gr.role === 'owner' || gr.role === 'admin', now = Date.now(), study = gr.g.kind === 'study', seeNames = boss && !study;
    const ms = (await env.DB.prepare('SELECT u.id, u.username, COALESCE(u.nick, \'Bạn #\' || u.id) AS nick, u.avatar, u.hue, u.plate, u.frame, u.xp, u.role, u.is_admin, u.last_seen, u.created_at FROM group_members m JOIN users u ON u.id = m.user_id WHERE m.group_id = ? ORDER BY u.xp DESC LIMIT 300').bind(gid).all()).results || [];
    const ow = await env.DB.prepare('SELECT ' + USER_COLS + ' FROM users WHERE id = ?').bind(gr.g.owner).first();
    const posts = (await env.DB.prepare('SELECT id, body, created_at FROM group_posts WHERE group_id = ? ORDER BY created_at DESC LIMIT 30').bind(gid).all()).results || [];
    const cts = (await env.DB.prepare("SELECT id, title, start_at, qsec, nq FROM contests WHERE kind = 'group' AND group_id = ? ORDER BY start_at DESC LIMIT 10").bind(gid).all()).results || [];
    const names = seeNames ? (await env.DB.prepare('SELECT m.user_id AS id, u.name FROM group_members m JOIN users u ON u.id = m.user_id WHERE m.group_id = ?').bind(gid).all()).results || [] : [];
    const tasks = (await env.DB.prepare("SELECT t.id, t.title, t.subject, t.due_at, t.created_at, t.created_by, json_array_length(t.questions) AS nq, (SELECT score FROM group_task_runs r WHERE r.task_id = t.id AND r.user_id = ?) AS my_score, (SELECT count(*) FROM group_task_runs r WHERE r.task_id = t.id) AS done FROM group_tasks t WHERE t.group_id = ? ORDER BY t.created_at DESC LIMIT 30").bind(a.user.id, gid).all()).results || [];
    return json({ ok: true, now: now, group: { id: gr.g.id, name: gr.g.name, kind: gr.g.kind || 'class', about: gr.g.about || '', is_public: gr.g.is_public ? 1 : 0, code: (boss || study) ? gr.g.code : null, mine: gr.role, owner: ow ? cardOf(ow, now) : null },
      tasks: tasks.map((t) => Object.assign({}, t, { mine_task: t.created_by === a.user.id })),
      members: ms.map((u) => Object.assign(cardOf(u, now), seeNames ? { real: (names.find((x) => x.id === u.id) || {}).name || '' } : {})), posts: posts, contests: cts }, 200, { 'cache-control': 'no-store' });
  },

  /* ----- Chat nhóm ----- */
  async 'GET /group/chat'({ request, env, url }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const gid = Number(url.searchParams.get('id')) | 0, gr = await groupRole(env, gid, a.user);
    if (!gr.g || !gr.role) return fail(404, 'Bạn chưa là thành viên nhóm này.');
    const after = Number(url.searchParams.get('after')) | 0, now = Date.now();
    const rs = (await env.DB.prepare('SELECT m.id, m.body, m.created_at, m.user_id AS uid, u.username, COALESCE(u.nick, \'Bạn #\' || u.id) AS nick, u.avatar, u.hue, u.plate, u.frame, u.xp, u.role, u.is_admin, u.last_seen, u.created_at AS ucreated FROM group_msgs m JOIN users u ON u.id = m.user_id WHERE m.group_id = ? AND m.id > ? ORDER BY m.id DESC LIMIT 60').bind(gid, after).all()).results || [];
    rs.reverse();
    return json({ ok: true, messages: rs.map((m) => ({ id: m.id, body: m.body, created_at: m.created_at, mine: m.uid === a.user.id, user: cardOf({ id: m.uid, username: m.username, nick: m.nick, avatar: m.avatar, hue: m.hue, plate: m.plate, frame: m.frame, xp: m.xp, role: m.role, is_admin: m.is_admin, last_seen: m.last_seen, created_at: m.ucreated }, now) })) }, 200, { 'cache-control': 'no-store' });
  },
  async 'POST /group/chat/send'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const gr = await groupRole(env, Number(b.id) | 0, a.user); if (!gr.g || !gr.role) return fail(403, 'Bạn chưa là thành viên nhóm này.');
    const text = String(b.body || '').replace(/\r/g, '').trim().slice(0, 500); if (!text) return fail(400, 'Hãy nhập nội dung tin nhắn.');
    const now = Date.now(), rc = await env.DB.prepare('SELECT count(*) AS n FROM group_msgs WHERE user_id = ? AND created_at > ?').bind(a.user.id, now - 10000).first();
    if (rc && rc.n >= 1 && !a.user.is_admin) return fail(429, 'Mỗi 10 giây chỉ gửi được 1 tin nhắn, đợi chút nhé.');
    const r = await env.DB.prepare('INSERT INTO group_msgs (group_id, user_id, body, created_at) VALUES (?,?,?,?)').bind(gr.g.id, a.user.id, text, now).run();
    return json({ ok: true, id: r.meta.last_row_id });
  },
  async 'POST /group/chat/delete'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const m = await env.DB.prepare('SELECT id, group_id, user_id FROM group_msgs WHERE id = ?').bind(Number(b.id) | 0).first(); if (!m) return fail(404, 'Không có tin nhắn này.');
    const gr = await groupRole(env, m.group_id, a.user); if (!gr.g) return fail(404, 'Không có nhóm này.');
    if (m.user_id !== a.user.id && gr.role !== 'owner' && gr.role !== 'admin') return fail(403, 'Bạn không xoá được tin này.');
    await env.DB.prepare('DELETE FROM group_msgs WHERE id = ?').bind(m.id).run();
    return json({ ok: true });
  },

  /* ----- Bài tập nhóm ----- */
  async 'POST /group/task'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const gr = await groupRole(env, Number(b.id) | 0, a.user); if (!gr.g || !gr.role) return fail(403, 'Bạn chưa là thành viên nhóm này.');
    const boss = gr.role === 'owner' || gr.role === 'admin';
    if (gr.g.kind !== 'study' && !boss) return fail(403, 'Chỉ giáo viên được giao bài trong lớp.');
    const title = String(b.title || '').trim().replace(/\s+/g, ' ').slice(0, 80); if (title.length < 3) return fail(400, 'Tên bài tập cần ít nhất 3 kí tự.');
    const note = String(b.note || '').replace(/\r/g, '').trim().slice(0, 500);
    const qs = cleanQs(b.questions, 30); if (qs.length < 3) return fail(400, 'Cần ít nhất 3 câu hỏi hợp lệ.');
    const n = await env.DB.prepare('SELECT count(*) AS n FROM group_tasks WHERE group_id = ?').bind(gr.g.id).first(); if (n && n.n >= 40) return fail(400, 'Nhóm đã có 40 bài tập, hãy xoá bớt bài cũ.');
    const days = Math.max(0, Math.min(60, Number(b.days) || 0)), now = Date.now();
    const subject = ['tin', 'toan', 'khtn', 'khac'].includes(b.subject) ? b.subject : 'khac';
    const r = await env.DB.prepare('INSERT INTO group_tasks (group_id, title, note, subject, questions, due_at, created_by, created_at) VALUES (?,?,?,?,?,?,?,?)').bind(gr.g.id, title, note, subject, JSON.stringify(qs), days ? now + days * 86400000 : 0, a.user.id, now).run();
    return json({ ok: true, id: r.meta.last_row_id });
  },
  async 'GET /group/task'({ request, env, url }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const t = await env.DB.prepare('SELECT * FROM group_tasks WHERE id = ?').bind(Number(url.searchParams.get('id')) | 0).first(); if (!t) return fail(404, 'Không có bài tập này.');
    const gr = await groupRole(env, t.group_id, a.user); if (!gr.g || !gr.role) return fail(403, 'Bạn chưa là thành viên nhóm này.');
    const now = Date.now(), qs = JSON.parse(t.questions || '[]');
    const mine = await env.DB.prepare('SELECT score, total, tries FROM group_task_runs WHERE task_id = ? AND user_id = ?').bind(t.id, a.user.id).first();
    const rs = (await env.DB.prepare('SELECT r.score, r.total, r.at, r.leaves, u.id, u.username, u.nick, u.avatar, u.hue, u.plate, u.frame, u.xp, u.role, u.is_admin, u.last_seen, u.created_at FROM group_task_runs r JOIN users u ON u.id = r.user_id WHERE r.task_id = ? ORDER BY r.score DESC, r.at ASC LIMIT 100').bind(t.id).all()).results || [];
    const total = (await env.DB.prepare('SELECT count(*) AS n FROM group_members WHERE group_id = ?').bind(t.group_id).first()).n + 1;
    const boss = gr.role === 'owner' || gr.role === 'admin' || t.created_by === a.user.id;
    return json({ ok: true, now: now, task: { id: t.id, group_id: t.group_id, group: gr.g.name, title: t.title, note: t.note, subject: t.subject, due_at: t.due_at, closed: !!(t.due_at && now > t.due_at), nq: qs.length, can_delete: boss, members: total,
      questions: qs.map((q) => ({ q: q.q, o: q.o })), mine: mine || null },
      results: rs.map((r) => ({ score: r.score, total: r.total, at: r.at, leaves: boss ? r.leaves : 0, user: cardOf(r, now) })) }, 200, { 'cache-control': 'no-store' });
  },
  async 'POST /group/task/submit'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const t = await env.DB.prepare('SELECT * FROM group_tasks WHERE id = ?').bind(Number(b.id) | 0).first(); if (!t) return fail(404, 'Không có bài tập này.');
    const gr = await groupRole(env, t.group_id, a.user); if (!gr.g || !gr.role) return fail(403, 'Bạn chưa là thành viên nhóm này.');
    const now = Date.now(); if (t.due_at && now > t.due_at) return fail(400, 'Bài tập đã hết hạn.');
    const qs = JSON.parse(t.questions || '[]'), ans = Array.isArray(b.answers) ? b.answers : [];
    const st = await env.DB.prepare('SELECT start_at, leaves FROM group_task_starts WHERE task_id = ? AND user_id = ?').bind(t.id, a.user.id).first();
    if (!st) return fail(400, 'Phiên làm bài chưa bắt đầu. Hãy tải lại trang bài tập rồi làm lại.');
    if (now - st.start_at < qs.length * 1500) return fail(400, 'Bạn nộp bài quá nhanh. Hãy đọc kỹ từng câu rồi nộp lại.');
    await env.DB.prepare('DELETE FROM group_task_starts WHERE task_id = ? AND user_id = ?').bind(t.id, a.user.id).run();
    let score = 0; const key = qs.map((q, i) => { const ok = Number(ans[i]) === q.a; if (ok) score++; return q.a; });
    const prev = await env.DB.prepare('SELECT score FROM group_task_runs WHERE task_id = ? AND user_id = ?').bind(t.id, a.user.id).first();
    if (!prev) await env.DB.prepare('INSERT INTO group_task_runs (task_id, user_id, score, total, tries, at, leaves) VALUES (?,?,?,?,1,?,?)').bind(t.id, a.user.id, score, qs.length, now, st.leaves).run();
    else await env.DB.prepare('UPDATE group_task_runs SET score = MAX(score, ?), total = ?, tries = tries + 1, leaves = leaves + ?, at = CASE WHEN ? > score THEN ? ELSE at END WHERE task_id = ? AND user_id = ?').bind(score, qs.length, st.leaves, score, now, t.id, a.user.id).run();
    await giveBadge(env, a.user.id, 'grp_task', t.id);
    return json({ ok: true, score: score, total: qs.length, key: key, best: Math.max(score, prev ? prev.score : 0) });
  },
  /* ----- Cảnh báo gian lận gửi cho giáo viên ----- */
  async 'POST /cheat/report'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const now = Date.now(), last = await env.DB.prepare('SELECT max(at) AS t FROM cheat_events WHERE user_id = ?').bind(a.user.id).first();
    if (last && last.t && now - last.t < 4000) return json({ ok: true });
    await env.DB.prepare('INSERT INTO cheat_events (user_id, kind, ref, why, at) VALUES (?,?,?,?,?)').bind(a.user.id, String(b.kind || 'khác').slice(0, 30), String(b.ref || '').slice(0, 80), String(b.why || '').slice(0, 120), now).run();
    return json({ ok: true });
  },
  async 'GET /group/alerts'({ request, env, url }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const gr = await groupRole(env, Number(url.searchParams.get('id')) | 0, a.user);
    if (!gr.g || (gr.role !== 'owner' && gr.role !== 'admin') || gr.g.kind === 'study') return fail(403, 'Chỉ giáo viên của lớp xem được cảnh báo này.');
    const rs = (await env.DB.prepare("SELECT e.id, e.kind, e.ref, e.why, e.at, u.id AS uid, COALESCE(u.nick, CAST(u.id AS TEXT)) AS nick, u.name FROM cheat_events e JOIN group_members m ON m.user_id = e.user_id AND m.group_id = ? JOIN users u ON u.id = e.user_id ORDER BY e.at DESC LIMIT 60").bind(gr.g.id).all()).results || [];
    const per = (await env.DB.prepare("SELECT u.id AS uid, count(*) AS n FROM cheat_events e JOIN group_members m ON m.user_id = e.user_id AND m.group_id = ? JOIN users u ON u.id = e.user_id GROUP BY u.id").bind(gr.g.id).all()).results || [];
    return json({ ok: true, events: rs.map((e) => ({ id: e.id, kind: e.kind, ref: e.ref, why: e.why, at: e.at, nick: /^\d+$/.test(String(e.nick)) ? 'Bạn #' + e.uid : e.nick, real: e.name || '' })), counts: per }, 200, { 'cache-control': 'no-store' });
  },

  async 'POST /group/task/start'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const t = await env.DB.prepare('SELECT id, group_id FROM group_tasks WHERE id = ?').bind(Number(b.id) | 0).first(); if (!t) return fail(404, 'Không có bài tập này.');
    const gr = await groupRole(env, t.group_id, a.user); if (!gr.g || !gr.role) return fail(403, 'Bạn chưa là thành viên nhóm này.');
    await env.DB.prepare('INSERT INTO group_task_starts (task_id, user_id, start_at, leaves) VALUES (?,?,?,0) ON CONFLICT(task_id, user_id) DO UPDATE SET start_at = excluded.start_at').bind(t.id, a.user.id, Date.now()).run();
    return json({ ok: true });
  },
  async 'POST /group/task/leave'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const t = await env.DB.prepare('SELECT id, group_id FROM group_tasks WHERE id = ?').bind(Number(b.id) | 0).first(); if (!t) return fail(404, 'Không có bài tập này.');
    const gr = await groupRole(env, t.group_id, a.user); if (!gr.g || !gr.role) return fail(403, 'Bạn chưa là thành viên nhóm này.');
    await env.DB.prepare('INSERT INTO group_task_starts (task_id, user_id, start_at, leaves) VALUES (?,?,?,1) ON CONFLICT(task_id, user_id) DO UPDATE SET leaves = leaves + 1, start_at = excluded.start_at').bind(t.id, a.user.id, Date.now()).run();
    return json({ ok: true });
  },
  async 'POST /group/task/delete'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const t = await env.DB.prepare('SELECT id, group_id, created_by FROM group_tasks WHERE id = ?').bind(Number(b.id) | 0).first(); if (!t) return fail(404, 'Không có bài tập này.');
    const gr = await groupRole(env, t.group_id, a.user); if (!gr.g) return fail(404, 'Không có nhóm này.');
    if (t.created_by !== a.user.id && gr.role !== 'owner' && gr.role !== 'admin') return fail(403, 'Bạn không xoá được bài này.');
    await env.DB.batch([env.DB.prepare('DELETE FROM group_task_starts WHERE task_id = ?').bind(t.id), env.DB.prepare('DELETE FROM group_task_runs WHERE task_id = ?').bind(t.id), env.DB.prepare('DELETE FROM group_tasks WHERE id = ?').bind(t.id)]);
    return json({ ok: true });
  },

  async 'POST /groups/leave'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    await env.DB.prepare('DELETE FROM group_members WHERE group_id = ? AND user_id = ?').bind(Number(b.id) | 0, a.user.id).run();
    return json({ ok: true });
  },

  async 'POST /groups/kick'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const gr = await groupRole(env, Number(b.id) | 0, a.user); if (!gr.g || (gr.role !== 'owner' && gr.role !== 'admin')) return fail(403, 'Bạn không phải chủ nhóm.');
    const t = await findUser(env, b.user); if (!t) return fail(404, 'Không tìm thấy người này.');
    await env.DB.prepare('DELETE FROM group_members WHERE group_id = ? AND user_id = ?').bind(gr.g.id, t.id).run();
    return json({ ok: true });
  },

  async 'POST /groups/regen'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const gr = await groupRole(env, Number(b.id) | 0, a.user); if (!gr.g || (gr.role !== 'owner' && gr.role !== 'admin')) return fail(403, 'Bạn không phải chủ nhóm.');
    let code = newCode(); for (let i = 0; i < 5 && await env.DB.prepare('SELECT 1 FROM groups WHERE code = ?').bind(code).first(); i++) code = newCode();
    await env.DB.prepare('UPDATE groups SET code = ? WHERE id = ?').bind(code, gr.g.id).run();
    return json({ ok: true, code: code });
  },

  async 'POST /groups/delete'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const gr = await groupRole(env, Number(b.id) | 0, a.user); if (!gr.g || (gr.role !== 'owner' && gr.role !== 'admin')) return fail(403, 'Bạn không phải chủ nhóm.');
    const id = gr.g.id;
    await env.DB.batch([
      env.DB.prepare("DELETE FROM contest_answers WHERE contest_id IN (SELECT id FROM contests WHERE kind = 'group' AND group_id = ?)").bind(id),
      env.DB.prepare("DELETE FROM contest_players WHERE contest_id IN (SELECT id FROM contests WHERE kind = 'group' AND group_id = ?)").bind(id),
      env.DB.prepare("DELETE FROM contests WHERE kind = 'group' AND group_id = ?").bind(id),
      env.DB.prepare('DELETE FROM group_task_starts WHERE task_id IN (SELECT id FROM group_tasks WHERE group_id = ?)').bind(id), env.DB.prepare('DELETE FROM group_task_runs WHERE task_id IN (SELECT id FROM group_tasks WHERE group_id = ?)').bind(id), env.DB.prepare('DELETE FROM group_tasks WHERE group_id = ?').bind(id), env.DB.prepare('DELETE FROM group_msgs WHERE group_id = ?').bind(id),
      env.DB.prepare('DELETE FROM group_posts WHERE group_id = ?').bind(id), env.DB.prepare('DELETE FROM group_members WHERE group_id = ?').bind(id), env.DB.prepare('DELETE FROM groups WHERE id = ?').bind(id)
    ]);
    return json({ ok: true });
  },

  async 'POST /group/post'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const gr = await groupRole(env, Number(b.id) | 0, a.user); if (!gr.g || (gr.role !== 'owner' && gr.role !== 'admin')) return fail(403, 'Chỉ chủ nhóm được đăng thông báo.');
    const text = String(b.body || '').trim().slice(0, 1500); if (text.length < 2) return fail(400, 'Hãy nhập nội dung thông báo.');
    await env.DB.prepare('INSERT INTO group_posts (group_id, body, created_at) VALUES (?,?,?)').bind(gr.g.id, text, Date.now()).run();
    return json({ ok: true });
  },

  async 'POST /group/post-delete'({ request, env }) {
    const a = await auth(request, env); if (!a) return fail(401, 'Chưa đăng nhập.');
    const b = await body(request); if (!b) return fail(400, 'Dữ liệu không hợp lệ.');
    const p = await env.DB.prepare('SELECT id, group_id FROM group_posts WHERE id = ?').bind(Number(b.id) | 0).first(); if (!p) return fail(404, 'Không có thông báo này.');
    const gr = await groupRole(env, p.group_id, a.user); if (!gr.g || (gr.role !== 'owner' && gr.role !== 'admin')) return fail(403, 'Bạn không phải chủ nhóm.');
    await env.DB.prepare('DELETE FROM group_posts WHERE id = ?').bind(p.id).run();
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

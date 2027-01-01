/* Các đường gọi /api của EduVerse 2.9.
   Quy tắc: mọi đường gọi trừ ping, login, setup, restore đều kiểm tra phiên ở máy chủ; quyền xét theo cơ sở dữ liệu,
   không theo thứ trình duyệt gửi lên. Học sinh chỉ chạm được dữ liệu của mình; giáo viên chỉ lớp mình dạy;
   quản trị quản lí tài khoản, không xem được kết quả học. */
import { randHex, sha256, safeEq, dau, bamMatKhau, maNgauNhien, maHoa, giaiMa, base32, rand, khopTotp } from './ma-hoa.js';
import { duongGiaoBai, xoaBaiLop } from './giao-bai.js';

const PHUT = 60000, GIO = 60 * PHUT, NGAY = 24 * GIO;
export const PHIEU = '2.8';                       // phiên bản phiếu đồng ý; đổi nội dung phiếu thì tăng số này
/* Các khoá tiến độ được lên máy chủ. Không có: kết quả lớp cô dán vào máy, khoá AI, biệt danh, bảng xếp hạng. Giống js/gop-du-lieu.js. */
export const KHOA = ['sgk.prog', 'sgk.srs', 'sgk.words', 'sgk.mywords', 'sgk.talk', 'sgk.act', 'sgk.badges', 'sgk.coins', 'sgk.quests', 'sgk.wquests', 'sgk.grade', 'sgk.enfirst'];
const MAX_VALUE = 200000, MAX_OPS = 20;

export const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...h } });
export const loi = (status, ma, error) => json({ ok: false, ma, error }, status);
class Dung extends Error { constructor(res) { super('dung'); this.res = res; } }
const dung = (status, ma, error) => { throw new Dung(loi(status, ma, error)); };

const q = (env, sql, ...a) => env.DB.prepare(sql).bind(...a);
const one = (env, sql, ...a) => q(env, sql, ...a).first();
const all = async (env, sql, ...a) => (await q(env, sql, ...a).all()).results || [];
const nhatKi = (env, actor, action, o = {}) => q(env, 'INSERT INTO ev_audit (at, actor, action, class_id, target, note) VALUES (?,?,?,?,?,?)', Date.now(), actor, action, o.lop || null, o.ai || null, o.ghi || '');

async function than(request) {
  const t = await request.text(); if (t.length > 1500000) dung(413, 'qua-lon', 'Dữ liệu gửi lên quá lớn.');
  try { const o = JSON.parse(t || '{}'); if (o && typeof o === 'object' && !Array.isArray(o)) return o; } catch (e) { /* báo lỗi bên dưới */ }
  return dung(400, 'sai-dang', 'Dữ liệu gửi lên không đúng dạng.');
}

/* ---------- Giới hạn số lần ---------- */
async function dem(env, k, cua) {
  const now = Date.now();
  return one(env, 'INSERT INTO ev_rate (k, n, reset_at) VALUES (?1, 1, ?2) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN reset_at < ?3 THEN 1 ELSE n + 1 END, reset_at = CASE WHEN reset_at < ?3 THEN ?2 ELSE reset_at END RETURNING n, reset_at', k, now + cua, now);
}
const cho = (r) => 'Thử sai nhiều lần. Hãy đợi ' + Math.max(1, Math.ceil((r.reset_at - Date.now()) / PHUT)) + ' phút, hoặc nhờ thầy cô đặt lại mật khẩu.';
/* Địa chỉ mạng chỉ dùng để đếm, lưu dưới dạng dấu vết đổi theo ngày. Cả trường chung một địa chỉ nên ngưỡng để rộng. */
const khoaMang = (env, request) => dau(env, 'mang:' + (request.headers.get('cf-connecting-ip') || 'x') + ':' + new Date().toISOString().slice(0, 10)).then((x) => 'm:' + x.slice(0, 32));
const khoaTen = (env, ten) => dau(env, 'ten:' + ten).then((x) => 't:' + x.slice(0, 32));

/* ---------- Phiên đăng nhập: cookie trình duyệt không cho mã trang đọc ---------- */
const COOKIE = '__Host-eduverse';
const datCookie = (tok, giay) => ({ 'set-cookie': COOKIE + '=' + tok + '; Path=/; Secure; HttpOnly; SameSite=Strict' + (giay == null ? '' : '; Max-Age=' + giay) });
function loaiMay(ua) {
  ua = String(ua || '');
  const m = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iPhone, iPad' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /CrOS/.test(ua) ? 'Chromebook' : 'máy khác';
  const t = /Edg/.test(ua) ? 'Edge' : /coc_coc/i.test(ua) ? 'Cốc Cốc' : /Firefox/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Trình duyệt';
  return t + ', ' + m;
}
async function moPhien(env, request, u, stage, shared, boPhien) {
  const tok = randHex(32), now = Date.now(), dai = stage !== 'du' ? 20 * PHUT : shared ? 2 * GIO : u.role === 'hs' ? 30 * NGAY : 7 * NGAY;
  const st = [q(env, 'DELETE FROM ev_sessions WHERE exp < ?', now), q(env, 'DELETE FROM ev_rate WHERE reset_at < ?', now),
    q(env, 'INSERT INTO ev_sessions (hash, sid, user_id, stage, shared, device, made_at, seen_at, exp) VALUES (?,?,?,?,?,?,?,?,?)', await sha256(tok), randHex(6), u.id, stage, shared ? 1 : 0, loaiMay(request.headers.get('user-agent')), now, now, now + dai)];
  if (boPhien) st.push(q(env, 'DELETE FROM ev_sessions WHERE hash = ?', boPhien));
  if (stage === 'du') st.push(q(env, 'UPDATE ev_users SET last_login = ? WHERE id = ?', now, u.id));
  await env.DB.batch(st);
  return datCookie(tok, shared ? null : Math.floor(dai / 1000));
}
async function phien(ctx, stages = ['du']) {
  const m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([a-f0-9]{64})').exec(ctx.request.headers.get('cookie') || '');
  const now = Date.now(), h = m ? await sha256(m[1]) : '';
  const u = m && await one(ctx.env, 'SELECT u.*, s.hash AS s_hash, s.sid AS s_sid, s.stage AS s_stage, s.shared AS s_shared, s.seen_at AS s_seen, c.code AS lop, c.keep_until AS giu FROM ev_sessions s JOIN ev_users u ON u.id = s.user_id LEFT JOIN ev_classes c ON c.id = u.class_id WHERE s.hash = ? AND s.exp > ? AND u.off = 0', h, now);
  if (!u) return dung(401, 'chua-dang-nhap', 'Chưa đăng nhập hoặc phiên đã hết hạn.');
  if (stages.indexOf(u.s_stage) < 0) return dung(403, 'chua-xong', 'Hãy làm xong bước đăng nhập trước.');
  if (now - u.s_seen > 10 * PHUT) await q(ctx.env, 'UPDATE ev_sessions SET seen_at = ? WHERE hash = ?', now, h).run();
  return u;
}
async function vai(ctx, ...roles) { const u = await phien(ctx); if (roles.indexOf(u.role) < 0) dung(403, 'khong-quyen', 'Tài khoản này không dùng được phần này.'); return u; }
const nguoi = (u) => ({ ma: u.username, vai: u.role, goi: u.label || String(u.username).toUpperCase(), lop: u.lop || null });
const buocSau = (u) => (u.pw_kind === 'moi' ? 'doi' : u.role !== 'hs' && !u.totp_on ? 'bat2' : 'du');

async function lopCua(env, u, id) {
  const c = await one(env, 'SELECT c.* FROM ev_classes c JOIN ev_class_teachers t ON t.class_id = c.id WHERE c.id = ? AND t.user_id = ?', Number(id) | 0, u.id);
  return c || dung(404, 'khong-co', 'Không tìm thấy lớp này trong các lớp thầy cô dạy.');
}
async function emTrongLop(env, lop, ids) {
  ids = (Array.isArray(ids) ? ids : []).map(Number).filter(Number.isInteger).slice(0, 60);
  const r = await all(env, 'SELECT id, username, consent FROM ev_users WHERE class_id = ? AND role = \'hs\' AND id IN (SELECT value FROM json_each(?)) ORDER BY stt', lop.id, JSON.stringify(ids));
  if (!r.length || r.length !== new Set(ids).size) dung(404, 'khong-co', 'Có mã học sinh không thuộc lớp này.');
  return r;
}
const matKhauMoi = async (env) => { const p = maNgauNhien(8), salt = randHex(16); return { p, salt, h: await dau(env, 'moi:' + salt + ':' + p) }; };
const saiMatKhau = (p) => { p = String(p || ''); return p.length < 8 || p.length > 64 ? 'Mật khẩu cần từ 8 đến 64 kí tự.' : !/\p{L}/u.test(p) || !/\d/.test(p) ? 'Mật khẩu cần có cả chữ và số.' : /^(12345678|abcd1234|matkhau\d*|password\d*|qwerty\d*)$/i.test(p) ? 'Mật khẩu này quá dễ đoán.' : ''; };
const ngayGiu = (v) => { const t = Number(v), now = Date.now(); if (!(t > now && t < now + 500 * NGAY)) dung(400, 'sai-ngay', 'Hãy chọn ngày xoá dữ liệu trong khoảng từ mai đến 16 tháng tới.'); return Math.floor(t); };

/* Xoá sạch một nhóm tài khoản ở MỌI bảng. Nhật kí giữ việc đã làm nhưng bỏ dấu vết người. */
function xoaNguoi(env, ids) {
  const j = JSON.stringify(ids), co = '(SELECT value FROM json_each(?))';
  return [...['ev_data', 'ev_ops', 'ev_consents', 'ev_sessions', 'ev_recovery', 'ev_requests', 'ev_class_teachers', 'ev_reviewers', 'ev_answers', 'ev_attempts', 'ev_targets', 'ev_private_items', 'ev_notices', 'ev_asks', 'ev_prefs', 'ev_groups'].map((t) => q(env, 'DELETE FROM ' + t + ' WHERE user_id IN ' + co, j)),
    q(env, 'UPDATE ev_reviews SET user_id = NULL WHERE user_id IN ' + co, j), q(env, 'UPDATE ev_consents SET by_user = NULL WHERE by_user IN ' + co, j), q(env, 'UPDATE ev_assignments SET by_user = NULL WHERE by_user IN ' + co, j), q(env, 'UPDATE ev_audit SET actor = NULL WHERE actor IN ' + co, j), q(env, 'UPDATE ev_audit SET target = NULL WHERE target IN ' + co, j),
    q(env, 'DELETE FROM ev_users WHERE id IN ' + co, j)];
}

/* ---------- Sao lưu ---------- */
const BANG = {
  ev_classes: ['id', 'code', 'keep_until', 'created_at'],
  ev_users: ['id', 'username', 'role', 'label', 'class_id', 'stt', 'pw_kind', 'salt', 'pw_hash', 'pw_exp', 'totp', 'totp_on', 'totp_step', 'consent', 'off', 'created_at', 'last_login'],
  ev_recovery: ['user_id', 'hash'], ev_class_teachers: ['class_id', 'user_id'], ev_consents: ['id', 'user_id', 'version', 'status', 'at', 'by_user'],
  ev_reviewers: ['user_id', 'mon'], ev_reviews: ['item', 'hash', 'status', 'note', 'user_id', 'at'],
  ev_assignments: ['id', 'class_id', 'by_user', 'lesson', 'title', 'acts', 'kind', 'items', 'tries', 'open_at', 'due', 'status', 'made_at'], ev_targets: ['assignment_id', 'user_id', 'due', 'acts', 'note', 'note_at'],
  ev_attempts: ['id', 'assignment_id', 'user_id', 'n', 'start_at', 'end_at', 'hoc', 'hoc_max', 'anh', 'anh_max'], ev_answers: ['attempt_id', 'i', 'vong', 'user_id', 'item', 'lang', 'pick', 'ok', 'at'], ev_private_items: ['id', 'user_id', 'lesson', 'body', 'status', 'at'],
  ev_notices: ['id', 'user_id', 'kind', 'ukey', 'assignment_id', 'data', 'made_at', 'show_at', 'read_at'], ev_asks: ['assignment_id', 'user_id', 'kind', 'reason', 'at', 'done_at'], ev_prefs: ['user_id', 'auto_off'],
  ev_levels: ['class_id', 'dat', 'hinh'], ev_groups: ['class_id', 'user_id', 'y', 'grp', 'at'],
  ev_requests: ['user_id', 'kind', 'at'], ev_audit: ['id', 'at', 'actor', 'action', 'class_id', 'target', 'note'], ev_ops: ['user_id', 'op', 'rev', 'at'], ev_data: ['user_id', 'key', 'value', 'rev', 'op', 'at']
};
const MON_DUYET = ['khtn'];
const TEN_BANG = Object.keys(BANG), TRANG = (t) => (t === 'ev_data' ? 4 : t === 'ev_assignments' ? 8 : 400);
const duKhoa = (env) => String(env.PEPPER || '').length >= 32 && String(env.BACKUP_KEY || '').length >= 32 && env.PEPPER !== env.BACKUP_KEY;
async function maMoMay(env, request, ma) {
  if (!duKhoa(env) || String(env.SETUP_CODE || '').length < 12) dung(503, 'thieu-khoa', 'Máy chủ chưa đặt đủ PEPPER, BACKUP_KEY và SETUP_CODE.');
  const r = await dem(env, 'mo-may', GIO); if (r.n > 40) dung(429, 'cho', cho(r));
  if (!safeEq(await sha256(String(ma || '')), await sha256(env.SETUP_CODE))) dung(401, 'sai-ma', 'Mã mở máy chưa đúng.');
}

export const routes = {
  async 'GET /ping'({ env }) {
    const r = await one(env, "SELECT count(*) AS n FROM ev_users WHERE role = 'qt'");
    return json({ ok: true, ban: '2.38.1', daMo: !!r.n, duKhoa: duKhoa(env), thu: env.MOI_TRUONG === 'thu' });
  },

  /* ----- Mở máy lần đầu ----- */
  async 'POST /setup'({ env, request }) {
    const b = await than(request); await maMoMay(env, request, b.ma);
    const ten = String(b.ten || '').toLowerCase(); if (!/^qt-[a-z0-9]{2,16}$/.test(ten)) return loi(400, 'sai-ten', 'Tên quản trị bắt đầu bằng qt- rồi 2 đến 16 chữ hoặc số, ví dụ qt-truong.');
    const mk = await matKhauMoi(env), now = Date.now();
    const r = await q(env, "INSERT INTO ev_users (username, role, label, salt, pw_hash, pw_exp, created_at) SELECT ?,'qt','Quản trị',?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM ev_users)", ten, mk.salt, mk.h, now + 2 * NGAY, now).run();
    if (!r.meta.changes) return loi(409, 'da-mo', 'Máy chủ này đã có tài khoản quản trị.');
    await q(env, "DELETE FROM ev_rate WHERE k = 'mo-may'").run();
    return json({ ok: true, ma: ten, matKhau: mk.p });
  },

  /* ----- Đăng nhập ----- */
  async 'POST /login'({ env, request }) {
    if (!duKhoa(env)) return loi(503, 'thieu-khoa', 'Máy chủ chưa đặt xong khoá bí mật.');
    const b = await than(request), ten = String(b.ma || '').trim().toLowerCase().slice(0, 40), pw = String(b.matKhau || '').slice(0, 64), now = Date.now();
    const km = await khoaMang(env, request), kt = await khoaTen(env, ten);
    const m = await one(env, 'SELECT n, reset_at FROM ev_rate WHERE k = ?', km); if (m && m.n >= 150 && m.reset_at > now) return loi(429, 'cho', cho(m));
    const r = await dem(env, kt, 15 * PHUT); if (r.n > 8) return loi(429, 'cho', cho(r));       // đếm trước khi kiểm tra; áp dụng cả với tên không có thật
    const u = await one(env, 'SELECT * FROM ev_users WHERE username = ?', ten);
    const bam = await bamMatKhau(env, pw, u ? u.salt : 'khong-co');      // luôn băm, để thời gian trả lời không lộ mã nào có thật
    const dungMk = !!u && (u.pw_kind === 'moi' ? safeEq(await dau(env, 'moi:' + u.salt + ':' + pw.replace(/[\s-]/g, '').toUpperCase()), u.pw_hash) && u.pw_exp > now : safeEq(bam, u.pw_hash));
    if (!dungMk || u.off) { await dem(env, km, 15 * PHUT); return loi(401, 'sai', 'Mã hoặc mật khẩu chưa đúng. Thẻ đăng nhập chỉ dùng được một lần và có hạn 30 ngày.'); }
    await q(env, 'DELETE FROM ev_rate WHERE k = ?', kt).run();
    if (u.role === 'hs' && !u.consent) return loi(403, 'chua-dong-y', 'Thầy cô chưa ghi nhận phiếu đồng ý của phụ huynh. Em vẫn học bình thường mà không cần tài khoản.');
    const stage = u.totp_on ? 'cho2' : buocSau(u);
    const h = await moPhien(env, request, u, stage, !!b.chung);
    return json({ ok: true, buoc: stage, nguoi: nguoi(u) }, 200, h);
  },
  async 'POST /otp'(ctx) {
    const u = await phien(ctx, ['cho2']), b = await than(ctx.request), ma = String(b.ma || '').replace(/[\s-]/g, '').toUpperCase();
    const r = await dem(ctx.env, 'o:' + u.id, 15 * PHUT); if (r.n > 6) return loi(429, 'cho', cho(r));
    let ok = false;
    if (/^\d{6}$/.test(ma)) {
      const s = await khopTotp(await giaiMa(ctx.env.PEPPER, 'totp', u.totp, String(u.id)), ma, Date.now(), u.totp_step);
      ok = !!s && !!(await q(ctx.env, 'UPDATE ev_users SET totp_step = ? WHERE id = ? AND totp_step < ?', s, u.id, s).run()).meta.changes;
    } else if (/^[A-Z0-9]{10}$/.test(ma)) ok = !!(await q(ctx.env, 'DELETE FROM ev_recovery WHERE user_id = ? AND hash = ?', u.id, await dau(ctx.env, 'dp:' + u.id + ':' + ma)).run()).meta.changes;
    if (!ok) return loi(401, 'sai', 'Mã chưa đúng. Hãy lấy mã mới nhất trong ứng dụng.');
    await q(ctx.env, 'DELETE FROM ev_rate WHERE k = ?', 'o:' + u.id).run();
    const stage = buocSau(u);
    return json({ ok: true, buoc: stage, nguoi: nguoi(u) }, 200, await moPhien(ctx.env, ctx.request, u, stage, !!u.s_shared, u.s_hash));
  },
  async 'POST /password'(ctx) {
    const u = await phien(ctx, ['doi', 'du']), b = await than(ctx.request), moi = String(b.moi || '');
    if (u.s_stage === 'du') {
      const r = await dem(ctx.env, 'd:' + u.id, 15 * PHUT); if (r.n > 6) return loi(429, 'cho', cho(r));
      if (!safeEq(await bamMatKhau(ctx.env, String(b.cu || ''), u.salt), u.pw_hash)) return loi(401, 'sai', 'Mật khẩu hiện tại chưa đúng.');
    }
    const e = saiMatKhau(moi) || (moi.toLowerCase().indexOf(u.username) >= 0 ? 'Mật khẩu không nên chứa mã đăng nhập.' : ''); if (e) return loi(400, 'mat-khau-yeu', e);
    if (u.pw_kind === 'moi' ? safeEq(await dau(ctx.env, 'moi:' + u.salt + ':' + moi.toUpperCase()), u.pw_hash) : moi === String(b.cu || '')) return loi(400, 'mat-khau-yeu', 'Mật khẩu mới cần khác mật khẩu cũ.');
    const salt = randHex(16), h = await bamMatKhau(ctx.env, moi, salt);
    await ctx.env.DB.batch([q(ctx.env, "UPDATE ev_users SET pw_kind = 'pb', salt = ?, pw_hash = ?, pw_exp = 0 WHERE id = ?", salt, h, u.id), q(ctx.env, 'DELETE FROM ev_sessions WHERE user_id = ?', u.id), q(ctx.env, 'DELETE FROM ev_rate WHERE k = ?', 'd:' + u.id)]);
    u.pw_kind = 'pb'; const stage = buocSau(u);
    return json({ ok: true, buoc: stage, nguoi: nguoi(u) }, 200, await moPhien(ctx.env, ctx.request, u, stage, !!u.s_shared));
  },
  async 'POST /2fa/start'(ctx) {
    const u = await phien(ctx, ['bat2']), s = base32(rand(20));
    await q(ctx.env, 'UPDATE ev_users SET totp = ?, totp_on = 0, totp_step = 0 WHERE id = ?', await maHoa(ctx.env.PEPPER, 'totp', s, String(u.id)), u.id).run();
    return json({ ok: true, khoa: s, duongDan: 'otpauth://totp/EduVerse:' + u.username + '?secret=' + s + '&issuer=EduVerse' });
  },
  async 'POST /2fa/confirm'(ctx) {
    const u = await phien(ctx, ['bat2']), b = await than(ctx.request);
    const r = await dem(ctx.env, 'o:' + u.id, 15 * PHUT); if (r.n > 10) return loi(429, 'cho', cho(r));
    const s = u.totp && await khopTotp(await giaiMa(ctx.env.PEPPER, 'totp', u.totp, String(u.id)), String(b.ma || '').replace(/\s/g, ''), Date.now(), 0);
    if (!s) return loi(401, 'sai', 'Mã chưa đúng. Hãy lấy mã mới nhất trong ứng dụng.');
    const ds = Array.from({ length: 8 }, () => maNgauNhien(10)), hs = await Promise.all(ds.map((x) => dau(ctx.env, 'dp:' + u.id + ':' + x)));
    await ctx.env.DB.batch([q(ctx.env, 'UPDATE ev_users SET totp_on = 1, totp_step = ? WHERE id = ?', s, u.id), q(ctx.env, 'DELETE FROM ev_recovery WHERE user_id = ?', u.id),
      ...hs.map((h) => q(ctx.env, 'INSERT INTO ev_recovery (user_id, hash) VALUES (?,?)', u.id, h)), q(ctx.env, 'DELETE FROM ev_rate WHERE k = ?', 'o:' + u.id), nhatKi(ctx.env, u.id, 'bat-hai-lop')]);
    u.totp_on = 1;
    return json({ ok: true, buoc: 'du', nguoi: nguoi(u), maDuPhong: ds.map((x) => x.slice(0, 5) + '-' + x.slice(5)) }, 200, await moPhien(ctx.env, ctx.request, u, 'du', !!u.s_shared, u.s_hash));
  },
  async 'POST /logout'(ctx) {
    try { const u = await phien(ctx, ['du', 'doi', 'bat2', 'cho2']); await q(ctx.env, 'DELETE FROM ev_sessions WHERE hash = ?', u.s_hash).run(); } catch (e) { if (!(e instanceof Dung)) throw e; }
    return json({ ok: true }, 200, datCookie('', 0));
  },
  async 'GET /me'(ctx) { const u = await phien(ctx, ['du', 'doi', 'bat2', 'cho2']); return json({ ok: true, buoc: u.s_stage, chung: !!u.s_shared, nguoi: nguoi(u) }); },
  async 'GET /sessions'(ctx) {
    const u = await phien(ctx), r = await all(ctx.env, "SELECT sid, device, made_at, seen_at FROM ev_sessions WHERE user_id = ? AND stage = 'du' AND exp > ? ORDER BY seen_at DESC", u.id, Date.now());
    return json({ ok: true, may: r.map((x) => ({ ma: x.sid, may: x.device, tu: x.made_at, luc: x.seen_at, day: x.sid === u.s_sid })) });
  },
  async 'POST /sessions/end'(ctx) {
    const u = await phien(ctx), b = await than(ctx.request);
    await (b.ma === 'khac' ? q(ctx.env, 'DELETE FROM ev_sessions WHERE user_id = ? AND hash <> ?', u.id, u.s_hash) : q(ctx.env, 'DELETE FROM ev_sessions WHERE user_id = ? AND sid = ?', u.id, String(b.ma || ''))).run();
    return json({ ok: true });
  },

  /* ----- Đồng bộ tiến độ: mỗi thay đổi có mã riêng; chỉ ghi khi máy học sinh đã biết bản mới nhất ----- */
  async 'GET /sync'(ctx) {
    const u = await hocSinhDuDieuKien(ctx), r = await all(ctx.env, 'SELECT key, value, rev FROM ev_data WHERE user_id = ?', u.id);
    return json({ ok: true, muc: r.map((x) => ({ k: x.key, v: x.value, r: x.rev })) });
  },
  async 'POST /sync'(ctx) {
    const u = await hocSinhDuDieuKien(ctx), b = await than(ctx.request), ops = Array.isArray(b.ops) ? b.ops : [], now = Date.now();
    if (!ops.length || ops.length > MAX_OPS) return loi(400, 'sai-dang', 'Số thay đổi gửi lên không hợp lệ.');
    if (new Set(ops.map((o) => o && o.k)).size !== ops.length) return loi(400, 'sai-dang', 'Một khoá chỉ gửi một lần.');
    const st = [];
    for (const o of ops) {
      if (!o || KHOA.indexOf(o.k) < 0 || !/^[a-f0-9]{24}$/.test(o.id || '') || !Number.isInteger(o.r) || o.r < 0 || !(o.v === null || typeof o.v === 'string')) return loi(400, 'sai-dang', 'Dữ liệu tiến độ không đúng dạng.');
      if (o.v !== null) {
        if (o.v.length > MAX_VALUE) return loi(413, 'qua-lon', 'Một mục tiến độ quá lớn.');
        let j; try { j = JSON.parse(o.v); } catch (e) { return loi(400, 'sai-dang', 'Dữ liệu tiến độ không đúng dạng.'); }
        if (o.k === 'sgk.prog' && j && j.nick) return loi(400, 'co-ten', 'Không gửi biệt danh lên máy chủ.');
      }
      if (o.r === 0) st.push(q(ctx.env, 'INSERT INTO ev_data (user_id, key, value, rev, op, at) SELECT ?1,?2,?3,1,?4,?5 WHERE NOT EXISTS (SELECT 1 FROM ev_ops WHERE user_id = ?1 AND op = ?4) ON CONFLICT(user_id, key) DO NOTHING', u.id, o.k, o.v, o.id, now));
      else st.push(q(ctx.env, 'UPDATE ev_data SET value = ?3, rev = rev + 1, op = ?4, at = ?5 WHERE user_id = ?1 AND key = ?2 AND rev = ?6 AND NOT EXISTS (SELECT 1 FROM ev_ops WHERE user_id = ?1 AND op = ?4)', u.id, o.k, o.v, o.id, now, o.r));
      st.push(q(ctx.env, 'INSERT OR IGNORE INTO ev_ops (user_id, op, rev, at) SELECT user_id, op, rev, at FROM ev_data WHERE user_id = ? AND key = ? AND op = ?', u.id, o.k, o.id));
    }
    st.push(q(ctx.env, 'DELETE FROM ev_ops WHERE user_id = ? AND at < ?', u.id, now - 120 * NGAY));
    await ctx.env.DB.batch(st);
    const xong = {}; (await all(ctx.env, 'SELECT op, rev FROM ev_ops WHERE user_id = ? AND op IN (SELECT value FROM json_each(?))', u.id, JSON.stringify(ops.map((o) => o.id)))).forEach((x) => { xong[x.op] = x.rev; });
    return json({ ok: true, kq: ops.map((o) => ({ id: o.id, k: o.k, r: xong[o.id] || 0 })) });       // r = 0: máy khác đã ghi trước, cần tải về và gộp
  },

  /* ----- Dữ liệu của em ----- */
  async 'GET /my-data'(ctx) {
    const u = await vai(ctx, 'hs');
    const bg = await all(ctx.env, "SELECT a.title AS bai, a.due AS han, t.acts AS viecDaLam, t.note AS nhanXet, (SELECT json_group_array(json_object('luot', p.n, 'nop', p.end_at, 'diemMon', p.hoc, 'tren', p.hoc_max, 'diemTiengAnh', p.anh, 'trenTiengAnh', p.anh_max)) FROM ev_attempts p WHERE p.assignment_id = a.id AND p.user_id = t.user_id) AS luot FROM ev_targets t JOIN ev_assignments a ON a.id = t.assignment_id WHERE t.user_id = ? AND a.status <> 'nhap' AND a.open_at <= ? ORDER BY a.id", u.id, Date.now());
    const nhom = (await all(ctx.env, 'SELECT y AS yeuCau, at AS luc FROM ev_groups WHERE user_id = ?', u.id)).map((x) => ({ ...x, ghiChu: 'Thầy cô xếp nhóm để giao bài phù hợp. Gia đình hỏi thầy cô để xem.' }));
    const tb = await all(ctx.env, 'SELECT kind AS loai, show_at AS luc, read_at AS docLuc FROM ev_notices WHERE user_id = ? ORDER BY id', u.id), hoi = await all(ctx.env, 'SELECT a.title AS bai, k.kind AS loai, k.reason AS lyDo, k.at AS luc FROM ev_asks k JOIN ev_assignments a ON a.id = k.assignment_id WHERE k.user_id = ?', u.id);
    const [d, c, s, y] = [await all(ctx.env, 'SELECT key, value, at FROM ev_data WHERE user_id = ? AND value IS NOT NULL ORDER BY key', u.id), await all(ctx.env, 'SELECT version, status, at FROM ev_consents WHERE user_id = ? ORDER BY id', u.id),
      await all(ctx.env, 'SELECT device, made_at, seen_at FROM ev_sessions WHERE user_id = ?', u.id), await one(ctx.env, 'SELECT at FROM ev_requests WHERE user_id = ?', u.id)];
    return json({ ok: true, taiKhoan: { ma: u.username, lop: u.lop, tao: u.created_at, vaoGanNhat: u.last_login, giuDen: u.giu }, dongY: c, thietBi: s, tienDo: d, baiCoGiao: bg.map((x) => ({ ...x, viecDaLam: JSON.parse(x.viecDaLam), luot: JSON.parse(x.luot) })), thongBao: tb, xinGiup: hoi, nhomHocTap: nhom, yeuCauXoa: y ? y.at : null });
  },
  async 'POST /my-data/delete-request'(ctx) {
    const u = await vai(ctx, 'hs'), b = await than(ctx.request);
    if (b.huy) await q(ctx.env, 'DELETE FROM ev_requests WHERE user_id = ?', u.id).run();
    else await ctx.env.DB.batch([q(ctx.env, "INSERT OR IGNORE INTO ev_requests (user_id, kind, at) VALUES (?,'xoa',?)", u.id, Date.now()), nhatKi(ctx.env, u.id, 'yeu-cau-xoa', { lop: u.class_id, ai: u.id })]);
    return json({ ok: true });
  },

  /* ----- Giáo viên: lớp và mã học sinh ----- */
  async 'GET /classes'(ctx) {
    const u = await vai(ctx, 'gv');
    return json({ ok: true, lop: await all(ctx.env, "SELECT c.id, c.code AS ma, c.keep_until AS giu, (SELECT count(*) FROM ev_users WHERE class_id = c.id) AS n, (SELECT count(*) FROM ev_users WHERE class_id = c.id AND consent = 1) AS dongY, (SELECT count(*) FROM ev_requests r JOIN ev_users x ON x.id = r.user_id WHERE x.class_id = c.id) AS yeuCau FROM ev_classes c JOIN ev_class_teachers t ON t.class_id = c.id WHERE t.user_id = ? ORDER BY c.code", u.id) });
  },
  async 'POST /classes'(ctx) {
    const u = await vai(ctx, 'gv'), b = await than(ctx.request), ma = String(b.ma || '').trim().toUpperCase(), giu = ngayGiu(b.giu);
    if (!/^[6-9][A-Z0-9]{1,5}$/.test(ma)) return loi(400, 'sai-ma', 'Mã lớp gồm khối rồi tên lớp, viết liền không dấu, ví dụ 9A2.');
    const n = await one(ctx.env, 'SELECT count(*) AS n FROM ev_class_teachers WHERE user_id = ?', u.id); if (n.n >= 20) return loi(400, 'qua-nhieu', 'Mỗi thầy cô tạo tối đa 20 lớp.');
    const r = await q(ctx.env, 'INSERT INTO ev_classes (code, keep_until, created_at) VALUES (?,?,?) ON CONFLICT(code) DO NOTHING RETURNING id', ma, giu, Date.now()).first();
    if (!r) return loi(409, 'trung', 'Mã lớp ' + ma + ' đã có. Hãy hỏi quản trị hoặc thêm chữ, ví dụ ' + ma + 'T.');
    await ctx.env.DB.batch([q(ctx.env, 'INSERT INTO ev_class_teachers (class_id, user_id) VALUES (?,?)', r.id, u.id), nhatKi(ctx.env, u.id, 'tao-lop', { lop: r.id })]);
    return json({ ok: true, id: r.id });
  },
  async 'GET /class'(ctx) {
    const u = await vai(ctx, 'gv'), c = await lopCua(ctx.env, u, ctx.url.searchParams.get('id')), dau0 = Math.floor(Date.now() / NGAY) * NGAY;
    const r = await all(ctx.env, 'SELECT u.id, u.username AS ma, u.pw_kind AS mk, u.pw_exp AS han, u.consent AS dongY, u.last_login AS vao, (SELECT at FROM ev_consents WHERE user_id = u.id ORDER BY id DESC LIMIT 1) AS lucDongY, (SELECT at FROM ev_requests WHERE user_id = u.id) AS yeuCau FROM ev_users u WHERE u.class_id = ? ORDER BY u.stt', c.id);
    await q(ctx.env, "INSERT INTO ev_audit (at, actor, action, class_id) SELECT ?1,?2,'xem-lop',?3 WHERE NOT EXISTS (SELECT 1 FROM ev_audit WHERE actor = ?2 AND class_id = ?3 AND action = 'xem-lop' AND at > ?4)", Date.now(), u.id, c.id, dau0).run();
    return json({ ok: true, lop: { id: c.id, ma: c.code, giu: c.keep_until }, phieu: PHIEU, em: r.map((x) => ({ id: x.id, ma: x.ma.toUpperCase(), the: x.mk === 'moi' ? (x.han > Date.now() ? 'chua-dung' : 'het-han') : 'da-dung', dongY: !!x.dongY, lucDongY: x.lucDongY, vao: x.vao, yeuCau: x.yeuCau })) });
  },
  async 'POST /class/students'(ctx) {
    const u = await vai(ctx, 'gv'), b = await than(ctx.request), c = await lopCua(ctx.env, u, b.lop), n = Number(b.n) | 0, now = Date.now();
    if (n < 1 || n > 60) return loi(400, 'sai-so', 'Mỗi lần tạo từ 1 đến 60 mã.');
    const m = await one(ctx.env, 'SELECT COALESCE(max(stt),0) AS m FROM ev_users WHERE class_id = ?', c.id); if (m.m + n > 99) return loi(400, 'qua-nhieu', 'Mỗi lớp có tối đa 99 mã.');
    const ds = []; for (let i = 1; i <= n; i++) { const mk = await matKhauMoi(ctx.env); ds.push({ t: m.m + i, u: c.code.toLowerCase() + '-' + String(m.m + i).padStart(2, '0'), s: mk.salt, h: mk.h, p: mk.p }); }
    await ctx.env.DB.batch([q(ctx.env, "INSERT INTO ev_users (username, role, class_id, stt, salt, pw_hash, pw_exp, created_at) SELECT json_extract(value,'$.u'),'hs',?,json_extract(value,'$.t'),json_extract(value,'$.s'),json_extract(value,'$.h'),?,? FROM json_each(?)", c.id, now + 30 * NGAY, now, JSON.stringify(ds.map((x) => ({ t: x.t, u: x.u, s: x.s, h: x.h })))), nhatKi(ctx.env, u.id, 'tao-ma', { lop: c.id, ghi: String(n) })]);
    return json({ ok: true, the: ds.map((x) => ({ ma: x.u.toUpperCase(), matKhau: x.p })) });
  },
  async 'POST /class/reset'(ctx) {
    const u = await vai(ctx, 'gv'), b = await than(ctx.request), c = await lopCua(ctx.env, u, b.lop), em = await emTrongLop(ctx.env, c, b.em), ds = [], now = Date.now();
    for (const e of em) { const mk = await matKhauMoi(ctx.env); ds.push({ i: e.id, s: mk.salt, h: mk.h, p: mk.p, m: e.username, k: await khoaTen(ctx.env, e.username) }); }
    const j = JSON.stringify(ds.map((x) => ({ i: x.i, s: x.s, h: x.h })));
    await ctx.env.DB.batch([q(ctx.env, "UPDATE ev_users SET pw_kind = 'moi', pw_exp = ?2, salt = (SELECT json_extract(value,'$.s') FROM json_each(?1) WHERE json_extract(value,'$.i') = ev_users.id), pw_hash = (SELECT json_extract(value,'$.h') FROM json_each(?1) WHERE json_extract(value,'$.i') = ev_users.id) WHERE id IN (SELECT json_extract(value,'$.i') FROM json_each(?1))", j, now + 30 * NGAY),
      q(ctx.env, 'DELETE FROM ev_sessions WHERE user_id IN (SELECT value FROM json_each(?))', JSON.stringify(ds.map((x) => x.i))), q(ctx.env, 'DELETE FROM ev_rate WHERE k IN (SELECT value FROM json_each(?))', JSON.stringify(ds.map((x) => x.k))), nhatKi(ctx.env, u.id, 'dat-lai-mat-khau', { lop: c.id, ai: ds.length === 1 ? ds[0].i : null, ghi: String(ds.length) })]);
    return json({ ok: true, the: ds.map((x) => ({ ma: x.m.toUpperCase(), matKhau: x.p })) });
  },
  /* Ghi nhận phiếu, hoặc rút lại: rút thì ngừng nhận và xoá ngay kết quả học trên máy chủ. */
  async 'POST /class/consent'(ctx) {
    const u = await vai(ctx, 'gv'), b = await than(ctx.request), c = await lopCua(ctx.env, u, b.lop), em = await emTrongLop(ctx.env, c, b.em), rut = b.trangThai === 'rut', now = Date.now();
    if (!rut && (b.trangThai !== 'dong-y' || b.phieu !== PHIEU || b.daNhanPhieu !== true)) return loi(400, 'thieu-xac-nhan', 'Hãy xác nhận đã nhận phiếu có chữ kí của phụ huynh.');
    const j = JSON.stringify(em.filter((e) => !!e.consent === rut).map((e) => e.id)), co = '(SELECT value FROM json_each(?))';
    const st = [q(ctx.env, 'INSERT INTO ev_consents (user_id, version, status, at, by_user) SELECT value, ?, ?, ?, ? FROM json_each(?)', PHIEU, rut ? 'rut' : 'dong-y', now, u.id, j), q(ctx.env, 'UPDATE ev_users SET consent = ? WHERE id IN ' + co, rut ? 0 : 1, j), nhatKi(ctx.env, u.id, rut ? 'rut-dong-y' : 'ghi-dong-y', { lop: c.id, ai: em.length === 1 ? em[0].id : null, ghi: String(em.length) })];
    if (rut) ['ev_data', 'ev_ops', 'ev_sessions', 'ev_answers', 'ev_attempts', 'ev_targets', 'ev_notices', 'ev_asks', 'ev_prefs', 'ev_groups'].forEach((t) => st.push(q(ctx.env, 'DELETE FROM ' + t + ' WHERE user_id IN ' + co, j)));
    await ctx.env.DB.batch(st);
    return json({ ok: true });
  },
  async 'POST /class/student-delete'(ctx) {
    const u = await vai(ctx, 'gv'), b = await than(ctx.request), c = await lopCua(ctx.env, u, b.lop), em = await emTrongLop(ctx.env, c, b.em);
    await ctx.env.DB.batch([...xoaNguoi(ctx.env, em.map((e) => e.id)), nhatKi(ctx.env, u.id, 'xoa-tai-khoan', { lop: c.id, ghi: String(em.length) })]);
    return json({ ok: true });
  },
  async 'POST /class/keep'(ctx) {
    const u = await vai(ctx, 'gv'), b = await than(ctx.request), c = await lopCua(ctx.env, u, b.lop);
    await ctx.env.DB.batch([q(ctx.env, 'UPDATE ev_classes SET keep_until = ? WHERE id = ?', ngayGiu(b.giu), c.id), nhatKi(ctx.env, u.id, 'doi-han-giu', { lop: c.id })]);
    return json({ ok: true });
  },
  async 'POST /class/delete'(ctx) {
    const u = await vai(ctx, 'gv'), b = await than(ctx.request), c = await lopCua(ctx.env, u, b.lop);
    if (String(b.goLai || '').trim().toUpperCase() !== c.code) return loi(400, 'chua-xac-nhan', 'Hãy gõ lại đúng mã lớp để xác nhận.');
    const ids = (await all(ctx.env, 'SELECT id FROM ev_users WHERE class_id = ?', c.id)).map((x) => x.id);
    await ctx.env.DB.batch([...xoaBaiLop(q, ctx.env, c.id), ...xoaNguoi(ctx.env, ids), q(ctx.env, 'DELETE FROM ev_class_teachers WHERE class_id = ?', c.id), q(ctx.env, 'UPDATE ev_audit SET class_id = NULL WHERE class_id = ?', c.id), q(ctx.env, 'DELETE FROM ev_classes WHERE id = ?', c.id), nhatKi(ctx.env, u.id, 'xoa-lop', { ghi: String(ids.length) })]);
    return json({ ok: true });
  },

  /* ----- Duyệt câu hỏi: giáo viên nào cũng xem được, chỉ người được quản trị giao mới duyệt được ----- */
  async 'GET /reviews'(ctx) {
    const u = await vai(ctx, 'gv');
    return json({ ok: true, duoc: (await all(ctx.env, 'SELECT mon FROM ev_reviewers WHERE user_id = ?', u.id)).map((x) => x.mon), ds: await all(ctx.env, "SELECT r.item AS cau, r.hash, r.status AS tt, r.note AS ly, r.at AS luc, COALESCE(u.label,'đã xoá') AS ai FROM ev_reviews r LEFT JOIN ev_users u ON u.id = r.user_id") });
  },
  async 'POST /review'(ctx) {
    const u = await vai(ctx, 'gv'), b = await than(ctx.request), ly = String(b.ly || '').trim().slice(0, 500);
    if (!(await one(ctx.env, 'SELECT 1 AS x FROM ev_reviewers WHERE user_id = ? AND mon = ?', u.id, String(b.mon || '')))) return loi(403, 'khong-quyen', 'Thầy cô chưa được giao duyệt môn này.');
    if (!/^[A-Za-z0-9.-]{2,40}$/.test(b.cau || '') || !/^[a-f0-9]{16}$/.test(b.hash || '') || ['duyet', 'tra'].indexOf(b.trangThai) < 0) return loi(400, 'sai-dang', 'Yêu cầu duyệt không đúng dạng.');
    if (b.trangThai === 'tra' && ly.length < 5) return loi(400, 'thieu-ly-do', 'Hãy ghi rõ cần sửa gì.');
    await ctx.env.DB.batch([q(ctx.env, 'INSERT INTO ev_reviews (item, hash, status, note, user_id, at) VALUES (?,?,?,?,?,?) ON CONFLICT(item) DO UPDATE SET hash = excluded.hash, status = excluded.status, note = excluded.note, user_id = excluded.user_id, at = excluded.at', b.cau, b.hash, b.trangThai, ly, u.id, Date.now()), nhatKi(ctx.env, u.id, b.trangThai === 'duyet' ? 'duyet-cau' : 'tra-cau', { ghi: b.cau })]);
    return json({ ok: true });
  },

  /* ----- Quản trị: tài khoản giáo viên, sao lưu, nhật kí. Không có đường nào trả về kết quả học. ----- */
  async 'GET /admin'(ctx) {
    await vai(ctx, 'qt'); const s = await one(ctx.env, "SELECT v FROM ev_meta WHERE k = 'sao_luu'");
    return json({ ok: true, saoLuu: s ? Number(s.v) : null,
      gv: (await all(ctx.env, "SELECT id, username AS ma, label AS goi, off AS khoa, EXISTS (SELECT 1 FROM ev_reviewers r WHERE r.user_id = ev_users.id AND r.mon = 'khtn') AS duyet, totp_on AS haiLop, last_login AS vao FROM ev_users WHERE role = 'gv' ORDER BY username")),
      lop: await all(ctx.env, "SELECT c.id, c.code AS ma, c.keep_until AS giu, (SELECT count(*) FROM ev_users WHERE class_id = c.id) AS n, (SELECT count(*) FROM ev_requests r JOIN ev_users x ON x.id = r.user_id WHERE x.class_id = c.id) AS yeuCau, (SELECT t.user_id FROM ev_class_teachers t WHERE t.class_id = c.id LIMIT 1) AS gv FROM ev_classes c ORDER BY c.code") });
  },
  async 'POST /admin/teacher'(ctx) {
    const u = await vai(ctx, 'qt'), b = await than(ctx.request), ma = String(b.ma || '').trim().toLowerCase(), goi = String(b.goi || '').trim().replace(/\s+/g, ' '), now = Date.now();
    if (!/^gv-[a-z0-9]{2,16}$/.test(ma)) return loi(400, 'sai-ten', 'Mã giáo viên bắt đầu bằng gv- rồi 2 đến 16 chữ hoặc số, ví dụ gv-mai.');
    if (goi.length < 2 || goi.length > 30) return loi(400, 'sai-ten', 'Cách gọi cần từ 2 đến 30 kí tự, ví dụ Cô Mai.');
    const mk = await matKhauMoi(ctx.env), r = await q(ctx.env, "INSERT INTO ev_users (username, role, label, salt, pw_hash, pw_exp, created_at) VALUES (?,'gv',?,?,?,?,?) ON CONFLICT(username) DO NOTHING RETURNING id", ma, goi, mk.salt, mk.h, now + 30 * NGAY, now).first();
    if (!r) return loi(409, 'trung', 'Mã giáo viên này đã có.');
    await nhatKi(ctx.env, u.id, 'tao-giao-vien', { ai: r.id }).run();
    return json({ ok: true, the: [{ ma, matKhau: mk.p }] });
  },
  async 'POST /admin/teacher/reset'(ctx) {
    const u = await vai(ctx, 'qt'), b = await than(ctx.request), t = await one(ctx.env, "SELECT id, username FROM ev_users WHERE id = ? AND role = 'gv'", Number(b.id) | 0); if (!t) return loi(404, 'khong-co', 'Không có giáo viên này.');
    const mk = await matKhauMoi(ctx.env);
    await ctx.env.DB.batch([q(ctx.env, "UPDATE ev_users SET pw_kind = 'moi', salt = ?, pw_hash = ?, pw_exp = ?, totp = NULL, totp_on = 0, totp_step = 0 WHERE id = ?", mk.salt, mk.h, Date.now() + 30 * NGAY, t.id), q(ctx.env, 'DELETE FROM ev_sessions WHERE user_id = ?', t.id), q(ctx.env, 'DELETE FROM ev_recovery WHERE user_id = ?', t.id), q(ctx.env, 'DELETE FROM ev_rate WHERE k IN (?,?)', await khoaTen(ctx.env, t.username), 'o:' + t.id), nhatKi(ctx.env, u.id, 'dat-lai-giao-vien', { ai: t.id })]);
    return json({ ok: true, the: [{ ma: t.username, matKhau: mk.p }] });
  },
  async 'POST /admin/teacher/lock'(ctx) {
    const u = await vai(ctx, 'qt'), b = await than(ctx.request), khoa = b.khoa ? 1 : 0, r = await q(ctx.env, "UPDATE ev_users SET off = ? WHERE id = ? AND role = 'gv'", khoa, Number(b.id) | 0).run();
    if (!r.meta.changes) return loi(404, 'khong-co', 'Không có giáo viên này.');
    await ctx.env.DB.batch([q(ctx.env, 'DELETE FROM ev_sessions WHERE user_id = ?', Number(b.id) | 0), nhatKi(ctx.env, u.id, khoa ? 'khoa-giao-vien' : 'mo-giao-vien', { ai: Number(b.id) | 0 })]);
    return json({ ok: true });
  },
  async 'POST /admin/class/teacher'(ctx) {
    const u = await vai(ctx, 'qt'), b = await than(ctx.request), c = await one(ctx.env, 'SELECT id FROM ev_classes WHERE id = ?', Number(b.lop) | 0), t = await one(ctx.env, "SELECT id FROM ev_users WHERE id = ? AND role = 'gv' AND off = 0", Number(b.gv) | 0);
    if (!c || !t) return loi(404, 'khong-co', 'Không tìm thấy lớp hoặc giáo viên.');
    await ctx.env.DB.batch([q(ctx.env, 'DELETE FROM ev_class_teachers WHERE class_id = ?', c.id), q(ctx.env, 'INSERT INTO ev_class_teachers (class_id, user_id) VALUES (?,?)', c.id, t.id), nhatKi(ctx.env, u.id, 'chuyen-lop', { lop: c.id, ai: t.id })]);
    return json({ ok: true });
  },
  /* Giao hoặc thôi giao việc duyệt câu hỏi một môn cho giáo viên. */
  async 'POST /admin/reviewer'(ctx) {
    const u = await vai(ctx, 'qt'), b = await than(ctx.request), t = await one(ctx.env, "SELECT id FROM ev_users WHERE id = ? AND role = 'gv'", Number(b.id) | 0);
    if (!t) return loi(404, 'khong-co', 'Không có giáo viên này.'); if (MON_DUYET.indexOf(b.mon) < 0) return loi(400, 'sai-mon', 'Môn này chưa mở phần duyệt.');
    await ctx.env.DB.batch([b.giao ? q(ctx.env, 'INSERT OR IGNORE INTO ev_reviewers (user_id, mon) VALUES (?,?)', t.id, b.mon) : q(ctx.env, 'DELETE FROM ev_reviewers WHERE user_id = ? AND mon = ?', t.id, b.mon), nhatKi(ctx.env, u.id, b.giao ? 'giao-duyet' : 'thoi-duyet', { ai: t.id, ghi: b.mon })]);
    return json({ ok: true });
  },
  async 'GET /admin/audit'(ctx) {
    await vai(ctx, 'qt'); await q(ctx.env, 'DELETE FROM ev_audit WHERE at < ?', Date.now() - 400 * NGAY).run();
    return json({ ok: true, viec: await all(ctx.env, "SELECT a.at AS luc, a.action AS viec, a.note AS ghi, COALESCE(u.username,'đã xoá') AS ai, c.code AS lop, t.username AS voi FROM ev_audit a LEFT JOIN ev_users u ON u.id = a.actor LEFT JOIN ev_users t ON t.id = a.target LEFT JOIN ev_classes c ON c.id = a.class_id ORDER BY a.id DESC LIMIT 200") });
  },
  /* Bản sao lưu được mã hoá ngay ở máy chủ bằng BACKUP_KEY: người tải tệp không đọc được bên trong. */
  async 'POST /admin/backup'(ctx) {
    const u = await vai(ctx, 'qt'), b = await than(ctx.request), t = TEN_BANG[Number(b.bang) | 0], tu = Math.max(0, Number(b.tu) | 0), i = Math.max(0, Number(b.i) | 0), ma = String(b.ma || ''); if (!t || !/^[a-f0-9]{16}$/.test(ma)) return loi(400, 'sai-dang', 'Yêu cầu sao lưu không hợp lệ.');
    const cot = BANG[t], n = TRANG(t), r = await all(ctx.env, 'SELECT ' + cot.join(',') + ' FROM ' + t + ' ORDER BY 1, 2' + (cot.length > 2 ? ', 3' : '') + ' LIMIT ? OFFSET ?', n, tu), hetBang = r.length < n, cuoi = hetBang && t === TEN_BANG[TEN_BANG.length - 1];
    const goi = await maHoa(ctx.env.BACKUP_KEY, 'sao-luu', JSON.stringify({ t, r: r.map((x) => cot.map((k) => x[k])), cuoi }), ma + ':' + i);
    if (cuoi) await ctx.env.DB.batch([q(ctx.env, "INSERT INTO ev_meta (k, v) VALUES ('sao_luu', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v", String(Date.now())), nhatKi(ctx.env, u.id, 'sao-luu')]);
    return json({ ok: true, goi, sau: cuoi ? null : hetBang ? { bang: TEN_BANG.indexOf(t) + 1, tu: 0 } : { bang: TEN_BANG.indexOf(t), tu: tu + n } });
  },
  /* Khôi phục: chỉ vào máy chủ TRỐNG, cần mã mở máy; gửi lần lượt từng gói. */
  async 'POST /restore'({ env, request }) {
    const b = await than(request); if (!duKhoa(env) || !safeEq(await sha256(String(b.ma || '')), await sha256(String(env.SETUP_CODE || randHex(8))))) await maMoMay(env, request, b.ma);
    const id = String(b.id || ''), i = Number(b.i) | 0;
    if (i === 0) {
      if (await one(env, 'SELECT 1 AS x FROM ev_users LIMIT 1') || await one(env, 'SELECT 1 AS x FROM ev_classes LIMIT 1')) return loi(409, 'khong-trong', 'Chỉ khôi phục được vào máy chủ chưa có tài khoản nào.');
      await q(env, "INSERT INTO ev_meta (k, v) VALUES ('khoi_phuc', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v", id + ':0').run();
    }
    const m = await one(env, "SELECT v FROM ev_meta WHERE k = 'khoi_phuc'"); if (!m || m.v !== id + ':' + i) return loi(409, 'sai-thu-tu', 'Các phần của tệp không đúng thứ tự. Hãy làm lại từ đầu trên cơ sở dữ liệu trống.');
    let g; try { g = JSON.parse(await giaiMa(env.BACKUP_KEY, 'sao-luu', String(b.goi || ''), id + ':' + i)); } catch (e) { return loi(400, 'khong-mo-duoc', 'Không mở được tệp: sai khoá BACKUP_KEY hoặc tệp bị hỏng.'); }
    const cot = BANG[g.t]; if (!cot) return loi(400, 'sai-dang', 'Tệp không đúng dạng.');
    await env.DB.batch([q(env, 'INSERT INTO ' + g.t + ' (' + cot.join(',') + ') SELECT ' + cot.map((k, n) => "json_extract(value,'$[" + n + "]')").join(',') + ' FROM json_each(?)', JSON.stringify(g.r)),
      g.cuoi ? q(env, "DELETE FROM ev_meta WHERE k = 'khoi_phuc'") : q(env, "UPDATE ev_meta SET v = ? WHERE k = 'khoi_phuc'", id + ':' + (i + 1))]);
    return json({ ok: true, xong: !!g.cuoi });
  }
};

Object.assign(routes, duongGiaoBai({ q, one, all, json, loi, dung, than, vai, lopCua, emTrongLop, nhatKi, hocSinhDuDieuKien }));

async function hocSinhDuDieuKien(ctx) {
  const u = await vai(ctx, 'hs');
  if (!u.consent) dung(403, 'chua-dong-y', 'Chưa có phiếu đồng ý của phụ huynh nên máy chủ không nhận dữ liệu.');
  if (!u.giu || u.giu < Date.now()) dung(403, 'het-han-giu', 'Lớp đã hết hạn lưu dữ liệu. Kết quả của em vẫn ở trên máy này.');
  return u;
}

export async function xuLi(context) {
  const { request, env } = context, url = new URL(request.url);
  try {
    if (!env.DB) return loi(503, 'chua-gan-db', 'Máy chủ chưa gắn cơ sở dữ liệu.');
    const path = url.pathname.replace(/^\/api/, '').replace(/\/+$/, ''), ten = request.method + ' ' + path;
    const fn = Object.prototype.hasOwnProperty.call(routes, ten) ? routes[ten] : null;
    if (!fn) return loi(404, 'khong-co', 'Không có đường dẫn này.');
    if (request.method !== 'GET') {      // chỉ nhận lệnh ghi từ chính trang EduVerse
      const o = request.headers.get('origin');
      if (request.headers.get('x-eduverse') !== '1' || (o && o !== url.origin)) return loi(403, 'sai-nguon', 'Yêu cầu không đến từ trang EduVerse.');
    }
    return await fn({ request, env, url });
  } catch (e) {
    if (e instanceof Dung) return e.res;
    if (/no such table: ev_(review|assignments|targets|attempts|answers|private|notices|asks|prefs|levels|groups)/i.test(String(e && e.message))) return loi(503, 'chua-nang-cap', 'Cơ sở dữ liệu chưa chạy đủ các tệp trong db/migrations. Báo quản trị.');
    const ma = randHex(4); console.error('EduVerse ' + ma, e && e.stack || e);      // chi tiết chỉ nằm trong nhật kí Cloudflare
    return loi(500, 'may-chu', 'Máy chủ gặp lỗi. Hãy thử lại; nếu còn lỗi, báo quản trị mã ' + ma + '.');
  }
}

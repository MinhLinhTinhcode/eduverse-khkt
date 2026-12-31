/* Giai đoạn 1: quyền truy cập, đồng ý, đồng bộ, xoá sạch, sao lưu. Toàn bộ là dữ liệu mẫu. */
import fs2 from 'node:fs'; import test from 'node:test'; import assert from 'node:assert/strict';
import { truongMau, taoEnv, may, totpNow, KHOA_MAU, d1, vaoHaiLop } from './_may-chu.mjs';
const T = await truongMau(); let dem = 0;
const op = (k, r, v) => ({ id: (++dem).toString(16).padStart(24, '0'), k, r, v });
const doc = async (m) => Object.fromEntries((await m.get('/sync')).muc.map((x) => [x.k, x]));

test('Chưa đăng nhập: mọi đường gọi dữ liệu trả 401', async () => {
  const m = may(T.env); for (const p of ['/me', '/sync', '/my-data', '/classes', '/class?id=1', '/admin', '/admin/audit', '/sessions']) assert.equal((await m.get(p)).status, 401, p);
  for (const p of ['/sync', '/classes', '/class/students', '/class/reset', '/class/consent', '/class/student-delete', '/class/delete', '/admin/teacher', '/admin/backup', '/password', '/2fa/start']) assert.equal((await m.post(p)).status, 401, p);
});
test('Đường gọi cũ đã gỡ: đăng ký tự do, diễn đàn, nhắn tin, kết bạn, thách đấu, xếp hạng, AI', async () => {
  const m = may(T.env); for (const p of ['/register', '/forum', '/posts', '/dm', '/dm/send', '/friends', '/contests', '/leaderboard', '/ai/explain', '/groups', '/constructor', '/__proto__']) { assert.equal((await m.post(p)).status, 404, p); assert.equal((await m.get(p)).status, 404, p); }
});
test('Yêu cầu ghi từ trang khác bị chặn', async () => {
  const m = may(T.env); assert.equal((await m.post('/login', {}, { 'x-eduverse': '' })).status, 403); assert.equal((await m.post('/login', {}, { origin: 'https://trang-khac.test' })).status, 403);
});
test('Vai nào làm việc nấy', async () => {
  const e = await T.vao(T.e1[0]);
  for (const p of ['/classes', '/class?id=' + T.l1, '/admin', '/admin/audit']) assert.equal((await e.get(p)).status, 403, 'học sinh ' + p);
  for (const p of ['/admin', '/admin/audit', '/sync', '/my-data']) assert.equal((await T.g1.get(p)).status, 403, 'giáo viên ' + p);
  for (const p of ['/classes', '/class?id=' + T.l1, '/sync', '/my-data']) assert.equal((await T.qt.get(p)).status, 403, 'quản trị ' + p);
  assert.equal((await e.post('/class/consent', { lop: T.l1, vai: 'gv', role: 'gv' })).status, 403, 'tự khai vai không có tác dụng');
});
test('Giáo viên lớp 9A2 không chạm được lớp 9A1', async () => {
  const em = [T.ds2[0].id];
  assert.equal((await T.g1.get('/class?id=' + T.l2)).status, 404);
  for (const p of ['/class/students', '/class/reset', '/class/consent', '/class/student-delete', '/class/delete', '/class/keep']) assert.equal((await T.g1.post(p, { lop: T.l2, em, n: 1, goLai: '9A1', giu: Date.now() + 9e9, trangThai: 'rut' })).status, 404, p);
  for (const p of ['/class/reset', '/class/consent', '/class/student-delete']) assert.equal((await T.g1.post(p, { lop: T.l1, em, trangThai: 'rut' })).status, 404, p + ' với mã của lớp khác');
});
test('Chưa có phiếu đồng ý: không đăng nhập, không gửi được dữ liệu', async () => {
  const m = may(T.env), r = await m.post('/login', T.e1[3]); assert.equal(r.ma, 'chua-dong-y'); assert.equal(m.cookie(), '');
  assert.equal((await T.g1.post('/class/consent', { lop: T.l1, em: [T.ds1[3].id], trangThai: 'dong-y', phieu: '2.8' })).status, 400, 'giáo viên phải xác nhận đã nhận phiếu');
});
test('Học sinh chỉ thấy dữ liệu của mình', async () => {
  const a = await T.vao({ ma: T.e1[0].ma, matKhau: "cahoc2026" }), b = await T.vao(T.e1[1]);
  assert.equal((await a.post('/sync', { ops: [op('sgk.prog', 0, '{"xp":77}')] })).kq[0].r, 1);
  assert.deepEqual((await b.get('/sync')).muc, []); assert.equal((await b.get('/my-data')).tienDo.length, 0);
  const t = JSON.stringify([await T.g1.get('/class?id=' + T.l1), await T.g1.get('/classes'), await T.qt.get('/admin'), await T.qt.get('/admin/audit')]); assert.ok(!/xp/.test(t));
});
test('Thẻ chỉ dùng một lần, mật khẩu yếu bị từ chối, phải đổi trước khi dùng', async () => {
  const m = may(T.env); const r = await m.post('/login', { ma: '9a2-03', matKhau: T.e1[2].matKhau.toLowerCase() }); assert.equal(r.buoc, 'doi');
  assert.equal((await m.get('/sync')).status, 403); assert.equal((await m.get('/my-data')).status, 403);
  for (const p of ['ngan1', 'chicochuthoi', '12345678', '9A2-03abc', T.e1[2].matKhau]) assert.equal((await m.post('/password', { moi: p })).status, 400, p);
  assert.equal((await m.post('/password', { moi: 'bienxanh26' })).buoc, 'du');
  assert.equal((await may(T.env).post('/login', T.e1[2])).status, 401);
});
test('Sai tên và sai mật khẩu trả lời y như nhau; sai nhiều lần thì phải chờ, cả với tên không có thật', async () => {
  const g = async (ma) => { const m = may(T.env, '10.9.9.9'), o = []; for (let i = 0; i < 10; i++) { const r = await m.post('/login', { ma, matKhau: 'saimatkhau1' }); o.push([r.status, r.ma, r.error]); } return o; };
  const x = await g('9a1-01'), y = await g('9a1-99'); assert.deepEqual(x, y); assert.equal(x[7][0], 401); assert.equal(x[8][0], 429);
  await T.g2.post('/class/reset', { lop: T.l2, em: [T.ds2[0].id] });
});
test('Hai lớp: bắt buộc với giáo viên, mã không dùng lại được, mã dự phòng dùng một lần', async () => {
  const m = may(T.env); const v = async () => { assert.equal((await m.post('/login', { ma: 'gv-mot', matKhau: 'giaovien2026' })).buoc, 'cho2'); };
  await v(); assert.equal((await m.get('/classes')).status, 403); assert.equal((await m.post('/otp', { ma: '000000' })).status, 401);
  const ma = await totpNow(T.h1.khoa); assert.equal((await m.post('/otp', { ma })).buoc, 'du'); assert.equal((await m.get('/classes')).status, 200);
  await v(); assert.equal((await m.post('/otp', { ma })).status, 401, 'dùng lại mã cũ');
  assert.equal((await m.post('/otp', { ma: T.h1.dp[0] })).buoc, 'du'); await v(); assert.equal((await m.post('/otp', { ma: T.h1.dp[0] })).status, 401);
  for (let i = 0; i < 8; i++) await m.post('/otp', { ma: '111111' }); assert.equal((await m.post('/otp', { ma: T.h1.dp[1] })).status, 429);
});
test('Hai máy cùng học khi mất mạng rồi cùng nối mạng: không mất, không trùng', async () => {
  const { chayMay } = await import('./_dong-bo.mjs'); const the = { ma: '9a2-02', matKhau: 'cahoc2026' };
  const A = await chayMay(T.env, the), B = await chayMay(T.env, the);
  A.hoc(10, 'bai-1', 4); await A.dongBo(); await B.dongBo(); assert.equal(B.prog().xp, 10);
  A.mang(false); B.mang(false); A.hoc(20, 'bai-2', 5); B.hoc(5, 'bai-3', 3); B.hoc(7, 'bai-1', 5); await A.dongBo(); await B.dongBo();
  A.mang(true); B.mang(true); await Promise.all([A.dongBo(), B.dongBo()]); await A.dongBo(); await B.dongBo(); await A.dongBo();
  for (const m of [A, B]) { assert.equal(m.prog().xp, 42); assert.equal(m.prog().best['bai-1'].kem.s, 5); assert.deepEqual(Object.keys(m.prog().best).sort(), ['bai-1', 'bai-2', 'bai-3']); }
  /* Máy chủ đã ghi nhưng câu trả lời bị rớt: gửi lại không cộng hai lần, kể cả khi máy kia đã học tiếp. */
  A.hoc(8, 'bai-4', 2); A.rotTraLoi(); await A.dongBo(); await B.dongBo(); B.hoc(1, 'bai-5', 2); await B.dongBo(); await A.dongBo(); await B.dongBo();
  assert.equal(A.prog().xp, 51); assert.equal(B.prog().xp, 51); assert.equal(A.prog().nick, 'bí danh mẫu');
  assert.ok(!JSON.stringify(T.env.DB.raw.prepare('SELECT * FROM ev_data').all()).includes('bí danh'));
});
test('Máy chủ từ chối tiến độ sai dạng, khoá lạ, biệt danh, quá lớn', async () => {
  const m = await T.vao({ ma: '9a2-01', matKhau: 'cahoc2026' });
  for (const o of [op('sgk.teacher.res', 0, '{}'), op('sgk.ai.cfg', 0, '{}'), op('sgk.srs', -1, '{}'), op('sgk.srs', 0, 'không phải json'), op('sgk.prog', 1, '{"nick":"Lan"}'), op('sgk.srs', 0, JSON.stringify('x'.repeat(200001))), { ...op('sgk.srs', 0, '{}'), id: 'x' }]) assert.ok((await m.post('/sync', { ops: [o] })).status >= 400, o.k);
});
test('Rút đồng ý: ngắt phiên và xoá ngay kết quả học trên máy chủ, giữ bằng chứng', async () => {
  const m = await T.vao(T.e2[1]); await m.post('/sync', { ops: [op('sgk.prog', 0, '{"xp":5}')] }); const id = T.ds2[1].id;
  assert.equal((await T.g2.post('/class/consent', { lop: T.l2, em: [id], trangThai: 'rut' })).ok, true);
  assert.equal((await m.get('/sync')).status, 401); assert.equal(T.env.DB.raw.prepare('SELECT count(*) AS n FROM ev_data WHERE user_id = ?').get(id).n, 0);
  assert.deepEqual(T.env.DB.raw.prepare('SELECT status FROM ev_consents WHERE user_id = ? ORDER BY id').all(id).map((x) => x.status), ['dong-y', 'rut']);
});
test('Mất đồng ý khi phiên còn mở: đường đồng bộ vẫn tự chặn', async () => {
  const m = await T.vao({ ma: '9a2-01', matKhau: 'cahoc2026' }), db = T.env.DB.raw, d = (v) => db.prepare("UPDATE ev_users SET consent = ? WHERE username = '9a2-01'").run(v);
  d(0); assert.equal((await m.get('/sync')).ma, 'chua-dong-y'); assert.equal((await m.post('/sync', { ops: [op('sgk.srs', 0, '{}')] })).ma, 'chua-dong-y'); d(1);
});
test('Quá hạn lưu: ngừng nhận dữ liệu', async () => {
  const m = await T.vao({ ma: '9a2-01', matKhau: 'cahoc2026' }); const cu = T.env.DB.raw.prepare('SELECT keep_until FROM ev_classes WHERE id = ?').get(T.l1).keep_until;
  T.env.DB.raw.prepare('UPDATE ev_classes SET keep_until = 1 WHERE id = ?').run(T.l1); assert.equal((await m.get('/sync')).ma, 'het-han-giu'); T.env.DB.raw.prepare('UPDATE ev_classes SET keep_until = ? WHERE id = ?').run(cu, T.l1);
});
test('Lỗi máy chủ không lộ chi tiết kĩ thuật', async () => {
  const DB = d1(); DB.raw.exec('DROP TABLE ev_users'); const e = console.error; console.error = () => {}; const r = await may(taoEnv(DB)).get('/ping'); console.error = e; assert.equal(r.status, 500); assert.ok(!/ev_users|SQL|table/i.test(r.error));
});
test('Thiếu khoá bí mật thì máy chủ không mở', async () => {
  const env = { DB: d1(), SETUP_CODE: KHOA_MAU.SETUP_CODE, PEPPER: 'ngan', BACKUP_KEY: '' }; assert.equal((await may(env).post('/setup', { ma: env.SETUP_CODE, ten: 'qt-a' })).status, 503); assert.equal((await may(env).post('/login', {})).status, 503);
  assert.equal((await may(T.env).post('/setup', { ma: KHOA_MAU.SETUP_CODE, ten: 'qt-khac' })).status, 409, 'không tạo được quản trị thứ hai');
});
let tep = [];
test('Sao lưu mã hoá rồi khôi phục vào máy chủ trống: đủ dòng, đăng nhập lại được', async () => {
  const id = 'a'.repeat(16); let sau = { bang: 0, tu: 0 }, i = 0; while (sau) { const r = await T.qt.post('/admin/backup', { ma: id, i, ...sau }); assert.ok(r.ok); tep.push(r.goi); sau = r.sau; i++; }
  assert.ok(!/9a2-0|sgk\.prog|gv-mot|ev_users/i.test(tep.map((x) => Buffer.from(x.split(".")[1], "base64").toString("latin1")).join("")));
  const env2 = taoEnv(), m = may(env2); const g = (n, goi = tep[n], ma = KHOA_MAU.SETUP_CODE) => m.post('/restore', { ma, id, i: n, goi });
  assert.equal((await g(0, tep[0], 'sai')).status, 401); assert.equal((await g(0, tep[1])).status, 400, 'đổi thứ tự gói'); 
  for (let n = 0; n < tep.length; n++) { const r = await g(n); assert.ok(r.ok, r.error); assert.equal(r.xong, n === tep.length - 1); }
  const dong = (e, t) => e.DB.raw.prepare('SELECT * FROM ' + t).all().length;
  for (const t of ['ev_users', 'ev_classes', 'ev_class_teachers', 'ev_data', 'ev_consents', 'ev_ops']) assert.equal(dong(env2, t), dong(T.env, t), t);
  const e = may(env2); assert.equal((await e.post('/login', { ma: '9a2-02', matKhau: 'cahoc2026' })).buoc, 'du'); assert.equal(JSON.parse((await doc(e))['sgk.prog'].v).xp, 51);
  assert.equal((await g(0)).status, 409, 'không ghi đè máy chủ đang dùng');
});
test('Xoá một học sinh: không còn dòng nào ở bất kì bảng nào', async () => {
  const m = await T.vao({ ma: '9a2-02', matKhau: 'cahoc2026' }); await m.post('/my-data/delete-request'); const L = await T.g1.get('/class?id=' + T.l1); const e = L.em.find((x) => x.ma === '9A2-02'); assert.ok(e.yeuCau);
  assert.ok((await T.g1.post('/class/student-delete', { lop: T.l1, em: [e.id] })).ok);
  const db = T.env.DB.raw; for (const { name } of db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'ev_%'").all()) for (const c of db.prepare('PRAGMA table_info(' + name + ')').all().map((x) => x.name)) {
    if (['user_id', 'actor', 'target', 'by_user'].includes(c) || (name === 'ev_users' && c === 'id')) assert.equal(db.prepare(`SELECT count(*) AS n FROM ${name} WHERE ${c} = ?`).get(e.id).n, 0, name + '.' + c);
    assert.equal(db.prepare(`SELECT count(*) AS n FROM ${name} WHERE CAST(${c} AS TEXT) LIKE '%9a2-02%'`).get().n, 0, name + '.' + c);
  }
  assert.equal((await m.get('/me')).status, 401);
});
test('Xoá lớp: phải gõ lại mã lớp; xong thì sạch', async () => {
  assert.equal((await T.g2.post('/class/delete', { lop: T.l2, goLai: '9A2' })).status, 400); assert.ok((await T.g2.post('/class/delete', { lop: T.l2, goLai: '9a1' })).ok);
  assert.equal(T.env.DB.raw.prepare("SELECT count(*) AS n FROM ev_users WHERE username LIKE '9a1-%'").get().n, 0);
});
test('Quản trị đặt lại giáo viên: phiên cũ mất, phải bật hai lớp lại', async () => {
  const a = (await T.qt.get('/admin')).gv.find((x) => x.ma === 'gv-hai'), r = await T.qt.post('/admin/teacher/reset', { id: a.id }); assert.equal((await T.g2.get('/classes')).status, 401);
  const m = may(T.env); assert.ok((await vaoHaiLop(m, r.the[0], 'giaovien2028')).r.ok); assert.equal((await m.get('/classes')).status, 200);
});
test('Không cột nào dành cho họ tên, ngày sinh, liên hệ của học sinh; tệp chuyển đổi chạy lại không hỏng', async () => {
  const { LUOC_DO } = await import('./_may-chu.mjs'); T.env.DB.raw.exec(LUOC_DO); assert.ok((await T.g1.get('/classes')).lop.length);
  const cot = T.env.DB.raw.prepare('PRAGMA table_info(ev_users)').all().map((x) => x.name); assert.ok(!cot.some((c) => /name$|birth|phone|email|photo|avatar/.test(c) && c !== 'username'));
  assert.throws(() => T.env.DB.raw.prepare("INSERT INTO ev_users (username, role, label, salt, pw_hash, created_at) VALUES ('9a9-01','hs','Tên thật','x','x',1)").run());
});
test('Duyệt câu hỏi: chỉ giáo viên được giao mới duyệt, lưu người duyệt; quyền mất ngay khi thôi giao', async () => {
  const T = await truongMau(), id = (await T.qt.get('/admin')).gv.find((x) => x.ma === 'gv-mot').id, g = { mon: 'khtn', cau: 'D01a', hash: 'a'.repeat(16), trangThai: 'duyet' };
  assert.equal((await T.g1.post('/review', g)).status, 403); assert.equal((await T.g1.post('/admin/reviewer', { id, mon: 'khtn', giao: true })).status, 403); assert.equal((await T.qt.post('/review', g)).status, 403);
  const em = await T.vao(T.e1[0]); assert.equal((await em.post('/review', g)).status, 403); assert.equal((await em.get('/reviews')).status, 403);
  assert.equal((await T.qt.post('/admin/reviewer', { id, mon: 'khtn', giao: true })).status, 200); assert.equal((await T.qt.post('/admin/reviewer', { id, mon: 'su', giao: true })).status, 400);
  assert.equal((await T.g1.post('/review', g)).status, 200); assert.equal((await T.g2.post('/review', g)).status, 403);
  let r = await T.g2.get('/reviews'); assert.deepEqual(r.duoc, []); assert.equal(r.ds[0].ai, 'Cô Mẫu'); assert.equal(r.ds[0].tt, 'duyet'); assert.ok(r.ds[0].luc > 0);
  assert.equal((await T.g1.post('/review', { ...g, trangThai: 'tra' })).status, 400); assert.equal((await T.g1.post('/review', { ...g, trangThai: 'tra', ly: 'Sai đơn vị ở đáp án 2' })).status, 200);
  for (const x of [{ hash: 'zz' }, { cau: "x' OR 1" }, { trangThai: 'approved' }]) assert.equal((await T.g1.post('/review', { ...g, ...x })).status, 400);
  r = await T.g1.get('/reviews'); assert.equal(r.ds.length, 1); assert.equal(r.ds[0].tt, 'tra');
  await T.qt.post('/admin/reviewer', { id, mon: 'khtn', giao: false }); assert.equal((await T.g1.post('/review', g)).status, 403);
});
test('Tệp 0002 chạy lại không hỏng, quay lại không mất tài khoản, thiếu bảng thì báo rõ', async () => {
  const T = await truongMau(), doc = (f) => fs2.readFileSync('db/migrations/' + f, 'utf8'), n = () => T.env.DB.raw.prepare('SELECT count(*) AS n FROM ev_users').get().n, a = n();
  T.env.DB.raw.exec(doc('0002_duyet_hoc_lieu.sql')); T.env.DB.raw.exec(doc('0002_quay_lai.sql')); T.env.DB.raw.exec(doc('0002_quay_lai.sql')); assert.equal(n(), a);
  assert.equal((await T.g1.get('/reviews')).ma, 'chua-nang-cap'); T.env.DB.raw.exec(doc('0002_duyet_hoc_lieu.sql')); assert.equal((await T.g1.get('/reviews')).status, 200);
});

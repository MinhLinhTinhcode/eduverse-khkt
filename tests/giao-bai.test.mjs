/* Giai đoạn 3 (bản 2.6): giao bài, chấm ở máy chủ, quyền, hạn, mất mạng. Toàn bộ là dữ liệu mẫu. */
import fs from 'node:fs'; import test from 'node:test'; import assert from 'node:assert/strict';
import { truongMau, taoEnv, may, KHOA_MAU } from './_may-chu.mjs'; import { cham, trangThai, tomTat, dauCau, xao } from '../server/cham.js'; import { load } from './_load.mjs';
const PHUT = 60000, NGAY = 864e5;
/* Câu công khai lấy đúng từ app, để chắc dấu vết hai phía giống nhau. */
const W = load([...fs.readFileSync('tools/index.template.html', 'utf8').matchAll(/src="(js\/data\/[^"]+)"/g)].map((m) => m[1])), KHO = JSON.parse(JSON.stringify(W.CAUHOI['khtn9-dien'].tatCa().filter((q) => q.y)));
const LT = KHO.filter((q) => q.bai === 'khtn9-bai11').slice(0, 4);
const db = (T) => T.env.DB.raw, mot = (T, sql, ...a) => db(T).prepare(sql).get(...a), han = (n = NGAY) => Date.now() + n;
async function chuanBi() {
  const T = await truongMau(), id = (await T.qt.get('/admin')).gv.find((x) => x.ma === 'gv-mot').id; await T.qt.post('/admin/reviewer', { id, mon: 'khtn', giao: true });
  for (const q of LT) assert.ok((await T.g1.post('/review', { mon: 'khtn', cau: q.id, hash: dauCau(q), trangThai: 'duyet' })).ok);
  T.a = await T.vao(T.e1[0]); T.b = await T.vao(T.e1[1]); T.rieng = [];
  for (const c of [{ mon: 'hoc', vi: 'Câu riêng một?', en: 'Private one?', chon: [['đúng-1', 'r1'], ['sai-1', 'w1'], ['sai-2', 'w2']], dung: 0, vi2: 'Giải thích bí mật' }, { mon: 'anh', vi: '', en: 'Resistance means…', chon: [['điện trở', ''], ['dòng điện', '']], dung: 0 }]) T.rieng.push((await T.g1.post('/item', { ...c, bai: 'khtn9-bai11', xacNhan: true })).id);
  T.giao = (o) => T.g1.post('/task', { lop: T.l1, bai: 'khtn9-bai11', ten: 'Bài 11', viec: [], han: han(), em: 'ca-lop', ...o }); return T;
}
/* Trả lời theo ý muốn: tìm chỗ hiện của một đáp án gốc. */
const cho = (q, c, y) => q.chon.findIndex((x) => x.some((s) => s && c.chon[y].indexOf(s) >= 0));
const hetGio = (T, id, lui = 5 * PHUT) => db(T).prepare('UPDATE ev_assignments SET open_at = ?, due = ? WHERE id = ?').run(Date.now() - NGAY, Date.now() - lui, id);

test('Hàm chấm: luyện tập tách điểm môn và tiếng Anh; câu trống là chưa đúng', () => {
  const c = [{}, {}, {}, {}], tl = [{ i: 0, vong: 1, ok: 1 }, { i: 1, vong: 1, ok: 0 }, { i: 1, vong: 2, ok: 1 }, { i: 2, vong: 1, ok: 0 }, { i: 2, vong: 2, ok: 0 }];
  assert.deepEqual(cham('lt', c, tl), { hoc: 2, hocMax: 4, anh: 1, anhMax: 4 }); assert.deepEqual(cham('lt', [], []), { hoc: 0, hocMax: 0, anh: 0, anhMax: 0 });
  assert.deepEqual(cham('ld', [{ mon: 'hoc' }, { mon: 'hoc' }, { mon: 'anh' }], [{ i: 0, vong: 1, ok: 1 }, { i: 2, vong: 1, ok: 1 }]), { hoc: 1, hocMax: 2, anh: 1, anhMax: 1 });
  assert.equal(cham('ld', [{ mon: 'hoc' }], [{ i: 0, vong: 2, ok: 1 }]).hoc, 0, 'bài lấy điểm không có lần hỏi lại');
});
test('Hàm trạng thái: chưa làm, đang làm, đã xong, trễ hạn, nộp muộn', () => {
  const g = (o) => trangThai({ viec: ['sach'], lam: {}, cau: true, luot: [], han: 100, now: 50, ...o });
  assert.equal(g({}).tt, 'chua'); assert.equal(g({ lam: { sach: 10 } }).tt, 'dang'); assert.equal(g({ luot: [{ start_at: 5 }] }).tt, 'dang'); assert.equal(g({ now: 101 }).tt, 'tre'); assert.equal(g({ now: 100 }).tt, 'chua', 'đúng hạn chưa phải trễ');
  assert.deepEqual(g({ lam: { sach: 10 }, luot: [{ end_at: 40 }, { end_at: 90 }] }), { tt: 'xong', luc: 40, muon: false }); assert.equal(g({ now: 200, lam: { sach: 10 }, luot: [{ end_at: 120 }] }).muon, true);
  assert.deepEqual(tomTat([{ n: 2, end_at: 9, hoc: 4, hoc_max: 5, anh: 1, anh_max: 5 }, { n: 1, end_at: 5, hoc: 2, hoc_max: 5, anh: 3, anh_max: 5 }]), { dau: { hoc: 2, hocMax: 5, anh: 3, anhMax: 5 }, tot: { hoc: 4, hocMax: 5, anh: 3, anhMax: 5 }, soLuot: 2 }); assert.equal(tomTat([{ n: 1 }]), null);
  for (const n of [2, 3, 4]) assert.equal(xao(n, 'f3a91c0b77de4412'.repeat(4)).sort().join(), [0, 1, 2, 3].slice(0, n).join());
});
test('Luyện tập: chỉ nhận câu đã duyệt đúng bản; sửa một chữ là từ chối', async () => {
  const T = await chuanBi(); assert.ok((await T.giao({ loai: 'lt', cau: LT })).ok);
  const sua = JSON.parse(JSON.stringify(LT)); sua[0].dung = 1; assert.equal((await T.giao({ loai: 'lt', cau: sua })).ma, 'chua-duyet'); assert.equal((await T.giao({ loai: 'lt', cau: [KHO.find((q) => q.bai === 'khtn9-bai12')] })).ma, 'chua-duyet');
  assert.equal((await T.giao({ loai: 'lt', cau: [LT[0], LT[0]] })).status, 400); assert.equal((await T.giao({ loai: 'lt', cau: [] })).status, 400); assert.equal((await T.giao({})).ma, 'thieu-viec');
});
test('Luyện tập: hỏi tiếng Anh, sai thì hỏi lại tiếng Việt; không lộ đáp án; gửi lại không tính hai lần', async () => {
  const T = await chuanBi(), { id, n } = await T.giao({ loai: 'lt', cau: LT, viec: ['sach'], luot: 2 }); assert.equal(n, 3, 'em chưa có phiếu đồng ý không nhận bài');
  let s = await T.a.post('/my-tasks/start', { id }); assert.equal(s.cau.vong, 1); assert.equal(s.cau.vi, ''); assert.equal(s.cau.en, LT[0].en); assert.ok(!/dung|vi2|hs|giai/.test(Object.keys(s.cau).join())); assert.ok(!JSON.stringify(s).includes(LT[0].vi2));
  const tl = (q, y) => T.a.post('/my-tasks/answer', { id, luot: s.luot, i: q.i, vong: q.vong, chon: cho(q, LT[q.i], y) }), D = LT.map((q) => q.dung), S = LT.map((q) => (q.dung + 1) % q.chon.length);
  let r = await tl(s.cau, D[0]); assert.equal(r.dung, true); let q = r.tiep.cau; assert.equal(q.i, 1);
  r = await tl(q, S[1]); assert.equal(r.dung, false); assert.equal(r.tiep.cau.vong, 2); assert.equal(r.tiep.cau.vi, LT[1].vi); assert.equal(r.tiep.cau.en, '');
  const lai = await tl(q, D[1]); assert.equal(lai.dung, false, 'gửi lại cùng lần hỏi giữ kết quả cũ'); assert.equal(mot(T, 'SELECT count(*) AS n FROM ev_answers WHERE i = 1').n, 1);
  r = await tl(r.tiep.cau, D[1]); assert.equal(r.dung, true); r = await tl(r.tiep.cau, S[2]); r = await tl(r.tiep.cau, S[2]); q = r.tiep.cau; assert.equal(q.i, 3);
  assert.equal((await T.a.post('/my-tasks/answer', { id, luot: s.luot, i: 3, vong: 2, chon: 0 })).ma, 'sai-buoc'); r = await tl(q, D[3]); assert.equal(r.tiep.cau, null);
  assert.ok((await T.a.post('/my-tasks/submit', { id, luot: s.luot, hoc: 99, diem: 99 })).ok); assert.ok((await T.a.post('/my-tasks/submit', { id, luot: s.luot })).ok, 'nộp trùng không lỗi');
  let k = await T.a.get('/my-tasks/result?id=' + id); assert.deepEqual(k.lan, { hoc: 3, hocMax: 4, anh: 2, anhMax: 4 }); assert.deepEqual(k.cau.map((x) => x.kq), ['dung', 'dung-viet', 'on-lai', 'dung']); assert.equal(k.xemDapAn, false); assert.ok(!JSON.stringify(k).includes(LT[2].vi2)); assert.equal(k.cau[2].dapAn, undefined);
  let m = (await T.a.get('/my-tasks')).bai[0]; assert.equal(m.tt, 'dang', 'còn việc đọc SGK'); assert.ok((await T.a.post('/my-tasks/done', { id, viec: 'sach' })).ok); assert.equal((await T.a.get('/my-tasks')).bai[0].tt, 'xong'); assert.equal((await T.a.post('/my-tasks/done', { id, viec: "x'); DROP" })).status, 400);
  s = await T.a.post('/my-tasks/start', { id }); assert.equal(s.n, 2); await T.a.post('/my-tasks/submit', { id, luot: s.luot }); k = await T.a.get('/my-tasks/result?id=' + id); assert.equal(k.xemDapAn, true); assert.equal(k.cau[2].vi2, LT[2].vi2); assert.equal(k.diem.dau.hoc, 3); assert.equal(k.diem.tot.hoc, 3); assert.equal((await T.a.post('/my-tasks/start', { id })).ma, 'het-luot');
  const t = (await T.g1.get('/task?id=' + id)); assert.deepEqual([t.dem.xong, t.dem.chua, t.dem.n], [1, 2, 3]); assert.equal(t.chuaPhieu.length, 1);
});
test('Quy định dùng AI: lưu đúng, mặc định không dùng, không lẫn với việc em làm; bài giao từ bản cũ vẫn mở được', async () => {
  const T = await chuanBi(), id = async (o) => (await T.giao({ viec: ['sach', 'tn'], ...o })).id, x = await id({ ai: 'khai' }), y = await id({}), z = await id({ ai: 'bay-ba' });
  const em = async (i) => (await T.a.get('/my-tasks')).bai.find((b) => b.id === i); assert.deepEqual([(await em(x)).ai, (await em(y)).ai, (await em(z)).ai], ['khai', 'khong', 'khong']); assert.deepEqual((await em(x)).viec, ['sach', 'tn']);
  assert.equal((await T.g1.get('/task?id=' + x)).bai.ai, 'khai'); assert.equal((await T.a.post('/my-tasks/done', { id: x, viec: 'ai-khai' })).status, 400);
  for (const v of ['sach', 'tn']) await T.a.post('/my-tasks/done', { id: x, viec: v }); assert.equal((await em(x)).tt, 'xong'); assert.equal((await T.giao({ ai: 'tra' })).ma, 'thieu-viec');
  db(T).prepare('UPDATE ev_assignments SET acts = ? WHERE id = ?').run('["sach","tn"]', y); assert.equal((await em(y)).ai, ''); assert.deepEqual((await em(y)).viec, ['sach', 'tn']);
});
test('Lấy điểm: không báo đúng sai, không đáp án tới khi hết mọi hạn; máy chủ chấm', async () => {
  const T = await chuanBi(), { id } = await T.giao({ loai: 'ld', cau: T.rieng }); let s = await T.a.post('/my-tasks/start', { id }); assert.equal(s.cau.length, 2); assert.ok(!/bí mật|"dung"|vi2/.test(JSON.stringify(s)));
  const C = [{ chon: [['đúng-1', 'r1'], ['sai-1', 'w1']] }, { chon: [['điện trở', '']] }]; const r = await T.a.post('/my-tasks/answer', { id, luot: s.luot, i: 0, chon: cho(s.cau[0], C[0], 1) }); assert.deepEqual(Object.keys(r).filter((x) => !['status', 'h'].includes(x)), ['ok']);
  s = await T.a.post('/my-tasks/start', { id }); assert.equal(s.daChon[0], cho(s.cau[0], C[0], 1), 'mở lại thấy lựa chọn cũ'); assert.equal(s.n, 1);
  assert.ok((await T.a.post('/my-tasks/submit', { id, luot: s.luot, chon: { 0: cho(s.cau[0], C[0], 0), 1: cho(s.cau[1], C[1], 0) } })).ok);
  let k = await T.a.get('/my-tasks/result?id=' + id); assert.deepEqual(k.lan, { hoc: 1, hocMax: 1, anh: 1, anhMax: 1 }); assert.equal(k.xemDapAn, false); assert.ok(!/bí mật|dapAn|"kq"/.test(JSON.stringify(k)));
  assert.equal((await T.a.post('/my-tasks/answer', { id, luot: s.luot, i: 0, chon: 0 })).ma, 'da-nop');
  const eb = T.ds1[1].id; await T.g1.post('/task/due', { id, em: [eb], han: han(3 * NGAY) }); hetGio(T, id); k = await T.a.get('/my-tasks/result?id=' + id); assert.equal(k.xemDapAn, false, 'bạn được gia hạn chưa hết hạn');
  db(T).prepare('UPDATE ev_targets SET due = NULL').run(); k = await T.a.get('/my-tasks/result?id=' + id); assert.equal(k.xemDapAn, true); assert.equal(k.cau[0].vi2, 'Giải thích bí mật');
});
test('Hết hạn giữa chừng: tính câu đã nhận, gia hạn thì làm tiếp được', async () => {
  const T = await chuanBi(), { id } = await T.giao({ loai: 'ld', cau: T.rieng }), s = await T.a.post('/my-tasks/start', { id }), d = cho(s.cau[0], { chon: [['đúng-1']] }, 0); await T.a.post('/my-tasks/answer', { id, luot: s.luot, i: 0, chon: d }); hetGio(T, id);
  assert.equal((await T.a.post('/my-tasks/answer', { id, luot: s.luot, i: 1, chon: 0 })).ma, 'het-han'); assert.equal((await T.b.post('/my-tasks/start', { id })).ma, 'het-han');
  let t = await T.g1.get('/task?id=' + id); assert.equal(t.em[0].tt, 'xong'); assert.deepEqual(t.em[0].diem.dau, { hoc: 1, hocMax: 1, anh: 0, anhMax: 1 }); assert.equal(t.em[1].tt, 'tre');
  assert.ok((await T.g1.post('/task/due', { id, em: [t.em[0].id, t.em[1].id], han: han() })).ok); assert.equal((await T.a.post('/my-tasks/start', { id })).luot, s.luot); assert.ok((await T.a.post('/my-tasks/answer', { id, luot: s.luot, i: 1, chon: 0 })).ok); assert.ok((await T.b.post('/my-tasks/start', { id })).ok);
  const x = await T.giao({ loai: 'ld', cau: T.rieng }), y = await T.a.post('/my-tasks/start', { id: x.id }); hetGio(T, x.id); const z = await T.a.post('/my-tasks/submit', { id: x.id, luot: y.luot, chon: { 0: d, 1: 0 } }); assert.equal(z.tre, true); assert.equal(mot(T, 'SELECT count(*) AS n FROM ev_answers WHERE attempt_id = ?', y.luot).n, 0, 'câu gửi sau hạn không được tính');
});
test('Quyền: lớp khác, bạn khác, chưa có phiếu, chưa đăng nhập, bài nháp, bài chưa mở', async () => {
  const T = await chuanBi(), { id } = await T.giao({ loai: 'ld', cau: T.rieng, em: [T.ds1[0].id] }), c = await T.vao(T.e2[0]);
  for (const [p, b] of [['/task/due', { han: han() }], ['/task/note', { em: T.ds1[0].id, nx: 'x' }], ['/task/delete', {}], ['/task/export', {}], ['/task/add', { em: [T.ds1[1].id] }]]) { assert.equal((await T.g2.post(p, { id, ...b })).status, 404, p); assert.equal((await T.a.post(p, { id, ...b })).status, 403, p); assert.equal((await T.qt.post(p, { id, ...b })).status, 403, p); }
  for (const p of ['/task?id=' + id, '/task/student?id=' + id + '&em=' + T.ds1[0].id]) { assert.equal((await T.g2.get(p)).status, 404); assert.equal((await T.a.get(p)).status, 403); assert.equal((await may(T.env).get(p)).status, 401); assert.equal((await T.qt.get(p)).status, 403); }
  assert.equal((await T.g2.post('/task', { lop: T.l1, bai: 'khtn9-bai11', ten: 'x', viec: ['sach'], han: han(), em: 'ca-lop' })).status, 404); assert.equal((await T.g1.post('/task', { lop: T.l1, bai: 'khtn9-bai11', ten: 'x', viec: ['sach'], han: han(), em: [T.ds2[0].id] })).status, 404);
  const s = await T.a.post('/my-tasks/start', { id }); for (const m of [T.b, c]) { assert.equal((await m.post('/my-tasks/start', { id })).status, 404); assert.equal((await m.post('/my-tasks/answer', { id, luot: s.luot, i: 0, chon: 0 })).status, 404); assert.equal((await m.get('/my-tasks/result?id=' + id)).status, 404); assert.equal((await m.get('/my-tasks')).bai.length, 0); }
  const x = await T.giao({ viec: ['sach'] }); assert.equal((await T.b.post('/my-tasks/submit', { id: x.id, luot: s.luot })).status, 404, 'không nộp được lượt của bạn'); assert.equal((await T.g2.get('/items')).cau.length, 0); assert.equal((await T.a.get('/items')).status, 403); assert.equal((await T.g2.post('/item/delete', { id: T.rieng[0] })).ok, true); assert.equal((await T.g1.get('/items')).cau.length, 2);
  assert.equal((await T.g2.post('/task', { lop: T.l2, bai: 'khtn9-bai11', ten: 'x', viec: [], loai: 'ld', cau: T.rieng, han: han(), em: 'ca-lop' })).ma, 'chua-duyet', 'không dùng câu của người khác');
  const n = await T.giao({ viec: ['sach'], nhap: true }), f = await T.giao({ viec: ['sach'], mo: Date.now() + 3600e3, han: han(2 * NGAY) }); for (const k of [n.id, f.id]) assert.equal((await T.b.post('/my-tasks/done', { id: k, viec: 'sach' })).status, 404); assert.ok((await T.giao({ id: n.id, viec: ['sach'] })).ok); assert.equal((await T.b.post('/my-tasks/done', { id: n.id, viec: 'sach' })).status, 200); assert.equal((await T.giao({ id: n.id, viec: ['tn'] })).ma, 'da-giao');
  assert.equal((await T.g1.post('/task', { lop: T.l1, bai: 'khtn9-bai11', ten: 'x', viec: ['sach'], han: han(), em: [T.ds1[3].id] })).ma, 'khong-em', 'em chưa có phiếu'); assert.equal((await T.giao({ viec: ['sach'], han: Date.now() - 1 })).ma, 'sai-han');
});
test('40 học sinh mẫu nộp cùng lúc: đủ 40, không trùng', async () => {
  const T = await chuanBi(); const the = (await T.g1.post('/class/students', { lop: T.l1, n: 37 })).the, L = (await T.g1.get('/class?id=' + T.l1)).em; await T.dongY(T.g1, T.l1, L.filter((x) => !x.dongY).map((x) => x.id));
  const ms = [T.a, T.b, await T.vao(T.e1[2])]; for (const t of the) ms.push(await T.vao(t)); assert.equal(ms.length, 40); const { id, n } = await T.giao({ loai: 'ld', cau: T.rieng }); assert.equal(n, 41);
  await Promise.all(ms.map(async (m) => { const [s] = await Promise.all([m.post('/my-tasks/start', { id }), m.post('/my-tasks/start', { id })]); const chon = { 0: 0, 1: 1 }; const r = await Promise.all([m.post('/my-tasks/submit', { id, luot: s.luot, chon }), m.post('/my-tasks/submit', { id, luot: s.luot, chon })]); assert.ok(r.every((x) => x.ok)); }));
  assert.equal(mot(T, 'SELECT count(*) AS n FROM ev_attempts WHERE end_at IS NOT NULL').n, 40); assert.equal(mot(T, 'SELECT count(*) AS n FROM ev_answers').n, 80); const t = await T.g1.get('/task?id=' + id); assert.deepEqual([t.dem.xong, t.dem.chua], [40, 1]); assert.equal((await T.g1.get('/today')).bai[0].dem.xong, 40);
});
test('Nhận xét, xuất, nhật kí; xoá em, rút đồng ý, xoá lớp thì sạch mọi bảng', async () => {
  const T = await chuanBi(), { id } = await T.giao({ loai: 'ld', cau: T.rieng, viec: ['sach'] }), e = T.ds1[0].id; for (const m of [T.a, T.b]) { const s = await m.post('/my-tasks/start', { id }); await m.post('/my-tasks/submit', { id, luot: s.luot, chon: { 0: 0 } }); await m.post('/my-tasks/done', { id, viec: 'sach' }); }
  await T.g1.post('/task/note', { id, em: e, nx: 'Em làm tốt phần đọc số.' }); assert.equal((await T.a.get('/my-tasks')).bai[0].nx, 'Em làm tốt phần đọc số.'); assert.equal((await T.b.get('/my-tasks')).bai[0].nx, ''); assert.equal((await T.a.get('/my-data')).baiCoGiao[0].nhanXet, 'Em làm tốt phần đọc số.');
  assert.equal((await T.g1.post('/task/export', { id })).em.length, 3); const vs = (await T.qt.get('/admin/audit')).viec; for (const v of ['giao-bai', 'nhan-xet', 'xuat-ket-qua']) assert.ok(vs.some((x) => x.viec === v), v); assert.ok(!/đọc số/.test(JSON.stringify(vs)), 'nhật kí không chép nội dung');
  const dem = (u) => ['ev_answers', 'ev_attempts', 'ev_targets'].map((t) => mot(T, 'SELECT count(*) AS n FROM ' + t + ' WHERE user_id = ?', u).n).join(); assert.notEqual(dem(e), '0,0,0');
  await T.g1.post('/class/consent', { lop: T.l1, em: [e], trangThai: 'rut' }); assert.equal(dem(e), '0,0,0'); await T.g1.post('/class/student-delete', { lop: T.l1, em: [T.ds1[1].id] }); assert.equal(dem(T.ds1[1].id), '0,0,0');
  await T.g1.post('/class/delete', { lop: T.l1, goLai: '9A2' }); for (const t of ['ev_assignments', 'ev_targets', 'ev_attempts', 'ev_answers']) assert.equal(mot(T, 'SELECT count(*) AS n FROM ' + t).n, 0, t); assert.equal((await T.g1.get('/items')).cau.length, 2, 'câu riêng của thầy cô vẫn còn');
});
test('Sao lưu và khôi phục đủ năm bảng mới', async () => {
  const T = await chuanBi(), { id } = await T.giao({ loai: 'lt', cau: LT }), s = await T.a.post('/my-tasks/start', { id }); await T.a.post('/my-tasks/answer', { id, luot: s.luot, i: 0, vong: 1, chon: 0 }); const goi = []; let sau = { bang: 0, tu: 0 }; const ma = 'ab'.repeat(8); while (sau) { const r = await T.qt.post('/admin/backup', { ma, i: goi.length, ...sau }); assert.ok(r.ok, r.error); goi.push(r.goi); sau = r.sau; }
  const env = taoEnv(), m = may(env); for (let i = 0; i < goi.length; i++) assert.ok((await m.post('/restore', { ma: KHOA_MAU.SETUP_CODE, id: ma, i, goi: goi[i] })).ok); for (const t of ['ev_assignments', 'ev_targets', 'ev_attempts', 'ev_answers', 'ev_private_items']) assert.deepEqual(env.DB.raw.prepare('SELECT * FROM ' + t).all(), db(T).prepare('SELECT * FROM ' + t).all(), t);
});
test('Nâng từ 2.5 lên 2.6: tài khoản, tiến độ còn nguyên; chạy lại, quay lại được; thiếu bảng thì báo rõ', async () => {
  const T = await truongMau(), a = await T.vao(T.e1[0]), f = (n) => fs.readFileSync('db/migrations/' + n + '.sql', 'utf8'); db(T).exec(f('0003_quay_lai')); assert.equal((await T.g1.get('/today')).ma, 'chua-nang-cap');
  await a.post('/sync', { ops: [{ id: 'a'.repeat(24), k: 'sgk.prog', r: 0, v: '{"xp":7}' }] }); const n = mot(T, 'SELECT count(*) AS n FROM ev_users').n; db(T).exec(f('0003_giao_bai')); db(T).exec(f('0003_giao_bai')); assert.equal(mot(T, 'SELECT count(*) AS n FROM ev_users').n, n); assert.equal((await a.get('/sync')).muc[0].v, '{"xp":7}'); assert.deepEqual((await T.g1.get('/today')).bai, []);
  db(T).exec(f('0003_quay_lai')); assert.equal((await a.get('/sync')).muc[0].v, '{"xp":7}');
});
test('Câu lấy điểm: kiểm tra trước khi lưu, nháp thì không giao được', async () => {
  const T = await chuanBi(), g = { bai: 'khtn9-bai11', mon: 'hoc', vi: 'Hỏi?', chon: [['a', ''], ['b', '']], dung: 1 }; for (const x of [{ vi: '' }, { chon: [['a', '']] }, { chon: [['a', ''], ['A', '']] }, { dung: 5 }, { dung: 'x' }, { bai: '../x' }]) assert.equal((await T.g1.post('/item', { ...g, ...x })).status, 400, JSON.stringify(x));
  const { id } = await T.g1.post('/item', g); assert.equal((await T.giao({ loai: 'ld', cau: [id] })).ma, 'chua-duyet'); await T.g1.post('/item', { ...g, id, xacNhan: true }); assert.ok((await T.giao({ loai: 'ld', cau: [id] })).ok);
});

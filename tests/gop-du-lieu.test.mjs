import test from 'node:test'; import assert from 'node:assert/strict'; import '../js/gop-du-lieu.js'; import { KHOA } from '../server/duong-goi.js';
const G = globalThis.GopDuLieu, J = JSON.stringify, P = JSON.parse, g = (k, b, l, r) => P(G.gop(k, b && J(b), J(l), J(r)));
test('Danh sách khoá ở trình duyệt và máy chủ giống nhau', () => assert.deepEqual([...G.KHOA], KHOA));
test('Hai máy cùng học: XP cộng phần tăng của cả hai, bài tốt hơn được giữ, ngày học hợp lại', () => {
  const b = { xp: 100, days: ['2026-12-01'], best: { a: { kem: { s: 3, t: 5 } } } };
  const o = g('sgk.prog', b, { xp: 110, days: ['2026-12-01', '2026-12-03'], best: { a: { kem: { s: 5, t: 5 } } } }, { xp: 130, days: ['2026-12-01', '2026-12-02'], best: { a: { kem: { s: 4, t: 5 } }, c: { x: { s: 1, t: 2 } } } });
  assert.equal(o.xp, 140); assert.deepEqual(o.days, ['2026-12-01', '2026-12-02', '2026-12-03']); assert.deepEqual(o.best, { a: { kem: { s: 5, t: 5 } }, c: { x: { s: 1, t: 2 } } });
});
test('Lần đầu chưa có bản gốc: lấy XP lớn hơn, không cộng đôi', () => assert.equal(g('sgk.prog', null, { xp: 50, days: [], best: {} }, { xp: 80, days: [], best: {} }).xp, 80));
test('Chỉ một bên đổi thì lấy bên đó, kể cả khi bỏ đánh dấu từ', () => {
  assert.deepEqual(g('sgk.words', { a: 1, b: 2 }, { b: 2 }, { a: 1, b: 2 }), { b: 2 });
  assert.deepEqual(g('sgk.words', { a: 1, b: 2 }, { b: 2 }, { a: 1, b: 2, c: 3 }), { b: 2, c: 3 });
});
test('Thẻ ôn từ: lấy thẻ ôn nhiều hơn, cộng số lượt', () => assert.deepEqual(g('sgk.srs', { w: { b: 1, d: 10, w: 0, n: 1 }, '~': { r: 1 } }, { w: { b: 2, d: 13, w: 0, n: 2 }, '~': { r: 2 } }, { w: { b: 0, d: 11, w: 2, n: 3 }, '~': { r: 3 } }), { w: { b: 0, d: 11, w: 2, n: 4 }, '~': { r: 4 } }));
test('Từ tự thêm: hợp hai danh sách, bỏ từ đã xoá', () => assert.deepEqual(g('sgk.mywords', [{ w: 'a' }, { w: 'b' }], [{ w: 'a' }, { w: 'c' }], [{ w: 'a' }, { w: 'b' }, { w: 'd' }]), [{ w: 'a' }, { w: 'c' }, { w: 'd' }]));
test('Nhiệm vụ ngày khác nhau: lấy ngày mới hơn', () => assert.equal(g('sgk.quests', null, { d: '2026-12-02' }, { d: '2026-12-10' }).d, '2026-12-10'));
test('Dữ liệu hỏng, rỗng không làm hỏng máy này', () => { assert.equal(G.gop('sgk.prog', null, '{"xp":1}', 'hỏng{'), '{"xp":1}'); assert.equal(G.gop('sgk.prog', null, null, null), null); assert.equal(G.gop('sgk.grade', null, '8', '9'), '9'); });
test('Biệt danh không rời máy, và được trả lại khi nhận về', () => { const s = G.sach('sgk.prog', '{"nick":"Mẫu","xp":1}'); assert.ok(!/Mẫu/.test(s)); assert.equal(P(G.tra('sgk.prog', s, '{"nick":"Mẫu"}')).nick, 'Mẫu'); });

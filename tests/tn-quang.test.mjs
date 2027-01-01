/* Ba thí nghiệm ánh sáng (js/tn-quang.js): số đo theo định luật khúc xạ và công thức thấu kính mỏng; làm trọn kịch bản. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { load } from './_load.mjs';
const W = load(['js/optics-lab.js', 'js/optics-lens.js', 'js/khung-tn.js', 'js/tn-quang.js']), K = W.KhungTN, D = W.TnQuang, sin = (x) => Math.sin(x * Math.PI / 180), gan = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, a + ' ≠ ' + b);
/* làm theo các nút tới khi bước đo sẵn sàng */
const toi = (kb, may, r) => { for (let i = 0; i < 12; i++) { const v = kb.viec(may, r); if (v.san) return v; v.lam(); } throw new Error('không tới được lần ' + r); };
test('khúc xạ: n₁ sin i = n₂ sin r ở cả hai chiều, kể cả 0° và 85°', () => {
  for (const i of [0, 10, 20, 40, 60, 80, 85]) { const m = D.khucXa(i, false); gan(sin(i), 1.5 * sin(m.r)); assert.ok(m.r <= i && m.R >= 0 && m.R < 1); } for (const i of [0, 10, 20, 30, 41]) gan(1.5 * sin(i), sin(D.khucXa(i, true).r));
  [13, 25, 35, 41].forEach((r, k) => gan(D.khucXa(D.GOC[k], false).r, r, 0.5));
});
test('phản xạ toàn phần: còn tia ở 41°, mất từ 42°; phản xạ mạnh dần', () => {
  assert.equal(D.GH, 42); assert.ok(D.khucXa(41, true).r > 75); for (const i of [42, 50, 60, 85]) { const m = D.khucXa(i, true); assert.equal(m.r, null); assert.equal(m.R, 1); } let t = 0; for (const i of [20, 30, 38, 40, 41]) { const R = D.khucXa(i, true).R; assert.ok(R > t && R < 1); t = R; }
});
test('đọc góc: lệch tối đa 1°, nhận ra lỗi đo từ mặt kính và lỗi ghi góc tới', () => {
  for (const [v, r, i, dat] of [[13, 13.2, 20, 1], [14, 13.2, 20, 1], [15, 13.2, 20, 0], [25, 25.4, 40, 1], [41, 41, 80, 1], [-5, 13.2, 20, 0], [999, 13.2, 20, 0]]) assert.equal(D.chamGoc(v, r, i, 1) === '', !!dat, v + ' ' + r);
  assert.match(D.chamGoc(77, 13.2, 20, 1), /pháp tuyến/); assert.match(D.chamGoc(20, 13.2, 20, 1), /góc tới/); assert.match(D.chamGoc(5, 13.2, 20, 2), /sau số 10/); assert.equal(D.TP.cham(41, {}, 2, 1), ''); assert.equal(D.TP.cham(42, {}, 2, 1), ''); assert.notEqual(D.TP.cham(45, {}, 2, 1), '');
});
test('thấu kính: 1/f = 1/d + 1/d′; ảnh thật rõ đúng ở d′; d < f và kính phân kì cho ảnh ảo', () => {
  for (const [f, d, s, k] of [[10, 30, 15, -0.5], [10, 20, 20, -1], [10, 15, 30, -2], [10, 25, 50 / 3, -2 / 3], [10, 12, 60, -5]]) { const m = D.anh(f, d, s); assert.ok(m.that); gan(m.dp, s); gan(m.k, k); gan(m.nhoe, 0); assert.ok(D.anh(f, d, s - 3).nhoe > 0.04); }
  let m = D.anh(10, 5, 20); assert.ok(!m.that); gan(m.k, 2); m = D.anh(-10, 20, 20); assert.ok(!m.that); gan(m.k, 1 / 3); m = D.anh(10, 10, 20); assert.equal(m.dp, null); assert.ok(!m.that);
});
test('đáp án của từng lần đo khớp với số tính được', () => {
  D.DO.forEach((c, r) => { const may = D.TK.may(), v = toi(D.TK, may, r), k = Math.abs(D.anh(c.f, c.d, 1).k); assert.equal(v.dung, k > 1.001 ? 0 : k < 0.999 ? 1 : 2); assert.equal(may.d, c.d); assert.equal(may.f, c.f); });
  for (let r = 0; r < 4; r++) { const may = D.TP.may(); toi(D.TP, may, r); assert.equal(may.i, D.TG[r]); } for (const i of [0, 39, 43, 50, 85]) { const may = D.TP.may(); may.i = i; toi(D.TP, may, 2); assert.equal(may.i, 42); }
});
test('làm trọn ba kịch bản, bảng và hình không có ô lỗi', () => {
  for (const [kb, so] of [[D.KX, ['13', '25', '35', '41']], [D.TP, [null, null, '42', null]], [D.TK, [null, null, null, null, null]]]) {
    let S = K.doan(K.moi(kb.muc.length), 0); const may = kb.may(); kb.bang(S); kb.doThi(S);
    so.forEach((x, r) => { const v = toi(kb, may, K.lan(S)); S = x === null ? K.chonDo(S, v.dung, v, kb.giaTri(may, r, r)) : K.ghi(S, x, v.san, (n, sai) => kb.cham(n, may, r, sai)); assert.doesNotMatch(JSON.stringify(kb.bang(S)) + kb.doThi(S), /NaN|undefined|Infinity/); });
    assert.equal(S.buoc, 'nx'); for (const c of kb.nhanXet) S = K.tra(S, c.dung, kb.nhanXet); assert.equal(S.buoc, 'kl'); assert.ok(kb.ketLuan(S.so, true).q[1]);
  }
});
test('câu có đủ hai thứ tiếng; không còn bản cũ; ba ảnh đại diện riêng', () => {
  for (const kb of [D.KX, D.TP, D.TK]) for (const c of [kb.duDoan, ...kb.nhanXet]) { assert.ok(c.q[0] && c.q[1] && c.chon[c.dung]); c.chon.forEach((x) => assert.ok(x[0] && x[1])); }
  for (const id of ['olab-halfdisk', 'olab-tir', 'olens-object']) assert.ok(W.LabSims[id].khung, id); assert.doesNotMatch(fs.readFileSync('js/tn-quang.js', 'utf8'), /onclick|<script/); for (const k of ['khucxa', 'phanxa', 'thaukinh']) assert.ok(fs.statSync('img/bia/' + k + '.webp').size < 90000, k);
});

/* Khung thí nghiệm dùng chung (js/khung-tn.js) và thí nghiệm định luật Ohm (js/tn-ohm.js). */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { load } from './_load.mjs';
const W = load(['js/optics-lab.js', 'js/circuit-lab.js', 'js/circuit-ui.js', 'js/khung-tn.js', 'js/tn-ohm.js']), K = W.KhungTN, O = W.TnOhm, NX = O.KB.nhanXet;
const gan = (a, b, e = 2e-3) => assert.ok(Math.abs(a - b) <= e, a + ' ≠ ' + b);
test('mạch Hình 11.2: số chỉ theo bộ giải mạch, 8 bộ số bình thường, giới hạn, bất thường', () => {
  for (const [dong, rb, U, I] of [[true, 18, 3, 0.5], [true, 6, 6, 1], [true, 2, 9, 1.5], [true, 0, 12, 2], [true, 20, 72 / 26, 12 / 26], [false, 0, 0, 0], [false, 20, 0, 0], [true, -5, 12, 2]]) { const m = O.doMach(dong, rb); gan(m.U, U, 4e-3); gan(m.I, I); }
  for (const u of O.MUC.slice(1)) { gan(O.doMach(true, O.rbCho(u)).U, u, 4e-3); assert.ok(O.rbCho(u) >= 0 && O.rbCho(u) <= 20); }
});
test('không số chỉ nào vượt giới hạn đo; quá thang thì kim chạm chốt', () => { for (let r = 0; r <= 20; r += 0.5) { const m = O.doMach(true, r); assert.ok(m.U <= 15 && m.I <= 3); } assert.equal(K.goc(0, 3), -50); assert.equal(K.goc(3, 3), 50); assert.ok(K.goc(99, 3) < 56); assert.ok(K.goc(-9, 3) > -56); });
test('chỉ mở ô nhập khi dụng cụ đúng mức', () => { assert.ok(O.san({ dong: false, rb: 20 }, 0)); assert.ok(!O.san({ dong: true, rb: 20 }, 0)); assert.ok(!O.san({ dong: false, rb: 18 }, 1)); assert.ok(!O.san({ dong: true, rb: 17 }, 1)); assert.ok(O.san({ dong: true, rb: 18 }, 1)); assert.ok(!O.san({ dong: true, rb: 18 }, 2)); assert.ok(!O.san({ dong: true, rb: 18 }, -1)); });
test('đầu hành trình cách mức 3 V hơn khoảng hút 0,2 V: học sinh phải tự kéo', () => { assert.ok(3 - O.doMach(true, 20).U > 0.2); });
test('đọc số: dấu phẩy, dấu chấm; chữ, bỏ trống, 1e3 thì không nhận', () => { assert.equal(K.docSo(' 0,5 '), 0.5); assert.equal(K.docSo('1.5'), 1.5); assert.equal(K.docSo('0'), 0); for (const x of ['', 'abc', '1e3', '0,5A', '1,2,3', ' ']) assert.equal(K.docSo(x), null, x); });
test('gợi ý: sai lần đầu nói về vạch chia, lần hai cụ thể hơn, không nêu thẳng đáp số', () => { const m = { dong: true, rb: 18 }; assert.equal(O.cham(0.5, m, 1, 1), ''); assert.equal(O.cham(0.55, m, 1, 1), ''); assert.match(O.cham(0.8, m, 1, 1), /Mỗi vạch nhỏ là 0,1 A/); assert.match(O.cham(0.8, m, 1, 2), /kim qua 5 vạch nhỏ/); assert.doesNotMatch(O.cham(0.8, m, 1, 2), /0,5/); assert.match(O.cham(3, { dong: true, rb: 6 }, 2, 2), /đúng số 1/); });
test('trạng thái: ghi đúng hàng, không ghi khi chưa sẵn sàng, đo lại đúng ô', () => {
  let S = K.doan(K.moi(5), 1); assert.equal(S.buoc, 'do'); const dung = () => '', sai = () => 'gợi ý';
  assert.equal(K.ghi(S, '0', false, dung), S); assert.equal(K.ghi(S, 'abc', true, dung).so[0], null); const x = K.ghi(S, '9', true, sai); assert.equal(x.sai, 1); assert.equal(x.so[0], null); assert.equal(x.nhap, '9');
  for (const v of ['0', '0,5', '1', '1,5']) S = K.ghi(S, v, true, dung); assert.equal(K.lan(S), 4); assert.equal(S.buoc, 'do'); S = K.ghi(S, '2', true, dung); assert.equal(S.buoc, 'nx'); assert.deepEqual([...S.so], [0, 0.5, 1, 1.5, 2]);
  const d = K.doLai(S, 2); assert.equal(d.buoc, 'do'); assert.equal(K.lan(d), 2); assert.equal(d.so[4], 2); assert.equal(K.ghi(d, '1,02', true, dung).so[2], 1.02); assert.equal(K.ghi(S, '7', true, dung), S);
  assert.equal(K.tra(S, 0, NX).nx, 0); assert.equal(K.tra(S, 0, NX).loi, NX[0].goiY); for (const c of NX) S = K.tra(S, c.dung, NX); assert.equal(S.buoc, 'kl');
});
test('câu hướng dẫn ngắn, có đủ tiếng Anh; hàng U/I và đường thẳng chỉ hiện sau khi em trả lời', () => {
  for (const c of [O.KB.duDoan, ...NX]) { assert.ok(c.q[0] && c.q[1]); assert.ok(c.chon[c.dung]); c.chon.forEach((x) => assert.ok(x[0] && x[1])); }
  const S = Object.assign(K.moi(5), { buoc: 'nx', so: [0, 0.5, 1, 1.5, 2] }); assert.equal(O.KB.bang(S).length, 2); assert.doesNotMatch(O.KB.doThi(S), /thang/); S.nx = 2; assert.equal(O.KB.bang(S).length, 3); assert.match(O.KB.doThi(S), /thang/); assert.match(O.KB.ketLuan(S.so, true).goiY, /R ≈ 6 Ω/);
});
test('mã nội tuyến, phông từ mạng: không có; đường dẫn circ-ohm giữ nguyên, bảng lắp mạch còn dùng được', () => {
  for (const f of ['js/khung-tn.js', 'js/tn-ohm.js', 'css/khung-tn.css']) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /https?:\/\/|on(click|submit)="|<style|<script/); assert.ok(W.LabSims['circ-ohm'].khung); assert.equal(typeof W.LabSims['circ-tu-lap'].fn, 'function');
  assert.match(fs.readFileSync('js/interactive.js', 'utf8'), /page: 54, after: 'activity', id: 'circ-ohm'/);
});

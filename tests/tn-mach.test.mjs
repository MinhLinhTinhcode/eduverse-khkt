/* Mạch nối tiếp, song song Bài 12 (js/tn-mach.js): số đo theo bộ giải mạch, khớp Bảng 12.1, 12.2; làm trọn kịch bản. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { load } from './_load.mjs';
const W = load(['js/optics-lab.js', 'js/circuit-lab.js', 'js/circuit-ui.js', 'js/khung-tn.js', 'js/tn-ohm.js', 'js/tn-mach.js']), K = W.KhungTN, D = W.TnMach, gan = (a, b, e = 1e-3) => assert.ok(Math.abs(a - b) <= e, a + ' ≠ ' + b);
test('nối tiếp: hai ampe kế luôn bằng nhau, I = 12/(x + y); hở mạch thì 0; khớp Bảng 12.1', () => {
  for (const [x, y] of [[6, 10], [6, 16], [10, 16], [1, 1], [1000, 0.5]]) { const m = D.noiTiep(true, x, y); gan(m.a1, 12 / (x + y)); assert.equal(m.a1, m.a2); } const h = D.noiTiep(false, 6, 10); assert.equal(h.a1, 0); assert.equal(h.a2, 0);
  D.CAP.forEach(([i, j], k) => { const I = D.noiTiep(true, D.R[i], D.R[j]).a1; gan(I, [0.75, 0.54, 0.46][k], 0.006); assert.ok(I < 1.5); });
});
test('song song: A₁ = A₂ + A₃; mỗi nhánh 6/R; khớp Bảng 12.2', () => {
  for (const [x, y] of [[10, 6], [6, 6], [20, 40], [1000, 6], [3, 300]]) { const m = D.songSong(true, x, y); gan(m.a2, 6 / x); gan(m.a3, 6 / y); gan(m.a1, m.a2 + m.a3, 2e-3); } const m = D.songSong(true, ...D.P); gan(m.a1, 1.6); gan(m.a2, 0.6); gan(m.a3, 1); const h = D.songSong(false, 10, 6); assert.deepEqual([h.a1, h.a2, h.a3], [0, 0, 0]);
});
test('chạm điện trở để ngoài: tới đúng cặp cần đo; chạm điện trở đang lắp thì không đổi', () => {
  for (let c = 0; c < 3; c++) for (let can = -1; can < 3; can++) for (let x = 0; x < 3; x++) { const m = D.thay(c, x, can); assert.ok(D.CAP[m].includes(x)); if (D.CAP[c].includes(x)) assert.equal(m, c); else if (can >= 0 && can !== c) assert.equal(m, can); }
});
test('đọc kim: nhận số đúng vạch gần nhất, nhắc dần khi sai', () => {
  for (const [v, I, max, dat] of [[0.75, 0.75, 1.5, 1], [0.55, 0.5455, 1.5, 1], [0.45, 0.4615, 1.5, 1], [0.46, 0.4615, 1.5, 1], [0.5, 0.5455, 1.5, 0], [0.6, 0.6, 3, 1], [1.6, 1.6, 3, 1], [1.7, 1.6, 3, 0], [16, 1.6, 3, 0], [0, 0.75, 1.5, 0]]) assert.equal(D.chamKim(v, I, max, 1) === '', !!dat, v + ' / ' + I);
  assert.match(D.chamKim(9, 0.75, 1.5, 1), /0,05 A/); assert.match(D.chamKim(9, 0.75, 1.5, 2), /số 0,5: kim ở gần vạch nhỏ thứ 5/); assert.match(D.chamKim(9, 1, 3, 2), /đúng số 1/);
});
test('làm trọn hai kịch bản; A₂ ghi đúng số em đã đọc ở A₁; đo lại đúng ô', () => {
  let kb = D.NT, may = kb.may(), S = K.doan(K.moi(6), 1); const lam = () => { for (let i = 0; i < 5; i++) { const v = kb.viec(may, K.lan(S)); if (v.san) return v; v.lam(); } }, go = (t) => { const v = lam(), r = K.lan(S); S = K.ghi(S, t, v.san, (x, s) => kb.cham(x, may, r, s)); }, cham = (i) => { const v = lam(); S = K.chonDo(S, i, v, kb.giaTri(may, S.so, K.lan(S))); };
  assert.match(kb.viec(may, 0).q[0], /đóng mạch/); go('0,75'); cham(0); assert.ok(S.loi); cham(1); assert.match(kb.viec(may, 2).q[0], /R₃/); go('0,55'); cham(1); go('0,45'); cham(1); assert.equal(S.buoc, 'nx'); assert.deepEqual([...S.so], [0.75, 0.75, 0.55, 0.55, 0.45, 0.45]); for (const r of kb.bang(S)) assert.ok(!r.i.includes(-1), 'hết đo thì không ô nào được tô');
  const d = K.doLai(S, 2); assert.equal(K.lan(d), 2); assert.match(kb.viec(may, 2).q[0], /R₁/); for (const c of kb.nhanXet) S = K.tra(S, c.dung, kb.nhanXet); assert.equal(S.buoc, 'kl');
  kb = D.SS; may = kb.may(); S = K.doan(K.moi(3), 0); go('0,6'); go('1'); go('1,6'); assert.equal(S.buoc, 'nx'); assert.match(kb.ketLuan(S.so, false).goiY, /0,60 \+ 1,00 = 1,60 A.*chưa đúng/);
});
test('câu có đủ hai thứ tiếng, không mã nội tuyến, mã thí nghiệm giữ nguyên, không còn bảng nối dây', () => {
  for (const kb of [D.NT, D.SS]) for (const c of [kb.duDoan, ...kb.nhanXet]) { assert.ok(c.q[0] && c.q[1] && c.chon[c.dung]); c.chon.forEach((x) => assert.ok(x[0] && x[1])); } assert.doesNotMatch(fs.readFileSync('js/tn-mach.js', 'utf8'), /https?:\/\/|on(click|submit)="|<style|<script/); for (const id of ['circ-series', 'circ-parallel']) assert.ok(W.LabSims[id].khung);
});

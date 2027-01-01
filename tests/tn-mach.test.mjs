/* Thí nghiệm Bài 12 (js/tn-mach.js): số đo theo bộ giải mạch, hai kịch bản trên khung dùng chung. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { load } from './_load.mjs';
const W = load(['js/optics-lab.js', 'js/circuit-lab.js', 'js/circuit-ui.js', 'js/khung-tn.js', 'js/tn-ohm.js', 'js/tn-den.js', 'js/tn-mach.js']), K = W.KhungTN, D = W.TnMach, gan = (a, b, e = 1e-3) => assert.ok(Math.abs(a - b) <= e, a + ' ≠ ' + b);
test('nối tiếp: A₁ = A₂ = 12/(Ra + Rb); hở mạch thì 0', () => {
  for (const [a, b] of [[6, 10], [6, 16], [10, 16], [1, 1000], [500, 500], [6, 6]]) { const I = D.noiTiep(true, a, b); gan(I[0], 12 / (a + b)); assert.equal(I[0], I[1]); assert.deepEqual([...D.noiTiep(false, a, b)], [0, 0]); }
  for (const [c, v] of [[0, 0.75], [1, 0.545], [2, 0.462]]) { const I = D.noiTiep(true, D.R1[D.CAP[c][0]], D.R1[D.CAP[c][1]]); gan(I[0], v); assert.ok(I[0] < 1.5, 'trong thang đo'); assert.ok(!D.CAP[c].includes(D.KHAY[c])); }
});
test('song song: A₁ = A₂ + A₃, nhánh điện trở nhỏ có dòng lớn; hở mạch thì 0', () => {
  for (const [a, b] of [[10, 6], [6, 6], [6, 10], [1000, 4], [20, 30]]) { const I = D.songSong(true, a, b); gan(I[1], 6 / a); gan(I[2], 6 / b); gan(I[0], I[1] + I[2], 2e-4); if (a !== b) assert.equal(I[1] > I[2], a < b); assert.deepEqual([...D.songSong(false, a, b)], [0, 0, 0]); }
  const I = D.songSong(true, ...D.R2); gan(I[0], 1.6); gan(I[1], 0.6); gan(I[2], 1); assert.ok(I[0] < 3);
});
test('chấm số đọc: lệch tối đa nửa vạch; sai lần hai gợi ý cụ thể', () => {
  for (const [v, I, dung] of [[1.6, 1.6, 1], [1.55, 1.6, 1], [1.5, 1.6, 0], [0.6, 0.6, 1], [6, 0.6, 0], [1, 1, 1], [-1, 1, 0]]) assert.equal(D.cham(v, I, 1) === '', !!dung, v + '/' + I); assert.match(D.cham(5, 1.6, 2), /số 1: kim qua 6 vạch/); assert.match(D.cham(5, 1, 2), /đúng số 1/);
});
test('nối tiếp: đi hết ba cặp, trả lời sai thì chưa ghi, làm lại đúng lần', () => {
  const kb = D.KB1, m = kb.may(); let S = K.doan(K.moi(3), 0); assert.match(kb.viec(m, 0).q[0], /đóng mạch/); kb.viec(m, 0).lam();
  for (const r of [0, 1, 2]) { let v = kb.viec(m, r); if (r) { assert.ok(!v.chon); v.lam(); v = kb.viec(m, r); } assert.equal(K.chonDo(S, 0, v, kb.giaTri(m)).so[r], null); S = K.chonDo(S, 1, v, kb.giaTri(m)); }
  assert.equal(S.buoc, 'nx'); assert.deepEqual([...kb.bang(S)[2].o], ['0,75', '0,55', '0,46']); assert.deepEqual([...kb.bang(S)[2].o], [...kb.bang(S)[3].o]); for (const c of kb.nhanXet) S = K.tra(S, c.dung, kb.nhanXet); assert.equal(S.buoc, 'kl'); S = K.doLai(S, 0); assert.match(kb.viec(m, 0).q[0], /R₁/);
});
test('song song: mỗi lần hỏi đúng một ampe kế, không lộ số', () => {
  const kb = D.KB2, m = kb.may(); let S = K.doan(K.moi(3), 1); assert.equal(K.ghi(S, '1,6', kb.viec(m, 0).san, (v, s) => kb.cham(v, m, 0, s)), S); m.dong = true;
  ['1,6', '0,6', '1'].forEach((t, r) => { const v = kb.viec(m, r); assert.equal(v.viec, 'a' + (r + 1)); assert.doesNotMatch(v.q[0], /\d,\d/); S = K.ghi(S, t, v.san, (x, s) => kb.cham(x, m, r, s)); }); assert.deepEqual([...S.so], [1.6, 0.6, 1]); assert.equal(S.buoc, 'nx');
});
test('đủ hai thứ tiếng, không mã nội tuyến, giữ mã thí nghiệm và chỗ gắn trong bài', () => {
  for (const kb of [D.KB1, D.KB2]) for (const c of [kb.duDoan, ...kb.nhanXet]) { assert.ok(c.q[0] && c.q[1] && c.chon[c.dung]); c.chon.forEach((x) => assert.ok(x[0] && x[1])); }
  assert.doesNotMatch(fs.readFileSync('js/tn-mach.js', 'utf8'), /https?:\/\/|on(click|submit)="|<style|<script/); const I = fs.readFileSync('js/interactive.js', 'utf8'); for (const [id, p] of [['circ-series', 61], ['circ-parallel', 62]]) { assert.ok(W.LabSims[id].khung); assert.match(I, new RegExp('page: ' + p + ", after: 'activity', nth: 1, id: '" + id + "'")); }
});

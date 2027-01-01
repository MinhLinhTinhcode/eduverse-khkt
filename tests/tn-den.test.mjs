/* Thí nghiệm Hình 11.1 (js/tn-den.js): số đo theo bộ giải mạch, lần đo bằng một chạm. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { load } from './_load.mjs';
const W = load(['js/optics-lab.js', 'js/circuit-lab.js', 'js/circuit-ui.js', 'js/khung-tn.js', 'js/tn-ohm.js', 'js/tn-den.js']), K = W.KhungTN, D = W.TnDen, gan = (a, b, e = 1e-3) => assert.ok(Math.abs(a - b) <= e, a + ' ≠ ' + b);
test('mạch Hình 11.1: I = 12/(6,25 + R), đèn không vượt định mức, hở mạch thì 0', () => {
  for (const r of [24, 36, 48, 100, 1000]) { const m = D.doMach(true, r); gan(m.I, 12 / (6.25 + r)); gan(m.U, 6.25 * 12 / (6.25 + r)); assert.ok(m.sang >= 0 && m.sang <= 1); }
  for (const r of D.R) { const m = D.doMach(true, r); assert.ok(m.U <= 2.5 && m.I <= 0.4 && m.I < 0.6); const h = D.doMach(false, r); assert.equal(h.I, 0); assert.equal(h.sang, 0); }
  const s = D.R.map((r) => D.doMach(true, r).sang); assert.ok(s[0] > 0.95 && s[0] > s[1] * 1.5 && s[1] > s[2] * 1.4 && s[2] > 0.2, s.join());   /* ba mức sáng phân biệt được bằng mắt */
});
test('đúng điện trở và K đóng mới hỏi; trả lời đúng thì máy ghi số đo', () => {
  const kb = D.KB, may = kb.may(); let S = K.doan(K.moi(3), 1); assert.match(kb.viec(may, 0).q[0], /đóng mạch/); assert.equal(K.chonDo(S, 0, kb.viec(may, 0), 1), S); kb.viec(may, 0).lam(); assert.ok(D.san(may, 0));
  S = K.chonDo(S, 1, kb.viec(may, 0), kb.giaTri(may)); assert.equal(S.so[0], null); assert.ok(S.loi); S = K.chonDo(S, 0, kb.viec(may, 0), kb.giaTri(may)); gan(S.so[0], 0.3967); assert.equal(S.loi, '');
  for (const r of [1, 2]) { const v = kb.viec(may, r); assert.ok(!v.chon); v.lam(); S = K.chonDo(S, 1, kb.viec(may, r), kb.giaTri(may)); } assert.equal(S.buoc, 'nx'); assert.deepEqual([...kb.bang(S)[2].o], ['0,40', '0,28', '0,22']); assert.deepEqual([...kb.bang(S)[1].o], ['Sáng rõ', 'Tối hơn', 'Tối nhất']);
  for (const c of kb.nhanXet) S = K.tra(S, c.dung, kb.nhanXet); assert.equal(S.buoc, 'kl'); const d = K.doLai(S, 1); assert.equal(K.lan(d), 1); assert.match(kb.viec(may, 1).q[0], /R₂/);
});
test('câu có đủ hai thứ tiếng, không mã nội tuyến, mã thí nghiệm và chỗ gắn giữ nguyên', () => {
  for (const c of [D.KB.duDoan, ...D.KB.nhanXet]) { assert.ok(c.q[0] && c.q[1] && c.chon[c.dung]); c.chon.forEach((x) => assert.ok(x[0] && x[1])); } assert.doesNotMatch(fs.readFileSync('js/tn-den.js', 'utf8'), /https?:\/\/|on(click|submit)="|<style|<script/); assert.ok(W.LabSims['circ-h111'].khung); assert.match(fs.readFileSync('js/interactive.js', 'utf8'), /page: 53, after: 'activity', id: 'circ-h111'/);
});

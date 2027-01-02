/* Bài 14: nam châm điện, nam châm quay với hai đèn LED, bóp cuộn dây (js/tn-cam-ung-2.js): số tính, chiều kim, đèn sáng, làm trọn kịch bản. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { load } from './_load.mjs';
const W = load(['js/optics-lab.js', 'js/optics-lens.js', 'js/em-lab.js', 'js/khung-tn.js', 'js/tn-quang.js', 'js/tn-cam-ung.js', 'js/tn-cam-ung-2.js']), K = W.KhungTN, D = W.TnCamUng, T = W.TnCamUng2, BO = [T.KB_DIEN, T.KB_BOP, T.KB_QUAY];
const het = (kb, m) => (kb === T.KB_QUAY ? T.quayHet(m) : D.chayHet(m)), toi = (kb, m, r) => { for (let i = 0; i < 6; i++) { const v = kb.viec(m, r); if (v.san) return v; v.lam(); het(kb, m); } throw new Error('không tới được lần ' + r); };
test('kim lệch phải khi số đường sức tăng, trái khi giảm, số 0 khi không đổi; đủ lớn để nhìn thấy', () => {
  for (const kb of [T.KB_DIEN, T.KB_BOP]) kb.muc.forEach((c, r) => { const m = kb.may(); toi(kb, m, r); const v = kb.giaTri(m, [], r); if (c.kim === 2) assert.equal(v, 0, c.k); else assert.ok(c.kim === 0 ? v >= 0.15 : v <= -0.15, c.k + ' ' + v); assert.ok(Math.abs(v) < 1); assert.equal(/Tăng/.test(c.dg), c.kim === 0, c.k); assert.equal(/Giảm/.test(c.dg), c.kim === 1, c.k); });
});
test('bóp nhanh lệch nhiều hơn bóp chậm; đóng và mở K lệch bằng nhau, ngược chiều', () => {
  const do1 = (kb, r) => { const m = kb.may(); toi(kb, m, r); return m.dinh; }; assert.ok(Math.abs(do1(T.KB_BOP, 3)) > 1.5 * Math.abs(do1(T.KB_BOP, 0))); assert.ok(Math.abs(do1(T.KB_BOP, 0) + do1(T.KB_BOP, 2)) < 0.03); assert.ok(Math.abs(do1(T.KB_DIEN, 0) + do1(T.KB_DIEN, 4)) < 0.03); assert.ok(Math.abs(do1(T.KB_DIEN, 2) + do1(T.KB_DIEN, 3)) < 0.03);
});
test('nam châm DỪNG ở bất kì góc nào thì không đèn nào sáng (lỗi của bản cũ)', () => {
  for (const g of [0, 0.5, Math.PI / 2, 2, Math.PI, 4, 3 * Math.PI / 2, 6, 100, -3]) { const m = T.moiQ({ g }); for (let i = 0; i < 20; i++) T.tienQ(m, 1 / 60); assert.equal(m.i, 0, g); assert.deepEqual(Array.from(T.muc(m)), [0, 0]); assert.deepEqual(Array.from(m.da), [0, 0]); }
});
test('quay: N tới gần thì chỉ Đ₁, S tới gần thì chỉ Đ₂, quay liên tục thì lần lượt, không bao giờ cùng sáng', () => {
  const chay = (g, vong, giay, h = 60) => { const m = T.moiQ({ g }); let doi = 0, cu = 0; T.quay(m, vong, giay, 0); for (let i = 0; m.chay && i < 9000; i++) { T.tienQ(m, 1 / h); const s = T.muc(m); assert.ok(!(s[0] > 0 && s[1] > 0)); const n = s[0] > 0 ? 1 : s[1] > 0 ? 2 : 0; if (n && n !== cu) { doi++; cu = n; } } assert.equal(m.xong, 0); return [m.da[0] > 0.3, m.da[1] > 0.3, doi]; };
  for (const h of [20, 30, 60, 120]) { assert.deepEqual(chay(Math.PI, 0.5, 1.3, h), [true, false, 1]); assert.deepEqual(chay(0, 0.5, 1.3, h), [false, true, 1]); assert.deepEqual(chay(Math.PI, 3, 4.8, h), [true, true, 6]); } assert.deepEqual(chay(Math.PI, 0, 1), [false, false, 0]);
});
test('đèn chớp không quá 3 lần mỗi giây (an toàn cho mắt)', () => { const c = T.QUAY[3]; assert.ok(1.5 * c.vong / c.giay < 3); });
test('làm trọn ba kịch bản, làm lại từng lần, bảng và hình không có ô lỗi; đủ hai thứ tiếng', () => {
  for (const kb of BO) {
    let S = K.doan(K.moi(kb.muc.length), 0); const m = kb.may(), mot = (r) => { const v = toi(kb, m, r); assert.ok(v.q[0] && v.q[1] && v.sai); v.chon.forEach((x) => assert.ok(x[0] && x[1])); assert.equal(K.chonDo(S, (v.dung + 1) % 3, v, 0).so[r], null); S = K.chonDo(S, v.dung, v, kb.giaTri(m, S.so, r)); assert.notEqual(S.so[r], null); assert.doesNotMatch(JSON.stringify(kb.bang(S)) + kb.doThi(S), /NaN|undefined|Infinity/); };
    for (let r = 0; r < kb.muc.length; r++) mot(r); for (let r = 0; r < kb.muc.length; r++) { S = K.doLai(S, r); m.xong = -1; m.ca = '?'; mot(r); } for (const c of kb.nhanXet) S = K.tra(S, c.dung, kb.nhanXet); assert.equal(S.buoc, 'kl'); for (const c of [kb.duDoan, ...kb.nhanXet]) assert.ok(c.q[0] && c.q[1] && c.chon[c.dung]); assert.ok(kb.ketLuan(S.so, true).q[1]);
  }
});
test('mã thí nghiệm giữ nguyên; ba ảnh đại diện riêng, nhẹ', () => { for (const id of ['em-electro', 'em-rotmagnet', 'em-squeeze']) assert.ok(W.LabSims[id].khung, id); for (const k of ['namchamdien', 'haiden', 'bopcuon']) assert.ok(fs.statSync('img/bia/' + k + '.webp').size < 60000, k); assert.doesNotMatch(fs.readFileSync('js/tn-cam-ung-2.js', 'utf8'), /onclick|<script/); });

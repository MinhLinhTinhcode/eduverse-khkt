/* Ba thí nghiệm Bài 19 (js/tn-day-hoat-dong.js): có phản ứng hay không theo dãy hoạt động, chuyển động, làm trọn kịch bản. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { load } from './_load.mjs';
const W = load(['js/optics-lab.js', 'js/energy-lab.js', 'js/chem-lab.js', 'js/khung-tn.js', 'js/optics-lens.js', 'js/tn-quang.js', 'js/chem-series.js', 'js/tn-day-hoat-dong.js']), K = W.KhungTN, D = W.TnDayHoatDong, E = W.ChemLab.engine;
const BO = [[D.KB1, D.C1, D.L1], [D.KB2, D.C2, D.L2], [D.KB3, D.C3, D.L3]];
const toi = (kb, cot, m, r) => { for (let i = 0; i < 5; i++) { const v = kb.viec(m, r); if (v.san) return v; v.lam(); D.chayHet(m, cot); } throw new Error('không tới được lần ' + r); };
test('phản ứng khớp dãy hoạt động in trong sách', () => {
  for (const [M, R, co] of [['Na', 'H2O', 1], ['Fe', 'H2O', 0], ['Cu', 'H2O', 0], ['Fe', 'HCl', 1], ['Cu', 'HCl', 0], ['Zn', 'HCl', 1], ['Mg', 'HCl', 1], ['Ag', 'HCl', 0], ['Cu', 'AgNO3', 1], ['Ag', 'CuNO32', 0], ['Fe', 'CuSO4', 1]]) assert.equal(D.coPhanUng(M, R), !!co, M + ' ' + R);
  for (const c of D.C2) assert.equal(D.coPhanUng(c.kl, 'HCl'), D.truocH(c.kl), c.kl); for (const c of [...D.C1, ...D.C2]) assert.equal(!!c.bot, D.coPhanUng(c.kl, c.chat), 'bọt khí ' + c.kl);
  const b = D.C2.filter((c) => c.bot).sort((x, y) => y.bot - x.bot).map((c) => c.kl); assert.equal(b.join(), 'Mg,Zn,Fe');
});
test('phương trình cân bằng đủ nguyên tử; câu chọn phương trình chỉ có một đáp án đúng', () => {
  for (const [M, R, p] of [['Na', 'H2O', '2Na + 2H₂O → 2NaOH + H₂'], ['Fe', 'HCl', 'Fe + 2HCl → FeCl₂ + H₂'], ['Mg', 'HCl', 'Mg + 2HCl → MgCl₂ + H₂'], ['Cu', 'AgNO3', 'Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag'], ['Fe', 'CuSO4', 'Fe + CuSO₄ → FeSO₄ + Cu']]) { assert.equal(D.pt(M, R), p); assert.ok(E.check(E.react(M, R).eq).atoms); }
  const c = D.KB3.nhanXet[1], dem = (v) => v.split(' + ').reduce((t, x) => { const m = /^(\d*)(.*)$/.exec(x.trim()), k = +(m[1] || 1), f = m[2].replace(/[₀-₉]/g, (z) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(z)), g = E.parseFormula(f); for (const e in g) t[e] = (t[e] || 0) + k * g[e]; return t; }, {});
  c.chon.forEach((x, i) => { const [a, b] = x[0].split(' → ').map(dem), can = Object.keys(a).every((e) => a[e] === b[e]); assert.equal(can, i === c.dung, x[0]); });
});
test('thả kim loại: đi hết thời gian thì dừng, kết quả ghi vào nhật kí chung', () => {
  for (const h of [15, 30, 60, 90, 120]) { const m = D.moi(D.C1); D.tha(m, 0); let n = 0, k = ''; while (m.chay >= 0 && n++ < 5000) { k = D.tien(m, D.C1, 1 / h); const u = D.phan(m, D.C1, 0); assert.ok(u >= 0 && u <= 1); } assert.equal(k, 'xong'); assert.equal(D.phan(m, D.C1, 0), 1); assert.equal(D.phan(m, D.C1, 1), 0); assert.equal(D.tien(m, D.C1, 1), ''); }
  W.ChemLab.log = {}; for (const [kb, cot, L] of BO) { const m = kb.may(); L.forEach((_, r) => toi(kb, cot, m, r)); } assert.equal(W.ChemLab.log['Na|H2O'], 'react'); assert.equal(W.ChemLab.log['Cu|HCl'], 'none'); assert.equal(W.ChemLab.log['Cu|AgNO3'], 'react'); assert.equal(Object.keys(W.ChemLab.log).length, 11);
});
test('đáp án từng lần khớp với có phản ứng hay không', () => {
  for (const L of [D.L1, D.L2]) L.forEach((l, i) => assert.equal(l.dung === 0, D.coPhanUng((L === D.L1 ? D.C1 : D.C2)[i].kl, (L === D.L1 ? D.C1 : D.C2)[i].chat))); for (const r of [0, 2, 3]) { const l = D.L3[r], c = D.C3[l.cot]; assert.equal(l.chon[l.dung][0] !== 'Như cũ', D.coPhanUng(c.kl, c.chat)); }
});
test('làm trọn ba kịch bản, làm lại từng lần, bảng và hình không có ô lỗi', () => {
  for (const [kb, cot] of BO) {
    let S = K.doan(K.moi(kb.muc.length), 0); const m = kb.may(), mot = (r) => { const v = toi(kb, cot, m, r); S = K.chonDo(S, v.dung, v, kb.giaTri(m, S.so, r)); assert.notEqual(S.so[r], null); assert.doesNotMatch(JSON.stringify(kb.bang(S)) + kb.doThi(S), /NaN|undefined|Infinity/); };
    kb.bang(S); kb.doThi(S); for (let r = 0; r < kb.muc.length; r++) mot(r); for (let r = 0; r < kb.muc.length; r++) { S = K.doLai(S, r); m.lai = true; mot(r); } for (const c of kb.nhanXet) S = K.tra(S, c.dung, kb.nhanXet); assert.equal(S.buoc, 'kl'); assert.ok(kb.ketLuan(S.so, false).q[1]); kb.doThi(S);
  }
});
test('câu có đủ hai thứ tiếng, có cảnh báo an toàn, ba ảnh đại diện riêng', () => {
  for (const [kb] of BO) { assert.match(kb.ghiChu, /Không tự làm ở nhà.*Do not try this at home/); for (const c of [kb.duDoan, ...kb.nhanXet]) { assert.ok(c.q[0] && c.q[1] && c.chon[c.dung]); c.chon.forEach((x) => assert.ok(x[0] && x[1])); } }
  for (const id of ['ser-water', 'ser-acid', 'ser-salt']) assert.ok(W.LabSims[id].khung, id); assert.doesNotMatch(fs.readFileSync('js/tn-day-hoat-dong.js', 'utf8'), /onclick|<script/); for (const k of ['natri', 'satdong', 'bacbam']) assert.ok(fs.statSync('img/bia/' + k + '.webp').size < 60000, k);
});

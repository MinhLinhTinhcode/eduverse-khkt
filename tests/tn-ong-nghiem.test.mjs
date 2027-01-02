/* Tráng bạc (Bài 29), thuỷ phân tinh bột (Bài 30), js/tn-ong-nghiem.js: hoá học lấy từ ChemLab.engine.CHO, hoạt cảnh, trọn kịch bản. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { load } from './_load.mjs';
const W = load(['js/optics-lab.js', 'js/energy-lab.js', 'js/chem-lab.js', 'js/khung-tn.js', 'js/optics-lens.js', 'js/tn-quang.js', 'js/tn-ong-nghiem.js']), K = W.KhungTN, D = W.TnOngNghiem, E = W.ChemLab.engine, BO = [[D.KBA, D.TA], [D.KBB, D.TB]];
const toi = (kb, TN, m, r) => { for (let i = 0; i < 9; i++) { const v = kb.viec(m, r); if (v.san) return v; assert.ok(v.lam && v.nut && v.viec, 'bước nào cũng có một nút'); v.lam(); assert.ok(!kb.viec(m, r).lam, 'đang chạy thì không có nút'); D.chayHet(m, TN); } throw new Error('không tới được lần ' + r); };
test('tráng bạc: chỉ glucose, cần đủ NH₃ và đủ thời gian', () => {
  const v = (a) => Object.assign(D.TA.dau(), a); for (const [x, i, b] of [[{ ag: 1, nh: 1, duong: 1, phut: 5 }, 0, 1], [{ ag: 1, nh: 1, duong: 1, phut: 5 }, 1, 0], [{ ag: 1, nh: 0.5, duong: 1, phut: 5 }, 0, 0], [{ ag: 1, nh: 1, duong: 0, phut: 5 }, 0, 0], [{ ag: 1, nh: 1, duong: 1, phut: 0 }, 0, 0], [{ ag: 1, nh: 1, duong: 1, phut: 2.5 }, 0, 0.5]]) assert.ok(Math.abs(D.TA.bac(v(x), i) - b) < 1e-9, JSON.stringify(x));
  for (const [nh, k] of [[0, 0], [0.25, 0.5], [0.5, 1], [0.75, 0.5], [1, 0]]) assert.ok(Math.abs(D.TA.ketTua(v({ nh })) - k) < 1e-9, 'kết tủa ở ' + nh);
});
test('tinh bột: chỉ ống có acid và đun đủ lâu mới hết màu xanh tím', () => {
  const v = (a) => Object.assign(D.TB.dau(), a); for (const [x, i, m] of [[{ acid: 1, phut: 10 }, 0, 'không đổi màu'], [{ acid: 1, phut: 10 }, 1, 'xanh tím'], [{ acid: 0, phut: 10 }, 0, 'xanh tím'], [{ acid: 1, phut: 0 }, 0, 'xanh tím'], [{ acid: 1, phut: 1 }, 0, 'xanh tím'], [{ acid: 1, phut: 6 }, 0, 'xanh tím nhạt']]) assert.equal(D.TB.mau(v(x), i), m, JSON.stringify(x) + i);
});
test('hoạt cảnh: ống vào cốc rồi về giá, mức chất lỏng không quá miệng ống, chạy ở nhịp nào cũng dừng', () => {
  for (const [, TN] of BO) for (const h of [15, 30, 60, 120]) { const m = D.moi(TN); for (const b of TN.buoc) { D.batDau(m, b.lam); let n = 0; while (m.chay && n++ < 5000) { D.tien(m, TN, 1 / h); for (const i of [0, 1]) { const s = TN.ong(m.v, i); assert.ok(s.muc >= 0 && s.muc <= 0.8 && s.guong >= 0 && s.guong <= 1 && s.lop[1] >= 0 && s.lop[1] <= 1); } assert.ok(m.v.tam >= 0 && m.v.tam <= 1); } assert.ok(b.xong(m.v), b.lam + ' ' + h); } assert.equal(m.v.tam, 0); assert.equal(m.v.phut, TN.max); assert.equal(D.tien(m, TN, 1), ''); }
});
test('làm trọn hai kịch bản; đáp án khớp mô hình; làm lại từng lần', () => {
  for (const [kb, TN] of BO) {
    let S = K.doan(K.moi(kb.muc.length), 0); const m = kb.may(), mot = (r) => { const v = toi(kb, TN, m, r); assert.equal(K.chonDo(S, (v.dung + 1) % v.chon.length, v, 1).so[r], null, 'sai thì chưa ghi'); if (TN === D.TA && r > 1) assert.equal(v.chon[v.dung][0] === 'Sáng như gương', D.TA.bac(m.v, r - 2) > 0.9); if (TN === D.TB && r) assert.equal(v.chon[v.dung][0] === 'Xanh tím', D.TB.mau(m.v, r - 1) === 'xanh tím'); S = K.chonDo(S, v.dung, v, 1); assert.doesNotMatch(JSON.stringify(kb.bang(S)) + kb.doThi(S), /NaN|undefined|null/); };
    for (let r = 0; r < kb.muc.length; r++) mot(r); for (const r of [...kb.muc.keys(), 0, kb.muc.length - 1]) { S = K.doLai(S, r); m.lai = true; mot(r); } for (const c of kb.nhanXet) S = K.tra(S, c.dung, kb.nhanXet); assert.equal(S.buoc, 'kl');
  }
});
test('phương trình cân bằng, đủ hai thứ tiếng, có cảnh báo an toàn, có ảnh bìa, giữ chỗ gắn trong bài', () => {
  const dem = (v) => v.split(' + ').reduce((t, x) => { const q = /^(\d*)(.*)$/.exec(x.trim()), k = +(q[1] || 1), g = E.parseFormula(q[2].replace(/[₀-₉]/g, (z) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(z))); for (const e in g) t[e] = (t[e] || 0) + k * g[e]; return t; }, {}), [a, b] = D.KBA.ketLuan([], true).goiY.split(' (')[0].split(' → ').map(dem); assert.deepEqual(a, b);
  for (const [kb] of BO) { assert.match(kb.ghiChu, /Không tự làm ở nhà.*Do not try this at home/); for (const c of [kb.duDoan, ...kb.nhanXet, ...kb.muc.map((l) => ({ q: l.hoi, chon: l.chon, dung: l.dung }))]) { assert.ok(c.q[0] && c.q[1] && c.chon[c.dung]); c.chon.forEach((x) => assert.ok(x[0] && x[1])); } assert.ok(new Set(kb.nhanXet.map((c) => c.dung)).size > 1, 'đáp án không nằm mãi một chỗ'); }
  assert.doesNotMatch(fs.readFileSync('js/tn-ong-nghiem.js', 'utf8'), /https?:\/\/|on(click|submit)="|<style|<script/); const I = fs.readFileSync('js/interactive.js', 'utf8'); assert.match(I, /page: 133, after: 'activity', nth: 1, id: 'tollens'/); assert.match(I, /page: 136, after: 'activity', nth: 2, id: 'starch-hyd'/); for (const f of ['trangbac', 'tinhbot']) assert.ok(fs.statSync('img/bia/' + f + '.webp').size < 60000);
});

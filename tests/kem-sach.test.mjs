/* Bài học đi kèm sách: phép tính, chấm hai điểm riêng, khuôn dữ liệu, đường dẫn SGK. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const w = { localStorage: { getItem: () => null, setItem() {} }, TEXTBOOK: {} }; w.window = w; w.document = { addEventListener() {} };
const c = vm.createContext(w);
['js/data/lesson-khtn9-bai11.js', 'js/data/sgk-links.js', 'js/data/kem-khtn9-bai11.js', 'js/kem-sach.js'].forEach((f) => vm.runInContext(fs.readFileSync(f, 'utf8'), c));
const P = w.KemSach.phys, K = w.KEM['khtn9-bai11'], tu = (s) => s.trim().split(/\s+/).length;
test('I = U/R: bình thường, giới hạn, bất thường', () => {
  [[0, 6, 0], [3, 6, 0.5], [6, 6, 1], [9, 6, 1.5], [12, 6, 2], [12, 1e6, 1.2e-5]].forEach(([u, r, i]) => assert.ok(Math.abs(P.I(u, r) - i) < 1e-9));
  [[6, 0], [6, -2], [NaN, 6], [6, Infinity], ['6', 6]].forEach(([u, r]) => assert.equal(P.I(u, r), null));
});
test('Sai câu tiếng Anh không làm mất điểm môn học', () => {
  const dung = K.cauHoi.map((q) => q.dung), sai = K.cauHoi.map((q) => (q.mon === 'anh' ? (q.dung + 1) % q.chon.length : q.dung));
  const a = w.KemSach.diem(K.cauHoi, dung), b = w.KemSach.diem(K.cauHoi, sai);
  assert.equal(a.hoc[0], a.hoc[1]); assert.equal(b.hoc[0], a.hoc[0]); assert.equal(b.anh[0], 0);
});
for (const [id, k] of Object.entries(w.KEM)) test('Khuôn bài ' + id, () => {
  assert.ok(w.SGK.tim(k.sach)); assert.ok(k.tu.length >= 5 && k.tu.length <= 8); assert.ok(k.cauHoi.length >= 5 && k.cauHoi.length <= 10);
  k.tu.forEach((t) => { const g = w.TEXTBOOK.glossary[t[0]]; assert.ok(g && g.ipa && g.vi && g.ex.en, t[0]); });
  k.cauHoi.forEach((q) => assert.ok(q.chon[q.dung] && q.vi2 && /^(hoc|anh)$/.test(q.mon)));
  Object.values(k.day).forEach((d) => d.buoc.forEach((b) => b.gv.forEach((g) => { assert.ok(tu(g[0]) <= 12, g[0]); assert.ok(g[1]); if (g[2]) assert.ok(g[3]); })));
  assert.equal(k.day[2].buoc.reduce((a, b) => a + b.phut, 0), 15);
});
test('Đủ 16 sách cấp 2, địa chỉ mở đúng trang', () => {
  assert.equal(w.SGK.sach.length, 16);
  assert.equal(w.SGK.url(w.SGK.tim('sgk-khoa-hoc-tu-nhien-9'), 53), 'https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-khoa-hoc-tu-nhien-9.4700446949#page=53');
});

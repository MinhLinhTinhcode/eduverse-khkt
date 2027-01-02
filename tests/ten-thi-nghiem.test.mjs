/* Tên thí nghiệm: ngắn, không trùng, không dùng tên phòng hay bàn chung chung */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const doc = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('tên thí nghiệm ngắn, rõ, không trùng nhau, có đủ Việt và Anh', () => {
  const w = { Interactive: { sims: { 'em-squeeze': { vi: 'Thay đổi tiết diện cuộn dây (Hình 14.6)', en: 'x (Figure 14.6)' } } } }; vm.runInNewContext(doc('js/data/ten-thi-nghiem.js'), { window: w });
  const T = Object.entries(w.TenThiNghiem), vi = T.map((x) => x[1][0]); assert.equal(new Set(vi).size, vi.length, 'có tên trùng');
  for (const [id, [v, e]] of T) { assert.ok(v.length <= 38, id + ' dài ' + v.length); assert.ok(e.length <= 48, id); assert.ok(!/bàn thí nghiệm|phòng thí nghiệm|thực hành ảo|NST|→/i.test(v), id + ': ' + v); }
  const s = w.Interactive.sims['em-squeeze']; assert.equal(s.vi, T.find((x) => x[0] === 'em-squeeze')[1][0] + ' (Hình 14.6)'); assert.match(s.cu, /tiết diện/);
});
test('tên mô hình ở danh sách trùng với tên trong trang mô hình', () => {
  for (const m of doc('js/giao-dien.js').matchAll(/href: 'mo-phong\/([^/]+)\/', vi: 'Mô hình 3D: ([^']+)'/g)) { const h = doc('tools/mo-phong/' + m[1] + '/src/index.html'); assert.ok(h.includes('<title>' + m[2] + ' — EduVerse</title>'), m[1]); assert.ok(h.includes('<h1>' + m[2] + '</h1>'), m[1]); assert.ok(m[2].length <= 34, m[2]); }
});

/* Các mô hình dựng theo tệp mẫu: câu hỏi, gợi ý, lí do, lời đọc khớp nhau từng ô; vài phép kiểm khoa học đọc thẳng từ mã */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const T = new URL('../tools/mo-phong/', import.meta.url), doc = (f) => fs.readFileSync(new URL(f, T), 'utf8');
const lay = (s, n) => { const i = s.indexOf(n + '=[') + n.length + 1; let d = 0, q = 0; for (let k = i; k < s.length; k++) { const c = s[k]; if (c === "'") q ^= 1; if (q) continue; if (c === '[') d++; if (c === ']' && !--d) return new Function('return ' + s.slice(i, k + 1))(); } };
for (const b of ['bai-17', 'bai-18-20', 'bai-20', 'bai-25', 'bai-30', 'bai-34', 'bai-43']) test(b + ': câu hỏi, gợi ý, lí do và lời đọc đủ và khớp', () => {
  const s = doc(b + '/src/main.js'), Q = lay(s, 'QS'), H = lay(s, 'HINT'), Y = lay(s, 'YES'), S = lay(s, 'SEN'), M = lay(s, 'MIX'), L = Object.fromEntries(JSON.parse(doc(b + '/loi.json')).map((r) => [r[0], r[3]]));
  assert.equal(Q.length, 5); assert.deepEqual([...M].sort(), [0, 1, 2, 3, 4]); assert.equal(S.length, 5);
  Q.forEach((m, k) => m.forEach((q, c) => { assert.ok(q[1].length === 2 && q[1][q[2]] && q[1][0] !== q[1][1]); assert.equal(L['h' + k + c], H[k][c]); assert.equal(L['y' + k + c], Y[k][c]); if (c) assert.ok(L['q' + k + c].endsWith(q[0])); }));
  for (const c of S.join(' ').match(/[^.]+\./g)) assert.ok(c.trim().split(/\s+/).length <= 15, 'câu dài quá 15 từ: ' + c);
});
test('Bài 17: hộp số 36 răng : 12 răng, hai tầng, tỉ số đúng 9', () => { const s = doc('bai-17/src/main.js'), r = [...s.matchAll(/mkG\((\d+),/g)].map((m) => +m[1]); assert.deepEqual(r, [36, 12, 36, 12]); assert.equal(r[0] / r[1] * r[2] / r[3], 9); assert.ok(s.includes('turns*9')); });
test('Bài 30: khung phân tử glucose có 6 carbon, 6 oxygen; độ dài liên kết hợp lí', () => {
  const G = new Function(doc('bai-30/src/geo.js').replace('export const GEO', 'const GEO') + 'return GEO')(), n = G.names; assert.equal(n.filter((x) => x[0] === 'C').length, 6); assert.equal(n.filter((x) => x[0] === 'O').length, 6);
  const P = Object.values(G).filter((v) => Array.isArray(v) && v.length === n.length && Array.isArray(v[0]) && v[0].length === 3); assert.ok(P.length >= 1); for (const p of P) for (const [a, b] of G.bonds) if (a < n.length && b < n.length) { const d = Math.hypot(...p[a].map((x, i) => x - p[b][i])); assert.ok(d > 1.3 && d < 1.65, n[a] + n[b] + ' ' + d.toFixed(2)); }
});
test('Bài 20: hai phương trình cân bằng và tỉ lệ carbon theo SGK trang 97, 98', () => { const s = doc('bai-20/src/main.js'); assert.ok(s.includes('C + O₂ → CO₂') && s.includes('C + CO₂ → 2CO')); assert.ok(doc('bai-18-20/src/main.js').includes('Thép có dưới 2 % carbon. Gang có từ 2 % đến 5 %.')); });
test('Bài 43: 2n = 4; nguyên phân 2 tế bào con đủ 4, giảm phân 4 tế bào con còn 2', () => { const s = doc('bai-43/src/main.js'), Q = lay(s, 'QS'); assert.equal(Q[0][0][1][Q[0][0][2]], '4'); assert.equal(Q[2][0][1][Q[2][0][2]], '2'); assert.equal(Q[4][0][1][Q[4][0][2]], '4'); assert.equal(Q[4][1][1][Q[4][1][2]], 'Giảm một nửa'); });
test('mỗi mô hình có ba nhiệm vụ, câu trên màn hình trùng lời đọc', () => {
  for (const b of ['bai-14', 'bai-17', 'bai-18-20', 'bai-20', 'bai-24-26-27', 'bai-25', 'bai-30', 'bai-34', 'bai-38-39-40', 'bai-42', 'bai-43']) { const s = doc(b + '/src/main.js'), D = [...s.match(/nhiemVu\(\[(.*)\],\{mo/)[1].matchAll(/\[\(\)=>(.*?),'([^']+)'\]/g)], L = Object.fromEntries(JSON.parse(doc(b + '/loi.json')).map((r) => [r[0], r[3]])); assert.equal(D.length, 3, b); D.forEach((d, i) => { assert.equal(L['nv' + i], d[2]); for (const m of d[1].matchAll(/sel==='(\w+)'/g)) assert.ok(new RegExp('[{,]' + m[1] + ':\\[').test(s.slice(s.indexOf('const PARTS={'))), b + ' không có bộ phận ' + m[1]); }); }
});

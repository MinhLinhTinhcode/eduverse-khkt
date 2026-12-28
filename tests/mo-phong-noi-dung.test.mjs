/* Các mô hình dựng theo tệp mẫu: câu hỏi, gợi ý, lí do, lời đọc khớp nhau từng ô; vài phép kiểm khoa học đọc thẳng từ mã */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const T = new URL('../tools/mo-phong/', import.meta.url), doc = (f) => fs.readFileSync(new URL(f, T), 'utf8');
const lay = (s, n) => { const i = s.indexOf(n + '=[') + n.length + 1; let d = 0, q = 0; for (let k = i; k < s.length; k++) { const c = s[k]; if (c === "'") q ^= 1; if (q) continue; if (c === '[') d++; if (c === ']' && !--d) return new Function('WORDS', 'DO', 'TI', 'YL', 'return ' + s.slice(i, k + 1))(CHU, 'đỏ', 'tím', ''); } };
let CHU = {};   // các mẫu 15–18 viết gợi ý và lí do trong bảng lời đọc
for (const b of ['bai-17', 'bai-18-20', 'bai-20', 'bai-25', 'bai-30', 'bai-34', 'bai-43', 'bai-3', 'bai-6', 'bai-7', 'bai-32', 'bai-35', 'bai-46', 'bai-48']) test(b + ': câu hỏi, gợi ý, lí do và lời đọc đủ và khớp', () => {
  const L = CHU = Object.fromEntries(JSON.parse(doc(b + '/loi.json')).map((r) => [r[0], r[3]])), s = doc(b + '/src/main.js'), Q = lay(s, 'QS'), H = lay(s, 'HINT'), Y = lay(s, 'YES'), S = lay(s, 'SEN'), M = lay(s, 'MIX');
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
  for (const b of ['bai-14', 'bai-17', 'bai-18-20', 'bai-20', 'bai-24-26-27', 'bai-25', 'bai-30', 'bai-34', 'bai-38-39-40', 'bai-42', 'bai-43', 'bai-3', 'bai-6', 'bai-7', 'bai-32', 'bai-35', 'bai-46', 'bai-48']) { const s = doc(b + '/src/main.js'), D = [...s.match(/nhiemVu\(\[(.*)\],\{mo/)[1].matchAll(/\[\(\)=>(.*?),'([^']+)'\]/g)], L = Object.fromEntries(JSON.parse(doc(b + '/loi.json')).map((r) => [r[0], r[3]])); assert.equal(D.length, 3, b); D.forEach((d, i) => { assert.equal(L['nv' + i], d[2]); for (const m of d[1].matchAll(/sel==='(\w+)'/g)) assert.ok(new RegExp('[{,]' + m[1] + ':\\[').test(s.slice(s.indexOf('const PARTS={'))), b + ' không có bộ phận ' + m[1]); }); }
});

/* ---- bảy mô hình thêm ở bản 2.23: phép tính lấy thẳng từ mã ---- */
const gan = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, (m || '') + ' ' + a + ' ≠ ' + b);
test('Bài 3: bảo toàn năng lượng ở mọi điểm; tốc độ đúng với v² = 2g(H − h)', () => {
  const s = doc('bai-3/src/main.js'), v = (h) => 20 * Math.sqrt(1 - h / 20);   // cùng công thức NL.v=20*sqrt(NL.d), H = 20 m, g = 10 m/s²
  assert.ok(s.includes('NL.h=20*h;NL.v=20*Math.sqrt(NL.d)')); for (const h of [0, 5, 10, 15, 20]) gan(v(h) ** 2, 2 * 10 * (20 - h), 1e-9, 'độ cao ' + h);
  assert.equal(v(0), 20); assert.equal(Math.round(v(10)), 14);
  const f = new Function('h', 'fr', 'b', 'on', 's', 'cl', 'const NL={};' + s.match(/NL\.t=h;NL\.n=on\?[^;]*;NL\.d=[^;]*;/)[0] + 'return NL'), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  for (const h of [0, .25, .5, .8, 1]) for (const fr of [0, .1, .2]) for (const b of [0, .5, 1]) { const N = f(h, fr, b, true, 5, cl); gan(N.t + N.d + N.n, 1, 1e-9, 'tổng năng lượng'); assert.ok(N.d >= 0 && N.n >= 0); if (!fr && !b) gan(N.t + N.d, 1, 1e-9, 'cơ năng khi bỏ qua ma sát'); }
});
test('Bài 6: khúc xạ đúng định luật, tới hạn thì góc khúc xạ 90°, từ đó không còn tia khúc xạ', () => {
  const s = doc('bai-6/src/main.js'), F = new Function('const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;' + s.match(/const N1=[^,]*,N2=[^,]*,DG=[^,]*,ITH=[^,]*/)[0].replace('PI', 'Math.PI') + ';' + s.match(/const inc=.*?;return s>=\.99999\?null:Math\.asin\(s\)\};/)[0] + 'return {N1,N2,DG,ITH,inc,rfa}')();
  gan(F.ITH / F.DG, 69, .1, 'góc tới hạn'); gan(F.inc(1) / F.DG, 55, 1e-9); gan(F.inc(2), F.ITH, 1e-9); gan(F.inc(3) / F.DG, 76, 1e-9);
  for (const i of [10, 30, 55, 65, 68.5]) gan(F.N1 * Math.sin(i * F.DG), F.N2 * Math.sin(F.rfa(i * F.DG)), 1e-9, 'n₁ sin i = n₂ sin r'); gan(F.rfa(F.ITH - 1e-4) / F.DG, 90, 1.2, 'sát tới hạn'); for (const p of [2.2, 2.5, 3, 4]) assert.equal(F.rfa(F.inc(p)), null);
});
test('Bài 7: trong giọt nước, tia đỏ ra ở 42°, tia tím ở 40°, tím lệch nhiều hơn đỏ', () => {
  const s = doc('bai-7/src/main.js'); assert.ok(s.includes('o=PI+mix(42,40,k)*PI/180')); const [, a, b] = s.match(/mix\((1\.\d+),(1\.\d+),k\)/); assert.ok(+b > +a, 'chiết suất của tím lớn hơn đỏ');
  for (const [n, g] of [[1.331, 42], [1.343, 40]]) { let D = 0; for (let i = 0; i < 90; i += .1) { const x = i * Math.PI / 180, r = Math.asin(Math.sin(x) / n); D = Math.max(D, (4 * r - 2 * x) * 180 / Math.PI); } gan(D, g, .8, 'góc cầu vồng n = ' + n); }
});
test('Bài 35: các phân tử và phương trình trong lời giải thích cân bằng', () => { const s = doc('bai-35/src/main.js'); assert.ok(s.includes('C + O₂ → CO₂')); assert.ok(s.includes('một nguyên tử carbon, hai nguyên tử oxygen')); });
test('Bài 46: thứ tự các đoạn ở năm mức đúng Hình 46.1', () => {
  const SQ = new Function('return ' + doc('bai-46/src/main.js').match(/SQ=(\[\[.*?\]\]);/)[1])(); assert.deepEqual(SQ, [['ABCDE·FGH'], ['ABDE·FGH'], ['ABCBCDE·FGH'], ['AEDCB·FGH'], ['MNOCDE·FGH', 'ABPQ·R']]);
  const xep = (t) => [...t.replace(/·/g, '')].sort().join(''); assert.equal(xep(SQ[3][0]), xep(SQ[0][0]), 'đảo đoạn không mất đoạn nào'); assert.equal(xep(SQ[4].join('')), xep('ABCDEFGHMNOPQR'), 'chuyển đoạn không mất đoạn nào');
});

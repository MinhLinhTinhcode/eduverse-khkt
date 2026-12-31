/* Kiểm thử dữ liệu phản ứng của "Nải chuối và lọ giấm" (tools/mo-phong/bai-24-26-27/src/{phantu,geo}.js) */
import test from 'node:test'; import assert from 'node:assert/strict';
import { BN, EL } from '../tools/mo-phong/bai-24-26-27/src/phantu.js'; import { GEO } from '../tools/mo-phong/bai-24-26-27/src/geo.js';
const N = GEO.names, el = (n) => EL[n] || 'H', d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const manh = (k, bo = []) => { const p = Object.fromEntries(N.map((n) => [n, n])), f = (x) => (p[x] === x ? x : (p[x] = f(p[x]))); BN.forEach((b) => { if (b[2 + k] > 0) p[f(b[0])] = f(b[1]); }); const M = {}; N.filter((n) => !bo.includes(n)).forEach((n) => { const r = f(n); (M[r] = M[r] || {})[el(n)] = (M[r][el(n)] || 0) + 1; }); return Object.values(M).map((m) => ['C', 'H', 'O'].filter((e) => m[e]).map((e) => e + (m[e] > 1 ? m[e] : '')).join('')).sort(); };
test('đúng chất ở từng mốc; số nguyên tử trước và sau bằng nhau', () => {
  assert.deepEqual(manh(1, ['Oc', 'Od']), ['C2H4', 'H2O']); assert.deepEqual(manh(2, ['Oc', 'Od']), ['C2H6O']); assert.deepEqual(manh(3), ['C2H6O', 'O2']); assert.deepEqual(manh(4), ['C2H4O2', 'H2O']);
  assert.equal(GEO.K.length, 5); GEO.K.forEach((k) => assert.equal(k.length, N.length));
});
test('hoá trị C 4, O 2, H 1 ở mọi mốc', () => { for (let k = 0; k < 5; k++) for (const n of N) assert.equal(BN.filter((b) => b[0] === n || b[1] === n).reduce((s, b) => s + b[2 + k], 0), { C: 4, O: 2, H: 1 }[el(n)], n + ' mốc ' + k); });
test('ethylene có liên kết đôi, cộng nước xong còn liên kết đơn và dài hơn', () => { assert.equal(BN[0][2], 2); assert.equal(BN[0][4], 1); const L = (k) => d(GEO.K[k][0], GEO.K[k][1]); assert.ok(L(0) < 1.36 && L(2) > 1.48); });
test('bấm nút là thấy ngay: nước và oxygen chờ ở mép khung hình (|x| ≤ 6 Å, |y| ≤ 3,1 Å), không ở xa ngoài khung', () => {
  for (const [k, ns] of [[0, ['Ow', 'Hw', 'Hx']], [2, ['Oc', 'Od']]]) for (const n of ns) { const p = GEO.K[k][N.indexOf(n)]; assert.ok(Math.abs(p[0]) <= 6 && Math.abs(p[1]) <= 3.1, n + ' ' + p); }
});

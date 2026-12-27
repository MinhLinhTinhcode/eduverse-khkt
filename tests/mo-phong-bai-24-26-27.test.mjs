/* Kiểm thử hàm tính của mô phỏng "Nải chuối và lọ giấm" (tools/mo-phong/bai-24-26-27/src/phantu.js) và trang đã gom. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as K from '../tools/mo-phong/bai-24-26-27/src/phantu.js'; import { GEO } from '../tools/mo-phong/bai-24-26-27/src/geo.js';
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
test('đúng chất ở từng mức; ba phân tử ở mức So sánh và Quỳ tím', () => {
  assert.deepEqual(K.molecules(0), ['C2H4']); assert.deepEqual(K.molecules(0.4), ['C2H4', 'H2O']); assert.deepEqual(K.molecules(1), ['C2H6O']);
  assert.deepEqual(K.molecules(1.4), ['C2H6O', 'O2']); assert.deepEqual(K.molecules(2), ['C2H4O2', 'H2O']);
  for (const c of [3, 4]) assert.deepEqual(K.molecules(c), ['C2H4', 'C2H4O2', 'C2H6O']);
});
test('số nguyên tử mỗi nguyên tố trước và sau phản ứng bằng nhau; phương trình trên màn hình cũng vậy', () => {
  assert.deepEqual(K.count(K.molecules(0.4)), K.count(K.molecules(1))); assert.deepEqual(K.count(K.molecules(1.4)), K.count(K.molecules(2)));
  for (const k of [1, 2]) assert.deepEqual(K.count(K.EQ[k][3]), K.count(K.EQ[k][4]));
  // trong lúc phản ứng (khi đã bay vào) không nguyên tử nào xuất hiện hay biến mất
  for (const [a, b, n] of [[0.02, 1, 9], [1.02, 2, 11]]) for (let c = a; c <= b; c += 0.01) assert.equal(K.atoms(c).s.reduce((x, y) => x + y, 0), n, 'c=' + c);
});
test('chuyển động liền mạch: không nguyên tử nào nhảy, không chồng vào nhau', () => {
  let prev = null;
  for (let c = 0; c <= 4.0001; c += 0.005) {
    const A = K.atoms(c), lk = new Set(K.bonds(c).filter((b) => b[2] > 0).map((b) => Math.min(b[0], b[1]) + ',' + Math.max(b[0], b[1])));
    for (let i = 0; i < K.N; i++) { assert.ok(A.P[i].every(Number.isFinite)); if (prev && prev.s[i] && A.s[i]) assert.ok(d(A.P[i], prev.P[i]) < 0.45, `nhảy c=${c.toFixed(3)} nguyên tử ${i}`);
      for (let j = i + 1; j < K.N; j++) if (A.s[i] && A.s[j] && !lk.has(i + ',' + j)) assert.ok(d(A.P[i], A.P[j]) / A.scale > 0.85, `chồng c=${c.toFixed(3)} ${i},${j}`); }
    prev = A;
  }
});
test('ethylene phẳng, có liên kết đôi; cộng nước xong chỉ còn liên kết đơn', () => {
  assert.ok(GEO.ethylene.p.every((p) => Math.abs(p[2]) < 0.01)); assert.ok(d(GEO.ethylene.p[0], GEO.ethylene.p[1]) < d(GEO.ethanol.p[0], GEO.ethanol.p[1]) - 0.1);
  assert.equal(K.bonds(0)[0][3], 1); assert.equal(K.bonds(1)[0][3], 0); assert.equal(K.bonds(1)[0][2], 1);
});
test('hoá trị đúng ở mọi mức dừng: C 4, O 2, H 1', () => {
  for (const c of [0, 1, 2, 3, 4]) { const v = new Array(K.N).fill(0), s = K.atoms(c).s; K.bonds(c).forEach(([a, b, x, y]) => { if (s[a] && s[b]) { v[a] += x + y; v[b] += x + y; } }); for (let i = 0; i < K.N; i++) if (s[i]) assert.equal(v[i], { C: 4, O: 2, H: 1 }[K.EL[i]], `c=${c} nguyên tử ${i}`); }
});
test('nhóm viền vàng đúng nguyên tử', () => {
  const f = (k, c) => K.group(k, c).map((i) => K.EL[i]).sort().join('');
  for (const c of [0, 3, 4]) assert.equal(f('cc', c), 'CC'); for (const c of [1, 3, 4]) assert.equal(f('oh', c), 'HO'); for (const c of [2, 3, 4]) assert.equal(f('cooh', c), 'CHOO'); assert.equal(f('cc', 1), '');
});
test('quỳ tím: chỉ giấy trong lọ acetic acid hoá đỏ, và chỉ sau khi đã nhúng', () => {
  assert.deepEqual([0, 1, 2].map((k) => K.red(k, 4)), [0, 0, 1]); for (let c = 0; c <= 3.78; c += 0.02) for (const k of [0, 1, 2]) assert.equal(K.red(k, c), 0); assert.equal(K.dip(3.8), 1); assert.equal(K.CHAT.filter((x) => x.khi).map((x) => x.id).join(), 'ethylene');
});
test('giá trị bất thường: ngoài 0–4, NaN', () => { assert.deepEqual(K.molecules(-3), K.molecules(0)); assert.deepEqual(K.molecules(99), K.molecules(4)); assert.deepEqual(K.molecules(NaN), K.molecules(0)); assert.equal(K.red(9, 4), 0); });
test('chạm vào đâu gọi đúng tên', () => { assert.equal(K.partOfBond(0, 1, 0, 1), 'double'); assert.equal(K.partOfBond(1, 6, 1, 0), 'hydroxyl'); assert.equal(K.partOfBond(1, 9, 2, 1), 'carboxyl'); assert.equal(K.partOfAtom(6, 0.4), 'water'); assert.equal(K.partOfAtom(10, 2), 'water'); assert.equal(K.partOfAtom(6, 1), 'oxygen'); });
test('trang: tệp riêng cùng tên miền, đủ âm thanh, dưới 2 MB, thẻ nằm sau đúng hoạt động ở ba bài', () => {
  const D = new URL('../mo-phong/bai-24-26-27/', import.meta.url), html = fs.readFileSync(new URL('index.html', D), 'utf8'), app = fs.readFileSync(new URL('app.js', D), 'utf8');
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html) && !/\son[a-z]+=/i.test(html) && !/<iframe/i.test(html) && html.includes('Bản nháp'));
  assert.ok(!/sendBeacon|XMLHttpRequest|localStorage|https?:\/\/|data:audio/.test(app));
  let tong = 0; for (const f of fs.readdirSync(D)) if (f !== 'am') tong += fs.statSync(new URL(f, D)).size;
  for (const [k] of JSON.parse(fs.readFileSync(new URL('../tools/mo-phong/bai-24-26-27/loi.json', import.meta.url), 'utf8'))) tong += fs.statSync(new URL('am/' + k + '.mp3', D)).size;
  assert.ok(tong < 2 * 1024 * 1024, 'tổng ' + tong);
  for (const [b, neo] of [[24, 'Mô hình ethylene'], [26, 'Mô hình ethylic alcohol'], [27, 'Mô hình acetic acid']]) { const s = fs.readFileSync(new URL('../js/data/lesson-khtn9-bai' + b + '.js', import.meta.url), 'utf8').split('\n'), i = s.findIndex((l) => l.includes("t: 'mohinh'")); assert.ok(s[i].includes('#bai-' + b) && s[i].includes("sgk: 'khtn9-bai" + b + "'") && s[i - 1].includes(neo), 'bài ' + b); }
});

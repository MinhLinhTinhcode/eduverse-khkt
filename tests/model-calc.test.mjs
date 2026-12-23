/* Giai đoạn 4 — hàm tính toán thuần của 3 mô hình 3D (js/model-calc.js). Chạy: npm test */
import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);
import test from 'node:test'; import assert from 'node:assert/strict';
import { load } from './_load.mjs';
const { gen, alkane, dna } = load(['js/model-calc.js']).ModelCalc;
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-9);

test('Máy phát: dòng điện đổi đúng pha với góc quay (6 bộ số)', () => {
  const pk = gen.peak(10, 1);                                                   // 10·0,2·0,01·2π·1 / 2 = 0,0628 A
  assert.ok(near(pk, 10 * 0.2 * 0.01 * 2 * Math.PI / 2));
  assert.ok(near(gen.current(10, 1, 0), 0));                                    // mặt khung ⟂ đường sức: i = 0
  assert.ok(near(gen.current(10, 1, Math.PI / 2), pk));                          // mặt khung ∥ đường sức: i lớn nhất
  assert.ok(near(gen.current(10, 1, Math.PI), 0, 1e-12));                       // nửa vòng: i = 0, rồi đổi chiều
  assert.ok(near(gen.current(10, 1, 3 * Math.PI / 2), -pk));
  assert.ok(near(gen.current(20, 1, 1), 2 * gen.current(10, 1, 1)));             // tỉ lệ với số vòng
  assert.ok(near(gen.current(10, 2, 1), 2 * gen.current(10, 1, 1)));             // tỉ lệ với tốc độ quay
  assert.equal(gen.current(10, 0, 1), 0);                                       // giới hạn: không quay thì không có dòng
  assert.equal(gen.current(0, 1, 1), null);                                     // bất thường: 0 vòng
  assert.equal(gen.current(101, 1, 1), null);
  assert.equal(gen.current(10, -1, 1), null);
  assert.equal(gen.current(10, 1, NaN), null);
  assert.ok(near(gen.flux(10, 0), 10 * 0.2 * 0.01));                            // từ thông lớn nhất khi i = 0
});

test('Alkane: góc liên kết 109,5°; methane, ethane, propane đúng công thức', () => {
  assert.ok(near(alkane.bondAngle(), 109.47, 0.01));
  for (const [n, f, name] of [[1, 'CH4', 'methane'], [2, 'C2H6', 'ethane'], [3, 'C3H8', 'propane']]) {
    const m = alkane.full(n), c = alkane.check(m), P = alkane.positions(m);
    assert.equal(c.formula, f); assert.equal(c.complete, true); assert.equal(c.name[0], name);
    alkane.carbons(m).forEach((i) => alkane.anglesAt(m, P, i).forEach((a) => assert.ok(near(a, 109.47, 0.01), name + ' góc ' + a)));
    alkane.carbons(m).forEach((i) => assert.equal(alkane.degree(m, i), 4));
  }
});
test('Alkane: báo carbon thiếu liên kết; chặn carbon thừa liên kết (bộ số giới hạn, bất thường)', () => {
  let m = alkane.empty();
  for (let k = 0; k < 3; k++) m = alkane.add(m, 0, 'H').mol;
  let c = alkane.check(m);
  assert.equal(c.complete, false); assert.equal(JSON.stringify(c.under), '[0]'); assert.equal(c.formula, 'CH3');
  m = alkane.add(m, 0, 'H').mol;
  assert.equal(alkane.check(m).complete, true);
  const r = alkane.add(m, 0, 'H');                                              // liên kết thứ 5
  assert.equal(r.ok, false); assert.equal(r.warn, 'c-over'); assert.equal(alkane.degree(r.mol, 0), 4);
  assert.equal(alkane.add(m, 1, 'H').warn, 'h-full');                           // H chỉ 1 liên kết
  const p = alkane.full(3);
  assert.equal(alkane.add(alkane.remove(p, p.atoms.length - 1), 0, 'C').warn, 'c-over');
  let ch = alkane.empty(); ch = alkane.add(ch, 0, 'C').mol; ch = alkane.add(ch, 1, 'C').mol;
  assert.equal(alkane.add(ch, 2, 'C').warn, 'too-long');
  assert.equal(alkane.add(ch, 1, 'C').warn, 'too-long');                       // tối đa 3 carbon (propane)
  assert.equal(alkane.add(ch, 0, 'O').warn, 'invalid');
  assert.equal(alkane.remove(ch, 1), ch);                                       // carbon giữa mạch không bỏ được
  assert.equal(alkane.carbons(alkane.remove(ch, 2)).length, 2);
});

test('DNA: base bổ sung A–T, G–C; xoắn phải; hai mạch ngược chiều; 10 cặp/vòng', () => {
  assert.equal(dna.complement('ATGCCGTA'), 'TACGGCAT');
  assert.ok(dna.isPair('A', 'T') && dna.isPair('g', 'c') && !dna.isPair('A', 'G') && !dna.isPair('A', 'A'));
  assert.ok(dna.handedness() > 0);                                              // xoắn phải
  assert.equal(dna.dir(1), 1); assert.equal(dna.dir(2), -1);                    // đối song song
  const a = dna.pos(0, 1), b = dna.pos(10, 1);
  assert.ok(near(a[0], b[0]) && near(a[1], b[1]) && near(b[2] - a[2], 3.4));     // 10 cặp = 1 vòng = 3,4 nm
  const p1 = dna.pos(3, 1), p2 = dna.pos(3, 2);
  assert.ok(near(Math.hypot(p1[0] - p2[0], p1[1] - p2[1]), 2));                  // đường kính 2 nm
  assert.equal(dna.grade('ATGC', 'TACG').ok, true);
  assert.equal(JSON.stringify(dna.grade('ATGC', 'TAGG').wrong), '[2]');
  assert.equal(dna.grade('ATGC', 'TAC').ok, false);                             // thiếu base
  assert.equal(dna.valid('ATGX'), false);
  assert.equal(dna.complement('AXG'), 'T?C');
});
test('DNA 3D: phép đặt trục xoắn dựng đứng là phép quay (giữ xoắn phải), không phải phép gương', () => {
  const fs = require('node:fs');
  const src = fs.readFileSync(new URL('../js/model3d.js', import.meta.url), 'utf8');
  assert.match(src, /new T\.Vector3\(p\[0\] \* sc, p\[2\] \* sc \* 3 - zc, -p\[1\] \* sc\)/);
  // ma trận (x,y,z) → (x, z, −y) có định thức +1
  const M = [[1, 0, 0], [0, 0, 1], [0, -1, 0]];
  const det = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
  assert.equal(det, 1);
});

/* Sửa lỗi từ "Báo cáo kiểm thử EduVerse 23/12/2026" (mục 2.2). Chạy: npm test */
import test from 'node:test'; import assert from 'node:assert/strict';
import { load } from './_load.mjs';
const w = load(['js/optics-lab.js', 'js/em-lab.js', 'js/circuit-power.js', 'js/chem-lab.js', 'js/gen-lab.js']);
const G = w.GenLab.engine, C = w.ChemLab.engine, P = w.EmLab.engine.pow;

test('Punnett Aa × Aa: tỉ lệ kiểu gene theo thứ tự AA : Aa : aa là 1 : 2 : 1', () => {
  const x = G.cross('Aa', 'Aa'), keys = Object.keys(x.geno).sort();
  assert.equal(keys.join(','), 'AA,Aa,aa');
  assert.equal(G.ratio(keys.map((k) => x.geno[k]), true), '1 : 2 : 1');
  assert.equal(G.ratio(x.pheno), '3 : 1');
});
test('Tỉ lệ giữ thứ tự với số khác: 2 AA : 4 Aa : 2 aa → 1 : 2 : 1; mặc định vẫn xếp giảm', () => {
  assert.equal(G.ratio([2, 4, 2], true), '1 : 2 : 1');
  assert.equal(G.ratio([2, 4, 2]), '2 : 1 : 1');
  assert.equal(G.ratio([0, 0], true), '');
});
test('Bộ kiểm tra có sẵn của gen-lab đều đạt', () => {
  const bad = G.selfTestG().filter((t) => !t.ok).map((t) => t.name);
  assert.equal(JSON.stringify(bad), '[]');
});
test('Pb với HCl, H2SO4 loãng: mô tả phản ứng gần như dừng, không còn "kim loại tan"', () => {
  for (const R of ['HCl', 'H2SO4']) {
    const r = C.react('Pb', R);
    assert.equal(r.kind, 'react', 'Pb vẫn đứng trước H trong dãy');
    assert.match(r.obs[0], /gần như/i); assert.doesNotMatch(r.obs[0], /Kim loại tan/);
    assert.ok(r.obs[1] && r.obs[1].length > 10, 'có câu tiếng Anh');
  }
  assert.doesNotMatch(C.react('Zn', 'HCl').obs[0] || '', /gần như dừng/);
});
test('Zn + HCl: 2 g với 60 mL cho hơn 300 mL H₂ (vượt vạch bình), 0,5 g với 15 mL thì không', () => {
  assert.ok(C.stoich.h2Produced(2, 60, 1, 24.79).V_mL > 300);
  assert.ok(C.stoich.h2Produced(0.5, 15, 1, 24.79).V_mL < 300);
});
test('Công suất định mức: bóng 2,5 V ở 4 V cháy; ở 2,6 V chỉ cảnh báo; 220 V–60 W ở 110 V sáng yếu', () => {
  assert.equal(P.actual(4, 2.5, 2.5).state, 'burn');
  assert.equal(P.actual(2.6, 2.5, 2.5).state, 'over');
  assert.equal(P.actual(110, 220, 60).state, 'dim');
  assert.equal(P.actual(0, 220, 60).state, 'off');
  assert.equal(P.actual(220, 220, 60).state, 'ok');
});
test('Bộ kiểm tra có sẵn của chem-lab và em-lab đều đạt', () => {
  const bad = w.ChemLab.engine.selfTest().concat(w.EmLab.engine.selfTest()).filter((t) => !t.ok).map((t) => t.name);
  assert.equal(JSON.stringify(bad), '[]');
});

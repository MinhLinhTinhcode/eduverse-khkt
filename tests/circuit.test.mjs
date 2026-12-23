/* Giai đoạn 1 – mục 1: mạch Hình 11.1 (KHTN 9 bài 11) và bóng đèn vượt định mức. Chạy: node --test tests/ */
import test from 'node:test'; import assert from 'node:assert/strict';
import { load } from './_load.mjs';
const w = load(['js/optics-lab.js', 'js/circuit-lab.js', 'js/circuit-ui.js']);
const E = w.CircuitLab.engine, UI = w.CircuitUI;
const near = (a, b, e) => Math.abs(a - b) <= e;
const board = (name) => { const f = UI.PRESETS[name](); return { parts: f.parts, wires: f.wires }; };
const swap = (S, from, to) => { S.wires = S.wires.map((x) => x.map((p) => p.replace(from + '.', to + '.'))); };

test('Hình 11.1 với R1 = 24 Ω: bóng 2,5 V sáng bình thường, ampe kế đã nối, không quá thang', () => {
  const S = board('h111'), r = UI.solveBoard(S);
  const lamp = S.parts.find((p) => p.type === 'lamp'), amm = S.parts.find((p) => p.type === 'amm');
  assert.equal(lamp.vr, 2.5);
  assert.ok(near(Math.abs(r.el.l.V), 2.48, 0.02), 'U đèn = ' + r.el.l.V);
  assert.ok(near(Math.abs(r.el.a.I), 0.397, 0.002), 'I = ' + r.el.a.I);
  assert.ok(Math.abs(r.el.a.I) <= amm.range, 'không vượt thang 0,6 A');
  assert.equal(r.burned.length, 0); assert.equal(r.overRated.length, 0);
});

for (const [rid, R] of [['r2', 36], ['r3', 48]]) {
  test('Thay R1 bằng ' + rid + ' = ' + R + ' Ω: đèn tối hơn và không vượt 2,5 V', () => {
    const S = board('h111'); swap(S, 'r1', rid);
    const r = UI.solveBoard(S), I = 12 / (6.25 + R);
    assert.ok(near(Math.abs(r.el.a.I), I, 1e-3)); assert.ok(Math.abs(r.el.l.V) < 2.5);
    assert.equal(r.burned.length, 0);
  });
}

test('Bỏ hết điện trở (đèn nối thẳng 12 V): bóng cháy, mạch hở, có thông báo hai thứ tiếng', () => {
  const S = board('h111');
  S.wires = S.wires.filter((x) => !x.some((p) => p.startsWith('r1.'))).concat([['a.b', 's.b']]);
  const r = UI.solveBoard(S), st = UI.statusOf(r);
  assert.equal(r.burned.length, 1);
  assert.ok(Math.abs(r.el.a.I) < 1e-4, 'sau khi cháy không còn dòng điện');
  assert.match(st[0], /đã cháy/); assert.match(st[1], /burnt out/);
});

test('Bóng chịu 1,1 lần định mức: chưa cháy nhưng có cảnh báo vượt định mức', () => {
  const S = { parts: [UI.PRESETS.h111().parts[0], Object.assign(UI.PRESETS.h111().parts[2], { value: 6.25 })], wires: [] };
  S.parts[0].value = 2.75; S.wires = [['s.a', 'l.a'], ['l.b', 's.b']];
  const r = UI.solveBoard(S);
  assert.equal(r.burned.length, 0); assert.equal(r.overRated.length, 1);
  assert.match(UI.statusOf(r)[0], /lớn hơn định mức/);
});

test('Ampe kế 0,6 A trong mạch 12 V – 6 Ω (2 A): báo quá thang đo', () => {
  const S = { parts: [UI.PRESETS.h112().parts[0], UI.PRESETS.h111().parts[3], UI.PRESETS.h112().parts[4]], wires: [] };
  S.wires = [['s.a', 'a.a'], ['a.b', 'r.a'], ['r.b', 's.b']];
  const r = UI.solveBoard(S); const a = S.parts[1];
  assert.equal(a.range, 0.6); assert.ok(Math.abs(r.el.a.I) > a.range);
  assert.ok(Array.isArray(UI.MSG.range) && /Quá thang đo/.test(UI.MSG.range[0]) && /Over range/.test(UI.MSG.range[1]));
});

test('Bộ kiểm tra có sẵn của engine (selfTest) đều đạt', () => {
  const bad = E.selfTest().filter((t) => !t.ok);
  assert.equal(JSON.stringify(bad.map((t) => t.name)), '[]');
});

test('Rà các mạch mẫu khác: không bóng nào cháy hay vượt định mức khi mới mở', () => {
  for (const name of Object.keys(UI.PRESETS)) {
    const S = board(name); if (!S.parts.length) continue;
    const r = UI.solveBoard(S);
    assert.equal((r.burned || []).length, 0, name); assert.equal((r.overRated || []).length, 0, name);
  }
});

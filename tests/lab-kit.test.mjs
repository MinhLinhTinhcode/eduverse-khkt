/* Giai đoạn 2 — hàm tính toán thuần của khung thí nghiệm (js/lab-models.js). Chạy: npm test */
import test from 'node:test'; import assert from 'node:assert/strict';
import { load } from './_load.mjs';
const w = load(['js/lab-models.js']);
const { tir, ohm, series, seeded, linearFit, originFit, toCSV } = w.LabModels;
const near = (a, b, eps) => Math.abs(a - b) < eps;

/* ---------------- 1. Phản xạ toàn phần ---------------- */
test('Góc tới hạn thuỷ tinh (n = 1,5) – không khí = 41,8° (sai lệch < 0,1°)', () => {
  const ic = tir.critical(1.5, 1);
  assert.ok(near(ic, 41.8, 0.1), String(ic));
  assert.ok(near(ic, 41.81, 0.01));
});
test('Phản xạ toàn phần — 6 bộ số: bình thường, giới hạn, bất thường', () => {
  const a = tir.measure({ medium: 'glass', dir: 'out', i: 30 });            // bình thường: sin r = 1,5·sin30 = 0,75
  assert.equal(a.ok, true); assert.equal(a.values.tir, false); assert.ok(near(a.values.r, 48.6, 0.06));
  const b = tir.measure({ medium: 'glass', dir: 'out', i: 0 });             // giới hạn: tia vuông góc đi thẳng
  assert.equal(b.values.r, 0);
  const c = tir.measure({ medium: 'glass', dir: 'out', i: 41.8 });          // ngay dưới góc tới hạn: còn tia khúc xạ, r gần 90°
  assert.equal(c.values.tir, false); assert.ok(c.values.r > 85);
  const d = tir.measure({ medium: 'glass', dir: 'out', i: 41.9 });          // ngay trên: phản xạ toàn phần
  assert.equal(d.values.tir, true); assert.equal(d.values.r, null);
  const e = tir.measure({ medium: 'glass', dir: 'in', i: 89.9 });           // hiểu sai thường gặp: chiều ngược lại KHÔNG phản xạ toàn phần
  assert.equal(e.values.tir, false); assert.ok(near(e.values.r, 41.8, 0.1));
  const f = tir.measure({ medium: 'glass', dir: 'out', i: 95 });            // bất thường: ngoài khoảng
  assert.equal(f.ok, false); assert.ok(f.flags.includes('range'));
  assert.equal(tir.measure({ medium: 'glass', i: 'abc' }).ok, false);
  assert.equal(tir.critical(1, 1.5), null);                                 // n1 < n2: không có góc tới hạn
  assert.equal(tir.critical(-1, 1), null);
});
test('Nước 1,33 → 48,8°; kim cương 2,42 → 24,4°', () => {
  assert.ok(near(tir.critical(1.33, 1), 48.75, 0.05));
  assert.ok(near(tir.critical(2.42, 1), 24.41, 0.05));
});

/* ---------------- 2. Định luật Ohm ---------------- */
test('Định luật Ohm — 7 bộ số: bình thường, giới hạn, quá thang, vượt định mức, cháy, bất thường', () => {
  const a = ohm.measure({ U: 6, R: 20, scale: '3' });                       // bình thường: 0,3 A
  assert.equal(a.ok, true); assert.equal(a.values.I, 0.3);
  const b = ohm.measure({ U: 0, R: 20, scale: '0.6' });                     // giới hạn dưới
  assert.equal(b.ok, true); assert.equal(b.values.I, 0);
  const c = ohm.measure({ U: 12, R: 20, scale: '0.6' });                    // giới hạn trên của thang 0,6 A: 0,6 A, P = 7,2 W > 1,2·5 → cháy
  assert.equal(c.ok, false); assert.ok(c.flags.includes('burn'));
  const d = ohm.measure({ U: 8, R: 40, scale: '0.6' });                     // 0,2 A, P = 1,6 W: bình thường
  assert.equal(d.ok, true); assert.equal(d.values.I, 0.2);
  const e = ohm.measure({ U: 7, R: 10, scale: '0.6' });                     // 0,7 A > 0,6 A: quá thang
  assert.equal(e.ok, false); assert.ok(e.flags.includes('over')); assert.match(e.note.vi, /Quá thang đo/); assert.match(e.note.en, /Over range/);
  const f = ohm.measure({ U: 7.5, R: 10, scale: '3' });                     // P = 5,625 W: vượt định mức 5 W nhưng chưa cháy → không cho ghi
  assert.equal(f.ok, false); assert.ok(f.flags.includes('overrated'));
  const g = ohm.measure({ U: 8, R: 10, scale: '3' });                       // P = 6,4 W > 6 W: cháy, I = 0
  assert.equal(g.ok, false); assert.ok(g.flags.includes('burn')); assert.equal(g.values.I, 0);
  const h = ohm.measure({ U: 3, R: 20, scale: '3', burned: true });         // đã cháy: mạch hở dù U nhỏ
  assert.equal(h.ok, false); assert.equal(h.values.I, 0);
  assert.equal(ohm.measure({ U: -1, R: 20, scale: '3' }).ok, false);        // bất thường
  assert.equal(ohm.measure({ U: 13, R: 20, scale: '3' }).ok, false);
  assert.equal(ohm.measure({ U: 2, R: 0, scale: '3' }).ok, false);
});
test('Ampe kế đặt trước hay sau điện trở chỉ cùng một số (dòng điện không bị "tiêu hao")', () => {
  const a = ohm.measure({ U: 4, R: 20, scale: '0.6', pos: 'before' }), b = ohm.measure({ U: 4, R: 20, scale: '0.6', pos: 'after' });
  assert.equal(a.values.I, b.values.I);
});
test('Không linh kiện nào vượt định mức mà vẫn "chạy bình thường" trên toàn dải U, R, thang', () => {
  for (const R of ohm.cfg.resistors) for (let U = 0; U <= 12; U += 0.5) for (const scale of ['0.6', '3']) {
    const m = ohm.measure({ U, R, scale });
    if (U * U / R > ohm.cfg.pRated) assert.equal(m.ok, false, 'U=' + U + ' R=' + R);
  }
});

/* ---------------- 3. Dãy hoạt động hoá học ---------------- */
test('Dãy hoạt động — 7 bộ số gồm hiểu sai "mọi kim loại đều đẩy được H khỏi acid"', () => {
  const r = (metal, solution) => series.measure({ metal, solution });
  assert.equal(r('Mg', 'HCl').values.reacts, true);
  assert.equal(r('Fe', 'HCl').values.eq, 'Fe + 2HCl → FeCl₂ + H₂↑');
  assert.equal(r('Cu', 'HCl').values.reacts, false);                        // Cu sau H
  assert.equal(r('Ag', 'HCl').values.reacts, false);
  assert.equal(r('Fe', 'CuSO4').values.eq, 'Fe + CuSO₄ → FeSO₄ + Cu↓');
  assert.equal(r('Cu', 'AgNO3').values.eq, 'Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag↓');
  assert.equal(r('Cu', 'FeSO4').values.reacts, false);                      // kim loại yếu không đẩy kim loại mạnh
  assert.equal(r('Zn', 'ZnSO4').values.reacts, false);                      // giới hạn: cùng kim loại
  assert.ok(r('Zn', 'ZnSO4').flags.includes('same'));
  assert.equal(r('Na', 'HCl').ok, false);                                   // bất thường: không có trong bộ dụng cụ
  assert.equal(r('Fe', 'H2O').ok, false);
});
test('Điểm từ số liệu học sinh xếp đúng Mg > Zn > Fe > Cu > Ag khi thử đủ 25 cặp', () => {
  const rows = [];
  for (const m of Object.keys(series.metals)) for (const s of Object.keys(series.solutions)) rows.push(series.measure({ metal: m, solution: s }).values);
  const sc = series.score(rows);
  const order = Object.keys(sc).sort((a, b) => sc[b].reacted - sc[a].reacted).join(' > ');
  assert.equal(order, 'Mg > Zn > Fe > Cu > Ag');
  assert.equal(JSON.stringify(['Mg', 'Zn', 'Fe', 'Cu', 'Ag'].map((k) => sc[k].reacted)), '[5,4,3,1,0]');
});

/* ---------------- Tiện ích chung ---------------- */
test('Sai số đo dùng hạt giống cố định: cùng hạt giống → cùng số liệu; khác hạt giống → khác', () => {
  const run = (seed) => [1, 2, 3, 4].map((k) => ohm.measure({ U: 2 * k, R: 40, scale: '0.6' }, seeded(seed * 1000 + k)).values.I);
  assert.equal(JSON.stringify(run(2026)), JSON.stringify(run(2026)));
  assert.notEqual(JSON.stringify(run(2026)), JSON.stringify(run(7)));
  const g = seeded(1), xs = Array.from({ length: 2000 }, () => g.gauss());
  const mean = xs.reduce((s, x) => s + x, 0) / xs.length;
  assert.ok(Math.abs(mean) < 0.1);
});
test('Hồi quy: đường qua gốc và đường thẳng thường', () => {
  assert.ok(near(originFit([{ x: 2, y: 0.1 }, { x: 4, y: 0.2 }, { x: 6, y: 0.3 }]).k, 0.05, 1e-9));
  const f = linearFit([{ x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 5 }]);
  assert.ok(near(f.a, 2, 1e-9) && near(f.b, 1, 1e-9));
  assert.equal(linearFit([{ x: 1, y: 1 }]), null);
  assert.equal(originFit([]), null);
});
test('CSV: có BOM, đầu tệp, bọc ô có dấu phẩy và ngoặc kép', () => {
  const s = toCSV([{ label: 'U (V)', key: 'U' }, { label: 'Ghi chú', key: 'n' }], [{ U: 2, n: 'a, "b"' }], [['Hạt giống', 2026]]);
  assert.equal(s.charCodeAt(0), 0xFEFF);
  assert.match(s, /Hạt giống,2026\r\n\r\nU \(V\),Ghi chú\r\n2,"a, ""b"""\r\n$/);
});

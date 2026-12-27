/* Bài 42 "Chuỗi ngọc sự sống": chạy lại đúng công thức cuộn sợi trong mã (GL → JS) để kiểm tra sợi không đứt, càng cuộn càng ngắn */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('../tools/mo-phong/bai-42/src/main.js', import.meta.url), 'utf8');
const C = new Function(src.match(/const NB=560[^;]*;/)[0] + 'return {NB,TW,LW,LK,K1,R2,D1,K2,R3,K3,SC,SG,SE,S0,TH,RB}')();
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, q1 = (x) => Math.sqrt(Math.max(0, 1 - x * x)), s2 = (x) => 1 / Math.cosh(x) ** 2;
const PH = (s) => (s + 1.6 * C.SG * (Math.tanh((s - C.SC) / C.SG) + Math.tanh(C.SC / C.SG)) + 0.9 * C.SE * (Math.tanh((s - C.S0) / C.SE) + Math.tanh((s + C.S0) / C.SE))) / C.R3;
const RD = (s) => C.R3 / (1 + 1.6 * s2((s - C.SC) / C.SG) + 0.9 * s2((s - C.S0) / C.SE) + 0.9 * s2((s + C.S0) / C.SE));
function diem(t, A, B, D) {   // tâm sợi DNA tại vị trí t, mức quấn histone A, sợi nhiễm sắc B, nhiễm sắc thể D
  const i = Math.floor(t + 0.5), f = t - i, u = Math.max(0, 1 - 2 * Math.abs(f)), q = 0.5 * Math.sign(f) * (1 - u ** 1.7), lw = C.LW * q1(C.K1 * A), X = i * (lw + C.LK) + q * lw + f * C.LK, ph = -C.TW * A * (i + q), s = X * q1(C.K2 * B), an = D * C.K3 * PH(s);
  const dot = (a, b) => a.map((x, k) => x + b[k]), nh = (a, k) => a.map((x) => x * k), cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], ch = (a) => nh(a, 1 / Math.hypot(...a));
  const er = [Math.cos(an), 0, Math.sin(an)], ep = [-Math.sin(an), 0, Math.cos(an)]; let P = dot(nh(er, RD(s) * sm(0, 0.5, D)), [0, s * q1(C.K3 * D), 0]), T = ch(dot(nh(ep, C.K3 * D), [0, q1(C.K3 * D), 0])), N = er, Bn = cr(T, N);
  const a2 = -C.TH * B * X / C.D1, n2 = dot(nh(N, Math.cos(a2)), nh(Bn, Math.sin(a2))), e2 = dot(nh(N, -Math.sin(a2)), nh(Bn, Math.cos(a2))); P = dot(P, nh(n2, C.R2 * sm(0, 0.5, B))); T = ch(dot(nh(T, q1(C.K2 * B)), nh(e2, -C.K2 * B))); N = n2; Bn = cr(T, N);
  const ro = C.RB * sm(0, 0.2, A) * (1 - 0.3 * A * (1 - u) ** 3); return dot(P, dot(nh(N, Math.cos(ph) * ro), nh(Bn, Math.sin(ph) * ro)));
}
const muc = [[0, 0, 0], [0.3, 0, 0], [1, 0, 0], [1, 0.5, 0], [1, 1, 0], [1, 1, 0.4], [1, 1, 1]];
test('một sợi liền ở mọi mức cuộn: hai điểm sát nhau trên sợi không bao giờ rời xa', () => {
  for (const m of muc) { let mx = 0, tr = diem(-20, ...m); for (let t = -19.99; t <= 20; t += 0.01) { const p = diem(t, ...m); mx = Math.max(mx, Math.hypot(p[0] - tr[0], p[1] - tr[1], p[2] - tr[2])); tr = p; } assert.ok(mx < 0.6, m + ' bước lớn nhất ' + mx.toFixed(2)); }
});
test('càng cuộn thì sợi càng ngắn', () => { let c = Infinity; for (const m of [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1]]) { const a = diem(-200, ...m), b = diem(200, ...m), d = Math.abs(a[1] - b[1]); assert.ok(d < c * 0.75, m + ' ' + d.toFixed(0)); c = d; } });
test('DNA quấn khoảng 1,7 vòng quanh mỗi hạt histone, quấn trái', () => { assert.ok(Math.abs(C.TW / (2 * Math.PI) - 1.7) < 0.01); assert.ok(/ph1=-/.test(src)); });
test('nội dung: không viết một sợi DNA dài một mét, có đủ ý về một phân tử và hai phân tử', () => {
  const L = fs.readFileSync(new URL('../tools/mo-phong/bai-42/loi.json', import.meta.url), 'utf8') + src; assert.ok(!/sợi DNA dài (khoảng )?(một|1|hai|2) mét/i.test(L)); assert.ok(L.includes('Tổng chiều dài DNA trong nhân')); assert.ok(L.includes('Mỗi chromatid có một phân tử DNA'));
});

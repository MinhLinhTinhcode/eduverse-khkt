/* Hàm tính thuần của mô phỏng "Nải chuối và lọ giấm" (không đụng giao diện, có kiểm thử).
   Mọi thứ trên hình tính từ MỘT số c (0–4): 0 ethylene · 1 cộng nước · 2 tác dụng với oxygen · 3 so sánh ba phân tử · 4 giấy quỳ tím.
   Dừng ở đâu cũng có hình đúng, nên không bao giờ kẹt dở dang. Đơn vị độ dài: Å (toạ độ gốc do RDKit tính, geo.js).
   Giả thiết: chỉ mô tả chất đầu và chất cuối; đường đi của nguyên tử ở giữa là minh hoạ, không phải cơ chế phản ứng. */
import { GEO } from './geo.js';
export const LV = 5;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, Number.isFinite(x) ? x : a));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t, mix3 = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t)];
const add = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
const SLOT = [-5.6, 0, 5.6];                         // chỗ đứng của ba chất ở mức So sánh và Quỳ tím
const CO = { e: [-0.668, 0, 0], a: [-1.2, -0.1, 0], c: [-1.2, -0.1, 0] };   // dời để phân tử nằm giữa
const XOAY = -0.3, cR = Math.cos(XOAY), sR = Math.sin(XOAY), ry = (p) => [p[0] * cR + p[2] * sR, p[1], -p[0] * sR + p[2] * cR];   // xoay nhẹ quanh trục đứng cho dễ thấy chiều sâu
const E = GEO.ethylene.p.map((p) => ry(add(p, CO.e))), A = GEO.ethanol.p.map((p) => ry(add(p, CO.a))), X = GEO.acetic.p.map((p) => ry(add(p, CO.c)));

/* 11 nguyên tử theo dõi suốt hai phản ứng: 0 C · 1 C · 2–5 H của ethylene · 6 O, 7 H, 8 H của nước · 9 O, 10 O của oxygen */
const W = GEO.water.p, rotW = (p) => { const t = -2.05, c = Math.cos(t), s = Math.sin(t), x = p[0] * c - p[1] * s, y = p[0] * s + p[1] * c; return [x, y, 0.35 * y]; };
const at = (o, list) => list.map((p) => ry(add(o, p)));
const WN = at([1.15, 2.75, 0.5], W.map(rotW)), WF = at([9.5, 6.5, 0.5], W.map(rotW));            // nước: gần, xa (H thứ nhất giữ lại với O)
const O2v = [[0, 0, 0], [0.86, -0.75, 0]], ON = at([1.9, -2.35, 0.2], O2v), OF = at([9.5, -7, 0.2], O2v);
const WP = at([3.75, -1.35, 0], W.map((p) => [p[0], p[1], p[2]])), WPF = at([13, -8, 0], W);        // nước sinh ra
const P0 = [E[0], E[1], E[2], E[3], E[4], E[5]];
const P1 = [A[0], A[1], A[4], A[3], A[6], A[7], A[2], A[8], A[5]];
const P2 = [X[0], X[1], X[5], X[6], WP[2], WP[1], X[2], X[7], X[4], X[3], WP[0]];
const MAIN = ['C', 'C', 'H', 'H', 'H', 'H', 'O', 'H', 'H', 'O', 'O'];
export const EL = MAIN.concat(GEO.ethylene.el, GEO.ethanol.el);     // 0–10 phân tử chính, 11–16 ethylene, 17–25 ethylic alcohol (mức So sánh)
const NE = 11, NA = 17;
export const N = EL.length;

/* vị trí và cỡ (0 = ngoài khung, chưa xuất hiện) của mọi nguyên tử tại mức c */
export function atoms(c) {
  c = clamp(c, 0, 4); const P = new Array(N), s = new Float32Array(N).fill(0);
  if (c <= 1) {
    const near = smooth(0, 0.5, c), m = smooth(0.5, 1, c);
    for (let i = 0; i < 6; i++) { P[i] = mix3(P0[i], P1[i], m); s[i] = 1; }
    for (let k = 0; k < 3; k++) { P[6 + k] = mix3(mix3(WF[k], WN[k], near), P1[6 + k], m); s[6 + k] = c > 0.01 ? 1 : 0; }
    P[9] = OF[0]; P[10] = OF[1];
  } else {
    const u = Math.min(c, 2) - 1, near = smooth(0, 0.5, u), m = smooth(0.5, 1, u);
    for (let i = 0; i < 9; i++) { P[i] = mix3(P1[i], P2[i], m); s[i] = 1; }
    for (let k = 0; k < 2; k++) { P[9 + k] = mix3(mix3(OF[k], ON[k], near), P2[9 + k], m); s[9 + k] = u > 0.01 ? 1 : 0; }
    // hai H rời đi vòng phía trước và phía sau, không xuyên qua nguyên tử khác
    const arc = Math.sin(Math.PI * m) * 1.1; P[4] = add(P[4], [0, 0, arc]); P[5] = add(P[5], [0, 0, -arc]);
  }
  const u3 = clamp(c - 2), mv = smooth(0.05, 0.6, u3), up = smooth(3, 3.4, c), sc = 1 - 0.4 * up, yy = 2.55 * up;
  if (c > 2) {
    const go = smooth(0, 0.55, u3);
    [[10, 0], [5, 1], [4, 2]].forEach(([i, k]) => { P[i] = mix3(WP[k], WPF[k], go); s[i] = go < 0.999 ? 1 : 0; });
    for (const i of [0, 1, 2, 3, 6, 7, 8, 9]) P[i] = [P[i][0] * sc + SLOT[2] * mv, P[i][1] * sc + yy, P[i][2] * sc];
  }
  const inE = smooth(0.25, 0.85, u3), inA = smooth(0.35, 1, u3), vis = c > 2.24 ? 1 : 0;
  for (let i = 0; i < 6; i++) { P[NE + i] = [E[i][0] * sc + mix(-18, SLOT[0], inE), E[i][1] * sc + yy, E[i][2] * sc]; s[NE + i] = vis; }
  for (let i = 0; i < 9; i++) { P[NA + i] = [A[i][0] * sc + SLOT[1], A[i][1] * sc + yy + mix(10, 0, inA), A[i][2] * sc]; s[NA + i] = c > 2.34 ? 1 : 0; }
  return { P, s, scale: sc };
}
/* liên kết: [i, j, độ hiện (0–1), độ hiện của thanh thứ hai (liên kết đôi)] */
export function bonds(c) {
  c = clamp(c, 0, 4);
  const br = (k) => 1 - smooth(k + 0.5, k + 0.62, c), fo = (k) => smooth(k + 0.82, k + 0.97, c), keep = 1;
  const L = [[0, 1, 1, br(0)], [0, 2, 1, 0], [0, 3, 1, 0], [1, 4, br(1), 0], [1, 5, br(1), 0], [6, 7, 1, 0], [6, 8, br(0), 0], [0, 8, fo(0), 0], [1, 6, fo(0), 0],
    [9, 10, br(1), br(1)], [1, 9, fo(1), fo(1)], [10, 4, fo(1), 0], [10, 5, fo(1), 0]];
  GEO.ethylene.bonds.forEach(([a, b, o]) => L.push([NE + a, NE + b, keep, o === 2 ? 1 : 0]));
  GEO.ethanol.bonds.forEach(([a, b]) => L.push([NA + a, NA + b, keep, 0]));
  return L;
}
export const NB = bonds(0).length;
/* nhóm nguyên tử được viền vàng ở mức c: cc (C=C), oh (–OH), cooh (–COOH) */
export function group(key, c) {
  if (key === 'cc') return c < 0.5 ? [0, 1] : c > 2.5 ? [NE, NE + 1] : [];
  if (key === 'oh') return c > 0.97 && c < 1.5 ? [6, 7] : c > 2.6 ? [NA + 2, NA + 8] : [];
  if (key === 'cooh') return c > 1.97 ? [1, 6, 7, 9] : [];
  return [];
}
/* điểm neo của nhãn tên bộ phận: [khoá, chỉ số các nguyên tử lấy trung điểm] */
export function anchors(c) {
  const k = Math.round(c), R = { carbon: [0], hydrogen: [2] };
  if (c < 0.5) R.double = [0, 1];
  if (k === 1) { R.hydroxyl = [6, 7]; R.hydrogen = [3]; }
  if (k === 2) { R.oxygen = [9]; R.carboxyl = [1, 6]; R.hydrogen = [3]; R.water = [10]; }
  if (k >= 3) return Object.assign(k === 3 ? { carbon: [NA], hydrogen: [NA + 3], oxygen: [9] } : {}, { double: [NE, NE + 1], hydroxyl: [NA + 2, NA + 8], carboxyl: [1, 6] });
  return R;
}
/* chạm vào nguyên tử i hoặc liên kết [i, j] thì gọi tên gì */
export function partOfAtom(i, c) {
  if ([6, 7, 8].includes(i) && c < 0.75) return 'water';
  if (([10, 4, 5].includes(i)) && c > 1.75) return 'water';
  return { C: 'carbon', H: 'hydrogen', O: 'oxygen' }[EL[i]];
}
export function partOfBond(i, j, c, dbl) {
  const s = new Set([i, j]), has = (a, b) => s.has(a) && s.has(b);
  if (dbl > 0.5 && EL[i] === 'C' && EL[j] === 'C') return 'double';
  if (c > 0.8 && c < 1.5 && (has(1, 6) || has(6, 7))) return 'hydroxyl';
  if (c > 1.8 && (has(1, 6) || has(6, 7) || has(1, 9))) return 'carboxyl';
  if (has(NA + 1, NA + 2) || has(NA + 2, NA + 8)) return 'hydroxyl';
  return partOfAtom(EL[i] === 'H' ? j : i, c);
}
/* phân tử nào có liên kết với nhau: đếm nguyên tố trong từng mảnh (dùng để kiểm bảo toàn nguyên tố) */
export function molecules(c) {
  const { s } = atoms(c), par = [...Array(N).keys()], f = (i) => (par[i] === i ? i : (par[i] = f(par[i])));
  bonds(c).forEach(([a, b, k]) => { if (k > 0.5) par[f(a)] = f(b); });
  const M = {}; for (let i = 0; i < N; i++) if (s[i] > 0.5) { const r = f(i); (M[r] = M[r] || { C: 0, H: 0, O: 0 })[EL[i]]++; }
  return Object.values(M).map((m) => ['C', 'H', 'O'].filter((e) => m[e]).map((e) => e + (m[e] > 1 ? m[e] : '')).join('')).sort();
}
export const count = (list) => { const n = { C: 0, H: 0, O: 0 }; list.forEach((f) => f.replace(/([CHO])(\d*)/g, (_, e, k) => { n[e] += k ? +k : 1; })); return n; };
/* ---- giấy quỳ tím ẩm ---- */
export const CHAT = [{ id: 'ethylene', acid: false, khi: true }, { id: 'ethanol', acid: false }, { id: 'acetic', acid: true }];
export const jars = (c) => smooth(3.1, 3.5, c);               // lọ lên tới mặt bàn
export const dip = (c) => smooth(3.5, 3.78, c);               // giấy nhúng xuống
export const red = (k, c) => (CHAT[k] && CHAT[k].acid ? smooth(3.8, 3.97, c) : 0);   // chỉ chất có nhóm –COOH làm quỳ tím hoá đỏ
export const slotX = (k) => SLOT[k];
/* khung nhìn cần thấy: tâm và nửa rộng, nửa cao */
const VIEW = [[0, 0, 3.1, 2.1], [0, 0.1, 3.3, 2.3], [0.9, -0.2, 4.6, 2.6], [0, 0, 8.6, 2.6], [0, -0.45, 8.2, 4.35]];
export function view(c) {
  c = clamp(c, 0, 4); const i = Math.min(3, Math.floor(c)), f = smooth(0, 1, c - i), V = VIEW[i].map((v, k) => mix(v, VIEW[i + 1][k], f));
  const b = i < 2 ? Math.sin(Math.PI * (c - i)) * 1.3 : 0; V[2] += b; V[3] += b; return V;     // lùi ra khi có phân tử mới bay vào
}
export const EQ = { 1: ['CH₂=CH₂ + H₂O', 't°, H⁺', 'C₂H₅OH', ['C2H4', 'H2O'], ['C2H6O']], 2: ['C₂H₅OH + O₂', 'men giấm', 'CH₃COOH + H₂O', ['C2H6O', 'O2'], ['C2H4O2', 'H2O']] };

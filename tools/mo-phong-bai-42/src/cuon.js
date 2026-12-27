/* Hàm tính thuần của mô hình "Chuỗi ngọc sự sống" (không phụ thuộc giao diện).
   MỘT công thức cuộn ba tầng cho cả sợi DNA, điều khiển bằng một số c từ 0 (duỗi) đến 3 (cuộn hết):
     tầng 1 (0→1): DNA quấn trái ~1,7 vòng quanh mỗi hạt histone (chuỗi hạt);
     tầng 2 (1→2): chuỗi hạt xoắn thành sợi nhiễm sắc;
     tầng 3 (2→3): sợi nhiễm sắc xoắn tiếp thành chromatid của nhiễm sắc thể.
   Sợi được đánh số theo độ dài DNA s (0…L): DNA không bao giờ bị cắt, chỉ đổi hình.
   Nhân đôi (rep 0→1) chỉ xảy ra khi sợi duỗi (c = 0); sau đó hai phân tử DNA cuộn thành hai chromatid chị em,
   đặt cạnh nhau, chạm ở tâm động, không lồng vào nhau.
   Đơn vị: tuỳ ý trong cảnh (bán kính vòng quấn quanh histone ≈ 1). Hình không đúng tỉ lệ. */
const TAU = Math.PI * 2;
export const R_DNA = 0.22;                 // bán kính sợi DNA kép
export const R_BEAD = 0.78;                // bán kính hạt histone
export const R1 = 1.05;                    // bán kính vòng DNA quấn quanh hạt
export const TURNS = 1.7;                  // số vòng quấn quanh mỗi hạt
export const PSI = TURNS * TAU;
export const H1 = 0.7;                     // bước của vòng quấn (dọc theo trục hạt)
export const LW = PSI * Math.hypot(R1, H1 / TAU);   // độ dài DNA quấn quanh một hạt
export const D1 = 2.3;                     // khoảng cách hai hạt trong chuỗi hạt
export const R2 = 2.2, P2 = 2.9, W2 = TAU / P2;     // sợi nhiễm sắc: bán kính, bước xoắn
export const R3 = 3.4, P3 = 6.0, W3 = TAU / P3;     // chromatid: bán kính, bước xoắn
export const PINCH = 0.55, PINCH_W = 16;           // tâm động: chỗ thắt (bớt bán kính xoắn tầng 3), độ rộng chỗ thắt
export const M = 340;                      // số hạt histone trên một phân tử DNA
export const FC = 0.42;                    // vị trí tâm động (phần độ dài tính từ đầu sợi)
export const BETA = 0.42;                  // độ choãi hai cánh của hình chữ X
export const BP = 0.075;                   // khoảng cách hai cặp nucleotide
export const HELIX = 10.5 * BP;            // một vòng xoắn kép (10,5 cặp)
export const WIN = [168, 171];             // đoạn vẽ chi tiết hai mạch và các cặp nucleotide (theo số hạt)
export const GENE = [169.6, 177];          // đoạn gene (vàng)
export const ORIGINS = 9;                  // số điểm khởi đầu nhân đôi

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/* mức cuộn của từng tầng (0…1) */
export function amps(c) { return [clamp(c, 0, 1), clamp(c - 1, 0, 1), clamp(c - 2, 0, 1)]; }
/* độ dài các tầng theo DNA và hệ số co của mỗi vòng xoắn (giữ đúng độ dài dọc sợi) */
export function gFactors(c) { const [, a2, a3] = amps(c); return [Math.hypot(1, a2 * R2 * W2), Math.hypot(1, a3 * R3 * W3)]; }
/* bán kính lớn nhất của sợi quanh trục chromatid ở mức c: dùng để hai chromatid không lồng vào nhau */
export function ext(c) { const [a1, a2, a3] = amps(c); return (R_DNA + a1 * (Math.hypot(R1, H1 * PSI / (2 * TAU)) + 0.12) + a2 * R2 + a3 * R3) * 1.06; }

/* ---- Tầng 1: toạ độ cục bộ (dọc trục q, lệch theo N, lệch theo B) của điểm s khi quấn hết ---- */
function wrapPoint(center, psi) {
  return [center + R1 * Math.sin(psi), H1 * (psi / TAU - TURNS / 2), -R1 * Math.cos(psi)];
}
function wrapTangent(psi) { const v = [R1 * Math.cos(psi), H1 / TAU, R1 * Math.sin(psi)], n = Math.hypot(v[0], v[1], v[2]); return [v[0] / n, v[1] / n, v[2] / n]; }
const EXIT = wrapPoint(0, PSI), EXIT_T = wrapTangent(PSI), ENTRY = wrapPoint(0, 0), ENTRY_T = wrapTangent(0);
export const beadCenter = (j) => (j + 0.5) * D1;
/* đoạn nối là đường cong Hermite; độ dài đoạn nối LL lấy đúng bằng độ dài đường cong đó (DNA không bị kéo giãn) */
const P0 = [-D1 + EXIT[0], EXIT[1], EXIT[2]], P1 = [ENTRY[0], ENTRY[1], ENTRY[2]];
const MH = Math.hypot(P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]);
function hermite(t, c0, c1) {
  const p0 = [c0 + EXIT[0], EXIT[1], EXIT[2]], p1 = [c1 + ENTRY[0], ENTRY[1], ENTRY[2]];
  const h00 = 2 * t * t * t - 3 * t * t + 1, h10 = t * t * t - 2 * t * t + t, h01 = -2 * t * t * t + 3 * t * t, h11 = t * t * t - t * t;
  return [0, 1, 2].map((k) => h00 * p0[k] + h10 * MH * EXIT_T[k] + h01 * p1[k] + h11 * MH * ENTRY_T[k]);
}
/* bảng tra: tham số t theo độ dài cung (để điểm mẫu cách đều trên đoạn nối) */
const NT = 200, ARC = new Float64Array(NT + 1);
{ let prev = hermite(0, -D1, 0); for (let i = 1; i <= NT; i++) { const p = hermite(i / NT, -D1, 0); ARC[i] = ARC[i - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]); prev = p; } }
export const LL = ARC[NT];                 // độ dài đoạn nối giữa hai hạt
export const LR = LW + LL;                 // độ dài DNA cho một hạt
export const L = M * LR;                   // độ dài DNA của một phân tử
function tOfArc(a) { let lo = 0, hi = NT; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ARC[m] < a) lo = m; else hi = m; } const f = (a - ARC[lo]) / ((ARC[hi] - ARC[lo]) || 1); return (lo + f) / NT; }
function coiled1(s) {
  const j = Math.floor(s / LR), u = s - j * LR;
  if (u < LL) {                                   // đoạn nối: từ chỗ ra của hạt j−1 tới chỗ vào của hạt j (Hermite)
    return hermite(tOfArc(u), beadCenter(j - 1), beadCenter(j));
  }
  return wrapPoint(beadCenter(j), (u - LL) / LW * PSI);
}
/* tầng 1 có trộn theo a1: a1 = 0 là DNA thẳng (dọc trục = s), a1 = 1 là chuỗi hạt.
   Trả về [dọc trục, lệch N, lệch B, hạt tham chiếu j, phần đoạn nối t (−1 nếu đang quấn)] */
export function level1(s, a1) {
  const j = Math.floor(s / LR), u = s - j * LR;
  if (a1 <= 0) return [s, 0, 0, j, u < LL ? u / LL : -1];
  const w = coiled1(s);
  return [s + (w[0] - s) * a1, w[1] * a1, w[2] * a1, j, u < LL ? tOfArc(u) : -1];
}
/* vị trí trục của hạt j (đã trộn theo a1) */
export const beadQ = (j, a1) => { const m = j * LR + LL + LW / 2; return m + (beadCenter(j) - m) * a1; };
export function q1Range(c) { const a1 = amps(c)[0]; return [beadQ(-0.5, a1) , beadQ(M - 0.5, a1)]; }

/* nhân đôi: phần DNA đã được sao chép (0…1) tại s, theo các "bong bóng" mở rộng từ các điểm khởi đầu */
export function origin(i) { return (i + 0.5) / ORIGINS * L; }
export function dupAt(s, rep) {
  if (rep <= 0) return 0; if (rep >= 1) return 1;
  const w = rep * (L / ORIGINS) * 0.56; let d = Infinity;
  for (let i = 0; i < ORIGINS; i++) d = Math.min(d, Math.abs(s - origin(i)));
  return sstep(-6, 6, w - d);
}

/* ---- Tầng 2, 3 và trục chromatid: đưa (q, n1, b1) ra toạ độ thế giới ----
   mol: 0 là phân tử ban đầu (bên trái khi đã nhân đôi), 1 là bản sao (bên phải). */
/* Trạng thái ở mức c: x2 là độ dài dọc sợi nhiễm sắc, x3 là độ dài dọc trục chromatid.
   Ở tâm động bán kính xoắn tầng 3 nhỏ lại (chỗ thắt) nên x3(x2) được tính bằng tích phân theo bảng. */
const NTAB = 600;
export function r3At(S, x2) { return S.a3 * R3 * (1 - PINCH * Math.exp(-(((x2 - S.x2c) / PINCH_W) ** 2))); }
export function makeState(c, rep) {
  const [a1, a2, a3] = amps(c), [g2] = gFactors(c), [q0, qN] = q1Range(c);
  const x2tot = (qN - q0) / g2, S = { c, rep, a1, a2, a3, g2, q0, x2tot, x2c: FC * x2tot };
  const tab = new Float64Array(NTAB + 1), h = x2tot / NTAB;
  for (let i = 1; i <= NTAB; i++) { const xm = (i - 0.5) * h; tab[i] = tab[i - 1] + h / Math.hypot(1, r3At(S, xm) * W3); }
  S.tab = tab; S.h = h; S.x3tot = tab[NTAB];
  S.x3c = x3Of(S, S.x2c);
  S.s0 = ext(c) + 0.9 * (1 - a3);
  return S;
}
export function x3Of(S, x2) { const f = Math.min(NTAB - 1e-9, Math.max(0, x2 / S.h)), i = Math.floor(f); return S.tab[i] + (S.tab[i + 1] - S.tab[i]) * (f - i) + (x2 < 0 ? x2 : x2 > S.x2tot ? x2 - S.x2tot : 0); }
/* nửa khoảng cách hai trục chromatid tại t (t = 0 ở tâm động): đủ xa để hai chromatid không lồng vào nhau, choãi thành chữ X */
export const KFE = 0.66;
export function fibR(S) { return R_DNA + S.a1 * (Math.hypot(R1, H1 * PSI / (2 * TAU)) + 0.12) + S.a2 * R2; }
export function sepAt(S, t, r3) { const kf = 1.06 - (1.06 - KFE) * S.a3; return fibR(S) * kf + r3 * 1.02 + 0.9 * (1 - S.a3) + BETA * S.a3 * (Math.sqrt(t * t + 4) - 2); }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
/* đường trục của chuỗi hạt (sau tầng 2, 3) tại q, kèm khung T, N, B; hạt histone giữ nguyên dáng (khung lấy tại tâm hạt) */
function frameAt(S, q, mol, dup) {
  const sigma = mol === 0 ? -1 : 1, x2 = (q - S.q0) / S.g2, x3 = x3Of(S, x2), t = x3 - S.x3c;
  const r3 = r3At(S, x2), sep = sepAt(S, t, r3), dsep = BETA * S.a3 * t / Math.sqrt(t * t + 4);
  const side = sigma * dup;
  const A = [side * sep, t, 0], E3 = norm([side * dsep, 1, 0]), E2 = [0, 0, 1], E1 = [-E3[1], E3[0], 0];
  const th3 = W3 * x3, c3 = Math.cos(th3), s3 = Math.sin(th3);
  const e3 = norm([0, 1, 2].map((i) => E3[i] + r3 * W3 * (-s3 * E1[i] + c3 * E2[i])));
  const e1 = [0, 1, 2].map((i) => -(c3 * E1[i] + s3 * E2[i])), e2 = cross(e3, e1);
  const th2 = W2 * x2, r2 = S.a2 * R2, c2 = Math.cos(th2), s2 = Math.sin(th2);
  const P = [0, 1, 2].map((i) => A[i] + r3 * (c3 * E1[i] + s3 * E2[i]) + r2 * (c2 * e1[i] + s2 * e2[i]));
  const T = norm([0, 1, 2].map((i) => e3[i] + r2 * W2 * (-s2 * e1[i] + c2 * e2[i])));
  // khung của hạt: góc quay theo mức xoắn tầng 2 (a2 = 0 thì mọi hạt cùng hướng)
  const thf = th2 * S.a2, cf = Math.cos(thf), sf = Math.sin(thf);
  let N = [0, 1, 2].map((i) => -(cf * e1[i] + sf * e2[i]));
  const d = N[0] * T[0] + N[1] * T[1] + N[2] * T[2]; N = norm([N[0] - d * T[0], N[1] - d * T[1], N[2] - d * T[2]]);
  return [P, T, N, cross(T, N)];
}
function place(S, qc, da, n1, b1, mol, dup, out) {
  const [P, T, N, B] = frameAt(S, qc, mol, dup);
  for (let i = 0; i < 3; i++) out[i] = P[i] + da * T[i] + n1 * N[i] + b1 * B[i];
  return out;
}
export function mapLevels(S, q, n1, b1, mol, dup, out = [0, 0, 0]) { return place(S, q, 0, n1, b1, mol, dup, out); }
/* vị trí một điểm của DNA */
const TMP = [0, 0, 0];
export function pos(S, s, mol, out = [0, 0, 0]) {
  const [q, n1, b1, j, t] = level1(s, S.a1), dup = dupAt(s, S.rep);
  const qj = beadQ(j, S.a1);
  if (t < 0) return place(S, qj, q - qj, n1, b1, mol, dup, out);
  // đoạn nối: trộn êm giữa khung của hạt trước và hạt sau
  const qp = beadQ(j - 1, S.a1), w = t * t * (3 - 2 * t);
  place(S, qp, q - qp, n1, b1, mol, dup, TMP); place(S, qj, q - qj, n1, b1, mol, dup, out);
  for (let i = 0; i < 3; i++) out[i] = TMP[i] + (out[i] - TMP[i]) * w;
  return out;
}
/* tâm và độ to của hạt histone thứ j */
export function bead(S, j, mol, out = [0, 0, 0]) {
  const sMid = j * LR + LL + LW / 2, dup = dupAt(sMid, S.rep);
  place(S, beadQ(j, S.a1), 0, 0, 0, mol, dup, out);
  return S.a1 * (mol === 1 ? dup : 1);
}
/* độ dài sợi theo trục (đầu này tới đầu kia): co ngắn khi cuộn */
export function length(c) { return makeState(c, 0).x3tot; }
/* tên mức theo c */
export const LEVELS = ['dna', 'histone', 'fibre', 'chromosome'];
export function levelName(c, rep) { const i = Math.round(clamp(c, 0, 3)); return i === 3 && rep >= 1 ? 'sisters' : LEVELS[i]; }
/* điểm mẫu dọc sợi: dày ở chỗ quấn, thưa ở đoạn nối */
export function samples(perWrap = 20, perLink = 6) {
  const a = [];
  for (let j = 0; j < M; j++) {
    for (let k = 0; k < perLink; k++) a.push(j * LR + LL * k / perLink);
    for (let k = 0; k < perWrap; k++) a.push(j * LR + LL + LW * k / perWrap);
  }
  a.push(L); return Float64Array.from(a);
}

/* Tính nhanh cả sợi (dùng khi vẽ): khung của mỗi hạt chỉ tính một lần.
   Khi đang nhân đôi (chỉ xảy ra lúc c = 0, sợi thẳng) độ tách của từng điểm được chỉnh theo đúng dupAt(s). */
export function buildCenterline(S, mol, sArr, out) {
  const frames = new Array(M + 1);
  const frameOf = (j) => {
    const k = j + 1; if (frames[k]) return frames[k];
    const sMid = j * LR + LL + LW / 2, dup = dupAt(sMid, S.rep);
    return (frames[k] = { f: frameAt(S, beadQ(j, S.a1), mol, dup), q: beadQ(j, S.a1), dup });
  };
  const sigma = mol === 0 ? -1 : 1, tmp = [0, 0, 0], o = [0, 0, 0];
  const put = (F, q, n1, b1, r) => { const [P, T, N, B] = F.f, da = q - F.q; for (let i = 0; i < 3; i++) r[i] = P[i] + da * T[i] + n1 * N[i] + b1 * B[i]; };
  for (let k = 0; k < sArr.length; k++) {
    const s = Math.min(sArr[k], L - 1e-6), [q, n1, b1, j, t] = level1(s, S.a1);
    const Fj = frameOf(j);
    if (t < 0) put(Fj, q, n1, b1, o);
    else { const Fp = frameOf(j - 1), w = t * t * (3 - 2 * t); put(Fp, q, n1, b1, tmp); put(Fj, q, n1, b1, o); for (let i = 0; i < 3; i++) o[i] = tmp[i] + (o[i] - tmp[i]) * w; }
    if (S.rep > 0 && S.rep < 1) o[0] += sigma * S.s0 * (dupAt(s, S.rep) - (t < 0 ? Fj.dup : frameOf(j - 1).dup + (Fj.dup - frameOf(j - 1).dup) * t * t * (3 - 2 * t)));
    out[k * 3] = o[0]; out[k * 3 + 1] = o[1]; out[k * 3 + 2] = o[2];
  }
  return out;
}

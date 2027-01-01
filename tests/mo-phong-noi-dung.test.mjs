import { Vector3 } from 'three';
/* Các mô hình dựng theo tệp mẫu: câu hỏi, gợi ý, lí do, lời đọc khớp nhau từng ô; vài phép kiểm khoa học đọc thẳng từ mã */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const T = new URL('../tools/mo-phong/', import.meta.url), doc = (f) => fs.readFileSync(new URL(f, T), 'utf8');
const lay = (s, n) => { const i = s.indexOf(n + '=[') + n.length + 1; let d = 0, q = 0; for (let k = i; k < s.length; k++) { const c = s[k]; if (c === '\\') { k++; continue; } if (q ? c === q : c === "'" || c === '"') { q = q ? 0 : c; continue; } if (q) continue; if (c === '[') d++; if (c === ']' && !--d) return new Function('WORDS', 'DO', 'TI', 'YL', 'return ' + s.slice(i, k + 1))(CHU, 'đỏ', 'tím', ''); } };
/* hai câu nguyên văn trong tệp mẫu của giáo viên, dài hơn 15 từ; đang hỏi cô có tách không (docs/PHAN_BIEN_MO_PHONG_31_51.md) */
const NGUYEN_VAN = ["The Earth's crust is rich in oxygen and silicon, but its resources can run out, so we must recycle.", 'Both pulls do the same work, but the faster pull takes less time, so it has more power.'];
let CHU = {};   // các mẫu 15–18 viết gợi ý và lí do trong bảng lời đọc
for (const b of ['bai-17', 'bai-18-20', 'bai-20', 'bai-25', 'bai-30', 'bai-34', 'bai-43', 'bai-3', 'bai-6', 'bai-7', 'bai-32', 'bai-35', 'bai-46', 'toan-31-32', 'bai-31', 'toan-11-12', 'bai-21', 'bai-16', 'toan-18', 'bai-49', 'bai-48', 'bai-22-23', 'bai-28', 'bai-5', 'bai-51', 'bai-02', 'bai-29', 'bai-33', 'bai-4', 'bai-44', 'bai-41', 'bai-45', 'bai-50', 'bai-15', 'bai-47', 'bai-1', 'toan-10', 'bai-36-37', 'toan-25-26', 'bai-10', 'toan-115', 'toan-30', 'toan-22-23-24', 'bai-8-9', 'bai-19', 'bai-11-12', 'bai-13']) test(b + ': câu hỏi, gợi ý, lí do và lời đọc đủ và khớp', () => {
  const L = CHU = Object.fromEntries(JSON.parse(doc(b + '/loi.json')).map((r) => [r[0], r[3]])), s = doc(b + '/src/main.js'), Q = lay(s, 'QS'), H = lay(s, 'HINT'), Y = lay(s, 'YES'), S = lay(s, 'SEN'), M = lay(s, 'MIX');
  for (const X of [H, Y]) if (typeof X[0] === 'number') X.forEach((_, k) => { X[k] = [0, 1].map((c) => L[(X === H ? 'h' : 'y') + k + c]); });   // mẫu 19–23 lấy thẳng từ bảng lời đọc
  const tu = (t) => t.toLowerCase().match(/[\p{L}\p{N}]+/gu), gan = (doc, chu) => { const A = new Set(tu(doc)), B = tu(chu); return B.filter((x) => A.has(x)).length / B.length; };
  assert.equal(Q.length, 5); assert.deepEqual([...M].sort(), [0, 1, 2, 3, 4]); assert.equal(S.length, 5);
  Q.forEach((m, k) => m.forEach((q, c) => { assert.ok(q[1].length === 2 && q[1][q[2]] && q[1][0] !== q[1][1]); assert.ok(H[k][c] && Y[k][c]); assert.equal(L['h' + k + c], H[k][c]); assert.equal(L['y' + k + c], Y[k][c]); if (c) assert.ok(gan(L['q' + k + c], q[0]) >= 0.6, L['q' + k + c] + ' | ' + q[0]); }));
  for (const c of S.join(' ').match(/[^.]+\./g)) assert.ok(c.trim().split(/\s+/).length <= (NGUYEN_VAN.includes(c.trim()) ? 19 : 15), 'câu dài quá 15 từ: ' + c);
});
test('Bài 17: hộp số 36 răng : 12 răng, hai tầng, tỉ số đúng 9', () => { const s = doc('bai-17/src/main.js'), r = [...s.matchAll(/mkG\((\d+),/g)].map((m) => +m[1]); assert.deepEqual(r, [36, 12, 36, 12]); assert.equal(r[0] / r[1] * r[2] / r[3], 9); assert.ok(s.includes('turns*9')); });
test('Bài 30: khung phân tử glucose có 6 carbon, 6 oxygen; độ dài liên kết hợp lí', () => {
  const G = new Function(doc('bai-30/src/geo.js').replace('export const GEO', 'const GEO') + 'return GEO')(), n = G.names; assert.equal(n.filter((x) => x[0] === 'C').length, 6); assert.equal(n.filter((x) => x[0] === 'O').length, 6);
  const P = Object.values(G).filter((v) => Array.isArray(v) && v.length === n.length && Array.isArray(v[0]) && v[0].length === 3); assert.ok(P.length >= 1); for (const p of P) for (const [a, b] of G.bonds) if (a < n.length && b < n.length) { const d = Math.hypot(...p[a].map((x, i) => x - p[b][i])); assert.ok(d > 1.3 && d < 1.65, n[a] + n[b] + ' ' + d.toFixed(2)); }
});
test('Bài 20: hai phương trình cân bằng và tỉ lệ carbon theo SGK trang 97, 98', () => { const s = doc('bai-20/src/main.js'); assert.ok(s.includes('C + O₂ → CO₂') && s.includes('C + CO₂ → 2CO')); assert.ok(doc('bai-18-20/src/main.js').includes('Thép có dưới 2 % carbon. Gang có từ 2 % đến 5 %.')); });
test('Bài 43: 2n = 4; nguyên phân 2 tế bào con đủ 4, giảm phân 4 tế bào con còn 2', () => { const s = doc('bai-43/src/main.js'), Q = lay(s, 'QS'); assert.equal(Q[0][0][1][Q[0][0][2]], '4'); assert.equal(Q[2][0][1][Q[2][0][2]], '2'); assert.equal(Q[4][0][1][Q[4][0][2]], '4'); assert.equal(Q[4][1][1][Q[4][1][2]], 'Giảm một nửa'); });
test('mỗi mô hình có ba nhiệm vụ, câu trên màn hình trùng lời đọc', () => {
  for (const b of ['bai-14', 'bai-17', 'bai-18-20', 'bai-20', 'bai-24-26-27', 'bai-25', 'bai-30', 'bai-34', 'bai-38-39-40', 'bai-42', 'bai-43', 'bai-3', 'bai-6', 'bai-7', 'bai-32', 'bai-35', 'bai-46', 'toan-31-32', 'bai-31', 'toan-11-12', 'bai-21', 'bai-16', 'toan-18', 'bai-49', 'bai-48', 'bai-22-23', 'bai-28', 'bai-5', 'bai-51', 'bai-02', 'bai-29', 'bai-33', 'bai-4', 'bai-44', 'bai-41', 'bai-45', 'bai-50', 'bai-15', 'bai-47', 'bai-1', 'toan-10', 'bai-36-37', 'toan-25-26', 'bai-10', 'toan-115', 'toan-30', 'toan-22-23-24', 'bai-8-9', 'bai-19', 'bai-11-12', 'bai-13']) { const s = doc(b + '/src/main.js'), D = [...s.match(/nhiemVu\(\[(.*)\],\{(?:can:\{.*?\},)?mo/)[1].matchAll(/\[\(\)=>(.*?),'([^']+)'\]/g)], L = Object.fromEntries(JSON.parse(doc(b + '/loi.json')).map((r) => [r[0], r[3]])); assert.equal(D.length, 3, b); D.forEach((d, i) => { assert.equal(L['nv' + i], d[2]); for (const m of d[1].matchAll(/sel==='(\w+)'/g)) assert.ok(new RegExp('[{,]' + m[1] + ':\\[').test(s.slice(s.indexOf('const PARTS={'))), b + ' không có bộ phận ' + m[1]); }); }
});

/* ---- bảy mô hình thêm ở bản 2.23: phép tính lấy thẳng từ mã ---- */
const gan = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, (m || '') + ' ' + a + ' ≠ ' + b);
test('Bài 3: bảo toàn năng lượng ở mọi điểm; tốc độ đúng với v² = 2g(H − h)', () => {
  const s = doc('bai-3/src/main.js'), v = (h) => 20 * Math.sqrt(1 - h / 20);   // cùng công thức NL.v=20*sqrt(NL.d), H = 20 m, g = 10 m/s²
  assert.ok(s.includes('NL.h=20*h;NL.v=20*Math.sqrt(NL.d)')); for (const h of [0, 5, 10, 15, 20]) gan(v(h) ** 2, 2 * 10 * (20 - h), 1e-9, 'độ cao ' + h);
  assert.equal(v(0), 20); assert.equal(Math.round(v(10)), 14);
  /* thanh năng lượng, con số tốc độ và nhịp chạy cùng lấy phần hao phí từ haoF */
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), f = new Function('h', 'q', 's', 'MS', 'cl', 'const hF=()=>h,qB=()=>q,SBK=1,SEN_=2,NL={},on=true;' + s.match(/const haoF=.*?\)\};/)[0] + s.match(/NL\.t=h;NL\.n=on\?[^;]*;NL\.d=[^;]*;/)[0] + 'return NL');
  for (const h of [0, .25, .5, .8, 1]) for (const ms of [0, 1]) for (const [x, q] of [[.3, 0], [.6, 0], [1, 0], [1.5, .5], [2, 1]]) { const N = f(h, q, x, ms, cl), K = f(h, q, x, 0, cl); gan(N.t + N.d + N.n, 1, 1e-9, 'tổng năng lượng'); assert.ok(N.d >= 0 && N.n >= 0); assert.ok(N.d <= K.d + 1e-12, 'có ma sát thì không nhanh hơn'); if (!ms && !q) gan(N.t + N.d, 1, 1e-9, 'cơ năng khi bỏ qua ma sát'); }
  assert.match(s, /TTS=\[0,1\]\.map\(ms=>.*haoF\(s,ms\)/); assert.ok(!/[^t]MS=MS\?/.test(s), 'đổi ma sát phải qua datMS để nhịp chạy đổi theo');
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

/* ---- bốn mô hình thêm ở bản 2.24 ---- */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
test('Toán 9 Bài 31, 32: số đo của mẫu R = 5, h = 12 và mực nước còn 1/3', () => {
  const s = doc('toan-31-32/src/main.js'), R = 5, h = 12, l = Math.hypot(R, h); assert.ok(s.includes('const DM={R:5,h:12}')); assert.equal(l, 13);
  assert.equal(R * l, 65, 'Sxq hình nón = 65π'); assert.equal(R * R * h / 3, 100, 'V hình nón = 100π'); assert.equal(R * R * h, 300, 'V hình trụ = 300π'); gan(4 * R ** 3 / 3, 500 / 3, 1e-9);
  for (const t of ["piN(r*r*h/3)", "eq(r*l)", 'piN(4*r*r)', 'piN(4*r*r*r/3)']) assert.ok(s.includes(t), t);
  const lev = new Function('cl', 'const PI=Math.PI,' + s.match(/QR=5,QH=10/)[0] + ',' + s.match(/capV=\(R,d\)=>[^;]*/)[0] + ';' + s.match(/const lev=c=>\{.*?return\(a\+b\)\/2\}/)[0] + ';return lev')(cl);
  gan(lev(5), 10, 1e-3, 'quả cầu nằm trong: nước vừa đầy'); gan(lev(30), 10 / 3, 1e-3, 'đã nhấc ra: còn 1/3'); let tr = 11; for (let c = 5; c <= 20; c += 0.5) { const y = lev(c); assert.ok(y <= tr + 1e-6, 'nhấc lên thì nước không dâng'); tr = y; }
  for (const [r, k] of [[2, 4], [3, 4], [8, 16], [5, 12], [8, 4]]) { const g = 2 * Math.PI * r / Math.hypot(r, k); gan(g * Math.hypot(r, k), 2 * Math.PI * r, 1e-9, 'cung hình quạt bằng chu vi đáy'); assert.ok(g < 2 * Math.PI); }
});
test('KHTN 9 Bài 31: 25 °C lòng trắng trong, 100 °C đục hẳn, đục dần theo nhiệt độ', () => {
  const s = doc('bai-31/src/main.js'), { tmp, egW } = new Function('sm', 'const ' + s.match(/tmp=p=>.*?,egW=T_=>sm\([^)]*\)/)[0] + ';return {tmp,egW}')(sm);
  assert.equal(tmp(0), 25); assert.equal(tmp(1), 25); assert.equal(tmp(2), 100); assert.equal(egW(25), 0); assert.equal(egW(100), 1); let t = -1; for (let p = 1; p <= 2; p += 0.05) { assert.ok(egW(tmp(p)) >= t); t = egW(tmp(p)); } assert.ok(s.includes('eg.set(egW(Tn),t)'));
});
test('Toán 9 Bài 11, 12: qua sông 100 m, lâu đài 22,84 m với mọi BC, MN; tháp 5,8 m (làm tròn 6 m); thang 1,27 m', () => {
  const s = doc('toan-11-12/src/main.js'), R = Math.PI / 180, F = new Function('const PI=Math.PI,DM={a:70,m:20},' + s.match(/AB_=70\*Math\.tan\(55\*PI\/180\)/)[0] + ',' + s.match(/alC=\(\)=>[^,;]*/)[0] + ',' + s.match(/HP=20\/\(.*?\),DH=HP\/Math\.tan\(27\*PI\/180\)/)[0] + ',' + s.match(/be=\(\)=>[^,;]*/)[0] + ';return {DM,AB_,alC,HP,DH,be}')();
  assert.equal(Math.round(F.AB_), 100); assert.equal((F.HP + 1.6).toFixed(2), '22.84'); gan(F.be() / R, 19, 1e-9, 'góc ở N');
  for (const a of [40, 50, 60, 70, 80, 90, 100]) { F.DM.a = a; gan(a * Math.tan(F.alC()), F.AB_, 1e-9, 'BC = ' + a); }
  for (const m of [10, 15, 20, 25, 30, 35, 40]) { F.DM.m = m; assert.equal((m / (1 / Math.tan(F.be()) - 1 / Math.tan(27 * R)) + 1.6).toFixed(2), '22.84', 'MN = ' + m); }
  assert.equal((8.6 * Math.tan(34 * R)).toFixed(1), '5.8'); assert.equal(Math.round(8.6 * Math.tan(34 * R)), 6); assert.ok(s.includes("'≈ 5,8 m'") && s.includes("row('Làm tròn đến mét','6 m')") && !s.includes("'≈ 6 m'"), 'hiện 5,8 m rồi mới làm tròn như SGK trang 76'); assert.equal((3 * Math.cos(65 * R)).toFixed(2), '1.27');
});
test('KHTN 9 Bài 21: than chì nối 3, kim cương nối 4', () => {
  const s = doc('bai-21/src/main.js'); class P { constructor(x, y, z) { Object.assign(this, { x, y, z }); } distanceTo(q) { return Math.hypot(this.x - q.x, this.y - q.y, this.z - q.z); } length() { return Math.hypot(this.x, this.y, this.z); } multiplyScalar(k) { this.x *= k; this.y *= k; this.z *= k; return this; } }
  const F = new Function('V', 'const BL=1.3;' + s.match(/const lopP=.*\n/)[0] + s.match(/const kcP=.*\n/)[0] + 'return {lopP,kcP}')((x, y, z) => new P(x, y, z));
  const noi = (L) => L.map((p) => L.filter((q) => Math.abs(q.distanceTo(p) - 1.3) < 0.03).length), L1 = F.lopP(4.6), L2 = F.kcP(4.35), n1 = noi(L1), n2 = noi(L2);
  assert.equal(Math.max(...n1), 3); assert.equal(Math.max(...n2), 4); L1.forEach((p, i) => { if (p.length() < 1.9) assert.equal(n1[i], 3); }); L2.forEach((p, i) => { if (p.length() < 1.6) assert.equal(n2[i], 4); });
});
test('KHTN 9 Bài 16: Bốc hơi chưa có mây; Ngưng tụ có mây, chưa mưa; Mưa ở trên núi; Về biển thì Giọt ở biển; tắt Mặt Trời thì dừng hết', () => {
  const s = doc('bai-16/src/main.js'), mix = (a, b, k) => a + (b - a) * k; class P { constructor(x = 0, y = 0, z = 0) { Object.assign(this, { x, y, z }); } lerpVectors(a, b, k) { for (const c of 'xyz') this[c] = mix(a[c], b[c], k); return this; } lerp(b, k) { return this.lerpVectors({ ...this }, b, k); } }
  const vA = s.match(/const vA=(.*?),mp=/)[1], cS = s.match(/const cS=(.*?),gr=/)[1], rA = s.match(/const rA=(.*?);MU/)[1], cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => (x = cl(x), x * x * (3 - 2 * x));
  const F = new Function('sm', 'mix', 'cl', 'ease', 'V', 'rvP', 'const YS=-.3;' + s.match(/const (?:tl_=.*,)?(CA=V\(.*?\),CB=V\(.*?\),RV0=[.\d]+);/)[0].replace(/tl_=.*?,CA=/, 'CA=') + s.match(/const mayP=.*\n/)[0] + s.match(/const giotP=.*\n/)[0] + `return {mayP,giotP,A:(p,off=0,gio=0,run=0)=>{const nx=1-off;return{hoi:${vA},may:${cS},mua:${rA}}}}`)(sm, mix, cl, ease, (...a) => new P(...a), (k) => new P(mix(8.6, -2.4, k), 1, 3));
  let a = F.A(0); assert.ok(!a.hoi && !a.may && !a.mua); a = F.A(1); assert.ok(a.hoi > 0.9 && !a.may && !a.mua); a = F.A(2); assert.ok(a.may === 1 && !a.mua); a = F.A(3); assert.ok(a.may === 1 && a.mua === 1);
  const nui = +s.match(/wh\.mou=\[V\((\d+)/)[1]; assert.ok(Math.abs(F.mayP(3).x - nui) < 2 && F.mayP(1.5).x < -8, 'mây ở trên núi khi mưa, ở biển khi mới tụ'); assert.ok(F.giotP(0, 0).x < -8); gan(F.giotP(4, 0).x, F.giotP(0, 0).x, 1e-9, 'Giọt về lại biển');
  for (let p = 0; p <= 4; p += 0.25) { a = F.A(p, 1); assert.ok(!a.hoi && !a.may && !a.mua, 'tắt Mặt Trời ở ' + p); }
});
test('Toán 9 Bài 18: hệ số a, CH, cổng vòm, xe qua cổng, vật rơi', () => {
  const s = doc('toan-18/src/main.js'), yC = new Function('return ' + s.match(/yC=(x=>[^,]+),/)[1])(), yV = new Function('return ' + s.match(/yV=(x=>[^,]+),/)[1])();
  gan(yC(200), 75, 1e-9, 'đỉnh tháp'); gan(75 / 200 ** 2, 0.001875, 1e-12, 'a'); gan(yC(100), 18.75, 1e-9, 'CH'); gan(yV(3), -4.5, 1e-9, 'B'); gan(yV(-3), -4.5, 1e-9, 'A');
  const F = new Function('w', 'h', 'const DM={w,h},' + s.match(/caoV=\(\)=>.*?,lot=\(\)=>[^;]+;/)[0] + 'return [caoV(),lot()]'); gan(F(2, 3)[0], 4, 1e-9, 'cổng ở mép xe');
  for (const [w, h, ok] of [[2, 3, true], [2, 4, false], [1, 4, true], [3, 3, true], [3, 3.5, false], [4, 3, false], [4, 2, true], [5, 2, false]]) assert.equal(F(w, h)[1], ok, w + '×' + h); gan(4.9 * 2 ** 2, 19.6, 1e-9, 'rơi'); assert.match(s, /4\.9\*u\*u/);
});
test('KHTN 9 Bài 49: mười con bướm, số sẫm 1, 3, 6, 8, 9; chim chỉ ăn bướm sáng; không con nào đổi màu khi đang đậu', () => {
  const s = doc('bai-49/src/main.js'), J = (n) => JSON.parse(s.match(new RegExp('\\b' + n + '=(\\[[\\d.,\\[\\]]+\\])'))[1]), GEN = J('GEN'), AN = J('AN'), CUA = J('CUA'); assert.deepEqual(GEN, [1, 3, 6, 8, 9]); assert.ok(GEN.every((x) => x <= 10)); assert.ok(AN.length === 5 && AN.every((i) => i >= GEN[0] && i < 10), 'chim chỉ ăn bướm sáng');
  assert.match(s, /else\{d=i<GEN\[g\+1\]\?1:0;const a=1-ease\(cl\(\(u-\.42-nh\)/); assert.match(s, /if\(u<\.42\)\{const a=ease\(cl\(\(u-nh\*\.5\)\/\.3\)\);/);
  for (let i = 0; i < 10; i++) { assert.ok((0.42 - i * 0.015) / 0.3 >= 0.95, 'thế hệ cũ bay đi hết trước khi đổi'); } assert.equal(CUA.length, 4);
});
/* ---- năm mô hình thêm ở bản 2.28 ---- */
test('KHTN 9 Bài 22, 23: alkane n = 1…4 có 2n + 2 hydrogen, mỗi carbon đủ bốn liên kết; C, H, O bảo toàn khi đốt butane', () => {
  const s = doc('bai-22-23/src/main.js');
  const T = s.slice(s.indexOf('const alk=n=>')).split('\nconst AL=')[0].split('\nconst phanTu')[0].split('\nconst thanh=')[0], hs = { V: (x = 0, y = 0, z = 0) => new Vector3(x, y, z), LCC: 1.54, LCH: 1.1, PI: Math.PI }, alk = new Function(...Object.keys(hs), T + '\nreturn alk')(...Object.values(hs));
  for (const n of [1, 2, 3, 4]) { const M = alk(n), C = M.A.filter((a) => a.e === 'C').length, H = M.A.filter((a) => a.e === 'H').length; assert.equal(C, n); assert.equal(H, 2 * n + 2); M.A.forEach((a, i) => { const b = M.B.filter((x) => x.includes(i)).length; assert.equal(b, a.e === 'C' ? 4 : 1, a.e + ' ' + n); }); assert.equal(M.B.length, 3 * n + 1); }
  assert.deepEqual([2 * 4, 2 * 10, 13 * 2], [8 * 1, 10 * 2, 8 * 2 + 10 * 1]); assert.match(s, /\['#2f6bff','#fff','C',8\],\['#fff','#14224a','H',20\],\['#ff4a4f','#fff','O',26\]/); assert.match(s, /2C₄H₁₀ \+ 13O₂ → 8CO₂ \+ 10H₂O/);
  const duc = +s.match(/du=sm\((2\.\d+),/)[1], rot = +s.match(/ro=sm\((2\.\d+),/)[1]; assert.ok(duc > rot, 'chỉ vẩn đục sau khi rót nước vôi trong');
});
test('KHTN 9 Bài 28: mỗi mạch dài có 17 carbon, ba mạch, ba NaOH', () => { const s = doc('bai-28/src/main.js'); assert.match(s, /YK=\[11\.5,7\.6,3\.7\]/); assert.match(s, /new T\.InstancedMesh\(maG,MaM,17\)/); assert.match(s, /NAO=YK\.map/); });
test('KHTN 9 Bài 5: góc khúc xạ 0, 13, 25, 35, 41 độ; chưa có nước thì thành cốc chắn, đầy nước thì tia tới mắt', () => {
  const s = doc('bai-5/src/main.js'), so = (k) => +s.match(new RegExp('\\b' + k + '=(-?[\\d.]+)'))[1], [NC, CR, CH, PX, PY, EX, EY, XW] = ['NC', 'CR', 'CH', 'PX', 'PY', 'EX', 'EY', 'XW'].map(so); assert.match(s, /r=Math\.asin\(Math\.sin\(i\)\/1\.5\)/);
  assert.deepEqual([0, 20, 40, 60, 80].map((i) => Math.round(Math.asin(Math.sin(i * Math.PI / 180) / 1.5) * 180 / Math.PI)), [0, 13, 25, 35, 41]);
  const thang = PX + (EX - PX) * (CH - PY) / (EY - PY); assert.ok(thang < -CR, 'không nước: đường thẳng bị thành cốc chắn');
  let a = EX, b = PX; for (let i = 0; i < 60; i++) { const x = (a + b) / 2, w = Math.sin(Math.atan((PX - x) / (XW - PY))), k = Math.sin(Math.atan((x - EX) / (EY - XW))); NC * w > k ? a = x : b = x; }
  const x = (a + b) / 2, r = Math.atan((x - EX) / (EY - XW)); assert.ok(x - Math.tan(r) * (CH - XW) > -CR, 'đầy nước: tia qua được miệng cốc'); const anh = XW - (PX - x) / Math.tan(r); assert.ok(anh > PY + 0.5, 'ảnh cao hơn đồng xu');
});
test('KHTN 9 Bài 51: RNA có trước, DNA xuất hiện sau; màng khép kín từ mức hai', () => { const s = doc('bai-51/src/main.js'), [, dn] = s.match(/dn=run\?1:sm\((2\.\d+),/), [, rn] = s.match(/sc_=run\?0:sm\((2\.\d+),/), [, u] = s.match(/u=run\?1:sm\((1\.\d+),/); assert.ok(+rn < +dn && +u > 1 && +u < 2); });
test('KHTN 9 Bài 2: động năng lúc chạm bằng thế năng lúc thả; động năng lớn hơn thì thép mỏng hơn', () => {
  const s = doc('bai-02/src/main.js'), cham = s.match(/function chamThep\(\)\{.*\}/)[0]; let ra = 0; const chay = (m, h0) => { const U = { m, h0 }; new Function('U', 'dapTia', cham.split('\n')[0] + ';chamThep()')(U, () => {}); return U; };
  for (const m of [10, 20, 40]) for (const h of [0, 0.2, 0.45, 1, 1.8]) { const U = chay(m, h); gan(U.hitE, 0.5 * m * U.hitV ** 2, 1, m + ' kg ' + h + ' m'); gan(U.hitE, 10 * m * h, 1); ra++; } assert.equal(ra, 15); gan(chay(20, 0.45).hitV, 3, 1e-9); gan(chay(20, 1.8).hitV, 6, 1e-9);
  const depE = new Function('return ' + s.match(/depE=(E=>[^,]+),/)[1])(), D = [0, 45, 90, 180, 360, 720].map(depE); D.forEach((d, k) => { if (k) assert.ok(d < D[k - 1], 'nhiều động năng hơn thì mỏng hơn: ' + D); });
});
test('máy không chạy được 3D: không mô hình nào tạo PMREMGenerator khi chưa hỏi biến nhe', () => {
  for (const b of ['bai-22-23', 'bai-28', 'bai-5', 'bai-51', 'bai-02', 'bai-49', 'toan-18', 'bai-16', 'bai-48']) for (const m of doc(b + '/src/main.js').split('\n').filter((l) => l.includes('new T.PMREMGenerator(R)'))) assert.match(m, /if\(!nhe\)|nhe\?null:new T\.PMREMGenerator/, b);
});

/* ---- Giai đoạn 1 (30/12/2026): câu kết tiếng Anh phải trả lời đúng câu hỏi dự đoán ---- */
const MOI21 = ['bai-29', 'bai-33', 'bai-4', 'bai-44', 'bai-41', 'bai-45', 'bai-50', 'bai-15', 'bai-47', 'bai-1', 'toan-10', 'bai-36-37', 'toan-25-26', 'bai-10', 'toan-115', 'toan-30', 'toan-22-23-24', 'bai-8-9', 'bai-19', 'bai-11-12', 'bai-13'];   /* số 31 đến 51, đưa vào ở bản 2.39 */
const DU30 = fs.readdirSync(T).filter((d) => /^(bai|toan)-[\d-]+$/.test(d) && !MOI21.includes(d));
/* mỗi bài: những từ bắt buộc phải có trong câu kết thì mới là câu trả lời cho câu hỏi dự đoán */
const TRA_LOI = {
  'bai-02': [/heavy, fast/, /flattens/, /most/], 'bai-3': [/cannot climb/, /higher than the first hill/], 'bai-5': [/^Yes/, /coin/], 'bai-6': [/light/i, /reflects/, /stays inside/], 'bai-7': [/light/, /splits/, /colours/],
  'bai-14': [/current is zero/, /most field lines/], 'bai-16': [/Sun/, /mountain/], 'bai-17': [/Wind/, /electricity/], 'bai-18-20': [/alloy/, /harder/], 'bai-20': [/takes oxygen/, /iron is left/], 'bai-21': [/both forms of carbon/],
  'bai-22-23': [/atoms rearrange/, /carbon dioxide/], 'bai-24-26-27': [/Vinegar is sour because/, /COOH/], 'bai-25': [/Oil lies/, /under the ground/], 'bai-28': [/sodium hydroxide/, /soap/], 'bai-30': [/enzymes/, /not for cellulose/],
  'bai-31': [/egg white/, /turns white/], 'bai-32': [/strong/, /springs back/], 'bai-34': [/dissolves/, /cave/], 'bai-35': [/coal/, /into the air/], 'bai-38-39-40': [/messenger RNA/, /leaves the nucleus/], 'bai-42': [/coils/, /long DNA/],
  'bai-43': [/copy once/, /each new cell gets a full set/], 'bai-46': [/break/, /lost/, /moved/], 'bai-48': [/gene/, /kills these insects/], 'bai-49': [/Dark moths/, /become common/], 'bai-51': [/Life began with simple molecules/],
  'toan-11-12': [/distance and an angle/, /height/], 'toan-18': [/4 metres/, /3 metres/, /it can pass/], 'toan-31-32': [/two thirds/, /cylinder/],
};
test('30 mô hình: câu kết trả lời câu hỏi dự đoán, không quá 15 từ; lời đọc, phụ đề, cụm từ ghép trùng nhau', () => {
  assert.equal(DU30.length, 30); assert.deepEqual(Object.keys(TRA_LOI).sort(), [...DU30].sort());
  for (const b of DU30) {
    const s = doc(b + '/src/main.js'), S = lay(s, 'SEN'), cau = S.join(' '), L = Object.fromEntries(JSON.parse(doc(b + '/loi.json')).map((r) => [r[0], r[3]])), chu = (t) => t.toLowerCase().match(/[\p{L}\p{N}]+/gu).join(' ');
    assert.equal(S.length, 5, b); assert.equal(new Set(S).size, 5, b); for (const r of TRA_LOI[b]) assert.match(cau, r, b); for (const c of cau.match(/[^.!]+[.!]/g)) assert.ok(c.trim().split(/\s+/).length <= 15, b + ': ' + c);
    assert.equal(chu(L.e_fin), chu(cau), b + ': lời đọc khác câu ghép'); assert.ok(L.fin, b); const t = s.match(/\$\('tip'\)\.textContent=(\[.*?\])\[S\.order\.length\]/); assert.equal(new Function('return ' + t[1])().length, 5, b + ': gợi ý ghép câu');
  }
});
test('Bài 30: câu hỏi đầu hỏi chất tạo nên hai mạch, không mâu thuẫn với lời "chỗ nối ở hai mạch không giống nhau"', () => { const s = doc('bai-30/src/main.js'), Q = lay(s, 'QS'); assert.ok(!s.includes('có giống nhau không')); assert.equal(Q[0][0][0], 'Hai mạch đều xây từ chất nào?'); assert.equal(Q[0][0][1][Q[0][0][2]], 'Glucose'); });
test('Toán 9 Bài 18: nói rõ a ≠ 0 và đỉnh ở gốc O, cả trên màn hình lẫn lời đọc', () => { const s = doc('toan-18/src/main.js'), L = Object.fromEntries(JSON.parse(doc('toan-18/loi.json')).map((r) => [r[0], r[3]])); assert.ok(s.includes('y = ax² (a ≠ 0), đỉnh là gốc O')); assert.match(L.y00, /a khác không/); assert.match(L.sum, /a khác không.*đỉnh ở gốc O/); });
test('Bài 14: màn hình câu kết đặt khung vuông góc với đường sức, khớp với câu', () => assert.match(doc('bai-14/src/main.js'), /turn\(0,1\.1\);say\(\['e_fin','fin'\]\)/));
test('Bài 14: dừng hình thì hiện "Khoảnh khắc khi khung đang quay"', () => { assert.ok(doc('bai-14/src/index.html').includes('Khoảnh khắc khi khung đang quay')); assert.match(doc('bai-14/src/main.js'), /\$\('dungh'\)\.hidden=!\(S\.step>0&&!S\.play/); });
test('trang Thí nghiệm: mọi mô hình thuộc một chủ đề có thật và có trang thật', () => {
  const g = fs.readFileSync(new URL('../js/giao-dien.js', import.meta.url), 'utf8'), k = g.indexOf('const TOPICS'), CD = new Function('return ' + g.slice(g.indexOf('[', k), g.indexOf(';', k)))().map((t) => t[0]), M = [...g.slice(g.indexOf('const MO_HINH')).matchAll(/topic: '(\w+)', href: 'mo-phong\/([\w-]+)\//g)];
  assert.equal(M.length, 51); assert.deepEqual(M.map((m) => m[2]).sort(), [...DU30, ...MOI21].sort()); for (const [, cd, b] of M) assert.ok(CD.includes(cd), b + ': không có chủ đề "' + cd + '"'); assert.equal(M.find((m) => m[2] === 'bai-22-23')[1], 'phantu');
});

/* ---- giai đoạn 2: kiểu nút chung, Khám phá gọn, trang Thí nghiệm ---- */
test('cả 51 mô hình dùng chung một kiểu nút và có ảnh riêng', () => {
  const R = new URL('../tools/mo-phong/', import.meta.url), L = fs.readdirSync(R).filter((d) => /^(bai|toan)-/.test(d)), anh = new Set(); assert.equal(L.length, 51);
  for (const b of L) { assert.equal(fs.readFileSync(new URL(b + '/src/style.css', R), 'utf8').split('/*@nut-chung@*/').length, 2, b); const a = fs.readFileSync(new URL(b + '/anh/bia.webp', R)); assert.ok(a.length < 60000, b); anh.add(a.toString('base64')); }
  assert.equal(anh.size, 51);
});
test('trang Thí nghiệm: "Nên thử trước" có 6 thẻ, đủ Vật lí, Hoá học, Sinh học, Toán', () => {
  const s = fs.readFileSync(new URL('../js/giao-dien.js', import.meta.url), 'utf8'), L = [...s.match(/const NEN_THU = \[(.*?)\];/)[1].matchAll(/\['([^']+)', '([^']+)'\]/g)];
  assert.equal(L.length, 6); assert.deepEqual([...new Set(L.map((x) => x[1]))].sort(), ['Hoá học', 'Sinh học', 'Toán', 'Vật lí'].sort());
});
test('mục Điện: mỗi thí nghiệm một ảnh đại diện riêng, tệp ảnh có thật', () => {
  const s = fs.readFileSync(new URL('../js/giao-dien.js', import.meta.url), 'utf8'), B = new Function('return ' + s.match(/const BIA_RIENG = (\{.*?\});/)[1])(), V = Object.values(B);
  assert.equal(new Set(V).size, V.length); for (const v of V) assert.ok(fs.statSync(new URL('../img/bia/' + v + '.webp', import.meta.url)).size < 60000, v);
  for (const id of ['circ-tu-lap', 'circ-ohmlaw', 'circ-wire', 'circ-bands', 'circ-compare', 'circ-series', 'circ-parallel', 'circ-design', 'pow-wui', 'pow-rated', 'pow-bill', 'circ-h111']) assert.ok(B[id], id);
});

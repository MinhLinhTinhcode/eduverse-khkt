/* Kiểm thử hàm tính của mô hình "Chuỗi ngọc sự sống" (tools/mo-phong-bai-42/src/cuon.js)
   và trang đã gom (mo-phong/bai-42/). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as K from '../tools/mo-phong/bai-42/src/cuon.js';

const SM = K.samples();
const line = (c, rep, mol) => { const S = K.makeState(c, rep), o = new Float32Array(SM.length * 3); K.buildCenterline(S, mol, SM, o); return o; };
const P = (o, k) => [o[k * 3], o[k * 3 + 1], o[k * 3 + 2]];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test('một sợi liền: DNA không bị cắt ở mọi mức cuộn (không có bước nhảy)', () => {
  for (const c of [0, 0.3, 1, 1.5, 2, 2.6, 3]) {
    const o = line(c, 0, 0); let mx = 0;
    for (let k = 1; k < SM.length; k++) mx = Math.max(mx, dist(P(o, k), P(o, k - 1)));
    assert.ok(mx < 1.6, `c=${c}: bước lớn nhất ${mx.toFixed(2)}`);
  }
});

test('cuộn càng nhiều sợi càng ngắn (thước Độ dài co lại)', () => {
  let prev = Infinity;
  for (let c = 0; c <= 3.0001; c += 0.25) { const l = K.length(c); assert.ok(l < prev, 'c=' + c); prev = l; }
  assert.ok(K.length(3) / K.length(0) < 0.02);
  assert.ok(Math.abs(K.length(0) - K.L) < 1e-6);   // duỗi hết: dài đúng bằng DNA
});

test('DNA quấn trái quanh mỗi hạt khoảng 1,7 vòng', () => {
  assert.equal(K.TURNS, 1.7);
  // ở mức c = 1 (khung chuẩn), đi dọc vòng quấn quanh hạt j, đo góc quay quanh tâm hạt và chiều xoắn
  const S = K.makeState(1, 0), j = 100, c = [0, 0, 0]; K.bead(S, j, 0, c);
  const s0 = j * K.LR + K.LL, n = 200; let ang = 0, prev = null; const pts = [];
  for (let i = 0; i <= n; i++) pts.push(K.pos(S, s0 + K.LW * i / n, 0));
  // trục vòng quấn: pháp tuyến trung bình
  let ax = [0, 0, 0];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1].map((v, k) => v - c[k]), b = pts[i].map((v, k) => v - c[k]); ax = ax.map((v, k) => v + (a[(k + 1) % 3] * b[(k + 2) % 3] - a[(k + 2) % 3] * b[(k + 1) % 3])); }
  const al = Math.hypot(...ax); ax = ax.map((v) => v / al);
  for (const p of pts) { const r = p.map((v, k) => v - c[k]); const h = r[0] * ax[0] + r[1] * ax[1] + r[2] * ax[2]; const q = r.map((v, k) => v - h * ax[k]); if (prev) { const cr = prev[1] * q[2] - prev[2] * q[1], cr2 = prev[2] * q[0] - prev[0] * q[2], cr3 = prev[0] * q[1] - prev[1] * q[0]; ang += Math.atan2(cr * ax[0] + cr2 * ax[1] + cr3 * ax[2], prev[0] * q[0] + prev[1] * q[1] + prev[2] * q[2]); } prev = q; }
  assert.ok(Math.abs(Math.abs(ang) / (2 * Math.PI) - 1.7) < 0.05, 'số vòng ' + (Math.abs(ang) / 2 / Math.PI).toFixed(2));
  // chiều tiến dọc trục vòng quấn ngược chiều quay → xoắn trái
  const adv = pts[n].map((v, k) => v - pts[0][k]).reduce((s, v, k) => s + v * ax[k], 0);
  assert.ok(Math.sign(adv) !== Math.sign(ang), 'xoắn trái');
});

test('hạt histone không chồng lên nhau, DNA không đâm xuyên hạt (c = 1)', () => {
  const S = K.makeState(1, 0), b = [];
  for (let j = 0; j < K.M; j++) { const p = [0, 0, 0]; K.bead(S, j, 0, p); b.push(p); }
  for (let j = 1; j < K.M; j++) assert.ok(dist(b[j], b[j - 1]) >= 2 * K.R_BEAD * 0.98, 'hạt ' + j);
  const o = line(1, 0, 0);
  for (let k = 0; k < SM.length; k += 3) { const j = Math.min(K.M - 1, Math.floor(SM[k] / K.LR)); assert.ok(dist(P(o, k), b[j]) > K.R_BEAD, 'điểm ' + k); }
});

test('nhân đôi lúc sợi duỗi: hai phân tử DNA đi cạnh nhau, không lồng vào nhau, ở mọi mức', () => {
  for (const c of [0, 1, 2, 2.5, 3]) {
    const A = line(c, 1, 0), B = line(c, 1, 1), G = new Map(), cell = 2;
    for (let k = 0; k < SM.length; k++) { const p = P(A, k), key = p.map((v) => Math.floor(v / cell)).join(); (G.get(key) || G.set(key, []).get(key)).push(p); }
    let md = Infinity;
    for (let k = 0; k < SM.length; k++) {
      const p = P(B, k), q = p.map((v) => Math.floor(v / cell));
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (const a of G.get([q[0] + dx, q[1] + dy, q[2] + dz].join()) || []) md = Math.min(md, dist(a, p));
    }
    assert.ok(md > 2 * K.R_DNA, `c=${c}: khoảng cách nhỏ nhất ${md.toFixed(2)}`);
  }
});

test('nhiễm sắc thể kép hình chữ X: hai chromatid gần nhau ở tâm động, choãi ra ở hai đầu', () => {
  const S = K.makeState(3, 1);
  const c0 = K.sepAt(S, 0, K.r3At(S, S.x2c)), top = K.sepAt(S, S.x3tot - S.x3c, K.R3 * S.a3), bot = K.sepAt(S, -S.x3c, K.R3 * S.a3);
  assert.ok(top > c0 * 1.5 && bot > c0 * 1.5, `tâm động ${c0.toFixed(1)}, đầu trên ${top.toFixed(1)}, đầu dưới ${bot.toFixed(1)}`);
  // chưa nhân đôi: một chromatid nằm giữa
  const one = line(3, 0, 0); let sx = 0; for (let k = 0; k < SM.length; k++) sx += one[k * 3]; assert.ok(Math.abs(sx / SM.length) < 1.5);
});

test('nhân đôi chỉ tạo bản sao ở chỗ đã sao chép; xong thì đủ hai phân tử', () => {
  assert.equal(K.dupAt(1000, 0), 0); assert.equal(K.dupAt(1000, 1), 1);
  const mid = K.dupAt(K.origin(4), 0.3), far = K.dupAt(K.origin(4) + K.L / K.ORIGINS / 2, 0.3);
  assert.ok(mid > 0.99 && far < 0.01, 'bong bóng nhân đôi mở từ điểm khởi đầu');
  assert.equal(K.levelName(3, 1), 'sisters'); assert.equal(K.levelName(3, 0), 'chromosome');
  assert.equal(K.levelName(0, 0), 'dna'); assert.equal(K.levelName(1.2, 0), 'histone'); assert.equal(K.levelName(2, 0), 'fibre');
});

test('giới hạn và bất thường: c ngoài 0–3, s ở hai đầu sợi', () => {
  assert.deepEqual(K.amps(-1), [0, 0, 0]); assert.deepEqual(K.amps(9), [1, 1, 1]);
  const S = K.makeState(3, 0);
  for (const s of [0, 1e-9, K.L - 1e-6]) { const p = K.pos(S, s, 0); assert.ok(p.every(Number.isFinite), 's=' + s); }
  const o = line(3, 0, 0); assert.ok(o.every(Number.isFinite));
});

test('đoạn gene giữ một chỗ trên sợi ở mọi mức (cùng vị trí trên hai chromatid chị em)', () => {
  assert.ok(K.GENE[0] < K.GENE[1] && K.GENE[1] < K.M);
  const S = K.makeState(3, 1), g = (K.GENE[0] + K.GENE[1]) / 2 * K.LR, a = K.pos(S, g, 0), b = K.pos(S, g, 1);
  assert.ok(Math.abs(a[1] - b[1]) < 3, 'cùng độ cao ' + a[1].toFixed(2) + ' ' + b[1].toFixed(2)); assert.ok(a[0] < 0 && b[0] > 0, 'mỗi chromatid một bên');
});

test('trang mô hình: tệp riêng cùng tên miền, không mã viết thẳng trong trang, không gửi dữ liệu', () => {
  const D = new URL('../mo-phong/bai-42/', import.meta.url), html = fs.readFileSync(new URL('index.html', D), 'utf8');
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), 'không có <script> viết thẳng');
  assert.ok(!/\son[a-z]+=/i.test(html), 'không có onclick=...');
  assert.ok(!/<iframe/i.test(html));
  for (const f of ['app.js', 'style.css', '../chung/three.min.js', '../chung/phan-hoi.js', '../chung/chung.css']) assert.ok(fs.existsSync(new URL(f, D)), f);
  assert.ok(/href="\.\.\/\.\.\/#\/khtn-9\/bai-42\/181"/.test(html), 'nút Về bài học');
  assert.ok(html.includes('Bản nháp'));
  const app = fs.readFileSync(new URL('app.js', D), 'utf8'), css = fs.readFileSync(new URL('style.css', D), 'utf8');
  assert.ok(!/sendBeacon|XMLHttpRequest|https?:\/\//.test(app.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')), 'không gọi ra ngoài');
  assert.ok(fs.readFileSync(new URL('../chung/chung.css', D), 'utf8').includes('../../fonts/nunito-latin.woff2'), 'dùng chung phông Nunito');
  assert.ok(app.includes('../../img/hinh/chuc-mung.webp'), 'dùng chung hình cá heo');
  const loi = JSON.parse(fs.readFileSync(new URL('../tools/mo-phong/bai-42/loi.json', import.meta.url), 'utf8'));
  for (const [k] of loi) assert.ok(fs.existsSync(new URL('am/' + k + '.mp3', D)), 'thiếu ' + k);
});

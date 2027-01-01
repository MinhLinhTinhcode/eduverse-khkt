/* Đo tiêu cự (js/tn-tieu-cu.js, Bài 9) và cảm ứng điện từ (js/tn-cam-ung.js, Bài 14): số đo, chuyển động, làm trọn kịch bản. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { load } from './_load.mjs';
const W = load(['js/optics-lab.js', 'js/optics-lens.js', 'js/em-lab.js', 'js/khung-tn.js', 'js/tn-quang.js', 'js/tn-tieu-cu.js', 'js/tn-cam-ung.js']), K = W.KhungTN, T = W.TnTieuCu, D = W.TnCamUng, gan = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, a + ' ≠ ' + b);
const di = (x, den, giay) => { const m = D.moi(x); D.batDau(m, den, giay, 3); D.chayHet(m); assert.equal(m.xong, 3); assert.equal(m.kim, 0); return m.dinh; };
const toi = (kb, m, r) => { for (let i = 0; i < 12; i++) { const v = kb.viec(m, r); if (v.san) return v; v.lam(); D.chayHet(m); } throw new Error('không tới được lần ' + r); };
test('Silbermann: ảnh chỉ nét quanh d = 2f = 180 mm; f = (d + d′)/4', () => {
  gan(T.nhoe(180), 0); for (const d of [178, 179, 180, 181, 182]) assert.ok(T.ro(d), d); for (const d of [60, 90, 120, 170, 176, 184, 200, 230]) assert.ok(!T.ro(d) && isFinite(T.nhoe(d)), d); for (const [a, b, f] of [[180, 180, 90], [181, 181, 90.5], [200, 200, 100], [100, 300, 100], [0, 0, 0]]) gan(T.tieuCu(a, b), f);
  T.DUNG.forEach((d) => assert.ok(T.ro(d))); gan(T.DUNG.reduce((a, b) => a + b) / 3 / 2, 90);
});
test('đọc thước mm: lệch tối đa 1 mm, nhận ra lỗi cm và lỗi đo từ vật', () => {
  for (const [v, dat] of [[181, 1], [180, 1], [182, 1], [179, 0], [190, 0], [-181, 0]]) assert.equal(T.cham(v, 181, 1) === '', !!dat, String(v)); assert.match(T.cham(18.1, 181, 1), /mm/); assert.match(T.cham(362, 181, 1), /vạch 0/); assert.match(T.cham(150, 181, 2), /sau số 180, ở vạch nhỏ thứ 1/);
});
test('nam châm: vào và ra lệch ngược chiều, đổi cực thì đảo chiều, nhanh thì lệch nhiều, đứng yên hoặc mạch hở thì 0', () => {
  const vao = di({}, { d: 1 }, 1.7), ra = di({ d: 1 }, { d: 11.5 }, 1.7), nhanh = di({}, { d: 1 }, 0.5), nam = di({ cuc: -1 }, { d: 1 }, 1.7); assert.ok(vao > 0.3 && vao < 0.7); gan(ra, -vao, 0.05); gan(nam, -vao, 1e-9); assert.ok(nhanh > vao * 1.4 && nhanh < 1);
  assert.equal(di({ d: 1 }, { d: 1 }, 1), 0); assert.equal(di({ kin: false }, { d: 1 }, 0.5), 0);
});
test('kết quả gần như không đổi dù máy nhanh hay chậm (15 đến 120 khung hình một giây)', () => {
  const P = [15, 30, 60, 90, 120].map((h) => { const m = D.moi(); D.batDau(m, { d: 1 }, 1.7, 0); for (let i = 0; m.chay && i < 5000; i++) D.tien(m, 1 / h, D.tu(m)); return m.dinh; }); P.forEach((p) => gan(p, P[2], 0.05));
});
test('đường sức: nam châm càng gần thì càng nhiều đường qua cuộn dây; bóp, quay thì bớt; chưa có dòng thì không có', () => {
  const n = (x) => D.xuyen(D.moi(x)).length; let t = 0; for (const d of [11.5, 7, 5, 2, 1]) { assert.ok(n({ d }) >= t, d); t = n({ d }); } assert.ok(n({ d: 1 }) > n({ d: 11.5 })); assert.ok(n({ d: 1.6, a: 0.35 }) < n({ d: 1.6 })); assert.equal(n({ d: 4.4, th: Math.PI / 2 }), 0); assert.equal(n({ dien: true, d: 2.6, I: 0 }), 0);
});
test('sáu tình huống: kim lệch đúng như bảng ghi, và đúng lúc số đường sức đổi trong mạch kín', () => {
  for (const c of D.CA) { const k = c.den ? di(c.dat, c.den, c.giay) : 0; assert.equal(Math.abs(k) > 0.25, c.lech, c.k + ' ' + k); assert.equal(c.lech, c.dg === 'Đổi' && c.k !== 'ho', c.k); }
});
test('tự kéo nam châm: nhận khi kéo trọn một mạch, nhắc khi quá nhanh, quá chậm, chưa tới', () => {
  for (const [r, d0, d, dinh, dat] of [[0, 11.5, 1, 0.4, 1], [0, 11.5, 6, 0.4, 0], [0, 11.5, 1, 0.9, 0], [3, 11.5, 1, 0.9, 1], [3, 11.5, 1, 0.3, 0], [2, 1, 11, -0.4, 1], [0, 11.5, 1, 0.02, 0]]) { const m = D.moi({ d, dinh }); D.KB_MAGNET.tha(m, r, d0); assert.equal(m.xong === r, !!dat, [r, d, dinh].join()); assert.equal(!!m.goi, !dat); }
  const m = D.moi({ d: 1, dinh: -0.4 }); D.KB_MAGNET.tha(m, 4, 11.5); assert.equal(m.xong, -1);
});
test('làm trọn ba kịch bản, làm lại từng lần, bảng và hình không có ô lỗi', () => {
  for (const kb of [T.KB, D.KB_MAGNET, D.KB_DK]) {
    let S = K.doan(K.moi(kb.muc.length), 0); const m = kb.may(), mot = (r) => { const v = toi(kb, m, r); S = v.chon ? K.chonDo(S, v.dung, v, kb.giaTri(m, S.so, r)) : K.ghi(S, String(m.d), v.san, (n, sai) => kb.cham(n, m, r, sai)); assert.notEqual(S.so[r], null); assert.doesNotMatch(JSON.stringify(kb.bang(S)) + kb.doThi(S), /NaN|undefined|Infinity/); };
    for (let r = 0; r < kb.muc.length; r++) mot(r); for (let r = 0; r < kb.muc.length; r++) { S = K.doLai(S, r); m.xong = -1; if (m.ca) m.ca = '?'; mot(r); } assert.equal(S.buoc, 'nx'); for (const c of kb.nhanXet) S = K.tra(S, c.dung, kb.nhanXet); assert.equal(S.buoc, 'kl'); assert.ok(kb.ketLuan(S.so, false).q[1]);
  }
});
test('câu có đủ hai thứ tiếng; mã thí nghiệm giữ nguyên; ba ảnh đại diện riêng', () => {
  for (const kb of [T.KB, D.KB_MAGNET, D.KB_DK]) for (const c of [kb.duDoan, ...kb.nhanXet]) { assert.ok(c.q[0] && c.q[1] && c.chon[c.dung]); c.chon.forEach((x) => assert.ok(x[0] && x[1])); } for (const id of ['obench-silberman', 'em-magnet', 'em-conditions']) assert.ok(W.LabSims[id].khung, id);
  for (const f of ['js/tn-tieu-cu.js', 'js/tn-cam-ung.js']) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /onclick|<script/); for (const k of ['tieucu', 'namcham', 'camung']) assert.ok(fs.statSync('img/bia/' + k + '.webp').size < 60000, k);
});

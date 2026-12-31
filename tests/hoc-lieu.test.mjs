/* Học liệu chủ đề Điện KHTN 9: nhãn đủ, đúng một đáp án, số liệu khớp hàm tính của thí nghiệm, câu nháp không được tính. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { load } from './_load.mjs';
const w = load(['js/data/lesson-khtn9-bai11.js', 'js/data/lesson-khtn9-bai12.js', 'js/data/lesson-khtn9-bai13.js', 'js/data/sgk-links.js', 'js/data/kem-khtn9-bai11.js', 'js/data/yccd.js', 'js/data/cau-hoi-khtn9-dien.js', 'js/optics-lab.js', 'js/circuit-lab.js', 'js/kem-sach.js', 'js/chuong-trinh.js']); const kho = { set: (v) => w.localStorage.setItem('eduverse.duyet', v) };
const Y = w.YCCD['khtn9-dien'], B = w.CAUHOI['khtn9-dien'], DS = w.ChuongTrinh.ds(), E = w.CircuitLab.engine, gon = (s) => s.replace(/\\text\{([^}]*)\}/g, '$1').replace(/\$/g, '').replace(/\{,\}/g, ',').replace(/\\ |[\s\u00a0\u202f]/g, ' ').replace(/(\d) (?=\d{3})/g, '$1').replace(/\s+/g, ' ').trim();
const so = (s) => Number(gon(s).replace(',', '.').match(/-?\d+(\.\d+)?/)[0]);

test('Yêu cầu cần đạt: 11 yêu cầu, có nguồn, số trang, bài và thí nghiệm có thật', () => {
  assert.equal(Y.ds.length, 11); assert.ok(/32\/2018/.test(Y.nguon.ten)); const co = fs.readdirSync('js').filter((f) => /\.js$/.test(f) && !/^eduverse/.test(f)).map((f) => fs.readFileSync('js/' + f, 'utf8')).join('') + ['11', '12', '13'].map((n) => fs.readFileSync(`js/data/lesson-khtn9-bai${n}.js`, 'utf8')).join('');
  Y.ds.forEach((y) => { assert.match(y.tr, /^6[12](–62)?$/); assert.ok(y.trang >= 53 && y.trang <= 66 && [11, 12, 13].includes(y.bai)); assert.ok(co.includes(`'${y.lab}'`), y.lab); });
  Y.sua.forEach((s) => { assert.ok(Y.hieuSai[s.hs], s.hs); assert.ok(co.includes(`'${s.lab}'`), s.lab); assert.ok(s.noi[0].split(' ').length <= 12, s.noi[0]); });
  [11, 12, 13].forEach((b) => { const n = Y.sua.filter((s) => s.bai === b).length; assert.ok(n >= 2 && n <= 3, 'bài ' + b); });
});
test('Mỗi câu: có yêu cầu cần đạt hoặc ghi rõ Mở rộng, có mức, mỗi đáp án nhiễu có hiểu sai', () => {
  let cu = 0; Object.keys(B.gan).forEach((b) => w.TEXTBOOK.lessons[b].pages.forEach((p) => p.blocks.forEach((x) => { if (x.t === 'quiz') x.items.forEach((q) => { cu++; assert.ok(B.gan[b][q.id], b + '.' + q.id + ' chưa gắn nhãn'); }); })));
  assert.equal(cu, 41); assert.equal(new Set(DS.map((q) => q.id)).size, DS.length);
  DS.forEach((q) => { assert.ok(q.y ? Y.ds.some((y) => y.ma === q.y) : /^Mở rộng/.test(q.ly), q.id); assert.ok(['nb', 'th', 'vd'].includes(q.muc), q.id); assert.ok(q.vi2, q.id);
    q.chon.forEach((o, i) => (i === q.dung ? assert.equal(o[2] || '', '', q.id + ' đáp án đúng không gắn hiểu sai') : assert.ok(Y.hieuSai[o[2]], q.id + ' đáp án ' + i))); });
});
test('Mỗi yêu cầu có ít nhất 6 câu và ít nhất 2 mức, trong đó có thông hiểu hoặc vận dụng', () => {
  Y.ds.forEach((y) => { const q = DS.filter((x) => x.y === y.ma); assert.ok(q.length >= 6, y.ma + ': ' + q.length); assert.ok(new Set(q.map((x) => x.muc)).size >= 2, y.ma); });
});
test('Không có hai đáp án trùng nhau; câu không dựa vào câu khác; câu tiếng Anh tối đa 15 từ', () => {
  DS.forEach((q) => { [0, 1].forEach((k) => assert.equal(new Set(q.chon.map((o) => gon(o[k] || o[0]))).size, q.chon.length, q.id)); assert.doesNotMatch(q.vi, /câu (q|trên)|của q\d|ở trên/i, q.id);
    gon(q.en).split(/[.?!](?=\s|$)/).forEach((s) => { const n = s.replace(/[^\p{L}\p{N}\s'’-]/gu, ' ').trim().split(/\s+/).filter((x) => /\p{L}{2,}|^[aAI]$/u.test(x)).length; assert.ok(n <= 15, q.id + ' (' + n + '): ' + s); }); });
});
test('Đáp án có số khớp phép tính của thí nghiệm; đáp án nhiễu đều khác', () => {
  const s = E.rEqSeries, p = E.rEqParallel, KQ = {
    D05c: 0.9 - 0.3, D06a: 6 / s([4, 8]), D06b: 6 / p([6, 6]), D06c: 0.2 + 0.2 * 30 / 10, D10f: 0.3, D11e: 0.8 - 0.5,
    'khtn9-bai11.q4': 12 * 0.5, 'khtn9-bai11.q5': 2 * 0.8 / 0.4, 'khtn9-bai11.q7': 6 / 6, 'khtn9-bai11.q9': E.wireR ? 1.7e-8 * 150 / 2e-6 : 0, 'khtn9-bai11.q11': 47, 'khtn9-bai11.q12': 6 * 1.2, 'khtn9-bai11.q13': 40 / 1.7, 'khtn9-bai11.k3': 12 / 6,
    'khtn9-bai12.q2': s([2, 3]), 'khtn9-bai12.q3': 2, 'khtn9-bai12.q4': 1 * s([2, 3]), 'khtn9-bai12.q6': p([20, 40]), 'khtn9-bai12.q7': 24 / p([20, 40]), 'khtn9-bai12.q8': 24 / 20, 'khtn9-bai12.q12': 0.6 + 1, 'khtn9-bai12.q14': 12 / s([6, 10]),
    'khtn9-bai13.q2': 12 * 0.5 * 1800, 'khtn9-bai13.q3': 3.5 * 3.5 / 12 * 240, 'khtn9-bai13.q5': 220 * 0.3, 'khtn9-bai13.q6': 0.066 * 3, 'khtn9-bai13.q8': 60 / 220, 'khtn9-bai13.q9': 1000 / 220, 'khtn9-bai13.q10': 0.06 * 4, 'khtn9-bai13.q12': 0.1 * 5 * 30, 'khtn9-bai13.q13': 2598 - 2573, 'khtn9-bai13.q14': 220 * 220 / (110 * 110 / 100)
  };
  Object.entries(KQ).forEach(([id, v]) => { const q = DS.find((x) => x.id === id), d = so(q.chon[q.dung][0]), e = Math.max(0.006, v * 0.005); assert.ok(Math.abs(d - v) <= e, id + ': ' + d + ' khác ' + v); if (/q11$|q8$/.test(id) && !/bai13/.test(id)) return;       // hai câu này đáp án có hai số
    q.chon.forEach((o, i) => { if (i !== q.dung && /\d/.test(o[0]) && !/hơn/.test(o[0])) assert.ok(Math.abs(so(o[0]) - v) > e, id + ' đáp án ' + i + ' cũng đúng'); }); });
  assert.equal(p([6, 12]), 4); assert.equal(DS.find((x) => x.id === 'khtn9-bai11.q10').chon[0][0], '1/4'); assert.equal((1 / 2) / 2, 1 / 4);
});
test('Câu nháp, câu mở rộng, câu bị sửa sau khi duyệt không được tính kết quả', () => {
  const T = w.ChuongTrinh.tinhKetQua, q = DS.find((x) => x.y), m = DS.find((x) => !x.y);
  assert.equal(T(null).length, 0); assert.equal(T({}).length, 0);
  assert.deepEqual([...T({ [q.id]: { h: q.hash, t: 'duyet' } })].map((x) => x.id), [q.id]);
  assert.equal(T({ [q.id]: { h: '0'.repeat(16), t: 'duyet' } }).length, 0); assert.equal(T({ [q.id]: { h: q.hash, t: 'tra' } }).length, 0); assert.equal(T({ [m.id]: { h: m.hash, t: 'duyet' } }).length, 0);
  kho.set(JSON.stringify({ [q.id]: { h: q.hash, t: 'duyet' } })); assert.equal(w.ChuongTrinh.daDuyet(q.id), false, 'đánh dấu trên máy không phải là duyệt');
  assert.equal(new Set(DS.map((x) => x.hash)).size, DS.length);
});
test('Tìm nguyên nhân sai: dưới 4 câu không kết luận', () => {
  const C = w.KemSach.chanDoan, d = { anh: true, viet: false }, ta = { anh: false, viet: true }, kt = { anh: false, viet: false };
  [[[], 'chua-du'], [[kt, kt, kt], 'chua-du'], [[d, d, d, d], 'on'], [[d, d, d, ta], 'on'], [[ta, ta, d, d], 'co-the-vuong-tieng-anh'], [[kt, kt, d, ta], 'co-the-chua-hieu-bai'], [[kt, kt, ta, ta], 'co-the-chua-hieu-bai'], [[kt, ta, ta, ta, d], 'co-the-vuong-tieng-anh']].forEach(([x, k]) => assert.equal(C(x).ketLuan, k, JSON.stringify(x)));
});
test('Hỏi lại bằng tiếng Việt: mọi đáp án đổi chỗ, không mất đáp án nào', () => {
  DS.forEach((q) => { const a = w.KemSach.thuTu(q, 0), b = w.KemSach.thuTu(q, 1); assert.deepEqual([...a].sort(), [...b].sort()); a.forEach((x, i) => assert.notEqual(x, b[i], q.id)); });
  const dau = DS.filter((q) => w.KemSach.thuTu(q, 0)[0] === q.dung).length / DS.length; assert.ok(dau > 0.15 && dau < 0.55, 'đáp án đúng không dồn một chỗ: ' + dau);
});
test('Đúng khi hỏi lại bằng tiếng Việt vẫn đủ điểm môn học', () => {
  const q = [{ mon: 'hoc', dung: 0 }, { mon: 'hoc', dung: 0 }, { mon: 'anh', dung: 0 }]; assert.deepEqual([...w.KemSach.diem(q, [1, 1, 1], [0, 2]).hoc], [1, 2]); assert.deepEqual([...w.KemSach.diem(q, [1, 1, 1], [0, 2, 0]).anh], [0, 1]);
});
test('Tệp kiểu dáng trong index.html mang đúng dấu nội dung hiện tại', async () => {
  const fs = await import('node:fs'), { createHash } = await import('node:crypto'), l = [...fs.readFileSync('index.html', 'utf8').matchAll(/href="(css\/[^"?]+)\?v=([0-9a-f]{8})"/g)];
  assert.equal(l.length, (fs.readFileSync('tools/index.template.html', 'utf8').match(/rel="stylesheet"/g) || []).length); l.forEach((m) => assert.equal(createHash('sha1').update(fs.readFileSync(m[1], 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8), m[2], m[1] + ': cần dựng lại app'));
});

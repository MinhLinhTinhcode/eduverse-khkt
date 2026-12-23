/* Giai đoạn 5 — các hàm thuần của Góc giáo viên (js/teacher.js). Chạy: npm test */
import test from 'node:test'; import assert from 'node:assert/strict';
import { load } from './_load.mjs';
const w = load(['js/phrases.js', 'js/teacher.js']);
const T = w.Teacher;

test('Tìm không dấu: chuẩn hoá tiếng Việt', () => {
  assert.equal(T.norm('Hôm nay ai VẮNG?'), 'hom nay ai vang?');
  assert.equal(T.norm('Đồng hồ'), 'dong ho');
});
test('Nói ngay: mỗi tình huống có ít nhất 3 câu A2; câu không lặp', () => {
  const all = T.phrases();
  T.SIT.forEach((s) => { const n = all.filter((p) => p.sits.indexOf(s[0]) >= 0 && p.lv === 'A2').length; assert.ok(n >= 3, s[2] + ': ' + n); });
  const keys = all.map((p) => T.norm(p.en)); assert.equal(new Set(keys).size, keys.length);
  all.forEach((p) => assert.ok(['A2', 'B1', 'B2'].indexOf(p.lv) >= 0 && p.en && p.vi, p.en));
});
test('Minh chứng: chỉ tính tiết đã xác nhận; gom theo lớp và môn; không có trường tên học sinh', () => {
  const rows = [
    { cls: '9A', subj: 'KHTN 9', key: 'k1', labs: 1, prod: 10, ok: true },
    { cls: '9A', subj: 'KHTN 9', key: 'k1', labs: 0, prod: 5, ok: true },
    { cls: '9A', subj: 'KHTN 9', key: 'k2', labs: 2, prod: 0, ok: false },
    { cls: '9B', subj: 'Toán 9', key: 'k3', labs: 0, prod: 3, ok: true }
  ];
  const s = T.summary(rows);
  assert.equal(s.length, 2);
  assert.equal(JSON.stringify([s[0].cls, s[0].n, s[0].nLessons, s[0].labs, s[0].prod]), JSON.stringify(['9A', 2, 1, 1, 15]));
  assert.equal(s[1].n, 1);
  const csv = T.csvOf([{ date: '2026-12-23', cls: '9A', subj: 'KHTN 9', lesson: 'Bài 11', mode: 'M2', labs: 1, prod: 12, ok: true }]);
  assert.match(csv, /^\uFEFFNgày,Lớp,Môn,Bài,Mức dạy,Thí nghiệm,Sản phẩm nói\/viết,Xác nhận\r\n2026-12-23,9A,KHTN 9,Bài 11,M2,1,12,có\r\n$/);
});
test('Năm học tính từ tháng 8 (giới hạn đầu và cuối năm học)', () => {
  assert.equal(T.schoolYear('2026-12-23'), '2026–2027');
  assert.equal(T.schoolYear('2027-05-31'), '2026–2027');
  assert.equal(T.schoolYear('2026-08-01'), '2026–2027');
  assert.equal(T.schoolYear('2026-07-31'), '2025–2026');
});
test('Câu mẫu sinh hoạt tổ và câu thí nghiệm: tiếng Anh ≤ 15 từ, có nghĩa Việt', () => {
  T.SHCM.concat(T.LAB).forEach((it) => { assert.ok(it[0].split(/\s+/).length <= 15, it[0]); assert.ok(it[1].length > 3); });
});

/* Bài đo trước – sau (bản 2.13): bộ câu cố định, mỗi yêu cầu cần đạt một câu, mã ẩn danh, tổng hợp so em với chính em. */
import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from './_load.mjs';
const w = load(['js/data/lesson-khtn9-bai11.js', 'js/data/lesson-khtn9-bai12.js', 'js/data/lesson-khtn9-bai13.js', 'js/data/yccd.js', 'js/data/cau-hoi-khtn9-dien.js', 'js/bai-do.js']);
w.btoa = (s) => Buffer.from(s, 'binary').toString('base64'); w.atob = (s) => Buffer.from(s, 'base64').toString('binary');
const BD = w.BaiDo;

test('10 câu kiến thức, gắn 9 yêu cầu cần đạt khác nhau, mỗi câu đúng một đáp án, song ngữ', () => {
  const K = BD.know();
  assert.equal(K.length, 10);
  assert.equal(new Set(K.map((q) => q.id)).size, 10);
  assert.equal(new Set(K.map((q) => q.y)).size, 9);
  K.forEach((q) => { assert.equal(q.opts.filter((o) => o.ok).length, 1, q.id); assert.ok(q.vi && q.en && q.opts.every((o) => o.vi && o.en)); });
  assert.ok(K.some((q) => !q.opts[0].ok), 'đáp án đúng không luôn ở đầu');
});
test('Bộ câu giống hệt nhau mỗi lần mở (lần Trước và lần Sau so được)', () => {
  assert.equal(JSON.stringify(BD.know()), JSON.stringify(BD.know()));
  assert.equal(JSON.stringify(BD.terms()), JSON.stringify(BD.terms()));
});
test('8 câu thuật ngữ lấy từ từ điển bài 11–13, đáp án không trùng nhau', () => {
  const T = BD.terms();
  assert.equal(T.length, 8);
  T.forEach((q) => { assert.equal(q.opts.filter((o) => o.ok).length, 1); assert.equal(new Set(q.opts.map((o) => o.vi)).size, q.opts.length); });
  assert.match(T[0].en, /resistance/i);
});
test('Mã DO1: chỉ có mã ẩn danh, lớp, lần đo, điểm, ngày; mã hỏng hoặc điểm vượt thang bị chặn', () => {
  const r = { code: 'AB2CD', cls: '9A2', phase: 'truoc', k: 4, t: 5, s: 3, by: 'gv', date: '2026-12-26' };
  const c = BD.encode(r); assert.match(c, /^DO1\./);
  assert.equal(JSON.stringify(BD.decode(c)), JSON.stringify(r));
  assert.equal(BD.decode('DO1.@@'), null); assert.equal(BD.decode('xyz'), null);
  const xau = BD.decode(BD.encode({ ...r, k: 99, t: -3, s: 50 }));
  assert.equal(xau.k, 10); assert.equal(xau.t, 0); assert.equal(xau.s, 8);
  assert.ok(!/ten|name/i.test(Object.keys(BD.decode(c)).join()));
});
test('Tổng hợp: trung bình Trước, Sau và tiến bộ chỉ tính trên em có đủ hai lần', () => {
  const R = [
    { code: 'AAAA1', cls: '9A2', phase: 'truoc', k: 3, t: 2, s: 2 }, { code: 'AAAA1', cls: '9A2', phase: 'sau', k: 8, t: 7, s: 6 },
    { code: 'BBBB2', cls: '9A2', phase: 'truoc', k: 5, t: 4, s: null }, { code: 'CCCC3', cls: '9A2', phase: 'sau', k: 10, t: 8, s: 8 }
  ];
  const [a] = BD.aggregate(R);
  assert.equal(a.truoc.n, 2); assert.equal(a.sau.n, 2); assert.equal(a.cap, 1);
  assert.equal(a.truoc.k, 4); assert.equal(a.sau.k, 9);
  assert.equal(a.tienBo.k, 5); assert.equal(a.tienBo.t, 5); assert.equal(a.tienBo.s, 4);
  assert.match(BD.csv(R), /^\uFEFFMã ẩn danh,Lớp,Lần đo/);
});

/* Giai đoạn 6 — hàm thuần: kiểm tra nội dung, chuyển bài JSON → trang sách, mã bài đo ẩn danh. Chạy: npm test */
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import path from 'node:path';
import { load, root } from './_load.mjs';
const w = load(['js/content-check.js', 'js/data/catalog.js', 'js/authored.js', 'js/prepost.js']);
w.btoa = (s) => Buffer.from(s, 'binary').toString('base64'); w.atob = (s) => Buffer.from(s, 'base64').toString('binary');
const CC = w.ContentCheck, AU = w.Authored, PP = w.PrePost;
const sample = (f) => JSON.parse(fs.readFileSync(path.join(root, 'content/lessons', f), 'utf8'));
const FILES = ['khtn6-mau-do-chieu-dai.json', 'khtn7-mau-toc-do.json', 'khtn8-mau-khoi-luong-rieng.json'];

test('3 bài mẫu lớp 6, 7, 8 đúng mẫu JSON, không lỗi, đang chờ duyệt', () => {
  const ix = JSON.parse(fs.readFileSync(path.join(root, 'content/index.json'), 'utf8')).lessons;
  FILES.forEach((f, i) => {
    const L = sample(f), r = CC.lesson(L);
    assert.equal(JSON.stringify(r.errors), '[]', f);
    assert.equal(L.grade, 6 + i); assert.equal(L.subject, 'khtn'); assert.equal(L.reviewStatus, 'draft');
    assert.ok(L.terms.length >= 6 && L.terms.length <= 8 && L.quiz.content.length >= 3 && L.sources.length >= 1);
    assert.ok(ix.indexOf(f) >= 0, 'có trong content/index.json');
    ['id', 'grade', 'subject', 'lesson', 'objectives', 'terms', 'steps', 'labs', 'models3d', 'sentenceFrames', 'quiz', 'teachingMode', 'usefulExpressions', 'pairCards', 'aiPolicy', 'digitalSafetyCodes', 'printable', 'sources', 'reviewStatus', 'reviewedBy'].forEach((k) => assert.ok(k in L, f + ' thiếu trường ' + k));
  });
});
test('Kiểm tra nội dung bắt lỗi: thiếu dịch, thiếu phiên âm, câu dài, chưa duyệt, thiếu nguồn, mã NLS sai', () => {
  const L = sample(FILES[0]);
  L.terms[0].ipa = ''; L.terms[1].vi = ''; L.steps[0].text.en = ''; L.sources = []; L.digitalSafetyCodes = ['NLS-ATM9'];
  L.terms[2].example = 'This is a very long example sentence that has far more than fifteen words in it for sure.';
  L.quiz.content[0].answer = 9;
  const r = CC.lesson(L), all = r.errors.concat(r.warnings).join('\n');
  assert.match(all, /thiếu phiên âm/); assert.match(all, /thiếu nghĩa tiếng Việt/); assert.match(all, /thiếu bản dịch tiếng Anh/);
  assert.match(all, /dài quá 15 từ/); assert.match(all, /Thiếu nguồn/); assert.match(all, /chưa được giáo viên bộ môn duyệt/);
  assert.match(all, /NLS-ATM9/); assert.match(all, /chưa chọn đáp án đúng/);
  const ap = sample(FILES[1]); ap.reviewStatus = 'approved'; ap.reviewedBy = '';
  assert.match(CC.lesson(ap).errors.join(), /thiếu người duyệt/);
  assert.equal(CC.lesson(null).errors.length, 1);
});
test('Bài JSON → trang sách: mục tiêu, từ khoá có phiên âm, nội dung, câu hỏi', () => {
  const L = sample(FILES[1]), B = AU.toBook(L);
  assert.equal(B.title.vi, 'Tốc độ chuyển động'); assert.equal(B.pages.length, 3);
  const goals = B.pages[0].blocks.find((b) => b.t === 'goals'), vocab = B.pages[0].blocks.find((b) => b.t === 'vocab'), quiz = B.pages[2].blocks.find((b) => b.t === 'quiz');
  assert.equal(goals.items.length, 2); assert.equal(vocab.keys.length, 6);
  assert.equal(w.TEXTBOOK.glossary[vocab.keys[0]].ipa, '/spiːd/');
  assert.equal(quiz.items.length, 4); assert.equal(quiz.items[1].answer, 1);
});
test('Bài chờ duyệt chỉ hiện ở vai Giáo viên; đã duyệt thì học sinh thấy', () => {
  const g6 = () => w.TEXTBOOK.grades.find((g) => g.slug === 'khtn-6');
  w.localStorage.setItem('sgk.role', 'student');
  assert.equal(AU.attach(sample(FILES[0]), 'file'), false); AU.refresh();
  assert.ok(!g6().available || !g6().topics.some((t) => t.authored));
  w.localStorage.setItem('sgk.role', 'teacher'); AU.refresh();
  assert.ok(g6().available && g6().topics.some((t) => t.authored && t.lessons.length === 1));
  const ok = sample(FILES[0]); ok.reviewStatus = 'approved'; ok.reviewedBy = 'GV KHTN';
  w.localStorage.setItem('sgk.role', 'student'); AU.attach(ok, 'file'); AU.refresh();
  assert.ok(g6().available && /Đo chiều dài$/.test(g6().topics.find((t) => t.authored).lessons[0].vi));
});
test('Bài đo: mã DO1 ẩn danh mã hoá/giải mã; tổng hợp Trước–Sau theo lớp', () => {
  const r1 = { code: 'AB12C', cls: '9A', phase: 'truoc', k: 4, t: 5, s: 3, by: 'gv', date: '2026-12-01' };
  const c = PP.encode(r1);
  assert.match(c, /^DO1\./);
  const d = PP.decode(c); assert.equal(JSON.stringify(d), JSON.stringify(r1));
  assert.ok(!/name|ten|hoTen/i.test(JSON.stringify(d)));
  assert.equal(PP.decode('DO1.###'), null); assert.equal(PP.decode('KQ1.abc'), null);
  const A = PP.aggregate([r1, Object.assign({}, r1, { code: 'ZZ99A', k: 6, t: 7, s: null }), Object.assign({}, r1, { phase: 'sau', k: 8, t: 9, s: 6 })]);
  const pre = A.find((x) => x.phase === 'truoc'), post = A.find((x) => x.phase === 'sau');
  assert.equal(pre.n, 2); assert.equal(pre.k, 5); assert.equal(pre.t, 6); assert.equal(pre.s, 3);
  assert.equal(post.k, 8);
  assert.match(PP.csv([r1]), /^\uFEFFMã ẩn danh,Lớp,Lần đo/);
  assert.equal(PP.KNOW.length, 10);
  PP.KNOW.forEach((q) => assert.ok(q[2] >= 0 && q[2] < q[1].length));
});
test('Công cụ kiểm tra nội dung chạy được và không báo lỗi bài mẫu (--strict)', async () => {
  const { execFileSync } = await import('node:child_process');
  const out = execFileSync(process.execPath, [path.join(root, 'tools/kiem-tra-noi-dung.mjs'), '--strict'], { encoding: 'utf8' });
  assert.match(out, /Bài giáo viên soạn: 3 tệp · 0 lỗi/);
});

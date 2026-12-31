/* Ghi chú của nhóm soạn không được lọt ra màn hình học sinh; mục Sách dùng tên gọn. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { load, root } from './_load.mjs';
const J = path.join(root, 'js');
/* Bỏ chú thích trong mã rồi mới tìm, vì chú thích không hiện ra màn hình. nv9: Ngữ văn, chưa mở trong app. */
const TEP = [...fs.readdirSync(J).filter((f) => /\.js$/.test(f) && !/^eduverse\.|^nv9/.test(f)).map((f) => path.join(J, f)), ...fs.readdirSync(path.join(J, 'data')).filter((f) => !/nv9/.test(f)).map((f) => path.join(J, 'data', f))];
test('không còn ghi chú nội bộ trong lời hiện cho học sinh', () => {
  for (const f of TEP) { const s = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/;\s*\/\/ .*$/gm, ';'); const m = /.{0,60}(đọc từ bản (quét|scan)|đối chiếu (lại )?(với )?sách in|read from (the|a) scan|\(kiểm tra\)|cần kiểm tra (theo|với) (sách|Hình)).{0,40}/i.exec(s); assert.ok(!m, path.basename(f) + ': ' + (m && m[0])); }
});
test('tên sách viết gọn; số trang theo mục lục SGK', () => {
  const S = load(['js/data/sgk-links.js']).SGK; assert.equal(S.bai('khtn9-bai11').sach.ten, 'KHTN 9'); assert.equal(S.bai('toan9-bai31').trang, 93); assert.equal(S.bai('toan9-bai32').trang, 101);
  const k = fs.readFileSync(path.join(J, 'kem-sach.js'), 'utf8'); assert.ok(k.includes('sách của NXB Giáo dục Việt Nam')); assert.ok(!k.includes('Nhà xuất bản Giáo dục Việt Nam'));
});

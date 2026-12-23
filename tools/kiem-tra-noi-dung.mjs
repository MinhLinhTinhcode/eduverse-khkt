/* Công cụ kiểm tra nội dung (Giai đoạn 6, mục 4): thiếu bản dịch, thiếu phiên âm, câu quá dài, bài chưa duyệt, thiếu nguồn.
   Chạy: node tools/kiem-tra-noi-dung.mjs            → in tóm tắt, ghi docs/KIEM_TRA_NOI_DUNG.md
         node tools/kiem-tra-noi-dung.mjs --strict   → thoát mã 1 nếu bài giáo viên soạn (content/lessons) còn LỖI
   Bài trong sách (js/data/lesson-*.js) chỉ báo lưu ý; bài giáo viên soạn kiểm tra đủ theo mẫu JSON. */
import fs from 'node:fs'; import path from 'node:path';
import { load, root } from '../tests/_load.mjs';
const strict = process.argv.includes('--strict');
const tpl = fs.readFileSync(path.join(root, 'tools/index.template.html'), 'utf8');
const dataFiles = [...tpl.matchAll(/<script src="(js\/data\/[^"]+)"><\/script>/g)].map((m) => m[1]);
const w = load(['js/content-check.js', ...dataFiles]);
const D = w.TEXTBOOK, CC = w.ContentCheck;

/* 1. Bài trong sách */
const book = Object.keys(D.lessons).sort().map((k) => CC.bookLesson(k, D.lessons[k], D.glossary));
const sum = book.reduce((a, r) => ({ blocks: a.blocks + r.blocks, missingEn: a.missingEn + r.missingEn, noIpa: a.noIpa + r.noIpa, noGloss: a.noGloss + r.noGloss, longN: a.longN + r.longN }), { blocks: 0, missingEn: 0, noIpa: 0, noGloss: 0, longN: 0 });
/* Từ điển: mục thiếu phiên âm */
const glossNoIpa = Object.keys(D.glossary).filter((k) => !String(D.glossary[k].ipa || '').trim());

/* 2. Bài giáo viên soạn */
const dir = path.join(root, 'content/lessons');
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')) : [];
let index = [];
try { index = JSON.parse(fs.readFileSync(path.join(root, 'content/index.json'), 'utf8')).lessons || []; } catch (e) { index = []; }
const authored = files.map((f) => {
  let L = null, parseErr = null;
  try { L = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { parseErr = e.message; }
  const r = parseErr ? { errors: ['Tệp JSON hỏng: ' + parseErr], warnings: [] } : CC.lesson(L);
  if (L && L.id + '.json' !== f) r.errors.push('Tên tệp phải là ' + L.id + '.json');
  if (index.indexOf(f) < 0) r.warnings.push('Chưa có trong content/index.json nên trang chưa tải bài này.');
  return { f, r };
});
const authErr = authored.reduce((a, x) => a + x.r.errors.length, 0);

/* 3. Báo cáo */
const today = new Date().toISOString().slice(0, 10);
let md = '# Kiểm tra nội dung (' + today + ')\n\nSinh tự động bằng `node tools/kiem-tra-noi-dung.mjs`. Lưu ý (⚠) không chặn công bố; lỗi (❌) phải sửa.\n\n';
md += '## Tổng quan bài trong sách (' + book.length + ' bài)\n\n| Mục | Số lượng |\n|---|---|\n';
md += '| Đoạn song ngữ đã soát | ' + sum.blocks + ' |\n| Đoạn thiếu bản dịch tiếng Anh | ' + sum.missingEn + ' |\n| Thuật ngữ dùng trong bài nhưng thiếu phiên âm | ' + sum.noIpa + ' |\n| Thuật ngữ dùng trong bài nhưng chưa có trong từ điển | ' + sum.noGloss + ' |\n| Câu tiếng Anh dài hơn 15 từ | ' + sum.longN + ' |\n| Mục từ điển thiếu phiên âm | ' + glossNoIpa.length + ' |\n| Bài chưa có nguồn (sources) | ' + book.filter((r) => r.warnings.some((x) => /nguồn/.test(x))).length + ' |\n| Bài chưa duyệt (reviewStatus) | ' + book.filter((r) => r.warnings.some((x) => /chưa duyệt/.test(x))).length + ' |\n\n';
md += 'Câu dài hơn 15 từ chủ yếu nằm trong phần đọc sách song ngữ (không phải câu Bậc 2–3 của thí nghiệm); giáo viên tiếng Anh xem và rút gọn dần.\n\n';
md += '## Từng bài trong sách\n\n| Bài | Thiếu dịch | Thiếu phiên âm | Chưa có trong từ điển | Câu > 15 từ |\n|---|---|---|---|---|\n';
book.forEach((r) => { md += '| `' + r.key + '` | ' + r.missingEn + ' | ' + r.noIpa + ' | ' + r.noGloss + ' | ' + r.longN + ' |\n'; });
md += '\n## Bài giáo viên soạn (content/lessons, ' + authored.length + ' tệp)\n\n';
authored.forEach(({ f, r }) => {
  md += '### `' + f + '` — ' + (r.errors.length ? '❌ ' + r.errors.length + ' lỗi' : '✅ không lỗi') + (r.warnings.length ? ', ⚠ ' + r.warnings.length + ' lưu ý' : '') + '\n\n';
  r.errors.forEach((x) => { md += '- ❌ ' + x + '\n'; }); r.warnings.forEach((x) => { md += '- ⚠ ' + x + '\n'; }); md += '\n';
});
fs.writeFileSync(path.join(root, 'docs/KIEM_TRA_NOI_DUNG.md'), md);
console.log('Bài trong sách: ' + book.length + ' · thiếu dịch ' + sum.missingEn + ' · thiếu phiên âm ' + sum.noIpa + ' · chưa có trong từ điển ' + sum.noGloss + ' · câu > 15 từ ' + sum.longN + ' · từ điển thiếu phiên âm ' + glossNoIpa.length);
console.log('Bài giáo viên soạn: ' + authored.length + ' tệp · ' + authErr + ' lỗi · ' + authored.reduce((a, x) => a + x.r.warnings.length, 0) + ' lưu ý');
console.log('Đã ghi docs/KIEM_TRA_NOI_DUNG.md');
if (strict && authErr) process.exit(1);

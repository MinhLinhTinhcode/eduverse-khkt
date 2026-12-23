/* Liệt kê câu ví dụ tiếng Anh đáng ngờ để giáo viên soát (Giai đoạn 1, mục 9).
   Chạy:  node scripts/kiem-tra-cau-vi-du.mjs            → in bảng ra màn hình
          node scripts/kiem-tra-cau-vi-du.mjs --md > docs/SOAT_CAU_VI_DU.md
   Đáng ngờ khi: bắt đầu bằng chữ thường hoặc dấu câu; bắt đầu bằng động từ (is, are, means…) tức là thiếu chủ ngữ
   (thường do mất công thức khi chép); số dấu $ lẻ (công thức bị cắt); quá 15 từ (CLAUDE.md mục 4). */
import fs from 'node:fs'; import path from 'node:path';
import { load, root } from '../tests/_load.mjs';

const files = ['js/data/vocab-toan.js', 'js/data/glossary.js'].concat(fs.readdirSync(path.join(root, 'js/data')).filter((f) => /^lesson-.*\.js$/.test(f)).map((f) => 'js/data/' + f));
const w = load(files);
const D = w.TEXTBOOK || {};
const rows = [];
const VERB = /^(is|are|was|were|means|has|have|can|will|equals?|represents?)\b/i;
const words = (s) => String(s).replace(/\$[^$]*\$/g, 'X').trim().split(/\s+/).filter(Boolean).length;
function check(where, term, ex) {
  if (!ex) return;
  const s = String(ex).trim(), why = [];
  if (/^[a-zà-ỹ]/.test(s) && !/^(x|y|a|b|c|n|m)\b/.test(s)) why.push('bắt đầu bằng chữ thường');
  if (/^[.,;:]/.test(s)) why.push('bắt đầu bằng dấu câu');
  if (VERB.test(s)) why.push('thiếu chủ ngữ (có thể mất công thức)');
  if ((s.match(/(?<!\\)\$/g) || []).length % 2) why.push('dấu $ lẻ: công thức bị cắt');
  if (/\(\s*\)|\s-axis|=\s*$|\s\.$/.test(s)) why.push('có chỗ trống: có thể mất kí hiệu');
  if (words(s) > 15) why.push('dài ' + words(s) + ' từ (> 15)');
  if (why.length) rows.push({ where, term, ex: s, why: why.join('; ') });
}
Object.keys(D.mathVocab || {}).forEach((g) => (D.mathVocab[g] || []).forEach((l) => (l.items || []).forEach((it) => check('Từ vựng Toán ' + g + ' · ' + l.n, it[0], it[2]))));
Object.keys(D.glossary || {}).forEach((k) => { const e = D.glossary[k]; check('Từ điển · ' + k, e.word, e.ex && e.ex.en); });

if (process.argv.includes('--md')) {
  console.log('# Câu ví dụ cần giáo viên soát\n\nSinh tự động bởi `scripts/kiem-tra-cau-vi-du.mjs`. Tổng: ' + rows.length + ' câu.\n');
  console.log('| Vị trí | Thuật ngữ | Câu ví dụ | Lí do |\n|---|---|---|---|');
  rows.forEach((r) => console.log('| ' + [r.where, r.term, r.ex, r.why].map((x) => String(x).replace(/\|/g, '\\|')).join(' | ') + ' |'));
} else {
  rows.forEach((r) => console.log(r.where + ' | ' + r.term + ' | ' + r.ex + ' | ' + r.why));
  console.log('Tổng: ' + rows.length);
}

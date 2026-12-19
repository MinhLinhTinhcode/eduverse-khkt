// Tạo db/seed_*.sql từ js/data/*.js.  Chạy:  node scripts/make_seed.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'js', 'data');
const win = {}; win.window = win;
win.localStorage = { getItem() { return null; }, setItem() {} };
win.document = { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, createElement() { return {}; } };
const ctx = vm.createContext(win);
const files = fs.readdirSync(dataDir).filter((f) => f.endsWith('.js') && f !== 'ai-bank.js')
  .sort((a, b) => (a === 'catalog.js' ? -1 : b === 'catalog.js' ? 1 : a.localeCompare(b)));
files.forEach((f) => { try { vm.runInContext(fs.readFileSync(path.join(dataDir, f), 'utf8'), ctx, { filename: f }); } catch (e) { console.error('Bỏ qua', f, e.message); } });
const T = win.TEXTBOOK;
const q = (v) => (v == null ? 'NULL' : "'" + String(v).replace(/'/g, "''") + "'");
const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : 'NULL');

// 1) Danh mục + nội dung bài
const cat = [], body = [], seen = {}; let order = 0;
T.grades.forEach((g) => (g.topics || []).forEach((t) => (t.lessons || []).forEach((l) => {
  if (!l.content || seen[l.content]) return; seen[l.content] = 1;
  const les = T.lessons[l.content]; if (!les) return;
  const json = JSON.stringify(les), bytes = Buffer.byteLength(json);
  cat.push('INSERT OR REPLACE INTO lessons (id,grade_id,subject,subject_en,topic_vi,topic_en,slug,number,title_vi,title_en,sort_order,body_bytes) VALUES (' +
    [q(l.content), n(g.id), q(g.subject), q(g.subjectEn), q(t.vi), q(t.en), q(l.slug), q(l.number), q(l.vi), q(l.en), ++order, bytes].join(',') + ');');
  body.push('DELETE FROM lesson_chunks WHERE lesson_id=' + q(l.content) + ';');
  const CH = 12000; // ký tự mỗi đoạn: an toàn dưới 100 KB kể cả chữ có dấu
  for (let i = 0, s = 0; i < json.length; i += CH, s++) body.push('INSERT INTO lesson_chunks (lesson_id,seq,body) VALUES (' + q(l.content) + ',' + s + ',' + q(json.slice(i, i + CH)) + ');');
})));
fs.writeFileSync(path.join(root, 'db', 'seed_lessons.sql'), cat.join('\n') + '\n');
fs.writeFileSync(path.join(root, 'db', 'seed_lesson_bodies.sql'), body.join('\n') + '\n');

// 2) Từ điển
const gl = Object.keys(T.glossary || {}).map((w) => { const e = T.glossary[w] || {}; const ex = e.ex || {};
  return 'INSERT OR REPLACE INTO glossary (word,ipa,pos,vi,ctx,ex_en,ex_vi) VALUES (' + [q(e.word || w), q(e.ipa), q(e.pos), q(e.vi), q(e.ctx), q(ex.en), q(ex.vi)].join(',') + ');'; });
fs.writeFileSync(path.join(root, 'db', 'seed_glossary.sql'), gl.join('\n') + '\n');
console.log('Bài học:', cat.length, '| đoạn nội dung:', body.filter((s) => s.startsWith('INSERT')).length, '| từ vựng:', gl.length);

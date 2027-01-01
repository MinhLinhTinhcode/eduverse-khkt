/* Gom các mô hình 3D thành trang riêng trong mo-phong/ (chạy: npm run mo-phong).
   mo-phong/chung/  : three.min.js, phong.css, mau.css, am/ (lời khen dùng chung)
   mo-phong/bai-NN/ (hoặc bai-24-26-27/) : index.html, app.js, style.css, am/*.mp3
   Mã, thư viện, âm thanh, kiểu dáng là tệp riêng cùng tên miền: chạy được với Content-Security-Policy của EduVerse
   (script-src 'self', không có mã viết thẳng trong trang). Phông chữ và hình linh vật dùng chung với app (../../fonts, ../../img). */
import { build } from 'esbuild';
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)), GOC = path.resolve(D, '../..'), OUT = path.join(GOC, 'mo-phong');
const opt = { bundle: true, minify: true, format: 'iife', write: false, target: 'es2019', legalComments: 'none' };
const hash = (...x) => crypto.createHash('sha256').update(x.join('')).digest('hex').slice(0, 10);
const kb = (f) => (fs.statSync(f).size / 1024).toFixed(0) + ' KB';
const loiOf = (dir) => Object.fromEntries(JSON.parse(fs.readFileSync(path.join(dir, 'loi.json'), 'utf8')).map((r) => [r[0], r[r.length - 1]]));
fs.rmSync(OUT, { recursive: true, force: true });

/* ---- phần dùng chung ---- */
const C = path.join(OUT, 'chung'); fs.mkdirSync(path.join(C, 'am'), { recursive: true });
const vendor = '/* three.js r170 — MIT License — https://threejs.org */\n' + (await build({ ...opt, entryPoints: [path.join(D, 'chung/vendor.js')] })).outputFiles[0].text;
const loiChung = Object.fromEntries(Object.entries(loiOf(path.join(D, 'chung'))).filter(([k]) => !/^[pw]_/.test(k)));
const css = fs.readFileSync(path.join(D, 'chung/phong.css'), 'utf8');
fs.writeFileSync(path.join(C, 'three.min.js'), vendor);
for (const k of Object.keys(loiChung)) if (fs.existsSync(path.join(D, 'chung/am', k + '.mp3'))) fs.copyFileSync(path.join(D, 'chung/am', k + '.mp3'), path.join(C, 'am', k + '.mp3'));
// phông chữ riêng một tệp và kiểu dáng cho các trang dựng theo tệp mẫu của giáo viên
const phong = '/* Phông chữ dùng chung với app */\n' + css.split('\n').filter((l) => l.startsWith('@font-face')).join('\n') + '\n', mau = fs.readFileSync(path.join(D, 'chung/mau.css'), 'utf8');
fs.writeFileSync(path.join(C, 'phong.css'), phong); fs.writeFileSync(path.join(C, 'mau.css'), mau);
const nut = fs.readFileSync(path.join(D, 'chung/nut.css'), 'utf8');   // kiểu nút chung của mọi mô hình
const VC = hash(vendor, css, mau);
console.log(`mo-phong/chung: three ${kb(path.join(C, 'three.min.js'))}, ${Object.keys(loiChung).length} lời khen`);

/* ---- từng bài ---- */
for (const bai of fs.readdirSync(D).filter((d) => /^(bai|toan)-\d+(-\d+)*$/.test(d))) {
  const S = path.join(D, bai), O = path.join(OUT, bai); fs.mkdirSync(path.join(O, 'am'), { recursive: true });
  const loi = loiOf(S);
  // khoá có tệp thu âm thì phát, không có thì chỉ hiện phụ đề
  const am = Object.keys(loi).filter((k) => fs.existsSync(path.join(S, 'am', k + '.mp3')));
  const app = (await build({ ...opt, entryPoints: [path.join(S, 'src/main.js')], banner: { js: 'window.__LOI=' + JSON.stringify(loi) + ';window.__AM=' + JSON.stringify(am) + ';window.__LOI_CHUNG=' + JSON.stringify(loiChung) + ';' } })).outputFiles[0].text;
  const st = fs.readFileSync(path.join(S, 'src/style.css'), 'utf8').replace('/*@nut-chung@*/', () => nut); if (!st.includes(nut)) throw new Error(bai + ': style.css thiếu dòng /*@nut-chung@*/');
  const V = hash(app, st);
  fs.writeFileSync(path.join(O, 'app.js'), app); fs.writeFileSync(path.join(O, 'style.css'), st);
  fs.writeFileSync(path.join(O, 'index.html'), fs.readFileSync(path.join(S, 'src/index.html'), 'utf8').replaceAll('__VC__', VC).replaceAll('__V__', V));
  for (const k of am) fs.copyFileSync(path.join(S, 'am', k + '.mp3'), path.join(O, 'am', k + '.mp3'));
  if (fs.existsSync(path.join(S, 'anh'))) fs.cpSync(path.join(S, 'anh'), path.join(O, 'anh'), { recursive: true });   // hình 2D cho máy không chạy được 3D
  console.log(`mo-phong/${bai}: app ${kb(path.join(O, 'app.js'))}, css ${kb(path.join(O, 'style.css'))}, ${am.length}/${Object.keys(loi).length} câu có tiếng (còn lại hiện phụ đề)`);
}

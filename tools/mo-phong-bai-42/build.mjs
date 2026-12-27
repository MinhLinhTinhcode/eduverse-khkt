/* Gom mô hình 3D "Chuỗi ngọc sự sống" (KHTN 9, Bài 42) thành trang riêng mo-phong/bai-42/.
   Mã, thư viện three.js, âm thanh, kiểu dáng là các tệp riêng cùng tên miền: chạy được với
   Content-Security-Policy của EduVerse (script-src 'self', không mã viết thẳng trong trang).
   Phông chữ và hình cá heo dùng chung với app (../../fonts, ../../img). Chạy: npm run mo-phong */
import { build } from 'esbuild';
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)), GOC = path.resolve(D, '../..'), OUT = path.join(GOC, 'mo-phong/bai-42');
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'am'), { recursive: true });
const opt = { bundle: true, minify: true, format: 'iife', write: false, target: 'es2019', legalComments: 'none' };
const vendor = (await build({ ...opt, entryPoints: [path.join(D, 'src/vendor.js')] })).outputFiles[0].text;
const loi = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(D, 'loi.json'), 'utf8')).map(([k, t]) => [k, t]));
const app = (await build({ ...opt, entryPoints: [path.join(D, 'src/main.js')], banner: { js: 'window.__LOI=' + JSON.stringify(loi) + ';' } })).outputFiles[0].text;
const css = fs.readFileSync(path.join(D, 'src/style.css'), 'utf8');
const v = crypto.createHash('sha256').update(vendor + app + css).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(OUT, 'three.min.js'), '/* three.js r170 — MIT License — https://threejs.org */\n' + vendor);
fs.writeFileSync(path.join(OUT, 'app.js'), app);
fs.writeFileSync(path.join(OUT, 'style.css'), css);
fs.writeFileSync(path.join(OUT, 'index.html'), fs.readFileSync(path.join(D, 'src/index.html'), 'utf8').replaceAll('__V__', v));
for (const k of Object.keys(loi)) fs.copyFileSync(path.join(D, 'am', k + '.mp3'), path.join(OUT, 'am', k + '.mp3'));
const size = (f) => fs.statSync(path.join(OUT, f)).size / 1024;
const am = fs.readdirSync(path.join(OUT, 'am')).reduce((n, f) => n + size('am/' + f), 0);
console.log(`mo-phong/bai-42: index ${size('index.html').toFixed(0)} KB, app ${size('app.js').toFixed(0)} KB, three ${size('three.min.js').toFixed(0)} KB, css ${size('style.css').toFixed(0)} KB, âm thanh ${am.toFixed(0)} KB (${Object.keys(loi).length} tệp)`);

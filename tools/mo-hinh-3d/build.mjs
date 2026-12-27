/* Gom mô hình 3D "Từ hòn than đến ngọn đèn" thành MỘT tệp HTML chạy không cần mạng.
   Chạy: npm run mo-hinh   →   mo-hinh/tu-than-den-den.html
   Lời đọc đã thu sẵn ở am/*.mp3 (xem thu_am.py và am/bao_cao.json). */
import { build } from 'esbuild';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)), GOC = path.resolve(D, '../..');
const r = await build({ entryPoints: [path.join(D, 'src/main.js')], bundle: true, minify: true, format: 'iife', write: false, target: 'es2019', legalComments: 'none' });
let js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const loi = JSON.parse(fs.readFileSync(path.join(D, 'loi.json'), 'utf8'));
const audio = {}, caps = {};
for (const [k, , t] of loi) { const f = path.join(D, 'am', k + '.mp3'); if (fs.existsSync(f)) audio[k] = 'data:audio/mpeg;base64,' + fs.readFileSync(f).toString('base64'); caps[k] = t; }
const b64 = (p) => fs.readFileSync(path.join(GOC, p)).toString('base64');
const ff = (fam, file, range) => `@font-face{font-family:${fam};font-weight:200 1000;font-display:swap;src:url(data:font/woff2;base64,${b64('fonts/' + file)}) format('woff2');unicode-range:${range}}`;
const R_LAT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const R_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
const R_VI = 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB';
const fonts = ff('Nunito', 'nunito-latin-ext.woff2', R_EXT) + ff('Nunito', 'nunito-vietnamese.woff2', R_VI) + ff('Nunito', 'nunito-latin.woff2', R_LAT) + ff('Andika', 'andika-latin-ext.woff2', R_EXT) + ff('Andika', 'andika-latin.woff2', R_LAT);
const css = fs.readFileSync(path.join(D, 'src/kieu.css'), 'utf8').replace(/\n\s*/g, '\n');
const html = fs.readFileSync(path.join(D, 'src/khung.html'), 'utf8')
  .replace('/*FONTS*/', () => fonts).replace('/*CSS*/', () => css)
  .replace('/*AUDIO*/', () => JSON.stringify(audio)).replace('/*CAPS*/', () => JSON.stringify(caps))
  .replace('/*FISH*/', () => 'data:image/webp;base64,' + b64('img/hinh/chuc-mung.webp'))
  .replace('/*JS*/', () => js);
const out = path.join(GOC, 'mo-hinh/tu-than-den-den.html');
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, html);
const kb = Buffer.byteLength(html) / 1024;
console.log('mo-hinh/tu-than-den-den.html', kb.toFixed(0), 'KB', kb > 2048 ? '— VƯỢT 2 MB!' : '(dưới 2 MB)');
if (kb > 2048) process.exitCode = 1;

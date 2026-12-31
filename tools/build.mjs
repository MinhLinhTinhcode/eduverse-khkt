import { transformSync } from 'esbuild';
import fs from 'fs'; import crypto from 'crypto';
const [,, root = process.cwd(), idxIn = 'tools/index.template.html', idxOut = 'index.html'] = process.argv;
let html = fs.readFileSync(idxIn, 'utf8');
const re = /[ \t]*<script src="(js\/[^"]+)"><\/script>\r?\n?/g;
const files = []; let m; while ((m = re.exec(html))) files.push(m[1]);
let out = '', before = 0;
for (const f of files) {
  const src = fs.readFileSync(root + '/' + f, 'utf8'); before += Buffer.byteLength(src);
  const r = transformSync(src, { minify: true, target: 'es2019', legalComments: 'none', charset: 'utf8', sourcefile: f });
  out += r.code.replace(/\s*$/, '') + '\n;\n';
}
const hash = crypto.createHash('sha1').update(out).digest('hex').slice(0, 10);
const name = 'js/eduverse.' + hash + '.js';
for (const f of fs.readdirSync(root + '/js')) if (/^eduverse\.[0-9a-f]{10}\.js$/.test(f)) fs.unlinkSync(root + '/js/' + f);      // chỉ giữ một bản gom mới nhất
fs.writeFileSync(root + '/' + name, out);
let first = true;
const h2 = html.replace(re, () => { if (first) { first = false; return '  <script src="' + name + '" defer></script>\n'; } return ''; });
let h3 = h2.replace(/[ \t]*<script src="js\/eduverse\.[^"]+" defer><\/script>\r?\n?/, '').replace('</head>', '  <script src="' + name + '" defer></script>\n</head>');
h3 = h3.replace(/(<link href="https:\/\/fonts\.googleapis\.com\/css2[^>]*?)rel="stylesheet"([^>]*>)/, '$1rel="stylesheet" media="print" onload="this.media=\'all\'"$2\n  <noscript><link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Gentium+Plus:ital,wght@0,400;0,700;1,400&family=Literata:ital,wght@0,400;0,600;1,400;1,500&display=swap" rel="stylesheet"></noscript>');
/* Gắn dấu nội dung vào địa chỉ tệp kiểu dáng: tệp đổi thì trình duyệt tải bản mới, không dùng bản cũ còn lưu. */
fs.writeFileSync(idxOut, h3.replace(/href="(css\/[^"?]+\.css)"/g, (m, f) => 'href="' + f + '?v=' + crypto.createHash('sha1').update(fs.readFileSync(root + '/' + f, 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8) + '"'));
console.log(files.length, 'files', Math.round(before / 1024) + 'KB ->', Math.round(Buffer.byteLength(out) / 1024) + 'KB', name);

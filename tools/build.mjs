import { transformSync } from 'esbuild';
import fs from 'fs'; import crypto from 'crypto';
const [,, root, idxIn, idxOut] = process.argv;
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
fs.writeFileSync(root + '/' + name, out);
let first = true;
const h2 = html.replace(re, () => { if (first) { first = false; return '  <script src="' + name + '" defer></script>\n'; } return ''; });
let h3 = h2.replace(/[ \t]*<script src="js\/eduverse\.[^"]+" defer><\/script>\r?\n?/, '').replace('</head>', '  <script src="' + name + '" defer></script>\n</head>');
h3 = h3.replace(/(<link href="https:\/\/fonts\.googleapis\.com\/css2[^>]*?)rel="stylesheet"([^>]*>)/, '$1rel="stylesheet" media="print" onload="this.media=\'all\'"$2\n  <noscript><link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Gentium+Plus:ital,wght@0,400;0,700;1,400&family=Literata:ital,wght@0,400;0,600;1,400;1,500&display=swap" rel="stylesheet"></noscript>');
fs.writeFileSync(idxOut, h3);
console.log(files.length, 'files', Math.round(before / 1024) + 'KB ->', Math.round(Buffer.byteLength(out) / 1024) + 'KB', name);

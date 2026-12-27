/* Đóng gói bản đưa lên Cloudflare: chỉ chép những gì học sinh cần vào dist/.
   Không có db/, server/, tools/, tests/, docs/, bản cũ. Chạy: node tools/dong-goi.mjs */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), dich = path.join(goc, 'dist');
fs.rmSync(dich, { recursive: true, force: true }); fs.mkdirSync(path.join(dich, 'js'), { recursive: true });
const html = fs.readFileSync(path.join(goc, 'index.html'), 'utf8');
for (const f of new Set([...html.matchAll(/src="(js\/[^"]+)"/g)].map((m) => m[1]))) fs.copyFileSync(path.join(goc, f), path.join(dich, f));
for (const d of ['css', 'fonts', 'img', 'mo-phong']) if (fs.existsSync(path.join(goc, d))) fs.cpSync(path.join(goc, d), path.join(dich, d), { recursive: true });
/* Mô hình 3D: mỗi mô hình là một tệp HTML tự chứa (xem tools/mo-hinh-3d) */
fs.mkdirSync(path.join(dich, 'mo-hinh'), { recursive: true });
for (const f of fs.readdirSync(path.join(goc, 'mo-hinh')).filter((f) => f.endsWith('.html'))) fs.copyFileSync(path.join(goc, 'mo-hinh', f), path.join(dich, 'mo-hinh', f));
for (const f of ['index.html', 'sw.js', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', '_headers', '_routes.json']) fs.copyFileSync(path.join(goc, f), path.join(dich, f));
const dem = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? dem(path.join(d, e.name)) : 1), 0);
console.log('Đã đóng gói', dem(dich), 'tệp vào dist/');

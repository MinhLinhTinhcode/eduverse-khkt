/* Máy chủ THỬ trên máy tính, dữ liệu mẫu, mất khi tắt. Chạy: node tools/dong-goi.mjs && node tools/may-chu-thu.mjs 8790
   Dùng đúng mã server/ và đúng tiêu đề bảo mật trong _headers. Không dùng cho học sinh thật. */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { d1, taoEnv } from '../tests/_may-chu.mjs'; import { xuLi } from '../server/duong-goi.js'; import { root } from '../tests/_load.mjs';
/* LECH_GIO=<số giờ>: dời đồng hồ máy chủ thử, để thử ban ngày hoặc ban đêm. */
if (process.env.LECH_GIO) { const that = Date.now.bind(Date), l = Number(process.env.LECH_GIO) * 3600000; Date.now = () => that() + l; }
const cong = Number(process.argv[2] || 8790), dist = path.join(root, 'dist'), env = { ...taoEnv(d1()), MOI_TRUONG: 'thu' };
const LOAI = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
/* Tiêu đề theo đường dẫn (giống Cloudflare): khối /mo-hinh/* bỏ CSP chung bằng "! Tên" rồi đặt CSP riêng */
const khoi = []; { let cur = null; for (const l of fs.readFileSync(path.join(root, '_headers'), 'utf8').split('\n')) { if (/^\S/.test(l)) { cur = { mau: l.trim(), dong: [] }; khoi.push(cur); } else if (cur && l.trim()) cur.dong.push(l.trim()); } }
const rieng = (u) => { const h = {}; for (const k of khoi) { const m = k.mau.endsWith('*') ? u.startsWith(k.mau.slice(0, -1)) : u === k.mau; if (!m) continue; for (const d of k.dong) { if (d.startsWith('!')) { delete h[d.slice(1).trim()]; continue; } const i = d.indexOf(':'), n = d.slice(0, i).trim(); if (!/Strict-Transport/.test(n)) h[n] = d.slice(i + 1).trim(); } } return h; };
const chung = {}; { let on = false; for (const l of fs.readFileSync(path.join(root, '_headers'), 'utf8').split('\n')) { if (/^\S/.test(l)) on = l.trim() === '/*'; else if (on && l.trim()) { const i = l.indexOf(':'); if (!/Strict-Transport/.test(l)) chung[l.slice(0, i).trim()] = l.slice(i + 1).trim(); } } }
http.createServer(async (q, s) => {
  const u = new URL(q.url, 'http://localhost:' + cong);
  if (u.pathname.startsWith('/api/')) {
    const b = []; for await (const c of q) b.push(c);
    const r = await xuLi({ env, request: new Request(u, { method: q.method, headers: q.headers, body: /GET|HEAD/.test(q.method) ? undefined : Buffer.concat(b) }) });
    s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer())); return;
  }
  const f = path.join(dist, path.normalize(decodeURIComponent(u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname)));
  if (!f.startsWith(dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404, chung); s.end('404'); return; }
  s.writeHead(200, { ...rieng(f.slice(dist.length).replace(/\\/g, '/')), 'content-type': LOAI[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
}).listen(cong, () => console.log('Máy chủ thử: http://localhost:' + cong));

/* Linh vật cử động, nút nhóm câu gọn. Chạy: phục vụ thư mục ở cổng 8788 rồi node tests/e2e-linh-vat.mjs (URL=… ANH=thư mục ảnh) */
import { chromium } from 'playwright';
const U = process.env.URL || 'http://localhost:8788/', ANH = process.env.ANH; let n = 0, d = 0; const ok = (t, c, x = '') => { n++; if (c) d++; else console.log('LỖI', t, x); };
const b = await chromium.launch();
for (const [w, h] of [[360, 740], [1280, 900]]) for (const giam of [false, true]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: giam ? 'reduce' : 'no-preference', serviceWorkers: 'block' }), p = await c.newPage(), loi = []; p.on('pageerror', (e) => loi.push(e.message));
  await p.addInitScript(() => localStorage.setItem('sgk.role', 'hs'));
  for (const r of ['', 'giao-tiep/em', 'giao-tiep/thay']) {
    const t = w + (giam ? ' giảm chuyển động ' : ' ') + (r || 'trang đầu'); await p.goto(U + '?' + (r || 'dau') + '#/' + r); await p.waitForTimeout(1200);
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((x) => setTimeout(x, 150)); } }); await p.waitForTimeout(900);
    const s = await p.$$eval('main img.hv, main img.gd-lv', (L) => L.map((i) => [i.src, i.naturalWidth])); ok(t + ' có linh vật', s.length > 0); ok(t + (giam ? ' giữ ảnh tĩnh' : ' cử động'), s.every((x) => x[1] > 0 && /\/dong\//.test(x[0]) === !giam), JSON.stringify(s.slice(0, 3)));
    ok(t + ' không tràn ngang', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (r) { const k = await p.$$eval('.tk__grid--hinh .tk__c', (L) => L.map((a) => { const q = a.getBoundingClientRect(), e = a.querySelector('b'); return [Math.round(q.height), e.textContent, e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > q.right, parseFloat(getComputedStyle(e).fontSize)]; })); ok(t + ' nút 44–96 px, chữ từ 16 px, không tràn, tên ngắn', k.length >= 10 && k.every((x) => x[0] >= 44 && x[0] <= 96 && !x[2] && x[3] >= 16 && x[1].length <= 12), JSON.stringify(k)); }
    if (ANH && !giam) { await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: ANH + '/lv-' + w + '-' + (r.split('/')[1] || 'dau') + '.png', fullPage: !!r }); }
  }
  ok(w + ' không lỗi mã', !loi.length, loi.join()); await c.close();
}
await b.close(); console.log(d + '/' + n + ' đạt'); process.exit(d === n ? 0 : 1);

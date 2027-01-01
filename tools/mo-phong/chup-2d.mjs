/* Chụp hình 2D dự phòng (anh/0.webp … 4.webp) cho máy không chạy được 3D. Cần máy chủ thử đang chạy: node tools/mo-phong/chup-2d.mjs bai-30 bai-34 … rồi chạy lại npm run mo-phong */
import { chromium } from 'playwright'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const bai of process.argv.slice(2)) {
  const D = new URL('./' + bai + '/anh/', import.meta.url).pathname; fs.mkdirSync(D, { recursive: true });
  const p = await b.newPage({ viewport: { width: 1300, height: 760 }, reducedMotion: 'reduce' }); p.setDefaultTimeout(120000); await p.goto((process.env.URL || 'http://localhost:8790/') + 'mo-phong/' + bai + '/'); await p.waitForFunction(() => window.__d);
  await p.click('#snd', { timeout: 1500 }).catch(() => {}); await p.click('#begin'); await p.waitForSelector('.o[data-p]'); await p.click('#steps [data-s="3"]');
  await p.addStyleTag({ content: '.bk,.nhap,.top,#low,.bigl,#fx,#vong,.cham,#stage > div[data-v]{opacity:0!important}' });
  for (let k = 0; k < 5; k++) { await p.evaluate(([k, d]) => { if (d) __d.S.dup = k === 4 ? 1 : 0; __d.frame(d ? Math.min(3, k) : k, d && k === 4 ? 1 : 0); }, [k, bai === 'bai-42']); await p.waitForTimeout(2500); const h = await p.evaluate(() => { const s = document.querySelector('#stage').getBoundingClientRect(), d = document.querySelector('#dock').offsetHeight; return { x: s.x, y: s.y, width: s.width, height: s.height - d }; });
    await p.screenshot({ path: '/tmp/_2d.png', clip: h }); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', '/tmp/_2d.png', '-c:v', 'libwebp', '-quality', '72', D + k + '.webp']); }
  console.log(bai, fs.readdirSync(D).map((f) => (fs.statSync(D + f).size / 1024).toFixed(0)).join(' '), 'KB'); await p.close();
}
await b.close();

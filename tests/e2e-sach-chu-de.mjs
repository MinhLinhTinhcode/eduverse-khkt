/* Kiểm thử luồng sách: chủ đề → bài → đọc → luyện tập trong bài. Cần máy chủ thử ở http://localhost:8788. */
import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let pass = 0, fail = 0; const ok = (c, n, i) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i != null ? ' — ' + JSON.stringify(i) : '')); };
const errs = [];
for (const [W, H] of [[360, 780], [1280, 860]]) {
  const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/fonts\.g/, (r) => r.abort());
  await p.goto('http://localhost:8788/#/khtn-9'); await p.waitForTimeout(800);
  const tp = await p.locator('.tpc').count(), ls = await p.locator('.lsn, .lesson__link').count();
  ok(tp >= 5 && ls === 0, W + ': mở sách chỉ thấy danh sách chủ đề, chưa thấy bài', { tp, ls });
  const words = (await p.locator('main').innerText()).split(/\s+/).length;
  ok(words < 260, W + ': trang chủ đề ít chữ', words);
  await p.screenshot({ path: '/tmp/dev/shots/flow-' + W + '-topics.png' });
  await p.locator('.tpc').nth(1).click(); await p.waitForTimeout(400);
  ok(/#\/khtn-9\/chu-de-2$/.test(p.url()) && await p.locator('.lsn').count() >= 3, W + ': bấm chủ đề 2 mới hiện các bài của chủ đề', await p.locator('.lsn').count());
  await p.screenshot({ path: '/tmp/dev/shots/flow-' + W + '-lessons.png' });
  await p.locator('a.lsn').first().click(); await p.waitForTimeout(800);
  ok(/#\/khtn-9\/bai-2/.test(p.url()) && await p.locator('#book').count() === 1, W + ': bấm bài mở trang đọc', p.url());
  ok(await p.locator('.wtab', { hasText: 'Luyện tập' }).count() === 1 && await p.locator('.bar--reader a', { hasText: 'Luyện tập' }).count() === 0, W + ': luyện tập nằm trong bài (tab), không còn nút trùng trên thanh');
  for (let k = 0; k < 10; k++) { const t = await p.locator('#flip-next > span:first-child').innerText(); if (/Luyện tập/.test(t)) break; await p.locator('#flip-next').click(); await p.waitForTimeout(150); }
  ok(/Luyện tập/.test(await p.locator('#flip-next > span:first-child').innerText()), W + ': trang cuối, nút đổi thành "Luyện tập"');
  await p.locator('#flip-next').click(); await p.waitForTimeout(600);
  ok(/bai-2\/luyen-tap/.test(p.url()) && await p.locator('.wtab.is-active', { hasText: 'Luyện tập' }).count() === 1, W + ': đọc xong sang luyện tập của chính bài đó', p.url());
  const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(w[0] <= w[1], W + ': không tràn ngang', w);
  await p.close();
}
ok(errs.length === 0, 'Không lỗi trang', errs);
console.log(pass + ' đạt, ' + fail + ' lỗi'); await b.close();

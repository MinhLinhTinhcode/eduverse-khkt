/* Micro chấm độ chuẩn trong Luyện nói (bản 2.13). Giả lập nhận dạng giọng nói, không cần micro thật.
   Chạy: node tools/dong-goi.mjs && node tools/may-chu-thu.mjs 8790, rồi node tests/e2e-phat-am.mjs */
import { chromium } from 'playwright';
const B = process.env.URL || 'http://localhost:8790/';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let n = 0; const bad = []; const ok = (t, c, x = '') => { n++; if (!c) { bad.push(t); console.log('LỖI', t, x); } };
const errs = [];
for (const W of [360, 1280]) {
  const ctx = await b.newContext({ viewport: { width: W, height: 820 }, isMobile: W < 500, hasTouch: true });
  await ctx.addInitScript(() => { window.__h = ''; function SR() { const r = this; r.start = () => setTimeout(() => r.onresult && r.onresult({ results: [[{ transcript: window.__h }]] }), 40); r.stop = () => {}; } window.SpeechRecognition = SR; });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(B + '#/giao-tiep/em/xin-phep/cau/9'); await p.waitForTimeout(1200);
  ok(W + ': câu phóng to có nút Nói thử, chưa đồng ý thì nút tắt và có lời hỏi đồng ý', await p.locator('[data-sc-say]').count() === 1 && await p.locator('[data-sc-say]').isDisabled() && await p.locator('[data-sc-ok]').count() === 1);
  await p.locator('[data-sc-ok]').check(); await p.waitForTimeout(150);
  ok(W + ': đánh dấu đồng ý thì bật được nút', !(await p.locator('[data-sc-say]').isDisabled()));
  await p.evaluate(() => { window.__h = 'my eye'; });
  await p.locator('[data-sc-say]').click(); await p.waitForTimeout(300);
  ok(W + ': đang nghe có đếm ngược, chưa ra kết quả sớm', /Còn \d+ giây/.test(await p.locator('[data-sc-out]').innerText()) && await p.locator('.sc-v').count() === 0);
  await p.locator('[data-sc-stop]').click(); await p.waitForSelector('.sc-v', { timeout: 3000 });
  const t = await p.locator('[data-sc-out]').innerText();
  ok(W + ': nói sai nhiều → dưới 60% màu đỏ "Chưa chuẩn", có Đọc lại kèm cách đọc kiểu Việt', /Chưa chuẩn/.test(t) && await p.locator('.sc-v.is-red').count() === 1 && /Đọc lại/.test(t), t.slice(0, 120));
  ok(W + ': chưa đủ thì chưa tự đánh dấu đã thuộc', await p.locator('[data-ok]').getAttribute('aria-pressed') !== 'true');
  await p.evaluate(() => { window.__h = 'may I ask a question'; });
  await p.locator('[data-sc-say]').click(); await p.waitForSelector('.sc-v', { timeout: 4000 });
  ok(W + ': nói đúng → 100% Chuẩn (xanh), tự đánh dấu đã thuộc', /100%/.test(await p.locator('.sc-v').innerText()) && await p.locator('.sc-v.is-green').count() === 1 && await p.locator('[data-ok]').getAttribute('aria-pressed') === 'true');
  await p.reload(); await p.waitForTimeout(900);
  ok(W + ': đã đồng ý thì chỉ còn một dòng ngắn, bỏ dấu tích là tắt', await p.locator('.sc-okline').count() === 1 && !(await p.locator('[data-sc-say]').isDisabled()));
  await p.locator('.sc-okline input').uncheck(); await p.waitForTimeout(100);
  ok(W + ': tắt đồng ý thì nút Nói thử tắt, khoá lưu = 0', await p.locator('[data-sc-say]').isDisabled() && await p.evaluate(() => localStorage.getItem('sgk.asrConsent')) === '0');
  const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  ok(W + ': không tràn ngang', w[0] <= w[1], w);
  await p.screenshot({ path: '/tmp/anh-phat-am-' + W + '.png' });
  await ctx.close();
}
ok('Không lỗi trang', errs.length === 0, errs.slice(0, 2));
console.log(bad.length ? bad.length + ' lỗi / ' + n : n + '/' + n + ' đạt');
await b.close(); process.exit(bad.length ? 1 : 0);

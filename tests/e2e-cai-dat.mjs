/* Kiểm thử trang Cài đặt (Hồ sơ, Âm thanh, Giọng đọc, Giao diện) và bảng Xếp hạng chỉ còn XP. Cần máy chủ thử ở http://localhost:8788. */
import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let pass = 0, fail = 0; const ok = (c, n, i) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i != null ? ' — ' + JSON.stringify(i) : '')); };
const errs = [];
for (const [W, H] of [[360, 780], [1280, 860]]) {
  const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/fonts\.g/, (r) => r.abort());
  await p.goto('http://localhost:8788/#/cai-dat'); await p.waitForTimeout(800);
  ok(/Cài đặt/.test(await p.locator('h1').first().innerText()) && await p.locator('.stt__a').count() === 6, W + ': #/cai-dat có 6 tab Hồ sơ, Âm thanh, Giọng đọc, Giao diện, Ngoại tuyến, Dữ liệu', await p.$$eval('.stt__a', (a) => a.map((x) => x.textContent.trim())));
  await p.screenshot({ path: '/tmp/dev/shots/stg-' + W + '-hoso.png' });
  await p.goto('http://localhost:8788/#/tai-khoan'); await p.waitForTimeout(500);
  ok(await p.locator('.stt__a.is-on').innerText().then((t) => /Hồ sơ/.test(t)), W + ': #/tai-khoan cũ mở tab Hồ sơ trong Cài đặt');
  await p.goto('http://localhost:8788/#/cai-dat/am-thanh'); await p.waitForTimeout(500);
  await p.locator('input[value="bell"]').check(); await p.locator('[data-stg="vol"]').fill('40'); await p.locator('[data-stg="vol"]').dispatchEvent('change');
  await p.locator('[data-stg="sound"]').uncheck();
  ok(await p.evaluate(() => [localStorage.getItem('sgk.sfxkind'), localStorage.getItem('sgk.sfxvol'), localStorage.getItem('sgk.sound')].join('|')) === '"bell"|40|0', W + ': lưu kiểu âm thanh, âm lượng, tắt âm thanh', await p.evaluate(() => [localStorage.getItem('sgk.sfxkind'), localStorage.getItem('sgk.sfxvol'), localStorage.getItem('sgk.sound')]));
  await p.locator('[data-stg="sound"]').check();
  await p.screenshot({ path: '/tmp/dev/shots/stg-' + W + '-am.png' });
  await p.goto('http://localhost:8788/#/cai-dat/giong-doc'); await p.waitForTimeout(500);
  await p.locator('[data-stg="rate"]').fill('0.7'); 
  ok(await p.evaluate(() => localStorage.getItem('sgk.rateMul')) === '0.7' && /0,7×/.test(await p.locator('[data-stg-out="rate"]').innerText()), W + ': tốc độ đọc 0,7× được lưu');
  await p.locator('input[name="stg-acc"][value="en-US"]').check();
  ok(await p.evaluate(() => localStorage.getItem('sgk.accent')) === '"en-US"', W + ': đổi giọng Anh – Mỹ');
  ok(await p.locator('[data-stg="voice"] option').count() >= 1, W + ': có ô chọn giọng đọc trên máy', await p.locator('[data-stg="voice"] option').count());
  await p.screenshot({ path: '/tmp/dev/shots/stg-' + W + '-giong.png' });
  await p.goto('http://localhost:8788/#/cai-dat/giao-dien'); await p.waitForTimeout(500);
  await p.locator('input[name="stg-theme"][value="dark"]').check();
  ok(await p.evaluate(() => document.documentElement.getAttribute('data-theme')) === 'dark' && await p.evaluate(() => localStorage.getItem('eduverse_theme')) === 'dark', W + ': chọn chế độ tối');
  await p.screenshot({ path: '/tmp/dev/shots/stg-' + W + '-gd-dark.png' });
  await p.locator('input[name="stg-theme"][value="light"]').check();
  const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  ok(w[0] <= w[1], W + ': không tràn ngang', w);
  await p.goto('http://localhost:8788/#/xep-hang'); await p.waitForTimeout(500);
  ok(!(await p.locator('text=Yêu thích').isVisible().catch(() => false)) && !(await p.locator('text=Đóng góp').isVisible().catch(() => false)), W + ': Xếp hạng không còn Yêu thích, Đóng góp');
  await p.close();
}
ok(errs.length === 0, 'Không lỗi trang', errs);
console.log(pass + ' đạt, ' + fail + ' lỗi'); await b.close();

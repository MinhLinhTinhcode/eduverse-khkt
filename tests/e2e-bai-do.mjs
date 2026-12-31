/* Bài đo trước – sau trên trình duyệt (bản 2.13): không cần tài khoản, mỗi màn một câu, giáo viên dán mã ra bảng tiến bộ.
   Chạy: node tools/dong-goi.mjs && node tools/may-chu-thu.mjs 8790, rồi node tests/e2e-bai-do.mjs */
import { chromium } from 'playwright'; import fs from 'node:fs';
const B = process.env.URL || 'http://localhost:8790/';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let n = 0; const bad = []; const ok = (t, c, x = '') => { n++; if (!c) { bad.push(t); console.log('LỖI', t, x); } };
const errs = [], api = [];
const lam = async (p, phase, dung, code) => {
  await p.goto(B + '#/bai-do'); await p.waitForTimeout(700);
  if (phase === 'sau') await p.locator('[data-bd-ph="sau"]').click();
  await p.locator('[data-bd-cls]').fill('9a2');
  if (code) await p.locator('[data-bd-code]').fill(code);
  const ma = await p.locator('[data-bd-code]').inputValue();
  await p.locator('[data-bd-start]').click(); await p.waitForTimeout(250);
  const L = await p.evaluate(() => window.BaiDo.know().concat(window.BaiDo.terms()).map((q) => q.opts.findIndex((o) => o.ok)));
  for (let i = 0; i < L.length; i++) {
    if (i === 0) ok(phase + ': mỗi màn một câu, chưa chọn thì chưa đi tiếp được', await p.locator('.bd-q').count() === 1 && await p.locator('[data-bd-next]').isDisabled());
    const k = i < dung ? L[i] : (L[i] + 1) % 3;
    await p.locator('[data-bd-ans="' + k + '"]').click(); await p.locator('[data-bd-next]').click(); await p.waitForTimeout(60);
  }
  ok(phase + ': sang phần nói 30 giây có ghi âm trên máy và bảng chấm 4 tiêu chí', await p.locator('.bd-rb tbody tr').count() === 4 && /không gửi đi đâu/.test(await p.locator('main').innerText()));
  for (const r of ['tk', 'y', 'r', 'kh']) await p.locator('[data-bd-r="' + r + '"][value="' + (phase === 'sau' ? 2 : 1) + '"]').check();
  await p.locator('[data-bd-finish]').click(); await p.waitForTimeout(300);
  return { ma, out: await p.locator('[data-bd-out]').inputValue(), text: await p.locator('main').innerText() };
};
for (const W of [360, 1280]) {
  const ctx = await b.newContext({ viewport: { width: W, height: 820 }, isMobile: W < 500, hasTouch: true, acceptDownloads: true });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('request', (r) => { if (/\/api\//.test(r.url()) && !/\/api\/(ping|me)\b/.test(r.url())) api.push(r.url()); });
  await p.goto(B + '#/toi'); await p.waitForTimeout(800);
  ok(W + ': Tôi có lối vào Bài đo trước – sau', await p.locator('a[href="#/bai-do"]').count() === 1);
  await p.goto(B + '#/bai-do'); await p.waitForTimeout(600);
  ok(W + ': màn đầu không có ô ghi tên, có mã bí mật ngẫu nhiên', await p.locator('input').count() === 2 && /^[A-Z0-9]{5}$/.test(await p.locator('[data-bd-code]').inputValue()));
  const w0 = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(W + ': không tràn ngang', w0[0] <= w0[1], w0);
  const t = await lam(p, 'truoc', 3);
  ok(W + ': lần Trước 3/10 kiến thức, 0/8 thuật ngữ, nói 4/8, có mã DO1', /3\/10/.test(t.text) && /0\/8/.test(t.text) && /4\/8/.test(t.text) && /^DO1\./.test(t.out), t.text.slice(0, 160));
  await p.locator('[data-bd-new]').click(); await p.waitForTimeout(400);
  const s = await lam(p, 'sau', 18, t.ma);
  ok(W + ': lần Sau dùng lại mã bí mật, 10/10 và 8/8', /10\/10/.test(s.text) && /8\/8/.test(s.text));
  if (W === 360) await p.screenshot({ path: '/tmp/anh-bai-do-ket-qua.png' });
  await p.goto(B + '#/do-truoc-sau'); await p.waitForTimeout(500);
  await p.evaluate(() => localStorage.removeItem('sgk.prepostCodes')); await p.reload(); await p.waitForTimeout(500);
  await p.locator('[data-bd-paste]').fill(t.out + '\n' + s.out + '\n' + s.out + '\nDO1.hong'); await p.locator('[data-bd-add]').click(); await p.waitForTimeout(300);
  const msg = await p.locator('[data-bd-msg]').innerText(), row = await p.locator('.bd-cls').innerText();
  ok(W + ': giáo viên dán mã: bỏ mã trùng và mã hỏng', /Đã thêm 2 mã, 1 mã trùng bỏ qua, 1 mã không đọc được/.test(msg), msg);
  ok(W + ': bảng lớp 9A2: Trước → Sau và tiến bộ của em có đủ hai lần', /Lớp 9A2/.test(row) && /1 em đủ hai lần/.test(row) && /Kiến thức \/10: 3 → 10 \(\+7\)/.test(row) && /Thuật ngữ \/8: 0 → 8 \(\+8\)/.test(row), row.replace(/\n/g, ' | '));
  if (W === 360) await p.screenshot({ path: '/tmp/anh-bai-do-gv.png', fullPage: true });
  const dl = p.waitForEvent('download'); await p.locator('[data-bd-csv]').click(); const csv = fs.readFileSync(await (await dl).path(), 'utf8');
  ok(W + ': CSV ẩn danh 2 dòng', csv.trim().split('\n').length === 3 && !/tên/i.test(csv.split('\n')[0]));
  await ctx.close();
}
ok('Không gửi gì lên máy chủ', api.length === 0, api.slice(0, 3));
ok('Không lỗi trang', errs.length === 0, errs.slice(0, 2));
console.log(bad.length ? bad.length + ' lỗi / ' + n : n + '/' + n + ' đạt');
await b.close(); process.exit(bad.length ? 1 : 0);

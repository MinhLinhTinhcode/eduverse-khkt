/* Kiểm thử giao diện Giai đoạn 5 — Góc giáo viên một tay trên điện thoại (Playwright + Chrome). Cần máy chủ thử ở http://localhost:8788.
   Chạy: node tests/e2e-giai-doan-5.mjs */
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = process.env.BASE || 'http://localhost:8788/';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let pass = 0, fail = 0;
const ok = (c, name, info) => { (c ? pass++ : fail++); console.log((c ? 'PASS ' : 'FAIL ') + name + (info != null ? ' — ' + (typeof info === 'string' ? info : JSON.stringify(info)) : '')); };
const errs = [];
/* Ghi lại câu được đọc (thay bộ đọc thật để kiểm thử) và đặt vai Giáo viên. */
const init = () => {
  window.__said = [];
  try { localStorage.setItem('sgk.role', 'teacher'); } catch (e) { /* bỏ qua */ }
  if (window.speechSynthesis) window.speechSynthesis.speak = (u) => { window.__said.push([u.text, u.rate]); setTimeout(() => u.onend && u.onend(), 10); };
  window.print = () => { window.__printed = (window.__printed || 0) + 1; };
};
async function page(opts) {
  const ctx = await b.newContext(Object.assign({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true, acceptDownloads: true }, opts || {}));
  await ctx.addInitScript(init);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/fonts\.g/, (r) => r.abort());
  return { p, ctx };
}
const fits = async (p, label) => {
  const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  ok(w[0] <= w[1], label + ': 360 px không tràn ngang', w);
  const small = await p.evaluate(() => Array.from(document.querySelectorAll('main button, main select, main input[type="search"], main .nn-sit, .pres button')).filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => x.className || x.tagName));
  ok(small.length === 0, label + ': vùng chạm ≥ 44 px', small.slice(0, 4));
};

/* ---------- 1. Người chưa từng dùng: tìm và phát một câu trong 10 giây ---------- */
{
  const { p, ctx } = await page();
  await p.goto(BASE + '#/'); await p.waitForTimeout(700);
  await p.evaluate(() => { if (window.Roles) window.Roles.set('teacher'); });
  await p.goto(BASE + '#/'); await p.waitForTimeout(700);
  const cards = await p.$$eval('.tch__a b', (x) => x.map((e) => e.textContent));
  ok(JSON.stringify(cards.slice(0, 5)) === JSON.stringify(['Nói ngay', 'Thẻ tiết dạy', 'Trình chiếu', 'Giao bài', 'Minh chứng']), 'Góc giáo viên: mỗi việc một thẻ lớn (5 việc của Giai đoạn 5 đứng đầu)', cards);
  const t0 = Date.now();
  await p.locator('.tch__a', { hasText: 'Nói ngay' }).tap();                          /* chạm 1 */
  await p.locator('[data-nn-q]').fill('vang');                                         /* gõ tìm, không dấu */
  await p.waitForTimeout(300);
  await p.locator('.nn-c', { hasText: 'Who is absent today?' }).locator('button', { hasText: 'Nghe' }).first().tap();   /* chạm 2 */
  await p.waitForTimeout(200);
  const dt = (Date.now() - t0) / 1000, said = await p.evaluate(() => window.__said);
  ok(said.length && said[said.length - 1][0] === 'Who is absent today?' && dt < 10, 'Tìm "vang" (không dấu) và phát câu "Who is absent today?" trong ' + dt.toFixed(1) + ' giây', said);
  await p.locator('[data-nn-q]').fill('vắng'); await p.waitForTimeout(300);
  ok(await p.locator('.nn-c', { hasText: 'Who is absent today?' }).count() >= 1, 'Tìm có dấu cũng ra cùng câu');
  await p.locator('[data-nn-q]').fill(''); await p.locator('[data-nn-sit="thi-nghiem"]').tap();      /* chạm 1 */
  await p.locator('.nn-c').first().locator('button', { hasText: 'Chậm' }).tap();                     /* chạm 2 */
  await p.waitForTimeout(200);
  const s2 = await p.evaluate(() => window.__said.slice(-1)[0]);
  ok(s2 && Math.abs(s2[1] - 0.6) < 1e-6 && /safety glasses|chemicals|predict|Record/.test(s2[0]), 'Tình huống "Làm thí nghiệm" → nghe chậm trong 2 lần chạm', s2);
  ok(await p.locator('[data-nn-lv="A2"][aria-pressed="true"]').count() === 1 && (await p.locator('.nn-lv').allInnerTexts()).every((x) => x === 'A2'), 'Mặc định lọc A2');
  await p.locator('[data-nn-lv="B2"]').tap();
  ok((await p.locator('.nn-lv').allInnerTexts()).every((x) => x === 'B2') && await p.locator('.nn-c').count() >= 1, 'Lọc B2');
  await p.locator('[data-nn-lv="A2"]').tap(); await p.locator('[data-nn-sit=""]').tap();
  const fav0 = await p.locator('.nn-c').count();
  ok(fav0 >= 5 && /Câu hay dùng/.test(await p.locator('.nn-h').innerText()), 'Có mục Câu hay dùng (mặc định ' + fav0 + ' câu)');
  await p.locator('.nn-c').first().locator('[data-fav]').tap();
  await p.locator('[data-nn-sit="vao-lop"]').tap(); await p.locator('[data-nn-sit=""]').tap();
  ok(await p.locator('.nn-c').count() === fav0 - 1, 'Bỏ một câu khỏi Câu hay dùng (lưu trên máy)');
  ok(parseFloat(await p.evaluate(() => getComputedStyle(document.querySelector('.nn-en')).fontSize)) >= 22, 'Câu tiếng Anh cỡ lớn (≥ 22 px)', await p.evaluate(() => getComputedStyle(document.querySelector('.nn-en')).fontSize));
  await fits(p, 'Nói ngay');
  await p.screenshot({ path: '/tmp/dev/shots/gd5-noingay.png' });
  await ctx.close();
}

/* ---------- 2. Nói ngay chạy khi mất mạng ---------- */
{
  const { p, ctx } = await page();
  await p.goto(BASE + '#/giao-vien/noi-ngay'); await p.waitForTimeout(800);
  const sw = await p.evaluate(async () => { if (!navigator.serviceWorker) return 'no-sw'; await navigator.serviceWorker.ready; return 'ready'; });
  await p.reload(); await p.waitForTimeout(1500);
  await ctx.setOffline(true);
  await p.reload(); await p.waitForTimeout(1500);
  const n = await p.locator('.nn-c').count();
  await p.locator('.nn-c').first().locator('.btn--primary').click().catch(() => {}); await p.waitForTimeout(300);
  const said = await p.evaluate(() => (window.__said || []).length);
  ok(sw === 'ready' && n >= 5 && said >= 1, 'Mất mạng: Nói ngay vẫn mở và phát câu (service worker ' + sw + ')', { n, said });
  await ctx.close();
}

/* ---------- 3. Thẻ tiết dạy: M1, M2, thẻ cặp đôi, in A4, xuất Word ---------- */
{
  const { p, ctx } = await page();
  await p.goto(BASE + '#/giao-vien/the-tiet'); await p.waitForTimeout(800);
  await p.locator('select[data-tt="subj"]').selectOption('khtn-9'); await p.waitForTimeout(400);
  await p.locator('select[data-tt="key"]').selectOption('khtn9-bai11'); await p.waitForTimeout(200);
  const T = p.locator('[data-tc]');
  const nTerms = await T.locator('.tc-t').first().locator('tbody tr').count();
  const sec = await T.evaluate((e) => Array.from(e.querySelectorAll('h3')).map((h) => [h.textContent, (h.nextElementSibling && h.nextElementSibling.querySelectorAll('li, tbody tr').length) || 0]));
  ok(nTerms >= 6 && nTerms <= 8, 'M1: 6–8 từ khoá', nTerms);
  ok(sec.some((s) => /Mục tiêu/.test(s[0]) && s[1] >= 1) && sec.some((s) => /5 câu lệnh/.test(s[0]) && s[1] === 5) && sec.some((s) => /3 câu hỏi/.test(s[0]) && s[1] === 3) && sec.some((s) => /Khung câu/.test(s[0]) && s[1] >= 3), 'M1: mục tiêu, 5 câu lệnh, 3 câu hỏi, khung câu', sec);
  ok(!(await T.innerText()).includes('Tiến trình hoạt động'), 'M1 không có bảng hoạt động');
  ok(await T.locator('.tc-pair').count() === 2 && /đổi vai sau 2 phút/.test(await T.innerText()), 'Thẻ hỏi – đáp cặp đôi bản A và B, đổi vai sau 2 phút');
  await p.locator('[data-tt-mode="M2"]').tap();
  const m2 = await T.evaluate((e) => { const h = Array.from(e.querySelectorAll('h3')).find((x) => /Tiến trình/.test(x.textContent)); const t = h && h.nextElementSibling; return t ? [t.querySelectorAll('thead th').length, t.querySelectorAll('tbody tr').length, t.querySelector('thead').textContent] : null; });
  ok(m2 && m2[0] === 3 && m2[1] >= 3 && /Hoạt động và thời gian/.test(m2[2]) && /Cách tổ chức/.test(m2[2]) && /Minh chứng/.test(m2[2]), 'M2: thêm bảng 3 cột hoạt động – tổ chức – minh chứng', m2);
  await p.locator('[data-tt-print]').tap();
  ok(await p.evaluate(() => window.__printed) === 1, 'Nút In A4 mở hộp in');
  const dl = p.waitForEvent('download'); await p.locator('[data-tt-word]').tap(); const d = await dl;
  const doc = fs.readFileSync(await d.path(), 'utf8');
  ok(/\.doc$/.test(d.suggestedFilename()) && /Bài 11/.test(doc) && /urn:schemas-microsoft-com:office:word/.test(doc) && /Tiến trình hoạt động/.test(doc), 'Xuất Word (.doc mở được bằng Word)', d.suggestedFilename());
  await p.locator('select[data-tt="subj"]').selectOption('lop-9'); await p.waitForTimeout(400);
  ok(await p.locator('[data-tc] .tc-t').first().locator('tbody tr').count() >= 3, 'Bài Tin học (không có thí nghiệm) vẫn có từ khoá lấy từ bảng thuật ngữ của bài');
  await fits(p, 'Thẻ tiết dạy');
  await p.screenshot({ path: '/tmp/dev/shots/gd5-thetiet.png', fullPage: true });
  await ctx.close();
}

/* ---------- 4. Trình chiếu: toàn màn hình, ẩn đáp án, đổi bậc ---------- */
{
  const { p, ctx } = await page({ viewport: { width: 1280, height: 800 }, hasTouch: false, isMobile: false });
  await p.goto(BASE + '#/giao-vien/trinh-chieu'); await p.waitForTimeout(700);
  await p.locator('[data-show="inq-ohm"]').click(); await p.waitForTimeout(500);
  const P = p.locator('.pres');
  ok(await P.count() === 1 && await P.locator('[data-ilab="inq-ohm"]').count() === 1, 'Mở thí nghiệm định luật Ohm trên lớp phủ toàn màn hình');
  ok(await P.locator('[data-act="lvl"]').count() === 4, 'Đổi được bậc song ngữ khi chiếu');
  await P.locator('[data-act="lvl"][data-n="3"]').click();
  await P.locator('.ilab-opt').first().click(); await P.locator('[data-act="gowords"]').click(); await P.locator('[data-act="go2"]').click();
  for (const v of [2, 4, 6]) { await P.locator('input.ilab-num[data-k="U"]').fill(String(v)); await P.locator('input.ilab-num[data-k="U"]').press('Tab'); await P.locator('[data-act="rec"]').click(); }
  await P.locator('[data-act="go3"]').click();
  await P.locator('input[name="inq-ohm-law"][value="more"]').evaluate((e) => e.click());
  const hidden = await P.innerText();
  ok(!/I = U \/ R/.test(hidden) && !(await P.locator('.ilab-opt.is-right').count()) && await P.locator('[data-act="reveal"]').count() === 1, 'Lớp chọn xong: đáp án và công thức vẫn ẩn, có nút Hiện đáp án');
  await P.locator('[data-act="reveal"]').click();
  ok(/I = U \/ R/.test(await P.innerText()) && await P.locator('.ilab-opt.is-right').count() === 1, 'Bấm Hiện đáp án: hiện công thức và đáp án đúng');
  const stu = await p.evaluate(() => { const s = window.LabKit; return s && s.instances['inq-ohm'] ? s.instances['inq-ohm'].getObservations().rows.length : 0; });
  ok(stu === 0, 'Số liệu trình chiếu không lẫn vào bài của học sinh trên cùng máy');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(await p.locator('.pres').count() === 0, 'Phím Esc đóng trình chiếu');
  await p.screenshot({ path: '/tmp/dev/shots/gd5-trinhchieu.png' });
  await ctx.close();
}

/* ---------- 5. Giao bài: chọn môn trước, không trộn bài các môn ---------- */
{
  const { p, ctx } = await page();
  await p.goto(BASE + '#/giao-vien/giao-bai'); await p.waitForTimeout(900);
  const subj = p.locator('select[data-asg-subj]');
  ok(await subj.count() === 1, 'Giao bài có ô chọn Môn đứng trước ô chọn Bài');
  const groups = await p.locator('select[data-asg-lesson] optgroup').count();
  ok(groups === 1, 'Danh sách bài chỉ của một môn', groups);
  const opts = await subj.locator('option').allInnerTexts();
  if (opts.length > 1) {
    const before = await p.locator('select[data-asg-lesson] optgroup').getAttribute('label');
    await subj.selectOption({ index: 1 }); await p.waitForTimeout(300);
    const after = await p.locator('select[data-asg-lesson] optgroup').getAttribute('label');
    ok(before !== after && await p.locator('select[data-asg-lesson] optgroup').count() === 1, 'Đổi môn thì danh sách bài đổi theo', [before, after]);
  }
  ok(!(await p.locator('.ai, [data-ai-key]').count()), 'Không còn ô dán khoá API trợ lí AI trên trình duyệt');
  await ctx.close();
}

/* ---------- 6. Minh chứng: chỉ tính tiết đã xác nhận, không tên học sinh ---------- */
{
  const { p, ctx } = await page();
  await p.goto(BASE + '#/giao-vien/minh-chung'); await p.waitForTimeout(700);
  await p.evaluate(() => localStorage.removeItem('sgk.tlog')); await p.reload(); await p.waitForTimeout(700);
  ok(await p.locator('[data-mc-tab]').count() === 3 && await p.locator('[data-mc-form]').count() === 0, 'Minh chứng chia 3 tab, mỗi lúc một việc (mở ra là Tổng hợp)');
  await p.locator('[data-mc-tab="ghi"]').tap();
  const F = p.locator('[data-mc-form]');
  await F.locator('input[name="cls"]').fill('9a');
  await F.locator('input[name="cls"]').press('Enter'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('sgk.tlog') || '[]').length) === 0, 'Chưa đánh dấu xác nhận thì không lưu tiết');
  await F.locator('input[name="ok"]').check(); await F.locator('input[name="labs"]').fill('1'); await F.locator('input[name="prod"]').fill('12');
  await F.locator('input[name="cls"]').press('Enter'); await p.waitForTimeout(400);
  await p.locator('[data-mc-tab="ghi"]').tap();
  const F2 = p.locator('[data-mc-form]');
  await F2.locator('input[name="cls"]').fill('9A'); await F2.locator('input[name="ok"]').check(); await F2.locator('input[value="M2"]').check();
  await F2.locator('input[name="cls"]').press('Enter'); await p.waitForTimeout(400);
  const row = await p.locator('.mc-row').first().innerText();
  ok(/9A/.test(row) && /2\/35/.test(row) && /1 thí nghiệm/.test(row) && /12 sản phẩm/.test(row), 'Bảng: lớp 9A, môn, 2/35 tiết, 1 thí nghiệm, 12 sản phẩm', row.replace(/\s+/g, ' '));
  await p.locator('[data-mc-tab="ghi"]').tap();
  const names = await p.locator('[data-mc-form] input, [data-mc-form] select').evaluateAll((xs) => xs.map((x) => x.name));
  await fits(p, 'Minh chứng – Ghi tiết');
  await p.locator('[data-mc-tab="tong-hop"]').tap();
  ok(!names.some((n) => /ten|name|hoc.?sinh|student|diem|score/i.test(n)), 'Biểu mẫu không có ô tên hay điểm học sinh', names);
  ok(/Tiêu chí 2\.1, 2\.2/.test(await p.innerText('main')) && /35/.test(await p.innerText('main')), 'Ghi rõ mốc 35 tiết/năm và tiêu chí Thông tư 94');
  const dl = p.waitForEvent('download'); await p.locator('[data-mc-csv]').tap(); const d = await dl;
  const csv = fs.readFileSync(await d.path(), 'utf8');
  ok(/Ngày,Lớp,Môn,Bài,Mức dạy/.test(csv) && csv.trim().split('\n').length === 3, 'Xuất CSV minh chứng');
  await fits(p, 'Minh chứng');
  await p.locator('[data-mc-tab="shcm"]').tap();
  ok(await p.locator('.nn-list .nn-c').count() >= 8, 'Tab Sinh hoạt tổ: câu mẫu tiếng Anh, có nút nghe');
  await p.screenshot({ path: '/tmp/dev/shots/gd5-minhchung.png', fullPage: true });
  await ctx.close();
}
ok(errs.length === 0, 'Không lỗi trang', errs.slice(0, 3));
console.log(pass + ' đạt, ' + fail + ' lỗi');
await b.close();
process.exit(fail ? 1 : 0);

/* Kiểm thử giao diện Giai đoạn 6 — soạn bài không cần lập trình, bài mẫu chạy khi mất mạng, bài đo trước–sau, chỉ số, bản mới.
   Cần máy chủ thử ở http://localhost:8788. Chạy: node tests/e2e-giai-doan-6.mjs */
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = process.env.BASE || 'http://localhost:8788/';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let pass = 0, fail = 0;
const ok = (c, name, info) => { (c ? pass++ : fail++); console.log((c ? 'PASS ' : 'FAIL ') + name + (info != null ? ' — ' + (typeof info === 'string' ? info : JSON.stringify(info)) : '')); };
const errs = [];
async function page(role, vp, extra) {
  const ctx = await b.newContext(Object.assign({ viewport: vp || { width: 360, height: 780 }, hasTouch: true, isMobile: !vp || vp.width < 500, acceptDownloads: true }, extra || {}));
  await ctx.addInitScript((r) => { try { if (!sessionStorage.getItem('__init')) { localStorage.setItem('sgk.role', r); sessionStorage.setItem('__init', '1'); } } catch (e) { /* bỏ qua */ } }, role || 'student');
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/fonts\.g/, (r) => r.abort());
  return { p, ctx };
}
const fits = async (p, label) => {
  const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(w[0] <= w[1], label + ': 360 px không tràn ngang', w);
  const small = await p.evaluate(() => Array.from(document.querySelectorAll('main button, main a.btn, main select, main input:not([type="checkbox"]):not([type="radio"]):not([type="file"])')).filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => x.className || x.tagName));
  ok(small.length === 0, label + ': vùng chạm ≥ 44 px', small.slice(0, 4));
};

/* ---------- 1. Giáo viên không biết lập trình thêm được một bài ---------- */
{
  const { p, ctx } = await page('teacher');
  await p.goto(BASE + '#/'); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.removeItem('sgk.authoredDraft'); localStorage.removeItem('sgk.authored'); });
  await p.locator('.tch__a', { hasText: 'Soạn bài' }).tap(); await p.waitForTimeout(400);
  ok(await p.locator('.ed-steps button').count() === 6 && await p.locator('.ed-row').count() === 0, 'Soạn bài: 6 bước, màn đầu chỉ có thông tin bài');
  await p.locator('select[data-ed="grade"]').selectOption('7');
  await p.locator('[data-ed="lesson.vi"]').fill('Âm thanh và dao động');
  await p.locator('[data-ed="lesson.en"]').fill('Sound and vibration');
  await fits(p, 'Soạn bài – thông tin');
  await p.locator('.ln-nav .btn--primary').tap();
  await p.locator('[data-ed-lines="objectives.vi"]').fill('Nêu được âm thanh do vật dao động phát ra.');
  await p.locator('[data-ed-lines="objectives.en"]').fill('Explain that sound comes from vibrating objects.');
  await p.locator('.ln-nav .btn--primary').tap();
  const T = [['sound', '/saʊnd/', 'âm thanh', 'We hear sound from the drum.'], ['vibration', '/vaɪˈbreɪʃn/', 'dao động', 'The vibration of the string makes sound.'], ['frequency', '/ˈfriːkwənsi/', 'tần số', 'The frequency is high for a high note.'], ['loudness', '/ˈlaʊdnəs/', 'độ to', 'Hit the drum harder to increase loudness.'], ['source', '/sɔːs/', 'nguồn âm', 'A guitar string is a source of sound.'], ['echo', '/ˈekəʊ/', 'tiếng vang', 'We heard an echo in the big hall.']];
  for (let i = 0; i < 6; i++) for (const [k, j] of [['en', 0], ['ipa', 1], ['vi', 2], ['example', 3]]) await p.locator('[data-ed="terms.' + i + '.' + k + '"]').fill(T[i][j]);
  await p.locator('.ln-nav .btn--primary').tap();
  for (let i = 0; i < 2; i++) {
    await p.locator('[data-ed="steps.' + i + '.title.vi"]').fill('Phần ' + (i + 1)); await p.locator('[data-ed="steps.' + i + '.title.en"]').fill('Part ' + (i + 1));
    await p.locator('[data-ed="steps.' + i + '.text.vi"]').fill('Khi vật dao động, vật phát ra âm thanh.'); await p.locator('[data-ed="steps.' + i + '.text.en"]').fill('A vibrating object makes sound.');
  }
  await p.locator('.ln-nav .btn--primary').tap();
  for (let i = 0; i < 2; i++) {
    await p.locator('[data-ed="quiz.content.' + i + '.q.vi"]').fill('Âm thanh do đâu mà có? (' + (i + 1) + ')');
    await p.locator('[data-ed="quiz.content.' + i + '.q.en"]').fill('Where does sound come from?');
    for (let k = 0; k < 3; k++) await p.locator('[data-ed="quiz.content.' + i + '.options.' + k + '.vi"]').fill(['Vật dao động', 'Ánh sáng', 'Nhiệt độ'][k]);
    await p.locator('select[data-ed="quiz.content.' + i + '.answer"]').selectOption('0');
  }
  await p.locator('.ln-nav .btn--primary').tap(); await p.waitForTimeout(200);
  const chk = await p.locator('.ed-chk h3').innerText();
  ok(/Không còn lỗi/.test(chk), 'Bước cuối: công cụ kiểm tra báo không còn lỗi', chk);
  const dl = p.waitForEvent('download'); await p.locator('[data-ed-json]').tap(); const d = await dl;
  const J = JSON.parse(fs.readFileSync(await d.path(), 'utf8'));
  ok(J.id === 'khtn7-am-thanh-va-dao-dong' && J.grade === 7 && J.terms.length === 6 && J.reviewStatus === 'draft', 'Tải tệp .json đúng mẫu (mã bài tự tạo, chờ duyệt)', J.id);
  await p.locator('[data-ed-save]').tap(); await p.waitForTimeout(1000);
  ok(/#\/khtn-7\/khtn7-am-thanh-va-dao-dong/.test(p.url()) && /Âm thanh và dao động/i.test(await p.locator('.book').innerText()), 'Bấm Lưu: bài mở ngay trong sách lớp 7', p.url());
  await p.goto(BASE + '#/khtn-7'); await p.waitForTimeout(600);
  ok(/Bài giáo viên soạn/.test(await p.locator('main').innerText()), 'Sách KHTN 7 có chủ đề "Bài giáo viên soạn"');
  await p.locator('.tpc', { hasText: 'Bài giáo viên soạn' }).tap(); await p.waitForTimeout(300);
  ok(await p.locator('.lsn', { hasText: 'Âm thanh và dao động (chờ duyệt)' }).count() === 1, 'Bài mới ghi rõ "chờ duyệt"');
  await p.evaluate(() => window.Roles.set('student')); await p.goto(BASE + '#/khtn-7'); await p.waitForTimeout(600);
  ok(!/Âm thanh và dao động/.test(await p.locator('main').innerText()), 'Vai Học sinh: bài chưa duyệt không hiện');
  await ctx.close();
}

/* ---------- 2. Ba bài mẫu lớp 6, 7, 8 chạy được sau khi ngắt mạng ---------- */
{
  const { p, ctx } = await page('teacher', { width: 1280, height: 860 });
  await p.goto(BASE + '#/cai-dat/ngoai-tuyen'); await p.waitForTimeout(800);
  await p.evaluate(async () => { await navigator.serviceWorker.ready; });
  await p.reload(); await p.waitForTimeout(1500);
  ok(/Đã bật/.test(await p.locator('[data-off]').innerText()), 'Cài đặt → Ngoại tuyến: báo đã bật dùng khi mất mạng');
  await p.locator('[data-off-get="authored"]').click(); await p.waitForTimeout(1500);
  const sz = await p.locator('[data-off-size="authored"]').innerText();
  ok(/Đã có trên máy · \d+ KB/.test(sz), 'Tải trước bài giáo viên soạn, hiện dung lượng', sz);
  ok(/Đã có trên máy/.test(await p.locator('[data-off-size="core"]').innerText()) && /\d/.test(await p.locator('[data-off-quota]').innerText()), 'Hiện dung lượng sách lớp 9 và bộ nhớ đã dùng', await p.locator('[data-off-size="core"]').innerText());
  await ctx.setOffline(true);
  for (const [g, id, title] of [['khtn-6', 'khtn6-mau-do-chieu-dai', 'Đo chiều dài'], ['khtn-7', 'khtn7-mau-toc-do', 'Tốc độ chuyển động'], ['khtn-8', 'khtn8-mau-khoi-luong-rieng', 'Khối lượng riêng']]) {
    await p.goto(BASE + '#/' + g + '/' + id); await p.reload(); await p.waitForTimeout(1500);
    const txt = await p.locator('.book').innerText().catch(() => '');
    ok(new RegExp(title, 'i').test(txt) && /Mục tiêu/.test(txt), 'Mất mạng: mở được bài mẫu "' + title + '"');
  }
  await p.locator('#flip-next').click(); await p.waitForTimeout(300);
  await p.locator('.q .opt').first().click(); await p.waitForTimeout(200);
  ok(await p.locator('.q__why:not([hidden])').count() >= 1, 'Mất mạng: làm được câu hỏi trong bài mẫu');
  await ctx.setOffline(false);
  await ctx.close();
}

/* ---------- 3. Báo khi có bản mới, không mất tiến độ ---------- */
{
  const { p, ctx } = await page('student', { width: 1280, height: 860 }, { serviceWorkers: 'block' });
  await p.goto(BASE + '#/'); await p.waitForTimeout(600);
  await p.evaluate(() => localStorage.setItem('sgk.labRows', '7'));
  await p.route(/\/\?v=\d+$/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<script src="js/eduverse.0000000000.js" defer></script>' }));
  const res = await p.evaluate(() => window.Offline.checkUpdate(true));
  ok(res === 'new' && await p.locator('#upd-bar').count() === 1 && /Tiến độ của em vẫn giữ nguyên/.test(await p.locator('#upd-bar').innerText()), 'Có bản mới: hiện thanh báo, nói rõ tiến độ vẫn giữ');
  await p.unroute(/\/\?v=\d+$/);
  await p.locator('[data-upd-go]').click(); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => localStorage.getItem('sgk.labRows')) === '7', 'Tải lại bản mới: tiến độ trên máy còn nguyên');
  await ctx.close();
}

/* ---------- 4. Năm chỉ số trên máy, chỉ tạo mã gửi khi đồng ý ---------- */
{
  const { p, ctx } = await page('student');
  await p.goto(BASE + '#/cai-dat/du-lieu'); await p.waitForTimeout(700);
  const items = await p.locator('.off-m li').allInnerTexts();
  ok(items.length === 5 && /Bài đã hoàn thành/.test(items[0]) && /Thí nghiệm/.test(items[1]) && /lần đo/.test(items[2]) && /Bậc/.test(items[3]) && /nói hoặc viết/.test(items[4]), 'Hiện 5 chỉ số: bài, thí nghiệm, số lần đo, bậc song ngữ, tỉ lệ có sản phẩm nói/viết', items);
  ok(await p.locator('[data-share-make]').count() === 0, 'Chưa đồng ý thì không có nút tạo mã gửi');
  let sent = 0; p.on('request', (r) => { if (/\/api\//.test(r.url())) sent++; });
  await p.locator('[data-share-ok]').check(); await p.waitForTimeout(300);
  await p.locator('[data-share-cls]').fill('9A'); await p.locator('[data-share-make]').tap();
  const code = await p.locator('[data-share-out]').inputValue();
  ok(/^CS1\./.test(code) && sent === 0, 'Đồng ý xong: tạo mã CS1 để em tự gửi thầy cô, app không tự gửi đi', code.slice(0, 12));
  await fits(p, 'Dữ liệu học tập');
  await ctx.close();
}

/* ---------- 5. Bài đo trước – sau: ẩn danh, mỗi màn một câu; giáo viên tổng hợp ---------- */
{
  const { p, ctx } = await page('student');
  const outs = []; let secret = '';
  for (const [phase, picks] of [['truoc', 0], ['sau', 1]]) {
    await p.goto(BASE + '#/bai-do'); await p.waitForTimeout(600);
    if (phase === 'sau') { await p.locator('[data-pp-new]').tap(); await p.waitForTimeout(200); await p.locator('label.stg__chip', { hasText: 'Sau khi học' }).tap(); await p.locator('[data-pp-code]').fill(secret); }
    else secret = await p.locator('[data-pp-code]').inputValue();
    await p.locator('[data-pp-cls]').fill('9a');
    ok(!(await p.locator('input[name*="ten"], input[placeholder*="tên"]').count()), 'Bài đo ' + phase + ': không có ô ghi tên');
    await p.locator('[data-pp-start]').tap(); await p.waitForTimeout(200);
    for (let i = 0; i < 20; i++) {
      if (i === 0) ok(await p.locator('.pp-o').count() >= 3 && await p.locator('.ln-q, .pp-q, h2').count() <= 2, 'Mỗi màn hình một câu hỏi');
      const right = await p.evaluate((i) => window.PrePost.KNOW.concat(window.PrePost.terms())[i][2], i);
      const pick = picks ? right : (right + 1) % 3;
      await p.locator('[data-pp-ans="' + pick + '"]').tap(); await p.locator('[data-pp-go="1"]').tap(); await p.waitForTimeout(40);
    }
    for (const r of ['tk', 'y', 'r', 'kh']) await p.locator('input[data-pp-r="' + r + '"][value="' + (picks ? 2 : 1) + '"]').check();
    await p.locator('[data-pp-finish]').tap(); await p.waitForTimeout(200);
    outs.push(await p.locator('[data-pp-out]').inputValue());
  }
  ok(outs.every((c) => /^DO1\./.test(c)), 'Kết quả là mã DO1 (không có tên)');
  await fits(p, 'Bài đo');
  await ctx.close();
  const t = await page('teacher');
  await t.p.goto(BASE + '#/giao-vien/do-truoc-sau'); await t.p.waitForTimeout(600);
  await t.p.evaluate(() => localStorage.removeItem('sgk.prepostCodes')); await t.p.reload(); await t.p.waitForTimeout(600);
  await t.p.locator('[data-pp-paste]').fill(outs.join('\n') + '\nDO1.hong'); await t.p.locator('[data-pp-addcodes]').tap(); await t.p.waitForTimeout(400);
  const row = await t.p.locator('.mc-row').first().innerText();
  ok(/9A/.test(row) && /Kiến thức \/10: 0 → 10 \(\+10\.0\)/.test(row) && /Nói \/8: 4 → 8 \(\+4\.0\)/.test(row), 'Giáo viên dán mã: bảng Trước → Sau theo lớp, có mức thay đổi', row.replace(/\s+/g, ' '));
  ok(/1 mã không đọc được/.test(await t.p.locator('[data-pp-tmsg]').innerText()), 'Mã hỏng bị bỏ và được báo');
  const dl = t.p.waitForEvent('download'); await t.p.locator('[data-pp-csv]').tap(); const d = await dl;
  const csv = fs.readFileSync(await d.path(), 'utf8');
  ok(/^\uFEFFMã ẩn danh,Lớp,Lần đo/.test(csv) && csv.trim().split('\n').length === 3, 'Xuất CSV ẩn danh');
  await t.ctx.close();
}
ok(errs.length === 0, 'Không lỗi trang', errs.slice(0, 3));
console.log(pass + ' đạt, ' + fail + ' lỗi');
await b.close();
process.exit(fail ? 1 : 0);

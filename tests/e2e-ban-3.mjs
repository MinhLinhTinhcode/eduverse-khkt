/* Kiểm thử bản 3.0 (gộp tính năng hay của bản remix 2.0): thanh 4 mục, Thí nghiệm, Tôi, Luyện nói có micro, Bài 11 đi kèm SGK.
   Cần máy chủ thử ở http://localhost:8788. Chạy: node tests/e2e-ban-3.mjs */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8788/';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let pass = 0, fail = 0;
const ok = (c, name, info) => { (c ? pass++ : fail++); console.log((c ? 'PASS ' : 'FAIL ') + name + (info != null ? ' — ' + (typeof info === 'string' ? info : JSON.stringify(info)) : '')); };
const errs = [], ext = [];
async function page(role, vp, init) {
  const ctx = await b.newContext({ viewport: vp || { width: 360, height: 780 }, hasTouch: true, isMobile: !vp || vp.width < 500 });
  await ctx.addInitScript((r) => { try { if (!sessionStorage.getItem('__i')) { localStorage.setItem('sgk.role', r); localStorage.setItem('sgk.grade', '9'); localStorage.setItem('sgk.gradeAsk', '1'); sessionStorage.setItem('__i', '1'); } } catch (e) { /* bỏ qua */ } }, role || 'student');
  if (init) await ctx.addInitScript(init);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  p.on('request', (r) => { if (!/^http:\/\/localhost/.test(r.url()) && !/^(data|blob):/.test(r.url())) ext.push(r.url()); });
  return { p, ctx };
}
const fits = async (p, label) => {
  const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(w[0] <= w[1], label + ': không tràn ngang', w);
  const small = await p.evaluate(() => Array.from(document.querySelectorAll('main a.btn, main button.btn, .tn-chips a, .me-row, .tk__c, .cn__to, .nz__b')).filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => x.className));
  ok(small.length === 0, label + ': vùng chạm ≥ 44 px', small.slice(0, 3));
};

/* ---------- 1. Thanh dưới 4 mục, Thí nghiệm, Tôi ---------- */
{
  const { p, ctx } = await page('student');
  await p.goto(BASE + '#/'); await p.waitForTimeout(900);
  const tabs = await p.locator('.tabbar__a').allInnerTexts();
  ok(tabs.map((t) => t.replace(/\s+/g, ' ').replace(/^\S+ /, '')).join(',') === 'Học,Thí nghiệm,Luyện nói,Tôi', 'Thanh dưới đúng 4 mục: Học, Thí nghiệm, Luyện nói, Tôi', tabs);
  ok(await p.locator('.hero3 img.hero3__fish').count() === 1 && await p.evaluate(() => { const i = document.querySelector('.hero3__fish'); return i.complete && i.naturalWidth > 0; }), 'Trang chủ: lời chào có linh vật cá heo 3D, ảnh tải được');
  ok(await p.evaluate(() => getComputedStyle(document.body).fontFamily.startsWith('Nunito')) && await p.evaluate(async () => { await document.fonts.ready; return document.fonts.check('16px Nunito', 'Tiếng Việt'); }), 'Phông Nunito đặt sẵn trong app');
  await p.locator('.tabbar__a', { hasText: 'Thí nghiệm' }).tap(); await p.waitForTimeout(600);
  const n = await p.locator('.tn-lab').count();
  ok(/#\/thi-nghiem$/.test(p.url()) && n >= 8 && /inq-ohm/.test(await p.locator('.tn-lab').first().getAttribute('href')), 'Thí nghiệm: "Nên thử trước" mở đầu bằng thí nghiệm 6 bước', n);
  await fits(p, 'Thí nghiệm');
  await p.locator('.tn-chips a', { hasText: 'Sinh học' }).tap(); await p.waitForTimeout(400);
  const sinh = await p.locator('.tn-lab small').allInnerTexts();
  ok(sinh.length >= 3 && sinh.every((t) => /KHTN 9, bài (3[6-9]|4\d|5[01]|ÔT|TC)$/.test(t)), 'Lọc theo chủ đề Sinh học: chỉ thí nghiệm phần Sinh học (bài 36–51)', sinh.slice(0, 3));
  await p.goto(BASE + '#/thi-nghiem/inq-ohm'); await p.waitForTimeout(900);
  ok(await p.locator('[data-ilab="inq-ohm"] .ilab-opt').count() >= 2 && await p.locator('.tn-one__f a').count() === 1, 'Mở một thí nghiệm: dựng ngay, có nút về bài học');
  await p.locator('.tabbar__a', { hasText: 'Tôi' }).tap(); await p.waitForTimeout(500);
  const me = await p.locator('main').innerText();
  ok(/Em đã học/.test(me) && /Xếp hạng/.test(me) && /Cửa hàng/.test(me) && /Cài đặt/.test(me) && /phiên bản 3\.0/.test(me) && await p.locator('[data-join]').count() === 1, 'Tôi: tiến độ môn, xếp hạng, cửa hàng, cài đặt, nhập mã bài tập, số phiên bản');
  await fits(p, 'Tôi');
  await ctx.close();
}

/* ---------- 2. Luyện nói: thẻ tình huống, tìm không dấu, câu phóng to có micro ---------- */
{
  const mock = () => { localStorage.setItem('sgk.asrConsent', '1'); window.__h = ''; function SR() { const r = this; r.start = () => setTimeout(() => r.onresult && r.onresult({ results: [[{ transcript: window.__h }]] }), 40); r.stop = () => {}; } window.SpeechRecognition = SR; };
  const { p, ctx } = await page('student', null, mock);
  await p.goto(BASE + '#/giao-tiep'); await p.waitForTimeout(800);
  const cards = await p.locator('.tk__c').count(), imgs = await p.locator('.tk__c img.hv').count();
  ok(cards >= 10 && imgs === cards, 'Mỗi tình huống một thẻ có hình cá heo 3D', { cards, imgs });
  await p.locator('.cn-tim').fill('xin phep ra ngoai'); await p.waitForTimeout(300);
  ok(/May I go out\?/.test(await p.locator('[data-nc-kq]').innerText()), 'Tìm bằng tiếng Việt không dấu');
  await fits(p, 'Luyện nói');
  await p.goto(BASE + '#/giao-tiep/em/xin-phep/cau/9'); await p.waitForTimeout(700);
  ok(await p.locator('.nz h1').innerText() === 'May I ask a question?' && await p.locator('[data-sc-say]').count() === 1 && await p.locator('[data-thu]').isHidden(), 'Câu phóng to: nút "Nói thử" chấm độ chuẩn (thay cho chỉ ghi âm)');
  ok(await p.locator('#tabbar').isHidden(), 'Câu phóng to che hết thanh dưới, chỉ còn việc nói');
  await p.evaluate(() => { window.__h = 'may I ask a question'; });
  await p.locator('[data-sc-say]').tap(); await p.waitForSelector('.sc-v', { timeout: 4000 });
  ok(/100%/.test(await p.locator('.sc-v').innerText()) && await p.locator('[data-ok]').getAttribute('aria-pressed') === 'true', 'Nói chuẩn ≥ 80%: tự đánh dấu "Đã thuộc"');
  ok(/"em\.xin-phep\.9":1/.test(await p.evaluate(() => localStorage.getItem('sgk.talk'))), 'Tiến độ lưu đúng khoá cũ sgk.talk');
  await p.goto(BASE + '#/giao-tiep/thay/gv-khtn'); await p.waitForTimeout(600);
  ok(/Mẫu câu cơ bản/.test(await p.locator('main').innerText()) && await p.locator('.cn').count() >= 20, 'Giáo viên: giờ KHTN có ≥ 20 mẫu câu, 6 câu cơ bản trước');
  await ctx.close();
}

/* ---------- 3. Bài 11 đi kèm SGK, dạy trên lớp ---------- */
{
  const { p, ctx } = await page('teacher', { width: 1280, height: 860 });
  await p.goto(BASE + '#/khtn-9/bai-11'); await p.waitForTimeout(900);
  const tabs = await p.locator('.gd-ltabs a').allInnerTexts();
  ok(tabs.join(',') === 'Sách,Từ và câu,Thí nghiệm,Luyện tập', 'Bài 11: 4 phần Sách · Từ và câu · Thí nghiệm · Luyện tập', tabs);
  const sgk = await p.locator('.ks-mo__a').getAttribute('href'), tgt = await p.locator('.ks-mo__a').getAttribute('target');
  ok(/^https:\/\/taphuan\.nxbgd\.vn\/tap-huan\/doc-sach\/sgk-khoa-hoc-tu-nhien-9\.\d+#page=53$/.test(sgk) && tgt === '_blank', 'Mở SGK gốc đúng trang 53 ở thẻ mới (không chép sách)', sgk);
  await p.goto(BASE + '#/khtn-9/bai-11/tu-va-cau'); await p.waitForTimeout(600);
  ok(await p.locator('.ks-tu').count() === 8 && /I equals U over R/.test(await p.locator('main').innerText()), 'Từ và câu: 8 từ, đọc công thức bằng tiếng Anh');
  await p.goto(BASE + '#/khtn-9/bai-11/thi-nghiem'); await p.waitForTimeout(600);
  ok(await p.locator('a[href="#/thi-nghiem/inq-ohm"]').count() === 1, 'Thí nghiệm của bài có lối vào thí nghiệm đầy đủ 6 bước');
  await p.goto(BASE + '#/khtn-9/bai-11/day/2/1'); await p.waitForTimeout(800);
  ok(await p.locator('.ks-qr path').count() === 2 && await p.locator('#dsb').isHidden() && /Bước 1\//.test(await p.locator('.kd-dau').innerText()), 'Dạy bài này (Mức 2): mã QR vào bài, ẩn thanh app, đếm bước');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(500);
  ok(/\/day\/2\/2$/.test(p.url()), 'Chuyển bước bằng phím mũi tên (bút trình chiếu)');
  await p.goto(BASE + '#/khtn-9/bai-11/phieu'); await p.waitForTimeout(600);
  ok(await p.locator('.ks-phieu table').count() === 1 && /Nhóm:/.test(await p.locator('.ks-phieu').innerText()), 'Phiếu học tập A4 song ngữ để in');
  await p.goto(BASE + '#/khtn-9/bai-11/56'); await p.waitForTimeout(900);
  ok(await p.locator('[data-ilab="inq-ohm"]').count() === 1, 'Sách trong app (trang 56) vẫn còn thí nghiệm 6 bước');
  await ctx.close();
}
ok(ext.length === 0, 'Không gọi máy chủ ngoài (không Google Fonts, không theo dõi)', ext.slice(0, 3));
ok(errs.length === 0, 'Không lỗi trang', errs.slice(0, 3));
console.log(pass + ' đạt, ' + fail + ' lỗi');
await b.close();
process.exit(fail ? 1 : 0);

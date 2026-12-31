/* Kiểm thử giao diện mới: mở mọi trang ở 360 px và 1280 px, tìm lỗi mã, tràn ngang, phần nổi đè nội dung.
   Chạy: npx http-server . -p 8788  rồi  node tests/e2e-giao-dien.mjs   (cần playwright và Google Chrome) */
import { chromium } from 'playwright';
const B = process.env.URL || 'http://localhost:8788/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const bad = []; let n = 0;
const ok = (name, c, x = '') => { n++; if (!c) bad.push(name + (x ? ' — ' + x : '')); };
const DEAD = ['dien-dan', 'nhan-tin', 'ban-be', 'xep-hang', 'cuoc-thi'];
for (const [w, h] of [[360, 740], [1280, 800]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.addInitScript(() => { if (!localStorage.getItem('eduverse.batDau')) localStorage.setItem('eduverse.batDau', '{"xong":true,"mon":""}'); });   /* hai bước của người mới: xem e2e-bat-dau.mjs */
  await p.route((u) => !u.href.startsWith(B), (r) => r.abort());
  let errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(B); await p.waitForSelector('.gd-hero');
  const go = async (r) => { errs = []; await p.evaluate((x) => { location.hash = '#/' + x; }, r); await p.waitForTimeout(110); };
  const over = () => p.evaluate(() => { const W = document.documentElement.clientWidth; if (document.documentElement.scrollWidth > W + 1) { const e = [...document.querySelectorAll('main *')].filter((x) => x.getBoundingClientRect().right > W + 1).pop(); return 'tràn ' + (document.documentElement.scrollWidth - W) + 'px: ' + (e ? e.tagName + '.' + (e.className.baseVal ?? e.className) : ''); } return ''; });
  const routes = await p.evaluate(() => { const o = ['', 'thi-nghiem', 'toi', 'giao-tiep', 'giao-tiep/em/chao', 'giao-tiep/em/hoi-gv/cau/1', 'giao-tiep/thay', 'giao-tiep/thay/khen-ngoi', 'giao-tiep/thay/pl-nv', 'giao-tiep/thay/chao/cau/2', 'giao-tiep/thay/mo-sach/the', 'so-tu', 'tu-vung-toan', 'nguon-hoc-lieu', 'tai-khoan', 'nhom', 'hoc-lieu', 'chuong-trinh', 'bai-do', 'do-truoc-sau', 'giao-tiep/em/xin-phep/cau/9'];
    window.Gd.labs().forEach((x) => o.push('thi-nghiem/' + x.id));
    window.TEXTBOOK.grades.filter((g) => g.available && g.slug !== 'nv-9').forEach((g) => { o.push(g.slug, g.slug + '/luyen-tap'); g.topics.forEach((t) => t.lessons.forEach((l) => { const c = window.TEXTBOOK.lessons[l.content]; if (!c) return; const r = g.slug + '/' + l.slug; o.push(r + '/luyen-tap', r + '/thi-nghiem', r + '/the-nho', r + '/giao-vien'); if (window.KemSach.has(l.content)) { o.push(r, r + '/tu-va-cau', r + '/phieu', r + '/day'); [[1, 5], [2, 6]].forEach((m) => { for (let i = 1; i <= m[1]; i++) o.push(r + '/day/' + m[0] + '/' + i); }); } c.pages.forEach((q) => o.push(r + '/' + q.number)); })); }); return o; });
  for (const r of routes) {
    await go(r);
    { const t = await p.evaluate(() => { const thay = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }); for (const e of document.querySelectorAll('a[href],button,summary,select,[role=button],[role=radio],[aria-disabled=true],input:is([type=checkbox],[type=radio],[type=range])')) { if (!thay(e)) continue; const c = getComputedStyle(e).cursor, k = e.disabled || e.getAttribute('aria-disabled') === 'true'; if (k ? c !== 'not-allowed' : !/pointer|grab|resize|crosshair/.test(c)) return (k ? 'khoá ' : 'bấm được ') + c + ' ' + (e.className?.baseVal ?? e.className) + ' ' + e.textContent.trim().slice(0, 30); } return ''; }); ok(w + ' ' + r + ' con trỏ đúng', !t, t); }
    ok(w + ' ' + r + ' lỗi mã', !errs.length, errs[0]);
    let o = await over(); if (o) { await p.waitForTimeout(600); o = await over(); } /* trang đang trượt vào: đo lại khi đã dừng */ ok(w + ' ' + r, !o, o);
    ok(w + ' ' + r + ' trống', await p.evaluate(() => (document.querySelector('main')?.innerText || '').trim().length > 20));
  }
  /* Mọi bài đang có đều có nút mở SGK, nút cao đủ, mở thẻ mới, đúng trang trong bảng */
  { const l = await p.evaluate(() => window.TEXTBOOK.grades.filter((g) => g.available && g.slug !== 'nv-9').flatMap((g) => g.topics.flatMap((t) => t.lessons).filter((x) => window.TEXTBOOK.lessons[x.content]).map((x) => [g.slug + '/' + x.slug + '/' + window.TEXTBOOK.lessons[x.content].pages[0].number, (window.SGK.bai(x.content) || {}).url]))); ok(w + ' đủ 105 bài', l.length === 105, String(l.length));
    for (const [r, u] of l) { await go(r); const x = await p.$eval('.gd-sgk a', (e) => [e.href, e.target, e.getBoundingClientRect().height, e.textContent]).catch(() => null); ok(w + ' nút SGK ' + r, !!u && !!x && x[0] === u && x[1] === '_blank' && x[2] >= 44 && x[3] === 'Mở SGK trang ' + /page=(\d+)$/.exec(u)[1], JSON.stringify(x)); } }
  await go('lop-9/bai-14/56'); { const t = await p.innerText('main'); ok(w + ' bài lệch số trang ghi Phần', /Phần 1 \/ 4/.test(t) && !/Trang 56/.test(t)); } await go('khtn-9/bai-12/60'); ok(w + ' bài khớp số trang ghi Trang', /Trang 60/.test(await p.innerText('main')));
  for (const r of DEAD) { await go(r); ok(w + ' ' + r + ' phải về trang Học', !!(await p.$('.gd-hero'))); }
  /* Không còn nút nổi nào ngoài thanh mục trên điện thoại */
  await go('khtn-9/bai-11/53'); await p.waitForTimeout(5000); /* chờ thông báo ngắn tự tắt */
  const fl = await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed' && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getBoundingClientRect().height > 0).map((e) => e.className || e.id));
  ok(w + ' phần nổi trong bài', !fl.length, fl.join(','));
  /* Nút chính trong khung mới phải cao từ 44 px */
  for (const r of ['', 'thi-nghiem', 'toi', 'khtn-9', 'khtn-9/bai-11/53']) { await go(r); const s = await p.evaluate(() => [...document.querySelectorAll('[class^="gd-"] :is(a,button,summary)')].filter((e) => e.checkVisibility() && /gd-/.test(e.className + e.parentElement.className) && e.getBoundingClientRect().height < 43.5).map((e) => e.className + '|' + e.textContent.slice(0, 20))); ok(w + ' ' + r + ' nút thấp', !s.length, s.slice(0, 3).join('; ')); }
  /* Bài mẫu: từ trang đầu vào bài không quá 3 lần bấm, nút mở SGK, POE, hai điểm, dạy trên lớp */
  await p.evaluate(() => localStorage.clear()); await p.goto(B); await p.reload(); await p.waitForSelector('.gd-hero');
  await p.click('.gd-sub.gd-c-khtn'); await p.click('.gd-ch:has(a[href="#/khtn-9/bai-11"]) summary'); await p.click('a[href="#/khtn-9/bai-11"]'); await p.waitForSelector('.ks-mo__a');
  { const a = await p.$eval('.ks-mo__a', (x) => [x.href, x.target]); ok(w + ' nút mở SGK', /sgk-khoa-hoc-tu-nhien-9\.4700446949#page=53$/.test(a[0]) && a[1] === '_blank', a.join()); }
  await go('khtn-9/bai-11/thi-nghiem'); ok(w + ' phải dự đoán trước khi đo', !(await p.$('[data-ks-u]')));
  await p.click('[data-ks-doan="1"]'); for (const u of [3, 6, 12]) await p.click(`[data-ks-u="${u}"]`); ok(w + ' đọc ampe kế ở 12 V', /I = 2 A/.test(await p.innerText('.ks-do__m')));
  await p.click('[data-ks-giai="0"]'); ok(w + ' kết luận tiếng Anh', /We observed that/.test(await p.innerText('.ks-kl')) && /khác/.test(await p.innerText('.ks-buoc')));
  /* Luyện tập: hỏi tiếng Anh trước; sai thì hỏi lại tiếng Việt, chưa lộ đáp án; đúng lần hai vẫn đủ điểm môn học */
  errs = []; await go('khtn-9/bai-11/luyen-tap');
  const cau = (i) => p.evaluate((n) => { const q = window.KEM['khtn9-bai11'].cauHoi[n]; return { mon: q.mon, dung: q.dung, sai: (q.dung + 1) % 3, vi: q.vi }; }, i);
  for (let i = 0; i < 8; i++) { const q = await cau(i);
    if (i === 0) { const t = await p.innerText('main'); ok(w + ' hỏi tiếng Anh trước', !t.includes(q.vi)); const v1 = await p.$$eval('[data-ks-tl]', (x) => x.map((e) => e.dataset.ksTl).join());
      await p.click(`[data-ks-tl="${q.sai}"]`); ok(w + ' sai thì hỏi lại tiếng Việt, chưa lộ đáp án', (await p.innerText('main')).includes(q.vi) && !(await p.$('.is-dung')) && !(await p.$('[data-ks-sau]'))); ok(w + ' đáp án đổi chỗ', v1 !== await p.$$eval('[data-ks-tl2]', (x) => x.map((e) => e.dataset.ksTl2).join())); { const o = await over(); ok(w + ' hỏi lại không tràn', !o, o); } await p.click(`[data-ks-tl2="${q.dung}"]`); ok(w + ' đúng lần hai', /nắm được bài/.test(await p.innerText('.ks-pd'))); }
    else if (i === 2) { await p.click('[data-ks-mo]'); await p.click(`[data-ks-tl2="${q.sai}"]`); ok(w + ' vẫn sai thì chỉ chỗ xem lại', !!(await p.$('.ks-pd a[href*="#page="]')) && !!(await p.$('.is-dung'))); }
    else await p.click(`[data-ks-tl="${q.mon === 'anh' ? q.sai : q.dung}"]`);
    await p.click('[data-ks-sau]'); }
  { const t = await p.innerText('main'); ok(w + ' hai điểm tính riêng', /4\/5[\s\S]*0\/3/.test(t) && !errs.length, errs[0]); ok(w + ' học sinh không thấy nhãn suy đoán', !/chưa hiểu bài|vướng tiếng Anh thôi|hiểu sai/i.test(t)); const o = await over(); ok(w + ' trang kết quả', !o, o); }
  for (let v = 0; v < 4; v++) { await p.click('[data-ks-khac]'); for (let i = 0; i < 8; i++) { ok(w + ' bộ khác: không lọt kí hiệu', !/\$|\\[a-z]/i.test(await p.innerText('main'))); await (await p.$('[data-ks-tl]')).click(); if (await p.$('[data-ks-tl2]')) await (await p.$('[data-ks-tl2]')).click(); const o = await over(); ok(w + ' bộ khác', !o, o); await p.click('[data-ks-sau]'); } }
  ok(w + ' bộ khác chạy hết', !errs.length && !!(await p.$('.ks-kq')), errs[0]);
  await go('khtn-9'); ok(w + ' đánh dấu đã xong', !!(await p.$('.gd-les.is-done a[href="#/khtn-9/bai-11"]')));
  await go('khtn-9/bai-11/tu-va-cau'); await p.click('[data-ks-viet="it"]'); ok(w + ' ít tiếng Việt: nghĩa ẩn', !(await p.$$eval('.ks-tu .ks-vi', (x) => x.some((e) => e.checkVisibility())))); await p.click('.ks-tu [data-ks-nghia]'); ok(w + ' bấm thì hiện nghĩa', await p.$eval('.ks-tu .ks-vi', (e) => e.checkVisibility()));
  await go('khtn-9/bai-11/day/2/1'); await p.keyboard.press('PageDown'); await p.waitForTimeout(150); ok(w + ' bút trình chiếu chuyển bước', /day\/2\/2$/.test(p.url()));
  ok(w + ' lời thầy cô: ' + (w > 900 ? 'ẩn trên màn chiếu' : 'hiện trên điện thoại'), (await p.$eval('.kd-loi', (e) => e.checkVisibility())) === (w <= 900));
  await go('khtn-9/bai-11/53'); ok(w + ' tóm tắt cũ có nhãn', /bản nháp chờ giáo viên duyệt/i.test(await p.innerText('.ks-cu')));
  /* Trang giáo viên và bài luyện nhanh */
  await p.evaluate(() => localStorage.setItem('sgk.role', 'teacher')); await p.reload(); await go('khtn-9/bai-11/giao-vien'); await p.waitForTimeout(400); { const o = await over(); ok(w + ' trang giáo viên', !o && !!(await p.$('.tcard')), o); }
  /* Bám chương trình: mọi yêu cầu, mọi câu mở được; ý kiến trên máy không gọi là "Đã duyệt" */
  for (const r of await p.evaluate(() => ['chuong-trinh', ...window.YCCD['khtn9-dien'].ds.map((y) => 'chuong-trinh/' + y.ma), ...window.ChuongTrinh.ds().map((q) => 'chuong-trinh/duyet/' + q.id)])) { await go(r); const o = await over(), t = await p.innerText('main'); ok(w + ' ' + r, !o && !errs.length && t.length > 80 && !/\$|undefined/.test(t), o || errs[0]); }
  await go('chuong-trinh'); await p.click('text=Câu tiếp'); await p.click('button[value="tra"]'); ok(w + ' trả lại phải ghi lí do', /ghi rõ/.test(await p.innerText('.mc-loi')));
  await p.fill('textarea', 'Cần thêm đơn vị'); await p.click('button[value="tra"]'); await p.waitForTimeout(150); await p.click('button[value="duyet"]'); await p.waitForTimeout(150); await go('chuong-trinh');
  { const t = await p.innerText('main'); ok(w + ' đếm ý kiến trên máy', /1\/\d+ câu đã đánh dấu đạt, 1 câu cần sửa/.test(t.replace(/\s+/g, ' ')) && !/câu đã duyệt/.test(t)); }
  await go('khtn-9/bai-11/day'); ok(w + ' trang dạy có hiểu sai hay gặp', (await p.$$('.ct-sua')).length === 3);
  await p.evaluate(() => localStorage.setItem('sgk.role', 'student')); await p.reload(); await go('chuong-trinh'); ok(w + ' học sinh không vào trang duyệt', /dành cho giáo viên/.test(await p.innerText('main'))); await go('khtn-9/bai-11/hoc-nhanh'); await p.waitForTimeout(300); ok(w + ' luyện nhanh không còn tim', !!(await p.$('.duo')) && !(await p.$('.duo__hearts')));
  await go('khtn-9/bai-11/luyen-tap'); ok(w + ' rời luyện nhanh thì hộp đóng', !(await p.$('.duo')));
  await p.close();
}
/* Mở một lần rồi mất mạng vẫn dùng được */
{ const c = await b.newContext(); const p = await c.newPage(); await p.goto(B + '#/khtn-9/bai-11'); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1500); await c.setOffline(true); await p.goto(B + '#/khtn-9/bai-11/day/2/4'); await p.reload().catch(() => {}); await p.waitForTimeout(800); ok('mất mạng vẫn dạy được', !!(await p.$('.ks-do')) && (await p.evaluate(() => getComputedStyle(document.querySelector('.kd')).display)) === 'flex'); }
await b.close();
console.log(`${n - bad.length}/${n} đạt`); bad.forEach((x) => console.log('LỖI', x));
process.exit(bad.length ? 1 : 0);

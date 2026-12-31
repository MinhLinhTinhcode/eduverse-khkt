/* Luồng thật trên trình duyệt với máy chủ thử (dữ liệu mẫu): mở máy, giáo viên, lớp, thẻ, phiếu, học sinh hai máy, mất mạng, máy dùng chung.
   Chạy: node tools/dong-goi.mjs && node tools/may-chu-thu.mjs 8790 &  rồi  URL=http://localhost:8790/ node tests/e2e-tai-khoan.mjs   (mỗi lần cần máy chủ thử mới) */
import { chromium } from 'playwright'; import { maTotp } from '../server/ma-hoa.js'; import { KHOA_MAU } from './_may-chu.mjs'; import fs from 'node:fs';
const B = process.env.URL || 'http://localhost:8790/', ANH = process.env.ANH || '/tmp/anh21'; fs.mkdirSync(ANH, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const bad = []; let n = 0;
const ok = (t, c, x = '') => { n++; if (!c) { bad.push(t + (x ? ' — ' + x : '')); console.log('LỖI', t, x); } };
const may = async (w = 360, h = 740) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, acceptDownloads: true }), p = await c.newPage(); p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => ok('lỗi mã', false, e.message)); p.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) ok('CSP chặn', false, m.text().slice(0, 200)); }); p.on('dialog', (d) => d.accept());
  await p.addInitScript(() => { if (!localStorage.getItem('eduverse.batDau')) localStorage.setItem('eduverse.batDau', '{"xong":true,"mon":""}'); });
  await p.goto(B); await p.waitForSelector('.gd-hero'); return { c, p, w };
};
const go = async (m, r) => { await m.p.evaluate((x) => { location.hash = '#/' + x; }, r); await m.p.waitForTimeout(350); };
const chup = async (m, ten) => {
  await m.p.waitForTimeout(250);
  for (const w of [360, 1280]) { await m.p.setViewportSize({ width: w, height: w === 360 ? 740 : 800 });
    const x = await m.p.evaluate(() => { const W = document.documentElement.clientWidth, o = []; if (document.documentElement.scrollWidth > W + 1) o.push('tràn ngang ' + document.documentElement.scrollWidth);
      document.querySelectorAll('.mc :is(button, a.gd-btn, a.gd-row, input:not([type=checkbox]):not([type=file]):not([type=hidden]), select, summary)').forEach((e) => { const r = e.getBoundingClientRect(); if (r.height && r.height < 43.5) o.push('thấp ' + Math.round(r.height) + ' ' + (e.textContent || e.name).slice(0, 20)); });
      document.querySelectorAll('.mc *').forEach((e) => { if (e.childNodes.length && [...e.childNodes].some((t) => t.nodeType === 3 && t.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14) o.push('chữ nhỏ ' + getComputedStyle(e).fontSize + ' ' + e.textContent.slice(0, 20)); }); return o; });
    ok(ten + ' ' + w, !x.length, x.slice(0, 4).join('; ')); await m.p.screenshot({ path: ANH + '/' + ten + '-' + w + '.png', fullPage: true }); }
  await m.p.setViewportSize({ width: m.w, height: m.w === 360 ? 740 : 800 });
};
const gui = (m, f) => m.p.click(`[data-mc-f="${f}"] [type=submit]`), chu = (m) => m.p.innerText('main');
const the = (m) => m.p.$$eval('.mc-the li', (a) => a.map((x) => { const s = x.querySelectorAll('b'); return { ma: s[0].textContent, mk: s[1].textContent }; }));
const dangNhap = async (m, ma, mk, chung) => { await go(m, 'dang-nhap'); await m.p.fill('[name=ma]', ma); await m.p.fill('[name=matKhau]', mk); if (chung) await m.p.check('[name=chung]'); await gui(m, 'vao'); };
const datMk = async (m, mk) => { await m.p.waitForSelector('[data-mc-f=doi]'); await m.p.fill('[name=moi]', mk); await m.p.fill('[name=lai]', mk); await gui(m, 'doi'); };
const haiLop = async (m, ten) => { await m.p.waitForSelector('.mc-qr'); if (ten) await chup(m, ten); await m.p.click('.mc-tay summary'); const k = (await m.p.inputValue('.mc-tay input')).replace(/\s/g, ''); await m.p.fill('[data-mc-f=bat2] [name=ma]', await maTotp(k, Math.floor(Date.now() / 30000))); await gui(m, 'bat2'); await m.p.waitForSelector('.mc-dp li'); ok('8 mã dự phòng', (await m.p.$$('.mc-dp li')).length === 8); if (ten) await chup(m, 'ma-du-phong'); await Promise.all([m.p.waitForNavigation(), m.p.click('[data-mc-vao]')]); await m.p.waitForSelector('.mc .gd-ph'); return k; };

/* Quản trị */
const Q = await may(1280); await go(Q, 'mo-may'); await Q.p.waitForSelector('[data-mc-f=mo-may]'); await chup(Q, 'mo-may');
await Q.p.fill('[data-mc-f=mo-may] [name=ma]', 'sai-ma-mo-may'); await Q.p.fill('[name=ten]', 'qt-mau'); await gui(Q, 'mo-may'); await Q.p.waitForTimeout(400); ok('mã mở máy sai bị từ chối', /chưa đúng/.test(await chu(Q)));
await Q.p.fill('[data-mc-f=mo-may] [name=ma]', KHOA_MAU.SETUP_CODE); await gui(Q, 'mo-may'); await Q.p.waitForSelector('a[href="#/dang-nhap"].gd-btn'); const qmk = (await Q.p.$$eval('.gd-row small', (a) => a.map((x) => x.textContent)))[1];
await dangNhap(Q, 'qt-mau', qmk); await datMk(Q, 'quantri2026'); await haiLop(Q); await Q.p.waitForSelector('[data-mc-f=tao-gv]');
await Q.p.fill('[name=goi]', 'Cô Mẫu'); await Q.p.fill('[name=ma]', 'gv-mau'); await gui(Q, 'tao-gv'); await Q.p.waitForSelector('.mc-the li'); const gt = (await the(Q))[0]; await go(Q, 'quan-tri'); await chup(Q, 'quan-tri');
ok('trang quản trị không có kết quả học', !/XP|điểm/i.test(await chu(Q)));

/* Giáo viên trên điện thoại */
const T = await may(); ok('nút Đăng nhập hiện khi có máy chủ', !!(await T.p.waitForSelector('.gd-acc--in'))); await go(T, 'dang-nhap'); await chup(T, 'dang-nhap'); await dangNhap(T, gt.ma, gt.mk); await T.p.waitForSelector('[data-mc-f=doi]'); await chup(T, 'dat-mat-khau'); await datMk(T, 'giaovien2026'); await haiLop(T, 'hai-lop');
await T.p.waitForSelector('a[href="#/lop"].gd-row'); ok('vào thẳng Hôm nay', /Hôm nay/.test(await chu(T))); await go(T, 'lop'); await T.p.waitForSelector('[data-mc-f=tao-lop]'); await T.p.fill('[name=ma]', '9a2'); await gui(T, 'tao-lop'); await T.p.waitForSelector('a[href$="/the"]'); await T.p.click('a[href$="/the"]'); await T.p.waitForSelector('[name=n]'); await chup(T, 'tao-ma'); await T.p.fill('[name=n]', '12'); await gui(T, 'tao-ma'); await T.p.waitForSelector('.mc-the li'); const em = await the(T); ok('12 thẻ', em.length === 12); await chup(T, 'the');
await T.p.pdf({ path: ANH + '/the.pdf', format: 'A4' }); const lop = /lop\/(\d+)/.exec(T.p.url())[1];
await go(T, 'lop/' + lop + '/dong-y'); await T.p.waitForSelector('.mc-luoi input'); ok('không đánh dấu sẵn', !(await T.p.$$eval('[data-mc-f=dong-y] input', (a) => a.some((x) => x.checked)))); for (let i = 0; i < 6; i++) await T.p.locator('.mc-luoi input').nth(i).check(); await gui(T, 'dong-y'); await T.p.waitForTimeout(200); ok('phải xác nhận giữ phiếu giấy', /xác nhận/.test(await T.p.innerText('.mc-loi'))); await T.p.check('[name=nhan]'); await chup(T, 'ghi-nhan'); await gui(T, 'dong-y'); await T.p.waitForSelector('.mc-ds'); await chup(T, 'lop');
await go(T, 'phieu-dong-y'); await chup(T, 'phieu'); await T.p.pdf({ path: ANH + '/phieu.pdf', format: 'A4', margin: { top: '15mm', bottom: '15mm', left: '15mm', right: '15mm' } });

/* Duyệt câu hỏi: chưa được giao thì chỉ xem; quản trị giao thì duyệt được, ghi người duyệt */
await go(T, 'chuong-trinh/duyet/D06c'); await T.p.waitForSelector('.ct-cau'); ok('chưa được giao: chỉ xem', !(await T.p.$('[data-ct-f]')) && /chưa được giao/.test(await chu(T)));
await go(Q, 'quan-tri'); await Q.p.waitForSelector('[data-mc-gvduyet]'); await Q.p.click('[data-mc-gvduyet]'); await Q.p.waitForSelector('[data-giao="0"]'); await chup(Q, 'giao-duyet');
await T.p.reload(); await go(T, 'chuong-trinh/duyet/D06c'); await T.p.waitForSelector('[data-ct-f]'); await T.p.click('button[value=duyet]'); await T.p.waitForTimeout(500); await T.p.reload(); await go(T, 'chuong-trinh/duyet/D06c'); await T.p.waitForSelector('.ct-cau'); ok('duyệt lưu ở máy chủ kèm người duyệt', /Đã duyệt[\s\S]*Cô Mẫu/.test(await chu(T))); await chup(T, 'duyet-cau');
ok('câu đã duyệt được nhận, câu khác thì không', await T.p.evaluate(() => window.ChuongTrinh.daDuyet('D06c') && !window.ChuongTrinh.daDuyet('D06b')));

/* Học sinh: chưa có phiếu thì không vào; có phiếu thì vào, hai máy cùng học khi mất mạng */
const A = await may(); await dangNhap(A, em[8].ma, em[8].mk); await A.p.waitForTimeout(500); ok('chưa có phiếu: không vào', /phiếu đồng ý/.test(await A.p.innerText('.mc-loi')));
await dangNhap(A, em[0].ma, em[0].mk); await Promise.all([A.p.waitForNavigation({ waitUntil: 'load' }).catch(() => {}), datMk(A, 'cahoc2026')]); await A.p.waitForSelector('.gd-hero'); ok('chào bằng mã, không có tên', /9A2-01/.test(await chu(A)));
ok('mã trang không đọc được phiên', await A.p.evaluate(() => !document.cookie && !Object.keys(localStorage).some((k) => /token/i.test(k + localStorage[k]))));
const hoc = async (m, xp) => m.p.evaluate((x) => window.Practice.award(x), xp), xp = (m) => m.p.evaluate(() => (JSON.parse(localStorage.getItem('sgk.prog') || '{}').xp || 0)), luu = (m) => m.p.evaluate(() => window.MayChu.dongBo());
await A.p.waitForTimeout(400); const x0 = await xp(A); await hoc(A, 10); ok('lưu lên máy chủ', (await luu(A)) === 'xong');
const C = await may(1280); await dangNhap(C, em[0].ma, 'cahoc2026'); await C.p.waitForSelector('.gd-hero'); await C.p.waitForTimeout(900); ok('máy thứ hai thấy kết quả', (await xp(C)) === x0 + 10, String(await xp(C)));
await A.c.setOffline(true); await C.c.setOffline(true); await hoc(A, 20); await hoc(C, 7); ok('mất mạng thì chờ', (await luu(A)) === 'cho-mang'); await A.c.setOffline(false); await C.c.setOffline(false); await Promise.all([luu(A), luu(C)]); await luu(A); await luu(C); await luu(A);
ok('hai máy khớp nhau, không mất, không trùng', (await xp(A)) === x0 + 37 && (await xp(C)) === x0 + 37, [await xp(A), await xp(C), x0].join()); await hoc(C, 1); ok('mô-đun trong trang dùng bản đã gộp', (await xp(C)) === x0 + 38);
await go(A, 'toi'); await chup(A, 'toi'); await go(A, 'tai-khoan'); await A.p.waitForSelector('[data-mc-tai]'); await chup(A, 'du-lieu-cua-em'); { const [d] = await Promise.all([A.p.waitForEvent('download'), A.p.click('[data-mc-tai]')]); ok('tải dữ liệu về', /sgk\.prog/.test(fs.readFileSync(await d.path(), 'utf8'))); }
await A.p.click('[data-mc-xinxoa]'); await A.p.waitForSelector('[data-mc-huyxoa]'); await go(T, 'lop/' + lop); await T.p.waitForSelector('.mc-ds'); ok('cô thấy yêu cầu xoá', /Yêu cầu xoá/i.test(await chu(T))); const eid = await T.p.getAttribute('.mc-ds a', 'href'); await go(T, eid.slice(2)); await T.p.waitForSelector('[data-mc-xoaem]'); await chup(T, 'mot-em'); await T.p.click('[data-mc-xoaem]'); await T.p.waitForSelector('.mc-ds'); ok('đã xoá', !/9A2-01/.test(await T.p.innerText('.mc-ds'))); ok('máy em bị ngắt, dữ liệu trên máy còn', (await luu(A)) === 'dang-nhap' && (await xp(A)) === x0 + 37);

/* Máy dùng chung: đăng xuất thì sạch */
const D = await may(); await dangNhap(D, em[1].ma, em[1].mk, true); await datMk(D, 'phongmay26'); await D.p.waitForSelector('.gd-hero'); await D.p.waitForTimeout(400); await hoc(D, 15); await go(D, 'tai-khoan'); await D.p.waitForSelector('[data-mc-ra]'); await Promise.all([D.p.waitForNavigation(), D.p.click('[data-mc-ra]')]); await D.p.waitForSelector('.gd-hero'); ok('phòng máy: đăng xuất thì không còn dữ liệu của em', await D.p.evaluate(() => !Object.keys(localStorage).some((k) => /9a2-02/.test(k + localStorage[k]))));
await dangNhap(D, em[1].ma, 'phongmay26', true); await D.p.waitForSelector('.gd-hero'); await D.p.waitForTimeout(700); ok('vào lại thấy đủ kết quả', (await xp(D)) >= 15); await D.p.evaluate(() => localStorage.setItem('eduverse_chung', JSON.stringify({ t: Date.now() - 31 * 60000 }))); await D.p.reload(); await D.p.waitForSelector('.gd-hero'); ok('nghỉ 30 phút: tự đăng xuất', !/9A2-02/.test(await chu(D)));
/* Chuyển kết quả từ bản cũ */
const K = await may(); await hoc(K, 33); await go(K, 'chuyen-ket-qua'); await chup(K, 'chuyen'); const [t] = await Promise.all([K.p.waitForEvent('download'), K.p.click('[data-mc-xuat]')]); await t.saveAs('/tmp/kq.txt'); await dangNhap(K, em[2].ma, em[2].mk); await datMk(K, 'chuyenqua26'); await K.p.waitForSelector('.gd-hero'); await K.p.waitForTimeout(300); ok('khách không tự nhập vào tài khoản', (await xp(K)) < 33); await go(K, 'chuyen-ket-qua'); await K.p.setInputFiles('[data-mc-nhap]', '/tmp/kq.txt'); await K.p.waitForTimeout(400); ok('nhận kết quả từ tệp', (await xp(K)) >= 33);
/* Sao lưu và nhật kí; học sinh mở trang của cô */
await go(Q, 'quan-tri/sao-luu'); await Q.p.waitForSelector('[data-mc-saoluu]'); await Q.p.waitForTimeout(300); ok('đường dẫn sao lưu nhảy đúng chỗ', await Q.p.evaluate(() => { const b = document.querySelector('[data-mc-saoluu]'), r = b.getBoundingClientRect(); return document.activeElement === b && r.top >= 0 && r.bottom <= window.innerHeight; })); { const [d] = await Promise.all([Q.p.waitForEvent('download'), Q.p.click('[data-mc-saoluu]')]); const s = fs.readFileSync(await d.path(), 'utf8'); ok('tệp sao lưu không đọc được nội dung', !/sgk\.prog|9a2-0|ev_users|gv-mau/i.test(s) && !/sgk\.prog|9a2-0/.test(JSON.parse(s).goi.map((x) => Buffer.from(x.split(".")[1], "base64").toString("latin1")).join(""))); } await go(Q, 'quan-tri/nhat-ki'); await Q.p.waitForTimeout(300); await chup(Q, 'nhat-ki'); ok('nhật kí có việc xoá', /xoá học sinh/.test(await chu(Q)));
await go(K, 'lop'); await K.p.waitForTimeout(300); ok('học sinh không mở được trang lớp', /dành cho giáo viên/.test(await chu(K)));
await b.close(); console.log(`${n - bad.length}/${n} đạt`); process.exit(bad.length ? 1 : 0);

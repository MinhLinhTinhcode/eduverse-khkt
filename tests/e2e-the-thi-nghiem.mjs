/* Thẻ ở trang Thí nghiệm: ảnh bìa có thật, cách ghi "KHTN 9 - Bài 11", không còn "bản nháp" và nhãn trùng. Phục vụ thư mục ở cổng 8788 (URL=…) */
import { chromium } from 'playwright';
const U = process.env.URL || 'http://localhost:8788/'; let n = 0, d = 0; const ok = (t, c, x = '') => { n++; if (c) d++; else console.log('LỖI', t, x); };
const b = await chromium.launch();
for (const [w, h] of [[360, 740], [1280, 900]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' }), p = await c.newPage(), loi = []; p.on('pageerror', (e) => loi.push(e.message)); await p.addInitScript(() => localStorage.setItem('sgk.role', 'hs'));
  for (const r of ['', 'c-3d', 'c-dien', 'c-tu', 'c-quang', 'c-nangluong', 'c-hoa', 'c-phantu', 'c-trai', 'c-sinh', 'c-toan', 'c-tin']) {
    await p.goto(U + '?' + (r || 'tn') + '#/thi-nghiem/' + r); await p.waitForTimeout(700);
    const q = await p.evaluate(async () => { const L = [...document.querySelectorAll('.gd-lab')]; const A = await Promise.all(L.map(async (e) => { const i = e.querySelector('.gd-lab__a--anh img'); if (!i) return false; const r = await fetch(i.src); return r.ok; })); return { so: L.length, anh: A.every(Boolean), bai: L.map((e) => e.querySelector('small').textContent.replace(/\u00a0/g, ' ')).filter((t) => !/(KHTN|Toán|Tin học) \d - (Bài [\d, a-z]+|Ôn tập|Tra cứu|Hoạt động thực hành)$/.test(t)), nhap: /bản nháp|Làm thí nghiệm|Xem mô hình 3D/.test(document.querySelector('main').innerText), ten: L.map((e) => e.querySelector('b').textContent).filter((t) => /^Thí nghiệm (?!của|\d)/.test(t)), tran: document.documentElement.scrollWidth > innerWidth }; });
    ok(w + ' ' + r + ' có thẻ, đủ ảnh bìa', q.so > 0 && q.anh, JSON.stringify(q)); ok(w + ' ' + r + ' cách ghi bài', !q.bai.length, q.bai.slice(0, 3).join('|')); ok(w + ' ' + r + ' không nhãn thừa', !q.nhap && !q.ten.length, q.ten.join('|')); ok(w + ' ' + r + ' không tràn ngang', !q.tran);
  }
  await p.goto(U + '?tim#/thi-nghiem'); await p.waitForTimeout(500); for (const [k, m] of [['bài 11', 'Định luật Ohm'], ['ohm', 'Định luật Ohm'], ['toán 18', 'Xe tải và cổng vòm parabol'], ['tí hon', 'Xe tải và cổng vòm parabol'], ['chuỗi ngọc', 'DNA cuộn thành nhiễm sắc thể'], ['bessel', 'Đo tiêu cự bằng hai vị trí']]) { await p.fill('#tim-tn', k); await p.waitForTimeout(150); ok(w + ' tìm ' + k, (await p.innerText('#tn-kq')).includes(m)); }
  ok(w + ' không lỗi mã', !loi.length, loi.join()); await c.close();
}
await b.close(); console.log(d + '/' + n + ' đạt'); process.exit(d === n ? 0 : 1);

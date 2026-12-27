/* Chạy hết bài mô hình Bài 42 qua máy chủ thử (node tools/may-chu-thu.mjs 8790, có CSP như thật).
   Dùng: node tests/e2e-mo-phong-bai-42.mjs 1366 700 a   (thêm 'motion' để chạy cả chuyển động) */
import { chromium } from 'playwright';
const [W, H, N, MOTION] = [+process.argv[2] || 1366, +process.argv[3] || 700, process.argv[4] || 'x', process.argv[5] === 'motion'];
const BASE = process.env.URL || 'http://localhost:8790/';
import os from 'node:os'; import fs from 'node:fs'; const SHOTS = process.env.SHOTS || os.tmpdir() + '/e2e-bai42'; fs.mkdirSync(SHOTS, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, reducedMotion: MOTION ? 'no-preference' : 'reduce' });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', (e) => errs.push('PE ' + e)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
const ok = [], bad = []; const check = (c, m) => (c ? ok : bad).push(m);
let shot = 0; const snap = async (n) => { await p.waitForTimeout(300); await p.screenshot({ path: `${SHOTS}/${N}_${String(++shot).padStart(2, '0')}_${n}.jpg`, quality: 70 }); };
/* bố cục: không cuộn trang, nút cao ≥ 44 px, nút không bị che */
async function layout(tag) {
  const r = await p.evaluate(() => {
    const out = { scroll: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1, lesson: 0, small: [], covered: [] };
    const L = document.querySelector('#lesson'); out.lesson = L.scrollHeight - L.clientHeight;
    for (const el of document.querySelectorAll('button, a.back, input[type=range]')) {
      if (el.closest('dialog') || el.closest('[hidden]') || !el.offsetParent) continue;
      const rc = el.getBoundingClientRect(); if (rc.width === 0) continue;
      if (rc.left < -0.5 || rc.right > innerWidth + 0.5 || rc.top < -0.5 || rc.bottom > innerHeight + 0.5) out.covered.push('tràn:' + (el.textContent || el.id).trim().slice(0, 16));
      if (rc.height < 43.5) out.small.push((el.textContent || el.id || el.className).trim().slice(0, 20) + ':' + rc.height.toFixed(0));
      const x = rc.left + rc.width / 2, y = rc.top + rc.height / 2; const hit = document.elementFromPoint(x, y);
      if (!hit || !(hit === el || el.contains(hit))) out.covered.push((el.textContent || el.id).trim().slice(0, 20));
    }
    return out;
  });
  check(!r.scroll, tag + ': không cuộn trang');
  check(r.lesson <= 1, tag + ': bảng bài vừa khung (dư ' + r.lesson + ' px)');
  check(!r.small.length, tag + ': nút ≥ 44 px ' + r.small.join(','));
  check(!r.covered.length, tag + ': nút không bị che ' + r.covered.join(','));
}
// 1) mở app trước để có service worker, rồi mở mô hình
await p.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(2500);
await p.goto(BASE + 'mo-phong/bai-42/', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(2500);
check(await p.evaluate(() => !!window.THREE && !!window.EVPH && !!window.__chuoi), 'trang chạy với CSP (three.js, phản hồi dùng chung, app.js tệp riêng)');
await p.click('#b-mute'); // tắt tiếng để chạy nhanh; bài vẫn chạy trọn
check(await p.locator('#b-mute').getAttribute('aria-pressed') === 'true', 'nút tắt tiếng');
check((await p.textContent('.draft')).includes('Bản nháp'), 'nhãn bản nháp');
await snap('start'); await layout('start');
// bàn phím: Tab tới nút Bắt đầu (đã được focus) rồi Enter
await p.focus('[data-go]'); await p.keyboard.press('Enter'); await p.waitForSelector('text=How does long DNA fit into a tiny nucleus?', { timeout: 10000 });
check(true, 'bàn phím: Enter mở bước Dự đoán');
await layout('predict');
await p.click('.opt[data-a="cut"]'); await p.waitForTimeout(250);
const sel = await p.evaluate(() => { const b = document.querySelector('.opt[data-a="cut"]'); return { sel: b.classList.contains('sel'), pr: b.getAttribute('aria-pressed'), mk: getComputedStyle(b.querySelector('.mk')).display, txt: document.querySelector('.step').textContent }; });
check(sel.sel && sel.pr === 'true' && sel.mk !== 'none', 'dự đoán: nút chọn đổi màu, có dấu ✓');
check(!/Đúng|Sai|Excellent|Good try/.test(sel.txt), 'dự đoán: chưa báo đúng sai');
await snap('predict'); await layout('predict-chon');
await p.click('[data-go]');
const LVL = [['dna', 0, 0, '2', '1'], ['histone', 1, 0, 'histone', 'water'], ['fibre', 2, 0, 'short', 'long'], ['chromosome', 3, 0, 'no', 'yes'], ['sisters', 3, 1, '2', '4']];
const PRAISES = [];
for (let k = 0; k < 5; k++) {
  const [lv, c, rep, right, wrong] = LVL[k];
  await p.waitForSelector('.obs .opts', { timeout: MOTION ? 120000 : 30000 });
  const st = await p.evaluate(() => ({ ...window.__chuoi.ST, big: document.querySelector('#bigname').textContent }));
  check(Math.abs(st.c - c) < 1e-6 && Math.abs(st.rep - rep) < 1e-6, `mức ${lv}: c=${st.c.toFixed(2)} rep=${st.rep}`);
  check(st.big.length > 0, `mức ${lv}: tên to trên mô hình (${st.big.slice(0, 30)})`);
  await snap(lv + '-hoi'); await layout(lv + '-hoi');
  await p.click(`.opt[data-a="${wrong}"]`); await p.waitForTimeout(250);
  const fw = await p.evaluate((right) => { const f = document.querySelector('.fb'); const r = document.querySelector('.opt[data-a="' + right + '"]'); return { cls: f.className, t: f.textContent, hid: document.querySelector('.obs .row').hidden, rt: r.textContent }; }, right);
  check(fw.cls.includes('fb--no') && fw.t.includes('✗') && /Good try!|Almost!/.test(fw.t), `mức ${lv}: sai → cam đỏ, ✗, Good try/Almost`);
  check(fw.hid, `mức ${lv}: sai thì chưa có nút Tiếp`);
  check(!fw.t.includes(fw.rt.replace(/\s+/g, ' ').trim().split(' ').slice(0, 3).join(' ')), `mức ${lv}: gợi ý không lộ đáp án`);
  if (k === 0) { await snap('sai'); await layout('sai'); }
  await p.click(`.opt[data-a="${right}"]`); await p.waitForTimeout(250);
  const fr = await p.evaluate(() => { const f = document.querySelector('.fb'); return { cls: f.className, t: f.textContent, hid: document.querySelector('.obs .row').hidden }; });
  check(fr.cls.includes('fb--ok') && fr.t.includes('✓'), `mức ${lv}: đúng → xanh lá, ✓`);
  PRAISES.push((fr.t.match(/Excellent!|Well done!|Great job!/) || ['?'])[0]);
  check(!fr.hid, `mức ${lv}: có nút Tiếp`);
  if (k === 0) { await snap('dung'); await layout('dung'); }
  await p.waitForTimeout(1500);
  check(await p.locator('.obs .fb--ok').count() === 1, `mức ${lv}: không tự chuyển trang`);
  await p.click('.obs [data-go]');
}
check(new Set(PRAISES.slice(0, 3)).size === 3, 'khen luân phiên: ' + PRAISES.join(', '));
await p.waitForSelector('.chip'); await snap('explain'); await layout('explain');
await p.click('.chip[data-i="2"]'); await p.waitForTimeout(150); check((await p.textContent('.hint')).includes('Chưa đúng'), 'ghép câu: sai có gợi ý');
for (let i = 0; i < 5; i++) await p.click(`.chip[data-i="${i}"]`);
check((await p.textContent('.built')).trim() === 'DNA wraps around histone proteins and coils many times. This packs long DNA into a small chromosome.', 'ghép đúng câu kết luận');
check((await p.textContent('.pred')).includes('Bị cắt'), 'so với dự đoán');
await snap('explain-xong'); await layout('explain-xong');
await p.click('text=Tự khám phá'); await p.waitForSelector('.tools'); await snap('explore'); await layout('explore');
// Cuộn từ đầu: đổi nhãn ngay
await p.click('[data-t="play"]'); await p.waitForTimeout(80);
check((await p.textContent('[data-t="play"]')).includes('Dừng lại'), 'Cuộn từ đầu → đổi ngay thành Dừng lại');
const shown = await p.waitForFunction(() => !document.querySelector('#bigname').hidden, null, { timeout: MOTION ? 30000 : 5000 }).then(() => true, () => false);
check(shown, 'đang cuộn: dừng ở mức, hiện tên to');
await snap('play');
// kéo thanh giữa chừng: dừng sạch, không kẹt
await p.$eval('#coil', (e) => { e.value = 1.37; e.dispatchEvent(new Event('input')); });
await p.waitForTimeout(400);
let s = await p.evaluate(() => ({ c: window.__chuoi.ST.c, playing: window.__lesson.playing, lab: document.querySelector('[data-t="play"]').textContent }));
check(!s.playing && Math.abs(s.c - 1.37) < 1e-6 && s.lab.includes('Cuộn từ đầu'), 'kéo thanh giữa chừng: dừng, đứng đúng chỗ ' + s.c.toFixed(2));
await p.waitForTimeout(600); s = await p.evaluate(() => window.__chuoi.ST.c); check(Math.abs(s - 1.37) < 1e-6, 'không bị kéo tiếp sau khi dừng');
// bấm Cuộn từ đầu rồi bấm Nhân đôi giữa chừng
await p.click('[data-t="play"]'); await p.waitForTimeout(MOTION ? 1500 : 500);
const rep0 = await p.evaluate(() => window.__chuoi.ST.rep), repTo = rep0 >= 1 ? 0 : 1;
await p.click('[data-t="rep"]');
await p.waitForFunction(() => window.__chuoi.ST.rep === 0 || window.__chuoi.ST.rep === 1, null, { timeout: 60000 });
await p.waitForFunction(() => !window.__lesson.playing, null, { timeout: 5000 });
await p.waitForTimeout(MOTION ? 9000 : 1500);
s = await p.evaluate(() => ({ ...window.__chuoi.ST, playing: window.__lesson.playing, lab: document.querySelector('[data-t="rep"]').textContent }));
check(s.rep === repTo && !s.playing && s.lab.includes(repTo ? 'Về một phân tử' : 'Nhân đôi DNA'), 'Nút nhân đôi giữa lúc đang cuộn: dừng cuộn, đổi xong, không kẹt (rep ' + rep0 + '→' + s.rep + ')');
if (s.rep === 0) { await p.click('[data-t="rep"]'); await p.waitForFunction(() => window.__chuoi.ST.rep === 1, null, { timeout: 60000 }); await p.waitForTimeout(MOTION ? 6000 : 800); check(true, 'nhân đôi lại'); }
// nhân đôi chỉ khi duỗi: rep chỉ đổi khi c = 0 (kiểm tra bằng hàm tính)
await p.click('[data-t="gene"]'); await p.waitForTimeout(400);
check(await p.getAttribute('[data-t="gene"]', 'aria-pressed') === 'true', 'tô sáng gene');
await p.click('[data-t="lab"]'); await p.waitForTimeout(1500);
const labs = await p.evaluate(() => [...document.querySelectorAll('#labels .plabel')].filter((e) => !e.hidden).map((e) => e.querySelector('.t1').textContent));
check(labs.length >= 1, 'tên bộ phận: ' + labs.join(', '));
await snap('explore-tools');
// bàn phím trên thanh trượt
await p.focus('#coil'); const c0 = await p.evaluate(() => window.__chuoi.ST.c); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
const c1 = await p.evaluate(() => window.__chuoi.ST.c); check(c1 > c0 || c0 >= 3, 'bàn phím: mũi tên kéo thanh Duỗi – Cuộn');
await p.click('.explore [data-go]'); await p.waitForSelector('.fish'); await snap('done'); await layout('done');
check(await p.evaluate(() => document.querySelector('.fish').naturalWidth > 0), 'cá heo dùng chung hình của app');
// nút thông tin
await p.click('#b-info'); await p.waitForTimeout(200); check((await p.textContent('#info')).includes('không đúng tỉ lệ'), 'thông tin: hình không đúng tỉ lệ, giản lược');
await snap('info'); await p.keyboard.press('Escape');
// mất mạng: tải lại vẫn chạy
await ctx.setOffline(true);
await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
const off = await p.evaluate(async () => { let a = false; try { const r = await fetch('am/n_dna.mp3'); a = r.ok; } catch (e) { a = false; } return { three: !!window.THREE, app: !!window.__chuoi, a, font: document.fonts.check('16px Nunito') }; });
check(off.three && off.app, 'mất mạng: mô hình vẫn mở');
check(off.a, 'mất mạng: lời đọc vẫn có');
await ctx.setOffline(false);
// Về bài học → đúng Bài 42
await p.click('a.back'); await p.waitForTimeout(2500);
const back = await p.evaluate(() => ({ h: location.hash, t: document.body.textContent.includes('Nhiễm sắc thể và bộ nhiễm sắc thể') }));
check(back.h === '#/khtn-9/bai-42/181' && back.t, 'Về bài học → Bài 42 ' + back.h);
const card = await p.locator('a.mh3d').count(); check(card === 1, 'thẻ mô hình 3D trong Bài 42');
await p.evaluate(() => { const n = document.querySelector('a.mh3d').nextElementSibling; if (n && n.matches('details')) n.open = true; });
await p.waitForTimeout(800);
const simNext = await p.evaluate(() => { const n = document.querySelector('a.mh3d').nextElementSibling; return !!n && (n.matches('[data-sim="w42-pack"]') || !!n.querySelector('[data-sim="w42-pack"]')); });
check(simNext, 'thẻ nằm ngay trước thí nghiệm w42-pack, thí nghiệm vẫn mở được');
check(!errs.length, 'không lỗi bảng điều khiển ' + errs.slice(0, 3).join(' | '));
console.log(N, W + '×' + H, 'ĐẠT', ok.length, 'LỖI', bad.length, JSON.stringify(bad));
await b.close();

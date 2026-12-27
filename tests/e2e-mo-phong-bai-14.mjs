/* Chạy hết bài mô hình Bài 14 qua máy chủ thử (node tools/may-chu-thu.mjs 8790, có CSP như thật).
   Dùng: node tests/e2e-mo-phong-bai-14.mjs 1366 700 a   (thêm 'motion' để chạy cả chuyển động) */
import { chromium } from 'playwright';
import os from 'node:os'; import fs from 'node:fs';
const [W, H, N, MOTION] = [+process.argv[2] || 1366, +process.argv[3] || 700, process.argv[4] || 'x', process.argv[5] === 'motion'];
const BASE = process.env.URL || 'http://localhost:8790/';
const SHOTS = process.env.SHOTS || os.tmpdir() + '/e2e-bai14'; fs.mkdirSync(SHOTS, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, reducedMotion: MOTION ? 'no-preference' : 'reduce' });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', (e) => errs.push('PE ' + e)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
const ok = [], bad = []; const check = (c, m) => (c ? ok : bad).push(m);
let shot = 0; const snap = async (n) => { await p.waitForTimeout(300); await p.screenshot({ path: `${SHOTS}/${N}_${String(++shot).padStart(2, '0')}_${n}.jpg`, quality: 70 }); };
async function layout(tag) {
  const r = await p.evaluate(() => {
    const out = { scroll: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1, small: [], covered: [] };
    const L = document.querySelector('#lesson'); out.lesson = L.scrollHeight - L.clientHeight;
    const v = document.querySelector('#view').getBoundingClientRect(); out.view = [Math.round(v.width), Math.round(v.height)];
    for (const el of document.querySelectorAll('button, a.back, input[type=range]')) {
      if (el.closest('dialog') || el.closest('[hidden]') || !el.offsetParent) continue;
      const rc = el.getBoundingClientRect(); if (rc.width === 0) continue;
      if (rc.left < -0.5 || rc.right > innerWidth + 0.5 || rc.top < -0.5 || rc.bottom > innerHeight + 0.5) out.covered.push('tràn:' + (el.textContent || el.id).trim().slice(0, 16));
      if (rc.height < 43.5) out.small.push((el.textContent || el.id).trim().slice(0, 20) + ':' + rc.height.toFixed(0));
      const hit = document.elementFromPoint(rc.left + rc.width / 2, rc.top + rc.height / 2);
      if (!hit || !(hit === el || el.contains(hit))) out.covered.push((el.textContent || el.id).trim().slice(0, 20));
    }
    return out;
  });
  check(!r.scroll, tag + ': không cuộn trang');
  check(r.lesson <= 1, tag + ': bảng bài vừa khung (dư ' + r.lesson + ' px)');
  check(!r.small.length, tag + ': nút ≥ 44 px ' + r.small.join(','));
  check(!r.covered.length, tag + ': nút không bị che ' + r.covered.join(','));
  check(Math.min(...r.view) >= 200, tag + ': mô hình không bị ép quá nhỏ ' + r.view.join('×'));
}
await p.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(2500);
await p.goto(BASE + 'mo-phong/bai-14/', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(2500);
check(await p.evaluate(() => !!window.THREE && !!window.EVPH && !!window.__gen), 'trang chạy với CSP (three.js, phản hồi dùng chung, app.js là tệp riêng)');
check(await p.evaluate(() => document.querySelector('#b-cc').getAttribute('aria-pressed') === 'true'), 'phụ đề bật sẵn');
await p.click('#b-mute'); check(await p.getAttribute('#b-mute', 'aria-pressed') === 'true', 'nút tắt tiếng');
check((await p.textContent('.draft')).includes('Bản nháp'), 'nhãn bản nháp');
await snap('start'); await layout('start');
await p.focus('[data-go]'); await p.keyboard.press('Enter');
await p.waitForSelector('.scene'); check(true, 'bàn phím: Enter mở phần mở đầu');
await snap('scene1'); await layout('scene');
// tắt tiếng vẫn chạy: cảnh tự sang cảnh 2 theo phụ đề
await p.waitForSelector('text=Mở đầu 2/4', { timeout: 20000 }).then(() => check(true, 'mở đầu tự chuyển khi tắt tiếng'), () => check(false, 'mở đầu tự chuyển khi tắt tiếng'));
await p.click('[data-skip]'); await p.waitForSelector('text=When is the current zero?');
await layout('predict');
await p.click('.opt[data-a="para"]'); await p.waitForTimeout(250);
const sel = await p.evaluate(() => { const b = document.querySelector('.opt[data-a="para"]'); return { sel: b.classList.contains('sel'), pr: b.getAttribute('aria-pressed'), mk: getComputedStyle(b.querySelector('.mk')).display, txt: document.querySelector('.step').textContent }; });
check(sel.sel && sel.pr === 'true' && sel.mk !== 'none', 'dự đoán: nút chọn đậm, có ✓');
check(!/Excellent|Good try|Almost|Well done/.test(sel.txt), 'dự đoán: chưa báo đúng sai');
await snap('predict'); await layout('predict-chon');
await p.click('.predict [data-go]'); await p.waitForSelector('text=Bắt đầu quan sát'); await p.click('[data-go]');
const EXP = [{ deg: 0, lines: 'most', cur: 'zero', count: 18 }, { deg: 90, lines: 'none', cur: 'max', count: 0 }, { deg: 180, lines: 'most', cur: 'zero', count: 18 }, { deg: 270, lines: 'none', cur: 'opp', count: 0 }];
let dir90 = 0; const PR = [];
for (let k = 0; k < 4; k++) {
  const E = EXP[k];
  // khi khung đang quay: chưa có nút trả lời
  const locked = await p.evaluate(() => window.__gen.M.mode === 'goto' ? document.querySelectorAll('.opt').length === 0 : null);
  if (locked !== null) check(locked, `vị trí ${E.deg}: khoá nút khi khung đang quay`);
  await p.waitForSelector('text=Field lines through the coil?', { timeout: MOTION ? 120000 : 30000 });
  const st = await p.evaluate(() => ({ S: window.__gen.S(), mode: window.__gen.M.mode, m: document.querySelector('#m-lines').textContent, fr: document.querySelector('#freeze').hidden, bulb: +getComputedStyle(document.querySelector('#m-bulb')).getPropertyValue('--b') }));
  check(st.mode === 'freeze' && !st.fr, `vị trí ${E.deg}: dừng hình, có nhãn dừng hình`);
  check(st.S.deg === E.deg, `vị trí ${E.deg}: góc ${st.S.deg}`);
  check(st.S.count === E.count && +st.m === E.count, `vị trí ${E.deg}: ${st.S.count} đường sức (màn hình ${st.m})`);
  if (E.cur === 'zero') check(st.S.i === 0 && st.bulb < 0.01, `vị trí ${E.deg}: dòng điện 0, đèn tắt (${st.bulb})`);
  else { check(Math.abs(Math.abs(st.S.i) - st.S.n / 0.4) < 1e-9 && Math.abs(st.bulb - st.S.bright) < 0.01 && st.bulb > 0.6, `vị trí ${E.deg}: dòng điện lớn nhất, đèn sáng nhất (${st.bulb.toFixed(2)})`); if (k === 1) dir90 = Math.sign(st.S.i); else check(Math.sign(st.S.i) === -dir90, '270° ngược chiều 90°'); }
  check(await p.locator('text=What is the current?').count() === 0, `vị trí ${E.deg}: câu 2 chưa hiện`);
  await snap(`p${E.deg}-q1`); await layout(`p${E.deg}-q1`);
  const wrong = E.lines === 'most' ? 'none' : 'most';
  await p.click(`.opt[data-a="${wrong}"]`); await p.waitForTimeout(250);
  let f = await p.evaluate(() => ({ c: document.querySelector('.fb').className, t: document.querySelector('.fb').textContent, hid: document.querySelector('.q .row').hidden }));
  check(f.c.includes('fb--no') && f.t.includes('✗') && /Good try!|Almost!/.test(f.t) && f.hid, `vị trí ${E.deg}: sai → cam đỏ, ✗, chưa có Tiếp`);
  check(!/Most lines|No lines|Nhiều nhất|Không có/.test(f.t), `vị trí ${E.deg}: gợi ý không lộ đáp án`);
  if (k === 0) { await snap('sai'); await layout('sai'); }
  await p.click(`.opt[data-a="${E.lines}"]`); await p.waitForTimeout(250);
  f = await p.evaluate(() => ({ c: document.querySelector('.fb').className, t: document.querySelector('.fb').textContent, hid: document.querySelector('.q .row').hidden }));
  check(f.c.includes('fb--ok') && f.t.includes('✓') && !f.hid, `vị trí ${E.deg}: đúng → xanh lá, ✓, có Tiếp`);
  PR.push((f.t.match(/Excellent!|Well done!|Great job!/) || ['?'])[0]);
  if (k === 0) { await snap('dung'); await layout('dung'); }
  await p.waitForTimeout(1200); check(await p.locator('text=What is the current?').count() === 0, `vị trí ${E.deg}: không tự chuyển trang`);
  await p.click('.q [data-go]'); await p.waitForSelector('text=What is the current?');
  await layout(`p${E.deg}-q2`);
  if (k === 3) { await p.click('.opt[data-a="same"]'); await p.waitForTimeout(200); check((await p.textContent('.fb')).includes('90°'), '270°: sai chiều → gợi ý so với 90°'); }
  else { await p.click(`.opt[data-a="${E.cur === 'zero' ? 'max' : 'zero'}"]`); await p.waitForTimeout(200); check((await p.textContent('.fb')).includes('lamp'), `vị trí ${E.deg}: gợi ý nhìn đèn và đồ thị`); }
  await p.click(`.opt[data-a="${E.cur}"]`); await p.waitForTimeout(250);
  check((await p.getAttribute('.fb', 'class')).includes('fb--ok'), `vị trí ${E.deg}: câu 2 đúng`);
  PR.push((((await p.textContent('.fb')).match(/Excellent!|Well done!|Great job!/)) || ['?'])[0]);
  await p.click('.q [data-go]');
}
check(PR.slice(0, 3).join() === 'Excellent!,Well done!,Great job!', 'khen luân phiên: ' + PR.slice(0, 4).join(', '));
await p.waitForSelector('.summary'); const sum = await p.textContent('.summary');
check(sum.includes('No current') && sum.includes('Maximum') && sum.includes('Khung song song'), 'tổng kết: No current, Maximum, so với dự đoán');
await snap('summary'); await layout('summary');
await p.click('.summary [data-go]'); await p.waitForSelector('.chip'); await layout('explain');
await p.click('.chip[data-i="3"]'); await p.waitForTimeout(150); check((await p.textContent('.hint')).includes('Chưa đúng'), 'ghép câu: sai có gợi ý');
for (let i = 0; i < 5; i++) await p.click(`.chip[data-i="${i}"]`);
check((await p.textContent('.built')).trim() === 'The coil rotates, so the number of field lines through it changes. This produces an alternating current.', 'ghép đúng câu kết luận');
await snap('explain'); await layout('explain-xong');
await p.click('text=Tự khám phá'); await p.waitForSelector('#x-speed'); await snap('explore'); await layout('explore');
await p.$eval('#x-speed', (e) => { e.value = 0; e.dispatchEvent(new Event('input')); }); await p.waitForTimeout(300);
let s = await p.evaluate(() => window.__gen.S()); check(s.i === 0 && s.n === 0, 'tốc độ 0: khung đứng yên, không có dòng điện');
check((await p.textContent('#freeze')).includes('đứng yên'), 'nhãn khung đứng yên');
await p.$eval('#x-angle', (e) => { e.value = 90; e.dispatchEvent(new Event('input')); }); await p.waitForTimeout(300);
s = await p.evaluate(() => window.__gen.S()); check(s.deg === 90 && s.i === 0, 'đứng yên ở 90° vẫn không có dòng điện');
await p.$eval('#x-speed', (e) => { e.value = 16; e.dispatchEvent(new Event('input')); }); await p.waitForTimeout(300);
s = await p.evaluate(() => window.__gen.S()); check(s.n === 1.6 && s.f > 0.4, 'quay nhanh: tần số tăng');
await p.click('#x-run'); await p.waitForTimeout(200); check(await p.evaluate(() => window.__gen.M.mode === 'freeze'), 'Dừng hình');
await p.focus('#x-angle'); const a0 = await p.evaluate(() => window.__gen.S().deg); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
check(await p.evaluate(() => window.__gen.S().deg) !== a0, 'bàn phím: mũi tên đổi góc quay');
// tên bộ phận: chạm nam châm
let lab = { h: true, t: '' };
for (const part of ['magnet', 'lamp', 'boiler', 'turbine']) {
  for (const dy of [30, 0, 50]) {
    const pt = await p.evaluate(([part, dy]) => { const s = window.__lesson.C.screenOf(part); const r = document.querySelector('#view').getBoundingClientRect(); return s && { x: r.left + s.x, y: r.top + s.y + dy }; }, [part, dy]);
    if (!pt) continue; await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(400);
    lab = await p.evaluate(() => ({ h: document.querySelector('#plabel').hidden, t: document.querySelector('#plabel').textContent }));
    if (!lab.h) break;
  }
  if (!lab.h) break;
}
check(!lab.h && /\//.test(lab.t), 'chạm bộ phận trên mô hình: hiện tên Anh – Việt – phiên âm (' + lab.t + ')');
for (const k of ['coil', 'magnet', 'lines', 'rings', 'brushes', 'shaft', 'lamp', 'turbine', 'boiler']) { await p.evaluate((k) => window.__showPart(k), k); }
const shaft = await p.evaluate(() => { window.__showPart('shaft'); return document.querySelector('#plabel').textContent; });
check(shaft.includes('/ʃɑːft/'), 'phiên âm shaft /ʃɑːft/');
await snap('part');
await p.click('.explore [data-go]'); await p.waitForSelector('.fish'); await snap('done'); await layout('done');
check(await p.evaluate(() => document.querySelector('.fish').naturalWidth > 0), 'cá heo dùng chung hình của app');
await p.click('#b-info'); await p.waitForTimeout(200); const info = await p.textContent('#info');
check(info.includes('nhiều vòng dây') && info.includes('cuộn dây đứng yên') && info.includes('đèn vẫn sáng'), 'thông tin: nhiều vòng dây, nam châm quay, dừng hình');
await p.keyboard.press('Escape');
await ctx.setOffline(true);
await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
const off = await p.evaluate(async () => { let a = false; try { a = (await fetch('am/e_coil.mp3')).ok; } catch (e) { a = false; } return { app: !!window.__gen, a }; });
check(off.app, 'mất mạng: mô hình vẫn mở'); check(off.a, 'mất mạng: lời đọc vẫn có');
await ctx.setOffline(false);
await p.click('a.back'); await p.waitForTimeout(2500);
const back = await p.evaluate(() => ({ h: location.hash, t: document.body.textContent.includes('Cảm ứng điện từ') }));
check(back.h === '#/khtn-9/bai-14/71' && back.t, 'Về bài học → Bài 14 ' + back.h);
const order = await p.evaluate(() => { const c = document.querySelector('a.mh3d'), n = c && c.nextElementSibling; if (!n) return 'thiếu'; if (n.matches('details.gd-fold')) { n.open = true; } return 'ok'; });
await p.waitForTimeout(800);
const simNext = await p.evaluate(() => { const n = document.querySelector('a.mh3d').nextElementSibling; return n.matches('[data-sim="em-generator"]') || !!n.querySelector('[data-sim="em-generator"]'); });
check(order === 'ok' && simNext, 'thẻ mô hình nằm ngay trước thí nghiệm em-generator, thí nghiệm vẫn mở được');
check(!errs.length, 'không lỗi bảng điều khiển ' + errs.slice(0, 3).join(' | '));
console.log(N, W + '×' + H, 'ĐẠT', ok.length, 'LỖI', bad.length, JSON.stringify(bad));
await b.close();

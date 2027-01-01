/* Chạy hết các trang dựng theo tệp mẫu của giáo viên (11 mô hình) qua máy chủ thử (node tools/may-chu-thu.mjs 8790, CSP như thật).
   Dùng: node tests/e2e-mo-phong-mau.mjs <bai> 1366 700 a [motion | 2d] */
import { chromium } from 'playwright'; import { NHIEM_VU } from './mo-phong-thao-tac.mjs'; import os from 'node:os'; import fs from 'node:fs';
const [, , bai = 'bai-24-26-27', W0, H0, N = 'x', MODE] = process.argv, W = +W0 || 1366, H = +H0 || 700, MOTION = MODE === 'motion', Q = MODE === '2d' ? '?2d' : '';
const keoTha = async (k, dx, dy) => { const q = await p.evaluate((k) => { const b = document.querySelector('#stage').getBoundingClientRect(), v = __d.vatKeo(); if (!v || v[0] !== k) return null; const s = __d.scr(v[1]); return [b.left + s[0], b.top + s[1]]; }, k); check(!!q, 'cầm được ' + k); if (!q) return; const az = await p.evaluate(() => __d.G.az); await p.mouse.move(...q); await p.mouse.down(); await p.mouse.move(q[0] + dx / 2, q[1] + dy / 2, { steps: 4 }); await p.mouse.move(q[0] + dx, q[1] + dy, { steps: 4 }); await w(200); await p.mouse.up(); check(await p.evaluate(() => __d.G.az) === az, 'kéo ' + k + ' không làm xoay cảnh'); };   // kéo bằng tay rồi thả, kể cả thả ngoài màn hình
const DAU = MOTION ? -1 : 0;   // có chuyển động thì hình bắt đầu quay từ chỗ trống (−1)
const B = { 'bai-14': { n: 4, ve: [[14, 71]], cau: 'The current is zero when the most field lines pass through the coil.' },
  'bai-24-26-27': { n: 5, ve: [[24, 111], [26, 118], [27, 123]], cau: 'Vinegar is sour because acetic acid has a COOH group.' },
  'bai-38-39-40': { n: 5, ve: [[38, 167], [39, 171], [40, 175]], cau: 'A gene is copied into messenger RNA. The RNA leaves the nucleus. A ribosome reads it to make a protein.' },
  'bai-42': { ve: [[42, 181]] }, 'bai-30': { ve: [[30, 135]], T: [['#ji', 2, 3, /^Nhỏ iodine/], ['#je', 3.4, 4, /^Thêm enzyme/]] },
  'bai-34': { ve: [[34, 150]], T: [['#j1', 0, 1, /tan dần trong nước/], ['#j2', 1, 2, /^Nước rút đi/], ['#j3', 2, 4, /^Từng lớp mỏng/]] },
  'bai-18-20': { ve: [[18, 87], [20, 97]], T: [['#j1', 0, 1, /^Khi có lực ấn/], ['#j2', 1, 2, /nấu chảy nhôm/], ['#j3', 2, 3, /^Lực ấn hai bên/]] },
  'bai-43': { ve: [[43, 186]], T: [['#j1', 0, 1, /nhân đôi/], ['#j2', 1, 2, /^Ở kì sau/], ['#j3', 2, 4, /^Giảm phân diễn ra/]] },
  'bai-25': { ve: [[25, 114]], T: [['#j1', 0, 1, /ba lớp/], ['#j2', 1, 2, /khoan qua/], ['#j3', 2, 4, /theo ống đi lên/]] },
  'bai-17': { ve: [[17, 82]], T: [['#j1', 0, 1, /trục chính/], ['#j2', 1, 2, /hộp số/], ['#j3', 2, 3, /nam châm quay/]] },
  'bai-20': { ve: [[20, 98]], T: [['#j1', 0, 1, /^Không khí nóng/], ['#j2', 1, 2, /^Khí CO phản ứng/], ['#j3', 2, 4, /^Đá vôi bị phân huỷ/]] },
  'bai-3': { ve: [[3, 19]], T: [] },
  'bai-46': { ve: [[46, 197, 198]], T: [['#j1', 0.22, 1, /^Mất đoạn/], ['#j2', 1.22, 2, /^Lặp đoạn/], ['#j3', 2.22, 3, /^Đảo đoạn/], ['#j4', 3.22, 4, /^Chuyển đoạn/]] },
  'bai-6': { ve: [[6, 33]], T: [['#j1', 1, 1, /lõi ở giữa/], ['#j2', 1, 3, /góc khúc xạ cũng tăng/], ['#j3', 3, 4, /lặp lại rất nhiều lần/]] },
  'toan-31-32': { ve: [], T: [['#j3', DAU, 2, /hai hình tròn bằng nhau|cách tâm/]] },
  'bai-31': { ve: [[31, 139]], T: [['#j1', 1.02, 2, /đông tụ/], ['#j2', 2.4, 3, /Acid cũng/], ['#j3', 3.36, 4, /phân huỷ/]] },
  'toan-11-12': { mon: 'toan-9', ve: [[12, 74], [11, 72]], T: [['#j1', DAU, 1, /vuông ở đỉnh B|bảy mươi/], ['#j2', 1.44, 4, /Chân đỉnh tháp|giác kế/]] },
  'bai-21': { ve: [[21, 100], [35, 156]], T: [['#j1', 0.56, 1, /./], ['#j2', 1.56, 2, /./], ['#j3', 2.28, 3, /./]] },
  'bai-16': { ve: [[16, 76]], T: [['#j1', 0, 1, /bốc hơi/], ['#j2', 1.05, 2, /ngưng tụ/], ['#j3', 2, 3, /thành mưa/], ['#j4', 3, 4, /khép kín/]] },
  'toan-18': { mon: 'toan-9', ve: [[18, 8]], T: [['#j1', 0, 2, /gốc toạ độ O|hai trăm|một trăm/], ['#j2', 2.56, 4, /quay xuống|bốn mét/]] },
  'bai-49': { ve: [[49, 213]], T: [['#j1', 0, 1, /thân cây sáng|vỏ cây sẫm/], ['#j2', 1.05, 2, /Chim ăn/], ['#j3', 2.05, 4, /truyền gene|phổ biến/]] },
  'bai-48': { ve: [[48, 207]], T: [['#j1', 0, 1, /ghép gene đích/], ['#j2', 1, 2, /cài vào hệ gene/], ['#j3', 2, 3, /mô sẹo/]] },
  'bai-22-23': { ve: [[22, 105], [23, 108]], T: [['#j1', 0, 1, /./], ['#j2', 2.5, 3, /./], ['#j3', 3.2, 4, /./]] },
  'bai-28': { ve: [[28, 129]], T: [['#j1', DAU, 0, /./], ['#j2', 1.5, 2, /./], ['#j3', 3.12, 4, /./]] },
  'bai-51': { ve: [[51, 219]], T: [['#j1', 0, 1, /./], ['#j2', 1.1, 3, /./], ['#j3', 3.1, 4, /./]] },
  'bai-7': { ve: [[7, 39]], T: [['#j1', 0, 3, /bị khúc xạ/], ['#j3', 3, 4, /gửi tia đỏ/]] },
  'bai-32': { ve: [[32, 144, 143]], T: [['#j1', 0.45, 1, /mắt xích/], ['#j2', 1, 2, /lưu huỳnh/], ['#j3', 2.33, 3, /^Kéo cao su/]] },
  'bai-35': { ve: [[35, 157]], T: [['#j3', 3, 4, /đào than/]] },
  'bai-5': { ve: [[5, 28]], T: [['#j1', 0, 1, /./], ['#j2', 1.5, 3, /./], ['#j3', 3.1, 4, /./]] },
  'bai-29': { ve: [[29, 133, 133]], T: [['#j1', DAU, 0, /./], ['#j2', 0, 1, /./], ['#j3', 1, 2, /./]] },
  'bai-33': { ve: [[33, 147, 147], [33, 146, 146]], T: [['#j1', DAU, 0, /./], ['#j2', .5, 1.02, /./], ['#j3', 1.5, 3, /./]] },
  'bai-4': { ve: [[4, 23, 23], [4, 22, 22]], T: [['#j1', DAU, 0, /./], ['#j2', 1, 2, /./], ['#j3', 2, 3, /./]] },
  'bai-44': { ve: [[44, 193, 193], [44, 192, 192]], T: [['#j1', DAU, 0, /./], ['#j2', 1, 2, /./], ['#j3', 2, 3, /./]] },
  'bai-41': { ve: [[41, 179, 179], [41, 178, 178]], T: [['#j1', 0, 1, /./], ['#j2', 1, 2, /./], ['#j3', 2, 3, /./]] },
  'bai-45': { ve: [[45, 194, 194], [45, 196, 196], [45, 195, 195]], T: [['#j1', DAU, 1, /./], ['#j2', 1.2, 2, /./], ['#j3', 2.22, 4, /./]] },
  'bai-50': { ve: [[50, 214, 214], [50, 217, 217], [50, 215, 215]], T: [['#j1', MOTION ? -.6 : 0, 1, /./], ['#j2', 1, 2, /./], ['#j3', 2, 4, /./]] },
  'bai-15': { ve: [[15, 72, 72], [15, 74, 74], [15, 73, 73]], T: [['#j1', 0, 1, /./], ['#j2', 1, 2, /./], ['#j3', 2, 3, /./]] },
  'bai-47': { ve: [[47, 206, 206], [47, 203, 202]], T: [['#j1', 0, 1, /./], ['#j2', 1, 2, /./], ['#j3', 2, 3, /./]] },
  'bai-1': { ve: [[1, 7, 6], [1, 10, 9], [1, 8, 7]], T: [['#j1', 0, 1, /./], ['#j2', 1, 2, /./], ['#j3', 3, 4, /./]] },
  'bai-13': { ve: [[13, 65, 65]], T: [['#j1', .55, 1, /./], ['#j2', 1.55, 2, /./], ['#j3', 2.55, 3, /./]] },
  'bai-11-12': { ve: [[11, 55, 55], [12, 61, 61]], T: [['#j1', .55, 1, /./], ['#j2', 1.55, 2, /./], ['#j3', 2.55, 4, /./]] },
  'bai-19': { ve: [[19, 93, 93]], T: [['#j1', .55, 1, /./], ['#j2', 1.55, 2, /./], ['#j3', 2.55, 3, /./]] },
  'bai-8-9': { ve: [[8, 41, 41], [9, 48, 48]], T: [['#j1', .6, 1, /./], ['#j2', 1.35, 2, /./], ['#j3', 2.56, 3, /./]] },
  'toan-22-23-24': { ve: [], T: [['#j1', .04, 1, /./], ['#j2', 2.56, 3, /./], ['#j3', 3.56, 4, /./]] },
  'toan-30': { ve: [], T: [['#j1', .55, 1, /./], ['#j2', 2.6, 3, /./], ['#j3', 3, 4, /./]] },
  'toan-115': { ve: [], T: [['#j1', 0, 1, /./], ['#j2', 2, 3, /./], ['#j3', 3, 4, /./]] },
  'bai-10': { ve: [[10, 51, 51]], T: [['#j1', 0, 1, /./], ['#j2', 1.6, 3, /./], ['#j3', 3.6, 4, /./]] },
  'toan-25-26': { ve: [], T: [['#j1', 0, 1, /./], ['#j2', 2, 3, /./], ['#j3', 3, 4, /./]] },
  'bai-36-37': { ve: [[36, 159, 159], [37, 163, 163]], T: [['#j1', 0, 1, /./], ['#j2', 1, 2, /./], ['#j3', 3, 4, /./]] },
  'toan-10': { mon: 'toan-9', ve: [[10, 60, 60]], T: [['#j1', 0, 1, /./], ['#j2', 1, 2, /./], ['#j3', 3, 4, /./]] },
  'bai-02': { ve: [[2, 15]], T: [['#j1', -.6, 1, /./], ['#j2', 1, 2, /./], ['#j3', 2, 3, /./]] } }[bai];
if (!B.cau) { B.n = 5; B.moi = true; B.cau = new Function('return ' + fs.readFileSync(new URL('../tools/mo-phong/' + bai + '/src/main.js', import.meta.url), 'utf8').match(/const SEN=(\[.*?\]),MIX/)[1])().join(' '); }
const BASE = process.env.URL || 'http://localhost:8790/', SHOTS = os.tmpdir() + '/e2e-mau'; fs.mkdirSync(SHOTS, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, reducedMotion: MOTION ? 'no-preference' : 'reduce' }), p = await ctx.newPage(); p.setDefaultTimeout(+process.env.CHO || 60000);
const errs = [], ok = [], bad = [], check = (c, m) => (c ? ok : bad).push(m); p.on('pageerror', (e) => errs.push('PE ' + e)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
let sh = 0; const snap = async (t) => { await p.waitForTimeout(200); await p.screenshot({ path: `${SHOTS}/${bai}_${N}_${String(++sh).padStart(2, '0')}_${t}.jpg`, quality: 70 }); }, w = (ms) => p.waitForTimeout(ms);
async function layout(tag) {
  const r = await p.evaluate(() => {
    const mo = document.querySelector('#them[aria-expanded="true"]'); const o = { mo: !!mo, scroll: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1, small: [], cov: [] }, L = document.querySelector('.card'); o.du = L.offsetParent ? L.scrollHeight - L.clientHeight : 0;
    for (const el of document.querySelectorAll('button, a.bk, input[type=range]')) { if (el.closest('dialog') || el.closest('[hidden]') || !el.offsetParent || getComputedStyle(el).visibility === 'hidden' || (mo && el.closest('.opts, #scr label'))) continue; const c = el.getBoundingClientRect(); if (!c.width) continue; const t = (el.textContent || el.id).trim().slice(0, 18);
      if (c.left < -.5 || c.right > innerWidth + .5 || c.top < -.5 || c.bottom > innerHeight + .5) o.cov.push('tràn:' + t); if (c.height < (el.type === 'range' ? 39.5 : 43.5)) o.small.push(t + Math.round(c.height)); const h = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2); if (!h || !(h === el || el.contains(h))) o.cov.push(t); }
    return o; });
  check(!r.scroll, tag + ': không cuộn trang'); check(r.mo || r.du <= 1, tag + ': bảng bài vừa khung (dư ' + r.du + ')'); check(!r.small.length, tag + ': nút ≥ 44 px ' + r.small); check(!r.cov.length, tag + ': nút không bị che ' + r.cov);
}
const nut = async (s) => { if (MOTION) await p.waitForFunction((s) => { const e = document.querySelector(s); return e && !e.disabled && e.offsetParent; }, s); return p.click(s, { force: MOTION }); }, /* nút nhún nhẹ khi ngồi yên lâu nên không chờ đứng yên */ sp = () => p.evaluate(() => __d.S.p), tab = (n) => p.locator('#steps [data-s="' + n + '"]').getAttribute('aria-current');
await p.goto(BASE, { waitUntil: 'domcontentloaded' }); await w(2500);
await p.goto(BASE + 'mo-phong/' + bai + '/' + Q + (B.ve.length ? '#bai-' + B.ve.at(-1)[0] : ''), { waitUntil: 'load' }); await p.waitForFunction(() => window.__d); await w(800);
const doc = []; await p.exposeFunction('__ghi', (k) => { doc.push(k); }); await p.evaluate(() => { const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { __ghi(document.querySelector('#subt').textContent); return o.call(this); }; });
const nghe = async (re, m, t = 15000) => { const h = Date.now() + t; while (Date.now() < h) { if (doc.some((x) => re.test(x))) return check(true, m); await w(150); } check(false, m + ' — đã đọc: ' + doc.slice(-3).join(' / ')); };
if (process.env.NHE) await p.evaluate(() => document.querySelector('#qual')?.click());   // máy thử chậm: dùng chế độ hình Nhẹ có sẵn trong trang
await snap('dau'); await layout('đầu'); await p.focus('#begin'); await p.keyboard.press('Enter');
if (MOTION) { await w(1500); check(await p.locator('#cap:not([hidden])').count() === 1 && doc.length > 0, 'mở đầu có thuyết minh'); await snap('mo'); await layout('mở đầu'); await nut('#skip'); }
await p.waitForSelector('.opts .o'); check(await tab(0) === 'step', 'bốn mục hiện, đang ở Dự đoán'); await layout('dự đoán'); await nghe(/Theo em|Khung dây quay|\?/, 'Dự đoán: đọc câu hỏi');
await nut('.o[data-p="2"]'); await nghe(/nút màu cam/, 'chọn xong: bảo bấm nút nào'); check(await p.locator('.o[aria-pressed="true"]').count() === 1, 'dự đoán đổi màu'); await layout('dự đoán xong'); await snap('dudoan');
for (const [n, re] of [[2, /ghép/], [3, /Đến lượt em/], [1, B.moi ? /./ : /Đây là|vuông góc/]]) { doc.length = 0; await nut('#steps [data-s="' + n + '"]'); check(await tab(n) === 'step', 'bấm mục ' + n + ' là chuyển ngay'); await nghe(re, 'mục ' + n + ': có thuyết minh'); }
/* quan sát: sai, đúng, nghe lí do */
for (let k = 0; k < B.n; k++) {
  await p.waitForFunction(() => { const x = document.querySelector('[data-c="0"]'); return x && !x.disabled; }, null, { timeout: 120000 }); if (bai !== 'bai-14') check(Math.abs(await sp() - (bai === 'bai-42' ? Math.min(3, k) : k)) < 1e-6, `mức ${k + 1}: đúng mức`); await layout('mức ' + (k + 1)); await snap('muc' + (k + 1));
  const L = await p.evaluate(() => document.querySelectorAll('.q').length);
  for (let c = 0; c < L; c++) {
    const dung = await p.evaluate((c) => (__d.S.q ? __d.S.q[c] : __d.S.pos % 2), c), I = `[data-c="${c}"]`;
    if (k === 0) doc.length = 0; await nut(I + `[data-v="${1 - dung}"]`); check((await p.textContent('#fb')).includes('Chưa đúng') && await p.locator('#nx').evaluate((e) => getComputedStyle(e).visibility) === 'hidden', `mức ${k + 1}.${c + 1}: sai → nhắc, chưa có Tiếp`); if (k === 0) { await nghe(/^(Em|So|Kéo) /, `mức 1.${c + 1}: sai thì đọc gợi ý`, 20000); await layout('sai'); }
    if (k === 0) doc.length = 0; await nut(I + `[data-v="${dung}"]`); check(await p.locator('#fb.ok').count() === 1, `mức ${k + 1}.${c + 1}: đúng → khen`); if (k === 0) { await nghe(c < L - 1 ? /^Câu tiếp theo/ : /bấm Tiếp/, `mức 1.${c + 1}: đúng thì đọc lí do rồi bảo làm gì tiếp`, 25000); if (c === L - 1) await nut('#snd'); }
  }
  await layout(`mức ${k + 1} đúng`); await nut('#nx');
}
check(await p.locator('.scr .big').count() === 1, 'tổng kết'); await layout('tổng kết'); await snap('tongket'); await nut('#nx'); await nut('.bank [data-i="3"]'); check((await p.textContent('#tip')).length > 5, 'ghép sai có gợi ý'); await layout('ghép câu'); for (let i = 0; i < 5; i++) await nut(`.bank [data-i="${i}"]`);
check((await p.textContent('.scr .k')).trim() === B.cau, 'đúng câu kết luận'); await layout('câu'); await snap('cau'); await nut('#nx'); await layout('khám phá'); await nut('#snd');
/* ba nhiệm vụ: chưa làm thì chưa tính, làm đúng thì sang nhiệm vụ sau */
{ const src = fs.readFileSync(new URL('../tools/mo-phong/' + bai + '/src/main.js', import.meta.url), 'utf8'), DK = [...src.match(/nhiemVu\(\[(.*)\],\{(?:can:\{.*?\},)?mo/)[1].matchAll(/\[\(\)=>(.*?),'([^']+)'\]/g)], so = () => p.evaluate(() => __d.NHV.i); check(DK.length === 3 && await so() === 0, 'có ba nhiệm vụ, chưa tính khi em chưa làm');
  const CAN = Object.fromEntries([...(src.match(/\{can:\{(.*?)\},mo:/)?.[1] || '').matchAll(/(\d):'([^']+)'/g)].map((m) => [m[1], m[2]])), thay = () => p.$$eval('#scr button, #scr input', (L) => L.filter((e) => e.offsetParent && e.getAttribute('aria-pressed') !== 'true').map((e) => e.id || e.dataset.t));
  check((await p.getAttribute('#them', 'aria-expanded')) === 'false', 'Khám phá: lúc đầu thu gọn');
  for (const [i, [, dk, chu]] of DK.entries()) { if (await p.getAttribute('#them', 'aria-expanded') === 'true') await p.click('#them'); const T0 = await thay(), can = CAN[i]; check(!can || await p.locator(can).isVisible(), 'nhiệm vụ ' + (i + 1) + ': nút cần dùng hiện ngay ' + (can || '')); check(T0.length <= 2 + [can, CAN[i - 1]].filter((x, j, L) => x && L.indexOf(x) === j).reduce((a, x) => a + (/data-t/.test(x) ? 2 : 1), 0), 'nhiệm vụ ' + (i + 1) + ': chỉ hiện nút cần thiết (' + T0 + ')'); check(await p.locator('#nv').isVisible(), 'thấy được khung nhiệm vụ ' + (i + 1)); check((await p.textContent('#nv')).includes(chu), 'hiện nhiệm vụ ' + (i + 1));
    if (NHIEM_VU[bai]) await NHIEM_VU[bai][i](p);
    else if (bai === 'bai-14') { if (i < 2) await p.$eval('#ang', (e, g) => { e.value = g; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change')); }, i ? 90 : 0); else { await p.$eval('#spd', (e) => { e.value = 4; e.dispatchEvent(new Event('input', { bubbles: true })); }); if (!(await p.evaluate(() => __d.S.play))) await p.click('#play'); } }
    else if (/MS&&/.test(dk)) { await p.click('#j3'); await p.waitForFunction(() => __d.S.p > 3.95 && !__d.tween, null, { timeout: 90000 }); }
    else if (/eco===1/.test(dk)) await p.click('#ja');
    else if (/^RU$/.test(dk)) { const n = p.locator('[data-t="R+"],[data-t="m+"],[data-t="h+"]').first(); await n.click(); await n.click(); }
    else if (/DM\.n===4/.test(dk)) for (let i = 0; i < 3; i++) await nut('[data-t="n+"]');
    else if (/DM\.i===60/.test(dk)) await nut('[data-t="n+"]');
    else if (/U\.hitH/.test(dk)) { await keoTha('bua', 0, -400); }
    else if (/U\.hitE/.test(dk)) { await nut('[data-t="n+"]'); await w(500); check(await p.evaluate(() => __d.U.m) === 40, 'đổi sang búa 40 kg'); await keoTha('bua', 0, -400); }
    else if (/BAN\.trung/.test(dk)) { await nut('#jb'); await p.waitForFunction(() => __d.vatKeo()?.[0] === 'day', null, { timeout: 60000 }); await w(600); await keoTha('day', -300, 0); }
    else if (/C\.cw>/.test(dk)) { await p.click('#j4'); await p.waitForFunction(() => __d.C.wt > 0.97, null, { timeout: 60000 }); }
    else if (/^G\.ov===-1$/.test(dk)) await p.click('#jv');
    else { if (/S\.dup/.test(dk) && !(await p.evaluate(() => __d.S.dup))) { await p.click('#td'); await p.waitForFunction(() => !__d.tween, null, { timeout: 60000 }); }
      const n9 = dk.match(/S\.p>([\d.]+)/), g = dk.match(/gan\((\d)\)/) || (n9 && [0, Math.ceil(+n9[1])]), m = dk.match(/sel==='(\w+)'/), P = g ? +g[1] : { rig: 0 }[m[1]] ?? await p.evaluate(() => 0); const thu = g ? [P] : [0, 1, 2, 3, 4];
      for (const x of thu) { await p.$eval('#pk', (e, x) => { e.dispatchEvent(new Event('pointerdown', { bubbles: true })); e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change')); }, x); await p.waitForTimeout(500); if (m) for (let t = 0; t < 10 && await so() === i; t++) { if (!(await p.locator('#names').isVisible())) await p.click('#them'); await p.click('#names'); await p.waitForTimeout(MOTION ? 700 : 350); } if (await so() > i) break; } }
    await p.waitForFunction((i) => __d.NHV.i === i + 1, i, { timeout: 12000 }).then(() => check(true, 'xong nhiệm vụ ' + (i + 1)), () => check(false, 'xong nhiệm vụ ' + (i + 1) + ': ' + chu)); await layout('nhiệm vụ ' + (i + 1)); if (i === 0) await snap('nv'); }
  check((await p.textContent('#nv')).startsWith('Xong cả ba'), 'xong cả ba nhiệm vụ'); check((await p.getAttribute('#them', 'aria-expanded')) === 'true', 'xong nhiệm vụ thì mở hết nút'); if (bai === 'bai-14') { await p.click('#play'); await p.$eval('#spd', (e) => { e.value = 2; e.dispatchEvent(new Event('input', { bubbles: true })); }); } else await p.evaluate(() => __d.frame(0)); if (bai === 'bai-42' && await p.evaluate(() => __d.S.dup)) await p.click('#td'); await p.waitForTimeout(400); }
/* khám phá: từng nút làm đúng một việc và có thuyết minh */
const theo = async (ms) => { const L = []; for (const h = Date.now() + ms; Date.now() < h;) { L.push(await sp()); await w(60); } return L; }, dat = (x) => p.evaluate((x) => __d.frame ? __d.frame(x) : 0, x);
if (bai === 'bai-42') {
  /* hai chiều, liên tiếp: sợi không đứt, không kẹt */
  const ed = () => p.evaluate(() => [__d.S.p, __d.S.e, __d.S.dup, !!__d.tween]), yen = () => p.waitForFunction(() => !__d.tween, null, { timeout: 60000 }), keo = async (x) => { await p.$eval('#pk', (e, x) => { e.dispatchEvent(new Event('pointerdown')); e.value = x; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); }, x); await w(60); };
  doc.length = 0; const g0 = await p.evaluate(() => __d.S.gene); await nut('#tg'); check(await p.evaluate(() => __d.S.gene) === !g0, 'Tô sáng gene bật tắt'); await nghe(/gene/, 'Tô sáng gene: có thuyết minh'); await nut('#tg');
  for (const x of [0, 1.5, 3, 0.6, 2.4, 0]) await keo(x); await w(800); check(Math.abs((await ed())[0]) < 0.02, 'kéo hai chiều: về đúng chỗ thả');
  if (await p.getAttribute('#td', 'aria-pressed') === 'true') { await nut('#td'); await yen(); await w(200); } doc.length = 0; await nut('#td'); await nghe(/DNA nhân đôi/, 'Nhân đôi DNA: có thuyết minh'); await yen(); check((await ed())[1] === 1 && await p.getAttribute('#td', 'aria-pressed') === 'true', 'Nhân đôi: có hai phân tử'); await snap('doi');
  for (let i = 0; i < 5; i++) { await nut('#td'); await w(70); await nut('#pl'); await w(120); await nut('#pl'); await keo(i % 4); } await w(500); await yen(); const z = await ed(); check(z[1] === z[2] && [0, 1].includes(z[1]), 'bấm liên tiếp: không kẹt giữa chừng ' + z);
  await keo(2.05); await w(900); check(Math.abs((await ed())[0] - 2) < 1e-6, 'thả gần mức nào thì vào mức đó'); await p.focus('#pk'); await p.keyboard.press('ArrowRight'); await w(300); check(Math.abs((await ed())[0] - 2.1) < 0.02, 'phím mũi tên kéo được thanh');
  doc.length = 0; await nut('#pl'); await w(300); check(await p.textContent('#pl') === 'Dừng lại', 'Cuộn từ đầu → Dừng lại'); await layout('cuộn từ đầu'); await snap('play'); await p.waitForFunction(() => __d.S.p > 0.9, null, { timeout: 90000 }).then(() => check(true, 'tự chạy'), () => check(false, 'tự chạy')); await nut('#pl'); check(await p.textContent('#pl') === 'Cuộn từ đầu', 'Dừng lại là dừng'); await keo(1); await w(800);
} else if (bai !== 'bai-14') {
  const T = B.T || (bai === 'bai-24-26-27' ? [['#jw', 0, 1, /^Thêm nước/], ['#jo', 1, 2, /^Thêm oxygen/], ['#jt', 3, 4, /^Thử quỳ tím/]] : [['#j1', 0, 1, /phiên mã/], ['#j2', 1, 2, /tế bào chất/], ['#j3', 2, 3, /dịch mã/]]);
  for (const tu of [0, 1, 2, 3, 4]) for (const [id, a, z, re] of T) {
    await dat(tu); await w(120); doc.length = 0; await nut(id); const L = await theo(MOTION ? 700 : 200); check(L.every((x) => x >= a - 1e-9 && x <= z + 1e-9), `đang ở mức ${tu}, bấm ${id}: chỉ chạy đoạn ${a}→${z} (${Math.min(...L).toFixed(2)}–${Math.max(...L).toFixed(2)})`); if (tu === 0) await nghe(re, `${id}: thuyết minh đúng việc`, 6000);
  }
  if (MOTION && bai === 'bai-24-26-27') for (const [id, ns] of [['#jw', 'O'], ['#jo', 'O']]) { await dat(0); await nut(id); await w(1700); check(await p.evaluate(() => { const v = __d.wh(); const b = document.querySelector('#stage').getBoundingClientRect(); return v.o.some((q) => { const s = q.clone().project(__d.cam); return Math.abs(s.x) < 1 && Math.abs(s.y) < 1; }); }), id + ': sau 1,7 giây đã thấy phân tử mới trong khung'); await snap('nut' + id.slice(1)); }
  if (T.length) { const Z = T[1] || T[0]; await dat(0); for (const [id] of [...T, ...T, T.at(-1), Z]) { await nut(id); await w(80); } await p.waitForFunction((z) => !__d.tween && __d.S.p === z, Z[2], { timeout: 90000 }).then(() => check(true, 'bấm liên tiếp: kết thúc đúng nút cuối'), async () => check(false, 'bấm liên tiếp: kết thúc ở ' + await sp())); }
  if (bai === 'bai-3') { for (const ms of [0, 1]) { const x = []; for (let q = 0; q <= 4.001; q += 0.25) { await p.evaluate(([q, ms]) => { __d.ms(ms); __d.frame(Math.min(4, q)); }, [q, ms]); await p.evaluate(() => new Promise((k) => requestAnimationFrame(() => requestAnimationFrame(k)))); x.push(await p.evaluate(() => ({ ...__d.NL }))); } check(x.every((N) => Math.abs(N.t + N.d + N.n - 1) < 1e-6), 'tổng năng lượng luôn 100%, ma sát ' + ms); check(Math.abs(x[8].v - (ms ? x[8].v : 20)) < 0.01, 'điểm thấp nhất: ' + x[8].v.toFixed(1) + ' m/s'); } await p.evaluate(() => __d.ms(0));
    await nut('#j1'); await p.waitForFunction(() => __d.S.p > 3.95 && !__d.tween, null, { timeout: 90000 }).then(() => check(true, 'Thả tàu: chạy hết đường'), () => check(false, 'Thả tàu: chạy hết đường')); await nut('#j2'); await w(500); if (MOTION) await nut('#stop'); }
  await snap('kp');
  if (bai !== 'bai-30') { await nut(bai === 'bai-24-26-27' ? '#jf' : '#jv'); await w(300); check(await p.getAttribute(bai === 'bai-24-26-27' ? '#jf' : '#jv', 'aria-pressed') === 'true', 'nút đổi mô hình / nhìn cả tế bào'); await snap('kp2'); await nut(bai === 'bai-24-26-27' ? '#jf' : '#jv'); }
  await nut('#pl'); await w(600); const dung = ['bai-24-26-27', 'bai-30'].includes(bai) ? '#pl' : '#stop'; check((await p.textContent(dung)).trim() === 'Dừng lại', 'Xem từ đầu → Dừng lại'); await snap('play'); await layout('xem từ đầu'); await nut('#snd'); await w(3500); check(await p.evaluate(() => __d.playing), 'tắt tiếng giữa chừng vẫn chạy tiếp');
  await p.waitForFunction(() => __d.S.p > 0.9, null, { timeout: 90000 }).then(() => check(true, 'tự chạy sang mức sau'), () => check(false, 'tự chạy sang mức sau')); await nut(dung); await w(200); check(!(await p.evaluate(() => __d.playing)) && await p.locator('#pl').textContent() === 'Xem từ đầu', 'Dừng lại là dừng'); await nut('#snd');
  await p.$eval('#pk', (e) => { e.dispatchEvent(new Event('pointerdown')); e.value = 2.05; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); }); await w(900); await p.waitForFunction(() => !__d.tween, null, { timeout: 20000 }); check(Math.abs(await sp() - 2) < 1e-6, 'thả thanh gần mức nào thì vào mức đó'); await p.focus('#pk'); await p.keyboard.press('ArrowRight'); await w(300); check(Math.abs(await sp() - 2.1) < 0.02, 'phím mũi tên kéo được thanh');
} else {
  const th = () => p.evaluate(() => __d.S.th), dang = () => p.evaluate(() => __d.S.play); if (await dang()) await nut('#play'); doc.length = 0; await nut('#play'); check(await dang() && await p.textContent('#play') === 'Dừng', 'Quay → chạy, nút đổi thành Dừng'); await nghe(/đang quay/, 'Quay: có thuyết minh'); const a = await th(); await w(600); check(await th() !== a, 'khung quay thật'); await nut('#play'); const c = await th(); await w(400); check(await th() === c && !(await dang()), 'Dừng → đứng lại'); await nghe(/dừng hình/, 'Dừng: có thuyết minh');
  for (const [g, re] of [[90, /song song/], [180, /vuông góc/]]) { doc.length = 0; await p.$eval('#ang', (e, g) => { e.value = g; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); }, g); await w(300); check(Math.abs(await th() - g * Math.PI / 180) < 0.02, 'thanh Góc ' + g + '°'); check(((await p.textContent('#cnt')).startsWith('18')) === (g === 180), 'số đường sức ở ' + g + '°'); await nghe(re, 'góc ' + g + '°: thuyết minh đúng'); }
  doc.length = 0; await p.$eval('#spd', (e) => { e.value = 4; e.dispatchEvent(new Event('input')); }); await nghe(/nhanh hơn/, 'Tốc độ: có thuyết minh'); check(await p.evaluate(() => __d.S.f) === 1, 'thanh Tốc độ'); await snap('kp');
}
if (bai === 'toan-18') {   // trò "Đố em": đáp án phải khớp công thức, xong quay lại đúng cỡ xe
  await nut('#jd'); for (let i = 0; i < 6; i++) { const [q, D] = [await p.textContent('.scr .v'), await p.evaluate(() => [__d.DM.w, __d.DM.h])], dung = D[1] < 4.5 - D[0] ** 2 / 8; check(q.includes('rộng ' + D[0] + ' m') && q.includes('cao ' + String(D[1]).replace('.', ',') + ' m'), 'Đố em: đề khớp xe ' + D); if (!i) await layout('Đố em');
    if (i < 3 || !MOTION) { await nut(`#dv [data-g="${i % 2}"]`); await p.waitForSelector('#dk.ok,#dk.no', { timeout: 60000 }); check((await p.locator('#dk.ok').count() === 1) === ((i % 2 === 1) === dung) && (await p.textContent('#dk')).includes(dung ? 'can go' : 'cannot'), 'Đố em: kết quả đúng ' + D); if (!i) { await layout('Đố em, kết quả'); await snap('do'); } } if (i < 5) await nut('#dl'); }
  await nut('#dq'); check((await p.evaluate(() => [__d.DM.w, __d.DM.h])).join() === '2,3', 'quay lại: xe về 2 m × 3 m'); }
if (bai === 'bai-49' && !Q) {   // trò "Em là chim": bắt đúng bốn con, đếm đúng, bấm bằng bàn phím được
  await nut('#jd'); for (const s of [1, 0]) { await w(700); check((await p.evaluate(() => [__d.GM.s, __d.GM.d.filter(Boolean).length])).join() === s + ',5', 'Em là chim: 5 sáng, 5 sẫm'); if (s) await layout('Em là chim'); await snap('chim');
    const V = await p.$$eval('.bat', (L) => { const b = document.querySelector('#stage').getBoundingClientRect(); return L.filter((e) => !e.hidden).map((e) => { const r = e.getBoundingClientRect(); return r.left > b.left - 20 && r.right < b.right + 20 && r.top > b.top - 20 && r.bottom < b.bottom + 20; }); }); check(V.length === 10 && V.filter(Boolean).length >= 8, 'thấy được ít nhất 8 con: ' + V.filter(Boolean).length);
    const M = await p.evaluate((s) => __d.GM.d.map((d, i) => [d, i]).filter(([d]) => d === 1 - s).slice(0, 3).map((x) => x[1]).concat(__d.GM.d.indexOf(s)), s); for (const [n, i] of M.entries()) { if (n) { await p.locator('.bat').nth(i).focus(); await p.keyboard.press('Enter'); } else await p.locator('.bat').nth(i).click({ force: true }); } await w(300);
    const t = await p.textContent('#dk'); check(t.includes(s ? 'more light moths' : 'more dark moths') && t.includes(s ? '3 con sáng, 1 con sẫm' : '1 con sáng, 3 con sẫm'), 'đếm đúng: ' + t.slice(0, 60)); if (s) { await layout('Em là chim, kết quả'); await nut('#dl'); } }
  await snap('chim2'); await nut('#dq'); check(await p.evaluate(() => !__d.GM.on) && await p.locator('.bat:not([hidden])').count() === 0, 'quay lại: hết trò chơi'); }
if (await p.evaluate(() => !!__d.NT)) {   // trò "Nghe và tìm": sai thì nhắc, đúng thì hiện tên; chạm thẳng vào mô hình cũng được
  await nut('#jd'); await p.waitForSelector('#ntc'); await layout('Nghe và tìm'); await snap('nghe'); const n = await p.evaluate(() => __d.NT.ds.length); check(n >= 1, 'có bộ phận để tìm: ' + n); check(!(await p.locator('#names').isVisible()), 'đang chơi thì giấu nút Tên bộ phận');
  for (let i = 0; i < n; i++) { const k = await p.evaluate(() => __d.NT.k); await p.locator(`#ntc button:not([data-nt="${k}"])`).first().click({ force: MOTION }); check(await p.locator('#fb.no').count() === 1, 'chọn sai thì nhắc');
    if (i === 0 && !Q) { await w(500); const q = await p.evaluate((k) => { const s = __d.scr(__d.wh[k].find((v) => { const s = __d.scr(v), b = document.querySelector('#stage').getBoundingClientRect(); return s[0] > 16 && s[0] < b.width - 16 && s[1] > 60 && s[1] < b.height - 10; })), b = document.querySelector('#stage').getBoundingClientRect(); return [b.left + s[0], b.top + s[1]]; }, k); await p.mouse.click(...q); } else await nut(`#ntc [data-nt="${k}"]`);
    await p.waitForSelector('#fb.ok', { timeout: 8000 }).catch(() => {}); check(await p.locator('#fb.ok').count() === 1, 'tìm đúng ' + k); if (!i) { await layout('Nghe và tìm, đúng'); await snap('nghe2'); } await nut('#ntn'); }
  check(await p.locator('.scr .card').count() === n, 'tổng kết từ đã tìm'); await layout('Nghe và tìm, hết'); await nut('#ntq'); check(await p.evaluate(() => !__d.NT.on), 'quay lại: hết trò chơi'); }
await nut('#names'); await p.waitForSelector('#lab:not([hidden])', { timeout: 6000 }).catch(() => {}); check(await p.locator('#lab:not([hidden])').count() === 1, 'tên bộ phận'); await snap('ten'); await layout('tên bộ phận'); await nut('#home'); await nut('#cc'); check(await p.getAttribute('#cc', 'aria-pressed') === 'false', 'tắt phụ đề'); await nut('#inf'); check(/giản lược|ngoài SGK|không phải số đo thật|của mô hình|không đúng tỉ lệ|minh hoạ/.test(await p.textContent('#dlg')), 'nút thông tin'); await nut('#close');
await ctx.setOffline(true); await p.reload({ waitUntil: 'domcontentloaded' }); await w(2500); check(await p.evaluate(async () => { let a = false; try { a = (await fetch('am/kp.mp3')).ok && (await fetch('../chung/am/tiep.mp3')).ok; } catch (e) { /* mất mạng */ } return !!window.__d && a; }), 'mất mạng: mở được, có tiếng'); for (let i = errs.length; i--;) if (/ERR_INTERNET_DISCONNECTED|Failed to fetch/.test(errs[i])) errs.splice(i, 1); await ctx.setOffline(false);
await nut('#begin'); if (MOTION) await nut('#skip'); await nut('#bk'); await w(2500); check(await p.evaluate(() => location.hash) === (B.ve.length ? '#/' + (B.mon || 'khtn-9') + '/bai-' + B.ve.at(-1).slice(0, 2).join('/') : '#/toan-9'), 'Về bài học đúng bài vừa mở');
if (!B.ve.length) { await p.goto(BASE + '#/toan-9'); await p.waitForSelector('a.mh3d[href*="' + bai + '"]'); check((await p.locator('a.mh3d + p a').getAttribute('href')).endsWith('=93'), 'thẻ cuối danh sách Toán 9, SGK trang 94'); }
for (const [n, tr, sg = tr] of B.ve) { await p.goto(BASE + '#/' + (B.mon || 'khtn-9') + '/bai-' + n + '/' + tr); await p.waitForSelector('a.mh3d[href*="' + bai + '"]'); check(true, 'thẻ ở Bài ' + n); if (n !== 14) check((await p.$$eval('a.mh3d[href*="/' + bai + '/"] + p a', (L) => L.map((e) => e.getAttribute('href')))).some((h) => h.endsWith('=' + sg)), 'nút SGK trang ' + sg); }
check(!errs.length, 'không lỗi bảng điều khiển ' + errs.slice(0, 3).join(' | ')); console.log(bai, W + '×' + H, MODE || '', 'ĐẠT', ok.length, 'LỖI', bad.length, bad.join('\n   ')); await b.close();

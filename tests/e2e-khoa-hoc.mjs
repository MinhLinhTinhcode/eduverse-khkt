/* Kiểm kiến thức của 14 mô hình bản 2.29 bằng cách chạy trang thật rồi đọc số và chữ hiện ra. Cần máy chủ thử ở cổng 8790.
   Dùng: node tests/e2e-khoa-hoc.mjs [bai-4,bai-7,…] */
import { chromium } from 'playwright'; import { keo, NHIEM_VU } from './mo-phong-thao-tac.mjs';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), B = process.env.URL || 'http://localhost:8790/'; let dat = 0; const hong = [];
const ok = (c, m) => { if (c) dat++; else hong.push(m); }, bang = (a, x, m) => ok(JSON.stringify(a) === JSON.stringify(x), m + ': ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(x));
/* đếm nguyên tử hai vế của phương trình hiện trên màn hình */
const S = '₀₁₂₃₄₅₆₇₈₉', dem = (ve) => { const r = { C: 0, H: 0, O: 0, Ag: 0 }; for (const q of ve.split('+')) { const m = q.trim().replace(/[₀-₉]/g, (x) => S.indexOf(x)).match(/^(\d*)\s*(.*)$/), h = +(m[1] || 1); for (const [, e, n] of m[2].matchAll(/(Ag|C|H|O)(\d*)/g)) r[e] += h * +(n || 1); } return r; };
const canBang = (pt) => { const [t, p] = pt.split('→'); bang(dem(t), dem(p), 'cân bằng ' + pt); };
const BAI = {
  'bai-7': async (t) => {
    const g = await t.p.evaluate(() => [0, 0.25, 0.5, 0.75, 1].map((u) => { const P = __d.duongG(u, 0), a = P.at(-2), z = P.at(-1); return Math.atan2(Math.abs(a[1] - z[1]), Math.abs(a[0] - z[0])) * 180 / Math.PI; })), G = g.map((x) => x.toFixed(1)).join(' ');
    ok(g.every((x, i) => !i || x < g[i - 1]), 'góc ra khỏi giọt nước giảm dần từ đỏ đến tím: ' + G);
    ok(/đỏ 42°.*tím 40°/.test(await t.muc(3)), 'nhãn 42°, 40°'); ok(/không tách màu/.test(await t.muc(2)), 'ánh sáng một màu không tách'); ok(/Đỏ lệch ít nhất, tím lệch nhiều nhất/.test(await t.muc(1)), 'thứ tự lệch');
    await t.kp(); await t.cho(2500); await t.p.evaluate(() => { __d.U.pi = false; __d.U.loc = null; }); await t.chuot(); const s = await t.doc(); ok(!/tách thành dải màu/.test(s), 'không có lăng kính thì không có dải màu — ' + s);
  },
  'bai-32': async (t) => {
    ok(/chưa lưu hoá.*đã lưu hoá/.test(await t.muc(3)), 'hai dải'); await t.kp(); await t.p.evaluate(() => __d.frame(3)); await t.cho(900);
    for (const i of [0, 1]) { await keo(t.p, 'k' + i, [[0, -9]]); await t.cho(7000); } const e = await t.p.evaluate(() => [...__d.K2.e]); ok(e[0] > 0.2 && Math.abs(e[1]) < 0.06, 'thả tay: dải chưa lưu hoá còn dài, dải đã lưu hoá về vạch ban đầu ' + e.map((x) => x.toFixed(2)));
    const L = []; for (const c of [1, 3, 5]) { await t.p.evaluate((c) => { __d.U.cn = c; }, c); L.push(await t.giu('k1', [[0, -9]], () => __d.K2.e[1])); await t.cho(3000); } ok(L[0] > L[1] && L[1] > L[2], 'nhiều cầu nối hơn thì giãn ít hơn: ' + L.map((x) => x.toFixed(2)));
  },
  'bai-35': async (t) => {
    ok(/Carbon \+ oxygen → CO₂/.test(await t.muc(4)), 'đốt than ra CO₂'); canBang('C + O₂ → CO₂'); await t.kp(); await t.p.click('#jb'); await t.cho(900); const L = [await t.doc()]; for (let i = 0; i < 4; i++) { await t.p.click('[data-t="n+"]'); await t.cho(900); L.push(await t.doc()); }
    bang(L.map((x) => x.match(/([\d,]+)% CO₂/)?.[1]), ['0,030', '0,0325', '0,035', '0,0375', '0,040'], 'năm mức CO₂'); ok(/1901/.test(L[0]) && /2020.*1,5 °C/.test(L[4]), 'năm 1901 và 2020, thêm 1,5 °C');
  },
  'bai-5': async (t) => {
    await t.kp(); const thay = {}; for (let k = 0; k < 8; k++) { await t.p.click(k < 4 ? '[data-t="n+"]' : '[data-t="n-"]'); await t.cho(700); const m = (await t.doc()).match(/i = (\d+)°.*r = (\d+)°/); if (m) thay[m[1]] = +m[2]; } bang(thay, { 20: 13, 40: 25, 60: 35, 80: 41 }, 'góc hiện trên hình'); for (const i of [20, 40, 60, 80]) ok(Math.round(Math.asin(Math.sin(i * Math.PI / 180) / 1.5) * 180 / Math.PI) === thay[i], 'định luật khúc xạ ở ' + i + '°');
    await t.p.evaluate(() => __d.frame(0)); await t.cho(900); ok(!(await t.p.evaluate(() => __d.thay())), 'chưa có nước: mắt không thấy'); await t.p.evaluate(() => __d.frame(1)); await t.cho(900); ok(await t.p.evaluate(() => __d.thay()), 'đầy nước: mắt thấy');
  },
  'bai-29': async (t) => {
    const pt = (await t.muc(3)).match(/C₆H₁₂O₆ \+ Ag₂O → C₆H₁₂O₇ \+ 2Ag/); ok(pt, 'phương trình tráng bạc'); canBang(pt[0]); ok(/Chỉ ống glucose có lớp bạc/.test(await t.muc(4)), 'saccharose không tráng bạc'); await t.kp(); await t.cho(1500);
    const bac = []; for (const q of [{ nh: 1, gl: 1, tg: 0 }, { nh: 1, gl: 1, tg: 5 }, { nh: 0, gl: 1, tg: 5 }, { nh: 1, gl: 0, tg: 5 }]) { await t.p.evaluate((q) => { Object.assign(__d.U, { on: true, nuoc: true, dung: true, tx: __d.BX, ty: __d.BY, p0: __d.S.p, ...q }); }, q); await t.chuot(); bac.push(await t.p.evaluate(() => +__d.tt().k.toFixed(2))); }
    ok(bac[0] < 0.05 && bac[1] > 0.95 && bac[2] < 0.05 && bac[3] < 0.05, 'chỉ đủ NH₃, glucose và 5 phút mới có bạc: ' + bac);
    await t.p.click('#jb'); await t.cho(900); const q = (await t.doc()).match(/C₁₂H₂₂O₁₁ \+ H₂O → 2 C₆H₁₂O₆/); ok(q, 'phương trình thuỷ phân'); if (q) canBang(q[0]);
  },
  'bai-33': async (t) => {
    const BANG = [46.1, 28.2, 8.23, 5.63, 4.15, 2.36, 2.33, 2.09]; await t.kp(); const so = await t.p.evaluate(() => JSON.stringify(__d.NTO)); ok(BANG.every((v) => so.includes(String(v))), 'tám số của Bảng 33.1: ' + so.slice(0, 200));
    const g = await t.p.evaluate(() => __d.BA_.map((x) => x.w)); for (let i = 1; i < 8; i++) ok(Math.abs(g[i] / g[0] - BANG[i] / BANG[0]) < 0.02, `góc miếng ${i + 1} đúng tỉ lệ`);
    let s = ''; for (let i = 0; i < 4 && !/O \+ Si \//.test(s); i++) { await t.p.click('[data-t="n+"]'); await t.cho(800); s = await t.doc(); } ok(/74,30%/.test(s), 'O + Si = 74,30% — ' + s);
    await t.p.evaluate(() => __d.frame(2)); await t.cho(900); const x = await t.p.evaluate(() => __d.KHX[(__d.DAT[0].kh + 1) % 3] - __d.XD.pos[0][0]); await keo(t.p, 'd0', [[x, -1], [x, -3.6]]); await t.cho(900); ok(await t.p.evaluate(() => !__d.XD.ok[0]), 'xếp sai khay thì không nhận');
  },
  'bai-4': async (t) => {
    ok(/200 N · 2,0 m = 400 J/.test(await t.muc(2)), 'cuối mức Nặng hơn: 200 N · 2,0 m = 400 J — ' + await t.doc()); ok(/= 200 J|vẫn 200 J|vẫn là 200 J/.test(await t.muc(1)), 'giữ yên: vẫn 200 J — ' + await t.doc());
    const s = await t.muc(4); ok(/500 J : 10 s = 50 W/.test(s) && /700 J : 15 s = 46,7 W/.test(s), 'công suất hai xe'); ok(/400 : 2 = 200 W, chậm 400 : 4 = 100 W/.test(await t.muc(3)), 'nhanh, chậm');
    await t.kp(); await t.p.click('#jv'); await t.cho(900); const A = {}; for (const a of [0, 60, 90]) { await t.p.evaluate((a) => { Object.assign(__d.TXE, { al: a, s: a < 90 ? 2 : 0, khoa: true }); }, a); await t.chuot(); A[a] = await t.doc(); } const j = (x) => +(x.match(/= ([\d,]+) J/)?.[1] ?? NaN); ok(j(A[60]) * 2 === j(A[0]) && j(A[0]) > 0, 'góc 60° thì công bằng một nửa góc 0° — ' + JSON.stringify(A));
  },
  'bai-44': async (t) => {
    bang(await t.p.evaluate(() => [27, 28.4, 28.6, 29.5, 30.2, 30.4, 32].map(__d.soCai)), [0, 0, 5, 5, 5, 10, 10], 'số trứng nở con cái theo nhiệt độ'); const s = await t.muc(2); ok(/XX: con gái/.test(s) && /XY: con trai/.test(s), 'XX, XY');
    await t.kp(); for (let i = 0; i < 4; i++) { await t.p.click('[data-t="n+"]'); await t.cho(800); const m = (await t.doc()).match(/(\d+) lần[^]*?= (\d+) : (\d+)/); ok(m && +m[2] + +m[3] === +m[1], 'con trai + con gái = số lần thụ tinh: ' + m?.[0]); }
    const go = {}; for (const i of [0, 1]) { await t.p.evaluate(() => { __d.G.ov = 0; __d.U.ga.e = -1; }); if (i) await t.p.click('#steps [data-s="3"]'); await t.cho(500); await t.p.click('#jv'); await t.cho(1200); const d = await t.p.evaluate((i) => { const v = __d.KEO.sz; return [__d.GAE[i][0] - v.x, __d.GAE[i][1] - v.y]; }, i); await keo(t.p, 'sz', [d]); await t.cho(2500); go[i] = await t.doc(); } ok(/ZZ/.test(go[0]) && /trống|đực/.test(go[0]) && /ZW/.test(go[1]) && /mái|cái/.test(go[1]), 'gà ZZ là trống, ZW là mái — ' + JSON.stringify(go));
  },
  'bai-41': async (t) => {
    ok(/7 cặp/.test(await t.muc(1)) && /9 cặp/.test(await t.muc(2)) && /số 3: 8 cặp/.test(await t.muc(3)), 'mất còn 7, thêm thành 9, thay vẫn 8'); ok(/T – A đổi thành A – T/.test(await t.muc(4)), 'hồng cầu hình liềm: T – A thành A – T'); await t.p.evaluate(() => __d.frame(0)); await t.kp(); await t.cho(2500); bang(await t.p.evaluate(() => __d.U.L.map((q) => q.b).join('')), 'TTAGTAGC', 'chuỗi kiểu dại');
    const h = await t.p.evaluate(() => { const r = []; for (let i = 0; i < 3; i++) for (let j = i; j < 3; j++) r.push(String(__d.khoaA(i, j)) === String(__d.khoaA(j, i)) ? String(__d.khoaA(i, j)) : 'lệch'); return r; }); ok(new Set(h).size === 6 && !h.includes('lệch'), 'sáu kiểu gene khác nhau: ' + h);
  },
  'bai-45': async (t) => {
    ok(/100% giống nhau/.test(await t.muc(1)), 'F₁ một kiểu hình'); await t.kp(); await t.p.click('[data-t="n+"]'); await t.cho(900); for (let i = 0; i < 4; i++) { const n = +(await t.p.textContent('#sR')), m = (await t.doc()).match(/xám, dài: (\d+)[^]*đen, cụt: (\d+)/); ok(m && +m[1] === +m[2] && +m[1] + +m[2] === n, `${n} ruồi con, hai kiểu bằng nhau`); await t.p.click('[data-t="n-"]'); await t.cho(900); }
    await t.p.click('#jv'); await t.cho(1200); const d = await t.p.evaluate(() => __d.BXN[2] - __d.KEO.gv.x); await keo(t.p, 'gv', [[d / 2, 1], [d, 0]]); await t.cho(1500); const s = await t.doc(), so = [...s.matchAll(/: (\d+)(?= |$)/g)].map((m) => +m[1]); ok(/1 : 1 : 1 : 1/.test(s) || (so.length === 4 && new Set(so).size === 1), 'gene ở hai cặp khác nhau: bốn kiểu bằng nhau — ' + s);
  },
  'bai-50': async (t) => {
    ok(/2 trong 8 con ăn được lá/.test(await t.muc(1)), 'lá thấp hết: chỉ hai con cổ dài ăn được'); await t.kp(); const L = []; for (let i = 0; i < 4; i++) { await t.p.click('[data-t="n+"]'); await t.cho(800); L.push(+(await t.doc()).match(/(\d) trong 8 con/)[1]); } ok(L.every((x, i) => !i || x >= L[i - 1]), 'số con cổ dài không giảm qua các thế hệ: ' + L);
    await t.p.click('#jb'); await t.cho(1200); const n = () => t.p.evaluate(() => [__d.BIV.length, __d.BIV.filter((q) => q.o === 0).length]), a = await n(), i = await t.p.evaluate(() => __d.BIV.findIndex((q) => q.o === 0)); const x = await t.p.evaluate((i) => 5 - __d.KEO['g' + i].x, i); await keo(t.p, 'g' + i, [[x / 2, 0.6], [x, 0]]); await t.cho(900); const z = await n(); ok(z[0] === a[0] && Math.abs(z[1] - a[1]) === 1, 'chuyển một viên: tổng không đổi, mỗi đĩa đổi một viên ' + a + ' → ' + z);
  },
  'bai-15': async (t) => {
    ok(/Không thiết bị nào hoạt động/.test(await t.muc(0)), 'chưa cắm thì không chạy'); ok(/hút đinh sắt/.test(await t.muc(3)), 'có dòng điện thì hút đinh'); await t.kp(); for (let n = 2; n <= 5; n++) { await t.p.click('[data-t="n+"]'); await t.cho(700); ok((await t.doc()).includes(n + ' đinh sắt nằm yên'), n + ' đinh, công tắc mở thì nằm yên'); }
    await keo(t.p, 'k', [[0, -2.4]]); await t.cho(1200); const s = await t.doc(); ok(!/nằm yên/.test(s) && /5 đinh|hút/.test(s), 'đóng công tắc: đinh dính lên — ' + s); await keo(t.p, 'k', [[0, 2.4]]); await t.cho(1200); const m = await t.doc(); ok(/nằm yên|rơi/.test(m), 'mở công tắc: đinh rơi — ' + m);
  },
  'bai-47': async (t) => {
    ok(/46 chiếc, xếp thành 23 cặp/.test(await t.muc(0)), '46 chiếc'); await t.kp(); await t.p.evaluate(() => __d.frame(0)); await t.cho(2600); await NHIEM_VU['bai-47'][0](t.p); await t.cho(1500); const v = await t.p.evaluate(() => { const v = __d.vatKeo().find((x) => x[0] === 'e')[1]; return [__d.CHN[20][0] - v.x, __d.CHN[20][1] - v.y]; }); await keo(t.p, 'e', [v]); await t.cho(1200); const s = await t.doc(); ok(/47/.test(s), 'thêm một chiếc 21: 47 — ' + s); await keo(t.p, 'x', [[2.6, -1.5]]); await t.cho(1200); const x = await t.doc(); ok(/45/.test(x), 'bớt một chiếc X: 45 — ' + x);
    const L = [], bi = async () => +((await t.doc()).match(/bi đỏ: (\d+) trong 64/)?.[1] ?? NaN); for (let i = 0; i < 4; i++) { await t.p.click('[data-t="n+"]'); await t.cho(800); L.push(await bi()); } for (let i = 0; i < 4; i++) { await t.p.click('[data-t="n-"]'); await t.cho(400); } await t.cho(1500); L.unshift(await bi()); bang(L, [16, 8, 4, 2, 1], 'số bi đỏ theo số đời');
    
  },
  'bai-1': async (t) => { ok(/Màn chắn hứng đúng chỗ, ảnh lộn ngược/.test(await t.muc(2)), 'ảnh rõ nét, lộn ngược'); ok(/Kim lệch/.test(await t.muc(3)), 'nam châm chuyển động: kim lệch'); await t.kp(); await t.p.click('#jb'); await t.cho(1500); ok(/Kim chỉ vạch 0[^]*đứng yên/.test(await t.doc()), 'nam châm đứng yên: kim về 0'); },
};
for (const bai of (process.argv[2] || Object.keys(BAI).join()).split(',')) {
  const p = await b.newPage({ viewport: { width: 900, height: 620 }, reducedMotion: 'reduce' }); p.setDefaultTimeout(60000); p.on('pageerror', (e) => hong.push(bai + ' lỗi trang ' + e.message)); await p.goto(B + 'mo-phong/' + bai + '/'); await p.waitForFunction(() => window.__d); await p.click('#begin'); await p.click('#snd'); await p.click('#steps [data-s="1"]');
  const t = { p, cho: (ms) => p.waitForTimeout(ms), kp: async () => { await p.click('#steps [data-s="3"]'); await p.waitForTimeout(900); },
    chuot: async () => { for (const z of [-100, 100, -100]) { await p.mouse.move(260, 330); await p.mouse.wheel(0, z); await p.waitForTimeout(350); } },   // phóng to rồi thu nhỏ để trang vẽ lại
    doc: () => p.evaluate(() => [document.querySelector('#fx').hidden ? '' : document.querySelector('#fx').innerText.replace(/\n+/g, ' / '), ...[...document.querySelectorAll('.rt')].filter((e) => e.style.visibility === 'visible').map((e) => e.textContent)].join(' ; ')),
    muc: async (k) => { await p.evaluate((k) => __d.frame(k), k); await p.waitForTimeout(900); return t.doc(); }, giu: async (k, d, f) => { let r; await keo(p, k, d, async () => { await p.waitForTimeout(1500); r = await p.evaluate(f); }); return r; } };
  const n = hong.length, d = dat; try { await BAI[bai](t); } catch (e) { hong.push(bai + ' ' + e.message.split('\n')[0]); } console.log(bai, 'đạt', dat - d, 'lỗi', hong.length - n, hong.slice(n).join('\n    ')); await p.close();
}
console.log('TỔNG', dat, 'LỖI', hong.length); await b.close(); process.exit(hong.length ? 1 : 0);

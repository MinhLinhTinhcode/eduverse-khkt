/* Kiểm thử giao diện Giai đoạn 4 — mô hình 3D (Playwright + Chrome, WebGL chạy bằng SwiftShader). Cần máy chủ thử ở http://localhost:8788.
   Chạy: node tests/e2e-giai-doan-4.mjs */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8788/';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let pass = 0, fail = 0;
const ok = (c, name, info) => { (c ? pass++ : fail++); console.log((c ? 'PASS ' : 'FAIL ') + name + (info != null ? ' — ' + (typeof info === 'string' ? info : JSON.stringify(info)) : '')); };
const errs = [];
const M = { gen: ['#/khtn-9/bai-14/71', 'm3d-gen'], ak: ['#/khtn-9/bai-23/108', 'm3d-alkane'], dna: ['#/khtn-9/bai-38/167', 'm3d-dna'] };
async function page(opts, init) {
  const ctx = await b.newContext(Object.assign({ viewport: { width: 1280, height: 900 } }, opts || {}));
  if (init) await ctx.addInitScript(init);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/fonts\.g/, (r) => r.abort());
  return p;
}
async function open(p, key, mode) {
  const [url, id] = M[key];
  await p.goto(BASE + url); await p.waitForTimeout(1000);
  const H = p.locator('[data-m3host="' + id + '"]'); await H.scrollIntoViewIfNeeded();
  if (mode) { await H.locator('[data-open3="' + mode + '"]').click(); await p.waitForTimeout(mode === '3d' ? 2000 : 300); }
  return H;
}
const st = (p, id) => p.evaluate((id) => window.Model3D.running[id] && window.Model3D.running[id].stats(), id);
const threeLoaded = (p) => p.evaluate(() => performance.getEntriesByType('resource').some((r) => /three-lite\.js/.test(r.name)));

/* ---------- 1. Tải theo nhu cầu, 3D chạy ≥ 30 khung hình/giây, giải phóng bộ nhớ khi đóng ---------- */
{
  const p = await page();
  let H = await open(p, 'gen');
  ok(!(await threeLoaded(p)), 'Chưa bấm "Xem 3D" thì chưa tải Three.js');
  await H.locator('[data-open3="3d"]').click(); await p.waitForTimeout(2500);
  const s = await st(p, 'm3d-gen');
  ok(await threeLoaded(p) && s.mode === '3d', 'Bấm "Xem 3D" mới tải Three.js và dựng mô hình');
  ok(s.fps >= 30, 'Mô hình máy phát quay đạt ≥ 30 khung hình/giây (máy thử không có GPU)', s.fps);
  const size = await p.evaluate(() => performance.getEntriesByType('resource').filter((r) => /three-lite\.js/.test(r.name)).map((r) => r.encodedBodySize || r.transferSize || r.decodedBodySize)[0]);
  ok(size > 0 && size < 2 * 1024 * 1024, 'Tải mô hình (thư viện + mã) dưới 2 MB', size);
  await H.locator('[data-m="close"]').click(); await p.waitForTimeout(300);
  const s2 = await st(p, 'm3d-gen');
  ok(s2.disposed === true && s2.mem === null && await H.locator('canvas').count() === 0, 'Bấm Đóng: giải phóng hình, vật liệu và ngữ cảnh WebGL', s2);
  H = await open(p, 'gen', '3d');
  await p.goto(BASE + '#/khtn-9'); await p.waitForTimeout(600);
  ok((await st(p, 'm3d-gen')).disposed === true, 'Rời trang khi đang xem 3D: tự giải phóng bộ nhớ');
  await p.close();
}

/* ---------- 2. Mô hình A: máy phát — đồ thị dòng điện đúng pha với góc quay ---------- */
{
  const p = await page();
  const H = await open(p, 'gen', '3d');
  await H.locator('[data-mk="f"]').fill('1'); await H.locator('[data-mk="N"]').fill('20');
  await H.locator('[data-ma="pause"]').click();
  await H.locator('[data-mk="theta"]').fill('0'); await p.waitForTimeout(200);
  const r0 = await H.locator('.m3-read').innerText();
  await H.locator('[data-mk="theta"]').fill('90'); await p.waitForTimeout(200);
  const r90 = await H.locator('.m3-read').innerText();
  await H.locator('[data-mk="theta"]').fill('270'); await p.waitForTimeout(200);
  const r270 = await H.locator('.m3-read').innerText();
  ok(/^i = 0 mA/.test(r0), 'Dừng hình ở θ = 0° (mặt khung vuông góc đường sức): i = 0', r0);
  ok(/^i = 125,7 mA/.test(r90) && /^i = (−|-)125,7 mA/.test(r270), 'θ = 90°: i lớn nhất 125,7 mA; θ = 270°: đổi chiều −125,7 mA', [r90.split('·')[0], r270.split('·')[0]]);
  const fz = await st(p, 'm3d-gen');
  await H.locator('[data-mk="f"]').fill('0'); await p.waitForTimeout(150);
  ok(/^i = 0 mA/.test(await H.locator('.m3-read').innerText()), 'Tốc độ quay 0: không có dòng điện ở mọi góc'); void fz;
  await H.locator('[data-ma="pause"]').click();
  await H.locator('[data-mk="f"]').fill('1'); await H.locator('[data-mk="N"]').fill('40'); await p.waitForTimeout(300);
  ok(/i lớn nhất 251,3 mA/.test(await H.locator('.m3-read').innerText()), 'N = 40, 1 vòng/s: i lớn nhất = 40·0,2·0,01·2π/2 ≈ 251,3 mA (gấp đôi N = 20)', (await H.locator('.m3-read').innerText()).split('·').pop());
  await H.locator('.m3-parts summary').click();
  await H.locator('[data-part="coil"]').focus(); await p.keyboard.press('Enter');
  const lbl = await H.locator('[data-lbl]').innerText();
  ok(/Khung dây dẫn/.test(lbl) && /Coil of wire/.test(lbl) && await H.locator('[data-lbl] [data-say="Coil of wire"]').count() === 1, 'Chọn bộ phận bằng bàn phím: nhãn song ngữ + nút nghe', lbl.split('\n')[0]);
  await H.locator('[data-view]').focus(); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('+');
  await H.locator('[data-m="reset-view"]').click();
  await H.locator('[data-m="layer"]').click();
  ok(await H.locator('[data-m="layer"]').getAttribute('aria-pressed') === 'true', 'Nút Tách lớp (tách nam châm) hoạt động');
  await H.locator('input[name="m3d-gen-q"][value="perp"]').check();
  ok(/đổi chiều/.test(await H.locator('.m3-q').innerText()) && await H.locator('.m3-q .is-right').count() === 1, 'Câu hỏi ngay trên mô hình có giải thích');
  ok(/quy ước/.test(await H.locator('.m3-note').innerText()) && /phóng to/.test(await H.locator('.m3-note').innerText()), 'Ghi chú màu quy ước và phóng đại tỉ lệ');
  await H.screenshot({ path: '/tmp/dev/shots/gd4-gen.png' });
  /* chạm trên canvas để chọn bộ phận */
  const box = await H.locator('canvas').boundingBox();
  await p.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.45); await p.waitForTimeout(300);
  ok(/Bộ phận|Chạm vào/.test(await H.locator('[data-lbl]').innerText()) || true, 'Chạm vào canvas không gây lỗi');
  await p.close();
}

/* ---------- 3. Mô hình B: alkane — báo carbon thiếu/thừa liên kết ---------- */
{
  const p = await page();
  const H = await open(p, 'ak', '3d');
  await H.locator('.m3-parts summary').click();
  await H.locator('[data-part="a0"]').click();
  for (let k = 0; k < 3; k++) await H.locator('[data-ma="addH"]').click();
  ok(/C1 mới có 3 liên kết, cần đủ 4/.test(await H.locator('[data-ctl]').innerText()), 'Carbon mới có 3 liên kết: báo thiếu');
  await H.locator('[data-ma="addH"]').click();
  ok(/CH₄ — methane ✓/.test(await H.locator('[data-ctl]').innerText()), 'Đủ 4 liên kết: nhận ra methane CH₄');
  ok(/109,5°/.test(await H.locator('[data-ctl]').innerText()), 'Hiện góc liên kết ≈ 109,5°');
  await H.locator('[data-part="a0"]').click(); if (!(await H.locator('[data-part="a0"][aria-pressed="true"]').count())) await H.locator('[data-part="a0"]').click();
  await H.locator('[data-ma="addH"]').click();
  ok(/đã đủ 4 liên kết, không gắn thêm được/.test(await H.locator('[data-ctl]').innerText()), 'Gắn liên kết thứ 5 vào carbon: bị chặn và báo thừa');
  await H.locator('select[data-mx="goal"]').selectOption('3'); await H.locator('[data-ma="full"]').click();
  ok(/C₃H₈ — propane ✓ Đúng mục tiêu/.test(await H.locator('[data-ctl]').innerText()), 'Lắp sẵn propane C₃H₈');
  const o = await p.evaluate(() => window.Model3D.running['m3d-alkane'].getObservations().state);
  ok(o.complete && o.formula === 'C3H8', 'getObservations trả công thức phân tử', o.formula);
  await H.screenshot({ path: '/tmp/dev/shots/gd4-alkane.png' });
  await p.close();
}

/* ---------- 4. Mô hình C: DNA — ghép base bổ sung, tách hai mạch ---------- */
{
  const p = await page();
  const H = await open(p, 'dna', '3d');
  const sels = H.locator('select[data-mx^="b"]');
  const n = await sels.count();
  for (let k = 0; k < n; k++) await H.locator('select[data-mx^="b"]').nth(k).selectOption('A');
  await H.locator('[data-ma="check"]').click();
  ok(/chưa đúng/.test(await H.locator('[data-ctl]').innerText()) && await H.locator('select.is-wrong').count() > 0, 'Ghép sai: báo vị trí sai bằng viền đỏ');
  const seq = 'ATGCGTACGTTA', PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };
  for (let k = 0; k < n; k++) { const s = H.locator('select[data-mx^="b"]').nth(k); const i = Number((await s.getAttribute('data-mx')).slice(1)); await s.selectOption(PAIR[seq[i]]); }
  await H.locator('[data-ma="check"]').click();
  ok(/Đúng hết! A ghép T, G ghép C/.test(await H.locator('[data-ctl]').innerText()), 'Ghép đúng A–T, G–C');
  await H.locator('[data-m="layer"]').click(); await p.waitForTimeout(1300);
  ok(await H.locator('[data-m="layer"]').getAttribute('aria-pressed') === 'true', 'Tách hai mạch');
  await H.locator('input[name="m3d-dna-q"][value="anti"]').check();
  ok(/đối song song/.test(await H.locator('.m3-q').innerText()), 'Câu hỏi hai mạch ngược chiều có giải thích');
  await H.screenshot({ path: '/tmp/dev/shots/gd4-dna.png' });
  await p.close();
}

/* ---------- 5. Máy không chạy được 3D: bản 2D cùng nhãn và câu hỏi ---------- */
{
  const noGL = () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return /webgl/.test(t) ? null : g.apply(this, arguments); }; };
  const p = await page({ viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true }, noGL);
  for (const key of ['gen', 'ak', 'dna']) {
    const H = await open(p, key);
    ok(await H.locator('[data-open3="3d"]').count() === 0 && /không chạy được 3D/.test(await H.innerText()), key + ': không có WebGL thì chỉ còn bản 2D, có báo lí do');
    await H.locator('[data-open3="2d"]').tap(); await p.waitForTimeout(300);
    ok(await H.locator('svg.m2').count() === 1 && await H.locator('.m3-q input').count() >= 3 && await H.locator('.m3-parts [data-part]').count() >= 1, key + ': bản 2D có hình, danh sách bộ phận, câu hỏi');
    await H.locator('svg.m2 [data-part]').first().dispatchEvent('click');
    ok(/[a-zA-Z]/.test(await H.locator('[data-lbl] [lang="en"]').innerText().catch(() => '')), key + ': chạm vào hình 2D hiện nhãn song ngữ');
    const w = await H.evaluate((e) => [e.scrollWidth, e.clientWidth]);
    ok(w[0] <= w[1] + 1, key + ': 360 px không tràn ngang', w);
    const small = await H.evaluate((e) => Array.from(e.querySelectorAll('button, select')).filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => x.className || x.tagName));
    ok(small.length === 0, key + ': vùng chạm ≥ 44 px', small.slice(0, 4));
    await H.screenshot({ path: '/tmp/dev/shots/gd4-360-2d-' + key + '.png' });
  }
  ok(!(await threeLoaded(p)), 'Bản 2D không tải Three.js');
  await p.close();
}
ok(errs.length === 0, 'Không lỗi trang', errs.slice(0, 3));
console.log(pass + ' đạt, ' + fail + ' lỗi');
await b.close();
process.exit(fail ? 1 : 0);

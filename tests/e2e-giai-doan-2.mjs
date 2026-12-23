/* Kiểm thử giao diện Giai đoạn 2 — khung thí nghiệm ảo (Playwright + Chrome). Cần máy chủ thử ở http://localhost:8788.
   Chạy: node tests/e2e-giai-doan-2.mjs   (biến môi trường BASE, CHROME để đổi địa chỉ / trình duyệt) */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8788/';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let pass = 0, fail = 0;
const ok = (c, name, info) => { (c ? pass++ : fail++); console.log((c ? 'PASS ' : 'FAIL ') + name + (info != null ? ' — ' + (typeof info === 'string' ? info : JSON.stringify(info)) : '')); };
const LABS = [['#/khtn-9/bai-6/30', 'inq-tir'], ['#/khtn-9/bai-11/56', 'inq-ohm'], ['#/khtn-9/bai-19/93', 'inq-series']];
const errs = [];
async function page(opts) {
  const ctx = await b.newContext(Object.assign({ viewport: { width: 360, height: 800 }, acceptDownloads: true }, opts || {}));
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/fonts\.g/, (r) => r.abort());
  return p;
}
async function open(p, url, id) {
  await p.goto(BASE + url); await p.waitForTimeout(900);
  await p.evaluate((id) => window.LabKit.instances[id] && window.LabKit.instances[id].reset(), id);
  const L = p.locator('[data-ilab="' + id + '"]'); await L.scrollIntoViewIfNeeded();
  return L;
}
const obs = (p, id) => p.evaluate((id) => window.LabKit.instances[id].getObservations(), id);

/* ---------- 1. Có đủ 3 thí nghiệm, đúng vị trí, đủ thành phần ---------- */
{
  const p = await page();
  for (const [url, id] of LABS) {
    const L = await open(p, url, id);
    const html = await L.innerHTML();
    ok(/ilab-q/.test(html) && /ilab-vars/.test(html) && /ilab-pred/.test(html), id + ': bước 1 có câu hỏi nghiên cứu, 4 ô biến/dụng cụ, ô dự đoán', await L.locator('.ilab-vars > div').count());
    ok(await L.locator('[data-act="gowords"]').isDisabled(), id + ': chưa dự đoán thì chưa sang bước sau');
    ok(await L.locator('[data-act="step"][data-n="4"]').isDisabled(), id + ': bước Rút quy luật khoá khi chưa có số liệu');
  }
  await p.close();
}

/* ---------- 2. Làm trọn bằng CẢM ỨNG (bài 11: định luật Ohm) ---------- */
{
  const p = await page({ hasTouch: true, isMobile: true });
  const L = await open(p, LABS[1][0], 'inq-ohm');
  await L.locator('.ilab-opt').first().tap();
  await L.locator('[data-act="gowords"]').tap(); await L.locator('[data-act="go2"]').tap();
  for (const U of [2, 4, 6]) {
    await L.locator('input.ilab-num[data-k="U"]').fill(String(U)); await L.locator('input.ilab-num[data-k="U"]').press('Tab');
    const htmlBefore = await L.innerHTML();
    if (U === 4) ok(!/I = U \/ R/.test(htmlBefore), 'Ohm: chưa đủ 3 lần đo thì chưa hiện công thức I = U/R');
    await L.locator('[data-act="rec"]').tap();
  }
  ok(!(await L.locator('[data-act="go3"]').isDisabled()), 'Ohm: đủ 3 lần đo thì mở bước Rút quy luật');
  const dl = p.waitForEvent('download', { timeout: 4000 }).catch(() => null);
  await L.locator('[data-act="csv"]').tap();
  const d = await dl; let csv = '';
  if (d) { const fs = await import('node:fs'); csv = fs.readFileSync(await d.path(), 'utf8'); }
  ok(d && d.suggestedFilename() === 'eduverse-inq-ohm.csv' && /U \(V\),I \(A\)/.test(csv) && csv.split('\n').length >= 8, 'Ohm: xuất CSV có đầu cột và 3 dòng số liệu', d ? d.suggestedFilename() : 'không tải được');
  await L.locator('[data-act="go3"]').tap();
  await L.locator('.ilab-opt').first().tap();
  const res = await L.innerHTML();
  ok(/I = U \/ R/.test(res) && /20 Ω/.test(res), 'Ohm: sau khi trả lời hiện I = U/R và R ước lượng từ số liệu');
  const o = await obs(p, 'inq-ohm');
  ok(o.rows.length === 3 && JSON.stringify(o.rows.map((r) => r.I)) === '[0.1,0.2,0.3]' && o.lawCorrect === true, 'Ohm: getObservations trả số liệu 0,1; 0,2; 0,3 A', o.rows.map((r) => r.I));
  /* quá thang + cháy */
  await L.locator('[data-act="reset"]').tap().catch(() => {});
  await p.evaluate(() => window.LabKit.instances['inq-ohm'].reset());
  await L.locator('.ilab-opt').first().tap(); await L.locator('[data-act="gowords"]').tap(); await L.locator('[data-act="go2"]').tap();
  await L.locator('select[data-k="R"]').selectOption('10');
  await L.locator('.ilab-chip', { hasText: '0–0,6 A' }).tap();
  await L.locator('input.ilab-num[data-k="U"]').fill('7'); await L.locator('input.ilab-num[data-k="U"]').press('Tab');
  const t = await L.locator('[data-read]').innerText();
  ok(/Quá thang đo/.test(t) && /Over range/.test(t) && await L.locator('[data-act="rec"]').isDisabled(), 'Ohm: 0,7 A trên thang 0,6 A báo "Quá thang đo / Over range", không cho ghi', t.slice(0, 80));
  await L.locator('.ilab-chip', { hasText: '0–3 A' }).tap();
  await L.locator('input.ilab-num[data-k="U"]').fill('8'); await L.locator('input.ilab-num[data-k="U"]').press('Tab');
  await L.locator('input.ilab-num[data-k="U"]').fill('2'); await L.locator('input.ilab-num[data-k="U"]').press('Tab');
  const t2 = await L.locator('[data-read]').innerText();
  ok(/cháy/.test(t2) && await L.locator('[data-act="rec"]').isDisabled(), 'Ohm: vượt 1,2 lần định mức thì điện trở cháy, hạ U vẫn hở mạch đến khi Đặt lại', t2.slice(0, 80));
  await p.close();
}

/* ---------- 3. Làm trọn bằng BÀN PHÍM (bài 6: phản xạ toàn phần) ---------- */
{
  const p = await page({ viewport: { width: 1280, height: 860 } });
  const L = await open(p, LABS[0][0], 'inq-tir');
  const focused = () => p.evaluate(() => { const a = document.activeElement; return a ? (a.dataset.act || a.dataset.k || a.name || a.tagName) + '|' + (a.type || '') : ''; });
  async function tabTo(pred, back) { for (let k = 0; k < 25; k++) { if (pred(await focused())) return true; await p.keyboard.press(back ? 'Shift+Tab' : 'Tab'); } return false; }
  await L.locator('input[name="inq-tir-pred"]').first().focus();
  await p.keyboard.press('Space');
  ok(await tabTo((f) => f.startsWith('gowords|')), 'TIR: dùng Tab tới nút Học từ khoá');
  await p.keyboard.press('Enter');
  ok(await tabTo((f) => f.startsWith('go2|')), 'TIR: dùng Tab tới nút Làm thí nghiệm');
  await p.keyboard.press('Enter');
  for (const [k, v] of ['20', '41.9', '60'].entries()) {
    await tabTo((f) => f === 'i|number', k > 0);            /* lần sau: tiêu điểm đang ở nút Ghi kết quả, lùi lại một ô */
    await p.keyboard.press('Control+A'); await p.keyboard.type(v); await p.keyboard.press('Tab');
    await tabTo((f) => f.startsWith('rec|')); await p.keyboard.press('Enter');
  }
  await tabTo((f) => f === 'i|range', true);
  await p.keyboard.press('ArrowRight');
  const iNow = (await obs(p, 'inq-tir')) && await p.evaluate(() => window.LabKit.instances['inq-tir']._state.setup.i);
  ok(Math.abs(iNow - 60.1) < 1e-9, 'TIR: phím mũi tên chỉnh góc tới từng 0,1°', iNow);
  const o = await obs(p, 'inq-tir');
  ok(o.rows.length === 3 && o.rows[0].tir === false && o.rows[1].tir === true && o.rows[2].tir === true, 'TIR: 20° có tia khúc xạ; 41,9° và 60° phản xạ toàn phần', o.rows.map((r) => r.r));
  ok(!/i<sub>th<\/sub>/.test(await L.innerHTML()), 'TIR: chưa trả lời thì chưa hiện công thức góc tới hạn');
  await tabTo((f) => f.startsWith('go3|')); await p.keyboard.press('Enter');
  await tabTo((f) => f.startsWith('inq-tir-law|')); await p.keyboard.press('Space');
  const res = await L.innerText();
  ok(/41,8°/.test(res), 'TIR: kết luận hiện i_th ≈ 41,8° (thuỷ tinh n = 1,5)', (res.match(/≈ [\d,]+°/) || [''])[0]);
  ok((await obs(p, 'inq-tir')).lawCorrect === true, 'TIR: làm trọn bằng bàn phím, câu rút quy luật được ghi nhận');
  await p.screenshot({ path: '/tmp/dev/shots/gd2-1280-tir.png' });
  await p.close();
}

/* ---------- 4. Sai số đo: tắt mặc định; bật thì cùng hạt giống ra cùng số liệu ---------- */
{
  const p = await page();
  const L = await open(p, LABS[1][0], 'inq-ohm');
  async function runOnce(seed) {
    await p.evaluate(() => window.LabKit.instances['inq-ohm'].reset());
    await L.locator('.ilab-opt').first().tap().catch(() => L.locator('.ilab-opt').first().click());
    await L.locator('[data-act="gowords"]').click(); await L.locator('[data-act="go2"]').click();
    await L.locator('.ilab-noise summary').click();
    if (seed) { await L.locator('[data-noise]').check(); await L.locator('[data-seed]').fill(String(seed)); await L.locator('[data-seed]').press('Tab'); }
    for (const U of [2, 4, 6]) { await L.locator('input.ilab-num[data-k="U"]').fill(String(U)); await L.locator('input.ilab-num[data-k="U"]').press('Tab'); await L.locator('[data-act="rec"]').click(); }
    return (await obs(p, 'inq-ohm')).rows.map((r) => r.I);
  }
  const clean = await runOnce(0);
  ok(JSON.stringify(clean) === '[0.1,0.2,0.3]', 'Sai số đo tắt mặc định: số liệu đúng lí thuyết', clean);
  const a = await runOnce(1234), c = await runOnce(1234), d = await runOnce(99);
  ok(JSON.stringify(a) === JSON.stringify(c), 'Cùng hạt giống 1234 → cùng số liệu (giáo viên tái hiện được)', a);
  ok(JSON.stringify(a) !== JSON.stringify(d) || JSON.stringify(a) !== JSON.stringify(clean), 'Hạt giống khác cho số liệu khác', d);
  await p.close();
}

/* ---------- 5. Dãy hoạt động hoá học: cảnh báo an toàn song ngữ, không ghi trùng ---------- */
{
  const p = await page({ hasTouch: true, isMobile: true });
  const L = await open(p, LABS[2][0], 'inq-series');
  const s1 = await L.locator('.ilab-safe').innerText();
  ok(/kính/.test(s1) && /glasses/.test(s1), 'Hoá: cảnh báo an toàn hai ngôn ngữ', s1.slice(0, 60));
  ok(/mô phỏng/.test(await L.innerText()), 'Hoá: ghi rõ mô phỏng không thay thế thực hành thật');
  await L.locator('.ilab-opt').first().tap(); await L.locator('[data-act="gowords"]').tap(); await L.locator('[data-act="go2"]').tap();
  const pairs = [['Cu', 'HCl'], ['Mg', 'HCl'], ['Fe', 'CuSO4'], ['Fe', 'CuSO4']];
  for (const [m, s] of pairs) {
    await L.locator('input[data-k="metal"][value="' + m + '"]').tap({ force: true });
    await L.locator('input[data-k="solution"][value="' + s + '"]').tap({ force: true });
    await L.locator('[data-act="rec"]').tap();
  }
  const o = await obs(p, 'inq-series');
  ok(o.rows.length === 3 && o.rows[0].reacts === false && o.rows[1].reacts === true, 'Hoá: Cu + HCl không phản ứng, Mg + HCl có; cặp trùng không ghi lần hai', o.rows.map((r) => r.metal + '+' + r.solution + ':' + r.reacts));
  await L.locator('[data-act="go3"]').tap(); await L.locator('.ilab-opt').first().tap();
  const t = await L.innerText();
  ok(/Fe \+ CuSO₄ → FeSO₄ \+ Cu↓/.test(t) && /không phải kim loại nào/.test(t), 'Hoá: kết luận có phương trình đã ghi và sửa hiểu sai về hydrogen');
  await p.close();
}

/* ---------- 6. Bố cục 360 px không tràn ngang ---------- */
{
  const p = await page();
  for (const [url, id] of LABS) {
    const L = await open(p, url, id);
    await L.locator('.ilab-opt').first().click(); await L.locator('[data-act="gowords"]').click(); await L.locator('[data-act="go2"]').click();
    const w = await L.evaluate((e) => [e.scrollWidth, e.clientWidth]);
    ok(w[0] <= w[1] + 1, id + ': 360 px không tràn ngang', w);
    const small = await L.evaluate((e) => Array.from(e.querySelectorAll('button, select, input[type="number"], .ilab-chip, .ilab-opt')).filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => x.className || x.tagName));
    ok(small.length === 0, id + ': vùng chạm ≥ 44 px', small.slice(0, 5));
    await L.screenshot({ path: '/tmp/dev/shots/gd2-360-' + id + '.png' });
  }
  await p.close();
}
ok(errs.length === 0, 'Không lỗi trang', errs.slice(0, 3));
console.log(pass + ' đạt, ' + fail + ' lỗi');
await b.close();
process.exit(fail ? 1 : 0);

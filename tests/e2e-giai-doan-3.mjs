/* Kiểm thử giao diện Giai đoạn 3 — thang song ngữ 4 bậc và luyện nói (Playwright + Chrome). Cần máy chủ thử ở http://localhost:8788.
   Chạy: node tests/e2e-giai-doan-3.mjs */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8788/';
const ARGS = ['--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'];
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ARGS });
let pass = 0, fail = 0;
const ok = (c, name, info) => { (c ? pass++ : fail++); console.log((c ? 'PASS ' : 'FAIL ') + name + (info != null ? ' — ' + (typeof info === 'string' ? info : JSON.stringify(info)) : '')); };
const errs = [];
/* Chọn ô radio: thí nghiệm vẽ lại sau mỗi lựa chọn nên bấm lại tới khi ô mới được chọn. */
async function pick(scope, sel) { for (let k = 0; k < 4; k++) { await scope.locator(sel).evaluate((e) => e.click()).catch(() => {}); if (await scope.locator(sel).isChecked().catch(() => false)) return; await new Promise((r) => setTimeout(r, 150)); } }
const LABS = { tir: ['#/khtn-9/bai-6/30', 'inq-tir'], ohm: ['#/khtn-9/bai-11/56', 'inq-ohm'], ser: ['#/khtn-9/bai-19/93', 'inq-series'] };
async function page(opts, init) {
  const ctx = await b.newContext(Object.assign({ viewport: { width: 360, height: 800 } }, opts || {}));
  if (init) await ctx.addInitScript(init);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/fonts\.g/, (r) => r.abort());
  return p;
}
async function open(p, key, level) {
  const [url, id] = LABS[key];
  await p.goto(BASE + url); await p.waitForTimeout(900);
  await p.evaluate(([id, lv]) => { const L = window.LabKit.instances[id]; L.reset(); if (lv) L.setLanguageLevel(lv); }, [id, level || 0]);
  const L = p.locator('[data-ilab="' + id + '"]'); await L.scrollIntoViewIfNeeded();
  return L;
}
/* Làm trọn một bài: dự đoán → từ khoá → đo 3 lần → quy luật → nói hoặc viết → kiểm tra nhanh */
async function finish(p, key, L, how) {
  const id = LABS[key][1];
  await L.locator('.ilab-opt').first().click();
  await L.locator('[data-act="gowords"]').click();
  for (const q of await p.evaluate((id) => { const s = window.LabKit.specs[id].clil.terms; return [1, 3, 5].map((i) => ({ id: 'k' + i, en: s[i].en })); }, id)) await L.locator('input[data-kw="' + q.id + '"][value="' + q.en + '"]').check();
  await L.locator('[data-act="go2"]').click();
  if (key === 'ser') {
    for (const [m, s] of [['Mg', 'HCl'], ['Cu', 'HCl'], ['Fe', 'CuSO4']]) { await L.locator('input[data-k="metal"][value="' + m + '"]').click({ force: true }); await L.locator('input[data-k="solution"][value="' + s + '"]').click({ force: true }); await L.locator('[data-act="rec"]').click(); }
  } else {
    const k = key === 'tir' ? 'i' : 'U';
    for (const v of key === 'tir' ? [20, 30, 60] : [2, 4, 6]) { await L.locator('input.ilab-num[data-k="' + k + '"]').fill(String(v)); await L.locator('input.ilab-num[data-k="' + k + '"]').press('Tab'); await L.locator('[data-act="rec"]').click(); }
  }
  await L.locator('[data-act="go3"]').click();
  await L.locator('input[name="' + id + '-law"][value="' + await p.evaluate((id) => window.LabKit.specs[id].law.answer, id) + '"]').check();
  await L.locator('[data-act="gospeak"]').click();
  await L.locator('.ilab-sub [data-n="write"]').click();                     /* bước Nói: việc nhỏ "Viết" */
  if (how === 'write') await L.locator('textarea[data-txt="explainText"]').fill('The results show that the pattern is clear.');
  await L.locator('[data-act="gocheck"]').click();
  for (let i = 0; i < 3; i++) {
    const right = await p.evaluate(([id, i]) => window.LabKit.specs[id].clil.errors[i].right, [id, i]);
    await pick(L, 'input[data-fix="' + i + '"][value="' + right.replace(/"/g, '\\"') + '"]');
  }
  return p.evaluate(() => JSON.parse(localStorage.getItem('sgk.labScores') || '{}'));
}

/* ---------- 1. Bốn bậc hiển thị khác nhau ---------- */
{
  const p = await page();
  let L = await open(p, 'tir', 1);
  ok(await L.locator('.ilab-lv button[data-act="lvl"]').count() === 4, 'Có nút chọn 4 bậc song ngữ trong thí nghiệm');
  const q1 = await L.locator('.ilab-q').innerHTML();
  ok(/<mark class="ilab-kw" lang="en">angle of incidence<\/mark>/.test(q1) && !/class="ilab-en"/.test(q1), 'Bậc 1: tiếng Việt, từ khoá tiếng Anh nổi bật, không cả câu tiếng Anh', q1.replace(/<[^>]+>/g, '').slice(0, 70));
  await L.locator('[data-act="lvl"][data-n="2"]').click();
  const q2 = await L.locator('.ilab-q').innerHTML();
  await L.locator('.ilab-q [data-tr]').click();
  ok(/<b class="ilab-en" lang="en">When/.test(q2) && /data-tr/.test(q2) && /tăng góc tới/.test(await L.locator('.ilab-q .ilab-trv').innerText()), 'Bậc 2: tiếng Anh trước, bấm để mở tiếng Việt từng câu');
  await L.locator('[data-act="lvl"][data-n="3"]').click();
  ok(/class="ilab-gl"[^>]*> \(góc tới\)/.test(await L.locator('.ilab-q').innerHTML()), 'Bậc 3: tiếng Anh, chú giải nghĩa Việt sau từ khoá');
  await L.locator('[data-act="lvl"][data-n="4"]').click();
  const q4 = await L.locator('.ilab-q').innerText();
  ok(!/[ăâđêôơư]/i.test(q4) && await p.evaluate(() => localStorage.getItem('sgk.supportLevel')) === '4', 'Bậc 4: chỉ tiếng Anh, bậc được lưu', q4.slice(0, 60));
  await L.locator('[data-act="peek"]').click();
  ok(/[ăâđêôơư]/i.test(await L.locator('.ilab-q').innerText()), 'Bậc 4: nút "Tiếng Việt khi cần" mở lại tiếng Việt');
  const safe = await L.locator('.ilab-safe').innerText();
  ok(/laser/.test(safe) && /mắt/.test(safe), 'Cảnh báo an toàn luôn đủ hai ngôn ngữ ở mọi bậc', safe.slice(0, 50));
  await p.evaluate(() => localStorage.setItem('sgk.supportLevel', '1'));
  await p.close();
}

/* ---------- 2. Từ khoá: 6–8 từ, đủ hình, phiên âm, nghĩa, câu mẫu, nút nghe ---------- */
{
  const p = await page();
  for (const key of ['tir', 'ohm', 'ser']) {
    const L = await open(p, key, 1);
    await L.locator('.ilab-opt').first().click(); await L.locator('[data-act="gowords"]').click();
    const n = await L.locator('.ilab-word').count();
    const full = await L.locator('.ilab-word').evaluateAll((xs) => xs.every((x) => x.querySelector('.ilab-wico svg') && /^\/.+\/$/.test(x.querySelector('.ilab-ipa').textContent) && x.querySelector('.ilab-wvi') && x.querySelector('.ilab-wex').textContent.split(' ').length >= 4 && x.querySelector('[data-say]')));
    ok(n >= 6 && n <= 8 && full, key + ': ' + n + ' từ khoá, mỗi từ có hình, phiên âm, nghĩa, câu mẫu, nút nghe');
  }
  await p.close();
}

/* ---------- 3. Bậc 1, cảm ứng, TỪ CHỐI micro → vẫn học trọn bài bằng cách viết ---------- */
{
  /* Micro bị chặn: cả ghi âm lẫn nhận dạng giọng nói đều báo not-allowed */
  const deny = () => {
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('denied', 'NotAllowedError'));
    window.SpeechRecognition = function () { const r = this; r.start = () => setTimeout(() => r.onerror && r.onerror({ error: 'not-allowed' }), 30); r.stop = () => {}; };
  };
  const p = await page({ hasTouch: true, isMobile: true }, deny);
  const L = await open(p, 'ohm', 1);
  await L.locator('.ilab-opt').first().tap();
  await L.locator('[data-act="gowords"]').tap();
  for (const q of await p.evaluate(() => { const s = window.LabKit.specs['inq-ohm'].clil.terms; return [1, 3, 5].map((i) => ({ id: 'k' + i, en: s[i].en })); })) await pick(L, 'input[data-kw="' + q.id + '"][value="' + q.en + '"]');
  await L.locator('[data-act="go2"]').tap();
  for (const v of [2, 4, 6]) { await L.locator('input.ilab-num[data-k="U"]').fill(String(v)); await L.locator('input.ilab-num[data-k="U"]').press('Tab'); await L.locator('[data-act="rec"]').tap(); }
  await L.locator('[data-act="go3"]').tap();
  await L.locator('input[name="inq-ohm-law"][value="more"]').check();          /* lần đầu chọn sai */
  await L.locator('input[name="inq-ohm-law"][value="double"]').check();
  await L.locator('[data-act="gospeak"]').tap();
  await L.locator('select[data-frame="a"]').selectOption('the voltage'); await L.locator('select[data-frame="b"]').selectOption('the current'); await L.locator('select[data-frame="c"]').selectOption('decreases');
  ok(/chưa khớp số liệu/.test(await L.innerText()), 'Ghép câu sai với số liệu thì được nhắc xem lại đồ thị');
  await L.locator('select[data-frame="c"]').selectOption('increases');
  ok(/When the voltage increases, the current increases\./.test(await L.innerText()) && !/chưa khớp số liệu/.test(await L.innerText()), 'Ghép câu đúng: "When the voltage increases, the current increases."');
  ok(await L.locator('textarea[data-txt="explainText"]').count() === 0 && await L.locator('[data-sc-say], [data-act="recstart"]').count() === 0, 'Bước Nói: màn Ghép câu chỉ có việc ghép câu');
  await L.locator('[data-act="sub"][data-n="say"]').last().tap();
  ok(await L.locator('[data-sc-say]').isDisabled() && /đồng ý/.test(await L.innerText()), 'Màn Nói: phải đồng ý trước khi dùng nhận dạng giọng nói');
  await L.locator('[data-sc-ok]').check();
  await L.locator('[data-sc-say]').tap(); await p.waitForTimeout(400);
  const t = await L.innerText();
  ok(/Micro đang bị chặn/.test(t), 'Từ chối micro: báo rõ lí do', t.match(/Micro[^.]*\./) && t.match(/Micro[^.]*\./)[0]);
  await L.locator('[data-act="sub"][data-n="write"]').last().tap();
  await L.locator('textarea[data-txt="explainText"]').fill('The results show that the current is directly proportional to the voltage.');
  await L.locator('[data-act="gocheck"]').tap();
  for (let i = 0; i < 3; i++) { const right = await p.evaluate((i) => window.LabKit.specs['inq-ohm'].clil.errors[i].right, i); await pick(L, 'input[data-fix="' + i + '"][value="' + right + '"]'); }
  ok(/thiếu -s ngôi thứ ba/.test(await L.innerText()) && (await L.locator('.ilab-why').first().innerText()).split(/[.!?]\s/).length <= 2, 'Lỗi thường gặp có giải thích tiếng Việt, tối đa 2 câu');
  const sc = await p.evaluate(() => JSON.parse(localStorage.getItem('sgk.labScores'))['inq-ohm']);
  ok(sc && sc.done === true && sc.english.wrote === true && sc.english.spoke === false, 'Bậc 1 + từ chối micro: học trọn bài bằng cách viết', sc && { done: sc.done, wrote: sc.english.wrote });
  ok(sc && sc.subject === false && sc.english.pct === 100, 'Điểm môn học (sai lần đầu) và tiếng Anh (100%) lưu RIÊNG; sai ngữ pháp không trừ điểm môn', sc && { subject: sc.subject, en: sc.english.pct });
  ok(/Em đã học trọn bài/.test(await L.innerText()), 'Màn Kiểm tra nhanh báo đã học trọn bài');
  const w = await L.evaluate((e) => [e.scrollWidth, e.clientWidth]);
  ok(w[0] <= w[1] + 1, '360 px: các bước mới không tràn ngang', w);
  const small = await L.evaluate((e) => Array.from(e.querySelectorAll('button, select, .ilab-chip, .ilab-opt')).filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => x.className || x.tagName));
  ok(small.length === 0, '360 px: vùng chạm ≥ 44 px ở các bước mới', small.slice(0, 5));
  await L.screenshot({ path: '/tmp/dev/shots/gd3-360-check.png' });
  await p.close();
}

/* ---------- 4. Bậc 4, có micro (giả lập): ghi âm → nghe lại cạnh mẫu → tự đánh giá ---------- */
{
  const p = await page({ viewport: { width: 1280, height: 900 } }, () => { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; });   /* trình duyệt không nhận dạng được → ghi âm tự so */
  const L = await open(p, 'tir', 4);
  await L.locator('.ilab-opt').first().click(); await L.locator('[data-act="gowords"]').click();
  ok(!(await L.locator('.ilab-wvi').count()), 'Bậc 4: thẻ từ khoá ẩn nghĩa Việt');
  await L.locator('[data-act="go2"]').click();
  for (const v of [20, 30, 60]) { await L.locator('input.ilab-num[data-k="i"]').fill(String(v)); await L.locator('input.ilab-num[data-k="i"]').press('Tab'); await L.locator('[data-act="rec"]').click(); }
  await L.locator('[data-act="go3"]').click(); await L.locator('input[name="inq-tir-law"][value="both"]').check();
  await L.locator('[data-act="gospeak"]').click();
  await L.locator('.ilab-sub [data-n="say"]').click();
  ok(!/[ăâđêôơư]/i.test(await L.locator('.ilab-q').innerText()), 'Bậc 4: màn Nói chỉ có tiếng Anh');
  await L.locator('[data-micok]').check();
  await L.locator('[data-act="recstart"]').click(); await p.waitForTimeout(1500);
  await L.locator('[data-act="recstop"]').click(); await p.waitForTimeout(800);
  const audio = await L.locator('.ilab-cmp2 audio').count();
  ok(audio === 1 && await L.locator('.ilab-cmp2 [data-say]').count() === 1, 'Ghi âm xong: bản ghi của em nằm cạnh nút nghe câu mẫu');
  ok(await p.evaluate(() => Object.keys(localStorage).filter((k) => /audio|record|blob/i.test(k) || /blob:/.test(localStorage.getItem(k) || '')).length) === 0, 'Bản ghi không lưu vào bộ nhớ trình duyệt, không tải lên');
  ok(await L.locator('.ilab-self').count() === 3, 'Có 3 tiêu chí tự đánh giá sau khi nói');
  for (const k of ['k', 's', 'f']) await L.locator('input[data-self="' + k + '"][value="3"]').check();
  await L.locator('[data-act="gocheck"]').click();
  for (let i = 0; i < 3; i++) { const right = await p.evaluate((i) => window.LabKit.specs['inq-tir'].clil.errors[i].right, i); await pick(L, 'input[data-fix="' + i + '"][value="' + right + '"]'); }
  const sc = await p.evaluate(() => JSON.parse(localStorage.getItem('sgk.labScores'))['inq-tir']);
  ok(sc && sc.done === true && sc.english.spoke === true && sc.level === 4 && sc.subject === true, 'Bậc 4: học trọn bài bằng cách nói', sc && { done: sc.done, spoke: sc.english.spoke, level: sc.level });
  await p.screenshot({ path: '/tmp/dev/shots/gd3-1280-check.png' });
  await p.close();
}

/* ---------- 5. Gợi ý lên bậc khi đúng ≥ 80% ở 2 bài liên tiếp (luôn cho đổi tay) ---------- */
{
  const p = await page({ viewport: { width: 1280, height: 900 } });
  await p.goto(BASE); await p.evaluate(() => { localStorage.removeItem('sgk.labScores'); localStorage.setItem('sgk.supportLevel', '1'); });
  let L = await open(p, 'tir', 1); await finish(p, 'tir', L, 'write');
  ok(!(await L.locator('.ilab-sug').count()), 'Mới 1 bài thì chưa gợi ý lên bậc');
  L = await open(p, 'ser', 1); await finish(p, 'ser', L, 'write');
  ok(/Lên Bậc 2/.test(await L.locator('.ilab-sug').innerText().catch(() => '')), 'Đủ 2 bài liên tiếp ≥ 80% ở Bậc 1 → gợi ý lên Bậc 2');
  await L.locator('.ilab-sug [data-act="lvl"]').click();
  ok(await p.evaluate(() => localStorage.getItem('sgk.supportLevel')) === '2', 'Bấm gợi ý thì chuyển sang Bậc 2 và lưu lại');
  await p.close();
}

/* ---------- 6. Mẹo phát âm và câu mẫu có nút nghe ---------- */
{
  const p = await page();
  const L = await open(p, 'ser', 1);
  await finish(p, 'ser', L, 'write');
  await L.locator('.ilab-steps [data-act="step"][data-n="5"]').click();
  await L.locator('.ilab-sub [data-n="say"]').click();
  await L.locator('.ilab-pron summary').click();
  await L.locator('details.ilab-box:not(.ilab-pron) summary').click();
  const items = await L.locator('.ilab-pron li').allInnerTexts();
  ok(items.length === 5 && /Âm cuối/.test(items[0]) && /Cụm phụ âm/.test(items[1]) && /Trọng âm/.test(items[2]) && /-s và -ed/.test(items[3]) && /sh|th|ch/.test(items[4]), 'Gói phát âm: âm cuối, cụm phụ âm, trọng âm, đuôi -s/-ed, âm th/sh/ch', items.length);
  ok(await L.locator('.ilab-models [data-say]').count() >= 3, 'Có ít nhất 3 câu mẫu, mỗi câu có nút nghe');
  await p.close();
}
ok(errs.length === 0, 'Không lỗi trang', errs.slice(0, 3));
console.log(pass + ' đạt, ' + fail + ' lỗi');
await b.close();
process.exit(fail ? 1 : 0);

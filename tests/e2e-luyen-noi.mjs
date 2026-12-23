/* Kiểm thử Luyện nói: nói vào micro, máy cho biết từ nào nghe rõ (Playwright + Chrome; nhận dạng giọng nói được giả lập).
   Cần máy chủ thử ở http://localhost:8788. Chạy: node tests/e2e-luyen-noi.mjs */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8788/';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let pass = 0, fail = 0;
const ok = (c, name, info) => { (c ? pass++ : fail++); console.log((c ? 'PASS ' : 'FAIL ') + name + (info != null ? ' — ' + (typeof info === 'string' ? info : JSON.stringify(info)) : '')); };
const errs = [];
/* Bộ nhận dạng giả: trả câu trong window.__heard; __local = true thì báo có nhận dạng ngay trên máy. */
const mock = (opt) => {
  window.__heard = ''; window.__said = [];
  function SR() { const r = this; r.start = () => { window.__srStarted = (window.__srStarted || 0) + 1; window.__srLocal = r.processLocally === true; setTimeout(() => r.onresult && r.onresult({ results: [[{ transcript: window.__heard }]] }), 40); }; r.stop = () => {}; }
  if (opt && opt.local) SR.available = () => Promise.resolve('available');
  if (!(opt && opt.none)) { window.SpeechRecognition = SR; window.webkitSpeechRecognition = SR; } else { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; }
  if (window.speechSynthesis) window.speechSynthesis.speak = (u) => { window.__said.push([u.text, u.rate]); };
};
async function page(opt, vp) {
  const ctx = await b.newContext({ viewport: vp || { width: 360, height: 780 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(mock, opt || {});
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/fonts\.g/, (r) => r.abort());
  return { p, ctx };
}
const fits = async (p, label) => {
  const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(w[0] <= w[1], label + ': 360 px không tràn ngang', w);
  const small = await p.evaluate(() => Array.from(document.querySelectorAll('main button, main a.btn, main a.tch__a')).filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => x.className || x.tagName));
  ok(small.length === 0, label + ': vùng chạm ≥ 44 px', small.slice(0, 4));
};

/* ---------- 1. Màn chọn bộ câu → màn một câu; phải đồng ý trước; chấm từ nghe rõ ---------- */
{
  const { p, ctx } = await page();
  await p.goto(BASE + '#/'); await p.waitForTimeout(700);
  ok(await p.locator('.tabbar__a', { hasText: 'Luyện nói' }).count() === 1, 'Thanh dưới có mục Luyện nói');
  await p.locator('.tabbar__a', { hasText: 'Luyện nói' }).tap(); await p.waitForTimeout(500);
  ok(/#\/giao-tiep$/.test(p.url()) && await p.locator('.tk__tabs a').count() === 2 && await p.locator('.tk__lab[href="#/luyen-noi"]').count() === 1, 'Thanh dưới → Luyện nói: tab Học sinh/Giáo viên, có lối vào "Nói về thí nghiệm"');
  await p.locator('.tk__lab').tap(); await p.waitForTimeout(400);
  const sets = await p.locator('.tch__a b').allInnerTexts();
  ok(/#\/luyen-noi$/.test(p.url()) && sets.length >= 4 && await p.locator('[data-sc-say]').count() === 0, 'Màn 1 chỉ để chọn bộ câu thí nghiệm', sets);
  await fits(p, 'Luyện nói – chọn bộ');
  await p.locator('.tch__a', { hasText: 'Từ khoá: Định luật Ohm' }).tap(); await p.waitForTimeout(400);
  ok(/luyen-noi\/tu-ohm\/1$/.test(p.url()) && await p.locator('.ln-en').count() === 1 && /voltage/.test(await p.locator('.ln-en').innerText()), 'Màn 2: một câu duy nhất ("voltage"), có phiên âm', await p.locator('.ln-ipa').innerText());
  ok(await p.locator('[data-sc-say]').isDisabled() && await p.locator('.sc-consent').count() === 1, 'Chưa đồng ý thì nút micro bị khoá, có giải thích giọng nói có thể gửi tới hãng trình duyệt');
  await p.locator('[data-sc-ok]').check();
  ok(!(await p.locator('[data-sc-say]').isDisabled()) && await p.evaluate(() => localStorage.getItem('sgk.asrConsent')) === '1', 'Đồng ý xong thì bấm micro được (lưu lựa chọn, tắt lại ở Cài đặt)');
  ok(/Đọc gần giống: vôn-tơ-gi/.test(await p.locator('.sc-vn').innerText()), 'Có cách đọc kiểu tiếng Việt dưới từ mẫu (voltage → vôn-tơ-gi)', await p.locator('.sc-vn').innerText());
  await p.evaluate(() => { window.__heard = 'voltage'; });
  await p.locator('[data-sc-say]').tap(); await p.waitForTimeout(400);
  const live = await p.locator('[data-sc-out]').innerText();
  ok(/Còn [56] giây/.test(live) && await p.locator('[data-sc-stop]').count() === 1 && await p.locator('.sc-v').count() === 0, 'Đang nghe: đếm ngược ~4 giây mỗi từ (tối thiểu 6 giây), có nút "Em nói xong", chưa ra kết quả sớm', live.replace(/\n/g, ' '));
  await p.waitForSelector('.sc-v', { timeout: 4000 });
  ok(/100%/.test(await p.locator('[data-sc-out]').innerText()) && await p.locator('.sc-v.is-green').count() === 1 && /Chuẩn/.test(await p.locator('.sc-v').innerText()) && await p.locator('.sc-w.is-ok').count() === 1, 'Nói đúng hết: 100%, nhãn "Chuẩn" màu xanh lá, từ tô xanh');
  await p.locator('a.btn', { hasText: 'Câu sau' }).tap(); await p.waitForTimeout(300);
  const say = async (h) => { await p.evaluate((x) => { window.__heard = x; }, h); await p.locator('[data-sc-say]').tap(); await p.waitForTimeout(250); await p.locator('[data-sc-stop]').tap(); await p.waitForSelector('.sc-v, .ilab-warn', { timeout: 3000 }); return p.locator('[data-sc-out]').innerText(); };
  let out = await say('car rent');
  ok(/75%/.test(out) && /Gần chuẩn/.test(out) && await p.locator('.sc-v.is-yellow').count() === 1 && await p.locator('.sc-w.is-near').count() === 1 && /car rent/.test(out), 'Không quá khắt khe: "car rent" thay "current" → 75% Gần chuẩn (vàng)', out.split('\n')[1]);
  out = await say('apple');
  ok(/0%/.test(out) && /Chưa chuẩn/.test(out) && await p.locator('.sc-v.is-red').count() === 1 && await p.locator('.sc-w.is-miss').count() === 1 && /Đọc lại:\s*current \(cơn-t\)/.test(out), 'Sai hẳn → dưới 60% Chưa chuẩn (đỏ), gợi ý đọc lại kèm cách đọc kiểu Việt', out.replace(/\n/g, ' | '));
  ok(/≥ 80% chuẩn/.test(out) && /60–79% gần chuẩn/.test(out) && /< 60% chưa chuẩn/.test(out), 'Có chú thích 3 màu');
  await p.locator('button', { hasText: 'Mẫu chậm' }).tap(); await p.waitForTimeout(200);
  ok((await p.evaluate(() => window.__said)).some((x) => x[0] === 'current' && Math.abs(x[1] - 0.6) < 1e-6), 'Có nút nghe mẫu chậm');
  ok(await p.evaluate(() => Object.keys(localStorage).filter((k) => /audio|record|voice-rec/i.test(k)).length) === 0, 'Không lưu giọng nói của học sinh');
  await fits(p, 'Luyện nói – một câu');
  await p.screenshot({ path: '/tmp/dev/shots/ln-360.png' });
  await ctx.close();
}

/* ---------- 2. Máy nhận dạng ngay trên máy: không phải gửi đi, không cần hỏi đồng ý gửi ---------- */
{
  const { p, ctx } = await page({ local: true });
  await p.goto(BASE + '#/luyen-noi/hoc-sinh/2'); await p.waitForTimeout(800);
  ok(await p.locator('.sc-consent').count() === 0 && !(await p.locator('[data-sc-say]').isDisabled()), 'Nhận dạng trên máy: không cần hộp đồng ý gửi giọng nói');
  await p.evaluate(() => { window.__heard = "I don't understand"; });
  await p.locator('[data-sc-say]').tap(); await p.waitForSelector('.sc-v', { timeout: 4000 });
  ok(/100%/.test(await p.locator('[data-sc-out]').innerText()) && /không rời máy/.test(await p.locator('[data-sc-out]').innerText()) && await p.evaluate(() => window.__srLocal) === true, 'Bật chế độ nhận dạng trên máy (processLocally)');
  await ctx.close();
}

/* ---------- 3. Trình duyệt không có nhận dạng: ghi âm và tự so với mẫu ---------- */
{
  const { p, ctx } = await page({ none: true });
  await p.goto(BASE + '#/luyen-noi/ket-luan/1'); await p.waitForTimeout(800);
  ok(/chưa hỗ trợ nhận dạng/.test(await p.locator('main').innerText()) && await p.locator('[data-ln-rec]').count() === 1, 'Không có nhận dạng: báo rõ, chuyển sang ghi âm tự so');
  await ctx.close();
}

/* ---------- 4. Trong thí nghiệm: bước Nói chia 3 việc nhỏ; nói xong mới tự đánh giá ---------- */
{
  const { p, ctx } = await page({}, { width: 1280, height: 900 });
  await p.goto(BASE + '#/khtn-9/bai-11/56'); await p.waitForTimeout(900);
  await p.evaluate(() => { localStorage.setItem('sgk.asrConsent', '1'); const L = window.LabKit.instances['inq-ohm']; L.reset(); L.setLanguageLevel(1); });
  const L = p.locator('[data-ilab="inq-ohm"]'); await L.scrollIntoViewIfNeeded();
  await L.locator('.ilab-opt').first().click(); await L.locator('[data-act="gowords"]').click(); await L.locator('[data-act="go2"]').click();
  for (const v of [2, 4, 6]) { await L.locator('input.ilab-num[data-k="U"]').fill(String(v)); await L.locator('input.ilab-num[data-k="U"]').press('Tab'); await L.locator('[data-act="rec"]').click(); }
  await L.locator('[data-act="go3"]').click(); await L.locator('input[name="inq-ohm-law"][value="double"]').evaluate((e) => e.click());
  await L.locator('[data-act="gospeak"]').click();
  ok(await L.locator('.ilab-sub button').count() === 3 && await L.locator('textarea, [data-sc-say]').count() === 0, 'Bước Nói: 3 việc nhỏ (Ghép câu · Nói · Viết), mỗi lúc một việc');
  await L.locator('select[data-frame="a"]').selectOption('the voltage'); await L.locator('select[data-frame="b"]').selectOption('the current'); await L.locator('select[data-frame="c"]').selectOption('increases');
  await L.locator('.ilab-panel [data-act="sub"][data-n="say"]').last().click();
  ok(/When the voltage increases, the current increases\./.test(await L.locator('.ilab-say-t').innerText()) && !(await L.locator('.ilab-self').count()), 'Màn Nói hiện câu em vừa ghép; chưa nói thì chưa tự đánh giá');
  await p.evaluate(() => { window.__heard = 'when the voltage increase the current'; });
  ok(/Đọc gần giống: .*vôn-tơ-gi/.test(await L.locator('.sc-vn').innerText()), 'Màn Nói trong thí nghiệm có cách đọc kiểu Việt');
  await L.locator('[data-sc-say]').click(); await p.waitForTimeout(300); await L.locator('[data-sc-stop]').click(); await L.locator('.sc-v').waitFor({ timeout: 3000 });
  ok(await L.locator('.sc-w.is-near').count() === 1 && await L.locator('.sc-w.is-miss').count() === 1 && /Gần chuẩn/.test(await L.innerText()) && await L.locator('.ilab-self').count() === 3, 'Thiếu đuôi -s (tô vàng) và thiếu một từ (tô đỏ): "Gần chuẩn"; sau khi nói mới hiện 3 tiêu chí tự đánh giá');
  ok((await p.evaluate(() => window.LabKit.instances['inq-ohm'].getObservations().english.spoke)) === true, 'Nói qua micro được tính là "đã nói" (mức tiến bộ tiếng Anh)');
  await p.screenshot({ path: '/tmp/dev/shots/ln-lab.png' });
  await ctx.close();
}
ok(errs.length === 0, 'Không lỗi trang', errs.slice(0, 3));
console.log(pass + ' đạt, ' + fail + ' lỗi');
await b.close();
process.exit(fail ? 1 : 0);

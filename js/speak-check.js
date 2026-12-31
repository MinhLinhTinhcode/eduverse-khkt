/* ==========================================================================
   SPEAK CHECK — nói vào micro, máy cho biết nghe được những từ nào (Luyện phát âm).
   - Dùng bộ nhận dạng giọng nói của trình duyệt (Web Speech API).
     · Nếu trình duyệt nhận dạng NGAY TRÊN MÁY (processLocally) thì giọng nói không rời máy.
     · Nếu phải gửi lên dịch vụ của hãng trình duyệt (Google, Apple…) thì PHẢI có đồng ý rõ ràng (khoá sgk.asrConsent).
   - Không ghi âm, không lưu, không tải tệp âm thanh lên máy chủ EduVerse.
   - Kết quả là GỢI Ý độ chuẩn (≥ 80% xanh lá, 60–79% vàng, < 60% đỏ), không chấm điểm cứng; so khớp nới lỏng (từ na ná được nửa… ¾).
   - Nghe khoảng 4 giây mỗi từ (6–40 giây), không trả kết quả sớm; em bấm "Em nói xong" để dừng.
   Hàm thuần (kiểm thử: tests/speak-check.test.mjs): SpeakCheck.compare(target, heard), SpeakCheck.words(text)
   ========================================================================== */
(function () {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;
  const NUM = { zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10' };
  /* Tách từ: chữ thường, bỏ dấu câu, giữ số và dấu nháy trong từ (don't, it's); "°" và đơn vị đọc khác nhau nên bỏ. */
  function words(text) {
    return String(text || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9'\s-]/g, ' ').replace(/-/g, ' ')
      .split(/\s+/).map((w) => w.replace(/^'+|'+$/g, '')).filter(Boolean).map((w) => NUM[w] || w);
  }
  /* Từ chức năng (the, a, is…) hay bị máy nghe sót: chỉ tính nửa trọng số. */
  const LIGHT = new Set('a an the of to in on at is are am was be it this that and or for with by as'.split(' '));
  function lev(x, y) {
    const m = x.length, n = y.length; if (!m || !n) return Math.max(m, n);
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)); prev = cur; }
    return prev[n];
  }
  const stem = (w) => w.replace(/(ies|es|s|ed|d|ing)$/, '');
  /* Mức khớp của một từ: 1 = đúng, 0.75 = gần đúng (thiếu đuôi, nghe na ná), 0 = chưa nghe ra. Không khắt khe như chấm thi. */
  function match(t, h) {
    if (!h) return 0;
    if (t === h) return 1;
    if (t + 's' === h || t === h + 's' || t + 'es' === h || t === h + 'es') return 0.75;
    if (t.length <= 3 || h.length <= 2) return 0;
    if (stem(t) === stem(h) && stem(t).length >= 3) return 0.75;
    return 1 - lev(t, h) / Math.max(t.length, h.length) >= 0.7 ? 0.75 : 0;
  }
  /* So khớp theo thứ tự (quy hoạch động): mỗi từ mẫu ghép với một từ nghe được, hoặc với hai từ liền nhau ("car rent" ~ "current"). */
  function compare(target, heard) {
    const a = words(target), b = words(heard), n = a.length, m = b.length;
    const wt = a.map((w) => (LIGHT.has(w) ? 0.5 : 1));
    const L = Array.from({ length: n + 1 }, () => new Array(m + 2).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
      let v = Math.max(L[i + 1][j], L[i][j + 1]);
      const s1 = match(a[i], b[j]); if (s1) v = Math.max(v, s1 * wt[i] + L[i + 1][j + 1]);
      if (j + 1 < m) { const s2 = match(a[i], b[j] + b[j + 1]); if (s2 && s2 > s1) v = Math.max(v, s2 * wt[i] + L[i + 1][j + 2]); }
      L[i][j] = v;
    }
    const sc = new Array(n).fill(0); let i = 0, j = 0;
    const eq = (x, y) => Math.abs(x - y) < 1e-9;
    while (i < n && j < m) {
      const s1 = match(a[i], b[j]), s2 = j + 1 < m ? match(a[i], b[j] + b[j + 1]) : 0;
      if (s1 && eq(L[i][j], s1 * wt[i] + L[i + 1][j + 1])) { sc[i] = s1; i++; j++; }
      else if (s2 && s2 > s1 && eq(L[i][j], s2 * wt[i] + L[i + 1][j + 2])) { sc[i] = s2; i++; j += 2; }
      else if (eq(L[i][j], L[i + 1][j])) i++; else j++;
    }
    const tot = wt.reduce((x, y) => x + y, 0), got = sc.reduce((x, y, k) => x + y * wt[k], 0);
    const pct = n ? Math.round(got / tot * 100) : 0;
    return { words: a.map((w, k) => ({ w, ok: sc[k] === 1 ? true : sc[k] > 0 ? 'near' : false })), pct, heard: b.join(' '), missing: a.filter((w, k) => !sc[k]) };
  }
  /* Độ chuẩn: từ 80% xanh lá · từ 60% vàng · dưới 60% đỏ. Chỉ là gợi ý, không chấm điểm. */
  function verdict(r) {
    if (!r || !r.words.length || !r.heard) return { vi: 'Chưa nghe được gì. Em nói to và gần micro hơn nhé.', level: 0, tag: 'Chưa nghe thấy' };
    if (r.pct >= 80) return { vi: 'Máy nghe rõ gần hết các từ. Giỏi lắm!', level: 3, tag: 'Chuẩn' };
    if (r.pct >= 60) return { vi: 'Gần chuẩn rồi. Đọc lại các từ tô vàng, đỏ.', level: 2, tag: 'Gần chuẩn' };
    return { vi: 'Nghe mẫu chậm, rồi nói chậm, rõ từng từ.', level: 1, tag: 'Chưa chuẩn' };
  }
  /* Cách đọc gần đúng kiểu tiếng Việt (morning → mo-ninh), lấy từ js/data/doc-viet.js. Từ không có thì để nguyên. */
  function viet(text) {
    const D = (typeof window !== 'undefined' && window.DOC_VIET) || root.DOC_VIET || {};
    return String(text || '').split(/\s+/).filter(Boolean).map((tok) => {
      const w = tok.toLowerCase().replace(/[’‘]/g, "'").replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');
      return w && D[w] ? D[w] : w;
    }).filter(Boolean).join(' ');
  }
  /* Cách đọc kiểu Việt chỉ khi biết hết các từ (không thì trả ''), để gắn cạnh phiên âm IPA. */
  function vietOnly(text) {
    const D = (typeof window !== 'undefined' && window.DOC_VIET) || root.DOC_VIET || {};
    const ws = String(text || '').toLowerCase().replace(/[’‘]/g, "'").split(/[\s-]+/).map((w) => w.replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '')).filter(Boolean);
    return ws.length && ws.every((w) => D[w]) ? ws.map((w) => D[w]).join(' ') : '';
  }
  /* Thời gian nghe: khoảng 4 giây mỗi từ (tối thiểu 6 giây, tối đa 40 giây) để em không bị cắt ngang. */
  const budget = (target) => Math.min(40000, Math.max(6000, words(target).length * 4000));
  const SR = () => (typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null);
  const consent = () => { try { return window.localStorage.getItem('sgk.asrConsent') === '1'; } catch (e) { return false; } };
  const setConsent = (on) => { try { window.localStorage.setItem('sgk.asrConsent', on ? '1' : '0'); } catch (e) { /* bỏ qua */ } };
  /* Trình duyệt có nhận dạng ngay trên máy không ('available' | 'downloadable' | 'unavailable' | 'unknown'). */
  async function localMode(lang) {
    const C = SR();
    if (!C || typeof C.available !== 'function') return 'unknown';
    try { return await C.available({ langs: [lang || 'en-US'], processLocally: true }); } catch (e) { return 'unknown'; }
  }
  /* Nghe MỘT CÂU (dùng cho "Nói để dịch"): hết câu thì trả kết quả, không tự bật nghe lại, tối đa 15 giây.
     opts: { lang: 'vi-VN' | 'en-US', maxMs, ctl (nhận ctl.stop = nói xong, ctl.huy = bỏ), onTick({ text, im }) }.
     Trả { transcript, alts[≤3], local }. Hết giờ mà không có chữ thì báo 'no-speech', không để treo (có iPhone micro sáng mà không ra chữ). */
  async function ngheMotCau(opts) {
    const C = SR(); if (!C) throw new Error('unsupported');
    const lang = opts.lang || 'en-US', local = (await localMode(lang)) === 'available', total = Math.min(15000, opts.maxMs || 15000);
    if (!local && !consent()) throw new Error('no-consent');
    if (opts.ctl && opts.ctl.daHuy) throw new Error('aborted');
    return new Promise((resolve, reject) => {
      let r, xong = false, R = [], cho = 0; const t0 = Date.now();
      const chu = (k) => R.map((x) => x[Math.min(k, x.length - 1)] || '').join(' ').replace(/\s+/g, ' ').trim();
      const don = () => { xong = true; clearInterval(nhip); clearTimeout(cho); r.onresult = r.onerror = r.onend = null; };
      const tra = () => { if (xong) return; don(); const a = [0, 1, 2].map(chu).filter((x, i, L) => x && L.indexOf(x) === i); try { r.abort && r.abort(); } catch (e) { /* đã dừng */ } if (a.length) resolve({ transcript: a[0], alts: a, local: local }); else reject(new Error('no-speech')); };
      const hong = (m) => { if (xong) return; don(); try { r.abort && r.abort(); } catch (e) { /* bỏ qua */ } reject(new Error(m)); };
      const dung = () => { if (xong || cho) return; try { r.stop(); } catch (e) { /* bỏ qua */ } cho = setTimeout(tra, 1200); };   /* xin dừng, chờ bản cuối; máy không trả lời thì tự kết thúc */
      const nhip = setInterval(() => { const im = Date.now() - t0; if (opts.onTick) opts.onTick({ text: chu(0), im: im, total: total }); if (im >= total) dung(); }, 200);
      if (opts.ctl) { opts.ctl.stop = dung; opts.ctl.huy = () => hong('aborted'); }
      try { r = new C(); } catch (e) { clearInterval(nhip); reject(new Error('unsupported')); return; }
      r.lang = lang; r.continuous = false; r.interimResults = true; r.maxAlternatives = 3; if (local) r.processLocally = true;
      r.onresult = (ev) => { const S = ev.results || []; R = []; for (let i = 0; i < S.length; i++) { const a = []; for (let k = 0; k < Math.min(3, S[i].length); k++) if (S[i][k] && S[i][k].transcript) a.push(S[i][k].transcript.trim()); if (a.length) R.push(a); } if (opts.onTick) opts.onTick({ text: chu(0), im: Date.now() - t0, total: total }); };
      r.onerror = (ev) => { const m = (ev && ev.error) || 'error'; if (m === 'no-speech') { tra(); return; } if (chu(0) && m !== 'not-allowed') { tra(); return; } hong(m); };
      r.onend = tra;
      try { r.start(); } catch (e) { hong('busy'); }
    });
  }
  /* Nghe liên tục tới hết thời gian (hoặc khi em bấm "Nói xong", hoặc khi đã nghe đủ mọi từ).
     Trả Promise<{ transcript, alts[], local }>; lỗi: 'unsupported' | 'no-consent' | 'not-allowed' | 'no-speech' | …
     opts: { lang, target, maxMs, ctl (nhận hàm ctl.stop), onTick({ text, left, total }) } */
  async function listen(opts) {
    opts = opts || {};
    if (opts.motCau) return ngheMotCau(opts);
    const C = SR(); if (!C) throw new Error('unsupported');
    const lang = opts.lang || 'en-US';
    const lm = await localMode(lang);
    const local = lm === 'available';
    if (!local && !consent()) throw new Error('no-consent');
    const total = opts.maxMs || budget(opts.target || '');
    return new Promise((resolve, reject) => {
      const prev = []; let cur = [], r = null, finished = false, early = null;
      const t0 = Date.now(), deadline = t0 + total;
      const segs = () => prev.concat(cur);
      const text = () => segs().map((x) => x[0] || '').join(' ').replace(/\s+/g, ' ').trim();
      function alts() {
        const S = segs(), top = S.map((x) => x[0] || ''), out = [top.join(' ')];
        S.forEach((x, i) => x.slice(1).forEach((alt) => { if (out.length < 16) { const c = top.slice(); c[i] = alt; out.push(c.join(' ')); } }));
        return out;
      }
      function quiet() { if (r) { r.onresult = r.onerror = r.onend = null; try { (r.abort || r.stop).call(r); } catch (e) { /* bỏ qua */ } } }
      function finish() {
        if (finished) return; finished = true; clearInterval(tick); clearTimeout(early); quiet();
        const t = text();
        if (!t) reject(new Error('no-speech')); else resolve({ transcript: t, alts: alts(), local });
      }
      function fail(code) { if (finished) return; finished = true; clearInterval(tick); clearTimeout(early); quiet(); reject(new Error(code)); }
      const tick = setInterval(() => {
        const left = deadline - Date.now();
        if (opts.onTick) opts.onTick({ text: text(), left: Math.max(0, left), total });
        if (left <= 0) finish();
      }, 250);
      if (opts.ctl) opts.ctl.stop = finish;
      function startOne() {
        if (finished) return;
        try { r = new C(); } catch (e) { fail('unsupported'); return; }
        r.lang = lang; r.continuous = true; r.interimResults = true; r.maxAlternatives = 3;
        if (local) r.processLocally = true;                                      /* nhận dạng ngay trên máy */
        r.onresult = (ev) => {
          const R = ev.results || [], mine = [];
          for (let i = 0; i < R.length; i++) { const res = R[i] || [], a = []; for (let k = 0; k < res.length; k++) if (res[k] && res[k].transcript) a.push(res[k].transcript); if (a.length) mine.push(a); }
          cur = mine;
          if (opts.onTick) opts.onTick({ text: text(), left: Math.max(0, deadline - Date.now()), total });
          /* Đã nghe đủ mọi từ, đúng hết: chờ thêm một chút rồi mới trả kết quả. */
          clearTimeout(early);
          if (opts.target && best(opts.target, alts()).words.every((w) => w.ok === true)) early = setTimeout(finish, 1500);
        };
        r.onerror = (ev) => {
          const e = (ev && ev.error) || 'error';
          if (e === 'no-speech' || e === 'aborted') return;                       /* im lặng một lúc: nghe tiếp */
          if (e === 'network' && text()) { finish(); return; }
          fail(e);
        };
        r.onend = () => {                                                         /* trình duyệt tự dừng sớm: bật nghe lại tới hết giờ */
          if (finished) return;
          prev.push(...cur); cur = [];
          if (Date.now() < deadline - 400) startOne(); else finish();
        };
        if (opts.onstart) r.onstart = opts.onstart;
        try { r.start(); } catch (e) { fail('busy'); }
      }
      startOne();
    });
  }
  /* Chọn bản nghe khớp nhất trong các bản máy đưa ra. */
  function best(target, alts) {
    let top = null; (alts || []).forEach((t) => { const c = compare(target, t); if (!top || c.pct > top.pct) top = c; });
    return top || compare(target, '');
  }
  const ERR = {
    unsupported: 'Trình duyệt này chưa hỗ trợ nhận dạng giọng nói. Hãy dùng Chrome hoặc Edge, hoặc dùng cách ghi âm và tự so với mẫu.',
    'no-consent': 'Cần em đồng ý trước khi dùng nhận dạng giọng nói.',
    'not-allowed': 'Micro đang bị chặn. Hãy cho phép dùng micro trong cài đặt trình duyệt.',
    'service-not-allowed': 'Trình duyệt chặn dịch vụ nhận dạng giọng nói.',
    'no-speech': 'Chưa nghe thấy tiếng nói. Bấm lại, đưa micro gần miệng rồi nói to hơn nhé.',
    'audio-capture': 'Không tìm thấy micro trên máy.',
    network: 'Mất mạng: dịch vụ nhận dạng của trình duyệt cần Internet. Em vẫn có thể nghe mẫu và tự nói theo.',
    busy: 'Micro đang bận. Thử lại sau vài giây.'
  };
  const errText = (e) => ERR[(e && e.message) || e] || 'Không nhận dạng được lúc này. Thử lại nhé.';

  /* ---------- Giao diện dùng chung: một câu, một nút nói, kết quả tô màu ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LV = ['is-none', 'is-red', 'is-yellow', 'is-green'];
  function resultHTML(r) {
    const v = verdict(r), miss = r.words.filter((x) => x.ok !== true);
    return '<div class="sc-meter ' + LV[v.level] + '" role="img" aria-label="' + esc('Độ chuẩn ' + r.pct + '%: ' + v.tag) + '"><span style="width:' + Math.max(4, r.pct) + '%"></span></div>' +
      '<p class="sc-v sc-v' + v.level + ' ' + LV[v.level] + '"><b>' + r.pct + '%</b> <strong>' + esc(v.tag) + '</strong> · ' + esc(v.vi) + '</p>' +
      '<p class="sc-words" lang="en">' + r.words.map((x) => '<span class="sc-w ' + (x.ok === true ? 'is-ok' : x.ok === 'near' ? 'is-near' : 'is-miss') + '">' + esc(x.w) + '</span>').join(' ') + '</p>' +
      (miss.length ? '<p class="sc-fix">Đọc lại: ' + miss.slice(0, 6).map((x) => '<button type="button" class="sc-pw" data-say="' + esc(x.w) + '" data-rate="0.6"><span lang="en">' + esc(x.w) + '</span> <small>(' + esc(viet(x.w)) + ')</small> 🔊</button>').join(' ') + '</p>' : '') +
      '<p class="sc-heard">Máy nghe được: <i lang="en">“' + esc(r.heard || '…') + '”</i></p>' +
      '<p class="sc-key"><span class="is-green">≥ 80% chuẩn</span> <span class="is-yellow">60–79% gần chuẩn</span> <span class="is-red">&lt; 60% chưa chuẩn</span></p>';
  }
  /* Dòng "Đọc gần giống" kiểu tiếng Việt dưới câu mẫu. */
  function vietHTML(text) {
    const v = viet(text);
    return v ? '<p class="sc-vn"><span aria-hidden="true">🇻🇳</span> Đọc gần giống: <b>' + esc(v) + '</b> <small>(chỉ để tham khảo, nghe mẫu mới chuẩn)</small></p>' : '';
  }
  function consentHTML() {
    return '<div class="sc-consent"><p>Để biết em nói có rõ không, trình duyệt cần <b>nhận dạng giọng nói</b>. Trên nhiều máy, giọng nói được gửi tới dịch vụ của hãng trình duyệt (Google, Apple, Microsoft) để nhận dạng. EduVerse không ghi âm và không lưu giọng nói của em.</p>' +
      '<p>Học sinh dưới 18 tuổi: hỏi thầy cô hoặc bố mẹ trước khi đồng ý.</p>' +
      '<label class="stg__row"><input type="checkbox" data-sc-ok> <span>Em đồng ý dùng nhận dạng giọng nói. Bỏ dấu tích này để tắt.</span></label></div>';
  }
  /* Gắn vào một vùng: el chứa nút [data-sc-say] (thuộc tính data-sc-target = câu mẫu) và vùng [data-sc-out]. */
  function bind(rootEl) {
    rootEl.addEventListener('change', (e) => { if (e.target.matches('[data-sc-ok]')) { setConsent(e.target.checked); const b = rootEl.querySelector('[data-sc-say]'); if (b) b.disabled = !e.target.checked && !b.dataset.local; } });
    let ctl = null;
    rootEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-sc-stop]')) { if (ctl && ctl.stop) ctl.stop(); return; }
      const b = e.target.closest('[data-sc-say]'); if (!b || b.disabled) return;
      const out = rootEl.querySelector('[data-sc-out]'), target = b.dataset.scTarget;
      const sec = (ms) => Math.ceil(ms / 1000);
      ctl = {};
      out.innerHTML = '<div class="sc-rec"><p class="sc-live" role="status">🎙 Đang nghe… nói chậm, rõ từng từ. <span data-sc-left></span></p>' +
        '<div class="sc-time"><span data-sc-bar style="width:100%"></span></div><p class="sc-now" lang="en" data-sc-now></p>' +
        '<button type="button" class="btn btn--primary" data-sc-stop>✋ Em nói xong</button></div>';
      b.disabled = true; b.classList.add('is-on');
      const left = out.querySelector('[data-sc-left]'), bar = out.querySelector('[data-sc-bar]'), now = out.querySelector('[data-sc-now]');
      listen({ lang: b.dataset.scLang || 'en-US', target, ctl, onTick: (t) => {
        if (left) left.textContent = 'Còn ' + sec(t.left) + ' giây';
        if (bar) bar.style.width = Math.round(t.left / t.total * 100) + '%';
        if (now) now.textContent = t.text ? '“' + t.text + '”' : '';
      } }).then((res) => {
        const r = best(target, res.alts);
        out.innerHTML = resultHTML(r) + (res.local ? '<p class="sc-heard">Nhận dạng ngay trên máy, giọng nói không rời máy.</p>' : '');
        rootEl.dispatchEvent(new CustomEvent('sc:result', { bubbles: true, detail: { target, r } }));
      }).catch((err) => { out.innerHTML = '<p class="ilab-warn" role="alert">' + esc(errText(err)) + '</p>'; })
        .then(() => { b.disabled = false; b.classList.remove('is-on'); ctl = null; });
    });
  }
  root.SpeakCheck = { words, compare, match, verdict, viet, vietOnly, vietHTML, budget, best, listen, localMode, consent, setConsent, supported: () => !!SR(), errText, resultHTML, consentHTML, bind };
})();

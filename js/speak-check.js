/* ==========================================================================
   SPEAK CHECK — nói vào micro, máy cho biết nghe được những từ nào (Luyện phát âm).
   - Dùng bộ nhận dạng giọng nói của trình duyệt (Web Speech API).
     · Nếu trình duyệt nhận dạng NGAY TRÊN MÁY (processLocally) thì giọng nói không rời máy.
     · Nếu phải gửi lên dịch vụ của hãng trình duyệt (Google, Apple…) thì PHẢI có đồng ý rõ ràng (khoá sgk.asrConsent).
   - Không ghi âm, không lưu, không tải tệp âm thanh lên máy chủ EduVerse.
   - Kết quả chỉ là GỢI Ý "máy nghe được x/y từ", không chấm điểm cứng (CLAUDE.md; Giai đoạn 3).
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
  /* So khớp theo dãy con chung dài nhất: từ nào của câu mẫu có trong câu máy nghe được (đúng thứ tự). */
  function compare(target, heard) {
    const a = words(target), b = words(heard);
    const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] || (a[i] + 's' === b[j]) || (a[i] === b[j] + 's') ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const ok = new Array(n).fill(false); let i = 0, j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j] || a[i] + 's' === b[j] || a[i] === b[j] + 's') { ok[i] = a[i] === b[j] ? true : 'near'; i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
    }
    const hit = ok.filter((x) => x === true).length, near = ok.filter((x) => x === 'near').length;
    const pct = n ? Math.round((hit + near * 0.5) / n * 100) : 0;
    return { words: a.map((w, k) => ({ w, ok: ok[k] })), pct, heard: b.join(' '), missing: a.filter((w, k) => !ok[k]) };
  }
  /* Lời nhận xét tiếng Việt, không chấm điểm. */
  function verdict(r) {
    if (!r || !r.words.length) return { vi: 'Chưa nghe được gì. Em nói to và gần micro hơn nhé.', level: 0 };
    if (r.pct >= 90) return { vi: 'Rất rõ! Máy nghe được gần hết các từ.', level: 3 };
    if (r.pct >= 60) return { vi: 'Khá rõ. Chú ý đọc lại các từ màu đỏ.', level: 2 };
    return { vi: 'Máy chưa nghe rõ. Nghe mẫu rồi nói chậm, rõ từng từ.', level: 1 };
  }
  const SR = () => (typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null);
  const consent = () => { try { return window.localStorage.getItem('sgk.asrConsent') === '1'; } catch (e) { return false; } };
  const setConsent = (on) => { try { window.localStorage.setItem('sgk.asrConsent', on ? '1' : '0'); } catch (e) { /* bỏ qua */ } };
  /* Trình duyệt có nhận dạng ngay trên máy không ('available' | 'downloadable' | 'unavailable' | 'unknown'). */
  async function localMode(lang) {
    const C = SR();
    if (!C || typeof C.available !== 'function') return 'unknown';
    try { return await C.available({ langs: [lang || 'en-US'], processLocally: true }); } catch (e) { return 'unknown'; }
  }
  /* Nghe một lần. Trả Promise<{ transcript, alts[], local }>; lỗi: 'unsupported' | 'no-consent' | 'not-allowed' | 'no-speech' | … */
  async function listen(opts) {
    opts = opts || {};
    const C = SR(); if (!C) throw new Error('unsupported');
    const lang = opts.lang || 'en-US';
    const lm = await localMode(lang);
    const local = lm === 'available';
    if (!local && !consent()) throw new Error('no-consent');
    return new Promise((resolve, reject) => {
      let r;
      try { r = new C(); } catch (e) { reject(new Error('unsupported')); return; }
      r.lang = lang; r.interimResults = false; r.maxAlternatives = 3; r.continuous = false;
      if (local) r.processLocally = true;                                        /* nhận dạng ngay trên máy */
      let done = false;
      const stop = setTimeout(() => { try { r.stop(); } catch (e) { /* bỏ qua */ } }, opts.maxMs || 8000);
      r.onresult = (ev) => {
        done = true; clearTimeout(stop);
        const res = ev.results[0] || [], alts = []; for (let k = 0; k < res.length; k++) alts.push(res[k].transcript);
        resolve({ transcript: alts[0] || '', alts, local });
      };
      r.onerror = (ev) => { if (done) return; done = true; clearTimeout(stop); reject(new Error((ev && ev.error) || 'error')); };
      r.onend = () => { if (!done) { done = true; clearTimeout(stop); reject(new Error('no-speech')); } };
      if (opts.onstart) r.onstart = opts.onstart;
      try { r.start(); } catch (e) { reject(new Error('busy')); }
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
    'no-speech': 'Chưa nghe thấy tiếng nói. Bấm lại rồi nói ngay nhé.',
    'audio-capture': 'Không tìm thấy micro trên máy.',
    network: 'Mất mạng: dịch vụ nhận dạng của trình duyệt cần Internet. Em vẫn có thể nghe mẫu và tự nói theo.',
    busy: 'Micro đang bận. Thử lại sau vài giây.'
  };
  const errText = (e) => ERR[(e && e.message) || e] || 'Không nhận dạng được lúc này. Thử lại nhé.';

  /* ---------- Giao diện dùng chung: một câu, một nút nói, kết quả tô màu ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function resultHTML(r) {
    const v = verdict(r);
    return '<p class="sc-words" lang="en">' + r.words.map((x) => '<span class="sc-w ' + (x.ok === true ? 'is-ok' : x.ok === 'near' ? 'is-near' : 'is-miss') + '">' + esc(x.w) + '</span>').join(' ') + '</p>' +
      '<p class="sc-v sc-v' + v.level + '"><b>' + r.pct + '%</b> ' + esc(v.vi) + '</p>' +
      '<p class="sc-heard">Máy nghe được: <i lang="en">“' + esc(r.heard || '…') + '”</i></p>';
  }
  function consentHTML() {
    return '<div class="sc-consent"><p>Để biết em nói có rõ không, trình duyệt cần <b>nhận dạng giọng nói</b>. Trên nhiều máy, giọng nói được gửi tới dịch vụ của hãng trình duyệt (Google, Apple, Microsoft) để nhận dạng. EduVerse không ghi âm và không lưu giọng nói của em.</p>' +
      '<p>Học sinh dưới 18 tuổi: hỏi thầy cô hoặc bố mẹ trước khi đồng ý.</p>' +
      '<label class="stg__row"><input type="checkbox" data-sc-ok> <span>Em đồng ý dùng nhận dạng giọng nói. Có thể tắt lại trong Cài đặt → Giọng đọc.</span></label></div>';
  }
  /* Gắn vào một vùng: el chứa nút [data-sc-say] (thuộc tính data-sc-target = câu mẫu) và vùng [data-sc-out]. */
  function bind(rootEl) {
    rootEl.addEventListener('change', (e) => { if (e.target.matches('[data-sc-ok]')) { setConsent(e.target.checked); const b = rootEl.querySelector('[data-sc-say]'); if (b) b.disabled = !e.target.checked && !b.dataset.local; } });
    rootEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-sc-say]'); if (!b || b.disabled) return;
      const out = rootEl.querySelector('[data-sc-out]'), target = b.dataset.scTarget;
      out.innerHTML = '<p class="sc-live" role="status">🎙 Đang nghe… em nói đi.</p>'; b.disabled = true; b.classList.add('is-on');
      listen({ lang: b.dataset.scLang || 'en-US' }).then((res) => {
        const r = best(target, res.alts);
        out.innerHTML = resultHTML(r) + (res.local ? '<p class="sc-heard">Nhận dạng ngay trên máy, giọng nói không rời máy.</p>' : '');
        rootEl.dispatchEvent(new CustomEvent('sc:result', { bubbles: true, detail: { target, r } }));
      }).catch((err) => { out.innerHTML = '<p class="ilab-warn" role="alert">' + esc(errText(err)) + '</p>'; })
        .then(() => { b.disabled = false; b.classList.remove('is-on'); });
    });
  }
  root.SpeakCheck = { words, compare, verdict, best, listen, localMode, consent, setConsent, supported: () => !!SR(), errText, resultHTML, consentHTML, bind };
})();

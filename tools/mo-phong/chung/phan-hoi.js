/* Phần dùng chung của các mô hình 3D (mo-phong/chung/phan-hoi.js → window.EVPH):
   tiếng kêu tổng hợp, phản hồi đúng/sai, khen luân phiên, nút lựa chọn có hình, lời đọc thu sẵn có phụ đề.
   Không gửi, không lưu dữ liệu nào của học sinh. */
const ST = { muted: false, subs: true };
/* ---- tiếng kêu tạo bằng Web Audio (không có tệp) ---- */
let AC = null;
function tone(notes) {
  if (ST.muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = AC.currentTime + 0.01;
    notes.forEach(([f, at, dur, type, vol]) => {
      const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(vol || 0.16, t0 + at + 0.012); g.gain.exponentialRampToValueAtTime(0.0005, t0 + at + dur);
      o.connect(g).connect(AC.destination); o.start(t0 + at); o.stop(t0 + at + dur + 0.05);
    });
  } catch (e) { /* không phát được tiếng: bỏ qua */ }
}
const SFX = {
  pick: () => tone([[740, 0, 0.09, 'triangle', 0.14], [1110, 0.05, 0.12, 'sine', 0.1]]),
  good: () => tone([[523, 0, 0.18], [659, 0.1, 0.18], [784, 0.2, 0.22], [1047, 0.3, 0.35]]),
  bad: () => tone([[220, 0, 0.22, 'triangle', 0.18], [174, 0.2, 0.32, 'triangle', 0.18]])
};
/* ---- lời đọc: tệp mp3 cùng tên miền; tải trước để lần sau dùng được khi mất mạng ---- */
const CAP = {}, AUD = {};
let cur = null, seq = 0, timer = null, pend = null;
function addAudio(map) { // map: khoá → { url, text }; url null = chỉ có phụ đề
  for (const [k, v] of Object.entries(map)) {
    CAP[k] = v.text; if (!v.url) continue; const T = window.__TIENG; AUD[k] = T ? T[v.url] : v.url; if (T) continue;
    if (location.protocol.startsWith('http')) fetch(v.url).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b) AUD[k] = URL.createObjectURL(b); }).catch(() => {});
  }
}
function cap(t) { for (const el of document.querySelectorAll('[data-cap]')) { el.textContent = t; el.hidden = !ST.subs || !t; } }
function stop() { seq++; if (cur) { cur.onended = null; cur.pause(); cur = null; } if (timer) { clearTimeout(timer); timer = null; } if (pend) { const r = pend; pend = null; r(false); } cap(''); }
/* đọc lần lượt; khoá không có tệp âm thanh thì hiện phụ đề đủ lâu để đọc */
function say(keys) {
  keys = [].concat(keys).filter(Boolean); stop(); const my = seq;
  return new Promise((res) => {
    pend = res;
    const next = (i) => {
      if (my !== seq) return res(false);
      if (i >= keys.length) { cap(''); pend = null; return res(true); }
      const k = keys[i]; cap(CAP[k] || '');
      if (ST.muted || !AUD[k]) { timer = setTimeout(() => next(i + 1), Math.max(1200, (CAP[k] || '').length * 62)); return; }
      const a = new Audio(AUD[k]); cur = a; a.onended = () => { cur = null; next(i + 1); };
      a.play().catch(() => { cur = null; timer = setTimeout(() => next(i + 1), 1200); });
    };
    next(0);
  });
}
function setMuted(m) { ST.muted = m; if (m && cur) { const a = cur; a.pause(); if (a.onended) a.onended(); } }
function setSubs(s) { ST.subs = s; const el = document.querySelector('[data-cap]'); cap(el ? el.textContent : ''); }
/* ---- lựa chọn có hình ---- */
const optHTML = (k, icon, en, vi) => '<button type="button" class="opt" data-a="' + k + '" aria-pressed="false"><span class="ic">' + icon + '</span><span class="tx"><span class="t2">' + vi + '</span><span class="t3" lang="en">' + en + '</span></span><span class="mk" aria-hidden="true"></span></button>';
/* chọn ở bước Dự đoán: đổi màu đậm, ✓, nảy nhẹ, tiếng kêu; chưa báo đúng sai */
function pick(root, btn) {
  root.querySelectorAll('.opt').forEach((x) => { x.classList.remove('sel', 'pop'); x.setAttribute('aria-pressed', 'false'); });
  void btn.offsetWidth; btn.classList.add('sel', 'pop'); btn.setAttribute('aria-pressed', 'true'); SFX.pick();
}
/* ---- phản hồi đúng/sai: khen luân phiên; sai thì gợi ý nhìn vào đâu (không lộ đáp án) ---- */
const PRAISE = [['p_excellent', 'Excellent!', 'Tuyệt vời!'], ['p_welldone', 'Well done!', 'Giỏi lắm!'], ['p_greatjob', 'Great job!', 'Làm tốt lắm!']];
const TRY = [['w_goodtry', 'Good try!', 'Cố lên!'], ['w_almost', 'Almost!', 'Gần đúng rồi!']];
let pi = 0, ti = 0;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/* opts: { root, fb, right, onRight(btn), reason:[en,vi,audioKey], hint:(a)=>[en,vi,audioKey?],
   tuỳ chọn: praiseVi {khoá khen: khoá tiếng Việt}, again [câu nhắc tiếng Việt, khoá] } */
function answer(o) {
  o.root.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
    if (b.disabled) return;
    const fb = o.fb;
    if (b.dataset.a === o.right) {
      const p = PRAISE[pi++ % PRAISE.length]; SFX.good();
      b.classList.add('ok', 'pop'); o.root.querySelectorAll('.opt').forEach((x) => (x.disabled = true));
      fb.className = 'fb fb--ok'; fb.hidden = false;
      fb.innerHTML = '<p class="fb-h"><span aria-hidden="true">✓</span> <span lang="en">' + p[1] + '</span> ' + p[2] + '</p>' + (o.reason ? '<p class="t3" lang="en">' + esc(o.reason[0]) + '</p><p class="t3">' + esc(o.reason[1]) + '</p>' : '');
      say([p[0], o.praiseVi && o.praiseVi[p[0]], ...[].concat((o.reason && o.reason[2]) || [])]);
      if (o.onRight) o.onRight(b);
    } else {
      const w = TRY[ti++ % TRY.length], h = o.hint(b.dataset.a); SFX.bad();
      b.classList.remove('no'); void b.offsetWidth; b.classList.add('no');
      fb.className = 'fb fb--no'; fb.hidden = false;
      fb.innerHTML = '<p class="fb-h"><span aria-hidden="true">✗</span> <span lang="en">' + w[1] + '</span> ' + (o.again ? '' : w[2]) + '</p>' + (o.again ? '<p class="t2">' + esc(o.again[0]) + '</p>' : '') + (h[0] ? '<p class="t3" lang="en">' + esc(h[0]) + '</p>' : '') + '<p class="t3">' + esc(h[1]) + '</p>';
      say([w[0], o.again && o.again[1], h[2]]);
    }
  }));
}
window.EVPH = { ST, SFX, tone, addAudio, say, stop, cap, setMuted, setSubs, optHTML, pick, answer, PRAISE, TRY, esc };

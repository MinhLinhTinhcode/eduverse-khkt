/* Bài học "Chuỗi ngọc sự sống / From DNA to Chromosome" — KHTN 9, Bài 42.
   Bốn bước: Dự đoán → Quan sát 5 mức → Giải thích → Khám phá. Mỗi màn hình một việc.
   Ba bậc chữ: .t1 tiếng Anh trọng tâm · .t2 nghĩa tiếng Việt · .t3 ghi chú, phiên âm.
   Trang không gửi, không thu thập dữ liệu nào. */
import { taoCanh } from './canh.js';
import * as K from './cuon.js';

const $ = (s, r = document) => r.querySelector(s);
const UI = { muted: false, subs: true, reduced: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) };
const CAP = window.__LOI || {};

/* ---------- lời đọc thu sẵn (tệp mp3 cùng thư mục); tải trước để lần sau dùng được khi mất mạng ---------- */
const AUD = {};
Object.keys(CAP).forEach((k) => {
  const url = 'am/' + k + '.mp3'; AUD[k] = url;
  if (location.protocol.startsWith('http')) fetch(url).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b) AUD[k] = URL.createObjectURL(b); }).catch(() => {});
});
let cur = null, seq = 0, curTimer = null, pend = null;
function stopAudio() { seq++; if (cur) { cur.onended = null; cur.pause(); cur = null; } if (curTimer) { clearTimeout(curTimer); curTimer = null; } if (pend) { const r = pend; pend = null; r(false); } cap(''); }
function say(keys) {
  keys = [].concat(keys).filter(Boolean); stopAudio(); const my = seq;
  return new Promise((res) => {
    pend = res;
    const next = (i) => {
      if (my !== seq) return res(false);
      if (i >= keys.length) { cap(''); pend = null; return res(true); }
      const k = keys[i]; cap(CAP[k] || '');
      if (UI.muted || !AUD[k]) { curTimer = setTimeout(() => next(i + 1), Math.max(1100, (CAP[k] || '').length * 60)); return; }
      const a = new Audio(AUD[k]); cur = a; a.onended = () => { cur = null; next(i + 1); };
      a.play().catch(() => { cur = null; curTimer = setTimeout(() => next(i + 1), 1200); });
    };
    next(0);
  });
}
function cap(t) { for (const id of ['#cap', '#cap2']) { const c = $(id); c.textContent = t; c.hidden = !UI.subs || !t; } }

/* ---------- tiếng kêu tổng hợp (không dùng tệp) ---------- */
let AC = null;
function tone(seqNotes) {
  if (UI.muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = AC.currentTime + 0.01;
    seqNotes.forEach(([f, at, dur, type, vol]) => {
      const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(vol || 0.16, t0 + at + 0.012); g.gain.exponentialRampToValueAtTime(0.0005, t0 + at + dur);
      o.connect(g).connect(AC.destination); o.start(t0 + at); o.stop(t0 + at + dur + 0.05);
    });
  } catch (e) { /* trình duyệt không cho phát tiếng: bỏ qua */ }
}
const SFX = {
  pick: () => tone([[740, 0, 0.09, 'triangle', 0.14], [1110, 0.05, 0.12, 'sine', 0.1]]),
  good: () => tone([[523, 0, 0.18], [659, 0.1, 0.18], [784, 0.2, 0.22], [1047, 0.3, 0.35]]),
  bad: () => tone([[220, 0, 0.22, 'triangle', 0.18], [174, 0.2, 0.32, 'triangle', 0.18]])
};

/* ---------- cảnh 3D và trạng thái: c (0 duỗi … 3 cuộn), rep (0 … 1 đã nhân đôi), hi (tô sáng gene) ---------- */
const host = $('#view');
let C;
try { C = taoCanh(host, { reduced: UI.reduced }); }
catch (e) { host.innerHTML = '<p class="nogl t2">Máy này không mở được đồ hoạ 3D (WebGL). Hãy thử Chrome hoặc Edge mới.</p>'; throw e; }
const ST = { c: 0, rep: 0, hi: 0, hiT: 0 };
window.__chuoi = { ST, K };

/* hoạt cảnh có thể dừng giữa chừng mà không kẹt: mỗi chuỗi việc có một mã, bấm nút khác là đổi mã */
let tok = 0, tw = null;
function cancelAll() { tok++; if (tw) { const f = tw.fin; tw = null; f(false); } if (ST.rep > 0 && ST.rep < 1) ST.rep = 1; }
function tween(key, to, dur) {
  return new Promise((res) => {
    if (tw) { const f = tw.fin; tw = null; f(false); }
    const from = ST[key]; if (Math.abs(to - from) < 1e-4 || UI.reduced) { ST[key] = to; return res(true); }
    tw = { key, from, to, t: 0, dur: Math.max(0.25, dur), fin: res };
  });
}
const coilTo = (c, speed = 1.1) => tween('c', c, Math.abs(c - ST.c) * speed);
const wait = (ms) => new Promise((r) => setTimeout(r, UI.reduced ? Math.min(ms, 600) : ms));

/* ---------- tên các mức ---------- */
const LV = {
  dna: { en: 'DNA', vi: 'DNA – hai mạch xoắn kép', ipa: '/ˌdiː.enˈeɪ/', a: 'n_dna' },
  histone: { en: 'Histone', vi: 'Protein histone – những hạt ngọc', ipa: '/ˈhɪs.təʊn/', a: 'n_histone' },
  fibre: { en: 'Chromatin fibre', vi: 'Sợi nhiễm sắc', ipa: '/ˈkrəʊ.mə.tɪn ˌfaɪ.bə/', a: 'n_fibre' },
  chromosome: { en: 'Chromosome', vi: 'Nhiễm sắc thể', ipa: '/ˈkrəʊ.mə.səʊm/', a: 'n_chromosome' },
  sisters: { en: 'Sister chromatids', vi: 'Hai chromatid chị em (nhiễm sắc thể kép)', ipa: '/ˈsɪs.tə ˈkrəʊ.mə.tɪdz/', a: 'n_sisters' }
};
const PARTS = {
  dna: ['DNA', 'DNA', '/ˌdiː.enˈeɪ/'], histone: ['histone', 'protein histone', '/ˈhɪs.təʊn/'], gene: ['gene', 'gene', '/dʒiːn/'],
  fibre: ['chromatin fibre', 'sợi nhiễm sắc', '/ˈkrəʊ.mə.tɪn ˌfaɪ.bə/'], chromatid: ['chromatid', 'chromatid', '/ˈkrəʊ.mə.tɪd/'],
  centromere: ['centromere', 'tâm động', '/ˈsen.trə.mɪə/'], sisters: ['sister chromatids', 'hai chromatid chị em', '/ˈsɪs.tə ˈkrəʊ.mə.tɪdz/']
};
function bigName(key) {
  const el = $('#bigname');
  if (!key) { el.hidden = true; return; }
  const L = LV[key]; el.innerHTML = '<span class="t1" lang="en">' + L.en + '</span><span class="t2">' + L.vi + '</span><span class="t3 ipa">' + L.ipa + '</span>'; el.hidden = false;
}

/* ---------- vòng lặp ---------- */
let last = performance.now(), fpsA = 0, fpsN = 0, tAll = 0;
function loop(now) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; tAll += dt;
  if (tw) { tw.t += dt; const u = Math.min(1, tw.t / tw.dur), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; ST[tw.key] = tw.from + (tw.to - tw.from) * e; if (u >= 1) { const f = tw.fin; tw = null; f(true); } }
  ST.hi += (ST.hiT - ST.hi) * Math.min(1, dt * 6);
  C.frame(ST.c, ST.rep, ST.hi, tAll, dt);
  ruler(); labels();
  fpsA += dt; fpsN++;
  if (fpsA > 2) { const f = fpsN / fpsA; window.__fps = f; fpsA = 0; fpsN = 0; if (f < 30 && C.quality > 0) C.setQuality(C.quality - 1); }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* thước "Độ dài": co ngắn theo mức cuộn */
function ruler() {
  const pct = K.length(ST.c) / K.L * 100, w = Math.min(1, Math.max(0.02, (Math.log10(pct) + 0.3) / 2.3));
  $('#rl-bar').style.width = (w * 100).toFixed(1) + '%';
  $('#rl-v').textContent = (pct >= 10 ? Math.round(pct) : pct.toFixed(1)).toString().replace('.', ',') + '%';
  $('#legend').hidden = ST.c > 0.7;
}
/* tên bộ phận trên mô hình */
let showLabels = false;
const labWrap = $('#labels');
function labels() {
  if (!showLabels) { labWrap.hidden = true; return; }
  labWrap.hidden = false; const a = C.anchors(ST.c, ST.rep);
  for (const k of Object.keys(PARTS)) {
    let el = labWrap.querySelector('[data-k="' + k + '"]');
    if (!el) { el = document.createElement('div'); el.className = 'plabel'; el.dataset.k = k; el.innerHTML = '<span class="t1" lang="en">' + PARTS[k][0] + '</span><span class="t2">' + PARTS[k][1] + '</span><span class="t3 ipa">' + PARTS[k][2] + '</span>'; labWrap.appendChild(el); }
    const p = a[k] && C.project(a[k]);
    if (!p || !p.ok || p.x < 0 || p.y < 0 || p.x > host.clientWidth || p.y > host.clientHeight) { el.hidden = true; continue; }
    el.hidden = false; const w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = Math.max(4, Math.min(host.clientWidth - w - 4, p.x - w / 2)) + 'px'; el.style.top = Math.max(4, Math.min(host.clientHeight - h - 4, p.y - h - 10)) + 'px';
  }
}

/* ---------- bảng bài học ---------- */
const panel = $('#lesson');
const B = (label, attrs = '', cls = 'b3') => '<button type="button" class="' + cls + '" ' + attrs + '>' + label + '</button>';
function step(html, cls = '') { panel.innerHTML = '<div class="step ' + cls + '">' + html + '</div>'; panel.scrollTop = 0; const f = panel.querySelector('[data-focus]'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 40); }
const showStrip = (rl, sl) => { $('#strip').hidden = !rl; $('#coilrow').hidden = !sl; };
const ICON = {
  coil: '<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M6 22c4-14 10-14 12 0s8 14 12 0 8-14 12 0 8 14 12 0" fill="none" stroke="#19b7b0" stroke-width="4" stroke-linecap="round"/><circle cx="18" cy="22" r="5" fill="#f4eee4" stroke="#c9bfae"/><circle cx="42" cy="22" r="5" fill="#f4eee4" stroke="#c9bfae"/></svg>',
  cut: '<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M4 22h14M24 22h14M44 22h16" stroke="#ff7a52" stroke-width="4" stroke-linecap="round"/><circle cx="21" cy="12" r="4" fill="none" stroke="#5f6874" stroke-width="2.5"/><circle cx="21" cy="32" r="4" fill="none" stroke="#5f6874" stroke-width="2.5"/><path d="M24 14l14 14M24 30l14-14" stroke="#5f6874" stroke-width="2.5"/></svg>',
  big: '<svg viewBox="0 0 64 44" aria-hidden="true"><circle cx="32" cy="22" r="19" fill="#e8f4fb" stroke="#4c8fc9" stroke-width="3"/><path d="M14 22h36" stroke="#19b7b0" stroke-width="3"/><path d="M52 8l6-4M52 36l6 4M12 8l-6-4M12 36l-6 4" stroke="#4c8fc9" stroke-width="2.5"/></svg>',
  one: '<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M6 22c8-14 16 14 26 0s18 14 26 0" fill="none" stroke="#19b7b0" stroke-width="4" stroke-linecap="round"/></svg>',
  two: '<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M6 14c8 0 12 16 20 16s12-16 20-16 10 16 14 16" fill="none" stroke="#19b7b0" stroke-width="4" stroke-linecap="round"/><path d="M6 30c8 0 12-16 20-16s12 16 20 16 10-16 14-16" fill="none" stroke="#ff7a52" stroke-width="4" stroke-linecap="round"/></svg>',
  four: '<svg viewBox="0 0 64 44" aria-hidden="true"><g stroke-width="3.5" stroke-linecap="round"><path d="M6 8h52" stroke="#19b7b0"/><path d="M6 18h52" stroke="#ff7a52"/><path d="M6 28h52" stroke="#19b7b0"/><path d="M6 38h52" stroke="#ff7a52"/></g></svg>',
  pearl: '<svg viewBox="0 0 64 44" aria-hidden="true"><circle cx="32" cy="22" r="12" fill="#f4eee4" stroke="#c9bfae" stroke-width="2"/><circle cx="28" cy="18" r="3" fill="#fff"/><path d="M8 30c8 4 14-20 24-18s16 22 24 18" fill="none" stroke="#19b7b0" stroke-width="3.5"/></svg>',
  helix2: '<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M6 14c8 0 12 16 20 16s12-16 20-16 10 16 14 16" fill="none" stroke="#19b7b0" stroke-width="3.5"/><path d="M6 30c8 0 12-16 20-16s12 16 20 16 10-16 14-16" fill="none" stroke="#ff7a52" stroke-width="3.5"/></svg>',
  drop: '<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M32 6c8 11 12 17 12 23a12 12 0 0 1-24 0c0-6 4-12 12-23z" fill="#bfe3f7" stroke="#4c8fc9" stroke-width="2.5"/></svg>',
  short: '<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M8 22h48" stroke="#c9d1db" stroke-width="3" stroke-dasharray="4 4"/><path d="M22 22h20" stroke="#19b7b0" stroke-width="6" stroke-linecap="round"/><path d="M14 14l6 8-6 8M50 14l-6 8 6 8" fill="none" stroke="#5f6874" stroke-width="2.5"/></svg>',
  long: '<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M8 22h48" stroke="#19b7b0" stroke-width="6" stroke-linecap="round"/><path d="M14 14l-6 8 6 8M50 14l6 8-6 8" fill="none" stroke="#5f6874" stroke-width="2.5"/></svg>',
  same: '<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M14 16h36M14 28h36" stroke="#5f6874" stroke-width="4" stroke-linecap="round"/></svg>',
  whole: '<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M6 30c6-20 10-20 14 0s8 20 12 0 8-20 12 0 8 20 14 0" fill="none" stroke="#19b7b0" stroke-width="4" stroke-linecap="round"/><path d="M28 30c2-8 4-8 6 0" fill="none" stroke="#ffc21a" stroke-width="5"/></svg>',
  pieces: '<svg viewBox="0 0 64 44" aria-hidden="true"><g stroke="#19b7b0" stroke-width="4" stroke-linecap="round"><path d="M6 14h10"/><path d="M24 30h10"/><path d="M40 12h8"/><path d="M48 32h10"/><path d="M14 36h6"/></g></svg>',
  x1: '<svg viewBox="0 0 64 44" aria-hidden="true"><rect x="27" y="4" width="10" height="36" rx="5" fill="#19b7b0"/></svg>',
  x2: '<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M22 4q8 18 0 36" stroke="#19b7b0" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M42 4q-8 18 0 36" stroke="#19b7b0" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="32" cy="22" r="3" fill="#ffc21a"/></svg>',
  x4: '<svg viewBox="0 0 64 44" aria-hidden="true"><g stroke="#19b7b0" stroke-width="6" stroke-linecap="round" fill="none"><path d="M12 4q6 18 0 36"/><path d="M24 4q-6 18 0 36"/><path d="M40 4q6 18 0 36"/><path d="M52 4q-6 18 0 36"/></g></svg>'
};
const opt = (k, ic, en, vi) => '<button type="button" class="opt" data-a="' + k + '" aria-pressed="false"><span class="ic">' + ICON[ic] + '</span><span class="tx"><span class="t2">' + vi + '</span><span class="t3" lang="en">' + en + '</span></span><span class="mk" aria-hidden="true"></span></button>';

let predict = null;
const PRED = { coil: 'Cuộn lại nhiều lần', cut: 'Bị cắt thành nhiều đoạn', big: 'Nhân phình thật to' };
function sStart() {
  cancelAll(); stopAudio(); predict = null; ST.rep = 0; ST.c = 0; ST.hiT = 0; showLabels = false; bigName(null); showStrip(false, false); C.resetZoom();
  step('<p class="t3">KHTN 9 · Bài 42 · Nhiễm sắc thể</p><h1 class="t1" lang="en">From DNA to Chromosome</h1><p class="t2">Chuỗi ngọc sự sống</p>' +
    '<p class="t3">Khoảng 10 phút. Kéo để xoay mô hình, lăn chuột hoặc chụm hai ngón để phóng to.</p><div class="row">' + B('Bắt đầu', 'data-go data-focus', 'b3 b3--main') + '</div>', 'start');
  panel.querySelector('[data-go]').onclick = sPredict;
}
function sPredict() {
  stopAudio(); showStrip(false, false); bigName(null);
  step('<p class="t3">Dự đoán · Predict</p><h2 class="t1" lang="en">How does long DNA fit into a tiny nucleus?</h2><p class="t2">DNA rất dài nằm gọn trong nhân tế bào nhỏ xíu bằng cách nào?</p>' +
    '<div class="opts opts--3">' + opt('coil', 'coil', 'It coils up many times', PRED.coil) + opt('cut', 'cut', 'It is cut into pieces', PRED.cut) + opt('big', 'big', 'The nucleus grows huge', PRED.big) + '</div>' +
    '<p class="t3 note" aria-live="polite"></p><div class="row" hidden>' + B('Tiếp', 'data-go', 'b3 b3--main') + '</div>', 'predict');
  say('q_predict');
  panel.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
    panel.querySelectorAll('.opt').forEach((x) => { x.classList.remove('sel', 'pop'); x.setAttribute('aria-pressed', 'false'); });
    void b.offsetWidth; b.classList.add('sel', 'pop'); b.setAttribute('aria-pressed', 'true'); predict = b.dataset.a; SFX.pick();
    panel.querySelector('.note').textContent = 'Em đã chọn. Mình cùng quan sát để kiểm tra nhé.';
    const r = panel.querySelector('.row'); r.hidden = false;
  }));
  panel.querySelector('[data-go]').onclick = () => sObs(0);
}

/* ---------- Quan sát năm mức ---------- */
const OBS = [
  { lv: 'dna', c: 0, q: 'q_dna', en: 'How many strands does DNA have?', vi: 'DNA có mấy mạch?',
    opts: [['1', 'one', 'One', 'Một mạch'], ['2', 'two', 'Two', 'Hai mạch'], ['4', 'four', 'Four', 'Bốn mạch']], ok: '2',
    r: 'r_dna', rEn: 'Two strands twist into a double helix.', rVi: 'Hai mạch xoắn quanh nhau thành chuỗi xoắn kép.',
    hEn: 'Count the teal and the coral strands.', hVi: 'Đếm mạch xanh ngọc và mạch cam san hô.' },
  { lv: 'histone', c: 1, q: 'q_histone', en: 'What does DNA wrap around?', vi: 'DNA quấn quanh cái gì?',
    opts: [['histone', 'pearl', 'Histone proteins', 'Các protein histone'], ['dna', 'helix2', 'Another DNA', 'Một phân tử DNA khác'], ['water', 'drop', 'Water drops', 'Những giọt nước']], ok: 'histone',
    r: 'r_histone', rEn: 'DNA wraps about 1.7 turns around each histone.', rVi: 'DNA quấn khoảng 1,7 vòng quanh mỗi hạt histone.',
    hEn: 'Look at what the DNA turns around.', hVi: 'Nhìn xem DNA vòng quanh vật gì.' },
  { lv: 'fibre', c: 2, q: 'q_fibre', en: 'What happens to the length?', vi: 'Độ dài của sợi thay đổi thế nào?',
    opts: [['short', 'short', 'Shorter', 'Ngắn lại'], ['long', 'long', 'Longer', 'Dài ra'], ['same', 'same', 'The same', 'Không đổi']], ok: 'short',
    r: 'r_fibre', rEn: 'The fibre is much shorter than the DNA.', rVi: 'Sợi nhiễm sắc ngắn hơn DNA duỗi thẳng rất nhiều.',
    hEn: 'Look at the length ruler.', hVi: 'Nhìn thước Độ dài bên dưới mô hình.' },
  { lv: 'chromosome', c: 3, q: 'q_chromosome', en: 'Is the DNA cut into pieces?', vi: 'DNA có bị cắt thành nhiều đoạn không?',
    opts: [['no', 'whole', 'No, it is one long molecule', 'Không, vẫn là một phân tử dài'], ['yes', 'pieces', 'Yes, many short pieces', 'Có, thành nhiều đoạn ngắn']], ok: 'no',
    r: 'r_chromosome', rEn: 'No. It is one long DNA molecule, coiled many times.', rVi: 'Không. Vẫn là một phân tử DNA dài, được cuộn nhiều lần.',
    hEn: 'Follow the yellow gene: is it still on one strand?', hVi: 'Dõi theo đoạn gene vàng: nó có còn trên một sợi liền không?' },
  { lv: 'sisters', c: 3, rep: true, q: 'q_sisters', en: 'How many DNA molecules are in this X?', vi: 'Nhiễm sắc thể kép hình chữ X này có mấy phân tử DNA?',
    opts: [['1', 'x1', 'One', 'Một'], ['2', 'x2', 'Two', 'Hai'], ['4', 'x4', 'Four', 'Bốn']], ok: '2',
    r: 'r_sisters', rEn: 'There are two. Each chromatid has one DNA molecule.', rVi: 'Hai. Mỗi chromatid chứa một phân tử DNA.',
    hEn: 'Count the chromatids joined at the centromere.', hVi: 'Đếm số chromatid dính nhau ở tâm động.' }
];
const PRAISE = [['p_excellent', 'Excellent!', 'Tuyệt vời!'], ['p_welldone', 'Well done!', 'Giỏi lắm!'], ['p_greatjob', 'Great job!', 'Làm tốt lắm!']];
const TRY = [['w_goodtry', 'Good try!', 'Cố lên!'], ['w_almost', 'Almost!', 'Gần đúng rồi!']];
let praiseI = 0, tryI = 0;
async function sObs(k) {
  cancelAll(); stopAudio(); const O = OBS[k], my = tok; showStrip(true, false); showLabels = false;
  const dots = '<div class="dots">' + OBS.map((_, i) => '<i class="' + (i < k ? 'on' : i === k ? 'cur' : '') + '"></i>').join('') + '</div>';
  step('<div class="hd"><p class="t3">Quan sát · Observe ' + (k + 1) + '/5</p>' + dots + '</div><p class="t2 wait">Mô hình đang chuyển…</p>', 'obs');
  bigName(null);
  if (O.rep && ST.rep < 1) {
    await coilTo(0, 0.5); if (my !== tok) return;
    say('e_copy'); $('#lesson .wait').textContent = 'DNA nhân đôi khi sợi đang duỗi…';
    await tween('rep', 1, 2.6); if (my !== tok) return;
    await coilTo(3, 0.8); if (my !== tok) return;
  } else {
    if (!O.rep && ST.rep > 0) { await coilTo(0, 0.4); if (my !== tok) return; ST.rep = 0; }
    await coilTo(O.c); if (my !== tok) return;
  }
  bigName(O.lv);
  step('<div class="hd"><p class="t3">Quan sát · Observe ' + (k + 1) + '/5</p>' + dots + '</div><h2 class="t1" lang="en">' + O.en + '</h2><p class="t2">' + O.vi + '</p>' +
    '<div class="opts opts--' + O.opts.length + '">' + O.opts.map((o) => opt(o[0], o[1], o[2], o[3])).join('') + '</div>' +
    '<div class="fb" aria-live="polite" hidden></div><div class="row" hidden>' + B(k < 4 ? 'Tiếp' : 'Sang Giải thích', 'data-go', 'b3 b3--main') + '</div>', 'obs');
  say([LV[O.lv].a, O.q]);
  const fb = panel.querySelector('.fb');
  panel.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
    if (b.disabled) return;
    if (b.dataset.a === O.ok) {
      const p = PRAISE[praiseI++ % 3]; SFX.good();
      b.classList.add('ok', 'pop'); panel.querySelectorAll('.opt').forEach((x) => (x.disabled = true));
      fb.className = 'fb fb--ok'; fb.hidden = false;
      fb.innerHTML = '<p class="fb-h"><span aria-hidden="true">✓</span> <span lang="en">' + p[1] + '</span> ' + p[2] + '</p><p class="t3" lang="en">' + O.rEn + '</p><p class="t3">' + O.rVi + '</p>';
      say([p[0], O.r]);
      const r = panel.querySelector('.row'); r.hidden = false; r.querySelector('button').focus({ preventScroll: true });
    } else {
      const w = TRY[tryI++ % 2]; SFX.bad();
      b.classList.remove('no'); void b.offsetWidth; b.classList.add('no');
      fb.className = 'fb fb--no'; fb.hidden = false;
      fb.innerHTML = '<p class="fb-h"><span aria-hidden="true">✗</span> <span lang="en">' + w[1] + '</span> ' + w[2] + '</p><p class="t3" lang="en">' + O.hEn + '</p><p class="t3">' + O.hVi + '</p>';
      say(w[0]);
    }
  }));
  panel.querySelector('[data-go]').onclick = () => (k < 4 ? sObs(k + 1) : sExplain());
}

/* ---------- Giải thích: ghép câu ---------- */
const CHIPS = ['DNA wraps around', 'histone proteins', 'and coils many times.', 'This packs long DNA', 'into a small chromosome.'];
function sExplain() {
  cancelAll(); stopAudio(); bigName(null); showStrip(true, false);
  const order = [3, 1, 4, 0, 2]; let got = 0;
  step('<p class="t3">Giải thích · Explain</p><p class="t2">Chạm các cụm từ theo đúng thứ tự để ghép câu.</p><div class="built t1" lang="en" aria-live="polite"></div><div class="chips">' +
    order.map((i) => '<button type="button" class="chip" data-i="' + i + '" lang="en">' + CHIPS[i] + '</button>').join('') + '</div><p class="t3 hint" aria-live="polite">Câu bắt đầu bằng “DNA…”.</p>', 'explain');
  panel.querySelectorAll('.chip').forEach((b) => (b.onclick = () => {
    if (+b.dataset.i === got) {
      got++; b.remove(); SFX.pick(); panel.querySelector('.built').textContent = CHIPS.slice(0, got).join(' ');
      if (got === CHIPS.length) done();
    } else { SFX.bad(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); panel.querySelector('.hint').textContent = 'Chưa đúng chỗ. Đọc lại phần đã ghép rồi chọn cụm tiếp theo.'; }
  }));
  function done() {
    SFX.good();
    const ok = predict === 'coil';
    panel.querySelector('.hint').outerHTML = '<p class="t3">DNA quấn quanh các protein histone và cuộn lại nhiều lần. Nhờ vậy, DNA dài được xếp gọn vào một nhiễm sắc thể nhỏ.</p>' +
      '<p class="t3 pred">Em đã đoán: ' + (PRED[predict] || '—') + '. ' + (ok ? 'Đúng như mô hình cho thấy.' : 'Mô hình cho thấy DNA không bị cắt, mà cuộn lại nhiều lần.') + '</p>' +
      '<div class="row">' + B('Tự khám phá', 'data-go', 'b3 b3--main') + '</div>';
    panel.querySelector('[data-go]').onclick = sExplore; panel.querySelector('[data-go]').focus({ preventScroll: true });
    say('e_sentence');
  }
}

/* ---------- Khám phá ---------- */
const slider = $('#coil');
function syncSlider() { slider.value = ST.c.toFixed(2); slider.setAttribute('aria-valuetext', LV[K.levelName(ST.c, ST.rep)].vi); }
function sExplore() {
  cancelAll(); stopAudio(); bigName(null); showStrip(true, true);
  step('<p class="t3">Khám phá · Explore</p><h2 class="t1" lang="en">Try it yourself</h2><p class="t2">Tự khám phá: kéo thanh Duỗi – Cuộn hoặc bấm nút.</p>' +
    '<div class="tools">' + B('Tô sáng gene', 'data-t="gene" aria-pressed="false"') + B('Nhân đôi DNA', 'data-t="rep"') + B('Cuộn từ đầu', 'data-t="play"') + B('Tên bộ phận', 'data-t="lab" aria-pressed="false"') + '</div>' +
    '<p class="t3 tnote" aria-live="polite"></p><div class="row">' + B('Xong', 'data-go', 'b3 b3--main') + '</div>', 'explore');
  syncTools();
  const T = (k) => panel.querySelector('[data-t="' + k + '"]');
  T('gene').onclick = () => { stopPlay(); ST.hiT = ST.hiT ? 0 : 1; if (ST.hiT) say('n_gene'); syncTools(); };
  T('lab').onclick = () => { stopPlay(); showLabels = !showLabels; syncTools(); };
  T('rep').onclick = async () => {
    stopPlay(); cancelAll(); const my = tok, back = ST.c, to = ST.rep >= 1 ? 0 : 1;
    note(to ? 'DNA chỉ nhân đôi khi sợi đang duỗi.' : 'Trở về một phân tử DNA.');
    await coilTo(0, 0.5); if (my !== tok) return;
    if (to) say('e_copy');
    await tween('rep', to, to ? 2.6 : 0.8); if (my !== tok) return;
    syncTools(); await coilTo(back, 0.6);
  };
  T('play').onclick = () => (playing ? stopPlay() : playAll());
  panel.querySelector('[data-go]').onclick = sDone;
}
function note(t) { const n = panel.querySelector('.tnote'); if (n) n.textContent = t; }
function syncTools() {
  const T = (k) => panel.querySelector('[data-t="' + k + '"]'); if (!T('gene')) return;
  T('gene').setAttribute('aria-pressed', String(!!ST.hiT)); T('lab').setAttribute('aria-pressed', String(showLabels));
  T('rep').textContent = ST.rep >= 1 ? 'Về một phân tử' : 'Nhân đôi DNA';
  T('play').textContent = playing ? 'Dừng lại' : 'Cuộn từ đầu'; T('play').classList.toggle('is-on', playing);
}
/* "Cuộn từ đầu": dừng ở từng mức, hiện tên to và đọc tên; bấm nút khác hoặc kéo thanh là dừng ngay, không kẹt */
let playing = false;
async function playAll() {
  cancelAll(); playing = true; syncTools(); const my = tok;
  try {
    if (ST.c > 0.01) { await coilTo(0, 0.35); if (my !== tok) return; }
    for (let i = 0; i <= 3; i++) {
      if (i > 0) { await coilTo(i, 1.3); if (my !== tok) return; }
      const lv = K.levelName(i, ST.rep); bigName(lv); await say(LV[lv].a); if (my !== tok) return;
      await wait(900); if (my !== tok) return;
    }
    bigName(null);
  } finally { if (my === tok || !playing) { playing = false; syncTools(); } }
}
function stopPlay() { if (!playing) return; playing = false; cancelAll(); stopAudio(); bigName(null); syncTools(); }
slider.addEventListener('input', () => { if (playing) stopPlay(); else cancelAll(); ST.c = +slider.value; bigName(null); });
slider.addEventListener('change', () => { const lv = K.levelName(ST.c, ST.rep); if (Math.abs(ST.c - Math.round(ST.c)) < 0.04) say(LV[lv].a); });
setInterval(() => { if (document.activeElement !== slider) syncSlider(); }, 120);

function sDone() {
  stopPlay(); cancelAll(); stopAudio(); showStrip(false, false); showLabels = false; bigName(null);
  step('<img class="fish" src="../../img/hinh/chuc-mung.webp" alt="Cá heo EduVerse chúc mừng"><h2 class="t1" lang="en">Well done!</h2><p class="t2">Em đã hoàn thành bài học</p>' +
    '<p class="t3">DNA → histone → sợi nhiễm sắc → nhiễm sắc thể. Nhân đôi xong thì thành nhiễm sắc thể kép gồm hai chromatid chị em.</p>' +
    '<div class="row">' + B('Học lại', 'data-again') + B('Khám phá tiếp', 'data-more', 'b3 b3--main') + '</div>', 'done');
  say('p_welldone');
  panel.querySelector('[data-again]').onclick = sStart; panel.querySelector('[data-more]').onclick = sExplore;
}

/* ---------- nút chung ---------- */
$('#b-mute').onclick = (e) => { UI.muted = !UI.muted; e.currentTarget.setAttribute('aria-pressed', String(UI.muted)); e.currentTarget.textContent = UI.muted ? '🔇' : '🔊'; e.currentTarget.setAttribute('aria-label', UI.muted ? 'Bật tiếng' : 'Tắt tiếng'); if (UI.muted && cur) { const a = cur; a.pause(); if (a.onended) a.onended(); } };
$('#b-cc').onclick = (e) => { UI.subs = !UI.subs; e.currentTarget.setAttribute('aria-pressed', String(UI.subs)); cap($('#cap').textContent); };
$('#b-info').onclick = () => $('#info').showModal();
$('#info').addEventListener('click', (e) => { if (e.target.matches('[data-close]') || e.target === $('#info')) $('#info').close(); });
$('#rm').checked = UI.reduced; document.documentElement.classList.toggle('rm', UI.reduced);
$('#rm').onchange = (e) => { UI.reduced = e.target.checked; C.setReduced(UI.reduced); document.documentElement.classList.toggle('rm', UI.reduced); };
window.__lesson = { sStart, sPredict, sObs, sExplain, sExplore, sDone, get predict() { return predict; }, get playing() { return playing; }, C };
sStart();

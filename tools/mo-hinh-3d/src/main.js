/* Bài học "Từ hòn than đến ngọn đèn / From Coal to Light" — KHTN 9, dòng điện xoay chiều.
   Mỗi màn hình một việc. Ba bậc chữ: .t1 tiếng Anh trọng tâm, .t2 nghĩa tiếng Việt, .t3 ghi chú. */
import { taoCanh } from './canh.js';
import { state, N0, N_MAX, N_OBS, wrap, deg } from './vatly.js';

const $ = (s, r = document) => r.querySelector(s);
const AUD = window.__AUDIO || {}, CAP = window.__CAPTIONS || {};
const reducedPref = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const UI = { muted: false, subs: true, reduced: reducedPref };
const TAU = Math.PI * 2, D2R = Math.PI / 180;

/* ---------- Âm thanh thu sẵn ---------- */
let cur = null, curEnd = null, seq = 0;
function stopAudio() { if (cur) { cur.onended = null; cur.pause(); cur = null; } if (curEnd) { const f = curEnd; curEnd = null; f(); } }
function say(keys) {
  keys = [].concat(keys).filter(Boolean); const my = ++seq;
  return new Promise((res) => {
    stopAudio();
    const next = (k) => {
      if (my !== seq) return res(false);
      if (k >= keys.length) { cap(''); return res(true); }
      const key = keys[k]; cap(CAP[key] || '');
      const src = AUD[key];
      if (UI.muted || !src) { const ms = Math.max(1400, (CAP[key] || '').length * 55); const t = setTimeout(() => { curEnd = null; next(k + 1); }, ms); curEnd = () => { clearTimeout(t); }; return; }
      const a = new Audio(src); cur = a; a.onended = () => { cur = null; next(k + 1); };
      a.play().catch(() => { cur = null; const t = setTimeout(() => next(k + 1), 1500); curEnd = () => clearTimeout(t); });
    };
    next(0);
  });
}
function cap(t) { const c = $('#cap'); if (c) { c.textContent = t; c.hidden = !UI.subs || !t; } }

/* ---------- Cảnh 3D ---------- */
const host = $('#view');
let C;
try { C = taoCanh(host, { reduced: UI.reduced }); }
catch (e) { host.innerHTML = '<p class="nogl t2">Máy này không mở được đồ hoạ 3D (WebGL). Hãy thử trình duyệt Chrome hoặc Edge mới.</p>'; throw e; }

/* ---------- Trạng thái máy: MỘT góc quay θ và tốc độ n (vòng/giây) ---------- */
const M = { theta: 0.35, n: N0, mode: 'run', goto: null, drag: null, hist: [], t: 0, prevTheta: 0.35 };
/* mode: 'run' quay đều · 'freeze' dừng hình (khoảnh khắc đang quay đều, vẫn tính dòng điện theo n) · 'goto' quay tới góc rồi dừng hình
         'stop' khung đứng yên thật (n = 0 → không có dòng điện) · 'drag' học sinh kéo tay quay */
function S() {
  if (M.mode === 'stop') return state(M.theta, 0);
  if (M.mode === 'drag') return state(M.theta, M.drag ? M.drag.n : 0);
  return state(M.theta, M.n);
}
window.__gen = { M, S, state, deg };

function gotoAngle(targetDeg, done) {
  /* quay tiếp theo chiều dương tới góc đích, chậm dần cho êm, rồi dừng hình */
  const t = wrap(targetDeg * D2R); let d = wrap(t - wrap(M.theta)); if (d < 0.6) d += TAU;
  const dur = UI.reduced ? 0.01 : Math.max(1.2, d / (TAU * M.n) * 0.75);
  M.goto = { from: M.theta, d, t: 0, dur, done }; M.mode = 'goto';
}
function freezeLabel(on, text) { const f = $('#freeze'); f.hidden = !on; if (on) f.textContent = text || '⏸ Dừng hình: khoảnh khắc khung đang quay đều'; }

/* ---------- Đồ thị dòng điện theo thời gian ---------- */
const gc = $('#graph'), gx = gc.getContext('2d');
function drawGraph(st) {
  const r = window.devicePixelRatio || 1, w = gc.clientWidth, h = gc.clientHeight; if (!w) return;
  if (gc.width !== Math.round(w * r)) { gc.width = Math.round(w * r); gc.height = Math.round(h * r); }
  gx.setTransform(r, 0, 0, r, 0, 0); gx.clearRect(0, 0, w, h);
  const mid = h / 2, A = (h / 2 - 6) / st.imax, WIN = 5;
  gx.strokeStyle = '#d9dee5'; gx.lineWidth = 1; gx.beginPath(); gx.moveTo(26, mid); gx.lineTo(w - 4, mid); gx.stroke();
  gx.fillStyle = '#8a94a0'; gx.font = '12px Nunito, sans-serif'; gx.fillText('i', 8, 14); gx.fillText('0', 12, mid + 4); gx.fillText('t', w - 12, mid - 6);
  const H = M.hist, tn = M.t; if (!H.length) return;
  gx.strokeStyle = '#0b63c5'; gx.lineWidth = 2.2; gx.beginPath();
  let first = true;
  for (const p of H) { if (tn - p[0] > WIN) continue; const x = 26 + (1 - (tn - p[0]) / WIN) * (w - 34), y = mid - p[1] * A; if (first) { gx.moveTo(x, y); first = false; } else gx.lineTo(x, y); }
  gx.stroke();
  const y = mid - st.i * A; gx.fillStyle = '#f47c20'; gx.beginPath(); gx.arc(w - 8, y, 5.5, 0, TAU); gx.fill();
}
function meters(st) {
  $('#m-lines').textContent = st.count; $('#m-deg').textContent = st.deg + '°';
  $('#m-bulb').style.setProperty('--b', C.lampBright.toFixed(3));
  $('#m-f').textContent = M.mode === 'stop' ? '0' : st.f.toFixed(1).replace('.', ',');
  drawGraph(st);
}

/* ---------- Vòng lặp ---------- */
let last = performance.now(), fpsAcc = 0, fpsN = 0, slowFor = 0;
function loop(now) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
  if (M.mode === 'run') { M.theta += TAU * M.n * dt; M.t += dt; }
  else if (M.mode === 'goto') {
    const g = M.goto; g.t += dt; const u = Math.min(1, g.t / g.dur), e = 1 - Math.pow(1 - u, 3);
    M.theta = g.from + g.d * e; M.t += dt;
    if (u >= 1) { M.mode = 'freeze'; M.theta = g.from + g.d; const f = g.done; M.goto = null; if (f) f(); }
  } else if (M.mode === 'drag') { M.t += dt; if (M.drag) M.drag.n *= Math.exp(-dt * 4); }
  /* Trong lúc quay tới góc đích, dòng điện tính theo tốc độ quay đều n (khung vẫn đang quay đều) */
  const st = S();
  if (M.mode !== 'freeze') { M.hist.push([M.t, st.i]); while (M.hist.length && M.t - M.hist[0][0] > 6) M.hist.shift(); }
  C.stepFly(dt);
  C.update(st, dt, M.mode === 'run' || M.mode === 'drag' || M.mode === 'goto');
  meters(st); placeLabel();
  /* tự giảm độ nét, rồi tắt bóng đổ khi máy yếu */
  fpsAcc += dt; fpsN++;
  if (fpsAcc > 2) { const fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; if (fps < 32 && C.quality > 0) { slowFor++; if (slowFor >= 1) { C.setQuality(C.quality - 1); slowFor = 0; } } else slowFor = 0; window.__fps = fps; }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- Chạm bộ phận: tên hiện ngay trên mô hình và được đọc ---------- */
const PARTS = {
  coil: ['coil', 'khung dây', '/kɔɪl/'], magnet: ['magnet', 'nam châm', '/ˈmæɡnət/'], lines: ['magnetic field lines', 'đường sức từ', '/mæɡˈnetɪk fiːld laɪnz/'],
  rings: ['slip rings', 'vành khuyên', '/slɪp rɪŋz/'], brushes: ['brushes', 'chổi quét', '/ˈbrʌʃɪz/'], shaft: ['shaft', 'trục quay', '/ʃɑːft/'],
  lamp: ['lamp', 'bóng đèn', '/læmp/'], turbine: ['turbine', 'tua-bin', '/ˈtɜːbaɪn/'], boiler: ['boiler', 'nồi hơi', '/ˈbɔɪlə(r)/'], coal: ['coal', 'than', '/kəʊl/']
};
let label = null, labelT = 0;
function showPart(part) {
  const p = PARTS[part]; if (!p) return;
  label = part; labelT = performance.now();
  const el = $('#plabel'); el.innerHTML = '<span class="t1">' + p[0] + '</span><span class="t2">' + p[1] + '</span><span class="t3">' + p[2] + '</span>'; el.hidden = false;
  const k = { lines: 'e_lines', rings: 'e_rings' }[part] || 'e_' + part; if (!UI.muted && AUD[k]) { const a = new Audio(AUD[k]); a.play().catch(() => {}); }
  placeLabel();
}
function placeLabel() {
  const el = $('#plabel'); if (!label) { el.hidden = true; return; }
  if (performance.now() - labelT > 6000) { label = null; el.hidden = true; return; }
  const s = C.screenOf(label); if (!s || s.behind) { el.hidden = true; return; }
  el.hidden = false; const w = el.offsetWidth, h = el.offsetHeight, W = host.clientWidth, H = host.clientHeight;
  el.style.left = Math.max(6, Math.min(W - w - 6, s.x - w / 2)) + 'px'; el.style.top = Math.max(6, Math.min(H - h - 6, s.y - h - 14)) + 'px';
}

/* ---------- Kéo tay quay; chạm để xem tên; kéo nền để xoay cảnh ---------- */
let down = null;
C.renderer.domElement.addEventListener('pointerdown', (e) => {
  down = { x: e.clientX, y: e.clientY, t: performance.now() };
  if (!crankOn) return;
  const h = C.hit(e.clientX, e.clientY, C.crankParts);
  if (h) {
    C.controls.enabled = false; const c = C.crankCenter();
    M.drag = { a: Math.atan2(e.clientY - c.y, e.clientX - c.x), t: performance.now(), n: 0, prevMode: M.mode, id: e.pointerId };
    M.mode = 'drag'; freezeLabel(false); C.renderer.domElement.setPointerCapture(e.pointerId); e.preventDefault();
  }
});
C.renderer.domElement.addEventListener('pointermove', (e) => {
  if (!M.drag || M.drag.id !== e.pointerId) return;
  const c = C.crankCenter(), a = Math.atan2(e.clientY - c.y, e.clientX - c.x);
  let d = a - M.drag.a; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
  /* màn hình: y hướng xuống → góc màn hình tăng theo chiều kim đồng hồ */
  const dTheta = -d * C.axisToward(), now = performance.now(), dt = Math.max(0.008, (now - M.drag.t) / 1000);
  M.theta += dTheta; M.drag.a = a; M.drag.t = now;
  const nInst = Math.min(N_MAX, Math.abs(dTheta / TAU / dt));
  M.drag.n = M.drag.n * 0.7 + nInst * 0.3;
});
const endDrag = (e) => {
  if (M.drag && M.drag.id === e.pointerId) { C.controls.enabled = true; const pm = M.drag.prevMode; M.drag = null; M.mode = pm === 'drag' ? 'stop' : (exploreRun ? 'run' : 'stop'); if (M.mode === 'stop') freezeLabel(true, 'Khung đứng yên: không có dòng điện'); syncExplore(); }
  else if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6 && performance.now() - down.t < 500) {
    const h = C.hit(e.clientX, e.clientY); if (h && h.object.userData.part) showPart(h.object.userData.part); else { label = null; }
  }
  down = null;
};
C.renderer.domElement.addEventListener('pointerup', endDrag);
C.renderer.domElement.addEventListener('pointercancel', endDrag);
let crankOn = false, exploreRun = true;

/* ---------- Bảng bài học: mỗi màn một việc ---------- */
const panel = $('#lesson');
const btn = (label, attrs = '', cls = 'b3') => '<button type="button" class="' + cls + '" ' + attrs + '>' + label + '</button>';
const step = (inner, cls = '') => { panel.innerHTML = '<div class="step ' + cls + '">' + inner + '</div>'; const f = panel.querySelector('[data-focus]') || panel.querySelector('button'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30); };
const showMeters = (on) => { $('#meters').hidden = !on; };
const ICON = {
  perp: '<svg viewBox="0 0 80 56" aria-hidden="true"><rect x="2" y="8" width="12" height="40" rx="3" fill="#d8343a"/><rect x="66" y="8" width="12" height="40" rx="3" fill="#2f6fd6"/><g stroke="#ff8a1f" stroke-width="2.4"><path d="M16 16H64M16 28H64M16 40H64"/></g><rect x="35" y="9" width="10" height="38" rx="3" fill="none" stroke="#c46a32" stroke-width="4"/></svg>',
  para: '<svg viewBox="0 0 80 56" aria-hidden="true"><rect x="2" y="8" width="12" height="40" rx="3" fill="#d8343a"/><rect x="66" y="8" width="12" height="40" rx="3" fill="#2f6fd6"/><g stroke="#7ea6d6" stroke-width="2.4"><path d="M16 16H64M16 28H64M16 40H64"/></g><rect x="22" y="24" width="36" height="8" rx="3" fill="none" stroke="#c46a32" stroke-width="4"/></svg>',
  never: '<svg viewBox="0 0 80 56" aria-hidden="true"><circle cx="40" cy="28" r="20" fill="none" stroke="#c46a32" stroke-width="4"/><path d="M40 28l12-8" stroke="#1d2433" stroke-width="3"/><text x="40" y="54" text-anchor="middle" font-size="13" fill="#f47c20" font-weight="800">∞</text><path d="M58 12l6 4-6 4" fill="none" stroke="#1d2433" stroke-width="2.5"/></svg>',
  most: '<svg viewBox="0 0 48 32" aria-hidden="true"><g stroke="#ff8a1f" stroke-width="2.4"><path d="M4 6H44M4 13H44M4 20H44M4 27H44"/></g><rect x="19" y="2" width="10" height="28" rx="3" fill="none" stroke="#c46a32" stroke-width="3"/></svg>',
  few: '<svg viewBox="0 0 48 32" aria-hidden="true"><g stroke="#7ea6d6" stroke-width="2.4"><path d="M4 6H44M4 27H44"/></g><g stroke="#ff8a1f" stroke-width="2.4"><path d="M4 13H44M4 20H44"/></g><rect x="17" y="9" width="14" height="14" rx="3" fill="none" stroke="#c46a32" stroke-width="3" transform="rotate(-45 24 16)"/></svg>',
  none: '<svg viewBox="0 0 48 32" aria-hidden="true"><g stroke="#7ea6d6" stroke-width="2.4"><path d="M4 6H44M4 13H44M4 20H44M4 27H44"/></g><rect x="10" y="13" width="28" height="7" rx="3" fill="none" stroke="#c46a32" stroke-width="3"/></svg>',
  zero: '<svg viewBox="0 0 48 32" aria-hidden="true"><circle cx="24" cy="14" r="9" fill="#e8eaee" stroke="#9aa3ad" stroke-width="2"/><rect x="20" y="23" width="8" height="6" rx="1" fill="#9aa3ad"/></svg>',
  max: '<svg viewBox="0 0 48 32" aria-hidden="true"><circle cx="24" cy="14" r="13" fill="#ffe7a3" opacity=".7"/><circle cx="24" cy="14" r="9" fill="#ffd24d" stroke="#e0a400" stroke-width="2"/><rect x="20" y="23" width="8" height="6" rx="1" fill="#9aa3ad"/></svg>',
  same: '<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M6 16H38" stroke="#0b63c5" stroke-width="3"/><path d="M34 9l8 7-8 7" fill="none" stroke="#0b63c5" stroke-width="3"/></svg>',
  opp: '<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M42 16H10" stroke="#f47c20" stroke-width="3"/><path d="M14 9l-8 7 8 7" fill="none" stroke="#f47c20" stroke-width="3"/></svg>'
};
const opt = (key, icon, en, vi) => '<button type="button" class="opt" data-a="' + key + '"><span class="ic">' + ICON[icon] + '</span><span class="tx"><span class="t2">' + vi + '</span><span class="t3" lang="en">' + en + '</span></span></button>';

let predict = null;
const SCENES = [
  ['coal', 'Coal', 'Than', ['v_coal', 'e_coal']], ['steam', 'Steam', 'Hơi nước', ['v_steam', 'e_steam']],
  ['turbine', 'Turbine', 'Tua-bin', ['v_turbine', 'e_turbine']], ['generator', 'Generator', 'Máy phát điện', ['v_generator', 'e_generator']]
];
function sStart() {
  M.mode = 'run'; M.n = 0.25; crankOn = false; showMeters(false); C.setLines(true); freezeLabel(false); C.flyTo('all', 0);
  step('<p class="t3">KHTN 9 · Bài 14 · Dòng điện xoay chiều</p><h1 class="t1" lang="en">From Coal to Light</h1><p class="t2">Từ hòn than đến ngọn đèn</p>' +
    '<p class="t3">Khoảng 10 phút · Bấm vào bộ phận trên mô hình để nghe tên</p><div class="row">' + btn('Bắt đầu', 'data-go data-focus', 'b3 b3--main') + '</div>', 'start');
  panel.querySelector('[data-go]').onclick = () => sScene(0);
}
function sScene(k) {
  const [view, en, vi, keys] = SCENES[k];
  C.flyTo(view, k === 0 ? 2.4 : 2.0); C.setSteam(view === 'steam' ? 1.5 : 1);
  if (view === 'turbine' || view === 'generator') { M.mode = 'run'; M.n = view === 'turbine' ? 0.3 : N0; }
  step('<p class="t3">Cảnh ' + (k + 1) + '/4</p><div class="dots">' + SCENES.map((s, i) => '<i class="' + (i <= k ? 'on' : '') + '"></i>').join('') + '</div>' +
    '<h2 class="t1 big" lang="en">' + en + '</h2><p class="t2">' + vi + '</p><div class="row">' + btn('Bỏ qua', 'data-skip', 'b3 b3--ghost') + '</div>', 'scene');
  let gone = false; const go = () => { if (gone) return; gone = true; if (k < 3) sScene(k + 1); else sPredict(); };
  panel.querySelector('[data-skip]').onclick = () => { stopAudio(); seq++; gone = true; sPredict(); };
  say(keys).then((ok) => { if (ok) setTimeout(go, 500); });
}
function sPredict() {
  C.flyTo('gen'); M.mode = 'run'; M.n = 0.3; showMeters(false); freezeLabel(false);
  step('<p class="t3">Dự đoán · Predict</p><h2 class="t1" lang="en">When is the current zero?</h2><p class="t2">Khi nào dòng điện bằng 0?</p><div class="opts">' +
    opt('perp', 'perp', 'Coil ⟂ field lines', 'Khung vuông góc với đường sức') + opt('para', 'para', 'Coil ∥ field lines', 'Khung song song với đường sức') + opt('never', 'never', 'Never', 'Không bao giờ') + '</div>', 'predict');
  say(['e_predict', 'v_predict']);
  panel.querySelectorAll('.opt').forEach((b) => (b.onclick = () => { predict = b.dataset.a; stopAudio(); seq++; sObserveIntro(); }));
}
const POS = [
  { deg: 0, lines: 'most', cur: 'zero', v: 'v_pos0' }, { deg: 90, lines: 'none', cur: 'max', v: 'v_pos90' },
  { deg: 180, lines: 'most', cur: 'zero', v: 'v_pos180' }, { deg: 270, lines: 'none', cur: 'opp', v: 'v_pos270' }
];
function sObserveIntro() {
  C.flyTo('gen'); showMeters(true);
  step('<p class="t3">Quan sát · Observe</p><h2 class="t1" lang="en">Watch four positions</h2><p class="t2">Quan sát bốn vị trí của khung dây</p><p class="t3">Mỗi lần dừng hình là một khoảnh khắc khung đang quay đều.</p><div class="row">' + btn('Bắt đầu quan sát', 'data-go data-focus', 'b3 b3--main') + '</div>');
  say('v_observe');
  panel.querySelector('[data-go]').onclick = () => { stopAudio(); seq++; sPos(0); };
}
function sPos(k) {
  const P = POS[k]; M.n = N_OBS;
  step('<p class="t3">Vị trí ' + (k + 1) + '/4</p><div class="dots">' + POS.map((p, i) => '<i class="' + (i < k ? 'on' : i === k ? 'cur' : '') + '"></i>').join('') + '</div><h2 class="t1 big">' + P.deg + '°</h2><p class="t3">Khung đang quay tới vị trí…</p>', 'pos');
  gotoAngle(P.deg, () => { freezeLabel(true); q1(k); });
}
function q1(k) {
  const P = POS[k];
  step('<p class="t3">Vị trí ' + (k + 1) + '/4 · ' + P.deg + '°</p><h2 class="t1" lang="en">Field lines through the coil?</h2><p class="t2">Đường sức xuyên qua khung?</p><div class="opts opts--3">' +
    opt('most', 'most', 'Most', 'Nhiều nhất') + opt('few', 'few', 'A few', 'Một ít') + opt('none', 'none', 'None', 'Không có') + '</div><p class="t3 hint" aria-live="polite"></p>', 'q');
  say([P.v]);
  answer(P.lines, 'v_hint_lines', 'Gợi ý: đếm các đường màu cam đi xuyên qua khung.', () => q2(k));
}
function q2(k) {
  const P = POS[k];
  const opts = k === 3 ? opt('zero', 'zero', 'Zero', 'Bằng 0') + opt('same', 'same', 'Maximum, same way as at 90°', 'Lớn nhất, cùng chiều lúc 90°') + opt('opp', 'opp', 'Maximum, opposite way', 'Lớn nhất, ngược chiều lúc 90°')
    : opt('zero', 'zero', 'Zero', 'Bằng 0') + opt('max', 'max', 'Maximum', 'Lớn nhất');
  step('<p class="t3">Vị trí ' + (k + 1) + '/4 · ' + P.deg + '°</p><h2 class="t1" lang="en">What is the current?</h2><p class="t2">Dòng điện thế nào?</p><div class="opts ' + (k === 3 ? 'opts--3' : 'opts--2') + '">' + opts + '</div><p class="t3 hint" aria-live="polite"></p>', 'q');
  say(['e_q2', 'v_q2']);
  answer(P.cur, k === 3 ? null : 'v_hint_current', 'Gợi ý: nhìn bóng đèn và điểm cam trên đồ thị.', () => {
    if (k < 3) { M.mode = 'run'; freezeLabel(false); setTimeout(() => sPos(k + 1), 350); } else sCompare();
  }, k === 3);
}
/* Sai thì gợi ý nhìn lại, không đưa đáp án. Đúng thì khen ngắn rồi đi tiếp. */
function answer(right, hintKey, hintText, next, dirQ) {
  panel.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
    const a = b.dataset.a;
    if (a === right) {
      b.classList.add('ok'); panel.querySelectorAll('.opt').forEach((x) => (x.disabled = true));
      panel.querySelector('.hint').textContent = 'Đúng rồi!'; panel.querySelector('.hint').classList.add('good');
      say('v_good').then(() => setTimeout(next, 250));
    } else {
      b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 600);
      const h = panel.querySelector('.hint');
      if (dirQ && a === 'same') { h.textContent = 'Xem lại chiều các hạt sáng, so với lúc 90°.'; say('v_hint_dir'); }
      else if (dirQ) { h.textContent = 'Chưa đúng. Nhìn lại bóng đèn và điểm cam trên đồ thị.'; say('v_hint_current'); }
      else { h.textContent = hintText; say(hintKey); }
    }
  }));
}
function sCompare() {
  M.mode = 'run'; freezeLabel(false);
  const was = { perp: 'Khung vuông góc với đường sức', para: 'Khung song song với đường sức', never: 'Không bao giờ' }[predict] || '—';
  const good = predict === 'perp';
  step('<p class="t3">So sánh · Compare</p><h2 class="t1" lang="en">The current is zero when the coil is perpendicular to the field lines.</h2>' +
    '<p class="t2">Dòng điện bằng 0 khi mặt khung vuông góc với đường sức (đường sức xuyên qua nhiều nhất).</p>' +
    '<p class="t3">Em đoán: ' + was + ' · ' + (good ? 'Dự đoán của em đúng.' : 'Em đã sửa được dự đoán nhờ quan sát.') + '</p><div class="row">' + btn('Tiếp', 'data-go data-focus', 'b3 b3--main') + '</div>');
  say(['v_compare', 'e_result']);
  panel.querySelector('[data-go]').onclick = () => { stopAudio(); seq++; sExplain(); };
}
const CHIPS = ['The coil rotates,', 'so the number of field lines', 'through it changes.', 'This produces', 'an alternating current.'];
function sExplain() {
  showMeters(false);
  const order = [2, 4, 0, 3, 1]; let got = 0;
  step('<p class="t3">Giải thích · Explain</p><p class="t2">Ghép các cụm từ thành câu giải thích</p><div class="built t1" lang="en" aria-live="polite"></div><div class="chips">' +
    order.map((i) => '<button type="button" class="chip" data-i="' + i + '" lang="en">' + CHIPS[i] + '</button>').join('') + '</div><p class="t3 hint" aria-live="polite">Chạm cụm từ đứng đầu câu trước.</p>', 'explain');
  say('v_explain');
  panel.querySelectorAll('.chip').forEach((b) => (b.onclick = () => {
    if (+b.dataset.i === got) {
      got++; b.remove(); panel.querySelector('.built').textContent = CHIPS.slice(0, got).join(' ');
      if (got === CHIPS.length) {
        panel.querySelector('.hint').innerHTML = '<span class="t2">Khung dây quay nên số đường sức từ xuyên qua khung thay đổi. Điều này tạo ra dòng điện xoay chiều.</span>';
        say('e_conclusion').then(() => { const r = document.createElement('div'); r.className = 'row'; r.innerHTML = btn('Tự khám phá', 'data-go', 'b3 b3--main'); panel.querySelector('.step').appendChild(r); r.querySelector('button').onclick = () => { stopAudio(); seq++; sExplore(); }; r.querySelector('button').focus(); });
      }
    } else { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); panel.querySelector('.hint').textContent = 'Chưa đúng chỗ. Câu bắt đầu bằng việc khung dây làm gì?'; }
  }));
}
function syncExplore() {
  const r = $('#x-run'), sp = $('#x-speed'), an = $('#x-angle'); if (!r) return;
  r.textContent = M.mode === 'freeze' ? '▶ Chạy tiếp' : '⏸ Dừng hình'; r.disabled = M.mode === 'stop';
  sp.value = M.mode === 'stop' ? 0 : Math.round(M.n * 10); $('#x-speed-v').textContent = (M.mode === 'stop' ? 0 : M.n).toFixed(1).replace('.', ',');
  an.disabled = !(M.mode === 'freeze' || M.mode === 'stop'); an.value = deg(M.theta);
}
function sExplore() {
  C.flyTo('gen'); showMeters(true); crankOn = true; exploreRun = true; M.mode = 'run'; M.n = N0; freezeLabel(false);
  step('<p class="t3">Khám phá · Explore</p><h2 class="t1" lang="en">Turn the coil</h2><p class="t2">Tự quay khung dây</p>' +
    '<div class="ctl"><label class="t3" for="x-speed">Tốc độ: <b id="x-speed-v">0,4</b> vòng/giây</label><input id="x-speed" type="range" min="0" max="' + (N_MAX * 10) + '" step="1" value="4">' +
    '<label class="t3" for="x-angle">Góc quay (khi dừng)</label><input id="x-angle" type="range" min="0" max="359" step="1" value="0" disabled></div>' +
    '<div class="row">' + btn('⏸ Dừng hình', 'id="x-run"') + btn('Xong', 'data-go', 'b3 b3--main') + '</div><p class="t3">Kéo tay quay màu cam để tự quay. Chạm bộ phận để nghe tên.</p>', 'explore');
  say('v_explore');
  $('#x-run').onclick = () => { if (M.mode === 'freeze') { M.mode = 'run'; freezeLabel(false); } else if (M.mode === 'run') { M.mode = 'freeze'; freezeLabel(true); } syncExplore(); };
  $('#x-speed').oninput = (e) => { const v = +e.target.value / 10; if (v === 0) { M.mode = 'stop'; exploreRun = false; freezeLabel(true, 'Khung đứng yên: không có dòng điện'); } else { M.n = v; exploreRun = true; if (M.mode === 'stop') { M.mode = 'run'; freezeLabel(false); } } syncExplore(); };
  $('#x-angle').oninput = (e) => { M.theta = +e.target.value * D2R; };
  panel.querySelector('[data-go]').onclick = () => { stopAudio(); seq++; sDone(); };
  syncExplore();
}
function sDone() {
  crankOn = false; M.mode = 'run'; M.n = N0; freezeLabel(false); showMeters(false); C.flyTo('all');
  step('<img class="fish" src="' + (window.__FISH || '') + '" alt="Cá heo EduVerse chúc mừng"><h2 class="t1" lang="en">Well done!</h2><p class="t2">Em đã hoàn thành bài học</p>' +
    '<p class="t3">Máy phát điện xoay chiều: khung dây quay → số đường sức xuyên qua khung thay đổi → dòng điện xoay chiều.</p><div class="row">' + btn('Học lại', 'data-again') + btn('Khám phá tiếp', 'data-more', 'b3 b3--main') + '</div>', 'done');
  say(['e_welldone', 'v_done']);
  panel.querySelector('[data-again]').onclick = () => { stopAudio(); seq++; predict = null; sStart(); };
  panel.querySelector('[data-more]').onclick = () => { stopAudio(); seq++; sExplore(); };
}

/* ---------- Nút tắt tiếng, phụ đề, thông tin, giảm chuyển động; bàn phím ---------- */
$('#b-mute').onclick = (e) => { UI.muted = !UI.muted; e.currentTarget.setAttribute('aria-pressed', String(UI.muted)); e.currentTarget.textContent = UI.muted ? '🔇' : '🔊'; if (UI.muted && cur) { cur.pause(); const a = cur; cur = null; a.onended && a.onended(); } };
$('#b-cc').onclick = (e) => { UI.subs = !UI.subs; e.currentTarget.setAttribute('aria-pressed', String(UI.subs)); cap($('#cap').textContent); };
$('#b-info').onclick = () => $('#info').showModal();
$('#info').addEventListener('click', (e) => { if (e.target.matches('[data-close]') || e.target === $('#info')) $('#info').close(); });
$('#rm').checked = UI.reduced; $('#rm').onchange = (e) => { UI.reduced = e.target.checked; C.setReduced(UI.reduced); document.documentElement.classList.toggle('rm', UI.reduced); };
document.documentElement.classList.toggle('rm', UI.reduced);
document.addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input, dialog[open]')) return;
  if (!crankOn) return;
  if (e.key === ' ') { e.preventDefault(); const r = $('#x-run'); if (r && !r.disabled) r.click(); }
  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && (M.mode === 'freeze' || M.mode === 'stop')) { M.theta += (e.key === 'ArrowRight' ? 15 : -15) * D2R; syncExplore(); }
});
window.__lesson = { sStart, sPredict, sObserveIntro, sPos, sCompare, sExplain, sExplore, sDone, get predict() { return predict; }, C };
sStart();

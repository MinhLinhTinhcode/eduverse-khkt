/* Bài học "Từ hòn than đến ngọn đèn / From Coal to Light" — KHTN 9, Bài 14 (dòng điện xoay chiều).
   Mở đầu → Dự đoán → Quan sát 4 vị trí → Tổng kết → Giải thích → Khám phá. Mỗi màn hình một việc.
   Ba bậc chữ: .t1 tiếng Anh trọng tâm · .t2 nghĩa tiếng Việt · .t3 ghi chú, phiên âm. Không gửi, không thu thập dữ liệu. */
import { taoCanh } from './canh.js';
import { state, N0, N_MAX, N_OBS, wrap, deg } from './vatly.js';
import PH from './ph.js';

const $ = (s, r = document) => r.querySelector(s);
const UI = { muted: false, subs: true, reduced: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) };
const TAU = Math.PI * 2, D2R = Math.PI / 180;
const LOI = window.__LOI || {}, AM = window.__AM || [];
/* tiếng Anh: tệp thu sẵn; tiếng Việt: chỉ có tệp khi nhóm gửi bản thu, chưa có thì hiện phụ đề */
PH.addAudio(Object.fromEntries(Object.entries(LOI).map(([k, t]) => [k, { url: AM.includes(k) ? 'am/' + k + '.mp3' : null, text: t }])));
PH.addAudio(Object.fromEntries(Object.entries(window.__LOI_CHUNG || {}).map(([k, t]) => [k, { url: '../chung/am/' + k + '.mp3', text: t }])));
const say = PH.say, stopAudio = PH.stop, SFX = PH.SFX;

/* ---------- cảnh 3D ---------- */
const host = $('#view');
let C;
try { C = taoCanh(host, { reduced: UI.reduced }); }
catch (e) { host.innerHTML = '<p class="nogl t2">Máy này không mở được đồ hoạ 3D (WebGL). Hãy thử Chrome hoặc Edge mới.</p>'; throw e; }

/* ---------- trạng thái máy: MỘT góc quay θ và tốc độ n (vòng/giây) ----------
   run: quay đều · freeze: dừng hình (khoảnh khắc khung đang quay đều, dòng điện tính theo n) · goto: quay tới góc rồi dừng hình
   stop: khung đứng yên thật (n = 0, không có dòng điện) · drag: học sinh kéo tay quay */
const M = { theta: 0.35, n: N0, mode: 'run', goto: null, drag: null, hist: [], t: 0 };
function S() {
  if (M.mode === 'stop') return state(M.theta, 0);
  if (M.mode === 'drag') return state(M.theta, M.drag ? M.drag.n : 0);
  return state(M.theta, M.n);
}
window.__gen = { M, S, state, deg };
function gotoAngle(targetDeg, done) {
  const t = wrap(targetDeg * D2R); let d = wrap(t - wrap(M.theta)); if (d < 0.6) d += TAU;
  const dur = UI.reduced ? 0.01 : Math.max(1.2, d / (TAU * M.n) * 0.75);
  M.goto = { from: M.theta, d, t: 0, dur, done }; M.mode = 'goto';
}
function freezeLabel(on, text) { const f = $('#freeze'); f.hidden = !on; if (on) f.textContent = text || '⏸ Dừng hình: khoảnh khắc khung đang quay đều'; }

/* ---------- đồ thị i–t và số liệu (đều lấy từ cùng một trạng thái) ---------- */
const gc = $('#graph'), gx = gc.getContext('2d');
function drawGraph(st) {
  const r = window.devicePixelRatio || 1, w = gc.clientWidth, h = gc.clientHeight; if (!w) return;
  if (gc.width !== Math.round(w * r)) { gc.width = Math.round(w * r); gc.height = Math.round(h * r); }
  gx.setTransform(r, 0, 0, r, 0, 0); gx.clearRect(0, 0, w, h);
  const mid = h / 2, A = (h / 2 - 6) / st.imax, WIN = 5;
  gx.strokeStyle = '#d9dee5'; gx.lineWidth = 1; gx.beginPath(); gx.moveTo(26, mid); gx.lineTo(w - 4, mid); gx.stroke();
  gx.fillStyle = '#8a94a0'; gx.font = '12px Nunito, sans-serif'; gx.fillText('i', 8, 14); gx.fillText('0', 12, mid + 4); gx.fillText('t', w - 12, mid - 6);
  const H = M.hist, tn = M.t;
  if (H.length) {
    gx.strokeStyle = '#0b63c5'; gx.lineWidth = 2.2; gx.beginPath(); let first = true;
    for (const p of H) { if (tn - p[0] > WIN) continue; const x = 26 + (1 - (tn - p[0]) / WIN) * (w - 34), y = mid - p[1] * A; if (first) { gx.moveTo(x, y); first = false; } else gx.lineTo(x, y); }
    gx.stroke();
  }
  const y = mid - st.i * A; gx.fillStyle = '#f47c20'; gx.beginPath(); gx.arc(w - 8, y, 5.5, 0, TAU); gx.fill();
}
function meters(st) {
  $('#m-lines').textContent = st.count; $('#m-deg').textContent = st.deg + '°';
  $('#m-bulb').style.setProperty('--b', C.lampBright.toFixed(3));
  $('#m-f').textContent = M.mode === 'stop' ? '0' : st.f.toFixed(1).replace('.', ',');
  drawGraph(st);
}

/* ---------- vòng lặp ---------- */
let last = performance.now(), fpsA = 0, fpsN = 0;
function loop(now) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
  if (M.mode === 'run') { M.theta += TAU * M.n * dt; M.t += dt; }
  else if (M.mode === 'goto') {
    const g = M.goto; g.t += dt; const u = Math.min(1, g.t / g.dur), e = 1 - Math.pow(1 - u, 3);
    M.theta = g.from + g.d * e; M.t += dt;
    if (u >= 1) { M.mode = 'freeze'; M.theta = g.from + g.d; const f = g.done; M.goto = null; if (f) f(); }
  } else if (M.mode === 'drag') { M.t += dt; if (M.drag) M.drag.n *= Math.exp(-dt * 4); }
  const st = S();
  if (M.mode !== 'freeze') { M.hist.push([M.t, st.i]); while (M.hist.length && M.t - M.hist[0][0] > 6) M.hist.shift(); }
  C.stepFly(dt);
  C.update(st, dt, M.mode === 'run' || M.mode === 'drag' || M.mode === 'goto');
  meters(st); placeLabel();
  fpsA += dt; fpsN++;
  if (fpsA > 2) { const f = fpsN / fpsA; window.__fps = f; fpsA = 0; fpsN = 0; if (f < 30 && C.quality > 0) C.setQuality(C.quality - 1); }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- chạm bộ phận: tên Anh – Việt – phiên âm hiện trên mô hình và được đọc ---------- */
const PARTS = {
  coil: ['coil', 'khung dây', '/kɔɪl/'], magnet: ['magnet', 'nam châm', '/ˈmæɡ.nət/'], lines: ['magnetic field lines', 'đường sức từ', '/mæɡˈnet.ɪk fiːld laɪnz/'],
  rings: ['slip rings', 'vành khuyên', '/slɪp rɪŋz/'], brushes: ['brushes', 'chổi quét', '/ˈbrʌʃ.ɪz/'], shaft: ['shaft', 'trục quay', '/ʃɑːft/'],
  lamp: ['lamp', 'bóng đèn', '/læmp/'], turbine: ['turbine', 'tua-bin', '/ˈtɜː.baɪn/'], boiler: ['boiler', 'nồi hơi', '/ˈbɔɪ.lə/'], coal: ['coal', 'than', '/kəʊl/']
};
let label = null, labelT = 0;
function showPart(part) {
  const p = PARTS[part]; if (!p) return;
  label = part; labelT = performance.now();
  const el = $('#plabel'); el.innerHTML = '<span class="t1" lang="en">' + p[0] + '</span><span class="t2">' + p[1] + '</span><span class="t3 ipa">' + p[2] + '</span>'; el.hidden = false;
  say('e_' + part); placeLabel();
}
window.__showPart = showPart;
function placeLabel() {
  const el = $('#plabel'); if (!label) { el.hidden = true; return; }
  if (performance.now() - labelT > 6000) { label = null; el.hidden = true; return; }
  const s = C.screenOf(label); if (!s || s.behind) { el.hidden = true; return; }
  el.hidden = false; const w = el.offsetWidth, h = el.offsetHeight, W = host.clientWidth, H = host.clientHeight;
  el.style.left = Math.max(6, Math.min(W - w - 6, s.x - w / 2)) + 'px'; el.style.top = Math.max(6, Math.min(H - h - 6, s.y - h - 14)) + 'px';
}

/* ---------- kéo tay quay màu cam; chạm để xem tên; kéo nền để đổi góc nhìn ---------- */
let down = null, crankOn = false, exploreRun = true;
const cv = C.renderer.domElement;
cv.addEventListener('pointerdown', (e) => {
  down = { x: e.clientX, y: e.clientY, t: performance.now() };
  if (!crankOn) return;
  const h = C.hit(e.clientX, e.clientY, C.crankParts);
  if (h) {
    C.controls.enabled = false; const c = C.crankCenter();
    M.drag = { a: Math.atan2(e.clientY - c.y, e.clientX - c.x), t: performance.now(), n: 0, id: e.pointerId };
    M.mode = 'drag'; freezeLabel(false); cv.setPointerCapture(e.pointerId); e.preventDefault();
  }
});
cv.addEventListener('pointermove', (e) => {
  if (!M.drag || M.drag.id !== e.pointerId) return;
  const c = C.crankCenter(), a = Math.atan2(e.clientY - c.y, e.clientX - c.x);
  let d = a - M.drag.a; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
  const dTheta = -d * C.axisToward(), now = performance.now(), dt = Math.max(0.008, (now - M.drag.t) / 1000);
  M.theta += dTheta; M.drag.a = a; M.drag.t = now;
  M.drag.n = M.drag.n * 0.7 + Math.min(N_MAX, Math.abs(dTheta / TAU / dt)) * 0.3;
});
const endDrag = (e) => {
  if (M.drag && M.drag.id === e.pointerId) {
    C.controls.enabled = true; M.drag = null; M.mode = exploreRun ? 'run' : 'stop';
    if (M.mode === 'stop') freezeLabel(true, 'Khung đứng yên: không có dòng điện'); syncExplore();
  } else if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6 && performance.now() - down.t < 500) {
    const h = C.hit(e.clientX, e.clientY); if (h && h.object.userData.part) showPart(h.object.userData.part); else label = null;
  }
  down = null;
};
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);

/* ---------- bảng bài học ---------- */
const panel = $('#lesson');
const B = (label, attrs = '', cls = 'b3') => '<button type="button" class="' + cls + '" ' + attrs + '>' + label + '</button>';
function step(html, cls = '') { panel.innerHTML = '<div class="step ' + cls + '">' + html + '</div>'; panel.scrollTop = 0; const f = panel.querySelector('[data-focus]'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 40); }
const strip = (on) => { $('#strip').hidden = !on; };
const ICON = {
  perp: '<svg viewBox="0 0 80 56" aria-hidden="true"><rect x="2" y="8" width="12" height="40" rx="3" fill="#d8343a"/><rect x="66" y="8" width="12" height="40" rx="3" fill="#2f6fd6"/><g stroke="#ff8a1f" stroke-width="2.4"><path d="M16 16H64M16 28H64M16 40H64"/></g><rect x="35" y="9" width="10" height="38" rx="3" fill="none" stroke="#c46a32" stroke-width="4"/></svg>',
  para: '<svg viewBox="0 0 80 56" aria-hidden="true"><rect x="2" y="8" width="12" height="40" rx="3" fill="#d8343a"/><rect x="66" y="8" width="12" height="40" rx="3" fill="#2f6fd6"/><g stroke="#7ea6d6" stroke-width="2.4"><path d="M16 16H64M16 28H64M16 40H64"/></g><rect x="22" y="24" width="36" height="8" rx="3" fill="none" stroke="#c46a32" stroke-width="4"/></svg>',
  never: '<svg viewBox="0 0 80 56" aria-hidden="true"><circle cx="40" cy="26" r="18" fill="none" stroke="#c46a32" stroke-width="4"/><path d="M40 26l11-7" stroke="#1d2433" stroke-width="3"/><path d="M58 10l6 4-6 4" fill="none" stroke="#1d2433" stroke-width="2.5"/><text x="40" y="54" text-anchor="middle" font-size="13" fill="#f47c20" font-weight="800">∞</text></svg>',
  most: '<svg viewBox="0 0 48 32" aria-hidden="true"><g stroke="#ff8a1f" stroke-width="2.4"><path d="M4 6H44M4 13H44M4 20H44M4 27H44"/></g><rect x="19" y="2" width="10" height="28" rx="3" fill="none" stroke="#c46a32" stroke-width="3"/></svg>',
  few: '<svg viewBox="0 0 48 32" aria-hidden="true"><g stroke="#7ea6d6" stroke-width="2.4"><path d="M4 6H44M4 27H44"/></g><g stroke="#ff8a1f" stroke-width="2.4"><path d="M4 13H44M4 20H44"/></g><rect x="17" y="9" width="14" height="14" rx="3" fill="none" stroke="#c46a32" stroke-width="3" transform="rotate(-45 24 16)"/></svg>',
  none: '<svg viewBox="0 0 48 32" aria-hidden="true"><g stroke="#7ea6d6" stroke-width="2.4"><path d="M4 6H44M4 13H44M4 20H44M4 27H44"/></g><rect x="10" y="13" width="28" height="7" rx="3" fill="none" stroke="#c46a32" stroke-width="3"/></svg>',
  zero: '<svg viewBox="0 0 48 32" aria-hidden="true"><circle cx="24" cy="14" r="9" fill="#e8eaee" stroke="#9aa3ad" stroke-width="2"/><rect x="20" y="23" width="8" height="6" rx="1" fill="#9aa3ad"/></svg>',
  max: '<svg viewBox="0 0 48 32" aria-hidden="true"><circle cx="24" cy="14" r="13" fill="#ffe7a3" opacity=".7"/><circle cx="24" cy="14" r="9" fill="#ffd24d" stroke="#e0a400" stroke-width="2"/><rect x="20" y="23" width="8" height="6" rx="1" fill="#9aa3ad"/></svg>',
  same: '<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M6 16H38" stroke="#0b63c5" stroke-width="3"/><path d="M34 9l8 7-8 7" fill="none" stroke="#0b63c5" stroke-width="3"/></svg>',
  opp: '<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M42 16H10" stroke="#f47c20" stroke-width="3"/><path d="M14 9l-8 7 8 7" fill="none" stroke="#f47c20" stroke-width="3"/></svg>'
};
const opt = (k, ic, en, vi) => PH.optHTML(k, ICON[ic], en, vi);
const dots = (n, k) => '<div class="dots">' + Array.from({ length: n }, (_, i) => '<i class="' + (i < k ? 'on' : i === k ? 'cur' : '') + '"></i>').join('') + '</div>';

let predict = null;
const PRED = { perp: 'Khung vuông góc với đường sức', para: 'Khung song song với đường sức', never: 'Không bao giờ' };
const SCENES = [['coal', 'Coal', 'Than', ['v_coal', 'e_coal']], ['steam', 'Steam', 'Hơi nước', ['v_steam', 'e_steam']],
  ['turbine', 'Turbine', 'Tua-bin', ['v_turbine', 'e_turbine']], ['generator', 'Generator', 'Máy phát điện', ['v_generator', 'e_generator']]];
function reset() { crankOn = false; label = null; stopAudio(); }
function sStart() {
  reset(); predict = null; M.mode = 'run'; M.n = 0.25; strip(false); freezeLabel(false); C.setLines(true); C.flyTo('all', 0);
  step('<p class="t3">KHTN 9 · Bài 14 · Dòng điện xoay chiều</p><h1 class="t1" lang="en">From Coal to Light</h1><p class="t2">Từ hòn than đến ngọn đèn</p>' +
    '<p class="t3">Khoảng 10 phút. Kéo nền để đổi góc nhìn, chạm bộ phận để nghe tên.</p><div class="row">' + B('Bắt đầu', 'data-go data-focus', 'b3 b3--main') + '</div>', 'start');
  panel.querySelector('[data-go]').onclick = () => sScene(0);
}
let sceneTok = 0;
function sScene(k) {
  reset(); const my = ++sceneTok; const [view, en, vi, keys] = SCENES[k];
  C.flyTo(view, k === 0 ? 2.4 : 2.0); C.setSteam(view === 'steam' ? 1.5 : 1);
  if (view === 'turbine' || view === 'generator') { M.mode = 'run'; M.n = view === 'turbine' ? 0.3 : N0; }
  step('<div class="hd"><p class="t3">Mở đầu ' + (k + 1) + '/4</p>' + dots(4, k) + '</div><h2 class="t1 big" lang="en">' + en + '</h2><p class="t2">' + vi + '</p>' +
    '<div class="row">' + B('Tiếp', 'data-next') + B('Bỏ qua mở đầu', 'data-skip', 'b3 b3--ghost') + '</div>', 'scene');
  const go = () => { if (my !== sceneTok) return; sceneTok++; if (k < 3) sScene(k + 1); else sPredict(); };
  panel.querySelector('[data-next]').onclick = go;
  panel.querySelector('[data-skip]').onclick = () => { sceneTok++; sPredict(); };
  say(keys).then((ok) => { if (ok) setTimeout(go, 500); });
}
function sPredict() {
  reset(); C.flyTo('gen'); M.mode = 'run'; M.n = 0.3; strip(false); freezeLabel(false);
  step('<p class="t3">Dự đoán · Predict</p><h2 class="t1" lang="en">When is the current zero?</h2><p class="t2">Khi nào dòng điện bằng 0?</p><div class="opts opts--3">' +
    opt('perp', 'perp', 'Coil ⟂ field lines', PRED.perp) + opt('para', 'para', 'Coil ∥ field lines', PRED.para) + opt('never', 'never', 'Never', PRED.never) + '</div>' +
    '<p class="t3 note" aria-live="polite"></p><div class="row" hidden>' + B('Tiếp', 'data-go', 'b3 b3--main') + '</div>', 'predict');
  say(['e_predict', 'v_predict']);
  panel.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
    PH.pick(panel, b); predict = b.dataset.a;
    panel.querySelector('.note').textContent = 'Em đã chọn. Mình cùng quan sát để kiểm tra nhé.'; panel.querySelector('.row').hidden = false;
  }));
  panel.querySelector('[data-go]').onclick = sObserveIntro;
}
function sObserveIntro() {
  reset(); C.flyTo('gen'); strip(true); M.mode = 'run'; M.n = N_OBS;
  step('<p class="t3">Quan sát · Observe</p><h2 class="t1" lang="en">Watch four positions</h2><p class="t2">Quan sát bốn vị trí của khung dây</p><p class="t3">Mỗi lần dừng hình là một khoảnh khắc khung đang quay đều.</p><div class="row">' + B('Bắt đầu quan sát', 'data-go data-focus', 'b3 b3--main') + '</div>');
  say('v_observe');
  panel.querySelector('[data-go]').onclick = () => sPos(0);
}
const POS = [{ deg: 0, lines: 'most', cur: 'zero', v: 'v_pos0' }, { deg: 90, lines: 'none', cur: 'max', v: 'v_pos90' },
  { deg: 180, lines: 'most', cur: 'zero', v: 'v_pos180' }, { deg: 270, lines: 'none', cur: 'opp', v: 'v_pos270' }];
const REASON = {
  most: ['Most lines pass through the coil.', 'Mặt khung vuông góc với đường sức: 18 đường sức đi xuyên qua.', 'r_most'],
  none: ['No lines pass through the coil.', 'Mặt khung song song với đường sức: không đường nào đi xuyên qua.', 'r_none'],
  zero: ['At this moment, the number of lines is not changing. So there is no current.', 'Lúc này số đường sức qua khung không thay đổi nên không có dòng điện, đèn tắt.', 'r_zero'],
  max: ['Here, the number of lines changes fastest. So the current is largest.', 'Ở đây số đường sức thay đổi nhanh nhất nên dòng điện lớn nhất, đèn sáng nhất.', 'r_max'],
  opp: ['Half a turn later, the current flows the other way.', 'Sau nửa vòng, dòng điện đổi chiều: các hạt sáng chạy ngược lại.', 'r_opp']
};
const HINT_LINES = ['Count the orange lines that pass through the coil.', 'Đếm các đường màu cam đi xuyên qua khung.'];
const HINT_CUR = ['Look at the lamp and the orange dot on the graph.', 'Nhìn bóng đèn và điểm cam trên đồ thị.'];
const HINT_DIR = ['Compare the moving dots with 90°.', 'So chiều chạy của các hạt sáng với lúc 90°.'];
function sPos(k) {
  reset(); const P = POS[k]; M.n = N_OBS; strip(true); freezeLabel(false);
  // khung đang quay: chưa có nút trả lời (khoá)
  step('<div class="hd"><p class="t3">Vị trí ' + (k + 1) + '/4</p>' + dots(4, k) + '</div><h2 class="t1 big">' + P.deg + '°</h2><p class="t3 wait">Khung đang quay tới vị trí…</p>', 'pos');
  gotoAngle(P.deg, () => { freezeLabel(true); q1(k); });
}
function qScreen(k, en, vi, opts, n) {
  step('<div class="hd"><p class="t3">Vị trí ' + (k + 1) + '/4 · ' + POS[k].deg + '°</p>' + dots(4, k) + '</div><h2 class="t1" lang="en">' + en + '</h2><p class="t2">' + vi + '</p>' +
    '<div class="opts opts--' + n + '">' + opts + '</div><div class="fb" aria-live="polite" hidden></div><div class="row" hidden>' + B('Tiếp', 'data-go', 'b3 b3--main') + '</div>', 'q');
}
const showNext = (fn) => { const r = panel.querySelector('.row'); r.hidden = false; const b = r.querySelector('button'); b.onclick = fn; b.focus({ preventScroll: true }); };
function q1(k) {
  const P = POS[k];
  qScreen(k, 'Field lines through the coil?', 'Đường sức xuyên qua khung?', opt('most', 'most', 'Most', 'Nhiều nhất') + opt('few', 'few', 'A few', 'Một ít') + opt('none', 'none', 'None', 'Không có'), 3);
  say(['e_q1', P.v]);
  PH.answer({ root: panel, fb: panel.querySelector('.fb'), right: P.lines, reason: REASON[P.lines], hint: () => HINT_LINES, onRight: () => showNext(() => q2(k)) });
}
function q2(k) {
  const P = POS[k];
  const opts = k === 3 ? opt('zero', 'zero', 'Zero', 'Bằng 0') + opt('same', 'same', 'Maximum, same way as at 90°', 'Lớn nhất, cùng chiều lúc 90°') + opt('opp', 'opp', 'Maximum, opposite way', 'Lớn nhất, ngược chiều lúc 90°')
    : opt('zero', 'zero', 'Zero', 'Bằng 0') + opt('max', 'max', 'Maximum', 'Lớn nhất');
  qScreen(k, 'What is the current?', 'Dòng điện thế nào?', opts, k === 3 ? 3 : 2);
  say(['e_q2', 'v_q2']);
  PH.answer({ root: panel, fb: panel.querySelector('.fb'), right: P.cur, reason: REASON[P.cur], hint: (a) => (a === 'same' ? HINT_DIR : HINT_CUR),
    onRight: () => showNext(() => { if (k < 3) { M.mode = 'run'; freezeLabel(false); sPos(k + 1); } else sSummary(); }) });
}
function sSummary() {
  reset(); M.mode = 'run'; freezeLabel(false); strip(true);
  const ok = predict === 'perp';
  step('<p class="t3">Tổng kết · Summary</p><div class="sum">' +
    '<div><span>' + ICON.perp + '</span><b class="t1" lang="en">No current</b><span class="t2">Không có dòng điện</span><span class="t3">0°, 180°: mặt khung vuông góc với đường sức</span></div>' +
    '<div><span>' + ICON.para + '</span><b class="t1" lang="en">Maximum</b><span class="t2">Dòng điện lớn nhất</span><span class="t3">90°, 270°: mặt khung song song với đường sức</span></div></div>' +
    '<p class="t3 pred">Em đã đoán: ' + (PRED[predict] || '—') + '. ' + (ok ? 'Đúng như quan sát.' : 'Quan sát cho thấy dòng điện bằng 0 khi mặt khung vuông góc với đường sức.') + '</p>' +
    '<div class="row">' + B('Tiếp', 'data-go data-focus', 'b3 b3--main') + '</div>', 'summary');
  say(['e_nocurrent', 'e_maximum', 'v_compare']);
  panel.querySelector('[data-go]').onclick = sExplain;
}
const CHIPS = ['The coil rotates,', 'so the number of field lines', 'through it changes.', 'This produces', 'an alternating current.'];
function sExplain() {
  reset(); strip(false); const order = [2, 4, 0, 3, 1]; let got = 0;
  step('<p class="t3">Giải thích · Explain</p><p class="t2">Chạm các cụm từ theo đúng thứ tự để ghép câu.</p><div class="built t1" lang="en" aria-live="polite"></div><div class="chips">' +
    order.map((i) => '<button type="button" class="chip" data-i="' + i + '" lang="en">' + CHIPS[i] + '</button>').join('') + '</div><p class="t3 hint" aria-live="polite">Câu bắt đầu bằng việc khung dây làm gì?</p>', 'explain');
  say('v_explain');
  panel.querySelectorAll('.chip').forEach((b) => (b.onclick = () => {
    if (+b.dataset.i === got) {
      got++; b.remove(); SFX.pick(); panel.querySelector('.built').textContent = CHIPS.slice(0, got).join(' ');
      if (got === CHIPS.length) {
        SFX.good();
        panel.querySelector('.hint').outerHTML = '<p class="t3">Khung dây quay nên số đường sức từ xuyên qua khung thay đổi. Điều này tạo ra dòng điện xoay chiều.</p><div class="row">' + B('Tự khám phá', 'data-go', 'b3 b3--main') + '</div>';
        const g = panel.querySelector('[data-go]'); g.onclick = sExplore; g.focus({ preventScroll: true });
        say('e_conclusion');
      }
    } else { SFX.bad(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); panel.querySelector('.hint').textContent = 'Chưa đúng chỗ. Đọc lại phần đã ghép rồi chọn cụm tiếp theo.'; }
  }));
}
function syncExplore() {
  const r = $('#x-run'), sp = $('#x-speed'), an = $('#x-angle'); if (!r) return;
  r.textContent = M.mode === 'freeze' ? '▶ Chạy tiếp' : '⏸ Dừng hình'; r.disabled = M.mode === 'stop';
  sp.value = M.mode === 'stop' ? 0 : Math.round(M.n * 10); $('#x-speed-v').textContent = (M.mode === 'stop' ? 0 : M.n).toFixed(1).replace('.', ',');
  an.disabled = !(M.mode === 'freeze' || M.mode === 'stop'); an.value = deg(M.theta);
}
function sExplore() {
  reset(); C.flyTo('gen'); strip(true); crankOn = true; exploreRun = true; M.mode = 'run'; M.n = N0; freezeLabel(false);
  step('<p class="t3">Khám phá · Explore</p><h2 class="t1" lang="en">Turn the coil</h2><p class="t2">Tự quay khung dây, chỉnh góc và tốc độ.</p>' +
    '<div class="ctl"><label class="t3" for="x-speed">Tốc độ: <b id="x-speed-v">0,4</b> vòng/giây (0 là khung đứng yên)</label><input id="x-speed" type="range" min="0" max="' + (N_MAX * 10) + '" step="1" value="4">' +
    '<label class="t3" for="x-angle">Góc quay (khi dừng)</label><input id="x-angle" type="range" min="0" max="359" step="1" value="0" disabled></div>' +
    '<div class="xrow">' + B('⏸ Dừng hình', 'id="x-run"') + B('Xong', 'data-go', 'b3 b3--main') + '</div><p class="t3">Kéo tay quay màu cam để tự quay. Chạm bộ phận để nghe tên.</p>', 'explore');
  say('v_explore');
  $('#x-run').onclick = () => { if (M.mode === 'freeze') { M.mode = 'run'; freezeLabel(false); } else if (M.mode === 'run') { M.mode = 'freeze'; freezeLabel(true); } syncExplore(); };
  $('#x-speed').oninput = (e) => { const v = +e.target.value / 10; if (v === 0) { M.mode = 'stop'; exploreRun = false; freezeLabel(true, 'Khung đứng yên: không có dòng điện'); } else { M.n = v; exploreRun = true; if (M.mode === 'stop') { M.mode = 'run'; freezeLabel(false); } } syncExplore(); };
  $('#x-angle').oninput = (e) => { M.theta = +e.target.value * D2R; };
  panel.querySelector('[data-go]').onclick = sDone;
  syncExplore();
}
function sDone() {
  reset(); M.mode = 'run'; M.n = N0; freezeLabel(false); strip(false); C.flyTo('all');
  step('<img class="fish" src="../../img/hinh/chuc-mung.webp" alt="Cá heo EduVerse chúc mừng"><h2 class="t1" lang="en">Well done!</h2><p class="t2">Em đã hoàn thành bài học</p>' +
    '<p class="t3">Khung dây quay → số đường sức qua khung thay đổi → dòng điện xoay chiều.</p><div class="row">' + B('Học lại', 'data-again') + B('Khám phá tiếp', 'data-more', 'b3 b3--main') + '</div>', 'done');
  say(['p_welldone', 'v_done']);
  panel.querySelector('[data-again]').onclick = sStart; panel.querySelector('[data-more]').onclick = sExplore;
}

/* ---------- nút chung, bàn phím ---------- */
$('#b-mute').onclick = (e) => { UI.muted = !UI.muted; PH.setMuted(UI.muted); e.currentTarget.setAttribute('aria-pressed', String(UI.muted)); e.currentTarget.textContent = UI.muted ? '🔇' : '🔊'; e.currentTarget.setAttribute('aria-label', UI.muted ? 'Bật tiếng' : 'Tắt tiếng'); };
$('#b-cc').onclick = (e) => { UI.subs = !UI.subs; PH.setSubs(UI.subs); e.currentTarget.setAttribute('aria-pressed', String(UI.subs)); };
$('#b-info').onclick = () => $('#info').showModal();
$('#info').addEventListener('click', (e) => { if (e.target.matches('[data-close]') || e.target === $('#info')) $('#info').close(); });
$('#rm').checked = UI.reduced; document.documentElement.classList.toggle('rm', UI.reduced);
$('#rm').onchange = (e) => { UI.reduced = e.target.checked; C.setReduced(UI.reduced); document.documentElement.classList.toggle('rm', UI.reduced); };
document.addEventListener('keydown', (e) => {
  if (!crankOn || (e.target.closest && e.target.closest('input, button, dialog[open]'))) return;
  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && (M.mode === 'freeze' || M.mode === 'stop')) { M.theta += (e.key === 'ArrowRight' ? 15 : -15) * D2R; syncExplore(); }
});
window.__lesson = { sStart, sPredict, sObserveIntro, sPos, sSummary, sExplain, sExplore, sDone, get predict() { return predict; }, C };
sStart();

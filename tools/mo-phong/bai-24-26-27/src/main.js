/* Bài học "Nải chuối và lọ giấm / Two Carbons, Three Substances" — KHTN 9, Bài 24, 26, 27.
   Mở đầu → Dự đoán → Quan sát 5 mức → Tổng kết → Giải thích → Khám phá. Mỗi màn hình một việc.
   Ba bậc chữ: .t1 tiếng Anh trọng tâm · .t2 nghĩa tiếng Việt · .t3 ghi chú, phiên âm. Không gửi, không thu thập dữ liệu. */
import { taoCanh } from './canh.js';
import { taoCanh2D } from './canh2d.js';
import * as K from './phantu.js';
import PH from './ph.js';
const $ = (s, r = document) => r.querySelector(s);
const UI = { muted: false, subs: true, reduced: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) };
/* lời đọc của trang này gồm cả lời khen (cùng một giọng), nên không tải lời khen dùng chung */
PH.addAudio(Object.fromEntries(Object.entries(window.__LOI || {}).map(([k, t]) => [k, { url: (window.__AM || []).includes(k) ? 'am/' + k + '.mp3' : null, text: t }])));
const say = PH.say, stopAudio = PH.stop, SFX = PH.SFX;

/* mở từ bài nào thì "Về bài học" quay lại đúng bài đó (#bai-24, #bai-26, #bai-27) */
const BAI = { 24: 111, 26: 118, 27: 123 }, bai = (location.hash.match(/^#bai-(24|26|27)$/) || [0, '24'])[1];
$('a.back').href = '../../#/khtn-9/bai-' + bai + '/' + BAI[bai];

/* ---------- cảnh: 3D, máy không chạy được thì 2D có cùng nhãn và câu hỏi ---------- */
const host = $('#view'); let C;
try { if (/[?&]2d\b/.test(location.search)) throw new Error('2D'); C = taoCanh(host, { reduced: UI.reduced }); }
catch (e) { host.querySelectorAll('canvas').forEach((x) => x.remove()); C = taoCanh2D(host); }
const ST = { c: 0, sc: 'home', solid: 0, solidT: 0, hl: [] };
window.__chuoi = { ST, K, C };

/* chuyển động: một số c chạy tới đích. Bấm nút khác là đổi mã nên không kẹt; dừng ở đâu hình cũng đúng */
let tok = 0, tw = null; const DUR = [4.2, 4.6, 2.6, 3.6];
function cancelAll() { tok++; if (tw) { const f = tw.fin; tw = null; f(false); } }
function goTo(c, k = 1) {
  return new Promise((fin) => {
    if (tw) { const f = tw.fin; tw = null; f(false); }
    if (UI.reduced || Math.abs(c - ST.c) < 1e-4) { ST.c = c; return fin(true); }
    tw = { to: c, k, fin };
  });
}
let last = performance.now(), fA = 0, fN = 0, tAll = 0;
function loop(now) {
  const raw = (now - last) / 1000, dt = Math.max(0, Math.min(0.05, raw)); last = now; tAll += dt;
  if (tw) { const back = tw.to < ST.c, i = Math.min(3, Math.max(0, back ? Math.ceil(ST.c) - 1 : Math.floor(ST.c))), v = dt / DUR[i] * tw.k * (back ? 3 : 1), d = tw.to - ST.c; if (Math.abs(d) <= v) { ST.c = tw.to; const f = tw.fin; tw = null; f(true); } else ST.c += Math.sign(d) * v; }
  ST.solid = UI.reduced ? ST.solidT : ST.solid + (ST.solidT - ST.solid) * Math.min(1, dt * 7); if (Math.abs(ST.solid - ST.solidT) < 0.002) ST.solid = ST.solidT;
  C.frame(ST, tAll, dt); names(); labels(); eq();
  if (raw < 0.5) { fA += raw; fN++; } if (fA > 2) { const f = fN / fA; window.__fps = f; fA = 0; fN = 0; if (f < 30 && C.quality > 0) C.setQuality(C.quality - 1); }
  requestAnimationFrame(loop);
}

/* ---------- tên ba chất, nhãn bộ phận, phương trình ---------- */
const CHAT = [['Ethylene', 'CH₂=CH₂'], ['Ethylic alcohol', 'C₂H₅OH'], ['Acetic acid', 'CH₃COOH']], nm = $('#names');
nm.innerHTML = CHAT.map((x) => '<div class="nm"><span class="t1" lang="en">' + x[0] + '</span><span class="t2">' + x[1] + '</span></div>').join('');
const padB = () => (window.innerWidth <= 480 && !app.classList.contains('home') ? 52 : 0);   // điện thoại: chừa chỗ cho phụ đề ở đáy khung
function names() {
  C.setPad(padB());
  const on = ST.sc === 'mol' && ST.c > 2.9; nm.hidden = !on; if (!on) return; nm.classList.toggle('sm', host.clientWidth < 480);
  const y0 = -2.1 - 0.5 * ST.solid, y = y0 + (C.jarTop() + 0.55 - y0) * K.jars(ST.c);
  [...nm.children].forEach((el, k) => { const p = C.project([K.slotX(k), y, K.jars(ST.c) * 1.5]), w = el.offsetWidth / 2 + 2; el.style.left = Math.max(w, Math.min(host.clientWidth - w, p.x)) + 'px'; el.style.top = Math.min(host.clientHeight - padB() - el.offsetHeight + 2, p.y) + 'px'; });
}
const PARTS = {
  carbon: ['carbon', 'nguyên tử carbon', '/ˈkɑː.bən/'], hydrogen: ['hydrogen', 'nguyên tử hydrogen', '/ˈhaɪ.drə.dʒən/'], oxygen: ['oxygen', 'nguyên tử oxygen', '/ˈɒk.sɪ.dʒən/'], double: ['double bond', 'liên kết đôi', '/ˌdʌb.əl ˈbɒnd/'],
  hydroxyl: ['hydroxyl group', 'nhóm –OH', '/haɪˈdrɒk.sɪl ɡruːp/'], carboxyl: ['carboxyl group', 'nhóm –COOH', '/kɑːˈbɒk.sɪl ɡruːp/'], water: ['water', 'nước', '/ˈwɔː.tə/'], litmus: ['litmus paper', 'giấy quỳ tím', '/ˈlɪt.məs ˌpeɪ.pə/']
};
let showLab = false, tap = null; const lw = $('#labels'), leads = $('#leads');
Object.keys(PARTS).forEach((k) => { const el = document.createElement('div'); el.className = 'plabel'; el.dataset.k = k; el.innerHTML = '<span class="t1" lang="en">' + PARTS[k][0] + '</span><span class="t2">' + PARTS[k][1] + '</span><span class="t3 ipa">' + PARTS[k][2] + '</span>'; lw.appendChild(el); });
function anchorList() {
  if (tap) return [[tap.part, tap.p]];
  const a = Object.entries(K.anchors(ST.c)).map(([k, l]) => [k, C.pos(l)]); if (ST.c > 3.75) a.push(['litmus', C.paperPos(2)]); return a;
}
function labels() {
  if (tap && (performance.now() - tap.t > 5000 || Math.abs(tap.c - ST.c) > 0.01)) tap = null;
  const on = ST.sc === 'mol' && (showLab || tap) && !tw; lw.hidden = !on; leads.innerHTML = ''; if (!on) return;
  const W = host.clientWidth, H = host.clientHeight - padB(), list = anchorList(), used = [], pts = list.map((x) => C.project(x[1])), use = new Set(list.map((x) => x[0]));
  if (!nm.hidden) [...nm.children].forEach((e) => used.push([e.offsetLeft - e.offsetWidth / 2, e.offsetTop, e.offsetWidth, e.offsetHeight]));
  used.push([0, 0, 215, 34]);
  [...lw.children].forEach((e) => (e.hidden = !use.has(e.dataset.k)));
  let ln = ''; const A = K.atoms(ST.c), ats = []; for (let i = 0; i < K.N; i++) if (A.s[i]) ats.push(C.project(A.P[i]));
  list.forEach(([k], n) => {
    const el = lw.querySelector('[data-k="' + k + '"]'), w = el.offsetWidth, h = el.offsetHeight, p = pts[n]; let best = null, bs = 1e9;
    for (const r of [34, 60, 95, 135, 180]) for (let a = 0; a < 16; a++) {
      const t = a / 16 * Math.PI * 2, x = Math.max(4, Math.min(W - w - 4, p.x + Math.cos(t) * (r + w / 2) - w / 2)), y = Math.max(4, Math.min(H - h - 4, p.y + Math.sin(t) * (r + h / 2) - h / 2));
      let s = r * 0.6 + (Math.sin(t) > 0.3 ? 8 : 0); for (const u of used) { const ox = Math.min(x + w, u[0] + u[2]) - Math.max(x, u[0]), oy = Math.min(y + h, u[1] + u[3]) - Math.max(y, u[1]); if (ox > -3 && oy > -3) s += 400 + Math.max(0, ox) * Math.max(0, oy); }
      for (const q of pts) if (q.x > x - 6 && q.x < x + w + 6 && q.y > y - 6 && q.y < y + h + 6) s += 90;
      for (const q of ats) if (q.x > x - 8 && q.x < x + w + 8 && q.y > y - 8 && q.y < y + h + 8) s += 60;
      if (s < bs) { bs = s; best = [x, y]; }
    }
    const [x, y] = best; used.push([x, y, w, h]); el.style.left = x + 'px'; el.style.top = y + 'px'; el.classList.toggle('tap', !!tap);
    ln += '<line x1="' + p.x + '" y1="' + p.y + '" x2="' + Math.max(x, Math.min(x + w, p.x)) + '" y2="' + Math.max(y, Math.min(y + h, p.y)) + '"/>';
  });
  leads.innerHTML = ln;
}
/* chạm (không phải kéo) vào nguyên tử, liên kết hoặc giấy quỳ: hiện tên và đọc */
let down = null; const cv = C.renderer.domElement;
cv.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY, performance.now()]; });
cv.addEventListener('pointerup', (e) => { if (!down || !tapOn || ST.sc !== 'mol' || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7 || performance.now() - down[2] > 600) return; const h = C.hit(e.clientX, e.clientY); if (!h) { tap = null; return; } if (playing) stopPlay(); tap = { ...h, c: ST.c, t: performance.now() }; say('b_' + h.part); });
let tapOn = false, sliderOn = false, eqKey = '';
const cnt = (l) => { const n = K.count(l); return 'C ' + n.C + ' · H ' + n.H + ' · O ' + n.O; };
const NOTE = ['Ethylene: có liên kết đôi C=C', '', '', 'Ba phân tử, mỗi phân tử có 2 carbon', 'Chỉ acetic acid làm quỳ tím hoá đỏ'];
function eq() {
  const c = ST.c, k = ST.sc !== 'mol' ? 'x' : c > 0.02 && c <= 1.02 ? 1 : c > 1.02 && c <= 2.02 ? 2 : sliderOn ? 'n' + (c < 0.5 ? 0 : c > 3.8 ? 4 : 3) : 'x', key = k + sliderOn; if (key === eqKey) return; eqKey = key;
  $('#strip').hidden = k === 'x'; $('#sl').hidden = !sliderOn; const E = K.EQ[k];
  $('#eq').innerHTML = E ? '<p class="t2">' + E[0] + '<span class="ar">' + E[1] + '</span>' + E[2] + '</p><p class="t3">Số nguyên tử: trước ' + cnt(E[3]) + ' = sau ' + cnt(E[4]) + '</p>' : k === 'x' ? '' : '<p class="t2">' + NOTE[+k[1]] + '</p>';
}
function bigName(k) { const el = $('#bigname'); if (k === null) { el.hidden = true; return; } const L = BIG[k]; el.innerHTML = '<span class="t1" lang="en">' + L[0] + '</span><span class="t2">' + L[1] + '</span>' + (L[2] ? '<span class="t3 ipa">' + L[2] + '</span>' : ''); el.hidden = false; }
const BIG = {
  mo1: ['Ripe bananas', 'Nải chuối chín'], mo2: ['Vinegar', 'Giấm chuối', '/ˈvɪn.ɪ.ɡə/'], mo3: ['Two carbon atoms', 'Ba chất, mỗi chất hai carbon'],
  0: ['Ethylene', 'CH₂=CH₂', '/ˈeθ.ɪ.liːn/'], 1: ['Ethylic alcohol', 'C₂H₅OH', '/eˈθɪl.ɪk ˈæl.kə.hɒl/'], 2: ['Acetic acid', 'CH₃COOH', '/əˈsiː.tɪk ˈæs.ɪd/'], 3: ['Three molecules', 'Ba phân tử'], 4: ['Litmus test', 'Thử quỳ tím']
};

/* ---------- bảng bài học ---------- */
const panel = $('#lesson'), app = $('#app');
const B = (label, attrs = '', cls = 'b3') => '<button type="button" class="' + cls + '" ' + attrs + '>' + label + '</button>', MAIN = 'b3 b3--main';
function step(html, cls = '') { panel.innerHTML = '<div class="step ' + cls + '">' + html + '</div>'; panel.scrollTop = 0; const f = panel.querySelector('[data-focus]'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 40); }
const dots = (n, k) => '<div class="dots">' + Array.from({ length: n }, (_, i) => '<i class="' + (i < k ? 'on' : i === k ? 'cur' : '') + '"></i>').join('') + '</div>';
const showNext = (fn) => { const r = panel.querySelector('.row'); r.hidden = false; const b = r.querySelector('[data-go]'); b.onclick = fn; b.focus({ preventScroll: true }); };
function scr(o) { cancelAll(); playing = false; stopAudio(); bigName(null); tap = null; showLab = false; tapOn = false; sliderOn = false; ST.solidT = 0; ST.hl = []; app.classList.toggle('home', !!o.home); app.classList.toggle('kp', !!o.kp); ST.sc = o.sc; if (o.c !== undefined) ST.c = o.c; }
const svg = (s) => '<svg viewBox="0 0 64 44" aria-hidden="true">' + s + '</svg>', ball = (x, y, r, f) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="#5f6874" stroke-width="1.5"/>', ln = (a, b, c, d) => '<path d="M' + a + ' ' + b + 'L' + c + ' ' + d + '" stroke="#8c96a3" stroke-width="4"/>', cb = (x, y) => ball(x, y, 7, '#24272d'), red = (x, y) => ball(x, y, 7, '#dc1f26');
const wh = (x, y) => ball(x, y, 5.5, '#ffffff');
const drop = (x, y, k) => '<path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="M0-13c7 9 10 13 10 18a10 10 0 0 1-20 0c0-5 3-9 10-18z" fill="#9fd4f3" stroke="#4c8fc9" stroke-width="2.5"/>', G = (t) => '<span class="g" aria-hidden="true">' + t + '</span>';
const jarI = (col, paper) => svg('<path d="M18 6h28v5q6 3 6 9v16q0 5-5 5H17q-5 0-5-5V20q0-6 6-9z" fill="' + col + '" stroke="#7fa3a8" stroke-width="2.5"/><rect x="28" y="8" width="8" height="28" fill="' + paper + '"/>');
const ICON = {
  more: svg(ln(10, 22, 54, 22) + cb(10, 22) + cb(24, 22) + cb(39, 22) + cb(54, 22)), other: svg(ln(14, 24, 32, 24) + ln(32, 24, 48, 12) + ln(32, 24, 48, 36) + cb(14, 24) + cb(32, 24) + red(48, 12) + red(48, 36)), water: svg(drop(14, 24, 0.9) + drop(32, 22, 1.15) + drop(50, 24, 0.9)),
  b1: svg(ln(16, 22, 48, 22) + cb(16, 22) + cb(48, 22)), b2: svg(ln(16, 18, 48, 18) + ln(16, 26, 48, 26) + ball(14, 22, 9, '#24272d') + ball(50, 22, 9, '#24272d')), b3: svg(ln(16, 14, 48, 14) + ln(16, 22, 48, 22) + ln(16, 30, 48, 30) + ball(14, 22, 11, '#24272d') + ball(50, 22, 11, '#24272d')),
  two: svg(ln(20, 22, 44, 22) + cb(20, 22) + cb(44, 22)), oxy: svg(red(32, 22)), oh: svg(ln(10, 22, 26, 22) + ln(26, 22, 46, 22) + red(28, 22) + wh(46, 22)), cooh: svg(ln(6, 22, 22, 22) + ln(22, 20, 38, 8) + ln(20, 24, 36, 36) + ln(24, 21, 40, 33) + ln(38, 8, 54, 10) + cb(22, 22) + red(38, 9) + red(38, 34) + wh(54, 11)), ch3: svg(ln(8, 22, 28, 22) + ln(28, 22, 44, 8) + ln(28, 22, 48, 22) + ln(28, 22, 44, 36) + cb(28, 22) + wh(44, 8) + wh(49, 22) + wh(44, 36)), cc: svg(ln(16, 18, 48, 18) + ln(16, 26, 48, 26) + ball(14, 22, 9, '#24272d') + ball(50, 22, 9, '#24272d')),
  je: jarI('#f4fbfa', '#7a5ca8'), ja: jarI('#d5edf3', '#7a5ca8')
};
const opt = (k, ic, en, vi) => PH.optHTML(k, ICON[ic], en, vi);

let predict = null; const PRED = { more: 'Nhiều carbon hơn', other: 'Nhóm nguyên tử khác', water: 'Nhiều nước hơn' };
function sStart() { scr({ home: true, sc: 'home', c: 0 }); predict = null; C.home(); $('#b-start').focus({ preventScroll: true }); }
$('#b-start').onclick = () => sIntro(0);
/* mở đầu ba cảnh, bỏ qua được */
const MO = [['banana', 'mo1'], ['vinegar', 'mo2'], ['mol', 'mo3']];
function sIntro(k) {
  const [sc, key] = MO[k]; scr({ sc, c: k === 2 ? 3 : 0 }); const L = BIG[key];
  step('<div class="hd"><p class="t3">Mở đầu ' + (k + 1) + '/3</p>' + dots(3, k) + '</div><h2 class="t1 big" lang="en">' + L[0] + '</h2><p class="t2">' + L[1] + '</p>' + (k === 1 ? '<p class="t3 ipa">' + L[2] + '</p>' : '') + '<div class="row">' + B('Tiếp', 'data-go data-focus', MAIN) + (k < 2 ? B('Bỏ qua mở đầu', 'data-skip', 'b3 b3--ghost') : '') + '</div>', 'scene');
  say(['e_' + key, 'v_' + key]);
  panel.querySelector('[data-go]').onclick = () => (k < 2 ? sIntro(k + 1) : sPredict()); if (k < 2) panel.querySelector('[data-skip]').onclick = sPredict;
}
function sPredict() {
  scr({ sc: 'vinegar', c: 0 });
  step('<p class="t3">Dự đoán · Predict</p><h2 class="t1" lang="en">What makes vinegar sour?</h2><p class="t2">Giấm và cồn đều có chất gồm 2 carbon. Vì sao chỉ giấm chua?</p><div class="opts opts--3">' +
    opt('more', 'more', 'More carbon', PRED.more) + opt('other', 'other', 'A different group', PRED.other) + opt('water', 'water', 'More water', PRED.water) + '</div><p class="t3 note" aria-live="polite"></p><div class="row" hidden>' + B('Tiếp', 'data-go', MAIN) + '</div>', 'predict');
  say(['e_dudoan', 'v_dudoan']);
  panel.querySelectorAll('.opt').forEach((b) => (b.onclick = () => { PH.pick(panel, b); predict = b.dataset.a; panel.querySelector('.note').textContent = 'Em đã chọn. Mình cùng quan sát để kiểm tra nhé.'; panel.querySelector('.row').hidden = false; }));
  panel.querySelector('[data-go]').onclick = () => sObs(0);
}

/* ---------- Quan sát năm mức ---------- */
const OBS = [
  { en: 'Ethylene', c: 0, q: [{ vi: 'Giữa hai carbon có mấy liên kết?', o: [['1', 'b1', 'One', 'Một'], ['2', 'b2', 'Two', 'Hai'], ['3', 'b3', 'Three', 'Ba']], ok: '2', h: 1, hl: 'cc', r: ['Two bonds join the carbon atoms.', 'Hai thanh nối: đó là liên kết đôi C=C.'] }] },
  { en: 'Add water', c: 1, q: [{ vi: 'Nhóm nào vừa xuất hiện?', o: [['cooh', 'cooh', 'Carboxyl', '–COOH'], ['oh', 'oh', 'Hydroxyl', '–OH'], ['ch3', 'ch3', 'Methyl', '–CH₃']], ok: 'oh', h: 2, hl: 'oh', r: ['The new group is a hydroxyl group.', 'Một O và một H của nước tạo thành nhóm –OH.'] },
    { vi: 'Liên kết đôi còn không?', o: [['yes', 'b2', 'Still there', 'Vẫn còn'], ['no', 'b1', 'Gone', 'Hết rồi']], ok: 'no', h: 3, hl: 'oh', r: ['One bond broke. One bond is left.', 'Liên kết kém bền bị phá vỡ, chỉ còn một liên kết.'] }] },
  { en: 'Add oxygen', c: 2, q: [{ vi: 'Cuối phân tử giờ là nhóm nào?', o: [['oh', 'oh', 'Hydroxyl', '–OH'], ['cc', 'cc', 'Double bond', 'C=C'], ['cooh', 'cooh', 'Carboxyl', '–COOH']], ok: 'cooh', h: 4, hl: 'cooh', r: ['The end is now a carboxyl group.', 'Nhóm –COOH có hai nguyên tử oxygen.'] }] },
  { en: 'Three molecules', c: 3, ext: true, q: [{ vi: 'Cả ba giống nhau ở điểm nào?', o: [['two', 'two', 'Two carbons', 'Đều có 2 carbon'], ['oxy', 'oxy', 'Oxygen', 'Đều có oxygen'], ['oh', 'oh', 'Hydroxyl', 'Đều có –OH']], ok: 'two', h: 5, hl: 'all', r: ['Each molecule has two carbon atoms.', 'Mỗi phân tử có đúng hai quả cầu đen.'] }] },
  { en: 'Litmus test', c: 4, ext: true, q: [{ vi: 'Chất nào làm quỳ tím hoá đỏ?', o: [['e', 'je', 'Ethylene', 'Lọ thứ nhất'], ['a', 'ja', 'Ethylic alcohol', 'Lọ thứ hai'], ['c', 'ja', 'Acetic acid', 'Lọ thứ ba']], ok: 'c', h: 6, hl: 'all', r: ['The carboxyl group makes it an acid.', 'Nhóm –COOH gây nên tính acid.'] }] }
];
const HINT = { 1: 'Em đếm số thanh nối giữa hai quả cầu đen.', 2: 'Em đếm số quả cầu đỏ vừa thêm vào.', 3: 'Em đếm lại số thanh nối giữa hai carbon.', 4: 'Em đếm số quả cầu đỏ ở cuối phân tử.', 5: 'Ethylene không có quả cầu đỏ nào.', 6: 'Em nhìn lọ nào có giấy màu đỏ.' };
const PV = { p_excellent: 'v_excellent', p_welldone: 'v_welldone', p_greatjob: 'v_greatjob' };
let rN = 0; OBS.forEach((o) => o.q.forEach((q) => (q.rk = 'r_' + ++rN)));
async function sObs(k, n = 0) {
  const O = OBS[k], Q = O.q[n]; scr({ sc: 'mol' }); const my = tok; tapOn = true; if (n > 0) ST.hl = [O.q[n - 1].hl];
  step('<div class="hd"><p class="t3">Quan sát · Observe ' + (k + 1) + '/5' + (O.ext ? ' <span class="ext" title="Ngoài SGK, không đưa vào bài kiểm tra">Mở rộng</span>' : '') + '</p>' + dots(5, k) + '</div><h2 class="t1" lang="en">' + O.en + '</h2><p class="t2">' + Q.vi + '</p><div class="opts opts--' + Q.o.length + '">' + Q.o.map((x) => opt(...x)).join('') + '</div><div class="fb" aria-live="polite" hidden></div><div class="row" hidden>' + B('Tiếp', 'data-go', MAIN) + '</div>', 'obs');
  const opts = panel.querySelector('.opts');
  PH.answer({ root: panel, fb: panel.querySelector('.fb'), right: Q.ok, reason: [...Q.r, Q.rk], praiseVi: PV, again: ['Chưa đúng rồi, em nhìn lại mô hình nhé.', 'v_sai'], hint: () => ['', HINT[Q.h], 'h_' + Q.h],
    onRight: () => { ST.hl = Q.hl === 'all' ? ['cc', 'oh', 'cooh'] : [Q.hl]; showNext(() => (n + 1 < O.q.length ? sObs(k, n + 1) : k < 4 ? sObs(k + 1) : sSum())); } });
  if (n === 0) {
    opts.classList.add('lock'); opts.querySelectorAll('.opt').forEach((b) => (b.disabled = true)); say(['l_' + (k + 1), 'v_qs' + (k + 1)]);
    if (ST.c > O.c || ST.c < O.c - 1) ST.c = Math.max(0, O.c - 1);
    await goTo(O.c, 0.85); if (my !== tok) return;
    opts.classList.remove('lock'); opts.querySelectorAll('.opt').forEach((b) => (b.disabled = false));
  }
}
function sSum() {
  scr({ sc: 'mol', c: 4 }); ST.hl = ['cc', 'oh', 'cooh'];
  const card = (g, en, vi, hot) => '<div class="card' + (hot ? ' hot' : '') + '">' + G(g) + '<span class="t1" lang="en">' + en + '</span><span class="t2">' + vi + '</span></div>';
  step('<p class="t3">Tổng kết · Summary</p><div class="sum">' + card('C=C', 'Ethylene', 'Liên kết đôi, dễ cộng nước') + card('–OH', 'Ethylic alcohol', 'Quỳ tím không đổi màu') + card('–COOH', 'Acetic acid', 'Quỳ tím hoá đỏ, vị chua', true) + '</div><p class="t3 pred">Em đã đoán: ' + (PRED[predict] || '—') + '. ' + (predict === 'other' ? 'Đúng như mô hình cho thấy.' : 'Mô hình cho thấy: khác nhau ở nhóm nguyên tử.') + '</p><div class="row">' + B('Tiếp', 'data-go data-focus', MAIN) + '</div>', 'summary');
  say('v_tongket'); panel.querySelector('[data-go]').onclick = sExplain;
}
/* ---------- Giải thích: ghép câu ---------- */
const CHIPS = ['These three substances', 'each have two carbon atoms.', 'Their molecular structures', 'are different,', 'so they behave differently.'];
function sExplain() {
  scr({ sc: 'mol', c: 3 }); let got = 0;
  step('<p class="t3">Giải thích · Explain</p><p class="t2">Chạm các cụm từ theo đúng thứ tự.</p><div class="built t1" lang="en" aria-live="polite"></div><div class="chips">' + [3, 1, 4, 0, 2].map((i) => '<button type="button" class="chip" data-i="' + i + '" lang="en">' + CHIPS[i] + '</button>').join('') + '</div><p class="t3 hint" aria-live="polite">Câu bắt đầu bằng “These…”.</p>', 'explain');
  say('v_giaithich');
  panel.querySelectorAll('.chip').forEach((b) => (b.onclick = () => {
    if (+b.dataset.i === got) { got++; b.remove(); SFX.pick(); panel.querySelector('.built').textContent = CHIPS.slice(0, got).join(' '); panel.querySelector('.hint').textContent = ''; if (got === 5) sSentence(); }
    else { SFX.bad(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); panel.querySelector('.hint').textContent = 'Chưa đúng chỗ. ' + (got % 2 === 0 && got < 4 ? 'Em tìm cụm nói về sự vật nào.' : 'Em tìm cụm nói tiếp ý đang ghép.'); }
  }));
}
function sSentence() {
  scr({ sc: 'mol', c: 3 }); SFX.good(); ST.hl = ['cc', 'oh', 'cooh'];
  step('<img class="fish" src="../../img/hinh/chuc-mung.webp" alt="Cá heo EduVerse chúc mừng"><p class="t1 sent" lang="en">' + CHIPS.join(' ') + '</p><p class="t2">Ba chất này đều có hai nguyên tử carbon. Cấu tạo phân tử khác nhau, nên tính chất khác nhau.</p><div class="row">' + B('Nghe lại', 'data-again') + B('Khám phá', 'data-go data-focus', MAIN) + '</div>', 'done');
  say(['p_excellent', 'e_cau', 'v_ketluan']); panel.querySelector('[data-again]').onclick = () => say('e_cau'); panel.querySelector('[data-go]').onclick = sExplore;
}
/* ---------- Khám phá ---------- */
const slider = $('#lv'); let playing = false;
function sExplore() {
  scr({ sc: 'mol', c: 0, kp: true }); tapOn = true; sliderOn = true; ST.hl = ['cc', 'oh', 'cooh'];
  step('<p class="t3">Khám phá · Explore</p><h2 class="t1" lang="en">Try it yourself</h2><div class="tools">' + B('Thêm nước', 'data-t="w"') + B('Thêm oxygen', 'data-t="o"') + B('Thử quỳ tím', 'data-t="l"') + B('Mô hình đặc', 'data-t="solid"') + B('Tên bộ phận', 'data-t="lab" aria-pressed="false"') + B('Xem từ đầu', 'data-t="play"') + '</div><div class="row">' + B('Xong', 'data-go', MAIN) + '</div>', 'explore');
  say('v_khampha'); const T = (k) => panel.querySelector('[data-t="' + k + '"]');
  const run = (from, to, key) => async () => { stopPlay(); cancelAll(); stopAudio(); tap = null; if (host.clientWidth < 600) showLab = false; sync(); const my = tok; if (ST.c > from + 0.02 || ST.c < from - 1) ST.c = from; await goTo(to, 1.15); if (my === tok) say(key); };
  T('w').onclick = run(0, 1, 'n_ethanol'); T('o').onclick = run(1, 2, 'n_acetic'); T('l').onclick = run(3, 4, 'l_5');
  T('solid').onclick = () => { ST.solidT = ST.solidT ? 0 : 1; sync(); };
  T('lab').onclick = () => { stopPlay(); showLab = !showLab; tap = null; sync(); if (showLab) readLabels(); else { cancelAll(); stopAudio(); } };
  T('play').onclick = () => (playing ? stopPlay() : playAll()); panel.querySelector('[data-go]').onclick = sDone; sync();
}
function sync() { const T = (k) => panel.querySelector('[data-t="' + k + '"]'); if (!T('w')) return; T('solid').textContent = ST.solidT ? 'Mô hình rỗng' : 'Mô hình đặc'; T('lab').setAttribute('aria-pressed', String(showLab)); T('play').textContent = playing ? 'Dừng lại' : 'Xem từ đầu'; T('play').classList.toggle('is-on', playing); }
/* tên bộ phận: khung rộng thì hiện hết và đọc lần lượt; khung nhỏ thì hiện từng tên một cho khỏi chồng lên mô hình */
async function readLabels() {
  const l = anchorList(); if (host.clientWidth >= 600 && host.clientHeight >= 300) return say(l.map((x) => 'b_' + x[0]));
  cancelAll(); const my = tok; for (const [part, p] of l) { tap = { part, p, c: ST.c, t: performance.now() }; const ok = await say('b_' + part); if (my !== tok || !ok || !showLab) return; await new Promise((r) => setTimeout(r, 700)); if (my !== tok || !showLab) return; }
  showLab = false; tap = null; sync();
}
const LEV = ['l_1', 'n_ethanol', 'n_acetic', 'l_4', 'l_5'];
async function playAll() {
  cancelAll(); stopAudio(); tap = null; showLab = false; playing = true; sync(); const my = tok; ST.c = 0;
  for (let i = 0; i <= 4; i++) { bigName(null); if (i) { await goTo(i, 1.1); if (my !== tok) return; } bigName(i); await say(LEV[i]); if (my !== tok) return; await new Promise((r) => setTimeout(r, UI.reduced ? 900 : 1100)); if (my !== tok) return; }
  bigName(null); playing = false; sync();
}
function stopPlay() { if (!playing) return; playing = false; cancelAll(); stopAudio(); bigName(null); sync(); }
slider.addEventListener('input', () => { stopPlay(); cancelAll(); tap = null; if (showLab && host.clientWidth < 600) { showLab = false; sync(); } ST.c = +slider.value; });
slider.addEventListener('change', () => { const r = Math.round(ST.c); if (Math.abs(ST.c - r) < 0.13) { ST.c = r; slider.value = r; say(LEV[r]); } });
setInterval(() => { if (sliderOn && (tw || document.activeElement !== slider)) slider.value = ST.c.toFixed(2); slider.setAttribute('aria-valuetext', BIG[Math.round(ST.c)][0]); }, 120);
function sDone() {
  scr({ sc: 'home', c: 0 });
  step('<img class="fish" src="../../img/hinh/chuc-mung.webp" alt="Cá heo EduVerse chúc mừng"><h2 class="t1" lang="en">Well done!</h2><p class="t2">Em đã hoàn thành bài học</p><div class="row">' + B('Học lại', 'data-again') + B('Khám phá tiếp', 'data-more', MAIN) + '</div>', 'done');
  say(['p_welldone', 'v_welldone']); panel.querySelector('[data-again]').onclick = sStart; panel.querySelector('[data-more]').onclick = sExplore;
}
/* ---------- nút chung ---------- */
$('#b-view').onclick = () => C.home();
$('#b-mute').onclick = (e) => { UI.muted = !UI.muted; PH.setMuted(UI.muted); const b = e.currentTarget; b.setAttribute('aria-pressed', String(UI.muted)); b.textContent = UI.muted ? '🔇' : '🔊'; b.setAttribute('aria-label', UI.muted ? 'Bật tiếng' : 'Tắt tiếng'); };
$('#b-cc').onclick = (e) => { UI.subs = !UI.subs; PH.setSubs(UI.subs); e.currentTarget.setAttribute('aria-pressed', String(UI.subs)); };
$('#b-info').onclick = () => $('#info').showModal();
$('#info').addEventListener('click', (e) => { if (e.target.matches('[data-close]') || e.target === $('#info')) $('#info').close(); });
$('#rm').checked = UI.reduced; document.documentElement.classList.toggle('rm', UI.reduced);
$('#rm').onchange = (e) => { UI.reduced = e.target.checked; C.setReduced(UI.reduced); document.documentElement.classList.toggle('rm', UI.reduced); };
window.__lesson = { sStart, sIntro, sPredict, sObs, sSum, sExplain, sSentence, sExplore, sDone, get playing() { return playing; }, get moving() { return !!tw; }, set tapOn(v) { tapOn = v; } };
sStart(); requestAnimationFrame(loop);

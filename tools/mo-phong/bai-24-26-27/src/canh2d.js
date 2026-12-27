/* Bản 2D cho máy không chạy được 3D: cùng vị trí nguyên tử (phantu.js), cùng nhãn, cùng câu hỏi. Vẽ bằng canvas thường. */
import * as K from './phantu.js';
const COL = { C: ['#24272d', '#5a616c'], H: ['#dfe5ea', '#ffffff'], O: ['#b9141b', '#f2575c'] }, BALL = { C: 0.42, H: 0.27, O: 0.4 }, VDW = { C: 1.32, H: 0.9, O: 1.18 };
export function taoCanh2D(host) {
  const cv = document.createElement('canvas'); cv.style.touchAction = 'auto'; host.appendChild(cv); const g = cv.getContext('2d'); let W = 1, H = 1, S = 40, ox = 0, oy = 0, cur = null, pad = 0;
  const xy = (p) => [W / 2 + (p[0] - ox + p[2] * 0.16) * S, H / 2 - (p[1] - oy + p[2] * 0.22) * S];
  function resize() { W = host.clientWidth; H = host.clientHeight; const r = Math.min(2, window.devicePixelRatio || 1); cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); }
  new ResizeObserver(resize).observe(host); resize();
  function lo(x, y, w, h, fill) { g.lineWidth = 3; g.strokeStyle = '#8fb3b8'; if (fill) { g.fillStyle = fill; g.fillRect(x - w / 2 + 3, y - h * 0.55, w - 6, h * 0.55 - 3); } g.strokeRect(x - w / 2, y - h, w, h); }
  const api = {
    kind: '2d', quality: 0, setQuality() {}, setReduced() {}, home() {}, setPad(v) { pad = v; }, renderer: { domElement: cv },
    frame({ sc, c, solid, hl }) {
      g.fillStyle = '#cfe8cf'; g.fillRect(0, 0, W, H);
      if (sc !== 'mol') {
        const u = Math.min(W / 11, H / 7.6), y = H * 0.82; g.fillStyle = '#b98252'; g.fillRect(0, y, W, H - y);
        g.lineCap = 'round'; for (let i = -2; i <= 2; i++) { g.strokeStyle = i % 2 ? '#f7c821' : '#eab913'; g.lineWidth = u * 0.85; g.beginPath(); g.moveTo(W / 2 - 2.4 * u, y - 3.3 * u); g.quadraticCurveTo(W / 2 + (-2.4 + i * 1.3) * u, y - 2.9 * u, W / 2 + (-2.4 + i * 0.95) * u, y - 0.5 * u); g.stroke(); }
        lo(W / 2 + 2.8 * u, y, 2.6 * u, 3.6 * u, '#e2a94a'); g.fillStyle = '#6b3f14'; g.font = '800 ' + Math.round(u * 0.42) + 'px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('Giấm chuối', W / 2 + 2.8 * u, y - 0.8 * u); return;
      }
      const V = K.view(c), A = K.atoms(c), B = K.bonds(c); cur = { S: A, B, c }; S = Math.min(W / 2 / V[2], (H - pad) / 2 / V[3]) * 0.94; ox = V[0]; oy = V[1] - pad / 2 / S; const k = A.scale * S;
      const j = K.jars(c); if (j > 0) { const y0 = -4.5 - (1 - j) * 11; K.CHAT.forEach((ch, n) => { const [x, y] = xy([K.slotX(n), y0, 0]); lo(x, y, 2.9 * S, 3.7 * S, ch.khi ? null : '#d5edf3'); if (c > 3.42) { const m = K.red(n, c), f = (a, b) => Math.round(a + (b - a) * m); g.fillStyle = `rgb(${f(122, 224)},${f(92, 43)},${f(168, 47)})`; g.fillRect(x - 0.31 * S, y - (3.5 + (1 - K.dip(c)) * 5.2) * S, 0.62 * S, 3.1 * S); } }); }
      const sets = hl.map((h) => new Set(K.group(h, c))), inG = (i) => sets.some((s) => s.has(i)), on = B.filter((b) => b[2] > 0.01 && A.s[b[0]] && A.s[b[1]]);
      const line = (b, w, col) => { const [x1, y1] = xy(A.P[b[0]]), [x2, y2] = xy(A.P[b[1]]), L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, d = 0.17 * k * b[3]; g.strokeStyle = col; g.lineCap = 'butt'; for (const s of b[3] > 0.01 ? [1, -1] : [0]) { g.lineWidth = w; g.beginPath(); g.moveTo(x1 + nx * d * s, y1 + ny * d * s); g.lineTo(x2 + nx * d * s, y2 + ny * d * s); g.stroke(); } };
      on.forEach((b) => { if (sets.some((s) => s.has(b[0]) && s.has(b[1]))) line(b, 0.42 * k, '#ffb700'); });
      const R = (i) => (BALL[K.EL[i]] + (VDW[K.EL[i]] - BALL[K.EL[i]]) * solid) * k, ids = [...Array(K.N).keys()].filter((i) => A.s[i] > 0).sort((a, b) => A.P[a][2] - A.P[b][2]);
      ids.forEach((i) => { if (inG(i)) { const [x, y] = xy(A.P[i]); g.fillStyle = '#ffb700'; g.beginPath(); g.arc(x, y, R(i) + 0.12 * k, 0, 7); g.fill(); } });
      on.forEach((b) => line(b, 0.2 * k * b[2], '#8c96a3'));
      ids.forEach((i) => { const [x, y] = xy(A.P[i]), r = R(i), q = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); q.addColorStop(0, COL[K.EL[i]][1]); q.addColorStop(1, COL[K.EL[i]][0]); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    },
    pos(list) { const o = [0, 0, 0]; if (cur) list.forEach((i) => cur.S.P[i].forEach((v, n) => (o[n] += v / list.length))); return o; }, paperPos: (k) => [K.slotX(k), -1.5, 0], jarTop: () => -4.5,
    project(p) { const [x, y] = xy(p); return { x, y }; },
    hit(x, y) { if (!cur) return null; const r = cv.getBoundingClientRect(); x -= r.left; y -= r.top; let best = null, bd = 1e9; for (let i = 0; i < K.N; i++) if (cur.S.s[i]) { const [a, b] = xy(cur.S.P[i]), d = Math.hypot(a - x, b - y); if (d < bd) { bd = d; best = i; } } if (best !== null && bd < 0.6 * S) return { part: K.partOfAtom(best, cur.c), p: cur.S.P[best] };
      if (cur.c > 3.8) for (let k = 0; k < 3; k++) { const [a, b] = xy([K.slotX(k), -2.3, 0]); if (Math.abs(a - x) < S * 0.6 && Math.abs(b - y) < 1.8 * S) return { part: 'litmus', p: [K.slotX(k), -1.5, 0] }; } return null; }
  };
  return api;
}

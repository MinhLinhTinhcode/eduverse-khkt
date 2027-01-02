/* ==========================================================================
   BA THÍ NGHIỆM ÁNH SÁNG trên khung từng bước (js/khung-tn.js)
   olab-halfdisk  Khúc xạ qua khối thuỷ tinh      KHTN 9, Bài 5, Thí nghiệm 2, Bảng 5.1
   olab-tir       Phản xạ toàn phần                KHTN 9, Bài 6, Hình 6.1, Bảng 6.1
   olens-object   Dựng ảnh qua thấu kính           KHTN 9, Bài 8, Bảng 8.1, 8.2
   Số đo lấy từ OpticsLab.engine (refract, criticalAngle, fresnel, thinLens), không viết lại công thức.
   Giả thiết: thuỷ tinh chiết suất 1,5; thấu kính mỏng, |f| = 10 cm [CẦN GIÁO VIÊN DUYỆT], vật cao 3 cm.
   Câu dự đoán, nhận xét là bản nháp, chờ nhóm và giáo viên chọn.
   ========================================================================== */
(function () {
  'use strict';
  const K = window.KhungTN, E = window.OpticsLab && window.OpticsLab.engine; if (!K || !E || !E.thinLens) return;
  const N = 1.5, DG = Math.PI / 180, kep = (v, a, b) => Math.max(a, Math.min(b, v)), f1 = (v) => +v.toFixed(1), chu2 = (v) => v.toFixed(2).replace('.', ',');

  /* ---------- Hàm thuần ---------- */
  /* Góc tới i (độ) từ không khí vào thuỷ tinh (ra = false) hoặc từ thuỷ tinh ra không khí (ra = true) → góc khúc xạ r (null: không còn tia khúc xạ), phần ánh sáng phản xạ R */
  function khucXa(i, ra) { const a = ra ? N : 1, b = ra ? 1 : N, x = E.refract(a, b, i); return { r: x.tir ? null : x.r, R: x.tir ? 1 : E.fresnel(a, b, i).R }; }
  const GOC = [20, 40, 60, 80], GH = Math.ceil(E.criticalAngle(N, 1));                        /* vạch nguyên đầu tiên mà tia khúc xạ đã mất: 42° */
  /* Chấm góc em đọc: '' là đúng */
  function chamGoc(v, dung, i, sai) {
    if (Math.abs(v - dung) <= 1) return '';
    if (Math.abs(v - (90 - dung)) <= 1.5) return 'Em đang đo từ mặt kính. Hãy đọc từ pháp tuyến, vạch 0°.';
    if (i !== null && Math.abs(v - i) <= 1) return 'Đó là góc tới. Em nhìn tia ở trong thuỷ tinh.';
    const m = Math.floor(dung / 10) * 10; return sai < 2 ? 'Mỗi vạch nhỏ là 1°. Em đếm từ số ghi gần nhất.' : 'Tia nằm sau số ' + m + ', khoảng vạch nhỏ thứ ' + Math.round(dung - m) + '.';
  }
  /* Thấu kính tiêu cự f, vật cách d, màn cách s (cm) → ảnh và độ nhoè trên màn (0 là nét) */
  function anh(f, d, s) { const r = E.thinLens({ f: f, d: d, h: 3 }); return { that: !!r.real && !r.inf, dp: r.inf ? null : r.dp, k: r.inf ? null : r.k, nhoe: r.inf ? 1 : Math.abs(1 - s / r.dp), co: s / d }; }
  const DO = [{ d: 30, f: 10 }, { d: 20, f: 10 }, { d: 15, f: 10 }, { d: 5, f: 10 }, { d: 20, f: -10 }];

  /* ---------- Phần vẽ chung ---------- */
  const NG = (id, n) => 'url(#' + id + '-' + n + ')', lg = (id, n, ds, x) => '<linearGradient id="' + id + '-' + n + '" ' + (x || 'x2="0" y2="1"') + '>' + ds.map((d) => '<stop offset="' + d[0] + '" stop-color="' + d[1] + '"' + (d[2] === undefined ? '' : ' stop-opacity="' + d[2] + '"') + '/>').join('') + '</linearGradient>';
  const go = (id, B, H) => { let s = ''; for (let i = 0; i < 34; i++) { const y = (i + 0.5) * H / 34, k = 6 * Math.sin(i * 2.1); s += '<path d="M0 ' + y.toFixed(1) + 'C' + [B * 0.3, y + k, B * 0.6, y - k, B, y + k / 2].map((z) => +z.toFixed(1)).join(' ') + '" stroke="#8a5a26" stroke-opacity="' + (0.05 + 0.07 * (i % 3)).toFixed(2) + '" stroke-width="' + (1 + i % 4) + '"/>'; } return '<rect width="' + B + '" height="' + H + '" fill="' + NG(id, 'go') + '"/><g fill="none">' + s + '</g>'; };
  /* Kéo một vật trong SVG: di(x, y) khi đang kéo (toạ độ viewBox), xong() khi thả; phím mũi tên gọi phim(±1) */
  function keo(svg, g, di, xong, phim) {
    const toa = (e) => { const p = svg.getBoundingClientRect(), v = svg.viewBox.baseVal; return [(e.clientX - p.left) * v.width / p.width, (e.clientY - p.top) * v.height / p.height]; }; let cam = false, lech = [0, 0];
    g.addEventListener('pointerdown', (e) => { cam = true; try { g.setPointerCapture(e.pointerId); } catch (x) { /* chuột giả trong kiểm thử */ } lech = di(toa(e), null) || [0, 0]; e.preventDefault(); g.focus({ preventScroll: true }); });
    g.addEventListener('pointermove', (e) => { if (cam) { const t = toa(e); di([t[0] - lech[0], t[1] - lech[1]], true); } });
    for (const k of ['pointerup', 'pointercancel']) g.addEventListener(k, () => { if (cam) { cam = false; xong(); } });
    g.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); phim(d); } });
  }
  /* Vẽ lại khi đổi giữa màn rộng và màn hẹp */
  function khoCanh(vung, veKho, song) {
    let rong = null; const doCo = () => { const w = vung.clientWidth; if (!w) return; const r = w >= 560; if (r !== rong) { rong = r; veKho(r); song(); } }, ro = window.ResizeObserver ? new window.ResizeObserver(doCo) : null; if (ro) ro.observe(vung);
    return { ve: () => { if (rong === null) rong = (vung.clientWidth || 600) >= 560; veKho(rong); song(); }, huy: () => { if (ro) ro.disconnect(); } };
  }

  /* ---------- Cảnh 1, 2: vòng chia độ và bản bán trụ. ra = true: đèn ở phía thuỷ tinh ---------- */
  const taoDia = (ra) => function (vung, api) {
    const id = api.id, may = () => api.may(); let o = null, viec = '';
    const P = (tren, ben, a, r) => [f1(o.x + ben * r * Math.sin(a * DG)), f1(o.y - tren * r * Math.cos(a * DG))], en = (v, e) => v + (api.en() ? ' <tspan font-weight="600" font-size="15">' + e + '</tspan>' : '');
    function veKho(w) {
      o = w ? { B: 920, H: 520, x: 460, y: 262, R: 196 } : { B: 480, H: 484, x: 240, y: 242, R: 178 }; const R = o.R, g = R * 0.64; let v = '';
      for (const t of [1, -1]) for (const b of [1, -1]) for (let a = 0; a <= 90; a++) { if ((a === 0 && b < 0) || (a === 90 && t < 0)) continue; const to = a % 10 === 0, p = P(t, b, a, R - 4), q = P(t, b, a, R - (to ? 20 : a % 5 ? 11 : 16)); v += '<path d="M' + p + 'L' + q + '" stroke="#1b2733" stroke-width="' + (to ? 2 : 1) + '"/>'; if (to && (!w || a % 10 === 0)) { const c = P(t, b, a, R - 33); v += '<text x="' + c[0] + '" y="' + (c[1] + 6) + '" text-anchor="middle" font-size="' + (w ? 15 : 17) + '" class="tq-so">' + a + '</text>'; } }
      const tia = (c) => '<path class="tq-tia ' + c + '" fill="none" stroke="#e5322d" stroke-width="7" stroke-linecap="round"/><path class="tq-loi ' + c + '" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"/>';
      vung.innerHTML = '<svg viewBox="0 0 ' + o.B + ' ' + o.H + '" role="group" aria-label="Vòng chia độ và bản bán trụ thuỷ tinh"><defs>' + lg(id, 'go', [[0, '#f3d7a8'], [1, '#d3a368']], 'x2="1" y2="1"') + lg(id, 'dia', [[0, '#ffffff'], [1, '#eef3f6']]) + lg(id, 'tt', [[0, '#9fdcf2', 0.72], [0.5, '#c9eefb', 0.5], [1, '#6fbfe0', 0.75]]) + lg(id, 'den', [[0, '#52606c'], [0.3, '#2b353f'], [1, '#161c22']]) + lg(id, 'thau', [[0, '#fff0b8'], [0.5, '#dba83c'], [1, '#94681a']]) + '</defs>' + go(id, o.B, o.H) +
        '<circle cx="' + (o.x + 5) + '" cy="' + (o.y + 9) + '" r="' + (R + 5) + '" fill="#0003"/><circle cx="' + o.x + '" cy="' + o.y + '" r="' + (R + 4) + '" fill="' + NG(id, 'dia') + '" stroke="#7d8c98" stroke-width="2"/>' + v +
        '<path d="M' + P(1, 1, 0, R - 48) + 'L' + P(-1, 1, 0, R - 48) + '" stroke="#37506a" stroke-width="2" stroke-dasharray="8 6"/><path d="M' + P(1, -1, 90, g) + 'A' + g + ' ' + g + ' 0 0 0 ' + P(1, 1, 90, g) + 'Z" fill="' + NG(id, 'tt') + '" stroke="#4ea6c9" stroke-width="2.5"/><path d="M' + P(-1, -1, 62, g - 9) + 'A' + (g - 9) + ' ' + (g - 9) + ' 0 0 0 ' + P(-1, -1, 22, g - 9) + '" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>' +
        tia('px') + tia('kx') + tia('t') + '<circle cx="' + o.x + '" cy="' + o.y + '" r="5" fill="#0f2d4a"/>' +
        '<g class="tq-nhan"><text class="n-px" text-anchor="middle" font-size="17">' + en('tia phản xạ', 'reflected') + '</text><text class="n-kx" text-anchor="middle" font-size="17">' + en('tia khúc xạ', 'refracted') + '</text></g>' +
        (w ? '<text x="' + (o.x + R + 24) + '" y="' + (o.y - 22) + '" font-size="20">' + en('Không khí', 'Air') + '</text><text x="' + (o.x + R + 24) + '" y="' + (o.y + 40) + '" font-size="20">' + en('Thuỷ tinh', 'Glass') + '</text><path d="M' + (o.x + R + 16) + ' ' + o.y + 'h150" stroke="#6b4a22" stroke-width="2" stroke-dasharray="6 6"/>' : '') +
        '<g class="kt-chayy tq-den" data-den role="slider" tabindex="0" aria-label="Đèn: góc tới" aria-valuemin="0" aria-valuemax="85"><rect x="-40" y="' + -(R + 62) + '" width="80" height="78" fill="transparent"/><rect class="kt-vien" x="-29" y="' + -(R + 60) + '" width="58" height="62" rx="14"/><rect x="-20" y="' + -(R + 54) + '" width="44" height="52" rx="8" fill="#0004"/><rect x="-22" y="' + -(R + 56) + '" width="44" height="42" rx="8" fill="' + NG(id, 'den') + '"/><rect x="-9" y="' + -(R + 15) + '" width="18" height="13" rx="3" fill="' + NG(id, 'thau') + '" stroke="#7b5613"/><path d="M-12 ' + -(R + 46) + 'h24M-12 ' + -(R + 39) + 'h24" stroke="#fff" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/></g></svg>';
      const svg = vung.firstChild, den = svg.querySelector('[data-den]');
      keo(svg, den, (p, dang) => { if (!dang) { const q = P(ra ? -1 : 1, -1, may().i, R + 30); return [p[0] - q[0], p[1] - q[1]]; } const a = Math.atan2(o.x - p[0], (ra ? 1 : -1) * (p[1] - o.y)) / DG; may().i = Math.round(kep(a, 0, 85)); song(); },
        () => { const c = may().can(api.lan()); if (c !== null && Math.abs(may().i - c) <= 2) may().i = c; api.doi(); }, (d) => { may().i = kep(may().i + d, 0, 85); api.doi(); });
    }
    function song() {
      const svg = vung.firstChild; if (!svg || !o) return; const i = may().i, m = khucXa(i, ra), t = ra ? -1 : 1, $ = (s) => svg.querySelectorAll(s), dat = (c, d, op) => $('.' + c).forEach((n) => { if (d) n.setAttribute('d', d); n.style.opacity = op; }), I = [o.x, o.y];
      dat('t', 'M' + P(t, -1, i, o.R + 2) + 'L' + I, 1); dat('px', 'M' + I + 'L' + P(t, 1, i, o.R - 3), (0.12 + 0.88 * Math.sqrt(m.R)).toFixed(3)); dat('kx', m.r === null ? 'M' + I + 'L' + I : 'M' + I + 'L' + P(-t, 1, m.r, o.R - 3), m.r === null ? 0 : Math.pow(1 - m.R, 2).toFixed(3));
      /* nhãn đặt cạnh tia, phía xa pháp tuyến; góc nhỏ thì hai nhãn không đè lên nhau vì nằm ở hai nửa vòng */
      const nh = (c, tren, a, hien) => { const e = svg.querySelector('.' + c), q = P(tren, 1, a, o.R * 0.36), xa = a > 55, x = q[0] + (xa ? 0 : 48 * Math.cos(a * DG) + 4), y = q[1] + (xa ? -tren * 26 : tren * 20 * Math.sin(a * DG)) + 6; e.setAttribute('x', f1(x)); e.setAttribute('y', f1(y)); e.style.opacity = hien ? 1 : 0; };
      nh('n-px', t, i, ra || m.R > 0.3); nh('n-kx', -t, m.r || 0, m.r !== null);
      const den = svg.querySelector('[data-den]'); den.setAttribute('transform', 'translate(' + I + ') rotate(' + (ra ? 180 + i : -i) + ')'); den.setAttribute('aria-valuenow', i); den.setAttribute('aria-valuetext', i + ' độ'); den.classList.toggle('sang', viec === 'den');
    }
    const C = khoCanh(vung, veKho, song);
    return { ve: C.ve, huy: C.huy, chinh: () => {}, capNhat: (v) => { viec = v; song(); } };
  };
  /* Phóng to chỗ tia cắt vòng chia độ, quanh số chia hết cho 10 gần nhất */
  function phongGoc(a, ten) {
    const c = kep(Math.round(a / 10) * 10, 10, 80), R = 420, V = (b, r) => { const t = (b - c) * DG; return [f1(r * Math.sin(t)), f1(R - r * Math.cos(t))]; }; let s = '';
    for (let b = c - 13; b <= c + 13; b++) { if (b < 0 || b > 90) continue; const to = b % 10 === 0, vua = b % 5 === 0, t = V(b, R - (to ? 32 : vua ? 26 : 18)); s += '<path d="M' + V(b, R) + 'L' + t + '" stroke="#1b2733" stroke-width="' + (to ? 2.6 : vua ? 2 : 1.3) + '"/>'; if (vua) { const q = V(b, R - 47); s += '<text x="' + q[0] + '" y="' + (q[1] + 6) + '" text-anchor="middle" class="m2">' + b + '</text>'; } }
    return '<svg class="kt-phong" viewBox="-94 -14 188 92" role="img" aria-label="' + ten + '"><path d="M' + V(c - 13, R) + 'A' + R + ' ' + R + ' 0 0 1 ' + V(c + 13, R) + '" fill="none" stroke="#1b2733" stroke-width="2"/>' + s + '<path d="M' + V(a, R + 12) + 'L' + V(a, R - 96) + '" stroke="#e5322d" stroke-width="3.4" stroke-opacity=".85"/></svg>';
  }
  const mayDia = (i, can) => ({ i: i, can: can });

  /* ---------- Bài 5: khúc xạ ---------- */
  const trucDt = (x0, y0, tx, ty) => '<path d="M' + x0 + ' 14V' + y0 + 'H318" class="truc"/><text x="' + (x0 + 8) + '" y="18">' + ty + '</text><text x="318" y="' + (y0 + 38) + '" text-anchor="end">' + tx + '</text>';
  const KX = {
    ten: ['Khúc xạ qua khối thuỷ tinh', 'Refraction through a glass block'], tenBang: 'Bảng 5.1', tenDoThi: 'Đồ thị góc khúc xạ theo góc tới', nhan: 'r', donVi: '°', muc: GOC, canh: taoDia(false),
    ghiChu: 'Theo KHTN 9, Bài 5, Thí nghiệm 2 và Bảng 5.1. Thuỷ tinh có chiết suất 1,5. Góc đo từ pháp tuyến (đường nét đứt). Tia phản xạ yếu nên vẽ mờ. Mô phỏng không thay thực hành thật; không chiếu đèn laser vào mắt.',
    may: () => mayDia(10, (r) => (r < 0 ? null : GOC[r])),
    duDoan: { q: ['Dự đoán: góc tới tăng thì góc khúc xạ thế nào?', 'Predict: if the angle of incidence grows, what happens to the angle of refraction?'], chon: [['Tăng', 'It grows'], ['Giảm', 'It shrinks'], ['Không đổi', 'No change']], dung: 0 },
    viec: (may, r) => (may.i !== GOC[r] ? { q: ['Kéo đèn tới góc tới ' + GOC[r] + '°.', 'Drag the lamp to an angle of incidence of ' + GOC[r] + '°.'], viec: 'den', nut: ['Đèn tới ' + GOC[r] + '°', 'Lamp to ' + GOC[r] + '°'], lam: () => { may.i = GOC[r]; } }
      : { san: true, q: ['Đọc góc khúc xạ r của tia trong thuỷ tinh.', 'Read the angle of refraction r of the ray in the glass.'], phong: phongGoc(khucXa(GOC[r], false).r, 'Vòng chia độ phóng to ở tia khúc xạ') }),
    cham: (v, may, r, sai) => chamGoc(v, khucXa(GOC[r], false).r, GOC[r], sai),
    nhanXet: [
      { q: ['Ánh sáng vào thuỷ tinh. So với góc tới, góc khúc xạ thế nào?', 'Light enters the glass. Compared with the angle of incidence, the angle of refraction is…'], chon: [['Nhỏ hơn', 'Smaller'], ['Lớn hơn', 'Larger'], ['Bằng nhau', 'Equal']], dung: 0, goiY: 'So hàng r với hàng i trong bảng.' },
      { q: ['Góc tới từ 40° lên 80° là gấp đôi. Góc khúc xạ có gấp đôi không?', 'The angle of incidence doubles from 40° to 80°. Does the angle of refraction double?'], chon: [['Không', 'No'], ['Có', 'Yes']], dung: 0, goiY: 'Xem cột 40° và cột 80° trong bảng.' },
      { q: ['Tỉ số sin i : sin r qua bốn lần đo thế nào?', 'What about the ratio sin i : sin r in the four measurements?'], chon: [['Gần như không đổi', 'Almost constant'], ['Tăng dần', 'It grows'], ['Giảm dần', 'It shrinks']], dung: 0, goiY: 'Nhìn hàng cuối của bảng: các số đều gần 1,5.' }],
    ketLuan: (so, dung) => ({ q: ['Tia khúc xạ ở bên kia pháp tuyến so với tia tới. Góc tới tăng thì góc khúc xạ tăng; tỉ số sin i : sin r không đổi.', 'The refracted ray lies on the other side of the normal. As i grows, r grows; the ratio sin i : sin r stays constant.'], goiY: 'Dự đoán lúc đầu của em ' + (dung ? 'đúng' : 'chưa đúng, nhưng thí nghiệm đã cho em câu trả lời') + '. Số em đọc có thể lệch 1° nên tỉ số dao động nhẹ.' }),
    them: [{ href: '#/thi-nghiem/olab-tir', chu: 'Làm tiếp: Phản xạ toàn phần' }],
    bang: (S) => [{ ten: 'i', o: GOC.map((g) => g + '°') }, { ten: 'r', doLai: true, o: S.so.map((v) => (v === null ? '' : K.so(v) + '°')) }, { ten: 'sin i\u00a0: sin\u00a0r', o: S.so.map((v, k) => (v === null ? '' : chu2(Math.sin(GOC[k] * DG) / Math.sin(v * DG)))) }],
    doThi: (S) => { const X = (i) => 44 + i * 2.95, Y = (r) => 184 - r * 3.3; let s = trucDt(44, 184, 'i (°)', 'r (°)'); [10, 20, 30, 40].forEach((r) => { s += '<path d="M44 ' + Y(r) + 'H306" class="luoi"/><text x="37" y="' + (Y(r) + 5) + '" text-anchor="end">' + r + '</text>'; }); [0, 20, 40, 60, 80].forEach((i) => { s += '<text x="' + X(i) + '" y="203" text-anchor="middle">' + i + '</text>'; });
      if (S.so.indexOf(null) < 0) { let d = ''; for (let i = 0; i <= 85; i += 5) d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(khucXa(i, false).r).toFixed(1); s += '<path d="' + d + '" class="thang" fill="none"/>'; } S.so.forEach((v, k) => { if (v !== null) s += '<circle cx="' + X(GOC[k]) + '" cy="' + Y(v) + '" r="6" class="diem"/>'; }); return s; }
  };

  /* ---------- Bài 6: phản xạ toàn phần ---------- */
  const TG = [20, 40, GH, 60], toiGoc = (may, g) => ({ q: ['Kéo đèn tới góc tới ' + g + '°.', 'Drag the lamp to an angle of incidence of ' + g + '°.'], viec: 'den', nut: ['Đèn tới ' + g + '°', 'Lamp to ' + g + '°'], lam: () => { may.i = g; } });
  const KHUC = ['Sáng rõ', 'Mờ hơn', 'Vừa mất', 'Không còn'], PHAN = ['Mờ', 'Sáng hơn', 'Rất sáng', 'Rất sáng'];
  const TP = {
    ten: ['Phản xạ toàn phần', 'Total internal reflection'], tenBang: 'Bảng 6.1', tenDoThi: 'Phần ánh sáng phản xạ ở bốn góc tới', nhan: 'i', donVi: '°', muc: TG, canh: taoDia(true), meo: 'Chạm một góc ở hàng i để làm lại lần đó.',
    ghiChu: 'Theo KHTN 9, Bài 6, Hình 6.1 và Bảng 6.1. Ánh sáng đi từ thuỷ tinh (chiết suất 1,5) ra không khí. Đèn quay từng 1°. Độ sáng trên hình vẽ rõ hơn thật để em dễ so. Mô phỏng không thay thực hành thật; không chiếu đèn laser vào mắt.',
    may: () => mayDia(10, (r) => (r === 2 || r < 0 ? null : TG[r])), giaTri: (may) => may.i,
    duDoan: { q: ['Dự đoán: tăng dần góc tới thì tia khúc xạ ra không khí thế nào?', 'Predict: as the angle of incidence grows, what happens to the ray refracted into the air?'], chon: [['Mờ dần rồi mất', 'It fades, then disappears'], ['Sáng dần lên', 'It gets brighter'], ['Không đổi', 'No change']], dung: 0 },
    viec: (may, r) => {
      if (r === 2) {
        if (may.i === GH) return { san: true, q: ['Tia khúc xạ vừa biến mất. Đọc góc tới i.', 'The refracted ray has just disappeared. Read the angle of incidence i.'], phong: phongGoc(GH, 'Vòng chia độ phóng to ở tia tới') };
        if (may.i < 38) return toiGoc(may, 40);
        return may.i < GH ? { q: ['Tăng từng độ, tới khi tia khúc xạ vừa biến mất.', 'Go up one degree at a time until the refracted ray just disappears.'], viec: 'den', nut: ['Tăng 1°', 'Up 1°'], lam: () => { may.i++; } } : { q: ['Quá một chút rồi. Giảm góc tới, tìm chỗ tia vừa mất.', 'A little too far. Go back to where the ray just disappears.'], viec: 'den', nut: may.i > GH + 3 ? ['Về 40°', 'Back to 40°'] : ['Giảm 1°', 'Down 1°'], lam: () => { may.i = may.i > GH + 3 ? 40 : may.i - 1; } };
      }
      if (may.i !== TG[r]) return toiGoc(may, TG[r]);
      if (r === 0) return { san: true, q: ['Ở mặt phẳng của khối thuỷ tinh, em thấy những tia nào đi ra?', 'Which rays leave the flat face of the glass?'], chon: [['Cả hai tia', 'Both rays'], ['Chỉ tia phản xạ', 'Only the reflected ray'], ['Chỉ tia khúc xạ', 'Only the refracted ray']], dung: 0, sai: 'Em nhìn kĩ: có một tia ra không khí và một tia mờ quay lại.' };
      if (r === 1) return { san: true, q: ['So với lúc 20°, tia khúc xạ thế nào?', 'Compared with 20°, how is the refracted ray?'], chon: [['Mờ hơn', 'Dimmer'], ['Sáng hơn', 'Brighter'], ['Như cũ', 'The same']], dung: 0, sai: 'Kéo đèn về 20° rồi lại 40° để so.' };
      return { san: true, q: ['Góc tới 60°: em còn thấy tia nào?', 'At 60°, which ray can you still see?'], chon: [['Chỉ tia phản xạ', 'Only the reflected ray'], ['Cả hai tia', 'Both rays'], ['Chỉ tia khúc xạ', 'Only the refracted ray']], dung: 0, sai: 'Nhìn phần không khí ở nửa trên: có tia nào không?' };
    },
    cham: (v, may, r, sai) => (v === GH - 1 ? '' : chamGoc(v, GH, null, sai)),
    nhanXet: [
      { q: ['Ánh sáng từ thuỷ tinh ra không khí. So với góc tới, góc khúc xạ thế nào?', 'Light goes from glass into air. Compared with i, the angle of refraction is…'], chon: [['Lớn hơn', 'Larger'], ['Nhỏ hơn', 'Smaller'], ['Bằng nhau', 'Equal']], dung: 0, goiY: 'Nhớ lúc góc tới 40°: tia khúc xạ gần sát mặt kính.' },
      { q: ['Khi nào chỉ còn tia phản xạ?', 'When is only the reflected ray left?'], chon: [['Góc tới từ góc tới hạn trở lên', 'When i is at or above the critical angle'], ['Khi góc tới nhỏ', 'When i is small'], ['Với mọi góc tới', 'For any angle']], dung: 0, goiY: 'So cột 20° với cột 60° trong bảng.' },
      { q: ['Chiếu ngược lại, từ không khí vào thuỷ tinh, có phản xạ toàn phần không?', 'If light goes the other way, from air into glass, can total internal reflection happen?'], chon: [['Không', 'No'], ['Có', 'Yes']], dung: 0, goiY: 'Ở Bài 5, góc tới 80° vẫn có tia khúc xạ trong thuỷ tinh.' }],
    ketLuan: (so, dung) => ({ q: ['Ánh sáng đi từ thuỷ tinh ra không khí, góc tới từ góc tới hạn (khoảng 42°) trở lên thì không còn tia khúc xạ. Đó là phản xạ toàn phần.', 'When light goes from glass into air at or above the critical angle (about 42°), there is no refracted ray. This is total internal reflection.'], goiY: 'Em đọc góc tới hạn là ' + K.so(so[2]) + '°; tính theo chiết suất 1,5 là 41,8°. Dự đoán lúc đầu ' + (dung ? 'đúng' : 'chưa đúng, nhưng giờ em đã biết') + '.' }),
    them: [{ href: 'mo-phong/bai-6/', chu: 'Xem mô hình 3D: Cáp quang' }],
    bang: (S) => { const c = (T) => S.so.map((v, k) => (v === null ? '' : T[k])); return [{ ten: 'i', doLai: true, o: S.so.map((v) => (v === null ? '' : K.so(v) + '°')) }, { ten: 'Khúc xạ', o: c(KHUC) }, { ten: 'Phản xạ', o: c(PHAN) }]; },
    doThi: (S) => { const Y = (p) => 184 - p * 1.5; let s = '<path d="M50 14V184H318" class="truc"/><text x="58" y="18">Ánh sáng phản xạ (%)</text>'; [50, 100].forEach((p) => { s += '<path d="M50 ' + Y(p) + 'H306" class="luoi"/><text x="43" y="' + (Y(p) + 5) + '" text-anchor="end">' + p + '</text>'; }); S.so.forEach((v, k) => { const x = 66 + k * 62; if (v !== null) { const p = Math.round(khucXa(TG[k], true).R * 100); s += '<rect x="' + x + '" y="' + Y(p) + '" width="42" height="' + (184 - Y(p)) + '" rx="5" class="cot"/>' + (p < 90 ? '<text x="' + (x + 21) + '" y="' + (Y(p) - 7) + '" text-anchor="middle">' + p + '</text>' : ''); } s += '<text x="' + (x + 21) + '" y="204" text-anchor="middle">' + (k === 2 && v === null ? '?' : TG[k] + '°') + '</text>'; }); return s; }
  };

  /* ---------- Bài 8: ảnh qua thấu kính hội tụ và phân kì, trên giá quang học ---------- */
  const F0 = [[0, 0, 0, 30], [0, 0, 17, 0], [0, 13, 13, 13]];   /* chữ F cao 30, tính từ góc trên trái */
  const veF = (cao, nguoc, mau) => { const k = cao / 30; return '<g transform="' + (nguoc ? 'rotate(180) ' : '') + 'scale(' + k.toFixed(3) + ') translate(-8 -15)"><path d="' + F0.map((a) => 'M' + a[0] + ' ' + a[1] + 'L' + a[2] + ' ' + a[3]).join('') + '" fill="none" stroke="' + mau + '" stroke-width="5.4" stroke-linecap="round"/></g>'; };
  let uf = 0;
  /* Mặt màn nhìn thẳng (hoặc hình nhìn qua thấu kính): vật cao 3 cm vẽ cao 40 */
  function matMan(may, lop) {
    const m = anh(may.f, may.d, may.s), qua = may.f < 0 || (m.dp !== null && !m.that), id = 'tqf' + (++uf); let trong;
    if (qua) trong = '<circle r="66" fill="#eaf7fd" stroke="#5fb0d2" stroke-width="5"/>' + veF(kep(40 * Math.abs(m.k), 6, 110), false, '#d23b1e');
    else { const sd = Math.min(16, m.nhoe * 15), net = m.nhoe < 0.02; trong = '<rect x="-80" y="-66" width="160" height="132" rx="6" fill="#fffdf4" stroke="#8a97a3" stroke-width="3"/><filter id="' + id + '" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="' + sd.toFixed(2) + '"/></filter><g' + (net ? '' : ' filter="url(#' + id + ')"') + ' opacity="' + (net ? 1 : kep(1.05 - m.nhoe * 0.55, 0.35, 1)).toFixed(2) + '">' + veF(kep(40 * m.co, 8, 110), true, '#d23b1e') + '</g>'; }
    return lop ? '<svg class="kt-phong tq-man" viewBox="-90 -74 180 148" role="img" aria-label="' + (qua ? 'Nhìn qua thấu kính' : 'Màn trong mờ nhìn từ phía sau') + '">' + trong + '</svg>' : { qua: qua, svg: trong };
  }
  function canhGia(vung, api) {
    const id = api.id, may = () => api.may(); let o = null, viec = ''; const en = (v, e) => v + (api.en() ? ' <tspan font-weight="600" font-size="15">' + e + '</tspan>' : '');
    function veKho(w) {
      o = w ? { B: 920, H: 520, x: 460, y: 318, c: 12.6, ray: 432, o: [[150, 104], [770, 104]], tl: 1 } : { B: 480, H: 492, x: 240, y: 308, c: 6.7, ray: 402, o: [[118, 84], [362, 84]], tl: 0.92 };
      let t = ''; for (let c = -35; c <= 35; c++) { const x = o.x + c * o.c; if (x < 12 || x > o.B - 12) continue; if (!w && c % 5) continue; t += '<path d="M' + f1(x) + ' ' + (o.ray + 4) + 'v' + (c % 10 ? (c % 5 ? 7 : 11) : 16) + '" stroke="#1b2733" stroke-width="' + (c % 5 ? 1 : 2) + '"/>'; if (c % 10 === 0) t += '<text x="' + f1(x) + '" y="' + (o.ray + 38) + '" text-anchor="middle" font-size="17" class="tq-so">' + Math.abs(c) + '</text>'; }
      const chan = (m) => '<rect x="-4" y="' + (m - o.y) + '" width="8" height="' + (o.ray - o.y - (m - o.y)) + '" fill="' + NG(id, 'thep') + '"/><rect x="-20" y="' + (o.ray - o.y - 16) + '" width="40" height="22" rx="5" fill="' + NG(id, 'den') + '"/>', cao = 3 * o.c, khung = (k, v, e) => '<g transform="translate(' + o.o[k] + ') scale(' + o.tl + ')"><g class="tq-o' + k + '"></g><text class="tq-t' + k + '" y="92" text-anchor="middle" font-size="19">' + en(v, e) + '</text></g>';
      vung.innerHTML = '<svg viewBox="0 0 ' + o.B + ' ' + o.H + '" role="group" aria-label="Giá quang học: vật, thấu kính, màn"><defs>' + lg(id, 'go', [[0, '#f3d7a8'], [1, '#d3a368']], 'x2="1" y2="1"') + lg(id, 'thep', [[0, '#f7fafc'], [0.5, '#c9d4dd'], [1, '#93a3b0']], 'x2="1" y2="0"') + lg(id, 'ray', [[0, '#f7fafc'], [1, '#b6c3cd']]) + lg(id, 'den', [[0, '#52606c'], [0.3, '#2b353f'], [1, '#161c22']]) + lg(id, 'kinh', [[0, '#a8e0f4', 0.85], [0.5, '#e4f7fd', 0.7], [1, '#6fbfe0', 0.9]], 'x2="1" y2="0"') + '</defs>' + go(id, o.B, o.H) +
        '<rect x="12" y="' + (o.ray + 8) + '" width="' + (o.B - 24) + '" height="44" rx="8" fill="#0003"/><rect x="8" y="' + (o.ray + 2) + '" width="' + (o.B - 16) + '" height="44" rx="8" fill="' + NG(id, 'ray') + '" stroke="#7d8c98"/>' + t + '<path d="M10 ' + o.y + 'H' + (o.B - 10) + '" stroke="#37506a" stroke-width="1.6" stroke-dasharray="10 7"/>' +
        [-10, 10].map((c) => '<circle cx="' + (o.x + c * o.c) + '" cy="' + o.y + '" r="5" fill="#0f5fa8"/><text x="' + (o.x + c * o.c) + '" y="' + (o.y + 25) + '" text-anchor="middle" font-size="18" style="fill:#0f4f8f">' + (c < 0 ? 'F' : 'F′') + '</text>').join('') +
        '<g class="tq-kinh" transform="translate(' + o.x + ' ' + o.y + ')"><rect class="kt-vien" x="-34" y="-92" width="68" height="184" rx="18"/>' + chan(o.y + 76) + '<path class="tq-lk" fill="' + NG(id, 'kinh') + '" stroke="#3f9dc4" stroke-width="2.5"/></g>' +
        '<g class="kt-chayy" data-vat role="slider" tabindex="0" aria-label="Vật: khoảng cách tới thấu kính, xăng-ti-mét" aria-valuemin="3" aria-valuemax="33"><rect x="-34" y="-70" width="68" height="' + (o.ray - o.y + 84) + '" fill="transparent"/><rect class="kt-vien" x="-30" y="-64" width="60" height="' + (o.ray - o.y + 76) + '" rx="14"/>' + chan(o.y + 2) + '<path d="M0 0V' + (-cao + 8) + '" stroke="#d23b1e" stroke-width="6" stroke-linecap="round"/><path d="M-9 ' + (-cao + 11) + 'L0 ' + -cao + 'L9 ' + (-cao + 11) + 'Z" fill="#d23b1e"/></g>' +
        '<g class="kt-chayy" data-man role="slider" tabindex="0" aria-label="Màn: khoảng cách tới thấu kính, xăng-ti-mét" aria-valuemin="4" aria-valuemax="34"><rect x="-34" y="-96" width="68" height="' + (o.ray - o.y + 110) + '" fill="transparent"/><rect class="kt-vien" x="-26" y="-94" width="52" height="' + (o.ray - o.y + 106) + '" rx="14"/>' + chan(o.y + 80) + '<rect x="-5" y="-86" width="10" height="172" rx="3" fill="#fffdf4" stroke="#7d8c98" stroke-width="2"/><path class="tq-vet" stroke="#d23b1e" stroke-width="5" stroke-linecap="round"/></g>' +
        khung(0, 'Vật', 'Object') + khung(1, '', '') + '<text class="tq-loai" x="' + o.x + '" y="' + (o.y - 102) + '" text-anchor="middle" font-size="19"></text></svg>';
      const svg = vung.firstChild, gan = (v, c, e) => (c !== null && Math.abs(v - c) <= e ? c : v), buoc = (v) => Math.round(v * 2) / 2;
      svg.querySelector('.tq-o0').innerHTML = '<rect x="-80" y="-66" width="160" height="132" rx="6" fill="#26323e" stroke="#10181f" stroke-width="3"/>' + veF(40, false, '#ff6a3c');
      keo(svg, svg.querySelector('[data-vat]'), (p, dang) => { if (!dang) return [p[0] - (o.x - may().d * o.c), 0]; may().d = buoc(kep((o.x - p[0]) / o.c, 3, 33)); song(); }, () => { const r = api.lan(); may().d = gan(may().d, r < 0 ? null : DO[r].d, 1.5); api.doi(); }, (d) => { may().d = kep(may().d - d * 0.5, 3, 33); api.doi(); });
      keo(svg, svg.querySelector('[data-man]'), (p, dang) => { if (!dang) return [p[0] - (o.x + may().s * o.c), 0]; may().s = buoc(kep((p[0] - o.x) / o.c, 4, 34)); song(); }, () => { const m = anh(may().f, may().d, may().s); may().s = gan(may().s, m.that ? m.dp : null, 1.2); api.doi(); }, (d) => { may().s = kep(may().s + d * 0.5, 4, 34); api.doi(); });
    }
    function song() {
      const svg = vung.firstChild; if (!svg || !o) return; const x = may(), $ = (s) => svg.querySelector(s), m = anh(x.f, x.d, x.s), man = matMan(x), vat = $('[data-vat]'), mh = $('[data-man]');
      vat.setAttribute('transform', 'translate(' + f1(o.x - x.d * o.c) + ' ' + o.y + ')'); vat.setAttribute('aria-valuenow', x.d); mh.setAttribute('transform', 'translate(' + f1(o.x + x.s * o.c) + ' ' + o.y + ')'); mh.setAttribute('aria-valuenow', x.s);
      $('.tq-lk').setAttribute('d', x.f > 0 ? 'M0 -84Q26 0 0 84Q-26 0 0 -84Z' : 'M-19 -84H19Q-1 0 19 84H-19Q1 0 -19 -84Z'); $('.tq-loai').innerHTML = x.f > 0 ? en('Thấu kính hội tụ', 'Converging') : en('Thấu kính phân kì', 'Diverging');
      const c = m.co * 3 * o.c; $('.tq-vet').setAttribute('d', 'M-7 0V' + f1(kep(c, 4, 84))); $('.tq-vet').style.opacity = man.qua ? 0 : m.nhoe < 0.02 ? 1 : kep(0.7 - m.nhoe, 0.12, 0.6);
      $('.tq-o1').innerHTML = man.svg; $('.tq-t1').innerHTML = man.qua ? en('Nhìn qua kính', 'Through the lens') : m.nhoe < 0.02 ? en('Màn: ảnh rõ', 'Screen: sharp') : en('Màn: chưa rõ', 'Screen: blurred');
      vat.classList.toggle('sang', viec === 'vat'); mh.classList.toggle('sang', viec === 'man'); $('.tq-kinh').classList.toggle('sang', viec === 'kinh');
    }
    const C = khoCanh(vung, veKho, song);
    return { ve: C.ve, huy: C.huy, chinh: () => {}, capNhat: (v) => { viec = v; song(); } };
  }
  const SOANH = [['Lớn hơn', 'Larger'], ['Nhỏ hơn', 'Smaller'], ['Bằng nhau', 'The same size']], KQ = [1, 2, 0, 0, 1];
  /* Hai tia dựng ảnh: tia song song với trục chính và tia qua quang tâm */
  function veTia(f, d) {
    const r = E.thinLens({ f: f, d: d, h: 3 }), X = (x) => 165 + x * 4.9, Y = (y) => 118 - y * 13, P = (x, y) => X(x).toFixed(1) + ' ' + Y(y).toFixed(1), L = 33; let s = '<path d="M4 118H326" class="luoi"/>' + (f > 0 ? '<path d="M165 26V210M158 34L165 26L172 34M158 202L165 210L172 202" class="truc"/>' : '<path d="M165 28V208M158 20L165 28L172 20M158 216L165 208L172 216" class="truc"/>') + [-10, 10].map((c) => '<circle cx="' + X(c) + '" cy="118" r="3.5" class="cot"/><text x="' + X(c) + '" y="138" text-anchor="middle">' + (c < 0 ? 'F' : 'F′') + '</text>').join('');
    if (!d) return s; const k = r.k, dp = r.dp, a = 3 / -f, b = -3 / d, mui = (x, y, c, n) => '<path d="M' + P(x, 0) + 'L' + P(x, y) + '" class="' + c + '"' + (n ? ' stroke-dasharray="6 4"' : '') + '/><path d="M' + X(x) + ' ' + (Y(y) - (y > 0 ? 3 : -3)) + 'l-5 ' + (y > 0 ? 9 : -9) + 'h10Z" class="' + c + ' dac"/>';
    s += '<path d="M' + P(-d, 3) + 'L' + P(0, 3) + 'L' + P(L, 3 + a * L) + '" class="tq-t1a"/><path d="M' + P(-d, 3) + 'L' + P(L, b * L) + '" class="tq-t2a"/>';
    if (!r.real) s += '<path d="M' + P(0, 3) + 'L' + P(dp, 3 * k) + '" class="tq-t1a" stroke-dasharray="5 4"/>' + (Math.abs(dp) > d ? '<path d="M' + P(-d, 3) + 'L' + P(dp, 3 * k) + '" class="tq-t2a" stroke-dasharray="5 4"/>' : '');
    return s + mui(-d, 3, 'tq-vat') + mui(r.real ? dp : dp, 3 * k, 'tq-anh', !r.real) + '<text x="' + X(-d) + '" y="' + (Y(3) - 11) + '" text-anchor="middle">vật</text><text x="' + X(dp) + '" y="' + (r.real ? Math.min(226, Y(3 * k) + 21) : Y(3 * k) - 11) + '" text-anchor="middle">ảnh</text>';
  }
  const TK = {
    ten: ['Dựng ảnh qua thấu kính', 'Images formed by lenses'], tenBang: 'Bảng 8.1, 8.2', tenDoThi: 'Hai tia dựng ảnh của lần đo gần nhất', nhan: 'd', donVi: 'cm', muc: DO, canh: canhGia, gon: true, meo: 'Chạm một ô ở hàng Ảnh để làm lại lần đó.',
    ghiChu: 'Theo KHTN 9, Bài 8, Bảng 8.1 và 8.2. Hai thấu kính có tiêu cự 10 cm, số đo d do EduVerse chọn. d là khoảng cách từ vật, d′ là khoảng cách từ ảnh tới thấu kính, đơn vị cm. Chữ F trên màn là hình nhìn từ phía sau màn trong mờ, cùng hướng với khi nhìn qua kính. Hình dưới bảng vẽ hai tia dựng ảnh. Mô phỏng không thay thực hành thật.',
    may: () => ({ d: 25, s: 25, f: 10 }), giaTri: (may) => may.d,
    duDoan: { q: ['Dự đoán: đưa vật lại gần thấu kính hội tụ (chưa tới F) thì ảnh trên màn thế nào?', 'Predict: move the object closer to a converging lens (not yet at F). What happens to the image on the screen?'], chon: [['Lớn lên', 'It gets larger'], ['Nhỏ đi', 'It gets smaller'], ['Không đổi', 'No change']], dung: 0 },
    viec: (may, r) => {
      const c = DO[r], m = anh(c.f, c.d, may.s);
      if (may.f !== c.f) return { q: c.f < 0 ? ['Thay bằng thấu kính phân kì (rìa dày).', 'Change to the diverging lens (thick rim).'] : ['Lắp lại thấu kính hội tụ (rìa mỏng).', 'Put the converging lens (thin rim) back.'], viec: 'kinh', nut: ['Thay kính', 'Change lens'], lam: () => { may.f = c.f; } };
      if (may.d !== c.d) return { q: ['Kéo vật tới cách thấu kính ' + c.d + '\u00a0cm.', 'Drag the object to ' + c.d + ' cm from the lens.'], viec: 'vat', nut: ['Vật tới ' + c.d + ' cm', 'Object to ' + c.d + ' cm'], lam: () => { may.d = c.d; } };
      if (m.that && Math.abs(may.s - m.dp) > 0.26) return { q: ['Kéo màn tới khi chữ F hiện rõ.', 'Drag the screen until the letter F is sharp.'], viec: 'man', phong: matMan(may, true), nut: ['Tìm ảnh rõ', 'Find sharp image'], lam: () => { may.s = m.dp; } };
      const q = m.that ? ['Ảnh rõ rồi. So với vật, ảnh thế nào?', 'The image is sharp. Compared with the object, it is…'] : c.f > 0 ? ['Màn không hứng được ảnh. Nhìn qua kính, ảnh thế nào?', 'The screen shows no image. Look through the lens: the image is…'] : ['Nhìn qua thấu kính phân kì, ảnh thế nào?', 'Look through the diverging lens: the image is…'];
      return { san: true, q: q, phong: matMan(may, true), chon: SOANH, dung: KQ[r], sai: 'So chữ F này với chữ F ở khung Vật.' };
    },
    nhanXet: [
      { q: ['Ảnh hứng được trên màn là ảnh gì?', 'What kind of image can be caught on the screen?'], chon: [['Ảnh thật, ngược chiều vật', 'Real, inverted'], ['Ảnh ảo, cùng chiều vật', 'Virtual, upright']], dung: 0, goiY: 'Nhớ chữ F trên màn: nó bị lộn ngược.' },
      { q: ['Vật ở gần hơn tiêu điểm (d < f) của thấu kính hội tụ thì ảnh thế nào?', 'With a converging lens and d < f, the image is…'], chon: [['Ảo, cùng chiều, lớn hơn vật', 'Virtual, upright, larger'], ['Thật, ngược chiều, lớn hơn vật', 'Real, inverted, larger']], dung: 0, goiY: 'Xem cột 5 cm trong bảng: màn có hứng được ảnh không?' },
      { q: ['Thấu kính phân kì cho ảnh thế nào?', 'A diverging lens gives an image that is…'], chon: [['Ảo, cùng chiều, nhỏ hơn vật', 'Virtual, upright, smaller'], ['Ảo, cùng chiều, lớn hơn vật', 'Virtual, upright, larger'], ['Thật, hứng được trên màn', 'Real, on a screen']], dung: 0, goiY: 'Xem cột cuối của bảng.' }],
    ketLuan: (so, dung) => ({ q: ['Thấu kính hội tụ: d > f cho ảnh thật, ngược chiều; d < f cho ảnh ảo, cùng chiều, lớn hơn vật. Thấu kính phân kì luôn cho ảnh ảo, cùng chiều, nhỏ hơn vật.', 'Converging lens: d > f gives a real, inverted image; d < f gives a virtual, upright, larger one. A diverging lens always gives a virtual, upright, smaller image.'], goiY: 'Từ 30 cm vào 15 cm, ảnh lớn dần lên. Dự đoán lúc đầu của em ' + (dung ? 'đúng' : 'chưa đúng, nhưng giờ em đã biết') + '.' }),
    them: [{ href: 'mo-phong/bai-8-9/', chu: 'Xem mô hình 3D: Thấu kính' }],
    bang: (S) => { const c = (g) => S.so.map((v, k) => (v === null ? '' : g(anh(DO[k].f, DO[k].d, 1), k))); return [{ ten: 'Kính', o: DO.map((x) => (x.f > 0 ? 'Hội tụ' : 'Phân kì')) }, { ten: 'd (cm)', o: DO.map((x) => String(x.d)) }, { ten: 'Ảnh', doLai: true, o: c((m, k) => ['Lớn hơn', 'Nhỏ hơn', 'Bằng'][KQ[k]]) }, { ten: 'Chiều', o: c((m) => (m.k < 0 ? 'Ngược' : 'Cùng')) }, { ten: 'd′ (cm)', o: c((m) => (m.that ? K.so(m.dp) : 'Ảnh ảo')) }]; },
    doThi: (S) => { let j = -1; const r = S.so.indexOf(null); S.so.forEach((v, k) => { if (v !== null && (r < 0 || k < r || j < 0)) j = k; }); return j < 0 ? veTia(10, 0) : veTia(DO[j].f, DO[j].d); }
  };

  window.TnQuang = { tay: { NG, lg, go, keo, khoCanh, veF }, khucXa, chamGoc, anh, GOC, TG, GH, DO, KX, TP, TK };
  const ghi = (kb, vi, en) => ({ khung: true, fn: (b) => K.dung(b, kb), vi: vi, en: en, intro: '' });
  window.LabSims = Object.assign(window.LabSims || {}, { 'olab-halfdisk': ghi(KX, 'Khúc xạ qua khối thuỷ tinh (Bảng 5.1)', 'Refraction through a glass block (Table 5.1)'), 'olab-tir': ghi(TP, 'Phản xạ toàn phần (Hình 6.1, Bảng 6.1)', 'Total internal reflection (Figure 6.1, Table 6.1)'), 'olens-object': ghi(TK, 'Dựng ảnh qua thấu kính (Bảng 8.1, 8.2)', 'Images formed by lenses (Tables 8.1, 8.2)') });
})();

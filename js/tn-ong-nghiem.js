/* ==========================================================================
   HAI ỐNG NGHIỆM VÀ CỐC NƯỚC NÓNG trên khung từng bước (js/khung-tn.js). Nạp SAU js/chem-lab.js, js/tn-quang.js.
   tollens     Phản ứng tráng bạc        KHTN 9, Bài 29 (SGK trang 132, 133): ống 1 glucose, ống 2 saccharose để so sánh
   starch-hyd  Thuỷ phân tinh bột        KHTN 9, Bài 30 (SGK trang 135, 136): ống 1 có HCl, ống 2 không
   Kết tủa, lớp bạc, lượng tinh bột còn lại, màu với iodine: lấy từ ChemLab.engine.CHO, không viết lại. Màu sắc, mức nước, thời gian chạy là hình minh hoạ.
   Mỗi việc là một hoạt cảnh đi qua hàm thuần tien(m, TN, dt); kiểm thử gọi chayHet.
   Câu dự đoán, nhận xét là bản nháp, chờ nhóm và giáo viên chọn.
   ========================================================================== */
(function () {
  'use strict';
  const K = window.KhungTN, Q = window.TnQuang, CHO = window.ChemLab && window.ChemLab.engine && window.ChemLab.engine.CHO; if (!K || !Q || !CHO) return;
  const { NG, lg, go, khoCanh } = Q.tay, kep = (v, a, b) => Math.max(a, Math.min(b, v)), f1 = (v) => +v.toFixed(1), muot = (u) => u * u * (3 - 2 * u), doan = (u, a, b) => kep((u - a) / (b - a), 0, 1);

  /* ---------- Hàm thuần: máy m = { v: số đo của cảnh, chay: việc đang diễn ra, t: giây, cho: việc đang chờ em bấm, lai } ---------- */
  const moi = (TN) => ({ v: TN.dau(), chay: '', t: 0, cho: '', lai: false });
  const batDau = (m, viec) => { m.chay = viec; m.t = 0; m.cho = ''; };
  function tien(m, TN, dt) { if (!m.chay) return ''; const c = TN.viec[m.chay]; m.t = Math.min(c.giay, m.t + dt); c.dat(m.v, m.t / c.giay); if (m.t < c.giay) return 'chay'; m.chay = ''; return 'xong'; }
  const chayHet = (m, TN) => { let k = 0; while (m.chay && k++ < 5000) tien(m, TN, 1 / 60); return m; };
  /* đưa hai ống vào cốc nước, giữ đủ số phút, rồi trả về giá */
  const dun = (phut) => ({ giay: 7, dat: (v, u) => { v.tam = doan(u, 0, 0.14) - doan(u, 0.86, 1); v.phut = phut * doan(u, 0.16, 0.84); } });

  /* ---------- Tráng bạc ---------- */
  const PHUT_A = 5, DO_A = 80, GIOT = 4;
  const TA = {
    dau: () => ({ ag: 0, nh: 0, duong: 0, tam: 0, phut: 0 }), do: DO_A, soi: false, max: PHUT_A, bien: ['Glucose', 'Saccharose'],
    chai: [['ag', 'AgNO₃', '#e6f2f8', 'nau'], ['nh', 'NH₃', '#dff1ea'], ['duong', 'Glucose', '#fdf3dc'], ['duong', 'Saccharose', '#fbe9ee']],
    viec: { ag: { giay: 1.5, giot: '#bfdcea', dat: (v, u) => { v.ag = u; } }, nh1: { giay: 1.8, giot: '#cfe9dc', dat: (v, u) => { v.nh = u * 0.5; } }, nh2: { giay: 2.2, giot: '#cfe9dc', dat: (v, u) => { v.nh = 0.5 + u * 0.5; } }, duong: { giay: 1.5, giot: '#f3dfae', dat: (v, u) => { v.duong = u; } }, tam: dun(PHUT_A) },
    buoc: [{ lan: 0, lam: 'ag', o: 'ag', xong: (v) => v.ag >= 1, q: ['Cho dung dịch AgNO₃ vào hai ống.', 'Put AgNO₃ solution into both tubes.'], nut: ['Cho AgNO₃', 'Add AgNO₃'] },
      { lan: 0, lam: 'nh1', o: 'nh', xong: (v) => v.nh >= 0.5, q: ['Nhỏ vài giọt dung dịch NH₃.', 'Add a few drops of NH₃ solution.'], nut: ['Nhỏ NH₃', 'Add NH₃'] },
      { lan: 1, lam: 'nh2', o: 'nh', xong: (v) => v.nh >= 1, q: ['Nhỏ tiếp NH₃ và lắc đều.', 'Add more NH₃ and shake.'], nut: ['Nhỏ tiếp NH₃', 'Add more NH₃'] },
      { lan: 2, lam: 'duong', o: 'duong', xong: (v) => v.duong >= 1, q: ['Thêm glucose vào ống 1, saccharose vào ống 2.', 'Add glucose to tube 1 and sucrose to tube 2.'], nut: ['Thêm hai chất', 'Add both'] },
      { lan: 2, lam: 'tam', o: 'tam', xong: (v) => v.phut >= PHUT_A && !v.tam, q: ['Đặt hai ống vào nước nóng 5 phút.', 'Stand both tubes in hot water for 5 minutes.'], nut: ['Đặt vào nước nóng', 'Into the hot water'] }],
    lui: (v, r) => Object.assign(v, [{ ag: 0, nh: 0, duong: 0, phut: 0 }, { ag: 1, nh: 0.5, duong: 0, phut: 0 }, { ag: 1, nh: 1, duong: 1, phut: 0 }, {}][r], { tam: 0 }),
    ketTua: (v) => { const s = CHO.tollensNH3(v.nh * GIOT, GIOT); return s === 'kết tủa' ? (v.nh <= 0.5 ? v.nh / 0.5 : 1 - (v.nh - 0.5) / 0.5) : 0; },
    bac: (v, i) => (v.duong >= 1 && v.nh >= 1 ? CHO.mirror(i ? 'sucr' : 'gluc', DO_A, v.phut) : 0),
    ong: (v, i) => ({ muc: 0.3 * v.ag + 0.07 * v.nh + 0.2 * v.duong, nen: ['#cfe6f2', 0.6], lop: ['#7a4a2b', 0.88 * TA.ketTua(v)], guong: TA.bac(v, i) })
  };
  /* ---------- Thuỷ phân tinh bột ---------- */
  const PHUT_B = 10, MAU_IOT = { 'xanh tím': ['#2f1f86', 0.94], 'xanh tím nhạt': ['#7a68c4', 0.75], 'không đổi màu': ['#e9b949', 0.5] };
  const TB = {
    dau: () => ({ dia: 0, acid: 0, tam: 0, phut: 0, iot: 0 }), do: 100, soi: true, max: PHUT_B, bien: ['Có acid', 'Không acid'], dia: true,
    chai: [['acid', 'HCl', '#e3eef4'], ['iot', 'Iodine', '#a8691f', 'nau']],
    viec: { dia: { giay: 1.5, giot: '#b9741f', vao: 'dia', dat: (v, u) => { v.dia = u; } }, acid: { giay: 1.5, giot: '#bcd6e2', ong: 0, dat: (v, u) => { v.acid = u; } }, tam: dun(PHUT_B), iot: { giay: 1.8, giot: '#b9741f', dat: (v, u) => { v.iot = u; } } },
    buoc: [{ lan: 0, lam: 'dia', o: 'iot', xong: (v) => v.dia >= 1, q: ['Nhỏ iodine vào hồ tinh bột trên đĩa.', 'Drop iodine onto the starch paste in the dish.'], nut: ['Nhỏ iodine', 'Add iodine'] },
      { lan: 1, lam: 'acid', o: 'acid', xong: (v) => v.acid >= 1, q: ['Hai ống đều có hồ tinh bột. Thêm HCl vào ống 1.', 'Both tubes hold starch paste. Add HCl to tube 1.'], nut: ['Thêm HCl', 'Add HCl'] },
      { lan: 1, lam: 'tam', o: 'tam', xong: (v) => v.phut >= PHUT_B && !v.tam, q: ['Đặt hai ống vào nước sôi 10 phút.', 'Stand both tubes in boiling water for 10 minutes.'], nut: ['Đặt vào nước sôi', 'Into the boiling water'] },
      { lan: 1, lam: 'iot', o: 'iot', xong: (v) => v.iot >= 1, q: ['Hai ống đã nguội. Nhỏ iodine vào cả hai.', 'The tubes are cool. Add iodine to both.'], nut: ['Nhỏ iodine', 'Add iodine'] }],
    lui: (v, r) => Object.assign(v, [{ dia: 0 }, { dia: 1, acid: 1, phut: 0, iot: 0 }, {}][r], { tam: 0 }),
    con: (v, i) => CHO.starchRemain(i ? 0 : v.acid, v.phut > 0, v.phut), mau: (v, i) => CHO.iodine('paste', TB.con(v, i)),
    ong: (v, i) => { const c = TB.con(v, i), m = MAU_IOT[TB.mau(v, i)]; return { muc: 0.4 + (i ? 0 : 0.11 * v.acid) + 0.03 * v.iot, nen: ['#dfeaf0', 0.6], lop2: ['#fbfbf4', 0.85 * c], lop: [m[0], m[1] * v.iot], guong: 0 }; }
  };

  /* ---------- Cảnh ---------- */
  const taoCanh = (TN) => function (vung, api) {
    const id = api.id, may = () => api.may(); let o = null, viec = '', kg = 0, luc = 0; const en = (v, e) => v + (api.en() && e ? ' <tspan font-weight="600" font-size="14">' + e + '</tspan>' : '');
    function veKho(w) {
      o = w ? { w, B: 920, H: 520, X: [200, 330], R: 34, bx: 650, br: 108, BX: [610, 690], ban: 296, cx: 480, cy: 88, cr: 46, kx: 920, ky: 472 } : { w, B: 480, H: 560, X: [68, 170], R: 29, bx: 352, br: 92, BX: [314, 390], ban: 296, cx: 240, cy: 56, cr: 36, kx: 480, ky: 484 };
      const { B, H, X, R, bx, br, ban } = o, tr = o.tr = 84, day = o.day = 314, cao = day - tr - 26, mn = o.mn = 176, c0 = 140, c1 = 318; o.cao = cao;
      const than = (x, y0) => 'M' + (x - R) + ' ' + y0 + 'V' + (day - R) + 'A' + R + ' ' + R + ' 0 0 0 ' + (x + R) + ' ' + (day - R) + 'V' + y0;
      const ong = (i) => { const x = X[i], r = (k) => '<rect class="' + k + '" x="' + (x - R) + '" y="' + day + '" width="' + 2 * R + '" height="' + (day - tr) + '"/>';
        return '<g class="on-di" data-ong="' + i + '"><g id="' + id + '-ong' + i + '"><clipPath id="' + id + '-c' + i + '"><path d="' + than(x, tr) + 'Z"/></clipPath><path d="' + than(x, tr) + 'Z" fill="#fff" fill-opacity=".3"/><g clip-path="url(#' + id + '-c' + i + ')">' + r('on-nen') + r('on-lop2') + r('on-lop') + '<g class="on-hat" fill="#5d3519">' + Array.from({ length: 34 }, (_, q) => '<circle cx="' + f1(x + (ngau(q + i * 40) - 0.5) * 1.8 * R) + '" cy="' + f1(day - 8 - ngau(q + 90 + i * 40) * cao * 0.3) + '" r="' + f1(1.6 + ngau(q + 7) * 2.6) + '"/>').join('') + '</g><g class="on-guong"><rect x="' + (x - R) + '" y="' + (day - 0.66 * cao) + '" width="' + 2 * R + '" height="' + (0.66 * cao) + '" fill="' + NG(id, 'bac') + '"/><path d="M' + (x - R * 0.5) + ' ' + day + 'L' + (x - R * 0.1) + ' ' + (day - 0.66 * cao) + 'H' + (x + R * 0.25) + 'L' + (x - R * 0.12) + ' ' + day + 'Z" fill="#fff" fill-opacity=".7"/></g><ellipse class="on-mat" cx="' + x + '" cy="0" rx="' + R + '" ry="5" fill="#fff" fill-opacity=".55"/></g>' +
          '<path d="' + than(x, tr) + '" fill="none" stroke="#5f8ea6" stroke-opacity=".8" stroke-width="3"/><ellipse cx="' + x + '" cy="' + tr + '" rx="' + (R + 4) + '" ry="7" fill="none" stroke="#7fa9bd" stroke-width="4"/><path d="M' + (x - R * 0.68) + ' ' + (tr + 16) + 'V' + (day - R) + '" stroke="#fff" stroke-opacity=".75" stroke-width="' + f1(R * 0.15) + '" stroke-linecap="round"/><g transform="translate(' + x + ' ' + (tr + 34) + ')"><circle r="15" fill="#fff" stroke="#0f4f8f" stroke-width="2"/><text y="7" text-anchor="middle" font-size="19">' + (i + 1) + '</text></g></g></g>'; };
      /* ống nhỏ giọt treo trên miệng ống hoặc trên đĩa */
      const nho = (k, x, y) => '<g class="on-nho" data-nho="' + k + '" transform="translate(' + x + ' ' + y + ')"><path d="M-10 -74Q-13 -52 -7 -46H7Q13 -52 10 -74Q0 -84 -10 -74Z" fill="#c8413b"/><path d="M-6 -46H6V-18L2.5 -4H-2.5L-6 -18Z" fill="#eaf6fb" fill-opacity=".9" stroke="#5f8ea6" stroke-width="2"/><path class="on-trong" d="M-4 -36H4V-18L1.5 -6H-1.5L-4 -18Z"/><circle class="on-giot" r="5"/><circle class="on-giot" r="5"/></g>';
      const x0 = X[0] - R - 22, x1 = X[1] + R + 22, go1 = (y, h) => '<rect x="' + x0 + '" y="' + y + '" width="' + (x1 - x0) + '" height="' + h + '" rx="6" fill="' + NG(id, 'gia') + '" stroke="#8a5a26" stroke-opacity=".5"/>';
      const coc = 'M' + (bx - br) + ' ' + c0 + 'V' + (c1 - 16) + 'Q' + (bx - br) + ' ' + c1 + ' ' + (bx - br + 16) + ' ' + c1 + 'H' + (bx + br - 16) + 'Q' + (bx + br) + ' ' + c1 + ' ' + (bx + br) + ' ' + (c1 - 16) + 'V' + c0, nuoc = 'M' + (bx - br) + ' ' + mn + 'V' + (c1 - 16) + 'Q' + (bx - br) + ' ' + c1 + ' ' + (bx - br + 16) + ' ' + c1 + 'H' + (bx + br - 16) + 'Q' + (bx + br) + ' ' + c1 + ' ' + (bx + br) + ' ' + (c1 - 16) + 'V' + mn + 'Z';
      const mon = (TN.dia ? [null] : []).concat(TN.chai), n = mon.length, vx = (k) => o.kx * (k + 0.5) / n, ky = o.ky; o.dx = vx(0);
      const chai = (c, k) => { const x = vx(k), nau = c[3]; return '<g class="kt-r on-chai" data-o="' + c[0] + '" role="button" tabindex="0" aria-label="Lấy ' + c[1] + '"><rect x="' + (x - 54) + '" y="' + (ky - 104) + '" width="108" height="142" fill="transparent"/><rect class="kt-vien" x="' + (x - 54) + '" y="' + (ky - 102) + '" width="108" height="138" rx="14"/><ellipse cx="' + (x + 3) + '" cy="' + (ky + 3) + '" rx="32" ry="6" fill="#0003"/><path d="M' + (x - 9) + ' ' + (ky - 74) + 'V' + (ky - 64) + 'Q' + (x - 30) + ' ' + (ky - 58) + ' ' + (x - 30) + ' ' + (ky - 42) + 'V' + (ky - 6) + 'Q' + (x - 30) + ' ' + ky + ' ' + (x - 24) + ' ' + ky + 'H' + (x + 24) + 'Q' + (x + 30) + ' ' + ky + ' ' + (x + 30) + ' ' + (ky - 6) + 'V' + (ky - 42) + 'Q' + (x + 30) + ' ' + (ky - 58) + ' ' + (x + 9) + ' ' + (ky - 64) + 'V' + (ky - 74) + 'Z" fill="' + (nau ? '#a5622a' : c[2]) + '" stroke="' + (nau ? '#6d3c13' : '#7fa3b5') + '" stroke-width="2"/><rect x="' + (x - 13) + '" y="' + (ky - 94) + '" width="26" height="22" rx="5" fill="#33414d"/><rect x="' + (x - 24) + '" y="' + (ky - 40) + '" width="48" height="26" rx="4" fill="#fff" stroke="#c6d3da"/><path d="M' + (x - 16) + ' ' + (ky - 31) + 'h32M' + (x - 16) + ' ' + (ky - 23) + 'h22" stroke="#8ba0ad" stroke-width="2.5"/><path d="M' + (x - 22) + ' ' + (ky - 46) + 'v34" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/><text x="' + x + '" y="' + (ky + 26) + '" text-anchor="middle" font-size="18">' + c[1] + '</text></g>'; };
      const dia = TN.dia ? '<g id="' + id + '-dia"><ellipse cx="' + (o.dx + 3) + '" cy="' + (ky - 2) + '" rx="60" ry="15" fill="#0003"/><ellipse cx="' + o.dx + '" cy="' + (ky - 9) + '" rx="58" ry="16" fill="#fff" stroke="#b6c5ce" stroke-width="2"/><ellipse cx="' + o.dx + '" cy="' + (ky - 11) + '" rx="44" ry="10" fill="#e9eff2"/><ellipse cx="' + o.dx + '" cy="' + (ky - 12) + '" rx="31" ry="7.5" fill="#fbfbf4" stroke="#d5d9cf"/><ellipse class="on-dia" cx="' + o.dx + '" cy="' + (ky - 12) + '" rx="31" ry="7.5" fill="' + MAU_IOT['xanh tím'][0] + '"/><ellipse cx="' + (o.dx - 11) + '" cy="' + (ky - 15) + '" rx="8" ry="2" fill="#fff" fill-opacity=".6"/></g><text x="' + o.dx + '" y="' + (ky + 26) + '" text-anchor="middle" font-size="18">Hồ tinh bột</text>' : '';
      let vach = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, s = Math.sin(a), c = -Math.cos(a); vach += 'M' + f1(s * (o.cr - 9)) + ' ' + f1(c * (o.cr - 9)) + 'L' + f1(s * (o.cr - 4)) + ' ' + f1(c * (o.cr - 4)); }
      vung.innerHTML = '<svg viewBox="0 0 ' + B + ' ' + H + '" role="group" aria-label="Bàn thí nghiệm: hai ống nghiệm, cốc nước ' + TN.do + ' độ C và các lọ hoá chất"><defs>' + lg(id, 'go', [[0, '#f3d7a8'], [1, '#d3a368']], 'x2="1" y2="1"') + lg(id, 'tuong', [[0, '#cfeaf0'], [1, '#f3fbfa']]) + lg(id, 'gia', [[0, '#f0c98c'], [0.5, '#d39a54'], [1, '#a76f31']]) + lg(id, 'bep', [[0, '#5b6874'], [0.3, '#323d47'], [1, '#1a2128']]) + lg(id, 'bac', [[0, '#6f7b86'], [0.16, '#f7fafc'], [0.34, '#aab5be'], [0.55, '#eef2f5'], [0.78, '#87939e'], [0.92, '#dde4e9'], [1, '#66727d']], 'x2="1" y2="0"') + '<clipPath id="' + id + '-banc"><rect y="' + ban + '" width="' + B + '" height="' + (H - ban) + '"/></clipPath></defs><rect width="' + B + '" height="' + H + '" fill="' + NG(id, 'tuong') + '"/><path d="M' + B * 0.06 + ' 0L' + B * 0.3 + ' 0L' + B * 0.16 + ' ' + ban + 'H' + -B * 0.08 + 'Z" fill="#fff" fill-opacity=".45"/><g clip-path="url(#' + id + '-banc)">' + go(id, B, H) + '</g><path d="M0 ' + ban + 'H' + B + '" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>' +
        '<g transform="translate(' + o.cx + ' ' + o.cy + ')"><circle r="' + o.cr + '" fill="#fff" stroke="#33414d" stroke-width="5"/><path d="' + vach + '" stroke="#33414d" stroke-width="2"/><path class="on-kim" d="M0 6V' + -(o.cr - 13) + '" stroke="#d4202c" stroke-width="3.5" stroke-linecap="round"/><circle r="4" fill="#33414d"/><text class="on-phut" y="' + (o.cr + 24) + '" text-anchor="middle" font-size="18"></text></g>' +
        /* cốc nước trên bếp */
        '<g class="kt-r on-chai" data-o="tam" role="button" tabindex="0" aria-label="Đặt hai ống vào cốc nước"><rect x="' + (bx - br - 10) + '" y="' + (c0 - 14) + '" width="' + (2 * br + 20) + '" height="' + (c1 - c0 + 70) + '" fill="transparent"/><rect class="kt-vien" x="' + (bx - br - 12) + '" y="' + (c0 - 16) + '" width="' + (2 * br + 24) + '" height="' + (c1 - c0 + 74) + '" rx="16"/><ellipse cx="' + (bx + 4) + '" cy="' + (c1 + 52) + '" rx="' + (br + 16) + '" ry="9" fill="#0003"/><rect x="' + (bx - br - 6) + '" y="' + (c1 + 2) + '" width="' + (2 * br + 12) + '" height="48" rx="9" fill="' + NG(id, 'bep') + '"/><rect x="' + (bx - br + 8) + '" y="' + (c1 - 2) + '" width="' + (2 * br - 16) + '" height="8" rx="4" fill="#e2572b"/><rect x="' + (bx - 48) + '" y="' + (c1 + 11) + '" width="96" height="31" rx="5" fill="#0c2a1f"/><text x="' + bx + '" y="' + (c1 + 34) + '" text-anchor="middle" font-size="22" class="on-do">' + TN.do + ' °C</text><path d="' + coc + 'Z" fill="#fff" fill-opacity=".25"/><path d="' + nuoc + '" fill="#9fd6f2" fill-opacity=".5"/></g>' +
        go1(150, 14) + '<ellipse cx="' + (x0 + x1) / 2 + '" cy="' + (day + 42) + '" rx="' + (x1 - x0) / 2 + '" ry="8" fill="#0002"/><rect x="' + x0 + '" y="150" width="12" height="' + (day - 140) + '" rx="4" fill="' + NG(id, 'gia') + '"/><rect x="' + (x1 - 12) + '" y="150" width="12" height="' + (day - 140) + '" rx="4" fill="' + NG(id, 'gia') + '"/>' + ong(0) + ong(1) +
        go1(166, 12) + go1(day - 4, 40) + X.map((x, i) => '<text x="' + x + '" y="' + (day + 23) + '" text-anchor="middle" font-size="' + (w ? 19 : 17) + '">' + TN.bien[i] + '</text>').join('') +
        '<g pointer-events="none"><path d="' + nuoc + '" fill="#7cc3ea" fill-opacity=".28"/><ellipse cx="' + bx + '" cy="' + mn + '" rx="' + br + '" ry="9" fill="#e6f6fd" fill-opacity=".6"/>' + (TN.soi ? '<g class="on-soi">' + Array.from({ length: 22 }, (_, q) => { const a = ngau(q + 11), b = ngau(q + 61), y = mn + 8 + b * 120; return '<circle class="hh-bot" cx="' + f1(bx + (a - 0.5) * 2 * (br - 12)) + '" cy="' + f1(y) + '" r="' + f1(2.5 + 3 * ngau(q + 31)) + '" style="--a:' + f1(c1 - 10 - y) + 'px;--b:' + f1(mn - y) + 'px;animation-duration:' + (0.9 + b).toFixed(2) + 's;animation-delay:-' + (a * 2).toFixed(2) + 's"/>'; }).join('') + '</g>' : '') + '<path class="on-hoi" d="M' + (bx - 40) + ' ' + (c0 - 6) + 'q-12 -16 0 -30t0 -30M' + bx + ' ' + (c0 - 6) + 'q-12 -16 0 -30t0 -30M' + (bx + 40) + ' ' + (c0 - 6) + 'q-12 -16 0 -30t0 -30" fill="none" stroke="#fff" stroke-width="6" stroke-opacity=".75" stroke-linecap="round"/><path d="' + coc + '" fill="none" stroke="#5f8ea6" stroke-opacity=".8" stroke-width="3.5"/><ellipse cx="' + bx + '" cy="' + c0 + '" rx="' + (br + 3) + '" ry="10" fill="none" stroke="#7fa9bd" stroke-width="4.5"/><path d="M' + (bx - br + 12) + ' ' + (c0 + 24) + 'V' + (c1 - 30) + '" stroke="#fff" stroke-opacity=".8" stroke-width="6" stroke-linecap="round"/></g>' +
        dia + TN.chai.map((c, k) => chai(c, k + n - TN.chai.length)).join('') + X.map((x, i) => nho(i, x, tr - 4)).join('') + (TN.dia ? nho('dia', o.dx, ky - 34) : '') + '</svg>';
      const svg = vung.firstChild, bam = (g) => { const m = may(); if (!m.chay && m.cho && g.dataset.o === viec) { batDau(m, m.cho); api.doi(); } };
      may().khung = (k) => { const x = k === 'dia' ? o.dx : X[k], h = k === 'dia' ? 62 : 176, y = k === 'dia' ? ky - 42 : day + 8 - h; return '<svg class="kt-phong hh-soi" viewBox="' + [f1(x - h * 0.74), f1(y), f1(h * 1.48), h].join(' ') + '" role="img" aria-label="Soi gần"><use href="#' + id + (k === 'dia' ? '-dia' : '-ong' + k) + '"/></svg>'; };
      svg.querySelectorAll('.on-chai').forEach((g) => { g.onclick = () => bam(g); g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bam(g); } }; });
    }
    function song() {
      const svg = vung.firstChild; if (!svg || !o) return; const m = may(), v = m.v, a = m.chay && TN.viec[m.chay], { X, BX, day, tr, cao } = o;
      [0, 1].forEach((i) => {
        const g = svg.querySelector('[data-ong="' + i + '"]'), s = TN.ong(v, i), y = day - s.muc * cao, dat = (k, c) => { const e = g.querySelector(k); e.setAttribute('y', f1(y)); if (c) { e.setAttribute('fill', c[0]); e.setAttribute('fill-opacity', c[1].toFixed(3)); } else e.setAttribute('fill-opacity', 0); };
        dat('.on-nen', s.muc > 0 ? s.nen : null); dat('.on-lop2', s.lop2); dat('.on-lop', s.lop); g.querySelector('.on-mat').setAttribute('cy', f1(y)); g.querySelector('.on-mat').style.display = s.muc > 0 ? '' : 'none'; g.querySelector('.on-hat').style.opacity = TN === TA ? TA.ketTua(v).toFixed(2) : 0; g.querySelector('.on-guong').style.opacity = s.guong.toFixed(3);
        const u = v.tam; g.setAttribute('transform', 'translate(' + f1((BX[i] - X[i]) * muot(doan(u, 0.3, 0.7))) + ' ' + f1(-190 * (muot(doan(u, 0, 0.3)) - muot(doan(u, 0.7, 1))) - 6 * u) + ')');
      });
      svg.querySelectorAll('[data-nho]').forEach((g) => { const k = g.dataset.nho, on = a && a.giot && (k === 'dia' ? a.vao === 'dia' : a.vao !== 'dia' && (a.ong === undefined || a.ong === +k)); g.style.display = on ? '' : 'none'; if (!on) return; g.querySelector('.on-trong').setAttribute('fill', a.giot); const dai = k === 'dia' ? 20 : day - TN.ong(v, +k).muc * cao - tr; g.querySelectorAll('.on-giot').forEach((c, q) => { const p = (m.t * 1.9 + q * 0.5) % 1; c.setAttribute('cy', f1(4 + p * p * dai)); c.setAttribute('fill', a.giot); }); });
      const d = svg.querySelector('.on-dia'); if (d) d.style.opacity = v.dia.toFixed(2); svg.querySelector('.on-kim').setAttribute('transform', 'rotate(' + f1(v.phut * 30) + ')'); svg.querySelector('.on-phut').innerHTML = Math.floor(v.phut + 1e-6) + ' ' + en('phút', 'min');
      svg.querySelectorAll('.on-chai').forEach((g) => { const s = !m.chay && !!m.cho && g.dataset.o === viec; g.classList.toggle('sang', s); g.setAttribute('aria-disabled', !s); g.style.cursor = s ? 'pointer' : 'not-allowed';   /* chưa tới lượt thì hiện dấu cấm */ });
    }
    function khung(t) { kg = 0; if (!vung.isConnected) return; const k = tien(may(), TN, kep((t - luc) / 1000, 0.004, 0.05)); luc = t; song(); if (k === 'xong') api.doi(); else if (k) kg = requestAnimationFrame(khung); }
    const C = khoCanh(vung, veKho, song);
    return { ve: C.ve, huy: () => { cancelAnimationFrame(kg); C.huy(); }, chinh: () => { const m = may(); m.lai = true; m.chay = ''; }, capNhat: (v) => { if (!may().khung) C.ve(); viec = v; song(); if (may().chay && !kg) { luc = performance.now(); kg = requestAnimationFrame(khung); } } };
  };
  function ngau(k) { const x = Math.sin(k * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }

  /* ---------- Một lần quan sát: làm hết các bước trước nó, rồi chọn điều em thấy ---------- */
  const viecChung = (TN, LAN) => (m, r) => {
    if (m.lai) { m.lai = false; TN.lui(m.v, r); } const l = LAN[r], soi = m.khung ? m.khung(l.soi) : '';
    if (m.chay) return { q: m.chay === 'tam' ? ['Đang tua nhanh thời gian. Nhìn hai ống nhé.', 'Time is running fast. Watch the two tubes.'] : ['Quan sát kĩ nhé…', 'Watch carefully…'] };
    const b = TN.buoc.find((x) => x.lan <= r && !x.xong(m.v)); if (b) { m.cho = b.lam; return { q: b.q, viec: b.o, nut: b.nut, lam: () => batDau(m, b.lam) }; }
    m.cho = ''; return { san: true, q: l.hoi, phong: soi, chon: l.chon, dung: l.dung, sai: l.sai };
  };
  const AN = ' Không tự làm ở nhà: cần giáo viên, kính và găng tay. Do not try this at home. Mô phỏng không thay thực hành thật.', daDoan = (d) => 'Dự đoán lúc đầu của em ' + (d ? 'đúng' : 'chưa đúng, nhưng giờ em đã biết') + '.';
  /* hai ô phân loại: [nhãn, ở ô trái?] */
  const haiO = (trai, phai, ds) => { let s = '<rect x="6" y="40" width="152" height="150" rx="14" class="hh-o"/><rect x="172" y="40" width="152" height="150" rx="14" class="hh-o"/><text x="82" y="28" text-anchor="middle">' + trai + '</text><text x="248" y="28" text-anchor="middle">' + phai + '</text>'; const k = [0, 0]; ds.forEach(([t, l]) => { const c = l ? 0 : 1, x = c ? 248 : 82, y = 82 + 52 * k[c]++; s += '<rect x="' + (x - 58) + '" y="' + (y - 20) + '" width="116" height="40" rx="10" class="' + (c ? 'cot2' : 'cot') + '"/><text x="' + x + '" y="' + (y + 6) + '" text-anchor="middle" class="hh-the">' + t + '</text>'; }); return s; };
  const GIO = (S, T) => S.so.map((v, k) => (v === null ? '' : T[k]));

  const LA = [{ soi: 0, hoi: ['Dung dịch trong ống bây giờ thế nào?', 'How is the solution now?'], chon: [['Có kết tủa nâu', 'A brown solid appears'], ['Vẫn trong suốt', 'Still clear']], dung: 0, sai: 'Nhìn hình soi gần: dung dịch còn nhìn xuyên qua được không?' },
    { soi: 0, hoi: ['Nhỏ đủ NH₃ rồi, kết tủa nâu thế nào?', 'With enough NH₃, what happens to the brown solid?'], chon: [['Nhiều thêm', 'There is more'], ['Tan hết', 'It dissolves'], ['Như cũ', 'No change']], dung: 1, sai: 'Nhìn lại ống: còn màu nâu không?' },
    { soi: 0, hoi: ['Thành ống 1 (glucose) bây giờ thế nào?', 'How is the wall of tube 1 (glucose) now?'], chon: [['Sáng như gương', 'Shiny like a mirror'], ['Vẫn trong suốt', 'Still clear']], dung: 0, sai: 'Nhìn hình soi gần của ống 1.' },
    { soi: 1, hoi: ['Còn ống 2 (saccharose)?', 'And tube 2 (sucrose)?'], chon: [['Sáng như gương', 'Shiny like a mirror'], ['Vẫn trong suốt', 'Still clear']], dung: 1, sai: 'Ống 2 vẫn nhìn xuyên qua được.' }];
  const KBA = {
    ten: ['Phản ứng tráng bạc', 'The silver-mirror reaction'], tenBang: 'Bảng quan sát', tenDoThi: 'Ống có lớp bạc và ống không có', nhan: '', donVi: '', muc: LA, canh: taoCanh(TA), gon: true, meo: 'Chạm một ô ở hàng Em thấy để làm lại.',
    ghiChu: 'Theo KHTN 9, Bài 29: AgNO₃ 1%, NH₃ 5%, glucose 10%, nước nóng khoảng 70–80 °C, khoảng 5 phút. Ống saccharose do EduVerse thêm để em so sánh. Màu sắc là hình minh hoạ. Dung dịch AgNO₃ làm đen da; hỗn hợp với NH₃ chỉ pha khi dùng, không cất giữ, thầy cô xử lí phần thừa.' + AN,
    may: () => moi(TA), giaTri: () => 1, viec: viecChung(TA, LA),
    duDoan: { q: ['Dự đoán: đun nóng với AgNO₃ trong dung dịch NH₃, ống nào sáng như gương?', 'Predict: heated with AgNO₃ in NH₃ solution, which tube shines like a mirror?'], chon: [['Ống glucose', 'The glucose tube'], ['Ống saccharose', 'The sucrose tube'], ['Cả hai ống', 'Both tubes']], dung: 0 },
    nhanXet: [
      { q: ['Lớp sáng bám trên thành ống là gì?', 'What is the shiny layer on the wall?'], chon: [['Glucose', 'Glucose'], ['Thuỷ tinh đổi màu', 'Glass changing colour'], ['Bạc', 'Silver']], dung: 2, goiY: 'Nguyên tố nào có trong AgNO₃ mà sáng như gương?' },
      { q: ['Từ hai ống, em rút ra điều gì?', 'What do the two tubes tell you?'], chon: [['Cả hai đều phản ứng', 'Both react'], ['Chỉ glucose phản ứng', 'Only glucose reacts'], ['Không ống nào phản ứng', 'Neither reacts']], dung: 1, goiY: 'Xem hàng Có bạc trong bảng.' },
      { q: ['Hai lọ glucose và saccharose mất nhãn. Dùng phản ứng này phân biệt được không?', 'Two bottles, glucose and sucrose, lost their labels. Can this reaction tell them apart?'], chon: [['Được', 'Yes'], ['Không được', 'No']], dung: 0, goiY: 'Hai ống trong thí nghiệm có khác nhau không?' }],
    ketLuan: (so, d) => ({ q: ['Glucose phản ứng với AgNO₃ trong dung dịch NH₃ khi đun nóng, tạo ra bạc bám trên thành ống. Saccharose thì không.', 'When heated, glucose reacts with AgNO₃ in NH₃ solution. Silver forms on the wall of the tube. Sucrose does not react.'], goiY: 'C₆H₁₂O₆ + Ag₂O → C₆H₁₂O₇ + 2Ag (dung dịch NH₃, t°). ' + daDoan(d) }),
    them: [{ href: 'mo-phong/bai-29/', chu: 'Xem mô hình 3D: Chiếc gương từ đường nho' }],
    bang: (S) => [{ ten: 'Bước', o: ['Ít NH₃', 'Đủ NH₃', 'Ống 1', 'Ống 2'] }, { ten: 'Em thấy', doLai: true, o: GIO(S, ['Nâu', 'Tan hết', 'Sáng gương', 'Trong suốt']) }, { ten: 'Có bạc', o: GIO(S, ['–', '–', 'Có', 'Không']) }],
    doThi: (S) => haiO('Có lớp bạc', 'Không có', [['Glucose', true, 2], ['Saccharose', false, 3]].filter((x) => S.so[x[2]] !== null))
  };
  const MAU3 = [['Xanh tím', 'Blue-violet'], ['Vàng nhạt', 'Pale yellow'], ['Trắng đục', 'Milky white']];
  const LB = [{ soi: 'dia', hoi: ['Hồ tinh bột gặp iodine có màu gì?', 'What colour does starch paste turn with iodine?'], chon: MAU3, dung: 0, sai: 'Nhìn giọt trên đĩa trong hình soi gần.' },
    { soi: 0, hoi: ['Ống 1 (có acid) bây giờ màu gì?', 'What colour is tube 1 (with acid) now?'], chon: MAU3, dung: 1, sai: 'Nhìn hình soi gần của ống 1, so với giọt trên đĩa.' },
    { soi: 1, hoi: ['Ống 2 (không acid) màu gì?', 'What colour is tube 2 (no acid)?'], chon: MAU3, dung: 0, sai: 'Nhìn hình soi gần của ống 2.' }];
  const KBB = {
    ten: ['Thuỷ phân tinh bột', 'Hydrolysis of starch'], tenBang: 'Bảng quan sát', tenDoThi: 'Mẫu còn tinh bột và mẫu hết tinh bột', nhan: '', donVi: '', muc: LB, canh: taoCanh(TB), gon: true, meo: 'Chạm một ô ở hàng Màu để làm lại.',
    ghiChu: 'Theo KHTN 9, Bài 30: mỗi ống khoảng 3 mL hồ tinh bột, ống 1 thêm 1 mL HCl 2 M, đun trong nước sôi khoảng 10 phút, để nguội rồi nhỏ iodine. Màu sắc và thời gian chạy là hình minh hoạ. HCl ăn mòn; nước sôi gây bỏng.' + AN,
    may: () => moi(TB), giaTri: () => 1, viec: viecChung(TB, LB),
    duDoan: { q: ['Dự đoán: đun 10 phút rồi nhỏ iodine, ống nào vẫn có màu xanh tím?', 'Predict: after 10 minutes of heating, which tube still turns blue-violet with iodine?'], chon: [['Ống có acid', 'The tube with acid'], ['Ống không có acid', 'The tube without acid'], ['Cả hai ống', 'Both tubes']], dung: 1 },
    nhanXet: [
      { q: ['Ống 1 không còn màu xanh tím. Điều đó cho biết gì?', 'Tube 1 is no longer blue-violet. What does this tell you?'], chon: [['Iodine đã hỏng', 'The iodine is spoiled'], ['Tinh bột đã hết', 'The starch is gone'], ['Acid có màu vàng', 'The acid is yellow']], dung: 1, goiY: 'Iodine đó vẫn làm ống 2 đổi sang xanh tím.' },
      { q: ['Hai ống chỉ khác nhau ở điều gì?', 'What is the only difference between the tubes?'], chon: [['Ống 1 có acid', 'Tube 1 has acid'], ['Ống 1 đun lâu hơn', 'Tube 1 is heated longer'], ['Ống 1 có iodine', 'Tube 1 has iodine']], dung: 0, goiY: 'Nhớ lại: em đã thêm gì chỉ vào một ống?' },
      { q: ['Trong ống 1, tinh bột đã biến đổi thành chất gì?', 'In tube 1, what did the starch turn into?'], chon: [['Cellulose', 'Cellulose'], ['Chất béo', 'Fat'], ['Glucose', 'Glucose']], dung: 2, goiY: 'Tinh bột gồm rất nhiều mắt xích nối nhau. Cắt rời ra thì được đường đơn nào?' }],
    ketLuan: (so, d) => ({ q: ['Đun nóng với acid, tinh bột bị thuỷ phân thành glucose nên không còn cho màu xanh tím với iodine. Không có acid thì tinh bột vẫn còn.', 'Heated with acid, starch is hydrolysed to glucose, so iodine no longer turns blue-violet. Without acid, the starch is still there.'], goiY: '(C₆H₁₀O₅)ₙ + nH₂O → nC₆H₁₂O₆ (acid, t°). ' + daDoan(d) }),
    them: [{ href: '#/thi-nghiem/tollens', chu: 'Làm tiếp: Thử glucose bằng phản ứng tráng bạc' }],
    bang: (S) => [{ ten: 'Mẫu', o: ['Ban đầu', 'Ống 1', 'Ống 2'] }, { ten: 'Acid', o: ['Không', 'Có', 'Không'] }, { ten: 'Màu', doLai: true, o: GIO(S, ['Xanh tím', 'Vàng nhạt', 'Xanh tím']) }, { ten: 'Tinh bột', o: GIO(S, ['Có', 'Hết', 'Vẫn còn']) }],
    doThi: (S) => haiO('Còn tinh bột', 'Hết tinh bột', [['Ban đầu', true], ['Ống 1', false], ['Ống 2', true]].filter((x, k) => S.so[k] !== null))
  };

  window.TnOngNghiem = { moi, batDau, tien, chayHet, TA, TB, LA, LB, KBA, KBB };
  const ghi = (kb, vi, en) => ({ khung: true, fn: (b) => K.dung(b, kb), vi: vi, en: en, intro: '' });
  window.LabSims = Object.assign(window.LabSims || {}, { tollens: ghi(KBA, 'Phản ứng tráng bạc của glucose', 'The silver-mirror reaction of glucose'), 'starch-hyd': ghi(KBB, 'Thuỷ phân tinh bột', 'Hydrolysis of starch') });
})();

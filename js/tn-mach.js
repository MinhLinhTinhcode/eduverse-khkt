/* ==========================================================================
   ĐOẠN MẠCH NỐI TIẾP (circ-series) VÀ SONG SONG (circ-parallel)  ·  KHTN 9, Bài 12, Hình 12.2, 12.4, Bảng 12.1, 12.2 (SGK trang 61, 62).
   Hai kịch bản cho js/khung-tn.js, dùng chung phần vẽ dụng cụ ở đây. Bản nháp, chờ giáo viên duyệt.
   Nối tiếp: nguồn 12 V, R₁ = 6 Ω, R₂ = 10 Ω, R₃ = 16 Ω; A₁ đặt trước, A₂ đặt sau hai điện trở. Mỗi lần so hai kim bằng một chạm.
   Song song: nguồn 6 V, R₁ = 10 Ω (cùng nhánh A₂), R₂ = 6 Ω (cùng nhánh A₃); A₁ ở mạch chính. Em đọc và nhập ba số.
   Số đo lấy từ bộ giải mạch có sẵn CircuitLab.engine, không viết lại công thức. Giả thiết: dây nối, ampe kế lí tưởng.
   ========================================================================== */
(function () {
  'use strict';
  const K = window.KhungTN, CL = window.CircuitLab; if (!K || !CL) return;
  const hai = (v) => v.toFixed(2).replace('.', ','), mot = (v) => v.toFixed(1).replace('.', ','), RED = '#d4202c', BLK = '#26303a';
  const tron = (x) => { const y = Math.round(Math.abs(x) * 1e4) / 1e4; return y < 5e-4 ? 0 : y; };

  /* ---------- Hàm thuần ---------- */
  const E1 = 12, R1 = [6, 10, 16], CAP = [[0, 1], [0, 2], [1, 2]], KHAY = [2, 1, 0], MAX1 = 1.5;      /* CAP: cặp điện trở trong mạch; KHAY: điện trở còn lại */
  const E2 = 6, R2 = [10, 6], MAX2 = 3, TEN = ['R₁', 'R₂', 'R₃'];
  function noiTiep(dong, a, b) {
    const o = CL.engine.solve({ elements: [{ id: 's', type: 'src', value: E1 }, { id: 'k', type: 'sw', closed: !!dong }, { id: 'a1', type: 'amm' }, { id: 'x', type: 'res', value: a }, { id: 'y', type: 'res', value: b }, { id: 'a2', type: 'amm' }], wires: [['s.a', 'k.a'], ['k.b', 'a1.a'], ['a1.b', 'x.a'], ['x.b', 'y.a'], ['y.b', 'a2.a'], ['a2.b', 's.b']] }).el;
    return [tron(o.a1.I), tron(o.a2.I)];
  }
  function songSong(dong, a, b) {
    const o = CL.engine.solve({ elements: [{ id: 's', type: 'src', value: E2 }, { id: 'k', type: 'sw', closed: !!dong }, { id: 'a1', type: 'amm' }, { id: 'a2', type: 'amm' }, { id: 'a3', type: 'amm' }, { id: 'x', type: 'res', value: a }, { id: 'y', type: 'res', value: b }], wires: [['s.a', 'k.a'], ['k.b', 'a1.a'], ['a1.b', 'a2.a'], ['a1.b', 'a3.a'], ['a2.b', 'x.a'], ['a3.b', 'y.a'], ['x.b', 's.b'], ['y.b', 's.b']] }).el;
    return [tron(o.a1.I), tron(o.a2.I), tron(o.a3.I)];
  }
  function cham(v, I, sai) {
    if (Math.abs(v - I) <= 0.0501) return ''; const i = Math.round(I * 10) / 10, lo = Math.floor(i), k = Math.round((i - lo) * 10);
    return sai < 2 ? 'Chưa khớp. Mỗi vạch nhỏ là 0,1 A, em đọc lại nhé.' : k ? 'Đếm từ số ' + lo + ': kim qua ' + k + ' vạch nhỏ, mỗi vạch 0,1 A.' : 'Kim chỉ đúng số ' + lo + '.';
  }

  /* ---------- Vẽ dụng cụ, dùng chung ---------- */
  const cong = (p, a, b, d, e, q) => 'M' + p + 'C' + [a, b, d, e].join(' ') + ' ' + q;
  function veDo(id, en) {
    const U = (n) => 'url(#' + id + '-' + n + ')', g = (p, s) => '<g transform="translate(' + p[0] + ' ' + p[1] + ')">' + s + '</g>', V = {};
    const lg = (n, ds, x) => '<linearGradient id="' + id + '-' + n + '" ' + (x || 'x2="0" y2="1"') + '>' + ds.map((d) => '<stop offset="' + d[0] + '" stop-color="' + d[1] + '"/>').join('') + '</linearGradient>';
    V.chu = (x, y, v, e, c) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="21"' + (c ? ' style="fill:' + c + '"' : '') + '>' + v + (en && e ? ' <tspan font-weight="600" font-size="17">' + e + '</tspan>' : '') + '</text>';
    V.nen = (B, H) => {
      let van = ''; for (let i = 0; i < 34; i++) { const y = (i + 0.5) * H / 34, k = 6 * Math.sin(i * 2.1); van += '<path d="M0 ' + y + 'C' + [B * 0.3, y + k, B * 0.6, y - k, B, y + k / 2].map((z) => +z.toFixed(1)).join(' ') + '" stroke="#8a5a26" stroke-opacity="' + (0.05 + 0.07 * (i % 3)).toFixed(2) + '" stroke-width="' + (1 + i % 4) + '"/>'; }
      return '<defs>' + lg('go', [[0, '#f3d7a8'], [1, '#d3a368']], 'x2="1" y2="1"') + '<radialGradient id="' + id + '-dong" cx=".35" cy=".3"><stop stop-color="#fff3c0"/><stop offset=".5" stop-color="#e0b04a"/><stop offset="1" stop-color="#9b6d1b"/></radialGradient>' + lg('thau', [[0, '#fff0b8'], [0.5, '#dba83c'], [1, '#94681a']]) + lg('thep', [[0, '#f7fafc'], [0.5, '#d3dce4'], [1, '#a9b7c3']]) + lg('su', [[0, '#ffffff'], [1, '#d8d1c2']]) + lg('den', [[0, '#52606c'], [0.25, '#2b353f'], [1, '#161c22']]) + '</defs>' +
        '<rect width="' + B + '" height="' + H + '" fill="' + U('go') + '"/><g fill="none">' + van + '</g><path d="M' + B * 0.55 + ' 0H' + B * 0.85 + 'L' + B * 0.45 + ' ' + H + 'H' + B * 0.1 + 'Z" fill="#fff" opacity=".13"/>';
    };
    V.coc = (p, c) => g(p, '<ellipse cx="2" cy="5" rx="13" ry="11" fill="#0004"/><circle r="12" fill="' + U('dong') + '" stroke="#7b5613"/><circle r="7.5" fill="' + c + '"/><ellipse cx="-2.5" cy="-3" rx="3" ry="2" fill="#fffc"/>');
    /* dây [đường, màu, số thứ tự dòng điện]: vẽ từ cọc đến cọc, sau đó mới đặt dụng cụ lên */
    V.day = (D) => '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' + D.map((d) => '<path d="' + d[0] + '" transform="translate(3 7)" stroke="#0003" stroke-width="8"/><path d="' + d[0] + '" stroke="' + d[1] + '" stroke-width="7"/><path d="' + d[0] + '" transform="translate(-1 -1.6)" stroke="#fff" stroke-opacity=".38" stroke-width="1.8"/>').join('') + D.map((d) => '<path class="kt-chay" data-i="' + d[2] + '" d="' + d[0] + '" stroke="#fff6b8" stroke-width="4.5" stroke-dasharray="0.1 22"/>').join('') + '</g>';
    V.ampe = (p, i, max, lon) => g(p, '<g class="kt-do" data-a="' + i + '"><rect x="-86" y="-84" width="180" height="166" rx="14" fill="#0004"/><rect x="-92" y="-92" width="184" height="166" rx="14" fill="' + U('thep') + '" stroke="#5f6f7d"/><rect x="-82" y="-82" width="164" height="112" rx="8" fill="#fdfdf8" stroke="#8494a2"/><g transform="translate(0 20)">' + K.mat(max, lon, 'A', 'kA' + i, id) + '</g>' + V.chu(0, 60, 'Ampe kế A' + '₁₂₃'[i - 1], '') + '<rect class="kt-vien" x="-97" y="-97" width="194" height="176" rx="18"/></g>');
    V.nguon = (p, v, sp, sm) => g(p, '<rect x="-90" y="-52" width="188" height="118" rx="12" fill="#0004"/><rect x="-96" y="-60" width="192" height="118" rx="12" fill="' + U('thep') + '" stroke="#5f6f7d"/><rect x="-62" y="-38" width="124" height="52" rx="7" fill="#0c2a1f"/><text y="-1" text-anchor="middle" class="so-den">' + v + ' V</text>' + V.chu(0, 42, 'Nguồn điện', 'Source')) + V.coc(sp, RED) + V.coc(sm, BLK) + '<text x="' + (sp[0] + 24) + '" y="' + (sp[1] + 2) + '" font-size="24" text-anchor="middle">+</text><text x="' + (sm[1] > p[1] ? sm[0] : sm[0] - 24) + '" y="' + (sm[1] > p[1] ? sm[1] - 18 : sm[1] + 2) + '" font-size="26" text-anchor="middle">−</text>';
    V.khoa = (p) => '<g class="kt-k" role="button" tabindex="0" aria-label="Công tắc K">' + g(p, '<rect class="kt-vien" x="-102" y="-56" width="204" height="114" rx="18"/><rect x="-100" y="-58" width="200" height="118" fill="transparent"/><rect x="-88" y="-20" width="186" height="50" rx="10" fill="#0004"/><rect x="-94" y="-26" width="188" height="50" rx="10" fill="' + U('den') + '"/><rect x="30" y="-12" width="14" height="22" rx="3" fill="' + U('thau') + '"/><g transform="translate(-40 0)"><g class="kt-can"><rect y="-5" width="86" height="10" rx="3" fill="' + U('thau') + '" stroke="#7b5613" stroke-width=".8"/><rect x="84" y="-9" width="26" height="18" rx="7" fill="#b3202a"/><rect x="87" y="-7" width="20" height="4" rx="2" fill="#fff" opacity=".5"/></g><circle r="8" fill="' + U('dong') + '" stroke="#7b5613"/></g><text class="kt-kt" y="49" text-anchor="middle" font-size="21"></text>') + '</g>' + V.coc([p[0] - 76, p[1]], RED) + V.coc([p[0] + 78, p[1]], RED);
    V.tro = (t, r, mau) => '<path d="M-74 0H74" stroke="#cdd7df" stroke-width="6" stroke-linecap="round"/><rect x="-60" y="-19" width="126" height="46" rx="10" fill="#0003"/><rect x="-63" y="-24" width="126" height="48" rx="10" fill="' + U('su') + '" stroke="#9b9382"/><rect x="-63" y="-24" width="11" height="48" rx="5" fill="' + mau + '"/><text x="5" y="8" text-anchor="middle" font-size="22">' + t + ' ' + r + ' Ω</text>';
    V.de = (p) => g(p, '<rect x="-106" y="-22" width="224" height="58" rx="12" fill="#0003"/><rect x="-112" y="-30" width="224" height="60" rx="12" fill="' + U('den') + '"/><rect x="-78" y="-20" width="156" height="40" rx="8" fill="#0c141b"/>');
    return V;
  }
  /* Phần chung của hai hình: đổi bố cục theo bề rộng, công tắc, kim, chấm sáng chạy. veHinh(rộng?) → SVG; dien() → mảng số chỉ ampe kế, phần tử 0 là A₁ */
  function canhChung(vung, api, veHinh, dien, max, them) {
    let rong = null, viec = '', raf = 0, cu = 0, I = dien(api.may()); const off = [0, 0, 0], may = () => api.may();
    const ve = () => { vung.innerHTML = veHinh(rong, veDo(api.id, api.en())); const k = vung.querySelector('.kt-k'); k.onclick = () => { may().dong = !may().dong; api.doi(); }; if (them) them.noi(vung); vung.querySelectorAll('.kt-k, .kt-r[role]').forEach((g) => { g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.onclick(); } }; }); };
    function song() {
      const x = may(), svg = vung.querySelector('svg'), kh = vung.closest('.kt'); if (!svg) return; I = dien(x);
      I.forEach((v, i) => kh.querySelectorAll('.kA' + (i + 1)).forEach((n) => { n.style.transform = 'rotate(' + K.goc(v, max) + 'deg)'; }));
      svg.querySelector('.kt-can').style.transform = 'rotate(' + (x.dong ? 0 : -32) + 'deg)'; svg.querySelector('.kt-kt').textContent = 'K ' + (x.dong ? 'đóng' : 'mở') + (api.en() ? (x.dong ? ' · closed' : ' · open') : ''); const k = svg.querySelector('.kt-k'); k.setAttribute('aria-pressed', x.dong); k.classList.toggle('sang', viec === 'k');
      svg.querySelectorAll('.kt-do').forEach((n) => n.classList.toggle('sang', viec === 'a' + n.dataset.a)); svg.querySelectorAll('.kt-chay').forEach((n) => { n.style.display = x.dong ? '' : 'none'; }); if (them) them.song(svg, x, viec, rong);
    }
    const im = window.matchMedia('(prefers-reduced-motion:reduce)');
    const nhip = (t) => { if (!vung.isConnected && cu) { huy(); return; } const d = Math.min(50, t - cu || 0); cu = t; if (may().dong && !im.matches) { I.forEach((v, i) => { off[i] -= d * v * 0.07; }); vung.querySelectorAll('.kt-chay').forEach((n) => { n.style.strokeDashoffset = off[n.dataset.i]; }); } raf = window.requestAnimationFrame(nhip); };
    const doCo = () => { const w = vung.clientWidth; if (!w) return; const r = w >= 560; if (r !== rong) { rong = r; ve(); song(); } }, ro = window.ResizeObserver ? new window.ResizeObserver(doCo) : null; if (ro) ro.observe(vung);
    const huy = () => { window.cancelAnimationFrame(raf); if (ro) ro.disconnect(); };
    raf = window.requestAnimationFrame(nhip);
    return { ve: () => { if (rong === null) rong = (vung.clientWidth || 600) >= 560; ve(); song(); }, capNhat: (v) => { viec = v; song(); }, chinh: () => {}, huy: huy };
  }
  const svg = (B, H, ten, s) => '<svg viewBox="0 0 ' + B + ' ' + H + '" role="group" aria-label="' + ten + '">' + s + '</svg>';
  const dongK = (may) => ({ q: ['Chạm công tắc K để đóng mạch.', 'Tap switch K to close the circuit.'], viec: 'k', nut: ['Đóng mạch', 'Close the circuit'], lam: () => { may.dong = true; } });
  const LUU_Y = ' Chấm sáng trên dây chỉ minh hoạ dòng điện. Dây nối và ampe kế được coi là lí tưởng. Mô phỏng không thay thực hành thật; không dùng điện ổ cắm để làm thí nghiệm.';
  const ketDoan = (d) => 'Dự đoán lúc đầu của em ' + (d ? 'đúng' : 'chưa đúng, nhưng thí nghiệm đã cho em câu trả lời') + '.';

  /* ---------- 1. Nối tiếp ---------- */
  const MAU = ['#2f9e6e', '#e08a1e', '#c0392b'], diNT = (m) => noiTiep(m.dong, R1[CAP[m.c][0]], R1[CAP[m.c][1]]);
  const CHO = { true: { o: [[720, 92], [720, 312]], khay: [720, 458] }, false: { o: [[240, 56], [240, 156]], khay: [240, 722] } };
  function hinhNT(w, V) {
    const o = CHO[w].o, t = CHO[w].khay, tr = (p) => [p[0] - 100, p[1]], ph = (p) => [p[0] + 100, p[1]], A = (p, d) => [p[0] + 92 * d, p[1] + 40];
    const B = w ? 920 : 480, H = w ? 520 : 772, s = w ? [132, 352] : [112, 606], k = w ? [150, 92] : [352, 596], a1 = w ? [400, 116] : [358, 328], a2 = w ? [400, 336] : [122, 328];
    const sp = w ? [78, 280] : [166, 534], sm = w ? [240, 376] : [58, 534], kl = [k[0] - 76, k[1]], kr = [k[0] + 78, k[1]];
    const D = w ? [[cong(sp, 40, 200, 26, 130, kl), RED, 0], [cong(kr, 268, 92, 262, 150, A(a1, -1)), RED, 0], [cong(A(a1, 1), 548, 160, 556, 92, tr(o[0])), RED, 0], [cong(ph(o[0]), 905, 110, 905, 294, ph(o[1])), RED, 0], [cong(tr(o[1]), 556, 312, 550, 374, A(a2, 1)), BLK, 0], [cong(A(a2, -1), 280, 376, 270, 376, sm), BLK, 0]]
      : [[cong(sp, 190, 490, 232, 585, kl), RED, 0], ['M' + kr + 'C478 590 476 500 420 486C360 470 242 480 242 420C242 390 250 368 ' + A(a1, -1), RED, 0], [cong(A(a1, 1), 482, 330, 482, 60, ph(o[0])), RED, 0], [cong(tr(o[0]), 76, 62, 76, 150, tr(o[1])), RED, 0], ['M' + ph(o[1]) + 'C400 166 400 214 330 216C262 218 240 226 238 290C237 330 232 362 ' + A(a2, 1), BLK, 0], [cong(A(a2, -1), 4, 400, 14, 510, sm), BLK, 0]];
    return svg(B, H, 'Mạch nối tiếp, Hình 12.2', V.nen(B, H) + V.day(D) + V.nguon(s, E1, sp, sm) + V.khoa(k) + V.ampe(a1, 1, MAX1, 0.5) + V.coc(A(a1, -1), RED) + V.coc(A(a1, 1), BLK) + V.ampe(a2, 2, MAX1, 0.5) + (w ? V.coc(A(a2, 1), RED) + V.coc(A(a2, -1), BLK) : V.coc(A(a2, 1), RED) + V.coc(A(a2, -1), BLK)) +
      o.map((p) => V.de(p) + V.coc(tr(p), BLK) + V.coc(ph(p), BLK)).join('') + '<rect x="' + (t[0] - 92) + '" y="' + (t[1] - 42) + '" width="184" height="84" rx="18" fill="#7a4a1c" opacity=".22"/><rect x="' + (t[0] - 84) + '" y="' + (t[1] - 34) + '" width="168" height="68" rx="14" fill="none" stroke="#7a4a1c" stroke-opacity=".55" stroke-width="2" stroke-dasharray="6 6"/>' +
      R1.map((r, i) => '<g class="kt-r" data-r="' + i + '" role="button" tabindex="0" aria-label="Điện trở ' + TEN[i] + ', ' + r + ' ôm"><rect x="-76" y="-40" width="152" height="80" fill="transparent"/><rect class="kt-vien" x="-80" y="-36" width="160" height="72" rx="16"/>' + V.tro(TEN[i], r, MAU[i]) + '</g>').join(''));
  }
  const canhNT = (vung, api) => canhChung(vung, api, hinhNT, diNT, MAX1, {
    /* chạm điện trở ở khay: lắp vào đúng cặp của lần đang đo; không đang đo thì sang cặp kế tiếp */
    noi: (v) => v.querySelectorAll('.kt-r').forEach((g) => { g.onclick = () => { const m = api.may(), i = +g.dataset.r, l = api.lan(); if (KHAY[m.c] !== i) return; m.c = l >= 0 && CAP[l].includes(i) ? l : CAP.findIndex((c, j) => j !== m.c && c.includes(i)); api.doi(); }; }),
    song: (s, m, viec, w) => s.querySelectorAll('.kt-r').forEach((g, i) => { const j = CAP[m.c].indexOf(i), p = j < 0 ? CHO[w].khay : CHO[w].o[j]; g.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; g.setAttribute('aria-disabled', j >= 0); g.style.cursor = j < 0 ? 'pointer' : 'default'; g.classList.toggle('sang', viec === 'r' + i); })
  });
  const hop = (c) => CAP[c].map((i) => TEN[i]).join(' và '), SO2 = [['A₁ lớn hơn', 'A₁ is larger'], ['Bằng nhau', 'They are equal'], ['A₂ lớn hơn', 'A₂ is larger']];
  const KB1 = {
    ten: ['Đoạn mạch nối tiếp', 'A series circuit'], tenBang: 'Bảng 12.1', tenDoThi: 'Biểu đồ số chỉ A₁ và A₂ với ba cặp điện trở', nhan: 'I', donVi: 'A', muc: [0, 1, 2], meo: 'Chạm một ô ở hàng So sánh để làm lại lần đó.',
    ghiChu: 'Theo KHTN 9, Bài 12, Hình 12.2 và Bảng 12.1. Mặt ampe kế vẽ thang 1,5 A cho dễ nhìn. Với R₁ và R₃, 12 : 22 ≈ 0,545 A; app làm tròn 0,55, SGK ghi 0,54.' + LUU_Y,
    may: () => ({ dong: false, c: 0 }), canh: canhNT, giaTri: (m) => diNT(m)[0],
    duDoan: { q: ['Dự đoán: dòng điện sau hai điện trở thế nào so với lúc trước khi qua?', 'Predict: how does the current after the two resistors compare with before?'], chon: [['Nhỏ hơn', 'Smaller'], ['Bằng nhau', 'The same'], ['Lớn hơn', 'Larger']], dung: 1 },
    viec: (m, r) => {
      if (!m.dong) return dongK(m);
      if (m.c !== r) { const x = KHAY[m.c]; return { q: CAP[r].includes(x) ? ['Chạm ' + TEN[x] + ' để thay vào mạch.', 'Tap ' + TEN[x] + ' to put it in the circuit.'] : ['Lắp ' + hop(r) + ' vào mạch.', 'Put ' + hop(r).replace('và', 'and') + ' in the circuit.'], viec: CAP[r].includes(x) ? 'r' + x : '', nut: ['Lắp ' + hop(r), 'Use ' + hop(r).replace('và', 'and')], lam: () => { m.c = r; } }; }
      return { san: true, q: ['Với ' + hop(r) + ', hai ampe kế chỉ thế nào?', 'With ' + hop(r).replace('và', 'and') + ', how do the two readings compare?'], chon: SO2, dung: 1, sai: 'Nhìn hai mặt ampe kế phóng to: hai kim có chỉ cùng một vạch không?',
        phong: '<div class="kt-doi">' + [1, 2].map((i) => '<figure><figcaption>A' + '₁₂'[i - 1] + '</figcaption>' + K.phong(MAX1, 0.5, 'A', 'kA' + i, 'kt-m', 'Mặt ampe kế A' + i + ' phóng to') + '</figure>').join('') + '</div>' };
    },
    nhanXet: [
      { q: ['Trong mạch nối tiếp, dòng điện ở các vị trí thế nào?', 'In a series circuit, how is the current at different points?'], chon: [['Nhỏ dần', 'It gets smaller'], ['Như nhau', 'It is the same'], ['Lớn dần', 'It gets larger']], dung: 1, goiY: 'So hàng A₁ và A₂ trong bảng.' },
      { q: ['Dòng điện nhỏ nhất khi mạch có cặp nào?', 'Which pair gives the smallest current?'], chon: [['R₁ và R₂', 'R₁ and R₂'], ['R₁ và R₃', 'R₁ and R₃'], ['R₂ và R₃', 'R₂ and R₃']], dung: 2, goiY: 'Tìm cột thấp nhất trên biểu đồ.' },
      { q: ['Với R₁ và R₂: 12 V chia 0,75 A được 16 Ω. Số 16 Ω bằng gì?', 'With R₁ and R₂: 12 V ÷ 0.75 A = 16 Ω. What does 16 Ω equal?'], chon: [['R₁ cộng R₂', 'R₁ plus R₂'], ['R₂ trừ R₁', 'R₂ minus R₁'], ['R₁ nhân R₂', 'R₁ times R₂']], dung: 0, goiY: 'R₁ = 6 Ω, R₂ = 10 Ω. Em thử cộng lại.' }],
    ketLuan: (so, d) => ({ q: ['Trong đoạn mạch nối tiếp, dòng điện có giá trị như nhau tại mọi điểm. Điện trở không làm dòng điện “hao” đi.', 'In a series circuit, the current is the same at every point. Resistors do not use up the current.'], goiY: ketDoan(d) }),
    them: [{ href: '#/thi-nghiem/circ-parallel', chu: 'Làm tiếp: Đoạn mạch song song' }],
    bang: (S) => [{ ten: 'Cặp', o: CAP.map((c) => c.map((i) => TEN[i]).join(', ')) }, { ten: 'So sánh', doLai: true, o: S.so.map((v) => (v === null ? '' : 'Bằng')) }, { ten: 'A₁ (A)', o: S.so.map((v) => (v === null ? '' : hai(v))) }, { ten: 'A₂ (A)', o: S.so.map((v, i) => (v === null ? '' : hai(diNT({ dong: true, c: i })[1]))) }],
    doThi: (S) => {
      const Y = (i) => 176 - i * 185; let s = '<path d="M44 14V176H318" class="truc"/><text x="52" y="18">I (A)</text>'; [0.2, 0.4, 0.6, 0.8].forEach((i) => { s += '<path d="M44 ' + Y(i) + 'H306" class="luoi"/><text x="37" y="' + (Y(i) + 5) + '" text-anchor="end">' + K.so(i) + '</text>'; });
      S.so.forEach((v, j) => { const x = 58 + j * 86; if (v !== null) [v, diNT({ dong: true, c: j })[1]].forEach((y, i) => { s += '<rect x="' + (x + i * 32) + '" y="' + Y(y) + '" width="29" height="' + (176 - Y(y)) + '" rx="5" class="' + (i ? 'cot2' : 'cot') + '"/><text x="' + (x + 14 + i * 32) + '" y="194" text-anchor="middle">A' + '₁₂'[i] + '</text>'; }); s += '<text x="' + (x + 31) + '" y="216" text-anchor="middle">' + CAP[j].map((i) => TEN[i]).join(', ') + '</text>'; }); return s;
    }
  };

  /* ---------- 2. Song song ---------- */
  const diSS = (m) => songSong(m.dong, R2[0], R2[1]), A3 = ['A₁', 'A₂', 'A₃'];
  function hinhSS(w, V) {
    const A = (p, d) => [p[0] + 92 * d, p[1] + 40], R = (p, d) => [p[0] + 78 * d, p[1]];
    const B = w ? 1000 : 520, H = w ? 560 : 872, s = w ? [132, 372] : [278, 790], k = w ? [150, 92] : [160, 60], a1 = w ? [390, 116] : [396, 122], a2 = w ? [650, 116] : [160, 384], a3 = w ? [650, 386] : [396, 384], x = w ? [854, 156] : [160, 560], y = w ? [854, 426] : [396, 560], M = w ? [520, 296] : [278, 262], N = w ? [962, 296] : [278, 646];
    const sp = w ? [78, 300] : [222, 718], sm = w ? [240, 396] : [334, 718], kl = [k[0] - 76, k[1]], kr = [k[0] + 78, k[1]];
    const D = w ? [[cong(sp, 40, 220, 26, 130, kl), RED, 0], [cong(kr, 262, 92, 252, 150, A(a1, -1)), RED, 0], [cong(A(a1, 1), 512, 160, 520, 230, M), RED, 0], [cong(M, 520, 230, 528, 160, A(a2, -1)), RED, 1], [cong(M, 520, 370, 528, 426, A(a3, -1)), RED, 2], [cong(A(a2, 1), 755, 156, 765, 156, R(x, -1)), RED, 1], [cong(A(a3, 1), 755, 426, 765, 426, R(y, -1)), RED, 2], [cong(R(x, 1), 960, 160, 962, 230, N), BLK, 1], [cong(R(y, 1), 960, 424, 962, 370, N), BLK, 2], ['M' + N + 'C1000 340 992 520 930 524H300C250 524 240 470 ' + sm, BLK, 0]]
      : [['M' + sp + 'C215 690 20 700 20 620V160C20 90 40 62 ' + kl, RED, 0], [cong(kr, 290, 66, 268, 150, A(a1, -1)), RED, 0], ['M' + A(a1, 1) + 'C512 180 506 226 440 232C380 236 330 240 ' + M, RED, 0], [cong(M, 278, 330, 270, 380, A(a2, 1)), RED, 1], [cong(M, 278, 330, 284, 380, A(a3, -1)), RED, 2], [cong(A(a2, -1), 40, 440, 44, 550, R(x, -1)), RED, 1], [cong(A(a3, 1), 514, 440, 512, 550, R(y, 1)), RED, 2], [cong(R(x, 1), 262, 562, 274, 600, N), BLK, 1], [cong(R(y, -1), 294, 562, 282, 600, N), BLK, 2], [cong(N, 280, 680, 330, 680, sm), BLK, 0]];
    const nut = (p, t, dx, dy) => '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><ellipse cx="2" cy="4" rx="11" ry="9" fill="#0004"/><circle r="10" fill="#26303a" stroke="#fff" stroke-width="2"/><text x="' + dx + '" y="' + dy + '" text-anchor="middle" font-size="24">' + t + '</text></g>';
    return svg(B, H, 'Mạch song song, Hình 12.4', V.nen(B, H) + V.day(D) + V.nguon(s, E2, sp, sm) + V.khoa(k) + [a1, a2, a3].map((p, i) => V.ampe(p, i + 1, MAX2, 1)).join('') + V.coc(A(a1, -1), RED) + V.coc(A(a1, 1), BLK) + (w ? V.coc(A(a2, -1), RED) + V.coc(A(a2, 1), BLK) : V.coc(A(a2, 1), RED) + V.coc(A(a2, -1), BLK)) + V.coc(A(a3, -1), RED) + V.coc(A(a3, 1), BLK) +
      [x, y].map((p, i) => '<g transform="translate(' + p[0] + ' ' + p[1] + ')">' + V.tro(TEN[i], R2[i], MAU[i]) + '</g>' + V.coc(R(p, -1), BLK) + V.coc(R(p, 1), BLK)).join('') + nut(M, 'M', w ? -26 : -26, w ? 8 : 6) + nut(N, 'N', w ? -28 : -28, 8));
  }
  const KB2 = {
    ten: ['Đoạn mạch song song', 'A parallel circuit'], tenBang: 'Bảng 12.2', tenDoThi: 'Biểu đồ so A₁ với A₂ chồng lên A₃', nhan: 'I', donVi: 'A', muc: [0, 1, 2], meo: 'Chạm một số để đo lại.',
    ghiChu: 'Theo KHTN 9, Bài 12, Hình 12.4 và Bảng 12.2. M, N là hai điểm chung của hai nhánh.' + LUU_Y,
    may: () => ({ dong: false }), canh: (v, api) => canhChung(v, api, hinhSS, diSS, MAX2), cham: (v, m, r, sai) => cham(v, diSS(m)[r], sai),
    duDoan: { q: ['Dự đoán: số chỉ A₁ ở mạch chính liên hệ thế nào với A₂, A₃?', 'Predict: how is A₁ in the main line related to A₂ and A₃?'], chon: [['Ba số bằng nhau', 'All three are equal'], ['A₁ bằng A₂ cộng A₃', 'A₁ equals A₂ plus A₃'], ['A₁ nhỏ nhất', 'A₁ is the smallest']], dung: 1 },
    viec: (m, r) => {
      if (!m.dong) return dongK(m);
      return { san: true, viec: 'a' + (r + 1), q: [['Ampe kế A₁ ở mạch chính chỉ bao nhiêu?', 'What does A₁ in the main line read?'], ['Ampe kế A₂ ở nhánh có R₁ chỉ bao nhiêu?', 'What does A₂ in the R₁ branch read?'], ['Ampe kế A₃ ở nhánh có R₂ chỉ bao nhiêu?', 'What does A₃ in the R₂ branch read?']][r], phong: '<div class="kt-doi"><figure><figcaption>' + A3[r] + '</figcaption>' + K.phong(MAX2, 1, 'A', 'kA' + (r + 1), 'kt-m', 'Mặt ampe kế ' + A3[r] + ' phóng to, giới hạn 3 A, vạch nhỏ 0,1 A') + '</figure></div>' };
    },
    nhanXet: [
      { q: ['Cộng A₂ với A₃. Tổng đó so với A₁ thế nào?', 'Add A₂ and A₃. How does the sum compare with A₁?'], chon: [['Nhỏ hơn A₁', 'Smaller than A₁'], ['Bằng A₁', 'Equal to A₁'], ['Lớn hơn A₁', 'Larger than A₁']], dung: 1, goiY: 'Nhìn biểu đồ: hai cột có cao bằng nhau không?' },
      { q: ['Nhánh nào có dòng điện lớn hơn?', 'Which branch has the larger current?'], chon: [['Nhánh R₁ = 10 Ω', 'The 10 Ω branch'], ['Nhánh R₂ = 6 Ω', 'The 6 Ω branch'], ['Hai nhánh như nhau', 'Both are equal']], dung: 1, goiY: 'A₂ cùng nhánh với R₁, A₃ cùng nhánh với R₂. So hai số đó.' },
      { q: ['6 V chia 1,6 A được 3,75 Ω. So với từng điện trở, số này thế nào?', '6 V ÷ 1.6 A = 3.75 Ω. How does this compare with each resistor?'], chon: [['Nhỏ hơn cả hai', 'Smaller than both'], ['Ở giữa hai số', 'Between the two'], ['Lớn hơn cả hai', 'Larger than both']], dung: 0, goiY: 'So 3,75 với 10 và với 6.' }],
    ketLuan: (so, d) => ({ q: ['Trong đoạn mạch song song, dòng điện mạch chính bằng tổng dòng điện các nhánh. Nhánh có điện trở nhỏ hơn thì dòng điện lớn hơn.', 'In a parallel circuit, the main current equals the sum of the branch currents. The branch with less resistance has more current.'], goiY: ketDoan(d) }),
    them: [{ href: '#/thi-nghiem/circ-tu-lap', chu: 'Tự lắp mạch điện' }],
    bang: (S) => [{ ten: 'Vị trí', o: A3 }, { ten: 'I (A)', doLai: true, o: S.so.map((v) => (v === null ? '' : mot(v))) }],
    doThi: (S) => {
      const Y = (i) => 186 - i * 92; let s = '<path d="M44 14V186H318" class="truc"/><text x="52" y="18">I (A)</text>'; [0.5, 1, 1.5].forEach((i) => { s += '<path d="M44 ' + Y(i) + 'H306" class="luoi"/><text x="37" y="' + (Y(i) + 5) + '" text-anchor="end">' + K.so(i) + '</text>'; });
      const cot = (x, tu, v, c, t) => '<rect x="' + x + '" y="' + Y(tu + v) + '" width="76" height="' + (Y(tu) - Y(tu + v)) + '" rx="5" class="' + c + '"/><text x="' + (x + 38) + '" y="' + ((Y(tu) + Y(tu + v)) / 2 + 6) + '" text-anchor="middle" class="trang">' + t + ' ' + mot(v) + '</text>';
      if (S.so[0] !== null) s += cot(76, 0, S.so[0], 'cot', 'A₁'); if (S.so[1] !== null) s += cot(198, 0, S.so[1], 'cot2', 'A₂'); if (S.so[2] !== null) s += cot(198, S.so[1] === null ? 0 : S.so[1], S.so[2], 'cot3', 'A₃');
      return s + '<text x="114" y="208" text-anchor="middle">Mạch chính</text><text x="236" y="208" text-anchor="middle">Hai nhánh</text>';
    }
  };

  window.TnMach = { noiTiep, songSong, cham, R1, R2, CAP, KHAY, KB1, KB2 };
  window.LabSims = Object.assign(window.LabSims || {}, {
    'circ-series': { khung: true, fn: (b) => K.dung(b, KB1), vi: 'Đoạn mạch nối tiếp (Hình 12.2)', en: 'A series circuit (Figure 12.2)', intro: '' },
    'circ-parallel': { khung: true, fn: (b) => K.dung(b, KB2), vi: 'Đoạn mạch song song (Hình 12.4)', en: 'A parallel circuit (Figure 12.4)', intro: '' }
  });
})();

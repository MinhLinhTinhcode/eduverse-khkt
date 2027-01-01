/* ==========================================================================
   ĐIỆN TRỞ VÀ ĐỘ SÁNG BÓNG ĐÈN (circ-h111)  ·  KHTN 9, Bài 11, Hình 11.1 và Bảng 11.1 (SGK trang 53, 54).
   Kịch bản cho js/khung-tn.js: đóng K, rồi chạm R₂, R₃ để thay vào mạch; mỗi lần so độ sáng bằng một chạm. Bản nháp, chờ giáo viên duyệt.
   Số đo lấy từ bộ giải mạch có sẵn CircuitLab.engine, không viết lại công thức.
   Giả thiết: nguồn 12 V; bóng 2,5 V – 0,4 A coi như điện trở không đổi 6,25 Ω; dây nối, ampe kế lí tưởng.
   Trị số R₁ = 24 Ω, R₂ = 36 Ω, R₃ = 48 Ω do app chọn để đèn không vượt định mức [CẦN GIÁO VIÊN DUYỆT].
   ========================================================================== */
(function () {
  'use strict';
  const K = window.KhungTN, CL = window.CircuitLab; if (!K || !CL) return;
  const E = 12, RD = 6.25, UD = 2.5, R = [24, 36, 48], AMAX = 0.6, TEN = ['R₁', 'R₂', 'R₃'], hai = (v) => v.toFixed(2).replace('.', ',');

  /* ---------- Hàm thuần ---------- */
  /* Đóng hay mở K, điện trở r (Ω) → ampe kế I (A), hiệu điện thế hai đầu đèn U (V), độ sáng sang = P/P định mức (0 đến 1) */
  function doMach(dong, r) {
    const o = CL.engine.solve({ elements: [{ id: 's', type: 'src', value: E }, { id: 'k', type: 'sw', closed: !!dong }, { id: 'l', type: 'res', value: RD }, { id: 'a', type: 'amm' }, { id: 'r', type: 'res', value: r }], wires: [['s.a', 'k.a'], ['k.b', 'l.a'], ['l.b', 'a.a'], ['a.b', 'r.a'], ['r.b', 's.b']] }).el;
    const tron = (x) => { const y = Math.round(Math.abs(x) * 1e4) / 1e4; return y < 5e-4 ? 0 : y; }, I = tron(o.a.I), U = tron(o.l.V); return { I: I, U: U, sang: Math.min(1, U * I / (UD * UD / RD)) };
  }
  const san = (may, r) => r >= 0 && may.dong && may.r === r;

  /* ---------- Hình dụng cụ ---------- */
  function canh(vung, api) {
    const id = api.id, RED = '#d4202c', BLK = '#26303a', U = (n) => 'url(#' + id + '-' + n + ')'; let rong = null, o = null, viec = '', raf = 0, cu = 0, off = 0, m = doMach(false, R[0]);
    const may = () => api.may(), chu = (x, y, v, e, c) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="20"' + (c ? ' style="fill:' + c + '"' : '') + '>' + v + (api.en() ? ' <tspan font-weight="600" font-size="17">' + e + '</tspan>' : '') + '</text>';
    const coc = (p, c) => '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><ellipse cx="2" cy="5" rx="13" ry="11" fill="#0004"/><circle r="12" fill="' + U('dong') + '" stroke="#7b5613"/><circle r="7.5" fill="' + c + '"/><ellipse cx="-2.5" cy="-3" rx="3" ry="2" fill="#fffc"/></g>';
    const c = (p, a, b, d, e, q) => 'M' + p + 'C' + [a, b, d, e].join(' ') + ' ' + q;
    function ve() {
      const w = rong; o = w ? { vb: [920, 540], src: [132, 318], k: [148, 92], den: [420, 226], a: [760, 128], o: [560, 340], khay: [[330, 478], [540, 478], [750, 478]] } : { vb: [480, 706], src: [352, 462], k: [122, 452], den: [122, 226], a: [352, 122], o: [240, 330], khay: [[88, 628], [240, 628], [392, 628]] };
      const B = o.vb[0], H = o.vb[1], [sx, sy] = o.src, [kx, ky] = o.k, [dx, dy] = o.den, [ax, ay] = o.a, [ox, oy] = o.o;
      const kl = [kx - 76, ky], kr = [kx + 78, ky], dl = [dx - 74, dy], dr = [dx + 74, dy], al = [ax - 92, ay + 40], ar = [ax + 92, ay + 40], ol = [ox - 100, oy], or = [ox + 100, oy];
      const sp = w ? [sx - 54, sy - 72] : [sx + 56, sy - 72], sm = w ? [sx + 108, sy + 22] : [sx - 56, sy - 72];
      /* rộng: nguồn → K → đèn → ampe kế → R → nguồn. Hẹp: nguồn → ampe kế → đèn → K → R → nguồn. Mạch nối tiếp nên thứ tự không đổi số đo */
      const D = w ? [[c(sp, sp[0] - 40, 180, 30, 150, kl), RED], [c(kr, 280, 92, 290, 210, dl), RED], [c(dr, 560, 240, 600, 190, al), RED], [c(ar, 905, 220, 850, 350, or), BLK], [c(ol, 380, 350, 330, 380, sm), BLK]]
        : [[c(sp, 470, 380, 474, 230, ar), RED], [c(al, 236, 190, 226, 232, dr), RED], [c(dl, 8, 250, 8, 400, kl), RED], [c(kr, 232, 440, 110, 390, ol), BLK], [c(or, 372, 340, 300, 350, sm), BLK]];
      const day = (d) => '<path d="' + d[0] + '" transform="translate(3 7)" stroke="#0003" stroke-width="8"/><path d="' + d[0] + '" stroke="' + d[1] + '" stroke-width="7"/><path d="' + d[0] + '" transform="translate(-1 -1.6)" stroke="#fff" stroke-opacity=".38" stroke-width="1.8"/>';
      let van = ''; for (let i = 0; i < 34; i++) { const y = (i + 0.5) * H / 34, k = 6 * Math.sin(i * 2.1); van += '<path d="M0 ' + y + 'C' + [B * 0.3, y + k, B * 0.6, y - k, B, y + k / 2].map((z) => +z.toFixed(1)).join(' ') + '" stroke="#8a5a26" stroke-opacity="' + (0.05 + 0.07 * (i % 3)).toFixed(2) + '" stroke-width="' + (1 + i % 4) + '"/>'; }
      const lg = (n, ds, x) => '<linearGradient id="' + id + '-' + n + '" ' + (x || 'x2="0" y2="1"') + '>' + ds.map((d) => '<stop offset="' + d[0] + '" stop-color="' + d[1] + '"/>').join('') + '</linearGradient>';
      const ky0 = o.khay[0][1];
      vung.innerHTML = '<svg viewBox="0 0 ' + B + ' ' + H + '" role="group" aria-label="Mạch điện Hình 11.1"><defs>' + lg('go', [[0, '#f3d7a8'], [1, '#d3a368']], 'x2="1" y2="1"') + '<radialGradient id="' + id + '-dong" cx=".35" cy=".3"><stop stop-color="#fff3c0"/><stop offset=".5" stop-color="#e0b04a"/><stop offset="1" stop-color="#9b6d1b"/></radialGradient>' +
        '<radialGradient id="' + id + '-quang"><stop stop-color="#fff7c8"/><stop offset=".3" stop-color="#ffdf63" stop-opacity=".85"/><stop offset=".65" stop-color="#ffb52e" stop-opacity=".3"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient><radialGradient id="' + id + '-am"><stop stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffe27a" stop-opacity=".92"/><stop offset=".85" stop-color="#ffc13d" stop-opacity=".6"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient><radialGradient id="' + id + '-kinh" cx=".36" cy=".3"><stop stop-color="#fff" stop-opacity=".75"/><stop offset=".5" stop-color="#cfe3f0" stop-opacity=".25"/><stop offset="1" stop-color="#a9c6da" stop-opacity=".45"/></radialGradient><clipPath id="' + id + '-hop"><rect x="-104" y="-206" width="208" height="186" rx="18"/></clipPath>' +
        lg('thau', [[0, '#fff0b8'], [0.5, '#dba83c'], [1, '#94681a']]) + lg('thep', [[0, '#f7fafc'], [0.5, '#d3dce4'], [1, '#a9b7c3']]) + lg('su', [[0, '#ffffff'], [1, '#d8d1c2']]) + lg('den', [[0, '#52606c'], [0.25, '#2b353f'], [1, '#161c22']]) + lg('toi', [[0, '#14283c'], [1, '#0a1726']]) + '</defs>' +
        '<rect width="' + B + '" height="' + H + '" fill="' + U('go') + '"/><g fill="none">' + van + '</g><path d="M' + B * 0.55 + ' 0H' + B * 0.85 + 'L' + B * 0.45 + ' ' + H + 'H' + B * 0.1 + 'Z" fill="#fff" opacity=".13"/>' +
        /* đèn đặt trước tấm nền tối để thấy rõ sáng, tối */
        '<g transform="translate(' + dx + ' ' + dy + ')"><rect x="-98" y="-198" width="208" height="186" rx="18" fill="#0003"/><rect x="-104" y="-206" width="208" height="186" rx="18" fill="' + U('toi') + '" stroke="#50677b"/><g clip-path="url(#' + id + '-hop)"><circle class="td-quang" cy="-116" r="150" fill="' + U('quang') + '"/></g></g>' +
        '<g fill="none" stroke-linecap="round">' + D.map(day).join('') + D.map((d) => '<path class="kt-chay" d="' + d[0] + '" stroke="#fff6b8" stroke-width="4.5" stroke-dasharray="0.1 22"/>').join('') + '</g>' +
        '<g transform="translate(' + dx + ' ' + dy + ')"><rect x="-78" y="-16" width="168" height="52" rx="11" fill="#0004"/><rect x="-84" y="-22" width="168" height="50" rx="11" fill="' + U('den') + '"/><path d="M-22 -22V-50H22V-22Z" fill="' + U('thau') + '" stroke="#7b5613"/><path d="M-22 -42H22M-22 -32H22" stroke="#7b5613" stroke-width="2"/>' +
        '<circle cy="-112" r="56" fill="' + U('kinh') + '" stroke="#dcecf6" stroke-width="2"/><path d="M-10 -52L-16 -108M10 -52L16 -108" stroke="#c6d3dd" stroke-width="2.5" fill="none"/><circle class="td-quang" cy="-112" r="62" fill="' + U('am') + '"/><path class="td-toc" d="M-16 -108q4 -14 8 0t8 0t8 0t8 0" fill="none" stroke-width="4" stroke-linecap="round"/><ellipse cx="-20" cy="-134" rx="13" ry="8" fill="#fff" opacity=".7" transform="rotate(-32 -20 -134)"/>' + chu(0, 52, 'Bóng đèn 2,5 V', 'Bulb') + '</g>' + coc(dl, w ? RED : RED) + coc(dr, RED) +
        '<g transform="translate(' + ax + ' ' + ay + ')"><rect x="-86" y="-84" width="180" height="166" rx="14" fill="#0004"/><rect x="-92" y="-92" width="184" height="166" rx="14" fill="' + U('thep') + '" stroke="#5f6f7d"/><rect x="-82" y="-82" width="164" height="112" rx="8" fill="#fdfdf8" stroke="#8494a2"/><g transform="translate(0 20)">' + K.mat(AMAX, 0.2, 'A', 'kA', id) + '</g>' + chu(0, 60, 'Ampe kế', 'Ammeter') + '</g>' + coc(al, w ? RED : BLK) + coc(ar, w ? BLK : RED) +
        '<g transform="translate(' + sx + ' ' + sy + ')"><rect x="-90" y="-52" width="188" height="118" rx="12" fill="#0004"/><rect x="-96" y="-60" width="192" height="118" rx="12" fill="' + U('thep') + '" stroke="#5f6f7d"/><rect x="-62" y="-38" width="124" height="52" rx="7" fill="#0c2a1f"/><text y="-1" text-anchor="middle" class="so-den">12 V</text>' + chu(0, 42, 'Nguồn điện', 'Source') + '</g>' + coc(sp, RED) + coc(sm, BLK) + '<text x="' + (w ? sp[0] + 24 : sp[0] - 26) + '" y="' + (sp[1] - 4) + '" font-size="24" text-anchor="middle">+</text><text x="' + (w ? sm[0] + 4 : sm[0] + 26) + '" y="' + (w ? sm[1] - 20 : sm[1] - 2) + '" font-size="26" text-anchor="middle">−</text>' +
        '<g class="kt-k" role="button" tabindex="0" aria-label="Công tắc K"><g transform="translate(' + kx + ' ' + ky + ')"><rect class="kt-vien" x="-102" y="-60" width="204" height="118" rx="18"/><rect x="-100" y="-62" width="200" height="122" fill="transparent"/><rect x="-88" y="-20" width="186" height="50" rx="10" fill="#0004"/><rect x="-94" y="-26" width="188" height="50" rx="10" fill="' + U('den') + '"/><rect x="30" y="-12" width="14" height="22" rx="3" fill="' + U('thau') + '"/><g transform="translate(-40 0)"><g class="kt-can"><rect y="-5" width="86" height="10" rx="3" fill="' + U('thau') + '" stroke="#7b5613" stroke-width=".8"/><rect x="84" y="-9" width="26" height="18" rx="7" fill="#b3202a"/><rect x="87" y="-7" width="20" height="4" rx="2" fill="#fff" opacity=".5"/></g><circle r="8" fill="' + U('dong') + '" stroke="#7b5613"/></g><text class="kt-kt" y="48" text-anchor="middle" font-size="20"></text></g></g>' + coc(kl, RED) + coc(kr, w ? RED : BLK) +
        /* chỗ lắp điện trở */
        '<g transform="translate(' + ox + ' ' + oy + ')"><rect x="-106" y="-22" width="224" height="58" rx="12" fill="#0003"/><rect x="-112" y="-30" width="224" height="60" rx="12" fill="' + U('den') + '"/><rect x="-78" y="-20" width="156" height="40" rx="8" fill="#0c141b"/></g>' + coc(ol, BLK) + coc(or, BLK) +
        '<g><rect x="' + (o.khay[0][0] - 84) + '" y="' + (ky0 - 44) + '" width="' + (o.khay[2][0] - o.khay[0][0] + 168) + '" height="88" rx="18" fill="#7a4a1c" opacity=".22"/>' + o.khay.map((p) => '<rect x="' + (p[0] - 68) + '" y="' + (p[1] - 28) + '" width="136" height="56" rx="12" fill="none" stroke="#7a4a1c" stroke-opacity=".55" stroke-width="2" stroke-dasharray="6 6"/>').join('') + '</g>' +
        R.map((r, i) => '<g class="kt-r" data-r="' + i + '" role="button" tabindex="0" aria-label="Điện trở ' + TEN[i] + ', ' + r + ' ôm. Chạm để lắp vào mạch"><rect x="-74" y="-40" width="148" height="80" fill="transparent"/><rect class="kt-vien" x="-76" y="-36" width="152" height="72" rx="16"/><path d="M-74 0H74" stroke="#cdd7df" stroke-width="6" stroke-linecap="round"/><rect x="-60" y="-19" width="126" height="46" rx="10" fill="#0003"/><rect x="-63" y="-24" width="126" height="48" rx="10" fill="' + U('su') + '" stroke="#9b9382"/><rect x="-63" y="-24" width="11" height="48" rx="5" fill="' + ['#2f9e6e', '#e08a1e', '#c0392b'][i] + '"/><text x="5" y="8" text-anchor="middle" font-size="22">' + TEN[i] + ' ' + r + ' Ω</text></g>').join('') + '</svg>';
      vung.querySelectorAll('.kt-k, .kt-r').forEach((g) => { g.onclick = () => { if (g.dataset.r === undefined) may().dong = !may().dong; else may().r = +g.dataset.r; api.doi(); }; g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.onclick(); } }; });
    }
    function song() {
      const x = may(), svg = vung.querySelector('svg'); if (!svg) return; m = doMach(x.dong, R[x.r]);
      svg.querySelectorAll('.kt-r').forEach((g, i) => { const p = i === x.r ? o.o : o.khay[i]; g.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; g.setAttribute('aria-pressed', i === x.r); g.classList.toggle('sang', viec === 'r' + i); });
      svg.querySelectorAll('.kA').forEach((n) => { n.style.transform = 'rotate(' + K.goc(m.I, AMAX) + 'deg)'; });
      svg.querySelectorAll('.td-quang').forEach((n) => { n.style.opacity = m.sang.toFixed(3); }); svg.querySelector('.td-toc').style.stroke = m.sang ? 'rgb(255,' + Math.round(150 + 90 * m.sang) + ',' + Math.round(60 + 110 * m.sang) + ')' : '#7f8c97';
      svg.querySelector('.kt-can').style.transform = 'rotate(' + (x.dong ? 0 : -32) + 'deg)'; svg.querySelector('.kt-kt').textContent = 'K ' + (x.dong ? 'đóng' : 'mở') + (api.en() ? (x.dong ? ' · closed' : ' · open') : ''); const k = svg.querySelector('.kt-k'); k.setAttribute('aria-pressed', x.dong); k.classList.toggle('sang', viec === 'k');
      svg.querySelectorAll('.kt-chay').forEach((n) => { n.style.display = x.dong ? '' : 'none'; });
    }
    const im = window.matchMedia('(prefers-reduced-motion:reduce)');
    const nhip = (t) => { if (!vung.isConnected && cu) { huy(); return; } const d = Math.min(50, t - cu || 0); cu = t; if (may().dong && !im.matches) { off -= d * m.I * 0.2; vung.querySelectorAll('.kt-chay').forEach((n) => { n.style.strokeDashoffset = off; }); } raf = window.requestAnimationFrame(nhip); };
    const doCo = () => { const w = vung.clientWidth; if (!w) return; const r = w >= 560; if (r !== rong) { rong = r; ve(); song(); } }, ro = window.ResizeObserver ? new window.ResizeObserver(doCo) : null; if (ro) ro.observe(vung);
    const huy = () => { window.cancelAnimationFrame(raf); if (ro) ro.disconnect(); };
    raf = window.requestAnimationFrame(nhip);
    return { ve: () => { if (rong === null) rong = (vung.clientWidth || 600) >= 560; ve(); song(); }, capNhat: (v) => { viec = v; song(); }, chinh: () => {}, huy: huy };
  }

  /* ---------- Biểu đồ cột: số chỉ ampe kế với từng điện trở ---------- */
  function doThi(S) {
    const Y = (i) => 186 - i * 335; let s = '<path d="M44 14V186H318" class="truc"/><text x="52" y="18">I (A)</text>'; [0.1, 0.2, 0.3, 0.4].forEach((i) => { s += '<path d="M44 ' + Y(i) + 'H306" class="luoi"/><text x="37" y="' + (Y(i) + 5) + '" text-anchor="end">' + K.so(i) + '</text>'; });
    S.so.forEach((v, j) => { const x = 66 + j * 82; if (v !== null) s += '<rect x="' + x + '" y="' + Y(v) + '" width="54" height="' + (186 - Y(v)) + '" rx="6" class="cot"/><text x="' + (x + 27) + '" y="' + (Y(v) - 7) + '" text-anchor="middle">' + hai(v) + '</text>'; s += '<text x="' + (x + 27) + '" y="206" text-anchor="middle">' + TEN[j] + ' ' + R[j] + ' Ω</text>'; }); return s;
  }
  const SO = [['Sáng hơn', 'Brighter'], ['Tối hơn', 'Dimmer'], ['Như cũ', 'The same']], MO = ['Sáng rõ', 'Tối hơn', 'Tối nhất'];
  const KB = {
    ten: ['Điện trở và độ sáng bóng đèn', 'Resistance and bulb brightness'], tenBang: 'Bảng 11.1', tenDoThi: 'Biểu đồ số chỉ ampe kế với ba điện trở', nhan: 'I', donVi: 'A', muc: [0, 1, 2], meo: 'Chạm một ô ở hàng Đèn để làm lại lần đó.',
    ghiChu: 'Theo KHTN 9, Bài 11, Hình 11.1 và Bảng 11.1. Trị số ba điện trở do EduVerse chọn. Độ sáng trên hình theo công suất của đèn; điện trở của đèn coi như không đổi. Mô phỏng không thay thực hành thật; không dùng điện ổ cắm để làm thí nghiệm.',
    may: () => ({ dong: false, r: 0 }), canh: canh, doThi: doThi, giaTri: (may) => doMach(may.dong, R[may.r]).I,
    duDoan: { q: ['Dự đoán: thay bằng điện trở lớn hơn thì đèn sáng thế nào?', 'Predict: with a larger resistor, how bright will the bulb be?'], chon: SO, dung: 1 },
    viec: (may, r) => {
      if (!may.dong) return { q: ['Chạm công tắc K để đóng mạch.', 'Tap switch K to close the circuit.'], viec: 'k', nut: ['Đóng mạch', 'Close the circuit'], lam: () => { may.dong = true; } };
      if (may.r !== r) return { q: ['Chạm ' + TEN[r] + ' để lắp vào mạch.', 'Tap ' + TEN[r] + ' to put it in the circuit.'], viec: 'r' + r, nut: ['Lắp ' + TEN[r], 'Put in ' + TEN[r]], lam: () => { may.r = r; } };
      if (!r) return { san: true, q: ['Với R₁, đèn thế nào?', 'With R₁, how is the bulb?'], chon: [['Sáng rõ', 'Bright'], ['Không sáng', 'Off']], dung: 0, sai: 'Em nhìn lại bóng đèn nhé.' };
      return { san: true, q: ['So với ' + TEN[r - 1] + ', đèn thế nào?', 'Compared with ' + TEN[r - 1] + ', how is the bulb?'], chon: SO, dung: 1, sai: 'Chạm ' + TEN[r - 1] + ' rồi chạm lại ' + TEN[r] + ' để so hai lần sáng.' };
    },
    nhanXet: [
      { q: ['Điện trở càng lớn thì số chỉ ampe kế thế nào?', 'As the resistance gets larger, what happens to the ammeter reading?'], chon: [['Càng lớn', 'Larger'], ['Càng nhỏ', 'Smaller'], ['Không đổi', 'No change']], dung: 1, goiY: 'So ba cột trên biểu đồ.' },
      { q: ['Vậy điện trở có tác dụng gì?', 'So what does a resistor do?'], chon: [['Cản trở dòng điện', 'It opposes the current'], ['Tạo ra dòng điện', 'It makes the current'], ['Giữ dòng điện không đổi', 'It keeps the current constant']], dung: 0, goiY: 'Nguồn vẫn là 12 V. Thay điện trở lớn hơn thì dòng điện nhỏ đi.' }],
    ketLuan: (so, dung) => ({ q: ['Điện trở cản trở dòng điện. Cùng một nguồn, điện trở càng lớn thì dòng điện càng nhỏ và đèn càng tối.', 'A resistor opposes the current. With the same source, a larger resistance gives a smaller current and a dimmer bulb.'], goiY: 'Dự đoán lúc đầu của em ' + (dung ? 'đúng' : 'chưa đúng, nhưng thí nghiệm đã cho em câu trả lời') + '.' }),
    them: [{ href: '#/thi-nghiem/circ-ohm', chu: 'Làm tiếp: Định luật Ohm' }],
    bang: (S) => [{ ten: 'Vật dẫn', o: R.map((r, i) => TEN[i] + ' ' + r + ' Ω') }, { ten: 'Đèn', doLai: true, o: S.so.map((v, i) => (v === null ? '' : MO[i])) }, { ten: 'I (A)', o: S.so.map((v) => (v === null ? '' : hai(v))) }]
  };
  window.TnDen = { doMach, san, R, KB };
  window.LabSims = Object.assign(window.LabSims || {}, { 'circ-h111': { khung: true, fn: (b) => K.dung(b, KB), vi: 'Điện trở và độ sáng bóng đèn (Hình 11.1)', en: 'Resistance and bulb brightness (Figure 11.1)', intro: '' } });
})();

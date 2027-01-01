/* ==========================================================================
   ĐOẠN MẠCH NỐI TIẾP (circ-series) VÀ SONG SONG (circ-parallel)  ·  KHTN 9, Bài 12, Hình 12.2, 12.4, Bảng 12.1, 12.2 (trang 61, 62 trong app).
   Hai kịch bản cho js/khung-tn.js. Không phải nối dây: đóng K, chạm điện trở để thay, đọc ampe kế. Bản nháp, chờ giáo viên duyệt.
   Số đo lấy từ bộ giải mạch có sẵn CircuitLab.engine, không viết lại công thức. Dây nối, ampe kế, nguồn coi như lí tưởng.
   Ampe kế nối tiếp dùng giới hạn đo 1,5 A (vạch nhỏ 0,05 A) để đọc kim được; SGK dùng loại 3 A, độ chia 0,01 A. [CẦN GIÁO VIÊN DUYỆT]
   ========================================================================== */
(function () {
  'use strict';
  const K = window.KhungTN, CL = window.CircuitLab; if (!K || !CL) return;
  const TEN = ['R₁', 'R₂', 'R₃'], hai = (v) => v.toFixed(2).replace('.', ','), RED = '#d4202c', BLK = '#26303a', VACH = ['#2f9e6e', '#e08a1e', '#c0392b'];
  const tron = (x) => { const y = Math.round(Math.abs(x) * 1e4) / 1e4; return y < 5e-4 ? 0 : y; }, res = (id, v) => ({ id: id, type: 'res', value: v }), amm = (id) => ({ id: id, type: 'amm' });

  /* ---------- Hàm thuần ---------- */
  const E1 = 12, R = [6, 10, 16], CAP = [[0, 1], [0, 2], [1, 2]], M1 = 1.5;
  /* Nối tiếp: K đóng hay mở, hai điện trở (Ω) → số chỉ A₁ (trước), A₂ (sau) */
  function noiTiep(dong, x, y) {
    const o = CL.engine.solve({ elements: [{ id: 's', type: 'src', value: E1 }, { id: 'k', type: 'sw', closed: !!dong }, amm('a1'), res('x', x), res('y', y), amm('a2')], wires: [['s.a', 'k.a'], ['k.b', 'a1.a'], ['a1.b', 'x.a'], ['x.b', 'y.a'], ['y.b', 'a2.a'], ['a2.b', 's.b']] }).el; return { a1: tron(o.a1.I), a2: tron(o.a2.I) };
  }
  const E2 = 6, P = [10, 6], M2 = 3;
  /* Song song: K đóng hay mở, hai nhánh (Ω) → A₁ ở mạch chính, A₂ ở nhánh R₁, A₃ ở nhánh R₂ */
  function songSong(dong, x, y) {
    const o = CL.engine.solve({ elements: [{ id: 's', type: 'src', value: E2 }, { id: 'k', type: 'sw', closed: !!dong }, amm('a1'), amm('a2'), amm('a3'), res('x', x), res('y', y)], wires: [['s.a', 'k.a'], ['k.b', 'a1.a'], ['a1.b', 'a2.a'], ['a1.b', 'a3.a'], ['a2.b', 'x.a'], ['a3.b', 'y.a'], ['x.b', 's.b'], ['y.b', 's.b']] }).el; return { a1: tron(o.a1.I), a2: tron(o.a2.I), a3: tron(o.a3.I) };
  }
  /* Chạm điện trở x đang để ngoài: đổi sang cặp cần đo nếu cặp đó có x, không thì giữ điện trở bên trái */
  function thay(cap, x, can) { if (CAP[cap].includes(x)) return cap; if (can >= 0 && CAP[can].includes(x)) return can; const g = CAP[cap][0]; return CAP.findIndex((c) => c.includes(x) && c.includes(g)); }
  /* So số em đọc với kim: cho lệch hơn nửa vạch nhỏ một chút */
  function chamKim(v, I, max, sai) {
    const vach = max / 30; if (Math.abs(v - I) <= vach * 0.62) return '';
    const n = Math.round(I / vach), lon = vach * 10, lo = Math.floor(n / 10), du = n - lo * 10;
    return sai < 2 ? 'Chưa khớp. Mỗi vạch nhỏ là ' + K.so(vach) + ' A, em đọc lại nhé.' : du ? 'Đếm từ số ' + K.so(lo * lon) + ': kim ở gần vạch nhỏ thứ ' + du + ', mỗi vạch ' + K.so(vach) + ' A.' : 'Kim chỉ đúng số ' + K.so(lo * lon) + '.';
  }

  /* ---------- Khung cảnh chung: cách bày, vẽ dụng cụ, chấm sáng chạy theo dòng điện ---------- */
  /* ve1(w) → { vb, src, sp, sm, k, kd: 1 dòng vào cọc trái của K, am: [[x, y, tên, 1 dòng vào cọc trái]], o: [[x, y]] chỗ lắp điện trở, nut: [[x, y]], day: [[d, màu, khoá dòng điện]], khay } */
  function taoCanh(c) {
    return function (vung, api) {
      const id = api.id, U = (n) => 'url(#' + id + '-' + n + ')'; let rong = null, B = null, viec = '', raf = 0, cu = 0, I = {}; const off = {}, may = () => api.may();
      const chu = (x, y, v, e, s) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + (s || 20) + '">' + v + (api.en() && e ? ' <tspan font-weight="600" font-size="17">' + e + '</tspan>' : '') + '</text>';
      const coc = (p, m) => '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><ellipse cx="2" cy="5" rx="13" ry="11" fill="#0004"/><circle r="12" fill="' + U('dong') + '" stroke="#7b5613"/><circle r="7.5" fill="' + m + '"/><ellipse cx="-2.5" cy="-3" rx="3" ry="2" fill="#fffc"/></g>';
      const day = (d) => '<path d="' + d[0] + '" transform="translate(3 7)" stroke="#0003" stroke-width="8"/><path d="' + d[0] + '" stroke="' + d[1] + '" stroke-width="7"/><path d="' + d[0] + '" transform="translate(-1 -1.6)" stroke="#fff" stroke-opacity=".38" stroke-width="1.8"/>';
      function ve() {
        B = c.bay(rong); const W = B.vb[0], H = B.vb[1], [sx, sy] = B.src, [kx, ky] = B.k; let van = ''; for (let i = 0; i < 34; i++) { const y = (i + 0.5) * H / 34, k = 6 * Math.sin(i * 2.1); van += '<path d="M0 ' + y + 'C' + [W * 0.3, y + k, W * 0.6, y - k, W, y + k / 2].map((z) => +z.toFixed(1)).join(' ') + '" stroke="#8a5a26" stroke-opacity="' + (0.05 + 0.07 * (i % 3)).toFixed(2) + '" stroke-width="' + (1 + i % 4) + '"/>'; }
        const lg = (n, ds, x) => '<linearGradient id="' + id + '-' + n + '" ' + (x || 'x2="0" y2="1"') + '>' + ds.map((d) => '<stop offset="' + d[0] + '" stop-color="' + d[1] + '"/>').join('') + '</linearGradient>';
        vung.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="' + c.ten + '"><defs>' + lg('go', [[0, '#f3d7a8'], [1, '#d3a368']], 'x2="1" y2="1"') + '<radialGradient id="' + id + '-dong" cx=".35" cy=".3"><stop stop-color="#fff3c0"/><stop offset=".5" stop-color="#e0b04a"/><stop offset="1" stop-color="#9b6d1b"/></radialGradient>' +
          lg('thau', [[0, '#fff0b8'], [0.5, '#dba83c'], [1, '#94681a']]) + lg('thep', [[0, '#f7fafc'], [0.5, '#d3dce4'], [1, '#a9b7c3']]) + lg('su', [[0, '#ffffff'], [1, '#d8d1c2']]) + lg('den', [[0, '#52606c'], [0.25, '#2b353f'], [1, '#161c22']]) + '</defs>' +
          '<rect width="' + W + '" height="' + H + '" fill="' + U('go') + '"/><g fill="none">' + van + '</g><path d="M' + W * 0.55 + ' 0H' + W * 0.85 + 'L' + W * 0.45 + ' ' + H + 'H' + W * 0.1 + 'Z" fill="#fff" opacity=".13"/>' +
          '<g fill="none" stroke-linecap="round">' + B.day.map(day).join('') + B.day.map((d) => '<path class="kt-chay" data-i="' + d[2] + '" d="' + d[0] + '" stroke="#fff6b8" stroke-width="4.5" stroke-dasharray="0.1 22"/>').join('') + '</g>' +
          '<g transform="translate(' + sx + ' ' + sy + ')"><rect x="-90" y="-52" width="188" height="118" rx="12" fill="#0004"/><rect x="-96" y="-60" width="192" height="118" rx="12" fill="' + U('thep') + '" stroke="#5f6f7d"/><rect x="-62" y="-38" width="124" height="52" rx="7" fill="#0c2a1f"/><text y="-1" text-anchor="middle" class="so-den">' + c.E + ' V</text>' + chu(0, 42, 'Nguồn điện', 'Source') + '</g>' + coc(B.sp, RED) + coc(B.sm, BLK) +
          '<text x="' + B.cong[0] + '" y="' + B.cong[1] + '" font-size="24" text-anchor="middle">+</text><text x="' + B.tru[0] + '" y="' + B.tru[1] + '" font-size="26" text-anchor="middle">−</text>' +
          '<g class="kt-k" role="button" tabindex="0" aria-label="Công tắc K"><g transform="translate(' + kx + ' ' + ky + ')"><rect class="kt-vien" x="-102" y="-60" width="204" height="118" rx="18"/><rect x="-100" y="-62" width="200" height="122" fill="transparent"/><rect x="-88" y="-20" width="186" height="50" rx="10" fill="#0004"/><rect x="-94" y="-26" width="188" height="50" rx="10" fill="' + U('den') + '"/><rect x="30" y="-12" width="14" height="22" rx="3" fill="' + U('thau') + '"/><g transform="translate(-40 0)"><g class="kt-can"><rect y="-5" width="86" height="10" rx="3" fill="' + U('thau') + '" stroke="#7b5613" stroke-width=".8"/><rect x="84" y="-9" width="26" height="18" rx="7" fill="#b3202a"/><rect x="87" y="-7" width="20" height="4" rx="2" fill="#fff" opacity=".5"/></g><circle r="8" fill="' + U('dong') + '" stroke="#7b5613"/></g><text class="kt-kt" y="48" text-anchor="middle" font-size="20"></text></g></g>' + coc([kx - 76, ky], RED) + coc([kx + 78, ky], RED) +
          B.am.map((a, i) => '<g class="tm-a" data-a="' + (i + 1) + '"><g transform="translate(' + a[0] + ' ' + a[1] + ')"><rect x="-86" y="-84" width="180" height="166" rx="14" fill="#0004"/><rect x="-92" y="-92" width="184" height="166" rx="14" fill="' + U('thep') + '" stroke="#5f6f7d"/><rect x="-82" y="-82" width="164" height="112" rx="8" fill="#fdfdf8" stroke="#8494a2"/><g transform="translate(0 20)">' + K.mat(c.max, c.lon, 'A', 'kA' + (i + 1), id) + '</g>' + chu(0, 62, a[2], a[2] === 'Ampe kế' ? 'Ammeter' : '', 24) + '<rect class="kt-vien" x="-97" y="-97" width="194" height="176" rx="18"/></g></g>' + coc([a[0] - 92, a[1] + 40], a[3] ? RED : BLK) + coc([a[0] + 92, a[1] + 40], a[3] ? BLK : RED)).join('') +
          B.o.map((p) => '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><rect x="-106" y="-22" width="224" height="58" rx="12" fill="#0003"/><rect x="-112" y="-30" width="224" height="60" rx="12" fill="' + U('den') + '"/><rect x="-78" y="-20" width="156" height="40" rx="8" fill="#0c141b"/></g>' + coc([p[0] - 100, p[1]], BLK) + coc([p[0] + 100, p[1]], BLK)).join('') +
          (B.nut || []).map((p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="13" fill="' + U('dong') + '" stroke="#7b5613" stroke-width="1.5"/>').join('') +
          (B.khay ? '<rect x="' + (B.khay[0][0] - 84) + '" y="' + (B.khay[0][1] - 44) + '" width="' + (B.khay[2][0] - B.khay[0][0] + 168) + '" height="88" rx="18" fill="#7a4a1c" opacity=".22"/>' + B.khay.map((p) => '<rect x="' + (p[0] - 68) + '" y="' + (p[1] - 28) + '" width="136" height="56" rx="12" fill="none" stroke="#7a4a1c" stroke-opacity=".55" stroke-width="2" stroke-dasharray="6 6"/>').join('') : '') +
          c.R.map((r, i) => '<g class="kt-r" data-r="' + i + '"' + (B.khay ? ' role="button" tabindex="0" aria-label="Điện trở ' + TEN[i] + ', ' + r + ' ôm. Chạm để lắp vào mạch"' : ' style="cursor:default"') + '><rect x="-74" y="-40" width="148" height="80" fill="transparent"/><rect class="kt-vien" x="-76" y="-36" width="152" height="72" rx="16"/><path d="M-74 0H74" stroke="#cdd7df" stroke-width="6" stroke-linecap="round"/><rect x="-60" y="-19" width="126" height="46" rx="10" fill="#0003"/><rect x="-63" y="-24" width="126" height="48" rx="10" fill="' + U('su') + '" stroke="#9b9382"/><rect x="-63" y="-24" width="11" height="48" rx="5" fill="' + VACH[i] + '"/><text x="5" y="8" text-anchor="middle" font-size="22">' + TEN[i] + ' ' + r + ' Ω</text></g>').join('') + '</svg>';
        const k = vung.querySelector('.kt-k'); k.onclick = () => { may().dong = !may().dong; api.doi(); };
        if (B.khay) vung.querySelectorAll('.kt-r').forEach((g) => { g.onclick = () => { c.cham(may(), +g.dataset.r, api.lan()); api.doi(); }; });
        vung.querySelectorAll('[role="button"]').forEach((g) => { g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.onclick(); } }; });
      }
      /* cập nhật kim, cần gạt, chỗ đứng của điện trở. Mặt phóng to nằm ngoài vùng hình nên tìm từ khung */
      function song() {
        const x = may(), kh = vung.closest('.kt'); if (!vung.firstChild) return; I = c.do(x);
        vung.querySelectorAll('.kt-r').forEach((g, i) => { const j = c.cho(x).indexOf(i), p = j >= 0 ? B.o[j] : B.khay[i]; g.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; if (B.khay) g.setAttribute('aria-pressed', j >= 0); g.classList.toggle('sang', viec === 'r' + i); });
        [1, 2, 3].forEach((i) => kh.querySelectorAll('.kA' + i).forEach((n) => { n.style.transform = 'rotate(' + K.goc(I['a' + i] || 0, c.max) + 'deg)'; }));
        vung.querySelector('.kt-can').style.transform = 'rotate(' + (x.dong ? 0 : -32) + 'deg)'; vung.querySelector('.kt-kt').textContent = 'K ' + (x.dong ? 'đóng' : 'mở') + (api.en() ? (x.dong ? ' · closed' : ' · open') : ''); const k = vung.querySelector('.kt-k'); k.setAttribute('aria-pressed', x.dong); k.classList.toggle('sang', viec === 'k');
        vung.querySelectorAll('.tm-a').forEach((g) => g.classList.toggle('sang', viec === 'a' + g.dataset.a)); vung.querySelectorAll('.kt-chay').forEach((n) => { n.style.display = x.dong ? '' : 'none'; });
      }
      const im = window.matchMedia('(prefers-reduced-motion:reduce)');
      const nhip = (t) => { if (!vung.isConnected && cu) { huy(); return; } const d = Math.min(50, t - cu || 0); cu = t; if (may().dong && !im.matches) vung.querySelectorAll('.kt-chay').forEach((n) => { const k = n.dataset.i; n.style.strokeDashoffset = (off[k] || 0); }); if (may().dong) ['a1', 'a2', 'a3'].forEach((k) => { off[k] = (off[k] || 0) - d * (I[k] || 0) * c.nhanh; }); raf = window.requestAnimationFrame(nhip); };
      const doCo = () => { const w = vung.clientWidth; if (!w) return; const r = w >= 560; if (r !== rong) { rong = r; ve(); song(); } }, ro = window.ResizeObserver ? new window.ResizeObserver(doCo) : null; if (ro) ro.observe(vung);
      const huy = () => { window.cancelAnimationFrame(raf); if (ro) ro.disconnect(); };
      raf = window.requestAnimationFrame(nhip);
      return { ve: () => { if (rong === null) rong = (vung.clientWidth || 600) >= 560; ve(); song(); }, capNhat: (v) => { viec = v; song(); }, chinh: () => {}, huy: huy };
    };
  }
  const DONG = { q: ['Chạm công tắc K để đóng mạch.', 'Tap switch K to close the circuit.'], viec: 'k' }, NUT = ['Đóng mạch', 'Close the circuit'], SO = [['Nhỏ hơn', 'Smaller'], ['Bằng nhau', 'Equal'], ['Lớn hơn', 'Larger']];
  const mo = (k, max, lon) => K.phong(max, lon, 'A', 'kA' + k, 'kt-m', 'Mặt ampe kế A' + k + ' phóng to, giới hạn ' + K.so(max) + ' A, vạch nhỏ ' + K.so(max / 30) + ' A');
  const cot = (x, y, r, v, lop) => '<rect x="' + x + '" y="' + y(v) + '" width="' + r + '" height="' + (186 - y(v)) + '" rx="5" class="cot' + (lop || '') + '"/><text x="' + (x + r / 2) + '" y="' + (y(v) - 6) + '" text-anchor="middle">' + hai(v) + '</text>';
  const truc = (y, L) => '<path d="M44 14V186H318" class="truc"/><text x="52" y="16">I (A)</text>' + L.map((i) => '<path d="M44 ' + y(i) + 'H312" class="luoi"/><text x="37" y="' + (y(i) + 5) + '" text-anchor="end">' + K.so(i) + '</text>').join('');
  const doanLai = (dung) => 'Dự đoán lúc đầu của em ' + (dung ? 'đúng' : 'chưa đúng, nhưng số đo đã cho em câu trả lời') + '.', GHI = 'Chấm sáng trên dây chỉ minh hoạ chiều dòng điện. Dây nối, ampe kế được coi là lí tưởng. Mô phỏng không thay thực hành thật; không dùng điện ổ cắm để làm thí nghiệm.';

  /* ---------- Nối tiếp: 3 cặp điện trở; mỗi cặp đọc A₁, rồi so A₂ với A₁ ---------- */
  const tenCap = (j) => CAP[j].map((i) => TEN[i]).join(', ');
  const NT = {
    ten: ['Đoạn mạch nối tiếp', 'Series circuit'], tenBang: 'Bảng 12.1', tenDoThi: 'Biểu đồ số chỉ hai ampe kế với ba cặp điện trở', nhan: 'A₁', donVi: 'A', muc: [0, 1, 2, 3, 4, 5], meo: 'Chạm một số để đo lại.',
    ghiChu: 'Theo KHTN 9, Bài 12, Hình 12.2 và Bảng 12.1. Ampe kế trên hình có vạch nhỏ 0,05 A nên số đọc được là gần đúng. ' + GHI,
    may: () => ({ dong: false, cap: 0 }), giaTri: (may, so, r) => so[r - 1],   /* em thấy hai kim chỉ như nhau thì A₂ ghi đúng số em đã đọc ở A₁ */
    canh: taoCanh({
      ten: 'Mạch điện Hình 12.2', E: E1, R: R, max: M1, lon: 0.5, nhanh: 0.1, do: (x) => { const m = noiTiep(x.dong, R[CAP[x.cap][0]], R[CAP[x.cap][1]]); m.a3 = 0; return m; }, cho: (x) => CAP[x.cap], cham: (x, r, l) => { x.cap = thay(x.cap, r, l >= 0 ? l >> 1 : -1); },
      bay: (w) => (w ? {
        vb: [920, 540], src: [132, 318], sp: [78, 246], sm: [240, 340], cong: [102, 242], tru: [244, 320], k: [148, 92], am: [[410, 118, 'A₁', 1], [440, 312, 'A₂', 0]], o: [[750, 110], [750, 250]], khay: [[330, 478], [540, 478], [750, 478]],
        day: [['M78 246C40 190 34 150 72 92', RED, 'a1'], ['M226 92C270 92 268 150 318 158', RED, 'a1'], ['M502 158C560 170 590 112 650 110', RED, 'a1'], ['M850 110C905 120 905 240 850 250', BLK, 'a1'], ['M650 250C600 250 590 350 532 352', BLK, 'a1'], ['M348 352C300 362 290 340 240 340', BLK, 'a1']]
      } : {
        vb: [480, 606], src: [364, 402], sp: [262, 424], sm: [316, 330], cong: [258, 404], tru: [342, 330], k: [112, 388], am: [[110, 212, 'A₁', 0], [370, 212, 'A₂', 0]], o: [[122, 62], [358, 62]], khay: [[88, 548], [240, 548], [392, 548]],
        day: [['M262 424C236 496 20 510 36 388', RED, 'a1'], ['M190 388C226 380 232 300 202 252', RED, 'a1'], ['M18 252C2 200 0 110 22 62', RED, 'a1'], ['M222 62C232 76 248 76 258 62', BLK, 'a1'], ['M458 62C480 110 480 200 462 252', BLK, 'a1'], ['M278 252C258 300 290 310 316 330', BLK, 'a1']]
      })
    }),
    cham: (v, may, r, sai) => chamKim(v, noiTiep(may.dong, R[CAP[may.cap][0]], R[CAP[may.cap][1]]).a1, M1, sai),
    duDoan: { q: ['Dự đoán: qua hai điện trở rồi, dòng điện thế nào so với trước đó?', 'Predict: after the two resistors, how does the current compare with before?'], chon: [['Nhỏ hơn, vì bị hao bớt', 'Smaller, some is used up'], ['Bằng nhau', 'Equal'], ['Lớn hơn', 'Larger']], dung: 1 },
    viec: (may, r) => {
      const c = r >> 1; if (!may.dong) return Object.assign({ nut: NUT, lam: () => { may.dong = true; } }, DONG);
      if (may.cap !== c) { const x = CAP[c].find((i) => !CAP[may.cap].includes(i)); return { q: ['Chạm ' + TEN[x] + ' để đổi sang cặp ' + tenCap(c) + '.', 'Tap ' + TEN[x] + ' to use ' + tenCap(c) + '.'], viec: 'r' + x, nut: ['Lắp ' + TEN[x], 'Put in ' + TEN[x]], lam: () => { may.cap = c; } }; }
      return r % 2 ? { san: true, q: ['Nhìn A₂. Số chỉ so với A₁ thế nào?', 'Look at A₂. How does it compare with A₁?'], viec: 'a2', phong: '<div class="kt-doi"><span><b>A₁</b>' + mo(1, M1, 0.5) + '</span><span><b>A₂</b>' + mo(2, M1, 0.5) + '</span></div>', chon: SO, dung: 1, sai: 'Hai kim có chỉ cùng một vạch không?' } : { san: true, q: ['Mạch có ' + tenCap(c) + '. Ampe kế A₁ chỉ bao nhiêu?', 'With ' + tenCap(c) + ', what does ammeter A₁ read?'], viec: 'a1', phong: mo(1, M1, 0.5) };
    },
    nhanXet: [
      { q: ['Dòng điện có bị hao bớt khi đi qua điện trở không?', 'Is some current used up in a resistor?'], chon: [['Có, A₂ nhỏ hơn A₁', 'Yes, A₂ is smaller'], ['Không, A₁ và A₂ bằng nhau', 'No, A₁ equals A₂']], dung: 1, goiY: 'So hai cột đứng cạnh nhau trong biểu đồ.' },
      { q: ['Hai điện trở có tổng càng lớn thì dòng điện thế nào?', 'If the two resistances add up to more, what happens to the current?'], chon: [['Càng lớn', 'Larger'], ['Càng nhỏ', 'Smaller'], ['Không đổi', 'No change']], dung: 1, goiY: 'Tổng lần lượt là 16 Ω, 22 Ω, 26 Ω. So ba nhóm cột.' }],
    ketLuan: (so, dung) => ({ q: ['Trong đoạn mạch nối tiếp, cường độ dòng điện như nhau tại mọi điểm: I = I₁ = I₂.', 'In a series circuit, the current is the same at every point.'], goiY: doanLai(dung) }),
    them: [{ href: '#/thi-nghiem/circ-parallel', chu: 'Làm tiếp: Mạch song song' }],
    bang: (S) => { const r = S.so.indexOf(null), o = (k) => [0, 1, 2].map((j) => { const v = S.so[2 * j + k]; return v === null ? '' : hai(v); }); return [{ ten: 'Cặp', o: [0, 1, 2].map(tenCap), i: [0, 1, 2].map((j) => (r >= 0 && r >> 1 === j ? r : -2)) }, { ten: 'A₁ (A)', o: o(0), i: [0, 2, 4], doLai: true }, { ten: 'A₂ (A)', o: o(1), i: [1, 3, 5], doLai: true }]; },
    doThi: (S) => { const y = (i) => 186 - i * 190; return truc(y, [0.2, 0.4, 0.6, 0.8]) + [0, 1, 2].map((j) => { const x = 54 + j * 90; return (S.so[2 * j] === null ? '' : cot(x, y, 36, S.so[2 * j])) + (S.so[2 * j + 1] === null ? '' : cot(x + 40, y, 36, S.so[2 * j + 1], ' cot2')) + '<text x="' + (x + 38) + '" y="206" text-anchor="middle">' + tenCap(j) + '</text>'; }).join('') + '<rect x="96" y="214" width="13" height="13" rx="3" class="cot"/><text x="114" y="226">A₁</text><rect x="176" y="214" width="13" height="13" rx="3" class="cot cot2"/><text x="194" y="226">A₂</text>'; }
  };

  /* ---------- Song song: đọc A₂, A₃ ở hai nhánh rồi A₁ ở mạch chính ---------- */
  const DOC = [2, 3, 1], NOI = ['nhánh R₁', 'nhánh R₂', 'mạch chính'], NOIE = ['branch R₁', 'branch R₂', 'the main circuit'];
  const SS = {
    ten: ['Đoạn mạch song song', 'Parallel circuit'], tenBang: 'Bảng 12.2', tenDoThi: 'Biểu đồ số chỉ ba ampe kế', nhan: 'I', donVi: 'A', muc: [0, 1, 2], meo: 'Chạm một số để đo lại.',
    ghiChu: 'Theo KHTN 9, Bài 12, Hình 12.4 và Bảng 12.2. Ampe kế trên hình có vạch nhỏ 0,1 A. ' + GHI, may: () => ({ dong: false }),
    canh: taoCanh({
      ten: 'Mạch điện Hình 12.4', E: E2, R: P, max: M2, lon: 1, nhanh: 0.05, do: (x) => songSong(x.dong, P[0], P[1]), cho: () => [0, 1],
      bay: (w) => (w ? {
        vb: [920, 500], src: [132, 350], sp: [78, 278], sm: [240, 372], cong: [102, 274], tru: [244, 352], k: [112, 84], am: [[322, 152, 'A₁', 1], [568, 108, 'A₂', 1], [568, 322, 'A₃', 1]], o: [[786, 148], [786, 362]], nut: [[446, 255], [896, 255]],
        day: [['M78 278C40 220 8 150 36 84', RED, 'a1'], ['M190 84C232 90 196 180 230 192', RED, 'a1'], ['M414 192C432 196 446 220 446 255', RED, 'a1'], ['M446 255C446 200 452 150 476 148', RED, 'a2'], ['M446 255C446 310 452 360 476 362', RED, 'a3'], ['M660 148H686', BLK, 'a2'], ['M660 362H686', BLK, 'a3'], ['M886 148C904 170 896 220 896 255', BLK, 'a2'], ['M886 362C904 340 896 290 896 255', BLK, 'a3'], ['M896 255C934 300 926 470 800 470H440C330 470 300 380 240 372', BLK, 'a1']]
      } : {
        vb: [480, 742], src: [364, 648], sp: [262, 670], sm: [412, 576], cong: [258, 650], tru: [386, 574], k: [116, 640], am: [[134, 490, 'A₁', 0], [134, 108, 'A₂', 1], [134, 298, 'A₃', 1]], o: [[354, 148], [354, 338]], nut: [[18, 246], [462, 246]],
        day: [['M262 670C236 740 22 752 40 640', RED, 'a1'], ['M194 640C240 630 250 560 226 530', RED, 'a1'], ['M42 530C4 480 6 320 18 246', RED, 'a1'], ['M18 246C10 200 14 160 42 148', RED, 'a2'], ['M18 246C18 290 22 326 42 338', RED, 'a3'], ['M226 148H254', BLK, 'a2'], ['M226 338H254', BLK, 'a3'], ['M454 148C472 170 466 210 462 246', BLK, 'a2'], ['M454 338C468 310 464 280 462 246', BLK, 'a3'], ['M462 246C484 330 482 540 412 576', BLK, 'a1']]
      })
    }),
    cham: (v, may, r, sai) => chamKim(v, songSong(may.dong, P[0], P[1])['a' + DOC[r]], M2, sai),
    duDoan: { q: ['Dự đoán: số chỉ A₁ ở mạch chính thế nào so với A₂, A₃ ở hai nhánh?', 'Predict: how does A₁ in the main circuit compare with A₂ and A₃ in the branches?'], chon: [['Bằng A₂ và bằng A₃', 'Equal to each of them'], ['Bằng tổng A₂ và A₃', 'Equal to A₂ plus A₃'], ['Nhỏ hơn cả hai', 'Smaller than both']], dung: 1 },
    viec: (may, r) => (may.dong ? { san: true, nhan: 'A' + '₀₁₂₃'[DOC[r]], q: ['Ampe kế A' + '₀₁₂₃'[DOC[r]] + ' ở ' + NOI[r] + ' chỉ bao nhiêu?', 'What does ammeter A' + '₀₁₂₃'[DOC[r]] + ' in ' + NOIE[r] + ' read?'], viec: 'a' + DOC[r], phong: mo(DOC[r], M2, 1) } : Object.assign({ nut: NUT, lam: () => { may.dong = true; } }, DONG)),
    nhanXet: [
      { q: ['Cộng A₂ với A₃ rồi so với A₁. Em thấy gì?', 'Add A₂ and A₃, then compare with A₁. What do you see?'], chon: [['Nhỏ hơn A₁ nhiều', 'Much smaller than A₁'], ['Bằng hoặc gần bằng A₁', 'Equal or very close to A₁'], ['Lớn hơn A₁ nhiều', 'Much larger than A₁']], dung: 1, goiY: 'Nhìn biểu đồ: hai cột chồng lên nhau cao bằng cột nào?' },
      { q: ['Nhánh có điện trở lớn hơn thì dòng điện thế nào?', 'In the branch with the larger resistance, how is the current?'], chon: [['Lớn hơn', 'Larger'], ['Nhỏ hơn', 'Smaller'], ['Bằng nhánh kia', 'The same']], dung: 1, goiY: 'R₁ = 10 Ω có A₂, R₂ = 6 Ω có A₃. So hai số.' }],
    ketLuan: (so, dung) => ({ q: ['Trong đoạn mạch song song, cường độ dòng điện mạch chính bằng tổng các nhánh: I = I₁ + I₂.', 'In a parallel circuit, the main current equals the sum of the branch currents.'], goiY: 'Em đo được ' + hai(so[0]) + ' + ' + hai(so[1]) + ' = ' + hai(so[0] + so[1]) + ' A, mạch chính ' + hai(so[2]) + ' A. ' + doanLai(dung) }),
    them: [{ href: '#/thi-nghiem/circ-compare', chu: 'Xem thêm: Nối tiếp hay song song?' }],
    bang: (S) => [{ ten: 'Đo ở', o: ['A₂ (R₁)', 'A₃ (R₂)', 'A₁ (chính)'] }, { ten: 'I (A)', doLai: true, o: S.so.map((v) => (v === null ? '' : hai(v))) }],
    doThi: (S) => { const y = (i) => 186 - i * 84, [a, b, m] = S.so; let s = truc(y, [0.5, 1, 1.5, 2]);
      if (a !== null) s += cot(70, y, 62, a); if (b !== null) s += a === null ? cot(70, y, 62, b, ' cot2') : '<rect x="70" y="' + y(a + b) + '" width="62" height="' + (y(a) - y(a + b)) + '" rx="5" class="cot cot2"/><text x="101" y="' + (y(a + b) - 6) + '" text-anchor="middle">' + hai(a + b) + '</text><text x="140" y="' + ((y(a) + y(a + b)) / 2 + 5) + '">A₃</text>'; if (a !== null) s += '<text x="140" y="' + ((186 + y(a)) / 2 + 5) + '">A₂</text>';
      return s + (m === null ? '' : cot(214, y, 62, m, ' cot3')) + '<text x="101" y="206" text-anchor="middle">Hai nhánh</text><text x="245" y="206" text-anchor="middle">A₁ mạch chính</text>'; }
  };
  window.TnMach = { noiTiep, songSong, thay, chamKim, CAP, R, P, NT, SS };
  window.LabSims = Object.assign(window.LabSims || {}, {
    'circ-series': { khung: true, fn: (b) => K.dung(b, NT), vi: 'Đoạn mạch nối tiếp (Hình 12.2)', en: 'Series circuit (Figure 12.2)', intro: '' },
    'circ-parallel': { khung: true, fn: (b) => K.dung(b, SS), vi: 'Đoạn mạch song song (Hình 12.4)', en: 'Parallel circuit (Figure 12.4)', intro: '' }
  });
})();

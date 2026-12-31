/* ==========================================================================
   THÍ NGHIỆM ĐỊNH LUẬT OHM (circ-ohm)  ·  KHTN 9, Bài 11, Hình 11.2 và Bảng 11.2 (SGK trang 54).
   Kịch bản cho js/khung-tn.js. Hình và lời theo tệp mẫu số 52 của giáo viên. Bản nháp, chờ giáo viên duyệt.
   Mọi số đo lấy từ bộ giải mạch có sẵn CircuitLab.engine (js/circuit-lab.js), ở đây không viết lại công thức.
   Giả thiết: nguồn 12 V, điện trở R = 6 Ω, biến trở 0–20 Ω; dây nối, ampe kế, vôn kế coi như lí tưởng.
   ========================================================================== */
(function () {
  'use strict';
  const K = window.KhungTN, CL = window.CircuitLab; if (!K || !CL) return;
  const E = 12, R = 6, RM = 20, L = 340, MUC = [0, 3, 6, 9, 12], AMAX = 3, VMAX = 15, so = K.so;
  const DAY = [['s.a', 'k.a'], ['k.b', 'p.a'], ['p.b', 'a.a'], ['a.b', 'r.a'], ['r.b', 's.b'], ['v.a', 'r.a'], ['v.b', 'r.b']];

  /* ---------- Hàm thuần ---------- */
  /* Đóng hay mở K, biến trở rb (Ω) → số chỉ vôn kế U (V) và ampe kế I (A) */
  function doMach(dong, rb) {
    const o = CL.engine.solve({ elements: [{ id: 's', type: 'src', value: E }, { id: 'k', type: 'sw', closed: !!dong }, { id: 'p', type: 'res', value: Math.max(rb, 1e-3) }, { id: 'a', type: 'amm' }, { id: 'r', type: 'res', value: R }, { id: 'v', type: 'vol' }], wires: DAY }).el, tron = (x) => { const y = Math.round(Math.abs(x) * 1e4) / 1e4; return y < 5e-4 ? 0 : y; };
    return { U: tron(o.v.V), I: tron(o.a.I) };
  }
  /* Biến trở phải bằng bao nhiêu để vôn kế chỉ đúng U: dò trên chính bộ giải mạch */
  function rbCho(U) { let a = 0, b = RM; if (U >= doMach(true, 0).U) return 0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (doMach(true, m).U > U) a = m; else b = m; } return Math.round((a + b) / 2 * 1000) / 1000; }
  const san = (may, r) => r >= 0 && (r === 0 ? !may.dong : may.dong && Math.abs(doMach(true, may.rb).U - MUC[r]) < 0.02);
  function cham(v, may, r, sai) {
    const I = doMach(may.dong, may.rb).I; if (Math.abs(v - I) <= 0.0501) return '';
    const i = Math.round(I * 10) / 10, lo = Math.floor(i), k = Math.round((i - lo) * 10);
    return sai < 2 ? 'Chưa khớp. Mỗi vạch nhỏ là 0,1 A, em đọc lại nhé.' : k ? 'Đếm từ số ' + lo + ': kim qua ' + k + ' vạch nhỏ, mỗi vạch 0,1 A.' : 'Kim chỉ đúng số ' + lo + '.';
  }

  /* ---------- Hình dụng cụ ---------- */
  function canh(vung, api) {
    const id = api.id, RED = '#d4202c', BLK = '#26303a', U = (n) => 'url(#' + id + '-' + n + ')'; let rong = null, keo = null, hx = 0, hy = 0, viec = '', raf = 0, cu = 0, off = 0, m = doMach(false, RM);
    const may = () => api.may(), ten = (x, y, v, e) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="18">' + v + (api.en() ? ' <tspan font-weight="600" font-size="16">' + e + '</tspan>' : '') + '</text>';
    const coc = (x, y, c) => '<g transform="translate(' + x + ' ' + y + ')"><ellipse cx="2" cy="5" rx="13" ry="11" fill="#0004"/><circle r="12" fill="' + U('dong') + '" stroke="#7b5613"/><circle r="7.5" fill="' + c + '"/><ellipse cx="-2.5" cy="-3" rx="3" ry="2" fill="#fffc"/></g>';
    /* w: ampe kế nhận dòng ở cọc trái; màn hẹp: dòng vào từ bên phải nên cọc đỏ ở bên phải */
    const dongHo = (x, y, A, w) => '<g transform="translate(' + x + ' ' + y + ')"><rect x="-86" y="-74" width="180" height="162" rx="14" fill="#0004"/><rect x="-92" y="-82" width="184" height="162" rx="14" fill="' + U('thep') + '" stroke="#5f6f7d"/><rect x="-89" y="-79" width="178" height="3" rx="1.5" fill="#fff" opacity=".8"/><rect x="-82" y="-72" width="164" height="118" rx="8" fill="#fdfdf8" stroke="#8494a2"/><g transform="translate(0 32)">' + (A ? K.mat(AMAX, 1, 'A', 'kA', id) : K.mat(VMAX, 3, 'V', 'kV', id)) + '</g><path d="M-82 -30L-20 -72H18L-82 0Z" fill="#fff" opacity=".28"/>' + ten(0, 68, A ? 'Ampe kế' : 'Vôn kế', A ? 'Ammeter' : 'Voltmeter') + '</g>' + coc(x - 98, y + 34, A && w ? RED : BLK) + coc(x + 98, y + 34, A && w ? BLK : RED);

    function ve() {
      const w = rong, o = w ? { vb: [920, 520], src: [140, 325], k: [140, 105], rh: [318, 105], a: [785, 290], v: [440, 285], r: [440, 455] } : { vb: [480, 672], src: [112, 594], k: [345, 576], rh: [62, 95], a: [354, 262], v: [116, 262], r: [116, 432] };
      const B = o.vb[0], H = o.vb[1], sx = o.src[0], sy = o.src[1], kx = o.k[0], ky = o.k[1], ax = o.a[0], ay = o.a[1], vx = o.v[0], vy = o.v[1], rx = o.r[0], ry = o.r[1]; hx = o.rh[0]; hy = o.rh[1];
      const sp = [sx + (w ? -62 : 52), sy - 72], sm = w ? [sx + 110, sy + 20] : [sx - 62, sy - 72], kl = [kx - 72, ky], kr = [kx + 78, ky], thanh = w ? [hx - 34, hy - 44] : [hx + L + 36, hy - 44], cuoi = [hx + L + 36, hy + 14];
      const ai = [ax + (w ? -98 : 98), ay + 34], ao = [ax + (w ? 98 : -98), ay + 34], ri = [rx + 86, ry], ro = [rx - 86, ry], vp = [vx + 98, vy + 34], vm = [vx - 98, vy + 34];
      const c = (p, a, b, d, e, q) => 'M' + p + 'C' + [a, b, d, e].join(' ') + ' ' + q;
      /* mỗi dây đi đúng từ cọc đến cọc, theo thứ tự dòng điện: nguồn → K → biến trở → ampe kế → R → nguồn */
      const D = w ? [[c(sp, sp[0] - 40, 190, 40, 170, kl), RED], [c(kr, 250, 130, 240, 60, thanh), RED], [c(cuoi, 720, 190, 640, 220, ai), RED], [c(ao, 900, 470, 720, 500, ri), BLK], [c(ro, 280, 470, 260, 420, sm), BLK]]
        : [[c(sp, 190, 500, 235, 530, kl), RED], ['M' + kr + 'C472 576 472 510 472 430V110C472 80 468 60 ' + thanh, RED], [c(cuoi, 440, 160, 448, 220, ai), RED], [c(ao, 240, 370, 250, 430, ri), BLK], [c(ro, 8, 465, 30, 500, sm), BLK]];
      const DV = [[c(vp, vp[0] + 14, vp[1] + 50, ri[0] + 22, ry - 40, ri), '#e07a12'], [c(vm, vm[0] - 6, vm[1] + 50, ro[0] - 22, ry - 40, ro), '#2a6fc9']];
      const day = (d) => '<path d="' + d[0] + '" transform="translate(3 7)" stroke="#0003" stroke-width="8"/><path d="' + d[0] + '" stroke="' + d[1] + '" stroke-width="7"/><path d="' + d[0] + '" transform="translate(-1 -1.6)" stroke="#fff" stroke-opacity=".38" stroke-width="1.8"/>';
      let van = '', cuon = ''; for (let i = 0; i < 34; i++) { const y = (i + 0.5) * H / 34, k = 6 * Math.sin(i * 2.1); van += '<path d="M0 ' + y + 'C' + [B * 0.3, y + k, B * 0.6, y - k, B, y + k / 2].map((z) => +z.toFixed(1)).join(' ') + '" stroke="#8a5a26" stroke-opacity="' + (0.05 + 0.07 * (i % 3)).toFixed(2) + '" stroke-width="' + (1 + i % 4) + '"/>'; }
      for (let x = 3; x < L; x += 6) cuon += 'M' + x + ' -20Q' + (x + 4) + ' 0 ' + x + ' 20';
      const lg = (n, ds, x) => '<linearGradient id="' + id + '-' + n + '" ' + (x || 'x2="0" y2="1"') + '>' + ds.map((d) => '<stop offset="' + d[0] + '" stop-color="' + d[1] + '"/>').join('') + '</linearGradient>';
      vung.innerHTML = '<svg viewBox="0 0 ' + B + ' ' + H + '" role="group" aria-label="Mạch điện Hình 11.2"><defs>' + lg('go', [[0, '#f3d7a8'], [1, '#d3a368']], 'x2="1" y2="1"') + '<radialGradient id="' + id + '-dong" cx=".35" cy=".3"><stop stop-color="#fff3c0"/><stop offset=".5" stop-color="#e0b04a"/><stop offset="1" stop-color="#9b6d1b"/></radialGradient>' +
        lg('thau', [[0, '#fff0b8'], [0.5, '#dba83c'], [1, '#94681a']]) + lg('thep', [[0, '#f7fafc'], [0.5, '#d3dce4'], [1, '#a9b7c3']]) + lg('cu', [[0, '#ffd2a8'], [0.3, '#e08a48'], [1, '#8a3f14']]) + lg('su', [[0, '#ffffff'], [1, '#cfc8ba']]) + lg('den', [[0, '#52606c'], [0.25, '#2b353f'], [1, '#161c22']]) + '</defs>' +
        '<rect width="' + B + '" height="' + H + '" fill="' + U('go') + '"/><g fill="none">' + van + '</g><path d="M' + B * 0.55 + ' 0H' + B * 0.85 + 'L' + B * 0.45 + ' ' + H + 'H' + B * 0.1 + 'Z" fill="#fff" opacity=".13"/>' +
        '<g fill="none" stroke-linecap="round">' + D.concat(DV).map(day).join('') + D.map((d) => '<path class="kt-chay" d="' + d[0] + '" stroke="#fff6b8" stroke-width="4.5" stroke-dasharray="0.1 22"/>').join('') + '</g>' +
        '<g transform="translate(' + sx + ' ' + sy + ')"><rect x="-90" y="-52" width="188" height="118" rx="12" fill="#0004"/><rect x="-96" y="-60" width="192" height="118" rx="12" fill="' + U('thep') + '" stroke="#5f6f7d"/><rect x="-62" y="-36" width="124" height="50" rx="7" fill="#0c2a1f"/><text y="0" text-anchor="middle" class="so-den">12 V</text>' + ten(0, 42, 'Nguồn điện', 'Source') + '</g>' + coc(sp[0], sp[1], RED) + coc(sm[0], sm[1], BLK) +
        '<text x="' + (sp[0] + 22) + '" y="' + (sp[1] + 2) + '" font-size="22">+</text><text x="' + (w ? sm[0] - 4 : sm[0] + 20) + '" y="' + (w ? sm[1] - 18 : sm[1] + 2) + '" font-size="24">−</text>' +
        '<g class="kt-k" role="button" tabindex="0" aria-label="Công tắc K"><g transform="translate(' + kx + ' ' + ky + ')"><rect class="kt-vien" x="-100" y="-60" width="200" height="96" rx="18"/><rect x="-100" y="-62" width="200" height="112" fill="transparent"/><rect x="-88" y="-20" width="186" height="50" rx="10" fill="#0004"/><rect x="-94" y="-26" width="188" height="50" rx="10" fill="' + U('den') + '"/><rect x="-90" y="-24" width="180" height="2.5" rx="1" fill="#fff" opacity=".4"/>' +
        '<rect x="30" y="-12" width="14" height="22" rx="3" fill="' + U('thau') + '"/><g transform="translate(-40 0)"><g class="kt-can"><rect y="-5" width="86" height="10" rx="3" fill="' + U('thau') + '" stroke="#7b5613" stroke-width=".8"/><rect x="84" y="-9" width="26" height="18" rx="7" fill="#b3202a"/><rect x="87" y="-7" width="20" height="4" rx="2" fill="#fff" opacity=".5"/></g><circle r="8" fill="' + U('dong') + '" stroke="#7b5613"/></g><text class="kt-kt" y="48" text-anchor="middle" font-size="18"></text></g></g>' + coc(kl[0], kl[1], RED) + coc(kr[0], kr[1], RED) +
        '<g transform="translate(' + hx + ' ' + hy + ')"><rect x="-14" y="10" width="' + (L + 32) + '" height="32" rx="12" fill="#0003"/><rect x="-38" y="-42" width="' + (L + 76) + '" height="7" rx="3.5" fill="' + U('thep') + '" stroke="#6b7a87" stroke-width=".8"/><rect x="-12" y="-20" width="' + (L + 24) + '" height="40" rx="6" fill="' + U('su') + '"/><rect y="-20" width="' + L + '" height="40" fill="' + U('cu') + '"/><path d="' + cuon + '" fill="none" stroke="#6d2f0c" stroke-opacity=".55" stroke-width="1.6"/><rect class="kt-dung" y="-20" height="40" fill="#ffe14d" opacity=".42"/>' +
        '<rect x="-22" y="-48" width="16" height="78" rx="5" fill="' + U('den') + '"/><rect x="' + (L + 6) + '" y="-48" width="16" height="78" rx="5" fill="' + U('den') + '"/>' + ten(L / 2, 46, 'Biến trở', 'Rheostat') + '</g>' + coc(thanh[0], thanh[1], RED) + coc(cuoi[0], cuoi[1], RED) +
        dongHo(vx, vy, false, w) + dongHo(ax, ay, true, w) +
        '<g transform="translate(' + rx + ' ' + ry + ')"><rect x="-68" y="-18" width="146" height="50" rx="9" fill="#0003"/><rect x="-74" y="-24" width="148" height="48" rx="9" fill="' + U('den') + '"/><path d="M-80 0H80" stroke="#d3dce4" stroke-width="5"/><rect x="-50" y="-15" width="100" height="30" rx="5" fill="' + U('su') + '" stroke="#9b9382"/><text y="7" text-anchor="middle" font-size="20">R</text>' + ten(0, 44, 'Điện trở', 'Resistor') + '</g>' + coc(ri[0], ri[1], BLK) + coc(ro[0], ro[1], BLK) +
        /* con chạy vẽ sau cùng: ở hai đầu hành trình vẫn nằm trên cọc nối nên luôn cầm được */
        '<g class="kt-chayy" role="slider" tabindex="0" aria-label="Con chạy biến trở" aria-valuemin="0" aria-valuemax="' + RM + '"><rect x="-34" y="-84" width="68" height="112" fill="transparent"/><rect class="kt-vien" x="-27" y="-74" width="54" height="68" rx="14"/><path d="M-5 -26L5 -26L3 -14H-3Z" fill="' + U('thau') + '" stroke="#7b5613" stroke-width=".8"/><rect x="-17" y="-52" width="34" height="27" rx="5" fill="' + U('thau') + '" stroke="#7b5613"/><rect x="-13" y="-70" width="26" height="22" rx="8" fill="' + U('den') + '"/><rect x="-9" y="-67" width="18" height="4" rx="2" fill="#fff" opacity=".5"/></g></svg>';
      const svg = vung.firstChild, s = svg.querySelector('.kt-chayy'), k = svg.querySelector('.kt-k'), px = (e) => e.clientX * B / svg.getBoundingClientRect().width;
      s.onpointerdown = (e) => { try { s.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } keo = { x: px(e), rb: may().rb }; e.preventDefault(); s.focus({ preventScroll: true }); };
      s.onpointermove = (e) => { if (keo) dat(keo.rb - (px(e) - keo.x) * RM / L); };
      s.onpointerup = s.onpointercancel = () => { if (!keo) return; keo = null; hut(0.2); api.doi();   /* 0,2 V: ở cuối thanh vôn kế chỉ 2,77 V, không được tự nhảy vào 3 V */ };
      s.onkeydown = (e) => { const d = { ArrowRight: -0.25, ArrowUp: -0.25, ArrowLeft: 0.25, ArrowDown: 0.25, PageUp: -2, PageDown: 2 }[e.key]; const t = e.key === 'Home' ? RM : e.key === 'End' ? 0 : d ? Math.round((may().rb + d) * 4) / 4 : null; if (t === null) return; e.preventDefault(); dat(t); hut(0.02); api.doi(); };
      k.onclick = () => { may().dong = !may().dong; hut(0.02); api.doi(); };
      k.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); k.onclick(); } };
    }
    const dat = (v) => { may().rb = Math.max(0, Math.min(RM, v)); song(); };
    /* thả tay gần đúng mức thì vào hẳn mức đó */
    const hut = (gan) => { const r = api.lan(), x = may(); if (x.dong && r > 0 && Math.abs(doMach(true, x.rb).U - MUC[r]) <= gan) x.rb = rbCho(MUC[r]); };
    /* cập nhật nhanh khi đang kéo: kim, con chạy, cần gạt. Mặt đồng hồ phóng to nằm ngoài vùng hình nên tìm từ khung */
    function song() {
      const x = may(), kh = vung.closest('.kt'), s = vung.querySelector('.kt-chayy'); if (!s) return; m = doMach(x.dong, x.rb); const p = L * (1 - x.rb / RM);
      s.setAttribute('transform', 'translate(' + (hx + p) + ' ' + hy + ')'); s.setAttribute('aria-valuenow', +x.rb.toFixed(2)); s.setAttribute('aria-valuetext', x.dong ? 'Con chạy ở ' + Math.round(p / L * 100) + ' phần trăm' : 'Mạch đang hở');
      const d = vung.querySelector('.kt-dung'); d.setAttribute('x', p); d.setAttribute('width', L - p); d.style.opacity = x.dong ? 0.42 : 0;
      kh.querySelectorAll('.kA').forEach((n) => { n.style.transform = 'rotate(' + K.goc(m.I, AMAX) + 'deg)'; }); kh.querySelectorAll('.kV').forEach((n) => { n.style.transform = 'rotate(' + K.goc(m.U, VMAX) + 'deg)'; });
      vung.querySelector('.kt-can').style.transform = 'rotate(' + (x.dong ? 0 : -32) + 'deg)'; vung.querySelector('.kt-kt').textContent = 'K ' + (x.dong ? 'đóng' : 'mở') + (api.en() ? (x.dong ? ' · closed' : ' · open') : ''); vung.querySelector('.kt-k').setAttribute('aria-pressed', x.dong);
      vung.querySelectorAll('.kt-chay').forEach((n) => { n.style.display = x.dong ? '' : 'none'; });
      vung.querySelector('.kt-k').classList.toggle('sang', viec === 'k'); s.classList.toggle('sang', viec === 'chay');
    }
    /* chấm sáng chạy theo chiều dòng điện; đứng yên khi giảm chuyển động */
    const im = window.matchMedia('(prefers-reduced-motion:reduce)');
    const nhip = (t) => { if (!vung.isConnected && cu) { huy(); return; } const d = Math.min(50, t - cu || 0); cu = t; if (may().dong && !im.matches) { off -= d * m.I * 0.045; vung.querySelectorAll('.kt-chay').forEach((n) => { n.style.strokeDashoffset = off; }); } raf = window.requestAnimationFrame(nhip); };
    const doCo = () => { const w = vung.clientWidth; if (!w) return; const r = w >= 560; if (r !== rong) { rong = r; ve(); song(); } }, ro = window.ResizeObserver ? new window.ResizeObserver(doCo) : null; if (ro) ro.observe(vung);
    const huy = () => { window.cancelAnimationFrame(raf); if (ro) ro.disconnect(); };
    raf = window.requestAnimationFrame(nhip);
    return { ve: () => { if (rong === null) rong = (vung.clientWidth || 600) >= 560; ve(); }, capNhat: (v) => { viec = v; song(); }, chinh: () => hut(0.02), huy: huy };
  }

  /* ---------- Bảng và đồ thị ---------- */
  function doThi(S) {
    const X = (u) => 44 + u * 20, Y = (i) => 190 - i * 76; let s = '';
    MUC.forEach((u) => { s += '<path d="M' + X(u) + ' 190V26" class="luoi"/><text x="' + X(u) + '" y="209" text-anchor="middle">' + u + '</text>'; }); [0.5, 1, 1.5, 2].forEach((i) => { s += '<path d="M44 ' + Y(i) + 'H300" class="luoi"/><text x="37" y="' + (Y(i) + 5) + '" text-anchor="end">' + so(i) + '</text>'; });
    s += '<path d="M44 14V190H318" class="truc"/><text x="52" y="18">I (A)</text><text x="322" y="226" text-anchor="end">U (V)</text>';
    /* đường thẳng qua O khớp nhất với số em đo, chỉ hiện sau khi em đã nhận ra dạng đồ thị */
    if ((S.buoc === 'nx' && S.nx > 0) || S.buoc === 'kl') { const k = S.so.reduce((a, i, j) => a + i * MUC[j], 0) / MUC.reduce((a, t) => a + t * t, 0); s += '<path d="M44 190L' + X(12.5) + ' ' + Y(12.5 * k) + '" class="thang"/>'; }
    S.so.forEach((v, j) => { if (v !== null) s += '<circle cx="' + X(MUC[j]) + '" cy="' + Y(v) + '" r="6.5" class="diem"/>'; }); return s;
  }
  const G = [['I cũng tăng gấp đôi', 'I doubles'], ['I giảm một nửa', 'I halves'], ['I không đổi', 'I stays the same']];
  const KB = {
    ten: ['Thí nghiệm định luật Ohm', 'Ohm’s law experiment'], tenBang: 'Bảng 11.2', tenDoThi: 'Đồ thị cường độ dòng điện I theo hiệu điện thế U', nhan: 'I', donVi: 'A', muc: MUC,
    ghiChu: 'Theo KHTN 9, Bài 11, Hình 11.2 và Bảng 11.2. Chấm sáng trên dây chỉ minh hoạ chiều dòng điện. Dây nối, ampe kế và vôn kế được coi là lí tưởng. Mô phỏng không thay thực hành thật; không dùng điện ổ cắm để làm thí nghiệm.',
    may: () => ({ dong: false, rb: RM }), canh: canh, cham: cham, doThi: doThi,
    duDoan: { q: ['Dự đoán: tăng hiệu điện thế U gấp đôi thì cường độ dòng điện I thế nào?', 'Predict: if the voltage U doubles, what happens to the current I?'], chon: G, dung: 0 },
    viec: (may, r) => {
      const t = MUC[r], id = 'kt-m';
      if (san(may, r)) return { san: true, q: [(t ? 'Vôn kế chỉ đúng ' + t + ' V. ' : 'Mạch hở, vôn kế chỉ 0 V. ') + 'Ampe kế chỉ bao nhiêu?', 'What does the ammeter read?'], phong: K.phong(AMAX, 1, 'A', 'kA', id, 'Mặt ampe kế phóng to, giới hạn 3 A, vạch nhỏ 0,1 A') };
      if (!t) return { q: ['Chạm công tắc K để mở mạch.', 'Tap switch K to open the circuit.'], viec: 'k' };
      if (!may.dong) return { q: ['Chạm công tắc K để đóng mạch.', 'Tap switch K to close the circuit.'], viec: 'k' };
      return { q: ['Kéo con chạy tới khi vôn kế chỉ ' + t + '\u00a0V.', 'Drag the slider until the voltmeter reads ' + t + ' V.'], viec: 'chay', goiY: 'Kéo sang phải thì U tăng.', phong: K.phong(VMAX, 3, 'V', 'kV', id, 'Mặt vôn kế phóng to, giới hạn 15 V, vạch nhỏ 0,5 V') };
    },
    nhanXet: [
      { q: ['Các điểm trên đồ thị nằm trên đường nào?', 'What line do the points lie on?'], chon: [['Đường cong', 'A curve'], ['Đường thẳng qua gốc O', 'A straight line through O'], ['Đường nằm ngang', 'A horizontal line']], dung: 1, goiY: 'Nhìn lại đồ thị: thử đặt thước từ gốc O qua các điểm.' },
      { q: ['U tăng từ 3 V lên 6 V thì I thay đổi thế nào?', 'When U goes from 3 V to 6 V, how does I change?'], chon: [G[1], G[2], G[0]], dung: 2, goiY: 'So hai ô I ở cột 3 V và 6 V trong bảng.' },
      { q: ['Nhìn hàng U/I. Em thấy gì?', 'Look at the U/I row. What do you see?'], chon: [['Gần như không đổi', 'Almost constant'], ['Tăng dần', 'Increasing'], ['Giảm dần', 'Decreasing']], dung: 0, goiY: 'So các số trong hàng U/I. Lệch chút ít là do đọc kim.' }],
    ketLuan: (o, dung) => { const tb = o.slice(1).map((i, j) => MUC[j + 1] / i).reduce((x, y) => x + y) / (o.length - 1);
      return { q: ['Định luật Ohm: I = U/R. Cường độ dòng điện tỉ lệ thuận với hiệu điện thế, tỉ lệ nghịch với điện trở.', 'Ohm’s law: the current is directly proportional to the voltage and inversely proportional to the resistance.'], goiY: 'Em đo được R ≈ ' + so(tb, 1) + ' Ω. Dự đoán lúc đầu của em ' + (dung ? 'đúng' : 'chưa đúng, nhưng số đo đã cho em câu trả lời') + '.' }; },
    them: [{ href: '#/thi-nghiem/circ-tu-lap', chu: 'Tự lắp mạch điện' }],
    bang: (S) => { const T = [{ ten: 'U (V)', o: MUC.map(String) }, { ten: 'I (A)', doLai: true, o: S.so.map((v) => (v === null ? '' : so(v))) }]; if ((S.buoc === 'nx' && S.nx >= 2) || S.buoc === 'kl') T.push({ ten: 'U/I (Ω)', o: S.so.map((v, i) => (i && v ? so(MUC[i] / v, 1) : '–')) }); return T; }
  };
  window.TnOhm = { doMach, rbCho, san, cham, MUC, KB };
  window.LabSims = Object.assign(window.LabSims || {}, { 'circ-ohm': { khung: true, fn: (b) => K.dung(b, KB), vi: 'Thí nghiệm định luật Ohm (Hình 11.2)', en: 'Ohm’s law experiment (Figure 11.2)', intro: '' } });
})();

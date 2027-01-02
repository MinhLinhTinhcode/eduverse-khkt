/* ==========================================================================
   CẢM ỨNG ĐIỆN TỪ trên khung từng bước (js/khung-tn.js), KHTN 9, Bài 14. Nạp SAU js/em-lab.js, js/tn-quang.js.
   em-magnet      Nam châm và cuộn dây            Thí nghiệm 1, Hình 14.1, 14.2
   em-conditions  Khi nào có dòng điện cảm ứng?   gom các thí nghiệm của bài: mạch hở, mạch kín, bóp, quay, nam châm điện
   Từ thông của nam châm lấy từ EmLab.engine.fluxMagnet; kim điện kế lệch theo tốc độ đổi của từ thông (mô hình minh hoạ, không có đơn vị).
   Quy ước: đưa cực Bắc lại gần thì kim lệch PHẢI, như các thí nghiệm khác của Bài 14 trong app.
   Câu dự đoán, nhận xét là bản nháp, chờ nhóm và giáo viên chọn.
   ========================================================================== */
(function () {
  'use strict';
  const K = window.KhungTN, Q = window.TnQuang, E = window.EmLab && window.EmLab.engine; if (!K || !Q || !E) return;
  const { NG, lg, go, keo, khoCanh } = Q.tay, XA = 11.5, GAN = 1, RC = E.A_COIL, NM = E.H_MAG, NHAY = 0.34, kep = (v, a, b) => Math.max(a, Math.min(b, v)), f1 = (v) => +v.toFixed(1), muot = (u) => u * u * (3 - 2 * u);

  /* ---------- Hàm thuần: trạng thái máy m ----------
     d khoảng cách từ đầu nam châm tới giữa cuộn dây (cm); cuc 1 là cực Bắc hướng vào cuộn dây; a phần tiết diện còn lại; th góc quay cuộn dây (rad); I dòng điện của nam châm điện (0 đến 1); kin mạch kín */
  const moi = (x) => Object.assign({ d: XA, cuc: 1, a: 1, th: 0, I: 1, dien: false, kin: true, toc: 0, kim: 0, dinh: 0, chay: null, xong: -1, goi: '' }, x);
  const tu = (m) => m.cuc * E.fluxMagnet(m.d, 1) * m.a * Math.cos(m.th) * (m.dien ? m.I : 1);
  /* Đi tiếp dt giây; trước khi gọi có thể đã đổi m.d bằng tay (truoc = từ thông lúc trước). Trả 'xong' khi chuyển động do nút bấm vừa kết thúc và kim đã về 0 */
  function tien(m, dt, truoc) {
    const c = m.chay; if (c) { c.t += dt; const u = muot(Math.min(1, c.t / c.giay)); for (const k in c.den) m[k] = c.tu[k] + (c.den[k] - c.tu[k]) * u; }
    m.toc += ((tu(m) - truoc) / dt - m.toc) * Math.min(1, dt / 0.06); if (Math.abs(m.toc) < 1e-3) m.toc = 0;
    m.kim = m.kin ? Math.tanh(NHAY * m.toc) : 0; if (Math.abs(m.kim) > Math.abs(m.dinh)) m.dinh = m.kim;
    if (c && c.t >= c.giay + 0.3 && Math.abs(m.kim) < 0.01) { m.chay = null; m.kim = m.toc = 0; m.xong = c.lan; if (c.lan < 0) m.dinh = 0; return 'xong'; } return m.chay || Math.abs(m.kim) > 0.002 ? 'chay' : '';
  }
  const batDau = (m, den, giay, lan) => { const c = { t: 0, giay, lan, den, tu: {} }; for (const k in den) c.tu[k] = m[k]; m.chay = c; m.dinh = 0; m.xong = -1; m.goi = ''; };
  const chayHet = (m) => { let k = 0; while (m.chay && k++ < 2000) tien(m, 1 / 60, tu(m)); return m; };   /* cho kiểm thử */
  /* Đường sức của thanh nam châm (hai cực điểm ở hai đầu), toạ độ cm, gốc ở giữa nam châm */
  const DUONG = (() => { const L = [], c = NM - 0.3; for (let g = 0; g < 24; g++) { const a = (g + 0.5) * Math.PI / 12; let x = c + 0.3 * Math.cos(a), y = 0.3 * Math.sin(a); const D = [[x, y]]; for (let k = 0; k < 900; k++) { const r1 = Math.hypot(x - c, y) ** 3, r2 = Math.hypot(x + c, y) ** 3, bx = (x - c) / r1 - (x + c) / r2, by = y / r1 - y / r2, b = Math.hypot(bx, by); x += 0.12 * bx / b; y += 0.12 * by / b; if (k % 2) D.push([x, y]); if (Math.hypot(x + c, y) < 0.3 || Math.hypot(x, y) > 30) break; } L.push(D); } return L; })();
  /* Những đường sức xuyên qua tiết diện cuộn dây */
  function xuyen(m) {
    if (m.dien && m.I < 0.03) return []; const X = m.d + NM, r = RC * m.a, ux = Math.sin(m.th), uy = Math.cos(m.th), R = [];
    DUONG.forEach((D, i) => { let n = 0; for (let k = 1; k < D.length; k++) { const p = D[k - 1], q = D[k], s1 = (p[0] - X) * uy - p[1] * ux, s2 = (q[0] - X) * uy - q[1] * ux; if (s1 * s2 > 0 || s1 === s2) continue; const t = s1 / (s1 - s2), x = p[0] + (q[0] - p[0]) * t - X, y = p[1] + (q[1] - p[1]) * t; if (Math.abs(x * ux + y * uy) <= r) n += s2 > s1 ? 1 : -1; } if (n) R.push(i); }); return R;
  }

  /* ---------- Điện kế: số 0 ở giữa ---------- */
  const V = (g, r) => [f1(r * Math.sin(g * Math.PI / 180)), f1(-r * Math.cos(g * Math.PI / 180))], GK = (v) => f1(v * 50);
  const vet = (v) => (Math.abs(v) < 0.02 ? '' : 'M' + V(0, 66) + 'A66 66 0 0 ' + (v > 0 ? 1 : 0) + ' ' + V(GK(v), 66));
  function matG(m, id) {
    let s = ''; for (let i = -10; i <= 10; i++) { const g = i * 5, to = i % 5 === 0; s += '<path d="M' + V(g, 88) + 'L' + V(g, to ? 74 : 80) + '" stroke="#1b2733" stroke-width="' + (to ? 2.4 : 1.2) + '"/>'; }
    return '<path d="M' + V(-50, 88) + 'A88 88 0 0 1 ' + V(50, 88) + '" fill="none" stroke="#1b2733" stroke-width="1.6"/>' + s + '<text y="-94" text-anchor="middle" class="m1">0</text><text x="' + (V(-50, 62)[0] - 2) + '" y="-30" text-anchor="middle" class="m1">trái</text><text x="' + (V(50, 62)[0] + 2) + '" y="-30" text-anchor="middle" class="m1">phải</text><text x="27" y="-2" text-anchor="middle" class="m3">G</text><path class="cu-vet" d="' + vet(m.dinh) + '" fill="none" stroke="#f0a51e" stroke-width="9" stroke-opacity=".75"/><g class="cu-kim" transform="rotate(' + GK(m.kim) + ')"><path d="M-2 0L0 -84L2 0Z" fill="#d4202c"/></g><circle r="7" fill="url(#' + id + '-dong)" stroke="#7b5613"/>';
  }
  const phongG = (m) => '<svg class="kt-phong cu-g" viewBox="-86 -112 172 124" role="img" aria-label="Điện kế phóng to">' + matG(m, 'kt-m') + '</svg>';

  /* nguồn điện có núm chỉnh dòng điện (thay cho pin), dùng ở em-electro */
  const nguonChinh = (id, x, y) => '<g class="kt-k" data-nguon role="button" tabindex="0" aria-label="Núm chỉnh dòng điện" transform="translate(' + x + ' ' + y + ')"><rect class="kt-vien" x="-52" y="-42" width="113" height="84" rx="14"/><rect x="-44" y="-34" width="97" height="68" rx="10" fill="' + NG(id, 'vo') + '"/><g fill="#dfe5ea">' + [-130, -65, 0, 65, 130].map((g) => '<circle cx="' + f1(4 + 23 * Math.sin(g * Math.PI / 180)) + '" cy="' + f1(-10 - 23 * Math.cos(g * Math.PI / 180)) + '" r="1.8"/>').join('') + '</g><g class="cu-num"><circle r="17" fill="' + NG(id, 'thep') + '" stroke="#5d6b77"/><path d="M0 -4V-15" stroke="#d4202c" stroke-width="4" stroke-linecap="round"/></g><text x="4" y="29" text-anchor="middle" font-size="16" style="fill:#fff">nguồn</text></g>';

  /* ---------- Cảnh dùng chung ---------- */
  function canh(vung, api) {
    const id = api.id, may = () => api.may(), en = (v, e) => v + (api.en() ? ' <tspan font-weight="600" font-size="15">' + e + '</tspan>' : ''); let o = null, viec = '', kg = 0, truoc = 0, luc = 0, cam = null, ttCu = null;
    const vong = (m, sau) => { const g0 = 0.3, n = 9, R = RC * o.c, g = g0 + m.th, rx = Math.max(1.5, R * Math.abs(Math.sin(g))), ry = R * (0.25 + 0.75 * m.a) * (m.a < 1 ? 0.96 : 1), dai = 1.7 * o.c; let s = ''; for (let i = 0; i < n; i++) { const z = (i / (n - 1) * 2 - 1) * dai * Math.cos(g) / Math.cos(g0); s += 'M' + f1(z) + ' ' + f1(-ry) + 'A' + f1(rx) + ' ' + f1(ry) + ' 0 0 ' + (sau ? 0 : 1) + ' ' + f1(z) + ' ' + f1(ry); } return s; };
    function veKho(w) {
      o = w ? { B: 920, H: 520, x: 650, y: 150, c: 30, g: [650, 440], tg: 1.25, n: [30, 42] } : { B: 480, H: 524, x: 350, y: 118, c: 17.5, g: [300, 440], tg: 1.5, n: [16, 30] }; if (!w && may().dien) { o.g = [350, 452]; o.tg = 1.12; }
      const c = o.c, L = NM * 2 * c, h = 1.5 * c, m = may(), dong = '#c8702a', gt = o.g[1] - 112 * o.tg, kx = o.x - 1.2 * c, ky = o.x + 1.2 * c, gx = [o.g[0] - 70 * o.tg, o.g[0] + 70 * o.tg];
      const nam = m.dien ? '<rect x="' + -L / 2 + '" y="' + -h * 0.36 + '" width="' + L + '" height="' + h * 0.72 + '" rx="4" fill="' + NG(id, 'thep') + '" stroke="#6b7c89"/><path d="' + Array.from({ length: 12 }, (_, i) => { const x = f1(-L * 0.4 + i * L * 0.8 / 11); return 'M' + x + ' ' + f1(-h * 0.5) + 'q' + f1(c * 0.16) + ' ' + f1(h * 0.5) + ' 0 ' + f1(h); }).join('') + '" fill="none" stroke="#1c7a4c" stroke-width="' + f1(c * 0.25) + '" stroke-linecap="round"/>'
        : '<rect x="' + (-L / 2 + 4) + '" y="' + (-h / 2 + 8) + '" width="' + L + '" height="' + h + '" rx="6" fill="#0003"/>' + [[-1, m.cuc < 0], [1, m.cuc > 0]].map(([s, bac]) => '<path d="' + (s < 0 ? 'M0 ' + -h / 2 + 'H' + (-L / 2 + 6) + 'q-6 0 -6 6V' + (h / 2 - 6) + 'q0 6 6 6H0Z' : 'M0 ' + -h / 2 + 'H' + (L / 2 - 6) + 'q6 0 6 6V' + (h / 2 - 6) + 'q0 6 -6 6H0Z') + '" fill="' + NG(id, bac ? 'do' : 'xanh') + '"/><text x="' + s * L * 0.34 + '" y="' + (h * 0.18) + '" text-anchor="middle" font-size="' + f1(h * 0.55) + '" style="fill:#fff">' + (bac ? 'N' : 'S') + '</text>').join('');
      const keoDuoc = !m.ca;
      vung.innerHTML = '<svg viewBox="0 0 ' + o.B + ' ' + o.H + '" role="group" aria-label="Nam châm, cuộn dây và điện kế"><defs>' + lg(id, 'go', [[0, '#f3d7a8'], [1, '#d3a368']], 'x2="1" y2="1"') + lg(id, 'do', [[0, '#ff7a6b'], [0.3, '#e02d25'], [1, '#a5140f']]) + lg(id, 'xanh', [[0, '#6fa8ff'], [0.3, '#2263d6'], [1, '#123e94']]) + lg(id, 'thep', [[0, '#f7fafc'], [0.5, '#c9d4dd'], [1, '#93a3b0']]) + lg(id, 'day', [[0, '#ffc98e'], [0.35, '#d9803a'], [1, '#9a4f17']]) + lg(id, 'vo', [[0, '#52606c'], [0.3, '#2b353f'], [1, '#161c22']]) + lg(id, 'dong', [[0, '#fff0b8'], [0.5, '#dba83c'], [1, '#94681a']]) + lg(id, 'pin', [[0, '#5bd08c'], [0.4, '#1f8f5f'], [1, '#0d5a39']]) + '</defs>' + go(id, o.B, o.H) +
        '<g class="cu-duong" fill="none" stroke-linecap="round" pointer-events="none">' + DUONG.map((D) => '<path d="M' + D.map((p) => f1(p[0] * c) + ' ' + f1(p[1] * c)).join('L') + '"/>').join('') + '</g>' +
        (m.dien ? '<g class="cu-mach"><path d="" class="cu-nguon" fill="none" stroke="#1c7a4c" stroke-width="5" stroke-linejoin="round"/></g>' : '') +
        '<path class="cu-day1" fill="none" stroke="' + dong + '" stroke-width="6" stroke-linejoin="round"/><path class="cu-day2" fill="none" stroke="' + dong + '" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><text class="cu-ho" x="' + (ky + 46) + '" y="' + (gt - 26) + '" font-size="18" style="fill:#a5140f"></text>' +
        '<g class="cu-cuon" transform="translate(' + o.x + ' ' + o.y + ')"><path class="cu-sau" fill="none" stroke="#9a5520" stroke-width="' + f1(c * 0.24) + '"/></g>' +
        '<g class="cu-nam ' + (keoDuoc ? 'kt-chayy' : 'kt-k') + '" data-nam role="' + (keoDuoc ? 'slider' : 'button') + '" tabindex="0" aria-label="' + (m.dien ? 'Nam châm điện' : 'Nam châm') + (keoDuoc ? ', cách cuộn dây, xăng-ti-mét" aria-valuemin="1" aria-valuemax="12' : '') + '"><rect x="' + (-L / 2 - 8) + '" y="' + (-Math.max(h / 2, 26) - 8) + '" width="' + (L + 16) + '" height="' + (2 * Math.max(h / 2, 26) + 16) + '" fill="transparent"/><rect class="kt-vien" x="' + (-L / 2 - 7) + '" y="' + (-h / 2 - 9) + '" width="' + (L + 14) + '" height="' + (h + 18) + '" rx="12"/>' + nam + '</g>' +
        '<g class="kt-k cu-cuon2" data-cuon transform="translate(' + o.x + ' ' + o.y + ')"' + (m.ca ? ' role="button" tabindex="0" aria-label="Cuộn dây"' : ' pointer-events="none"') + '><rect class="cu-cham" x="' + -2.4 * c + '" y="' + -3.2 * c + '" width="' + 4.8 * c + '" height="' + 6.4 * c + '" fill="transparent" pointer-events="none"/><rect class="kt-vien" x="' + -2.9 * c + '" y="' + -3.4 * c + '" width="' + 5.8 * c + '" height="' + 6.8 * c + '" rx="16"/><path class="cu-truoc" fill="none" stroke="' + NG(id, 'day') + '" stroke-width="' + f1(c * 0.27) + '" pointer-events="none"/><g class="cu-kep">' + [-1, 1].map((s) => '<rect x="' + -2.1 * c + '" y="' + (s < 0 ? -0.5 * c : 0) + '" width="' + 4.2 * c + '" height="' + 0.5 * c + '" rx="6" fill="' + NG(id, 'vo') + '"/>').join('') + '</g></g>' +
        (m.dien ? '<g class="kt-k" data-khoa role="button" tabindex="0" aria-label="Công tắc K" transform="translate(' + (w ? 190 : 110) + ' ' + (w ? 400 : 440) + ')"><rect x="-60" y="-52" width="120" height="84" fill="transparent"/><rect class="kt-vien" x="-60" y="-50" width="120" height="80" rx="14"/><rect x="-48" y="-4" width="96" height="20" rx="6" fill="' + NG(id, 'vo') + '"/><circle cx="-34" cy="-6" r="8" fill="' + NG(id, 'dong') + '"/><circle cx="34" cy="-6" r="8" fill="' + NG(id, 'dong') + '"/><g class="cu-can"><path d="M-34 -8H34" stroke="#c9992f" stroke-width="7" stroke-linecap="round"/><circle cx="32" cy="-10" r="9" fill="' + NG(id, 'do') + '"/></g><text y="-34" text-anchor="middle" font-size="20">K</text></g>' + (m.chinh ? nguonChinh(id, w ? 380 : 110, w ? 398 : 350) : '<g transform="translate(' + (w ? 380 : 110) + ' ' + (w ? 398 : 350) + ')"><rect x="-44" y="-17" width="72" height="34" rx="7" fill="' + NG(id, 'pin') + '"/><rect x="28" y="-17" width="18" height="34" rx="5" fill="' + NG(id, 'dong') + '"/><rect x="46" y="-7" width="7" height="14" rx="2" fill="#dfe5ea"/><text x="-6" y="7" text-anchor="middle" font-size="18" style="fill:#fff">pin</text></g>') : '') +
        '<g transform="translate(' + o.g + ') scale(' + o.tg + ')"><rect x="-104" y="-118" width="212" height="152" rx="16" fill="#0003"/><rect x="-107" y="-122" width="214" height="152" rx="16" fill="' + NG(id, 'vo') + '"/><rect x="-96" y="-112" width="192" height="126" rx="10" fill="#fdfdf8"/>' + matG(m, id) + '<circle cx="-70" cy="-118" r="6" fill="' + NG(id, 'dong') + '"/><circle cx="70" cy="-118" r="6" fill="' + NG(id, 'dong') + '"/></g>' +
        '<text x="' + o.n[0] + '" y="' + o.n[1] + '" font-size="' + (w ? 21 : 19) + '" class="cu-so"></text></svg>';
      const svg = vung.firstChild, nc = svg.querySelector('[data-nam]');
      if (keoDuoc) keo(svg, nc, (p, dang) => { const q = o.x - (may().d + NM) * c; if (!dang) { if (may().chay) return [p[0] - q, 0]; cam = { d: may().d }; may().dinh = 0; may().xong = -1; may().goi = ''; chayKhung(); return [p[0] - q, 0]; } if (!cam) return; may().d = kep((o.x - p[0]) / c - NM, GAN, 12.5); },
        () => { if (!cam) return; const d0 = cam.d; cam = null; KB_MAGNET.tha(may(), api.lan(), d0); api.doi(); }, (d) => { if (may().chay) return; truoc = tu(may()); may().d = kep(may().d - d, GAN, 12.5); may().dinh = 0; may().xong = -1; chayKhung(); });
      else { const lam = () => { const v = api.lan() >= 0 && (may().kb || KB_DK).viec(may(), api.lan()); if (v && v.lam) { v.lam(); api.doi(); } }; svg.querySelectorAll('[data-nam],[data-cuon],[data-khoa],[data-nguon]').forEach((e) => { const dung = () => e.classList.contains('sang') && lam(); e.addEventListener('click', dung); e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); dung(); } }); }); }
    }
    function song() {
      const svg = vung.firstChild; if (!svg || !o) return; const m = may(), $ = (s) => svg.querySelector(s), c = o.c, xn = f1(o.x - (m.d + NM) * c), qua = xuyen(m), gt = o.g[1] - 112 * o.tg, ky = o.x + 1.2 * c, g2 = o.g[0] + 70 * o.tg;
      $('.cu-nam').setAttribute('transform', 'translate(' + xn + ' ' + o.y + ')'); $('.cu-nam').setAttribute('aria-valuenow', f1(m.d)); const dg = $('.cu-duong'); dg.setAttribute('transform', 'translate(' + xn + ' ' + o.y + ')'); dg.style.opacity = m.dien ? m.I : 1; Array.from(dg.children).forEach((p, i) => p.classList.toggle('qua', qua.includes(i)));
      $('.cu-sau').setAttribute('d', vong(m, Math.cos(m.th) >= 0)); $('.cu-truoc').setAttribute('d', vong(m, Math.cos(m.th) < 0)); const kp = $('.cu-kep'), ry = RC * c * (0.25 + 0.75 * m.a) * (m.a < 1 ? 0.96 : 1); kp.style.display = m.ca === 'bop' || m.bop ? '' : 'none'; Array.from(kp.children).forEach((r, i) => r.setAttribute('transform', 'translate(0 ' + f1(i ? ry + 3 : -ry - 3) + ')'));
      const yh = gt - 14, yd = f1(o.y + ry - 4); $('.cu-day1').setAttribute('d', 'M' + (o.x - 1.2 * c) + ' ' + yd + 'V' + yh + 'H' + (o.g[0] - 70 * o.tg) + 'V' + (gt + 20)); $('.cu-day2').setAttribute('d', 'M' + ky + ' ' + yd + 'V' + yh + (m.kin ? 'H' + g2 + 'V' + (gt + 20) : 'm' + f1(Math.min(34, Math.abs(g2 - ky) + 12)) + ' -26M' + g2 + ' ' + (yh + 8) + 'V' + (gt + 20))); $('.cu-ho').innerHTML = m.kin ? '' : en('Mạch hở', 'Open');
      if (m.dien) { const w = o.B > 600, L = NM * c, a = xn - L * 0.8, b = xn + L * 0.8, y = o.y + 0.75 * c; duongNguon(svg, w, a, b, y); $('.cu-can').setAttribute('transform', m.I > 0.02 ? '' : 'rotate(-32 -34 -8)'); }
      const n = m.dien ? Math.round(qua.length * m.I) : qua.length; $('.cu-so').innerHTML = en('Đường sức qua cuộn dây: ' + n, 'Lines through the coil');
      const k = document.getElementById(id); (k || svg).querySelectorAll('.cu-kim').forEach((e) => e.setAttribute('transform', 'rotate(' + GK(m.kim) + ')')); (k || svg).querySelectorAll('.cu-vet').forEach((e) => e.setAttribute('d', vet(m.dinh)));
      $('.cu-nam').classList.toggle('sang', viec === 'nam'); $('[data-cuon]').classList.toggle('sang', viec === 'cuon'); $('.cu-cham').setAttribute('pointer-events', viec === 'cuon' ? 'all' : 'none'); const kh = $('[data-khoa]'); if (kh) kh.classList.toggle('sang', viec === 'khoa'); const ng = $('[data-nguon]'); if (ng) { ng.classList.toggle('sang', viec === 'nguon'); $('.cu-num').setAttribute('transform', 'translate(4 -10) rotate(' + f1(-130 + 260 * m.I) + ')'); }
    }
    /* dây của nam châm điện: cuộn → K → pin → cuộn */
    function duongNguon(svg, w, a, b, y) { svg.querySelector('.cu-nguon').setAttribute('d', w ? 'M' + a + ' ' + y + 'V300H110V394H156M224 394H336M433 398H480V300H' + b + 'V' + y : 'M' + a + ' ' + y + 'V300H30V434H76M144 434H178V350H163M66 350H48V318H' + b + 'V' + y); }
    /* khung hình: chạy khi có chuyển động, tự nghỉ khi kim đã về 0 */
    function khung(t) { kg = 0; if (!vung.isConnected) return; const m = may(), dt = kep((t - luc) / 1000, 0.004, 0.05); luc = t; const k = tien(m, dt, truoc); truoc = tu(m); song(); if (k === 'xong') api.doi(); if (k || cam) kg = requestAnimationFrame(khung); }
    function chayKhung() { if (!kg) { luc = performance.now(); if (!cam && may().chay) truoc = tu(may()); kg = requestAnimationFrame(khung); } }
    const C = khoCanh(vung, veKho, song), kieu = () => { const m = may(); return [m.cuc, m.dien, m.ca || ''].join(); };
    return { ve: () => { ttCu = kieu(); C.ve(); truoc = tu(may()); }, huy: () => { cancelAnimationFrame(kg); C.huy(); }, chinh: () => { const m = may(); m.xong = -1; m.chay = null; if (m.ca) m.ca = '?'; },
      capNhat: (v) => { viec = v; if (kieu() !== ttCu) { ttCu = kieu(); C.ve(); truoc = tu(may()); } song(); if (may().chay) chayKhung(); } };
  }

  /* ---------- Thí nghiệm 1: nam châm và cuộn dây ---------- */
  const HUONG = [['Sang phải', 'To the right'], ['Sang trái', 'To the left'], ['Ở số 0', 'Stays at 0']], CHAM = 1.7, NHANH = 0.5, xa = (m) => m.d >= 9, gan = (m) => m.d <= 3, CHO = { q: ['Nhìn kim điện kế…', 'Watch the needle…'] };
  const LAN = [{ cuc: 1, vao: true, giay: CHAM }, { cuc: 1 }, { cuc: 1, vao: false, giay: CHAM }, { cuc: 1, vao: true, giay: NHANH }, { cuc: -1, vao: true, giay: CHAM }], KIM = ['Phải', 'Số 0', 'Trái', 'Phải, mạnh', 'Trái'];
  const tenCuc = (c) => (c > 0 ? ['cực Bắc (N)', 'north pole (N)'] : ['cực Nam (S)', 'south pole (S)']);
  const KB_MAGNET = {
    ten: ['Nam châm và cuộn dây', 'A magnet and a coil'], tenBang: 'Bảng quan sát', tenDoThi: 'Kim lệch nhiều hay ít, về phía nào ở năm lần thử', nhan: 'kim', donVi: '', muc: LAN, canh, gon: true, meo: 'Chạm một ô ở hàng Kim để làm lại lần đó.',
    ghiChu: 'Theo KHTN 9, Bài 14, Thí nghiệm 1, Hình 14.1 và 14.2. Đường màu cam là đường sức từ đang xuyên qua cuộn dây. Vệt vàng trên điện kế cho biết kim đã lệch tới đâu. Kim lệch phải hay trái còn tuỳ cách nối dây. Số đường sức và độ lệch kim là hình minh hoạ, không phải số đo thật.',
    may: () => moi(), giaTri: (m) => f1(Math.round(m.dinh * 100)) / 100,
    duDoan: { q: ['Đưa nam châm vào cuộn dây rồi để yên. Dự đoán: kim điện kế lệch lúc nào?', 'Push a magnet into the coil, then hold it still. Predict: when does the needle move?'], chon: [['Lúc nam châm đang chuyển động', 'While the magnet is moving'], ['Lúc nam châm đứng yên', 'While the magnet is still'], ['Cả hai lúc', 'Both']], dung: 0 },
    viec(m, r) {
      const c = LAN[r], g = m.goi, P = { phong: phongG(m), goiY: g }; if (m.chay) return Object.assign({ }, CHO, P);
      const di = (den, lan, giay) => () => batDau(m, { d: den }, giay, lan), chuan = (v, q, qe, n, ne) => Object.assign({ q: [q, qe], viec: 'nam', nut: [n, ne], lam: di(v ? GAN : XA, -1, 0.8) }, { goiY: g });
      if (m.cuc !== c.cuc) return xa(m) ? { q: ['Đổi cực: cho ' + tenCuc(c.cuc)[0] + ' hướng vào cuộn dây.', 'Turn the magnet: ' + tenCuc(c.cuc)[1] + ' faces the coil.'], viec: 'nam', nut: ['Đổi cực', 'Swap poles'], lam: () => { m.cuc = c.cuc; m.dinh = 0; m.goi = ''; m.xong = -1; } } : chuan(false, 'Đưa nam châm ra xa trước đã.', 'First move the magnet away.', 'Đưa ra xa', 'Move away');
      if (r === 1 && gan(m)) m.dinh = 0;
      if (r === 1) return gan(m) ? { san: true, q: ['Nam châm đứng yên trong cuộn dây. Kim điện kế ở đâu?', 'The magnet is still inside the coil. Where is the needle?'], phong: phongG(m), chon: [HUONG[2], HUONG[0], HUONG[1]], dung: 0, sai: 'Nhìn kim màu đỏ: nó đang chỉ vạch giữa.' } : chuan(true, 'Đưa nam châm vào trong cuộn dây trước đã.', 'First move the magnet into the coil.', 'Đưa vào', 'Move in');
      if (m.xong === r) return r === 3 ? { san: true, q: ['So với lúc đưa chậm, kim lệch thế nào?', 'Compared with the slow move, the needle moved…'], phong: phongG(m), chon: [['Nhiều hơn', 'More'], ['Ít hơn', 'Less'], ['Như cũ', 'The same']], dung: 0, sai: 'So vệt vàng lần này với cột thứ nhất trên biểu đồ.' } : { san: true, q: ['Lúc nam châm chuyển động, kim lệch về phía nào?', 'While the magnet was moving, which way did the needle go?'], phong: phongG(m), chon: HUONG, dung: m.dinh > 0 ? 0 : 1, sai: 'Nhìn vệt vàng: kim đã lệch về phía đó.' };
      if (c.vao ? !xa(m) : !gan(m)) return chuan(!c.vao, c.vao ? 'Đưa nam châm ra xa để bắt đầu.' : 'Đưa nam châm vào trong cuộn dây trước đã.', c.vao ? 'Move the magnet away to start.' : 'First move the magnet into the coil.', c.vao ? 'Đưa ra xa' : 'Đưa vào', c.vao ? 'Move away' : 'Move in');
      const t = tenCuc(c.cuc), q = r === 3 ? ['Lần này đưa ' + t[0] + ' vào cuộn dây thật nhanh.', 'This time push the ' + t[1] + ' in quickly.'] : c.vao ? ['Đưa ' + t[0] + ' vào cuộn dây, chậm thôi. Nhìn kim.', 'Push the ' + t[1] + ' slowly into the coil. Watch the needle.'] : ['Kéo nam châm ra xa cuộn dây. Nhìn kim.', 'Pull the magnet out of the coil. Watch the needle.'];
      return Object.assign({ q: q, viec: 'nam', nut: r === 3 ? ['Đưa vào nhanh', 'Push in quickly'] : c.vao ? ['Đưa vào', 'Push in'] : ['Kéo ra', 'Pull out'], lam: di(c.vao ? GAN : XA, r, c.giay) }, P);
    },
    /* Em tự kéo nam châm rồi thả ở m.d, bắt đầu từ d0: có đủ để tính là lần đo r không */
    tha(m, r, d0) {
      if (r < 0 || r === 1 || m.cuc !== LAN[r].cuc) return; const c = LAN[r], du = c.vao ? d0 >= 9 && gan(m) : d0 <= 3 && xa(m), v = Math.abs(m.dinh);
      if (!du) { if (Math.abs(m.d - d0) > 2) m.goi = c.vao ? 'Kéo một mạch từ xa vào trong cuộn dây nhé.' : 'Kéo một mạch từ trong cuộn dây ra xa nhé.'; return; }
      if (r !== 3 && v > 0.7) { m.goi = 'Hơi nhanh. Em kéo lại chậm hơn để lát nữa so.'; return; } if (r === 3 && v < 0.7) { m.goi = 'Chưa đủ nhanh. Em thử lại nhé.'; return; } if (v < 0.08) { m.goi = 'Chậm quá, kim hầu như không lệch. Em thử lại nhé.'; return; } m.xong = r; m.goi = '';
    },
    nhanXet: [
      { q: ['Khi nào kim điện kế lệch, tức là có dòng điện?', 'When does the needle move, that is, when is there a current?'], chon: [['Khi nam châm chuyển động', 'When the magnet moves'], ['Khi nam châm ở gần', 'When the magnet is near'], ['Lúc nào cũng có', 'All the time']], dung: 0, goiY: 'Xem cột thứ hai: nam châm ở ngay trong cuộn dây mà kim ở số 0.' },
      { q: ['Nam châm lại gần thì số đường sức từ qua cuộn dây thế nào?', 'As the magnet comes closer, the number of field lines through the coil…'], chon: [['Tăng', 'Increases'], ['Giảm', 'Decreases'], ['Không đổi', 'Stays the same']], dung: 0, goiY: 'Nhớ lại các đường màu cam khi nam châm vào gần.' },
      { q: ['Làm thế nào để kim lệch về phía ngược lại?', 'How can you make the needle go the other way?'], chon: [['Đổi cực hoặc đổi chiều chuyển động', 'Swap poles or reverse the motion'], ['Đưa vào nhanh hơn', 'Push in faster'], ['Giữ nam châm đứng yên', 'Hold the magnet still']], dung: 0, goiY: 'So cột 1 với cột 3 và cột 5.' }],
    ketLuan: (so, dung) => ({ q: ['Nam châm chuyển động làm số đường sức từ xuyên qua cuộn dây thay đổi. Lúc đó trong cuộn dây kín có dòng điện cảm ứng.', 'A moving magnet changes the number of field lines through the coil. Then an induced current flows in the closed coil.'], goiY: 'Nam châm đứng yên thì không có dòng điện. Dự đoán lúc đầu của em ' + (dung ? 'đúng' : 'chưa đúng, nhưng giờ em đã biết') + '.' }),
    them: [{ href: '#/thi-nghiem/em-conditions', chu: 'Làm tiếp: Khi nào có dòng điện?' }],
    bang: (S) => { const c = (T) => S.so.map((v, k) => (v === null ? '' : T[k])); return [{ ten: 'Cực', o: LAN.map((x) => (x.cuc > 0 ? 'N' : 'S')) }, { ten: 'Nam châm', o: ['Vào', 'Đứng yên', 'Ra', 'Vào nhanh', 'Vào'] }, { ten: 'Kim', doLai: true, o: c(KIM) }, { ten: 'Đường sức', o: c(['Tăng', 'Không đổi', 'Giảm', 'Tăng nhanh', 'Tăng']) }]; },
    doThi: (S) => { let s = '<path d="M50 14V206M50 110H318" class="truc"/><text x="58" y="26">phải</text><text x="58" y="204">trái</text><text x="43" y="115" text-anchor="end">0</text>'; S.so.forEach((v, k) => { const x = 74 + k * 49; if (v !== null) { const h = f1(Math.abs(v) * 84); s += h < 1 ? '<circle cx="' + (x + 17) + '" cy="110" r="6" class="diem"/>' : '<rect x="' + x + '" y="' + f1(v > 0 ? 110 - h : 110) + '" width="34" height="' + h + '" rx="5" class="' + (v > 0 ? 'cot' : 'cot2') + '"/>'; } s += '<text x="' + (x + 17) + '" y="' + (v !== null && v < 0 ? 104 : 130) + '" text-anchor="middle">' + (k + 1) + '</text>'; }); return s; }
  };

  /* ---------- Thí nghiệm gom: khi nào có dòng điện cảm ứng ---------- */
  const CA = [
    { k: 'ho', dat: { kin: false }, viec: 'nam', den: { d: GAN }, giay: 1.2, q: ['Mạch hở. Đưa nam châm vào cuộn dây.', 'The circuit is open. Push the magnet into the coil.'], nut: ['Đưa vào', 'Push in'], lech: false, ten: 'Mạch hở', dg: 'Đổi' },
    { k: 'kin', dat: {}, viec: 'nam', den: { d: GAN }, giay: 1.2, q: ['Mạch kín. Đưa nam châm vào cuộn dây.', 'The circuit is closed. Push the magnet into the coil.'], nut: ['Đưa vào', 'Push in'], lech: true, ten: 'Mạch kín', dg: 'Đổi' },
    { k: 'bop', dat: { d: 1.6 }, viec: 'cuon', den: { a: 0.35 }, giay: 0.45, q: ['Nam châm đứng yên. Bóp nhỏ cuộn dây mềm.', 'The magnet is still. Squeeze the soft coil.'], nut: ['Bóp cuộn dây', 'Squeeze the coil'], lech: true, ten: 'Bóp', dg: 'Đổi' },
    { k: 'quay', dat: { d: 4.4 }, viec: 'cuon', den: { th: Math.PI / 2 }, giay: 0.35, q: ['Nam châm đứng yên. Quay cuộn dây đi 90°.', 'The magnet is still. Turn the coil by 90°.'], nut: ['Quay cuộn dây', 'Turn the coil'], lech: true, ten: 'Quay', dg: 'Đổi' },
    { k: 'dong', dat: { dien: true, d: 2.6, I: 0 }, viec: 'khoa', den: { I: 1 }, giay: 0.3, q: ['Thay bằng nam châm điện, đặt yên. Đóng công tắc K.', 'Use an electromagnet, held still. Close switch K.'], nut: ['Đóng K', 'Close K'], lech: true, ten: 'Đóng K', dg: 'Đổi' },
    { k: 'yen', dat: { dien: true, d: 2.6, I: 1 }, lech: false, q: ['K vẫn đóng, dòng điện không đổi. Bây giờ kim thế nào?', 'K stays closed and the current is steady. What does the needle do now?'], ten: 'Giữ K', dg: 'Như cũ' }];
  const KB_DK = {
    ten: ['Khi nào có dòng điện cảm ứng?', 'When is there an induced current?'], tenBang: 'Sáu tình huống', tenDoThi: 'Kim lệch nhiều hay ít ở sáu tình huống', nhan: 'kim', donVi: '', muc: CA, canh, gon: true, meo: 'Chạm một ô ở hàng Kim để làm lại.',
    ghiChu: 'Theo KHTN 9, Bài 14, gom các Thí nghiệm 1, 2 và 4. Mạch hở và quay cuộn dây do EduVerse thêm để em so sánh. Vệt vàng trên điện kế cho biết kim đã lệch tới đâu. Số đường sức và độ lệch kim là hình minh hoạ, không phải số đo thật.',
    may: () => moi({ ca: '?' }), giaTri: (m, so, r) => (CA[r].den ? f1(Math.round(m.dinh * 100)) / 100 : 0),
    duDoan: { q: ['Dự đoán: muốn có dòng điện trong cuộn dây thì cần gì?', 'Predict: what is needed to get a current in the coil?'], chon: [['Mạch kín và số đường sức thay đổi', 'A closed circuit and a changing number of field lines'], ['Chỉ cần nam châm ở gần', 'Just a magnet nearby'], ['Chỉ cần nam châm chuyển động', 'Just a moving magnet']], dung: 0 },
    viec(m, r) {
      const c = CA[r], chon = { san: true, chon: [['Có lệch', 'It moved'], ['Ở số 0', 'Stayed at 0']], dung: c.lech ? 0 : 1, sai: c.lech ? 'Nhìn vệt vàng trên điện kế: kim đã lệch tới đó.' : 'Nhìn điện kế: kim vẫn chỉ vạch giữa.' };
      if (m.ca !== c.k) { Object.assign(m, moi(Object.assign({ ca: c.k }, c.dat))); }
      if (m.chay) return Object.assign({ phong: phongG(m) }, CHO); if (!c.den) return Object.assign(chon, { q: c.q, phong: phongG(m) });
      if (m.xong === r) return Object.assign(chon, { q: ['Lúc nãy kim có lệch không?', 'Did the needle move?'], phong: phongG(m) });
      return { q: c.q, viec: c.viec, phong: phongG(m), nut: c.nut, lam: () => batDau(m, c.den, c.giay, r) };
    },
    nhanXet: [
      { q: ['Lần 1 và lần 2 khác nhau ở điều gì?', 'What is different between trials 1 and 2?'], chon: [['Mạch hở và mạch kín', 'Open and closed circuit'], ['Nam châm mạnh và yếu', 'Strong and weak magnet'], ['Vào nhanh và vào chậm', 'Fast and slow push']], dung: 0, goiY: 'Xem hai cột đầu của bảng.' },
      { q: ['Khi bóp hoặc quay cuộn dây, nam châm đứng yên. Vì sao vẫn có dòng điện?', 'When you squeeze or turn the coil, the magnet is still. Why is there a current?'], chon: [['Số đường sức qua cuộn dây thay đổi', 'The number of lines through the coil changes'], ['Nam châm mạnh lên', 'The magnet gets stronger'], ['Cuộn dây nóng lên', 'The coil heats up']], dung: 0, goiY: 'Xem hàng Đường sức ở cột 3 và cột 4.' },
      { q: ['K vẫn đóng, dòng điện không đổi. Vì sao kim ở số 0?', 'K stays closed and the current is steady. Why is the needle at 0?'], chon: [['Số đường sức không đổi', 'The number of lines does not change'], ['Nam châm điện hết từ tính', 'The electromagnet lost its magnetism'], ['Mạch của cuộn dây bị hở', 'The coil circuit is open']], dung: 0, goiY: 'So hàng Đường sức ở cột 5 và cột 6.' }],
    ketLuan: (so, dung) => ({ q: ['Có dòng điện cảm ứng khi cuộn dây kín và số đường sức từ xuyên qua cuộn dây thay đổi. Thiếu một trong hai thì không có.', 'An induced current appears when the coil is closed and the number of field lines through it changes. Both are needed.'], goiY: 'Dự đoán lúc đầu của em ' + (dung ? 'đúng' : 'chưa đúng, nhưng giờ em đã biết') + '.' }),
    them: [{ href: 'mo-phong/bai-14/', chu: 'Xem mô hình 3D: Máy phát điện' }],
    bang: (S) => { const c = (g) => S.so.map((v, k) => (v === null ? '' : g(CA[k]))); return [{ ten: 'Việc làm', o: CA.map((x) => x.ten) }, { ten: 'Kim', doLai: true, o: c((x) => (x.lech ? 'Lệch' : 'Số 0')) }, { ten: 'Mạch', o: c((x) => (x.k === 'ho' ? 'Hở' : 'Kín')) }, { ten: 'Đường sức', o: c((x) => x.dg) }]; },
    doThi: (S) => { let s = '<path d="M50 14V184H318" class="truc"/><text x="58" y="18">Kim lệch nhiều hay ít</text><text x="43" y="189" text-anchor="end">0</text>'; S.so.forEach((v, k) => { const x = 62 + k * 42; if (v !== null) { const h = f1(Math.abs(v) * 150); s += h < 1 ? '<circle cx="' + (x + 15) + '" cy="184" r="6" class="diem"/>' : '<rect x="' + x + '" y="' + f1(184 - h) + '" width="30" height="' + h + '" rx="5" class="cot"/>'; } s += '<text x="' + (x + 15) + '" y="208" text-anchor="middle">' + (k + 1) + '</text>'; }); return s; }
  };

  window.TnCamUng = { canh, phongG, CHO, HUONG, DUONG, muot, doThiKim: KB_MAGNET.doThi, moi, tu, tien, batDau, chayHet, xuyen, LAN, CA, KB_MAGNET, KB_DK };
  const ghi = (kb, vi, en) => ({ khung: true, fn: (b) => K.dung(b, kb), vi: vi, en: en, intro: '' });
  window.LabSims = Object.assign(window.LabSims || {}, { 'em-magnet': ghi(KB_MAGNET, 'Nam châm và cuộn dây (Hình 14.1, 14.2)', 'Magnet and coil (Figures 14.1, 14.2)'), 'em-conditions': ghi(KB_DK, 'Khi nào có dòng điện cảm ứng?', 'When is there an induced current?') });
})();

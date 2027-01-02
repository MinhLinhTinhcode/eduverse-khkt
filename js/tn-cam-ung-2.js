/* ==========================================================================
   CẢM ỨNG ĐIỆN TỪ, phần 2, trên khung từng bước (js/khung-tn.js), KHTN 9, Bài 14. Nạp SAU js/tn-cam-ung.js.
   em-electro    Nam châm điện và cuộn dây      Thí nghiệm 2, Hình 14.3
   em-rotmagnet  Nam châm quay và hai đèn LED   Thí nghiệm 3, Hình 14.4, 14.5
   em-squeeze    Bóp cuộn dây mềm               Thí nghiệm 4, Hình 14.6
   Hai thí nghiệm dùng điện kế lấy nguyên cảnh và cách tính của tn-cam-ung.js. Mô hình minh hoạ, không có đơn vị.
   CHƯA XONG: câu dự đoán, nhận xét, kết luận do Minh và Hưng tự viết. Điền vào NHOM bên dưới. Còn chữ "[Nhóm" thì chưa được đưa lên trang chính.
   ========================================================================== */
(function () {
  'use strict';
  const K = window.KhungTN, Q = window.TnQuang, C1 = window.TnCamUng, E = window.EmLab && window.EmLab.engine; if (!K || !Q || !C1 || !E) return;
  const { NG, lg, go, khoCanh } = Q.tay, { moi, batDau, phongG, CHO, HUONG, DUONG, muot } = C1, kep = (v, a, b) => Math.max(a, Math.min(b, v)), f1 = (v) => +v.toFixed(1);

  /* ---------- CÂU CỦA NHÓM: thay cả dòng khi hai em gửi ----------
     duDoan { q: [Việt, Anh], chon: [[Việt, Anh], …], dung: số thứ tự câu đúng, đếm từ 0 }; nhanXet [{ q, chon, dung, goiY }]; ketLuan [Việt, Anh] */
  const trong = (t, e) => ({ q: ['[Nhóm tự viết: ' + t + ']', '[Students will write: ' + e + ']'], chon: [['Xem tiếp', 'Next']], dung: 0, goiY: '' });
  const chua = () => ({ duDoan: trong('câu dự đoán', 'prediction'), nhanXet: [trong('câu hỏi nhận xét', 'observation question')], ketLuan: trong('câu kết luận', 'conclusion').q });
  const NHOM = { electro: chua(), quay: chua(), bop: chua() };
  const cau = (n) => ({ duDoan: n.duDoan, nhanXet: n.nhanXet, ketLuan: () => ({ q: n.ketLuan, goiY: '' }) });
  const conTrong = () => JSON.stringify(NHOM).includes('[Nhóm');

  /* ---------- Hai thí nghiệm nhìn kim điện kế ---------- */
  function kichBan(CA, chung, x) {
    const kb = Object.assign({
      tenBang: 'Bảng quan sát', nhan: 'kim', donVi: '', muc: CA, canh: C1.canh, gon: true, meo: 'Chạm một ô ở hàng Kim để làm lại lần đó.',
      may: () => moi(Object.assign({ ca: '?', kb: kb }, chung, CA[0].dat)), giaTri: (m, so, r) => (CA[r].den ? f1(Math.round(m.dinh * 100)) / 100 : 0),
      viec(m, r) {
        const c = CA[r]; if (m.ca !== c.k) Object.assign(m, moi(Object.assign({ ca: c.k, kb: kb }, chung, c.dat)));
        if (m.chay) return Object.assign({ phong: phongG(m) }, CHO);
        if (c.so && m.xong === r) return { san: true, q: ['So với lần 1, kim lệch thế nào?', 'Compared with trial 1, the needle moved…'], phong: phongG(m), chon: [['Nhiều hơn', 'More'], ['Ít hơn', 'Less'], ['Như cũ', 'The same']], dung: 0, sai: 'So vệt vàng lần này với cột thứ nhất trên biểu đồ.' };
        if (!c.den || m.xong === r) return { san: true, q: c.den ? ['Lúc nãy kim lệch về phía nào?', 'Which way did the needle go?'] : c.q, phong: phongG(m), chon: HUONG, dung: c.kim, sai: c.den ? 'Nhìn vệt vàng: kim đã lệch về phía đó.' : 'Nhìn kim màu đỏ: nó đang chỉ vạch giữa.' };
        return { q: c.q, viec: c.viec, phong: phongG(m), nut: c.nut, lam: () => batDau(m, c.den, c.giay, r) };
      },
      bang: (S) => { const c = (g) => S.so.map((v, k) => (v === null ? '' : g(CA[k]))); return [{ ten: 'Việc làm', o: CA.map((y) => y.ten) }, { ten: 'Kim', doLai: true, o: c((y) => (y.so ? 'Trái, mạnh' : ['Phải', 'Trái', 'Số 0'][y.kim])) }, { ten: 'Đường sức', o: c((y) => y.dg) }]; },
      doThi: C1.doThiKim
    }, x); return kb;
  }
  /* kim: 0 phải, 1 trái, 2 số 0. Số đường sức tăng thì kim lệch phải, giảm thì lệch trái (quy ước chung của Bài 14 trong app) */
  const DIEN = [
    { k: 'dong', dat: { I: 0 }, den: { I: 0.5 }, giay: 0.3, viec: 'khoa', q: ['Đóng công tắc K. Nhìn kim.', 'Close switch K. Watch the needle.'], nut: ['Đóng K', 'Close K'], kim: 0, ten: 'Đóng K', dg: 'Tăng' },
    { k: 'giu', dat: { I: 0.5 }, q: ['K vẫn đóng, dòng điện không đổi. Kim ở đâu?', 'K stays closed and the current is steady. Where is the needle?'], kim: 2, ten: 'Giữ K', dg: 'Không đổi' },
    { k: 'tang', dat: { I: 0.5 }, den: { I: 1 }, giay: 0.3, viec: 'nguon', q: ['Vặn núm để tăng dòng điện.', 'Turn the knob to increase the current.'], nut: ['Tăng dòng điện', 'More current'], kim: 0, ten: 'Tăng dòng', dg: 'Tăng' },
    { k: 'giam', dat: { I: 1 }, den: { I: 0.5 }, giay: 0.3, viec: 'nguon', q: ['Vặn núm để giảm dòng điện.', 'Turn the knob to decrease the current.'], nut: ['Giảm dòng điện', 'Less current'], kim: 1, ten: 'Giảm dòng', dg: 'Giảm' },
    { k: 'mo', dat: { I: 0.5 }, den: { I: 0 }, giay: 0.3, viec: 'khoa', q: ['Mở công tắc K. Nhìn kim.', 'Open switch K. Watch the needle.'], nut: ['Mở K', 'Open K'], kim: 1, ten: 'Mở K', dg: 'Giảm' }];
  const KB_DIEN = kichBan(DIEN, { dien: true, chinh: true, d: 1.6 }, Object.assign({
    ten: ['Nam châm điện và cuộn dây', 'An electromagnet and a coil'], tenDoThi: 'Kim lệch nhiều hay ít, về phía nào ở năm lần thử',
    ghiChu: 'Theo KHTN 9, Bài 14, Thí nghiệm 2, Hình 14.3. Nam châm điện và cuộn dây đứng yên. Vệt vàng trên điện kế cho biết kim đã lệch tới đâu. Kim lệch phải hay trái còn tuỳ cách nối dây. Số đường sức, mức dòng điện và độ lệch kim là hình minh hoạ, không phải số đo thật.',
    them: [{ href: '#/thi-nghiem/em-rotmagnet', chu: 'Làm tiếp: Nam châm quay' }] }, cau(NHOM.electro)));
  const BE = 0.35, BOP = [
    { k: 'b1', dat: {}, den: { a: BE }, giay: 0.9, viec: 'cuon', q: ['Nam châm đứng yên. Bóp cuộn dây từ từ.', 'The magnet is still. Squeeze the coil slowly.'], nut: ['Bóp từ từ', 'Squeeze slowly'], kim: 1, ten: 'Bóp', dg: 'Giảm' },
    { k: 'b2', dat: { a: BE }, q: ['Giữ nguyên cuộn dây đang bóp. Kim ở đâu?', 'Keep the coil squeezed. Where is the needle?'], kim: 2, ten: 'Giữ', dg: 'Không đổi' },
    { k: 'b3', dat: { a: BE }, den: { a: 1 }, giay: 0.9, viec: 'cuon', q: ['Thả cuộn dây ra. Nhìn kim.', 'Let the coil go. Watch the needle.'], nut: ['Thả ra', 'Let go'], kim: 0, ten: 'Thả', dg: 'Tăng' },
    { k: 'b4', dat: {}, den: { a: BE }, giay: 0.35, viec: 'cuon', so: true, q: ['Lần này bóp thật nhanh.', 'This time squeeze quickly.'], nut: ['Bóp nhanh', 'Squeeze quickly'], kim: 1, ten: 'Bóp nhanh', dg: 'Giảm nhanh' }];
  const KB_BOP = kichBan(BOP, { bop: true, d: 1.6 }, Object.assign({
    ten: ['Bóp cuộn dây: có dòng điện không?', 'Squeeze the coil: is there a current?'], tenDoThi: 'Kim lệch nhiều hay ít, về phía nào ở bốn lần thử',
    ghiChu: 'Theo KHTN 9, Bài 14, Thí nghiệm 4, Hình 14.6. Nam châm đứng yên, chỉ tiết diện cuộn dây thay đổi. Lần bóp nhanh do EduVerse thêm để em so sánh. Vệt vàng trên điện kế cho biết kim đã lệch tới đâu. Số đường sức và độ lệch kim là hình minh hoạ, không phải số đo thật.',
    them: [{ href: '#/thi-nghiem/em-conditions', chu: 'Làm tiếp: Khi nào có dòng điện?' }] }, cau(NHOM.bop)));

  /* ---------- Nam châm quay, hai đèn LED ngược cực ----------
     g: góc của cực Bắc so với hướng cuộn dây (rad), 0 là cực Bắc ở ngay trước cuộn dây. Số đường sức qua cuộn dây tỉ lệ cos g.
     i tỉ lệ TỐC ĐỘ ĐỔI của số đường sức: nam châm dừng thì i = 0, không đèn nào sáng, dù đang ở góc nào. */
  const PI = Math.PI, SANG = 4, moiQ = (x) => Object.assign({ g: PI, i: 0, da: [0, 0], chay: null, xong: -1, ca: -1 }, x);
  const muc = (m) => { const d = E.ledState(m.i); return [d === 'D1' ? m.i : 0, d === 'D2' ? -m.i : 0]; };
  function tienQ(m, dt) {
    const c = m.chay, truoc = Math.cos(m.g); if (c) { c.t += dt; m.g = c.tu + c.goc * muot(Math.min(1, c.t / c.giay)); }
    m.i = kep((Math.cos(m.g) - truoc) / dt / SANG, -1, 1); if (Math.abs(m.i) < 0.03) m.i = 0; muc(m).forEach((v, k) => { if (v > m.da[k]) m.da[k] = v; });
    if (c && c.t >= c.giay + 0.25) { m.chay = null; m.i = 0; m.g = ((m.g % (2 * PI)) + 2 * PI) % (2 * PI); m.xong = c.lan; return 'xong'; } return m.chay ? 'chay' : '';
  }
  const quay = (m, vong, giay, lan) => { m.chay = { t: 0, giay, lan, tu: m.g, goc: vong * 2 * PI }; m.da = [0, 0]; m.xong = -1; }, quayHet = (m) => { let k = 0; while (m.chay && k++ < 2000) tienQ(m, 1 / 60); return m; };
  const DEN = [['Đèn đỏ', 'Red'], ['Đèn vàng', 'Yellow'], ['Không đèn nào', 'Neither']];
  const QUAY = [
    { g: PI, vong: 0.5, giay: 1.3, dung: 0, q: ['Quay nửa vòng cho cực Bắc (N) tới gần cuộn dây. Nhìn hai đèn.', 'Make a half turn so the north pole (N) comes to the coil. Watch the LEDs.'], ten: 'N tới gần', den: 'Đỏ', dg: 'Thay đổi' },
    { g: 0, dung: 2, q: ['Nam châm dừng, cực Bắc ở ngay trước cuộn dây. Đèn nào sáng?', 'The magnet has stopped with N facing the coil. Which LED is lit?'], ten: 'Dừng', den: 'Không', dg: 'Không đổi' },
    { g: 0, vong: 0.5, giay: 1.3, dung: 1, q: ['Quay tiếp nửa vòng: cực Bắc ra xa, cực Nam (S) tới gần.', 'Another half turn: N moves away and the south pole (S) comes near.'], ten: 'S tới gần', den: 'Vàng', dg: 'Thay đổi' },
    { g: PI, vong: 3, giay: 4.8, dung: 0, lien: true, q: ['Quay liên tục ba vòng. Nhìn hai đèn.', 'Spin three full turns. Watch the two LEDs.'], ten: 'Quay liên tục', den: 'Lần lượt', dg: 'Thay đổi' }];
  /* mặt bảng đèn, gốc ở giữa; dùng cho cả hình lớn và hình soi gần */
  const MAU = [['#ff3b30', '#7c201b', '#ffb3ad'], ['#ffd21f', '#7d6412', '#fff3b0']];
  const matDen = (id) => MAU.map((c, k) => { const x = k ? 48 : -48; return '<g transform="translate(' + x + ' -22)"><circle class="cu-hao' + k + '" r="42" fill="' + c[0] + '" opacity="0"/><path d="M-9 22V40M9 22V40" stroke="#8d99a3" stroke-width="3"/><path d="M-20 20V-4a20 20 0 0 1 40 0V20Z" fill="' + c[1] + '"/><path class="cu-led' + k + '" d="M-20 20V-4a20 20 0 0 1 40 0V20Z" fill="' + c[0] + '" opacity="0"/><path d="M-11 12V-3a11 11 0 0 1 7 -10" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/><rect x="-24" y="18" width="48" height="7" rx="3" fill="' + c[1] + '"/><rect class="cu-da' + k + '" x="-22" y="44" width="44" height="6" rx="3" fill="#f0a51e" opacity="0"/></g><g transform="translate(' + x + ' 48)"><path d="M-26 0H26" stroke="#1b2733" stroke-width="2"/><path d="' + (k ? 'M8 -8L-7 0L8 8Z' : 'M-8 -8L7 0L-8 8Z') + '" fill="#1b2733"/><path d="' + (k ? 'M-8 -9V9' : 'M8 -9V9') + '" stroke="#1b2733" stroke-width="3"/></g><text x="' + x + '" y="76" text-anchor="middle" font-size="17" style="fill:#1b2733">' + (k ? 'Đ₂ vàng' : 'Đ₁ đỏ') + '</text>'; }).join('');
  const phongQ = () => '<svg class="kt-phong cu-g" viewBox="-104 -72 208 156" role="img" aria-label="Hai đèn LED phóng to"><rect x="-104" y="-72" width="208" height="156" rx="10" fill="#fdfdf8"/>' + matDen('kt-m') + '</svg>';

  function canhQ(vung, api) {
    const id = api.id, may = () => api.may(), en = (v, e) => v + (api.en() ? ' <tspan font-weight="600" font-size="15">' + e + '</tspan>' : ''); let o = null, viec = '', kg = 0, luc = 0;
    function veKho(w) {
      o = w ? { B: 920, H: 520, m: [270, 205], c: 42, x: 620, y: 205, R: 84, g: [620, 410], tg: 1.1, n: [30, 42] } : { B: 480, H: 524, m: [146, 168], c: 27, x: 372, y: 168, R: 56, g: [330, 418], tg: 1.15, n: [16, 30] };
      const c = o.c, L = 5 * c, h = 1.35 * c, R = o.R, dai = R * 0.56, V = (sau) => { let s = ''; for (let i = 0; i < 9; i++) s += 'M' + f1((i / 4 - 1) * dai) + ' ' + -R + 'A' + f1(R * 0.3) + ' ' + R + ' 0 0 ' + (sau ? 0 : 1) + ' ' + f1((i / 4 - 1) * dai) + ' ' + R; return s; }, dong = '#c8702a', tren = o.g[1] - 84 * o.tg, a = o.g[0] - 70 * o.tg, b = o.g[0] + 70 * o.tg, kx = o.x - dai, ky = o.x + dai, yh = Math.min(tren - 14, (o.y + R + tren) / 2), day = (x1, x2) => 'M' + x1 + ' ' + (o.y + R - 3) + 'V' + yh + 'H' + x2 + 'V' + (tren + 8);
      vung.innerHTML = '<svg viewBox="0 0 ' + o.B + ' ' + o.H + '" role="group" aria-label="Nam châm quay, cuộn dây và hai đèn LED"><defs>' + lg(id, 'go', [[0, '#f3d7a8'], [1, '#d3a368']], 'x2="1" y2="1"') + lg(id, 'do', [[0, '#ff7a6b'], [0.3, '#e02d25'], [1, '#a5140f']]) + lg(id, 'xanh', [[0, '#6fa8ff'], [0.3, '#2263d6'], [1, '#123e94']]) + lg(id, 'day', [[0, '#ffc98e'], [0.35, '#d9803a'], [1, '#9a4f17']]) + lg(id, 'vo', [[0, '#52606c'], [0.3, '#2b353f'], [1, '#161c22']]) + lg(id, 'dong', [[0, '#fff0b8'], [0.5, '#dba83c'], [1, '#94681a']]) + '</defs>' + go(id, o.B, o.H) +
        '<g class="cu-duong" fill="none" stroke-linecap="round" pointer-events="none">' + DUONG.map((D) => '<path d="M' + D.map((p) => f1(p[0] * c) + ' ' + f1(p[1] * c)).join('L') + '"/>').join('') + '</g>' +
        '<path d="' + day(kx, a) + day(ky, b) + '" fill="none" stroke="' + dong + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<g transform="translate(' + o.x + ' ' + o.y + ')" fill="none"><path d="' + V(true) + '" stroke="#9a5520" stroke-width="' + f1(R * 0.085) + '"/><path d="' + V(false) + '" stroke="' + NG(id, 'day') + '" stroke-width="' + f1(R * 0.095) + '"/></g>' +
        '<g transform="translate(' + o.m + ')"><g class="kt-k cu-nq" data-nam role="button" tabindex="0" aria-label="Nam châm, chạm để quay"><circle r="' + L / 2 + '" fill="transparent"/><rect class="kt-vien" x="' + (-L / 2 - 7) + '" y="' + (-h / 2 - 8) + '" width="' + (L + 14) + '" height="' + (h + 16) + '" rx="12"/><rect x="' + (-L / 2 + 3) + '" y="' + (-h / 2 + 6) + '" width="' + L + '" height="' + h + '" rx="6" fill="#0003"/><path d="M0 ' + -h / 2 + 'H' + (-L / 2 + 6) + 'q-6 0 -6 6V' + (h / 2 - 6) + 'q0 6 6 6H0Z" fill="' + NG(id, 'xanh') + '"/><path d="M0 ' + -h / 2 + 'H' + (L / 2 - 6) + 'q6 0 6 6V' + (h / 2 - 6) + 'q0 6 -6 6H0Z" fill="' + NG(id, 'do') + '"/>' + [['S', -1], ['N', 1]].map((t) => '<text x="' + f1(t[1] * L * 0.36) + '" y="' + f1(h * 0.19) + '" text-anchor="middle" font-size="' + f1(h * 0.55) + '" style="fill:#fff">' + t[0] + '</text>').join('') + '</g><circle r="' + f1(c * 0.34) + '" fill="' + NG(id, 'dong') + '" stroke="#7b5613" pointer-events="none"/></g>' +
        '<g transform="translate(' + o.g + ') scale(' + o.tg + ')"><rect x="-110" y="-80" width="228" height="176" rx="16" fill="#0003"/><rect x="-115" y="-84" width="230" height="176" rx="16" fill="' + NG(id, 'vo') + '"/><rect x="-104" y="-72" width="208" height="154" rx="10" fill="#fdfdf8"/>' + matDen(id) + '<circle cx="-70" cy="-80" r="6" fill="' + NG(id, 'dong') + '"/><circle cx="70" cy="-80" r="6" fill="' + NG(id, 'dong') + '"/></g>' +
        '<text x="' + o.n[0] + '" y="' + o.n[1] + '" font-size="' + (w ? 21 : 19) + '" class="cu-so"></text></svg>';
      const nc = vung.querySelector('[data-nam]'), lam = () => { const v = api.lan() >= 0 && nc.classList.contains('sang') && KB_QUAY.viec(may(), api.lan()); if (v && v.lam) { v.lam(); api.doi(); } }; nc.addEventListener('click', lam); nc.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); lam(); } });
    }
    function song() {
      const svg = vung.firstChild; if (!svg || !o) return; const m = may(), $ = (s) => svg.querySelector(s), g = f1(m.g * 180 / PI), s = muc(m), k = document.getElementById(id) || svg;
      $('.cu-nq').setAttribute('transform', 'rotate(' + g + ')'); $('.cu-duong').setAttribute('transform', 'translate(' + o.m + ') rotate(' + g + ')'); $('.cu-nq').classList.toggle('sang', viec === 'nam'); $('.cu-nq').style.pointerEvents = viec === 'nam' ? '' : 'none';
      $('.cu-so').innerHTML = m.chay ? en('Nam châm đang quay', 'The magnet is turning') : en('Nam châm đứng yên', 'The magnet is still');
      [0, 1].forEach((i) => { const v = s[i] ? 0.35 + 0.65 * s[i] : 0; k.querySelectorAll('.cu-led' + i).forEach((e) => e.setAttribute('opacity', f1(v * 10) / 10)); k.querySelectorAll('.cu-hao' + i).forEach((e) => e.setAttribute('opacity', +(v * 0.45).toFixed(2))); k.querySelectorAll('.cu-da' + i).forEach((e) => e.setAttribute('opacity', m.da[i] ? 1 : 0)); });
    }
    function khung(t) { kg = 0; if (!vung.isConnected) return; const dt = kep((t - luc) / 1000, 0.004, 0.05); luc = t; const k = tienQ(may(), dt); song(); if (k === 'xong') api.doi(); if (k === 'chay') kg = requestAnimationFrame(khung); }
    const C = khoCanh(vung, veKho, song);
    return { ve: C.ve, huy: () => { cancelAnimationFrame(kg); C.huy(); }, chinh: () => { const m = may(); m.xong = -1; m.chay = null; m.ca = -1; }, capNhat: (v) => { viec = v; song(); if (may().chay && !kg) { luc = performance.now(); kg = requestAnimationFrame(khung); } } };
  }
  const KB_QUAY = Object.assign({
    ten: ['Nam châm quay và hai đèn LED', 'A rotating magnet and two LEDs'], tenBang: 'Bảng quan sát', tenDoThi: 'Đèn nào sáng ở bốn lần thử', nhan: 'đèn', donVi: '', muc: QUAY, canh: canhQ, gon: true, meo: 'Chạm một ô ở hàng Đèn sáng để làm lại lần đó.',
    ghiChu: 'Theo KHTN 9, Bài 14, Thí nghiệm 3, Hình 14.4 và 14.5. Hai đèn mắc ngược cực: mỗi đèn chỉ cho dòng điện đi một chiều. Vạch vàng dưới đèn cho biết đèn vừa sáng. Đèn nào sáng trước còn tuỳ cách nối dây và cách quấn cuộn dây. Đèn thật chỉ sáng khi nam châm quay đủ nhanh; tốc độ trong hình là minh hoạ [CẦN GIÁO VIÊN DUYỆT].',
    may: () => moiQ(), giaTri: (m, so, r) => [1, 0, -1, 2][r],
    viec(m, r) {
      const c = QUAY[r]; if (m.ca !== r) Object.assign(m, moiQ({ ca: r, g: c.g })); const phong = phongQ();
      if (m.chay) return { q: ['Nhìn hai đèn…', 'Watch the two LEDs…'], phong };
      if (!c.vong || m.xong === r) return c.lien ? { san: true, q: ['Lúc nam châm quay liên tục, hai đèn sáng thế nào?', 'While the magnet kept turning, how did the LEDs light?'], phong, chon: [['Lần lượt từng đèn', 'One after the other'], ['Cả hai cùng lúc', 'Both together'], ['Không đèn nào', 'Neither']], dung: 0, sai: 'Bấm Làm lại nếu cần, nhìn xem có lúc nào cả hai đèn cùng sáng không.' } : { san: true, q: c.vong ? ['Lúc nam châm quay, đèn nào đã sáng?', 'While the magnet was turning, which LED was lit?'] : c.q, phong, chon: DEN, dung: c.dung, sai: c.vong ? 'Nhìn vạch vàng dưới đèn: đèn đó vừa sáng.' : 'Nhìn hai đèn lúc này: có đèn nào đang sáng không?' };
      return { q: c.q, viec: 'nam', phong, nut: c.lien ? ['Quay liên tục', 'Keep spinning'] : ['Quay nửa vòng', 'Half turn'], lam: () => quay(m, c.vong, c.giay, r) };
    },
    bang: (S) => { const c = (g) => S.so.map((v, k) => (v === null ? '' : g(QUAY[k]))); return [{ ten: 'Nam châm', o: QUAY.map((x) => x.ten) }, { ten: 'Đèn sáng', doLai: true, o: c((x) => x.den) }, { ten: 'Đường sức', o: c((x) => x.dg) }]; },
    doThi: (S) => { let s = '<path d="M62 22V176H322" class="truc"/><text x="54" y="70" text-anchor="end">Đỏ</text><text x="54" y="136" text-anchor="end">Vàng</text>'; const t = (x, y, r, co, mau) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (co ? mau : 'none') + '" stroke="' + (co ? '#1b2733' : '#8d99a3') + '" stroke-width="2"/>'; QUAY.forEach((c, k) => { const x = 96 + k * 62, v = S.so[k]; if (v !== null) s += v === 2 ? [0, 1, 2].map((j) => t(x - 18 + j * 15, 64, 5, true, MAU[0][0]) + t(x - 11 + j * 15, 130, 5, true, MAU[1][0])).join('') : t(x, 64, 14, v === 1, MAU[0][0]) + t(x, 130, 14, v === -1, MAU[1][0]); s += '<text x="' + x + '" y="202" text-anchor="middle">' + (k + 1) + '</text>'; }); return s; },
    them: [{ href: '#/thi-nghiem/em-squeeze', chu: 'Làm tiếp: Bóp cuộn dây' }]
  }, cau(NHOM.quay));

  window.TnCamUng2 = { NHOM, conTrong, DIEN, BOP, QUAY, KB_DIEN, KB_BOP, KB_QUAY, moiQ, tienQ, quay, quayHet, muc };
  const ghi = (kb, vi, en) => ({ khung: true, fn: (b) => K.dung(b, kb), vi: vi, en: en, intro: '' });
  window.LabSims = Object.assign(window.LabSims || {}, { 'em-electro': ghi(KB_DIEN, 'Nam châm điện và cuộn dây (Hình 14.3)', 'Electromagnet and coil (Figure 14.3)'), 'em-rotmagnet': ghi(KB_QUAY, 'Nam châm quay và hai đèn LED (Hình 14.4, 14.5)', 'A rotating magnet and two LEDs (Figures 14.4, 14.5)'), 'em-squeeze': ghi(KB_BOP, 'Bóp cuộn dây mềm (Hình 14.6)', 'Squeezing a soft coil (Figure 14.6)') });
})();

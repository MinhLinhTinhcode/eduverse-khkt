/* ==========================================================================
   ĐO TIÊU CỰ THẤU KÍNH HỘI TỤ, PHƯƠNG PHÁP SILBERMANN (obench-silberman) trên khung từng bước (js/khung-tn.js)
   KHTN 9, Bài 9, Hình 9.1, Bảng 9.1. Nạp SAU js/tn-quang.js (dùng chung phần vẽ).
   Vật và màn luôn cách thấu kính những khoảng bằng nhau. f = 90 mm như mô hình 3D Bài 9, vật cao 20 mm [CẦN GIÁO VIÊN DUYỆT].
   Mắt khó chọn đúng lúc rõ nhất: ảnh coi là rõ trong khoảng ±2 mm, nên ba lần đo có thể lệch nhau.
   Câu dự đoán, nhận xét là bản nháp, chờ nhóm và giáo viên chọn.
   ========================================================================== */
(function () {
  'use strict';
  const K = window.KhungTN, Q = window.TnQuang, E = window.OpticsLab && window.OpticsLab.engine; if (!K || !Q || !E || !E.thinLens) return;
  const { NG, lg, go, keo, khoCanh, veF } = Q.tay, F = 90, H = 20, GAN = 60, XA = 230, DUNG = [181, 179, 180], kep = (v, a, b) => Math.max(a, Math.min(b, v)), f1 = (v) => +v.toFixed(1);

  /* ---------- Hàm thuần ---------- */
  /* Độ nhoè trên màn khi vật và màn cùng cách thấu kính d (mm): vết sáng rộng bằng |1 − d/d′| lần thấu kính; 0 là nét */
  function nhoe(d) { const r = E.thinLens({ f: F, d: d, h: H }); return r.inf ? 1 : Math.abs(1 - d / r.dp); }
  const ro = (d) => nhoe(d) <= 0.0225, tieuCu = (d, dp) => (d + dp) / 4, tb = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  function cham(v, d, sai) {
    if (Math.abs(v - d) <= 1) return '';
    if (Math.abs(v - d / 10) <= 0.2) return 'Em đang đọc theo cm. Số ghi trên thước là mm.';
    if (Math.abs(v - 2 * d) <= 3) return 'Đo từ thấu kính, chỗ vạch 0, không đo từ vật.';
    const m = Math.floor(d / 10) * 10; return sai < 2 ? 'Mỗi vạch nhỏ là 1 mm. Em đếm từ số ghi gần nhất.' : 'Vạch đỏ nằm sau số ' + m + ', ở vạch nhỏ thứ ' + (d - m) + '.';
  }

  /* ---------- Hình ---------- */
  let uf = 0;
  const luoi = (mau) => '<path d="' + [-60, -40, -20, 0, 20, 40, 60].map((x) => 'M' + x + ' -66V66').join('') + [-60, -40, -20, 0, 20, 40, 60].map((y) => 'M-80 ' + y + 'H80').join('') + '" stroke="' + mau + '" stroke-width="1.4"/>';
  function matMan(d, lop) {
    const n = nhoe(d), id = 'tcf' + (++uf), net = ro(d), t = '<rect x="-80" y="-66" width="160" height="132" rx="6" fill="#fffdf4"/>' + luoi('#c9d8e2') + '<rect x="-80" y="-66" width="160" height="132" rx="6" fill="none" stroke="#8a97a3" stroke-width="3"/><filter id="' + id + '" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="' + Math.min(16, n * 15).toFixed(2) + '"/></filter><g' + (net ? '' : ' filter="url(#' + id + ')"') + ' opacity="' + (net ? 1 : kep(1.05 - n * 0.55, 0.35, 1)).toFixed(2) + '">' + veF(40, true, '#d23b1e') + '</g>';
    return lop ? '<svg class="kt-phong tq-man" viewBox="-90 -74 180 148" role="img" aria-label="Màn trong mờ nhìn từ phía sau">' + t + '</svg>' : t;
  }
  /* Thước phóng to quanh chỗ con trỏ của màn, 1 mm một vạch */
  function thuoc(d) {
    const c = kep(Math.round(d / 10) * 10, 20, XA), X = (v) => (v - c) * 6; let s = '';
    for (let v = c - 15; v <= c + 15; v++) { const to = v % 10 === 0, vua = v % 5 === 0; s += '<path d="M' + X(v) + ' 0v' + (to ? 30 : vua ? 23 : 15) + '" stroke="#1b2733" stroke-width="' + (to ? 2.6 : vua ? 2 : 1.3) + '"/>'; if (to) s += '<text x="' + X(v) + '" y="50" text-anchor="middle" class="m2">' + v + '</text>'; }
    return '<svg class="kt-phong" viewBox="-94 -26 188 84" role="img" aria-label="Thước phóng to ở chân màn"><path d="M-94 0H94" stroke="#1b2733" stroke-width="2"/>' + s + '<path d="M' + X(d) + ' -24V34" stroke="#e5322d" stroke-width="3" stroke-opacity=".9"/></svg>';
  }
  function canh(vung, api) {
    const id = api.id, may = () => api.may(); let o = null, viec = ''; const en = (v, e) => v + (api.en() ? ' <tspan font-weight="600" font-size="15">' + e + '</tspan>' : '');
    function veKho(w) {
      o = w ? { B: 920, H: 520, x: 460, y: 318, c: 1.75, ray: 432, o: [[150, 104], [770, 104]], tl: 1 } : { B: 480, H: 492, x: 240, y: 308, c: 0.92, ray: 402, o: [[118, 84], [362, 84]], tl: 0.92 };
      let t = ''; for (let m = -240; m <= 240; m += w ? 5 : 10) { const x = o.x + m * o.c, to = m % 50 === 0; t += '<path d="M' + f1(x) + ' ' + (o.ray + 4) + 'v' + (to ? 16 : m % 10 ? 7 : 11) + '" stroke="#1b2733" stroke-width="' + (to ? 2 : 1) + '"/>'; if (to) t += '<text x="' + f1(x) + '" y="' + (o.ray + 38) + '" text-anchor="middle" font-size="17" class="tq-so">' + Math.abs(m) + '</text>'; }
      const day = o.ray - o.y, cao = w ? 46 : 34, chan = (m) => '<rect x="-4" y="' + m + '" width="8" height="' + (day - m) + '" fill="' + NG(id, 'thep') + '"/><rect x="-20" y="' + (day - 16) + '" width="40" height="22" rx="5" fill="' + NG(id, 'den') + '"/><path d="M0 ' + (day - 4) + 'V' + (day + 16) + '" stroke="#e5322d" stroke-width="2.6"/>',
        tay = (ten, nhan, ve, tren) => '<g class="kt-chayy" data-' + ten + ' role="slider" tabindex="0" aria-label="' + nhan + ' cách thấu kính, mi-li-mét" aria-valuemin="' + GAN + '" aria-valuemax="' + XA + '"><rect x="-34" y="' + (tren - 8) + '" width="68" height="' + (day - tren + 26) + '" fill="transparent"/><rect class="kt-vien" x="-28" y="' + tren + '" width="56" height="' + (day - tren + 12) + '" rx="14"/>' + ve + '</g>';
      vung.innerHTML = '<svg viewBox="0 0 ' + o.B + ' ' + o.H + '" role="group" aria-label="Giá quang học: vật chữ F, thấu kính hội tụ, màn"><defs>' + lg(id, 'go', [[0, '#f3d7a8'], [1, '#d3a368']], 'x2="1" y2="1"') + lg(id, 'thep', [[0, '#f7fafc'], [0.5, '#c9d4dd'], [1, '#93a3b0']], 'x2="1" y2="0"') + lg(id, 'ray', [[0, '#f7fafc'], [1, '#b6c3cd']]) + lg(id, 'den', [[0, '#52606c'], [0.3, '#2b353f'], [1, '#161c22']]) + lg(id, 'kinh', [[0, '#a8e0f4', 0.85], [0.5, '#e4f7fd', 0.7], [1, '#6fbfe0', 0.9]], 'x2="1" y2="0"') + '</defs>' + go(id, o.B, o.H) +
        '<rect x="12" y="' + (o.ray + 8) + '" width="' + (o.B - 24) + '" height="44" rx="8" fill="#0003"/><rect x="8" y="' + (o.ray + 2) + '" width="' + (o.B - 16) + '" height="44" rx="8" fill="' + NG(id, 'ray') + '" stroke="#7d8c98"/>' + t + '<path d="M10 ' + o.y + 'H' + (o.B - 10) + '" stroke="#37506a" stroke-width="1.6" stroke-dasharray="10 7"/>' +
        '<g class="tc-do" fill="none" stroke="#0f5fa8" stroke-width="2.5"><path/><path/></g><text class="tc-d" y="' + (o.ray - 42) + '" text-anchor="middle" font-size="19" style="fill:#0f4f8f">d</text><text class="tc-dp" y="' + (o.ray - 42) + '" text-anchor="middle" font-size="19" style="fill:#0f4f8f">d′</text>' +
        '<g transform="translate(' + o.x + ' ' + o.y + ')">' + chan(76) + '<path d="M0 -84Q26 0 0 84Q-26 0 0 -84Z" fill="' + NG(id, 'kinh') + '" stroke="#3f9dc4" stroke-width="2.5"/></g>' +
        tay('vat', 'Vật', chan(2) + '<path d="M0 0V' + (8 - cao) + '" stroke="#d23b1e" stroke-width="6" stroke-linecap="round"/><path d="M-9 ' + (11 - cao) + 'L0 ' + -cao + 'L9 ' + (11 - cao) + 'Z" fill="#d23b1e"/>', -70) + tay('man', 'Màn', chan(80) + '<rect x="-5" y="-86" width="10" height="172" rx="3" fill="#fffdf4" stroke="#7d8c98" stroke-width="2"/><path class="tc-vet" d="M-7 0V' + cao + '" stroke="#d23b1e" stroke-width="5" stroke-linecap="round"/>', -94) +
        [['tc-o0', 'Vật, cao 20 mm', 'Object'], ['tc-o1', '', '']].map((k, i) => '<g transform="translate(' + o.o[i] + ') scale(' + o.tl + ')"><g class="' + k[0] + '"></g><text class="tc-t' + i + '" y="92" text-anchor="middle" font-size="19">' + (k[1] ? en(k[1], k[2]) : '') + '</text></g>').join('') + '<text x="' + o.x + '" y="' + (o.y - 102) + '" text-anchor="middle" font-size="19">' + en('Thấu kính hội tụ', 'Converging lens') + '</text></svg>';
      const svg = vung.firstChild; svg.querySelector('.tc-o0').innerHTML = '<rect x="-80" y="-66" width="160" height="132" rx="6" fill="#26323e"/>' + luoi('#4a5a68') + '<rect x="-80" y="-66" width="160" height="132" rx="6" fill="none" stroke="#10181f" stroke-width="3"/>' + veF(40, false, '#ff6a3c');
      [['[data-vat]', -1], ['[data-man]', 1]].forEach(([s, h]) => keo(svg, svg.querySelector(s), (p, dang) => { if (!dang) return [p[0] - (o.x + h * may().d * o.c), 0]; may().d = Math.round(kep(h * (p[0] - o.x) / o.c, GAN, XA)); song(); },
        () => { const m = may(); if (Math.abs(m.d - 2 * F) <= 5) m.d = kep(m.d, 2 * F - 2, 2 * F + 2); if (m.d <= GAN + 12) m.lan = api.lan(); api.doi(); }, (d) => { may().d = kep(may().d + h * d, GAN, XA); api.doi(); }));
    }
    function song() {
      const svg = vung.firstChild; if (!svg || !o) return; const d = may().d, $ = (s) => svg.querySelector(s), n = nhoe(d), L = f1(d * o.c), y = o.ray - 34;
      [['[data-vat]', -1, 'vat'], ['[data-man]', 1, 'man']].forEach(([s, h]) => { const e = $(s); e.setAttribute('transform', 'translate(' + f1(o.x + h * L) + ' ' + o.y + ')'); e.setAttribute('aria-valuenow', d); e.classList.toggle('sang', viec === 'vat'); });
      svg.querySelectorAll('.tc-do path').forEach((p, i) => { const h = i ? 1 : -1, a = o.x + h * 8, b = o.x + h * (L - 24); p.setAttribute('d', 'M' + a + ' ' + y + 'H' + f1(b) + 'm' + -h * 8 + ' -6l' + h * 8 + ' 6l' + -h * 8 + ' 6'); }); $('.tc-d').setAttribute('x', f1(o.x - L / 2)); $('.tc-dp').setAttribute('x', f1(o.x + L / 2));
      $('.tc-vet').style.opacity = ro(d) ? 1 : kep(0.7 - n, 0.1, 0.6); $('.tc-o1').innerHTML = matMan(d); $('.tc-t1').innerHTML = ro(d) ? en('Màn: ảnh rõ', 'Sharp') : en('Màn: chưa rõ', 'Blurred');
    }
    const C = khoCanh(vung, veKho, song); return { ve: C.ve, huy: C.huy, chinh: () => { may().lan = -1; }, capNhat: (v) => { viec = v; song(); } };
  }

  const so0 = (S) => S.so.filter((v) => v !== null);
  const KB = {
    ten: ['Đo tiêu cự khi ảnh to bằng vật', 'Focal length: image as big as the object'], tenBang: 'Bảng 9.1', tenDoThi: 'Tiêu cự tính được ở ba lần đo', nhan: 'd′', donVi: 'mm', muc: DUNG, canh, gon: true,
    ghiChu: 'Theo KHTN 9, Bài 9, Hình 9.1 và Bảng 9.1. Vật và màn luôn cách thấu kính những khoảng bằng nhau: d = d′. Mỗi ô lưới trên khung Vật và trên màn là 10 mm. Mắt khó chọn đúng lúc ảnh rõ nhất, nên mỗi lần đo có thể lệch 1 đến 2 mm. Mô phỏng không thay thực hành thật.',
    may: () => ({ d: GAN, lan: 0 }),
    duDoan: { q: ['Dịch vật và màn ra xa thấu kính đều nhau. Dự đoán: khi ảnh rõ, ảnh thế nào so với vật?', 'Move the object and the screen away from the lens equally. Predict: when the image is sharp, it is…'], chon: [['Bằng vật', 'The same size'], ['Lớn hơn', 'Larger'], ['Nhỏ hơn', 'Smaller']], dung: 0 },
    viec: (may, r) => (may.lan !== r ? { q: ['Lần ' + (r + 1) + ': đưa vật và màn về gần thấu kính.', 'Trial ' + (r + 1) + ': bring the object and the screen close to the lens.'], viec: 'vat', nut: ['Về gần kính', 'Back to the lens'], lam: () => { may.d = GAN; may.lan = r; } }
      : !ro(may.d) ? { q: ['Kéo vật hoặc màn ra xa dần. Dừng khi chữ F hiện rõ.', 'Drag the object or the screen away. Stop when the letter F is sharp.'], viec: 'vat', phong: matMan(may.d, true), nut: ['Tìm ảnh rõ', 'Find sharp image'], lam: () => { may.d = DUNG[r]; } }
        : { san: true, q: ['Ảnh rõ rồi. Đọc khoảng cách d′ từ thấu kính tới màn.', 'The image is sharp. Read the distance d′ from the lens to the screen.'], phong: thuoc(may.d) }),
    cham: (v, may, r, sai) => cham(v, may.d, sai),
    nhanXet: [
      { q: ['Đếm ô lưới: khi ảnh rõ, ảnh cao thế nào so với vật?', 'Count the grid squares: how tall is the sharp image compared with the object?'], chon: [['Bằng vật', 'The same'], ['Cao hơn', 'Taller'], ['Thấp hơn', 'Shorter']], dung: 0, goiY: 'So hàng h với hàng h′ trong bảng.' },
      { q: ['Ảnh trên màn cùng chiều hay ngược chiều với vật?', 'Is the image on the screen upright or inverted?'], chon: [['Ngược chiều', 'Inverted'], ['Cùng chiều', 'Upright']], dung: 0, goiY: 'Nhớ chữ F trên màn: nó bị lộn ngược.' },
      { q: ['Khi ảnh to bằng vật, vật cách thấu kính bao xa?', 'When the image is as big as the object, how far is the object from the lens?'], chon: [['Hai lần tiêu cự', 'Twice the focal length'], ['Bằng tiêu cự', 'One focal length'], ['Nửa tiêu cự', 'Half the focal length']], dung: 0, goiY: 'So hàng d với hàng f trong bảng.' }],
    ketLuan: (so, dung) => ({ q: ['Khi ảnh rõ và cao bằng vật thì d = d′ = 2f. Vì vậy tiêu cự f = (d + d′) : 4.', 'When the image is sharp and as tall as the object, d = d′ = 2f. So the focal length is f = (d + d′) : 4.'], goiY: 'Trung bình ba lần: d′ = ' + K.so(tb(so), 1) + ' mm, f = ' + K.so(tb(so) / 2, 1) + ' mm. Thấu kính này ghi 90 mm. Dự đoán lúc đầu của em ' + (dung ? 'đúng' : 'chưa đúng, nhưng giờ em đã biết') + '.' }),
    them: [{ href: 'mo-phong/bai-8-9/?canh=do#bai-9', chu: 'Xem mô hình 3D: Đo tiêu cự' }],
    bang: (S) => { const c = (g) => S.so.map((v) => (v === null ? '' : g(v))); return [{ ten: 'Lần đo', o: ['1', '2', '3'] }, { ten: 'd (mm)', o: c((v) => K.so(v)) }, { ten: 'd′ (mm)', doLai: true, o: c((v) => K.so(v)) }, { ten: 'h (mm)', o: c(() => String(H)) }, { ten: 'h′ (mm)', o: c(() => String(H)) }, { ten: 'f (mm)', o: c((v) => K.so(tieuCu(v, v), 1)) }]; },
    doThi: (S) => { const Y = (f) => 184 - (f - 80) * 8, X = (k) => 96 + k * 84; let s = '<path d="M50 14V184H318" class="truc"/><text x="58" y="18">f (mm)</text>'; [80, 85, 90, 95].forEach((f) => { s += '<path d="M50 ' + Y(f) + 'H306" class="luoi"/><text x="43" y="' + (Y(f) + 5) + '" text-anchor="end">' + f + '</text>'; }); [0, 1, 2].forEach((k) => { s += '<text x="' + X(k) + '" y="204" text-anchor="middle">Lần ' + (k + 1) + '</text>'; });
      const a = so0(S); if (a.length === 3) { const y = f1(Y(tb(a) / 2)); s += '<path d="M50 ' + y + 'H306" class="thang" stroke-dasharray="8 5"/><text x="306" y="' + (y - 12) + '" text-anchor="end">trung bình ' + K.so(tb(a) / 2, 1) + '</text>'; } S.so.forEach((v, k) => { if (v !== null) s += '<circle cx="' + X(k) + '" cy="' + f1(Y(v / 2)) + '" r="6" class="diem"/>'; }); return s; }
  };
  window.TnTieuCu = { nhoe, ro, tieuCu, cham, F, DUNG, KB };
  window.LabSims = Object.assign(window.LabSims || {}, { 'obench-silberman': { khung: true, fn: (b) => K.dung(b, KB), vi: 'Đo tiêu cự thấu kính: phương pháp Silbermann (Hình 9.1, Bảng 9.1)', en: 'Focal length: the Silbermann method (Figure 9.1, Table 9.1)', intro: '' } });
})();

/* ==========================================================================
   HÌNH VẼ — TIN HỌC 9 (vẽ SVG riêng cho dự án, không phải ảnh sách)
     amp65a, amp65b  Hình 6.1, 6.2  mắc ampe kế đúng và sai
     mind7   Hình 7.1    sơ đồ tư duy của nhóm Hà
     line8   Hình 8.1    dòng thời gian dự án
     if12    Hình 12a.1  hàm IF chọn một trong hai kết quả
     cot13   Hình 13a.1  biểu đồ cột thu và chi
     ps14a   Hình 14.1   các bước giải quyết vấn đề
     ipo15a  Hình 15.1   đầu vào – xử lí – đầu ra
     flow14b Hình 14.2   sơ đồ khối máy tưới cây
     flow15b Hình 15.2   sơ đồ khối tính tiền in
     job17a  Hình 17.1   các nhóm nghề liên quan tin học
   ========================================================================== */
(function () {
  'use strict';
  const T = window.TEXTBOOK = window.TEXTBOOK || {};
  T.art = T.art || {};
  const C = { pen: '#1f46d0', penL: '#dbe4ff', teal: '#0aa39a', tealL: '#d6f4ef', red: '#e0393e', redL: '#ffe3e4', sun: '#ffe24a', sunL: '#fff6bf', violet: '#6c4be8', violetL: '#e9e3ff', green: '#2fbf7a', greenL: '#dcf5e4', ink: '#14224a', grey: '#9aa8c7', greyL: '#e8edf9' };
  const svg = (vb, label, inner) => '<svg class="art" viewBox="' + vb + '" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  const rect = (x, y, w, h, fill, o) => { o = o || {}; return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.r == null ? 6 : o.r) + '" fill="' + fill + '" stroke="' + (o.s || C.ink) + '" stroke-width="' + (o.w == null ? 2 : o.w) + '"/>'; };
  const t = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'start') + '" style="font-size:' + (o.s || 12) + 'px" font-weight="' + (o.b ? 700 : 400) + '" fill="' + (o.c || C.ink) + '"' + (o.i ? ' class="en"' : '') + '>' + s + '</text>'; };
  const bil = (x, y, vi, en, o) => { o = o || {}; const s = o.s || 12; return t(x, y, vi, { a: o.a, s: s, b: 1, c: o.c }) + t(x, y + s + 2, en, { a: o.a, s: s - 1.5, i: 1, c: o.c }); };
  const line = (x1, y1, x2, y2, c, w) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || C.ink) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round"/>';
  const arrow = (x1, y1, x2, y2, c) => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 8, p = (d) => (x2 - h * Math.cos(a + d)).toFixed(1) + ',' + (y2 - h * Math.sin(a + d)).toFixed(1);
    return line(x1, y1, x2, y2, c, 2) + '<polygon points="' + x2 + ',' + y2 + ' ' + p(0.45) + ' ' + p(-0.45) + '" fill="' + (c || C.ink) + '"/>';
  };
  const dia = (cx, cy, w, h, fill) => '<polygon points="' + cx + ',' + (cy - h / 2) + ' ' + (cx + w / 2) + ',' + cy + ' ' + cx + ',' + (cy + h / 2) + ' ' + (cx - w / 2) + ',' + cy + '" fill="' + fill + '" stroke="' + C.ink + '" stroke-width="2"/>';
  const oval = (cx, cy, w, h, fill) => '<rect x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + h / 2 + '" fill="' + fill + '" stroke="' + C.ink + '" stroke-width="2"/>';

  /* Hàm IF: một điều kiện, hai kết quả */
  const if12 = () => svg('0 0 460 230', 'Hàm IF kiểm tra tỉ lệ có lớn hơn 50 phần trăm không, rồi ghi Cao hơn mức hoặc Trong mức',
    dia(112, 115, 214, 104, C.sunL) + t(112, 112, 'Tỉ lệ > 50% ?', { a: 'middle', s: 18, b: 1 }) + t(112, 133, 'D3>50%', { a: 'middle', s: 16 }) +
    line(112, 63, 112, 40, '#14794b') + arrow(112, 40, 254, 40, '#14794b') + t(124, 30, 'Đúng / True', { s: 17, b: 1, c: '#14794b' }) +
    line(112, 167, 112, 190, C.red) + arrow(112, 190, 254, 190, C.red) + t(124, 215, 'Sai / False', { s: 17, b: 1, c: C.red }) +
    rect(258, 14, 196, 54, C.redL, { r: 10 }) + bil(356, 36, 'Cao hơn mức', 'above the guide', { a: 'middle', s: 18 }) +
    rect(258, 163, 196, 54, C.greenL, { r: 10 }) + bil(356, 185, 'Trong mức', 'within the guide', { a: 'middle', s: 18 }));

  /* Thu 11 500, chi 10 000 (nghìn đồng): cùng số liệu với Bài 9a–13a */
  const cot13 = () => {
    const H = 170, max = 12000, y0 = 200; let s = '';
    [0, 4000, 8000, 12000].forEach((v) => { const y = y0 - v / max * H; s += line(74, y, 450, y, v ? C.greyL : C.ink, v ? 1.5 : 2) + t(66, y + 6, v ? v / 1000 + ' 000' : '0', { a: 'end', s: 16 }); });
    [['Thu nhập', 'Income', 11500, C.teal], ['Chi tiêu', 'Expenses', 10000, C.pen]].forEach((r, i) => { const h = r[2] / max * H, x = 122 + i * 170; s += rect(x, y0 - h, 96, h, r[3], { r: 4 }) + t(x + 48, y0 - h + 24, r[2] / 1000 >= 11 ? '11 500' : '10 000', { a: 'middle', s: 18, b: 1, c: '#fff' }) + bil(x + 48, 222, r[0], r[1], { a: 'middle', s: 18 }); });
    return svg('0 0 460 250', 'Biểu đồ cột: thu nhập 11 500, chi tiêu 10 000 nghìn đồng', s);
  };

  /* Sơ đồ tư duy của nhóm Hà; kẹp giấy hoặc dấu liên kết ở mỗi nhánh */
  const mind7 = () => {
    const N = [['Nguồn nước', 'Water sources', 'ảnh / photo', C.tealL, 6, 12], ['Số liệu', 'Data', 'trang tính / sheet', C.sunL, 262, 12], ['Cách lọc nước', 'Filtering', 'liên kết / link', C.greenL, 6, 196], ['Phỏng vấn', 'Interview', 'văn bản / text', C.violetL, 262, 196]];
    let s = N.map((r) => line(230, 142, r[4] + 96, r[5] + 42, C.grey, 4)).join('') + oval(230, 142, 216, 60, C.penL) + bil(230, 138, 'Nước sạch quê em', 'Clean water', { a: 'middle', s: 19 });
    N.forEach((r) => { s += rect(r[4], r[5], 192, 80, r[3], { r: 12 }) + bil(r[4] + 96, r[5] + 23, r[0], r[1], { a: 'middle', s: 18 }) + '<circle cx="' + (r[4] + 18) + '" cy="' + (r[5] + 63) + '" r="6" fill="' + C.pen + '"/>' + t(r[4] + 104, r[5] + 69, r[2], { a: 'middle', s: 16, c: C.pen }); });
    return svg('0 0 460 284', 'Sơ đồ tư duy: Nước sạch quê em, bốn nhánh nguồn nước, số liệu, cách lọc nước, phỏng vấn; mỗi nhánh có tệp hoặc liên kết', s);
  };

  const line8 = () => {
    const M = [['Tuần 1', 'Chụp ảnh', 'Take photos', C.tealL], ['Tuần 2', 'Đo nước', 'Test water', C.sunL], ['Tuần 3', 'Làm bình lọc', 'Make a filter', C.greenL], ['Tuần 4', 'Trình bày', 'Present', C.violetL]];
    let s = arrow(10, 100, 452, 100, C.pen);
    M.forEach((r, i) => { const x = 62 + i * 108, tren = i % 2 === 0, y = tren ? 8 : 124; s += line(x, tren ? 68 : 100, x, tren ? 100 : 124, C.grey) + rect(x - 60, y, 120, 58, r[3], { r: 10 }) + bil(x, y + 24, r[1], r[2], { a: 'middle', s: 18 }) + '<circle cx="' + x + '" cy="100" r="8" fill="' + C.pen + '"/>' + t(x, tren ? 126 : 84, r[0], { a: 'middle', s: 17, b: 1, c: C.pen }); });
    return svg('0 0 460 190', 'Dòng thời gian dự án: tuần 1 chụp ảnh, tuần 2 đo nước, tuần 3 làm bình lọc, tuần 4 trình bày', s);
  };

  /* Mạch đo dòng điện, vẽ bằng kí hiệu: đúng là nối tiếp với đèn; sai là nối thẳng vào hai cực của nguồn */
  const mach = (dung) => {
    const w = dung ? C.pen : C.red, k = (x, y, c) => '<circle cx="' + x + '" cy="' + y + '" r="24" fill="' + (c === 'A' ? '#fff' : C.sunL) + '" stroke="' + C.ink + '" stroke-width="3"/>' + (c === 'A' ? t(x, y + 8, 'A', { a: 'middle', s: 24, b: 1 }) : line(x - 17, y - 17, x + 17, y + 17, C.ink, 3) + line(x + 17, y - 17, x - 17, y + 17, C.ink, 3));
    const nguon = '<rect x="136" y="30" width="28" height="40" fill="#fff"/>' + line(142, 34, 142, 66, C.ink, 3) + line(158, 42, 158, 58, C.ink, 7) + t(124, 40, '+', { a: 'middle', s: 22, b: 1 }) + t(178, 38, '−', { a: 'middle', s: 22, b: 1 });
    return svg('0 0 300 230', dung ? 'Mạch đúng: nguồn, ampe kế và bóng đèn nối tiếp thành một vòng' : 'Mạch sai: ampe kế nối thẳng vào hai cực của nguồn, không có bóng đèn',
      '<rect x="40" y="50" width="220" height="110" rx="4" fill="none" stroke="' + w + '" stroke-width="4"/>' + nguon + (dung ? k(100, 160, 'A') + k(200, 160, 'den') : k(150, 160, 'A')) +
      t(150, 214, dung ? '✓ Nối tiếp / In series' : '✗ Không làm thế này', { a: 'middle', s: 20, b: 1, c: dung ? '#14794b' : C.red }));
  };
  const amp65a = () => mach(true), amp65b = () => mach(false);

  const io = (x, y, w, h, fill) => '<polygon points="' + (x + 10) + ',' + y + ' ' + (x + w) + ',' + y + ' ' + (x + w - 10) + ',' + (y + h) + ' ' + x + ',' + (y + h) + '" fill="' + fill + '" stroke="' + C.ink + '" stroke-width="2"/>';
  const ps14a = () => {
    const st = [['Tìm hiểu', 'vấn đề', 'Understand', C.penL], ['Phân tích', 'vấn đề', 'Analyse', C.tealL], ['Lựa chọn', 'giải pháp', 'Choose', C.sunL], ['Thực hiện', 'giải pháp', 'Carry out', C.greenL], ['Đánh giá', 'kết quả', 'Evaluate', C.violetL]];
    let s = '';
    st.forEach((r, i) => { const x = 6 + i * 91; s += rect(x, 20, 80, 96, r[3], { r: 10 }) + t(x + 40, 42, String(i + 1), { a: 'middle', s: 18, b: 1 }) + t(x + 40, 62, r[0], { a: 'middle', s: 16, b: 1 }) + t(x + 40, 80, r[1], { a: 'middle', s: 16, b: 1 }) + t(x + 40, 100, r[2], { a: 'middle', s: 14, i: 1 }); if (i < 4) s += arrow(x + 80, 68, x + 91, 68); });
    s += line(410, 116, 410, 136, C.red) + line(410, 136, 137, 136, C.red) + arrow(137, 136, 137, 118, C.red) + bil(274, 156, 'Chưa tốt thì quay lại và sửa', 'Not good yet: go back and improve', { a: 'middle', s: 17, c: C.red });
    return svg('0 0 460 180', 'Năm bước giải quyết vấn đề', s);
  };

  const flow14b = () => svg('0 0 460 380', 'Sơ đồ khối máy tưới cây: đo độ ẩm, nếu dưới 40 phần trăm thì bơm 1 phút, chờ 1 giờ rồi lặp lại đến khi tắt máy',
    oval(170, 20, 110, 30, C.greyL) + t(170, 25, 'Bắt đầu', { a: 'middle', s: 17, b: 1 }) + arrow(170, 35, 170, 56) +
    io(90, 56, 160, 36, C.penL) + t(170, 79, 'Đo độ ẩm đất', { a: 'middle', s: 17, b: 1 }) + arrow(170, 92, 170, 112) +
    dia(170, 145, 196, 68, C.sunL) + t(170, 150, 'Độ ẩm < 40% ?', { a: 'middle', s: 17, b: 1 }) +
    arrow(268, 145, 306, 145, C.green) + t(286, 132, 'Đúng', { a: 'middle', s: 15, b: 1, c: '#14794b' }) + rect(306, 122, 146, 46, C.greenL, { r: 4 }) + t(379, 141, 'Bơm 1 phút', { a: 'middle', s: 17, b: 1 }) + t(379, 160, 'rồi tắt', { a: 'middle', s: 17, b: 1 }) +
    line(379, 168, 379, 219) + arrow(379, 219, 242, 219) + arrow(170, 178, 170, 202, C.red) + t(180, 194, 'Sai', { s: 15, b: 1, c: C.red }) +
    rect(98, 202, 144, 34, C.tealL, { r: 4 }) + t(170, 224, 'Chờ 1 giờ', { a: 'middle', s: 17, b: 1 }) + arrow(170, 236, 170, 256) +
    dia(170, 288, 236, 68, C.sunL) + t(170, 293, 'Có người tắt máy ?', { a: 'middle', s: 17, b: 1 }) +
    line(52, 288, 24, 288, C.red) + line(24, 288, 24, 74, C.red) + arrow(24, 74, 94, 74, C.red) + t(38, 278, 'Sai', { a: 'middle', s: 15, b: 1, c: C.red }) +
    arrow(170, 320, 170, 344, C.green) + t(180, 337, 'Đúng', { s: 15, b: 1, c: '#14794b' }) + oval(170, 360, 110, 30, C.greyL) + t(170, 365, 'Kết thúc', { a: 'middle', s: 17, b: 1 }));

  const ipo15a = () => svg('0 0 460 150', 'Bài toán tính tiền in: đầu vào là số trang, đầu ra là số tiền',
    rect(8, 25, 124, 90, C.penL, { r: 10 }) + bil(70, 56, 'Đầu vào', 'Input', { a: 'middle', s: 18 }) + t(70, 102, 'số trang: 60', { a: 'middle', s: 15, b: 1 }) +
    arrow(132, 70, 166, 70) + rect(166, 15, 128, 110, C.sunL, { r: 10 }) + bil(230, 56, 'Tính tiền in', 'Find the price', { a: 'middle', s: 17 }) + t(230, 106, 'máy tính làm', { a: 'middle', s: 16 }) +
    arrow(294, 70, 328, 70) + rect(328, 25, 124, 90, C.greenL, { r: 10 }) + bil(390, 56, 'Đầu ra', 'Output', { a: 'middle', s: 18 }) + t(390, 102, 'số tiền: 29 000 đ', { a: 'middle', s: 14, b: 1 }));

  const flow15b = () => svg('0 0 460 440', 'Sơ đồ khối tính tiền in: nhập số trang, hỏi lại nếu không nằm trong 1 đến 200, tính theo hai mức giá, xuất số tiền',
    oval(230, 20, 110, 30, C.greyL) + t(230, 25, 'Bắt đầu', { a: 'middle', s: 17, b: 1 }) + arrow(230, 35, 230, 56) +
    io(140, 56, 180, 36, C.penL) + t(230, 79, 'Nhập so_trang', { a: 'middle', s: 17, b: 1 }) + arrow(230, 92, 230, 112) +
    dia(230, 144, 260, 68, C.sunL) + t(230, 149, '1 ≤ so_trang ≤ 200 ?', { a: 'middle', s: 17, b: 1 }) +
    line(100, 144, 60, 144, C.red) + line(60, 144, 60, 74, C.red) + arrow(60, 74, 143, 74, C.red) + t(82, 134, 'Sai', { a: 'middle', s: 15, b: 1, c: C.red }) +
    arrow(230, 176, 230, 202, C.green) + t(240, 194, 'Đúng', { s: 15, b: 1, c: '#14794b' }) + dia(230, 232, 220, 62, C.sunL) + t(230, 237, 'so_trang > 50 ?', { a: 'middle', s: 17, b: 1 }) +
    line(120, 232, 110, 232, C.red) + arrow(110, 232, 110, 282, C.red) + t(98, 262, 'Sai', { a: 'end', s: 15, b: 1, c: C.red }) + line(340, 232, 350, 232, C.green) + arrow(350, 232, 350, 282, C.green) + t(362, 262, 'Đúng', { s: 15, b: 1, c: '#14794b' }) +
    rect(8, 282, 204, 48, C.tealL, { r: 4 }) + t(110, 301, 'so_tien ←', { a: 'middle', s: 17, b: 1 }) + t(110, 322, 'so_trang × 500', { a: 'middle', s: 17, b: 1 }) +
    rect(232, 282, 222, 48, C.greenL, { r: 4 }) + t(343, 301, 'so_tien ← 50 × 500', { a: 'middle', s: 17, b: 1 }) + t(343, 322, '+ (so_trang − 50) × 400', { a: 'middle', s: 16, b: 1 }) +
    line(110, 330, 110, 346) + line(343, 330, 343, 346) + line(110, 346, 343, 346) + arrow(230, 346, 230, 362) +
    io(140, 362, 180, 32, C.penL) + t(230, 383, 'Xuất so_tien', { a: 'middle', s: 17, b: 1 }) + arrow(230, 394, 230, 408) + oval(230, 422, 110, 28, C.greyL) + t(230, 427, 'Kết thúc', { a: 'middle', s: 17, b: 1 }));

  const job17a = () => {
    const J = [[['Phân tích và', 'phát triển', 'phần mềm'], 'Software', C.penL, 6], [['Cơ sở dữ liệu', 'và mạng', 'máy tính'], 'Data, networks', C.tealL, 158], [['Đồ hoạ và', 'truyền thông', 'đa phương tiện'], 'Multimedia', C.sunL, 310]];
    let s = rect(100, 4, 260, 48, C.ink, { r: 22 }) + t(230, 25, 'Nghề nghiệp trong tin học', { a: 'middle', s: 17, b: 1, c: '#fff' }) + t(230, 43, 'Jobs in computing', { a: 'middle', s: 14, i: 1, c: '#fff' });
    s += line(190, 52, 152, 78, C.grey) + line(270, 52, 382, 78, C.grey) + rect(52, 78, 204, 50, C.violetL, { r: 8 }) + bil(154, 99, 'Khoa học máy tính', 'Computer Science', { a: 'middle', s: 17 }) + rect(304, 78, 152, 50, C.redL, { r: 8 }) + bil(380, 99, 'Tin học ứng dụng', 'Applied Informatics', { a: 'middle', s: 16 });
    [[110, 79], [200, 232], [382, 382]].forEach((q) => { s += line(q[0], 128, q[1], 154, C.grey); });
    J.forEach((j) => { s += rect(j[3], 154, 146, 98, j[2], { r: 10 }); j[0].forEach((x, i) => { s += t(j[3] + 73, 176 + i * 20, x, { a: 'middle', s: 16, b: 1 }); }); s += t(j[3] + 73, 240, j[1], { a: 'middle', s: 14, i: 1 }); });
    return svg('0 0 460 258', 'Ba nhóm nghề và hai hướng trong tin học', s);
  };

  Object.assign(T.art, { if12, cot13, amp65a, amp65b, mind7, line8, ps14a, flow14b, ipo15a, flow15b, job17a });
})();

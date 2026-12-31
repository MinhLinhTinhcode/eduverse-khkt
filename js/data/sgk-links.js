/* ==========================================================================
   ĐƯỜNG DẪN SGK GỐC (bộ Kết nối tri thức với cuộc sống)
   Nguồn: trang tập huấn của Nhà xuất bản Giáo dục Việt Nam, taphuan.nxbgd.vn, lấy ngày 23/12/2026.
   App chỉ mở sách ở thẻ mới, không chép và không nhúng sách.
   - ma: phần cuối của địa chỉ  - lech: số trang trên web trừ số trang in trong sách
   - thu: ngày đã mở thử đúng trang; để trống nghĩa là chưa thử độ lệch số trang.
   ========================================================================== */
(function () {
  'use strict';
  const GOC = 'https://taphuan.nxbgd.vn/tap-huan/doc-sach/';
  const S = (lop, mon, ten, ma, lech, thu) => ({ lop: lop, mon: mon, ten: ten, ma: ma, lech: lech || 0, thu: thu || '' });
  const SACH = [
    S(6, 'toan', 'Toán 6, tập một', 'sgk-toan-6-tap-mot.4699854777'), S(6, 'toan', 'Toán 6, tập hai', 'sgk-toan-6-tap-hai.4699864675'),
    S(6, 'khtn', 'Khoa học tự nhiên 6', 'sgk-khoa-hoc-tu-nhien-6.4699875855'), S(6, 'tin', 'Tin học 6', 'sgk-tin-hoc-6.4699918592'),
    S(7, 'toan', 'Toán 7, tập một', 'sgk-toan-7-tap-mot.4714106181'), S(7, 'toan', 'Toán 7, tập hai', 'sgk-toan-7-tap-hai.4700015846'),
    S(7, 'khtn', 'Khoa học tự nhiên 7', 'sgk-khoa-hoc-tu-nhien-7.4700027658'), S(7, 'tin', 'Tin học 7', 'sgk-tin-hoc-7.4700056620'),
    S(8, 'toan', 'Toán 8, tập một', 'sgk-toan-8-tap-mot.4700097446', 0, '23/12/2026'), S(8, 'toan', 'Toán 8, tập hai', 'sgk-toan-8-tap-hai.4700102182'),
    S(8, 'khtn', 'Khoa học tự nhiên 8', 'sgk-khoa-hoc-tu-nhien-8.4700112690'), S(8, 'tin', 'Tin học 8', 'sgk-tin-hoc-8.4700157933'),
    S(9, 'toan', 'Toán 9, tập một', 'sgk-toan-9-tap-mot.4714692201', 0, '23/12/2026'), S(9, 'toan', 'Toán 9, tập hai', 'sgk-toan-9-tap-hai.4714699696', 0, '23/12/2026'),
    S(9, 'khtn', 'Khoa học tự nhiên 9', 'sgk-khoa-hoc-tu-nhien-9.4700446949', 0, '23/12/2026'), S(9, 'tin', 'Tin học 9', 'sgk-tin-hoc-9.4700233123', 0, '23/12/2026')
  ];
  /* TRANG ĐẦU của từng bài, theo số in trong SGK. Đối chiếu mục lục ngày 23/12/2026; chỗ nào app và mục lục khác nhau thì đã mở tận trang.
     KHTN 9 Bài 39: mục lục SGK ghi 169 nhưng bài bắt đầu ở trang 170.
     Trang ôn tập do app tự soạn (khtn9-on-sinh) trỏ về đầu phần Di truyền; khtn9-tra-cuu trỏ về phần giải thích thuật ngữ. */
  const TRANG = {}, them = (sach, o) => Object.keys(o).forEach((k) => { TRANG[k] = [sach, o[k]]; });
  const day = (dau, l) => l.reduce((o, t, i) => { o[dau + (i + 1)] = t; return o; }, {});
  them('sgk-khoa-hoc-tu-nhien-9', day('khtn9-bai', [6, 15, 18, 21, 25, 30, 34, 40, 47, 50, 53, 60, 64, 67, 72, 75, 80, 87, 92, 95, 100, 103, 107, 111, 114, 118, 123, 128, 131, 135, 138, 141, 146, 149, 153, 159, 162, 166, 170, 173, 178, 181, 186, 191, 194, 197, 201, 207, 211, 214, 219]));
  them('sgk-khoa-hoc-tu-nhien-9', { 'khtn9-on-sinh': 159, 'khtn9-tra-cuu': 224 });
  them('sgk-toan-9-tap-mot', day('toan9-bai', [5, 11, 21, 26, 31, 38, 44, 49, 54, 60, 66, 74, 83, 87, 91, 99, 104]));
  them('sgk-toan-9-tap-mot', { 'toan9-ltc2': 36, 'toan9-btcc2': 42, 'toan9-ltc3a': 52, 'toan9-ltc3b': 63, 'toan9-btcc3': 65, 'toan9-ltc4': 79, 'toan9-btcc4': 81, 'toan9-ltc5': 96 });
  them('sgk-toan-9-tap-hai', { 'toan9-bai18': 4, 'toan9-bai19': 10, 'toan9-bai20': 21, 'toan9-bai31': 94, 'toan9-bai32': 101 });   // Bài 31, 32: chưa có bài trong app, chỉ dùng cho thẻ mô hình 3D; số trang theo tệp hướng dẫn của giáo viên [CẦN GIÁO VIÊN DUYỆT]
  them('sgk-tin-hoc-9', { 'tin9-bai1': 5, 'tin9-bai2': 9, 'tin9-bai3': 12, 'tin9-bai4': 15, 'tin9-bai5': 20, 'tin9-bai6': 23, 'tin9-bai7': 27, 'tin9-bai8': 30, 'tin9-bai9a': 34, 'tin9-bai10a': 41, 'tin9-bai11a': 45, 'tin9-bai12a': 48, 'tin9-bai13a': 52, 'tin9-bai14': 76, 'tin9-bai15': 79, 'tin9-bai16': 83, 'tin9-bai17': 87 });
  them('sgk-toan-8-tap-mot', { 'toan8-bai1': 5, 'toan8-bai2': 11, 'toan8-bai3': 15, 'toan8-bai4': 19, 'toan8-bai5': 22, 'toan8-ltc1': 25, 'toan8-btcc1': 27 });
  window.SGK = {
    /* Bài trong app: {sach, trang, url} hoặc null nếu chưa có đường dẫn */
    bai: (id) => { const t = Object.prototype.hasOwnProperty.call(TRANG, id) && TRANG[id], s = t && window.SGK.tim(t[0]); return s ? { sach: s, trang: t[1], url: window.SGK.url(s, t[1]) } : null; },
    sach: SACH,
    tim: (ma) => SACH.find((s) => s.ma.indexOf(ma + '.') === 0) || null,
    url: (s, trang) => GOC + s.ma + (trang ? '#page=' + (trang + s.lech) : '')
  };
})();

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
    S(8, 'toan', 'Toán 8, tập một', 'sgk-toan-8-tap-mot.4700097446'), S(8, 'toan', 'Toán 8, tập hai', 'sgk-toan-8-tap-hai.4700102182'),
    S(8, 'khtn', 'Khoa học tự nhiên 8', 'sgk-khoa-hoc-tu-nhien-8.4700112690'), S(8, 'tin', 'Tin học 8', 'sgk-tin-hoc-8.4700157933'),
    S(9, 'toan', 'Toán 9, tập một', 'sgk-toan-9-tap-mot.4714692201'), S(9, 'toan', 'Toán 9, tập hai', 'sgk-toan-9-tap-hai.4714699696'),
    S(9, 'khtn', 'Khoa học tự nhiên 9', 'sgk-khoa-hoc-tu-nhien-9.4700446949', 0, '23/12/2026'), S(9, 'tin', 'Tin học 9', 'sgk-tin-hoc-9.4700233123')
  ];
  window.SGK = {
    sach: SACH,
    tim: (ma) => SACH.find((s) => s.ma.indexOf(ma + '.') === 0) || null,
    url: (s, trang) => GOC + s.ma + (trang ? '#page=' + (trang + s.lech) : '')
  };
})();

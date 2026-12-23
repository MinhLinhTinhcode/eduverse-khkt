/* ==========================================================================
   BỘ HÌNH 3D EDUVERSE: ảnh trong thư mục img/hinh/ (nền trong suốt, .webp)
   --------------------------------------------------------------------------
   Dựng riêng cho dự án bằng Blender; mô hình và cách dựng lại: tools/hinh-3d/.
   Đổi hình: thay tệp cùng tên. HinhVe.canh('xin-phep'), HinhVe.mon('dien').
   ========================================================================== */
(function () {
  'use strict';
  const CANH = ['linhvat', 'chao', 'trat-tu', 'mo-sach', 'nhom', 'hoi', 'khen-ngoi', 'gv-toan', 'gv-khtn', 'gv-tin', 've', 'em-chao', 'xin-phep', 'hoi-gv', 'tra-loi', 'em-nhom', 'tin', 'toan', 'khtn', 'cam-on', 'suc-khoe', 'ra-choi', 'chuc-mung', 'co-gang'];
  const MON = ['dien', 'tu', 'quang', 'nangluong', 'hoa', 'phantu', 'trai', 'sinh', 'toan', 'tin'];
  const img = (t, cls, n) => '<img class="' + cls + '" src="img/hinh/' + t + '.webp" alt="" width="' + n + '" height="' + n + '" decoding="async" draggable="false">';
  window.HinhVe = {
    canh: (k, cls) => (CANH.indexOf(k) < 0 ? '' : img(k, cls || 'hv', 400)),
    mon: (k) => img('d-' + (MON.indexOf(k) < 0 ? 'hoa' : k), 'gd-art', 320),
    ds: CANH, dsMon: MON
  };
})();

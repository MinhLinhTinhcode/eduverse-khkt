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
  /* Linh vật cử động: ảnh tĩnh hiện trước, khi hình vào màn hình thì đổi sang tệp động cùng khung hình (img/hinh/dong/).
     Máy đặt "giảm chuyển động", bật tiết kiệm dữ liệu hoặc mất mạng thì giữ ảnh tĩnh. */
  const im = () => (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || !!(navigator.connection && navigator.connection.saveData);
  const doi = (el) => { const k = el.dataset.dong, a = new window.Image(); el.removeAttribute('data-dong'); a.onload = () => { if (el.isConnected && !im()) el.src = a.src; }; a.src = 'img/hinh/dong/' + k + '.webp'; };
  const mat = window.IntersectionObserver ? new window.IntersectionObserver((ds) => ds.forEach((d) => { if (d.isIntersecting) { mat.unobserve(d.target); doi(d.target); } })) : null;
  if (mat && document.addEventListener) document.addEventListener('load', (e) => { const t = e.target; if (t && t.tagName === 'IMG' && t.dataset.dong && !im()) mat.observe(t); }, true);
  window.HinhVe = {
    canh: (k, cls) => (CANH.indexOf(k) < 0 ? '' : img(k, cls || 'hv', 400).replace('<img ', '<img data-dong="' + k + '" ')),
    mon: (k) => img('d-' + (MON.indexOf(k) < 0 ? 'hoa' : k), 'gd-art', 320),
    ds: CANH, dsMon: MON
  };
})();

/* ==========================================================================
   LẦN ĐẦU MỞ APP: hai bước "Bạn là ai?" và "Học (dạy) môn gì?"
   - Chỉ hỏi người mới. Máy đã có tiến độ, đã chọn vai trò hoặc đang đăng nhập thì không hỏi.
   - Chỉ hiện ở trang đầu (#/). Mở bằng đường dẫn tới bài học, bài giao, bài đo… thì không chặn.
   - Lưu ở khoá eduverse.batDau: { xong: true|false, mon: 'toan'|'khtn'|'lop'|'' }. Chỉ nằm trên máy, không đồng bộ.
   Địa chỉ: #/bat-dau (bước 1), #/bat-dau/mon (bước 2).
   ========================================================================== */
(function () {
  'use strict';
  const K = 'eduverse.batDau', MON = ['toan', 'khtn', 'lop'];
  let nho = null;                                                      /* trình duyệt chặn lưu thì nhớ trong phiên này */
  const doc = (k) => { try { return window.localStorage.getItem(k); } catch (e) { return null; } };
  function get() {
    if (nho) return nho;
    let d = null; try { d = JSON.parse(doc(K) || 'null'); } catch (e) { d = null; }
    return d && typeof d === 'object' ? { xong: d.xong === true, mon: MON.indexOf(d.mon) >= 0 ? d.mon : '' } : null;
  }
  function luu(d) { nho = d; try { window.localStorage.setItem(K, JSON.stringify(d)); } catch (e) { /* vẫn dùng được trong phiên */ } }
  const mon = () => (get() || {}).mon || '';
  const dangNhap = () => !!(window.Auth && window.Auth.user && window.Auth.user());

  /* Đã từng dùng: có bài học dở, có điểm, đã chọn vai trò hoặc bật chế độ giáo viên */
  function daDung() {
    if (doc('eduverse.last') || doc('sgk.role') || doc('sgk.teacher.on') === 'true') return true;
    try { const p = JSON.parse(doc('sgk.prog') || 'null'); return !!(p && typeof p === 'object' && ((p.days && p.days.length) || p.xp > 0 || (p.best && Object.keys(p.best).length))); } catch (e) { return true; }
  }
  function can() {
    if (dangNhap()) return false;
    const d = get(); return d ? !d.xong : !daDung();
  }

  const hinh = (k, c) => (window.HinhVe ? window.HinhVe.canh(k, c) : '');
  const nut = (attr, h, vi, en) => '<li><button type="button" class="bdau-nut" ' + attr + '>' + h + '<span><b>' + vi + '</b><span lang="en">' + en + '</span></span></button></li>';
  function khung(b, vi, en, ds, cuoi) {
    return '<main id="main" class="gd-page bdau" data-buoc="' + b + '"><p class="bdau-b">Bước ' + b + '/2</p><h1 class="bdau-h" tabindex="-1">' + vi + '<span lang="en">' + en + '</span></h1><ul class="bdau-ds bdau-ds--' + b + '">' + ds + '</ul><p class="bdau-cuoi">' + cuoi + '</p>' + (window.Gd ? window.Gd.trongApp() : '') + '</main>';
  }
  const BO = '<button type="button" class="bdau-phu" data-bd-bo>Bỏ qua</button>';
  function trang(buoc) {
    if (buoc !== 'mon') return khung(1, 'Bạn là ai?', 'Who are you?', nut('data-bd-vai="student"', hinh('em-chao', 'bdau-hv'), 'Học sinh', 'Student') + nut('data-bd-vai="teacher"', hinh('chao', 'bdau-hv'), 'Giáo viên', 'Teacher'), BO);
    const gv = !!(window.Roles && window.Roles.isTeacher()), M = window.HinhVe ? window.HinhVe.mon : () => '';
    return khung(2, gv ? 'Thầy cô dạy môn gì?' : 'Hôm nay em học môn gì?', gv ? 'Which subject do you teach?' : 'What are you learning today?',
      nut('data-bd-mon="toan"', M('toan'), 'Toán', 'Mathematics') + nut('data-bd-mon="khtn"', M('hoa'), 'Khoa học tự nhiên', 'Natural Science') + nut('data-bd-mon="lop"', M('tin'), 'Tin học', 'Informatics'),
      '<button type="button" class="bdau-phu" data-bd-lui>Quay lại</button>' + BO);
  }
  const toi = (h, thay) => { if (window.location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange')); else if (thay) window.location.replace(h); else window.location.hash = h; };

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-bd-vai], [data-bd-mon], [data-bd-bo], [data-bd-lui]'); if (!b) return;
    if (b.hasAttribute('data-bd-vai')) { luu({ xong: false, mon: mon() }); if (window.Roles) window.Roles.set(b.getAttribute('data-bd-vai')); toi('#/bat-dau/mon'); }
    else if (b.hasAttribute('data-bd-mon')) { luu({ xong: true, mon: b.getAttribute('data-bd-mon') }); toi('#/', true); }
    else if (b.hasAttribute('data-bd-lui')) toi('#/bat-dau', true);
    else { luu({ xong: true, mon: mon() }); toi('#/', true); }
  });
  window.BatDau = { can: can, trang: trang, mon: mon, get: get };
})();

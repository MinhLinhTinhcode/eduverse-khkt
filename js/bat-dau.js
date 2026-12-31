/* ==========================================================================
   LẦN ĐẦU MỞ APP: "Bạn là ai?", một chạm là vào đúng giao diện. Kèm nút nhỏ đổi giao diện Học sinh, Giáo viên
   - Chỉ hỏi người mới. Máy đã có tiến độ, đã chọn vai trò hoặc đang đăng nhập thì không hỏi.
   - Chỉ hiện ở trang đầu (#/). Mở bằng đường dẫn tới bài học, bài giao, bài đo… thì không chặn.
   - Lưu ở khoá eduverse.batDau: { xong: true|false, mon: 'toan'|'khtn'|'lop'|'' }. Chỉ nằm trên máy, không đồng bộ.
   mon còn giữ cho máy đã chọn môn ở bản 2.29 đến 2.35; bản mới không hỏi môn nữa.
   Địa chỉ: #/bat-dau.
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
  function trang() {
    return '<main id="main" class="gd-page bdau" data-buoc="1"><h1 class="bdau-h" tabindex="-1">Bạn là ai?<span lang="en">Who are you?</span></h1><ul class="bdau-ds bdau-ds--1">' + nut('data-bd-vai="student"', hinh('em-chao', 'bdau-hv'), 'Học sinh', 'Student') + nut('data-bd-vai="teacher"', hinh('chao', 'bdau-hv'), 'Giáo viên', 'Teacher') + '</ul>' + (window.Gd ? window.Gd.trongApp() : '') + '</main>';
  }
  const toi = (h) => { if (window.location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange')); else window.location.replace(h); };

  /* Nút đổi giao diện: một nút nhỏ ghi giao diện đang dùng, một chạm là sang giao diện kia. vai: 'student' | 'teacher' */
  function nutVai(vai) {
    const gv = vai === 'teacher', T = ['Học sinh', 'Giáo viên'];
    return '<button type="button" class="doi-vai" data-doi-vai="' + (gv ? 'student' : 'teacher') + '" aria-label="Đang ở giao diện ' + T[+gv] + '. Chạm để đổi sang ' + T[+!gv] + '"><img src="img/hinh/' + (gv ? 'chao' : 'linhvat') + '.webp" alt="" width="40" height="40" draggable="false"><b>' + T[+gv] + '</b><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h15l-4-4M20 15H5l4 4"/></svg></button>';
  }
  function datVai(v) {
    if (window.Talk) window.Talk.datVai(v === 'teacher' ? 'thay' : 'em');   /* trang Luyện nói mở đúng phần */
    if (!dangNhap() && window.Roles) window.Roles.set(v);                   /* đang đăng nhập thì vai trò do tài khoản quyết định */
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-bd-vai], [data-doi-vai]'); if (!b) return;
    const v = b.dataset.bdVai || b.dataset.doiVai, noi = /^#\/giao-tiep/.test(window.location.hash);
    if (b.dataset.bdVai) { luu({ xong: true, mon: mon() }); window.location.replace('#/'); datVai(v); toi('#/'); return; }
    if (noi) window.location.replace('#/giao-tiep');                        /* bỏ phần đuôi "thay", "em" để trang vẽ lại theo vai mới */
    datVai(v); toi(noi ? '#/giao-tiep' : '#/');
    const m = document.querySelector('.doi-vai'); if (m) m.focus({ preventScroll: true });
  });
  window.BatDau = { can: can, trang: trang, mon: mon, get: get, nutVai: nutVai };
})();

/* ==========================================================================
   KHỐI LỚP CỦA BẠN  ·  lưu ở sgk.grade (đồng bộ theo tài khoản như các khóa sgk.* khác)
   - Chọn ở Hồ sơ (#/tai-khoan), ở thanh bên trên điện thoại, hoặc ở hộp hỏi lần đầu.
   - Trang chủ, thanh điều hướng và Hồ sơ chỉ hiện khối đã chọn cho gọn.
   API: Grade.get() ('' nếu chưa chọn), Grade.cur() (mặc định '9'), Grade.set(g), Grade.chips()
   ========================================================================== */
(function () {
  'use strict';
  const KEY = 'sgk.grade', ASK = 'sgk.gradeAsk', G = ['6', '7', '8', '9'], SOON = ['6', '7'];   /* khối chưa có bài học */
  const ls = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  const get = () => { try { const v = ls.getItem(KEY); return G.indexOf(v) >= 0 ? v : ''; } catch (e) { return ''; } };
  const cur = () => get() || '9';
  function set(g) {
    if (G.indexOf(g) < 0) return;
    try { ls.setItem(KEY, g); ls.setItem(ASK, '1'); } catch (e) { /* bỏ qua */ }
    Array.prototype.forEach.call(document.querySelectorAll('[data-set-grade]'), (b) => { const on = b.getAttribute('data-set-grade') === g; b.classList.toggle('is-on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
    const sh = document.getElementById('gask'); if (sh) sh.remove();
    try { document.dispatchEvent(new CustomEvent('sgk:grade', { detail: g })); window.dispatchEvent(new HashChangeEvent('hashchange')); } catch (e) { /* bỏ qua */ }
  }
  function chips() {
    const c = get();
    return '<div class="gsel" role="radiogroup" aria-label="Khối lớp">' + G.map((g) => '<button type="button" class="gsel__b' + (g === c ? ' is-on' : '') + '" role="radio" aria-checked="' + (g === c) + '" data-set-grade="' + g + '">Lớp ' + g + (SOON.indexOf(g) >= 0 ? '<i class="gsel__soon">Sắp có</i>' : '') + '</button>').join('') + '</div>' + (SOON.indexOf(c) >= 0 ? '<p class="gsel__note">Bài học lớp ' + c + ' sắp có. Hiện đã có <a href="#/tu-vung-toan">từ vựng Toán lớp 6–9</a>.</p>' : '');
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-set-grade]'); if (b) { set(b.getAttribute('data-set-grade')); return; }
    if (e.target.closest && e.target.closest('[data-gask-later]')) { try { ls.setItem(ASK, '1'); } catch (x) { /* bỏ qua */ } const sh = document.getElementById('gask'); if (sh) sh.remove(); }
  });
  /* Lần đầu mở trên điện thoại: hỏi một lần "Bạn học lớp mấy?" */
  function ask() {
    try {
      if (get() || ls.getItem(ASK)) return;
      if (!(window.matchMedia && window.matchMedia('(max-width: 760px)').matches)) return;
      const h = window.location.hash; if (h && h !== '#/' && h !== '#') return;
      if (document.getElementById('gask')) return;
      const el = document.createElement('div'); el.id = 'gask'; el.className = 'gask'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Chọn khối lớp');
      el.innerHTML = '<b class="gask__t">Bạn học lớp mấy?</b>' + chips() + (window.Roles ? '<small class="gask__r">Bạn là…</small>' + window.Roles.switcher() : '') + '<button type="button" class="gask__l" data-gask-later>Để sau</button>';
      document.body.appendChild(el);
    } catch (e) { /* bỏ qua */ }
  }
  /* Bản gọn: không bật hộp hỏi che màn hình; chọn lớp ngay ở trang Học hoặc trang Tôi. */
  /* Số gọn: 1.2K, 3.4M, 5B (dưới 1000 giữ nguyên). Làm tròn xuống để không báo nhiều hơn thực tế. */
  function fmt(n) {
    n = Number(n); if (!isFinite(n)) return '0';
    const neg = n < 0 ? '-' : ''; n = Math.abs(n);
    if (n < 1000) return neg + String(Math.floor(n));
    const U = [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
    for (let i = 0; i < U.length; i++) {
      if (n >= U[i][0]) {
        let v = Math.floor(n / U[i][0] * 10) / 10;
        if (v >= 1000 && i > 0) { v = Math.floor(n / U[i - 1][0] * 10) / 10; return neg + String(v).replace(/\.0$/, '') + U[i - 1][1]; }
        return neg + String(v).replace(/\.0$/, '') + U[i][1];
      }
    }
    return neg + n;
  }
  window.Num = { fmt: fmt };
  window.Grade = { get: get, cur: cur, set: set, chips: chips, list: G };
})();

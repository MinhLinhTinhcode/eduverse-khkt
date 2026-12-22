/* ==========================================================================
   KHỐI LỚP CỦA BẠN  ·  lưu ở sgk.grade (đồng bộ theo tài khoản như các khóa sgk.* khác)
   - Chọn ở Hồ sơ (#/tai-khoan), ở thanh bên trên điện thoại, hoặc ở hộp hỏi lần đầu.
   - Trang chủ, thanh điều hướng và Hồ sơ chỉ hiện khối đã chọn cho gọn.
   API: Grade.get() ('' nếu chưa chọn), Grade.cur() (mặc định '9'), Grade.set(g), Grade.chips()
   ========================================================================== */
(function () {
  'use strict';
  const KEY = 'sgk.grade', ASK = 'sgk.gradeAsk', G = ['6', '7', '8', '9'];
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
    return '<div class="gsel" role="radiogroup" aria-label="Khối lớp">' + G.map((g) => '<button type="button" class="gsel__b' + (g === c ? ' is-on' : '') + '" role="radio" aria-checked="' + (g === c) + '" data-set-grade="' + g + '">Lớp ' + g + '</button>').join('') + '</div>';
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
      el.innerHTML = '<b class="gask__t">Bạn học lớp mấy?</b>' + chips() + '<button type="button" class="gask__l" data-gask-later>Để sau</button>';
      document.body.appendChild(el);
    } catch (e) { /* bỏ qua */ }
  }
  window.setTimeout(ask, 1800);
  window.Grade = { get: get, cur: cur, set: set, chips: chips, list: G };
})();

/* ==========================================================================
   TỪ VỰNG TOÁN SONG NGỮ  ·  #/tu-vung-toan[/<lớp>]
   Tra cứu từ vựng Toán 6–9 theo bài, có tìm kiếm, nghe phát âm (🔊), ẩn/hiện nghĩa
   để tự học, và kiểm tra nhanh 10 câu trắc nghiệm. Chạy ngoại tuyến.
   ========================================================================== */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const data = () => (window.TEXTBOOK && window.TEXTBOOK.mathVocab) || {};
  let H = null, hide = false;

  function shell(grade, inner) {
    const gs = ['6', '7', '8', '9'];
    H.app.innerHTML = H.nav(null) + '<main id="main" class="shop soc"><header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Trang chủ</a><span aria-hidden="true">›</span><a href="#/hoc-lieu">Học liệu</a><span aria-hidden="true">›</span><span aria-current="page">Từ vựng Toán</span></nav>' +
      '<h1 class="lessons__title"><span class="vi">Từ vựng Toán song ngữ</span><span class="en" lang="en">Maths vocabulary</span></h1>' +
      '<p class="soc__tabs">' + gs.map((g) => '<a href="#/tu-vung-toan/' + g + '"' + (g === grade ? ' class="is-on"' : '') + '>Lớp ' + g + '</a>').join('') + '</p></header>' + inner + '</main>';
    window.scrollTo(0, 0);
  }

  function list(grade) {
    const ls = data()[grade] || [], total = ls.reduce((n, l) => n + l.items.length, 0);
    shell(grade, '<section class="adm__box vc"><p class="auth__hint">' + total + ' thuật ngữ Toán lớp ' + esc(grade) + ' trong ' + ls.length + ' bài. Bấm 🔊 để nghe, chọn “Ẩn nghĩa” để tự kiểm tra.</p>' +
      '<div class="phr__bar"><input type="search" class="sw__in" data-vc-q placeholder="Tìm từ (tiếng Anh hoặc tiếng Việt)" aria-label="Tìm từ"><select data-vc-l aria-label="Chọn bài"><option value="">Tất cả các bài</option>' + ls.map((l, i) => '<option value="' + i + '">Bài ' + esc(l.n) + '. ' + esc(l.t) + '</option>').join('') + '</select>' +
      '<label class="vc__chk"><input type="checkbox" data-vc-h' + (hide ? ' checked' : '') + '> Ẩn nghĩa tiếng Việt</label><button type="button" class="btn btn--primary btn--sm" data-vc-quiz>📝 Kiểm tra nhanh 10 câu</button></div>' +
      '<div data-vc-out aria-live="polite"></div></section>');
    const q = $('[data-vc-q]'), s = $('[data-vc-l]'), h = $('[data-vc-h]'), out = $('[data-vc-out]');
    const draw = () => {
      const k = norm(q.value.trim()); let n = 0, html = '';
      ls.forEach((l, i) => {
        if (s.value !== '' && Number(s.value) !== i) return;
        const rows = l.items.filter((it) => !k || norm(it[0]).indexOf(k) >= 0 || norm(it[1]).indexOf(k) >= 0);
        if (!rows.length) return; n += rows.length;
        html += '<h3 class="phr__g">Bài ' + esc(l.n) + '. ' + esc(l.t) + '</h3><ul class="phr__l">' + rows.map((it) => '<li class="phr__i"><div class="phr__t"><span class="en" lang="en"><b>' + esc(it[0]) + '</b></span><span class="vi vc__vi' + (h.checked ? ' is-hid' : '') + '">' + esc(it[1]) + '</span>' + (it[2] ? '<small class="vc__ex en" lang="en">' + (window.TextbookFmt ? window.TextbookFmt.vi(it[2]) : esc(it[2])) + '</small>' : '') + '</div><button type="button" class="btn-icon prac__say" data-say="' + esc(it[0]) + '" aria-label="Nghe từ ' + esc(it[0]) + '">🔊</button></li>').join('') + '</ul>';
      });
      out.innerHTML = html || '<p class="prac__note">Không tìm thấy từ nào.</p>';
    };
    q.oninput = draw; s.onchange = draw;
    h.onchange = () => { hide = h.checked; draw(); };
    out.onclick = (e) => { const v = e.target.closest('.vc__vi'); if (v) v.classList.toggle('is-hid'); };
    $('[data-vc-quiz]').onclick = () => quiz(grade);
    draw();
  }

  function quiz(grade) {
    const all = (data()[grade] || []).reduce((a, l) => a.concat(l.items), []);
    if (all.length < 12) return;
    const pick = (arr, n) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a.slice(0, n); };
    const qs = pick(all, 10).map((it) => {
      const wrong = pick(all.filter((x) => x[1] !== it[1]), 3).map((x) => x[1]);
      const opts = pick([it[1]].concat(wrong), 4);
      return { en: it[0], vi: it[1], opts: opts };
    });
    let i = 0, score = 0;
    const step = () => {
      if (i >= qs.length) {
        shell(grade, '<section class="adm__box vc__res"><h2>' + (score >= 9 ? '🎉 ' : '') + 'Bạn đúng ' + score + '/' + qs.length + ' câu</h2><p>' + (score >= 8 ? 'Rất tốt! Bạn nắm khá chắc từ vựng Toán lớp ' + esc(grade) + '.' : 'Hãy xem lại danh sách từ rồi thử lại nhé.') + '</p><p><button type="button" class="btn btn--primary" data-again>Làm lại với 10 câu mới</button> <a class="btn btn--ghost" href="#/tu-vung-toan/' + esc(grade) + '">Về danh sách từ</a></p></section>');
        $('[data-again]').onclick = () => quiz(grade);
        if (window.Fx && score >= 9 && window.Fx.confetti) window.Fx.confetti();
        return;
      }
      const q = qs[i];
      shell(grade, '<section class="adm__box vc__q"><p class="auth__hint">Câu ' + (i + 1) + '/' + qs.length + ' · Điểm: ' + score + '</p><h2 class="en" lang="en">' + esc(q.en) + ' <button type="button" class="btn-icon prac__say" data-say="' + esc(q.en) + '" aria-label="Nghe từ">🔊</button></h2><p>Chọn nghĩa tiếng Việt đúng:</p><div class="vc__opts">' + q.opts.map((o, j) => '<button type="button" class="btn btn--ghost vc__o" data-o="' + j + '">' + esc(o) + '</button>').join('') + '</div></section>');
      Array.prototype.forEach.call(document.querySelectorAll('.vc__o'), (b) => {
        b.onclick = () => {
          const ok = q.opts[Number(b.dataset.o)] === q.vi; if (ok) score++;
          Array.prototype.forEach.call(document.querySelectorAll('.vc__o'), (x) => { x.disabled = true; if (q.opts[Number(x.dataset.o)] === q.vi) x.classList.add('is-ok'); });
          if (!ok) b.classList.add('is-bad');
          window.setTimeout(() => { i++; step(); }, ok ? 600 : 1400);
        };
      });
    };
    step();
  }

  function render(parts, helpers) {
    H = helpers;
    const g = ['6', '7', '8', '9'].indexOf(parts[1]) >= 0 ? parts[1] : '9';
    list(g);
  }
  window.Vocab = { render: render };
})();

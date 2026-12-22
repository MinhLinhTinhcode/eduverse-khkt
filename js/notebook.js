/* ==========================================================================
   SỔ TỪ VỰNG CỦA TÔI  ·  #/so-tu[/luu|sai|hoc]   +   ⭐ lưu từ và 💬 hỏi trợ lý ngay trong hộp giải nghĩa
   - Lưu từ: bấm ⭐ ở hộp giải nghĩa của bất kỳ từ nào trong bài (sgk.words, đồng bộ theo tài khoản).
   - Từ của riêng em: tự thêm từ + nghĩa (sgk.mywords).
   - Ba tab: Đã lưu · Hay sai (lấy từ Sổ lỗi sai) · Đã học (từ đã ôn ít nhất một lần).
   - Ôn nhanh: thẻ lật 10 từ, chọn Biết / Chưa → ghi vào hệ thống ôn ngắt quãng (SRS).
   - Hỏi trợ lý: gọi /api/ai/explain (cần khoá Gemini đặt ở Cloudflare; chưa đặt thì báo "chưa bật").
   ========================================================================== */
(function () {
  'use strict';
  const D = window.TEXTBOOK, GLOSS = (D && D.glossary) || {};
  const KW = 'sgk.words', KM = 'sgk.mywords';
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plain = (s) => (window.TextbookFmt && window.TextbookFmt.plain ? window.TextbookFmt.plain(s) : String(s));
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const rd = (k, d) => { try { const v = JSON.parse(window.localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const wr = (k, v) => { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };
  const saved = () => { const o = rd(KW, {}); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; };
  const has = (k) => !!saved()[k];
  function toggle(k) { const o = saved(); if (o[k]) delete o[k]; else o[k] = Date.now(); wr(KW, o); return !!o[k]; }
  const mine = () => { const a = rd(KM, []); return Array.isArray(a) ? a : []; };
  const lvl = (k) => { try { return window.SRS ? window.SRS.level(k) : 0; } catch (e) { return 0; } };
  const DOT = ['Mới', 'Đang học', 'Khá', 'Thành thạo'];
  let H = null, tab = 'luu', q = '';

  /* ---------- Hộp giải nghĩa: ⭐ và 💬 ---------- */
  document.addEventListener('click', (e) => {
    const s = e.target.closest && e.target.closest('[data-save-word]');
    if (s) {
      const on = toggle(s.getAttribute('data-save-word'));
      s.classList.toggle('is-on', on); s.setAttribute('aria-pressed', on ? 'true' : 'false'); s.title = on ? 'Đã lưu vào Sổ từ' : 'Lưu vào Sổ từ';
      if (window.Fx && on) { try { window.Fx.floatAt && window.Fx.floatAt(s, '⭐ Đã lưu'); } catch (x) { /* bỏ qua */ } }
      return;
    }
    const a = e.target.closest && e.target.closest('[data-ai-word]');
    if (a) ask(a);
  });
  function ask(btn) {
    const key = btn.getAttribute('data-ai-word'), g = GLOSS[key], box = btn.parentNode.querySelector('.vpop__aibox'); if (!g || !box) return;
    box.hidden = false;
    const cache = (() => { try { return window.sessionStorage.getItem('ai.' + key); } catch (e) { return null; } })();
    const show = (t, err) => { box.className = 'vpop__aibox' + (err ? ' is-err' : ''); box.textContent = t; window.dispatchEvent(new Event('resize')); };
    if (cache) { show(cache); return; }
    const u = window.Auth && window.Auth.user && window.Auth.user();
    if (!u) { show('Hãy đăng nhập để hỏi trợ lý AI.', true); return; }
    if (!window.Cloud || !window.Cloud.call) { show('Cần kết nối mạng để hỏi trợ lý.', true); return; }
    btn.disabled = true; show('Đang hỏi trợ lý…');
    window.Cloud.call('POST', '/ai/explain', { word: plain(g.word), vi: g.vi, ctx: g.ctx ? String(g.ctx.body || g.ctx) : '' }).then((r) => {
      btn.disabled = false;
      if (r && r.ok && r.text) { try { window.sessionStorage.setItem('ai.' + key, r.text); } catch (x) { /* bỏ qua */ } show(r.text); }
      else if (r && r.off) show('Trợ lý AI chưa được bật. Thầy cô cần đặt khoá Gemini miễn phí ở Cloudflare.', true);
      else show((r && r.error) || 'Chưa hỏi được, thử lại sau.', true);
    }).catch(() => { btn.disabled = false; show('Không kết nối được trợ lý.', true); });
  }
  /* HTML thêm vào hộp giải nghĩa (app.js gọi) */
  function starBtn(key) { const on = has(key); return '<button type="button" class="say say--lg vpop__star' + (on ? ' is-on' : '') + '" data-save-word="' + esc(key) + '" aria-pressed="' + on + '" title="' + (on ? 'Đã lưu vào Sổ từ' : 'Lưu vào Sổ từ') + '" aria-label="Lưu từ vào Sổ từ">⭐</button>'; }
  function aiBlock(key) { return '<div class="vpop__ai"><button type="button" class="vpop__aibtn" data-ai-word="' + esc(key) + '">💬 Giải thích thêm</button><div class="vpop__aibox" hidden></div></div>'; }

  /* ---------- Trang Sổ từ ---------- */
  function entries() {
    const keys = Object.keys(GLOSS);
    let ks = [];
    if (tab === 'luu') ks = Object.keys(saved()).filter((k) => GLOSS[k]).sort((a, b) => saved()[b] - saved()[a]);
    else if (tab === 'sai') { try { ks = window.SRS ? window.SRS.wrong(keys) : []; } catch (e) { ks = []; } }
    else ks = keys.filter((k) => lvl(k) >= 1).sort((a, b) => lvl(a) - lvl(b));
    let out = ks.map((k) => ({ key: k, w: plain(GLOSS[k].word), vi: GLOSS[k].vi, ipa: GLOSS[k].ipa || '', say: GLOSS[k].say || plain(GLOSS[k].word), ex: GLOSS[k].ex, lv: lvl(k) }));
    if (tab === 'luu') out = mine().map((m, i) => ({ my: i, w: m.w, vi: m.vi, ipa: '', say: m.w, lv: -1 })).concat(out);
    const n = norm(q.trim());
    return n ? out.filter((x) => norm(x.w).indexOf(n) >= 0 || norm(x.vi).indexOf(n) >= 0) : out;
  }
  function row(x) {
    const star = x.key ? '<button type="button" class="nb__star' + (has(x.key) ? ' is-on' : '') + '" data-nb-star="' + esc(x.key) + '" aria-label="Lưu hoặc bỏ lưu">⭐</button>' : '<button type="button" class="nb__star" data-nb-del="' + x.my + '" aria-label="Xoá từ này" title="Xoá">🗑️</button>';
    return '<li class="nb__r"><button type="button" class="say say--sm" data-say="' + esc(x.say) + '" aria-label="Nghe phát âm">🔊</button>' +
      '<span class="nb__t"><b lang="en">' + esc(x.w) + '</b> <i class="nb__ipa">' + esc(x.ipa) + '</i><span class="nb__vi">' + esc(x.vi) + '</span>' + (x.ex ? '<small lang="en">' + esc(x.ex.en) + '</small>' : '') + '</span>' +
      (x.lv >= 0 ? '<span class="nb__lv nb__lv--' + x.lv + '" title="' + DOT[x.lv] + '">' + DOT[x.lv] + '</span>' : '<span class="nb__lv">Của em</span>') + star + '</li>';
  }
  function render(parts, h) {
    H = h; tab = ['luu', 'sai', 'hoc'].indexOf(parts[1]) >= 0 ? parts[1] : 'luu';
    const nS = Object.keys(saved()).filter((k) => GLOSS[k]).length + mine().length;
    const T = [['luu', '⭐ Đã lưu'], ['sai', '🎯 Hay sai'], ['hoc', '📚 Đã học']];
    H.app.innerHTML = H.nav(null) + '<main id="main" class="shop soc nb"><header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Trang chủ</a><span aria-hidden="true">›</span><a href="#/hoc-lieu">Học liệu</a><span aria-hidden="true">›</span><span aria-current="page">Sổ từ</span></nav>' +
      '<h1 class="lessons__title"><span class="vi">Sổ từ vựng của tôi</span><span class="en" lang="en">My word book</span></h1>' +
      '<p class="soc__tabs">' + T.map((t) => '<a href="#/so-tu/' + t[0] + '"' + (t[0] === tab ? ' class="is-on"' : '') + '>' + t[1] + '</a>').join('') + '</p></header>' +
      '<section class="adm__box nb__box"><div class="nb__bar"><input type="search" class="sw__in" data-nb-q placeholder="Tìm từ" aria-label="Tìm từ" value="' + esc(q) + '"><button type="button" class="btn btn--primary btn--sm" data-nb-play>🃏 Ôn nhanh</button></div>' +
      '<ul class="nb__list" data-nb-list></ul>' +
      (tab === 'luu' ? '<details class="nb__add"><summary>＋ Thêm từ của riêng em</summary><form data-nb-add class="nb__form"><input name="w" maxlength="40" placeholder="Từ tiếng Anh" required lang="en"><input name="vi" maxlength="80" placeholder="Nghĩa tiếng Việt" required><button class="btn btn--ghost btn--sm" type="submit">Lưu</button></form></details>' : '') +
      '<p class="nb__hint" data-nb-hint></p></section></main>';
    window.scrollTo(0, 0); paint(nS);
  }
  function paint() {
    const list = $('[data-nb-list]'), hint = $('[data-nb-hint]'); if (!list) return;
    const es = entries();
    list.innerHTML = es.map(row).join('');
    hint.textContent = es.length ? es.length + ' từ' : (tab === 'luu' ? 'Chưa có từ nào. Bấm vào một từ gạch chân trong bài, rồi bấm ⭐ để lưu.' : tab === 'sai' ? 'Chưa có từ nào hay sai. Làm bài luyện tập để hệ thống ghi lại.' : 'Chưa có từ nào. Làm bài luyện tập, các từ đã ôn sẽ hiện ở đây.');
  }
  document.addEventListener('input', (e) => { if (e.target.matches && e.target.matches('[data-nb-q]')) { q = e.target.value; paint(); } });
  document.addEventListener('submit', (e) => {
    const f = e.target; if (!f.matches || !f.matches('[data-nb-add]')) return; e.preventDefault();
    const a = mine(); if (a.length >= 300) return; a.unshift({ w: f.elements.w.value.trim(), vi: f.elements.vi.value.trim(), t: Date.now() }); wr(KM, a); f.reset(); paint();
  });
  document.addEventListener('click', (e) => {
    const st = e.target.closest && e.target.closest('[data-nb-star]');
    if (st) { toggle(st.getAttribute('data-nb-star')); if (tab === 'luu') paint(); else st.classList.toggle('is-on'); return; }
    const dl = e.target.closest && e.target.closest('[data-nb-del]');
    if (dl) { const a = mine(); a.splice(+dl.getAttribute('data-nb-del'), 1); wr(KM, a); paint(); return; }
    if (e.target.closest && e.target.closest('[data-nb-play]')) play();
  });

  /* ---------- Ôn nhanh: thẻ lật ---------- */
  function play() {
    const es = entries().sort(() => Math.random() - 0.5).slice(0, 10), box = $('.nb__box'); if (!box) return;
    if (!es.length) return;
    let i = 0, ok = 0;
    const card = () => {
      if (i >= es.length) { box.innerHTML = '<div class="nb__done"><b>Xong ' + es.length + ' thẻ!</b><p>Bạn nhớ ' + ok + '/' + es.length + ' từ.</p><a class="btn btn--primary btn--sm" href="#/so-tu/' + tab + '">Về Sổ từ</a></div>'; return; }
      const x = es[i];
      box.innerHTML = '<p class="nb__prog">Thẻ ' + (i + 1) + '/' + es.length + '</p><button type="button" class="nb__card" data-flip><span class="nb__w" lang="en">' + esc(x.w) + '</span><span class="nb__ipa">' + esc(x.ipa) + '</span><span class="nb__back" hidden>' + esc(x.vi) + '</span><small class="nb__tap">Chạm để xem nghĩa</small></button>' +
        '<div class="nb__ans" hidden><button type="button" class="btn btn--ghost btn--sm" data-k="0">Chưa nhớ</button><button type="button" class="btn btn--primary btn--sm" data-k="1">Nhớ rồi</button></div>';
      const c = $('[data-flip]', box), ans = $('.nb__ans', box);
      c.onclick = () => { $('.nb__back', box).hidden = false; $('.nb__tap', box).hidden = true; ans.hidden = false; try { window.dispatchEvent(new CustomEvent('eduverse-say', { detail: x.say })); } catch (z) { /* bỏ qua */ } };
      ans.onclick = (ev) => { const b = ev.target.closest('[data-k]'); if (!b) return; const good = b.getAttribute('data-k') === '1'; if (good) ok++; if (x.key && window.SRS) { try { window.SRS.grade(x.key, good); } catch (z) { /* bỏ qua */ } } i++; card(); };
    };
    card();
  }
  window.Notebook = { render: render, has: has, toggle: toggle, starBtn: starBtn, aiBlock: aiBlock };
})();

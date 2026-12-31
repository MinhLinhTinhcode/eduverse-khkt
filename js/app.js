/* ==========================================================================
   SÁCH GIÁO KHOA SONG NGỮ TƯƠNG TÁC — logic chính
   --------------------------------------------------------------------------
   Các phần trong file này:
     1. Tiện ích & lưu cài đặt
     2. Định dạng văn bản song ngữ + đánh dấu từ vựng
     3. Hiển thị từng loại khối trong trang sách
     4. Trình đọc (2 trang mở, lật trang, thanh công cụ)
     5. Popup từ vựng
     6. Phát âm (Web Speech API)
     7. Tiện ích tương tác: thử nghiệm bit, câu hỏi luyện tập
     8. Màn hình chọn lớp, danh sách bài
     9. Điều hướng (router theo #hash) và sự kiện chung
   ========================================================================== */
(function () {
  'use strict';

  const D = window.TEXTBOOK;
  const ICON = window.ICONS;
  const ART = D.art;
  const GLOSS = D.glossary;

  /* ======================================================================
     1. TIỆN ÍCH & LƯU CÀI ĐẶT
     ====================================================================== */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const $app = $('#app');

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* localStorage có thể bị chặn (chế độ riêng tư…) nên luôn bọc try/catch. */
  const store = {
    get(key, fallback) {
      try {
        const v = window.localStorage.getItem('sgk.' + key);
        return v === null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { window.localStorage.setItem('sgk.' + key, JSON.stringify(value)); } catch (e) { /* bỏ qua */ }
    }
  };

  const SCALES = [0.9, 1, 1.1, 1.2, 1.3];
  const state = {
    showEn: store.get('showEn', true),
    scale: SCALES.indexOf(store.get('scale', 1)) >= 0 ? store.get('scale', 1) : 1,
    accent: store.get('accent', 'en-GB') === 'en-US' ? 'en-US' : 'en-GB',
    hintSeen: store.get('hintSeen', false),
    quiz: {},        // đáp án đã chọn trong phiên (mất khi tải lại trang)
    reader: null     // thông tin bài đang đọc
  };

  let toastTimer = null;
  function toast(message) {
    const box = $('#toast');
    if (!box) return;
    box.textContent = message;
    box.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => box.classList.remove('is-show'), 3600);
  }

  /* ======================================================================
     2. ĐỊNH DẠNG VĂN BẢN SONG NGỮ
     ====================================================================== */
  const bold = (s) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[\[(.+?)\]\]/g, '<kbd class="key">$1</kbd>');
  const VOCAB_MARK = /\{([^{}|]+?)(?:\|([^{}]+?))?\}/g;
  /* Bỏ dấu đánh dấu ({từ|khoá}, **đậm**…) để dùng làm chữ thường (mục lục, tiêu đề). */
  const plain = (s) => String(s == null ? '' : s).replace(/\{([^{}|]+)(?:\|[^{}]+)?\}/g, '$1').replace(/\*\*|\*|\[\[|\]\]/g, '').replace(/\\\$/g, '$');
  const keyOf = (shown, key) => (key || shown).trim().toLowerCase().replace(/\s+/g, '-');

  /* ---- Công thức toán: viết trong $...$ theo cú pháp LaTeX rút gọn ----------
     Hỗ trợ: \frac{a}{b}, x_0, x^2, \begin{cases} ... \\ ... \end{cases},
     \mathbb{R}, \neq, \in, \cdot, \Delta, \le, \ge, \to, \text{...}.
     Các đoạn $...$ được tách ra trước, nên dấu { } của LaTeX không bị nhầm
     với dấu {từ|khoá} của từ vựng. */
  const SYMBOLS = { cdot: '·', neq: '≠', ne: '≠', in: '∈', Delta: 'Δ', le: '≤', leq: '≤', ge: '≥', geq: '≥', to: '→', rightarrow: '→', Rightarrow: '⇒', times: '×', approx: '≈', pm: '±', parallel: '∥', perp: '⊥', quad: ' ', ',': ' ', ';': ' ', ' ': ' ', '%': '%' };
  const BB = { R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ' };
  /* Thiếu một kí hiệu ở đây thì công thức mất chữ đó mà không báo lỗi (trước đây Ω, ρ, 𝒫, η, ε bị mất). */
  const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', pi: 'π', rho: 'ρ', theta: 'θ', eta: 'η', varepsilon: 'ε', lambda: 'λ', varphi: 'φ' };
  const UPRIGHT = { Omega: 'Ω', dots: '…', ldots: '…', sum: '∑', infty: '∞', circ: '°' };
  function tex(src) {
    const cases = (body) =>
      '<span class="sys"><span class="sys__brace" aria-hidden="true"></span><span class="sys__rows">' +
      body.split('\\\\').map((r) => '<span class="sys__row">' + tex(r) + '</span>').join('') + '</span></span>';
    let i = 0;
    let prev = '';
    const s = String(src);
    const group = () => {
      if (s[i] !== '{') return s[i++] || '';
      let d = 0, j = i;
      do { if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; } while (d > 0 && j < s.length);
      const inner = s.slice(i + 1, j - 1);
      i = j;
      return inner;
    };
    let out = '';
    while (i < s.length) {
      const c = s[i];
      if (c === '\\') {
        const m = /^\\([A-Za-z]+|.)/.exec(s.slice(i));
        const name = m[1];
        i += m[0].length;
        if (name === 'frac' || name === 'tfrac') { const a = group(); const b = group(); out += '<span class="frac"><span class="frac__n">' + tex(a) + '</span><span class="frac__d">' + tex(b) + '</span></span>'; }
        else if (name === 'begin') {
          const env = group();
          const end = '\\end{' + env + '}';
          const k = s.indexOf(end, i);
          const body = s.slice(i, k < 0 ? s.length : k);
          i = k < 0 ? s.length : k + end.length;
          out += env === 'cases' ? cases(body) : esc(body);
        }
        else if (name === 'sqrt') {
          let idx = '';
          if (s[i] === '[') { const k = s.indexOf(']', i); idx = s.slice(i + 1, k < 0 ? s.length : k); i = k < 0 ? s.length : k + 1; }
          const g = group();
          out += '<span class="sqrt' + (idx ? ' sqrt--n' : '') + '">' + (idx ? '<sup class="sqrt__i">' + esc(idx) + '</sup>' : '') + '<span class="sqrt__s">√</span><span class="sqrt__r">' + tex(g) + '</span></span>';
        }
        else if (GREEK[name]) out += '<i>' + GREEK[name] + '</i>';
        else if (UPRIGHT[name]) out += '<span class="rm">' + UPRIGHT[name] + '</span>';
        else if (name === 'mathcal') { const g = group(); out += '<span class="rm">' + (g === 'P' ? '𝒫' : esc(g)) + '</span>'; }
        else if (name === 'mathrm') out += '<span class="rm">' + esc(group()) + '</span>';
        else if (name === 'bar') out += '<span style="text-decoration:overline">' + tex(group()) + '</span>';
        else if (name === 'triangle') out += '<span class="rm">△</span>';
        else if (name === 'sin' || name === 'cos' || name === 'tan' || name === 'cot' || name === 'arcsin') out += '<span class="fn">' + name + '</span>';
        else if (name === 'text') out += '<span class="rm">' + esc(group()) + '</span>';
        else if (name === 'mathbb') { const g = group(); out += '<span class="bb">' + (BB[g] || esc(g)) + '</span>'; }
        else if (name === 'left' || name === 'right') { /* bỏ qua, giữ nguyên dấu ngoặc theo sau */ }
        else if (SYMBOLS[name] !== undefined) { const sp = '\u2003\u2009\u2005 '.indexOf(SYMBOLS[name]) >= 0 || name === '%'; out += '<span class="' + (sp ? 'sp' : 'op') + '">' + SYMBOLS[name] + '</span>'; prev = sp ? prev : ''; continue; }
        else if (window.console) console.warn('[Công thức] Chưa hỗ trợ \\' + name);
        prev = 'x';
      } else if (c === '_' || c === '^') {
        i++;
        const g = group();
        out += (c === '_' ? '<sub>' : '<sup>') + tex(g) + (c === '_' ? '</sub>' : '</sup>');
        prev = 'x';
      } else if (c === '{') { out += tex(group()); prev = 'x'; }
      else if (/[A-Za-z]/.test(c)) { out += '<i>' + c + '</i>'; i++; prev = 'x'; }
      else if (c === ' ') { i++; }
      else if (c === '-' || c === '+' || c === '=' || c === '<' || c === '>') {
        const unary = prev === '' || prev === '(' || prev === '[' || prev === ';' || prev === ',' || prev === 'o';
        const sym = c === '-' ? '−' : esc(c);
        out += unary && (c === '-' || c === '+') ? sym : '<span class="op">' + sym + '</span>';
        prev = 'o'; i++;
      }
      else { out += esc(c); prev = c; i++; }
    }
    return out;
  }
  const MATH = /\$([^$]+)\$/g;
  function withMath(s, fn) {
    const saved = [];
    /* \$ = dấu đô la thật (địa chỉ tuyệt đối trong bảng tính, ví dụ \$B\$3), không mở công thức. */
    const t = String(s).replace(/\\\$/g, '\u0003').replace(MATH, (m, x) => { saved.push(x); return '\u0001' + (saved.length - 1) + '\u0002'; });
    return fn(t).replace(/\u0001(\d+)\u0002/g, (m, n) => '<span class="m">' + tex(saved[n]) + '</span>').replace(/\u0003/g, '$');
  }

  /* Văn bản tiếng Việt: in đậm / nghiêng + công thức. */
  const vi = (s) => withMath(s, bold);

  /* Văn bản tiếng Anh: như trên + biến {từ|khoá} thành từ gạch chân bấm được. */
  const en = (s) =>
    withMath(s, (t) => bold(t).replace(VOCAB_MARK, (m, shown, key) => {
      const k = keyOf(shown, key);
      if (!GLOSS[k]) {
        if (window.console) console.warn('[Sách song ngữ] Chưa có từ "' + k + '" trong glossary.js');
        return shown;
      }
      return vocabSpan(k, shown);
    }));

  function vocabSpan(key, shown) {
    return '<span class="vocab" role="button" tabindex="0" aria-haspopup="dialog" aria-expanded="false" data-key="' +
      esc(key) + '">' + shown + '</span>';
  }

  /* Cặp "Việt ở trên – Anh ở dưới". */
  const pair = (v, e, cls) =>
    '<div class="bi' + (cls ? ' ' + cls : '') + '"><p class="vi">' + vi(v) + '</p><p class="en" lang="en">' + en(e) + '</p></div>';
  /* Tiêu đề viết HOA: giữ nguyên chữ thường cho công thức dạng y = ax² (a ≠ 0) */
  const nc = (h) => h.replace(/(\b[xy]\s*=\s*\S+(?:\s*\([^)]*\))?)/g, '<span class="nc">$1</span>');
  const spans = (v, e) => '<span class="vi">' + vi(v) + '</span><span class="en" lang="en">' + en(e) + '</span>';
  const tag = (icon, t) =>
    '<h3 class="box__tag">' + ICON[icon] + '<span class="vi">' + esc(t.vi) + '</span><span class="en" lang="en">' + esc(t.en) + '</span></h3>';
  const art = (name) => (ART[name] ? ART[name]() : '');
  const mas = (k) => '<span class="mascot mascot--' + k + '" aria-hidden="true">' + ((window.MASCOTS || {})[k] || '') + '</span>';
  const figCap = (no, v, e) =>
    '<figcaption><span class="vi">' + (no ? 'Hình ' + esc(no) + '. ' : '') + vi(v) + '</span><span class="en" lang="en">' + (no ? 'Figure ' + esc(no) + '. ' : '') + en(e) + '</span></figcaption>';

  /* ======================================================================
     3. HIỂN THỊ TỪNG LOẠI KHỐI TRONG TRANG SÁCH
     ====================================================================== */
  const R = {
    p: (b) => {
      const body = pair(b.vi, b.en, b.indent ? 'bi--indent' : '');
      return b.badge ? '<div class="withbadge">' + mas(b.badge) + body + '</div>' : body;
    },

    /* Dải tiêu đề: tên chủ đề (xanh dương) + dải sọc xanh lá có nhãn "BÀI n" */
    banner: (b, ctx) => {
      const L = ctx.lesson;
      return '<header class="banner">' +
        '<div class="banner__topic"><span class="banner__lab vi">' + esc(L.topic.label || 'Chủ đề') + '</span>' +
        '<div class="banner__band"><p class="banner__row"><b class="banner__no">' + esc(L.topic.number) + '.</b>' +
        '<span class="banner__tt vi">' + nc(esc(L.topic.vi)) + '</span></p>' +
        '<p class="banner__sub en" lang="en">' + esc(L.topic.labelEn || 'Topic') + ' ' + esc(L.topic.number) + '. ' + esc(L.topic.en) + '</p></div></div>' +
        '<div class="banner__lesson"><div class="banner__ribbon" role="img" aria-label="Bài ' + esc(L.number) + '"><span aria-hidden="true">Bài</span><b aria-hidden="true">' + esc(L.number) + '</b></div>' +
        '<div class="banner__text"><h1 class="banner__title vi">' + nc(esc(L.title.vi)) + '</h1><p class="banner__en en" lang="en">' + esc(L.title.en) + '</p></div></div></header>';
    },

    /* Hộp mục tiêu màu hồng */
    goals: (b) =>
      '<section class="goals"><p class="goals__lead">' + spans(b.lead.vi, b.lead.en) + '</p><ul class="goals__list">' +
      b.items.map((it) => '<li class="bi"><span class="vi">' + vi(it.vi) + '</span><span class="en" lang="en">' + en(it.en) + '</span></li>').join('') + '</ul></section>',

    /* Hội thoại An – Khoa */
    talk: (b) =>
      '<section class="talk">' + mas('fire') + '<ul class="talk__list">' + b.lines.map((l) =>
        '<li><b class="talk__who">' + esc(l.who) + ':</b>' + pair(l.vi, l.en) + '</li>').join('') + '</ul></section>',

    h2: (b) =>
      '<h2 class="sec"><span class="sec__n" aria-hidden="true">' + esc(b.n) + '.</span>' +
      '<span class="sec__t"><span class="sr-only">Mục ' + esc(b.n) + '. </span>' + nc(spans(b.vi, b.en)) + '</span></h2>',

    h3: (b) => '<h3 class="sub">' + spans(b.vi, b.en) + '</h3>',

    /* Tiêu đề lớn có linh vật: Luyện tập, Vận dụng… */
    head: (b) =>
      '<h2 class="hd hd--' + b.kind + '">' + mas({ practice: 'pad', apply: 'monitor' }[b.kind] || 'fire') + '<span class="hd__t">' + spans(b.vi, b.en) + '</span></h2>',

    fig: (b) =>
      '<figure class="fig' + (b.wide ? ' fig--wide' : '') + '"><div class="fig__art">' + art(b.art) + '</div>' + figCap(b.no, b.vi, b.en) + '</figure>',

    sim: (b) => (window.Interactive ? window.Interactive.placeholder(b) : ''),
    figs: (b) => '<div class="figs">' + b.items.map((f) => R.fig(f)).join('') + '</div>',

    /* Hoạt động: khung viền xanh, nhãn "Hoạt động n" bên trái, hình minh hoạ bên phải */
    activity: (b) => {
      const items = b.items ? '<ol class="olist olist--' + (b.style || 'num') + '">' +
        b.items.map((it) => '<li>' + pair(it.vi, it.en) + '</li>').join('') + '</ol>' : '';
      const fig = b.art ? '<figure class="act__fig"><div class="fig__art">' + art(b.art) + '</div>' + figCap(b.figNo, b.figVi, b.figEn) + '</figure>' : '';
      return '<section class="act"><h3 class="act__head"><span class="act__tab"><span class="vi">Hoạt động ' + esc(b.no) + '</span><span class="en" lang="en">Activity ' + esc(b.no) + '</span></span>' +
        '<span class="act__title">' + spans(b.title.vi, b.title.en) + '</span></h3>' +
        '<div class="act__body' + (b.art ? ' act__body--fig' : '') + '"><div class="act__text">' + pair(b.vi, b.en) + items + '</div>' + fig + '</div></section>';
    },

    /* Thẻ mở mô hình 3D (trang riêng trong mo-phong/, chỉ tải khi học sinh bấm mở) */
    mohinh: (b) => {
      const k0 = b.sgk && window.SGK && window.SGK.bai(b.sgk), k = k0 && { trang: b.trang || k0.trang, url: window.SGK.url(k0.sach, b.trang || k0.trang) };   // nút mở đúng trang SGK, địa chỉ lấy từ js/data/sgk-links.js
      return '<a class="mh3d" href="' + esc(b.href) + '"' + (b.newTab ? ' target="_blank" rel="noopener"' : '') + '><span class="mh3d__b" aria-hidden="true">3D</span><span class="mh3d__t"><b>' + esc(b.vi) + '</b><span lang="en">' + esc(b.en) + '</span><small>' + esc(b.note || (b.newTab ? 'Mở ở thẻ mới' : 'Mở trang mô hình')) + '</small></span></a>' + (k ? '<p class="gd-sgk"><a class="gd-btn gd-btn--sea" target="_blank" rel="noopener noreferrer" href="' + k.url + '">Mở SGK trang ' + k.trang + '</a></p>' : '');
    },

    /* Gom nhiều khối vào bố cục 2 cột như trang sách giấy */
    cols: (b, ctx) => '<div class="cols">' + b.blocks.map((x) => (R[x.t] ? R[x.t](x, ctx) : '')).join('') + '</div>',

    list: (b) =>
      '<ul class="bul">' + b.items.map((it) =>
        '<li class="bi"><span class="vi">' + vi(it.vi) + '</span><span class="en" lang="en">' + en(it.en) + '</span></li>').join('') + '</ul>',

    olist: (b) =>
      '<ol class="olist olist--' + (b.style || 'num') + '">' + b.items.map((it) => '<li>' + pair(it.vi, it.en) + '</li>').join('') + '</ol>',

    /* Khối mã nguồn / mã giả: hiển thị nguyên văn, không xử lí đánh dấu. */
    code: (b) =>
      '<figure class="codeblk"><figcaption class="codeblk__lang">' + esc(b.lang || 'Mã') + '</figcaption>' +
      '<pre class="codeblk__pre" tabindex="0"><code>' + esc(b.text) + '</code></pre>' +
      (b.cap ? '<p class="codeblk__cap">' + spans(b.cap.vi, b.cap.en) + '</p>' : '') + '</figure>',

    /* Khối lệnh Scratch. rows: [loại, độ lùi, tên khối tiếng Việt, tên khối tiếng Anh] */
    scratch: (b) =>
      '<figure class="scr"><ol class="scr__l">' + b.rows.map((r) => '<li class="scr__k scr__k--' + r[0] + '" style="margin-left:' + r[1] * 22 + 'px"><b>' + esc(r[2]) + '</b><span class="en" lang="en">' + esc(r[3]) + '</span></li>').join('') + '</ol>' +
      (b.cap ? '<figcaption>' + spans(b.cap.vi, b.cap.en) + '</figcaption>' : '') + '</figure>',

    /* Hộp hồng có bóng đèn: ghi nhớ */
    tip: (b) =>
      '<aside class="tip' + (b.items.length === 1 ? ' tip--one' : '') + '">' + mas('bulb') + '<ul class="tip__list">' +
      b.items.map((it) => '<li>' + pair(it.vi, it.en) + '</li>').join('') + '</ul></aside>',

    /* Hộp xanh nhạt có dấu hỏi: câu hỏi cho em */
    ask: (b) =>
      '<section class="qbox">' + mas('ask') + '<div class="qbox__body">' + (b.lead ? '<p class="qbox__lead">' + spans(b.lead.vi, b.lead.en) + '</p>' : '') +
      '<ol class="olist olist--' + (b.style || 'num') + '">' + b.items.map((it) => '<li>' + pair(it.vi, it.en) + '</li>').join('') + '</ol></div></section>',

    /* ---- Khối dành cho môn Toán ------------------------------------------ */

    /* Công thức hiển thị riêng một dòng; label là số hiệu như (1), (*). */
    math: (b) =>
      '<div class="mathblk"><span class="mathblk__f">' + '<span class="m">' + tex(b.tex) + '</span></span>' +
      (b.label ? '<span class="mathblk__no">' + esc(b.label) + '</span>' : '') + '</div>',

    /* Khung kiến thức trọng tâm (nền vàng, vạch xanh bên trái). */
    key: (b, ctx) =>
      '<section class="keybox">' + (b.title ? '<h4 class="keybox__t">' + spans(b.title.vi, b.title.en) + '</h4>' : '') +
      b.blocks.map((x) => R[x.t](x, ctx)).join('') + '</section>',

    /* Các bước giải: mỗi bước có nhãn "Bước n." */
    steps: (b) =>
      '<ol class="steps">' + b.items.map((it) =>
        '<li><div class="bi"><p class="vi">' + vi('*' + it.label.vi + '.* ' + it.vi) + '</p><p class="en" lang="en">' + en('*' + it.label.en + '.* ' + it.en) + '</p></div>' +
        (it.math ? R.math({ tex: it.math }) : '') + '</li>').join('') + '</ol>',

    /* Bảng giá trị. rows: mảng các hàng; cột đầu là tiêu đề hàng. math:true → ô là công thức. */
    table: (b) =>
      '<div class="tblwrap"><table class="vtbl' + (b.cls ? ' ' + b.cls : '') + '"><tbody>' + b.rows.map((r, ri) =>
        '<tr>' + r.map((c, i) => {
          const cell = c && typeof c === 'object'
            ? '<span class="vi">' + vi(c.vi) + '</span><span class="en" lang="en">' + en(c.en) + '</span>'
            : b.math ? '<span class="m">' + tex(c) + '</span>' : vi(c);
          return (i === 0 || (b.head && ri === 0)) ? '<th scope="' + (b.head && ri === 0 ? 'col' : 'row') + '">' + cell + '</th>' : '<td' + (c === '?' ? ' class="q0"' : '') + '>' + cell + '</td>';
        }).join('') + '</tr>').join('') + '</tbody></table></div>',

    /* Ví dụ / Luyện tập / Vận dụng / Thực hành: nhãn màu + đề bài + lời giải. */
    ex: (b, ctx) => {
      const L = {
        example: { vi: 'Ví dụ', en: 'Example' },
        practice: { vi: 'Luyện tập', en: 'Practice' },
        apply: { vi: 'Vận dụng', en: 'Apply' },
        hands: { vi: 'Thực hành', en: 'Hands-on' }
      }[b.kind || 'example'];
      const num = b.no ? ' ' + b.no : '';
      return '<section class="ex ex--' + (b.kind || 'example') + '"><h4 class="ex__tab"><span class="vi">' + L.vi + num + '</span><span class="en" lang="en">' + L.en + num + '</span></h4>' +
        '<div class="ex__body">' + b.body.map((x) => R[x.t](x, ctx)).join('') +
        (b.solution ? '<div class="ex__sol"><p class="ex__solt"><span class="vi">Giải</span><span class="en" lang="en">Solution</span></p>' + b.solution.map((x) => R[x.t](x, ctx)).join('') + '</div>' : '') +
        '</div></section>';
    },

    /* Thử nghiệm: 8 bit ↔ số thập phân ↔ kí tự ASCII */
    bits: (b) => {
      const buttons = [128, 64, 32, 16, 8, 4, 2, 1].map((w, i) =>
        '<button type="button" class="bit" data-i="' + i + '" aria-pressed="false" aria-label="Bit giá trị ' + w + '">' +
        '<span class="bit__w">' + w + '</span><span class="bit__v">0</span></button>').join('');
      return '<section class="box box--lab" data-widget="bits">' + tag('flask', b.title) + pair(b.vi, b.en) +
        '<div class="bits" role="group" aria-label="Tám bit, bấm để đổi 0 và 1">' + buttons + '</div>' +
        '<div class="lab-out">' +
        '<div class="lab-out__cell"><span class="lab-out__k">' + spans('Dãy bit', 'Bits') + '</span><output class="lab-out__v js-bin">0100 0001</output></div>' +
        '<div class="lab-out__cell"><span class="lab-out__k">' + spans('Số thập phân', 'Decimal') + '</span><output class="lab-out__v js-dec">65</output></div>' +
        '<div class="lab-out__cell"><span class="lab-out__k">' + spans('Kí tự', 'Character') + '</span><output class="lab-out__v lab-out__v--chr js-chr">A</output></div>' +
        '</div>' +
        '<label class="lab-in"><span class="lab-in__k"><span class="vi">Gõ một kí tự:</span><span class="en" lang="en">Type a character:</span></span>' +
        '<input class="js-in" type="text" maxlength="1" value="A" autocomplete="off" spellcheck="false" aria-label="Gõ một kí tự để xem dãy bit của nó"></label>' +
        '<p class="lab-msg js-msg" aria-live="polite"></p></section>';
    },

    quiz: (b) => {
      /* Đáp án ngắn thì xếp 2 cột cho gọn trang; đáp án dài giữ 1 cột để không bị ngắt dòng khó đọc. */
      const plain = (s) => String(s).replace(/\{([^{}|]+)(?:\|[^{}]+)?\}/g, '$1');
      const items = b.items.map((q, qi) => {
        const compact = q.options.every((o) => plain(o.vi).length <= 16 && plain(o.en).length <= 18);
        const opts = q.options.map((o, oi) =>
          '<button type="button" class="opt" data-i="' + oi + '"><span class="opt__k" aria-hidden="true">' + 'ABCD'.charAt(oi) + '</span>' +
          '<span class="opt__body">' + spans(o.vi, o.en) + '</span><span class="opt__mark" aria-hidden="true"></span></button>').join('');
        return '<li class="q" data-id="' + esc(q.id) + '" data-answer="' + q.answer + '">' +
          '<div class="q__text bi"><p class="vi"><b class="q__no">Câu ' + (qi + 1) + '.</b> ' + vi(q.vi) + '</p>' +
          '<p class="en" lang="en"><b class="q__no">Question ' + (qi + 1) + '.</b> ' + en(q.en) + '</p></div>' +
          '<div class="q__opts' + (compact ? ' q__opts--2' : '') + '" role="group" aria-label="Đáp án của câu ' + (qi + 1) + '">' + opts + '</div>' +
          '<div class="q__why" hidden><p class="q__verdict" aria-live="polite"></p>' + pair(q.whyVi, q.whyEn) + '</div></li>';
      }).join('');
      return '<section class="box box--practice" data-widget="quiz">' + tag('check', b.title) +
        '<ol class="quiz">' + items + '</ol>' +
        '<div class="quiz__foot"><p class="quiz__score" aria-live="polite"></p>' +
        '<button type="button" class="btn btn--ghost btn--sm quiz__reset" hidden>' + ICON.refresh + '<span>Làm lại</span></button></div></section>';
    },

    summary: (b) =>
      '<section class="box box--sum">' + tag('list', b.title) + '<ul class="bul bul--tick">' +
      b.items.map((it) => '<li class="bi"><span class="vi">' + vi(it.vi) + '</span><span class="en" lang="en">' + en(it.en) + '</span></li>').join('') +
      '</ul></section>',

    /* Bảng từ vựng của bài: từ, phiên âm, nghĩa, nút loa */
    vocab: (b) => {
      const rows = b.keys.filter((k) => GLOSS[k]).map((k) => {
        const e = GLOSS[k];
        return '<li class="vrow">' +
          '<button type="button" class="say say--sm" data-say="' + esc(e.say || e.word) + '" aria-label="Nghe phát âm từ ' + esc(e.word) + '">' + ICON.speaker + '</button>' +
          '<span class="vrow__w" lang="en">' + vocabSpan(k, esc(e.word)) + '</span>' +
          '<span class="vrow__ipa ipa">' + esc(e.ipa) + '</span>' +
          '<span class="vrow__vi">' + esc(e.vi) + '</span></li>';
      }).join('');
      return '<section class="box box--vocab">' + tag('book', b.title) +
        '<p class="box__hint">' + esc(b.hint || '') + '</p><ul class="vlist">' + rows + '</ul></section>';
    }
  };

  /* ======================================================================
     4. TRÌNH ĐỌC: 2 TRANG MỞ
     ====================================================================== */

  /* Gom các trang thành từng cặp: trang chẵn bên trái, trang lẻ bên phải. */
  /* Mỗi lần hiện một trang cho ngắn, dễ theo dõi (trước đây ghép hai trang). */
  function buildSpreads(content) {
    return content.pages.map((p) => ({ left: null, right: p }));
  }

  function spreadIndexFor(spreads, pageNumber) {
    const i = spreads.findIndex((s) => (s.left && s.left.number === pageNumber) || (s.right && s.right.number === pageNumber));
    return i < 0 ? 0 : i;
  }

  function pageHTML(page, side, ctx) {
    if (!page) return '';
    const body = page.blocks.map((b) => (R[b.t] ? R[b.t](b, ctx) : '')).join('');
    return '<article class="page page--' + side + '" aria-label="Trang ' + page.number + '">' +
      '<div class="page__body">' + body + '</div>' +
      '<footer class="page__foot"><span class="pageno">' + page.number + '</span></footer></article>';
  }

  function openReader(grade, meta, pageParam) {
    const content = D.lessons[meta.content];
    const path = grade.slug + '/' + meta.slug;
    const spreads = buildSpreads(content);
    const saved = pageParam ? null : store.get('pos.' + path, null);
    const idx = pageParam ? spreadIndexFor(spreads, Number(pageParam)) : (saved ? spreadIndexFor(spreads, Number(saved)) : 0);

    /* Đang đọc đúng bài này rồi (bấm mục lục trong trang): chỉ cần lật trang. */
    if (state.reader && state.reader.path === path && document.body.classList.contains('is-reader')) {
      showSpread(idx, idx > state.reader.idx ? 1 : -1);
      return;
    }
    setView('reader', 'Bài ' + content.number + '. ' + content.title.vi + ' | ' + content.book);
    state.reader = { grade: grade, meta: meta, content: content, path: path, spreads: spreads, idx: idx, ctx: { lesson: content, path: path } };
    mountReader();
    showSpread(idx, 0, true);
    try { window.localStorage.setItem('eduverse.last', JSON.stringify({ g: grade.slug, l: meta.slug })); } catch (e) { /* bỏ qua */ }
  }

  /* ----- Mục lục tự động: sinh từ các tiêu đề trong dữ liệu của bài ----- */
  const HEAD_NAME = { practice: ['Luyện tập', 'Practice'], apply: ['Vận dụng', 'Apply'], extra: ['Mở rộng', 'Extension'] };
  function tocItems(content) {
    const out = [];
    content.pages.forEach((p) => p.blocks.forEach((b) => {
      const t = (x) => (x && typeof x === 'object' ? x : {});
      if (b.t === 'h2') out.push({ lv: 1, page: p.number, vi: (b.n ? b.n + '. ' : '') + plain(b.vi), en: plain(b.en) });
      else if (b.t === 'head') { const d = HEAD_NAME[b.kind] || ['', '']; out.push({ lv: 1, page: p.number, vi: plain(b.vi || d[0]), en: plain(b.en || d[1]) }); }
      else if (b.t === 'activity') out.push({ lv: 2, page: p.number, vi: 'Hoạt động ' + b.no + (t(b.title).vi ? ': ' + plain(t(b.title).vi) : ''), en: plain(t(b.title).en) });
      else if (b.t === 'quiz' || b.t === 'summary' || b.t === 'vocab') out.push({ lv: 2, page: p.number, vi: plain(t(b.title).vi || ({ quiz: 'Câu hỏi tự kiểm tra', summary: 'Tóm tắt', vocab: 'Từ vựng' })[b.t]), en: plain(t(b.title).en) });
    }));
    return out;
  }
  function tocHTML(content) {
    const items = tocItems(content);
    const math = (x) => (x.indexOf('$') >= 0 ? vi(x) : esc(x));
    return '<nav class="toc" id="toc" aria-label="Mục lục của bài" hidden><p class="toc__h">Mục lục<small class="en" lang="en"> Contents</small></p><ol class="toc__list">' +
      items.map((it) => '<li class="toc__i toc__i--' + it.lv + '"><a href="#" data-toc-page="' + it.page + '"><span class="toc__t"><span class="vi">' + math(it.vi) + '</span>' +
        (it.en ? '<span class="en" lang="en">' + math(it.en) + '</span>' : '') + '</span><span class="toc__p">tr. ' + it.page + '</span></a></li>').join('') + '</ol></nav>';
  }
  function setToc(open) {
    const box = $('#toc'), btn = $('#toc-btn');
    if (!box || !btn) return;
    box.hidden = !open; btn.setAttribute('aria-expanded', String(open));
    if (open) {
      const bar = $('.gd-lbar');
      if (bar) {
        const sticky = window.getComputedStyle(bar).position === 'sticky';
        if (sticky) { progScrollUntil = Date.now() + 600; setBarHidden(false); }
        box.style.top = (sticky ? bar.offsetHeight : Math.max(0, bar.getBoundingClientRect().bottom)) + 6 + 'px';
      }
    }
    if (open) { const a = $('a', box); if (a) a.focus(); }
  }
  function gotoPage(n) {
    const r = state.reader; if (!r) return;
    const to = spreadIndexFor(r.spreads, n);
    showSpread(to, to > r.idx ? 1 : to < r.idx ? -1 : 0);
  }

  /* Nút mở đúng trang đầu của bài trong SGK gốc, ở thẻ mới */
  const sgkHTML = (id) => { const b = window.SGK && window.SGK.bai(id); return b ? '<p class="gd-sgk"><a class="gd-btn gd-btn--sea" target="_blank" rel="noopener noreferrer" href="' + b.url + '">Mở SGK trang ' + b.trang + '</a><span>' + b.sach.ten + ', mở ở thẻ mới</span></p>' : ''; };
  /* App đánh số trang khác SGK (Toán 8, Tin học 9 Bài 14–17): ghi "Phần" để học sinh không nhầm với số trang sách */
  const lechSgk = (L, id) => { const b = window.SGK && window.SGK.bai(id); return !!b && b.trang !== L.pages[0].number; };

  function mountReader() {
    const r = state.reader;
    const L = r.content;
    const options = r.spreads.map((s, i) => '<option value="' + i + '">' + (lechSgk(L, r.meta.content) ? 'Phần ' + (i + 1) : s.right.number) + '</option>').join('');
    const tools = '<div class="gd-ltools">' +
      '<button type="button" class="gd-tool" id="toggle-en" role="switch" aria-checked="' + state.showEn + '" title="Ẩn hoặc hiện phần tiếng Anh (phím E)"><i aria-hidden="true"></i><span class="switch__label">Tiếng Anh</span></button>' +
      '<button type="button" class="gd-tool" id="toc-btn" aria-expanded="false" aria-controls="toc">' + ICON.list + '<span>Mục lục</span></button>' +
      '<details class="more gd-more-d" id="more"><summary class="gd-tool" aria-label="Cỡ chữ, giọng đọc, chuyển trang">Aa</summary><div class="more__pop">' +
      '<button type="button" class="gd-btn gd-only-m" data-toc-open>' + ICON.list + '<span>Mục lục của bài</span></button>' +
      '<p class="more__row"><span>Cỡ chữ</span><span class="seg" role="group" aria-label="Cỡ chữ"><button type="button" data-scale="-1" aria-label="Giảm cỡ chữ">A−</button><button type="button" data-scale="1" aria-label="Tăng cỡ chữ">A+</button></span></p>' +
      '<p class="more__row"><span>Giọng đọc</span><span class="seg seg--voice" role="group" aria-label="Giọng đọc tiếng Anh"><button type="button" data-accent="en-GB" aria-pressed="' + (state.accent === 'en-GB') + '">Anh</button><button type="button" data-accent="en-US" aria-pressed="' + (state.accent === 'en-US') + '">Mỹ</button></span></p>' +
      '<p class="more__row"><label for="jump">Đến trang</label><select id="jump">' + options + '</select></p>' +
      '<button type="button" class="btn btn--ghost btn--sm more__help" data-open-help>' + ICON.help + '<span>Cách dùng</span></button></div></details></div>';

    $app.innerHTML = window.Gd.lessonHead(r.grade, r.meta, 'noi-dung', tools) + tocHTML(L) +
      '<main id="main" class="gd-read">' +
      (state.hintSeen ? '' : '<p class="gd-tip" role="note"><span>Bấm vào <b class="hint__demo">từ gạch chân</b> để xem nghĩa và nghe cách đọc.</span><button type="button" data-hint-ok>Đã hiểu</button></p>') +
      (window.KemSach && window.KemSach.has(r.meta.content) ? '<p class="ks-cu"><b>Tóm tắt trong app, bản nháp chờ giáo viên duyệt.</b> <a href="#/' + r.grade.slug + '/' + r.meta.slug + '">Về trang bài học</a></p>' : '') +
      sgkHTML(r.meta.content) + '<div class="book" id="book"></div>' +
      '<nav class="gd-flip" aria-label="Chuyển trang">' +
      '<button type="button" class="gd-btn" id="flip-prev" aria-label="Trang trước">' + ICON.left + '<span>Trang trước</span></button>' +
      '<button type="button" class="gd-flip__m" id="flip-toc" title="Mở mục lục" aria-controls="toc"><span id="flip-info" aria-live="polite"></span><span class="gd-bar" aria-hidden="true"><i id="flip-prog"></i></span></button>' +
      '<button type="button" class="gd-btn gd-btn--sea" id="flip-next" aria-label="Trang sau"><span>Trang sau</span>' + ICON.right + '</button></nav></main>';
    applyEn();
  }

  /* Hiện một cặp trang. dir: 1 = lật tới, -1 = lật lùi, 0 = không hiệu ứng */
  function showSpread(idx, dir, first) {
    const r = state.reader;
    if (!r) return;
    idx = Math.max(0, Math.min(r.spreads.length - 1, idx));
    closeVocab();
    Speech.stop();
    r.idx = idx;

    const s = r.spreads[idx];
    const book = $('#book');
    book.innerHTML = '<div class="spread' + (dir > 0 ? ' turn-next' : dir < 0 ? ' turn-prev' : '') + '">' +
      pageHTML(s.left, 'left', r.ctx) + pageHTML(s.right, 'right', r.ctx) + '</div>';
    if (lechSgk(r.content, r.meta.content)) book.querySelectorAll('.pageno').forEach((e) => { e.textContent = 'Phần ' + (idx + 1); });
    window.Gd.foldSims(book);
    initWidgets(book);

    const a = s.left ? s.left.number : s.right.number;
    const b = s.right ? s.right.number : a;
    $('#flip-info').textContent = lechSgk(r.content, r.meta.content) ? 'Phần ' + (idx + 1) + ' / ' + r.spreads.length : 'Trang ' + (a === b ? a : a + '–' + b) + ' / ' + r.content.pages[r.content.pages.length - 1].number;
    $('#flip-prev').disabled = idx === 0;
    const atEnd = idx === r.spreads.length - 1;
    const canDuo = atEnd && window.Duo && window.Duo.hasQuestions(r.content);
    const nb = $('#flip-next');
    nb.disabled = atEnd && !canDuo;
    const nl = $('span', nb); if (nl) nl.textContent = canDuo ? 'Luyện tập' : 'Trang sau';
    nb.setAttribute('aria-label', canDuo ? 'Luyện tập bài này' : 'Trang sau');
    $('#jump').value = String(idx);
    const fp = $('#flip-prog');
    if (fp) fp.style.width = Math.round(((idx + 1) / r.spreads.length) * 100) + '%';
    store.set('pos.' + r.path, a);

    /* Đồng bộ địa chỉ trang mà không thêm vào lịch sử trình duyệt. */
    try { window.history.replaceState(null, '', '#/' + r.path + '/' + a); } catch (e) { /* mở bằng file:// vẫn ổn */ }
    scrollToBook(first);
  }

  /* Lật trang xong thì đưa đầu trang sách lên sát mép trên màn hình (bỏ qua phần
     thanh công cụ, tab, khởi động phía trên). Lần mở bài đầu tiên thì về đầu trang như cũ. */
  let progScrollUntil = 0;
  function scrollToBook(first) {
    if (first) { window.scrollTo(0, 0); return; }
    const book = $('#book'); if (!book) return;
    const top = Math.max(0, Math.round(book.getBoundingClientRect().top + window.scrollY - (($('.gd-lbar') || {}).offsetHeight || 0) - 8));
    progScrollUntil = Date.now() + 500;
    setBarHidden(false);
    window.scrollTo(0, top);
  }
  function setBarHidden(hide) {
    const bar = $('.gd-lbar'); if (!bar) return;
    const sticky = window.getComputedStyle(bar).position === 'sticky';
    const h = !!hide && sticky;
    bar.classList.toggle('bar--hide', h);
    document.body.classList.toggle('bar-hidden', h);
  }
  (function watchScroll() {
    let lastY = window.scrollY;
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (!state.reader || Date.now() < progScrollUntil) { lastY = y; return; }
      const dy = y - lastY;
      if (y < 90) setBarHidden(false);
      else if (dy > 10) { const m = $('#more'); if (!(m && m.open)) setBarHidden(true); }
      else if (dy < -10) setBarHidden(false);
      if (Math.abs(dy) > 10 || y < 90) lastY = y;
    }, { passive: true });
    document.addEventListener('focusin', (e) => { if (e.target.closest && e.target.closest('.gd-lbar')) setBarHidden(false); });
  })();

  const flip = (dir) => {
    if (!state.reader) return;
    if (!state.hintSeen) { state.hintSeen = true; store.set('hintSeen', true); const h = $('.hint'); if (h) h.remove(); }
    const rr = state.reader;
    if (dir > 0 && rr.idx === rr.spreads.length - 1) {
      if (window.Duo && window.Duo.hasQuestions(rr.content)) window.Duo.open(rr.grade, rr.meta, (done) => { if (done) window.location.hash = '#/' + rr.grade.slug; });
      return;
    }
    showSpread(rr.idx + dir, dir);
  };

  function applyEn() {
    document.body.classList.toggle('en-off', !state.showEn);
    const sw = $('#toggle-en');
    if (sw) sw.setAttribute('aria-checked', String(state.showEn));
  }

  function toggleEn() {
    state.showEn = !state.showEn;
    store.set('showEn', state.showEn);
    closeVocab();
    applyEn();
  }

  /* Cài đặt tiếng Anh dùng chung cho khung thí nghiệm: chưa từng chọn thì ẩn, đã chọn thì theo lựa chọn đó */
  window.NgonNgu = { en: () => store.get('showEn', null) === true, dat: (v) => { state.showEn = !!v; store.set('showEn', state.showEn); applyEn(); } };

  function applyScale() {
    document.documentElement.style.setProperty('--scale', String(state.scale));
  }

  function changeScale(dir) {
    const i = Math.max(0, Math.min(SCALES.length - 1, SCALES.indexOf(state.scale) + dir));
    state.scale = SCALES[i];
    store.set('scale', state.scale);
    closeVocab();
    applyScale();
    if (i === 0 || i === SCALES.length - 1) toast(i === 0 ? 'Đã đạt cỡ chữ nhỏ nhất.' : 'Đã đạt cỡ chữ lớn nhất.');
  }

  function setAccent(accent) {
    state.accent = accent;
    store.set('accent', accent);
    document.dispatchEvent(new window.CustomEvent('giong:doi', { detail: accent }));
    $$('[data-accent]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.accent === accent)));
    /* "Microsoft Ryan Online (Natural) - English (United Kingdom)" → "Ryan Online (Natural)" */
    const name = Speech.voiceName(accent).replace(/^Microsoft\s+/i, '').replace(/\s+-\s+.*$/, '');
    toast('Giọng đọc: ' + (accent === 'en-GB' ? 'Anh – Anh' : 'Anh – Mỹ') + (name ? ' (' + name + ')' : '') + '.');
  }

  /* ======================================================================
     5. POPUP TỪ VỰNG
     ====================================================================== */
  const POS = { n: 'danh từ', v: 'động từ', adj: 'tính từ', adv: 'phó từ' };
  const pop = { el: null, anchor: null };

  /* Nhãn môn học lấy từ chính câu giải thích: "Trong Toán: ..." → nhãn "Trong Toán".
     Câu không có tiền tố thì mặc định là Tin học (các bài Tin học viết như vậy). */
  function ctxHTML(ctx) {
    const m = /^\s*Trong\s+([^:]{1,24}):\s*/.exec(ctx || '');
    const subject = m ? m[1] : 'Tin học';
    const body = m ? ctx.slice(m[0].length) : ctx;
    return '<p class="vpop__ctx"><b>Trong ' + esc(subject) + ':</b> ' + esc(body) + '</p>';
  }

  function popupHTML(e, key) {
    const pos = POS[e.pos] || '';
    return '<span class="vpop__arrow" aria-hidden="true"></span>' +
      '<button type="button" class="vpop__x" data-close aria-label="Đóng">' + ICON.close + '</button>' +
      '<div class="vpop__head"><div>' +
      '<p class="vpop__word" id="vpop-title" lang="en">' + esc(e.word) + '</p>' +
      '<p class="vpop__meta"><span class="ipa">' + esc(e.ipa) + '</span>' + (pos ? '<span class="vpop__pos">' + pos + '</span>' : '') + '</p>' +
      '</div>' +
      '<button type="button" class="say say--lg" data-say="' + esc(e.say || e.word) + '" aria-label="Nghe phát âm từ ' + esc(e.word) + '">' + ICON.speaker + '</button>' + (window.Notebook && key ? window.Notebook.starBtn(key) : '') + '</div>' +
      '<p class="vpop__vi">' + esc(e.vi) + '</p>' +
      ctxHTML(e.ctx) +
      '<div class="vpop__ex"><p class="vpop__ex-k">Ví dụ</p>' +
      '<div class="vpop__ex-row"><p class="vpop__ex-en" lang="en">' + esc(e.ex.en) + '</p>' +
      '<button type="button" class="say say--sm" data-say="' + esc(e.ex.en) + '" aria-label="Nghe câu ví dụ">' + ICON.speaker + '</button></div>' +
      '<p class="vpop__ex-vi">' + esc(e.ex.vi) + '</p></div>' + (window.Notebook && key ? window.Notebook.aiBlock(key) : '');
  }

  function openVocab(anchor, viaKeyboard) {
    const entry = GLOSS[anchor.dataset.key];
    if (!entry) return;
    if (pop.anchor === anchor) { closeVocab(); return; }   // bấm lần nữa để đóng
    closeVocab();
    pop.anchor = anchor;
    anchor.classList.add('is-active');
    anchor.setAttribute('aria-expanded', 'true');
    pop.el.innerHTML = popupHTML(entry, anchor.dataset.key);
    pop.el.hidden = false;
    placePopup();
    if (viaKeyboard) { const first = $('.say', pop.el); if (first) first.focus(); }
  }

  function closeVocab(returnFocus) {
    if (!pop.anchor) return;
    const a = pop.anchor;
    a.classList.remove('is-active');
    a.setAttribute('aria-expanded', 'false');
    pop.anchor = null;
    pop.el.hidden = true;
    pop.el.innerHTML = '';
    Speech.stop();
    if (returnFocus && a.isConnected) a.focus();
  }

  /* Đặt popup cạnh từ: ưu tiên bên dưới, hết chỗ thì lên trên; luôn nằm trong màn hình. */
  function placePopup() {
    const a = pop.anchor;
    if (!a || !a.isConnected) { closeVocab(); return; }
    const el = pop.el;
    el.style.visibility = 'hidden';
    el.style.left = '0px';
    el.style.top = '0px';

    const rect = a.getClientRects()[0] || a.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const pw = el.offsetWidth;
    const ph = el.offsetHeight;
    const gap = 12, edge = 10;
    const bar = $('.gd-lbar, .gd-top');
    const barH = bar ? bar.getBoundingClientRect().bottom > 0 ? bar.offsetHeight : 0 : 0;

    let left = rect.left + rect.width / 2 - pw / 2;
    left = Math.max(edge, Math.min(left, vw - pw - edge));

    const spaceBelow = vh - rect.bottom - gap - edge;
    const spaceAbove = rect.top - barH - gap - edge;
    const below = spaceBelow >= ph || spaceAbove < ph;   /* thiếu chỗ cả hai phía thì mở xuống dưới, trang tự cuộn, không bị cắt đầu */
    const top = below ? rect.bottom + gap : rect.top - gap - ph;

    el.classList.toggle('is-above', !below);
    el.style.left = Math.round(left + window.pageXOffset) + 'px';
    el.style.top = Math.round(top + window.pageYOffset) + 'px';
    el.style.setProperty('--arrow-x', Math.round(Math.max(22, Math.min(rect.left + rect.width / 2 - left, pw - 22))) + 'px');
    el.style.visibility = '';

    /* Popup chạm mép dưới màn hình: cuộn nhẹ trang để thấy trọn. */
    const overflow = top + ph + edge - vh;
    if (below && overflow > 0) window.scrollBy({ top: overflow, behavior: 'smooth' });
  }

  /* ======================================================================
     6. PHÁT ÂM — Web Speech API (window.speechSynthesis)
     ====================================================================== */
  const Speech = (function () {
    const supported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    let voices = [];
    let current = null;      // giữ tham chiếu để trình duyệt không thu gom khi đang đọc
    let activeBtn = null;
    let warned = false;

    function refresh() { if (supported) voices = window.speechSynthesis.getVoices() || []; }
    if (supported) {
      refresh();
      if (window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', refresh);
      else window.speechSynthesis.onvoiceschanged = refresh;   // giọng đọc nạp bất đồng bộ
    }

    const lang = (v) => (v.lang || '').toLowerCase().replace('_', '-');

    /* Chọn giọng: đúng vùng (en-GB / en-US) trước, giọng "Natural"/"Google" chất lượng hơn. */
    function pick(accent) {
      const want = accent.toLowerCase();
      const exact = voices.filter((v) => lang(v) === want);
      const pool = exact.length ? exact : voices.filter((v) => lang(v).indexOf('en') === 0);
      const score = (v) => (/natural|neural/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 3 : 0) + (/online/i.test(v.name) ? 1 : 0) + (v.default ? 0.5 : 0);
      return pool.slice().sort((a, b) => score(b) - score(a))[0] || null;
    }

    const mark = (btn, on) => { if (btn) btn.classList.toggle('is-speaking', on); };

    function stop() {
      if (!supported) return;
      window.speechSynthesis.cancel();
      mark(activeBtn, false);
      activeBtn = null;
      current = null;
    }

    function speak(text, btn, rate) {
      if (!supported) {
        toast('Trình duyệt này chưa hỗ trợ đọc thành tiếng. Hãy mở bằng Chrome, Edge hoặc Safari.');
        return;
      }
      refresh();
      window.speechSynthesis.cancel();
      mark(activeBtn, false);

      const u = new window.SpeechSynthesisUtterance(text);
      const v = pick(state.accent);
      if (v) u.voice = v;
      u.lang = v ? v.lang : state.accent;
      u.rate = rate || 0.9;
      u.pitch = 1;

      const finish = () => { if (current !== u) return; mark(btn, false); current = null; activeBtn = null; };
      u.onend = finish;
      u.onerror = (ev) => {
        finish();
        if (ev && ev.error && ev.error !== 'interrupted' && ev.error !== 'canceled') {
          toast('Chưa phát được âm thanh. Hãy kiểm tra loa và giọng đọc tiếng Anh trên máy.');
        }
      };
      current = u;
      activeBtn = btn;
      mark(btn, true);

      if (voices.length && !voices.some((x) => lang(x).indexOf('en') === 0) && !warned) {
        warned = true;
        toast('Máy chưa có giọng đọc tiếng Anh. Hãy thêm trong Cài đặt → Thời gian và ngôn ngữ → Giọng nói.');
      }
      /* Chrome đôi khi bỏ qua speak() ngay sau cancel(), nên chờ một nhịp ngắn. */
      window.setTimeout(() => { if (current === u) window.speechSynthesis.speak(u); }, 60);
    }

    /* ---------- Đọc có báo bắt đầu, từng từ, kết thúc; tiếng Anh hoặc tiếng Việt (dùng cho "Nói để dịch") ----------
       Không bao giờ lấy giọng tiếng này đọc tiếng kia; bỏ giọng robot và giọng hiệu ứng. */
    const BO = /espeak|eloquence|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|\b(eddy|flo|fred|grandma|grandpa|junior|kathy|ralph|reed|rocko|sandy|shelley)\b/i;
    function giong(tieng) {
      refresh(); const vi = tieng === 'vi', L = voices.filter((v) => lang(v).indexOf(vi ? 'vi' : 'en') === 0 && !BO.test(v.name + ' ' + (v.voiceURI || ''))), want = state.accent.toLowerCase();
      const diem = (v) => (!vi && lang(v) === want ? 10 : 0) + (/natural|neural|enhanced|premium|siri/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 3 : 0) + (/online/i.test(v.name) ? 1 : 0) + (v.default ? 0.5 : 0);
      return L.sort((a, b) => diem(b) - diem(a))[0] || null;
    }
    /* 'co': có giọng; 'thieu': máy có danh sách giọng nhưng không có tiếng này; 'chua-ro': danh sách chưa tải xong */
    const coGiong = (tieng) => (!supported ? 'khong' : giong(tieng) ? 'co' : voices.length ? 'thieu' : 'chua-ro');
    /* o: { text, tieng: 'en' | 'vi', rate, batDau(), tu(viTriKyTu), xong(), loi(ma) }. Trả hàm dừng. Lỗi: 'khong' | 'thieu' | 'chan' (trình duyệt chặn) | 'cam' (không ra tiếng) */
    function doc(o) {
      if (!supported) { o.loi('khong'); return () => {}; }
      const v = giong(o.tieng); if (!v && voices.length) { o.loi('thieu'); return () => {}; }
      stop(); const u = new window.SpeechSynthesisUtterance(o.text); let het = false, chay = false, t1 = 0, t2 = 0;
      const thoi = () => { het = true; window.clearTimeout(t1); window.clearTimeout(t2); if (current === u) current = null; };
      if (v) u.voice = v; u.lang = v ? v.lang.replace('_', '-') : o.tieng === 'vi' ? 'vi-VN' : state.accent; u.rate = o.rate || 0.75; u.pitch = 1; u.volume = 1;
      u.onstart = () => { if (het) return; chay = true; window.clearTimeout(t1); if (o.batDau) o.batDau(v ? v.voiceURI || v.name : ''); };
      u.onboundary = (e) => { if (!het && o.tu && (!e.name || e.name === 'word')) o.tu(e.charIndex); };
      u.onend = () => { if (het) return; thoi(); o.xong(); };
      u.onerror = (e) => { if (het) return; thoi(); const m = e && e.error; if (m !== 'interrupted' && m !== 'canceled') o.loi(m === 'not-allowed' ? 'chan' : /voice|language|synthesis/.test(m || '') ? 'thieu' : 'cam'); };
      current = u;
      window.setTimeout(() => { if (!het && current === u) { window.speechSynthesis.resume(); window.speechSynthesis.speak(u); } }, 60);
      t1 = window.setTimeout(() => { if (!het && !chay) { thoi(); window.speechSynthesis.cancel(); o.loi('chan'); } }, 4000);   /* không thấy bắt đầu: thường do iPhone chặn, cần một lần chạm */
      t2 = window.setTimeout(() => { if (!het) { thoi(); window.speechSynthesis.cancel(); o.xong(); } }, 6000 + o.text.length * 260);   /* không để treo khi giọng quên báo kết thúc */
      return () => { if (het) return; thoi(); window.speechSynthesis.cancel(); };
    }
    window.GiongDoc = { doc: doc, dung: stop, co: coGiong, giong: () => state.accent, doi: (a) => setAccent(a) };

    return { supported: supported, speak: speak, stop: stop, voiceName: (accent) => { const v = pick(accent); return v ? v.name : ''; } };
  })();

  /* ======================================================================
     7. TIỆN ÍCH TƯƠNG TÁC
     ====================================================================== */
  function initWidgets(root) {
    $$('[data-widget="bits"]', root).forEach(initBits);
    $$('[data-widget="quiz"]', root).forEach(initQuiz);
    if (window.Interactive) window.Interactive.mount(root);   // mô phỏng Toán / Tin (interactive.js)
  }

  function charInfo(n) {
    if (n === 32) return { text: '␣', note: 'Đây là dấu cách.' };
    if (n < 32 || n === 127) return { text: '∅', note: 'Đây là kí tự điều khiển, không in ra được.' };
    if (n > 127) return { text: '—', note: 'Giá trị này nằm ngoài bảng mã ASCII (0–127).' };
    return { text: String.fromCharCode(n), note: '' };
  }

  function initBits(box) {
    const btns = $$('.bit', box);
    const bin = $('.js-bin', box), dec = $('.js-dec', box), chr = $('.js-chr', box);
    const input = $('.js-in', box), msg = $('.js-msg', box);
    let value = 65;                                           // chữ A

    function render(keepInput) {
      btns.forEach((b, i) => {
        const on = (value >> (7 - i)) & 1;
        b.classList.toggle('is-on', on === 1);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        $('.bit__v', b).textContent = on;
      });
      const s = value.toString(2);
      const bits = new Array(9 - s.length).join('0') + s;
      bin.textContent = bits.slice(0, 4) + ' ' + bits.slice(4);
      dec.textContent = value;
      const c = charInfo(value);
      chr.textContent = c.text;
      msg.textContent = c.note;
      if (!keepInput) input.value = value >= 32 && value < 127 ? String.fromCharCode(value) : '';
    }

    btns.forEach((b, i) => b.addEventListener('click', () => { value ^= 1 << (7 - i); render(false); }));
    input.addEventListener('focus', () => input.select());
    input.addEventListener('click', () => input.select());
    input.addEventListener('input', () => {
      const ch = Array.from(input.value)[0];
      if (!ch) return;
      const code = ch.codePointAt(0);
      if (code > 127) {
        msg.textContent = 'Chỉ nhập kí tự trong bảng mã ASCII: chữ cái không dấu, chữ số, dấu câu.';
        input.value = value >= 32 && value < 127 ? String.fromCharCode(value) : '';
        return;
      }
      value = code;
      render(true);
    });
    render(false);
  }

  function initQuiz(box) {
    const items = $$('.q', box);
    const score = $('.quiz__score', box);
    const reset = $('.quiz__reset', box);

    function paint(q) {
      const chosen = state.quiz[q.dataset.id];
      const answer = Number(q.dataset.answer);
      const done = chosen !== undefined;
      $$('.opt', q).forEach((o, i) => {
        o.classList.toggle('is-right', done && i === answer);
        o.classList.toggle('is-wrong', done && i === chosen && i !== answer);
        o.disabled = done;
      });
      const why = $('.q__why', q);
      why.hidden = !done;
      if (done) {
        const ok = chosen === answer;
        why.classList.toggle('is-ok', ok);
        why.classList.toggle('is-bad', !ok);
        $('.q__verdict', why).innerHTML = ok
          ? ICON.check + '<span class="vi">Đúng rồi!</span><span class="en" lang="en">Correct!</span>'
          : ICON.close + '<span class="vi">Chưa đúng. Đáp án là ' + 'ABCD'.charAt(answer) + '.</span><span class="en" lang="en">Not quite. The answer is ' + 'ABCD'.charAt(answer) + '.</span>';
      }
    }

    function summary() {
      const answered = items.filter((q) => state.quiz[q.dataset.id] !== undefined);
      const right = answered.filter((q) => state.quiz[q.dataset.id] === Number(q.dataset.answer)).length;
      score.innerHTML = answered.length
        ? '<span class="vi">Đã làm ' + answered.length + '/' + items.length + ' câu, đúng ' + right + ' câu.</span>' +
          '<span class="en" lang="en">' + answered.length + ' of ' + items.length + ' answered, ' + right + ' correct.</span>'
        : '';
      reset.hidden = answered.length === 0;
    }

    items.forEach((q) => {
      $$('.opt', q).forEach((o) => o.addEventListener('click', () => {
        if (state.quiz[q.dataset.id] !== undefined) return;
        state.quiz[q.dataset.id] = Number(o.dataset.i);
        paint(q);
        summary();
      }));
      paint(q);
    });
    reset.addEventListener('click', () => {
      items.forEach((q) => { delete state.quiz[q.dataset.id]; paint(q); });
      summary();
    });
    summary();
  }

  /* ======================================================================
     8. MÀN HÌNH CHỌN LỚP VÀ DANH SÁCH BÀI
     ====================================================================== */
  function navHTML() { return window.Gd.nav(ICON.logo); }

  function setView(name, title) {
    document.body.classList.remove('is-home', 'is-lessons', 'is-reader', 'is-inlesson');
    document.body.classList.add('is-' + name);
    document.title = title ? title : 'EduVerse – Học liệu số song ngữ Việt – Anh';
    if (name !== 'reader') state.reader = null;
    if (name !== 'reader') document.body.classList.remove('en-off');
    closeVocab();
  }

  function show(title, html) {
    setView('lessons', title + ' | EduVerse');
    $app.innerHTML = navHTML() + html;
    window.scrollTo(0, 0);
  }
  /* Hai bước của người mới: #/bat-dau, #/bat-dau/mon (js/bat-dau.js) */
  function renderBatDau(buoc) {
    show(buoc === 'mon' ? 'Chọn môn' : 'Bắt đầu', window.BatDau.trang(buoc));
    const h = document.querySelector('.bdau-h'); if (h) h.focus({ preventScroll: true });
  }
  function renderHome() {
    if (window.BatDau && window.BatDau.can()) { renderBatDau(); return; }
    show('Học', window.Gd.home(findLesson));
    document.title = 'EduVerse – Học liệu số song ngữ Việt – Anh';
  }
  /* #/thi-nghiem, #/thi-nghiem/c-dien (chủ đề), #/thi-nghiem/circ-ohm (một thí nghiệm) */
  function renderLabs(arg) {
    const x = arg && window.Gd.labById(arg);
    show(x ? x.vi : 'Thí nghiệm', x ? window.Gd.labOne(x) : window.Gd.labPage(arg));
    if (x) window.Interactive.mount($('#main'));
    else { const c = $('.gd-chips [aria-current]'), n = c && c.parentElement; if (n) n.scrollLeft = c.offsetLeft - n.clientWidth / 2 + c.offsetWidth / 2; }
  }

  /* ---------- Trang Xếp hạng: 3 bảng (XP, được yêu thích, đóng góp học liệu) ---------- */
  function renderRank() {
    setView('lessons', 'Xếp hạng | EduVerse');
    const C = window.Coins, me = window.Auth && window.Auth.user && window.Auth.user();
    const mine = (u) => !!(me && (u.nick === me.username || u.nick === me.nick || u.nick === me.name));
    const TABS = [['xp', '⭐', 'XP'], ['like', '❤️', 'Yêu thích'], ['mat', '📚', 'Đóng góp']];
    let cur = 'xp', data = null;
    $app.innerHTML = navHTML(null) + '<main id="main" class="home rkpg"><h1 class="hm-h"><span class="vi">Xếp hạng</span></h1>' +
      '<div class="rkpg__tabs" role="tablist">' + TABS.map((t) => '<button type="button" role="tab" class="rkpg__t' + (t[0] === cur ? ' is-on' : '') + '" data-rk="' + t[0] + '">' + t[1] + ' ' + t[2] + '</button>').join('') + '</div>' +
      '<p class="rkpg__d" data-rkd></p><ol class="rk rk--plates rk--big" data-rkl><li class="rk__empty">Đang tải…</li></ol></main>';
    const paint = () => {
      const list = $('[data-rkl]'), d = $('[data-rkd]');
      if (!list || !C) return;
      d.textContent = cur === 'xp' ? 'Xếp theo điểm XP.' : cur === 'like' ? 'Xếp theo số lượt thích ở bình luận.' : 'Xếp theo số học liệu đã đăng.';
      const rows = !data ? null : cur === 'xp' ? data.top : cur === 'like' ? data.likes : data.materials;
      if (!rows) { list.innerHTML = '<li class="rk__empty">Đang tải…</li>'; return; }
      if (!rows.length) { list.innerHTML = '<li class="rk__empty">Chưa có ai trên bảng này.</li>'; return; }
      list.innerHTML = rows.map((u, i) => C.row(u, { rank: i, me: mine(u), big: true, xpText: cur === 'xp' ? window.Num.fmt(u.xp | 0) + ' XP' : cur === 'like' ? '❤ ' + window.Num.fmt(u.n | 0) : '📚 ' + window.Num.fmt(u.n | 0) })).join('');
    };
    $('.rkpg').addEventListener('click', function (e) {
      const b = e.target.closest && e.target.closest('[data-rk]'); if (!b) return;
      cur = b.getAttribute('data-rk');
      $$('.rkpg__t').forEach((x) => x.classList.toggle('is-on', x === b)); paint();
    });
    if (!window.Cloud || !window.Cloud.leaderboard) { const l = $('[data-rkl]'); if (l) l.innerHTML = '<li class="rk__empty">Đăng nhập và vào lớp (Nhóm học) để xem bảng xếp hạng của lớp.</li>'; return; }
    Promise.all([window.Cloud.leaderboard(), window.Cloud.rankMore ? window.Cloud.rankMore() : null]).then((r) => {
      if (r[0] && r[0].status === 401) { const l = $('[data-rkl]'); if (l) l.innerHTML = '<li class="rk__empty">Đăng nhập và vào lớp (Nhóm học) để xem bảng xếp hạng của lớp.</li>'; return; }
      data = { top: (r[0] && r[0].top) || [], likes: (r[1] && r[1].likes) || [], materials: (r[1] && r[1].materials) || [] };
      paint();
    }).catch(() => { const l = $('[data-rkl]'); if (l) l.innerHTML = '<li class="rk__empty">Chưa tải được bảng xếp hạng.</li>'; });
    window.scrollTo(0, 0);
  }

  /* ---------- Cửa hàng xu ---------- */

  function renderShop() {
    setView('lessons', 'Cửa hàng xu | EduVerse');
    const C = window.Coins;
    if (!C) { renderHome(); return; }
    const sm0 = window.Practice ? window.Practice.summary() : { xp: 0 };
    const bd = C.breakdown(), bal = C.balance(), me = window.Auth && window.Auth.user && window.Auth.user();
    const cur = me || {};
    const row = (ico, t, v, note) => '<li class="shp__r"><span class="shp__ri" aria-hidden="true">' + ico + '</span><span class="shp__rt"><b>' + t + '</b><small>' + note + '</small></span><b class="shp__rv">+' + v + '</b></li>';
    const earn = '<ul class="shp__list">' +
      row('⭐', 'Điểm XP', bd.xp, 'Mỗi 2 XP được 1 xu (hiện có ' + bd.rawXp + ' XP)') +
      row('📅', 'Ngày có học', bd.days, '3 xu mỗi ngày (' + bd.nDays + ' ngày)') +
      row('🏅', 'Huy hiệu', bd.badges, '20 xu mỗi huy hiệu (' + bd.nBadges + ' huy hiệu)') +
      (bd.bonus ? row('🪙', 'Xu đã nhặt trước đây', bd.bonus, 'Trò xu rơi đã bỏ từ bản 2.9, số xu cũ vẫn giữ') : '') +
      row('🔥', 'Chuỗi ngày liên tiếp', bd.mile, 'Mốc 3 ngày +15, 7 ngày +40, 14 ngày +80, 30 ngày +200 (chuỗi dài nhất của bạn: ' + bd.streak + ' ngày)') + '</ul>';
    const card = (it) => {
      const own = C.owns(it.id), can = bal >= it.price;
      const on = it.kind === 'avatar' ? cur.avatar === it.val : it.kind === 'plate' ? cur.plate === it.val : it.kind === 'frame' ? cur.frame === it.val : cur.hue === it.val;
      if (it.kind === 'plate') {
        const pb = own ? '<button type="button" class="btn btn--sm ' + (on ? 'btn--ghost' : 'btn--primary') + '" data-shop-use="' + it.id + '"' + (on ? ' disabled' : '') + '>' + (on ? 'Đang dùng' : 'Dùng') + '</button>'
          : '<button type="button" class="btn btn--sm ' + (can ? 'btn--primary' : 'btn--ghost') + '" data-shop-buy="' + it.id + '">🪙 ' + it.price + '</button>';
        return '<li class="shp__p">' + C.row({ nick: (cur.name || 'Tên của bạn'), avatar: cur.avatar, hue: cur.hue, plate: it.val, frame: cur.frame, xp: sm0.xp }, { tag: 'div', xpText: esc(it.vi) }) + pb + '</li>';
      }
      if (it.kind === 'frame') {
        const fb = own ? '<button type="button" class="btn btn--sm ' + (on ? 'btn--ghost' : 'btn--primary') + '" data-shop-use="' + it.id + '"' + (on ? ' disabled' : '') + '>' + (on ? 'Đang dùng' : 'Dùng') + '</button>'
          : '<button type="button" class="btn btn--sm ' + (can ? 'btn--primary' : 'btn--ghost') + '" data-shop-buy="' + it.id + '">🪙 ' + it.price + '</button>';
        return '<li class="shp__c' + (own ? ' is-own' : '') + '"><span class="shp__av fr-' + it.val + '" style="background:' + (C.hueCss[cur.hue] || '#1f46d0') + '">' + esc(cur.avatar || '🙂') + '</span><b>' + esc(it.vi) + '</b>' + fb + '</li>';
      }
      const face = it.kind === 'avatar' ? '<span class="shp__av" style="background:' + (typeof cur.hue === 'number' ? '' : '') + '">' + esc(it.val) + '</span>' : '<span class="shp__av shp__av--c" style="background:' + it.color + '"></span>';
      const btn = own ? '<button type="button" class="btn btn--sm ' + (on ? 'btn--ghost' : 'btn--primary') + '" data-shop-use="' + it.id + '"' + (on ? ' disabled' : '') + '>' + (on ? 'Đang dùng' : 'Dùng') + '</button>'
        : '<button type="button" class="btn btn--sm ' + (can ? 'btn--primary' : 'btn--ghost') + '" data-shop-buy="' + it.id + '">🪙 ' + it.price + '</button>';
      return '<li class="shp__c' + (own ? ' is-own' : '') + '">' + face + '<b>' + esc(it.vi) + '</b>' + btn + '</li>';
    };
    const items = C.items, rn = C.run();
    const useBtn = (it) => { const on = it.kind === 'avatar' ? cur.avatar === it.val : it.kind === 'plate' ? cur.plate === it.val : it.kind === 'frame' ? cur.frame === it.val : cur.hue === it.val; return '<button type="button" class="btn btn--sm ' + (on ? 'btn--ghost' : 'btn--primary') + '" data-shop-use="' + it.id + '"' + (on ? ' disabled' : '') + '>' + (on ? 'Đang dùng' : 'Dùng') + '</button>'; };
    /* Thành tích: lưới biểu tượng (như huy hiệu Roblox / Discord); bấm một ô để xem chi tiết */
    const cells = C.ach.filter((x) => x.id !== 'storm' || x.prog()[0]).map((x) => {
      const p = x.prog(), got = C.achDone(x) || C.achGot().indexOf(x.id) >= 0, pct = Math.min(100, Math.round(p[0] / p[1] * 100));
      const rew = items.filter((i) => i.ach === x.id).map((i) => i.id);
      return { id: x.id, ico: x.ico, name: x.vi, hint: x.hint, hid: !!x.hidden, secret: x.secret, got: got, pct: got ? 100 : pct, p: p, tier: x.hidden ? 'l' : x.plate ? 'e' : 'r', rew: rew };
    }).concat(C.mini.map((m) => { const got = C.miniGot().indexOf(m.id) >= 0; return { id: m.id, ico: m.ico, name: m.en, hint: m.vi + ' · ' + m.hint, hid: false, got: got, pct: got ? 100 : 0, p: [0, m.run], tier: 'c', rew: items.filter((i) => i.ach === m.id).map((i) => i.id), xu: m.xu }; }));
    cells.sort((x, y) => (y.got - x.got) || (y.pct - x.pct));
    window.__achData = {}; cells.forEach((c) => { window.__achData[c.id] = c; });
    const achHTML = '<section class="shp__ach" aria-labelledby="sh-t"><h2 id="sh-t" class="hm-sub"><span class="vi">Thành tích</span><span class="en" lang="en">Achievements</span></h2>' +
      '<ul class="acg">' + cells.map((c) => {
        const lock = c.hid && !c.got;
        return '<li><button type="button" class="ac ac--' + c.tier + (c.got ? ' is-got' : ' is-lock') + '" data-ach="' + c.id + '"><span class="ac__i" aria-hidden="true">' + (lock ? '❓' : c.got ? c.ico : '🔒') + '</span><b>' + (lock ? '???' : esc(c.name)) + '</b>' + (c.got ? '' : '<span class="ac__b"><i style="width:' + c.pct + '%"></i></span>') + '</button></li>';
      }).join('') + '</ul></section>';
    const tab = (window.location.hash.split('/')[2] || 'avatar');
    const sec = (title, en, note, list, cls) => '<section class="shp__sec"><h2 class="hm-sub"><span class="vi">' + title + '</span><span class="en" lang="en">' + en + '</span></h2>' + (note ? '<p class="shp__note">' + note + '</p>' : '') + '<ul class="' + (cls || 'shp__cards') + '">' + list + '</ul></section>';
    const L = (k) => items.filter((i) => i.kind === k && !i.ach).map(card).join('');
    const secAv = sec('Ảnh đại diện', 'Avatars', '', L('avatar'));
    const secFr = sec('Viền ảnh đại diện', 'Avatar frames', '', L('frame')) + '<p><button type="button" class="btn btn--ghost btn--sm" data-shop-use="frame:none">Bỏ viền</button></p>';
    const secPl = sec('Thanh tên', 'Name plates', '', L('plate'), 'shp__plates') + '<p><button type="button" class="btn btn--ghost btn--sm" data-shop-use="plate:none">Bỏ thanh tên</button></p>';
    const secHue = sec('Màu nền', 'Colours', '', L('hue'));
    const secEarn = '<section class="shp__sec"><h2 class="hm-sub"><span class="vi">Cách kiếm xu</span><span class="en" lang="en">How to earn</span></h2>' + earn + '</section>';
    const TABS = [['avatar', '🙂 Ảnh'], ['vien', '⭕ Viền'], ['thanh-ten', '🏷️ Tên'], ['mau', '🎨 Màu'], ['thanh-tich', '🏆 Thành tích'], ['kiem-xu', '🪙 Kiếm xu']];
    const bodyOf = { avatar: secAv, vien: secFr, 'thanh-ten': secPl, mau: secHue, 'thanh-tich': achHTML, 'kiem-xu': secEarn };
    $app.innerHTML = navHTML(null) + '<main id="main" class="shop"><header class="lessons__head">' +
      '<nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Trang chủ</a><span aria-hidden="true">›</span><span aria-current="page">Cửa hàng</span></nav>' +
      '<h1 class="lessons__title"><span class="vi">Cửa hàng xu</span><span class="en" lang="en">Coin shop</span></h1>' +
      '<p class="shp__bal"><span aria-hidden="true">🪙</span> <b data-coin-bal>' + window.Num.fmt(bal) + '</b> xu</p>' +
      '<nav class="shp__tabs" aria-label="Danh mục">' + TABS.map((t) => '<a href="#/cua-hang/' + t[0] + '" class="' + (t[0] === tab || (!bodyOf[tab] && t[0] === 'avatar') ? 'is-on' : '') + '">' + t[1] + '</a>').join('') + '</nav></header>' +
      (me ? '' : '<p class="shp__note">Đăng nhập để dùng ảnh đại diện.</p>') + (bodyOf[tab] || bodyOf.avatar) + '</main>';
    window.scrollTo(0, 0);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest ? e.target.closest('[data-ach]') : null; if (!b || !window.__achData) return;
    const c = window.__achData[b.getAttribute('data-ach')]; if (!c) return;
    const lock = c.hid && !c.got, old = document.getElementById('achdlg'); if (old) old.remove();
    const d = document.createElement('dialog'); d.id = 'achdlg'; d.className = 'rkmodal bx__dlg';
    d.innerHTML = '<div class="rkmodal__in ac__card ac--' + c.tier + '"><p class="ac__big" aria-hidden="true">' + (lock ? '❓' : c.ico) + '</p><h2>' + (lock ? '???' : esc(c.name)) + '</h2><p>' + esc(lock ? 'Thành tích ẩn' : String(c.hint).split(' · ').slice(0, 2).join(' · ')) + '</p>' +
      (c.got ? '<p class="ac__ok">✓ Đã mở</p>' : (c.p[1] < 999 && !lock ? '<p class="ac__n">' + c.p[0] + '/' + c.p[1] + '</p>' : '')) +
      (c.xu ? '<p class="ac__rw">+' + c.xu + ' xu</p>' : '') +
      (c.rew && c.rew.length && !lock ? '<ul class="ac__rws">' + c.rew.map((id) => {
        const it = window.Coins.items.find((x) => x.id === id); if (!it) return '';
        const pv = it.kind === 'avatar' ? '<span class="shp__av" aria-hidden="true">' + esc(it.val) + '</span>' : it.kind === 'frame' ? '<span class="plate__av fr-' + esc(it.val) + '" style="background:#1f46d0" aria-hidden="true">A</span>' : it.kind === 'hue' ? '<span class="shp__av" style="background:' + esc(it.color) + '" aria-hidden="true"></span>' : window.Coins.row({ nick: 'Tên bạn', plate: it.val, xp: 0 }, { tag: 'div' });
        return '<li class="ac__rw1">' + pv + '<b>' + esc(it.vi) + '</b>' + (c.got ? '<button type="button" class="btn btn--primary btn--sm" data-shop-use="' + esc(it.id) + '" data-rkm-close>Dùng</button>' : '<span class="ac__lk">🔒</span>') + '</li>';
      }).join('') + '</ul>' : '') + '<button type="button" class="btn btn--ghost btn--sm" data-rkm-close>Đóng</button></div>';
    document.body.appendChild(d);
    d.addEventListener('click', (ev) => { if (ev.target === d || (ev.target.closest && ev.target.closest('[data-rkm-close]'))) d.close(); });
    d.addEventListener('close', () => d.remove());
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  });
  document.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-shop-buy],[data-shop-use]') : null; if (!t || !window.Coins) return;
    if (t.dataset.shopBuy) {
      const r = window.Coins.buy(t.dataset.shopBuy);
      if (!r.ok) { toast(r.error); return; }
      toast('Đã mua “' + r.item.vi + '”. Bấm “Dùng” để áp dụng.'); renderShop(); return;
    }
    if (t.dataset.shopUse === 'frame:none') { if (window.Auth && window.Auth.user() && window.Auth.update({ frame: '' })) { toast('Đã bỏ viền.'); renderShop(); } return; }
    if (t.dataset.shopUse === 'plate:none') { if (window.Auth && window.Auth.user() && window.Auth.update({ plate: '' })) { toast('Đã bỏ thanh tên.'); renderShop(); } return; }
    const it = window.Coins.items.find((x) => x.id === t.dataset.shopUse); if (!it) return;
    if (!window.Auth || !window.Auth.user()) { toast('Hãy đăng nhập để đặt ảnh đại diện.'); return; }
    if (window.Auth.update(it.kind === 'avatar' ? { avatar: it.val } : it.kind === 'plate' ? { plate: it.val } : it.kind === 'frame' ? { frame: it.val } : { hue: it.val })) { toast('Đã đổi ' + (it.kind === 'avatar' ? 'ảnh đại diện' : it.kind === 'plate' ? 'thanh tên' : it.kind === 'frame' ? 'viền' : 'màu nền') + '.'); renderShop(); }
  });

  /* Cửa sổ lớn của bảng xếp hạng */
  function openRankModal(top, mine) {
    const C = window.Coins; if (!C) return;
    let d = document.getElementById('rankmodal');
    if (d) d.remove();
    d = document.createElement('dialog'); d.id = 'rankmodal'; d.className = 'rkmodal'; d.setAttribute('aria-labelledby', 'rkm-t');
    d.innerHTML = '<div class="rkmodal__in"><header class="rkmodal__h"><h2 id="rkm-t">🏆 Bảng xếp hạng<small class="en" lang="en">Top learners</small></h2><button type="button" class="rkmodal__x" data-rkm-close aria-label="Đóng">✕</button></header>' +
      '<ol class="rk rk--plates rk--big">' + top.map((u, i) => C.row(u, { rank: i, me: mine(u), big: true })).join('') + '</ol>' +
      '<footer class="rkmodal__f"><a class="btn btn--ghost btn--sm" href="#/cua-hang" data-rkm-close>Đổi thanh tên ở Cửa hàng</a></footer></div>';
    document.body.appendChild(d);
    d.addEventListener('click', (e) => { if (e.target === d || (e.target.closest && e.target.closest('[data-rkm-close]'))) d.close(); });
    d.addEventListener('close', () => d.remove());
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }

  /* Các tab ngoài "Nội dung sách": luyện tập, xếp hạng, quản lý giáo viên.
     mode: khoi-dong | cuoi-tiet | ve-nha | bai-giao (arg = mã bài) | xep-hang | giao-vien */
  function renderPractice(g, lesson, mode, arg) {
    const W = window.Workspace;
    let pg, tab = 'bai-tap';
    if (lesson && mode === 'giao-vien' && window.Classroom) {
      const c = window.Classroom.page(lesson.content);
      pg = { title: 'Quản lý lớp học | Bài ' + D.lessons[lesson.content].number, html: c.html, mount: c.mount };
      tab = 'giao-vien';
    } else {
      pg = window.Practice.page(g, lesson, mode, arg, !!(W && lesson));
      if (mode === 'xep-hang') tab = 'xep-hang';
      else if (mode === 'tro-choi' || (window.Practice.modes[mode] && window.Practice.modes[mode].game)) tab = 'tro-choi';
    }
    setView('lessons', pg.title);
    if (W && lesson) {
      document.body.classList.add('is-inlesson');
      $app.innerHTML = window.Gd.lessonHead(g, lesson, tab === 'giao-vien' ? tab : 'bai-tap') + '<main id="main" class="lessons practice gd-inner">' + pg.html + '</main>';
    } else {
      $app.innerHTML = navHTML(g.slug) + '<main id="main" class="lessons practice">' + pg.html + '</main>';
    }
    pg.mount($('#main'));
    window.scrollTo(0, 0);
  }

  /* Trang "Lớp 9": hai môn học và danh sách chương/bài của từng môn (levels.js). */
  function renderLevel(grp) {
    setView('lessons', grp.label + ' | EduVerse');
    $app.innerHTML = navHTML(grp.slug) + '<main id="main" class="lessons level">' + window.Levels.page(grp) + '</main>';
    window.scrollTo(0, 0);
  }

  function renderGrade(g) { show(g.subject, window.Gd.subject(g)); state.gradeCur = g; }
  /* Luyện tập xong: vẽ lại danh sách bài để dấu "đã xong" hiện ngay. */
  document.addEventListener('duo:closed', () => {
    const g = state.gradeCur, m = $('.gd-subh');
    if (g && m) $('#main').outerHTML = window.Gd.subject(g);
  });

  /* ======================================================================
     9. ĐIỀU HƯỚNG VÀ SỰ KIỆN CHUNG
     ====================================================================== */
  function findLesson(g, slug) {
    for (let i = 0; i < g.topics.length; i++) {
      const l = g.topics[i].lessons.find((x) => x.slug === slug);
      if (l) return l;
    }
    return null;
  }

  /* Địa chỉ dạng  #/lop-9/bai-1/6  = lớp 9, bài 1, mở cặp trang chứa trang 6. */
  /* Công tắc tính năng của bản dự thi. Đổi thành false để bật lại. */
  const OFF = { social: true, shop: true, rank: true, contest: true };
  document.body.classList.toggle('no-shop', OFF.shop);

  function route() {
    document.body.classList.remove('bar-hidden', 'is-day');
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    /* Bản dự thi tắt diễn đàn, nhắn tin, kết bạn, cửa hàng (CLAUDE.md mục 9). Dữ liệu cũ vẫn giữ, chỉ không mở trang. */
    if (OFF.social && /^(dien-dan|nhan-tin|ban-be|nguoi-dung)$/.test(parts[0] || '')) { toast('Tính năng này đang tắt để bảo vệ học sinh.'); try { window.history.replaceState(null, '', '#/'); } catch (e) { /* bỏ qua */ } parts.length = 0; }
    if (OFF.shop && parts[0] === 'cua-hang' && parts[1] !== 'thanh-tich') { try { window.history.replaceState(null, '', '#/cua-hang/thanh-tich'); } catch (e) { /* bỏ qua */ } parts[1] = 'thanh-tich'; }
    if ((OFF.rank && parts[0] === 'xep-hang') || (OFF.contest && parts[0] === 'cuoc-thi')) { try { window.history.replaceState(null, '', '#/'); } catch (e) { /* bỏ qua */ } parts.length = 0; }
    const g = parts[0] && D.grades.find((x) => x.slug === parts[0]);

    if (window.GiaoBai.render(parts, { app: $app, nav: navHTML, toast: toast })) { setView('lessons', 'Giao bài | EduVerse'); return; }
    if (window.ChuongTrinh.render(parts, { app: $app, nav: navHTML, toast: toast })) { setView('lessons', 'Bám chương trình | EduVerse'); return; }
    if (window.TaiKhoan.render(parts, { app: $app, nav: navHTML, toast: toast })) { setView('lessons', 'Tài khoản | EduVerse'); return; }
    if (/^(nhom|bai-nhom|hoc-lieu)$/.test(parts[0] || '')) { try { window.history.replaceState(null, '', '#/toi'); } catch (e) { /* bỏ qua */ } parts[0] = 'toi'; }
    if (parts[0] === 'thi-nghiem') { renderLabs(parts[1]); return; }
    if (parts[0] === 'kiem-tra-sgk') { show('Kiểm tra đường dẫn SGK', window.KemSach.kiemTra()); return; }
    if (parts[0] === 'toi') { show('Tôi', window.Gd.me()); return; }
    if (parts[0] === 'bat-dau') { if (window.Auth && window.Auth.user && window.Auth.user()) { renderHome(); return; } renderBatDau(parts[1]); return; }
    if ((parts[0] === 'bai-do' || parts[0] === 'do-truoc-sau') && window.BaiDo) { show(parts[0] === 'bai-do' ? 'Bài đo trước – sau' : 'Đo trước – sau', window.BaiDo.render(parts)); return; }

    if (parts[0] === 'cua-hang') { renderShop(); return; }
    if (parts[0] === 'xep-hang') { renderRank(); return; }
    if (parts[0] === 'giao-tiep' && window.Talk) { setView('lessons', 'Giao tiếp trong lớp | EduVerse'); window.Talk.render(parts, { app: $app, nav: navHTML, toast: toast, esc: esc }); return; }
    if (parts[0] === 'nguon-hoc-lieu' && window.Sources) { setView('lessons', 'Nguồn học liệu | EduVerse'); window.Sources.render(parts, { app: $app, nav: navHTML }); return; }
    if (parts[0] === 'so-tu' && window.Notebook) { setView('lessons', 'Sổ từ vựng | EduVerse'); window.Notebook.render(parts, { app: $app, nav: navHTML, toast: toast, esc: esc }); return; }
    if (parts[0] === 'tu-vung-toan' && window.Vocab) { setView('lessons', 'Từ vựng Toán | EduVerse'); window.Vocab.render(parts, { app: $app, nav: navHTML, toast: toast, esc: esc }); return; }
    if (parts[0] === 'tai-khoan' && window.Profile) { setView('lessons', 'Tài khoản | EduVerse'); window.Profile.render({ app: $app, nav: navHTML, toast: toast }); return; }
    if (!parts.length || parts[0] === 'nv-9') { renderHome(); return; }
    const grp = window.Levels && window.Levels.group(parts[0]);
    if (grp) { renderLevel(grp); return; }
    if (!g || !g.available) {
      renderHome();
      if (g) toast(g.subject + ' đang được cập nhật. Hiện có thể học Tin học 9.');
      return;
    }
    if (!parts[1]) { renderGrade(g); return; }
    if (parts[1] === 'luyen-tap' && window.Practice) { renderPractice(g, null, null); return; }

    const lesson = findLesson(g, parts[1]);
    if (!lesson || !lesson.content || !D.lessons[lesson.content]) {
      renderGrade(g);
      toast('Bài này đang được cập nhật.');
      return;
    }
    if (window.KemSach && window.KemSach.route(g, lesson, parts.slice(2), { app: $app, view: (t) => { setView('lessons', t); document.body.classList.add('is-inlesson'); } })) return;
    if (parts[2] === 'thi-nghiem') {
      setView('lessons', 'Thí nghiệm bài ' + lesson.number + ' | EduVerse'); document.body.classList.add('is-inlesson');
      $app.innerHTML = window.Gd.lessonHead(g, lesson, 'thi-nghiem') + window.Gd.lessonLabs(lesson.content); window.scrollTo(0, 0); return;
    }
    if (OFF.rank && parts[2] === 'xep-hang') parts[2] = 'luyen-tap';
    if (parts[2] === 'hoc-nhanh' && window.Duo) {
      renderGrade(g);   /* giữ nguyên địa chỉ …/hoc-nhanh để Quay lại / đổi trang đóng đúng hộp bài tập */
      window.Duo.open(g, lesson);
      return;
    }
    if (parts[2] && !/^\d+$/.test(parts[2]) && window.Practice) { renderPractice(g, lesson, parts[2], parts[3]); return; }
    openReader(g, lesson, parts[2]);
  }

  /* Đang thao tác trong thí nghiệm ảo: ẩn thanh Trang trước / Trang sau cho khỏi che dụng cụ và bảng số liệu. */
  (function () {
    let tm = 0;
    const on = (e) => { if (e.target.closest && e.target.closest('.olab')) { document.body.classList.add('lab-use'); window.clearTimeout(tm); tm = window.setTimeout(() => document.body.classList.remove('lab-use'), 4000); } else document.body.classList.remove('lab-use'); };
    document.addEventListener('pointerdown', on, true);
    document.addEventListener('focusin', on, true);
    window.addEventListener('hashchange', () => document.body.classList.remove('lab-use'));
  })();

  function openHelp() {
    const d = $('#help');
    if (!d) return;
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
  }

  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;

    const word = t.closest('.vocab');
    if (word) { e.preventDefault(); openVocab(word, false); return; }

    const say = t.closest('[data-say]');
    if (say) { Speech.speak(say.dataset.say, say, Number(say.dataset.rate) ? Number(say.dataset.rate) : say.classList.contains('say--lg') ? 0.82 : 0.92); return; }

    if (t.closest('[data-close]')) { closeVocab(true); return; }

    const soon = t.closest('[data-soon]');
    if (soon) { toast('Lớp ' + soon.dataset.soon + ' đang được cập nhật. Hiện có thể học Tin học 9.'); return; }

    const moreOpen = $('#more');
    if (moreOpen && moreOpen.open && !t.closest('#more')) moreOpen.open = false;
    if (t.closest('[data-theme-toggle]')) { const dark = document.documentElement.getAttribute('data-theme') !== 'dark'; document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light'); try { window.localStorage.setItem('eduverse_theme', dark ? 'dark' : 'light'); } catch (er) { /* bỏ qua */ } const mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.setAttribute('content', dark ? '#0d1f2d' : '#0b6fb8'); if (t.closest('.gd-page')) t.closest('[data-theme-toggle]').textContent = dark ? 'Đổi sang sáng' : 'Đổi sang tối'; return; }
    if (t.closest('[data-open-help]')) { if (moreOpen) moreOpen.open = false; openHelp(); return; }
    if (t.closest('[data-hint-ok]')) {
      state.hintSeen = true; store.set('hintSeen', true);
      const hint = $('.hint'); if (hint) hint.remove();
      return;
    }
    if (t.closest('#toggle-en')) { toggleEn(); return; }

    const sc = t.closest('[data-scale]');
    if (sc) { changeScale(Number(sc.dataset.scale)); return; }
    const ac = t.closest('[data-accent]');
    if (ac) { setAccent(ac.dataset.accent); return; }

    if (t.closest('#toc-btn, #flip-toc, [data-toc-open]')) { if (moreOpen) moreOpen.open = false; setToc($('#toc').hidden); return; }
    const tp = t.closest('[data-toc-page]');
    if (tp) { e.preventDefault(); gotoPage(Number(tp.dataset.tocPage)); setToc(false); return; }
    if (!t.closest('#toc')) setToc(false);

    if (t.closest('#flip-prev')) { flip(-1); return; }
    if (t.closest('#flip-next')) { flip(1); return; }

    if (!t.closest('#vpop')) closeVocab();
  });

  document.addEventListener('change', (e) => {
    if (e.target && e.target.id === 'jump' && state.reader) {
      const to = Number(e.target.value);
      showSpread(to, to > state.reader.idx ? 1 : -1);
    }
  });

  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t.classList && t.classList.contains('vocab')) {
      e.preventDefault();
      openVocab(t, true);
      return;
    }
    if (e.key === 'Escape') {
      const tocBox = $('#toc');
      if (tocBox && !tocBox.hidden) { setToc(false); const b = $('#toc-btn'); if (b) b.focus(); return; }
      const mo = $('#more'); if (mo && mo.open) { mo.open = false; const sm = $('summary', mo); if (sm) sm.focus(); return; }
      if (pop.anchor) closeVocab(true);
      return;
    }

    const typing = t && /^(input|textarea|select)$/i.test(t.tagName);
    if (typing || e.ctrlKey || e.metaKey || e.altKey || !state.reader) return;
    if (document.querySelector('dialog[open]')) return;
    if (e.key === 'ArrowRight') { if (state.reader.idx < state.reader.spreads.length - 1) flip(1); }
    else if (e.key === 'ArrowLeft') flip(-1);
    else if (e.key === 'e' || e.key === 'E') toggleEn();
  });

  /* Vuốt ngang trên điện thoại để lật trang (bỏ qua ô nhập, nút, hình tương tác). */
  (function swipe() {
    let sx = 0, sy = 0, st = 0, ok = false;
    document.addEventListener('touchstart', (e) => {
      ok = false;
      if (!state.reader || e.touches.length !== 1) return;
      const t = e.target;
      if (!t.closest || !t.closest('#book') || t.closest('input,select,textarea,button,a,canvas,svg,[draggable="true"],[data-no-swipe],.vocab')) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); ok = true;
    }, { passive: true });
    document.addEventListener('touchend', (e) => {
      if (!ok) return; ok = false;
      const c = e.changedTouches[0], dx = c.clientX - sx, dy = c.clientY - sy;
      if (Date.now() - st < 700 && Math.abs(dx) > 90 && Math.abs(dy) < 45 && Math.abs(dx) > Math.abs(dy) * 2.5) flip(dx < 0 ? 1 : -1);
    }, { passive: true });
  })();

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => { if (pop.anchor) placePopup(); }, 120);
  });
  window.addEventListener('hashchange', route);

  /* Vẽ lại thanh mục khi đổi trang, đăng nhập xong hoặc đổi vai trò. */
  window.addEventListener('hashchange', window.Gd.tabbar);
  window.addEventListener('eduverse-profile', () => { const t = $('.gd-top'); if (t) t.outerHTML = navHTML(); });
  window.Gd.tabbar();

  /* ---------- Khởi động ---------- */
  window.TextbookFmt = { vi: vi, plain: plain, toc: tocItems };

  function boot() {
    pop.el = $('#vpop');
    applyScale();
    $$('[data-ico]').forEach((el) => { el.innerHTML = ICON[el.dataset.ico] || ''; });
    const help = $('#help');
    if (help) help.addEventListener('click', (e) => { if (e.target === help || e.target.closest('a')) help.close(); });
    route();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

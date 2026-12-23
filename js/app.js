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
  /* Thiếu một kí hiệu ở đây thì công thức mất chữ đó mà không báo lỗi (trước đây Ω, ρ, 𝒫, η, ε bị mất). Học từ bản remix 2.0. */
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

  /* Cách đọc gần đúng kiểu Việt (morning → mo-ninh) cạnh phiên âm; không có thì bỏ trống. */
  function vnRead(word) {
    const v = window.SpeakCheck && window.SpeakCheck.vietOnly ? window.SpeakCheck.vietOnly(word) : '';
    return v ? ' <span class="vn-read" title="Đọc gần giống (kiểu tiếng Việt)">(' + esc(v) + ')</span>' : '';
  }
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
          '<span class="vrow__vi">' + esc(e.vi) + vnRead(e.word) + '</span></li>';
      }).join('');
      return '<section class="box box--vocab">' + tag('book', b.title) +
        '<p class="box__hint">' + esc(b.hint || '') + '</p><ul class="vlist">' + rows + '</ul></section>';
    }
  };

  /* ======================================================================
     4. TRÌNH ĐỌC: 2 TRANG MỞ
     ====================================================================== */

  /* Gom các trang thành từng cặp: trang chẵn bên trái, trang lẻ bên phải. */
  function buildSpreads(content) {
    const spreads = [];
    content.pages.forEach((p) => {
      const last = spreads[spreads.length - 1];
      if (p.number % 2 === 0) spreads.push({ left: p, right: null });
      else if (last && last.left && !last.right && last.left.number === p.number - 1) last.right = p;
      else spreads.push({ left: null, right: p });
    });
    return spreads;
  }

  function spreadIndexFor(spreads, pageNumber) {
    const i = spreads.findIndex((s) => (s.left && s.left.number === pageNumber) || (s.right && s.right.number === pageNumber));
    return i < 0 ? 0 : i;
  }

  function pageHTML(page, side, ctx) {
    if (!page) return '<article class="page page--' + side + ' page--blank" aria-hidden="true"></article>';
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
    if (saved && idx > 0) toast('Tiếp tục từ trang ' + saved + '. Chọn mục lục hoặc ô số trang để đổi.');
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
    return '<nav class="toc" id="toc" aria-label="Mục lục của bài" hidden><p class="toc__h">Mục lục<small class="en" lang="en"> Contents</small></p><ol class="toc__list">' +
      items.map((it) => '<li class="toc__i toc__i--' + it.lv + '"><a href="#" data-toc-page="' + it.page + '"><span class="toc__t"><span class="vi">' + esc(it.vi) + '</span>' +
        (it.en ? '<span class="en" lang="en">' + esc(it.en) + '</span>' : '') + '</span><span class="toc__p">tr. ' + it.page + '</span></a></li>').join('') + '</ol></nav>';
  }
  function setToc(open) {
    const box = $('#toc'), btn = $('#toc-btn');
    if (!box || !btn) return;
    box.hidden = !open; btn.setAttribute('aria-expanded', String(open));
    if (open) {
      const bar = $('.bar--reader');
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

  function mountReader() {
    const r = state.reader;
    const L = r.content;
    const W = window.Workspace;
    const options = r.spreads.map((s, i) => {
      const a = s.left ? s.left.number : s.right.number;
      const b = s.right ? s.right.number : a;
      const name = (L.spreadLabels && L.spreadLabels[i]) || '';
      return '<option value="' + i + '">Trang ' + (a === b ? a : a + '–' + b) + (name ? ': ' + esc(name) : '') + '</option>';
    }).join('');

    $app.innerHTML =
      '<header class="bar bar--reader">' +
      '<a class="bar__back" href="#/' + r.grade.slug + '" aria-label="Về danh sách bài của ' + esc(r.grade.subject) + '">' + ICON.left + '<span>' + esc(r.grade.subject) + '</span></a>' +
      '<p class="bar__title"><b>Bài ' + esc(L.number) + '</b><span>' + esc(L.title.vi) + '</span></p>' +
      (window.Roles ? window.Roles.switcher('compact') : '') +
      '<div class="bar__tools">' +
      '<button type="button" class="btn btn--ghost btn--sm" id="toc-btn" aria-expanded="false" aria-controls="toc" title="Mục lục của bài">' + ICON.list + '<span>Mục lục</span></button>' +
      '<label class="jump"><span class="sr-only">Chuyển đến trang</span><select id="jump">' + options + '</select></label>' +
      '<button type="button" class="switch" id="toggle-en" role="switch" aria-checked="' + state.showEn + '" title="Ẩn hoặc hiện phần tiếng Anh (phím E)">' +
      '<span class="switch__track" aria-hidden="true"><span class="switch__thumb"></span></span><span class="switch__label">Tiếng Anh</span></button>' +
      '<details class="more" id="more"><summary class="more__btn" title="Cỡ chữ, giọng đọc, cách dùng" aria-label="Tuỳ chỉnh hiển thị">Aa<small>▾</small></summary>' +
      '<div class="more__pop">' +
      '<p class="more__row"><span>Cỡ chữ</span><span class="seg" role="group" aria-label="Cỡ chữ">' +
      '<button type="button" data-scale="-1" aria-label="Giảm cỡ chữ" title="Giảm cỡ chữ">A<small>−</small></button>' +
      '<button type="button" data-scale="1" aria-label="Tăng cỡ chữ" title="Tăng cỡ chữ">A<small>+</small></button></span></p>' +
      '<p class="more__row"><span>Giọng đọc</span><span class="seg seg--voice" role="group" aria-label="Giọng đọc tiếng Anh">' +
      '<button type="button" data-accent="en-GB" aria-pressed="' + (state.accent === 'en-GB') + '" title="Giọng Anh – Anh">Anh</button>' +
      '<button type="button" data-accent="en-US" aria-pressed="' + (state.accent === 'en-US') + '" title="Giọng Anh – Mỹ">Mỹ</button></span></p>' +
      '<p class="more__row"><span>Phím tắt</span><span class="more__keys"><kbd>←</kbd> <kbd>→</kbd> lật trang · <kbd>E</kbd> tiếng Anh</span></p>' +
      '<button type="button" class="btn btn--ghost btn--sm more__help" data-open-help>' + ICON.help + '<span>Cách dùng</span></button>' +
      '</div></details>' +
      '</div></header>' + tocHTML(L) +
      (state.hintSeen ? '' :
        '<div class="hint" role="note"><span class="hint__ico">' + ICON.bulb + '</span>' +
        '<p>Bấm vào <span class="hint__demo">từ gạch chân</span> trong phần tiếng Anh để xem phiên âm, nghĩa trong môn học và nghe phát âm.</p>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-hint-ok>Đã hiểu</button></div>') +
      /* Khung hai cột: trái = trang sách, phải = thanh bên (workspace.js). Không có workspace.js thì vẫn đọc được như cũ. */
      (W ? '<div class="ws ws--noi-dung">' + W.tabs(r.grade, r.meta, 'noi-dung') + '<div class="ws__grid">' : '') +
      '<main id="main" class="desk' + (W ? ' ws__main' : '') + '">' + '<div class="book" id="book"></div>' +
      '<nav class="flip" aria-label="Lật trang">' +
      '<button type="button" class="btn btn--ghost" id="flip-prev" aria-label="Trang trước">' + ICON.left + '<span>Trang trước</span></button>' +
      '<button type="button" class="flip__mid" id="flip-toc" title="Mở mục lục để nhảy đến phần khác" aria-controls="toc"><span class="flip__info" id="flip-info" aria-live="polite"></span><span class="flip__prog" aria-hidden="true"><i id="flip-prog"></i></span></button>' +
      '<button type="button" class="btn btn--primary" id="flip-next" aria-label="Trang sau"><span>Trang sau</span>' + ICON.right + '</button></nav></main>' +
      (W ? W.side(r.grade, r.meta) + '</div></div>' : '');
    if (W) W.mount(document, r.grade, r.meta);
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
    initWidgets(book);

    const a = s.left ? s.left.number : s.right.number;
    const b = s.right ? s.right.number : a;
    $('#flip-info').textContent = 'Trang ' + (a === b ? a : a + '–' + b) + ' / ' + r.content.pages[r.content.pages.length - 1].number;
    $('#flip-prev').disabled = idx === 0;
    const atEnd = idx === r.spreads.length - 1;
    const nb = $('#flip-next');
    nb.disabled = false;
    nb.classList.toggle('btn--go', atEnd);
    const nl = $('span', nb); if (nl) nl.textContent = atEnd ? 'Luyện tập ✏️' : 'Trang sau';
    nb.setAttribute('aria-label', atEnd ? 'Đọc xong, sang luyện tập của bài này' : 'Trang sau');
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
    const top = Math.max(0, Math.round(book.getBoundingClientRect().top + window.scrollY - 12));
    progScrollUntil = Date.now() + 500;
    setBarHidden(top > 140);
    window.scrollTo(0, top);
  }
  function setBarHidden(hide) {
    const bar = $('.bar--reader'); if (!bar) return;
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
    document.addEventListener('focusin', (e) => { if (e.target.closest && e.target.closest('.bar--reader')) setBarHidden(false); });
  })();

  const flip = (dir) => {
    if (!state.reader) return;
    if (!state.hintSeen) { state.hintSeen = true; store.set('hintSeen', true); const h = $('.hint'); if (h) h.remove(); }
    const rr = state.reader;
    if (dir > 0 && rr.idx === rr.spreads.length - 1) {
      window.location.hash = '#/' + rr.path + '/luyen-tap';      /* đọc xong → luyện tập ngay trong bài */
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
      '<p class="vpop__meta"><span class="ipa">' + esc(e.ipa) + '</span>' + vnRead(e.word) + (pos ? '<span class="vpop__pos">' + pos + '</span>' : '') + '</p>' +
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
    const bar = $('.bar');
    const barH = bar ? bar.getBoundingClientRect().bottom > 0 ? bar.offsetHeight : 0 : 0;

    let left = rect.left + rect.width / 2 - pw / 2;
    left = Math.max(edge, Math.min(left, vw - pw - edge));

    const spaceBelow = vh - rect.bottom - gap - edge;
    const spaceAbove = rect.top - barH - gap - edge;
    const below = spaceBelow >= ph || spaceBelow >= spaceAbove;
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
      const chosen = window.Prefs && window.Prefs.voiceName();             /* giọng chọn ở Cài đặt → Giọng đọc */
      if (chosen) { const hit = voices.find((v) => v.name === chosen); if (hit) return hit; }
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
      u.rate = Math.min(2, Math.max(0.3, (rate || 0.9) * (window.Prefs ? window.Prefs.rateMul() : 1)));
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

    return { supported: supported, speak: speak, stop: stop, voiceName: (accent) => { const v = pick(accent); return v ? v.name : ''; }, voices: () => { refresh(); return voices.filter((v) => lang(v).indexOf('en') === 0); } };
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
  function navHTML(activeSlug) {
    /* Có levels.js thì gom Toán 9 và Tin học 9 thành mục "Lớp 9". */
    const pills = window.Levels ? window.Levels.nav(activeSlug) : D.grades.map((g) => g.available
      ? '<a class="pill' + (g.slug === activeSlug ? ' is-current' : '') + '" href="#/' + g.slug + '"' + (g.slug === activeSlug ? ' aria-current="page"' : '') + '>' + (g.label || 'Lớp ' + g.id) + '</a>'
      : '<button type="button" class="pill is-soon" data-soon="' + g.id + '" aria-disabled="true" title="Đang cập nhật">' + (g.label || 'Lớp ' + g.id) + '</button>').join('');
    return '<header class="bar bar--top">' +
      '<a class="brand" href="#/"><span class="brand__mark">' + ICON.logo + '</span>' +
      '<span class="brand__name">EduVerse<small class="en" lang="en">Bilingual digital textbook</small></span></a>' +
      '<nav class="gradenav" aria-label="Chọn khối lớp">' + pills + '</nav>' +
      (window.Roles ? window.Roles.switcher() : '') +
      '<button type="button" class="btn btn--ghost btn--sm theme-btn" data-theme-toggle aria-label="Đổi chế độ sáng hoặc tối" title="Chế độ sáng / tối"><i class="theme-ico" aria-hidden="true"></i></button>' +
      '<button type="button" class="btn btn--ghost btn--sm" data-open-help>' + ICON.help + '<span>Cách dùng</span></button></header>';
  }

  function setView(name, title) {
    document.body.classList.remove('is-home', 'is-lessons', 'is-reader');
    document.body.classList.add('is-' + name);
    document.title = title ? title : 'EduVerse – Học liệu số song ngữ Việt – Anh';
    if (name !== 'reader') state.reader = null;
    if (name !== 'reader') document.body.classList.remove('en-off');
    closeVocab();
  }

  /* Đếm số trang và số từ vựng của một bài (để hiện trong danh sách). */
  function lessonStats(content) {
    const text = JSON.stringify(content.pages);
    const keys = {};
    const re = /\{([^{}|"]+?)(?:\|([^{}"]+?))?\}/g;
    let m;
    while ((m = re.exec(text))) keys[keyOf(m[1], m[2])] = true;
    return { pages: content.pages.length, words: Object.keys(keys).filter((k) => GLOSS[k]).length };
  }

  /* Nút "Học tiếp" ngay trang chủ: một cú bấm là vào đúng bài đang học dở. */
  function resumeBtn() {
    const ld = window.Duo && window.Duo.last();
    if (!ld) return '';
    const gg = D.grades.find((x) => x.slug === ld.g);
    const ll = gg && findLesson(gg, ld.l);
    if (!ll || !ll.content || !D.lessons[ll.content]) return '';
    return '<a class="btn btn--lg btn--go" href="#/' + gg.slug + '/' + ll.slug + '"><span>▶ Học tiếp: ' + esc(gg.short || gg.subject) + ' · Bài ' + esc(ll.number) + '</span></a> ';
  }
  /* Góc giáo viên: hai việc, mỗi việc một nút lớn. Nói câu tiếng Anh: Nói (1) → tình huống (2) → loa (3). */
  function renderTeacherHome() {
    $app.innerHTML = navHTML(null) + '<main id="main" class="home home--v5 home--teacher">' + (window.Teacher ? window.Teacher.homeHTML() : '') + '</main>';
  }

  /* #/giao-vien/giao-bai: công cụ giao bài, chỉ liệt kê bài của khối lớp đang chọn. */
  /* ---------- Cài đặt: Hồ sơ · Âm thanh · Giọng đọc · Giao diện (mỗi tab một việc) ---------- */
  const SET_TABS = [['ho-so', '👤', 'Hồ sơ'], ['am-thanh', '🔊', 'Âm thanh'], ['giong-doc', '🗣️', 'Giọng đọc'], ['giao-dien', '🎨', 'Giao diện'], ['ngoai-tuyen', '📶', 'Ngoại tuyến'], ['du-lieu', '📊', 'Dữ liệu học tập']];
  function setTabsHTML(cur) {
    return '<nav class="stt" aria-label="Mục cài đặt">' + SET_TABS.map((t) => '<a class="stt__a' + (t[0] === cur ? ' is-on' : '') + '" href="#/cai-dat/' + t[0] + '"' + (t[0] === cur ? ' aria-current="page"' : '') + '><span aria-hidden="true">' + t[1] + '</span> ' + t[2] + '</a>').join('') + '</nav>';
  }
  function renderSettings(tab) {
    if (!SET_TABS.some((t) => t[0] === tab)) tab = 'ho-so';
    setView('lessons', 'Cài đặt | EduVerse');
    if (tab === 'ho-so') {
      if (window.Profile) window.Profile.render({ app: $app, nav: navHTML, toast: toast });
      const head = $('main .lessons__head');
      $$('main h1:not(.stt__h)').forEach((h) => { h.outerHTML = h.outerHTML.replace(/^<h1/, '<h2').replace(/h1>$/, 'h2>'); });   /* một trang một tiêu đề chính */
      if (head) head.insertAdjacentHTML('afterend', '<h1 class="lessons__title stt__h"><span class="vi">Cài đặt</span><span class="en" lang="en">Settings</span></h1>' + setTabsHTML(tab));
      window.scrollTo(0, 0);
      return;
    }
    const P = window.Prefs;
    let body = '';
    if (tab === 'am-thanh') {
      const on = P ? P.soundOn() : true, kind = P ? P.kind() : 'soft', vol = P ? Math.round(P.vol() * 100) : 70;
      body = '<section class="adm__box stg"><h2 class="hm-sub"><span class="vi">Âm thanh hiệu ứng</span><span class="en" lang="en">Sound effects</span></h2>' +
        '<label class="stg__row"><input type="checkbox" data-stg="sound"' + (on ? ' checked' : '') + '> <span>Bật âm thanh khi trả lời đúng, sai và hoàn thành</span></label>' +
        '<fieldset class="stg__fs"><legend>Kiểu âm thanh</legend>' + Object.keys(P ? P.KINDS : { soft: { vi: 'Nhẹ nhàng' } }).map((k) => '<label class="stg__chip"><input type="radio" name="stg-kind" value="' + k + '" data-stg="kind"' + (k === kind ? ' checked' : '') + '> <span>' + (P ? P.KINDS[k].vi : k) + '</span></label>').join('') + '</fieldset>' +
        '<label class="stg__range"><span>Âm lượng: <output data-stg-out="vol">' + vol + '%</output></span><input type="range" min="0" max="100" step="5" value="' + vol + '" data-stg="vol"></label>' +
        '<p><button type="button" class="btn btn--primary" data-stg-test="sfx">▶ Nghe thử</button></p></section>';
    } else if (tab === 'giong-doc') {
      const vs = Speech.voices ? Speech.voices() : [], chosen = P ? P.voiceName() : '', rate = P ? P.rateMul() : 1;
      const opt = (v) => '<option value="' + esc(v.name) + '"' + (v.name === chosen ? ' selected' : '') + '>' + esc(v.name.replace(/^Microsoft\s+/i, '')) + ' (' + esc(v.lang) + ')</option>';
      body = '<section class="adm__box stg"><h2 class="hm-sub"><span class="vi">Giọng đọc tiếng Anh</span><span class="en" lang="en">English voice</span></h2>' +
        '<fieldset class="stg__fs"><legend>Giọng</legend>' +
        '<label class="stg__chip"><input type="radio" name="stg-acc" value="en-GB" data-stg="accent"' + (state.accent === 'en-GB' ? ' checked' : '') + '> <span>Anh – Anh</span></label>' +
        '<label class="stg__chip"><input type="radio" name="stg-acc" value="en-US" data-stg="accent"' + (state.accent === 'en-US' ? ' checked' : '') + '> <span>Anh – Mỹ</span></label></fieldset>' +
        '<label class="stg__sel"><span>Giọng đọc trên máy</span><select data-stg="voice"><option value="">Tự chọn giọng tốt nhất</option>' + vs.map(opt).join('') + '</select></label>' +
        (Speech.supported ? (vs.length ? '' : '<p class="shp__note">Máy chưa báo danh sách giọng tiếng Anh. Mở lại trang này sau vài giây, hoặc thêm giọng trong cài đặt của máy.</p>') : '<p class="shp__note">Trình duyệt này chưa hỗ trợ đọc thành tiếng. Hãy dùng Chrome, Edge hoặc Safari.</p>') +
        '<label class="stg__range"><span>Tốc độ đọc: <output data-stg-out="rate">' + String(rate).replace('.', ',') + '×</output></span><input type="range" min="0.5" max="1.5" step="0.1" value="' + rate + '" data-stg="rate"></label>' +
        '<p class="shp__note">1× là tốc độ bình thường. Chọn 0,7× để nghe rõ từng âm.</p>' +
        '<p><button type="button" class="btn btn--primary" data-say="Welcome to EduVerse. Let us learn science in English.">▶ Nghe thử</button></p>' +
        '<h2 class="hm-sub"><span class="vi">Nhận dạng giọng nói (Luyện nói)</span></h2>' +
        '<label class="stg__row"><input type="checkbox" data-stg="asr"' + (window.SpeakCheck && window.SpeakCheck.consent() ? ' checked' : '') + '> <span>Cho phép trình duyệt nhận dạng giọng nói để kiểm tra em nói có rõ không. Trên nhiều máy, giọng nói được gửi tới dịch vụ của hãng trình duyệt; EduVerse không ghi âm, không lưu.</span></label></section>';
    } else if (tab === 'ngoai-tuyen' && window.Offline) {
      body = window.Offline.panelOffline();
    } else if (tab === 'du-lieu' && window.Offline) {
      body = window.Offline.panelData();
    } else {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      body = '<section class="adm__box stg"><h2 class="hm-sub"><span class="vi">Giao diện</span><span class="en" lang="en">Appearance</span></h2>' +
        '<fieldset class="stg__fs"><legend>Chế độ màu</legend>' +
        '<label class="stg__chip"><input type="radio" name="stg-theme" value="light" data-stg="theme"' + (dark ? '' : ' checked') + '> <span>☀️ Sáng</span></label>' +
        '<label class="stg__chip"><input type="radio" name="stg-theme" value="dark" data-stg="theme"' + (dark ? ' checked' : '') + '> <span>🌙 Tối</span></label></fieldset>' +
        '<fieldset class="stg__fs"><legend>Cỡ chữ khi đọc sách</legend>' + SCALES.map((x) => '<label class="stg__chip"><input type="radio" name="stg-scale" value="' + x + '" data-stg="scale"' + (state.scale === x ? ' checked' : '') + '> <span>' + Math.round(x * 100) + '%</span></label>').join('') + '</fieldset></section>';
    }
    $app.innerHTML = navHTML(null) + '<main id="main" class="shop stgpg"><header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Trang chủ</a><span aria-hidden="true">›</span><span aria-current="page">Cài đặt</span></nav></header>' +
      '<h1 class="lessons__title stt__h"><span class="vi">Cài đặt</span><span class="en" lang="en">Settings</span></h1>' + setTabsHTML(tab) + body + '</main>';
    if (tab === 'ngoai-tuyen' && window.Offline) window.Offline.fillOffline($('[data-off]'));
    window.scrollTo(0, 0);
  }
  document.addEventListener('input', (e) => {
    const t = e.target; if (!t.dataset || !t.dataset.stg || !window.Prefs) return;
    if (t.dataset.stg === 'vol') { window.Prefs.setVol(t.value); const o = $('[data-stg-out="vol"]'); if (o) o.textContent = t.value + '%'; }
    if (t.dataset.stg === 'rate') { window.Prefs.setRateMul(t.value); const o = $('[data-stg-out="rate"]'); if (o) o.textContent = String(window.Prefs.rateMul()).replace('.', ',') + '×'; }
  });
  document.addEventListener('change', (e) => {
    const t = e.target; if (!t.dataset || !t.dataset.stg) return;
    const P = window.Prefs, k = t.dataset.stg;
    if (k === 'sound' && P) { P.setSound(t.checked); $$('[data-sfx]').forEach((x) => { x.textContent = t.checked ? '🔊' : '🔇'; x.setAttribute('aria-pressed', String(t.checked)); }); toast(t.checked ? 'Đã bật âm thanh.' : 'Đã tắt âm thanh.'); }
    else if (k === 'kind' && P) { P.setKind(t.value); P.test(); }
    else if (k === 'vol' && P) P.test();
    else if (k === 'asr' && window.SpeakCheck) { window.SpeakCheck.setConsent(t.checked); toast(t.checked ? 'Đã cho phép nhận dạng giọng nói.' : 'Đã tắt nhận dạng giọng nói.'); }
    else if (k === 'voice' && P) { P.setVoiceName(t.value); toast(t.value ? 'Giọng đọc: ' + t.value.replace(/^Microsoft\s+/i, '') + '.' : 'Tự chọn giọng tốt nhất.'); }
    else if (k === 'accent') { setAccent(t.value); if (P) P.setVoiceName(''); const sel = $('[data-stg="voice"]'); if (sel) sel.value = ''; }
    else if (k === 'theme') { const dark = t.value === 'dark'; document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light'); try { window.localStorage.setItem('eduverse_theme', dark ? 'dark' : 'light'); } catch (er) { /* bỏ qua */ } }
    else if (k === 'scale') { state.scale = Number(t.value); store.set('scale', state.scale); document.documentElement.style.setProperty('--scale', String(state.scale)); toast('Cỡ chữ: ' + Math.round(state.scale * 100) + '%.'); }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-stg-test="sfx"]'); if (!b) return;
    if (!window.Prefs || !window.Prefs.test()) toast('Âm thanh đang tắt hoặc máy chặn phát âm thanh.');
  });

  function renderTeacherAssign() {
    setView('lessons', 'Giao bài | EduVerse');
    const c = window.Classroom && window.Classroom.page(null);
    $app.innerHTML = navHTML(null) + '<main id="main" class="lessons tasg"><header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Góc giáo viên</a><span aria-hidden="true">›</span><span>Giao bài</span></nav>' +
      '<h1 class="lessons__title"><span class="vi">Giao bài và chấm điểm</span><span class="en" lang="en">Assign and mark</span></h1></header>' + (c ? c.html : '') + '</main>';
    if (c) c.mount($app);
  }

  function renderHome() {
    setView('home', 'EduVerse – Học liệu số song ngữ Việt – Anh');
    if (window.Roles && window.Roles.isTeacher && window.Roles.isTeacher()) { renderTeacherHome(); return; }

    const P = window.Practice;
    const sm = P ? P.summary() : { xp: 0, level: 1, streak: 0 };
    const nvShown = false;   /* Ngữ văn 9 đã bỏ khỏi giao diện */
    const lessonsOf = (g) => g.topics.reduce((acc, t) => acc.concat(t.lessons), []).filter((l) => l.content && D.lessons[l.content]);
    const doneOf = (l) => { const b = P && P.best(l.content); return !!(b && b['cuoi-tiet']); };

    /* Tuần này: ô nào đã học (đọc từ tiến độ của chính người dùng) */
    let days = [];
    try { const pr = JSON.parse(window.localStorage.getItem('sgk.prog')); days = (pr && pr.days) || []; } catch (e) { days = []; }
    const fmt = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const now = new Date(), mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    const WK = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    const week = WK.map((n, i) => {
      const d = new Date(mon); d.setDate(mon.getDate() + i);
      const hit = days.indexOf(fmt(d)) >= 0, today = fmt(d) === fmt(now);
      return '<li class="wk' + (hit ? ' is-hit' : '') + (today ? ' is-today' : '') + '"><span class="wk__d">' + (hit ? '✓' : d.getDate()) + '</span><span class="wk__n">' + n + '</span></li>';
    }).join('');

    const who = (window.Auth && window.Auth.user && window.Auth.user()) || null;
    const hello = who ? 'Chào ' + esc(String(who.name || who.username).trim().split(/\s+/).pop()) + '!' : 'Chào bạn!';

    /* Thẻ "Học tiếp": bài gần nhất, hoặc bài đầu tiên của Tin học 9. */
    const ld = window.Duo && window.Duo.last();
    let gg = ld && D.grades.find((x) => x.slug === ld.g);
    let ll = gg && findLesson(gg, ld.l);
    const resume = !!(ll && ll.content && D.lessons[ll.content]);
    const GN = window.Grade ? window.Grade.cur() : '9';
    if (!resume) { gg = D.grades.find((x) => x.slug === 'lop-' + GN) || D.grades.find((x) => x.slug === 'lop-9'); ll = gg && lessonsOf(gg)[0]; }
    if (!(gg && ll)) { gg = D.grades.find((x) => x.slug === 'lop-9'); ll = gg && lessonsOf(gg)[0]; }
    let hero = '';
    if (gg && ll) {
      const all = lessonsOf(gg), done = all.filter(doneOf).length, pct = all.length ? Math.round(done / all.length * 100) : 0;
      hero = '<a class="hero3 hero3--fish" href="#/' + gg.slug + '/' + ll.slug + '">' + (window.HinhVe ? window.HinhVe.canh('linhvat', 'hero3__fish') : '') +
        (resume ? '<span class="hero3__hi">Học tiếp bài đang dở</span>' : '') +
        '<span class="hero3__t">Bài ' + esc(ll.number) + '. ' + esc(ll.vi) + '</span>' +
        '<span class="hero3__en en" lang="en">' + esc(ll.en || '') + '</span>' +
        '<span class="hero3__foot"><span class="hero3__sub">' + esc(gg.short || gg.subject) + ' ' + esc(gg.id) + '</span>' +
        '<span class="hero3__go" aria-label="' + (resume ? 'Học tiếp' : 'Bắt đầu học') + '"><i aria-hidden="true">▶</i></span></span>' +
        '<span class="hero3__bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span></a>';
    }

    const SUBJ = { 'lop-': ['info', '💻'], 'toan-': ['math', '📐'], 'khtn-': ['sci', '🔬'], 'nv-': ['lit', '📖'] };
    const tiles = ['lop-' + GN, 'toan-' + GN, 'khtn-' + GN, 'nv-9'].filter((sl, i) => i < 3 || GN === '9').map((sl) => D.grades.find((x) => x.slug === sl)).filter((g) => g && (g.slug !== 'nv-9' || nvShown)).map((g) => {
      const all = lessonsOf(g), done = all.filter(doneOf).length, pct = all.length ? Math.round(done / all.length * 100) : 0;
      const nxt = all.find((l) => !doneOf(l));
      const k = SUBJ[g.slug.replace(/\d+$/, '')] || ['info', '📘'];
      return '<li><a class="sj sj--' + k[0] + '" href="#/' + g.slug + '">' +
        '<span class="sj__ico" aria-hidden="true">' + (window.HinhVe ? window.HinhVe.mon({ info: 'tin', math: 'toan', sci: 'hoa' }[k[0]] || 'tin') : k[1]) + '</span>' +
        '<span class="sj__t"><b>' + esc(g.subject.replace(/\s*\d+$/, '')) + ' ' + g.id + '</b></span>' +
        '<span class="ring" style="--p:' + pct + '" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="Tiến độ"><b>' + pct + '%</b></span>' +
        '<span class="sj__n">' + (!all.length ? 'Sắp có' : nxt ? 'Tiếp theo: Bài ' + esc(nxt.number) : 'Đã học hết') + '</span></a></li>';
    }).join('') + (true ? '' : '<li><button type="button" class="sj sj--add" data-nvtoggle><span class="sj__ico" aria-hidden="true">＋</span><span class="sj__t"><b>Ngữ văn 9</b><small>Thêm môn (thử nghiệm)</small></span></button></li>');

    const L9 = D.grades.find((x) => x.slug === 'lop-9'), anyL = (gg && ll) ? gg.slug + '/' + ll.slug : (L9 && lessonsOf(L9)[0] ? 'lop-9/' + lessonsOf(L9)[0].slug : 'lop-9');
    const tools = [
      ['📝', 'Luyện tập', 'Practice', '#/lop-9/luyen-tap'],
      ['🎮', 'Trò chơi', 'Games', '#/' + anyL + '/tro-choi'],
      ['🏆', 'Xếp hạng', 'Leaderboard', '#/' + anyL + '/xep-hang']
    ].map((t) => '<li><a class="tl" href="' + t[3] + '"><span class="tl__i" aria-hidden="true">' + t[0] + '</span><span class="tl__t"><b>' + t[1] + '</b><small class="en" lang="en">' + t[2] + '</small></span></a></li>').join('');

    const chips = [6, 7, 8, 9].map((n) => n === 9
      ? '<li><a class="gchip is-on" href="#/lop-9">Lớp 9</a></li>'
      : '<li><a class="gchip" href="#/khoi-' + n + '">Lớp ' + n + '</a></li>').join('');

    /* Con đường học: các bài kế tiếp của môn đang học, xếp lượn sóng (ý tưởng "đường học" của app học ngoại ngữ) */
    let path = '';
    if (gg && ll) {
      const all = lessonsOf(gg), firstOpen = all.findIndex((l) => !doneOf(l)), at = firstOpen < 0 ? all.length - 1 : firstOpen, from = Math.max(0, Math.min(at - 1, all.length - 5));
      const SW = [0, 44, 66, 44, 0, -44, -66, -44];
      const nodes = all.slice(from, from + 5).map((l, i) => {
        const cur = from + i === at, dn = doneOf(l);
        const st = cur ? 'is-cur' : dn ? 'is-done' : 'is-next';
        return '<li class="pn ' + st + '" style="--sw:' + SW[i % 8] + 'px"><a class="pn__a" href="#/' + gg.slug + '/' + l.slug + '" aria-label="Bài ' + esc(l.number) + ': ' + esc(l.vi) + (dn ? ' (đã học)' : '') + '">' +
          (cur ? '<span class="pn__tip" aria-hidden="true">BẮT ĐẦU</span>' : '') +
          '<span class="pn__c" aria-hidden="true">' + (dn ? '✓' : cur ? '▶' : esc(l.number)) + '</span>' +
          '<span class="pn__l"><b>Bài ' + esc(l.number) + '</b><small>' + esc(l.vi) + '</small></span></a></li>';
      }).join('');
      path = '<section class="pth" aria-labelledby="pth-h"><h2 id="pth-h" class="hm-sub"><span class="vi">Con đường học</span><span class="en" lang="en">Your path · ' + esc(gg.short || gg.subject) + ' ' + esc(gg.id) + '</span></h2><ol class="pth__l">' + nodes + '</ol>' +
        '<p class="pth__more"><a href="#/' + gg.slug + '">Xem tất cả bài →</a></p></section>';
    }

    /* Trò chơi: dải thẻ màu (ý tưởng "học mà chơi") */
    let games = '';
    if (P && P.modes) {
      const GC = ['#1cb0f6', '#ff9600', '#58cc02', '#ce82ff', '#ff4b4b', '#14b8a6', '#6c4be8'];
      const ids = Object.keys(P.modes).filter((m) => P.modes[m].game && !P.modes[m].hidden);
      if (ids.length) {
        games = '<section class="hm-games" aria-labelledby="gm-h"><h2 id="gm-h" class="hm-sub"><span class="vi">Học mà chơi</span><span class="en" lang="en">Play to learn</span></h2><ul class="gms">' +
          ids.map((m, i) => '<li><a class="gm" style="--c:' + GC[i % GC.length] + '" href="#/' + anyL + '/' + m + '"><span class="gm__i" aria-hidden="true">' + (P.modes[m].icon || '🎮') + '</span><b>' + esc(P.modes[m].vi) + '</b></a></li>').join('') + '</ul></section>';
      }
    }

    const quests = window.Quests ? window.Quests.side() : '';

    /* Trang Học: MỘT việc là chọn sách để đọc. Lộ trình nằm trong mục lục của từng cuốn (chương → bài),
       bài tập ở cuối mỗi bài. Không đặt trò chơi, xếp hạng, mạng xã hội trên màn này. */
    $app.innerHTML = navHTML(null) +
      '<main id="main" class="home home--v5">' +
        '<section class="h5-top"><h1 class="hm-h"><span class="vi">Hôm nay học gì nào?</span><span class="en" lang="en">What shall we learn today?</span></h1>' +
          (hero ? '<p class="h5-lab">' + (resume ? 'Đọc tiếp bài đang học' : 'Bắt đầu từ bài đầu tiên') + '</p>' + hero : '') + '</section>' +
        '<section aria-labelledby="subj-h"><h2 id="subj-h" class="hm-sub"><span class="vi">Sách của bạn</span><span class="en" lang="en">Your books</span></h2>' +
          '<ul class="sjs">' + tiles + '</ul></section>' +
        '<footer class="foot"><p>EduVerse là học liệu số song ngữ phục vụ học tập. Nội dung bài học được biên soạn lại theo mục tiêu của chương trình, không phải bản sao của sách in.</p></footer>' +
      '</main>';
    void week; void tools; void chips; void path; void games; void quests; void hello; void sm;

    /* Bảng xếp hạng: lấy từ máy chủ (khi bật ☁), mỗi người một "thanh tên" riêng; bấm để mở bảng lớn */
    (function rankBoard() {
      const box = $('[data-rank]'); if (!box) return;
      const C = window.Coins, me = window.Auth && window.Auth.user && window.Auth.user();
      const locals = (window.Auth && window.Auth.users && window.Auth.users()) || [];
      const mine = (u) => !!(me && (u.nick === me.username || u.nick === me.nick || u.nick === me.name));
      const withLocal = (u) => { const l = mine(u) ? me : locals.find((x) => x.username === u.nick || x.name === u.nick || x.nick === u.nick); return l ? Object.assign({}, u, { avatar: l.avatar || u.avatar, hue: typeof l.hue === 'number' ? l.hue : u.hue, plate: l.plate || u.plate, frame: l.frame || u.frame }) : u; };
      const paintMe = () => {
        const box2 = $('[data-rank]'); const slot = box2 && $('[data-rank-me]', box2), m = window.Auth && window.Auth.user && window.Auth.user();
        if (!slot || !m || !C) return;
        const sm0 = P ? P.summary() : { xp: 0 };
        if (window.__rkIn) { slot.innerHTML = ''; return; }      /* bạn đã có trong danh sách bên dưới: không vẽ thẻ trùng */
        slot.innerHTML = '<p class="rk__melabel">Của bạn <small>· chưa nằm trong top 5</small></p>' + C.row({ nick: m.name, avatar: m.avatar, hue: m.hue, plate: m.plate, frame: m.frame, xp: sm0.xp }, { tag: 'div', me: true });
      };
      paintMe();
      /* Khi hồ sơ được kéo về từ máy chủ (sau khi trang đã vẽ), vẽ lại thẻ của bạn */
      if (window.__rkMe) window.removeEventListener('eduverse-profile', window.__rkMe);
      window.__rkMe = paintMe; window.addEventListener('eduverse-profile', paintMe);
      const list = $('[data-rank-list]', box);
      if (!window.Cloud || !window.Cloud.leaderboard || !C) { list.innerHTML = '<li class="rk__empty">Đăng nhập và vào lớp (Nhóm học) để xem bảng xếp hạng của lớp.</li>'; return; }
      window.Cloud.leaderboard().then((r) => {
        if (r && r.status === 401) { list.innerHTML = '<li class="rk__empty">Đăng nhập và vào lớp (Nhóm học) để xem bảng xếp hạng của lớp.</li>'; return; }
        if (!r || !r.ok || !r.top || !r.top.length) { list.innerHTML = '<li class="rk__empty">Lớp của bạn chưa có ai trên bảng. Làm bài để lên bảng.</li>'; return; }
        /* Máy chủ có thanh tên/viền của bạn mà máy chưa có (chưa kéo hồ sơ về): lấy về để thẻ của bạn và ảnh trên thanh đầu trang cũng hiện */
        try {
          const sv = r.top.find(mine), cu = window.Auth && window.Auth.user && window.Auth.user(), pt = {};
          if (sv && cu) { if (sv.plate && !cu.plate) pt.plate = sv.plate; if (sv.frame && !cu.frame) pt.frame = sv.frame; if (Object.keys(pt).length) window.Auth.update(pt); }
        } catch (e) { /* bỏ qua */ }
        const top = r.top.map(withLocal);
        list.innerHTML = top.slice(0, 5).map((u, i) => C.row(u, { rank: i, me: mine(u) })).join('');
        window.__rkIn = top.slice(0, 5).some(mine);
        Array.prototype.forEach.call(list.querySelectorAll('.is-me'), (el) => { const t = document.createElement('i'); t.className = 'rk__you'; t.textContent = 'Bạn'; el.appendChild(t); });
        paintMe();
        const more = $('[data-rank-open]', box); more.hidden = false;
        const open = () => openRankModal(top, mine);
        more.onclick = () => { window.location.hash = '#/xep-hang'; }; list.onclick = more.onclick;
      }).catch(() => { list.innerHTML = '<li class="rk__empty">Chưa tải được bảng xếp hạng.</li>'; });
    })();

    window.scrollTo(0, 0);
  }

  /* ---------- Trang Xếp hạng: 3 bảng (XP, được yêu thích, đóng góp học liệu) ---------- */
  function renderRank() {
    setView('lessons', 'Xếp hạng | EduVerse');
    const C = window.Coins, me = window.Auth && window.Auth.user && window.Auth.user();
    const mine = (u) => !!(me && (u.nick === me.username || u.nick === me.nick || u.nick === me.name));
    const TABS = [['xp', '⭐', 'XP']];   /* 23/12: bỏ bảng Yêu thích và Đóng góp */
    let cur = 'xp', data = null;
    $app.innerHTML = navHTML(null) + '<main id="main" class="home rkpg"><h1 class="hm-h"><span class="vi">Xếp hạng</span></h1>' +
      '<div class="rkpg__tabs" role="tablist" hidden>' + TABS.map((t) => '<button type="button" role="tab" class="rkpg__t' + (t[0] === cur ? ' is-on' : '') + '" data-rk="' + t[0] + '">' + t[1] + ' ' + t[2] + '</button>').join('') + '</div>' +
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
  /* ---------- Trang quản trị (chỉ tài khoản admin; máy chủ kiểm tra lại mọi thao tác) ---------- */
  function renderAdmin() {
    setView('lessons', 'Quản trị | EduVerse');
    const me = window.Auth && window.Auth.user && window.Auth.user(), C = window.Coins;
    const shell = (inner) => { $app.innerHTML = navHTML(null) + '<main id="main" class="shop adm"><header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Trang chủ</a><span aria-hidden="true">›</span><span aria-current="page">Quản trị</span></nav><h1 class="lessons__title"><span class="vi">Quản trị</span><span class="en" lang="en">Admin</span></h1></header>' + inner + '</main>'; window.scrollTo(0, 0); };
    if (!me || !me.admin) { shell('<p class="shp__note">Trang này chỉ dành cho tài khoản quản trị.</p>'); return; }
    if (!window.Cloud || !window.Cloud.enabled()) { shell('<p class="shp__note">Hãy bật ☁ (nút góc trái dưới) và đăng nhập đám mây bằng tài khoản quản trị để quản lý tài khoản.</p>'); return; }
    shell('<p class="shp__note">Đang tải danh sách tài khoản…</p>');
    let users = [], q = '', mi = { rank: 2, style: false, creates: ['student', 'teacher'] };
    const ago = (t) => { if (!t) return '—'; const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? 'hôm nay' : d + ' ngày trước'; };
    const roleVi = (u) => (u.is_admin | 0) >= 3 ? '👑 Chủ' : u.is_admin == 2 ? '💻 Dev' : u.is_admin ? '🛠️ Admin' : u.role === 'teacher' ? '👩‍🏫 Giáo viên' : '👨‍🎓 Học sinh';
    const KV = { student: 'Học sinh', teacher: 'Giáo viên', admin: 'Admin', dev: 'Dev' };
    const kindOf = (u) => u.is_admin == 2 ? 'dev' : u.is_admin ? 'admin' : u.role === 'teacher' ? 'teacher' : 'student';
    const msg = (t, bad) => { const m = $('[data-adm-msg]'); if (m) { m.textContent = t; m.className = 'adm__msg' + (bad ? ' is-bad' : ''); } };
    function draw() {
      const list = users.filter((u) => !q || (u.username + ' ' + u.name).toLowerCase().indexOf(q) >= 0);
      const rows = list.map((u) => '<tr><td><b>' + esc(u.name) + '</b><br><small>@' + esc(u.username) + '</small></td><td>' + roleVi(u) + '</td><td>' + (u.xp | 0) + '</td><td>' + ago(u.last_login) + '</td><td><button type="button" class="btn btn--sm btn--ghost" data-adm-edit="' + esc(u.username) + '">' + (u.self ? 'Xem' : 'Sửa') + '</button></td></tr>').join('');
      $app.querySelector('[data-adm-body]').innerHTML = rows || '<tr><td colspan="5">Không có tài khoản nào.</td></tr>';
      $app.querySelector('[data-adm-n]').textContent = users.length + ' tài khoản (' + users.filter((u) => u.role === 'teacher' && !u.is_admin).length + ' giáo viên)';
    }
    function load() {
      window.Cloud.admin('GET', '/users').then((r) => {
        if (!r.ok) { shell('<p class="shp__note">' + esc(r.error || 'Không tải được danh sách.') + '</p>'); return; }
        users = r.users || []; if (r.me) mi = r.me;
        shell('<section class="adm__box"><h2 class="hm-sub"><span class="vi">Tạo tài khoản</span><span class="en" lang="en">Bạn tạo được: ' + mi.creates.map((k) => KV[k]).join(', ') + '</span></h2><form class="adm__form" data-adm-new autocomplete="off">' +
          '<label>Họ và tên<input name="name" type="text" maxlength="50" required></label><label>Tên đăng nhập<input name="username" type="text" maxlength="20" autocapitalize="off" spellcheck="false" required></label>' +
          '<label>Cấp tài khoản<select name="role">' + mi.creates.map((k) => '<option value="' + k + '"' + (k === 'teacher' ? ' selected' : '') + '>' + KV[k] + '</option>').join('') + '</select></label><label>Mật khẩu (từ 6 kí tự, có chữ và số)<input name="pin" type="text" minlength="6" maxlength="64" autocomplete="off" required></label><button type="submit" class="btn btn--primary">Tạo tài khoản</button></form><p class="adm__msg" data-adm-msg role="status"></p></section>' +
          '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Tài khoản</span><span class="en" lang="en" data-adm-n></span></h2><input class="adm__q" type="search" placeholder="Tìm theo tên hoặc tên đăng nhập" data-adm-q>' +
          '<div class="adm__wrap"><table class="adm__t"><thead><tr><th>Tài khoản</th><th>Vai trò</th><th>XP</th><th>Đăng nhập cuối</th><th></th></tr></thead><tbody data-adm-body></tbody></table></div></section>');
        draw();
        window.Cloud.admin('GET', '/reports').then((z) => {
          if (!z || !z.ok) return; const main = $app.querySelector('main'); if (!main) return;
          const box = document.createElement('section'); box.className = 'adm__box';
          box.innerHTML = '<h2 class="hm-sub"><span class="vi">Tin nhắn bị báo cáo</span><span class="en" lang="en">' + z.reports.length + ' chưa xử lý</span></h2>' + (z.reports.length ? '<ul class="fr__list">' + z.reports.map((x) => '<li class="fr__card fr__rep"><span><b>' + esc(x.target) + '</b> bị <b>' + esc(x.reporter) + '</b> báo cáo' + (x.reason ? ': ' + esc(x.reason) : '') + '<br><q>' + esc(x.snippet) + '</q></span><button type="button" class="btn btn--ghost btn--sm" data-rep-done="' + x.id + '">Đã xử lý</button></li>').join('') + '</ul>' : '<p class="shp__note">Chưa có báo cáo nào.</p>');
          main.appendChild(box);
          box.onclick = (e) => { const b = e.target.closest('[data-rep-done]'); if (b) window.Cloud.admin('POST', '/report-done', { id: Number(b.dataset.repDone) }).then(() => { b.closest('li').remove(); }); };
        });
      });
    }
    const opt = (v, l, cur) => '<option value="' + esc(v) + '"' + (String(cur == null ? '' : cur) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>';
    function edit(un) {
      const u = users.find((x) => x.username === un); if (!u) return;
      const items = C ? C.items : [];
      const av = (C ? C.freeAv : []).concat(items.filter((i) => i.kind === 'avatar').map((i) => i.val));
      const pl = items.filter((i) => i.kind === 'plate'), fr = items.filter((i) => i.kind === 'frame');
      const d = document.createElement('dialog'); d.className = 'rkmodal adm__dlg';
      d.innerHTML = '<form method="dialog" class="adm__edit" data-adm-save><h3>' + (u.self ? 'Tài khoản của bạn' : 'Sửa') + ' @' + esc(u.username) + '</h3><p class="adm__info">' + roleVi(u) + ' · ' + (u.xp | 0) + ' XP · tạo ' + (u.created_at ? new Date(u.created_at).toLocaleDateString('vi-VN') : '—') + ' · đăng nhập cuối ' + ago(u.last_login) + '</p>' +
        '<label>Họ và tên<input name="name" type="text" maxlength="50" value="' + esc(u.name) + '" required></label>' +
        '<label>Cấp<select name="role"' + (u.self ? ' disabled' : '') + '>' + (u.self ? opt(kindOf(u), KV[kindOf(u)] || 'Chủ', kindOf(u)) : mi.creates.map((k) => opt(k, KV[k], kindOf(u))).join('')) + '</select></label>' +
        (mi.style ? '' : '<p class="adm__info">Avatar, màu nền ảnh và viền chỉ dev hoặc chủ mới sửa được.</p>') + '<label>Ảnh đại diện<select name="avatar"' + (mi.style ? '' : ' disabled') + '>' + opt('', '(chữ cái đầu)', u.avatar) + av.map((a) => opt(a, a, u.avatar)).join('') + '</select></label>' +
        '<label>Màu nền ảnh<select name="hue"' + (mi.style ? '' : ' disabled') + '>' + opt('', '(mặc định)', u.hue) + (C ? C.hueCss.map((c, i) => opt(i, 'Màu ' + (i + 1), u.hue)).join('') : '') + '</select></label>' +
        '<label>Thanh tên<select name="plate">' + opt('', '(không có)', u.plate) + pl.map((i) => opt(i.val, i.vi, u.plate)).join('') + (C ? C.ach.filter((x) => x.plate).map((x) => opt(x.plate[0], x.plate[1] + ' (thành tích)', u.plate)).join('') : '') + opt('rainbow', 'Cầu vồng chảy', u.plate) + '</select></label>' +
        '<label>Viền ảnh<select name="frame"' + (mi.style ? '' : ' disabled') + '>' + opt('', '(không có)', u.frame) + fr.map((i) => opt(i.val, i.vi, u.frame)).join('') + opt('rbneon', 'Neon đôi cầu vồng (đặc biệt)', u.frame) + '</select></label>' +
        '<label>Đặt lại mật khẩu (bỏ trống nếu giữ nguyên)<input name="pin" type="text" minlength="6" maxlength="64" autocomplete="off"></label>' +
        '<p class="adm__msg" data-adm-dmsg role="status"></p><div class="adm__act"><button type="submit" class="btn btn--primary">Lưu</button><button type="button" class="btn btn--ghost" data-adm-close>Đóng</button>' +
        (u.self ? '' : '<button type="button" class="btn btn--sm adm__del" data-adm-del>Xoá tài khoản</button>') + '</div></form>';
      document.body.appendChild(d); d.showModal();
      const dm = (t, bad) => { const m = d.querySelector('[data-adm-dmsg]'); m.textContent = t; m.className = 'adm__msg' + (bad ? ' is-bad' : ''); };
      d.addEventListener('close', () => d.remove());
      d.querySelector('[data-adm-close]').onclick = () => d.close();
      d.querySelector('[data-adm-save]').onsubmit = (e) => {
        e.preventDefault(); const f = e.target.elements;
        const body = { username: u.username, name: f.name.value, plate: f.plate.value };
        if (mi.style) { body.avatar = f.avatar.value; body.hue = f.hue.value === '' ? null : Number(f.hue.value); body.frame = f.frame.value; }
        if (!u.self) body.role = f.role.value;
        if (f.pin.value) body.pin = f.pin.value;
        window.Cloud.admin('POST', '/update', body).then((r) => { if (!r.ok) { dm(r.error || 'Không lưu được.', true); return; } d.close(); msg('Đã lưu @' + u.username + '.'); load(); });
      };
      const del = d.querySelector('[data-adm-del]');
      if (del) del.onclick = () => { if (!window.confirm('Xoá hẳn tài khoản @' + u.username + ' cùng toàn bộ dữ liệu học? Không hoàn tác được.')) return; window.Cloud.admin('POST', '/delete', { username: u.username }).then((r) => { if (!r.ok) { dm(r.error || 'Không xoá được.', true); return; } d.close(); load(); }); };
    }
    if (!window.__admBound) {
      window.__admBound = true;
      document.addEventListener('submit', (e) => {
        const f = e.target.closest && e.target.closest('[data-adm-new]'); if (!f) return;
        e.preventDefault();
        window.Cloud.admin('POST', '/create', { role: f.elements.role.value, name: f.elements.name.value, username: f.elements.username.value, pin: f.elements.pin.value }).then((r) => {
          if (!r.ok) { msg(r.error || 'Không tạo được.', true); return; }
          msg('Đã tạo tài khoản @' + f.elements.username.value.toLowerCase() + '. Gửi tên đăng nhập và mật khẩu cho người đó để đăng nhập bằng ☁.'); f.reset(); window.__admReload && window.__admReload();
        });
      });
      document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-adm-edit]'); if (b && window.__admEdit) window.__admEdit(b.dataset.admEdit); });
      document.addEventListener('input', (e) => { if (e.target.matches && e.target.matches('[data-adm-q]') && window.__admQ) window.__admQ(e.target.value); });
    }
    window.__admReload = load; window.__admEdit = edit; window.__admQ = (v) => { q = v.trim().toLowerCase(); draw(); };
    load();
  }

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
      (bd.bonus ? row('🪙', 'Xu rơi nhặt được', bd.bonus, 'Cứ 5–10 phút có một đồng xu rơi trên màn hình, bấm vào để nhặt 10 xu') : row('🪙', 'Xu rơi', 0, 'Cứ 5–10 phút có một đồng xu rơi trên màn hình, bấm vào để nhặt 10 xu')) +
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
    const cells = C.ach.map((x) => {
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

  function practiceBar(g) {
    if (!window.Practice) return '';
    const p = window.Practice.summary();
    return '<p class="pbar"><span class="pbar__st"><b>' + window.Num.fmt(p.xp) + '</b> XP</span><span class="pbar__st">Cấp <b>' + p.level + '</b></span><span class="pbar__st"><b>' + p.streak + '</b> ngày liên tiếp</span>' +
      '<a class="btn btn--primary btn--sm" href="#/' + g.slug + '/luyen-tap">' + ICON.check + '<span>Luyện tập và xếp hạng</span></a></p>';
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
      $app.innerHTML = navHTML(g.slug) + W.shell(g, lesson, tab, '<main id="main" class="lessons practice ws__main">' + pg.html + '</main>');
      W.mount(document, g, lesson);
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

  /* Sách: MÀN 1 = danh sách chủ đề (ít chữ); bấm một chủ đề → MÀN 2 = các bài của chủ đề đó; bấm bài → đọc. */
  function renderGrade(g, ti) {
    setView('lessons', g.subject + ' | EduVerse');
    state.gradeCur = g;
    const ready = (l) => !!(l.content && D.lessons[l.content]);
    const crumbs = (extra) => '<nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Trang chủ</a>' + ICON.right +
      (extra ? '<a href="#/' + g.slug + '">' + esc(g.subject) + '</a>' : '<span aria-current="page">' + esc(g.subject) + '</span>') + '</nav>';
    if (ti == null || !g.topics[ti]) {
      const items = g.topics.map((t, k) => {
        const n = t.lessons.length, r = t.lessons.filter(ready).length;
        return '<li><a class="tpc" href="#/' + g.slug + '/chu-de-' + (k + 1) + '"' + (r ? '' : ' aria-disabled="true"') + '>' +
          '<span class="tpc__n">' + (k + 1) + '</span><span class="tpc__t">' + esc(t.vi) + '</span>' +
          '<span class="tpc__c">' + (r === n ? n + ' bài' : r + '/' + n + ' bài') + '</span>' + ICON.right + '</a></li>';
      }).join('');
      $app.innerHTML = navHTML(g.slug) + '<main id="main" class="lessons lessons--topics"><header class="lessons__head">' + crumbs() +
        '<h1 class="lessons__title"><span class="vi">' + esc(g.subject) + '</span></h1></header>' +
        '<ol class="tpcs">' + items + '</ol></main>';
      window.scrollTo(0, 0);
      return;
    }
    const t = g.topics[ti];
    const rows = t.lessons.map((l) => ready(l)
      ? '<li><a class="lsn" href="#/' + g.slug + '/' + l.slug + '"><span class="lsn__n">' + esc(l.number) + '</span><span class="lsn__t">' + esc(l.vi) + '</span><span class="btn btn--primary btn--sm lsn__go">Đọc</span></a></li>'
      : '<li><span class="lsn is-soon"><span class="lsn__n">' + esc(l.number) + '</span><span class="lsn__t">' + esc(l.vi) + '</span><span class="lsn__soon">Sắp có</span></span></li>').join('');
    const prev = ti > 0 ? '<a class="btn btn--ghost btn--sm" href="#/' + g.slug + '/chu-de-' + ti + '">' + ICON.left + '<span>Chủ đề ' + ti + '</span></a>' : '';
    const next = ti < g.topics.length - 1 ? '<a class="btn btn--ghost btn--sm" href="#/' + g.slug + '/chu-de-' + (ti + 2) + '"><span>Chủ đề ' + (ti + 2) + '</span>' + ICON.right + '</a>' : '';
    $app.innerHTML = navHTML(g.slug) + '<main id="main" class="lessons lessons--topic"><header class="lessons__head">' + crumbs('Chủ đề ' + (ti + 1)) +
      '<p class="tpc__kick">Chủ đề ' + (ti + 1) + '</p><h1 class="lessons__title"><span class="vi">' + esc(t.vi) + '</span></h1></header>' +
      '<ol class="lsns">' + rows + '</ol><nav class="tpc__nav" aria-label="Chủ đề khác">' + prev + next + '</nav></main>';
    window.scrollTo(0, 0);
  }
  /* Môn học có hai cách xem: Lộ trình (kiểu Duolingo, mặc định) và Danh sách bài. */
  /* Học nhanh xong: cập nhật lộ trình và thẻ XP của trang môn học. */
  document.addEventListener('duo:closed', () => {
    const g = state.gradeCur, gp = $('#gpath .gp');
    if (!g || !gp || !window.Duo) return;
    gp.outerHTML = window.Duo.pathHTML(g);
    const pb = $('.pbar'); if (pb) pb.outerHTML = practiceBar(g);
  });
  function gradeView() { return store.get('gradeView', 'path') === 'list' ? 'list' : 'path'; }
  function applyGradeView() {
    const v = gradeView();
    const m = $('main.lessons'); if (!m) return;
    m.classList.toggle('lessons--path', v === 'path' && !!window.Duo);
    m.classList.toggle('lessons--list', v !== 'path' || !window.Duo);
    $$('[data-gview]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.gview === v)));
  }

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
  const OFF = { social: true, shop: false, groups: true, contest: true };   /* 23/12: bật lại Cửa hàng theo yêu cầu */
  document.body.classList.toggle('no-shop', OFF.shop);
  /* Gỡ mọi liên kết tới tính năng đang tắt ở bất kì trang nào (trang chủ, Học liệu, hồ sơ…), không chỉ ở menu. */
  const OFF_RE = new RegExp('^#/(' + [OFF.social ? 'dien-dan|ban-be|nhan-tin|nguoi-dung' : '', OFF.groups ? 'nhom|bai-nhom' : '', OFF.contest ? 'cuoc-thi' : '', OFF.shop ? 'cua-hang/?$|cua-hang/(avatar|vien|thanh-ten|mau|kiem-xu)' : ''].filter(Boolean).join('|') + ')');
  function stripOff(root) {
    if (!OFF.social && !OFF.shop && !OFF.groups && !OFF.contest) return;
    (root || document).querySelectorAll('a[href^="#/"]').forEach((a) => {
      if (!OFF_RE.test(a.getAttribute('href'))) return;
      const li = a.closest('li'); a.remove();
      if (li && !li.textContent.trim()) li.remove();
    });
  }
  new MutationObserver(() => stripOff(document.getElementById('app'))).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });

  function route() {
    if (window.Authored) window.Authored.refresh();                         /* bài giáo viên soạn: ẩn/hiện theo vai */
    document.body.classList.remove('bar-hidden');
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    /* Bản dự thi tắt diễn đàn, nhắn tin, kết bạn, cửa hàng (CLAUDE.md mục 9). Dữ liệu cũ vẫn giữ, chỉ không mở trang. */
    if ((OFF.social && /^(dien-dan|nhan-tin|ban-be|nguoi-dung)$/.test(parts[0] || '')) || (OFF.groups && /^(nhom|bai-nhom)$/.test(parts[0] || '')) || (OFF.contest && parts[0] === 'cuoc-thi')) { toast('Tính năng này đang tắt để bảo vệ học sinh.'); try { window.history.replaceState(null, '', '#/'); } catch (e) { /* bỏ qua */ } parts.length = 0; }
    if (OFF.shop && parts[0] === 'cua-hang' && parts[1] !== 'thanh-tich') { try { window.history.replaceState(null, '', '#/cua-hang/thanh-tich'); } catch (e) { /* bỏ qua */ } parts[1] = 'thanh-tich'; }
    const g = parts[0] && D.grades.find((x) => x.slug === parts[0]);

    if (parts[0] === 'cua-hang') { renderShop(); return; }
    if (parts[0] === 'xep-hang') { renderRank(); return; }
    if (parts[0] === 'quan-tri') { renderAdmin(); return; }
    if ((parts[0] === 'nguoi-dung' || parts[0] === 'ban-be' || parts[0] === 'nhan-tin') && window.Friends) { setView('lessons', (parts[0] === 'nhan-tin' ? 'Nhắn tin' : parts[0] === 'ban-be' ? 'Bạn bè' : 'Hồ sơ') + ' | EduVerse'); window.Friends.render(parts, { app: $app, nav: navHTML, toast: toast, esc: esc }); return; }
    if ((parts[0] === 'nhom' || parts[0] === 'bai-nhom') && window.Groups) { setView('lessons', 'Nhóm học | EduVerse'); window.Groups.render(parts, { app: $app, nav: navHTML, toast: toast, esc: esc }); return; }
    if (parts[0] === 'thi-nghiem' && window.ThiNghiem) { setView('lessons', 'Thí nghiệm | EduVerse'); window.ThiNghiem.render(parts, { app: $app, nav: navHTML }); return; }
    if (parts[0] === 'kiem-tra-sgk' && window.KemSach) { setView('lessons', 'Kiểm tra đường dẫn SGK | EduVerse'); $app.innerHTML = navHTML(null) + window.KemSach.kiemTra(); window.scrollTo(0, 0); return; }
    if (parts[0] === 'toi' && window.Toi) { setView('lessons', 'Tôi | EduVerse'); window.Toi.render(parts, { app: $app, nav: navHTML }); return; }
    if (parts[0] === 'giao-tiep' && window.Talk) { setView('lessons', 'Luyện nói | EduVerse'); window.Talk.render(parts, { app: $app, nav: navHTML, toast: toast, esc: esc }); return; }
    if (parts[0] === 'giao-vien' && parts[1] === 'giao-bai') { renderTeacherAssign(); return; }
    if (parts[0] === 'giao-vien' && parts[1] && window.Teacher) { setView('lessons', 'Góc giáo viên | EduVerse'); if (window.Teacher.render(parts[1], $app, navHTML)) return; }
    if (parts[0] === 'giao-vien') { setView('home', 'Góc giáo viên | EduVerse'); renderTeacherHome(); return; }
    if (parts[0] === 'nguon-hoc-lieu' && window.Sources) { setView('lessons', 'Nguồn học liệu | EduVerse'); window.Sources.render(parts, { app: $app, nav: navHTML }); return; }
    if (parts[0] === 'so-tu' && window.Notebook) { setView('lessons', 'Sổ từ vựng | EduVerse'); window.Notebook.render(parts, { app: $app, nav: navHTML, toast: toast, esc: esc }); return; }
    if (parts[0] === 'tu-vung-toan' && window.Vocab) { setView('lessons', 'Từ vựng Toán | EduVerse'); window.Vocab.render(parts, { app: $app, nav: navHTML, toast: toast, esc: esc }); return; }
    if (parts[0] === 'tai-khoan' || parts[0] === 'cai-dat') { renderSettings(parts[1] || 'ho-so'); return; }
    if (parts[0] === 'bai-do' && window.PrePost) { setView('lessons', 'Bài đo | EduVerse'); window.PrePost.student($app, navHTML); return; }
    if (parts[0] === 'luyen-noi' && window.SpeakPage) { setView('lessons', 'Luyện nói | EduVerse'); window.SpeakPage.render(parts, $app, navHTML); window.scrollTo(0, 0); return; }
    if ((parts[0] === 'cuoc-thi' || parts[0] === 'dien-dan' || parts[0] === 'hoc-lieu') && window.Social) { setView('lessons', (parts[0] === 'cuoc-thi' ? 'Cuộc thi' : parts[0] === 'hoc-lieu' ? 'Học liệu' : 'Diễn đàn') + ' | EduVerse'); window.Social.render(parts, { app: $app, nav: navHTML, toast: toast, esc: esc }); return; }
    if (!parts.length || parts[0] === 'nv-9') { renderHome(); return; }
    const grp = window.Levels && window.Levels.group(parts[0]);
    if (grp) { renderLevel(grp); return; }
    if (!g || !g.available) {
      renderHome();
      if (g) toast(g.subject + ' đang được cập nhật. Hiện có thể học Tin học 9.');
      return;
    }
    if (!parts[1]) { renderGrade(g); return; }
    const mt = /^chu-de-(\d+)$/.exec(parts[1]);
    if (mt) { renderGrade(g, Number(mt[1]) - 1); return; }
    if (parts[1] === 'luyen-tap' && window.Practice) { renderPractice(g, null, null); return; }

    const lesson = findLesson(g, parts[1]);
    if (!lesson || !lesson.content || !D.lessons[lesson.content]) {
      renderGrade(g);
      toast('Bài này đang được cập nhật.');
      return;
    }
    /* Bài có phần "đi kèm SGK" (js/data/kem-*.js): Sách · Từ và câu · Thí nghiệm · Luyện tập · Dạy bài này. Trang số (…/56) vẫn mở sách trong app. */
    if (window.KemSach && window.KemSach.route(g, lesson, parts.slice(2), { app: $app, view: (t) => { setView('lessons', t); document.body.classList.add('is-inlesson'); } })) return;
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
    if (say) { Speech.speak(say.dataset.say, say, say.dataset.rate ? Number(say.dataset.rate) : say.classList.contains('say--lg') ? 0.82 : 0.92); return; }

    if (t.closest('[data-close]')) { closeVocab(true); return; }

    const soon = t.closest('[data-soon]');
    if (soon) { toast('Lớp ' + soon.dataset.soon + ' đang được cập nhật. Hiện có thể học Tin học 9.'); return; }

    const moreOpen = $('#more');
    if (moreOpen && moreOpen.open && !t.closest('#more')) moreOpen.open = false;
    if (t.closest('[data-theme-toggle]')) { const dark = document.documentElement.getAttribute('data-theme') !== 'dark'; document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light'); try { window.localStorage.setItem('eduverse_theme', dark ? 'dark' : 'light'); } catch (er) { /* bỏ qua */ } const mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.setAttribute('content', dark ? '#10152a' : '#1f46d0'); return; }
    if (t.closest('[data-open-help]')) { if (moreOpen) moreOpen.open = false; openHelp(); return; }
    if (t.closest('[data-hint-ok]')) {
      state.hintSeen = true; store.set('hintSeen', true);
      const hint = $('.hint'); if (hint) hint.remove();
      return;
    }
    if (t.closest('#toggle-en')) { toggleEn(); return; }

    const gv = t.closest('[data-gview]');
    if (gv) { store.set('gradeView', gv.dataset.gview); applyGradeView(); return; }
    const sc = t.closest('[data-scale]');
    if (sc) { changeScale(Number(sc.dataset.scale)); return; }
    const ac = t.closest('[data-accent]');
    if (ac) { setAccent(ac.dataset.accent); return; }

    if (t.closest('#toc-btn, #flip-toc')) { setToc($('#toc').hidden); return; }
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
  if (window.Authored) window.Authored.load().then((ls) => { if (ls.length || window.Authored.locals().length) route(); });

  /* Thanh tab dưới cùng cho điện thoại (CSS chỉ hiện khi màn hình hẹp) */
  function tabBar() {
    let bar = document.getElementById('tabbar');
    if (!bar) {
      bar = document.createElement('nav'); bar.id = 'tabbar'; bar.className = 'tabbar'; bar.setAttribute('aria-label', 'Điều hướng nhanh');
      document.body.appendChild(bar);
    }
    const ld = window.Duo && window.Duo.last();
    let gg = ld && D.grades.find((x) => x.slug === ld.g), ll = gg && findLesson(gg, ld.l);
    if (!(ll && ll.content && D.lessons[ll.content])) {
      gg = D.grades.find((x) => x.slug === 'lop-9');
      ll = gg && gg.topics.reduce((acc, t) => acc.concat(t.lessons), []).find((l) => l.content && D.lessons[l.content]);
    }
    const base = gg && ll ? '#/' + gg.slug + '/' + ll.slug : '#/lop-9';
    const h = window.location.hash || '#/';
    const T = [
      /* Đúng 4 mục theo CLAUDE.md mục 10. Xếp hạng, thành tích, cửa hàng, cài đặt nằm trong Tôi. */
      ['🏠', 'Học', '#/', h === '#/' || h === '#' || h === '' || /^#\/(lop|toan|khtn|khoi)-/.test(h)],
      ['🧪', 'Thí nghiệm', '#/thi-nghiem', /^#\/thi-nghiem/.test(h)],
      ['🎙️', 'Luyện nói', '#/giao-tiep', /luyen-noi|giao-tiep/.test(h)],
      ['🙂', 'Tôi', '#/toi', /^#\/(toi|tai-khoan|cai-dat|xep-hang|cua-hang|so-tu|tu-vung-toan|bai-do|nguon-hoc-lieu)/.test(h)]
    ];
    bar.innerHTML = T.map((t) => '<a class="tabbar__a' + (t[3] ? ' is-on' : '') + '" href="' + t[2] + '"' + (t[3] ? ' aria-current="page"' : '') + '><span class="tabbar__i" aria-hidden="true">' + t[0] + '</span><span>' + t[1] + '</span></a>').join('');
  }
  window.addEventListener('hashchange', tabBar);
  tabBar();

  /* Điện thoại: bấm logo để mở/đóng thanh bên; bấm nền tối, chọn mục hoặc đổi trang thì đóng */
  (function () {
    const small = () => window.matchMedia && window.matchMedia('(max-width: 899px)').matches;
    const set = (on) => { document.body.classList.toggle('dsb-open', !!on); };
    document.addEventListener('click', (e) => {
      if (!small()) return;
      const t = e.target;
      if (t.closest && t.closest('.bar--top .brand, header .brand')) { e.preventDefault(); set(!document.body.classList.contains('dsb-open')); return; }
      if (document.body.classList.contains('dsb-open') && (t === document.body || (t.closest && t.closest('#dsb a')))) set(false);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    window.addEventListener('hashchange', () => set(false));
  })();

  /* Thanh điều hướng bên trái (máy tính / máy tính bảng): hiện bằng CSS khi màn hình đủ rộng. */
  const SI = {
    gear: 'M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.2 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1l.4 2.6h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z',
    home: 'M12 3 3 11h2v9h5v-6h4v6h5v-9h2z', bolt: 'M13 2 4 14h6l-1 8 9-12h-6z', bars: 'M4 20h4V10H4zm6 0h4V4h-4zm6 0h4v-7h-4z',
    user: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5z', book: 'M4 4h7v16H4zm9 0h7v16h-7z',
    talk: 'M4 5h9v2h-3.200c.6 1.800 1.700 3.300 3.200 4.500l-1 1.500C10.200 11.700 9 10.100 8.400 8.500 7.700 10.200 6.500 11.700 4.800 13L3.800 11.500C5.300 10.300 6.500 8.800 7 7H4zM16 10h2l4 11h-2.200l-.9-2.600h-4L14 21h-2.200zm-.4 6.400h2.800L17 12.300z', msg: 'M12 3C6.500 3 2 6.600 2 11c0 2.400 1.300 4.500 3.400 6L4.500 21l4.200-2.100c1 .2 2.100.3 3.300.3 5.500 0 10-3.600 10-8s-4.500-8.200-10-8.200z', trophy: 'M6 3h12v3h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 15.900V18h3v3H8v-3h3v-2.100A5 5 0 0 1 7.300 13H7a4 4 0 0 1-4-4V6h3z', pen: 'M4 20l1-5L16 4l4 4L9 19zM15 5l4 4', chat: 'M3 4h18v12H9l-5 4v-4H3z', users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8 1a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM9 13c-3.3 0-7 1.6-7 4v3h14v-3c0-2.4-3.7-4-7-4zm9 1c-.5 0-1 .1-1.500.2 1.500 1 2.500 2.200 2.500 3.800V20h4v-2.500c0-1.800-2.500-3.500-5-3.500z',
    group: 'M12 2 3 7v4c0 5.500 3.800 9.700 9 11 5.200-1.300 9-5.500 9-11V7z', coin: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4 1.800 3.600 4 .6-2.900 2.800.7 4L12 15l-3.600 1.900.7-4-2.900-2.800 4-.6z',
    shield: 'M12 2 4 5v6c0 5 3.400 9.500 8 11 4.600-1.500 8-6 8-11V5z',
    flask: 'M9 2h6v2h-1v5.300l5.600 9.400A2 2 0 0 1 17.900 22H6.100a2 2 0 0 1-1.700-3.300L10 9.300V4H9zm3 9.500L8.300 18h7.400z'
  };
  function sideBar() {
    let bar = document.getElementById('dsb');
    if (!bar) { bar = document.createElement('aside'); bar.id = 'dsb'; bar.className = 'dsb'; bar.setAttribute('aria-label', 'Điều hướng chính'); document.body.appendChild(bar); document.body.classList.add('has-dsb'); }
    const ld = window.Duo && window.Duo.last();
    let gg = ld && D.grades.find((x) => x.slug === ld.g), ll = gg && findLesson(gg, ld.l);
    if (!(ll && ll.content && D.lessons[ll.content])) gg = D.grades.find((x) => x.slug === 'lop-9'), ll = gg && gg.topics.reduce((acc, t) => acc.concat(t.lessons), []).find((l) => l.content && D.lessons[l.content]);
    const base = gg && ll ? '#/' + gg.slug + '/' + ll.slug : '#/lop-9';
    const h = window.location.hash || '#/';
    const me = (window.Auth && window.Auth.user && window.Auth.user()) || null;
    const T = [
      ['home', 'Học', '#/', null], ['flask', 'Thí nghiệm', '#/thi-nghiem', /thi-nghiem/], ['pen', 'Luyện tập', '#/lop-9/luyen-tap', /luyen-tap|hoc-nhanh|tro-choi/], ['bolt', 'Thử thách', '#/cuoc-thi', /cuoc-thi/],
      ['talk', 'Luyện nói', '#/giao-tiep', /luyen-noi|giao-tiep/], ['user', 'Tôi', '#/toi', /^#\/(toi|xep-hang|so-tu|tu-vung-toan|bai-do)/], ['book', 'Học liệu', '#/hoc-lieu', /hoc-lieu/], ['chat', 'Diễn đàn', '#/dien-dan', /dien-dan/],
      ['msg', 'Tin nhắn', '#/nhan-tin', /nhan-tin/, 'fr-badge'], ['users', 'Bạn bè', '#/ban-be', /ban-be|nguoi-dung/, 'fr-req'], ['group', 'Nhóm học', '#/nhom', /^#\/(nhom|bai-nhom)/], ['trophy', 'Thành tích', '#/cua-hang/thanh-tich', /cua-hang\/thanh-tich/], ['coin', 'Cửa hàng', '#/cua-hang', /cua-hang(?!\/thanh-tich)/],
      ['gear', 'Cài đặt', '#/cai-dat', /tai-khoan|cai-dat/]   /* Hồ sơ nằm trong Cài đặt (tab đầu tiên) */
    ];
    /* Thanh bên chỉ giữ việc chính; bỏ Luyện tập, Thử thách, Nhóm học, Bạn bè, Tin nhắn, Diễn đàn, Cửa hàng. */
    for (let i = T.length - 1; i >= 0; i--) if (/^#\/(lop-9\/luyen-tap|cuoc-thi|nhom|hoc-lieu|cua-hang\/thanh-tich)$/.test(T[i][2]) || (OFF.social && /^#\/(dien-dan|nhan-tin|ban-be)$/.test(T[i][2])) || (OFF.shop && T[i][2] === '#/cua-hang')) T.splice(i, 1);
    if (me && me.admin) T.push(['shield', 'Quản trị', '#/quan-tri', /quan-tri/]);
    let on = -1; T.forEach((t, i) => { if (t[3] && t[3].test(h)) on = i; });
    const bdg = (t) => t[4] ? '<i class="dsb__bd" data-' + t[4] + ' hidden></i>' : '';
    if (on < 0) on = 0;
    const ico = (k) => '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="' + SI[k] + '" fill="currentColor"/></svg>';
    let foot;
    if (me) {
      const xp = (window.Practice && window.Practice.stats && window.Practice.stats().xp) || 0;
      foot = '<a class="dsb__me" href="#/tai-khoan"><span class="dsb__av">' + esc(String(me.nick || me.name || me.username || '?').trim().charAt(0).toUpperCase()) + '</span><span class="dsb__mt"><b>' + esc(me.nick || me.name || me.username) + '</b><small>Cấp ' + (Math.floor(xp / 100) + 1) + ' · ' + xp + ' XP</small></span></a>';
    } else foot = '<button type="button" class="dsb__login" data-dsb-login>Đăng nhập để lưu tiến độ</button>';
    bar.innerHTML = '<a class="dsb__brand" href="#/"><span class="dsb__mark">' + ICON.logo + '</span><span class="dsb__name">EduVerse</span></a>' +
      (window.Grade ? '<div class="dsb__grade"><small>Khối lớp của bạn</small>' + window.Grade.chips() + '</div>' : '') +
      ((window.Roles && !me) ? '<div class="dsb__role"><small>Bạn dùng với vai trò</small>' + window.Roles.switcher() + '</div>' : '') +
      '<nav class="dsb__nav">' + T.map((t, i) => '<a class="dsb__a' + (i === on ? ' is-on' : '') + '" href="' + t[2] + '"' + (i === on ? ' aria-current="page"' : '') + ' title="' + t[1] + '">' + ico(t[0]) + '<span>' + t[1] + '</span>' + bdg(t) + '</a>').join('') + '</nav>' +
      '<div class="dsb__foot">' + foot + '<button type="button" class="dsb__help" data-theme-toggle>🌓 Sáng / tối</button><button type="button" class="dsb__help" data-open-help>❓ Cách dùng</button><a class="dsb__help" href="#/nguon-hoc-lieu">📚 Nguồn học liệu</a><button type="button" class="dsb__fold" data-dsb-fold aria-label="Thu gọn hoặc mở rộng thanh bên"><span aria-hidden="true">«</span></button></div>';
    let rail = false; try { rail = window.localStorage.getItem('sgk.dsbrail') === '1'; } catch (e) { /* bỏ qua */ }
    document.body.classList.toggle('dsb-rail', rail);
    if (window.FriendsBadge) window.FriendsBadge.apply();
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('[data-dsb-fold]')) { const r = !document.body.classList.contains('dsb-rail'); document.body.classList.toggle('dsb-rail', r); try { window.localStorage.setItem('sgk.dsbrail', r ? '1' : '0'); } catch (er) { /* bỏ qua */ } }
    if (e.target.closest && e.target.closest('[data-dsb-login]')) { const c = document.querySelector('.cloudbtn'); if (c) c.click(); }
  });
  window.addEventListener('hashchange', sideBar);
  window.addEventListener('eduverse-profile', sideBar);
  sideBar();
  window.setTimeout(sideBar, 1500);

  /* ---------- Khởi động ---------- */
  window.TextbookFmt = { vi: vi, plain: plain, toc: tocItems };

  function boot() {
    pop.el = $('#vpop');
    applyScale();
    $$('[data-ico]').forEach((el) => { el.innerHTML = ICON[el.dataset.ico] || ''; });
    const help = $('#help');
    if (help) help.addEventListener('click', (e) => { if (e.target === help) help.close(); });
    route();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

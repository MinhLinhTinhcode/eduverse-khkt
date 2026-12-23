/* ==========================================================================
   LAB KIT — khung thí nghiệm ảo dùng chung (Giai đoạn 2). Nạp SAU lab-models.js, TRƯỚC interactive.js.

   Một thí nghiệm = một "spec" (dữ liệu + vài hàm vẽ). Khung lo phần chung:
     Bước 1  Câu hỏi nghiên cứu, biến thay đổi / biến đo / biến giữ nguyên, dụng cụ, an toàn, DỰ ĐOÁN (POE: Predict)
     Bước 2  Làm thí nghiệm, ghi ≥ 3 lần đo, đồ thị tự vẽ, xuất CSV, tuỳ chọn sai số đo (hạt giống cố định)   (Observe)
     Bước 3  Rút quy luật; công thức/đáp án chỉ mở khi đã ghi đủ số liệu                                   (Explain)
   Mỗi lúc chỉ hiện MỘT bước (mỗi màn hình một việc).

   Giao diện chung của mọi thí nghiệm (CLAUDE.md mục 7):
     const lab = LabKit.create(spec);  lab.mount(el); lab.setLanguageLevel(1..4); lab.getObservations(); lab.reset(); lab.destroy();
   Đăng ký: LabKit.register(id, spec, {vi, en, intro}) → window.LabSims[id] (interactive.js chèn vào trang bài).
   ========================================================================== */
(function () {
  'use strict';
  const M = window.LabModels;
  if (!M) return;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => r.querySelector(s), $$ = (s, r) => Array.from(r.querySelectorAll(s));
  const fmt = (x, d) => (x == null || !isFinite(x) ? '—' : M.round(x, d == null ? 2 : d).toLocaleString('vi-VN', { maximumFractionDigits: d == null ? 2 : d }));
  const STATE = {};                    // giữ số liệu khi trang sách vẽ lại (không lưu vào localStorage)
  const LV_KEY = 'sgk.supportLevel';                                   /* khoá mới: bậc hỗ trợ song ngữ 1–4 */
  let defaultLevel = (() => { try { const v = Number(window.localStorage.getItem(LV_KEY)); return v >= 1 && v <= 4 ? v : 1; } catch (e) { return 1; } })();

  /* ---------- hiển thị song ngữ theo thang 4 bậc (supportLevel) ----------
     Bậc 1 Làm quen: tiếng Việt, từ khoá tiếng Anh nổi bật ngay sau từ tiếng Việt.
     Bậc 2 Song ngữ: tiếng Anh trước, bấm để mở tiếng Việt từng câu.
     Bậc 3 Có hỗ trợ: tiếng Anh, chú giải nghĩa Việt ngay sau mỗi từ khoá.
     Bậc 4 Tự tin: chỉ tiếng Anh; nút "Tiếng Việt khi cần" mở lại tiếng Việt cho cả thí nghiệm. */
  const escRe = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function markTerms(text, terms, from, make) {
    if (!terms || !terms.length || !text) return text;
    const parts = text.split(/(<[^>]+>)/);                       // không đụng vào thẻ HTML
    const used = {};
    const list = terms.slice().sort((a, b) => b[from].length - a[from].length);
    return parts.map((seg) => {
      if (!seg || seg.charAt(0) === '<') return seg;
      const keep = [];
      list.forEach((t, k) => {
        if (used[k]) return;
        const re = new RegExp('(^|[^\\p{L}])(' + escRe(t[from]) + ')(?![\\p{L}])', 'iu');
        const m = seg.match(re);
        if (!m) return;
        used[k] = 1;
        const tok = '\u0001' + keep.length + '\u0001';
        keep.push(make(m[2], t));
        seg = seg.slice(0, m.index + m[1].length) + tok + seg.slice(m.index + m[1].length + m[2].length);
      });
      return seg.replace(/\u0001(\d+)\u0001/g, (_, i) => keep[Number(i)]);
    }).join('');
  }
  function bi(level, vi, en, tag, terms, peek) {
    tag = tag || 'span';
    if (en == null || en === '') return '<' + tag + ' class="ilab-vi">' + vi + '</' + tag + '>';
    if (level >= 4) return '<' + tag + ' class="ilab-en" lang="en">' + en + '</' + tag + '>' + (peek ? '<span class="ilab-vi ilab-vi--sub">' + vi + '</span>' : '');
    if (level === 3) return '<' + tag + ' class="ilab-en" lang="en">' + markTerms(en, terms, 'en', (w, t) => w + '<small class="ilab-gl" lang="vi"> (' + t.vi + ')</small>') + '</' + tag + '>';
    if (level === 2) return '<' + tag + ' class="ilab-en" lang="en">' + en + '</' + tag + '><span role="button" tabindex="0" class="ilab-trb" data-tr aria-expanded="false" aria-label="Xem tiếng Việt">VI</span><span class="ilab-vi ilab-vi--sub ilab-trv" hidden>' + vi + '</span>';
    if (terms && terms.length) return '<' + tag + ' class="ilab-vi">' + markTerms(vi, terms, 'vi', (w, t) => w + ' <mark class="ilab-kw" lang="en">' + t.en + '</mark>') + '</' + tag + '>';
    return '<' + tag + ' class="ilab-vi">' + vi + '</' + tag + '><span class="ilab-en ilab-en--sub" lang="en">' + en + '</span>';
  }
  /* Nhãn ngắn (nút, cột): bậc 1 tiếng Việt; bậc 2–4 tiếng Anh. */
  const lab1 = (level, vi, en) => (level >= 2 ? '<span lang="en">' + en + '</span>' : vi);

  /* ---------- đồ thị SVG tự vẽ ---------- */
  function niceMax(v) {
    if (!(v > 0)) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  }
  function scatterSVG(pts, o) {
    const W = 320, H = 220, L = 46, B = 36, T = 12, R = 12;
    const xMax = o.xMax || niceMax(Math.max(0, ...pts.map((p) => p.x))), yMax = o.yMax || niceMax(Math.max(0, ...pts.map((p) => p.y)));
    const sx = (x) => L + x / xMax * (W - L - R), sy = (y) => H - B - y / yMax * (H - B - T);
    let g = '';
    for (let k = 0; k <= 5; k++) {
      const x = xMax * k / 5, y = yMax * k / 5;
      g += '<line class="ilab-g" x1="' + sx(x) + '" y1="' + T + '" x2="' + sx(x) + '" y2="' + (H - B) + '"/><text class="ilab-tick" x="' + sx(x) + '" y="' + (H - B + 14) + '" text-anchor="middle">' + fmt(x, 2) + '</text>';
      g += '<line class="ilab-g" x1="' + L + '" y1="' + sy(y) + '" x2="' + (W - R) + '" y2="' + sy(y) + '"/><text class="ilab-tick" x="' + (L - 5) + '" y="' + (sy(y) + 4) + '" text-anchor="end">' + fmt(y, 3) + '</text>';
    }
    g += '<line class="ilab-axis" x1="' + L + '" y1="' + (H - B) + '" x2="' + (W - R) + '" y2="' + (H - B) + '"/><line class="ilab-axis" x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (H - B) + '"/>';
    g += '<text class="ilab-axl" x="' + ((L + W - R) / 2) + '" y="' + (H - 4) + '" text-anchor="middle">' + esc(o.xLabel) + '</text>';
    g += '<text class="ilab-axl" x="12" y="' + ((T + H - B) / 2) + '" text-anchor="middle" transform="rotate(-90 12 ' + ((T + H - B) / 2) + ')">' + esc(o.yLabel) + '</text>';
    if (o.line) {
      const x2 = o.line.xEnd != null ? Math.min(o.line.xEnd, xMax) : xMax;
      const y1 = o.line.a * 0 + o.line.b, y2 = o.line.a * x2 + o.line.b;
      g += '<line class="ilab-fit" x1="' + sx(o.line.xStart || 0) + '" y1="' + sy(o.line.a * (o.line.xStart || 0) + o.line.b) + '" x2="' + sx(x2) + '" y2="' + sy(Math.max(0, y2)) + '"/>';
      void y1;
    }
    pts.forEach((p) => { g += '<circle class="ilab-pt' + (p.cls ? ' ' + p.cls : '') + '" cx="' + sx(p.x) + '" cy="' + sy(p.y) + '" r="5"/>'; });
    if (o.marks) o.marks.forEach((m) => { g += '<line class="ilab-mark" x1="' + sx(m.x) + '" y1="' + T + '" x2="' + sx(m.x) + '" y2="' + (H - B) + '"/><text class="ilab-tick ilab-tick--mark" x="' + (sx(m.x) + 4) + '" y="' + (H - B - 8) + '">' + esc(m.label) + '</text>'; });
    return '<svg class="ilab-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.aria) + '">' + g + '</svg>';
  }
  function barSVG(bars, o) {
    const W = 320, H = 200, L = 34, B = 34, T = 12, R = 8, n = Math.max(1, bars.length);
    const yMax = o.yMax || Math.max(1, ...bars.map((b) => b.value)), bw = (W - L - R) / n;
    const sy = (y) => H - B - y / yMax * (H - B - T);
    let g = '';
    for (let k = 0; k <= yMax; k++) g += '<line class="ilab-g" x1="' + L + '" y1="' + sy(k) + '" x2="' + (W - R) + '" y2="' + sy(k) + '"/><text class="ilab-tick" x="' + (L - 5) + '" y="' + (sy(k) + 4) + '" text-anchor="end">' + k + '</text>';
    bars.forEach((b, i) => {
      const x = L + i * bw + bw * 0.18, w = bw * 0.64;
      g += '<rect class="ilab-bar" x="' + x + '" y="' + sy(b.value) + '" width="' + w + '" height="' + (sy(0) - sy(b.value)) + '" rx="4"/>' +
        '<text class="ilab-tick" x="' + (x + w / 2) + '" y="' + (H - B + 15) + '" text-anchor="middle">' + esc(b.label) + '</text>' +
        (b.note ? '<text class="ilab-tick" x="' + (x + w / 2) + '" y="' + (sy(b.value) - 4) + '" text-anchor="middle">' + esc(b.note) + '</text>' : '');
    });
    g += '<line class="ilab-axis" x1="' + L + '" y1="' + (H - B) + '" x2="' + (W - R) + '" y2="' + (H - B) + '"/>';
    g += '<text class="ilab-axl" x="' + ((L + W - R) / 2) + '" y="' + (H - 3) + '" text-anchor="middle">' + esc(o.xLabel) + '</text>';
    return '<svg class="ilab-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.aria) + '">' + g + '</svg>';
  }

  /* ---------- tải CSV về máy ---------- */
  function download(name, text) {
    try {
      const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      return true;
    } catch (e) { return false; }
  }

  /* ======================================================================
     TẠO MỘT THÍ NGHIỆM TỪ SPEC
     ====================================================================== */
  function create(spec, opts) {
    opts = opts || {};
    const minRows = spec.minRows || 3;
    const SKEY = spec.id + (opts.present ? '@chieu' : '');                    /* trình chiếu có số liệu riêng, không lẫn với bài của học sinh */
    const S = STATE[SKEY] || (STATE[SKEY] = fresh());
    const hideAns = () => !!opts.present && !S.reveal;                           /* trình chiếu: ẩn đáp án tới khi giáo viên bấm */
    function fresh() {
      const setup = {};
      spec.controls.forEach((c) => { setup[c.key] = c.value; });
      return { step: 1, predict: null, predictText: '', setup, rows: [], noise: false, seed: 2026, law: null, lawFirst: null, explainText: '', burned: false,
        kw: {}, frame: {}, spoke: false, self: {}, fix: {}, asr: '', peek: false };
    }
    let el = null, level = defaultLevel, onClick = null, onInput = null, onChange = null;
    const C = spec.clil || { terms: [] };
    const T = (vi, en, tag) => bi(level, vi, en, tag, C.terms, S.peek);
    const t1 = (vi, en) => lab1(level, vi, en);
    /* An toàn và cảnh báo thiết bị luôn hiện ĐỦ hai ngôn ngữ, ở mọi bậc. */
    const T2 = (vi, en) => '<span class="ilab-vi">' + vi + '</span><span class="ilab-en ilab-en--sub" lang="en">' + en + '</span>';
    const enough = () => S.rows.length >= minRows;
    const rngFor = (k) => (S.noise && spec.noise ? M.seeded(S.seed * 1000 + k) : null);
    const current = () => spec.measure(Object.assign({}, S.setup, { burned: S.burned }), rngFor(S.rows.length + 1));
    const locked = (c) => c.keep && S.rows.length > 0;

    function controlHTML(c) {
      const dis = locked(c) ? ' disabled' : '';
      const lab = '<span class="ilab-cl">' + t1(c.vi, c.en) + (c.keep ? ' <small class="ilab-keep">' + t1('giữ nguyên', 'control') + '</small>' : '') + '</span>';
      if (c.type === 'select') {
        return '<label class="ilab-ctl">' + lab + '<select data-k="' + c.key + '"' + dis + '>' +
          c.options.map((o) => '<option value="' + esc(o.value) + '"' + (String(S.setup[c.key]) === String(o.value) ? ' selected' : '') + '>' + esc(level >= 2 && o.en ? o.en : o.vi) + '</option>').join('') + '</select></label>';
      }
      if (c.type === 'choice') {
        return '<fieldset class="ilab-ctl ilab-choice"' + dis + '><legend>' + lab + '</legend>' + c.options.map((o) =>
          '<label class="ilab-chip"><input type="radio" name="' + spec.id + '-' + c.key + '" data-k="' + c.key + '" value="' + esc(o.value) + '"' + (String(S.setup[c.key]) === String(o.value) ? ' checked' : '') + '><span>' + esc(level >= 2 && o.en ? o.en : o.vi) + '</span></label>').join('') + '</fieldset>';
      }
      return '<div class="ilab-ctl ilab-range"><label for="' + spec.id + '-' + c.key + '">' + lab + '</label>' +
        '<div class="ilab-rrow"><input id="' + spec.id + '-' + c.key + '" type="range" data-k="' + c.key + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + S.setup[c.key] + '"' + dis + '>' +
        '<input class="ilab-num" type="number" inputmode="decimal" data-k="' + c.key + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + S.setup[c.key] + '" aria-label="' + esc(c.vi) + '"' + dis + '><span class="ilab-unit">' + esc(c.unit || '') + '</span></div></div>';
    }

    /* ---------- BƯỚC 1 ---------- */
    function step1() {
      const v = spec.vars;
      return '<div class="ilab-panel" data-panel="1">' +
        '<p class="ilab-q">' + T(spec.question.vi, spec.question.en, 'b') + '</p>' +
        '<dl class="ilab-vars">' +
        '<div><dt>' + t1('Biến thay đổi', 'Independent variable') + '</dt><dd>' + T(v.change.vi, v.change.en) + '</dd></div>' +
        '<div><dt>' + t1('Biến đo', 'Dependent variable') + '</dt><dd>' + T(v.measure.vi, v.measure.en) + '</dd></div>' +
        '<div><dt>' + t1('Biến giữ nguyên', 'Control variables') + '</dt><dd>' + v.keep.map((k) => T(k.vi, k.en)).join('<br>') + '</dd></div>' +
        '<div><dt>' + t1('Dụng cụ', 'Equipment') + '</dt><dd>' + spec.tools.map((k) => T(k.vi, k.en)).join('<br>') + '</dd></div></dl>' +
        (spec.safety ? '<p class="ilab-safe" role="note">⚠ ' + T2(spec.safety.vi, spec.safety.en) + '</p>' : '') +
        '<fieldset class="ilab-pred"><legend>' + T('Em dự đoán thế nào?', 'What do you predict?') + '</legend>' +
        spec.predict.options.map((o) => '<label class="ilab-opt"><input type="radio" name="' + spec.id + '-pred" value="' + o.id + '"' + (S.predict === o.id ? ' checked' : '') + '><span>' + T(o.vi, o.en) + '</span></label>').join('') +
        '<label class="ilab-frame"><span>' + T('Viết lí do (không bắt buộc):', 'Give a reason (optional):') + ' <i lang="en">I predict that … because …</i></span>' +
        '<textarea rows="2" data-txt="predictText" lang="en" placeholder="I predict that … because …">' + esc(S.predictText) + '</textarea></label></fieldset>' +
        '<div class="ilab-nav"><button type="button" class="btn btn--primary" data-act="gowords"' + (S.predict ? '' : ' disabled') + '>' + t1('Học từ khoá', 'Key words') + ' →</button>' +
        (S.predict ? '' : '<span class="ilab-hint">' + t1('Chọn một dự đoán trước.', 'Choose a prediction first.') + '</span>') + '</div></div>';
    }

    /* ---------- BƯỚC 2 ---------- */
    function tableHTML() {
      const cols = spec.columns;
      const head = '<tr><th scope="col">#</th>' + cols.map((c) => '<th scope="col">' + t1(c.vi, c.en) + '</th>').join('') + '<th scope="col"><span class="sr-only">' + t1('Xoá', 'Delete') + '</span></th></tr>';
      const body = S.rows.length ? S.rows.map((r, i) => '<tr><td>' + (i + 1) + '</td>' + cols.map((c) => '<td>' + (c.show ? c.show(r, level) : esc(r[c.key])) + '</td>').join('') +
        '<td><button type="button" class="ilab-del" data-act="del" data-i="' + i + '" aria-label="' + esc('Xoá lần đo ' + (i + 1)) + '">✕</button></td></tr>').join('')
        : '<tr><td colspan="' + (cols.length + 2) + '" class="ilab-empty">' + t1('Chưa có lần đo nào.', 'No readings yet.') + '</td></tr>';
      return '<div class="tablewrap"><table class="ilab-tbl"><caption>' + t1('Bảng số liệu', 'Data table') + ' (' + S.rows.length + '/' + minRows + ')</caption><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>';
    }
    function step2() {
      const res = current();
      const noise = spec.noise ? '<details class="ilab-noise"' + (S.noise ? ' open' : '') + '><summary>' + t1('Tuỳ chọn: sai số đo', 'Option: measurement error') + '</summary>' +
        '<label class="ilab-chk"><input type="checkbox" data-noise' + (S.noise ? ' checked' : '') + (S.rows.length ? ' disabled' : '') + '> ' + t1('Bật sai số đo ngẫu nhiên', 'Add random measurement error') + '</label>' +
        '<label class="ilab-ctl ilab-seed"><span class="ilab-cl">' + t1('Hạt giống (giáo viên đặt để cả lớp có cùng số liệu)', 'Seed (the teacher sets it so the class gets the same data)') + '</span><input type="number" data-seed value="' + S.seed + '" min="1" max="999999" step="1"' + (S.rows.length ? ' disabled' : '') + '></label>' +
        (S.rows.length ? '<p class="ilab-hint">' + t1('Đặt lại thí nghiệm để đổi tuỳ chọn này.', 'Reset the experiment to change this option.') + '</p>' : '') + '</details>' : '';
      return '<div class="ilab-panel" data-panel="3">' +
        '<div class="ilab-cols"><div class="ilab-app" data-app>' + spec.apparatus(S.setup, res, level) + '</div>' +
        '<div class="ilab-side"><div class="ilab-read" role="status" aria-live="polite" data-read>' + readHTML(res) + '</div>' +
        spec.controls.map(controlHTML).join('') +
        '<div class="ilab-nav"><button type="button" class="btn btn--primary" data-act="rec"' + (res.ok ? '' : ' disabled') + '>' + t1('Ghi kết quả', 'Record') + '</button></div>' + noise + '</div></div>' +
        '<div class="ilab-cols"><div data-tbl>' + tableHTML() + '</div><div class="ilab-graph" data-graph>' + graphHTML() + '</div></div>' +
        '<div class="ilab-nav ilab-nav--end">' +
        '<button type="button" class="btn btn--sm" data-act="csv"' + (S.rows.length ? '' : ' disabled') + '>' + t1('Xuất CSV', 'Export CSV') + '</button>' +
        '<button type="button" class="btn btn--sm" data-act="reset">' + t1('Đặt lại', 'Reset') + '</button>' +
        '<button type="button" class="btn btn--primary" data-act="go3"' + (enough() ? '' : ' disabled') + '>' + t1('Rút quy luật', 'Find the pattern') + ' →</button>' +
        (enough() ? '' : '<span class="ilab-hint">' + t1('Cần ghi ít nhất ' + minRows + ' lần đo (đã có ' + S.rows.length + ').', 'Record at least ' + minRows + ' readings (' + S.rows.length + ' so far).') + '</span>') + '</div></div>';
    }
    function readHTML(res) {
      const warn = res.ok ? '' : '<p class="ilab-warn">' + T2(res.note.vi, res.note.en) + '</p>';
      return spec.readout(res, level) + (res.ok ? '<p class="ilab-note">' + T(res.note.vi, res.note.en) + '</p>' : warn);
    }
    function graphHTML() {
      const g = spec.graph(S.rows, { level, enough: enough(), lawShown: !!S.law && !hideAns() });
      return (g.kind === 'bar' ? barSVG(g.bars, g) : scatterSVG(g.points, g)) + (g.caption ? '<p class="ilab-cap">' + g.caption + '</p>' : '');
    }

    /* ---------- BƯỚC 3 ---------- */
    function step3() {
      if (!enough()) return '<div class="ilab-panel" data-panel="4"><p class="ilab-hint">' + t1('Cần ghi ít nhất ' + minRows + ' lần đo trước.', 'Record at least ' + minRows + ' readings first.') + '</p><div class="ilab-nav"><button type="button" class="btn" data-act="go2">← ' + t1('Quay lại đo', 'Back to measuring') + '</button></div></div>';
      const L = spec.law, done = S.law != null && !hideAns(), right = S.law === L.answer;
      const pred = spec.predict.options.find((o) => o.id === S.predict);
      return '<div class="ilab-panel" data-panel="4">' +
        '<div class="ilab-graph ilab-graph--big" data-graph>' + graphHTML() + '</div>' +
        '<fieldset class="ilab-pred"><legend>' + T(L.q.vi, L.q.en) + '</legend>' +
        L.options.map((o) => '<label class="ilab-opt' + (done && o.id === L.answer ? ' is-right' : done && o.id === S.law ? ' is-wrong' : '') + '"><input type="radio" name="' + spec.id + '-law" value="' + o.id + '"' + (S.law === o.id ? ' checked' : '') + '><span>' + T(o.vi, o.en) + '</span></label>').join('') + '</fieldset>' +
        (S.law != null && hideAns() ? '<div class="ilab-result"><p>' + t1('Lớp đã chọn câu trả lời.', 'The class has chosen an answer.') + '</p><button type="button" class="btn btn--primary" data-act="reveal">' + t1('Hiện đáp án', 'Show the answer') + '</button></div>' : '') +
        (done ? '<div class="ilab-result" role="status">' +
          '<p><b>' + (right ? t1('Đúng với số liệu.', 'This matches the data.') : t1('Chưa khớp số liệu, xem lại đồ thị.', 'This does not match the data. Look at the graph again.')) + '</b></p>' +
          '<div class="ilab-law">' + (function () { const ex = typeof L.explain === 'function' ? L.explain(S.rows, S.setup) : L.explain; return T(ex.vi, ex.en, 'div'); })() + '</div>' +
          (pred ? '<p class="ilab-cmp">' + t1('Dự đoán của em: ', 'Your prediction: ') + T(pred.vi, pred.en) + ' — ' + (pred.id === spec.predict.answer ? t1('khớp với kết quả.', 'it matches the result.') : t1('khác kết quả; điều này bình thường, nhà khoa học cũng sửa dự đoán theo số liệu.', 'it is different. That is normal: scientists change their ideas when the data disagree.')) + '</p>' : '') +
          '</div>' : '') +
        '<div class="ilab-nav"><button type="button" class="btn" data-act="go2">← ' + t1('Quay lại đo', 'Back to measuring') + '</button>' +
        (done ? '<button type="button" class="btn btn--primary" data-act="gospeak">' + t1('Nói kết luận', 'Say your conclusion') + ' →</button>' : '') + '</div></div>';
    }


    /* ---------- BƯỚC 2: TỪ KHOÁ (6–8 từ: hình, từ loại, phiên âm, nghĩa, câu mẫu trong thí nghiệm) ---------- */
    const POS = { n: ['danh từ', 'noun'], v: ['động từ', 'verb'], adj: ['tính từ', 'adjective'], adv: ['trạng từ', 'adverb'], phr: ['cụm từ', 'phrase'] };
    function kwQuiz() {
      const ts = C.terms || [];
      if (ts.length < 3) return [];
      return [1, 3, 5].filter((i) => i < ts.length).map((i, q) => {
        const t = ts[i], a = ts[(i + 2) % ts.length], b = ts[(i + 4) % ts.length];
        const opts = [t, a, b], rot = q % 3;                                     /* đáp án không luôn ở cùng một chỗ */
        return { id: 'k' + i, vi: t.vi, answer: t.en, options: opts.slice(rot).concat(opts.slice(0, rot)).map((x) => x.en) };
      });
    }
    function stepWords() {
      const ts = C.terms || [];
      const cards = ts.map((t) => '<li class="ilab-word">' + (t.icon ? '<span class="ilab-wico" aria-hidden="true">' + t.icon + '</span>' : '') +
        '<div class="ilab-wbody"><p class="ilab-wen"><b lang="en">' + esc(t.en) + '</b> <small>' + (POS[t.pos] ? t1(POS[t.pos][0], POS[t.pos][1]) : esc(t.pos || '')) + '</small></p>' +
        '<p class="ilab-ipa" lang="en">' + esc(t.ipa) + '</p>' + (window.SpeakCheck && window.SpeakCheck.vietOnly(t.en) ? '<p class="vn-read" title="Đọc gần giống (kiểu tiếng Việt)">(' + esc(window.SpeakCheck.vietOnly(t.en)) + ')</p>' : '') +
        (level >= 4 && !S.peek ? '' : '<p class="ilab-wvi">' + esc(t.vi) + '</p>') +
        '<p class="ilab-wex" lang="en">' + esc(t.ex) + '</p></div>' +
        '<button type="button" class="say ilab-say" data-say="' + esc(t.en + '. ' + t.ex) + '" aria-label="' + esc('Nghe: ' + t.en) + '">🔊</button></li>').join('');
      const qz = kwQuiz();
      const quiz = qz.map((q) => {
        const got = S.kw[q.id];
        return '<fieldset class="ilab-pred ilab-kwq"><legend>' + t1('Từ nào nghĩa là “' + esc(q.vi) + '”?', 'Which word means “' + esc(q.vi) + '”?') + '</legend>' +
          q.options.map((o) => '<label class="ilab-chip' + (got && o === q.answer ? ' is-right' : got === o && o !== q.answer ? ' is-wrong' : '') + '"><input type="radio" name="' + spec.id + '-' + q.id + '" data-kw="' + q.id + '" value="' + esc(o) + '"' + (got === o ? ' checked' : '') + '><span lang="en">' + esc(o) + '</span></label>').join('') + '</fieldset>';
      }).join('');
      return '<div class="ilab-panel" data-panel="2">' +
        '<p class="ilab-q">' + T('Học các từ khoá em sẽ dùng khi làm và nói về thí nghiệm.', 'Learn the key words for this experiment.', 'b') + '</p>' +
        '<ul class="ilab-words">' + cards + '</ul>' +
        (quiz ? '<div class="ilab-kwqs"><p class="ilab-cl">' + t1('Thử nhanh', 'Quick try') + '</p>' + quiz + '</div>' : '') +
        '<div class="ilab-nav"><button type="button" class="btn" data-act="step" data-n="1">← ' + t1('Dự đoán', 'Predict') + '</button><button type="button" class="btn btn--primary" data-act="go2">' + t1('Làm thí nghiệm', 'Do the experiment') + ' →</button></div></div>';
    }

    /* ---------- BƯỚC 5: NÓI KẾT LUẬN (ghép câu → nghe mẫu → ghi âm → nghe lại cạnh mẫu → tự đánh giá; hoặc viết) ---------- */
    let rec = null, recChunks = [], recUrl = null, recErr = '';
    /* Khung câu: C.frame = { parts: ['When', {k, opts}, 'increases,', …], check(vals) → true/false } */
    function frameSentence() {
      const F = C.frame; if (!F) return '';
      let ok = true;
      const out = F.parts.map((x) => { if (typeof x === 'string') return x; const v = S.frame[x.k]; if (!v) ok = false; return v; });
      return ok ? out.join(' ').replace(/\s+([,.])/g, '$1') : '';
    }
    /* Bước 5 chia 3 việc nhỏ, mỗi lúc một việc: Ghép câu → Nói (máy kiểm tra từ nào nghe rõ) → Viết (thay cho nói). */
    function stepSpeak() {
      const W = C.frame, SCk = window.SpeakCheck;
      const sub = S.sub || (W ? 'build' : 'say');
      const subs = [['build', 'Ghép câu', 'Build'], ['say', 'Nói', 'Say'], ['write', 'Viết', 'Write']].filter((x) => x[0] !== 'build' || W);
      const nav = '<div class="ilab-sub" role="group" aria-label="' + esc('Việc nhỏ của bước Nói') + '">' + subs.map((x, k) => '<button type="button" data-act="sub" data-n="' + x[0] + '" aria-pressed="' + (sub === x[0]) + '"><b>' + (k + 1) + '</b> ' + t1(x[1], x[2]) + '</button>').join('') + '</div>';
      const built = frameSentence();
      let body = '';
      if (sub === 'build') {
        const sel = (x) => '<select data-frame="' + x.k + '" aria-label="' + esc(x.label || 'Chọn từ') + '"><option value="">…</option>' + x.opts.map((o) => '<option' + (S.frame[x.k] === o ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>';
        const fits = built && W.check ? W.check(S.frame, S.rows) : true;
        body = '<p class="ilab-q">' + T('Ghép một câu nói về kết quả của em.', 'Build a sentence about your results.', 'b') + '</p>' +
          '<p class="ilab-builder" lang="en">' + W.parts.map((x) => (typeof x === 'string' ? esc(x) : sel(x))).join(' ') + '</p>' +
          (built ? '<p class="ilab-built"><b lang="en">' + esc(built) + '</b>' + (fits ? '' : '<br><small class="ilab-warn">' + T('Câu này chưa khớp số liệu của em. Xem lại đồ thị hoặc bảng.', 'This does not match your data. Check the graph or table.') + '</small>') + '</p>' : '') +
          '<div class="ilab-nav"><button type="button" class="btn btn--primary" data-act="sub" data-n="say"' + (built ? '' : ' disabled') + '>' + t1('Nói câu này', 'Say this sentence') + ' →</button></div>';
      } else if (sub === 'say') {
        const target = built || (C.model || [])[0] || '';
        const canSC = SCk && SCk.supported(), ok = SCk && SCk.consent();
        const canRec = !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
        body = '<p class="ilab-q">' + T('Nghe mẫu, rồi bấm micro và nói to câu này.', 'Listen, then press the microphone and say this sentence.', 'b') + '</p>' +
          '<p class="ilab-say-t" lang="en">' + esc(target) + '</p>' + (SCk && SCk.vietHTML ? SCk.vietHTML(target) : '') +
          '<div class="ilab-nav"><button type="button" class="btn" data-say="' + esc(target) + '" data-rate="0.6">🐢 ' + t1('Mẫu chậm', 'Slow') + '</button><button type="button" class="btn" data-say="' + esc(target) + '" data-rate="0.9">🔊 ' + t1('Nghe mẫu', 'Listen') + '</button></div>' +
          (canSC
            ? (ok || S.scLocal ? '' : SCk.consentHTML()) +
              '<button type="button" class="btn btn--primary ilab-mic" data-sc-say data-sc-target="' + esc(target) + '"' + (ok || S.scLocal ? '' : ' disabled') + '>🎙 ' + t1('Bấm rồi nói', 'Press and speak') + '</button>' +
              '<div class="ln-out" data-sc-out aria-live="polite">' + (S.sayRes && S.sayRes.target === target ? SCk.resultHTML(S.sayRes.r) : '') + '</div>'
            : (canRec ? '<p class="ilab-hint">' + T('Trình duyệt này chưa nhận dạng giọng nói. Em ghi âm rồi tự so với mẫu.', 'This browser cannot recognise speech. Record yourself and compare.') + '</p>' +
                '<label class="ilab-chk"><input type="checkbox" data-micok' + (S.micOk ? ' checked' : '') + '> ' + t1('Em đồng ý dùng micro. Bản ghi chỉ nằm trên máy này.', 'I agree to use the microphone. The recording stays on this device.') + '</label>' +
                '<div class="ilab-nav"><button type="button" class="btn btn--primary" data-act="recstart"' + (S.micOk && !rec ? '' : ' disabled') + '>🎙 ' + t1('Ghi âm', 'Record') + '</button><button type="button" class="btn" data-act="recstop"' + (rec ? '' : ' disabled') + '>⏹ ' + t1('Dừng', 'Stop') + '</button></div>' +
                (recUrl ? '<div class="ilab-cmp2"><div><p class="ilab-cl">' + t1('Câu mẫu', 'Model') + '</p><button type="button" class="btn btn--sm" data-say="' + esc(target) + '">🔊 ' + t1('Nghe mẫu', 'Play model') + '</button></div><div><p class="ilab-cl">' + t1('Bản ghi của em', 'Your recording') + '</p><audio controls src="' + recUrl + '"></audio></div></div>' : '')
              : '')) +
          (recErr ? '<p class="ilab-warn" role="status">' + recErr + ' ' + T('Em vẫn học được: hãy viết câu kết luận.', 'You can still learn: write your conclusion.') + '</p>' : '') +
          (S.spoke ? selfHTML() : '') +
          ((C.pron || []).length ? '<details class="ilab-box ilab-pron"><summary>' + t1('Mẹo phát âm cho người Việt', 'Pronunciation tips') + '</summary><ul>' + C.pron.map((x) =>
            '<li><b>' + esc(x.vi) + '</b> ' + x.words.map((w) => '<button type="button" class="ilab-pw" data-say="' + esc(w.replace(/[\/·]/g, '').toLowerCase()) + '" lang="en">' + esc(w) + ' 🔊</button>').join(' ') + (x.tip ? '<br><small>' + esc(x.tip) + '</small>' : '') + '</li>').join('') + '</ul></details>' : '') +
          ((C.model || []).length > 1 ? '<details class="ilab-box"><summary>' + t1('Câu mẫu khác', 'More model sentences') + '</summary><ul class="ilab-models">' + C.model.map((m) => '<li><span lang="en">' + esc(m) + '</span> <button type="button" class="say ilab-say" data-say="' + esc(m) + '" aria-label="' + esc('Nghe câu mẫu: ' + m) + '">🔊</button></li>').join('') + '</ul></details>' : '') +
          '<div class="ilab-nav"><button type="button" class="btn" data-act="sub" data-n="write">' + t1('Viết thay cho nói', 'Write instead') + '</button><button type="button" class="btn btn--primary" data-act="gocheck">' + t1('Kiểm tra nhanh', 'Quick check') + ' →</button></div>';
      } else {
        body = '<label class="ilab-frame"><span>' + T('Viết câu kết luận bằng tiếng Anh (không chấm ngữ pháp):', 'Write your conclusion in English (grammar is not marked):') + ' <i lang="en">The results show that …</i></span>' +
          '<textarea rows="4" data-txt="explainText" lang="en" placeholder="The results show that …">' + esc(S.explainText) + '</textarea></label>' +
          '<div class="ilab-nav"><button type="button" class="btn btn--primary" data-act="gocheck">' + t1('Kiểm tra nhanh', 'Quick check') + ' →</button></div>';
      }
      return '<div class="ilab-panel" data-panel="5">' + nav + body + '</div>';
    }
    function selfHTML() {
      const selfQ = [['k', 'Em nói rõ các từ khoá', 'I said the key words clearly'], ['s', 'Em nói đủ câu (có chủ ngữ, động từ)', 'I said full sentences (subject + verb)'], ['f', 'Em nói trôi chảy, ít ngập ngừng', 'I spoke smoothly']];
      return '<section class="ilab-box"><h4>' + t1('Tự đánh giá', 'Check yourself') + '</h4>' + selfQ.map((q) =>
        '<fieldset class="ilab-self"><legend>' + T(q[1], q[2]) + '</legend>' + [1, 2, 3].map((v) => '<label class="ilab-chip"><input type="radio" name="' + spec.id + '-self-' + q[0] + '" data-self="' + q[0] + '" value="' + v + '"' + (S.self[q[0]] === v ? ' checked' : '') + '><span>' + ['', t1('Chưa', 'Not yet'), t1('Gần được', 'Almost'), t1('Tốt', 'Good')][v] + '</span></label>').join('') + '</fieldset>').join('') + '</section>';
    }

    /* ---------- BƯỚC 6: KIỂM TRA NHANH (lỗi thường gặp) + điểm môn học và mức tiến bộ tiếng Anh, tách riêng ---------- */
    function stepCheck() {
      const E = C.errors || [];
      const items = E.map((x, i) => {
        const got = S.fix[i], opts = i % 2 ? [x.right, x.wrong] : [x.wrong, x.right];
        return '<fieldset class="ilab-pred"><legend>' + t1('Câu nào đúng?', 'Which sentence is correct?') + ' <small>(' + esc(x.type) + ')</small></legend>' +
          opts.map((o) => '<label class="ilab-opt' + (got != null && o === x.right ? ' is-right' : got === o && o !== x.right ? ' is-wrong' : '') + '"><input type="radio" name="' + spec.id + '-fix-' + i + '" data-fix="' + i + '" value="' + esc(o) + '"' + (got === o ? ' checked' : '') + '><span lang="en">' + esc(o) + '</span></label>').join('') +
          (got != null ? '<p class="ilab-why">' + esc(x.why) + '</p>' : '') + '</fieldset>';
      }).join('');
      const sc = scores();
      const sug = suggest(sc);
      return '<div class="ilab-panel" data-panel="6">' + items +
        '<section class="ilab-box ilab-score" role="status"><h4>' + t1('Kết quả của em', 'Your results') + '</h4>' +
        '<p><b>' + t1('Môn học', 'Science') + ':</b> ' + (sc.subject == null ? '—' : sc.subject ? t1('rút đúng quy luật ngay lần đầu ✓', 'pattern found on the first try ✓') : t1('đã sửa lại quy luật sau khi xem đồ thị', 'pattern corrected after checking the graph')) + '</p>' +
        '<p><b>' + t1('Tiếng Anh (mức tiến bộ, không xếp hạng)', 'English (progress only, no ranking)') + ':</b> ' + t1('từ khoá', 'key words') + ' ' + sc.kw[0] + '/' + sc.kw[1] + ' · ' + t1('sửa câu', 'sentences') + ' ' + sc.fix[0] + '/' + sc.fix[1] + ' · ' + (sc.spoke ? t1('đã nói', 'spoke') + ' ✓' : sc.wrote ? t1('đã viết', 'wrote') + ' ✓' : t1('chưa nói hoặc viết', 'not yet spoken or written')) + '</p>' +
        (sc.done ? '<p class="ilab-done">🎉 ' + t1('Em đã học trọn bài thí nghiệm này.', 'You finished this experiment lesson.') + '</p>' : '<p class="ilab-hint">' + t1('Để hoàn thành: làm hết các câu trên và nói hoặc viết kết luận.', 'To finish: answer all items above and say or write your conclusion.') + '</p>') +
        (sug ? '<p class="ilab-sug">' + t1('Em làm đúng từ 80% ở 2 bài liên tiếp. Thử lên Bậc ' + sug + '?', 'You scored 80% or more in 2 lessons in a row. Try level ' + sug + '?') + ' <button type="button" class="btn btn--sm" data-act="lvl" data-n="' + sug + '">' + t1('Lên Bậc ' + sug, 'Go to level ' + sug) + '</button></p>' : '') + '</section>' +
        '<div class="ilab-nav"><button type="button" class="btn" data-act="step" data-n="5">← ' + t1('Nói kết luận', 'Conclusion') + '</button></div></div>';
    }
    function scores() {
      const qz = kwQuiz(), E = C.errors || [];
      const kw = [qz.filter((q) => S.kw[q.id] === q.answer).length, qz.length];
      const fix = [E.filter((x, i) => S.fix[i] === x.right).length, E.length];
      const wrote = (S.explainText || '').trim().split(/\s+/).filter(Boolean).length >= 3 || !!frameSentence();
      const answered = E.every((x, i) => S.fix[i] != null);          /* phần Thử nhanh ở bước Từ khoá không bắt buộc */
      return { subject: S.lawFirst == null ? null : S.lawFirst === spec.law.answer, kw, fix, spoke: !!S.spoke, wrote, done: S.law != null && answered && (S.spoke || wrote), level };
    }
    /* Lưu điểm môn học và tiếng Anh RIÊNG (khoá mới sgk.labScores), không cộng vào bảng xếp hạng. */
    function saveScores() {
      const sc = scores();
      try {
        const all = JSON.parse(window.localStorage.getItem('sgk.labScores') || '{}') || {};
        const en = sc.kw[1] + sc.fix[1] ? (sc.kw[0] + sc.fix[0]) / (sc.kw[1] + sc.fix[1]) : 0;
        all[spec.id] = { subject: sc.subject, english: { kw: sc.kw, fix: sc.fix, pct: Math.round(en * 100), spoke: sc.spoke, wrote: sc.wrote, self: S.self }, level, done: sc.done, t: Date.now() };
        window.localStorage.setItem('sgk.labScores', JSON.stringify(all));
      } catch (e) { /* bỏ qua */ }
    }
    function suggest(sc) {
      if (!sc.done || level >= 4) return 0;
      try {
        const all = JSON.parse(window.localStorage.getItem('sgk.labScores') || '{}') || {};
        const done = Object.keys(all).map((k) => all[k]).filter((x) => x.done && x.level === level).sort((a, b) => b.t - a.t).slice(0, 2);
        return done.length === 2 && done.every((x) => x.english.pct >= 80) ? level + 1 : 0;
      } catch (e) { return 0; }
    }

    /* ---------- vẽ ---------- */
    function render() {
      if (!el) return;
      const steps = [['Dự đoán', 'Predict'], ['Từ khoá', 'Words'], ['Đo và ghi', 'Observe'], ['Quy luật', 'Explain'], ['Nói', 'Speak'], ['Kiểm tra', 'Check']];
      const can = (n) => n === 1 || ((n === 2 || n === 3) && !!S.predict) || (n === 4 && !!S.predict && enough()) || (n >= 5 && S.law != null);
      const lv = '<div class="ilab-lv" role="group" aria-label="Bậc song ngữ"><span class="ilab-lvt" aria-hidden="true">' + t1('Bậc', 'Level') + '</span>' +
        [1, 2, 3, 4].map((n) => '<button type="button" data-act="lvl" data-n="' + n + '" aria-pressed="' + (level === n) + '" title="' + ['', 'Làm quen: tiếng Việt, từ khoá tiếng Anh', 'Song ngữ: tiếng Anh trước, bấm mở tiếng Việt', 'Có hỗ trợ: tiếng Anh kèm nghĩa từ khoá', 'Tự tin: chỉ tiếng Anh'][n] + '">' + n + '</button>').join('') +
        (level === 4 ? '<button type="button" class="ilab-peek" data-act="peek" aria-pressed="' + !!S.peek + '">' + (S.peek ? 'Ẩn tiếng Việt' : 'Tiếng Việt khi cần') + '</button>' : '') + '</div>';
      el.innerHTML = '<div class="ilab" data-ilab="' + spec.id + '" data-step="' + S.step + '" data-level="' + level + '">' + lv +
        '<ol class="ilab-steps">' + steps.map((s, i) => {
          const n = i + 1;
          return '<li><button type="button" data-act="step" data-n="' + n + '"' + (S.step === n ? ' aria-current="step"' : '') + (can(n) ? '' : ' disabled') + '><b>' + n + '</b> <span>' + t1(s[0], s[1]) + '</span></button></li>';
        }).join('') + '</ol>' +
        [null, step1, stepWords, step2, step3, stepSpeak, stepCheck][S.step]() +
        (spec.disclaimer ? '<p class="ilab-disc">' + T2(spec.disclaimer.vi, spec.disclaimer.en) + '</p>' : '') + '</div>';
    }
    /* Chỉ cập nhật phần đổi theo thanh trượt (giữ tiêu điểm bàn phím trên thanh trượt). */
    function live() {
      if (!el || S.step !== 3) return;
      const res = current();
      const app = $('[data-app]', el), rd = $('[data-read]', el), rec = $('[data-act="rec"]', el);
      if (app) app.innerHTML = spec.apparatus(S.setup, res, level);
      if (rd) rd.innerHTML = readHTML(res);
      if (rec) rec.disabled = !res.ok;
      if (res.flags.indexOf('burn') >= 0 && !S.burned) { S.burned = true; live(); }
    }
    function go(n) { S.step = n; if (n === 6) saveScores(); render(); const b = el && $('[data-act="step"][data-n="' + n + '"]', el); if (b) b.focus(); }
    function setVal(k, v) {
      const c = spec.controls.find((x) => x.key === k); if (!c || locked(c)) return;
      if (c.type === 'range') {
        let n = Number(v); if (!isFinite(n)) return;
        n = Math.min(c.max, Math.max(c.min, n));
        S.setup[k] = n;
        $$('[data-k="' + k + '"]', el).forEach((i) => { if (Number(i.value) !== n && document.activeElement !== i) i.value = n; });
      } else S.setup[k] = isNaN(Number(v)) || c.string ? v : Number(v);
      live();
    }

    /* Ghi âm chỉ trên máy (MediaRecorder → Blob URL trong bộ nhớ), không lưu, không tải lên. */
    function startRec() {
      recErr = '';
      if (!S.micOk) return;
      navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
        recChunks = [];
        rec = new window.MediaRecorder(stream);
        rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) recChunks.push(ev.data); };
        rec.onstop = () => {
          stream.getTracks().forEach((tr) => tr.stop());
          if (recUrl) URL.revokeObjectURL(recUrl);
          recUrl = recChunks.length ? URL.createObjectURL(new Blob(recChunks, { type: rec.mimeType || 'audio/webm' })) : null;
          rec = null; S.spoke = !!recUrl; render();
        };
        rec.start(); render();
        setTimeout(() => { if (rec && rec.state === 'recording') rec.stop(); }, 30000);    /* tối đa 30 giây */
      }).catch(() => { recErr = T('Không dùng được micro (bị từ chối hoặc không có).', 'The microphone is blocked or missing.'); rec = null; render(); });
    }
    function stopRec() { if (rec && rec.state === 'recording') rec.stop(); }
    const api = {
      mount(target) {
        el = target;
        onClick = (e) => {
          const tr = e.target.closest('[data-tr]');
          if (tr && el.contains(tr)) { e.preventDefault(); const v = tr.nextElementSibling; const open = v.hidden; v.hidden = !open; tr.setAttribute('aria-expanded', String(open)); return; }
          const b = e.target.closest('[data-act]'); if (!b || !el.contains(b) || b.disabled) return;
          const a = b.dataset.act;
          if (a === 'step') go(Number(b.dataset.n));
          else if (a === 'reveal') { S.reveal = true; render(); const r = $('.ilab-result', el); if (r) r.setAttribute('tabindex', '-1'), r.focus(); }
          else if (a === 'gowords') go(2);
          else if (a === 'go2') go(3);
          else if (a === 'go3') go(4);
          else if (a === 'gospeak') go(5);
          else if (a === 'gocheck') go(6);
          else if (a === 'lvl') { api.setLanguageLevel(Number(b.dataset.n)); try { window.localStorage.setItem(LV_KEY, String(level)); } catch (er) { /* bỏ qua */ } defaultLevel = level; const nb = $('[data-act="lvl"][data-n="' + level + '"]', el); if (nb) nb.focus(); }
          else if (a === 'peek') { S.peek = !S.peek; render(); const pb = $('[data-act="peek"]', el); if (pb) pb.focus(); }
          else if (a === 'recstart') startRec();
          else if (a === 'recstop') stopRec();
          else if (a === 'sub') { S.sub = b.dataset.n; render(); const nb = $('[data-act="sub"][data-n="' + S.sub + '"]', el); if (nb) nb.focus(); }
          else if (a === 'rec') {
            const res = current(); if (!res.ok) return;
            const row = spec.row(S.setup, res);
            if (spec.dupKey && S.rows.some((r) => spec.dupKey(r) === spec.dupKey(row))) {
              const rd = $('[data-read]', el); if (rd) rd.insertAdjacentHTML('beforeend', '<p class="ilab-warn">' + T('Cặp này đã ghi rồi. Hãy thử cặp khác.', 'You already recorded this pair. Try another one.') + '</p>');
              return;
            }
            S.rows.push(row);
            if (!opts.present) { try { const k = 'sgk.labRows'; window.localStorage.setItem(k, String((Number(window.localStorage.getItem(k)) || 0) + 1)); } catch (er) { /* bỏ qua */ } }   /* chỉ số: số lần đo (Giai đoạn 6) */
            render(); const r2 = $('[data-act="rec"]', el); if (r2) r2.focus();
          } else if (a === 'del') { S.rows.splice(Number(b.dataset.i), 1); if (!enough()) S.law = null; render(); }
          else if (a === 'csv') {
            const meta = [['EduVerse', spec.title.vi], ['Câu hỏi', spec.question.vi], ['Sai số đo', S.noise ? 'bật' : 'tắt'], ['Hạt giống', S.noise ? S.seed : '']];
            download('eduverse-' + spec.id + '.csv', M.toCSV(spec.columns.map((c) => ({ label: c.vi + (c.unit ? ' (' + c.unit + ')' : ''), key: c.key, csv: c.csv })), S.rows, meta));
          } else if (a === 'reset') api.reset();
        };
        onInput = (e) => {
          const t = e.target;
          if (t.dataset.k && (t.type === 'range' || t.type === 'number')) setVal(t.dataset.k, t.value);
          else if (t.dataset.txt) S[t.dataset.txt] = t.value.slice(0, 600);
        };
        onChange = (e) => {
          const t = e.target;
          if (t.name === spec.id + '-pred') { S.predict = t.value; render(); const r = $('input[name="' + spec.id + '-pred"]:checked', el); if (r) r.focus(); }
          else if (t.name === spec.id + '-law') { if (S.lawFirst == null) S.lawFirst = t.value; S.law = t.value; render(); const r = $('input[name="' + spec.id + '-law"]:checked', el); if (r) r.focus(); }
          else if (t.dataset.k && (t.tagName === 'SELECT' || t.type === 'radio')) setVal(t.dataset.k, t.value);
          else if (t.dataset.kw) { S.kw[t.dataset.kw] = t.value; render(); const r = $('input[name="' + t.name + '"]:checked', el); if (r) r.focus(); }
          else if (t.dataset.fix != null) { S.fix[Number(t.dataset.fix)] = t.value; saveScores(); render(); const r = $('input[name="' + t.name + '"]:checked', el); if (r) r.focus(); }
          else if (t.dataset.self) { S.self[t.dataset.self] = Number(t.value); }
          else if (t.dataset.frame) { S.frame[t.dataset.frame] = t.value; render(); const f = $('[data-frame="' + t.dataset.frame + '"]', el); if (f) f.focus(); }
          else if (t.hasAttribute('data-micok')) { S.micOk = t.checked; render(); const c = $('[data-micok]', el); if (c) c.focus(); }
          else if (t.hasAttribute('data-asrok')) { S.asrOn = t.checked; render(); const c = $('[data-asrok]', el); if (c) c.focus(); }
          else if (t.hasAttribute('data-noise')) { S.noise = t.checked; live(); }
          else if (t.hasAttribute('data-seed')) { const n = Math.round(Number(t.value)); if (n >= 1) S.seed = n; live(); }
          else if (t.dataset.k && t.type === 'number') { setVal(t.dataset.k, t.value); t.value = S.setup[t.dataset.k]; }
        };
        el.addEventListener('keydown', (e) => { const tr = e.target.closest && e.target.closest('[data-tr]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tr.click(); } });
        el.addEventListener('click', onClick); el.addEventListener('input', onInput); el.addEventListener('change', onChange);
        if (window.SpeakCheck) {
          window.SpeakCheck.bind(el);                                              /* nút micro [data-sc-say] trong bước Nói */
          el.addEventListener('sc:result', (ev) => { S.spoke = true; S.sayRes = ev.detail; render(); });
          window.SpeakCheck.localMode('en-US').then((m) => { if (m === 'available') { S.scLocal = true; if (S.step === 5) render(); } });
        }
        render();
        return api;
      },
      setLanguageLevel(n) { n = Math.round(Number(n)); if (n >= 1 && n <= 4) { level = n; render(); } return level; },
      getObservations() {
        return { id: spec.id, prediction: S.predict, predictText: S.predictText, rows: S.rows.map((r) => Object.assign({}, r)), law: S.law, lawCorrect: S.law == null ? null : S.law === spec.law.answer, explainText: S.explainText, noise: S.noise, seed: S.noise ? S.seed : null,
          english: { level, kw: Object.assign({}, S.kw), fix: Object.assign({}, S.fix), frame: frameSentence(), spoke: !!S.spoke, self: Object.assign({}, S.self) } };
      },
      reset() { const keepSeed = S.seed; Object.assign(S, fresh(), { seed: keepSeed }); if (recUrl) URL.revokeObjectURL(recUrl); recUrl = null; recErr = ''; render(); return api; },
      getScores() { return scores(); },
      destroy() {
        if (rec && rec.state === 'recording') rec.stop();
        if (el) { el.removeEventListener('click', onClick); el.removeEventListener('input', onInput); el.removeEventListener('change', onChange); el.innerHTML = ''; }
        el = null;
      },
      _state: S
    };
    return api;
  }

  const LabSims = (window.LabSims = window.LabSims || {});
  const running = {}, specs = {};
  function register(id, spec, meta) {
    specs[id] = spec;
    LabSims[id] = { fn: (body) => { if (running[id]) running[id].destroy(); running[id] = create(spec).mount(body); }, vi: meta.vi, en: meta.en, intro: meta.intro };
  }
  window.LabKit = {
    create, register, specs, bi, markTerms, scatterSVG, barSVG, fmt, esc, instances: running,
    setDefaultLevel(n) { if (n >= 1 && n <= 4) defaultLevel = n; Object.keys(running).forEach((k) => running[k].setLanguageLevel(n)); }
  };
})();

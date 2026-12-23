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
  let defaultLevel = 1;

  /* ---------- hiển thị song ngữ theo bậc hỗ trợ (supportLevel 1–4) ---------- */
  function bi(level, vi, en, tag) {
    tag = tag || 'span';
    if (en == null || en === '') return '<' + tag + ' class="ilab-vi">' + vi + '</' + tag + '>';
    if (level >= 4) return '<' + tag + ' class="ilab-en" lang="en">' + en + '</' + tag + '>';
    if (level >= 2) return '<' + tag + ' class="ilab-en" lang="en">' + en + '</' + tag + '>' +
      (level === 2 ? '<details class="ilab-tr"><summary>Tiếng Việt</summary><span class="ilab-vi">' + vi + '</span></details>' : '<span class="ilab-vi ilab-vi--sub">' + vi + '</span>');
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
  function create(spec) {
    const minRows = spec.minRows || 3;
    const S = STATE[spec.id] || (STATE[spec.id] = fresh());
    function fresh() {
      const setup = {};
      spec.controls.forEach((c) => { setup[c.key] = c.value; });
      return { step: 1, predict: null, predictText: '', setup, rows: [], noise: false, seed: 2026, law: null, explainText: '', burned: false };
    }
    let el = null, level = defaultLevel, onClick = null, onInput = null, onChange = null;
    const T = (vi, en, tag) => bi(level, vi, en, tag);
    const t1 = (vi, en) => lab1(level, vi, en);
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
        (spec.safety ? '<p class="ilab-safe" role="note">⚠ ' + T(spec.safety.vi, spec.safety.en) + '</p>' : '') +
        '<fieldset class="ilab-pred"><legend>' + T('Em dự đoán thế nào?', 'What do you predict?') + '</legend>' +
        spec.predict.options.map((o) => '<label class="ilab-opt"><input type="radio" name="' + spec.id + '-pred" value="' + o.id + '"' + (S.predict === o.id ? ' checked' : '') + '><span>' + T(o.vi, o.en) + '</span></label>').join('') +
        '<label class="ilab-frame"><span>' + T('Viết lí do (không bắt buộc):', 'Give a reason (optional):') + ' <i lang="en">I predict that … because …</i></span>' +
        '<textarea rows="2" data-txt="predictText" lang="en" placeholder="I predict that … because …">' + esc(S.predictText) + '</textarea></label></fieldset>' +
        '<div class="ilab-nav"><button type="button" class="btn btn--primary" data-act="go2"' + (S.predict ? '' : ' disabled') + '>' + t1('Làm thí nghiệm', 'Do the experiment') + ' →</button>' +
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
      return '<div class="ilab-panel" data-panel="2">' +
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
      const warn = res.ok ? '' : '<p class="ilab-warn">' + T(res.note.vi, res.note.en) + '</p>';
      return spec.readout(res, level) + (res.ok ? '<p class="ilab-note">' + T(res.note.vi, res.note.en) + '</p>' : warn);
    }
    function graphHTML() {
      const g = spec.graph(S.rows, { level, enough: enough(), lawShown: !!S.law });
      return (g.kind === 'bar' ? barSVG(g.bars, g) : scatterSVG(g.points, g)) + (g.caption ? '<p class="ilab-cap">' + g.caption + '</p>' : '');
    }

    /* ---------- BƯỚC 3 ---------- */
    function step3() {
      if (!enough()) return '<div class="ilab-panel" data-panel="3"><p class="ilab-hint">' + t1('Cần ghi ít nhất ' + minRows + ' lần đo trước.', 'Record at least ' + minRows + ' readings first.') + '</p><div class="ilab-nav"><button type="button" class="btn" data-act="go2">← ' + t1('Quay lại đo', 'Back to measuring') + '</button></div></div>';
      const L = spec.law, done = S.law != null, right = S.law === L.answer;
      const pred = spec.predict.options.find((o) => o.id === S.predict);
      return '<div class="ilab-panel" data-panel="3">' +
        '<div class="ilab-graph ilab-graph--big" data-graph>' + graphHTML() + '</div>' +
        '<fieldset class="ilab-pred"><legend>' + T(L.q.vi, L.q.en) + '</legend>' +
        L.options.map((o) => '<label class="ilab-opt' + (done && o.id === L.answer ? ' is-right' : done && o.id === S.law ? ' is-wrong' : '') + '"><input type="radio" name="' + spec.id + '-law" value="' + o.id + '"' + (S.law === o.id ? ' checked' : '') + '><span>' + T(o.vi, o.en) + '</span></label>').join('') + '</fieldset>' +
        (done ? '<div class="ilab-result" role="status">' +
          '<p><b>' + (right ? t1('Đúng với số liệu.', 'This matches the data.') : t1('Chưa khớp số liệu, xem lại đồ thị.', 'This does not match the data. Look at the graph again.')) + '</b></p>' +
          '<div class="ilab-law">' + (function () { const ex = typeof L.explain === 'function' ? L.explain(S.rows, S.setup) : L.explain; return T(ex.vi, ex.en, 'div'); })() + '</div>' +
          (pred ? '<p class="ilab-cmp">' + t1('Dự đoán của em: ', 'Your prediction: ') + T(pred.vi, pred.en) + ' — ' + (pred.id === spec.predict.answer ? t1('khớp với kết quả.', 'it matches the result.') : t1('khác kết quả; điều này bình thường, nhà khoa học cũng sửa dự đoán theo số liệu.', 'it is different. That is normal: scientists change their ideas when the data disagree.')) + '</p>' : '') +
          '<label class="ilab-frame"><span>' + T('Viết kết luận bằng tiếng Anh (không chấm ngữ pháp):', 'Write your conclusion in English (grammar is not marked):') + ' <i lang="en">We observed that … This happens because …</i></span>' +
          '<textarea rows="3" data-txt="explainText" lang="en" placeholder="We observed that … This happens because …">' + esc(S.explainText) + '</textarea></label></div>' : '') +
        '<div class="ilab-nav"><button type="button" class="btn" data-act="go2">← ' + t1('Quay lại đo', 'Back to measuring') + '</button></div></div>';
    }

    /* ---------- vẽ ---------- */
    function render() {
      if (!el) return;
      const steps = [['1', 'Dự đoán', 'Predict'], ['2', 'Đo và ghi', 'Observe'], ['3', 'Rút quy luật', 'Explain']];
      const can = (n) => n === 1 || (n === 2 && !!S.predict) || (n === 3 && !!S.predict && enough());
      el.innerHTML = '<div class="ilab" data-ilab="' + spec.id + '" data-step="' + S.step + '">' +
        '<ol class="ilab-steps">' + steps.map((s) => {
          const n = Number(s[0]);
          return '<li><button type="button" data-act="step" data-n="' + n + '"' + (S.step === n ? ' aria-current="step"' : '') + (can(n) ? '' : ' disabled') + '><b>' + n + '</b> ' + t1(s[1], s[2]) + '</button></li>';
        }).join('') + '</ol>' +
        (S.step === 1 ? step1() : S.step === 2 ? step2() : step3()) +
        (spec.disclaimer ? '<p class="ilab-disc">' + T(spec.disclaimer.vi, spec.disclaimer.en) + '</p>' : '') + '</div>';
    }
    /* Chỉ cập nhật phần đổi theo thanh trượt (giữ tiêu điểm bàn phím trên thanh trượt). */
    function live() {
      if (!el || S.step !== 2) return;
      const res = current();
      const app = $('[data-app]', el), rd = $('[data-read]', el), rec = $('[data-act="rec"]', el);
      if (app) app.innerHTML = spec.apparatus(S.setup, res, level);
      if (rd) rd.innerHTML = readHTML(res);
      if (rec) rec.disabled = !res.ok;
      if (res.flags.indexOf('burn') >= 0 && !S.burned) { S.burned = true; live(); }
    }
    function go(n) { S.step = n; render(); const b = el && $('[data-act="step"][data-n="' + n + '"]', el); if (b) b.focus(); }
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

    const api = {
      mount(target) {
        el = target;
        onClick = (e) => {
          const b = e.target.closest('[data-act]'); if (!b || !el.contains(b) || b.disabled) return;
          const a = b.dataset.act;
          if (a === 'step') go(Number(b.dataset.n));
          else if (a === 'go2') go(2);
          else if (a === 'go3') go(3);
          else if (a === 'rec') {
            const res = current(); if (!res.ok) return;
            const row = spec.row(S.setup, res);
            if (spec.dupKey && S.rows.some((r) => spec.dupKey(r) === spec.dupKey(row))) {
              const rd = $('[data-read]', el); if (rd) rd.insertAdjacentHTML('beforeend', '<p class="ilab-warn">' + T('Cặp này đã ghi rồi. Hãy thử cặp khác.', 'You already recorded this pair. Try another one.') + '</p>');
              return;
            }
            S.rows.push(row); render(); const r2 = $('[data-act="rec"]', el); if (r2) r2.focus();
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
          else if (t.name === spec.id + '-law') { S.law = t.value; render(); const r = $('input[name="' + spec.id + '-law"]:checked', el); if (r) r.focus(); }
          else if (t.dataset.k && (t.tagName === 'SELECT' || t.type === 'radio')) setVal(t.dataset.k, t.value);
          else if (t.hasAttribute('data-noise')) { S.noise = t.checked; live(); }
          else if (t.hasAttribute('data-seed')) { const n = Math.round(Number(t.value)); if (n >= 1) S.seed = n; live(); }
          else if (t.dataset.k && t.type === 'number') { setVal(t.dataset.k, t.value); t.value = S.setup[t.dataset.k]; }
        };
        el.addEventListener('click', onClick); el.addEventListener('input', onInput); el.addEventListener('change', onChange);
        render();
        return api;
      },
      setLanguageLevel(n) { n = Math.round(Number(n)); if (n >= 1 && n <= 4) { level = n; render(); } return level; },
      getObservations() {
        return { id: spec.id, prediction: S.predict, predictText: S.predictText, rows: S.rows.map((r) => Object.assign({}, r)), law: S.law, lawCorrect: S.law == null ? null : S.law === spec.law.answer, explainText: S.explainText, noise: S.noise, seed: S.noise ? S.seed : null };
      },
      reset() { const keepSeed = S.seed; Object.assign(S, fresh(), { seed: keepSeed }); render(); return api; },
      destroy() {
        if (el) { el.removeEventListener('click', onClick); el.removeEventListener('input', onInput); el.removeEventListener('change', onChange); el.innerHTML = ''; }
        el = null;
      },
      _state: S
    };
    return api;
  }

  const LabSims = (window.LabSims = window.LabSims || {});
  const running = {};
  function register(id, spec, meta) {
    LabSims[id] = { fn: (body) => { if (running[id]) running[id].destroy(); running[id] = create(spec).mount(body); }, vi: meta.vi, en: meta.en, intro: meta.intro };
  }
  window.LabKit = {
    create, register, bi, scatterSVG, barSVG, fmt, esc, instances: running,
    setDefaultLevel(n) { if (n >= 1 && n <= 4) defaultLevel = n; Object.keys(running).forEach((k) => running[k].setLanguageLevel(n)); }
  };
})();

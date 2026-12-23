/* ==========================================================================
   LESSON EDITOR — giáo viên soạn bài mới KHÔNG cần lập trình (#/giao-vien/soan-bai). Giai đoạn 6, mục 5.
   6 bước, mỗi màn hình một việc: Thông tin → Mục tiêu → Từ khoá → Nội dung → Câu hỏi → Kiểm tra và lưu.
   Bản nháp tự lưu trên máy (khoá mới sgk.authoredDraft). "Lưu" → bài hiện ngay trong sách của máy này (vai Giáo viên).
   "Tải tệp .json" → gửi cho người quản trị trang đưa vào thư mục content/lessons (xem docs/HUONG_DAN_SOAN_BAI.md).
   ========================================================================== */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const slugify = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  const DK = 'sgk.authoredDraft';
  const STEPS = [['info', 'Thông tin'], ['goals', 'Mục tiêu'], ['terms', 'Từ khoá'], ['steps', 'Nội dung'], ['quiz', 'Câu hỏi'], ['save', 'Kiểm tra và lưu']];
  const blankTerm = () => ({ en: '', ipa: '', vi: '', example: '' });
  const blankStep = () => ({ title: { vi: '', en: '' }, text: { vi: '', en: '' } });
  const blankQ = () => ({ q: { vi: '', en: '' }, options: [{ vi: '', en: '' }, { vi: '', en: '' }, { vi: '', en: '' }], answer: -1, why: { vi: '', en: '' } });
  function fresh() {
    return { id: '', grade: 6, subject: 'khtn', lesson: { number: 'mẫu', vi: '', en: '' }, objectives: { vi: [''], en: [''] },
      terms: Array.from({ length: 6 }, blankTerm), steps: [blankStep(), blankStep()], labs: [], models3d: [], sentenceFrames: ['The results show that …'],
      quiz: { content: [blankQ(), blankQ()], language: [] }, teachingMode: 'M1', usefulExpressions: [], pairCards: [], aiPolicy: 'khong-dung-ai',
      digitalSafetyCodes: [], printable: true, sources: [{ title: 'Chương trình giáo dục phổ thông 2018 (Thông tư 32/2018/TT-BGDĐT)', note: 'Nội dung do giáo viên tự biên soạn.' }], reviewStatus: 'draft', reviewedBy: '' };
  }
  let ED = null, step = 'info';
  const draft = () => { if (!ED) { try { ED = JSON.parse(window.localStorage.getItem(DK)) || fresh(); } catch (e) { ED = fresh(); } } return ED; };
  const keep = () => { try { window.localStorage.setItem(DK, JSON.stringify(ED)); } catch (e) { /* bỏ qua */ } };
  const autoId = () => { ED.id = (ED.subject + ED.grade + '-' + slugify(ED.lesson.vi)).replace(/-+$/, '') || ''; };
  /* Đọc/ghi theo đường dẫn "terms.0.en" */
  const getP = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  const setP = (o, p, v) => { const ks = p.split('.'), last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; };
  const inp = (path, label, opt) => {
    opt = opt || {}; const v = getP(ED, path);
    const attrs = ' data-ed="' + path + '"' + (opt.lang ? ' lang="' + opt.lang + '"' : '') + (opt.ph ? ' placeholder="' + esc(opt.ph) + '"' : '');
    return '<label class="stg__sel ed-f"><span>' + label + '</span>' + (opt.area ? '<textarea rows="' + (opt.rows || 3) + '"' + attrs + '>' + esc(v) + '</textarea>' : '<input type="text"' + attrs + ' value="' + esc(v) + '">') + '</label>';
  };
  function body() {
    if (step === 'info') return '<p class="shp__note">Bắt đầu bài mới, hoặc mở tệp bài (.json) người khác gửi.</p>' +
      '<label class="stg__sel"><span>Lớp</span><select data-ed="grade" data-num>' + [6, 7, 8, 9].map((g) => '<option value="' + g + '"' + (ED.grade === g ? ' selected' : '') + '>Lớp ' + g + '</option>').join('') + '</select></label>' +
      '<label class="stg__sel"><span>Môn</span><select data-ed="subject">' + [['khtn', 'Khoa học tự nhiên'], ['toan', 'Toán'], ['tin', 'Tin học']].map((x) => '<option value="' + x[0] + '"' + (ED.subject === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>' +
      inp('lesson.vi', 'Tên bài (tiếng Việt)', { ph: 'Ví dụ: Đo chiều dài' }) + inp('lesson.en', 'Tên bài (tiếng Anh)', { lang: 'en', ph: 'Example: Measuring length' }) +
      '<div class="ilab-nav"><label class="btn">📂 Mở tệp bài (.json)<input type="file" accept=".json,application/json" data-ed-open hidden></label><button type="button" class="btn" data-ed-new>Bài mới</button></div>';
    if (step === 'goals') return '<p class="shp__note">Mỗi dòng một mục tiêu. Dòng tiếng Anh thứ n là bản dịch của dòng tiếng Việt thứ n.</p>' +
      '<label class="stg__sel ed-f"><span>Mục tiêu (tiếng Việt)</span><textarea rows="4" data-ed-lines="objectives.vi">' + esc(ED.objectives.vi.join('\n')) + '</textarea></label>' +
      '<label class="stg__sel ed-f"><span>Mục tiêu (tiếng Anh)</span><textarea rows="4" lang="en" data-ed-lines="objectives.en">' + esc(ED.objectives.en.join('\n')) + '</textarea></label>';
    if (step === 'terms') return '<p class="shp__note">6–8 từ khoá. Phiên âm đặt giữa hai dấu / /. Câu mẫu tối đa 15 từ.</p>' +
      ED.terms.map((t, i) => '<fieldset class="ed-row"><legend>Từ ' + (i + 1) + (ED.terms.length > 1 ? ' <button type="button" class="ilab-del" data-ed-del="terms.' + i + '" aria-label="Xoá từ ' + (i + 1) + '">✕</button>' : '') + '</legend>' +
        inp('terms.' + i + '.en', 'Từ tiếng Anh', { lang: 'en' }) + inp('terms.' + i + '.ipa', 'Phiên âm', { ph: '/ˈmiːtə(r)/' }) + inp('terms.' + i + '.vi', 'Nghĩa tiếng Việt') + inp('terms.' + i + '.example', 'Câu mẫu', { lang: 'en' }) + '</fieldset>').join('') +
      (ED.terms.length < 8 ? '<button type="button" class="btn" data-ed-add="terms">+ Thêm từ</button>' : '');
    if (step === 'steps') return '<p class="shp__note">Chia bài thành vài phần ngắn. Viết lại bằng lời của thầy cô, không chép nguyên văn sách giáo khoa.</p>' +
      ED.steps.map((s, i) => '<fieldset class="ed-row"><legend>Phần ' + (i + 1) + (ED.steps.length > 1 ? ' <button type="button" class="ilab-del" data-ed-del="steps.' + i + '" aria-label="Xoá phần ' + (i + 1) + '">✕</button>' : '') + '</legend>' +
        inp('steps.' + i + '.title.vi', 'Tiêu đề (tiếng Việt)') + inp('steps.' + i + '.title.en', 'Tiêu đề (tiếng Anh)', { lang: 'en' }) +
        inp('steps.' + i + '.text.vi', 'Nội dung (tiếng Việt)', { area: true }) + inp('steps.' + i + '.text.en', 'Nội dung (tiếng Anh, mỗi câu ≤ 15 từ)', { area: true, lang: 'en' }) + '</fieldset>').join('') +
      (ED.steps.length < 6 ? '<button type="button" class="btn" data-ed-add="steps">+ Thêm phần</button>' : '');
    if (step === 'quiz') return '<p class="shp__note">Câu hỏi kiểm tra kiến thức, mỗi câu 3–4 phương án, chọn một đáp án đúng.</p>' +
      ED.quiz.content.map((q, i) => '<fieldset class="ed-row"><legend>Câu ' + (i + 1) + (ED.quiz.content.length > 1 ? ' <button type="button" class="ilab-del" data-ed-del="quiz.content.' + i + '" aria-label="Xoá câu ' + (i + 1) + '">✕</button>' : '') + '</legend>' +
        inp('quiz.content.' + i + '.q.vi', 'Đề (tiếng Việt)') + inp('quiz.content.' + i + '.q.en', 'Đề (tiếng Anh)', { lang: 'en' }) +
        q.options.map((o, k) => inp('quiz.content.' + i + '.options.' + k + '.vi', 'Phương án ' + 'ABCD'.charAt(k))).join('') +
        (q.options.length < 4 ? '<button type="button" class="btn btn--sm" data-ed-addopt="' + i + '">+ Phương án</button>' : '') +
        '<label class="stg__sel"><span>Đáp án đúng</span><select data-ed="quiz.content.' + i + '.answer" data-num><option value="-1">— chọn —</option>' + q.options.map((o, k) => '<option value="' + k + '"' + (q.answer === k ? ' selected' : '') + '>' + 'ABCD'.charAt(k) + '</option>').join('') + '</select></label>' +
        inp('quiz.content.' + i + '.why.vi', 'Giải thích ngắn') + '</fieldset>').join('') +
      (ED.quiz.content.length < 5 ? '<button type="button" class="btn" data-ed-add="quiz.content">+ Thêm câu</button>' : '');
    const C = window.ContentCheck ? window.ContentCheck.lesson(ED) : { errors: [], warnings: [] };
    return '<label class="stg__sel ed-f"><span>Nguồn tham khảo (mỗi dòng một nguồn)</span><textarea rows="3" data-ed-src>' + esc(ED.sources.map((s) => s.title + (s.note ? ' — ' + s.note : '')).join('\n')) + '</textarea></label>' +
      '<label class="stg__row"><input type="checkbox" data-ed-approve' + (ED.reviewStatus === 'approved' ? ' checked' : '') + '> <span>Tôi là giáo viên bộ môn và đã duyệt nội dung bài (học sinh sẽ thấy bài).</span></label>' +
      (ED.reviewStatus === 'approved' ? inp('reviewedBy', 'Người duyệt (họ tên giáo viên)') : '') +
      '<section class="ed-chk" role="status"><h3>' + (C.errors.length ? '❌ Còn ' + C.errors.length + ' lỗi cần sửa' : '✅ Không còn lỗi') + (C.warnings.length ? ' · ⚠ ' + C.warnings.length + ' lưu ý' : '') + '</h3>' +
      (C.errors.length ? '<ul class="ed-err">' + C.errors.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
      (C.warnings.length ? '<details><summary>Xem lưu ý</summary><ul>' + C.warnings.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></details>' : '') + '</section>' +
      '<div class="ilab-nav"><button type="button" class="btn btn--primary" data-ed-save' + (C.errors.length ? ' disabled' : '') + '>💾 Lưu và xem trong sách</button><button type="button" class="btn" data-ed-json' + (C.errors.length ? ' disabled' : '') + '>⬇ Tải tệp .json</button></div>' +
      '<p class="shp__note">Bài lưu trên máy này hiện trong sách khi ở vai Giáo viên. Để cả trường dùng: gửi tệp .json cho người quản trị trang (hướng dẫn trong tài liệu dự án).</p>';
  }
  function render(app, nav) {
    draft();
    const i = STEPS.findIndex((s) => s[0] === step);
    app.innerHTML = nav(null) + '<main id="main" class="lessons edpg"><header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Góc giáo viên</a></nav>' +
      '<h1 class="lessons__title"><span class="vi">Soạn bài mới</span></h1></header>' +
      '<ol class="ed-steps">' + STEPS.map((s, k) => '<li><button type="button" data-ed-step="' + s[0] + '"' + (s[0] === step ? ' aria-current="step"' : '') + '><b>' + (k + 1) + '</b> ' + s[1] + '</button></li>').join('') + '</ol>' +
      '<section class="ed-body" data-ed-body>' + body() + '</section>' +
      '<nav class="ln-nav">' + (i > 0 ? '<button type="button" class="btn" data-ed-step="' + STEPS[i - 1][0] + '">← ' + STEPS[i - 1][1] + '</button>' : '<span></span>') +
      (i < STEPS.length - 1 ? '<button type="button" class="btn btn--primary" data-ed-step="' + STEPS[i + 1][0] + '">' + STEPS[i + 1][1] + ' →</button>' : '') + '</nav></main>';
    window.scrollTo(0, 0);
  }
  const rerender = () => window.dispatchEvent(new HashChangeEvent('hashchange'));
  document.addEventListener('input', (e) => {
    const t = e.target; if (!ED || !t.closest || !t.closest('.edpg')) return;
    if (t.dataset.ed) { setP(ED, t.dataset.ed, t.hasAttribute('data-num') ? Number(t.value) : t.value); if (t.dataset.ed === 'lesson.vi' || t.dataset.ed === 'grade' || t.dataset.ed === 'subject') autoId(); keep(); }
    else if (t.dataset.edLines) { setP(ED, t.dataset.edLines, t.value.split('\n').map((x) => x.trim()).filter((x, k, a) => x || k < a.length - 1)); keep(); }
    else if (t.hasAttribute('data-ed-src')) { ED.sources = t.value.split('\n').map((x) => x.trim()).filter(Boolean).map((x) => { const p = x.split(' — '); return { title: p[0], note: p.slice(1).join(' — ') }; }); keep(); }
  });
  document.addEventListener('change', (e) => {
    const t = e.target; if (!ED || !t.closest || !t.closest('.edpg')) return;
    if (t.tagName === 'SELECT' && t.dataset.ed) { setP(ED, t.dataset.ed, t.hasAttribute('data-num') ? Number(t.value) : t.value); autoId(); keep(); }
    if (t.hasAttribute('data-ed-approve')) { ED.reviewStatus = t.checked ? 'approved' : 'draft'; if (!t.checked) ED.reviewedBy = ''; keep(); rerender(); }
    if (t.hasAttribute('data-ed-open') && t.files && t.files[0]) {
      const fr = new FileReader();
      fr.onload = () => { try { const L = JSON.parse(fr.result); if (!L || typeof L !== 'object' || !L.lesson) throw new Error('x'); ED = Object.assign(fresh(), L); keep(); step = 'info'; rerender(); } catch (er) { window.alert && window.alert('Tệp không đúng mẫu bài EduVerse.'); } };
      fr.readAsText(t.files[0]);
    }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.edpg [data-ed-step],.edpg [data-ed-add],.edpg [data-ed-del],.edpg [data-ed-addopt],.edpg [data-ed-new],.edpg [data-ed-save],.edpg [data-ed-json]');
    if (!b || !ED) return;
    if (b.dataset.edStep) { step = b.dataset.edStep; rerender(); return; }
    if (b.dataset.edAdd) { const a = getP(ED, b.dataset.edAdd); a.push(b.dataset.edAdd === 'terms' ? blankTerm() : b.dataset.edAdd === 'steps' ? blankStep() : blankQ()); keep(); rerender(); return; }
    if (b.dataset.edDel) { const p = b.dataset.edDel.split('.'), i = Number(p.pop()); getP(ED, p.join('.')).splice(i, 1); keep(); rerender(); return; }
    if (b.dataset.edAddopt != null) { ED.quiz.content[Number(b.dataset.edAddopt)].options.push({ vi: '', en: '' }); keep(); rerender(); return; }
    if (b.hasAttribute('data-ed-new')) { if (!window.confirm || window.confirm('Xoá bản nháp hiện tại và soạn bài mới?')) { ED = fresh(); keep(); rerender(); } return; }
    autoId();
    const clean = JSON.parse(JSON.stringify(ED));
    clean.objectives.vi = clean.objectives.vi.filter(Boolean); clean.objectives.en = clean.objectives.en.slice(0, clean.objectives.vi.length);
    clean.terms = clean.terms.filter((t) => t.en || t.vi);
    clean.quiz.content.forEach((q) => { q.options = q.options.filter((o) => o.vi); });
    if (b.hasAttribute('data-ed-save')) {
      if (window.Authored && window.Authored.saveLocal(clean)) window.location.hash = '#/' + ({ khtn: 'khtn', toan: 'toan', tin: 'lop' }[clean.subject]) + '-' + clean.grade + '/' + clean.id;
      return;
    }
    if (b.hasAttribute('data-ed-json')) {
      const blob = new Blob([JSON.stringify(clean, null, 2) + '\n'], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = clean.id + '.json'; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }
  });
  window.LessonEditor = { render, fresh, slugify, get: () => draft() };
})();

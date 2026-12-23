/* ==========================================================================
   CONTENT CHECK — kiểm tra nội dung bài (Giai đoạn 6, mục 4). Hàm thuần, dùng chung cho:
     - công cụ dòng lệnh  tools/kiem-tra-noi-dung.mjs  (soát mọi bài, xuất docs/KIEM_TRA_NOI_DUNG.md)
     - trình soạn bài của giáo viên (#/giao-vien/soan-bai) — báo lỗi ngay khi soạn
   Bài theo mẫu JSON (CLAUDE.md mục 7): id, grade, subject, lesson, objectives{vi,en}, terms[{en,ipa,vi,example}],
   steps[], labs[], models3d[], sentenceFrames[], quiz{content[],language[]}, teachingMode, usefulExpressions[],
   pairCards[], aiPolicy, digitalSafetyCodes[], printable, sources[], reviewStatus, reviewedBy.
   ========================================================================== */
(function () {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;
  const MAX_WORDS = 15;
  const NLS = /^NLS-ATM[1-8]$/;
  const strip = (s) => String(s == null ? '' : s).replace(/\{([^{}|]+)(?:\|[^{}]+)?\}/g, '$1').replace(/\$[^$]*\$/g, ' X ').replace(/<[^>]+>/g, ' ');
  const blank = (s) => !String(s == null ? '' : s).trim();
  /* Câu tiếng Anh dài hơn 15 từ (CLAUDE.md: Bậc 2–3 tối đa 15 từ một câu). */
  function longSentences(en) {
    return strip(en).split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length > MAX_WORDS);
  }
  /* Kiểm tra một bài soạn theo mẫu JSON. Trả { errors[], warnings[] }; errors = chưa được lưu/công bố. */
  function lesson(L) {
    const E = [], W = [];
    const need = (c, msg) => { if (!c) E.push(msg); };
    if (!L || typeof L !== 'object') return { errors: ['Tệp không phải một bài học.'], warnings: [] };
    need(/^[a-z0-9-]{3,60}$/.test(L.id || ''), 'Mã bài (id) chỉ gồm chữ thường không dấu, số và dấu gạch, 3–60 kí tự.');
    need([6, 7, 8, 9].indexOf(Number(L.grade)) >= 0, 'Lớp (grade) phải là 6, 7, 8 hoặc 9.');
    need(['khtn', 'toan', 'tin'].indexOf(L.subject) >= 0, 'Môn (subject) phải là khtn, toan hoặc tin.');
    need(L.lesson && !blank(L.lesson.vi), 'Thiếu tên bài tiếng Việt.');
    if (L.lesson && blank(L.lesson.en)) W.push('Thiếu tên bài tiếng Anh.');
    const ov = (L.objectives && L.objectives.vi) || [], oe = (L.objectives && L.objectives.en) || [];
    need(ov.length >= 1, 'Cần ít nhất 1 mục tiêu.');
    ov.forEach((x, i) => { if (blank(oe[i])) W.push('Mục tiêu ' + (i + 1) + ': thiếu bản dịch tiếng Anh.'); });
    const T = L.terms || [];
    if (T.length < 6 || T.length > 8) W.push('Nên có 6–8 từ khoá (đang có ' + T.length + ').');
    T.forEach((t, i) => {
      const n = 'Từ khoá ' + (i + 1) + (t && t.en ? ' "' + t.en + '"' : '');
      if (!t || blank(t.en)) E.push(n + ': thiếu từ tiếng Anh.');
      else {
        if (blank(t.vi)) E.push(n + ': thiếu nghĩa tiếng Việt.');
        if (blank(t.ipa)) W.push(n + ': thiếu phiên âm.');
        else if (!/^\/.+\/$/.test(String(t.ipa).trim())) W.push(n + ': phiên âm nên đặt giữa hai dấu / /.');
        if (blank(t.example)) W.push(n + ': thiếu câu mẫu.');
        else longSentences(t.example).forEach((s) => W.push(n + ': câu mẫu dài quá ' + MAX_WORDS + ' từ: "' + s + '"'));
      }
    });
    const S = L.steps || [];
    need(S.length >= 1, 'Cần ít nhất 1 phần nội dung.');
    S.forEach((s, i) => {
      const n = 'Nội dung ' + (i + 1);
      if (!s || blank(s.text && s.text.vi)) E.push(n + ': thiếu chữ tiếng Việt.');
      if (!s || blank(s.text && s.text.en)) W.push(n + ': thiếu bản dịch tiếng Anh.');
      else longSentences(s.text.en).forEach((x) => W.push(n + ': câu tiếng Anh dài quá ' + MAX_WORDS + ' từ: "' + x + '"'));
    });
    const Q = (L.quiz && L.quiz.content) || [];
    if (Q.length < 2) W.push('Nên có ít nhất 2 câu hỏi kiểm tra kiến thức (đang có ' + Q.length + ').');
    Q.forEach((q, i) => {
      const n = 'Câu hỏi ' + (i + 1);
      if (!q || blank(q.q && q.q.vi)) E.push(n + ': thiếu đề tiếng Việt.');
      const o = (q && q.options) || [];
      if (o.length < 2) E.push(n + ': cần ít nhất 2 phương án.');
      if (!(Number.isInteger(q && q.answer) && q.answer >= 0 && q.answer < o.length)) E.push(n + ': chưa chọn đáp án đúng.');
      o.forEach((x, k) => { if (blank(x && x.vi)) E.push(n + ': phương án ' + 'ABCD'.charAt(k) + ' trống.'); });
      if (q && q.q && blank(q.q.en)) W.push(n + ': thiếu đề tiếng Anh.');
    });
    if (!(L.sources || []).filter((x) => !blank(x && (x.title || x))).length) W.push('Thiếu nguồn tham khảo (sources).');
    if (L.reviewStatus !== 'approved') W.push('Bài chưa được giáo viên bộ môn duyệt: học sinh chưa thấy bài này.');
    else if (blank(L.reviewedBy)) E.push('Đánh dấu đã duyệt nhưng thiếu người duyệt (reviewedBy).');
    (L.digitalSafetyCodes || []).forEach((c) => { if (!NLS.test(c)) E.push('Mã năng lực số không hợp lệ: ' + c + ' (chỉ NLS-ATM1 đến NLS-ATM8).'); });
    if (blank(L.aiPolicy)) W.push('Chưa ghi nhãn dùng AI (aiPolicy).');
    return { errors: E, warnings: W };
  }
  /* Soát một bài có sẵn trong sách (định dạng D.lessons): bản dịch, câu dài, nguồn, duyệt. */
  function bookLesson(key, L, gloss) {
    const W = [], used = {};
    let blocks = 0, missingEn = 0, longN = 0;
    const visit = (o) => {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o)) { o.forEach(visit); return; }
      if (typeof o.vi === 'string' && 'en' in o) { blocks++; if (blank(o.en) && !blank(o.vi)) missingEn++; else longN += longSentences(o.en).length; }
      const txt = JSON.stringify(o); let m; const re = /\{[^{}|"]+\|([^{}"]+)\}/g;
      if (o.t) while ((m = re.exec(txt))) used[m[1]] = 1;
      Object.keys(o).forEach((k) => { if (typeof o[k] === 'object') visit(o[k]); });
    };
    visit(L.pages);
    const noIpa = Object.keys(used).filter((k) => gloss && gloss[k] && blank(gloss[k].ipa));
    const noGloss = Object.keys(used).filter((k) => gloss && !gloss[k]);
    if (missingEn) W.push(missingEn + ' đoạn thiếu bản dịch tiếng Anh');
    if (noIpa.length) W.push(noIpa.length + ' thuật ngữ thiếu phiên âm: ' + noIpa.slice(0, 5).join(', '));
    if (noGloss.length) W.push(noGloss.length + ' thuật ngữ chưa có trong từ điển: ' + noGloss.slice(0, 5).join(', '));
    if (longN) W.push(longN + ' câu tiếng Anh dài hơn ' + MAX_WORDS + ' từ');
    if (!L.sources) W.push('thiếu nguồn (sources)');
    if (L.reviewStatus !== 'approved') W.push('chưa duyệt (reviewStatus)');
    return { key, blocks, missingEn, noIpa: noIpa.length, noGloss: noGloss.length, longN, warnings: W };
  }
  root.ContentCheck = { lesson, bookLesson, longSentences, MAX_WORDS };
})();

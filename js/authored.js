/* ==========================================================================
   AUTHORED — bài do giáo viên soạn (Giai đoạn 6, mục 5), KHÔNG cần sửa mã.
   Nguồn bài:
     1. content/index.json + content/lessons/*.json  (đưa lên thư mục content của trang; xem docs/HUONG_DAN_SOAN_BAI.md)
     2. bài giáo viên soạn ngay trên máy (#/giao-vien/soan-bai), lưu ở khoá mới sgk.authored
   Bài có reviewStatus khác "approved" chỉ hiện khi đang ở vai Giáo viên (CLAUDE.md mục 7).
   Chuyển mẫu JSON → định dạng trang sách (D.lessons) để dùng chung trình đọc, từ điển, bài tập.
   ========================================================================== */
(function () {
  'use strict';
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  D.lessons = D.lessons || {}; D.glossary = D.glossary || {};
  const SUBJ = { khtn: 'khtn', toan: 'toan', tin: 'lop' };
  const LOCAL = 'sgk.authored';
  const isTeacher = () => { try { return window.localStorage.getItem('sgk.role') === 'teacher'; } catch (e) { return false; } };
  const visible = (L) => L.reviewStatus === 'approved' || isTeacher();
  const key = (L) => 'au-' + L.id;
  const pair = (o) => ({ vi: (o && o.vi) || '', en: (o && o.en) || '' });
  const loaded = {};                                                                 /* id → { src: 'file'|'local', json } */

  /* Mẫu JSON → trang sách */
  function toBook(L) {
    const k = key(L), gkeys = [];
    (L.terms || []).forEach((t, i) => {
      if (!t || !t.en) return;
      const gk = k + '-t' + i; gkeys.push(gk);
      D.glossary[gk] = { word: t.en, ipa: t.ipa || '', pos: t.pos || '', vi: t.vi || '', ctx: '', ex: { en: t.example || '', vi: '' } };
    });
    const ov = (L.objectives && L.objectives.vi) || [], oe = (L.objectives && L.objectives.en) || [];
    const quiz = (arr, pre) => (arr || []).map((q, i) => ({ id: pre + i, vi: (q.q && q.q.vi) || '', en: (q.q && q.q.en) || '', options: (q.options || []).map(pair), answer: q.answer | 0, whyVi: (q.why && q.why.vi) || '', whyEn: (q.why && q.why.en) || '' }));
    const pages = [
      { number: 1, blocks: [
        { t: 'banner' },
        { t: 'goals', lead: { vi: 'Mục tiêu. Sau bài học này em sẽ:', en: 'Aims. After this lesson you will:' }, items: ov.map((v, i) => ({ vi: v, en: oe[i] || '' })) },
        { t: 'vocab', keys: gkeys, title: { vi: 'Từ khoá', en: 'Key words' }, hint: 'Bấm loa để nghe phát âm.' }
      ] },
      { number: 2, blocks: [].concat.apply([], (L.steps || []).map((s, i) => [{ t: 'h2', n: String(i + 1), vi: (s.title && s.title.vi) || '', en: (s.title && s.title.en) || '' }, { t: 'p', vi: (s.text && s.text.vi) || '', en: (s.text && s.text.en) || '' }])) },
      { number: 3, blocks: [
        { t: 'quiz', title: { vi: 'Kiểm tra nhanh', en: 'Quick check' }, items: quiz(L.quiz && L.quiz.content, 'c').concat(quiz(L.quiz && L.quiz.language, 'l')) },
        { t: 'summary', title: { vi: 'Khung câu cho học sinh', en: 'Sentence frames' }, items: (L.sentenceFrames || []).map((f) => ({ vi: f, en: f })) },
        { t: 'p', vi: 'Nguồn: ' + (L.sources || []).map((s) => (s.title || s) + (s.note ? ' — ' + s.note : '')).join('; ') + (L.reviewStatus === 'approved' ? ' · Đã duyệt: ' + (L.reviewedBy || '') : ' · [CHỜ GIÁO VIÊN BỘ MÔN DUYỆT]'), en: '' }
      ] }
    ];
    return {
      gradeId: Number(L.grade), number: String((L.lesson && L.lesson.number) || 'mẫu'), book: '',
      title: pair(L.lesson), topic: { label: 'Bài', labelEn: 'Lesson', number: 'GV', vi: 'Bài giáo viên soạn', en: 'Teacher-made lesson' },
      spreadLabels: ['Mục tiêu và từ khoá', 'Kiểm tra nhanh'], pages, sources: L.sources, reviewStatus: L.reviewStatus, authored: true
    };
  }
  /* Gắn bài vào mục lục của môn và lớp tương ứng. */
  function attach(L, src) {
    if (!L || !L.id || !SUBJ[L.subject]) return false;
    loaded[L.id] = { src, json: L };
    if (!visible(L)) return false;
    const slug = SUBJ[L.subject] + '-' + L.grade, g = (D.grades || []).find((x) => x.slug === slug);
    if (!g) return false;
    D.lessons[key(L)] = toBook(L);
    g.available = true; g.topics = g.topics || [];
    let t = g.topics.find((x) => x.authored);
    if (!t) { t = { vi: 'Bài giáo viên soạn', en: 'Teacher-made lessons', authored: true, lessons: [] }; g.topics.push(t); }
    const item = { slug: L.id, number: String((L.lesson && L.lesson.number) || 'mẫu'), vi: (L.lesson && L.lesson.vi) + (L.reviewStatus === 'approved' ? '' : ' (chờ duyệt)'), en: (L.lesson && L.lesson.en) || '', content: key(L) };
    const i = t.lessons.findIndex((x) => x.slug === L.id);
    if (i >= 0) t.lessons[i] = item; else t.lessons.push(item);
    return true;
  }
  function locals() { try { return JSON.parse(window.localStorage.getItem(LOCAL) || '[]') || []; } catch (e) { return []; } }
  function saveLocal(L) { const a = locals().filter((x) => x.id !== L.id); a.push(L); try { window.localStorage.setItem(LOCAL, JSON.stringify(a)); } catch (e) { return false; } attach(L, 'local'); return true; }
  function removeLocal(id) { try { window.localStorage.setItem(LOCAL, JSON.stringify(locals().filter((x) => x.id !== id))); } catch (e) { /* bỏ qua */ } }
  /* Tải danh sách bài trên trang. Mạng trước; mất mạng thì service worker trả bản đã lưu. */
  let ready = null;
  function load() {
    if (ready) return ready;
    locals().forEach((L) => attach(L, 'local'));
    if (typeof fetch !== 'function') return (ready = Promise.resolve([]));
    ready = fetch('content/index.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : { lessons: [] })).then((ix) =>
      Promise.all((ix.lessons || []).map((f) => fetch('content/lessons/' + encodeURIComponent(f), { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)))
    ).then((arr) => {
      const ok = arr.filter(Boolean); ok.forEach((L) => { if (!loaded[L.id] || loaded[L.id].src !== 'local') attach(L, 'file'); });
      return ok;
    }).catch(() => []);
    return ready;
  }
  /* Đổi vai Học sinh / Giáo viên: gắn lại để bài chờ duyệt ẩn hoặc hiện đúng vai. */
  function refresh() {
    (D.grades || []).forEach((g) => { if (!g.topics) return; const had = g.topics.some((t) => t.authored); g.topics = g.topics.filter((t) => !t.authored); if (had && !g.topics.length) g.available = false; });
    Object.keys(loaded).forEach((id) => attach(loaded[id].json, loaded[id].src));
  }
  window.Authored = { load, refresh, attach, toBook, locals, saveLocal, removeLocal, loaded, key, files: () => Object.keys(loaded).filter((k) => loaded[k].src === 'file').map((k) => loaded[k].json) };
})();

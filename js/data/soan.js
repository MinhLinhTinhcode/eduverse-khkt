/* ==========================================================================
   KHUÔN SOẠN BÀI (dùng cho Tin học 9 từ bản 2.5). Chuỗi song ngữ viết "tiếng Việt || English".
   Từ khoá trong câu tiếng Anh: {word|khoá từ điển}. Công thức bảng tính có dấu $ thì viết \\$.
   ========================================================================== */
(function () {
  'use strict';
  const t = (s) => { const i = s.indexOf(' || '); return i < 0 ? { vi: s, en: s } : { vi: s.slice(0, i), en: s.slice(i + 4) }; };
  const o = (s) => (s.indexOf(' || ') < 0 ? s : t(s));
  const khoi = (x) => (typeof x === 'string' ? Object.assign({ t: 'p' }, t(x)) : x);
  window.SOAN = {
    p: (s, badge) => Object.assign({ t: 'p' }, t(s), badge ? { badge: badge } : { plain: true }),
    h2: (n, s) => Object.assign({ t: 'h2', n: String(n) }, t(s)),
    h3: (s) => Object.assign({ t: 'h3' }, t(s)),
    goals: (...l) => ({ t: 'goals', lead: { vi: 'Sau bài học này em sẽ:', en: 'After this lesson you will:' }, items: l.map(t) }),
    act: (no, title, body) => Object.assign({ t: 'activity', no: no, title: t(title), items: [], style: 'plain' }, t(body)),
    tip: (...l) => ({ t: 'tip', items: l.map(t) }),
    ask: (...l) => ({ t: 'ask', items: l.map(t) }),
    ul: (...l) => ({ t: 'list', items: l.map(t) }),
    ol: (...l) => ({ t: 'olist', style: 'num', items: l.map(t) }),
    /* bảng thường: hàng đầu là tiêu đề. sheet: bảng tính, thêm tên cột A, B, C và số dòng */
    tb: (...r) => ({ t: 'table', head: true, cls: 'vtbl--chu', rows: r.map((x) => x.map(o)) }),
    sheet: (cot, dong, ...r) => ({ t: 'table', head: true, cls: 'vtbl--sheet', rows: [[''].concat(cot.split(''))].concat(r.map((x, i) => [String(dong + i)].concat(x.map(o)))) }),
    fig: (art, no, s) => Object.assign({ t: 'fig', art: art, no: no, wide: true }, t(s)),
    code: (lang, text, cap) => ({ t: 'code', lang: lang, text: text, cap: cap ? t(cap) : undefined }),
    head: (kind, s) => Object.assign({ t: 'head', kind: kind }, t(s)),
    ex: (kind, no, body, sol) => Object.assign({ t: 'ex', kind: kind, no: no, body: [].concat(body).map(khoi) }, sol ? { solution: [].concat(sol).map(khoi) } : {}),
    q: (id, s, opts, answer, why) => { const w = t(why); return Object.assign({ id: id, options: opts.map(t), answer: answer, whyVi: w.vi, whyEn: w.en }, t(s)); },
    quiz: (...l) => ({ t: 'quiz', title: { vi: 'Tự kiểm tra', en: 'Self-check' }, items: l }),
    sum: (...l) => ({ t: 'summary', title: { vi: 'Tóm tắt bài học', en: 'Lesson summary' }, items: l.map(t) }),
    voc: (s) => ({ t: 'vocab', title: { vi: 'Từ vựng trong bài', en: 'Words from this lesson' }, hint: 'Bấm vào từ để xem ví dụ, bấm loa để nghe.', keys: s.split(' ') }),
    /* bai('5', tên, chủ đề, nhãn, { 20: [khối], 21: [khối] }) */
    bai: (so, ten, topic, labels, trang) => ({ gradeId: 9, number: so, book: 'Tin học 9', title: t(ten), topic: topic, spreadLabels: labels, pages: Object.keys(trang).map((n, i) => ({ number: Number(n), blocks: (i ? [] : [{ t: 'banner' }]).concat(trang[n]) })) })
  };
})();

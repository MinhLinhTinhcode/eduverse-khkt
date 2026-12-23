/* ==========================================================================
   THÍ NGHIỆM (#/thi-nghiem) — mục thứ hai của thanh dưới (CLAUDE.md mục 10: Học, Thí nghiệm, Luyện nói, Tôi).
   Học từ bản remix buimai123/eduverse-khkt (phiên bản 2.0): gom mọi thí nghiệm, mô hình trong các bài
   thành một phòng thí nghiệm, lọc theo chủ đề. Mỗi màn hình một việc:
     #/thi-nghiem              chọn thí nghiệm (mặc định: "Nên thử trước")
     #/thi-nghiem/c-<chủ đề>   thí nghiệm của một chủ đề
     #/thi-nghiem/<mã>         làm MỘT thí nghiệm, có nút về bài học tương ứng
   Thí nghiệm vẫn nằm nguyên trong bài; trang này chỉ là lối vào nhanh.
   ========================================================================== */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TOPICS = [
    ['dien', 'Điện', 'Electricity'], ['tu', 'Điện từ', 'Electromagnetism'], ['quang', 'Ánh sáng', 'Light'], ['nangluong', 'Năng lượng', 'Energy'],
    ['hoa', 'Hoá vô cơ', 'Inorganic chemistry'], ['phantu', 'Hoá hữu cơ', 'Organic chemistry'], ['trai', 'Trái Đất', 'The Earth'], ['sinh', 'Sinh học', 'Biology'], ['toan', 'Toán', 'Maths'], ['tin', 'Tin học', 'Informatics']
  ];
  /* Thí nghiệm theo khung 6 bước và mô hình 3D lên đầu, rồi các thí nghiệm hay của từng chủ đề. */
  const FEATURED = ['inq-ohm', 'inq-tir', 'inq-series', 'm3d-gen', 'm3d-dna', 'm3d-alkane', 'chem-free', 'w42-scope', 'em-generator', 'olab-halfdisk', 'fall', 'mol-board', 'cross-lab', 'dna-lab', 'distill', 'system'];
  /* Bài phân loại, ôn tập, bài tập vẫn nằm trong bài học; trang Thí nghiệm chỉ bày phần thao tác được với dụng cụ, mô hình. */
  const NOT_LAB = /^(ôn |phân loại|vai trò|ứng dụng|bài tập|ưu điểm|tác hại|tác động|thuật ngữ|ý nghĩa|nhận xét|em có biết|mốc thời gian|lịch sử|chất nào|bảng \d|so sánh|dự đoán hay|nguồn|chọn kim loại theo|sử dụng|đọc hình|nguyên phân hay|di truyền hay|hoà trộn hay|hydrocarbon hay|trò chơi)/i;
  const SUBJ = (g) => (/^toan/.test(g.slug) ? 'Toán' : /^lop/.test(g.slug) ? 'Tin học' : 'KHTN');
  function topicOf(g, l) {
    if (/^toan/.test(g.slug)) return 'toan';
    if (/^lop/.test(g.slug)) return 'tin';
    const n = parseInt(l.number, 10);
    return n <= 4 ? 'nangluong' : n <= 10 ? 'quang' : n <= 13 ? 'dien' : n <= 15 ? 'tu' : n <= 17 ? 'nangluong' : n <= 21 ? 'hoa' : n <= 32 ? 'phantu' : n <= 35 ? 'trai' : 'sinh';
  }
  let LABS = null;
  function labs() {
    if (LABS) return LABS;
    const D = window.TEXTBOOK, S = (window.Interactive && window.Interactive.sims) || {}, seen = {};
    LABS = [];
    D.grades.filter((g) => g.available && !/^nv/.test(g.slug)).forEach((g) => g.topics.forEach((t) => t.lessons.forEach((l) => {
      const L = l.content && D.lessons[l.content]; if (!L) return;
      L.pages.forEach((p) => p.blocks.forEach((b) => {
        if (b.t !== 'sim' || !S[b.id] || seen[b.id]) return; seen[b.id] = 1;
        const vi = String(S[b.id].vi || '').replace(/\s*\((Hình|Bảng|H\.|câu hỏi)[^)]*\)/g, '').trim();
        LABS.push({ id: b.id, vi, en: String(S[b.id].en || '').replace(/\s*\((Fig|Table|opening)[^)]*\)/gi, '').trim(), topic: topicOf(g, l), g, l, page: p.number, real: !NOT_LAB.test(vi) });
      }));
    })));
    return LABS;
  }
  const byId = (id) => labs().find((x) => x.id === id);
  const art = (k) => (window.HinhVe ? window.HinhVe.mon(k) : '');
  function grid(list) {
    return '<ul class="tn-labs">' + list.map((x) => '<li><a class="tn-lab tn-l-' + x.topic + '" href="#/thi-nghiem/' + esc(x.id) + '"><span class="tn-lab__a">' + art(x.topic) + '</span>' +
      '<span class="tn-lab__t"><b>' + esc(x.vi) + '</b><span class="tn-en" lang="en">' + esc(x.en) + '</span><small>' + SUBJ(x.g) + ' ' + esc(x.g.id) + ', bài ' + esc(x.l.number) + '</small></span></a></li>').join('') + '</ul>';
  }
  function head(nav, title, en) {
    return nav(null) + '<main id="main" class="lessons tnpg"><header class="lessons__head"><h1 class="lessons__title"><span class="vi">' + esc(title) + '</span>' + (en ? '<span class="en" lang="en">' + esc(en) + '</span>' : '') + '</h1></header>';
  }
  function list(app, nav, arg) {
    const t = /^c-/.test(arg || '') ? TOPICS.find((x) => 'c-' + x[0] === arg) : null;
    const have = TOPICS.filter((x) => labs().some((y) => y.topic === x[0] && y.real));
    const chips = '<nav class="tn-chips" aria-label="Chủ đề thí nghiệm"><a href="#/thi-nghiem"' + (t ? '' : ' aria-current="page"') + '>Nên thử trước</a>' +
      have.map((x) => '<a href="#/thi-nghiem/c-' + x[0] + '"' + (t === x ? ' aria-current="page"' : '') + '>' + x[1] + '</a>').join('') + '</nav>';
    const L = t ? labs().filter((x) => x.topic === t[0] && x.real) : FEATURED.map(byId).filter(Boolean);
    app.innerHTML = head(nav, 'Thí nghiệm', t ? t[2] : 'Virtual lab') + chips + grid(L) +
      '<p class="shp__note">Mô phỏng không thay thế thực hành thật. Thí nghiệm có hoá chất, điện lưới: chỉ làm khi có thầy cô hướng dẫn.</p></main>';
    window.scrollTo(0, 0);
  }
  function one(app, nav, x) {
    const t = TOPICS.find((y) => y[0] === x.topic);
    app.innerHTML = nav(null) + '<main id="main" class="lessons tnpg tn-one tn-l-' + x.topic + '"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/thi-nghiem/c-' + x.topic + '">Thí nghiệm ' + esc(t[1].toLowerCase()) + '</a></nav>' +
      '<div class="tn-one__sim">' + window.Interactive.placeholder({ id: x.id }) + '</div>' +
      '<p class="tn-one__f"><a class="btn btn--primary" href="#/' + x.g.slug + '/' + x.l.slug + '/' + x.page + '">Đọc bài ' + esc(x.l.number) + ': ' + esc(x.l.vi) + '</a></p></main>';
    window.Interactive.mount(app);
    window.scrollTo(0, 0);
  }
  function render(parts, h) {
    const x = parts[1] && !/^c-/.test(parts[1]) ? byId(parts[1]) : null;
    if (x) one(h.app, h.nav, x); else list(h.app, h.nav, parts[1]);
    return true;
  }
  window.ThiNghiem = { render, labs, byId, topicOf, TOPICS, FEATURED };
})();

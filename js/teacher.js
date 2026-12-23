/* ==========================================================================
   GÓC GIÁO VIÊN — Giai đoạn 5: giáo viên dùng một tay trên điện thoại (360 px, chữ lớn, tối đa 2 lần chạm).
   Nạp SAU phrases.js, lab-kit.js, lab-specs.js; TRƯỚC app.js (app.js gọi Teacher.render).

   #/giao-vien               5 việc: Nói ngay · Thẻ tiết dạy · Trình chiếu · Giao bài · Minh chứng
   #/giao-vien/noi-ngay      câu tiếng Anh theo tình huống; tìm không dấu; lọc A2/B1/B2 (mặc định A2); nghe chậm / thường; câu hay dùng
   #/giao-vien/the-tiet      chọn môn → bài → mức dạy M1/M2 → một trang (in A4, xuất Word) + thẻ hỏi – đáp cặp đôi A/B
   #/giao-vien/trinh-chieu   thí nghiệm toàn màn hình, ẩn đáp án tới khi giáo viên bấm, đổi bậc song ngữ
   #/giao-vien/minh-chung    số tiết dạy bằng tiếng Anh theo lớp và môn (so với 35 tiết/năm), chỉ tính tiết giáo viên xác nhận;
                             số bài, thí nghiệm, sản phẩm nói/viết theo lớp, KHÔNG có tên học sinh; câu mẫu sinh hoạt tổ chuyên môn
   Mọi dữ liệu nằm trên máy giáo viên (khoá mới: sgk.favPhrases, sgk.tlog). Phần Nói ngay chạy khi mất mạng (đã nằm trong gói mã).
   ========================================================================== */
(function () {
  'use strict';
  const D = window.TEXTBOOK || {};
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const plain = (s) => (window.TextbookFmt ? window.TextbookFmt.plain(s) : String(s || '').replace(/\{([^{}|]+)\|[^{}]+\}/g, '$1').replace(/\$/g, ''));
  const rd = (k, d) => { try { const v = JSON.parse(window.localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const wr = (k, v) => { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };
  const SLOW = 0.6, NORMAL = 0.9;

  /* ======================================================================
     1. NÓI NGAY
     ====================================================================== */
  /* Câu thêm (nhóm tự soạn): làm thí nghiệm, sinh hoạt tổ chuyên môn. Mức A2/B1/B2 do nhóm ước lượng. [CẦN GIÁO VIÊN TIẾNG ANH DUYỆT] */
  const LAB = [
    ['Put on your safety glasses.', 'Các em đeo kính bảo hộ vào.', 'A2'],
    ['Do not touch the chemicals with your hands.', 'Không chạm tay vào hoá chất.', 'A2'],
    ['What do you predict will happen?', 'Các em dự đoán điều gì sẽ xảy ra?', 'A2'],
    ['Change one thing at a time.', 'Mỗi lần chỉ thay đổi một yếu tố.', 'A2'],
    ['Record your results in the table.', 'Ghi kết quả vào bảng.', 'A2'],
    ['Read the scale carefully.', 'Đọc số trên thang đo cẩn thận.', 'A2'],
    ['Switch off the power supply.', 'Tắt nguồn điện.', 'A2'],
    ['Wash your hands after the experiment.', 'Rửa tay sau khi làm thí nghiệm.', 'A2'],
    ['Repeat the measurement three times.', 'Đo lặp lại ba lần.', 'B1'],
    ['Draw a graph of your results.', 'Vẽ đồ thị từ kết quả của các em.', 'B1'],
    ['Was your prediction correct?', 'Dự đoán của em có đúng không?', 'B1'],
    ['What pattern can you see in the data?', 'Các em thấy quy luật gì trong số liệu?', 'B1'],
    ['Explain your results using the key words.', 'Giải thích kết quả bằng các từ khoá.', 'B2'],
    ['How could we make the experiment more accurate?', 'Làm thế nào để thí nghiệm chính xác hơn?', 'B2']
  ];
  const SHCM = [
    ['Let\'s start our team meeting.', 'Chúng ta bắt đầu buổi sinh hoạt tổ.', 'A2'],
    ['Today we will look at the lesson plan for...', 'Hôm nay chúng ta xem kế hoạch bài dạy cho...', 'A2'],
    ['What went well in this lesson?', 'Tiết học này điều gì làm tốt?', 'A2'],
    ['What can we do better next time?', 'Lần sau ta có thể làm tốt hơn điều gì?', 'A2'],
    ['Students used English for about ... minutes.', 'Học sinh dùng tiếng Anh khoảng ... phút.', 'B1'],
    ['Most students could say the key words.', 'Phần lớn học sinh nói được các từ khoá.', 'B1'],
    ['I suggest we use more pair work.', 'Tôi đề xuất dùng thêm hoạt động cặp đôi.', 'B1'],
    ['Who would like to try this activity next week?', 'Ai muốn thử hoạt động này vào tuần sau?', 'B1'],
    ['Let\'s agree on the next steps.', 'Chúng ta thống nhất các bước tiếp theo.', 'B1'],
    ['The evidence shows that students understood the main idea.', 'Minh chứng cho thấy học sinh hiểu ý chính.', 'B2'],
    ['Thank you all for your ideas.', 'Cảm ơn mọi người đã góp ý.', 'A2']
  ];
  const SIT = [
    ['vao-lop', '👋', 'Vào lớp', ['mo-dau', 'pl-mo']],
    ['giao-viec', '📝', 'Giao việc', ['pl-nv', 'hoat-dong', 'sach', 'pl-td', 'quan-lop', 'pl-ql']],
    ['thi-nghiem', '🧪', 'Làm thí nghiệm', ['@lab']],
    ['hoi-dap', '❓', 'Hỏi – đáp', ['pl-kt', 'hoi-dap', 'pl-tl']],
    ['nhan-xet', '👍', 'Nhận xét', ['pl-nx', 'khen', 'pl-kk']],
    ['ket-thuc', '🔚', 'Kết thúc', ['ket-thuc', 'pl-kt2']]
  ];
  const FAV0 = ['Good morning, everyone. Please take your seats.', 'Work in pairs.', 'Do you understand?', 'Well done!', 'Record your results in the table.', 'That\'s all for today.'];
  function allPhrases() {
    const P = window.Phrases, out = [], seen = {};
    const push = (it, sit) => { const k = norm(it[0]); if (seen[k]) { if (seen[k].sits.indexOf(sit) < 0) seen[k].sits.push(sit); return; } const lv = it[2] || (P && P.levelOf ? P.levelOf(it).lv : 'A2'); seen[k] = { en: it[0], vi: it[1], lv, sits: [sit] }; out.push(seen[k]); };
    SIT.forEach((s) => s[3].forEach((gid) => {
      if (gid === '@lab') LAB.forEach((it) => push(it, s[0]));
      else if (P) { const g = P.groups.find((x) => x.id === gid); if (g) g.items.forEach((it) => push(it, s[0])); }
    }));
    if (P) P.groups.forEach((g) => g.items.forEach((it) => push(it, 'khac')));
    return out;
  }
  let PH = null;
  const phrases = () => (PH || (PH = allPhrases()));
  const favs = () => rd('sgk.favPhrases', FAV0);
  const NN = { sit: null, lv: 'A2', q: '' };
  function card(p) {
    const on = favs().indexOf(p.en) >= 0;
    return '<li class="nn-c"><p class="nn-en" lang="en">' + esc(p.en) + '</p><p class="nn-vi">' + esc(p.vi) + ' <small class="nn-lv">' + esc(p.lv) + '</small></p>' +
      '<div class="nn-b"><button type="button" class="btn nn-say" data-say="' + esc(p.en.replace(/\.\.\./g, ' ')) + '" data-rate="' + SLOW + '" aria-label="' + esc('Nghe chậm: ' + p.en) + '">🐢 Chậm</button>' +
      '<button type="button" class="btn btn--primary nn-say" data-say="' + esc(p.en.replace(/\.\.\./g, ' ')) + '" data-rate="' + NORMAL + '" aria-label="' + esc('Nghe: ' + p.en) + '">🔊 Nghe</button>' +
      '<button type="button" class="btn nn-fav" data-fav="' + esc(p.en) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Bỏ khỏi câu hay dùng' : 'Thêm vào câu hay dùng') + '">' + (on ? '★' : '☆') + '</button></div></li>';
  }
  function nnList() {
    const all = phrases();
    let list, title;
    if (NN.q.trim()) {
      const q = norm(NN.q.trim());
      const hit = all.filter((p) => norm(p.vi).indexOf(q) >= 0 || norm(p.en).indexOf(q) >= 0);
      list = hit.filter((p) => p.lv === NN.lv);
      title = 'Kết quả tìm “' + esc(NN.q.trim()) + '”';
      if (!list.length && hit.length) { list = hit; title += ' (không có câu ' + NN.lv + ', hiện mọi mức)'; }
    } else if (NN.sit) {
      const s = SIT.find((x) => x[0] === NN.sit);
      list = all.filter((p) => p.sits.indexOf(NN.sit) >= 0 && p.lv === NN.lv); title = s[1] + ' ' + s[2];
    } else {
      const f = favs(); list = f.map((en) => all.find((p) => p.en === en)).filter(Boolean); title = '⭐ Câu hay dùng';
    }
    return '<h2 class="nn-h">' + title + ' <small>' + list.length + ' câu</small></h2>' +
      (list.length ? '<ul class="nn-list">' + list.map(card).join('') + '</ul>' : '<p class="shp__note">Không có câu phù hợp. Thử từ khác hoặc mức khác.</p>');
  }
  function noiNgay(app, nav) {
    app.innerHTML = nav(null) + '<main id="main" class="lessons nn">' +
      '<header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Góc giáo viên</a></nav><h1 class="lessons__title"><span class="vi">Nói ngay</span></h1></header>' +
      '<label class="nn-search"><span class="sr-only">Tìm câu bằng tiếng Việt, có dấu hay không dấu đều được</span><input type="search" data-nn-q value="' + esc(NN.q) + '" placeholder="🔎 Tìm: vang mat, nhom, thi nghiem…" autocomplete="off" enterkeyhint="search"></label>' +
      '<div class="nn-lvs" role="group" aria-label="Mức tiếng Anh">' + ['A2', 'B1', 'B2'].map((l) => '<button type="button" class="nn-lvb" data-nn-lv="' + l + '" aria-pressed="' + (NN.lv === l) + '">' + l + '</button>').join('') + '</div>' +
      '<div class="nn-sits" role="group" aria-label="Tình huống">' + [['', '⭐', 'Hay dùng']].concat(SIT).map((s) => '<button type="button" class="nn-sit" data-nn-sit="' + s[0] + '" aria-pressed="' + ((NN.sit || '') === s[0] && !NN.q) + '"><span aria-hidden="true">' + s[1] + '</span> ' + s[2] + '</button>').join('') + '</div>' +
      '<div data-nn-list aria-live="polite">' + nnList() + '</div>' +
      '<p class="shp__note">Giọng đọc dùng bộ đọc có sẵn trên máy, chạy được khi mất mạng nếu máy đã có giọng tiếng Anh. Đổi giọng và tốc độ ở Cài đặt → Giọng đọc.</p></main>';
  }
  function refreshNN() { const l = $('[data-nn-list]'); if (l) l.innerHTML = nnList(); $$('[data-nn-sit]').forEach((b) => b.setAttribute('aria-pressed', String((NN.sit || '') === b.dataset.nnSit && !NN.q))); $$('[data-nn-lv]').forEach((b) => b.setAttribute('aria-pressed', String(NN.lv === b.dataset.nnLv))); }

  /* ======================================================================
     2. THẺ TIẾT DẠY
     ====================================================================== */
  const LAB_OF = { 'khtn9-bai6': 'inq-tir', 'khtn9-bai11': 'inq-ohm', 'khtn9-bai19': 'inq-series' };
  const TT = { subj: null, key: null, mode: 'M1' };
  function grades() { return (D.grades || []).filter((g) => g.available && g.topics && /^(lop|toan|khtn)-9$/.test(g.slug)); }
  function lessonsOf(g) { const out = []; g.topics.forEach((t) => t.lessons.forEach((l) => { if (l.content && D.lessons[l.content]) out.push(l); })); return out; }
  function goalsOf(L) {
    for (const pg of L.pages || []) for (const b of pg.blocks || []) if (b.t === 'goals' && b.items) return b.items.map((x) => ({ vi: plain(x.vi), en: plain(x.en || '') }));
    return [];
  }
  function termsOf(key) {
    const lab = LAB_OF[key] && window.LabKit && window.LabKit.specs[LAB_OF[key]];
    if (lab && lab.clil) return lab.clil.terms.map((t) => ({ en: t.en, vi: t.vi, ipa: t.ipa, pos: t.pos, ex: t.ex }));
    const L = D.lessons[key], G = D.glossary || {}, out = [], seen = {};
    const re = /\{([^{}|"]+?)\|([^{}"]+?)\}/g; let m; const txt = JSON.stringify(L.pages);
    while ((m = re.exec(txt)) && out.length < 8) { const g = G[m[2]]; if (g && !seen[m[2]]) { seen[m[2]] = 1; out.push({ en: g.word, vi: g.vi, ipa: g.ipa, pos: g.pos, ex: g.ex && g.ex.en }); } }
    return out;
  }
  function planOf(key, mode) {
    const L = D.lessons[key], isLab = !!LAB_OF[key], terms = termsOf(key).slice(0, 8);
    const t = (i) => (terms[i] ? terms[i].en : 'this word');
    const commands = isLab
      ? ['Make a prediction first.', 'Change one thing at a time.', 'Record your results in the table.', 'Draw a graph of your results.', 'Tell your partner what you observed.']
      : ['Open your book to page ' + ((L.pages && L.pages[0] && L.pages[0].number) || '...') + '.', 'Listen and repeat the key words.', 'Work in pairs.', 'Write the answer in your notebook.', 'Check your answer with your partner.'];
    const questions = isLab
      ? ['What do you predict will happen?', 'What did you observe?', 'Why does this happen?']
      : ['What does “' + t(0) + '” mean?', 'Can you give an example of “' + t(1) + '”?', 'How is “' + t(0) + '” different from “' + t(2) + '”?'];
    const frames = isLab ? ['I predict that … because …', 'We observed that …', 'The results show that …', 'This happens because …'] : ['“' + t(0) + '” means …', 'An example of “' + t(1) + '” is …', 'I think … because …', 'The answer is … because …'];
    const act = mode === 'M2' ? (isLab
      ? [['Khởi động: dự đoán (3 phút)', 'Cả lớp; giáo viên nêu câu hỏi nghiên cứu', 'Câu dự đoán I predict that …'], ['Từ khoá (4 phút)', 'Nghe – nhắc lại; cặp đôi hỏi – đáp bằng thẻ A/B', 'Học sinh nói đúng 6 từ khoá'], ['Thí nghiệm, ghi số liệu (8 phút)', 'Nhóm 4; mỗi nhóm một máy hoặc màn chiếu chung', 'Bảng số liệu ≥ 3 lần đo, đồ thị'], ['Rút quy luật, nói kết luận (4 phút)', 'Cặp đôi; 2 nhóm trình bày', 'Câu The results show that …']]
      : [['Khởi động (3 phút)', 'Cả lớp; câu hỏi gợi mở', 'Câu trả lời ngắn bằng tiếng Anh'], ['Từ khoá (5 phút)', 'Nghe – nhắc lại; thẻ hỏi – đáp cặp đôi', 'Học sinh nói đúng 6 từ khoá'], ['Luyện tập (8 phút)', 'Cá nhân rồi cặp đôi đối chiếu', 'Bài làm có dùng khung câu'], ['Chia sẻ (3 phút)', '2 – 3 học sinh trình bày', 'Câu trả lời có từ khoá']]) : null;
    return { title: 'Bài ' + L.number + '. ' + plain(L.title.vi), titleEn: plain(L.title.en || ''), goals: goalsOf(L), terms, commands, questions, frames, act, mode };
  }
  function planHTML(P) {
    const half = Math.ceil(P.terms.length / 2), A = P.terms.slice(0, half), B = P.terms.slice(half);
    const pairCard = (name, mine, theirs) => '<section class="tc-pair"><h3>Thẻ ' + name + ' <small>(đổi vai sau 2 phút)</small></h3>' +
      '<p><b>Em hỏi bạn:</b></p><ol>' + theirs.map((x) => '<li lang="en">What does “' + esc(x.en) + '” mean?</li>').join('') + '</ol>' +
      '<p><b>Bạn hỏi em, em trả lời:</b></p><ol>' + mine.map((x) => '<li><span lang="en">“' + esc(x.en) + '” means</span> <i>' + esc(x.vi) + '</i>.</li>').join('') + '</ol></section>';
    return '<article class="tc" data-tc>' +
      '<header class="tc-h"><p class="tc-k">Thẻ tiết dạy · ' + (P.mode === 'M2' ? 'M2 – một hoạt động 10–20 phút' : 'M1 – thuật ngữ') + '</p><h2>' + esc(P.title) + '</h2>' + (P.titleEn ? '<p lang="en"><i>' + esc(P.titleEn) + '</i></p>' : '') + '</header>' +
      '<section><h3>Mục tiêu</h3><ul>' + (P.goals.length ? P.goals.map((g) => '<li>' + esc(g.vi) + (g.en ? ' <i lang="en">' + esc(g.en) + '</i>' : '') + '</li>').join('') : '<li>[CẦN GIÁO VIÊN BỔ SUNG]</li>') + '</ul></section>' +
      '<section><h3>Từ khoá (' + P.terms.length + ')</h3><table class="tc-t"><thead><tr><th>Từ</th><th>Phiên âm</th><th>Nghĩa</th></tr></thead><tbody>' + P.terms.map((x) => '<tr><td lang="en"><b>' + esc(x.en) + '</b></td><td>' + esc(x.ipa || '') + '</td><td>' + esc(x.vi) + '</td></tr>').join('') + '</tbody></table></section>' +
      '<section><h3>5 câu lệnh</h3><ol lang="en">' + P.commands.map((c) => '<li>' + esc(c) + '</li>').join('') + '</ol></section>' +
      '<section><h3>3 câu hỏi</h3><ol lang="en">' + P.questions.map((c) => '<li>' + esc(c) + '</li>').join('') + '</ol></section>' +
      '<section><h3>Khung câu cho học sinh</h3><ul lang="en">' + P.frames.map((c) => '<li>' + esc(c) + '</li>').join('') + '</ul></section>' +
      (P.act ? '<section><h3>Tiến trình hoạt động (M2)</h3><table class="tc-t"><thead><tr><th>Hoạt động và thời gian</th><th>Cách tổ chức</th><th>Minh chứng học tập</th></tr></thead><tbody>' + P.act.map((r) => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>').join('') + '</tbody></table></section>' : '') +
      '<div class="tc-pairs">' + pairCard('A', A, B) + pairCard('B', B, A) + '</div>' +
      '<p class="tc-f">EduVerse · nội dung tự biên soạn theo mục tiêu bài, không chép sách giáo khoa. Từ khoá và câu cần giáo viên bộ môn duyệt trước khi dùng.</p></article>';
  }
  function theTiet(app, nav) {
    const gs = grades();
    if (!TT.subj || !gs.some((g) => g.slug === TT.subj)) TT.subj = (gs.find((g) => g.slug === 'khtn-9') || gs[0] || {}).slug;
    const g = gs.find((x) => x.slug === TT.subj), ls = g ? lessonsOf(g) : [];
    if (!TT.key || !ls.some((l) => l.content === TT.key)) TT.key = (ls.find((l) => LAB_OF[l.content]) || ls[0] || {}).content;
    app.innerHTML = nav(null) + '<main id="main" class="lessons tcpg">' +
      '<header class="lessons__head no-print"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Góc giáo viên</a></nav><h1 class="lessons__title"><span class="vi">Thẻ tiết dạy</span></h1></header>' +
      '<div class="tc-pick no-print">' +
      '<label class="stg__sel"><span>Môn</span><select data-tt="subj">' + gs.map((x) => '<option value="' + x.slug + '"' + (x.slug === TT.subj ? ' selected' : '') + '>' + esc(x.subject) + '</option>').join('') + '</select></label>' +
      '<label class="stg__sel"><span>Bài</span><select data-tt="key">' + ls.map((l) => '<option value="' + esc(l.content) + '"' + (l.content === TT.key ? ' selected' : '') + '>Bài ' + esc(l.number) + '. ' + esc(l.vi) + '</option>').join('') + '</select></label>' +
      '<div class="nn-lvs" role="group" aria-label="Mức dạy">' + [['M1', 'M1 · Thuật ngữ'], ['M2', 'M2 · Hoạt động 10–20 phút']].map((m) => '<button type="button" class="nn-lvb" data-tt-mode="' + m[0] + '" aria-pressed="' + (TT.mode === m[0]) + '">' + m[1] + '</button>').join('') + '</div>' +
      '<div class="ilab-nav"><button type="button" class="btn btn--primary" data-tt-print>🖨 In A4</button><button type="button" class="btn" data-tt-word>⬇ Xuất Word</button></div></div>' +
      '<div data-tt-out>' + (TT.key ? planHTML(planOf(TT.key, TT.mode)) : '<p>Chưa có bài.</p>') + '</div></main>';
  }
  function wordDoc() {
    const P = planOf(TT.key, TT.mode);
    const css = 'body{font-family:Arial,sans-serif;font-size:12pt;color:#000}h2{font-size:16pt;margin:0 0 4pt}h3{font-size:13pt;margin:10pt 0 4pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #666;padding:4pt;vertical-align:top;text-align:left}.tc-pairs{page-break-before:always}';
    const html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>' + esc(P.title) + '</title><style>@page{size:21cm 29.7cm;margin:2cm}' + css + '</style></head><body>' + planHTML(P) + '</body></html>';
    const name = 'the-tiet-' + TT.key + '-' + TT.mode + '.doc';
    try {
      const blob = new Blob(['\ufeff' + html], { type: 'application/msword' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    } catch (e) { /* bỏ qua */ }
    return name;
  }

  /* ======================================================================
     3. TRÌNH CHIẾU
     ====================================================================== */
  const SHOW = [['inq-tir', 'KHTN 9 · Bài 6', 'Phản xạ toàn phần'], ['inq-ohm', 'KHTN 9 · Bài 11', 'Định luật Ohm'], ['inq-series', 'KHTN 9 · Bài 19', 'Dãy hoạt động hoá học']];
  let pres = null;
  function trinhChieu(app, nav) {
    app.innerHTML = nav(null) + '<main id="main" class="lessons tcpg">' +
      '<header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Góc giáo viên</a></nav><h1 class="lessons__title"><span class="vi">Trình chiếu</span></h1></header>' +
      '<p class="shp__note">Chọn một thí nghiệm để chiếu toàn màn hình. Đáp án ẩn tới khi thầy cô bấm "Hiện đáp án".</p>' +
      '<ul class="tch">' + SHOW.map((s) => '<li><button type="button" class="tch__a" data-show="' + s[0] + '"><span class="tch__i" aria-hidden="true">📽️</span><span class="tch__t"><b>' + esc(s[2]) + '</b><small>' + esc(s[1]) + '</small></span></button></li>').join('') + '</ul></main>';
  }
  function openShow(id) {
    const spec = window.LabKit && window.LabKit.specs[id]; if (!spec) return;
    closeShow();
    const box = document.createElement('div'); box.className = 'pres'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Trình chiếu: ' + spec.title.vi);
    box.innerHTML = '<div class="pres-bar"><b>' + esc(spec.title.vi) + '</b><button type="button" class="btn" data-pres-close>✕ Đóng</button></div><div class="pres-body" data-pres-body></div>';
    document.body.appendChild(box);
    pres = { box, lab: window.LabKit.create(spec, { present: true }).mount($('[data-pres-body]', box)) };
    try { if (box.requestFullscreen) box.requestFullscreen().catch(() => {}); } catch (e) { /* bỏ qua */ }
    $('[data-pres-close]', box).focus();
  }
  function closeShow() {
    if (!pres) return;
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* bỏ qua */ }
    pres.lab.destroy(); pres.box.remove(); pres = null;
  }

  /* ======================================================================
     5. MINH CHỨNG
     ====================================================================== */
  const YEAR_TARGET = 35;
  const MC = { subj: null, tab: 'tong-hop' };   /* Minh chứng chia 3 tab, mỗi tab một việc */
  function tlog() { return rd('sgk.tlog', []); }
  function schoolYear(d) { const t = new Date(d); const y = t.getMonth() >= 7 ? t.getFullYear() : t.getFullYear() - 1; return y + '–' + (y + 1); }
  function summary(rows) {
    const by = {};
    rows.filter((r) => r.ok).forEach((r) => {
      const k = r.cls + '|' + r.subj; by[k] = by[k] || { cls: r.cls, subj: r.subj, n: 0, lessons: {}, labs: 0, prod: 0 };
      const b = by[k]; b.n++; b.lessons[r.key] = 1; b.labs += r.labs | 0; b.prod += r.prod | 0;
    });
    return Object.keys(by).sort().map((k) => Object.assign(by[k], { nLessons: Object.keys(by[k].lessons).length }));
  }
  function minhChung(app, nav) {
    const gs = grades(), rows = tlog(), yr = schoolYear(Date.now()), cur = rows.filter((r) => r.year === yr), S = summary(cur);
    if (!MC.subj) MC.subj = (gs.find((g) => g.slug === 'khtn-9') || gs[0] || {}).slug;
    const g = gs.find((x) => x.slug === MC.subj), ls = g ? lessonsOf(g) : [];
    const today = new Date().toISOString().slice(0, 10);
    const TABS = [['tong-hop', '📊 Tổng hợp'], ['ghi', '✍️ Ghi tiết'], ['shcm', '👥 Sinh hoạt tổ']];
    const secSum = '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Năm học ' + yr + '</span></h2>' +
      (S.length ? '<ul class="mc-s">' + S.map((s) => '<li class="mc-row"><p class="mc-k"><b>' + esc(s.cls) + '</b> · ' + esc(s.subj) + '</p>' +
          '<p class="mc-n"><b>' + s.n + '/' + YEAR_TARGET + '</b> tiết dạy bằng tiếng Anh</p><span class="mc-bar" role="progressbar" aria-label="' + esc(s.cls + ' ' + s.subj) + '" aria-valuemin="0" aria-valuemax="' + YEAR_TARGET + '" aria-valuenow="' + s.n + '"><i style="width:' + Math.min(100, Math.round(s.n / YEAR_TARGET * 100)) + '%"></i></span>' +
          '<p class="mc-d">' + s.nLessons + ' bài · ' + s.labs + ' thí nghiệm · ' + s.prod + ' sản phẩm nói/viết</p></li>').join('') + '</ul>'
        : '<p class="shp__note">Chưa có tiết nào được xác nhận trong năm học này.</p>') +
      '<p class="shp__note">Chỉ tính tiết thầy cô đã xác nhận. Không lưu tên học sinh. Mốc 35 tiết/năm và Tiêu chí 2.1, 2.2 lấy theo Thông tư 94/2026/TT-BGDĐT [CẦN ĐỐI CHIẾU VĂN BẢN].</p>' +
      (cur.length ? '<p><button type="button" class="btn btn--sm" data-mc-csv>⬇ Xuất CSV</button></p>' : '') + '</section>' +
      (cur.length ? '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Các tiết đã ghi</span></h2><ul class="mc-l">' + cur.slice().reverse().map((r) => '<li><span>' + esc(r.date) + ' · ' + esc(r.cls) + ' · ' + esc(r.subj) + ' · ' + esc(r.lesson) + ' · ' + r.mode + '</span><button type="button" class="ilab-del" data-mc-del="' + r.id + '" aria-label="Xoá tiết này">✕</button></li>').join('') + '</ul></section>' : '');
    const secForm = '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Ghi một tiết vừa dạy</span></h2><form class="mc-f" data-mc-form autocomplete="off">' +
      '<label class="stg__sel"><span>Lớp</span><input name="cls" maxlength="12" required placeholder="Ví dụ: 9A" pattern="[0-9A-Za-zÀ-ỹ .\\-]{1,12}"></label>' +
      '<label class="stg__sel"><span>Môn</span><select name="subj" data-mc-subj>' + gs.map((x) => '<option value="' + x.slug + '"' + (x.slug === MC.subj ? ' selected' : '') + '>' + esc(x.subject) + '</option>').join('') + '</select></label>' +
      '<label class="stg__sel"><span>Bài</span><select name="key">' + ls.map((l) => '<option value="' + esc(l.content) + '">Bài ' + esc(l.number) + '. ' + esc(l.vi) + '</option>').join('') + '</select></label>' +
      '<label class="stg__sel"><span>Ngày dạy</span><input type="date" name="date" value="' + today + '" required></label>' +
      '<fieldset class="stg__fs"><legend>Mức dạy</legend><label class="stg__chip"><input type="radio" name="mode" value="M1" checked> <span>M1 · Thuật ngữ</span></label><label class="stg__chip"><input type="radio" name="mode" value="M2"> <span>M2 · Hoạt động</span></label></fieldset>' +
      '<label class="stg__sel"><span>Số thí nghiệm đã làm</span><input type="number" name="labs" min="0" max="20" value="0" inputmode="numeric"></label>' +
      '<label class="stg__sel"><span>Số sản phẩm nói/viết tiếng Anh của lớp</span><input type="number" name="prod" min="0" max="60" value="0" inputmode="numeric"></label>' +
      '<label class="stg__row"><input type="checkbox" name="ok" required> <span>Tôi xác nhận đã dạy tiết này có dùng tiếng Anh.</span></label>' +
      '<p class="ilab-warn" data-mc-msg role="status"></p><button type="submit" class="btn btn--primary">Lưu tiết</button></form></section>';
    const secShcm = '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Câu mẫu sinh hoạt tổ chuyên môn</span><span class="en" lang="en">Team meeting phrases</span></h2><ul class="nn-list">' + SHCM.map((it) => card({ en: it[0], vi: it[1], lv: it[2] })).join('') + '</ul></section>';
    app.innerHTML = nav(null) + '<main id="main" class="lessons mcpg">' +
      '<header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Góc giáo viên</a></nav><h1 class="lessons__title"><span class="vi">Minh chứng</span></h1></header>' +
      '<nav class="mct" aria-label="Phần của Minh chứng">' + TABS.map((t) => '<button type="button" class="nn-lvb" data-mc-tab="' + t[0] + '" aria-pressed="' + (MC.tab === t[0]) + '">' + t[1] + '</button>').join('') + '</nav>' +
      (MC.tab === 'ghi' ? secForm : MC.tab === 'shcm' ? secShcm : secSum) + '</main>';
  }
  function csvOf(rows) {
    const c = (v) => { const s = String(v == null ? '' : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    return '\ufeff' + ['Ngày,Lớp,Môn,Bài,Mức dạy,Thí nghiệm,Sản phẩm nói/viết,Xác nhận'].concat(rows.map((r) => [r.date, r.cls, r.subj, r.lesson, r.mode, r.labs, r.prod, r.ok ? 'có' : 'không'].map(c).join(','))).join('\r\n') + '\r\n';
  }

  /* ======================================================================
     TRANG CHỦ GIÁO VIÊN + ĐỊNH TUYẾN + SỰ KIỆN
     ====================================================================== */
  const HOME = [
    ['noi-ngay', '🗣️', 'Nói ngay', 'Câu tiếng Anh theo tình huống, nghe chậm và thường'],
    ['the-tiet', '🗂️', 'Thẻ tiết dạy', 'Một trang cho mỗi bài: từ khoá, câu lệnh, câu hỏi. In A4, xuất Word'],
    ['trinh-chieu', '📽️', 'Trình chiếu', 'Thí nghiệm toàn màn hình, ẩn đáp án'],
    ['giao-bai', '📋', 'Giao bài', 'Chọn lớp, môn rồi bài'],
    ['minh-chung', '📊', 'Minh chứng', 'Số tiết dạy bằng tiếng Anh theo lớp và môn'],
    ['soan-bai', '✍️', 'Soạn bài', 'Soạn bài mới cho lớp 6–8, không cần lập trình'],
    ['do-truoc-sau', '📈', 'Đo trước – sau', 'Tổng hợp bài đo của lớp, ẩn danh']
  ];
  function homeHTML() {
    return '<section class="h5-top"><h1 class="hm-h"><span class="vi">Góc giáo viên</span><span class="en" lang="en">Teacher corner</span></h1></section>' +
      '<ul class="tch">' + HOME.map((h) => '<li><a class="tch__a" href="#/giao-vien/' + h[0] + '"><span class="tch__i" aria-hidden="true">' + h[1] + '</span><span class="tch__t"><b>' + h[2] + '</b><small>' + h[3] + '</small></span></a></li>').join('') + '</ul>';
  }
  function render(sub, app, nav) {
    if (sub === 'noi-ngay') noiNgay(app, nav);
    else if (sub === 'the-tiet') theTiet(app, nav);
    else if (sub === 'trinh-chieu') trinhChieu(app, nav);
    else if (sub === 'minh-chung') minhChung(app, nav);
    else if (sub === 'soan-bai' && window.LessonEditor) window.LessonEditor.render(app, nav);
    else if (sub === 'do-truoc-sau' && window.PrePost) window.PrePost.teacher(app, nav);
    else return false;
    window.scrollTo(0, 0);
    return true;
  }
  let nTimer = 0;
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches && t.matches('[data-nn-q]')) { NN.q = t.value; clearTimeout(nTimer); nTimer = setTimeout(refreshNN, 120); }
  });
  document.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target : null; if (!t) return;
    const lv = t.closest('[data-nn-lv]'); if (lv) { NN.lv = lv.dataset.nnLv; refreshNN(); return; }
    const st = t.closest('[data-nn-sit]'); if (st) { NN.sit = st.dataset.nnSit || null; NN.q = ''; const q = $('[data-nn-q]'); if (q) q.value = ''; refreshNN(); const h = $('.nn-h'); if (h && h.scrollIntoView) h.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    const fv = t.closest('[data-fav]');
    if (fv) { const f = favs(), en = fv.dataset.fav, i = f.indexOf(en); if (i >= 0) f.splice(i, 1); else f.push(en); wr('sgk.favPhrases', f); const on = i < 0; $$('[data-fav="' + CSS.escape(en) + '"]').forEach((b) => { b.textContent = on ? '★' : '☆'; b.setAttribute('aria-pressed', String(on)); }); return; }
    const md = t.closest('[data-tt-mode]'); if (md) { TT.mode = md.dataset.ttMode; $$('[data-tt-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b === md))); const o = $('[data-tt-out]'); if (o) o.innerHTML = planHTML(planOf(TT.key, TT.mode)); return; }
    if (t.closest('[data-tt-print]')) { document.body.classList.add('print-tc'); window.print(); setTimeout(() => document.body.classList.remove('print-tc'), 500); return; }
    if (t.closest('[data-tt-word]')) { wordDoc(); return; }
    const sh = t.closest('[data-show]'); if (sh) { openShow(sh.dataset.show); return; }
    if (t.closest('[data-pres-close]')) { closeShow(); return; }
    if (t.closest('[data-mc-csv]')) { const yr = schoolYear(Date.now()); const blob = new Blob([csvOf(tlog().filter((r) => r.year === yr))], { type: 'text/csv;charset=utf-8' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'minh-chung-tieng-anh-' + yr + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); return; }
    const mt = t.closest('[data-mc-tab]'); if (mt) { MC.tab = mt.dataset.mcTab; window.dispatchEvent(new HashChangeEvent('hashchange')); return; }
    const del = t.closest('[data-mc-del]'); if (del) { if (window.confirm && !window.confirm('Xoá tiết này khỏi minh chứng?')) return; wr('sgk.tlog', tlog().filter((r) => r.id !== del.dataset.mcDel)); window.dispatchEvent(new HashChangeEvent('hashchange')); }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.tt === 'subj') { TT.subj = t.value; TT.key = null; window.dispatchEvent(new HashChangeEvent('hashchange')); }
    else if (t.dataset && t.dataset.tt === 'key') { TT.key = t.value; const o = $('[data-tt-out]'); if (o) o.innerHTML = planHTML(planOf(TT.key, TT.mode)); }
    else if (t.hasAttribute && t.hasAttribute('data-mc-subj')) {
      MC.subj = t.value; const g = grades().find((x) => x.slug === MC.subj), k = t.form && t.form.elements.key;
      if (g && k) k.innerHTML = lessonsOf(g).map((l) => '<option value="' + esc(l.content) + '">Bài ' + esc(l.number) + '. ' + esc(l.vi) + '</option>').join('');
    }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target; if (!f.matches || !f.matches('[data-mc-form]')) return;
    e.preventDefault();
    const v = (n) => f.elements[n].value, msg = $('[data-mc-msg]', f);
    if (!f.elements.ok.checked) { msg.textContent = 'Cần đánh dấu xác nhận đã dạy tiết này.'; return; }
    const cls = v('cls').trim().toUpperCase();
    if (!/^[0-9A-ZÀ-Ỹ .\-]{1,12}$/i.test(cls)) { msg.textContent = 'Tên lớp chỉ gồm chữ và số, ví dụ 9A.'; return; }
    const g = grades().find((x) => x.slug === v('subj')), L = D.lessons[v('key')];
    const mode = (f.querySelector('input[name="mode"]:checked') || {}).value || 'M1';
    const row = { id: Date.now().toString(36), cls, subj: g ? g.subject : v('subj'), key: v('key'), lesson: L ? 'Bài ' + L.number : v('key'), date: v('date'), year: schoolYear(v('date')), mode, labs: Math.max(0, Math.min(20, Number(v('labs')) | 0)), prod: Math.max(0, Math.min(60, Number(v('prod')) | 0)), ok: true };
    const rows = tlog(); rows.push(row); wr('sgk.tlog', rows); MC.tab = 'tong-hop';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pres) { e.stopPropagation(); closeShow(); } }, true);
  window.addEventListener('hashchange', () => { if (pres) closeShow(); });

  window.Teacher = { render, homeHTML, phrases, planOf, summary, schoolYear, csvOf, SIT, LAB, SHCM, norm };
})();

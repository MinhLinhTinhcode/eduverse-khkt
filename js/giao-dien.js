/* ==========================================================================
   GIAO DIỆN MỚI (gọn): thanh 4 mục, trang Học, trang môn, Thí nghiệm, Tôi
   --------------------------------------------------------------------------
   Nguyên tắc: mỗi màn hình một việc chính; chữ đi kèm biểu tượng; không có gì
   nổi đè lên bài học. app.js giữ phần điều hướng và trình đọc, tệp này chỉ trả
   về HTML. Màu và khoảng cách nằm ở css/giao-dien.css (mọi lớp bắt đầu gd-).
   Địa chỉ mới:  #/thi-nghiem · #/thi-nghiem/c-<chủ đề> · #/thi-nghiem/<mã> · #/toi
   ========================================================================== */
(function () {
  'use strict';
  const BAN = '2.46 (02/01/2027)';   /* đổi cùng package.json và PHIEN_BAN.md mỗi lần ra phiên bản */
  const D = window.TEXTBOOK;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lessonsOf = (g) => g.topics.reduce((a, t) => a.concat(t.lessons), []);
  const hasContent = (l) => !!(l.content && D.lessons[l.content]);
  const bestOf = (l) => (window.Practice && window.Practice.best(l.content)) || {};
  const done = (l) => !!(bestOf(l).kem || bestOf(l)['cuoi-tiet'] || bestOf(l)['hoc-nhanh']);
  const gradeNow = () => (window.Grade ? window.Grade.cur() : '9');
  const user = () => (window.Auth && window.Auth.user && window.Auth.user()) || null;
  const mc = () => window.MayChu;
  /* Nút Đăng nhập chỉ hiện khi có máy chủ, hoặc máy này còn tài khoản kiểu cũ. */
  const coTk = () => mc().co() || window.Auth.users().some((x) => !x.cloud);
  const teacher = () => !!(window.Roles && window.Roles.isTeacher());
  const en = (s) => '<span class="gd-en" lang="en">' + esc(s) + '</span>';

  /* ---------- Hình vẽ ---------- */
  /* Linh vật bạch tuộc vàng và dụng cụ: tệp ở img/hinh/, gọi qua js/hinh-ve.js. Dựng lại bằng tools/hinh-3d/. */
  const linhVat = (k) => window.HinhVe.canh(k || 'linhvat', 'gd-lv');
  const art = (k) => window.HinhVe.mon(k);
  /* Cách ghi tên bài thống nhất: "KHTN 9 - Bài 11" */
  const tenBai = (g, so) => (sub(g)[2].replace('Khoa học tự nhiên', 'KHTN') + ' ' + g.id + ' - ' + (so === 'ÔT' ? 'Ôn tập' : so === 'TC' ? 'Tra cứu' : 'Bài ' + so)).replace(/ /g, '\u00a0');
  /* Ảnh bìa thí nghiệm (img/bia/): ảnh riêng cho định luật Ohm và kim loại, còn lại theo chủ đề */
  const BIA_RIENG = { 'circ-h111': 'h111', 'circ-series': 'noitiep', 'circ-parallel': 'songsong', 'circ-tu-lap': 'tulap', 'circ-ohmlaw': 'dothi', 'circ-wire': 'daydan', 'circ-bands': 'vongmau', 'circ-compare': 'sosanh', 'circ-design': 'dayden', 'olab-halfdisk': 'khucxa', 'olab-tir': 'phanxa', 'olens-object': 'thaukinh', 'obench-silberman': 'tieucu', 'em-magnet': 'namcham', 'em-conditions': 'camung', 'em-electro': 'namchamdien', 'em-rotmagnet': 'haiden', 'em-squeeze': 'bopcuon', 'ser-water': 'natri', 'ser-acid': 'satdong', 'ser-salt': 'bacbam', tollens: 'trangbac', 'starch-hyd': 'tinhbot', 'pow-wui': 'diennang', 'pow-rated': 'dinhmuc', 'pow-bill': 'congto' };
  const bia = (x) => '<img src="img/bia/' + (BIA_RIENG[x.id] || (x.id === 'circ-ohm' ? 'ohm' : /^(chem-(free|hcl|salt|water|zn)|ser-(water|acid|salt|predict))$/.test(x.id) ? 'kimloai' : x.topic)) + '.webp" alt="" width="640" height="400" loading="lazy" decoding="async">';
  const IC = {
    hoc: 'M4 5.500C7 4.500 10 5 12 6.500c2-1.500 5-2 8-1v13c-3-1-6-.5-8 1-2-1.500-5-2-8-1zM12 6.500v13', lab: 'M9 3h6M10 3v6l-5.500 9A2 2 0 0 0 6.200 21h11.600a2 2 0 0 0 1.700-3L14 9V3M7.500 14.500h9',
    noi: 'M4 5h16v11H11l-5 4v-4H4zM8.500 9.500h7M8.500 12.500h4', toi: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.6-4 3.600-6 7.500-6s6.900 2 7.500 6',
    tick: 'm5 12.500 4.500 4.500L19 7.500', next: 'm9 5 7 7-7 7'
  };
  const ic = (k) => '<svg class="gd-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + IC[k] + '"/></svg>';

  /* ---------- Thanh 4 mục (dùng chung cho máy tính và điện thoại) ---------- */
  const MENU = [
    ['hoc', 'Học', '#/', null],
    ['lab', 'Thí nghiệm', '#/thi-nghiem', /^#\/thi-nghiem/],
    ['noi', 'Luyện nói', '#/giao-tiep', /^#\/giao-tiep/],
    ['toi', 'Tôi', '#/toi', /^#\/(toi|tai-khoan|dang-nhap|chuyen-ket-qua|lop$|lop\/|phieu-dong-y|mo-may|so-tu|tu-vung-toan|nguon-hoc-lieu|kiem-tra-sgk|hom-nay|giao-bai|thong-bao|tien-bo|nang-luc|tien-do|cau-rieng|quan-tri|cua-hang)/]
  ];
  /* Mở app ngay trong Zalo, Messenger, Facebook…: hay mất đăng nhập, phần nghe và nói có thể không chạy. Chỉ nhắc, không chặn. */
  const TRONG = /Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|BytedanceWebview|musical_ly/i;
  let anTrong = false;
  const trongApp = () => (TRONG.test(window.navigator.userAgent) && !anTrong ? '<div class="gd-empty gd-trong"><p><b>Nên mở bằng Safari hoặc Chrome.</b> Em đang mở EduVerse bên trong một ứng dụng khác nên dễ mất đăng nhập, phần nghe và nói có thể không chạy.</p><p>Bấm nút dưới, mở Safari hoặc Chrome, rồi dán vào thanh địa chỉ.</p><div class="gd-trong__n"><button type="button" class="gd-btn gd-btn--sea" data-gd-chep>Sao chép địa chỉ</button><button type="button" class="gd-btn" data-gd-anapp>Để sau</button></div></div>' : '');
  document.addEventListener('click', async (e) => {
    const b = e.target.closest && e.target.closest('[data-gd-chep], [data-gd-anapp]'); if (!b) return;
    if (b.hasAttribute('data-gd-anapp')) { anTrong = true; b.closest('.gd-trong').remove(); return; }
    const u = window.location.origin + window.location.pathname; try { await window.navigator.clipboard.writeText(u); b.textContent = '✓ Đã sao chép'; } catch (x) { const o = document.createElement('input'); o.readOnly = true; o.value = u; o.className = 'gd-trong__o'; o.setAttribute('aria-label', 'Địa chỉ EduVerse'); b.closest('.gd-trong').appendChild(o); o.select(); let on = false; try { on = document.execCommand('copy'); } catch (y) { /* bỏ qua */ } b.textContent = on ? '✓ Đã sao chép' : 'Giữ vào ô dưới để chép'; }
  });

  function menu(cls) {
    const h = window.location.hash || '#/';
    let on = MENU.findIndex((m) => m[3] && m[3].test(h)); if (on < 0) on = 0;
    return '<nav class="' + cls + '" aria-label="Mục chính">' + MENU.map((m, i) => '<a href="' + m[2] + '"' + (i === on ? ' aria-current="page"' : '') + '>' + ic(m[0]) + '<span>' + m[1] + '</span>' + (m[0] === 'toi' && window.GiaoBai ? window.GiaoBai.dauSo() : '') + '</a>').join('') + '</nav>';
  }
  function nav(logo) {
    const u = user();
    const acc = u ? '<a class="gd-acc" href="#/tai-khoan"><span aria-hidden="true">' + esc(u.avatar || String(u.name || u.username || '?').trim().split(/\s+/).pop().charAt(0).toUpperCase()) + '</span><b>' + esc(u.cloud ? u.name : String(u.name || u.username).trim().split(/\s+/).pop()) + '</b></a>'
      : coTk() ? '<button type="button" class="gd-acc gd-acc--in" data-auth-open="login">Đăng nhập</button>' : '';
    return '<header class="gd-top"><div class="gd-top__in"><a class="gd-brand" href="#/"><span class="gd-brand__m">' + logo + '</span>EduVerse</a>' + menu('gd-menu') + acc + '</div></header>';
  }
  function tabbar() {
    let b = document.getElementById('gd-tabs');
    if (!b) { b = document.createElement('div'); b.id = 'gd-tabs'; b.className = 'gd-tabs'; document.body.appendChild(b); }
    b.innerHTML = menu('gd-tabs__in');
  }

  /* ---------- Môn học ---------- */
  const SUBJ = { lop: ['tin', 'tin', 'Tin học'], toan: ['toan', 'toan', 'Toán'], khtn: ['khtn', 'hoa', 'Khoa học tự nhiên'] };
  const sub = (g) => SUBJ[g.slug.replace(/-.*/, '')] || SUBJ.lop;
  const progress = (g) => { const a = lessonsOf(g).filter(hasContent), d = a.filter(done).length; return { n: a.length, d: d, p: a.length ? Math.round(d / a.length * 100) : 0 }; };
  const bar = (p) => '<span class="gd-bar" aria-hidden="true"><i style="width:' + p + '%"></i></span>';

  function gradeSwitch() {
    const G = gradeNow();
    return '<div class="gd-seg" role="radiogroup" aria-label="Khối lớp">' + ['6', '7', '8', '9'].map((g) => '<button type="button" role="radio" aria-checked="' + (g === G) + '" data-set-grade="' + g + '">Lớp ' + g + '</button>').join('') + '</div>';
  }

  function home(find) {
    const G = gradeNow(), u = user();
    const mon = ['toan-', 'khtn-', 'lop-'].map((s) => D.grades.find((x) => x.slug === s + G)).filter(Boolean), grades = mon.filter((g) => lessonsOf(g).some(hasContent));
    const ld = window.Duo && window.Duo.last();
    let last = null; try { last = JSON.parse(window.localStorage.getItem('eduverse.last') || 'null'); } catch (e) { last = null; }
    last = last || ld;
    let g = last && D.grades.find((x) => x.slug === last.g), l = g && find(g, last.l);
    const resume = !!(l && hasContent(l));
    const chon = window.BatDau ? window.BatDau.mon() : '', cua = (m) => m && grades.find((x) => x.slug.indexOf(m + '-') === 0), gv = teacher();
    if (!resume) { g = cua(chon) || grades.find((x) => /^khtn/.test(x.slug)) || grades[0]; l = g && (lessonsOf(g).find((x) => window.KemSach && window.KemSach.has(x.content)) || lessonsOf(g).find(hasContent)); }
    const name = u ? (u.cloud ? u.name : String(u.name || u.username).trim().split(/\s+/).pop()) : '';
    const day = gv && l && window.KemSach && window.KemSach.has(l.content), u0 = l ? '#/' + g.slug + '/' + l.slug : '';
    const cta = l ? '<p class="gd-hero__s">' + (resume ? (gv ? 'Bài thầy cô mở gần đây' : 'Bài em đang học') : (gv ? 'Bài gợi ý' : 'Bắt đầu từ bài này nhé')) + '</p><p class="gd-hero__l">' + esc(tenBai(g, l.number)) + '<b>' + esc(l.vi) + '</b></p>' +
      '<p class="gd-hero__n"><a class="gd-btn gd-btn--sun" href="' + u0 + (day ? '/day' : '') + '">' + (gv ? (day ? 'Dạy bài này' : 'Mở bài') : (resume ? 'Học tiếp' : 'Bắt đầu học')) + '</a></p>' : '<p class="gd-hero__l"><b>Bài học lớp ' + G + ' đang được soạn</b></p><a class="gd-btn gd-btn--sun" href="#/tu-vung-toan">Học từ vựng Toán</a>';
    const chao = name ? 'Chào ' + esc(name) + '!' : gv ? 'Chào thầy cô!' : 'Chào em!';
    /* Mô hình 3D: ưu tiên đúng bài đang mở, rồi tới mô hình tiêu biểu của môn. Môn chưa có thì mời làm thí nghiệm. */
    const mk = g ? g.slug.split('-')[0] : 'khtn', co = (m, c) => [].concat(m.content).indexOf(c) >= 0, dau = (m, c) => String([].concat(m.content)[0]).indexOf(c) === 0;
    const mh = (l && MO_HINH.find((m) => co(m, l.content))) || (mk === 'khtn' ? MO_HINH.find((m) => co(m, 'khtn9-bai16')) : MO_HINH.find((m) => dau(m, mk + '9-')));
    const tn = !mh && l && (labsOf(l.content)[0] || (window.Gd.labs().find((x) => x.topic === (mk === 'lop' ? 'tin' : mk))));
    const the = mh ? '<a class="gd-xem" href="' + mh.href + '"><span class="gd-xem__a gd-xem__a--anh"><img src="' + mh.href + 'anh/bia.webp" alt="" width="480" height="300" decoding="async"><em class="gd-3d">3D</em></span><span class="gd-xem__t"><b>' + esc(mh.vi.replace(/^Mô hình 3D: /, '')) + '</b>' + en(mh.en.replace(/^3D model: /, '')) + '<small>' + esc(mh.bai) + '</small></span><span class="gd-btn gd-btn--sea">Xem mô hình 3D</span></a>'
      : tn ? '<a class="gd-xem" href="#/thi-nghiem/' + tn.id + '"><span class="gd-xem__a gd-xem__a--anh">' + bia(tn) + '</span><span class="gd-xem__t"><b>' + esc(tn.vi) + '</b>' + en(tn.en) + '</span><span class="gd-btn gd-btn--sea">Làm thí nghiệm</span></a>' : '';
    if (cua(chon)) mon.sort((a, b) => (b.slug.indexOf(chon + '-') === 0) - (a.slug.indexOf(chon + '-') === 0));
    const labs = ['circ-ohm', 'chem-free', 'w42-scope'].map(labById).filter(Boolean);
    return '<main id="main" class="gd-page">' +
      '<section class="gd-hero"><div class="gd-hero__t"><h1>' + chao + ' <span lang="en">Hello!</span></h1>' + cta + '</div>' + linhVat(gv ? 'chao' : 'linhvat') +
      '<svg class="gd-wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30c100-30 200-30 300 0s200 30 300 0 200-30 300 0 200 30 300 0v30H0z"/></svg></section>' + (trongApp() && '<div class="gd-trong-k">' + trongApp() + '</div>') + window.GiaoBai.theHoc() +
      (u ? '' : '<p class="gd-doi">' + window.BatDau.nutVai(gv ? 'teacher' : 'student') + '</p>') + (the ? '<section class="gd-sec gd-sec--xem"><h2>' + (mh ? 'Khám phá mô hình 3D' : 'Thử một thí nghiệm') + '</h2>' + the + '</section>' : '') +
      '<section class="gd-sec"><div class="gd-h"><h2>Môn học</h2>' + gradeSwitch() + '</div>' +
      '<ul class="gd-subs">' + mon.map((x) => { const p = progress(x), s = sub(x); if (!p.n) return '<li><div class="gd-sub gd-sub--cho" aria-disabled="true" title="Chưa có bài, chưa bấm được">' + art(s[1]) + '<span class="gd-sub__t"><b>' + s[2] + '</b>' + en(x.subjectEn ? x.subjectEn.replace(/\s*\d+$/, '') : '') + '<em>Sắp có</em></span></div></li>'; return '<li><a class="gd-sub gd-c-' + s[0] + '" href="#/' + x.slug + '">' + art(s[1]) + '<span class="gd-sub__t"><b>' + s[2] + '</b>' + en(x.subjectEn ? x.subjectEn.replace(/\s*\d+$/, '') : '') + bar(p.p) + '<small>Đã học xong: ' + p.d + '/' + p.n + ' bài</small></span></a></li>'; }).join('') + '</ul></section>' +
      '<section class="gd-sec"><div class="gd-h"><h2>Vào phòng thí nghiệm</h2><a class="gd-more" href="#/thi-nghiem">Xem tất cả</a></div>' + labGrid(labs) + '</section></main>';
  }

  /* Mô hình 3D của bài chưa có trong app: một thẻ ở cuối danh sách bài, kèm nút mở đúng trang SGK */
  function moHinhLe(g) {
    const k = g.slug.replace('-', '') + '-', co = lessonsOf(g).map((l) => l.content), L = MO_HINH.filter((m) => typeof m.content === 'string' && m.content.indexOf(k) === 0 && !co.includes(m.content));
    return L.map((m) => { const s = window.SGK && window.SGK.bai(m.content); return '<section class="gd-sec"><a class="mh3d" href="' + m.href + '"><span class="mh3d__b" aria-hidden="true">3D</span><span class="mh3d__t"><b>' + esc(m.vi) + '</b><span lang="en">' + esc(m.en) + '</span><small>' + esc(m.bai) + '</small></span></a>' + (s ? '<p class="gd-sgk"><a class="gd-btn gd-btn--sea" target="_blank" rel="noopener noreferrer" href="' + s.url + '">Mở SGK trang ' + s.trang + '</a></p>' : '') + '</section>'; }).join('');
  }

  /* ---------- Trang môn: danh sách chương, chỉ mở sẵn chương đang học ---------- */
  function subject(g) {
    const p = progress(g), s = sub(g), flat = lessonsOf(g).filter(hasContent), cur = flat.find((l) => !done(l)) || flat[0];
    const secs = g.topics.map((t) => {
      const ready = t.lessons.filter(hasContent), d = ready.filter(done).length;
      const rows = t.lessons.map((l) => {
        if (!hasContent(l)) return '<li class="gd-les is-off"><span class="gd-les__n">' + esc(l.number) + '</span><span class="gd-les__t"><b>' + esc(l.vi) + '</b><small>Đang soạn</small></span></li>';
        const n = labsOf(l.content).length;
        return '<li class="gd-les' + (done(l) ? ' is-done' : '') + (l === cur ? ' is-cur' : '') + '"><a href="#/' + g.slug + '/' + l.slug + '"><span class="gd-les__n">' + (done(l) ? ic('tick') + '<span class="sr-only">Đã xong, bài ' + esc(l.number) + '</span>' : esc(l.number)) + '</span>' +
          '<span class="gd-les__t"><b>' + esc(l.vi) + '</b>' + en(l.en) + (window.KemSach && window.KemSach.has(l.content) ? '<em class="ks-mm">Bài mẫu: SGK, tiếng Anh, dạy trên lớp</em>' : '') + '</span>' + (n ? '<span class="gd-les__lab" title="Bài có thí nghiệm, mô phỏng">' + ic('lab') + n + '<span class="sr-only"> thí nghiệm, mô phỏng</span></span>' : '') + '</a></li>';
      }).join('');
      return '<details class="gd-ch"' + (t.lessons.indexOf(cur) >= 0 ? ' open' : '') + '><summary><span class="gd-ch__t"><b>' + esc(t.vi) + '</b>' + en(t.en) + '</span><small>' + (ready.length ? d + '/' + ready.length + ' bài' : 'Đang soạn') + '</small></summary><ol>' + rows + '</ol></details>';
    }).join('');
    return '<main id="main" class="gd-page gd-page--mid gd-c-' + s[0] + '"><header class="gd-subh">' + art(s[1]) + '<div><h1>' + esc(g.subject) + '</h1>' + en(g.subjectEn || '') + '<p>Đã học xong: ' + p.d + '/' + p.n + ' bài</p>' + bar(p.p) + '</div></header>' + secs + moHinhLe(g) + '</main>';
  }

  /* ---------- Thí nghiệm ---------- */
  const TOPICS = [
    ['dien', 'Điện', 'Electricity'], ['tu', 'Điện từ', 'Electromagnetism'], ['quang', 'Ánh sáng', 'Light'], ['nangluong', 'Năng lượng', 'Energy'],
    ['hoa', 'Hoá vô cơ', 'Inorganic chemistry'], ['phantu', 'Hoá hữu cơ', 'Organic chemistry'], ['trai', 'Trái Đất', 'The Earth'], ['sinh', 'Di truyền', 'Genetics'], ['toan', 'Toán', 'Maths'], ['tin', 'Tin học', 'Informatics']
  ];
  /* Bài phân loại, ôn tập, bài tập vẫn nằm trong bài học; trang Thí nghiệm chỉ bày phần thao tác được với dụng cụ, mô hình. */
  const NOT_LAB = /^(ôn |phân loại|vai trò|ứng dụng|bài tập|ưu điểm|tác hại|tác động|thuật ngữ|ý nghĩa|nhận xét|em có biết|mốc thời gian|lịch sử|chất nào|bảng \d|so sánh|dự đoán hay|nguồn|chọn kim loại theo|sử dụng|đọc hình|nguyên phân hay|di truyền hay|hoà trộn hay|hydrocarbon hay|trò chơi|kiểm tra tổng hợp|tra cứu|điều tra địa phương|kế hoạch hoá gia đình)/i;
  /* Trang này toàn thí nghiệm nên thẻ bỏ chữ "Thí nghiệm" ở đầu: "Thí nghiệm định luật Ohm" → "Định luật Ohm" */
  const gonTen = (t) => { const s = t.replace(/^Thí nghiệm (?:\d+: )?(?!của |\d)/, ''); return s.charAt(0).toUpperCase() + s.slice(1); };
  let LABS = null;
  function topicOf(g, l) {
    if (/^toan/.test(g.slug)) return 'toan';
    if (/^lop/.test(g.slug)) return 'tin';
    const n = parseInt(l.number, 10);
    return n <= 4 ? 'nangluong' : n <= 10 ? 'quang' : n <= 13 ? 'dien' : n <= 15 ? 'tu' : n <= 17 ? 'nangluong' : n <= 21 ? 'hoa' : n <= 32 ? 'phantu' : n <= 35 ? 'trai' : 'sinh';
  }
  function labs() {
    if (LABS) return LABS;
    LABS = []; const S = window.Interactive.sims, seen = {};
    D.grades.filter((g) => g.available && !/^nv/.test(g.slug)).forEach((g) => lessonsOf(g).filter(hasContent).forEach((l) => D.lessons[l.content].pages.forEach((p) => p.blocks.forEach((b) => {
      if (b.t !== 'sim' || !S[b.id] || seen[b.id]) return; seen[b.id] = 1;
      const vi = S[b.id].vi.replace(/\s*\((Hình|Bảng|H\.|câu hỏi)[^)]*\)/g, '').trim();
      LABS.push({ id: b.id, vi: gonTen(vi), en: String(S[b.id].en || '').replace(/\s*\((Fig|Table|opening)[^)]*\)/gi, '').replace(/ experiment$/i, '').trim(), topic: topicOf(g, l), g: g, l: l, page: p.number, real: !NOT_LAB.test(vi) });
    }))));
    /* Bảng lắp mạch tự do: không nằm trong trang sách nào, đặt ngay sau thí nghiệm định luật Ohm */
    const o = LABS.findIndex((x) => x.id === 'circ-ohm'); if (o >= 0 && S['circ-tu-lap']) LABS.splice(o + 1, 0, Object.assign({}, LABS[o], { id: 'circ-tu-lap', vi: S['circ-tu-lap'].vi, en: S['circ-tu-lap'].en }));
    return LABS;
  }
  const khung = (id) => !!(window.Interactive.sims[id] || {}).khung;   /* thí nghiệm đã chuyển sang khung dùng chung */
  const labById = (id) => labs().find((x) => x.id === id);
  const labsOf = (content) => labs().filter((x) => x.l.content === content);
  /* Mô hình 3D: trang riêng trong mo-phong/ (tệp tách riêng, chạy với CSP sẵn có, dùng được khi mất mạng sau lần mở đầu) */
  const MO_HINH = [{ content: 'khtn9-bai14', topic: 'tu', href: 'mo-phong/bai-14/', vi: 'Mô hình 3D: Bên trong máy phát điện', en: '3D model: Inside a Generator', cu: 'Từ hòn than đến ngọn đèn', bai: 'KHTN 9 - Bài 14' },
    { content: 'khtn9-bai42', topic: 'sinh', href: 'mo-phong/bai-42/', vi: 'Mô hình 3D: DNA cuộn thành nhiễm sắc thể', en: '3D model: From DNA to Chromosome', cu: 'Chuỗi ngọc sự sống', bai: 'KHTN 9 - Bài 42' },
    { content: ['khtn9-bai24', 'khtn9-bai26', 'khtn9-bai27'], topic: 'phantu', href: 'mo-phong/bai-24-26-27/', vi: 'Mô hình 3D: Vì sao giấm chua?', en: '3D model: Why Is Vinegar Sour?', cu: 'Nải chuối và lọ giấm', bai: 'KHTN 9 - Bài 24, 26, 27' },
    { content: ['khtn9-bai38', 'khtn9-bai39', 'khtn9-bai40'], topic: 'sinh', href: 'mo-phong/bai-38-39-40/', vi: 'Mô hình 3D: Từ gene đến protein', en: '3D model: From Gene to Protein', bai: 'KHTN 9 - Bài 38, 39, 40' },
    { content: 'khtn9-bai16', topic: 'nangluong', href: 'mo-phong/bai-16/', vi: 'Mô hình 3D: Nước đi từ biển lên núi', en: '3D model: From Sea to Mountain', cu: 'Chuyến đi của Giọt', bai: 'KHTN 9 - Bài 16' },
    { content: 'khtn9-bai17', topic: 'nangluong', href: 'mo-phong/bai-17/', vi: 'Mô hình 3D: Bên trong tua-bin gió', en: '3D model: Inside a Wind Turbine', bai: 'KHTN 9 - Bài 17' },
    { content: ['khtn9-bai18', 'khtn9-bai20'], topic: 'hoa', href: 'mo-phong/bai-18-20/', vi: 'Mô hình 3D: Vì sao hợp kim thường cứng hơn?', en: '3D model: Why Are Alloys Usually Harder?', cu: 'Vì sao hợp kim cứng hơn?', bai: 'KHTN 9 - Bài 18, 20' },
    { content: 'khtn9-bai20', topic: 'hoa', href: 'mo-phong/bai-20/', vi: 'Mô hình 3D: Lò cao luyện gang', en: '3D model: Inside a Blast Furnace', bai: 'KHTN 9 - Bài 20' },
    { content: 'khtn9-bai25', topic: 'trai', href: 'mo-phong/bai-25/', vi: 'Mô hình 3D: Mỏ dầu dưới đáy biển', en: '3D model: The Oil Field Under the Sea', bai: 'KHTN 9 - Bài 25' },
    { content: 'khtn9-bai30', topic: 'phantu', href: 'mo-phong/bai-30/', vi: 'Mô hình 3D: Tinh bột và cellulose', en: '3D model: Starch and Cellulose', cu: 'Hạt gạo và chiếc nón lá', bai: 'KHTN 9 - Bài 30' },
    { content: 'khtn9-bai34', topic: 'trai', href: 'mo-phong/bai-34/', vi: 'Mô hình 3D: Giọt nước làm nên hang động', en: '3D model: How Water Builds a Cave', bai: 'KHTN 9 - Bài 34' },
    { content: 'khtn9-bai43', topic: 'sinh', href: 'mo-phong/bai-43/', vi: 'Mô hình 3D: Nguyên phân và giảm phân', en: '3D model: Mitosis and Meiosis', cu: 'Nhiễm sắc thể chia đôi', bai: 'KHTN 9 - Bài 43' },
    { content: 'khtn9-bai3', topic: 'nangluong', href: 'mo-phong/bai-3/', vi: 'Mô hình 3D: Tàu lượn và cơ năng', en: '3D model: The Roller Coaster and Mechanical Energy', bai: 'KHTN 9 - Bài 3' },
    { content: 'khtn9-bai6', topic: 'quang', href: 'mo-phong/bai-6/', vi: 'Mô hình 3D: Tia sáng trong cáp quang', en: '3D model: Light in an Optical Fibre', bai: 'KHTN 9 - Bài 6' },
    { content: 'khtn9-bai7', topic: 'quang', href: 'mo-phong/bai-7/', vi: 'Mô hình 3D: Cầu vồng trong giọt mưa', en: '3D model: A Rainbow in a Raindrop', bai: 'KHTN 9 - Bài 7' },
    { content: 'khtn9-bai32', topic: 'phantu', href: 'mo-phong/bai-32/', vi: 'Mô hình 3D: Từ mủ cao su đến lốp xe', en: '3D model: From Latex to Tyre', bai: 'KHTN 9 - Bài 32' },
    { content: 'khtn9-bai35', topic: 'trai', href: 'mo-phong/bai-35/', vi: 'Mô hình 3D: Hành trình của carbon', en: '3D model: The Journey of Carbon', bai: 'KHTN 9 - Bài 35' },
    { content: 'khtn9-bai46', topic: 'sinh', href: 'mo-phong/bai-46/', vi: 'Mô hình 3D: Nhiễm sắc thể bị đứt', en: '3D model: When a Chromosome Breaks', cu: 'Khi nhiễm sắc thể bị đứt', bai: 'KHTN 9 - Bài 46' },
    { content: 'khtn9-bai48', topic: 'sinh', href: 'mo-phong/bai-48/', vi: 'Mô hình 3D: Cây trồng biến đổi gene', en: '3D model: Genetically Modified Crops', bai: 'KHTN 9 - Bài 48' },
    { content: 'khtn9-bai2', topic: 'nangluong', href: 'mo-phong/bai-02/', vi: 'Mô hình 3D: Búa rơi và động năng', en: '3D model: The Falling Hammer', cu: 'Nhát búa trong lò rèn', bai: 'KHTN 9 - Bài 2' },
    { content: 'khtn9-bai5', topic: 'quang', href: 'mo-phong/bai-5/', vi: 'Mô hình 3D: Đồng xu tàng hình', en: '3D model: The Invisible Coin', bai: 'KHTN 9 - Bài 5' },
    { content: 'khtn9-bai23', topic: 'phantu', href: 'mo-phong/bai-22-23/', vi: 'Mô hình 3D: Khí gas cháy tạo ra gì?', en: '3D model: What Does Burning Gas Make?', cu: 'Bốn cánh tay của Carbon', bai: 'KHTN 9 - Bài 22, 23' },
    { content: 'khtn9-bai28', topic: 'phantu', href: 'mo-phong/bai-28/', vi: 'Mô hình 3D: Từ dầu ăn đến xà phòng', en: '3D model: From Oil to Soap', cu: 'Giọt Dầu thành xà phòng', bai: 'KHTN 9 - Bài 28' },
    { content: 'khtn9-bai51', topic: 'sinh', href: 'mo-phong/bai-51/', vi: 'Mô hình 3D: Sự sống bắt đầu thế nào?', en: '3D model: How Did Life Begin?', cu: 'Từ phân tử đến tế bào', bai: 'KHTN 9 - Bài 51' },
    { content: 'khtn9-bai49', topic: 'sinh', href: 'mo-phong/bai-49/', vi: 'Mô hình 3D: Vì sao bướm sẫm nhiều lên?', en: '3D model: Why Did Dark Moths Spread?', cu: 'Chuyện của Bướm Sẫm', bai: 'KHTN 9 - Bài 49' },
    { content: 'khtn9-bai31', topic: 'phantu', href: 'mo-phong/bai-31/', vi: 'Mô hình 3D: Vì sao trứng luộc đặc lại?', en: '3D model: Why Does a Boiled Egg Set?', cu: 'Bí mật trong quả trứng luộc', bai: 'KHTN 9 - Bài 31' },
    { content: ['khtn9-bai21', 'khtn9-bai35'], topic: 'hoa', href: 'mo-phong/bai-21/', vi: 'Mô hình 3D: Ruột bút chì và kim cương', en: '3D model: Pencil Lead and Diamond', bai: 'KHTN 9 - Bài 21, 35' },
    { content: ['toan9-bai11', 'toan9-bai12'], topic: 'toan', href: 'mo-phong/toan-11-12/', vi: 'Mô hình 3D: Đo chiều cao bằng góc', en: '3D model: Measuring Height with Angles', cu: 'Đo mà không cần trèo', bai: 'Toán 9 - Bài 11, 12' },
    { content: 'toan9-bai18', topic: 'toan', href: 'mo-phong/toan-18/', vi: 'Mô hình 3D: Xe tải và cổng vòm parabol', en: '3D model: The Truck and the Parabolic Arch', cu: 'Tí Hon và chiếc cổng vòm', bai: 'Toán 9 - Bài 18' },
    { content: 'toan9-bai31', topic: 'toan', href: 'mo-phong/toan-31-32/', vi: 'Mô hình 3D: Hình trụ, hình nón, hình cầu', en: '3D model: Cylinder, Cone and Sphere', bai: 'Toán 9 - Bài 31, 32' },
    { content: 'khtn9-bai1', topic: 'quang', href: 'mo-phong/bai-1/', vi: 'Mô hình 3D: Phòng thí nghiệm của em', en: '3D model: My Science Lab', bai: 'KHTN 9 - Bài 1' },
    { content: 'khtn9-bai4', topic: 'nangluong', href: 'mo-phong/bai-4/', vi: 'Mô hình 3D: Ròng rọc ở công trường', en: '3D model: The Pulley at the Building Site', bai: 'KHTN 9 - Bài 4' },
    { content: ['khtn9-bai8', 'khtn9-bai9'], topic: 'quang', href: 'mo-phong/bai-8-9/', vi: 'Mô hình 3D: Viên pha lê biết bẻ tia sáng', en: '3D model: Crystals That Bend Light', bai: 'KHTN 9 - Bài 8, 9' },
    { content: 'khtn9-bai10', topic: 'quang', href: 'mo-phong/bai-10/', vi: 'Mô hình 3D: Con mắt người thợ đồng hồ', en: '3D model: The Watchmaker’s Eye', bai: 'KHTN 9 - Bài 10' },
    { content: ['khtn9-bai11', 'khtn9-bai12'], topic: 'dien', href: 'mo-phong/bai-11-12/', vi: 'Mô hình 3D: Dòng điện đi đường nào?', en: '3D model: Which Way Does Current Go?', bai: 'KHTN 9 - Bài 11, 12' },
    { content: 'khtn9-bai13', topic: 'dien', href: 'mo-phong/bai-13/', vi: 'Mô hình 3D: Ai dùng nhiều điện nhất?', en: '3D model: Who Uses the Most Energy?', bai: 'KHTN 9 - Bài 13' },
    { content: 'khtn9-bai15', topic: 'tu', href: 'mo-phong/bai-15/', vi: 'Mô hình 3D: Một dòng điện, bốn tác dụng', en: '3D model: What Can AC Do?', bai: 'KHTN 9 - Bài 15' },
    { content: 'khtn9-bai19', topic: 'hoa', href: 'mo-phong/bai-19/', vi: 'Mô hình 3D: Cuộc đua của các kim loại', en: '3D model: The Great Metal Race', bai: 'KHTN 9 - Bài 19' },
    { content: 'khtn9-bai29', topic: 'phantu', href: 'mo-phong/bai-29/', vi: 'Mô hình 3D: Chiếc gương từ đường nho', en: '3D model: A Mirror Made from Sugar', bai: 'KHTN 9 - Bài 29' },
    { content: 'khtn9-bai33', topic: 'trai', href: 'mo-phong/bai-33/', vi: 'Mô hình 3D: Kho báu dưới chân em', en: '3D model: Treasure Under Our Feet', bai: 'KHTN 9 - Bài 33' },
    { content: ['khtn9-bai36', 'khtn9-bai37'], topic: 'sinh', href: 'mo-phong/bai-36-37/', vi: 'Mô hình 3D: Vườn đậu của Mendel', en: '3D model: Mendel’s Pea Garden', bai: 'KHTN 9 - Bài 36, 37' },
    { content: 'khtn9-bai41', topic: 'sinh', href: 'mo-phong/bai-41/', vi: 'Mô hình 3D: Một cặp chữ đổi khác', en: '3D model: One Pair Changes', bai: 'KHTN 9 - Bài 41' },
    { content: 'khtn9-bai44', topic: 'sinh', href: 'mo-phong/bai-44/', vi: 'Mô hình 3D: X hay Y?', en: '3D model: X or Y?', bai: 'KHTN 9 - Bài 44' },
    { content: 'khtn9-bai45', topic: 'sinh', href: 'mo-phong/bai-45/', vi: 'Mô hình 3D: Đôi bạn trên nhiễm sắc thể', en: '3D model: Genes That Travel Together', bai: 'KHTN 9 - Bài 45' },
    { content: 'khtn9-bai47', topic: 'sinh', href: 'mo-phong/bai-47/', vi: 'Mô hình 3D: Bộ nhiễm sắc thể kể chuyện', en: '3D model: What Chromosomes Tell Us', bai: 'KHTN 9 - Bài 47' },
    { content: 'khtn9-bai50', topic: 'sinh', href: 'mo-phong/bai-50/', vi: 'Mô hình 3D: Vì sao hươu có cổ dài?', en: '3D model: How Giraffes Got Long Necks', bai: 'KHTN 9 - Bài 50' },
    { content: 'toan9-bai10', topic: 'toan', href: 'mo-phong/toan-10/', vi: 'Mô hình 3D: Bí mật khối lập phương', en: '3D model: The Secret of the Cube', bai: 'Toán 9 - Bài 10' },
    { content: 'toan9-bai22', topic: 'toan', href: 'mo-phong/toan-22-23-24/', vi: 'Mô hình 3D: Chồng hộp giày biết nói', en: '3D model: Shoe Boxes That Talk', bai: 'Toán 9 - Bài 22, 23, 24' },
    { content: 'toan9-bai25', topic: 'toan', href: 'mo-phong/toan-25-26/', vi: 'Mô hình 3D: Đoán trước được không?', en: '3D model: Can You Guess?', bai: 'Toán 9 - Bài 25, 26' },
    { content: 'toan9-bai30', topic: 'toan', href: 'mo-phong/toan-30/', vi: 'Mô hình 3D: Hình đều biết quay', en: '3D model: Shapes That Turn', bai: 'Toán 9 - Bài 30' },
    { content: 'toan9-thuchanh1', topic: 'toan', href: 'mo-phong/toan-115/', vi: 'Mô hình 3D: Pha đúng một lít nước đường', en: '3D model: Mix It Just Right', bai: 'Toán 9 - Hoạt động thực hành' }];
  const mhGrid = (list) => list.map((m) => '<li><a class="gd-lab gd-lab--3d gd-l-' + m.topic + '" href="' + m.href + '"' + (m.tab ? ' target="_blank" rel="noopener"' : '') + '><span class="gd-lab__a gd-lab__a--anh"><img src="' + m.href + 'anh/bia.webp" alt="" width="480" height="300" loading="lazy" decoding="async"><em class="gd-3d">3D</em></span><span class="gd-lab__t">' + '<b>' + esc(m.vi.replace('Mô hình 3D: ', '')) + '</b>' + en(m.en.replace('3D model: ', '')) + '<small>' + esc(m.bai).replace(/ (?=.* - |- |\d+$)/g, '\u00a0') + (m.tab ? ' · mở ở thẻ mới' : '') + '</small></span></a></li>').join('');
  function labGrid(list, extra) {
    return '<ul class="gd-labs">' + (extra ? mhGrid(extra) : '') + list.map((x) => '<li><a class="gd-lab gd-l-' + x.topic + '" href="#/thi-nghiem/' + x.id + '"><span class="gd-lab__a gd-lab__a--anh">' + bia(x) + '</span><span class="gd-lab__t"><b>' + esc(x.vi) + '</b>' + en(x.en) + '<small>' + esc(tenBai(x.g, x.l.number)) + '</small></span></a></li>').join('') + '</ul>';
  }
  /* Sáu thẻ nên thử trước, đủ Vật lí, Hoá học, Sinh học, Toán. Mọi thí nghiệm khác nằm trong chủ đề và ô tìm. */
  const NEN_THU = [['Vật lí', 'mo-phong/bai-5/'], ['Vật lí', 'circ-ohm'], ['Hoá học', 'mo-phong/bai-28/'], ['Hoá học', 'chem-free'], ['Sinh học', 'mo-phong/bai-42/'], ['Toán', 'mo-phong/toan-18/']];
  const the = (x) => (x.href ? mhGrid([x]) : labGrid([x]).replace(/^<ul[^>]*>|<\/ul>$/g, ''));
  /* Tìm theo tên (có dấu hay không dấu, Việt hay Anh) hoặc số bài: "bài 5", "toán 18", "cầu vồng" */
  const kd = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
  let KHO = null, tuTim = '';
  const MON = { nangluong: 'vat li ly', quang: 'vat li ly', dien: 'vat li ly', tu: 'vat li ly', hoa: 'hoa hoc', phantu: 'hoa hoc', trai: 'hoa hoc', sinh: 'sinh hoc', toan: 'toan', tin: 'tin hoc' };
  function timTn(q) {
    if (!KHO) KHO = MO_HINH.map((m) => ({ x: m, so: (m.bai.replace(/^.* - /, '').match(/\d+/g) || []), t: ' ' + kd(m.vi + ' ' + m.en + ' ' + (m.cu || '') + ' ' + MON[m.topic] + (m.topic === 'toan' ? '' : ' khtn')) + ' ' }))
      .concat(labs().map((x) => ({ x: x, so: [String(parseInt(x.l.number, 10))], t: ' ' + kd(x.vi + ' ' + x.en + ' ' + (window.Interactive.sims[x.id].cu || '') + ' ' + MON[x.topic] + (/^khtn/.test(x.g.slug) ? ' khtn' : '')) + ' ' })));
    const w = kd(q).split(' ').filter((x, i, a) => x && !(x === 'bai' && /^\d+$/.test(a[i + 1] || ''))); if (!w.length) return [];
    return KHO.filter((k) => w.every((x) => (/^\d+$/.test(x) ? k.so.includes(String(+x)) : k.t.indexOf(' ' + x) >= 0))).map((k) => k.x);
  }
  const ketQua = (q) => { const L = timTn(q); return '<p class="gd-tim__n" role="status">' + (L.length ? 'Tìm thấy ' + L.length + ' thí nghiệm' : 'Chưa thấy thí nghiệm nào. Em thử từ khác hoặc gõ số bài.') + '</p>' + (L.length ? '<ul class="gd-labs">' + L.map(the).join('') + '</ul>' : ''); };
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'tim-tn') return; tuTim = e.target.value; const c = !!kd(tuTim), kq = document.getElementById('tn-kq'), sn = document.getElementById('tn-san');
    kq.innerHTML = c ? ketQua(tuTim) : ''; kq.hidden = !c; sn.hidden = c;
  });
  /* Mọi mô hình 3D trên một trang, KHTN trước, Toán sau, theo số bài */
  const TAT_CA_3D = ['3d', 'Tất cả 3D', 'All 3D models'], so3d = (m) => (/^KHTN/.test(m.bai) ? 0 : 1000) + Number((m.bai.replace(/^.* - /, '').match(/\d+/) || [999])[0]);
  function labPage(arg) {
    const t = arg === 'c-3d' ? TAT_CA_3D : /^c-/.test(arg || '') ? TOPICS.find((x) => 'c-' + x[0] === arg) : null; if (t) tuTim = ''; const c = !!kd(tuTim);
    const chips = '<nav class="gd-chips" aria-label="Chủ đề thí nghiệm"><a href="#/thi-nghiem"' + (t ? '' : ' aria-current="page"') + '>Nên thử trước</a>' + [TAT_CA_3D].concat(TOPICS).map((x) => '<a href="#/thi-nghiem/c-' + x[0] + '"' + (t === x ? ' aria-current="page"' : '') + '>' + x[1] + '</a>').join('') + '</nav>';
    const san = t === TAT_CA_3D ? '<p class="gd-tim__n">' + MO_HINH.length + ' mô hình, xếp theo số bài</p><ul class="gd-labs">' + mhGrid(MO_HINH.slice().sort((a, b) => so3d(a) - so3d(b))) + '</ul>' : t ? labGrid(labs().filter((x) => x.topic === t[0] && x.real), MO_HINH.filter((m) => m.topic === t[0])) :
      '<ul class="gd-labs">' + NEN_THU.map((n) => { const x = MO_HINH.find((m) => m.href === n[1]) || labById(n[1]); return x ? the(x).replace('<small>', '<small><b class="gd-mon">' + n[0] + '</b>') : ''; }).join('') + '</ul>';
    return '<main id="main" class="gd-page"><header class="gd-ph"><h1>Thí nghiệm</h1>' + en(t ? t[2] : 'Virtual lab') + '</header>' +
      '<label class="gd-tim"><span class="sr-only">Tìm thí nghiệm theo tên hoặc số bài</span><input id="tim-tn" type="search" autocomplete="off" enterkeyhint="search" placeholder="Tìm tên hoặc số bài, ví dụ: bài 5" value="' + esc(tuTim) + '"></label>' +
      '<div id="tn-kq"' + (c ? '' : ' hidden') + '>' + (c ? ketQua(tuTim) : '') + '</div><div id="tn-san"' + (c ? ' hidden' : '') + '>' + chips + san + '</div></main>';
  }
  function labOne(x) {
    const kt = khung(x.id);
    return '<main id="main" class="gd-page ' + (kt ? 'gd-page--kt' : 'gd-page--lab') + ' gd-l-' + x.topic + '"><p class="gd-back"><a href="#/thi-nghiem/c-' + x.topic + '">' + ic('next') + 'Thí nghiệm ' + esc(TOPICS.find((t) => t[0] === x.topic)[1].toLowerCase()) + '</a></p>' +
      '<div class="gd-one">' + window.Interactive.placeholder({ id: x.id }) + '</div>' +
      '<p class="gd-one__f"><a class="gd-btn" href="#/' + x.g.slug + '/' + x.l.slug + '/' + x.page + '">Đọc bài ' + esc(x.l.number) + ': ' + esc(x.l.vi) + '</a></p></main>';
  }
  function lessonLabs(content) {
    const a = labsOf(content), mh = MO_HINH.filter((m) => [].concat(m.content).includes(content)).map((m) => (Array.isArray(m.content) ? Object.assign({}, m, { href: m.href + '#' + content.replace(/^[a-z]+9-/, '').replace('bai', 'bai-') }) : m))   /* mở từ bài nào thì nút Về bài học quay lại bài đó */;
    return '<main id="main" class="gd-inner">' + (a.length || mh.length ? labGrid(a, mh) : '<p class="gd-empty">Bài này chưa có thí nghiệm. Em xem các thí nghiệm khác ở <a href="#/thi-nghiem">phòng thí nghiệm</a>.</p>') + '</main>';
  }

  /* ---------- Đầu trang bài học: một dòng tên bài, ba phần ---------- */
  function lessonHead(g, meta, active, tools) {
    const kem = window.KemSach && window.KemSach.has(meta.content);
    if (kem && !tools) return window.KemSach.head(g, meta, active === 'bai-tap' ? 'luyen-tap' : active);
    const b = '#/' + g.slug + '/' + meta.slug, n = labsOf(meta.content).length;
    const T = [['noi-dung', 'Đọc bài', b], ['thi-nghiem', 'Thí nghiệm', b + '/thi-nghiem'], ['bai-tap', 'Luyện tập', b + '/luyen-tap']];
    if (kem) { T[0] = ['sach', 'Sách', b]; T.splice(1, 0, ['tu-va-cau', 'Từ và câu', b + '/tu-va-cau']); }
    else if (!n) T.splice(1, 1);
    if (!kem && (teacher() || active === 'giao-vien')) T.push(['giao-vien', 'Giáo viên', b + '/giao-vien']);
    return '<header class="gd-lbar"><div class="gd-lbar__in"><a class="gd-lbar__b" href="#/' + g.slug + '" aria-label="Về danh sách bài ' + esc(g.subject) + '">' + ic('next') + '</a>' +
      '<p class="gd-lbar__t"><small>' + esc(tenBai(g, meta.number)) + '</small><b>' + esc(meta.vi) + '</b></p>' + (tools || '') + '</div>' +
      '<nav class="gd-ltabs" aria-label="Các phần của bài">' + T.map((t) => '<a href="' + t[2] + '"' + (t[0] === active ? ' aria-current="page"' : '') + '>' + t[1] + '</a>').join('') + '</nav></header>';
  }

  /* Trong trang sách, mỗi thí nghiệm gấp lại thành một thẻ; bấm mới dựng. */
  function foldSims(root) {
    /* Công thức dài hơn khung thì tự cuộn trong khung, không đẩy cả trang sang ngang. */
    Array.prototype.forEach.call(root.querySelectorAll('.m'), (m) => { const b = m.closest('p, li, td, div'); if (b && !m.closest('.mathblk') && m.offsetWidth > b.clientWidth) m.classList.add('m--wide'); });
    /* Ô chỉ có số hoặc dấu "?" thì không lặp lại dòng tiếng Anh y hệt. */
    Array.prototype.forEach.call(root.querySelectorAll('.vi + .en'), (e) => { if (e.textContent.replace(/\./g, ',').trim() === e.previousElementSibling.textContent.replace(/\./g, ',').trim()) e.hidden = true; });
    Array.prototype.forEach.call(root.querySelectorAll('[data-sim]'), (el) => {
      const x = labById(el.dataset.sim); if (!x) return;
      const d = document.createElement('details'); d.className = 'gd-fold gd-l-' + x.topic;
      d.innerHTML = '<summary>' + art(x.topic) + '<span><b>' + esc(x.vi) + '</b>' + en(x.en) + '</span><em class="gd-fold__o">' + (khung(x.id) ? 'Làm thí nghiệm' : 'Thử ngay') + '</em></summary>';
      el.replaceWith(d);
      d.addEventListener('toggle', () => { d.querySelector('.gd-fold__o').textContent = d.open ? 'Thu gọn' : khung(x.id) ? 'Làm thí nghiệm' : 'Thử ngay'; if (d.open && !el.isConnected) { d.appendChild(el); window.Interactive.mount(d); } });
    });
  }

  /* ---------- Tôi ---------- */
  function me() {
    const u = user(), G = gradeNow(), dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const subs = ['toan-', 'khtn-', 'lop-'].map((s) => D.grades.find((x) => x.slug === s + G)).filter((g) => g && lessonsOf(g).some(hasContent));
    const row = (t, s, a) => '<li class="gd-row"><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>' + a + '</li>';
    const go = (t, s, h) => '<li><a class="gd-row" href="' + h + '"><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>' + ic('next') + '</a></li>';
    const role = u ? '' : row('Em dùng với vai trò', '', '<div class="gd-seg" role="radiogroup" aria-label="Vai trò"><button type="button" role="radio" data-role-set="student" aria-checked="' + !teacher() + '">Học sinh</button><button type="button" role="radio" data-role-set="teacher" aria-checked="' + teacher() + '">Giáo viên</button></div>');
    return '<main id="main" class="gd-page gd-page--mid"><header class="gd-ph"><h1>' + (u ? esc(u.name || u.username) : 'Tôi') + '</h1>' + (u ? '<a class="gd-btn" href="#/tai-khoan">Xem hồ sơ</a>' : '') + '</header>' +
      (u ? '' : coTk() ? '<div class="gd-login"><p><b>Đăng nhập để giữ kết quả học</b>Không đăng nhập em vẫn học và làm thí nghiệm bình thường.</p><button type="button" class="gd-btn gd-btn--sea" data-auth-open="login">Đăng nhập</button></div>' : '<div class="gd-login"><p><b>Bản học không cần tài khoản</b>Kết quả học nằm trên máy này. ' + (mc().diaChi ? 'Bản có tài khoản: <a href="' + esc(mc().diaChi) + '">' + esc(mc().diaChi) + '</a>' : 'Khi nhà trường mở bản có tài khoản, thầy cô sẽ gửi địa chỉ.') + '</p></div>') +
      window.GiaoBai.dongTb() + (subs.length ? '<section class="gd-sec"><h2>Em đã học</h2><ul class="gd-list">' + subs.map((g) => { const p = progress(g); return '<li><a class="gd-row gd-c-' + sub(g)[0] + '" href="#/' + g.slug + '"><span class="gd-row__p"><b>' + sub(g)[2] + '</b>' + bar(p.p) + '</span><small>' + p.d + '/' + p.n + ' bài</small></a></li>'; }).join('') + '</ul></section>' : '') +
      (u && u.cloud && u.kind !== 'hs' ? '<section class="gd-sec"><h2>Việc của thầy cô</h2><ul class="gd-list">' + (u.kind === 'qt' ? go('Quản trị', 'Giáo viên, sao lưu, nhật kí', '#/quan-tri') : go('Hôm nay', 'Giao bài, xem tiến độ, nhận xét', '#/hom-nay') + go('Năng lực của lớp', 'Lớp vướng gì, em nào cần giúp', '#/nang-luc') + go('Câu lấy điểm của tôi', 'Đề riêng, chỉ thầy cô thấy', '#/cau-rieng') + go('Lớp của tôi', 'Mã học sinh, thẻ đăng nhập, phiếu đồng ý', '#/lop')) + '</ul></section>' : '') +
      '<section class="gd-sec"><h2>Từ vựng và lớp học</h2><ul class="gd-list">' + go('Sổ từ của em', 'Các từ em đã đánh dấu sao', '#/so-tu') + go('Từ vựng Toán', 'Lớp 6 đến lớp 9', '#/tu-vung-toan') + (teacher() ? go('Đo trước – sau', 'Dán mã của học sinh, xem lớp tiến bộ thế nào', '#/do-truoc-sau') : go('Bài đo trước – sau', 'Chủ đề Điện, không ghi tên, khoảng 15 phút', '#/bai-do')) + '</ul>' +
      (window.Classroom && !teacher() && !(u && u.cloud) ? '<div class="gd-code"><h3>Giáo viên giao bài?</h3>' + window.Classroom.joinForm() + '</div>' : '') + '</section>' +
      '<section class="gd-sec"><h2>Cài đặt</h2><ul class="gd-list">' + row('Lớp của em', '', gradeSwitch()) + role +
      row('Màu nền', '', '<div class="gd-seg"><button type="button" data-theme-toggle aria-pressed="' + dark + '">' + (dark ? 'Đổi sang sáng' : 'Đổi sang tối') + '</button></div>') +
      (u && u.cloud && u.role === 'student' ? go('Lưu kết quả', '<span data-mc-tt="' + mc().trangThai() + '">' + esc(mc().loi()) + '</span>', '#/tai-khoan') : u && u.cloud ? '' : go('Chuyển kết quả học', 'Mang kết quả sang máy khác hoặc bản có tài khoản', '#/chuyen-ket-qua')) +
      row('Cách dùng', '', '<div class="gd-seg"><button type="button" data-open-help>Xem</button></div>') +
      (teacher() ? go('Bám chương trình', 'Yêu cầu cần đạt, duyệt câu hỏi, hiểu sai hay gặp', '#/chuong-trinh') + go('Kiểm tra đường dẫn SGK', 'Bấm thử từng cuốn', '#/kiem-tra-sgk') : '') + go('Nguồn học liệu', '', '#/nguon-hoc-lieu') + '' + '</ul><p class="gd-ban">EduVerse phiên bản ' + BAN + '</p></section></main>';
  }

  /* Bản gọn: không bật cửa sổ lên cấp, thành tích, xu giữa lúc học. Dữ liệu cũ vẫn giữ nguyên. */
  if (window.Fx) ['levelUp', 'achievement', 'popup', 'xp'].forEach((k) => { window.Fx[k] = function () {}; });

  window.Gd = { trongApp: trongApp, nav: nav, tabbar: tabbar, home: home, subject: subject, labPage: labPage, labOne: labOne, labById: labById, labs: labs, lessonLabs: lessonLabs, lessonHead: lessonHead, foldSims: foldSims, me: me, ic: ic };
})();

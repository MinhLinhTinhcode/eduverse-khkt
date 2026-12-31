/* ==========================================================================
   TRANG BÀI HỌC ĐI KÈM SÁCH: Sách, Từ và câu, Thí nghiệm, Luyện tập; và "Dạy bài này"
   --------------------------------------------------------------------------
   Chỉ dùng cho bài có dữ liệu trong window.KEM (js/data/kem-*.js). Bài khác giữ trang cũ.
   Địa chỉ:  #/khtn-9/bai-11 · …/tu-va-cau · …/thi-nghiem · …/luyen-tap · …/phieu · …/day[/<mức>[/<bước>]]
             #/kiem-tra-sgk (giáo viên bấm thử đường dẫn sách)
   ========================================================================== */
(function () {
  'use strict';
  const D = window.TEXTBOOK, KEM = window.KEM || {}, SGK = window.SGK;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const mem = { get: (k, d) => { try { return window.localStorage.getItem('eduverse.' + k) || d; } catch (e) { return d; } }, set: (k, v) => { try { window.localStorage.setItem('eduverse.' + k, v); } catch (e) { /* bỏ qua */ } } };
  const has = (content) => !!KEM[content];
  let cur = null;                 // { k, g, l, base, part }
  const fresh = () => ({ doan: null, giai: null, do: {}, q: 0, ans: [], ans2: [], mo: {} });
  let st = fresh(), stKey = '';

  /* ---------- Phần tính, tách khỏi giao diện ---------- */
  const PHYS = {
    /* Định luật Ohm cho điện trở không đổi. Trả null khi dữ liệu không hợp lệ (R phải lớn hơn 0). */
    I: (U, R) => (typeof U === 'number' && typeof R === 'number' && isFinite(U) && isFinite(R) && R > 0 ? U / R : null)
  };
  const so = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
  /* Điểm môn học: đúng ở lần hỏi tiếng Anh hoặc lần hỏi lại bằng tiếng Việt. Vướng tiếng Anh không làm mất điểm môn học. */
  function diem(qs, ans, ans2) {
    const o = { hoc: [0, 0], anh: [0, 0] };
    qs.forEach((q, i) => { o[q.mon][1]++; if (ans[i] === q.dung || (q.mon === 'hoc' && ans2 && ans2[i] === q.dung)) o[q.mon][0]++; });
    return o;
  }
  /* Tìm nguyên nhân sai. ds: [{ anh: đúng khi hỏi tiếng Anh, viet: đúng khi hỏi lại tiếng Việt }].
     Học sinh có thể đoán đúng nên luôn là "có thể"; dưới 4 câu thì không kết luận. */
  function chanDoan(ds) {
    const n = ds.length, ta = ds.filter((x) => !x.anh && x.viet).length, kt = ds.filter((x) => !x.anh && !x.viet).length;
    return { n: n, tiengAnh: ta, kienThuc: kt, ketLuan: n < 4 ? 'chua-du' : kt >= 2 && kt >= ta ? 'co-the-chua-hieu-bai' : ta >= 2 ? 'co-the-vuong-tieng-anh' : 'on' };
  }

  /* ---------- Mảnh dùng chung ---------- */
  const it = () => mem.get('viet', 'nhieu') === 'it';
  const EN = (s, c) => '<span class="ks-en ' + (c || '') + '" lang="en">' + esc(s) + '</span>';
  /* Nghĩa tiếng Việt: "Nhiều tiếng Việt" hiện sẵn, "Ít tiếng Việt" phải bấm mới hiện. */
  const VI = (s) => (it() ? '<button type="button" class="ks-nghia" data-ks-nghia>Xem nghĩa</button><span class="ks-vi" hidden>' + esc(s) + '</span>' : '<span class="ks-vi">' + esc(s) + '</span>');
  const LOA = '<svg class="gd-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>';
  const nghe = (t) => '<span class="ks-nghe"><button type="button" data-say="' + esc(t) + '" aria-label="Nghe: ' + esc(t) + '">' + LOA + '</button><button type="button" class="ks-cham" data-say="' + esc(t) + '" data-rate="0.6" aria-label="Nghe chậm: ' + esc(t) + '">Chậm</button></span>';
  const sach = () => SGK.tim(cur.k.sach);
  const moSach = (tr, cls) => '<a class="' + cls + '" target="_blank" rel="noopener noreferrer" href="' + SGK.url(sach(), tr) + '">';
  const LOAI = { n: 'danh từ', v: 'động từ', adj: 'tính từ', adv: 'trạng từ' };
  const HINH = { mach: '<path d="M4 8h6M14 8h6v10H4V8M10 4v8M14 6v4"/>', dientro: '<path d="M2 12h4M18 12h4M6 8h12v8H6z"/>' };
  const kh = (s) => (/^svg:/.test(s) ? '<svg viewBox="0 0 24 24" class="gd-ic">' + HINH[s.slice(4)] + '</svg>' : esc(s));
  const term = (i) => { const x = cur.k.tu[i], g = D.glossary[x[0]]; return { kh: x[1], w: g.word, ipa: g.ipa, loai: LOAI[g.pos] || '', vi: g.vi, ex: g.ex }; };
  const nhanh = () => '<div class="ks-viet" role="group" aria-label="Lượng tiếng Việt">' + [['nhieu', 'Nhiều tiếng Việt'], ['it', 'Ít tiếng Việt']].map((x) => '<button type="button" data-ks-viet="' + x[0] + '" aria-pressed="' + ((it() ? 'it' : 'nhieu') === x[0]) + '">' + x[1] + '</button>').join('') + '</div>';
  const tiep = (part, t) => '<p class="ks-tiep"><a class="gd-btn gd-btn--sea" href="' + cur.base + '/' + part + '">' + t + '</a></p>';

  function head(g, l, active) {
    const b = '#/' + g.slug + '/' + l.slug, T = [['sach', 'Sách', b], ['tu-va-cau', 'Từ và câu', b + '/tu-va-cau'], ['thi-nghiem', 'Thí nghiệm', b + '/thi-nghiem'], ['luyen-tap', 'Luyện tập', b + '/luyen-tap']];
    return '<header class="gd-lbar"><div class="gd-lbar__in"><a class="gd-lbar__b" href="#/' + g.slug + '" aria-label="Về danh sách bài">' + window.Gd.ic('next') + '</a>' +
      '<p class="gd-lbar__t"><small>' + esc(g.subject.replace('Khoa học tự nhiên', 'KHTN')) + ', bài ' + esc(l.number) + '</small><b>' + esc(l.vi) + '</b></p>' +
      '<a class="gd-btn ks-day" href="' + b + '/day">Dạy bài này</a></div><nav class="gd-ltabs" aria-label="Các phần của bài">' +
      T.map((t) => '<a href="' + t[2] + '"' + (t[0] === active ? ' aria-current="page"' : '') + '>' + t[1] + '</a>').join('') + '</nav></header>';
  }

  /* ---------- 1. Sách ---------- */
  function pSach() {
    const k = cur.k;
    return '<section class="ks-mo">' + moSach(k.trang, 'ks-mo__a') + '<span class="ks-mo__b" aria-hidden="true"><i>' + esc(cur.l.number) + '</i></span><span><b>Mở SGK trang ' + k.trang + '</b><small>' + esc(sach().ten) + ', sách gốc của Nhà xuất bản Giáo dục Việt Nam</small></span></a>' +
      '<p>Sách mở ở thẻ mới và cần có mạng. Không mở được thì em dùng SGK giấy, trang ' + k.trang + '.</p></section>' +
      '<h2>Học xong bài này em sẽ</h2><ul class="ks-mt">' + k.mucTieu.map((m) => '<li><b>' + esc(m[0]) + '</b>' + EN(m[1]) + '</li>').join('') + '</ul>' +
      '<h2>Các phần trong sách</h2><ul class="gd-list">' + k.phan.map((p) => '<li>' + moSach(p[0], 'gd-row') + '<span><b>' + esc(p[1]) + '</b>' + EN(p[2]) + '</span><small>Trang ' + p[0] + '</small></a></li>').join('') + '</ul>' +
      tiep('tu-va-cau', 'Học từ và câu') +
      '<p class="ks-phu"><a href="' + cur.base + '/' + k.trang + '">Tóm tắt trong app (chưa đối chiếu với SGK)</a></p>';
  }

  /* ---------- 2. Từ và câu ---------- */
  const cau = (m, i) => { const pk = (st.mau || {})[i] || 0; return m.en.map((x) => (Array.isArray(x) ? x[pk] : x)).join(''); };
  function mauHTML(m, i) {
    const pk = (st.mau || {})[i] || 0, ch = m.en.find(Array.isArray);
    return '<li class="ks-mau" data-mau="' + i + '"><p class="ks-mau__c">' + m.en.map((x) => (Array.isArray(x) ? '<u>' + esc(x[pk]) + '</u>' : esc(x))).join('') + '</p>' + VI(m.vi) +
      '<div class="ks-chon">' + nghe(cau(m, i)) + ch.map((c, j) => '<button type="button" lang="en" data-ks-mau="' + i + ',' + j + '" aria-pressed="' + (j === pk) + '">' + esc(c) + '</button>').join('') + '</div></li>';
  }
  /* Tô đậm từ đang học trong câu ví dụ (không phân biệt hoa thường). */
  const dam = (s, w) => { const i = s.toLowerCase().indexOf(w.toLowerCase()); return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<b>' + esc(s.slice(i, i + w.length)) + '</b>' + esc(s.slice(i + w.length)); };
  const tuHTML = (t) => '<li class="ks-tu"><span class="ks-kh" aria-hidden="true">' + kh(t.kh) + '</span><div><p><b lang="en">' + esc(t.w) + '</b> <span class="ipa">' + esc(t.ipa) + ' ' + t.loai + '</span></p>' + VI(t.vi) + '<p class="ks-vd"><i>Ví dụ</i> <span lang="en">' + dam(t.ex.en, t.w) + '</span></p></div>' + nghe(t.w) + '</li>';
  function pTu() {
    const k = cur.k;
    return nhanh() + '<h2>' + k.tu.length + ' từ cần nhớ</h2><ul class="ks-ds">' + k.tu.map((x, i) => tuHTML(term(i))).join('') + '</ul>' +
      '<h2>Đọc công thức bằng tiếng Anh</h2><ul class="ks-ds">' + k.doc.map((d) => '<li class="ks-doc"><strong>' + esc(d[0]) + '</strong><div>' + EN(d[1], 'ks-en--to') + VI(d[2]) + '</div>' + nghe(d[1]) + '</li>').join('') + '</ul>' +
      '<h2>Câu em có thể nói</h2><p class="ks-note">Chọn từ để ghép thành câu, nghe rồi nói theo.</p><ul class="ks-ds" id="ks-maus">' + k.mau.map(mauHTML).join('') + '</ul>' + tiep('thi-nghiem', 'Làm thí nghiệm');
  }

  /* ---------- 3. Thí nghiệm: Dự đoán, Quan sát, Giải thích ---------- */
  const nut = (ds, sel, dung, act, khoa, vietChinh, thuTu) => '<div class="ks-pa">' + ((o) => (thuTu ? thuTu.map((i) => o[i]) : o))(ds.map((c, i) => '<button type="button" data-ks-' + act + '="' + i + '"' + (khoa ? ' disabled' : '') + ' class="' + (sel === i ? 'is-sel' : '') + (khoa && i === dung ? ' is-dung' : '') + (khoa && sel === i && i !== dung ? ' is-sai' : '') + '">' +
    (c[1] ? (vietChinh ? '<b>' + rich(c[0]) + '</b><small lang="en">' + rich(c[1]) + '</small>' : '<b lang="en">' + rich(c[1]) + '</b><small>' + rich(c[0]) + '</small>') : '<b' + (vietChinh === false ? ' lang="en"' : '') + '>' + rich(c[0]) + '</b>') + '</button>')).join('') + '</div>';
  function dongHo(U, I, max) {
    const a = I == null ? 0 : Math.min(I / max, 1), g = (-60 + a * 120) * Math.PI / 180, x = 100 + 46 * Math.sin(g), y = 104 - 46 * Math.cos(g);
    let v = ''; for (let i = 0; i <= 5; i++) { const t = (-60 + i * 24) * Math.PI / 180, s = Math.sin(t), c = Math.cos(t); v += '<path d="M' + (100 + 74 * s).toFixed(1) + ' ' + (104 - 74 * c).toFixed(1) + 'L' + (100 + 84 * s).toFixed(1) + ' ' + (104 - 84 * c).toFixed(1) + '"/><text x="' + (100 + 60 * s).toFixed(1) + '" y="' + (108 - 60 * c).toFixed(1) + '">' + so(max / 5 * i) + '</text>'; }
    return '<svg viewBox="0 0 200 130" class="ks-ampe" role="img" aria-label="Ampe kế chỉ ' + (I == null ? 0 : so(I)) + ' ampe"><path d="M12 124V100a88 88 0 0 1 176 0v24z" class="nen"/><g class="vach">' + v + '</g><path d="M100 104L' + x.toFixed(1) + ' ' + y.toFixed(1) + '" class="kim"/><circle cx="100" cy="104" r="6"/><text x="30" y="118" class="chu">A</text></svg>';
  }
  function doThi(t) {
    const uM = Math.max.apply(null, t.U), iM = PHYS.I(uM, t.R), X = (u) => 44 + u / uM * 230, Y = (i) => 150 - i / iM * 120, us = t.U.filter((u) => st.do[u]);
    let s = ''; t.U.forEach((u) => { const i = PHYS.I(u, t.R); s += '<path class="luoi" d="M' + X(u) + ' 150V24M44 ' + Y(i) + 'H284"/><text x="' + X(u) + '" y="167">' + u + '</text>' + (i ? '<text x="36" y="' + (Y(i) + 4) + '" class="p">' + so(i) + '</text>' : ''); });
    if (us.length > 2) s += '<path class="duong" d="M' + X(us[0]) + ' ' + Y(PHYS.I(us[0], t.R)) + 'L' + X(us[us.length - 1]) + ' ' + Y(PHYS.I(us[us.length - 1], t.R)) + '"/>';
    us.forEach((u) => { s += '<circle cx="' + X(u) + '" cy="' + Y(PHYS.I(u, t.R)) + '" r="6"/>'; });
    return '<svg viewBox="0 0 310 186" class="ks-dothi" role="img" aria-label="Đồ thị cường độ dòng điện theo hiệu điện thế, đã có ' + us.length + ' điểm"><path class="truc" d="M44 14V150H296"/>' + s + '<text x="14" y="16" class="t">I (A)</text><text x="284" y="184" class="t">U (V)</text></svg>';
  }
  function doHTML(to) {
    const t = cur.k.thiNghiem, U = st.U, I = U == null ? null : PHYS.I(U, t.R);
    return '<div class="ks-do" data-ks-khung="' + (to ? 'to' : '') + '"><div class="ks-do__u"><p>' + EN('Choose the voltage U') + (to ? '' : '<span class="ks-vi">Chọn hiệu điện thế U</span>') + '</p>' + t.U.map((u) => '<button type="button" data-ks-u="' + u + '" aria-pressed="' + (U === u) + '">' + u + ' V</button>').join('') + '</div>' +
      '<div class="ks-do__m">' + dongHo(U, I, 2.5) + '<p aria-live="polite">' + (I == null ? '<span>R = ' + t.R + ' Ω</span>' : '<b>I = ' + so(I) + ' A</b><span>U = ' + U + ' V, R = ' + t.R + ' Ω</span>') + '</p></div>' + doThi(t) +
      '<table class="ks-bang"><caption class="sr-only">Số liệu đã đo</caption><tr><th scope="row">U (V)</th>' + t.U.map((u) => '<td>' + u + '</td>').join('') + '</tr><tr><th scope="row">I (A)</th>' + t.U.map((u) => '<td>' + (st.do[u] ? so(PHYS.I(u, t.R)) : '') + '</td>').join('') + '</tr></table></div>';
  }
  function ketLuan(t) {
    const m = 'We observed that the current increases when the voltage increases.';
    return '<div class="ks-kl"><b>Kết luận em có thể nói</b><p class="ks-kl__c" lang="en">' + m + ' ' + 'This happens because the resistance stays the same.</p>' + nghe(m + ' This happens because the resistance stays the same.') + VI('Chúng em quan sát thấy khi hiệu điện thế tăng thì dòng điện tăng. Điều này xảy ra vì điện trở không đổi.') + '<p class="ks-gt"><i>Giải thích</i> ' + esc(t.giaiThich.ro[0]) + '</p></div>';
  }
  function pTN() {
    const t = cur.k.thiNghiem, n = t.U.filter((u) => st.do[u]).length, xong = n >= 3;
    return nhanh() + '<h2>' + esc(t.ten[0]) + '</h2>' + EN(t.ten[1]) + '<p class="ks-note">Ứng với thí nghiệm ở ' + moSach(t.trang, '') + 'SGK trang ' + t.trang + '</a>.</p>' +
      '<ol class="ks-buoc"><li><h3>Dự đoán ' + EN('Predict') + '</h3>' + '<p>' + EN(t.duDoan.en, 'ks-en--to') + VI(t.duDoan.vi) + '</p>' + nut(t.duDoan.chon, st.doan, t.duDoan.dung, 'doan', false) + (st.doan != null ? '<p class="ks-noi">' + EN('I predict that the current will ' + t.duDoan.chon[st.doan][1] + '.') + nghe('I predict that the current will ' + t.duDoan.chon[st.doan][1] + '.') + '</p>' : '') + '</li>' +
      (st.doan == null ? '<li class="is-cho"><h3>Quan sát ' + EN('Observe') + '</h3><p>Em chọn dự đoán trước đã nhé.</p></li>' : '<li><h3>Quan sát ' + EN('Observe') + '</h3>' + '<p>Bấm từng hiệu điện thế và đọc ampe kế. ' + (xong ? 'Em đã đo ' + n + ' lần.' : 'Đo ít nhất 3 lần.') + '</p>' + doHTML() + '</li>') +
      (st.doan != null && xong ? '<li><h3>Giải thích ' + EN('Explain') + '</h3>' + '<p>' + EN(t.giaiThich.en, 'ks-en--to') + VI(t.giaiThich.vi) + '</p>' + nut(t.giaiThich.chon, st.giai, t.giaiThich.dung, 'giai', st.giai != null) + (st.giai != null ? '<p class="ks-pd">' + (st.giai === t.giaiThich.dung ? 'Đúng rồi. ' : 'Chưa đúng. ') + 'Dự đoán của em ' + (st.doan === t.duDoan.dung ? 'khớp' : 'khác') + ' với kết quả đo.</p>' + ketLuan(t) : '') + '</li>' : '<li class="is-cho"><h3>Giải thích ' + EN('Explain') + '</h3><p>Mở ra khi em đo đủ 3 lần.</p></li>') + '</ol>' +
      '<p class="ks-at"><b>An toàn</b> ' + esc(t.anToan[0]) + EN(t.anToan[1]) + '</p>' +
      '<h2>Tự lắp mạch và thí nghiệm khác</h2><ul class="gd-list">' + t.them.map((id) => { const x = window.Gd.labById(id); return x ? '<li><a class="gd-row" href="#/thi-nghiem/' + id + '"><span><b>' + esc(x.vi) + '</b>' + EN(x.en) + '</span><small>Trang ' + x.page + '</small></a></li>' : ''; }).join('') + '</ul>' + tiep('luyen-tap', 'Luyện tập');
  }

  /* ---------- 4. Luyện tập: từng câu một, hai điểm riêng ----------
     Câu môn học hỏi bằng tiếng Anh trước. Chưa đúng, hoặc em xin đọc tiếng Việt, thì hỏi lại đúng ý đó bằng tiếng Việt,
     đáp án xáo chỗ khác và chưa lộ đáp án đúng. */
  const bo = () => st.bo || cur.k.cauHoi;
  const rich = (s) => (/\$/.test(s) ? window.TextbookFmt.vi(s) : esc(s));
  const hat = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  const xoay = (n, k) => Array.from({ length: n }, (_, i) => (i + k) % n);
  const thuTu = (q, lan) => xoay(q.chon.length, (hat(q.vi) + lan) % q.chon.length);      // lần hỏi lại: mọi đáp án đều đổi chỗ
  const goiY = (en) => cur.k.tu.map((x) => D.glossary[x[0]]).filter((g) => new RegExp('\\b' + g.word.replace(/[^a-z ]/gi, '.') + 's?\\b', 'i').test(en));
  const nutLab = (y) => { const c = window.ChuongTrinh && window.ChuongTrinh.yc(y); return c ? '<a class="gd-btn" href="#/thi-nghiem/' + c.lab + '">Làm lại thí nghiệm</a>' + moSach(c.trang, 'gd-btn') + 'Mở SGK trang ' + c.trang + '</a>' : ''; };
  const nutSau = () => '<p class="ks-tiep"><button type="button" class="gd-btn gd-btn--sea" data-ks-sau>' + (st.q + 1 === bo().length ? 'Xem kết quả' : 'Câu tiếp theo') + '</button></p>';
  function haiLan(q) {
    const a = st.ans[st.q], b = st.ans2[st.q], hoiViet = st.mo[st.q] || (a != null && a !== q.dung), xong = a === q.dung || b != null;
    if (!hoiViet && !xong) {
      const g = it() ? [] : goiY(q.en);
      return '<p class="ks-hoi"><b class="ks-hoi__en" lang="en">' + rich(q.en) + '</b></p>' + (g.length ? '<p class="ks-goi">' + g.map((x) => '<span><b lang="en">' + esc(x.word) + '</b> ' + esc(x.vi) + '</span>').join('') + '</p>' : '') +
        nut(q.chon.map((c) => [c[1] || c[0]]), null, q.dung, 'tl', false, false, thuTu(q, 0)) + '<p class="ks-xin"><button type="button" class="gd-btn" data-ks-mo>Đọc câu này bằng tiếng Việt</button></p>';
    }
    if (!xong) return '<div class="ks-pd" role="status"><b>' + (st.mo[st.q] ? 'Mình đọc bằng tiếng Việt nhé.' : 'Chưa khớp. Mình thử lại câu này bằng tiếng Việt nhé.') + '</b></div><p class="ks-hoi"><b>' + rich(q.vi) + '</b></p>' + nut(q.chon.map((c) => [c[0]]), null, q.dung, 'tl2', false, undefined, thuTu(q, 1));
    const dungAnh = a === q.dung, dungViet = b === q.dung, chon = dungAnh ? a : b;
    return '<p class="ks-hoi"><b>' + rich(q.vi) + '</b>' + '<span class="ks-en" lang="en">' + rich(q.en) + '</span></p>' + nut2(q, chon, thuTu(q, dungAnh ? 0 : 1)) +
      '<div class="ks-pd" role="status"><b>' + (dungAnh ? 'Đúng rồi, em hiểu ngay bằng tiếng Anh!' : dungViet ? 'Đúng rồi, em nắm được bài!' : 'Mình xem lại phần này nhé.') + '</b> ' + rich(q.vi2) +
      (dungAnh ? '' : dungViet ? '<p class="ks-on">Đọc lại câu tiếng Anh một lần nữa: <b lang="en">' + rich(q.en) + '</b>' + (/\$/.test(q.en) ? '' : nghe(q.en)) + '</p>' : '<p class="ks-nut">' + nutLab(q.y) + '</p>') + '</div>' + nutSau();
  }
  const nut2 = (q, sel, tt) => '<div class="ks-pa">' + tt.map((i) => '<button type="button" disabled class="' + (i === q.dung ? 'is-dung' : sel === i ? 'is-sai' : '') + '"><b>' + rich(q.chon[i][0]) + '</b>' + (q.chon[i][1] && q.chon[i][1] !== q.chon[i][0] ? '<small lang="en">' + rich(q.chon[i][1]) + '</small>' : '') + '</button>').join('') + '</div>';
  const motLan = (q) => { const a = st.ans[st.q], roi = a != null; return '<p class="ks-hoi"><b>' + esc(q.vi) + '</b></p>' + nut(q.chon.map((c) => [c[0]]), a, q.dung, 'tl', roi, false, thuTu(q, 0)) + (roi ? '<div class="ks-pd" role="status"><b>' + (a === q.dung ? 'Đúng rồi!' : 'Chưa đúng, xem lại nhé.') + '</b> ' + esc(q.vi2) + '</div>' + nutSau() : ''); };
  /* Bộ câu khác: 5 câu môn học của bài (ưu tiên yêu cầu cần đạt khác nhau, câu chưa gặp) và 3 câu tiếng Anh. */
  function boKhac() {
    const ngan = window.CAUHOI && window.CAUHOI['khtn9-dien'] ? window.CAUHOI['khtn9-dien'].tatCa().filter((q) => q.bai === cur.l.content && q.y && !q.kem) : []; if (ngan.length < 5) return null;
    const gap = st.gap || {}, r = ngan.map((q) => [gap[q.id] || 0, Math.random(), q]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map((x) => x[2]), lay = [];
    r.forEach((q) => { if (lay.length < 5 && !lay.some((z) => z.y === q.y)) lay.push(q); }); r.forEach((q) => { if (lay.length < 5 && lay.indexOf(q) < 0) lay.push(q); });
    lay.forEach((q) => { gap[q.id] = (gap[q.id] || 0) + 1; }); st.gap = gap;
    const anh = cur.k.cauHoi.filter((q) => q.mon === 'anh'), o = []; lay.forEach((q, i) => { o.push(Object.assign({ mon: 'hoc' }, q)); if (i < 3 && anh[i]) o.push(anh[i]); });
    return o;
  }
  function ketQua(qs) {
    const d = diem(qs, st.ans, st.ans2), hang = (t, x) => '<li><span>' + t + '</span><b>' + x[0] + '/' + x[1] + '</b></li>', hoc = qs.map((q, i) => ({ q: q, anh: st.ans[i] === q.dung, viet: st.ans2[i] === q.dung })).filter((x) => x.q.mon === 'hoc');
    const ta = hoc.filter((x) => !x.anh && x.viet), kt = hoc.filter((x) => !x.anh && !x.viet), yc = kt.map((x) => x.q.y).filter((y, i, a) => y && a.indexOf(y) === i), ngay = hoc.length - ta.length - kt.length, truocTA = chanDoan(hoc).ketLuan === 'co-the-vuong-tieng-anh';
    const vKT = yc.length ? '<div class="ks-viec"><h3>Xem lại phần này</h3>' + yc.map((y) => '<p class="ks-nut">' + nutLab(y) + '</p>').join('') + '</div>' : '';
    const vTA = ta.length ? '<div class="ks-viec"><h3>Em đã hiểu bài, giờ luyện thêm câu tiếng Anh</h3><ul>' + ta.map((x) => '<li><b lang="en">' + rich(x.q.en) + '</b><span>' + rich(x.q.vi) + '</span>' + (/\$/.test(x.q.en) ? '' : nghe(x.q.en)) + '</li>').join('') + '</ul><p class="ks-nut"><a class="gd-btn" href="' + cur.base + '/tu-va-cau">Ôn từ và câu</a></p></div>' : '';
    return '<div class="ks-kq"><h2>Em đã làm xong!</h2><ul>' + hang('Môn học', d.hoc) + hang('Tiếng Anh', d.anh) + '</ul><p>' + (ngay ? 'Em hiểu ngay ' + ngay + ' câu môn học bằng tiếng Anh. ' : '') + 'Hai điểm tính riêng: vướng tiếng Anh không làm mất điểm môn học.</p><div class="ks-nut"><button type="button" class="gd-btn gd-btn--sun" data-ks-khac>Làm bộ câu khác</button><button type="button" class="gd-btn" data-ks-lai>Làm lại bộ này</button></div></div>' +
      (truocTA ? vTA + vKT : vKT + vTA) +
      '<h2>Luyện thêm</h2><ul class="gd-list"><li><a class="gd-row" href="' + cur.base + '/the-nho"><span><b>Thẻ ghi nhớ từ vựng</b></span></a></li><li><a class="gd-row" href="' + cur.base + '/cuoi-tiet"><span><b>Bài tập cuối tiết</b></span></a></li></ul>';
  }
  function pLT() {
    const qs = bo(); if (st.q >= qs.length) return ketQua(qs);
    const q = qs[st.q], xong = q.mon === 'anh' ? st.ans[st.q] != null : st.ans[st.q] === q.dung || st.ans2[st.q] != null;
    return nhanh() + '<div class="ks-tien"><span>Câu ' + (st.q + 1) + '/' + qs.length + '</span><span class="gd-bar" aria-hidden="true"><i style="width:' + (st.q + (xong ? 1 : 0)) / qs.length * 100 + '%"></i></span><span>' + (q.mon === 'hoc' ? 'Môn học' : 'Tiếng Anh') + '</span></div>' + (q.mon === 'hoc' && q.en ? haiLan(q) : motLan(q));
  }

  /* ---------- Phiếu in A4 ---------- */
  function pPhieu() {
    const k = cur.k, t = k.thiNghiem;
    return '<p class="ks-inra"><button type="button" class="gd-btn gd-btn--sea" data-ks-in>In phiếu</button> <a class="gd-btn" href="' + cur.base + '/day">Quay lại</a></p><article class="ks-phieu"><header><b>' + esc(sach().ten) + ', bài ' + esc(cur.l.number) + '. ' + esc(cur.l.vi) + '</b><span>Nhóm: ……………… Lớp: ………</span></header>' +
      '<h2>1. Words / Từ khoá. Nối từ với nghĩa</h2><div class="ks-noi2"><ol>' + [0, 1, 2, 5].map((i) => '<li lang="en">' + esc(term(i).w) + '</li>').join('') + '</ol><ol type="a">' + [2, 5, 0, 1].map((i) => '<li>' + esc(term(i).vi) + '</li>').join('') + '</ol></div>' +
      '<h2>2. Predict / Dự đoán</h2><p lang="en">When the voltage doubles, I predict that the current will ☐ double ☐ halve ☐ stay the same.</p><p><i>Khi hiệu điện thế tăng gấp đôi, em dự đoán dòng điện sẽ tăng gấp đôi / giảm một nửa / không đổi.</i></p>' +
      '<h2>3. Observe / Quan sát. Ghi số chỉ ampe kế (R = ' + t.R + ' Ω)</h2><table><tr><th>U (V)</th>' + t.U.map((u) => '<td>' + u + '</td>').join('') + '</tr><tr><th>I (A)</th>' + t.U.map(() => '<td>&nbsp;</td>').join('') + '</tr><tr><th>U/I (Ω)</th>' + t.U.map((u) => '<td>' + (u ? '&nbsp;' : '×') + '</td>').join('') + '</tr></table>' +
      '<h2>4. Explain / Giải thích</h2><p lang="en">We observed that the current ……………………… when the voltage increases.</p><p lang="en">This happens because the resistance ………………………………………</p><p><i>Từ gợi ý: increases (tăng), decreases (giảm), stays the same (không đổi)</i></p>' +
      '<h2>5. Check / Kiểm tra</h2><p>' + esc(k.cauHoi[3].vi) + ' <span lang="en">' + esc(k.cauHoi[3].en) + '</span></p><p>………………………………………………………………………………………</p></article>';
  }

  /* ---------- Dạy trên lớp ---------- */
  let gio = null, conLai = 0, viDay = true;
  const url = (duoi) => window.location.href.replace(/#.*$/, '') + cur.base + (duoi || '');
  function qr(text) {
    try { const q = window.EduQR(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let p = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p += 'M' + (c + 4) + ' ' + (r + 4) + 'h1v1h-1z';
      return '<svg class="ks-qr" viewBox="0 0 ' + (n + 8) + ' ' + (n + 8) + '" role="img" aria-label="Mã QR mở bài học" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h' + (n + 8) + 'v' + (n + 8) + 'H0z"/><path fill="#000" d="' + p + '"/></svg>'; } catch (e) { return ''; }
  }
  function pDay() {
    const k = cur.k, m = mem.get('muc', '1'), T = [[1, 'Mức 1', k.day[1]], [2, 'Mức 2', k.day[2]], [3, 'Mức 3', { ten: 'Chủ đề hoặc dự án' }], [4, 'Mức 4', { ten: 'Trọn tiết bằng tiếng Anh' }]];
    return '<h2>Thầy cô dạy bằng tiếng Anh đến mức nào?</h2><ul class="ks-muc">' + T.map((x) => { const ph = x[2].buoc ? x[2].buoc.reduce((a, b) => a + b.phut, 0) : 0;
      return '<li>' + (ph ? '<a href="' + cur.base + '/day/' + x[0] + '/1" class="' + (String(x[0]) === m ? 'is-sel' : '') + '"><span><b>' + x[1] + '. ' + esc(x[2].ten) + '</b><small>' + esc(x[2].mo) + '</small></span><em>' + ph + ' phút</em></a>' : '<p><span><b>' + x[1] + '. ' + esc(x[2].ten) + '</b><small>Chưa có cho bài này.</small></span></p>') + '</li>'; }).join('') + '</ul>' +
      '<div class="ks-hd"><p><b>Trên máy chiếu, ti vi:</b> chữ lớn, không hiện lời giáo viên. Chuyển bước bằng phím mũi tên hoặc bút trình chiếu.</p><p><b>Trên điện thoại của giáo viên:</b> mở cùng mức này để xem lời nói từng câu, có nghĩa và nút nghe. Hai máy chuyển bước riêng.</p></div>' +
      '<ul class="gd-list"><li><a class="gd-row" href="' + cur.base + '/phieu"><span><b>Phiếu học tập song ngữ</b><small>Một trang A4, để in</small></span></a></li><li><a class="gd-row" target="_blank" rel="noopener noreferrer" href="' + esc(k.sgv) + '"><span><b>Sách giáo viên</b><small>Mở trang của Nhà xuất bản Giáo dục Việt Nam</small></span></a></li><li><a class="gd-row" href="' + cur.base + '/giao-vien"><span><b>Giao bài, chấm điểm</b></span></a></li></ul>' + (window.ChuongTrinh ? '<h2>Hiểu sai hay gặp</h2>' + window.ChuongTrinh.sua(+cur.l.content.split('bai')[1]) + '<p class="ks-nut"><a class="gd-btn" href="#/chuong-trinh">Yêu cầu cần đạt và duyệt câu hỏi</a></p>' : '');
  }
  function slide(b) {
    const k = cur.k, t = k.thiNghiem;
    if (b.kieu === 'bia') return '<div class="kd-bia"><div><p>' + esc(sach().ten) + ', bài ' + esc(cur.l.number) + '</p><h1>' + esc(cur.l.vi) + '</h1>' + EN(cur.l.en, 'kd-en') + '<p class="kd-trang">SGK trang ' + (cur.muc === 2 ? t.trang : k.trang) + '</p></div><figure>' + qr(url()) + '<figcaption>Quét để vào bài<small>' + esc(url().replace(/^https?:\/\//, '')) + '</small></figcaption></figure></div>';
    if (b.kieu === 'tu') return '<ul class="kd-tu">' + b.tu.map((i) => { const x = term(i); return '<li><b lang="en">' + esc(x.w) + '</b><span class="ipa">' + esc(x.ipa) + '</span><span class="kd-vi">' + esc(x.vi) + '</span>' + nghe(x.w) + '</li>'; }).join('') + '</ul>';
    if (b.kieu === 'doc') return '<ul class="kd-doc">' + k.doc.map((d) => '<li><strong>' + esc(d[0]) + '</strong><span lang="en">' + esc(d[1]) + '</span>' + nghe(d[1]) + '</li>').join('') + '</ul>';
    if (b.kieu === 'dudoan') return '<div class="kd-hoi"><h1 lang="en">' + esc(t.duDoan.en) + '</h1><p class="kd-vi">' + esc(t.duDoan.vi) + '</p>' + nut(t.duDoan.chon, st.doan, t.duDoan.dung, 'doan', false) + '<p class="kd-mau" lang="en">I predict that the current will <u>' + (st.doan == null ? '…………' : esc(t.duDoan.chon[st.doan][1])) + '</u>.</p></div>';
    if (b.kieu === 'do') return doHTML(true);
    if (b.kieu === 'giai') return '<div class="kd-hoi"><p class="kd-mau" lang="en">We observed that the current increases when the voltage increases.</p><p class="kd-vi">Hiệu điện thế tăng thì cường độ dòng điện tăng.</p><h1 lang="en">' + esc(t.giaiThich.en) + '</h1>' + nut(t.giaiThich.chon, st.giai, t.giaiThich.dung, 'giai', st.giai != null) + (st.giai != null ? '<p class="kd-ct"><strong>I = U/R</strong> <span lang="en">The current is proportional to the voltage.</span></p>' : '') + '</div>';
    const q = k.cauHoi[b.hoi], a = st.ans[b.hoi];
    return '<div class="kd-hoi">' + (q.en ? '<h1 lang="en">' + esc(q.en) + '</h1><p class="kd-vi">' + esc(q.vi) + '</p>' : '<h1>' + esc(q.vi) + '</h1>') + nut(q.chon, a, q.dung, 'day-tl', a != null, q.mon === 'anh' ? false : undefined) + (a != null ? '<p class="kd-ct">' + esc(q.vi2) + '</p>' : '') + '</div>';
  }
  const mmss = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const loi = (b) => '<aside class="kd-loi" aria-label="Lời giáo viên"><h2>Lời giáo viên</h2><ol>' + b.gv.map((g) => '<li><div><p class="kd-loi__e" lang="en">' + esc(g[0]) + '</p><p>' + esc(g[1]) + '</p></div>' + nghe(g[0].replace(/hiệu điện thế|cường độ dòng điện/g, '')) + (g[2] ? '<p class="kd-loi__t"><span>Học sinh có thể nói</span><b lang="en">' + esc(g[2]) + '</b><small>' + esc(g[3]) + '</small></p>' : '') + '</li>').join('') + '</ol></aside>';
  function veDay() {
    const d = cur.k.day[cur.muc], n = d.buoc.length, b = d.buoc[cur.buoc - 1], h = $('#kd');
    h.className = 'kd' + (viDay ? '' : ' kd--an') + (cur.loi ? ' kd--loi' : '');
    h.innerHTML = '<header class="kd-dau"><a href="' + cur.base + '/day" aria-label="Thoát chế độ dạy">Thoát</a><p><b>' + esc(b.ten) + '</b> <span>Bước ' + cur.buoc + '/' + n + '</span></p>' +
      '<button type="button" class="kd-gio" data-kd="gio" aria-label="Đồng hồ đếm ngược ' + b.phut + ' phút">' + mmss(conLai) + '</button></header>' +
      '<main id="main" class="kd-khung"><div class="kd-man">' + slide(b) + '</div>' + loi(b) + '</main>' +
      '<footer class="kd-chan"><button type="button" class="gd-btn" data-kd="lui"' + (cur.buoc === 1 ? ' disabled' : '') + '>Trước</button><div>' + moSach(cur.muc === 2 ? cur.k.thiNghiem.trang : cur.k.trang, 'gd-btn') + 'Mở SGK</a><button type="button" class="gd-btn" data-kd="viet" aria-pressed="' + viDay + '">' + (viDay ? 'Ẩn tiếng Việt' : 'Hiện tiếng Việt') + '</button><button type="button" class="gd-btn kd-chi-lon" data-kd="loi" aria-pressed="' + !!cur.loi + '">Lời giáo viên</button><button type="button" class="gd-btn kd-chi-lon" data-kd="to">Toàn màn hình</button></div>' +
      (cur.buoc === n ? '<a class="gd-btn gd-btn--sea" href="' + cur.base + '/day">Kết thúc</a>' : '<button type="button" class="gd-btn gd-btn--sea" data-kd="toi">Tiếp</button>') + '</footer>';
  }
  const dungGio = () => { window.clearInterval(gio); gio = null; };
  function buoc(d) { const n = cur.k.day[cur.muc].buoc.length, m = Math.max(1, Math.min(n, cur.buoc + d)); if (m !== cur.buoc) window.location.replace(cur.base + '/day/' + cur.muc + '/' + m); }

  /* ---------- Trang kiểm tra đường dẫn sách ---------- */
  function kiemTra() {
    return '<main id="main" class="gd-page gd-page--mid"><header class="gd-ph"><h1>Kiểm tra đường dẫn SGK</h1></header><p>Bấm “Trang 20”, rồi nhìn số in ở chân trang sách. Nếu lệch, báo lại để sửa trong <code>js/data/sgk-links.js</code>.</p><ul class="gd-list" style="margin-top:16px">' +
      SGK.sach.map((s) => '<li><div class="gd-row"><span><b>' + esc(s.ten) + '</b><small>' + (s.thu ? 'Đã thử đúng trang ngày ' + s.thu : 'Chưa thử số trang') + '</small></span><span class="gd-seg"><a class="gd-btn" target="_blank" rel="noopener noreferrer" href="' + SGK.url(s) + '">Bìa</a><a class="gd-btn" target="_blank" rel="noopener noreferrer" href="' + SGK.url(s, 20) + '">Trang 20</a></span></div></li>').join('') + '</ul></main>';
  }

  /* ---------- Vẽ ---------- */
  const PARTS = { sach: pSach, 'tu-va-cau': pTu, 'thi-nghiem': pTN, 'luyen-tap': pLT, phieu: pPhieu, day: pDay };
  const TEN = { sach: 'Bài ', 'tu-va-cau': 'Từ và câu, bài ', 'thi-nghiem': 'Thí nghiệm bài ', 'luyen-tap': 'Luyện tập bài ', phieu: 'Phiếu học tập bài ', day: 'Dạy bài ' };
  function ve() {
    const m = $('#ks'); if (!m) return;
    m.innerHTML = PARTS[cur.part]() + (cur.k.duyet === 'nhap' && cur.part !== 'phieu' ? '<p class="ks-nhap">Phần tiếng Anh và câu hỏi là bản nháp, đang chờ giáo viên bộ môn duyệt.</p>' : '');
  }
  function lai(sel) { if ($('#kd')) veDay(); else ve(); if (sel) { const b = $(sel); if (b) b.focus({ preventScroll: true }); } }

  /* Trả true nếu đã vẽ. h: { app, view(title, cls) } */
  function route(g, l, p, h) {
    dungGio(); document.body.classList.remove('is-day');
    if (!has(l.content)) return false;
    const part = p[0] || 'sach'; if (!PARTS[part]) return false;
    if (stKey !== l.content) { st = fresh(); stKey = l.content; }
    cur = { k: KEM[l.content], g: g, l: l, base: '#/' + g.slug + '/' + l.slug, part: part, loi: cur && cur.loi };
    mem.set('last', JSON.stringify({ g: g.slug, l: l.slug }));
    h.view((TEN[part] + l.number) + ' | EduVerse');
    const muc = part === 'day' && cur.k.day[p[1]] ? +p[1] : 0;
    if (muc) {
      const n = cur.k.day[muc].buoc.length; cur.muc = muc; cur.buoc = Math.max(1, Math.min(n, parseInt(p[2], 10) || 1)); mem.set('muc', String(muc));
      if (cur.buoc === 1) st = fresh();
      conLai = cur.k.day[muc].buoc[cur.buoc - 1].phut * 60; document.body.classList.add('is-day');
      h.app.innerHTML = '<div id="kd"></div>'; veDay(); window.scrollTo(0, 0); return true;
    }
    if (part === 'luyen-tap' && st.q >= bo().length) lamLai();
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    h.app.innerHTML = head(g, l, part) + '<main id="main" class="gd-inner ks"><div id="ks"></div></main>'; ve(); window.scrollTo(0, 0); return true;
  }

  function lamLai() { st.q = 0; st.ans = []; st.ans2 = []; st.mo = {}; }
  document.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('button') : null; if (!t || !cur) return; const d = t.dataset;
    if (!t.closest('#ks') && !t.closest('#kd')) return;
    if (d.ksViet) { mem.set('viet', d.ksViet); lai('[data-ks-viet="' + d.ksViet + '"]'); }
    else if ('ksNghia' in d) { t.nextElementSibling.hidden = false; t.remove(); }
    else if (d.ksMau) { const a = d.ksMau.split(','); st.mau = st.mau || {}; st.mau[a[0]] = +a[1]; t.closest('[data-mau]').outerHTML = mauHTML(cur.k.mau[a[0]], +a[0]); const f = $('[data-ks-mau="' + d.ksMau + '"]'); if (f) f.focus({ preventScroll: true }); }
    else if (d.ksDoan) { st.doan = +d.ksDoan; lai('[data-ks-doan="' + d.ksDoan + '"]'); }
    else if (d.ksGiai) { st.giai = +d.ksGiai; lai(); }
    else if (d.ksU) { st.U = +d.ksU; st.do[st.U] = 1; lai('[data-ks-u="' + d.ksU + '"]'); }
    else if (d.ksTl || d.ksTl2) { if (d.ksTl) st.ans[st.q] = +d.ksTl; else st.ans2[st.q] = +d.ksTl2; const f0 = $('[data-ks-sau]'); lai('[data-ks-sau]'); const f = $('[data-ks-sau]'); if (f) f.scrollIntoView({ block: 'nearest' }); else if (!f0) window.scrollTo(0, 0); }
    else if ('ksMo' in d) { st.mo[st.q] = 1; ve(); window.scrollTo(0, 0); }
    else if (d.ksDayTl) { st.ans[cur.k.day[cur.muc].buoc[cur.buoc - 1].hoi] = +d.ksDayTl; lai(); }
    else if ('ksSau' in d) {
      st.q++; ve(); window.scrollTo(0, 0);
      if (st.q === bo().length && window.Practice && window.Practice.record) { const s = diem(bo(), st.ans, st.ans2); window.Practice.record(cur.l.content, 'kem', s.hoc[0] + s.anh[0], st.q); }
    }
    else if ('ksLai' in d) { lamLai(); ve(); window.scrollTo(0, 0); }
    else if ('ksKhac' in d) { st.bo = boKhac(); lamLai(); ve(); window.scrollTo(0, 0); }
    else if ('ksIn' in d) window.print();
    else if (d.kd === 'toi') buoc(1);
    else if (d.kd === 'lui') buoc(-1);
    else if (d.kd === 'viet') { viDay = !viDay; veDay(); }
    else if (d.kd === 'loi') { cur.loi = !cur.loi; veDay(); }
    else if (d.kd === 'to') { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); }
    else if (d.kd === 'gio') {
      if (gio) dungGio(); else { if (conLai <= 0) conLai = cur.k.day[cur.muc].buoc[cur.buoc - 1].phut * 60; gio = window.setInterval(() => { conLai--; const x = $('.kd-gio'); if (!x || conLai <= 0) dungGio(); if (x) { x.textContent = conLai <= 0 ? 'Hết giờ' : mmss(conLai); x.classList.toggle('is-chay', !!gio); } }, 1000); }
      t.classList.toggle('is-chay', !!gio);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (!document.body.classList.contains('is-day') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); buoc(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); buoc(-1); }
  });

  window.KemSach = { has: has, route: route, head: head, kiemTra: kiemTra, phys: PHYS, diem: diem, chanDoan: chanDoan, thuTu: thuTu };
})();

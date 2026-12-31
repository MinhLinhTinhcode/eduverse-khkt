/* ==========================================================================
   GIAO BÀI, THEO DÕI TIẾN ĐỘ, LÀM BÀI (chỉ chạy khi có máy chủ)
   --------------------------------------------------------------------------
   Giáo viên: #/hom-nay · #/giao-bai[/<lớp>[/<bài>[/<mã nháp>]]] · #/tien-do/<mã>[/em/<id>] · #/cau-rieng[/moi/<bài>|/sua/<id>]
   Năng lực:  #/nang-luc và #/tien-bo vẽ ở js/nang-luc.js, dùng chung các mảnh ở đây
   Nhắc bài:  #/tien-do/<mã>/nhac[/<id em>]
   Học sinh:  "Bài cô giao" ở đầu mục Học · #/bai-co-giao/<mã>[/lam|/ket-qua] · #/thong-bao
   Máy chủ chấm và quyết định quyền; ở đây chỉ vẽ. Bài lấy điểm: máy học sinh không bao giờ nhận đáp án trước hạn.
   ========================================================================== */
(function () {
  'use strict';
  const D = window.TEXTBOOK, M = window.MayChu, LS = window.localStorage;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rich = (s, rieng) => (!rieng && /\$/.test(s) ? window.TextbookFmt.vi(s) : esc(s));
  const THU = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'], hai = (n) => String(n).padStart(2, '0');
  const luc = (t) => { const d = new Date(t); return d.getHours() + ':' + hai(d.getMinutes()) + ', ' + THU[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1); };
  const oNgay = (t) => { const d = new Date(t); return d.getFullYear() + '-' + hai(d.getMonth() + 1) + '-' + hai(d.getDate()) + 'T' + hai(d.getHours()) + ':' + hai(d.getMinutes()); };
  const macDinh = () => { const d = new Date(); d.setDate(d.getDate() + 2); d.setHours(20, 0, 0, 0); return d.getTime(); };
  const conLai = (ms) => { const p = Math.round(ms / 60000); return p < 0 ? 'đã hết hạn' : p < 60 ? 'còn ' + Math.max(1, p) + ' phút' : p < 2880 ? 'còn ' + Math.floor(p / 60) + ' giờ' : 'còn ' + Math.floor(p / 1440) + ' ngày'; };
  let H = null, luot = 0, S = {}, lech = 0;
  const bayGio = () => Date.now() + lech, em = () => M.em(), laGv = () => { const u = em(); return !!u && u.kind === 'gv'; }, laHs = () => { const u = em(); return !!u && u.kind === 'hs'; };
  const go = (h) => { if (window.location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange')); else window.location.hash = h; };

  /* ---------- Bài học trong app ---------- */
  let BAI = null;
  function bai(id) {
    if (!BAI) { BAI = {}; D.grades.filter((g) => !/^nv/.test(g.slug)).forEach((g) => g.topics.forEach((t) => t.lessons.forEach((l) => { if (l.content && D.lessons[l.content]) BAI[l.content] = { id: l.content, g: g, t: t, l: l, goc: '#/' + g.slug + '/' + l.slug }; }))); }
    return BAI[id];
  }
  const MON = [['khtn', 'KHTN'], ['toan', 'Toán'], ['lop', 'Tin học']], tenMon = (g) => MON.find((m) => g.slug.indexOf(m[0]) === 0)[1];
  const tenBai = (id) => { const b = bai(id); return b ? tenMon(b.g) + ' ' + b.g.id + ' - Bài ' + b.l.number + ': ' + b.l.vi : id; };
  /* Các việc giao được cho một bài: [mã, tên, địa chỉ, mở thẻ mới, chọn sẵn] */
  /* Quy định dùng AI trong từng bài giao: chữ cho giáo viên, câu cho học sinh, câu tiếng Anh */
  const QD_AI = [
    ['khong', 'Không dùng AI', 'Em tự làm bài này, không dùng AI.', 'Do this work yourself. Do not use AI.', ''],
    ['tra', 'Chỉ dùng AI để tra cứu', 'Em chỉ được dùng AI để tra từ, tìm tài liệu và sửa chính tả.', 'You may use AI only to look things up and check spelling.', 'Tra từ, tìm tài liệu, sửa chính tả. Không cần khai báo'],
    ['khai', 'Được dùng AI, phải khai báo', 'Em được dùng AI để tìm ý. Em ghi vào vở: dùng công cụ nào, để làm gì, em đã sửa lại những gì.', 'You may use AI for ideas. Write down the tool, what you used it for and what you changed.', 'Học sinh ghi vào vở: công cụ nào, để làm gì, đã sửa lại những gì']
  ];
  const qdAi = (k) => QD_AI.find((x) => x[0] === k);
  function viecCua(id) {
    const b = bai(id), s = window.SGK.bai(id), kem = window.KemSach && window.KemSach.has(id), o = []; if (!b) return o;
    if (s) o.push(['sach', 'Đọc SGK từ trang ' + s.trang, s.url, true, true]);
    o.push(kem ? ['doc', 'Học từ và câu tiếng Anh', b.goc + '/tu-va-cau', false, !s] : ['doc', 'Đọc bài trong app', b.goc, false, !s]);
    if (window.Gd.lessonLabs && window.Gd.labs().some((x) => x.l.content === id)) o.push(['tn', 'Làm thí nghiệm', b.goc + '/thi-nghiem', false, true]);
    o.push(['lam', 'Tự luyện trong app', b.goc + '/luyen-tap', false, false], ['noi', 'Luyện nói tiếng Anh', '#/giao-tiep', false, false]); return o;
  }
  const kho = () => window.ChuongTrinh.ds();
  const LOAI = { lt: 'Câu hỏi luyện tập', ld: 'Bài lấy điểm' };

  /* ---------- Mảnh dùng chung ---------- */
  const trang = (ten, trong, ve, lop) => { H.app.innerHTML = H.nav(null) + '<main id="main" class="gd-page gd-page--mid mc gb' + (lop ? ' ' + lop : '') + '">' + (ve ? '<p class="gd-back"><a href="' + ve[0] + '">' + window.Gd.ic('next') + esc(ve[1]) + '</a></p>' : '') + '<header class="gd-ph"><h1>' + ten + '</h1></header>' + trong + '</main>'; window.scrollTo(0, 0); };
  const nut = (t, viec, cls, x) => '<button type="' + (viec ? 'button' : 'submit') + '" class="gd-btn ' + (cls || '') + '"' + (viec ? ' data-gb="' + viec + '"' : '') + (x || '') + '>' + t + '</button>';
  const sec = (t, x) => '<section class="gd-sec"><h2>' + t + '</h2>' + x + '</section>', ul = (x, c) => '<ul class="gd-list' + (c ? ' ' + c : '') + '">' + x + '</ul>';
  const di = (t, s, h, n) => '<li><a class="gd-row" href="' + h + '"><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>' + (n || '') + window.Gd.ic('next') + '</a></li>';
  const o = (ten, nhan, thuoc, goi) => '<label class="mc-o"><span>' + nhan + '</span><input name="' + ten + '" ' + thuoc + '>' + (goi ? '<small>' + goi + '</small>' : '') + '</label>';
  const form = (ten, x) => '<form class="mc-f" data-gb-f="' + ten + '" novalidate>' + x + '<p class="mc-loi" role="alert"></p></form>';
  const chon = (kieu, ten, gt, nhan, on, goi, x) => '<label class="mc-ck gb-ck"><input type="' + kieu + '" name="' + ten + '" value="' + esc(gt) + '"' + (on ? ' checked' : '') + (x || '') + '><span><b>' + nhan + '</b>' + (goi ? '<small>' + goi + '</small>' : '') + '</span></label>';
  const TT = { chua: ['○', 'Chưa làm', 'xam'], dang: ['◐', 'Đang làm', 'vang'], xong: ['✓', 'Đã xong', 'xanh'], tre: ['!', 'Trễ hạn', 'do'] };
  const nhanTt = (k, muon) => '<em class="mc-n mc-n--' + TT[k][2] + '"><span aria-hidden="true">' + TT[k][0] + '</span> ' + TT[k][1] + (muon ? ', muộn' : '') + '</em>';
  const doi = () => trang('Đang mở…', '<p>Chờ một chút nhé.</p>');
  const loi = (r, ve) => { if (r.status === 401 || r.ma === 'chua-xong') { go('#/dang-nhap'); return; } trang('Chưa mở được', '<p class="gd-empty">' + esc(r.error) + '</p><p class="mc-act">' + nut('Thử lại', 'lai') + '</p>', ve); };
  const goiMay = async (m, p, b) => { const r = await M.api(m, p, b); if (r.ok && r.luc) lech = r.luc - Date.now(); return r; };
  const diem = (d) => { const a = []; if (d.hocMax) a.push('môn học ' + d.hoc + '/' + d.hocMax); if (d.anhMax) a.push('tiếng Anh ' + d.anh + '/' + d.anhMax); return a.join(', '); };

  /* ==================== GIÁO VIÊN ==================== */
  const veHn = ['#/hom-nay', 'Hôm nay'];
  const demChu = (d) => ['tre', 'chua', 'dang', 'xong'].filter((k) => d[k]).map((k) => d[k] + ' ' + TT[k][1].toLowerCase()).join(', ');
  async function homNay() {
    const l = ++luot; doi(); const r = await goiMay('GET', '/today'); if (l !== luot) return; if (!r.ok) { loi(r); return; } S.hn = r; const n = bayGio();
    const gap = r.bai.filter((b) => b.tt === 'giao' && b.mo <= n && b.han > n && b.han < n + 864e5 && b.dem.xong < b.dem.n);
    const dong = (b) => di(esc(b.ten), (b.mo > n ? 'Mở lúc ' + luc(b.mo) : 'Hạn ' + luc(b.han) + ' (' + conLai(b.han - n) + ')') + '<br>' + (demChu(b.dem) || ''), '#/tien-do/' + b.id, b.dem.hoi ? '<em class="mc-n mc-n--vang">' + b.dem.hoi + ' em cần giúp</em>' : b.dem.tre ? '<em class="mc-n mc-n--do">' + b.dem.tre + ' trễ</em>' : '');
    trang('Hôm nay', (r.lop.length ? '' : '<p class="gd-empty">Thầy cô chưa có lớp nào. <a href="#/lop">Tạo lớp và mã học sinh</a> trước, rồi giao bài.</p>') +
      (gap.length ? '<div class="gd-empty gb-gap"><p><b>Sắp hết hạn, còn em chưa xong</b></p>' + ul(gap.map((b) => di('Lớp ' + esc(b.maLop) + ': còn ' + (b.dem.n - b.dem.xong) + ' em', esc(b.ten) + ', ' + conLai(b.han - n), '#/tien-do/' + b.id)).join('')) + '</div>' : '') +
      (r.hoiTham.length ? '<div class="gd-empty gb-gap"><p><b>Nên hỏi thăm riêng</b><small>Hai bài gần nhất các em chưa làm. App đã ngừng nhắc tự động.</small></p>' + ul(r.hoiTham.map((x) => di(esc(x.ma), 'Xem bài và gửi lời riêng', '#/tien-do/' + x.bai + '/em/' + x.id)).join('')) + '</div>' : '') +
      r.lop.map((c) => { const B = r.bai.filter((b) => b.lop === c.id), nhap = B.filter((b) => b.tt === 'nhap'), nay = B.filter((b) => b.tt !== 'nhap' && b.han > n - 3 * 864e5), cu = B.filter((b) => b.tt !== 'nhap' && b.han <= n - 3 * 864e5);
        return '<section class="gd-sec"><div class="gd-h"><h2>Lớp ' + esc(c.ma) + '</h2><a class="gd-btn gd-btn--sea" href="#/giao-bai/' + c.id + '">Giao bài</a></div>' + (B.some((b) => b.loai && b.tt !== 'nhap') ? ul(di('Năng lực của lớp', 'Lớp vướng gì, em nào cần giúp', '#/nang-luc/' + c.id)) : '') + (c.dongY < c.n ? '<p><small>' + (c.n - c.dongY) + ' em chưa có phiếu đồng ý nên chưa nhận được bài trên app. <a href="#/lop/' + c.id + '/dong-y">Ghi nhận phiếu</a></small></p>' : '') +
          (nay.length ? ul(nay.map(dong).join('')) : '<p class="gd-empty">Chưa có bài nào đang giao.</p>') + (nhap.length ? '<h3>Bản nháp</h3>' + ul(nhap.map((b) => di(esc(b.ten), 'Học sinh chưa thấy bài này', '#/giao-bai/' + c.id + '/' + b.bai + '/' + b.id)).join('')) : '') +
          (cu.length ? '<details class="mc-tay"><summary>Bài đã qua (' + cu.length + ')</summary>' + ul(cu.map(dong).join('')) + '</details>' : '') + '</section>'; }).join('') +
      sec('Chuẩn bị', ul(di('Câu lấy điểm của tôi', 'Chỉ thầy cô thấy, không công khai', '#/cau-rieng') + di('Lớp của tôi', 'Mã học sinh, thẻ, phiếu đồng ý', '#/lop'))));
  }

  /* ---------- Giao bài: chọn bài rồi đặt hạn ---------- */
  function danhSachBai(khoi, link) {
    let m = 'khtn'; try { m = LS.getItem('eduverse.gb-mon') || m; } catch (e) { /* bỏ qua */ }
    const gs = MON.map((x) => [x, D.grades.find((g) => g.slug === x[0] + '-' + khoi)]).filter((x) => x[1] && x[1].topics.some((t) => t.lessons.some((l) => l.content && D.lessons[l.content])));
    if (!gs.length) return '<p class="gd-empty">App chưa có bài học lớp ' + esc(khoi) + '.</p>'; const c = gs.find((x) => x[0][0] === m) || gs[0];
    return '<div class="gd-seg gb-mon" role="radiogroup" aria-label="Môn">' + gs.map((x) => '<button type="button" role="radio" aria-checked="' + (x === c) + '" data-gb="mon" data-m="' + x[0][0] + '">' + x[0][1] + '</button>').join('') + '</div>' +
      c[1].topics.map((t) => { const L = t.lessons.filter((l) => l.content && D.lessons[l.content]); return L.length ? '<details class="gd-ch"' + (c[1].topics.length < 2 ? ' open' : '') + '><summary><span class="gd-ch__t"><b>' + esc(t.vi) + '</b></span><small>' + L.length + ' bài</small></summary>' + ul(L.map((l) => di('Bài ' + esc(l.number) + '. ' + esc(l.vi), '', link(l.content))).join('')) + '</details>' : ''; }).join('');
  }
  async function giaoBai(p) {
    const l = ++luot; doi(); const r = await goiMay('GET', '/today'); if (l !== luot) return; if (!r.ok) { loi(r); return; }
    const c = r.lop.find((x) => String(x.id) === p[1]) || (r.lop.length === 1 ? r.lop[0] : null);
    if (!c) { trang('Giao bài cho lớp nào?', r.lop.length ? ul(r.lop.map((x) => di('Lớp ' + esc(x.ma), x.dongY + ' em nhận được bài', '#/giao-bai/' + x.id)).join('')) : '<p class="gd-empty">Thầy cô chưa có lớp. <a href="#/lop">Tạo lớp</a></p>', veHn); return; }
    if (!p[2]) {
      S.san = null; const gan = []; r.bai.forEach((b) => { if (bai(b.bai) && gan.indexOf(b.bai) < 0 && gan.length < 3) gan.push(b.bai); });
      trang('Lớp ' + esc(c.ma) + ': chọn bài', (c.dongY ? '' : '<p class="gd-empty">Chưa em nào có phiếu đồng ý nên chưa giao được bài. <a href="#/lop/' + c.id + '/dong-y">Ghi nhận phiếu</a></p>') + (gan.length ? sec('Vừa giao gần đây', ul(gan.map((i) => di(esc(tenBai(i)), '', '#/giao-bai/' + c.id + '/' + i)).join(''))) : '') + sec('Bài trong app', '<div data-gb-ds="' + c.ma.charAt(0) + '" data-lop="' + c.id + '">' + danhSachBai(c.ma.charAt(0), (i) => '#/giao-bai/' + c.id + '/' + i) + '</div>'), veHn); return;
    }
    const b = bai(p[2]); if (!b) { loi({ error: 'Không có bài này.' }, veHn); return; }
    const [L, R, Q, N] = await Promise.all([M.api('GET', '/class?id=' + c.id), M.api('GET', '/reviews'), M.api('GET', '/items'), p[3] ? M.api('GET', '/task?id=' + p[3]) : null]); if (l !== luot) return; const hong = [L, R, Q].concat(N || []).find((x) => !x.ok); if (hong) { loi(hong, veHn); return; }
    const y = {}; R.ds.forEach((x) => { if (x.tt === 'duyet') y[x.cau] = x.hash; }); const lt = kho().filter((q) => q.bai === b.id && q.y && y[q.id] === q.hash), ld = Q.cau.filter((q) => q.bai === b.id && q.tt === 'duyet'), ej = L.em.filter((x) => x.dongY), chuaPhieu = L.em.length - ej.length, nh = N && N.bai, san = !nh && S.san && S.san.lop === c.id && S.san.bai === b.id ? S.san : null;
    if (san) lt.sort((x, z) => (z.y === san.y) - (x.y === san.y) || san.gap(x.id) - san.gap(z.id)); const nLt = san ? Math.min(5, lt.filter((q) => q.y === san.y).length) : Math.min(5, lt.length);      // giao lại: câu đúng phần vướng, ưu tiên câu các em chưa gặp
    S.giao = { lop: c, bai: b, lt: lt, ld: ld, nhap: nh ? nh.id : 0 }; const coLoai = nh ? nh.loai : nLt ? 'lt' : '', daEm = nh ? N.em.map((x) => x.id) : san ? san.em : null;
    const dsCau = (k, ds) => '<details class="mc-tay gb-cau" data-gb-cau="' + k + '"' + (coLoai === k ? '' : ' hidden') + '><summary>Xem và chọn câu (<span data-gb-dem="' + k + '">' + (k === 'lt' ? nLt : Math.min(20, ds.length)) + '</span>/' + ds.length + ')</summary>' + ds.map((q, i) => chon('checkbox', 'cau-' + k, i, rich(q.vi || q.en, k === 'ld'), i < (k === 'lt' ? nLt : 20), (san && k === 'lt' && san.gap(q.id) ? san.gap(q.id) + ' em đã gặp câu này nên không tính lại. ' : '') + 'Đáp án: ' + rich(q.chon[q.dung][0] || q.chon[q.dung][1], k === 'ld'))).join('') + '</details>';
    trang('Giao bài cho lớp ' + esc(c.ma), '<p class="gb-ten"><b>' + esc(tenBai(b.id)) + '</b></p>' + (san ? '<p class="gd-empty">Đã chọn sẵn ' + san.em.length + ' em và phần cần ôn: <b>' + esc(san.ten) + '</b>. Thầy cô xem lại rồi bấm Giao bài.' + (nLt ? '' : ' Phần này chưa có câu nào được duyệt nên chưa kèm câu hỏi.') + '</p>' : '') + form('giao',
      '<fieldset class="gb-fs"><legend>Việc học sinh làm</legend>' + viecCua(b.id).map((v) => chon('checkbox', 'viec', v[0], esc(v[1]), nh ? nh.viec.indexOf(v[0]) >= 0 : san ? san.viec.indexOf(v[0]) >= 0 : v[4], v[0] === 'noi' ? 'Em tự ghi đã luyện, app không gửi giọng nói' : v[0] === 'lam' ? 'Câu trong app, em tự ghi đã làm, không tính kết quả' : '')).join('') + '</fieldset>' +
      '<fieldset class="gb-fs"><legend>Câu hỏi máy chấm</legend>' + chon('radio', 'loai', '', 'Không kèm câu hỏi', !coLoai) + chon('radio', 'loai', 'lt', 'Luyện tập', coLoai === 'lt', lt.length ? 'Hỏi tiếng Anh, sai thì hỏi lại bằng tiếng Việt. Câu công khai nên không lấy điểm' : 'Bài này chưa có câu nào được giáo viên bộ môn duyệt', lt.length ? '' : ' disabled') + dsCau('lt', lt) +
        chon('radio', 'loai', 'ld', 'Lấy điểm', coLoai === 'ld', ld.length ? 'Câu riêng của thầy cô. Đáp án chỉ hiện sau khi hết hạn' : 'Cần câu riêng do thầy cô soạn', ld.length ? '' : ' disabled') + dsCau('ld', ld) + '<p><a href="#/cau-rieng/moi/' + b.id + '">Soạn câu lấy điểm cho bài này</a></p></fieldset>' +
      '<fieldset class="gb-fs"><legend>Giao cho ai</legend>' + chon('radio', 'ai', 'lop', 'Cả lớp, ' + ej.length + ' em', !daEm || daEm.length === ej.length) + chon('radio', 'ai', 'em', 'Chọn từng em', daEm && daEm.length !== ej.length) + '<div class="mc-luoi" data-gb-em' + (daEm && daEm.length !== ej.length ? '' : ' hidden') + '>' + ej.map((x) => '<label><input type="checkbox" name="em" value="' + x.id + '"' + (daEm && daEm.indexOf(x.id) >= 0 ? ' checked' : '') + '><span>' + esc(x.ma) + '</span></label>').join('') + '</div>' + (chuaPhieu ? '<p><small>' + chuaPhieu + ' em chưa có phiếu đồng ý: thầy cô giao bằng bản giấy.</small></p>' : '') + '</fieldset>' +
      '<fieldset class="gb-fs"><legend>Học sinh có được dùng AI không?</legend>' + QD_AI.map((x) => chon('radio', 'dungai', x[0], x[1], ((nh && nh.ai) || 'khong') === x[0], x[4])).join('') + '</fieldset>' +
      o('han', 'Hạn nộp', 'type="datetime-local" required value="' + oNgay(nh ? nh.han : macDinh()) + '"') +
      '<details class="mc-tay gb-them"><summary>Thêm lựa chọn</summary>' + o('ten', 'Tên bài hiện cho học sinh', 'maxlength="160" autocomplete="off" value="' + esc(nh ? nh.ten : san ? san.tenBai : tenBai(b.id)) + '"') + o('mo', 'Mở bài lúc', 'type="datetime-local"' + (nh && nh.mo > bayGio() ? ' value="' + oNgay(nh.mo) + '"' : ''), 'Để trống thì mở ngay.') + '<label class="mc-o"><span>Số lượt làm câu hỏi</span><select name="luot">' + [1, 2, 3].map((n) => '<option' + ((nh ? nh.luot : 1) === n ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label></details>' +
      '<p class="mc-act">' + nut('Giao bài', '', 'gd-btn--sea', ' value="giao"') + nut('Lưu nháp', '', '', ' value="nhap"') + '</p>'), ['#/giao-bai/' + c.id, 'Chọn bài khác']);
  }

  /* ---------- Tiến độ ---------- */
  async function tienDo(p) {
    const l = ++luot; doi(); const r = await goiMay('GET', p[2] === 'em' ? '/task/student?id=' + p[1] + '&em=' + p[3] : '/task?id=' + p[1]); if (l !== luot) return; if (!r.ok) { loi(r, veHn); return; } S.td = r; S.loc = '';
    if (p[2] === 'em') motEm(r); else if (p[2] === 'nhac') { S.nhac = p[3] ? [Number(p[3])] : null; veNhac(r); } else veTienDo();
  }
  function veTienDo() {
    const r = S.td, b = r.bai, n = bayGio(), E = r.em.filter((x) => !S.loc || x.tt === S.loc), het = n > b.han, treo = r.em.filter((x) => x.tt === 'tre').map((x) => x.id), coDiem = r.em.filter((x) => x.diem);
    const con = r.dem.n - r.dem.xong, hoi = r.em.filter((x) => x.hoi.some((h) => !h.xong));
    const V = viecCua(b.bai), tenV = (k) => (V.find((v) => v[0] === k) || [k, k])[1];
    trang('Tiến độ', '<p class="gb-ten"><b>' + esc(b.ten) + '</b><br>Lớp ' + esc(b.maLop) + '. ' + (b.mo > n ? 'Mở lúc ' + luc(b.mo) + '. ' : '') + 'Hạn ' + luc(b.han) + ' (' + conLai(b.han - n) + ')' + (qdAi(b.ai) ? '<br>' + qdAi(b.ai)[1] : '') + '</p>' +
      (hoi.length ? '<div class="gd-empty gb-gap"><p><b>Em đang cần thầy cô giúp</b></p>' + ul(hoi.map((x) => di(esc(x.ma), x.hoi.filter((h) => !h.xong).map(chuHoi).join('<br>'), '#/tien-do/' + b.id + '/em/' + x.id)).join('')) + '</div>' : '') +
      (con && b.mo <= n ? '<p class="mc-act"><a class="gd-btn gd-btn--sea" href="#/tien-do/' + b.id + '/nhac">Nhắc ' + con + ' em chưa xong</a></p>' : '') +
      '<div class="gb-loc" role="group" aria-label="Lọc theo trạng thái">' + ['chua', 'dang', 'xong', 'tre'].map((k) => '<button type="button" data-gb="loc" data-k="' + k + '" aria-pressed="' + (S.loc === k) + '" class="gb-loc--' + TT[k][2] + '"><b>' + r.dem[k] + '</b><span><span aria-hidden="true">' + TT[k][0] + '</span> ' + TT[k][1] + '</span></button>').join('') + '</div>' +
      (E.length ? ul(E.map((x) => di(esc(x.ma), [x.diem ? 'Lần đầu: ' + diem(x.diem.dau) + (x.diem.soLuot > 1 ? '. Tốt nhất: ' + diem(x.diem.tot) : '') : x.tt === 'dang' ? 'Đã làm: ' + (b.viec.filter((v) => x.lam[v]).map(tenV).map(esc).join(', ') || 'đang trả lời câu hỏi') : '', x.giaHan ? 'Hạn riêng ' + luc(x.han) : '', x.nxLuc ? 'Đã nhận xét' : ''].filter(Boolean).join('. '), '#/tien-do/' + b.id + '/em/' + x.id, nhanTt(x.tt, x.muon))).join(''), 'mc-ds gb-ds') : '<p class="gd-empty">Không có em nào ở trạng thái này.</p>') +
      '<p><small>' + (b.viec.length ? 'Các việc như đọc SGK, thí nghiệm do học sinh tự ghi đã làm. ' : '') + (b.loai ? 'Câu hỏi do máy chủ chấm. ' : '') + (coDiem.length ? (b.loai === 'lt' ? 'Điểm môn học tính cả câu đúng khi hỏi lại bằng tiếng Việt; điểm tiếng Anh là số câu đúng ngay khi hỏi tiếng Anh. ' : '') + 'Kết quả để tham khảo, thầy cô quyết định điểm chính thức.' : '') + '</small></p>' +
      (r.chuaGiao.length ? '<p class="gd-empty">' + r.chuaGiao.length + ' em có phiếu đồng ý nhưng chưa được giao bài này: ' + r.chuaGiao.map((x) => esc(x.ma)).join(', ') + '. ' + nut('Giao thêm', 'them') + '</p>' : '') + (r.chuaPhieu.length ? '<p><small>Chưa có phiếu đồng ý, giao bằng bản giấy: ' + r.chuaPhieu.map(esc).join(', ') + '</small></p>' : '') +
      sec('Hạn nộp', form('han', o('han', 'Đổi hạn cho cả lớp', 'type="datetime-local" required value="' + oNgay(het ? macDinh() : b.han) + '"') + '<p class="mc-act">' + nut('Lưu hạn cả lớp', '', '', ' value="lop"') + (treo.length ? nut('Chỉ gia hạn ' + treo.length + ' em trễ', '', '', ' value="tre"') : '') + '</p>')) +
      sec('Khác', '<p class="mc-act">' + nut('Tải bảng kết quả (CSV)', 'csv') + '<a class="gd-btn" href="#/giao-bai/' + b.lop + '/' + b.bai + '">Giao lại bài này</a>' + nut('Xoá bài đã giao', 'xoa', 'mc-do') + '</p>'), veHn);
  }
  /* ---------- Nhắc bài: chọn mẫu, xem trước lời và người nhận, rồi gửi ---------- */
  const LY = { gio: { ten: 'Em cần thêm thời gian', 'nhieu-bai': 'Em đang có nhiều bài', 'may-mang': 'Máy hoặc mạng trục trặc', cham: 'Em cần làm chậm hơn', khac: 'Em sẽ nói riêng với thầy cô' }, hieu: { ten: 'Em chưa hiểu chỗ này', 'tu-anh': 'Từ và câu tiếng Anh', bai: 'Phần bài học trong sách', tn: 'Phần thí nghiệm', cau: 'Phần câu hỏi' } };
  const chuHoi = (h) => LY[h.loai].ten + ': ' + LY[h.loai][h.ly].charAt(0).toLowerCase() + LY[h.loai][h.ly].slice(1);
  const LOI_NHAC = [['nhe', 'Nhắc nhẹ', 'truoc'], ['sap', 'Sắp hết hạn', 'truoc'], ['tre', 'Đã quá hạn', 'sau'], ['kho', 'Mời em hỏi', '']];
  const tinChung = (b) => (b.han > bayGio() ? 'Lớp ' + b.maLop + ' ơi, bài “' + b.ten + '” có hạn lúc ' + luc(b.han) + '. Các em mở EduVerse, vào mục Học để làm nhé.' : 'Lớp ' + b.maLop + ' ơi, bài “' + b.ten + '” đã hết hạn. Em nào cần thêm thời gian thì mở bài trong EduVerse, bấm “Em cần thêm thời gian” để báo thầy cô nhé.') + '\nCheck EduVerse for your task. You can ask your teacher for help.';
  function veNhac(r) {
    const b = r.bai, x = S.nhac && r.em.find((e) => e.id === S.nhac[0]), han = x ? x.han : b.han, M2 = LOI_NHAC.filter((m) => !m[2] || (m[2] === 'truoc') === (han >= bayGio()));
    trang(x ? 'Nhắc ' + esc(x.ma) : 'Nhắc bài', '<p class="gb-ten"><b>' + esc(b.ten) + '</b><br>Hạn ' + luc(han) + '</p>' + form('nhac', '<fieldset class="gb-fs"><legend>Chọn lời nhắc</legend>' + M2.map((m, i) => chon('radio', 'mau', m[0], m[1], i === 0)).join('') + '</fieldset><div class="gb-xem" data-gb-xem aria-live="polite"><p>Đang xem trước…</p></div>' + nut('Gửi lời nhắc', '', 'gd-btn--sea', ' disabled')) +
      (x ? '' : sec('Tin nhắn chung cho nhóm lớp', '<p>Thầy cô chép tin này sang nhóm lớp nếu cần. Tin không có mã học sinh, không nêu ai chưa làm.</p><div class="mc-f"><label class="mc-o"><span>Tin nhắn</span><textarea rows="8" data-gb-tin>' + esc(tinChung(b)) + '</textarea></label></div><p class="mc-act">' + nut('Chép tin nhắn', 'chep') + '</p>')), ['#/tien-do/' + b.id + (x ? '/em/' + x.id : ''), x ? x.ma : 'Tiến độ']);
    xemNhac();
  }
  async function xemNhac() {
    const f = document.querySelector('[data-gb-f=nhac]'); if (!f) return; const k = f.querySelector('[data-gb-xem]'), b = f.querySelector('[type=submit]'), m = ds(f, 'mau')[0]; b.disabled = true;
    const r = await M.api('POST', '/task/remind', { id: S.td.bai.id, mau: m, em: S.nhac || undefined, xem: true }); if (!f.isConnected || ds(f, 'mau')[0] !== m) return; if (!r.ok) { k.innerHTML = '<p>' + esc(r.error) + '</p>'; return; }
    const n = r.nhan.length, bo = [r.boXong ? r.boXong + ' em đã xong' : '', r.daNhac.length ? r.daNhac.length + ' em đã có lời nhắc trong ngày (' + r.daNhac.map(esc).join(', ') + ')' : '', r.khacMau.length ? r.khacMau.length + ' em có hạn riêng nên mẫu này không hợp (' + r.khacMau.map(esc).join(', ') + ')' : ''].filter(Boolean);
    k.innerHTML = (n ? '<blockquote class="ct-yc"><small>Em sẽ thấy</small>' + esc(r.vi) + '<span lang="en">' + esc(r.en) + '</span></blockquote><p><b>Gửi cho ' + n + ' em:</b> ' + r.nhan.map(esc).join(', ') + '</p>' + (r.hien ? '<p>Bây giờ là giờ nghỉ. Các em sẽ thấy lúc ' + luc(r.hien) + '.</p>' : '') : '<p><b>Không còn em nào để nhắc bằng mẫu này.</b></p>') + (bo.length ? '<p><small>Không gửi cho ' + bo.join('; ') + '.</small></p>' : '') +
      (r.tham.length ? '<p class="gd-empty">' + r.tham.map(esc).join(', ') + ' đã hai bài liền chưa làm. Thầy cô nên hỏi thăm riêng thay vì chỉ nhắc.</p>' : '');
    b.disabled = !n; b.textContent = n ? 'Gửi lời nhắc cho ' + n + ' em' : 'Gửi lời nhắc';
  }
  const MAU = [['Em làm tốt lắm. Well done!', 'Khen'], ['Em đọc lại SGK phần này rồi thử lần nữa nhé. Read this part again and try once more.', 'Cần đọc lại'], ['Em hiểu bài rồi, mình ôn thêm từ tiếng Anh nhé. You understand the lesson. Let’s review the English words.', 'Ôn từ tiếng Anh'], ['Em gặp thầy cô để cùng xem lại bài nhé. Let’s look at this lesson together.', 'Cùng xem lại']];
  function motEm(r) {
    const b = r.bai, x = r.em, V = viecCua(b.bai), rg = b.loai === 'ld';
    trang(esc(x.ma), '<p class="gb-ten"><b>' + esc(b.ten) + '</b></p><p class="ct-dau">' + nhanTt(x.tt, x.muon) + '<span>Hạn ' + luc(x.han) + (x.giaHan ? ' (đã gia hạn)' : '') + '</span></p>' +
      (x.hoi.length ? '<div class="gd-empty gb-gap"><p><b>Em báo với thầy cô</b></p>' + x.hoi.map((h) => '<p>' + chuHoi(h) + (h.xong ? ' <em class="mc-n mc-n--xanh">✓ Đã trả lời</em>' : '') + '</p>').join('') + (x.hoi.some((h) => !h.xong) ? '<p class="mc-act">' + (x.hoi.some((h) => !h.xong && h.loai === 'gio') ? nut('Gia hạn cho em', 'toi-han', 'gd-btn--sea') : '') + (x.hoi.some((h) => !h.xong && h.loai === 'hieu') ? nut('Viết lời giúp em', 'toi-nx', 'gd-btn--sea') : '') + nut('Đã trao đổi trực tiếp', 'hoi-xong') + '</p>' : '') + '</div>' : '') +
      (x.tt !== 'xong' && b.mo <= bayGio() ? '<p class="mc-act"><a class="gd-btn" href="#/tien-do/' + b.id + '/nhac/' + x.id + '">Nhắc riêng em này</a></p>' : '') +
      (b.viec.length ? sec('Việc em tự ghi', ul(b.viec.map((k) => '<li class="gd-row"><span><b>' + esc((V.find((v) => v[0] === k) || [k, k])[1]) + '</b><small>' + (x.lam[k] ? 'Ghi đã làm lúc ' + luc(x.lam[k]) : 'Chưa ghi') + '</small></span></li>').join(''))) : '') +
      (b.loai ? sec(LOAI[b.loai], r.luot.length ? r.luot.map((t, i) => '<details class="mc-tay"' + (i === 0 ? ' open' : '') + '><summary>Lượt ' + t.n + ': ' + (t.nop ? diem(t) + ', nộp lúc ' + luc(t.nop) : 'đang làm') + '</summary>' + ul(r.cau.map((q, j) => { const a = t.tl.filter((z) => z.i === j), d1 = a.find((z) => z.vong === 1), d2 = a.find((z) => z.vong === 2), ch = (z) => rich(q.chon[z.chon][0] || q.chon[z.chon][1], rg);
        return '<li class="gd-row gb-tl"><span><b>' + (j + 1) + '. ' + rich(q.vi || q.en, rg) + '</b><small>' + (!d1 ? 'Chưa trả lời' : (rg ? 'Em chọn: ' : 'Hỏi tiếng Anh: ') + ch(d1) + (d1.ok ? ' (đúng)' : ' (chưa đúng)')) + (d2 ? '<br>Hỏi lại tiếng Việt: ' + ch(d2) + (d2.ok ? ' (đúng, có thể vướng tiếng Anh)' : ' (chưa đúng, có thể chưa hiểu bài)') : '') + ((d2 || d1 || { ok: 0 }).ok ? '' : '<br>Đáp án: ' + rich(q.chon[q.dung][0] || q.chon[q.dung][1], rg)) + '</small></span></li>'; }).join('')) + '</details>').join('') : '<p class="gd-empty">Em chưa làm câu hỏi.</p>') : '') +
      sec('Nhận xét cho em', form('nx', '<p class="mc-act gb-mau">' + MAU.map((m, i) => nut(m[1], 'mau', '', ' data-i="' + i + '"')).join('') + '</p><label class="mc-o"><span>Nhận xét (chỉ em này thấy)</span><textarea name="nx" rows="4" maxlength="600">' + esc(x.nx) + '</textarea><small>Bấm mẫu rồi sửa lại theo ý thầy cô. Không ghi họ tên học sinh.</small></label>' + nut(x.nx ? 'Lưu nhận xét' : 'Gửi nhận xét', '', 'gd-btn--sea'))) +
      sec('Gia hạn riêng', form('gia-han', o('han', 'Hạn mới cho ' + esc(x.ma), 'type="datetime-local" required value="' + oNgay(Math.max(macDinh(), b.han + 864e5)) + '"') + nut('Gia hạn'))) + sec('Xem thêm', ul(di('Hồ sơ năng lực của ' + esc(x.ma), 'Tiến bộ theo thời gian, in được một trang', '#/nang-luc/' + b.lop + '/em/' + x.id))), ['#/tien-do/' + b.id, 'Tiến độ cả lớp']);
  }

  /* ---------- Câu lấy điểm của thầy cô ---------- */
  async function cauRieng(p) {
    const l = ++luot; doi(); const r = await goiMay('GET', '/items'); if (l !== luot) return; if (!r.ok) { loi(r, veHn); return; }
    if (p[1] === 'moi' || p[1] === 'sua') {
      const c = p[1] === 'sua' ? r.cau.find((x) => String(x.id) === p[2]) : null, id = c ? c.bai : p[2]; if (p[1] === 'sua' && !c) { loi({ error: 'Không tìm thấy câu này.' }, ['#/cau-rieng', 'Câu lấy điểm']); return; }
      if (!bai(id)) { trang('Câu này thuộc bài nào?', '<div data-gb-ds="9" data-kieu="cau">' + danhSachBai('9', (i) => '#/cau-rieng/moi/' + i) + '</div>', ['#/cau-rieng', 'Câu lấy điểm']); return; }
      const q = c || { mon: 'hoc', vi: '', en: '', chon: [], dung: -1, vi2: '' }, Y = window.YCCD['khtn9-dien'].ds.filter((y) => 'khtn9-bai' + y.bai === id), n = r.cau.filter((x) => x.bai === id).length;
      S.cau = { id: c ? c.id : 0, bai: id }; const vung = (ten, nhan, gt, goi) => '<label class="mc-o"><span>' + nhan + '</span><textarea name="' + ten + '" rows="2" maxlength="400">' + esc(gt) + '</textarea>' + (goi ? '<small>' + goi + '</small>' : '') + '</label>';
      trang(c ? 'Sửa câu' : 'Soạn câu lấy điểm', '<p class="gb-ten"><b>' + esc(tenBai(id)) + '</b>' + (n ? '<br>Đã có ' + n + ' câu riêng cho bài này.' : '') + '</p>' + form('cau',
        '<fieldset class="gb-fs"><legend>Câu này tính vào</legend>' + chon('radio', 'mon', 'hoc', 'Điểm môn học', q.mon !== 'anh') + chon('radio', 'mon', 'anh', 'Điểm tiếng Anh', q.mon === 'anh') + '</fieldset>' + vung('vi', 'Câu hỏi tiếng Việt', q.vi) + vung('en', 'Câu hỏi tiếng Anh', q.en, 'Câu môn học có thể để trống phần này.') +
        '<fieldset class="gb-fs gb-pa"><legend>Đáp án, đánh dấu câu đúng</legend>' + [0, 1, 2, 3].map((i) => { const a = q.chon[i] || ['', '']; return '<div><label class="gb-d"><input type="radio" name="dung" value="' + i + '"' + (q.dung === i ? ' checked' : '') + '><span class="sr-only">Đáp án ' + 'ABCD'[i] + ' là đúng</span></label><span><input name="v' + i + '" maxlength="200" autocomplete="off" aria-label="Đáp án ' + 'ABCD'[i] + '" placeholder="Đáp án ' + 'ABCD'[i] + (i > 1 ? ' (không bắt buộc)' : '') + '" value="' + esc(a[0]) + '"><input name="e' + i + '" lang="en" maxlength="200" autocomplete="off" aria-label="Đáp án ' + 'ABCD'[i] + ' bằng tiếng Anh" placeholder="Tiếng Anh, nếu cần" value="' + esc(a[1]) + '"></span></div>'; }).join('') + '</fieldset>' + vung('vi2', 'Giải thích, hiện sau khi hết hạn', q.vi2 || '') +
        (Y.length ? '<label class="mc-o"><span>Yêu cầu cần đạt</span><select name="y"><option value="">Không chọn</option>' + Y.map((y) => '<option value="' + y.ma + '"' + (q.y === y.ma ? ' selected' : '') + '>' + y.ma + ': ' + esc(y.nd.slice(0, 70)) + '</option>').join('') + '</select></label>' : '') +
        chon('checkbox', 'xn', '1', 'Tôi đã kiểm tra: đúng khoa học, chỉ có một đáp án đúng', c && c.tt === 'duyet', 'Chưa đánh dấu thì câu là bản nháp, chưa giao được') + '<p class="mc-act">' + nut('Lưu câu', '', 'gd-btn--sea') + (c ? nut('Xoá câu', 'xoa-cau', 'mc-do') : '') + '</p>'), ['#/cau-rieng', 'Câu lấy điểm']); return;
    }
    const nh = {}; r.cau.forEach((x) => { (nh[x.bai] = nh[x.bai] || []).push(x); });
    trang('Câu lấy điểm của tôi', '<p>Câu trong app nằm công khai nên học sinh có thể tìm ra đáp án. Câu ở đây chỉ lưu trên máy chủ, chỉ thầy cô xem được, và dùng cho bài lấy điểm.</p><p class="mc-act"><a class="gd-btn gd-btn--sea" href="#/cau-rieng/moi">Soạn câu mới</a></p>' +
      (r.cau.length ? Object.keys(nh).map((k) => sec(esc(tenBai(k)), ul(nh[k].map((x) => di(esc(x.vi || x.en), x.mon === 'anh' ? 'Điểm tiếng Anh' : 'Điểm môn học', '#/cau-rieng/sua/' + x.id, x.tt === 'duyet' ? '<em class="mc-n mc-n--xanh">Dùng được</em>' : '<em class="mc-n mc-n--vang">Bản nháp</em>')).join('')))).join('') : '<p class="gd-empty">Thầy cô chưa soạn câu nào.</p>'), veHn);
  }

  /* ==================== HỌC SINH ==================== */
  const taiBai = async () => { const r = await goiMay('GET', '/my-tasks'); if (r.ok) S.bai = r.bai; return r; };
  const nhacHan = (b) => (b.tt === 'xong' ? (b.muon ? 'Em đã xong, nộp muộn' : 'Em đã xong') : b.tt === 'tre' ? 'Quá hạn ' + luc(b.han) + (b.loai === 'ld' ? '' : '. Em vẫn làm được') : 'Hạn ' + luc(b.han) + ' (' + conLai(b.han - bayGio()) + ')');
  /* Khung "Bài cô giao" ở đầu trang Học; trang vẽ trước, dữ liệu điền sau. */
  function theHoc() {
    if (!M.co()) return ''; if (laGv()) return '<section class="gd-sec gb-hoc"><ul class="gd-list">' + di('Hôm nay của thầy cô', 'Giao bài, xem ai chưa làm', '#/hom-nay') + '</ul></section>';
    if (!laHs()) return ''; const l = ++luot; window.setTimeout(async () => { const r = await taiBai(); const x = document.querySelector('[data-gb-hoc]'); if (l === luot && x) x.innerHTML = veHoc(r); }, 0); return '<section class="gd-sec gb-hoc" data-gb-hoc>' + (S.bai ? veHoc({ ok: true }) : '') + '</section>';
  }
  function veHoc(r) {
    if (!r.ok) return r.ma === 'mang' ? '<p class="gd-empty">Chưa có mạng nên chưa xem được bài cô giao.</p>' : '';
    const B = S.bai, can = B.filter((b) => b.tt !== 'xong').sort((a, b) => a.han - b.han), xong = B.filter((b) => b.tt === 'xong').slice(0, 10); if (!B.length) return '';
    const viec = (b) => esc(b.ten) + '<br>' + nhacHan(b), a = can[0];
    return '<h2>Bài cô giao</h2>' + (a ? '<div class="gb-chinh"><p><b>' + esc(a.ten) + '</b><span>' + nhacHan(a) + '</span></p>' + nhanTt(a.tt) + '<a class="gd-btn gd-btn--sea" href="#/bai-co-giao/' + a.id + '">' + (a.tt === 'chua' ? 'Bắt đầu' : 'Làm tiếp') + '</a></div>' : '<p class="gd-empty">Em đã làm xong mọi bài. Tốt lắm!</p>') +
      (can.length > 1 ? ul(can.slice(1).map((b) => di(esc(b.ten), nhacHan(b), '#/bai-co-giao/' + b.id, nhanTt(b.tt))).join('')) : '') + (xong.length ? '<details class="mc-tay"><summary>Bài đã xong (' + xong.length + ')' + (xong.some((b) => b.nxLuc) ? ', có nhận xét' : '') + '</summary>' + ul(xong.map((b) => di(esc(b.ten), (b.diem ? 'Tốt nhất: ' + diem(b.diem.tot) + '. ' : '') + (b.nxLuc ? 'Có nhận xét của thầy cô' : ''), '#/bai-co-giao/' + b.id)).join('')) + '</details>' : '');
  }
  async function baiEm(p) {
    const l = ++luot, ve = ['#/', 'Học']; if (!p[2] && S.bai) { const c = S.bai.find((x) => String(x.id) === p[1]); if (c) motBai(c, ve); else doi(); } else doi();
    if (p[2] === 'lam') { await moLam(p[1], l); return; }
    if (p[2] === 'ket-qua') { const r = await goiMay('GET', '/my-tasks/result?id=' + p[1]); if (l === luot) { if (r.ok) ketQua(r, p[1]); else loi(r, ['#/bai-co-giao/' + p[1], 'Bài cô giao']); } return; }
    await guiCho(); const r = await taiBai(); if (l !== luot) return; if (!r.ok) { loi(r, ve); return; } const b = S.bai.find((x) => String(x.id) === p[1]); if (!b) { loi({ error: 'Không tìm thấy bài này.' }, ve); return; } motBai(b, ve);
  }
  function motBai(b, ve) {
    const V = viecCua(b.bai), cho = choNop().find((x) => x.id === b.id);
    trang(esc(b.ten), '<p class="ct-dau">' + nhanTt(b.tt, b.muon) + '<span>' + [b.tt === 'xong' ? '' : nhacHan(b), b.giaHan ? 'Thầy cô đã gia hạn cho em' : ''].filter(Boolean).join('. ') + '</span></p>' + (b.nxLuc ? '<blockquote class="ct-yc"><small>Nhận xét của thầy cô</small>' + esc(b.nx) + '</blockquote>' : '') +
      (qdAi(b.ai) ? '<p class="gd-empty gb-ai"><b>' + qdAi(b.ai)[2] + '</b><br><span lang="en">' + qdAi(b.ai)[3] + '</span></p>' : '') + '<ol class="gb-buoc">' + b.viec.map((k) => { const v = V.find((x) => x[0] === k) || [k, k, '#/', false], d = b.lam[k]; return '<li class="' + (d ? 'is-xong' : '') + '"><b>' + esc(v[1]) + '</b><p class="mc-act"><a class="gd-btn' + (d ? '' : ' gd-btn--sea') + '" href="' + v[2] + '"' + (v[3] ? ' target="_blank" rel="noopener noreferrer"' : '') + '>Mở</a>' + nut(d ? '✓ Em đã làm xong' : 'Em đã làm xong', 'viec', d ? 'gb-da' : '', ' data-id="' + b.id + '" data-v="' + k + '" aria-pressed="' + !!d + '"') + '</p></li>'; }).join('') +
      (b.loai ? '<li class="' + (b.nop ? 'is-xong' : '') + '"><b>' + LOAI[b.loai] + ', ' + b.soCau + ' câu</b><p>' + (b.loai === 'ld' ? 'Em có ' + b.luot + ' lượt. Đáp án hiện sau khi hết hạn.' : 'Câu tiếng Anh nào chưa đúng, app hỏi lại bằng tiếng Việt. Không lấy điểm vào sổ.') + (b.diem ? '<br>Tốt nhất: ' + diem(b.diem.tot) + '.' : '') + '</p>' + (cho ? '<p class="gd-empty"><b>Bài đang chờ mạng để nộp.</b> Giữ trang này mở, có mạng app tự gửi.</p>' : '') + '<p class="mc-act">' + (b.lamDuoc ? '<a class="gd-btn' + (b.nop ? '' : ' gd-btn--sea') + '" href="#/bai-co-giao/' + b.id + '/lam">' + (b.dangDo ? 'Làm tiếp' : b.nop ? 'Làm lượt ' + (b.nop + 1) : 'Bắt đầu làm') + '</a>' : '') + (b.nop ? '<a class="gd-btn" href="#/bai-co-giao/' + b.id + '/ket-qua">Xem kết quả</a>' : '') + '</p></li>' : '') + '</ol>' + xinGiup(b), ve);
  }
  /* Xin giúp: hai nút, lí do có sẵn, không có ô gõ chữ. */
  function xinGiup(b) {
    return sec('Em cần giúp?', ['gio', 'hieu'].filter((k) => k === 'hieu' || b.tt !== 'xong').map((k) => { const h = b.hoi.find((x) => x.loai === k), l = LY[k];
      if (h && !h.xong) return '<div class="gd-empty gb-giup"><p><b>Đã báo thầy cô</b>' + chuHoi(h) + '</p>' + nut('Rút lại', 'thoi-hoi', '', ' data-id="' + b.id + '" data-l="' + k + '"') + '</div>';
      return '<details class="gb-hoi2"><summary>' + l.ten + '</summary><p>' + (k === 'gio' ? 'Vì sao em cần thêm thời gian?' : 'Em chưa hiểu phần nào?') + '</p><div class="gb-ly">' + Object.keys(l).filter((x) => x !== 'ten').map((x) => nut(l[x], 'hoi', '', ' data-id="' + b.id + '" data-l="' + k + '" data-y="' + x + '"')).join('') + '</div></details>'; }).join('') + '<p><small>Chỉ thầy cô dạy lớp em thấy.</small></p>');
  }

  /* ---------- Thông báo của học sinh ---------- */
  let TB = null, tbLuc = 0;
  const soMoi = () => (TB && laHs() ? TB.chua : 0), dauSo = () => { const n = soMoi(); return n ? '<em class="gd-so"><span aria-hidden="true">' + (n > 9 ? '9+' : n) + '</span><span class="sr-only">, ' + n + ' thông báo mới</span></em>' : ''; };
  const veSo = () => { document.querySelectorAll('.gd-menu a[href="#/toi"], .gd-tabs a[href="#/toi"]').forEach((a) => { const e = a.querySelector('.gd-so'); if (e) e.remove(); a.insertAdjacentHTML('beforeend', dauSo()); }); const d = document.querySelector('[data-gb-tb]'); if (d) d.innerHTML = dongTb(); };
  const dongTb = () => { const n = soMoi(); return '<a class="gd-row" href="#/thong-bao"><span><b>Thông báo</b><small>' + (n ? n + ' thông báo mới' : 'Bài mới, hạn nộp, nhận xét') + '</small></span>' + window.Gd.ic('next') + '</a>'; };
  async function taiTb(ep) { if (!M.co() || !laHs() || (!ep && Date.now() - tbLuc < 60000)) return TB ? { ok: true } : null; tbLuc = Date.now(); const r = await goiMay('GET', '/notices'); if (r.ok) { TB = r; veSo(); } return r; }
  M.sanSang.then((c) => { if (c) taiTb(true); }); window.addEventListener('hashchange', () => taiTb()); document.addEventListener('visibilitychange', () => { if (!document.hidden) taiTb(); });
  async function thongBao() {
    const l = ++luot; doi(); const r = await taiTb(true); if (l !== luot) return; if (!r || !r.ok) { loi(r || { error: 'Chưa xem được.' }, ['#/toi', 'Tôi']); return; }
    veTb(); const moi = TB.ds.filter((x) => x.moi).map((x) => x.id); if (moi.length && (await M.api('POST', '/notices/read', { ids: moi })).ok) { TB.ds.forEach((x) => { x.moi = false; }); TB.chua = 0; veSo(); }
  }
  function veTb() {
    trang('Thông báo', (TB.ds.length ? '<ul class="gb-tb">' + TB.ds.map((x) => '<li' + (x.moi ? ' class="is-moi"' : '') + '><a href="#/bai-co-giao/' + x.bai + '"><p class="gb-tb__t"><b>' + esc(x.ten) + '</b>' + (x.moi ? '<em class="mc-n mc-n--vang">Mới</em>' : '') + '</p><p>' + esc(x.vi).replace(/\n/g, '<br>') + '</p><p class="gb-tb__e" lang="en">' + esc(x.en) + '</p><small>' + luc(x.luc) + '</small></a></li>').join('') + '</ul>' : '<p class="gd-empty">Em chưa có thông báo nào. Khi thầy cô giao bài, app báo ở đây.</p>') +
      sec('Nhắc tự động', '<p>Bài sắp hết hạn mà em chưa làm, app nhắc em một lần trong ngày. App không nhắc từ 21 giờ đến 6 giờ sáng.</p><p class="mc-act">' + nut(TB.tuDong ? 'Tắt nhắc tự động' : 'Bật nhắc tự động', 'tu-dong', '', ' aria-pressed="' + TB.tuDong + '"') + '</p><p><small>' + (TB.tuDong ? 'Đang bật.' : 'Đang tắt. Em vẫn nhận bài mới và lời thầy cô gửi.') + '</small></p>'), ['#/toi', 'Tôi']);
  }

  /* ---------- Làm câu hỏi ---------- */
  let B = null;                    // lượt đang làm
  const khoa = (l) => 'eduverse_bl.' + (em() ? em().username : '') + '.' + l;
  const luuMay = () => { try { LS.setItem(khoa(B.luot), JSON.stringify({ id: B.id, luot: B.luot, chon: B.chon, nop: !!B.nop })); } catch (e) { /* bỏ qua */ } }, bo = (l) => { try { LS.removeItem(khoa(l)); } catch (e) { /* bỏ qua */ } };
  const docMay = (l) => { try { return JSON.parse(LS.getItem(khoa(l))); } catch (e) { return null; } };
  function choNop() { const a = [], g = khoa(''); if (!em()) return a; try { for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k.indexOf(g) === 0) { const x = JSON.parse(LS.getItem(k)); if (x && x.nop) a.push(x); } } } catch (e) { /* bỏ qua */ } return a; }
  /* Bài đã bấm nộp lúc mất mạng: gửi lại, máy chủ không tính trùng. */
  async function guiCho() { let n = 0; for (const x of choNop()) { const r = await M.api('POST', '/my-tasks/submit', { id: x.id, luot: x.luot, chon: x.chon }); if (r.ok || (r.status >= 400 && r.status < 500 && r.status !== 401)) { bo(x.luot); if (r.ok) n++; } } return n; }
  window.addEventListener('online', async () => { if (!laHs()) return; const n = await guiCho(); if (n && H) { H.toast('Đã có mạng, bài của em đã nộp.'); if (/^#\/bai-co-giao\//.test(window.location.hash)) go(window.location.hash.replace(/\/lam$/, '')); } });
  async function moLam(id, l) {
    const r = await goiMay('POST', '/my-tasks/start', { id: Number(id) }); if (l !== luot) return; if (!r.ok) { loi(r, ['#/bai-co-giao/' + id, 'Bài cô giao']); return; }
    B = Object.assign({ id: Number(id), chon: {}, o: 0, tra: null }, r); if (r.loai === 'ld') { const m = docMay(r.luot); B.chon = Object.assign({}, r.daChon, m && m.chon); B.o = r.cau.findIndex((_, i) => B.chon[i] === undefined); if (B.o < 0) B.o = r.cau.length; }
    veLam();
  }
  const LOA = '<svg class="gd-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>';
  const nghe = (t) => (/\$/.test(t) ? '' : '<span class="ks-nghe"><button type="button" data-say="' + esc(t) + '" aria-label="Nghe câu hỏi">' + LOA + '</button><button type="button" class="ks-cham" data-say="' + esc(t) + '" data-rate="0.6" aria-label="Nghe chậm">Chậm</button></span>');
  function veLam() {
    const ld = B.loai === 'ld', ve = ['#/bai-co-giao/' + B.id, 'Dừng, làm sau'], T = ld ? B.cau.length : B.tong;
    if (ld && B.o >= T) { const thieu = B.cau.filter((_, i) => B.chon[i] === undefined).length; trang('Xem lại rồi nộp', '<p>Bấm vào câu để đổi đáp án. Nộp rồi thì không sửa được.</p><div class="gb-o">' + B.cau.map((_, i) => nut('Câu ' + (i + 1) + (B.chon[i] === undefined ? '<small>Chưa trả lời</small>' : '<small>Đã trả lời</small>'), 'den', B.chon[i] === undefined ? 'gb-thieu' : '', ' data-i="' + i + '"')).join('') + '</div>' + (thieu ? '<p class="gd-empty">Còn ' + thieu + ' câu chưa trả lời.</p>' : '') + '<p class="mc-act">' + nut('Nộp bài', 'nop', 'gd-btn--sea') + '</p><p class="mc-loi" role="alert"></p>', ve, 'gb-lam'); return; }
    if (!ld && !B.cau && !B.tra) { nopLt(); return; }
    const q = B.tra ? B.tra.q : ld ? B.cau[B.o] : B.cau, i = q.i, en = !ld && q.vong === 1, C = B.tra ? B.tra.k : ld ? B.chon[i] : B.tam;
    const xong = B.tra, pb = xong ? '<div class="gb-pb ' + (xong.dung ? 'is-dung' : 'is-chua') + '" role="status"><b>' + (xong.dung ? '✓ Đúng rồi!' : 'Chưa đúng.') + '</b> ' + (xong.dung ? '' : q.vong === 1 ? 'Em thử lại câu này bằng tiếng Việt nhé.' : 'Không sao, lát nữa em xem lại phần này.') + '</div>' : '';
    trang('Câu ' + (i + 1) + '/' + T, '<span class="gd-bar" aria-hidden="true"><i style="width:' + Math.round((ld ? B.o : i) / T * 100) + '%"></i></span>' + (q.vong === 2 ? '<p class="gb-lai">Hỏi lại bằng tiếng Việt</p>' : '') +
      '<div class="gb-hoi">' + (q.vi ? '<p class="gb-hoi__vi">' + rich(q.vi, ld) + '</p>' : '') + (q.en ? '<p class="gb-hoi__en' + (q.vi ? '' : ' is-to') + '" lang="en">' + rich(q.en, ld) + nghe(q.en) + '</p>' : '') + '</div>' +
      '<div class="gb-chon" role="radiogroup" aria-label="Đáp án">' + q.chon.map((c, k) => '<button type="button" role="radio" aria-checked="' + (C === k) + '" data-gb="chon" data-k="' + k + '"' + (xong ? ' disabled' : '') + '><i aria-hidden="true">' + 'ABCD'[k] + '</i><span>' + (c[0] ? '<b>' + rich(c[0], ld) + '</b>' : '') + (c[1] && c[1] !== c[0] ? '<span lang="en"' + (c[0] ? '' : ' class="is-to"') + '>' + rich(c[1], ld) + '</span>' : '') + '</span></button>').join('') + '</div>' + pb +
      '<p class="mc-act">' + (ld ? (B.o ? nut('Câu trước', 'truoc') : '') + nut(B.o === T - 1 ? 'Xem lại' : 'Câu sau', 'sau', 'gd-btn--sea') : xong ? nut(xong.dung || q.vong === 2 ? (B.cau ? 'Câu tiếp theo' : 'Xem kết quả') : 'Thử lại bằng tiếng Việt', 'tiep', 'gd-btn--sea') : nut('Trả lời', 'traloi', 'gd-btn--sea', C === undefined ? ' disabled' : '')) + '</p><p class="mc-loi" role="alert"></p>', ve, 'gb-lam');
    if (xong) { const t = document.querySelector('[data-gb=tiep]'); if (t) t.focus({ preventScroll: true }); if (t && t.getBoundingClientRect().bottom > window.innerHeight - 80) t.scrollIntoView({ block: 'center' }); }
  }
  const loiLam = (t) => { const x = document.querySelector('.gb-lam .mc-loi'); if (x) x.textContent = t; };
  async function nopLt() { const r = await M.api('POST', '/my-tasks/submit', { id: B.id, luot: B.luot }); if (!r.ok) { trang('Chưa nộp được', '<p class="gd-empty">' + esc(r.error) + ' Các câu em trả lời đã được lưu.</p><p class="mc-act">' + nut('Nộp lại', 'nop-lt', 'gd-btn--sea') + '</p>', ['#/bai-co-giao/' + B.id, 'Bài cô giao']); return; } go('#/bai-co-giao/' + B.id + '/ket-qua'); }
  function ketQua(r, id) {
    const b = bai(r.bai), s = window.SGK.bai(r.bai), rg = r.loai === 'ld', KQ = { dung: ['✓', 'Đúng ngay bằng tiếng Anh', 'xanh'], 'dung-viet': ['✓', 'Em hiểu bài, ôn thêm từ tiếng Anh', 'vang'], 'on-lai': ['↻', 'Nên xem lại', 'xam'] }, on = !rg && r.cau.some((c) => c.kq === 'on-lai'), tu = !rg && r.cau.some((c) => c.kq === 'dung-viet');
    trang('Kết quả của em', '<div class="gb-kq"><p><b>' + (r.lan.hocMax ? r.lan.hoc + '/' + r.lan.hocMax : '–') + '</b>Môn học</p><p><b>' + (r.lan.anhMax ? r.lan.anh + '/' + r.lan.anhMax : '–') + '</b>Tiếng Anh</p></div>' + (r.nx ? '<blockquote class="ct-yc"><small>Nhận xét của thầy cô</small>' + esc(r.nx) + '</blockquote>' : '') + (r.xemDapAn ? '' : '<p class="gd-empty">' + (rg ? 'Đáp án hiện sau khi cả lớp hết hạn.' : 'Đáp án hiện khi em dùng hết lượt hoặc hết hạn.') + '</p>') +
      ((on || tu) && b ? sec('Lần tới thử', '<p class="mc-act">' + (on && s ? '<a class="gd-btn" target="_blank" rel="noopener noreferrer" href="' + s.url + '">Xem lại SGK trang ' + s.trang + '</a>' : '') + (on && window.Gd.labs().some((x) => x.l.content === r.bai) ? '<a class="gd-btn" href="' + b.goc + '/thi-nghiem">Làm lại thí nghiệm</a>' : '') + (tu ? '<a class="gd-btn" href="' + b.goc + (window.KemSach.has(r.bai) ? '/tu-va-cau' : '') + '">Ôn từ tiếng Anh</a>' : '') + '</p>') : '') +
      (r.cau.some((c) => c.kq) ? sec('Từng câu', ul(r.cau.map((c, i) => { const k = KQ[c.kq]; return '<li class="gd-row gb-tl"><span><b>' + (i + 1) + '. ' + rich(c.vi || c.en, rg) + '</b><small>' + (c.dapAn ? 'Đáp án: ' + rich(c.dapAn[0] || c.dapAn[1], rg) + (c.vi2 ? '. ' + rich(c.vi2, rg) : '') : '') + '</small></span><em class="mc-n mc-n--' + k[2] + '"><span aria-hidden="true">' + k[0] + '</span> ' + (rg && c.kq === 'dung' ? 'Đúng' : k[1]) + '</em></li>'; }).join(''))) : '') +
      '<p class="mc-act">' + (r.conLuot && !r.xemDapAn ? '<a class="gd-btn" href="#/bai-co-giao/' + id + '">Làm thêm lượt nữa</a>' : '') + '<a class="gd-btn gd-btn--sea" href="#/">Về trang Học</a></p>', ['#/bai-co-giao/' + id, 'Bài cô giao']);
  }

  /* ==================== BẤM VÀ GỬI ==================== */
  const ms = (v) => { const t = new Date(v).getTime(); return isNaN(t) ? 0 : t; }, ds = (f, ten) => Array.from(f.querySelectorAll('[name="' + ten + '"]:checked')).map((x) => x.value);
  const tep = (ten, nd) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + nd], { type: 'text/csv;charset=utf-8' })); a.download = ten; document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const FORM = {
    giao: async (f, nutBam) => {
      const g = S.giao, loai = (ds(f, 'loai')[0] || ''), nhap = nutBam === 'nhap', ai = ds(f, 'ai')[0]; if (!ms(f.han.value)) return 'Hãy chọn hạn nộp.'; const em2 = ai === 'em' ? ds(f, 'em').map(Number) : 'ca-lop'; if (ai === 'em' && !em2.length) return 'Chưa chọn em nào.';
      const cau = loai ? ds(f, 'cau-' + loai).map((i) => g[loai][i]) : []; if (loai && !cau.length) return 'Chưa chọn câu hỏi nào.'; if (cau.length > 20) return 'Mỗi bài tối đa 20 câu.';
      const r = await M.api('POST', '/task', { id: g.nhap || undefined, lop: g.lop.id, bai: g.bai.id, ten: f.ten.value.trim() || tenBai(g.bai.id), viec: ds(f, 'viec'), ai: f.dungai.value, loai: loai, cau: loai === 'ld' ? cau.map((q) => q.id) : cau.map((q) => ({ id: q.id, y: q.y, muc: q.muc, vi: q.vi, en: q.en, chon: q.chon, dung: q.dung, vi2: q.vi2 })), luot: Number(f.luot.value), mo: ms(f.mo.value), han: ms(f.han.value), em: em2, nhap: nhap });
      if (!r.ok) return r.error; S.san = null; H.toast(nhap ? 'Đã lưu nháp, học sinh chưa thấy.' : 'Đã giao cho ' + r.n + ' em.'); go(nhap ? '#/hom-nay' : '#/tien-do/' + r.id); return '';
    },
    han: async (f, k) => { const r = await M.api('POST', '/task/due', { id: S.td.bai.id, han: ms(f.han.value), em: k === 'tre' ? S.td.em.filter((x) => x.tt === 'tre').map((x) => x.id) : undefined }); if (!r.ok) return r.error; H.toast('Đã đổi hạn.'); go(window.location.hash); return ''; },
    'gia-han': async (f) => { const r = await M.api('POST', '/task/due', { id: S.td.bai.id, han: ms(f.han.value), em: [S.td.em.id] }); if (!r.ok) return r.error; H.toast('Đã gia hạn.'); go(window.location.hash); return ''; },
    nhac: async (f) => { const r = await M.api('POST', '/task/remind', { id: S.td.bai.id, mau: ds(f, 'mau')[0], em: S.nhac || undefined }); if (!r.ok) return r.error; H.toast(r.gui ? 'Đã gửi lời nhắc cho ' + r.gui + ' em.' : 'Không còn em nào để nhắc.'); go('#/tien-do/' + S.td.bai.id); return ''; },
    nx: async (f) => { const r = await M.api('POST', '/task/note', { id: S.td.bai.id, em: S.td.em.id, nx: f.nx.value }); if (!r.ok) return r.error; H.toast(f.nx.value.trim() ? 'Đã gửi nhận xét.' : 'Đã bỏ nhận xét.'); go('#/tien-do/' + S.td.bai.id); return ''; },
    cau: async (f) => {
      const c = [0, 1, 2, 3].map((i) => [f['v' + i].value.trim(), f['e' + i].value.trim(), i]).filter((x) => x[0] || x[1]), d = ds(f, 'dung')[0], k = c.findIndex((x) => String(x[2]) === d); if (d === undefined) return 'Hãy đánh dấu đáp án đúng.'; if (k < 0) return 'Đáp án được đánh dấu đang để trống.';
      const r = await M.api('POST', '/item', { id: S.cau.id || undefined, bai: S.cau.bai, mon: ds(f, 'mon')[0], vi: f.vi.value, en: f.en.value, chon: c.map((x) => [x[0], x[1]]), dung: k, vi2: f.vi2.value, y: f.y ? f.y.value : '', xacNhan: f.xn.checked }); if (!r.ok) return r.error; H.toast(f.xn.checked ? 'Đã lưu, giao được.' : 'Đã lưu bản nháp.'); go(S.cau.id ? '#/cau-rieng' : '#/cau-rieng/moi/' + S.cau.bai); return '';
    }
  };
  document.addEventListener('submit', async (e) => {
    const f = e.target, ten = f.dataset && f.dataset.gbF; if (!ten) return; e.preventDefault(); if (f.dataset.ban) return; f.dataset.ban = '1'; const m = f.querySelector('.mc-loi'), k = e.submitter && e.submitter.value; m.textContent = ''; if (e.submitter) e.submitter.disabled = true;
    let t; try { t = await FORM[ten](f, k); } catch (x) { t = 'Có lỗi trên trang này. Hãy tải lại rồi thử lại.'; } if (f.isConnected) { m.textContent = t; delete f.dataset.ban; if (e.submitter) e.submitter.disabled = false; }
  });
  const chac = (t) => window.confirm(t);
  const denO = (ten, o2) => { const x = document.querySelector('[data-gb-f="' + ten + '"]'); x.scrollIntoView({ block: 'center' }); x.elements[o2].focus({ preventScroll: true }); };
  async function guiHoi(b, x, t) { b.disabled = true; const id = Number(b.dataset.id), r = await M.api('POST', '/my-tasks/ask', { id: id, ...x }); H.toast(r.ok ? t : r.error); if (!r.ok) { b.disabled = false; return; } const l = luot, y = window.scrollY; await taiBai(); if (l !== luot) return; const c = S.bai.find((z) => z.id === id); if (c) { motBai(c, ['#/', 'Học']); window.scrollTo(0, y); } }
  const BAM = {
    lai: () => go(window.location.hash),
    chep: async (b) => { const t = document.querySelector('[data-gb-tin]'); let on = false; try { await navigator.clipboard.writeText(t.value); on = true; } catch (e) { t.focus(); t.select(); try { on = document.execCommand('copy'); } catch (x) { /* bỏ qua */ } } b.textContent = on ? '✓ Đã chép' : 'Hãy giữ vào ô chữ rồi chọn Sao chép'; },
    'toi-han': () => denO('gia-han', 'han'), 'toi-nx': () => denO('nx', 'nx'),
    'hoi-xong': async () => { const r = await M.api('POST', '/task/ask-done', { id: S.td.bai.id, em: S.td.em.id }); if (!r.ok) H.toast(r.error); go(window.location.hash); },
    hoi: async (b) => guiHoi(b, { loai: b.dataset.l, ly: b.dataset.y }, 'Đã báo thầy cô.'), 'thoi-hoi': async (b) => guiHoi(b, { loai: b.dataset.l, bo: true }, 'Đã rút lại.'),
    'tu-dong': async (b) => { b.disabled = true; const r = await M.api('POST', '/notices/auto', { bat: !TB.tuDong }); if (!r.ok) { H.toast(r.error); b.disabled = false; return; } TB.tuDong = !TB.tuDong; const y = window.scrollY; veTb(); window.scrollTo(0, y); },
    mon: (b) => { try { LS.setItem('eduverse.gb-mon', b.dataset.m); } catch (e) { /* bỏ qua */ } const x = b.closest('[data-gb-ds]'); x.innerHTML = danhSachBai(x.dataset.gbDs, (i) => (x.dataset.kieu === 'cau' ? '#/cau-rieng/moi/' : '#/giao-bai/' + x.dataset.lop + '/') + i); },
    loc: (b) => { const y = window.scrollY; S.loc = S.loc === b.dataset.k ? '' : b.dataset.k; veTienDo(); window.scrollTo(0, y); const n = document.querySelector('.gb-loc [data-k="' + b.dataset.k + '"]'); if (n) n.focus({ preventScroll: true }); },
    them: async () => { const r = await M.api('POST', '/task/add', { id: S.td.bai.id, em: S.td.chuaGiao.map((x) => x.id) }); H.toast(r.ok ? 'Đã giao thêm.' : r.error); go(window.location.hash); },
    csv: async () => { const r = await M.api('POST', '/task/export', { id: S.td.bai.id }); if (!r.ok) { H.toast(r.error); return; } const d = (x, k, a) => (x.diem && x.diem[k][a + 'Max'] ? x.diem[k][a] + ' trên ' + x.diem[k][a + 'Max'] : ''), c = (v) => '"' + String(v).replace(/"/g, '""').replace(/^([=+\-@])/, "'$1") + '"';
      tep('tien-do-' + r.bai.maLop + '-' + r.bai.bai + '.csv', [['Mã học sinh', 'Trạng thái', 'Xong lúc', 'Môn học lần đầu', 'Môn học tốt nhất', 'Tiếng Anh lần đầu', 'Tiếng Anh tốt nhất', 'Số lượt']].concat(r.em.map((x) => [x.ma, TT[x.tt][1] + (x.muon ? ', muộn' : ''), x.luc ? luc(x.luc) : '', d(x, 'dau', 'hoc'), d(x, 'tot', 'hoc'), d(x, 'dau', 'anh'), d(x, 'tot', 'anh'), x.diem ? x.diem.soLuot : 0])).map((h) => h.map(c).join(',')).join('\r\n')); },
    xoa: async () => { if (!chac('Xoá bài này cùng mọi kết quả làm bài của lớp? Không lấy lại được.')) return; const r = await M.api('POST', '/task/delete', { id: S.td.bai.id }); H.toast(r.ok ? 'Đã xoá.' : r.error); if (r.ok) go('#/hom-nay'); },
    'xoa-cau': async () => { if (!chac('Xoá câu này? Bài đã giao vẫn giữ bản chụp của câu.')) return; await M.api('POST', '/item/delete', { id: S.cau.id }); go('#/cau-rieng'); },
    mau: (b) => { const t = b.closest('form').nx; t.value = MAU[b.dataset.i][0]; t.focus(); },
    viec: async (b) => { const d = b.getAttribute('aria-pressed') === 'true'; b.disabled = true; const r = await M.api('POST', '/my-tasks/done', { id: Number(b.dataset.id), viec: b.dataset.v, bo: d }); if (!r.ok) { H.toast(r.error); b.disabled = false; return; } const l = luot, y = window.scrollY; await taiBai(); if (l !== luot) return; motBai(S.bai.find((x) => String(x.id) === b.dataset.id), ['#/', 'Học']); window.scrollTo(0, y); },
    chon: (b) => { const k = Number(b.dataset.k), y = window.scrollY; if (B.loai === 'ld') { const i = B.cau[B.o].i; B.chon[i] = k; luuMay(); M.api('POST', '/my-tasks/answer', { id: B.id, luot: B.luot, i: i, chon: k }); } else B.tam = k; veLam(); window.scrollTo(0, y); const n = document.querySelector('.gb-chon [data-k="' + k + '"]'); if (n) n.focus({ preventScroll: true }); },
    truoc: () => { B.o--; veLam(); }, sau: () => { B.o++; veLam(); }, den: (b) => { B.o = Number(b.dataset.i); veLam(); },
    traloi: async (b) => { const q = B.cau, k = B.tam; b.disabled = true; loiLam(''); const r = await M.api('POST', '/my-tasks/answer', { id: B.id, luot: B.luot, i: q.i, vong: q.vong, chon: k }); if (!r.ok) { loiLam(r.ma === 'mang' ? 'Chưa gửi được vì mất mạng. Em bấm Trả lời lại khi có mạng.' : r.error); b.disabled = false; return; } B.tra = { q: q, k: k, dung: r.dung }; B.cau = r.tiep.cau; B.tam = undefined; veLam(); },
    tiep: () => { B.tra = null; veLam(); }, 'nop-lt': () => nopLt(),
    nop: async (b) => {
      const thieu = B.cau.filter((_, i) => B.chon[i] === undefined).length; if (thieu && !chac('Còn ' + thieu + ' câu chưa trả lời. Em vẫn nộp?')) return; b.disabled = true; B.nop = true; luuMay(); const id = B.id, r = await M.api('POST', '/my-tasks/submit', { id: id, luot: B.luot, chon: B.chon });
      if (r.ok) { bo(B.luot); if (r.tre) H.toast('Đã hết giờ. Máy chủ tính các câu em gửi trước hạn.'); go('#/bai-co-giao/' + id + '/ket-qua'); return; }
      if (r.ma === 'mang' || r.status >= 500 || r.status === 401) { trang('Bài đang chờ nộp', '<p class="gd-empty"><b>Chưa có mạng nên bài chưa tới máy chủ.</b> Câu trả lời đã giữ trên máy này. Có mạng, app tự nộp. Em đừng xoá dữ liệu trình duyệt.</p><p class="mc-act">' + nut('Thử nộp ngay', 'nop-lai', 'gd-btn--sea') + '</p>', ['#/bai-co-giao/' + id, 'Bài cô giao']); return; }
      bo(B.luot); loi(r, ['#/bai-co-giao/' + id, 'Bài cô giao']); },
    'nop-lai': async () => { const n = await guiCho(); if (n) go('#/bai-co-giao/' + B.id + '/ket-qua'); else H.toast(choNop().length ? 'Vẫn chưa có mạng.' : 'Bài không nộp được. Em báo thầy cô nhé.'); }
  };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button[data-gb]'); if (b && BAM[b.dataset.gb]) BAM[b.dataset.gb](b); });
  document.addEventListener('change', (e) => {
    if (e.target.name === 'mau' && e.target.closest('[data-gb-f="nhac"]')) { xemNhac(); return; }
    const t = e.target, f = t.closest && t.closest('[data-gb-f="giao"]'); if (!f) return;
    if (t.name === 'loai') f.querySelectorAll('[data-gb-cau]').forEach((x) => { x.hidden = x.dataset.gbCau !== t.value; }); if (t.name === 'ai') f.querySelector('[data-gb-em]').hidden = t.value !== 'em';
    if (/^cau-/.test(t.name)) f.querySelector('[data-gb-dem="' + t.name.slice(4) + '"]').textContent = ds(f, t.name).length;
  });

  /* ---------- Điều hướng ---------- */
  const GV = { 'hom-nay': homNay, 'giao-bai': giaoBai, 'tien-do': tienDo, 'cau-rieng': cauRieng, 'nang-luc': (p) => window.NangLuc.lop(p) };
  function render(p, h) {
    const t = p[0]; if (!GV[t] && t !== 'bai-co-giao' && t !== 'thong-bao' && t !== 'tien-bo') return false; H = h;
    if (!M.co()) { doi(); const n = window.location.hash; M.sanSang.then((c) => { if (window.location.hash !== n) return; if (c) render(p, h); else trang('Giao bài', '<p class="gd-empty">Phần giao bài cần tài khoản và máy chủ của nhà trường. Địa chỉ này là bản học không cần tài khoản.</p><p class="mc-act"><a class="gd-btn" href="#/">Về trang Học</a></p>'); }); return true; }
    if (!em()) { go('#/dang-nhap'); return true; }
    if (GV[t]) { if (laGv()) GV[t](p); else loi({ error: 'Trang này dành cho giáo viên.' }); } else if (!laHs()) loi({ error: 'Trang này dành cho học sinh.' }); else if (t === 'thong-bao') thongBao(); else if (t === 'tien-bo') window.NangLuc.em(); else if (!p[1]) go('#/'); else baiEm(p);
    return true;
  }
  /* Mảnh dùng chung cho js/nang-luc.js */
  const tay = { esc: esc, rich: rich, luc: luc, trang: trang, nut: nut, sec: sec, ul: ul, di: di, o: o, form: form, doi: doi, loi: loi, goiMay: goiMay, go: go, tenBai: tenBai, viecCua: viecCua, kho: kho, FORM: FORM, BAM: BAM, veHn: veHn, luotMoi: () => ++luot, laLuot: (l) => l === luot, bao: (t) => H.toast(t), giaoLai: (x) => { S.san = x; go('#/giao-bai/' + x.lop + '/' + x.bai); }, diem: diem };
  window.GiaoBai = { tay: tay,  render: render, theHoc: theHoc, viecCua: viecCua, dauSo: dauSo, dongTb: () => (M.co() && laHs() ? '<section class="gd-sec"><ul class="gd-list"><li data-gb-tb>' + dongTb() + '</li>' + di('Em đã làm được gì', 'Phần em làm được và phần nên ôn', '#/tien-bo') + '</ul></section>' : '') };
})();

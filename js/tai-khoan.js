/* ==========================================================================
   MÀN HÌNH TÀI KHOẢN, LỚP HỌC, QUẢN TRỊ (chỉ chạy khi có máy chủ)
   --------------------------------------------------------------------------
   #/dang-nhap · #/tai-khoan · #/chuyen-ket-qua · #/lop[/<id>[/dong-y|/the|/em/<id>]] · #/phieu-dong-y · #/quan-tri[/nhat-ki|/sao-luu] · #/mo-may
   Mỗi màn hình một việc. Máy chủ kiểm tra lại mọi quyền; ở đây chỉ vẽ.
   ========================================================================== */
(function () {
  'use strict';
  const M = window.MayChu, A = window.Auth, G = window.GopDuLieu;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ngay = (t) => { if (!t) return ''; const d = new Date(t); return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); };
  const gio = (t) => { const d = new Date(t); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0') + ' ngày ' + ngay(t); };
  const iso = (t) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  let H = null, luot = 0, the = null, buoc = null, lamMoi = null;
  const go = (h) => { if (window.location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange')); else window.location.hash = h; };
  const noi = (t) => H.toast(t);

  /* ---------- Mảnh dùng chung ---------- */
  const trang = (ten, trong, o) => { o = o || {}; H.app.innerHTML = H.nav(null) + '<main id="main" class="gd-page gd-page--mid mc' + (o.lop ? ' ' + o.lop : '') + '">' + (o.ve ? '<p class="gd-back mc-an"><a href="' + o.ve[0] + '">' + window.Gd.ic('next') + esc(o.ve[1]) + '</a></p>' : '') + '<header class="gd-ph"><h1>' + ten + '</h1></header>' + trong + '</main>'; if (!o.giu) window.scrollTo(0, 0); };
  const o = (ten, nhan, thuoc, goi) => '<label class="mc-o"><span>' + nhan + '</span><input name="' + ten + '" ' + thuoc + '>' + (goi ? '<small>' + goi + '</small>' : '') + '</label>';
  const mk = (ten, nhan, ac, goi) => '<div class="mc-o"><label for="mc-' + ten + '">' + nhan + '</label><span class="mc-mk"><input id="mc-' + ten + '" name="' + ten + '" type="password" maxlength="64" autocomplete="' + ac + '" autocapitalize="off" spellcheck="false" required><button type="button" data-mc-mat aria-pressed="false">Hiện</button></span>' + (goi ? '<small>' + goi + '</small>' : '') + '</div>';
  const tick = (ten, nhan) => '<label class="mc-ck"><input type="checkbox" name="' + ten + '"><span>' + nhan + '</span></label>';
  const nut = (t, cls, thuoc) => '<button ' + (thuoc || 'type="submit"') + ' class="gd-btn ' + (cls === undefined ? 'gd-btn--sea' : cls) + '">' + t + '</button>';
  const form = (ten, trong) => '<form class="mc-f" data-mc-f="' + ten + '" novalidate>' + trong + '<p class="mc-loi" role="alert"></p></form>';
  const hang = (t, s, a) => '<li class="gd-row"><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>' + (a || '') + '</li>';
  const di = (t, s, h) => '<li><a class="gd-row" href="' + h + '"><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>' + window.Gd.ic('next') + '</a></li>';
  const sec = (t, trong) => '<section class="gd-sec"><h2>' + t + '</h2>' + trong + '</section>';
  const ul = (x) => '<ul class="gd-list">' + x + '</ul>';
  const nhan = (t, k) => '<em class="mc-n mc-n--' + k + '">' + t + '</em>';
  const doi = () => trang('Đang mở…', '<p>Em chờ một chút nhé.</p>');
  function khongMay() {
    trang('Tài khoản', '<div class="gd-empty"><p><b>Địa chỉ này là bản học không cần tài khoản.</b> Em học và làm thí nghiệm bình thường, kết quả nằm trên máy này.</p><p>' + (M.diaChi ? 'Bản có tài khoản ở: <a href="' + esc(M.diaChi) + '">' + esc(M.diaChi) + '</a>' : 'Khi nhà trường mở bản có tài khoản, thầy cô sẽ gửi địa chỉ cho em.') + '</p></div>' + sec('Kết quả trên máy này', ul(di('Chuyển kết quả sang nơi khác', 'Lấy tệp ở máy này, nạp ở máy kia', '#/chuyen-ket-qua'))));
  }
  function loi(r) { if (r.status === 401 || r.ma === 'chua-xong') { go('#/dang-nhap'); return; } trang('Chưa mở được', '<p class="gd-empty">' + esc(r.error) + '</p><p class="mc-act">' + nut('Thử lại', '', 'type="button" data-mc-lai') + '</p>'); }

  /* ---------- Đăng nhập từng bước ---------- */
  function dangNhap() {
    const b = buoc;
    if (!b) return trang('Đăng nhập', window.Gd.trongApp() + form('vao', o('ma', 'Mã đăng nhập', 'autocomplete="username" autocapitalize="characters" spellcheck="false" maxlength="40" required', 'Ghi trên thẻ thầy cô phát, ví dụ 9A2-07.') + mk('matKhau', 'Mật khẩu', 'current-password') + tick('chung', '<b>Máy dùng chung</b> (phòng máy, máy của bạn). Tự đăng xuất sau 30 phút không dùng.') + nut('Đăng nhập')) +
      '<p class="mc-ghi">Quên mật khẩu? Nhờ thầy cô đặt lại và phát thẻ mới. Không có tài khoản, em vẫn <a href="#/">học bình thường</a>.</p>', { lop: 'mc-hep' });
    if (b.buoc === 'doi') return trang('Đặt mật khẩu mới', '<p>Mật khẩu trên thẻ chỉ dùng một lần. Đặt mật khẩu của riêng mình rồi cất thẻ đi.</p>' + form('doi', '<input type="hidden" name="u" autocomplete="username" value="' + esc(b.nguoi.ma) + '">' + mk('moi', 'Mật khẩu mới', 'new-password', 'Từ 8 kí tự, có cả chữ và số.') + mk('lai', 'Gõ lại mật khẩu mới', 'new-password') + nut('Lưu mật khẩu')), { lop: 'mc-hep' });
    if (b.buoc === 'cho2') return trang('Nhập mã 6 số', '<p>Mở ứng dụng tạo mã trên điện thoại, xem mã của EduVerse.</p>' + form('otp', o('ma', 'Mã 6 số', 'inputmode="numeric" autocomplete="one-time-code" maxlength="12" required', 'Mất điện thoại thì nhập một mã dự phòng.') + nut('Tiếp tục')), { lop: 'mc-hep' });
    if (b.buoc === 'bat2') {
      if (!b.khoa) { doi(); M.api('POST', '/2fa/start', {}).then((r) => { if (!r.ok) return loi(r); b.khoa = r; dangNhap(); }); return undefined; }
      return trang('Bật mã 6 số', '<p>Tài khoản thầy cô xem được cả lớp nên cần thêm một lớp khoá. Làm một lần, khoảng 2 phút.</p><ol class="mc-buoc"><li><b>Cài một ứng dụng tạo mã</b> trên điện thoại, ví dụ Google Authenticator hoặc Microsoft Authenticator.</li><li><b>Thêm EduVerse vào ứng dụng.</b> Đang dùng máy tính: quét hình dưới. Đang dùng điện thoại: bấm nút.' + qr(b.khoa.duongDan) + '<a class="gd-btn" href="' + esc(b.khoa.duongDan) + '">Mở ứng dụng tạo mã</a><details class="mc-tay"><summary>Nhập tay</summary><p>Loại: theo thời gian. Khoá:</p><input readonly aria-label="Khoá nhập tay" value="' + esc(b.khoa.khoa.replace(/(.{4})/g, '$1 ').trim()) + '"></details></li><li><b>Gõ 6 số đang hiện</b> trong ứng dụng.' + form('bat2', o('ma', 'Mã 6 số', 'inputmode="numeric" autocomplete="one-time-code" maxlength="7" required') + nut('Xác nhận')) + '</li></ol>');
    }
    if (b.buoc === 'du-phong') return trang('Cất mã dự phòng', '<p>Nếu mất điện thoại, mỗi mã dưới đây vào được <b>một lần</b>. In ra hoặc chép vào sổ, đừng chụp gửi cho ai.</p><ul class="mc-dp">' + b.ma.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul><p class="mc-act mc-an">' + nut('In ra giấy', '', 'type="button" data-mc-in') + nut('Đã cất, vào app', 'gd-btn--sea', 'type="button" data-mc-vao') + '</p>');
    return undefined;
  }
  function qr(s) { const q = window.qrcode(0, 'M'); q.addData(s); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z'; return '<svg class="mc-qr" viewBox="0 0 ' + (n + 8) + ' ' + (n + 8) + '" role="img" aria-label="Mã QR để thêm EduVerse vào ứng dụng tạo mã"><path fill="#fff" d="M0 0h' + (n + 8) + 'v' + (n + 8) + 'H0z"/><path fill="#000" d="' + d + '"/></svg>'; }
  function tiep(r, chung) {
    const c = chung === undefined ? !!(buoc && buoc.chung) : chung;
    if (r.maDuPhong) { buoc = { buoc: 'du-phong', ma: r.maDuPhong, nguoi: r.nguoi, chung: c }; dangNhap(); return; }
    if (r.buoc !== 'du') { buoc = { buoc: r.buoc, nguoi: r.nguoi, chung: c }; dangNhap(); return; }
    xong(r.nguoi, c);
  }
  function xong(n, chung) { M.vao(n, chung); buoc = null; window.location.hash = n.vai === 'qt' ? '#/quan-tri' : n.vai === 'gv' ? '#/hom-nay' : '#/'; window.location.reload(); }

  /* ---------- Tài khoản của tôi ---------- */
  const TEN = { 'sgk.prog': 'Điểm, ngày học và kết quả từng bài', 'sgk.srs': 'Lịch ôn từ vựng', 'sgk.words': 'Từ em đánh dấu sao', 'sgk.mywords': 'Từ em tự thêm', 'sgk.talk': 'Câu giao tiếp em đã thuộc', 'sgk.act': 'Số lượt học mỗi ngày', 'sgk.badges': 'Huy hiệu', 'sgk.coins': 'Xu', 'sgk.quests': 'Nhiệm vụ ngày', 'sgk.wquests': 'Nhiệm vụ tuần', 'sgk.grade': 'Lớp em chọn', 'sgk.enfirst': 'Lựa chọn tiếng Anh trước' };
  async function toi() {
    const u = M.em(), hs = u.role === 'student', l = ++luot; doi();
    const r = await M.api('GET', '/sessions'), d = hs ? await M.api('GET', '/my-data') : null; if (l !== luot) return;
    if (!r.ok && r.status) return loi(r);
    const may = r.ok ? ul(r.may.map((x) => hang(esc(x.may) + (x.day ? ' (máy này)' : ''), 'Dùng gần nhất ' + gio(x.luc), x.day ? '' : nut('Đăng xuất', '', 'type="button" data-mc-ngat="' + esc(x.ma) + '"'))).join('')) : '<p class="gd-empty">Đang mất mạng.</p>';
    const y = d && d.ok && d.yeuCauXoa;
    trang(esc(u.name), (hs ? '<p class="mc-tt"><span data-mc-tt="' + M.trangThai() + '">' + esc(M.loi()) + '</span>' + nut('Lưu ngay', '', 'type="button" data-mc-luu') + '</p>' : '') +
      (d && d.ok ? sec('Dữ liệu của em', '<p>Máy chủ chỉ biết em là <b>' + esc(d.taiKhoan.ma.toUpperCase()) + '</b>, không có tên, ngày sinh hay ảnh. Chỉ em và thầy cô dạy lớp được xem. Giữ đến ' + ngay(d.taiKhoan.giuDen) + '.</p>' + ul((d.tienDo.length ? d.tienDo.map((x) => hang(TEN[x.key] || x.key, 'Lưu lúc ' + gio(x.at))).join('') : hang('Chưa có kết quả nào trên máy chủ')) + hang('Phiếu đồng ý của phụ huynh', d.dongY.length ? 'Thầy cô ghi nhận ngày ' + ngay(d.dongY[d.dongY.length - 1].at) : '')) +
        '<p class="mc-act">' + nut('Tải dữ liệu về', '', 'type="button" data-mc-tai') + (y ? '' : nut('Yêu cầu xoá dữ liệu', '', 'type="button" data-mc-xinxoa')) + '</p>' + (y ? '<p class="gd-empty">Em đã yêu cầu xoá ngày ' + ngay(y) + '. Thầy cô sẽ xoá chậm nhất ngày ' + ngay(y + 20 * 864e5) + '. <button type="button" class="mc-lk" data-mc-huyxoa>Không xoá nữa</button></p>' : '')) : '') +
      sec('Máy đang đăng nhập', may) + sec('Đổi mật khẩu', form('doi-mk', '<input type="hidden" autocomplete="username" value="' + esc(u.username) + '">' + mk('cu', 'Mật khẩu hiện tại', 'current-password') + mk('moi', 'Mật khẩu mới', 'new-password', 'Từ 8 kí tự, có cả chữ và số. Các máy khác sẽ bị đăng xuất.') + nut('Đổi mật khẩu', ''))) +
      (hs ? sec('Kết quả ở nơi khác', ul(di('Nhận hoặc chuyển kết quả', 'Mang kết quả học từ bản cũ hoặc máy khác vào đây', '#/chuyen-ket-qua'))) : '') + '<p class="mc-act">' + nut('Đăng xuất', '', 'type="button" data-mc-ra') + '</p>');
    if (d && d.ok) H.dl = d; return undefined;
  }

  /* ---------- Chuyển kết quả giữa hai địa chỉ hoặc hai máy (không qua máy chủ) ---------- */
  const b64 = (s) => window.btoa(unescape(encodeURIComponent(s))), ub64 = (s) => decodeURIComponent(escape(window.atob(s)));
  const tep = (ten, nd) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([nd], { type: 'text/plain;charset=utf-8' })); a.download = ten; document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const khach = () => { const d = {}; if (M.em()) for (const k of G.KHOA) { const v = A.guestGet(k); if (v) d[k] = v; } return d; };
  function chuyen() {
    const coKhach = Object.keys(khach()).indexOf('sgk.prog') >= 0;
    trang('Chuyển kết quả học', '<p>Kết quả được gộp vào, không làm mất phần đang có. Tệp không chứa mật khẩu hay tên.</p>' + (coKhach ? sec('Kết quả học trước khi đăng nhập', '<p>Máy này có kết quả của người học không đăng nhập. Chỉ bấm nếu đó là của em.</p><p class="mc-act">' + nut('Đưa vào tài khoản của em', 'gd-btn--sea', 'type="button" data-mc-khach') + '</p>') : '') +
      sec('1. Ở máy có kết quả', '<p class="mc-act">' + nut('Tải tệp kết quả', '', 'type="button" data-mc-xuat') + '</p>') + sec('2. Ở máy muốn nhận', '<label class="gd-btn mc-tep">Chọn tệp kết quả<input type="file" accept=".txt,text/plain" data-mc-nhap></label><p class="mc-loi" role="alert"></p>'), { ve: ['#/toi', 'Tôi'] });
  }
  function nap(d) {
    let n = 0; G.KHOA.forEach((k) => { if (typeof d[k] !== 'string' || d[k].length > 200000) return; try { JSON.parse(d[k]); } catch (e) { return; } const cu = window.localStorage.getItem(k), m = G.gop(k, null, G.sach(k, cu), G.sach(k, d[k])); if (m != null) { window.localStorage.setItem(k, G.tra(k, m, cu)); n++; } });
    window.dispatchEvent(new CustomEvent('eduverse-dong-bo')); return n;
  }

  /* ---------- Giáo viên: lớp ---------- */
  const cuoiNam = () => { const d = new Date(); return new Date(d.getFullYear() + (d.getMonth() >= 7 ? 1 : 0), 7, 31).getTime(); };
  async function lop(p) {
    const l = ++luot; doi();
    if (!p[1]) {
      const r = await M.api('GET', '/classes'); if (l !== luot) return undefined; if (!r.ok) return loi(r);
      return trang('Lớp của tôi', (r.lop.length ? ul(r.lop.map((c) => di('Lớp ' + esc(c.ma), c.n + ' học sinh, ' + c.dongY + ' phiếu đồng ý' + (c.yeuCau ? '. <strong>' + c.yeuCau + ' yêu cầu xoá</strong>' : '') + (c.giu < Date.now() ? '. <strong>Đã hết hạn lưu</strong>' : ''), '#/lop/' + c.id)).join('')) : '<p class="gd-empty">Thầy cô chưa có lớp nào. Tạo lớp đầu tiên ở dưới.</p>') +
        sec('Tạo lớp', form('tao-lop', o('ma', 'Mã lớp', 'maxlength="6" autocapitalize="characters" autocomplete="off" required', 'Khối rồi tên lớp, viết liền, ví dụ 9A2.') + o('giu', 'Giữ dữ liệu đến ngày', 'type="date" required value="' + iso(cuoiNam()) + '"', 'Hết ngày này máy chủ ngừng nhận kết quả và nhắc thầy cô xoá lớp. Hỏi nhà trường nếu chưa rõ.') + nut('Tạo lớp'))) +
        sec('Giấy tờ', ul(di('Phiếu đồng ý của phụ huynh', 'Bản mẫu để nhà trường điền, duyệt rồi in', '#/phieu-dong-y'))));
    }
    const r = await M.api('GET', '/class?id=' + encodeURIComponent(p[1])); if (l !== luot) return undefined; if (!r.ok) return loi(r);
    H.lop = r; const c = r.lop, goc = '#/lop/' + c.id, ve = [goc, 'Lớp ' + c.ma];
    if (p[2] === 'dong-y') { const a = r.em.filter((x) => !x.dongY); return trang('Ghi nhận phiếu đồng ý', a.length ? '<p>Đánh dấu những em <b>đã nộp phiếu có chữ kí của phụ huynh</b>. Em chưa có phiếu thì chưa đăng nhập được, nhưng vẫn học bình thường.</p>' + form('dong-y', '<fieldset class="mc-luoi"><legend class="sr-only">Mã học sinh</legend>' + a.map((x) => '<label><input type="checkbox" name="em" value="' + x.id + '"><span>' + esc(x.ma) + '</span></label>').join('') + '</fieldset>' + tick('nhan', 'Tôi đang giữ phiếu giấy của các em đã đánh dấu.') + nut('Ghi nhận')) : '<p class="gd-empty">Cả lớp đã có phiếu đồng ý.</p>', { ve: ve }); }
    if (p[2] === 'the') return trangThe(c, r.em, ve);
    if (p[2] === 'em') { const x = r.em.find((y) => String(y.id) === p[3]); if (!x) return loi({ error: 'Không có mã học sinh này.' });
      return trang(esc(x.ma), ul(hang('Thẻ đăng nhập', { 'chua-dung': 'Chưa dùng', 'het-han': 'Thẻ đã hết hạn', 'da-dung': 'Đã đăng nhập và đổi mật khẩu' }[x.the] + (x.vao ? ', vào gần nhất ' + gio(x.vao) : ''), nut('Làm thẻ mới', '', 'type="button" data-mc-lamthe="' + x.id + '"')) +
        hang('Phiếu đồng ý', x.dongY ? 'Đã ghi nhận ngày ' + ngay(x.lucDongY) : 'Chưa có', x.dongY ? nut('Rút đồng ý', '', 'type="button" data-mc-rut="' + x.id + '"') : '<a class="gd-btn" href="' + goc + '/dong-y">Ghi nhận</a>') + (x.yeuCau ? hang('Có yêu cầu xoá dữ liệu', 'Gửi ngày ' + ngay(x.yeuCau) + ', cần xong trước ' + ngay(x.yeuCau + 20 * 864e5)) : '')) +
        sec('Xoá tài khoản', '<p>Xoá mã này cùng mọi kết quả học trên máy chủ. Không lấy lại được.</p><p class="mc-act">' + nut('Xoá ' + esc(x.ma), 'mc-do', 'type="button" data-mc-xoaem="' + x.id + '"') + '</p>'), { ve: ve }); }
    const cho = r.em.filter((x) => x.yeuCau), chua = r.em.filter((x) => !x.dongY).length;
    return trang('Lớp ' + esc(c.ma), (cho.length ? '<p class="gd-empty"><b>Yêu cầu xoá dữ liệu:</b> ' + cho.map((x) => '<a href="' + goc + '/em/' + x.id + '">' + esc(x.ma) + '</a>').join(', ') + '</p>' : '') + (c.giu < Date.now() ? '<p class="gd-empty"><b>Lớp đã hết hạn lưu.</b> Máy chủ đã ngừng nhận kết quả. Thầy cô gia hạn hoặc xoá lớp ở cuối trang.</p>' : '') +
      ul((r.em.length ? di('Giao bài cho lớp', 'Chọn bài, chọn việc, đặt hạn', '#/giao-bai/' + c.id) : '') + di(r.em.length ? 'Thêm mã, làm thẻ đăng nhập' : 'Tạo mã cho học sinh', r.em.length ? r.em.filter((x) => x.the === 'chua-dung').length + ' thẻ chưa dùng' : 'Bước 1: tạo mã và in thẻ', goc + '/the') + (r.em.length ? di('Ghi nhận phiếu đồng ý', chua ? 'Còn ' + chua + ' em chưa có phiếu' : 'Cả lớp đã có phiếu', goc + '/dong-y') : '')) +
      (r.em.length ? sec('Học sinh', '<ul class="gd-list mc-ds">' + r.em.map((x) => '<li><a class="gd-row" href="' + goc + '/em/' + x.id + '"><span><b>' + esc(x.ma) + '</b><small>' + (x.vao ? 'Vào gần nhất ' + ngay(x.vao) : 'Chưa vào lần nào') + '</small></span>' + (x.yeuCau ? nhan('Yêu cầu xoá', 'do') : x.dongY ? nhan('Có phiếu', 'xanh') : nhan('Chưa có phiếu', 'vang')) + '</a></li>').join('') + '</ul>') : '') +
      sec('Hạn lưu và xoá lớp', form('giu', o('giu', 'Giữ dữ liệu đến ngày', 'type="date" required value="' + iso(c.giu) + '"') + nut('Lưu ngày', '')) + '<details class="mc-tay"><summary>Xoá cả lớp</summary>' + form('xoa-lop', '<p>Xoá ' + r.em.length + ' tài khoản cùng mọi kết quả trên máy chủ. Không lấy lại được.</p>' + o('goLai', 'Gõ lại mã lớp ' + esc(c.ma) + ' để xác nhận', 'autocomplete="off" maxlength="6" required') + nut('Xoá lớp', 'mc-do')) + '</details>'), { ve: ['#/lop', 'Lớp của tôi'] });
  }
  /* Mật khẩu trên thẻ chỉ có trong bộ nhớ của trang này, rời trang là mất; máy chủ cũng không xem lại được. */
  const veThe = (ds, k) => '<p class="mc-an"><b>In ngay bây giờ.</b> Rời trang này thì không xem lại được mật khẩu, chỉ có thể làm thẻ mới.</p><p class="mc-act mc-an">' + nut('In thẻ', 'gd-btn--sea', 'type="button" data-mc-in') + '</p><ul class="mc-the">' + ds.map((x) => '<li><small>EduVerse' + (k || '') + '</small><p>Mã: <b>' + esc(x.ma) + '</b></p><p>Mật khẩu: <b>' + esc(x.matKhau.slice(0, 4) + ' ' + x.matKhau.slice(4)) + '</b></p><small>' + esc(window.location.host) + '. Dùng một lần, trong 30 ngày. Vào rồi đặt mật khẩu riêng.</small></li>').join('') + '</ul>';
  function trangThe(c, em, ve) {
    if (the && the.lop === c.id) return trang('Thẻ đăng nhập lớp ' + esc(c.ma), veThe(the.ds), { ve: ve });
    const cu = em.filter((x) => x.the !== 'da-dung');
    return trang(em.length ? 'Mã và thẻ đăng nhập' : 'Tạo mã cho học sinh', '<p>App tự đặt mã theo số thứ tự, bắt đầu từ ' + esc(c.ma) + '-' + String(em.length ? Number(em[em.length - 1].ma.split('-')[1]) + 1 : 1).padStart(2, '0') + '. Thầy cô ghi em nào giữ mã nào vào <b>sổ của trường</b>, không nhập tên học sinh vào app.</p>' + form('tao-ma', o('n', 'Số mã cần tạo', 'type="number" inputmode="numeric" min="1" max="60" required' + (em.length ? ' value="1"' : '')) + nut('Tạo mã và thẻ')) +
      (cu.length ? sec('Thẻ thất lạc', '<p>' + cu.length + ' em chưa dùng thẻ. Làm lại thẻ thì thẻ cũ hết tác dụng.</p><p class="mc-act">' + nut('Làm lại ' + cu.length + ' thẻ', '', 'type="button" data-mc-lamthe="' + cu.map((x) => x.id).join() + '"') + '</p>') : ''), { ve: ve });
  }
  const trong = (n) => '<i class="mc-trong" style="min-width:' + n + 'em"></i>';
  function phieu() {
    trang('Phiếu đồng ý của phụ huynh', '<p class="mc-an gd-empty"><b>Bản nháp, chờ nhà trường duyệt.</b> Chỗ chấm để nhà trường điền. Phiếu giấy do nhà trường giữ, không chụp hay nhập vào app.</p><p class="mc-act mc-an">' + nut('In phiếu', 'gd-btn--sea', 'type="button" data-mc-in') + '</p>' +
      '<article class="mc-phieu"><p>Trường: ' + trong(18) + '</p><h2>Phiếu đồng ý cho con dùng tài khoản EduVerse</h2><p>EduVerse là ứng dụng học Toán, Khoa học tự nhiên, Tin học song ngữ, dùng kèm sách giáo khoa. Có tài khoản, con học tiếp được trên máy khác. Khi nhà trường bật phần giao bài, thầy cô theo dõi được bài đã giao.</p>' +
      '<h3>Ứng dụng lưu</h3><p>Mã học sinh (ví dụ 9A2-07), kết quả học và làm bài, nhóm học tập thầy cô xếp để giao bài phù hợp, nhận xét và lời nhắc của thầy cô, lí do con chọn khi xin thêm giờ hoặc báo chưa hiểu bài, thời điểm đăng nhập, loại máy đang dùng.</p><h3>Ứng dụng không lưu</h3><p>Họ tên, ngày sinh, số điện thoại, email, ảnh, giọng nói, vị trí. Không quảng cáo, không bán hay gửi dữ liệu của con cho bên khác để quảng cáo, không gửi cho công cụ AI.</p>' +
      '<h3>Ai được xem</h3><p>Con và thầy cô dạy lớp. Người quản trị tài khoản không xem được kết quả học.</p><h3>Lưu ở đâu, bao lâu</h3><p>Trên máy chủ thuê của Cloudflare, có thể đặt ngoài Việt Nam. Nhà trường xoá dữ liệu lớp vào ngày ' + trong(8) + '. Bản sao lưu được mã hoá và huỷ sau ' + trong(5) + '.</p>' +
      '<h3>Quyền của gia đình</h3><p>Xem, tải về, yêu cầu sửa hoặc xoá, rút lại đồng ý bất cứ lúc nào. Rút lại thì dữ liệu học trên máy chủ bị xoá, con vẫn dùng app không cần tài khoản và không ảnh hưởng điểm số. Liên hệ: ' + trong(16) + '</p>' +
      '<h3>Ý kiến của gia đình</h3><p class="mc-chon"><span>☐ Đồng ý</span><span>☐ Không đồng ý</span></p><p>Học sinh: ' + trong(14) + ' Lớp: ' + trong(4) + '</p><div class="mc-ki"><p>Phụ huynh<br><small>(kí, ghi họ tên)</small></p><p>Học sinh<br><small>(kí, ghi họ tên)</small></p></div><p>Ngày ' + trong(3) + ' tháng ' + trong(3) + ' năm ' + trong(4) + '</p><p><small>Phiên bản phiếu 2.8</small></p></article>', { ve: ['#/lop', 'Lớp của tôi'] });
  }

  /* ---------- Quản trị ---------- */
  const VIEC = { 'bat-hai-lop': 'bật mã 6 số', 'tao-lop': 'tạo lớp', 'xem-lop': 'xem danh sách lớp', 'tao-ma': 'tạo mã học sinh', 'dat-lai-mat-khau': 'làm thẻ mới', 'ghi-dong-y': 'ghi nhận phiếu đồng ý', 'rut-dong-y': 'rút đồng ý, xoá kết quả', 'xoa-tai-khoan': 'xoá học sinh', 'xoa-lop': 'xoá lớp', 'doi-han-giu': 'đổi hạn lưu', 'yeu-cau-xoa': 'yêu cầu xoá dữ liệu', 'tao-giao-vien': 'tạo giáo viên', 'dat-lai-giao-vien': 'đặt lại giáo viên', 'khoa-giao-vien': 'khoá giáo viên', 'mo-giao-vien': 'mở lại giáo viên', 'chuyen-lop': 'giao lớp cho giáo viên', 'sao-luu': 'tải bản sao lưu', 'giao-duyet': 'giao việc duyệt câu hỏi', 'thoi-duyet': 'thôi giao việc duyệt', 'duyet-cau': 'duyệt câu hỏi', 'tra-cau': 'trả lại câu hỏi', 'giao-bai': 'giao bài', 'luu-nhap-bai': 'lưu nháp bài giao', 'sua-han': 'sửa hạn nộp', 'gia-han': 'gia hạn cho học sinh', 'nhan-xet': 'ghi nhận xét', 'xoa-bai': 'xoá bài đã giao', 'xuat-ket-qua': 'xuất kết quả', 'xem-tien-do': 'xem tiến độ lớp', 'nhac-bai': 'nhắc bài', 'xem-nang-luc': 'xem năng lực lớp', 'sua-nguong': 'sửa ngưỡng năng lực' };
  async function quanTri(p) {
    const l = ++luot; doi();
    if (p[1] === 'nhat-ki') { const r = await M.api('GET', '/admin/audit'); if (l !== luot) return undefined; if (!r.ok) return loi(r); return trang('Nhật kí', '<p>200 việc gần nhất. Nhật kí không ghi nội dung bài làm.</p>' + ul(r.viec.map((x) => hang(esc(x.ai) + ': ' + esc(VIEC[x.viec] || x.viec) + (x.ghi ? ' (' + esc(x.ghi) + ')' : ''), gio(x.luc) + (x.lop ? ', lớp ' + esc(x.lop) : '') + (x.voi ? ', ' + esc(x.voi) : ''))).join('')), { ve: ['#/quan-tri', 'Quản trị'] }); }
    if (p[1] === 'the' && !the) { go('#/quan-tri'); return undefined; }
    if (p[1] === 'the') return trang('Thẻ giáo viên', veThe(the.ds, ', giáo viên'), { ve: ['#/quan-tri', 'Quản trị'] });
    const r = await M.api('GET', '/admin'); if (l !== luot) return undefined; if (!r.ok) return loi(r);
    const lau = r.saoLuu ? Math.floor((Date.now() - r.saoLuu) / 864e5) : null;
    return trang('Quản trị', sec('Giáo viên', (r.gv.length ? ul(r.gv.map((x) => '<li class="gd-row"><span><b>' + esc(x.goi) + '</b><small>' + esc(x.ma) + (x.khoa ? ', đang khoá' : x.vao ? ', vào gần nhất ' + ngay(x.vao) : ', chưa vào lần nào') + (x.duyet ? ', được duyệt câu hỏi KHTN' : '') + '</small></span><span class="mc-act">' + nut('Đặt lại', '', 'type="button" data-mc-gvlai="' + x.id + '"') + nut(x.duyet ? 'Thôi duyệt' : 'Giao duyệt KHTN', '', 'type="button" data-mc-gvduyet="' + x.id + '" data-giao="' + (x.duyet ? 0 : 1) + '"') + nut(x.khoa ? 'Mở lại' : 'Khoá', '', 'type="button" data-mc-gvkhoa="' + x.id + '" data-khoa="' + (x.khoa ? 0 : 1) + '"') + '</span></li>').join('')) : '<p class="gd-empty">Chưa có giáo viên nào.</p>') +
      form('tao-gv', '<h3>Thêm giáo viên</h3>' + o('goi', 'Cách gọi', 'maxlength="30" autocomplete="off" required', 'Ví dụ Cô Mai.') + o('ma', 'Mã đăng nhập', 'maxlength="19" autocapitalize="off" spellcheck="false" autocomplete="off" value="gv-" required', 'Bắt đầu bằng gv-, viết liền không dấu.') + nut('Tạo tài khoản'))) +
      (r.lop.length ? sec('Lớp', ul(r.lop.map((c) => '<li class="gd-row"><span><b>Lớp ' + esc(c.ma) + '</b><small>' + c.n + ' học sinh, giữ đến ' + ngay(c.giu) + (c.yeuCau ? ', ' + c.yeuCau + ' yêu cầu xoá' : '') + '</small></span><label class="mc-gv"><span class="sr-only">Giáo viên lớp ' + esc(c.ma) + '</span><select data-mc-lopgv="' + c.id + '">' + r.gv.map((g) => '<option value="' + g.id + '"' + (g.id === c.gv ? ' selected' : '') + (g.khoa ? ' disabled' : '') + '>' + esc(g.goi) + '</option>').join('') + '</select></label></li>').join(''))) : '') +
      sec('An toàn dữ liệu', ul(hang('Sao lưu', lau === null ? 'Chưa sao lưu lần nào' : lau === 0 ? 'Đã sao lưu hôm nay' : 'Lần gần nhất ' + lau + ' ngày trước' + (lau > 7 ? '. Nên sao lưu hằng tuần' : ''), nut('Tải bản sao lưu', '', 'type="button" data-mc-saoluu')) + di('Nhật kí', 'Ai đã xem, sửa, xoá', '#/quan-tri/nhat-ki')))) || (p[1] === 'sao-luu' && denSaoLuu());
  }
  function denSaoLuu() { const b = document.querySelector('[data-mc-saoluu]'); if (b) { b.scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true }); } }
  function moMay() {
    const t = M.thongTin(); if (!t) return loi({ error: 'Chưa nối được máy chủ.' });
    if (the && the.lop === 'qt') return trang('Tài khoản quản trị', '<p>Ghi lại ngay, chỉ hiện một lần. Sau đó bấm Đăng nhập.</p>' + ul(hang('Mã', esc(the.ds[0].ma)) + hang('Mật khẩu dùng một lần', esc(the.ds[0].matKhau))) + '<p class="mc-act"><a class="gd-btn gd-btn--sea" href="#/dang-nhap">Đăng nhập</a></p>', { lop: 'mc-hep' });
    if (t.daMo) return trang('Máy chủ đã mở', '<p class="gd-empty">Đã có tài khoản quản trị. <a href="#/dang-nhap">Đăng nhập</a></p>');
    if (!t.duKhoa) return trang('Còn thiếu khoá bí mật', '<p class="gd-empty">Vào Cloudflare đặt PEPPER và BACKUP_KEY (mỗi khoá từ 32 kí tự, khác nhau) và SETUP_CODE (từ 12 kí tự), triển khai lại rồi mở lại trang này.</p>');
    return trang('Mở máy chủ lần đầu', form('mo-may', mk('ma', 'Mã mở máy', 'off', 'Là SETUP_CODE đã đặt ở Cloudflare.') + o('ten', 'Mã quản trị', 'value="qt-" maxlength="19" autocapitalize="off" spellcheck="false" autocomplete="off" required', 'Ví dụ qt-truong.') + nut('Tạo tài khoản quản trị')) + '<details class="mc-tay"><summary>Khôi phục từ bản sao lưu</summary>' + form('khoi-phuc', mk('ma2', 'Mã mở máy', 'off') + '<label class="gd-btn mc-tep">Chọn tệp sao lưu<input type="file" name="tep" accept=".evbk"></label>' + nut('Khôi phục')) + '</details>', { lop: 'mc-hep' });
  }

  /* ---------- Xử lí bấm và gửi ---------- */
  const lopId = () => H.lop.lop.id;
  const FORM = {
    vao: async (f) => { const r = await M.api('POST', '/login', { ma: f.ma.value.trim(), matKhau: f.matKhau.value, chung: f.chung.checked }); if (!r.ok) { f.matKhau.value = ''; return r.error; } tiep(r, f.chung.checked); return ''; },
    doi: async (f) => { if (f.moi.value !== f.lai.value) return 'Hai lần gõ chưa giống nhau.'; const r = await M.api('POST', '/password', { moi: f.moi.value }); if (!r.ok) return r.error; tiep(r); return ''; },
    otp: async (f) => { const r = await M.api('POST', '/otp', { ma: f.ma.value }); if (!r.ok) return r.error; tiep(r); return ''; },
    bat2: async (f) => { const r = await M.api('POST', '/2fa/confirm', { ma: f.ma.value }); if (!r.ok) return r.error; tiep(r); return ''; },
    'doi-mk': async (f) => { const r = await M.api('POST', '/password', { cu: f.cu.value, moi: f.moi.value }); if (!r.ok) return r.error; noi('Đã đổi mật khẩu.'); toi(); return ''; },
    'tao-lop': async (f) => { const r = await M.api('POST', '/classes', { ma: f.ma.value, giu: Date.parse(f.giu.value + 'T23:59:00') }); if (!r.ok) return r.error; go('#/lop/' + r.id); return ''; },
    giu: async (f) => { const r = await M.api('POST', '/class/keep', { lop: lopId(), giu: Date.parse(f.giu.value + 'T23:59:00') }); if (!r.ok) return r.error; noi('Đã lưu ngày.'); lamMoi(); return ''; },
    'tao-ma': async (f) => { const r = await M.api('POST', '/class/students', { lop: lopId(), n: Number(f.n.value) }); if (!r.ok) return r.error; the = { lop: lopId(), ds: r.the }; lamMoi(); return ''; },
    'dong-y': async (f) => { const em = Array.from(f.elements.em.length === undefined ? [f.elements.em] : f.elements.em).filter((x) => x.checked).map((x) => Number(x.value)); if (!em.length) return 'Chưa đánh dấu em nào.'; if (!f.nhan.checked) return 'Hãy xác nhận thầy cô đang giữ phiếu giấy.'; const r = await M.api('POST', '/class/consent', { lop: lopId(), em: em, trangThai: 'dong-y', phieu: H.lop.phieu, daNhanPhieu: true }); if (!r.ok) return r.error; noi('Đã ghi nhận ' + em.length + ' phiếu.'); go('#/lop/' + lopId()); return ''; },
    'xoa-lop': async (f) => { const r = await M.api('POST', '/class/delete', { lop: lopId(), goLai: f.goLai.value }); if (!r.ok) return r.error; noi('Đã xoá lớp.'); go('#/lop'); return ''; },
    'tao-gv': async (f) => { const r = await M.api('POST', '/admin/teacher', { ma: f.ma.value, goi: f.goi.value }); if (!r.ok) return r.error; the = { lop: 'gv', ds: r.the }; go('#/quan-tri/the'); return ''; },
    'mo-may': async (f) => { const r = await M.api('POST', '/setup', { ma: f.ma.value, ten: f.ten.value.trim() }); if (!r.ok) return r.error; the = { lop: 'qt', ds: [r] }; M.thongTin().daMo = true; moMay(); return ''; },
    'khoi-phuc': async (f) => {
      const t = f.tep.files[0]; if (!t) return 'Chưa chọn tệp.'; let d; try { d = JSON.parse(await t.text()); } catch (e) { return 'Đây không phải tệp sao lưu EduVerse.'; } if (d.loai !== 'eduverse-sao-luu' || !Array.isArray(d.goi)) return 'Đây không phải tệp sao lưu EduVerse.';
      for (let i = 0; i < d.goi.length; i++) { const r = await M.api('POST', '/restore', { ma: f.ma2.value, id: d.id, i: i, goi: d.goi[i] }); if (!r.ok) return r.error; f.querySelector('.mc-loi').textContent = 'Đang khôi phục ' + (i + 1) + '/' + d.goi.length; if (i === d.goi.length - 1 && !r.xong) return 'Tệp bị thiếu phần cuối, chưa khôi phục đủ.'; }
      noi('Đã khôi phục xong.'); M.thongTin().daMo = true; go('#/dang-nhap'); return ''; }
  };
  document.addEventListener('submit', async (e) => {
    const f = e.target, ten = f.dataset && f.dataset.mcF; if (!ten) return; e.preventDefault(); if (f.dataset.ban) return;
    const m = f.querySelector('.mc-loi'), thieu = Array.from(f.elements).find((x) => x.required && !x.value.trim()); if (thieu) { m.textContent = 'Còn ô chưa điền.'; thieu.focus(); return; }
    f.dataset.ban = '1'; m.textContent = ''; const b = f.querySelector('[type=submit]'); if (b) b.disabled = true;
    let t; try { t = await FORM[ten](f); } catch (x) { t = 'Có lỗi trên trang này. Hãy tải lại rồi thử lại.'; }
    if (f.isConnected) { m.textContent = t; delete f.dataset.ban; if (b) b.disabled = false; }
  });
  const chac = (t) => window.confirm(t);
  const BAM = {
    mat: (b) => { const i = b.previousElementSibling, h = i.type === 'password'; i.type = h ? 'text' : 'password'; b.textContent = h ? 'Ẩn' : 'Hiện'; b.setAttribute('aria-pressed', h); },
    in: () => window.print(), lai: () => lamMoi(), vao: () => xong(buoc.nguoi, buoc.chung), ra: (b) => { b.disabled = true; M.ra(); },
    luu: async () => { const t = await M.dongBo(); noi(t === 'xong' ? 'Đã lưu lên máy chủ.' : M.loi() + '.'); if (t === 'xong') toi(); },
    ngat: async (b) => { await M.api('POST', '/sessions/end', { ma: b.dataset.mcNgat }); toi(); },
    tai: () => tep('du-lieu-eduverse-' + M.em().username + '.json', JSON.stringify(H.dl, null, 2)),
    xinxoa: async () => { if (!chac('Gửi yêu cầu xoá tài khoản và mọi kết quả trên máy chủ? Thầy cô sẽ xoá trong 20 ngày. Em vẫn đổi ý được trước lúc đó.')) return; await M.api('POST', '/my-data/delete-request', {}); toi(); },
    huyxoa: async () => { await M.api('POST', '/my-data/delete-request', { huy: true }); toi(); },
    xuat: () => { const d = {}; G.KHOA.forEach((k) => { const v = window.localStorage.getItem(k); if (v) d[k] = G.sach(k, v); }); if (!Object.keys(d).length) { noi('Máy này chưa có kết quả nào.'); return; } tep('ket-qua-eduverse.txt', 'EVP1.' + b64(JSON.stringify({ v: 1, d: d }))); },
    khach: () => { if (!chac('Đưa kết quả học trước khi đăng nhập vào tài khoản này?')) return; nap(khach()); noi('Đã gộp kết quả.'); go('#/toi'); },
    lamthe: async (b) => { const em = b.dataset.mcLamthe.split(',').map(Number); if (!chac('Làm thẻ mới cho ' + em.length + ' em? Thẻ và mật khẩu cũ hết tác dụng.')) return; const r = await M.api('POST', '/class/reset', { lop: lopId(), em: em }); if (!r.ok) { noi(r.error); return; } the = { lop: lopId(), ds: r.the }; go('#/lop/' + lopId() + '/the'); },
    rut: async (b) => { if (!chac('Ghi nhận phụ huynh rút đồng ý? Em bị đăng xuất và kết quả học trên máy chủ bị xoá ngay. Không lấy lại được.')) return; const r = await M.api('POST', '/class/consent', { lop: lopId(), em: [Number(b.dataset.mcRut)], trangThai: 'rut' }); noi(r.ok ? 'Đã rút đồng ý và xoá kết quả.' : r.error); lamMoi(); },
    xoaem: async (b) => { if (!chac('Xoá hẳn tài khoản này cùng mọi kết quả trên máy chủ? Không lấy lại được.')) return; const r = await M.api('POST', '/class/student-delete', { lop: lopId(), em: [Number(b.dataset.mcXoaem)] }); if (!r.ok) { noi(r.error); return; } noi('Đã xoá.'); go('#/lop/' + lopId()); },
    gvduyet: async (b) => { const r = await M.api('POST', '/admin/reviewer', { id: Number(b.dataset.mcGvduyet), mon: 'khtn', giao: b.dataset.giao === '1' }); if (!r.ok) { noi(r.error); return; } noi(b.dataset.giao === '1' ? 'Đã giao việc duyệt câu hỏi.' : 'Đã thôi giao.'); lamMoi(); },
    gvlai: async (b) => { if (!chac('Đặt lại mật khẩu và mã 6 số của giáo viên này? Thầy cô ấy sẽ bị đăng xuất.')) return; const r = await M.api('POST', '/admin/teacher/reset', { id: Number(b.dataset.mcGvlai) }); if (!r.ok) { noi(r.error); return; } the = { lop: 'gv', ds: r.the }; go('#/quan-tri/the'); },
    gvkhoa: async (b) => { const r = await M.api('POST', '/admin/teacher/lock', { id: Number(b.dataset.mcGvkhoa), khoa: b.dataset.khoa === '1' }); if (!r.ok) noi(r.error); lamMoi(); },
    saoluu: async (b) => { b.disabled = true; const id = Array.from(window.crypto.getRandomValues(new Uint8Array(8))).map((x) => x.toString(16).padStart(2, '0')).join(''), goi = []; let sau = { bang: 0, tu: 0 }; while (sau) { const r = await M.api('POST', '/admin/backup', Object.assign({ ma: id, i: goi.length }, sau)); if (!r.ok) { noi(r.error); b.disabled = false; return; } goi.push(r.goi); sau = r.sau; b.textContent = 'Đang lấy phần ' + (goi.length + 1); } tep('sao-luu-eduverse-' + iso(Date.now()) + '.evbk', JSON.stringify({ loai: 'eduverse-sao-luu', id: id, luc: Date.now(), goi: goi })); noi('Đã tải tệp. Cất vào ổ của nhà trường.'); lamMoi(); }
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('button'); if (!t) return;
    const k = Object.keys(t.dataset).find((x) => /^mc[A-Z]/.test(x) && BAM[x.slice(2).toLowerCase()]); if (k) BAM[k.slice(2).toLowerCase()](t);
  });
  document.addEventListener('change', async (e) => {
    const t = e.target; if (!t.dataset) return;
    if (t.dataset.mcLopgv) { const r = await M.api('POST', '/admin/class/teacher', { lop: Number(t.dataset.mcLopgv), gv: Number(t.value) }); noi(r.ok ? 'Đã giao lớp.' : r.error); lamMoi(); }
    if (t.dataset.mcNhap !== undefined && t.files[0]) {
      const m = document.querySelector('.mc-loi'); let d = null; try { const s = (await t.files[0].text()).trim(); if (/^EV[PA]1\./.test(s)) d = JSON.parse(ub64(s.slice(5))).d; } catch (x) { d = null; }
      t.value = ''; if (!d || typeof d !== 'object' || !nap(d)) { m.textContent = 'Không đọc được tệp này. Hãy tải lại tệp ở máy có kết quả.'; return; } noi('Đã gộp kết quả.'); go('#/toi');
    }
    if (t.name === 'tep' && t.files[0]) t.parentNode.firstChild.textContent = t.files[0].name;
  });
  window.addEventListener('beforeunload', (e) => { if (the && the.lop !== 'qt') { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- Điều hướng: trả về true nếu trang thuộc tệp này ---------- */
  const TRANG = /^(dang-nhap|tai-khoan|chuyen-ket-qua|lop|phieu-dong-y|quan-tri|mo-may)$/;
  let truoc = '';
  function render(p, h) {
    const u = A.user(), t = p[0]; if (truoc !== p.join('/')) { truoc = p.join('/'); if (the && !(t === 'lop' && p[2] === 'the') && !(t === 'quan-tri' && p[1] === 'the') && t !== 'mo-may') the = null; luot++; }
    if (!TRANG.test(t || '')) return false;
    if (t === 'tai-khoan' && u && !u.cloud) return false;                    // tài khoản cũ nằm trên máy: dùng trang cũ
    H = Object.assign(H || {}, h); lamMoi = () => render(p, h);
    if (t === 'chuyen-ket-qua') { chuyen(); return true; }
    if (!M.co()) { doi(); M.sanSang.then((c) => { if (truoc !== p.join('/')) return; if (c) render(p, h); else khongMay(); }); return true; }
    if (t === 'mo-may') { doi(); M.sanSang.then(moMay); return true; }
    const c = M.em();
    if (t === 'dang-nhap' || !c) {
      if (c && M.trangThai() !== 'dang-nhap' && !buoc) M.api('GET', '/me').then((r) => { if (r.ok && r.buoc === 'du') go(c.role === 'teacher' ? '#/lop' : '#/'); });
      if (t !== 'dang-nhap' && t !== 'phieu-dong-y') { go('#/dang-nhap'); return true; }
      if (t === 'dang-nhap') { dangNhap(); return true; }
    }
    if (t === 'tai-khoan') toi();
    else if (t === 'phieu-dong-y') phieu();
    else if (t === 'lop') { if (c.kind === 'gv') lop(p); else loi({ error: 'Trang này dành cho giáo viên.' }); }
    else if (t === 'quan-tri') { if (c.kind === 'qt') quanTri(p); else loi({ error: 'Trang này dành cho quản trị.' }); }
    return true;
  }
  window.TaiKhoan = { render: render };
})();

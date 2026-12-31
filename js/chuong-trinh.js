/* ==========================================================================
   BÁM CHƯƠNG TRÌNH: yêu cầu cần đạt, duyệt câu hỏi, hiểu sai hay gặp (dành cho giáo viên)
   --------------------------------------------------------------------------
   #/chuong-trinh · #/chuong-trinh/<mã yêu cầu> · #/chuong-trinh/duyet/<mã câu>
   - Có máy chủ và giáo viên được giao duyệt: ý kiến lưu theo tài khoản, câu thành "Đã duyệt".
   - Không có máy chủ: ý kiến chỉ là đánh dấu trên máy này, tải thành phiếu để gửi nhóm. KHÔNG tính là đã duyệt.
   - Câu bị sửa nội dung thì dấu vết (hash) đổi và phải duyệt lại.
   ========================================================================== */
(function () {
  'use strict';
  const K = 'khtn9-dien', Y = window.YCCD[K], M = window.MayChu, NHO = 'eduverse.duyet';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rich = (s) => (/\$/.test(s) ? window.TextbookFmt.vi(s) : esc(s));
  const MUC = { nb: 'Nhận biết', th: 'Thông hiểu', vd: 'Vận dụng' };
  let DS = null, may = null, H = null;
  const ds = () => DS || (DS = window.CAUHOI[K].tatCa().map((q) => Object.assign(q, { hash: dau(q) })));
  function dau(q) { const s = JSON.stringify([q.y, q.muc, q.vi, q.en, q.chon, q.dung, q.vi2]); let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return ((a ^ (a >>> 15)) >>> 0).toString(16).padStart(8, '0') + ((b ^ (b >>> 13)) >>> 0).toString(16).padStart(8, '0'); }
  const cucBo = () => { try { return JSON.parse(window.localStorage.getItem(NHO)) || {}; } catch (e) { return {}; } };
  /* {tt:'duyet'|'tra'|'', chinh: true nếu là duyệt chính thức trên máy chủ, ly} */
  function yKien(q) { const o = (may ? may.y : cucBo())[q.id]; return o && o.h === q.hash ? { tt: o.t, chinh: !!may, ly: o.l || '', ai: o.ai, luc: o.luc } : { tt: '', chinh: false, ly: '', cu: !!o }; }
  /* Chỉ câu gắn yêu cầu cần đạt và đã duyệt đúng bản hiện tại mới được vào bài tính kết quả (giai đoạn 2.3 dùng). so: { mã câu: { h, t } } từ máy chủ. */
  const tinhKetQua = (so) => ds().filter((q) => { const o = so && so[q.id]; return !!q.y && !!o && o.t === 'duyet' && o.h === q.hash; });
  const daDuyet = (id) => { const q = ds().find((x) => x.id === id); return !!(q && may && yKien(q).tt === 'duyet'); };
  const gv = () => window.Roles && window.Roles.isTeacher();
  const trang = (t, x, ve) => { H.app.innerHTML = H.nav() + '<main id="main" class="gd-page gd-page--mid mc ct">' + (ve ? '<p class="gd-back"><a href="' + ve[0] + '">' + window.Gd.ic('next') + esc(ve[1]) + '</a></p>' : '') + '<header class="gd-ph"><h1>' + t + '</h1></header>' + x + '</main>'; window.scrollTo(0, 0); };
  const nhan = (o) => (o.tt === 'duyet' ? '<em class="mc-n mc-n--xanh">' + (o.chinh ? 'Đã duyệt' : 'Đánh dấu đạt') + '</em>' : o.tt === 'tra' ? '<em class="mc-n mc-n--do">Cần sửa</em>' : '<em class="mc-n mc-n--vang">Chưa xem</em>');
  const sgk = (tr) => window.SGK.url(window.SGK.tim('sgk-khoa-hoc-tu-nhien-9'), tr);
  const nutSgk = (y) => '<a class="gd-btn" target="_blank" rel="noopener noreferrer" href="' + sgk(y.trang) + '">Mở SGK trang ' + y.trang + '</a><a class="gd-btn" href="#/thi-nghiem/' + y.lab + '">Mở thí nghiệm</a>';

  /* ---------- Hiểu sai và hoạt động sửa ---------- */
  function sua(bai, hs) {
    return Y.sua.filter((s) => (!bai || s.bai === bai) && (!hs || s.hs === hs)).map((s) => '<details class="ct-sua"><summary><span><b>' + esc(Y.hieuSai[s.hs]) + '</b><small>Bài ' + s.bai + ', sửa trong khoảng 5 phút</small></span></summary><ol>' + s.lam.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol><p class="ct-noi"><b lang="en">' + esc(s.noi[0]) + '</b>' + esc(s.noi[1]) + '</p><p class="mc-act"><a class="gd-btn gd-btn--sea" href="#/thi-nghiem/' + s.lab + '">Mở thí nghiệm</a></p></details>').join('');
  }

  function tong() {
    const D = ds(), dat = D.filter((q) => q.y && yKien(q).tt === 'duyet').length, tra = D.filter((q) => yKien(q).tt === 'tra').length, n = D.filter((q) => q.y).length, mr = D.filter((q) => !q.y), tiep = D.find((q) => q.y && !yKien(q).tt);
    trang('Bám chương trình', '<p>' + esc(Y.ten) + ': ' + Y.ds.length + ' yêu cầu cần đạt, ' + n + ' câu hỏi. Câu nào thầy cô chưa duyệt thì vẫn là <b>bản nháp</b> và không tính vào kết quả.</p>' +
      '<section class="ct-tien"><p><b>' + dat + '/' + n + '</b> câu ' + (may ? 'đã duyệt' : 'đã đánh dấu đạt') + (tra ? ', ' + tra + ' câu cần sửa' : '') + '</p><span class="gd-bar" aria-hidden="true"><i style="width:' + dat / n * 100 + '%"></i></span><p class="mc-act">' + (tiep ? '<a class="gd-btn gd-btn--sea" href="#/chuong-trinh/duyet/' + tiep.id + '">Xem câu tiếp theo</a>' : '') + (may ? '' : '<button type="button" class="gd-btn" data-ct-tai>Tải phiếu ý kiến</button>') + '</p><p><small>' + (may ? (may.duoc ? 'Ý kiến lưu theo tài khoản của thầy cô.' : 'Thầy cô xem được, nhưng chưa được giao duyệt môn này. Nhờ quản trị giao quyền.') : 'Chưa có máy chủ nên ý kiến chỉ nằm trên máy này. Xem xong, tải phiếu và gửi nhóm.') + '</small></p></section>' +
      '<section class="gd-sec"><h2>Yêu cầu cần đạt</h2><ul class="gd-list">' + Y.ds.map((y) => { const c = D.filter((q) => q.y === y.ma), x = c.filter((q) => yKien(q).tt === 'duyet').length; return '<li><a class="gd-row" href="#/chuong-trinh/' + y.ma + '"><span><b>' + esc(y.nd) + '</b><small>Bài ' + y.bai + ', SGK trang ' + y.trang + '. ' + c.length + ' câu, ' + x + (may ? ' đã duyệt' : ' đánh dấu đạt') + '</small></span>' + window.Gd.ic('next') + '</a></li>'; }).join('') + '</ul></section>' +
      '<section class="gd-sec"><h2>Hiểu sai hay gặp</h2>' + sua() + '</section>' +
      '<section class="gd-sec"><h2>Phần Mở rộng, không tính kết quả</h2><p>Các câu này vượt yêu cầu cần đạt hoặc thuộc phần đọc thêm của SGK. Vẫn giữ trong bài để em nào thích thì làm.</p><ul class="gd-list">' + mr.map((q) => '<li><a class="gd-row" href="#/chuong-trinh/duyet/' + q.id + '"><span><b>' + rich(q.vi) + '</b><small>' + esc(q.ly.replace(/^Mở rộng: /, '')) + '</small></span>' + window.Gd.ic('next') + '</a></li>').join('') + '</ul></section>' +
      '<p class="ct-nguon"><small>Nguồn: ' + esc(Y.nguon.ten) + ', trang ' + Y.nguon.trang + '. <a target="_blank" rel="noopener noreferrer" href="' + Y.nguon.url + '">Xem văn bản</a>. Mã DIEN-01 đến DIEN-11 là mã riêng của EduVerse.</small></p>', ['#/toi', 'Tôi']);
  }
  function mot(y) {
    const c = ds().filter((q) => q.y === y.ma);
    trang(y.ma, '<blockquote class="ct-yc">' + esc(y.nd) + '<small>Chương trình môn Khoa học tự nhiên, trang ' + y.tr + '</small></blockquote><p class="mc-act">' + nutSgk(y) + '</p><section class="gd-sec"><h2>' + c.length + ' câu hỏi</h2><ul class="gd-list">' + c.map((q) => '<li><a class="gd-row" href="#/chuong-trinh/duyet/' + q.id + '"><span><b>' + rich(q.vi) + '</b><small>' + MUC[q.muc] + (q.moi ? ', câu mới' : ', câu có sẵn trong bài') + '</small></span>' + nhan(yKien(q)) + '</a></li>').join('') + '</ul></section>', ['#/chuong-trinh', 'Bám chương trình']);
  }
  function duyet(q) {
    const D = ds(), i = D.indexOf(q), y = Y.ds.find((x) => x.ma === q.y), o = yKien(q), sau = D.slice(i + 1).concat(D.slice(0, i)).find((x) => x.y && !yKien(x).tt), khoa = may && !may.duoc;
    trang('Xem câu hỏi', '<p class="ct-dau">' + nhan(o) + (o.ai ? '<span>' + esc(o.ai) + ', ' + new Date(o.luc).toLocaleDateString('vi-VN') + '</span>' : '') + '<span>' + MUC[q.muc] + '</span><span>Câu ' + (i + 1) + '/' + D.length + '</span></p>' +
      '<article class="ct-cau"><p class="ct-vi">' + rich(q.vi) + '</p><p class="ct-en" lang="en">' + rich(q.en) + '</p><ul>' + q.chon.map((c, j) => '<li class="' + (j === q.dung ? 'is-dung' : '') + '"><b>' + rich(c[0]) + '</b>' + (c[1] !== c[0] ? '<span lang="en">' + rich(c[1]) + '</span>' : '') + '<small>' + (j === q.dung ? 'Đáp án đúng' : esc(Y.hieuSai[c[2]] || '')) + '</small></li>').join('') + '</ul><p><b>Giải thích:</b> ' + rich(q.vi2) + '</p></article>' +
      (y ? '<blockquote class="ct-yc">' + esc(y.nd) + '<small>' + y.ma + ', SGK bài ' + y.bai + ', trang ' + y.trang + '</small></blockquote>' : '<blockquote class="ct-yc">' + esc(q.ly) + '<small>Không tính kết quả</small></blockquote>') +
      (o.tt === 'tra' ? '<p class="gd-empty"><b>Đã ghi cần sửa:</b> ' + esc(o.ly) + '</p>' : '') + (o.cu ? '<p class="gd-empty">Câu này đã được sửa sau lần xem trước, thầy cô xem lại giúp.</p>' : '') +
      (khoa ? '<p class="gd-empty">Thầy cô chưa được giao duyệt môn này.</p>' : '<h2>Thầy cô kiểm tra</h2><ul class="ct-kt"><li>Đáp án, số liệu, giải thích đúng khoa học.</li><li>Đúng yêu cầu cần đạt và vừa sức.</li><li>Câu tiếng Anh cùng ý với câu tiếng Việt.</li></ul><form class="mc-f" data-ct-f="' + q.id + '"><button class="gd-btn gd-btn--sea" value="duyet">' + (may ? 'Duyệt câu này' : 'Đạt') + '</button><label class="mc-o"><span>Nếu cần sửa, ghi rõ sửa gì</span><textarea name="ly" rows="3" maxlength="500">' + esc(o.tt === 'tra' ? o.ly : '') + '</textarea></label><button class="gd-btn" value="tra">Cần sửa</button><p class="mc-loi" role="alert"></p></form>') +
      (sau ? '<p class="mc-act"><a class="gd-btn" href="#/chuong-trinh/duyet/' + sau.id + '">Bỏ qua, xem câu khác</a></p>' : ''), [q.y ? '#/chuong-trinh/' + q.y : '#/chuong-trinh', q.y || 'Bám chương trình']);
  }
  document.addEventListener('submit', async (e) => {
    const f = e.target, id = f.dataset && f.dataset.ctF; if (!id) return; e.preventDefault();
    const q = ds().find((x) => x.id === id), t = e.submitter && e.submitter.value === 'tra' ? 'tra' : 'duyet', l = f.ly.value.trim(), m = f.querySelector('.mc-loi');
    if (t === 'tra' && l.length < 5) { m.textContent = 'Hãy ghi rõ cần sửa gì.'; f.ly.focus(); return; }
    if (may) { const r = await M.api('POST', '/review', { mon: 'khtn', cau: id, hash: q.hash, trangThai: t, ly: t === 'tra' ? l : '' }); if (!r.ok) { m.textContent = r.error; return; } may.y[id] = { h: q.hash, t: t, l: l, ai: M.em().label || 'Thầy cô', luc: Date.now() }; }
    else { const o = cucBo(); o[id] = { h: q.hash, t: t, l: t === 'tra' ? l : '', at: Date.now() }; try { window.localStorage.setItem(NHO, JSON.stringify(o)); } catch (x) { m.textContent = 'Trình duyệt đang chặn lưu.'; return; } }
    H.toast(t === 'duyet' ? (may ? 'Đã duyệt.' : 'Đã đánh dấu đạt.') : 'Đã ghi cần sửa.');
    const D = ds(), i = D.indexOf(q), sau = D.slice(i + 1).concat(D.slice(0, i)).find((x) => x.y && !yKien(x).tt); window.location.hash = sau ? '#/chuong-trinh/duyet/' + sau.id : '#/chuong-trinh';
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest || !e.target.closest('[data-ct-tai]')) return;
    const D = ds().filter((q) => yKien(q).tt); if (!D.length) { H.toast('Thầy cô chưa xem câu nào.'); return; }
    const s = 'PHIẾU Ý KIẾN CÂU HỎI EDUVERSE\n' + Y.ten + '\nNgày: ' + new Date().toLocaleDateString('vi-VN') + '\nGiáo viên (kí, ghi họ tên trên bản in): ....................\n\n' + D.map((q) => { const o = yKien(q); return q.id + ' [' + q.hash + '] ' + (o.tt === 'duyet' ? 'ĐẠT' : 'CẦN SỬA: ' + o.ly) + '\n   ' + q.vi.replace(/\$|\\text\{([^}]*)\}|\\ /g, (x, a) => a || (x === '\\ ' ? ' ' : '')); }).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + s], { type: 'text/plain;charset=utf-8' })); a.download = 'phieu-y-kien-cau-hoi-dien.txt'; document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
  function render(p, h) {
    if (p[0] !== 'chuong-trinh') return false; H = h;
    if (!gv()) { trang('Bám chương trình', '<p class="gd-empty">Trang này dành cho giáo viên. Vào <a href="#/toi">Tôi</a>, chọn vai trò Giáo viên.</p>'); return true; }
    const ve = () => { if (p[1] === 'duyet') { const q = ds().find((x) => x.id === p[2]); if (q) { duyet(q); return; } } const y = Y.ds.find((x) => x.ma === p[1]); if (y) mot(y); else tong(); };
    const u = M && M.em();
    if (u && u.kind === 'gv' && !may) { trang('Đang mở…', '<p>Chờ một chút nhé.</p>'); M.api('GET', '/reviews').then((r) => { if (!r.ok) { trang('Bám chương trình', '<p class="gd-empty">' + esc(r.error) + '</p>', ['#/toi', 'Tôi']); return; } { may = { y: {}, duoc: r.duoc.indexOf('khtn') >= 0 }; r.ds.forEach((x) => { may.y[x.cau] = { h: x.hash, t: x.tt, l: x.ly, ai: x.ai, luc: x.luc }; }); } ve(); }); return true; }
    ve(); return true;
  }
  window.ChuongTrinh = { render: render, ds: ds, sua: sua, daDuyet: daDuyet, tinhKetQua: tinhKetQua, yc: (ma) => Y.ds.find((y) => y.ma === ma) };
})();

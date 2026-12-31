/* ==========================================================================
   NĂNG LỰC (chỉ chạy khi có máy chủ; máy chủ tính, ở đây chỉ vẽ)
   Giáo viên: #/nang-luc[/<lớp>[/yc/<mã yêu cầu>|/em/<id>|/nguong]]
   Học sinh:  #/tien-bo: em đã làm được gì, lần tới thử gì. Không mức, không phần trăm, không nhãn yếu kém.
   Không xếp hạng: danh sách em luôn theo số thứ tự.
   ========================================================================== */
(function () {
  'use strict';
  const T = window.GiaoBai.tay, M = window.MayChu, Y = window.YCCD['khtn9-dien'], esc = T.esc;
  const yc = (ma) => Y.ds.find((y) => y.ma === ma), gon = (ma) => Y.gon[ma] || [ma, ma, '', 0], ngay = (t) => { const d = new Date(t); return d.getDate() + '/' + (d.getMonth() + 1); };
  const NHOM = { bai: ['Có thể chưa hiểu bài', 'nl-bai'], anh: ['Có thể vướng tiếng Anh', 'nl-anh'], san: ['Sẵn sàng học tiếp', 'nl-san'], thieu: ['Chưa đủ dữ liệu', 'nl-thieu'] }, TT = ['bai', 'anh', 'san', 'thieu'];
  const MUC = { dat: ['✓', 'Đạt', 'xanh'], hinh: ['◐', 'Đang hình thành', 'vang'], can: ['↻', 'Cần hỗ trợ', 'do'], thieu: ['○', 'Chưa đủ dữ liệu', 'xam'] }, nhanMuc = (k) => '<em class="mc-n mc-n--' + MUC[k][2] + '"><span aria-hidden="true">' + MUC[k][0] + '</span> ' + MUC[k][1] + '</em>';
  const LUU = '<p class="nl-luu"><b>Kết quả để tham khảo.</b> Thầy cô quyết định điểm chính thức.</p>';
  const phan = (d) => TT.filter((k) => d[k]).map((k) => d[k] + ' em ' + NHOM[k][0].toLowerCase().replace('tiếng anh', 'tiếng Anh')).join(', ');
  const thanh = (d) => { const n = TT.reduce((a, k) => a + d[k], 0) || 1; return '<span class="nl-than" aria-hidden="true">' + TT.map((k) => (d[k] ? '<i class="' + NHOM[k][1] + '" style="width:' + d[k] / n * 100 + '%"></i>' : '')).join('') + '</span>'; };
  const soCau = (x) => x.dung + '/' + x.n + ' câu đúng' + (x.viet ? ', ' + x.viet + ' câu nhờ hỏi lại bằng tiếng Việt' : '');
  let R = null;
  const ve = (l) => ['#/nang-luc/' + l, 'Năng lực của lớp'];

  async function lop(p) {
    const l = T.luotMoi(); T.doi();
    if (!p[1]) { const r = await T.goiMay('GET', '/today'); if (!T.laLuot(l)) return; if (!r.ok) { T.loi(r, T.veHn); return; } if (r.lop.length === 1) { window.location.replace('#/nang-luc/' + r.lop[0].id); return; } T.trang('Xem năng lực lớp nào?', r.lop.length ? T.ul(r.lop.map((c) => T.di('Lớp ' + esc(c.ma), '', '#/nang-luc/' + c.id)).join('')) : '<p class="gd-empty">Thầy cô chưa có lớp. <a href="#/lop">Tạo lớp</a></p>', T.veHn); return; }
    if (p[2] === 'em') { const r = await T.goiMay('GET', '/skills/student?lop=' + p[1] + '&em=' + p[3]); if (T.laLuot(l)) { if (r.ok) hoSo(r); else T.loi(r, ve(p[1])); } return; }
    const r = await T.goiMay('GET', '/skills?lop=' + p[1]); if (!T.laLuot(l)) return; if (!r.ok) { T.loi(r, T.veHn); return; } R = r; r.ten = {}; r.em.forEach((e) => { r.ten[e.id] = e.ma; });
    if (p[2] === 'yc' && yc(p[3])) mot(p[3]); else if (p[2] === 'nguong') nguong(); else tong();
  }
  function tong() {
    const r = R, g = '#/nang-luc/' + r.lop.id, vuong = r.y.filter((y) => y.dem.bai + y.dem.anh), on = r.y.filter((y) => !(y.dem.bai + y.dem.anh)), dong = (y) => '<li><a class="gd-row" href="' + g + '/yc/' + y.y + '"><span><b>' + esc(gon(y.y)[0]) + '</b><small>' + phan(y.dem) + '</small>' + thanh(y.dem) + '</span>' + window.Gd.ic('next') + '</a></li>';
    T.trang('Năng lực lớp ' + esc(r.lop.ma), LUU + '<p>Hiện chỉ có chủ đề Điện, Khoa học tự nhiên 9.</p>' +
      (r.y.length ? '<p class="nl-chu">' + TT.map((k) => '<span><i class="' + NHOM[k][1] + '"></i>' + NHOM[k][0] + '</span>').join('') + '</p>' + T.sec('Phần nhiều em cần giúp', vuong.length ? T.ul(vuong.map(dong).join('')) : '<p class="gd-empty">Chưa thấy phần nào có em cần giúp.</p>') + (on.length ? T.sec('Các phần khác', T.ul(on.map(dong).join(''))) : '') +
        T.sec('Hiểu sai có thể gặp', r.hieuSai.length ? r.hieuSai.map(hieuSai).join('') : '<p class="gd-empty">Chưa thấy hiểu sai nào lặp lại từ câu trả lời của các em.</p>')
        : '<p class="gd-empty"><b>Chưa có câu trả lời nào để tính.</b><br>Thầy cô giao bài có kèm câu hỏi. Mỗi phần cần ít nhất 4 câu thì app mới nêu kết quả.</p><p class="mc-act"><a class="gd-btn gd-btn--sea" href="#/giao-bai/' + r.lop.id + '">Giao bài</a></p>') +
      (r.em.length ? T.sec('Hồ sơ từng em', '<details class="mc-tay"><summary>Chọn mã học sinh (' + r.em.length + ' em)</summary>' + T.ul(r.em.map((e) => T.di(esc(e.ma), '', g + '/em/' + e.id)).join('')) + '</details>') : '') + T.sec('Cách tính', cachTinh(r.nguong) + '<p class="mc-act"><a class="gd-btn" href="' + g + '/nguong">Đổi ngưỡng</a></p>'), T.veHn, 'nl');
  }
  const cachTinh = (n) => '<details class="mc-tay"><summary>Xem cách app tính</summary><ul class="gb-cach"><li>Chỉ tính lượt làm đầu, câu đã được duyệt, và lần đầu em gặp câu đó. Câu bỏ trống không tính.</li><li>Câu được tính là đúng nếu em đúng khi hỏi tiếng Anh, hoặc đúng khi hỏi lại bằng tiếng Việt.</li><li>Dưới 4 câu: chưa đủ dữ liệu. Từ ' + n.dat + '% đúng: Đạt. Từ ' + n.hinh + '% đến dưới ' + n.dat + '%: Đang hình thành. Dưới ' + n.hinh + '%: Cần hỗ trợ.</li><li>Nhóm “có thể chưa hiểu bài”: chưa tới mức Đạt.</li><li>Nhóm “có thể vướng tiếng Anh”: đã Đạt, nhưng số câu đúng ngay bằng tiếng Anh dưới ' + n.dat + '%, tính trên ít nhất 4 câu.</li><li>Nhóm “sẵn sàng học tiếp”: các em Đạt còn lại.</li><li>Chỉ tính bài giao ở lớp này. Em mới chuyển đến bắt đầu từ chưa đủ dữ liệu.</li></ul></details>';
  function hieuSai(h) {
    const K = T.kho(), s = window.ChuongTrinh.sua(0, h.hs);
    return '<details class="nl-hs"><summary>' + h.em.length + '/' + h.n + ' em có thể: ' + esc(Y.hieuSai[h.hs] || h.hs) + '</summary><div><p><b>Các em:</b> ' + R.em.filter((e) => h.em.indexOf(e.id) >= 0).map((e) => esc(e.ma)).join(', ') + '</p><p><small>Tính trên ' + h.n + ' em đã gặp câu phát hiện được hiểu sai này.</small></p><b>Câu liên quan</b><ol>' + h.cau.map((id) => { const q = K.find((x) => x.id === id); return q ? '<li>' + T.rich(q.vi) + '</li>' : ''; }).join('') + '</ol>' + (s ? '<b>Hoạt động sửa khoảng 5 phút</b>' + s : '<p>App chưa có hoạt động sửa cho hiểu sai này. Thầy cô chữa câu trên cùng lớp.</p>') + '</div></details>';
  }
  /* ---------- Một yêu cầu cần đạt: ba nhóm, đổi tay, giao lại ---------- */
  const VIEC = { bai: ['sach', 'tn'], anh: ['doc', 'noi'], thieu: [] };
  function mot(ma) {
    const y = yc(ma), d = R.y.find((x) => x.y === ma), g = gon(ma); if (!d) { T.trang(esc(g[0]), '<p class="gd-empty">Chưa có câu trả lời nào cho phần này.</p>', ve(R.lop.id)); return; }
    const nhom = (k) => { const E = d.em.filter((x) => x.nhom === k); if (!E.length) return '';
      return T.sec(NHOM[k][0] + ' (' + E.length + ')', (k === 'san' ? '' : '<p class="mc-act">' + T.nut((k === 'thieu' ? 'Giao thêm câu cho ' : 'Giao lại cho ') + E.length + ' em', 'nl-giao', k === 'thieu' ? '' : 'gd-btn--sea', ' data-k="' + k + '" data-y="' + ma + '"') + '</p>') +
        '<ul class="nl-em">' + E.map((x) => { const e = R.ten[x.id]; return '<li><a href="#/nang-luc/' + R.lop.id + '/em/' + x.id + '"><b>' + esc(e) + '</b><small>' + (x.n ? soCau(x) + '. Mới nhất ' + ngay(x.moi) : 'Chưa trả lời câu nào') + (x.tay ? '. Thầy cô chọn nhóm' : '') + '</small></a>' + (x.n ? '<select data-nl-nhom="' + x.id + '" data-y="' + ma + '" aria-label="Nhóm của ' + esc(e) + '"><option value="">Theo app</option>' + ['bai', 'anh', 'san'].map((n) => '<option value="' + n + '"' + (x.tay && x.nhom === n ? ' selected' : '') + '>' + NHOM[n][0] + '</option>').join('') + '</select>' : '') + '</li>'; }).join('') + '</ul>'); };
    T.trang(esc(g[0]), '<blockquote class="ct-yc">' + esc(y.nd) + '<small>Chương trình môn Khoa học tự nhiên, trang ' + y.tr + '</small></blockquote>' + LUU + (g[3] ? '<p class="gd-empty">Phần này có thực hành. Câu hỏi chỉ cho biết em hiểu cách làm; thầy cô cần quan sát em làm thật.</p>' : '') +
      '<p class="mc-act"><a class="gd-btn" target="_blank" rel="noopener noreferrer" href="' + window.SGK.url(window.SGK.tim('sgk-khoa-hoc-tu-nhien-9'), y.trang) + '">Mở SGK trang ' + y.trang + '</a><a class="gd-btn" href="#/thi-nghiem/' + y.lab + '">Mở thí nghiệm</a></p>' + TT.map(nhom).join(''), ve(R.lop.id), 'nl');
  }
  function nguong() {
    T.trang('Ngưỡng của lớp ' + esc(R.lop.ma), '<p>Mức mặc định là 80 và 50. Đổi ngưỡng thì mọi kết quả của lớp tính lại ngay.</p>' + T.form('nl-nguong', T.o('dat', 'Đạt: từ bao nhiêu phần trăm', 'type="number" inputmode="numeric" min="2" max="100" required value="' + R.nguong.dat + '"') + T.o('hinh', 'Đang hình thành: từ bao nhiêu phần trăm', 'type="number" inputmode="numeric" min="1" max="99" required value="' + R.nguong.hinh + '"', 'Dưới mức này là Cần hỗ trợ.') + T.nut('Lưu ngưỡng', '', 'gd-btn--sea')), ve(R.lop.id), 'nl');
  }
  /* ---------- Hồ sơ một em, in một trang A4 ---------- */
  function hoSo(r) {
    const co = Y.ds.filter((y) => r.y[y.ma]), khong = Y.ds.length - co.length;
    T.trang('Hồ sơ ' + esc(r.em.ma), '<p class="gb-ten">Lớp ' + esc(r.lop.ma) + '. ' + esc(Y.ten) + '. Ngày ' + new Date(r.luc).toLocaleDateString('vi-VN') + '</p>' + LUU + '<p class="mc-act">' + T.nut('In một trang A4', 'nl-in') + '</p>' + (r.bai.length > 3 || r.nx.length > 1 ? '<p class="nl-khong"><small>Bản in lấy 3 bài và nhận xét gần nhất.</small></p>' : '') +
      T.sec('Theo yêu cầu cần đạt', co.length ? '<table class="nl-bang"><thead><tr><th>Phần</th><th>Kết quả</th></tr></thead><tbody>' + co.map((y) => { const x = r.y[y.ma]; return '<tr><td><b>' + esc(gon(y.ma)[0]) + '</b><small>' + soCau(x) + '. Mới nhất ' + ngay(x.moi) + '.' + (x.tien ? ' 4 câu đầu đúng ' + x.tien[0] + ', 4 câu gần nhất đúng ' + x.tien[1] + '.' : '') + '</small></td><td>' + nhanMuc(x.muc) + (x.nhom === 'anh' ? '<small>Có thể vướng tiếng Anh</small>' : '') + '</td></tr>'; }).join('') + '</tbody></table>' + (khong ? '<p><small>' + khong + ' phần còn lại em chưa trả lời câu nào.</small></p>' : '') : '<p class="gd-empty">Em chưa trả lời câu hỏi nào trong bài được giao.</p>') +
      (r.bai.length ? T.sec('Qua từng bài, lượt làm đầu', '<table class="nl-bang"><thead><tr><th>Bài</th><th>Môn học</th><th>Tiếng Anh</th></tr></thead><tbody>' + r.bai.slice().reverse().map((b, i) => '<tr' + (i < r.bai.length - 3 ? ' class="nl-khong"' : '') + '><td><b>' + esc(b.ten) + '</b><small>Nộp ngày ' + ngay(b.luc) + '</small></td><td>' + (b.hocMax ? b.hoc + '/' + b.hocMax : 'Không có') + '</td><td>' + (b.anhMax ? b.anh + '/' + b.anhMax : 'Không có') + '</td></tr>').join('') + '</tbody></table>') : '') +
      (r.nx.length ? T.sec('Nhận xét của thầy cô', r.nx.map((x, i) => '<p' + (i ? ' class="nl-khong"' : '') + '><b>' + ngay(x.luc) + ', ' + esc(x.ten) + ':</b> ' + esc(x.nx) + '</p>').join('')) : '') +
      T.sec('Bằng chứng thực hành', '<p class="nl-khong">Dự đoán, số đo và câu kết luận nằm ở phiếu thực hành và trên máy của em. App không gửi các phần này lên máy chủ. Bản in có chỗ để thầy cô ghi thêm.</p><div class="nl-in"><p>Dự đoán, số đo, câu kết luận (ghi từ phiếu thực hành):</p><div class="nl-dong"></div><div class="nl-dong"></div><p>Nhận xét chung:</p><div class="nl-dong"></div></div>'), ve(r.lop.id), 'nl');
  }
  /* ---------- Học sinh ---------- */
  async function em() {
    const l = T.luotMoi(), v = ['#/toi', 'Tôi']; T.doi(); const r = await T.goiMay('GET', '/my-skills'); if (!T.laLuot(l)) return; if (!r.ok) { T.loi(r, v); return; }
    const lam = r.lam.filter(yc), thu = r.thu.filter((x) => yc(x.y)), cau = (y) => '<b>' + esc(gon(y)[1]) + '</b><span lang="en">' + esc(gon(y)[2]) + '</span>', a = thu[0], ya = a && yc(a.y);
    T.trang('Em đã làm được gì', (lam.length ? T.sec('Em đã làm được', '<ul class="nl-lam">' + lam.map((y) => '<li>' + cau(y) + '</li>').join('') + '</ul>') : '') + (thu.length ? T.sec('Lần tới thử', '<ul class="nl-lam nl-lam--thu">' + thu.map((x) => '<li>' + (x.on === 'anh' ? '<b>Tiếng Anh của phần “' + esc(gon(x.y)[0]) + '”</b><span>Em hiểu bài rồi, ôn thêm từ và câu tiếng Anh nhé.</span>' : cau(x.y)) + '</li>').join('') + '</ul><p class="mc-act"><a class="gd-btn gd-btn--sea" href="#/khtn-9/' + baiSlug(ya.bai) + (a.on === 'anh' && window.KemSach.has('khtn9-bai' + ya.bai) ? '/tu-va-cau' : '/luyen-tap') + '">Ôn ngay</a></p>') : '') +
      (lam.length || thu.length ? '' : '<p class="gd-empty">Em làm thêm bài thầy cô giao, app sẽ cho em thấy mình làm được những gì.</p><p class="mc-act"><a class="gd-btn gd-btn--sea" href="#/">Về trang Học</a></p>'), v, 'nl');
  }
  const baiSlug = (n) => { let s = ''; window.TEXTBOOK.grades.filter((g) => g.slug === 'khtn-9').forEach((g) => g.topics.forEach((t) => t.lessons.forEach((l) => { if (l.content === 'khtn9-bai' + n) s = l.slug; }))); return s; };

  /* ---------- Bấm ---------- */
  T.BAM['nl-in'] = () => window.print();
  T.BAM['nl-giao'] = (b) => {
    const ma = b.dataset.y, k = b.dataset.k, y = yc(ma), ids = R.y.find((x) => x.y === ma).em.filter((x) => x.nhom === k).map((x) => x.id), lb = 'khtn9-bai' + y.bai, co = T.viecCua(lb).map((v) => v[0]), da = R.da;
    T.giaoLai({ lop: R.lop.id, bai: lb, y: ma, em: ids, viec: VIEC[k].filter((v) => co.indexOf(v) >= 0), ten: gon(ma)[0], tenBai: (k === 'thieu' ? 'Luyện thêm: ' : 'Ôn lại: ') + gon(ma)[0], gap: (id) => (da[id] || []).filter((u) => ids.indexOf(u) >= 0).length });
  };
  T.FORM['nl-nguong'] = async (f) => { const r = await M.api('POST', '/skills/levels', { lop: R.lop.id, dat: Number(f.dat.value), hinh: Number(f.hinh.value) }); if (!r.ok) return r.error; T.bao('Đã lưu ngưỡng.'); T.go('#/nang-luc/' + R.lop.id); return ''; };
  document.addEventListener('change', async (e) => {
    const s = e.target, id = s.dataset && s.dataset.nlNhom; if (!id) return; s.disabled = true; const ma = s.dataset.y, r = await M.api('POST', '/skills/group', { lop: R.lop.id, em: Number(id), y: ma, nhom: s.value }); T.bao(r.ok ? 'Đã đổi nhóm.' : r.error); if (!r.ok) { s.disabled = false; return; }
    const l = T.luotMoi(), z = window.scrollY, m = await T.goiMay('GET', '/skills?lop=' + R.lop.id); if (!T.laLuot(l) || !m.ok) return; m.ten = R.ten; R = m; mot(ma); window.scrollTo(0, z);
  });
  window.NangLuc = { lop: lop, em: em };
})();

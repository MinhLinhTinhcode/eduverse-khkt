/* ==========================================================================
   TÔI (#/toi) — mục thứ tư của thanh dưới. Học từ bản remix buimai123/eduverse-khkt (phiên bản 2.0).
   Một màn hình: tiến độ từng môn, lối vào sổ từ / xếp hạng / thành tích, nhập mã bài tập, cài đặt nhanh, số phiên bản.
   Không có dữ liệu mới: chỉ đọc tiến độ đã lưu (Practice, sgk.*).
   ========================================================================== */
(function () {
  'use strict';
  const BAN = '3.0 (23/12/2026)';   /* đổi cùng PHIEN_BAN.md mỗi lần ra phiên bản */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const teacher = () => !!(window.Roles && window.Roles.isTeacher && window.Roles.isTeacher());
  const user = () => (window.Auth && window.Auth.user && window.Auth.user()) || null;
  const ARROW = '<span class="me-go" aria-hidden="true">›</span>';
  function progress(g) {
    const D = window.TEXTBOOK, P = window.Practice;
    const all = g.topics.reduce((a, t) => a.concat(t.lessons), []).filter((l) => l.content && D.lessons[l.content]);
    const done = all.filter((l) => { const b = P && P.best && P.best(l.content); return !!(b && (b['cuoi-tiet'] || b['hoc-nhanh'])); }).length;
    return { d: done, n: all.length, p: all.length ? Math.round(done / all.length * 100) : 0 };
  }
  const go = (ico, t, s, h) => '<li><a class="me-row" href="' + h + '"><span class="me-ic" aria-hidden="true">' + ico + '</span><span class="me-t"><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>' + ARROW + '</a></li>';
  function render(parts, h) {
    const D = window.TEXTBOOK, u = user(), G = window.Grade ? window.Grade.cur() : '9';
    const subs = ['toan-', 'khtn-', 'lop-'].map((s) => D.grades.find((x) => x.slug === s + G)).filter((g) => g && g.available);
    const name = ['Toán', 'Khoa học tự nhiên', 'Tin học'];
    const hv = window.HinhVe ? window.HinhVe.canh(teacher() ? 'gv-khtn' : 'linhvat', 'me-fish') : '';
    h.app.innerHTML = h.nav(null) + '<main id="main" class="lessons mepg">' +
      '<header class="me-h">' + hv + '<div><h1 class="lessons__title"><span class="vi">' + (u ? esc(u.nick || u.name || u.username) : 'Tôi') + '</span></h1>' +
      '<p class="shp__note">' + (teacher() ? 'Vai trò: Giáo viên' : 'Vai trò: Học sinh') + ' · Lớp ' + esc(G) + '</p></div></header>' +
      (u ? '' : '<div class="me-login"><p><b>Đăng nhập để giữ kết quả học</b><br>Không đăng nhập em vẫn học và làm thí nghiệm bình thường.</p><button type="button" class="btn btn--primary" data-dsb-login>Đăng nhập</button></div>') +
      (subs.length ? '<section class="me-sec"><h2>Em đã học</h2><ul class="me-list">' + subs.map((g) => { const p = progress(g), k = ['toan-', 'khtn-', 'lop-'].findIndex((s) => g.slug.indexOf(s) === 0); return '<li><a class="me-row" href="#/' + g.slug + '"><span class="me-t"><b>' + name[k] + ' ' + esc(g.id) + '</b><span class="me-bar" role="img" aria-label="Đã xong ' + p.d + ' trên ' + p.n + ' bài"><i style="width:' + p.p + '%"></i></span></span><small class="me-n">' + p.d + '/' + p.n + ' bài</small></a></li>'; }).join('') + '</ul></section>' : '') +
      '<section class="me-sec"><h2>Học tập</h2><ul class="me-list">' +
        go('⭐', 'Sổ từ của em', 'Các từ em đã đánh dấu sao', '#/so-tu') + go('📐', 'Từ vựng Toán', 'Lớp 6 đến lớp 9', '#/tu-vung-toan') +
        go('🏆', 'Xếp hạng', 'Theo điểm kinh nghiệm', '#/xep-hang') + go('🎖️', 'Thành tích', '', '#/cua-hang/thanh-tich') + go('🛍️', 'Cửa hàng', 'Đổi xu lấy khung, màu', '#/cua-hang') +
        go('📈', 'Bài đo trước – sau', 'Không ghi tên', '#/bai-do') +
        (teacher() ? go('🧑‍🏫', 'Góc giáo viên', 'Nói ngay, thẻ tiết dạy, minh chứng', '#/giao-vien') + go('🔗', 'Kiểm tra đường dẫn SGK', 'Bấm thử từng cuốn', '#/kiem-tra-sgk') : '') + '</ul>' +
        (window.Classroom && !teacher() ? '<div class="me-code"><h3>Thầy cô giao bài?</h3>' + window.Classroom.joinForm() + '</div>' : '') + '</section>' +
      '<section class="me-sec"><h2>Cài đặt nhanh</h2><ul class="me-list">' +
        (window.Grade ? '<li class="me-row me-row--x"><span class="me-t"><b>Lớp của em</b></span>' + window.Grade.chips() + '</li>' : '') +
        (window.Roles && !u ? '<li class="me-row me-row--x"><span class="me-t"><b>Em dùng với vai trò</b></span>' + window.Roles.switcher() + '</li>' : '') +
        go('⚙️', 'Cài đặt', 'Hồ sơ, âm thanh, giọng đọc, giao diện, ngoại tuyến, dữ liệu', '#/cai-dat') + go('📚', 'Nguồn học liệu', '', '#/nguon-hoc-lieu') + '</ul>' +
        '<p class="me-ban">EduVerse phiên bản ' + BAN + '</p></section></main>';
    window.scrollTo(0, 0);
    return true;
  }
  window.Toi = { render, progress, BAN };
})();

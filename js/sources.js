/* ==========================================================================
   NGUỒN HỌC LIỆU (#/nguon-hoc-lieu) — Giai đoạn 1, mục 11 (CLAUDE.md mục 11)
   Ghi rõ phần nào của app lấy từ tài liệu nào, phần nào nhóm tự biên soạn.
   Khi thêm học liệu từ nguồn mới: thêm một dòng vào SOURCES và vào CREDITS.md.
   ========================================================================== */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* [phần trong app, nguồn, cách dùng, trạng thái] */
  const SOURCES = [
    ['Tên bài, thứ tự bài, mục tiêu bài học (Tin học 9, Toán 8–9, KHTN 9)',
      'Sách giáo khoa bộ Kết nối tri thức với cuộc sống, NXB Giáo dục Việt Nam',
      'Chỉ dùng tên bài, mục tiêu và cấu trúc để học sinh đối chiếu với sách. Lời văn, ví dụ minh hoạ và hình vẽ do nhóm biên soạn lại.',
      'Một số bài còn giữ số trang, số hình và số liệu bài tập của sách để tiện tra cứu. Cần rà từng bài hoặc xin phép NXB trước khi phát hành rộng.'],
    ['Từ vựng Toán lớp 6–9 (mục Học liệu → Từ vựng Toán): thuật ngữ, nghĩa, câu ví dụ',
      'Tài liệu hướng dẫn tổ chức dạy học môn Toán bằng tiếng Anh cấp THCS (tài liệu tập huấn của Bộ GD&ĐT, 2026), phần Key Vocabulary',
      'Trích danh sách thuật ngữ và câu ví dụ, có sửa lỗi chép (công thức bị mất, dịch sai "system of equations").',
      'Chưa có văn bản cho phép đăng công khai. Nhóm đang hỏi đơn vị tập huấn.'],
    ['Câu giao tiếp của giáo viên, các nhóm "Phụ lục" và nhãn A2/B1/B2',
      'Appendix – Common Classroom English (tài liệu tập huấn dạy học bằng tiếng Anh, 2026)',
      'Giữ nguyên câu tiếng Anh, nghĩa tiếng Việt và mức A2/B1/B2 của phụ lục.',
      'Chưa có văn bản cho phép đăng công khai. Câu ngoài phụ lục có dấu * là mức nhóm ước lượng, chờ giáo viên duyệt.'],
    ['Câu giao tiếp của học sinh, các nhóm câu giáo viên không ghi "Phụ lục"',
      'Nhóm dự án tự biên soạn',
      'Câu ngắn dùng trong lớp, theo tình huống.',
      'Chờ giáo viên tiếng Anh duyệt.'],
    ['Thuật ngữ trong bài (gạch chân nét đứt), phiên âm, câu ví dụ',
      'Nhóm dự án biên soạn',
      'Câu ví dụ do nhóm viết; phiên âm cần đối chiếu lại với từ điển.',
      'Chờ giáo viên bộ môn và giáo viên tiếng Anh duyệt.'],
    ['Thí nghiệm ảo, hình vẽ minh hoạ, biểu tượng',
      'Nhóm dự án tự vẽ bằng mã (SVG, canvas)',
      'Không dùng hình của sách giáo khoa.',
      'Số liệu thí nghiệm ghi [CẦN GIÁO VIÊN DUYỆT] ở chỗ chưa đối chiếu được với SGK.'],
    ['Tài liệu tập huấn Hoá học, Tin học bằng tiếng Anh (2026)',
      'Tài liệu tập huấn của Bộ GD&ĐT và Sở GD&ĐT',
      'Chỉ dùng để đối chiếu thuật ngữ và cấu trúc bài, không chép phiếu bài tập hay kế hoạch bài dạy.',
      'Tài liệu cũng có chỗ sai (ví dụ: bảo vệ bằng kim loại hi sinh là "sacrificial anode", một dạng cathodic protection), nên vẫn kiểm tra lại.'],
    ['Mã QR: QR Code Generator', 'Kazuhiko Arase', 'Thư viện qrcode-generator 2.0.4, chạy ngay trong app, không gửi dữ liệu ra ngoài.', 'Giấy phép MIT.'],
    ['Phông chữ Nunito, Andika',
      'The Nunito Project Authors; SIL International',
      'Đặt sẵn trong app, không gọi máy chủ ngoài.',
      'Giấy phép SIL Open Font License 1.1.'],
    ['Đọc phát âm (nút loa)',
      'Bộ đọc có sẵn của trình duyệt (Web Speech API)',
      'Không gửi văn bản ra ngoài bởi ứng dụng; chất lượng giọng tuỳ máy.',
      '—'],
    ['Trợ lí "Giải thích thêm" (nếu nhà trường bật)',
      'Google Gemini API, gọi từ máy chủ của ứng dụng',
      'Chỉ gửi từ đang tra và ngữ cảnh môn học, không gửi tên hay điểm học sinh.',
      'Chỉ bật khi nhà trường đặt khoá API trên máy chủ.']
  ];

  function render(parts, h) {
    h.app.innerHTML = h.nav(null) + '<main id="main" class="shop soc src"><header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Trang chủ</a><span aria-hidden="true">›</span><span>Nguồn học liệu</span></nav>' +
      '<h1 class="lessons__title"><span class="vi">Nguồn học liệu</span><span class="en" lang="en">Sources and credits</span></h1>' +
      '<p class="lessons__sub">EduVerse là sản phẩm học tập của học sinh, không thay thế sách giáo khoa. Bảng dưới ghi rõ phần nào lấy từ tài liệu nào.</p></header>' +
      '<section class="adm__box src__box"><ol class="src__list">' + SOURCES.map((s) =>
        '<li class="src__i"><h2 class="src__t">' + esc(s[0]) + '</h2><dl><dt>Nguồn</dt><dd>' + esc(s[1]) + '</dd><dt>Cách dùng</dt><dd>' + esc(s[2]) + '</dd><dt>Ghi chú</dt><dd>' + esc(s[3]) + '</dd></dl></li>').join('') +
      '</ol><p class="src__note">Phát hiện nội dung sai hoặc thiếu ghi nguồn? Báo cho giáo viên hướng dẫn của nhóm để sửa.</p></section></main>';
    window.scrollTo(0, 0);
  }

  window.Sources = { render: render, list: SOURCES };
})();

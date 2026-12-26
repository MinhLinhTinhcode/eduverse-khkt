# CREDITS — Nguồn và giấy phép

Bản trong app: trang **Nguồn học liệu** (`#/nguon-hoc-lieu`, mã ở `js/sources.js`). Hai nơi phải khớp nhau.
Quy tắc (CLAUDE.md mục 11): không rõ giấy phép thì không dùng.

## Nội dung

| Phần trong app | Nguồn | Giấy phép / tình trạng |
|---|---|---|
| SGK gốc, sách giáo viên | Nhà xuất bản Giáo dục Việt Nam, taphuan.nxbgd.vn | Chỉ đặt đường dẫn mở ở thẻ mới (`js/data/sgk-links.js`), không chép, không nhúng. |
| Tên bài, mục tiêu (Tin 9, Toán 8–9, KHTN 9) | SGK Kết nối tri thức với cuộc sống, NXB Giáo dục Việt Nam | Chỉ dùng tên bài và mục tiêu; lời văn biên soạn lại. Một số bài còn giữ số trang, số hình: cần rà hoặc xin phép. |
| Từ vựng Toán 6–9 (`js/data/vocab-toan.js`) | Tài liệu hướng dẫn dạy học Toán bằng tiếng Anh cấp THCS, Bộ GD&ĐT (2026), phần Key Vocabulary | Chưa có văn bản cho phép đăng công khai. |
| Câu giáo viên nhóm "Phụ lục", nhãn A2/B1/B2 (`js/phrases.js`) | Appendix – Common Classroom English (tài liệu tập huấn, 2026) | Chưa có văn bản cho phép đăng công khai. |
| Câu giao tiếp khác, thuật ngữ, câu ví dụ, lời giải | Nhóm dự án | Của nhóm. |

## Hình, thí nghiệm, âm thanh

| Tài nguyên | Tác giả | Giấy phép |
|---|---|---|
| Mọi hình minh hoạ và thí nghiệm ảo (`js/illustrations*.js`, `js/*-lab.js`, …) | Nhóm dự án, vẽ bằng mã SVG/canvas | Của nhóm |
| Âm thanh hiệu ứng | Tạo bằng Web Audio trong mã | Của nhóm |
| Giọng đọc | Bộ đọc của trình duyệt (Web Speech API) | Không kèm tệp âm thanh |
| Mô hình 3D | Chưa có | — |

## Thư viện và phông chữ

| Tên | Tác giả | Đường dẫn | Giấy phép |
|---|---|---|---|
| QR Code Generator 2.0.4 (`js/vendor/qrcode.js`) | Kazuhiko Arase | https://www.npmjs.com/package/qrcode-generator | MIT |
| Be Vietnam Pro | Lâm Bảo, Tony Le, ViệtAnh Nguyễn | https://fonts.google.com/specimen/Be+Vietnam+Pro | SIL OFL 1.1 |
| Literata | TypeTogether | https://fonts.google.com/specimen/Literata | SIL OFL 1.1 |
| Gentium Plus | SIL International | https://fonts.google.com/specimen/Gentium+Plus | SIL OFL 1.1 |
| esbuild (chỉ dùng khi đóng gói, không chạy trên máy học sinh) | Evan Wallace | https://esbuild.github.io | MIT |

Dịch vụ: Cloudflare Pages + D1 (máy chủ), Google Gemini API (trợ lí giải thích, chỉ khi nhà trường bật).

## Bộ hình 3D cá heo và dụng cụ (img/hinh/)

Dựng riêng cho EduVerse ngày 23/12/2026 bằng Blender, do AI (Claude) viết mã dựng hình (tools/hinh-3d/) theo yêu cầu của giáo viên hướng dẫn. Giáo viên gửi một ảnh nhân vật trên Pinterest để tham khảo phong cách 3D (thân tròn, mắt to, ánh sáng mềm); không dùng ảnh đó và không sao chép nhân vật trong ảnh.

Đã thử bản màu cam pha trắng; giáo viên hướng dẫn chọn giữ bản màu xanh.

## Mẫu câu giao tiếp trong lớp

Phụ lục Common Classroom English và bộ câu Halo Class do giáo viên hướng dẫn cung cấp. Câu theo môn do AI (Claude) viết mới, tham khảo cách dùng trong tài liệu tập huấn dạy Hoá học, Toán, Tin học bằng tiếng Anh; không chép nguyên tài liệu. Cách đọc bằng chữ Việt là bản nháp.

## Phông chữ (fonts/)

Nunito (The Nunito Project Authors) và Andika (SIL International), giấy phép SIL Open Font License 1.1, lấy từ gói Fontsource.

## Cách đọc gần đúng kiểu tiếng Việt và micro chấm độ chuẩn (bản 2.13)

| Mục | Nguồn | Giấy phép |
|---|---|---|
| `js/data/doc-viet.js` (morning → mo-ninh) | Sinh bằng `tools/tao-phien-am-viet.py` từ CMU Pronouncing Dictionary, Carnegie Mellon University — https://github.com/cmusphinx/cmudict | BSD 2 điều khoản. Quy tắc chuyển sang chữ Việt do dự án viết; chờ giáo viên tiếng Anh duyệt |
| `js/speak-check.js` | Dự án tự viết (repo MinhLinhTinhcode/eduverse-khkt bản 3.0), dùng Web Speech API có sẵn trong trình duyệt | Của dự án |

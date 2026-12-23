# CREDITS — Nguồn và giấy phép

Bản trong app: trang **Nguồn học liệu** (`#/nguon-hoc-lieu`, mã ở `js/sources.js`). Hai nơi phải khớp nhau.
Quy tắc (CLAUDE.md mục 11): không rõ giấy phép thì không dùng.

## Nội dung

| Phần trong app | Nguồn | Giấy phép / tình trạng |
|---|---|---|
| Tên bài, mục tiêu (Tin 9, Toán 8–9, KHTN 9) | SGK Kết nối tri thức với cuộc sống, NXB Giáo dục Việt Nam | Chỉ dùng tên bài và mục tiêu; lời văn biên soạn lại. Một số bài còn giữ số trang, số hình: cần rà hoặc xin phép. |
| Từ vựng Toán 6–9 (`js/data/vocab-toan.js`) | Tài liệu hướng dẫn dạy học Toán bằng tiếng Anh cấp THCS, Bộ GD&ĐT (2026), phần Key Vocabulary | Chưa có văn bản cho phép đăng công khai. |
| Câu giáo viên nhóm "Phụ lục", nhãn A2/B1/B2 (`js/phrases.js`) | Appendix – Common Classroom English (tài liệu tập huấn, 2026) | Chưa có văn bản cho phép đăng công khai. |
| Câu giao tiếp khác, thuật ngữ, câu ví dụ, lời giải | Nhóm dự án | Của nhóm. |
| Cách đọc gần đúng kiểu tiếng Việt (`js/data/doc-viet.js`, morning → mo-ninh) | Sinh bằng `tools/tao-phien-am-viet.py` từ CMU Pronouncing Dictionary, Carnegie Mellon University — https://github.com/cmusphinx/cmudict | BSD 2 điều khoản (cho phép dùng, ghi nguồn). Quy tắc chuyển sang chữ Việt do nhóm viết. |

## Hình, thí nghiệm, âm thanh

| Tài nguyên | Tác giả | Giấy phép |
|---|---|---|
| Mọi hình minh hoạ và thí nghiệm ảo (`js/illustrations*.js`, `js/*-lab.js`, …) | Nhóm dự án, vẽ bằng mã SVG/canvas | Của nhóm |
| Âm thanh hiệu ứng | Tạo bằng Web Audio trong mã | Của nhóm |
| Giọng đọc | Bộ đọc của trình duyệt (Web Speech API) | Không kèm tệp âm thanh |
| Mô hình 3D: máy phát điện, phân tử alkane, DNA (`js/model3d.js`) | Nhóm dự án, dựng hình bằng mã (không dùng tệp mô hình ngoài, không glTF) | Của nhóm |
| Hình nhỏ thẻ từ khoá (`js/lab-specs.js`) | Nhóm dự án, vẽ bằng mã SVG | Của nhóm |

## Thư viện và phông chữ

| Tên | Tác giả | Đường dẫn | Giấy phép |
|---|---|---|---|
| Be Vietnam Pro | Lâm Bảo, Tony Le, ViệtAnh Nguyễn | https://fonts.google.com/specimen/Be+Vietnam+Pro | SIL OFL 1.1 |
| Literata | TypeTogether | https://fonts.google.com/specimen/Literata | SIL OFL 1.1 |
| Gentium Plus | SIL International | https://fonts.google.com/specimen/Gentium+Plus | SIL OFL 1.1 |
| esbuild (chỉ dùng khi đóng gói, không chạy trên máy học sinh) | Evan Wallace | https://esbuild.github.io | MIT |
| three.js r170 — bản rút gọn `js/vendor/three-lite.js` (chỉ tải khi bấm Xem 3D; dựng lại bằng `tools/build-three.mjs`) | three.js authors | https://threejs.org · https://github.com/mrdoob/three.js | MIT (giữ nguyên dòng giấy phép đầu tệp) |

Dịch vụ: Cloudflare Pages + D1 (máy chủ), Google Gemini API (trợ lí giải thích, chỉ khi nhà trường bật).

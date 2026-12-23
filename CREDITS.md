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
| Nunito (chữ, đặt sẵn trong `fonts/`) | The Nunito Project Authors | https://github.com/googlefonts/nunito (gói Fontsource) | SIL OFL 1.1 (`fonts/OFL-Nunito.txt`) |
| Andika (phiên âm, đặt sẵn trong `fonts/`) | SIL International | https://software.sil.org/andika/ (gói Fontsource) | SIL OFL 1.1 (`fonts/OFL-Andika.txt`) |
| QR Code Generator (`js/vendor/qrcode.js`) | Kazuhiko Arase | https://github.com/kazuhikoarase/qrcode-generator | MIT |
| esbuild (chỉ dùng khi đóng gói, không chạy trên máy học sinh) | Evan Wallace | https://esbuild.github.io | MIT |
| three.js r170 — bản rút gọn `js/vendor/three-lite.js` (chỉ tải khi bấm Xem 3D; dựng lại bằng `tools/build-three.mjs`) | three.js authors | https://threejs.org · https://github.com/mrdoob/three.js | MIT (giữ nguyên dòng giấy phép đầu tệp) |

Dịch vụ: Cloudflare Pages + D1 (máy chủ), Google Gemini API (trợ lí giải thích, chỉ khi nhà trường bật).

## Bộ hình 3D cá heo và dụng cụ (img/hinh/)

Dựng riêng cho EduVerse ngày 23/12/2026 bằng Blender, do AI (Claude) viết mã dựng hình (`tools/hinh-3d/`) theo yêu cầu của giáo viên hướng dẫn, trong bản remix `buimai123/eduverse-khkt` (phiên bản 2.0) rồi đưa vào bản chính ở phiên bản 3.0. Ảnh tham khảo phong cách 3D không được dùng và không sao chép nhân vật trong ảnh.

## Mẫu câu giao tiếp trong lớp (js/phrases.js, js/talk.js, js/data/cau-lop.js)

Phụ lục Common Classroom English và bộ câu Halo Class do giáo viên hướng dẫn cung cấp. Câu theo môn do AI (Claude) viết mới, tham khảo cách dùng trong tài liệu tập huấn; không chép nguyên tài liệu. Cách đọc bằng chữ Việt là bản nháp, chờ giáo viên tiếng Anh duyệt. Lấy từ bản remix 2.0.

## Đường dẫn SGK gốc (js/data/sgk-links.js)

Trang tập huấn của NXB Giáo dục Việt Nam (taphuan.nxbgd.vn). App chỉ mở sách ở thẻ mới, không chép và không nhúng sách.

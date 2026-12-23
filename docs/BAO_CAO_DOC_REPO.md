# Báo cáo đọc repo EduVerse (chưa sửa mã)

Ngày: 23/12/2026 · Phạm vi: nhánh `main` tại commit `6484605` (22/12/2026) · Thực hiện theo mục "BÂY GIỜ" của `CLAUDE.md`.

Chỉ đọc tệp trong repo. Chưa chạy thử trên trang thật, chưa xem dữ liệu trong D1, chưa thử trên điện thoại thật.
Những ý ghi **[CẦN KIỂM TRA]** là suy luận từ mã, chưa xác nhận bằng chạy thử.

---

## (a) Sơ đồ cấu trúc hiện tại

```
eduverse-khkt/                       (Cloudflare Pages phục vụ TOÀN BỘ thư mục này: pages_build_output_dir = ".")
├── index.html                       nạp css/styles.css + MỘT bundle js/eduverse.<hash>.js (+ Google Fonts)
├── index.html.bak                   bản cũ, còn được phục vụ công khai
├── sw.js, manifest.webmanifest      PWA: mạng trước, mất mạng mới dùng bản lưu
├── _headers                         index.html no-cache; js/eduverse.* cache 1 năm (immutable)
├── _routes.json                     chỉ /api/* chạy qua Functions
├── wrangler.toml                    tên dự án, liên kết D1 "eduverse-db" (không có bí mật)
├── css/styles.css                   326 KB (65 KB nén), một tệp; phần chế độ tối sinh tự động ở cuối
├── js/                              87 tệp mã nguồn + bundle
│   ├── eduverse.ffb2014afc.js       4,94 MB, ~1,55 MB sau gzip — gồm MỌI mã + MỌI bài học
│   ├── app.js                       định tuyến #/…, trình đọc sách 2 trang, popup từ vựng, trang chủ, menu 13 mục
│   ├── roles.js                     chế độ Học sinh / Giáo viên (khi chưa đăng nhập: chỉ là cờ trên máy)
│   ├── auth.js, cloud.js            tài khoản trên máy + đồng bộ khoá sgk.* lên /api/data
│   ├── grade.js                     khối lớp đã chọn; định dạng số K/M/B
│   ├── practice.js, duo.js, review.js, games.js   luyện tập, học nhanh, ôn giãn cách, trò chơi
│   ├── coins.js, quests.js, levels.js, fx.js       xu, thành tựu, nhiệm vụ, cấp độ, hiệu ứng
│   ├── friends.js, groups.js, social.js, classroom.js   bạn bè, nhắn tin, nhóm, diễn đàn, cuộc thi, lớp học
│   ├── talk.js, phrases.js, notebook.js, ai.js     giao tiếp lớp học, sổ từ, trợ lí AI
│   ├── 43 tệp thí nghiệm 2D         optics-*, circuit-*, em-*, mol-*, chem-*, gen-*, gene-*, earth-*, energy-*, …
│   └── data/                        68 tệp nội dung, mỗi tệp tự gán vào window.TEXTBOOK
│       ├── catalog.js               lớp → môn → chương → bài (cờ available)
│       ├── lesson-khtn9-bai1…41.js, lesson-tin9-*.js, lesson-toan9-chuong-*.js
│       ├── glossary.js, vocab-toan.js (từ vựng Toán 6–9), ai-bank.js
├── functions/api/[[path]].js        ~1.100 dòng, 84 route (tài khoản, dữ liệu, xếp hạng, diễn đàn, nhắn tin, nhóm, cuộc thi, AI…)
├── db/                              schema.sql (28 bảng) + 3 tệp seed (~2,1 MB, có bản sao nội dung bài học)
├── scripts/make_seed.js             sinh seed SQL từ js/data
├── 1_js_data/, 2_js/, 3_goc/        bản sao cũ của mã và index.html (~2,1 MB), không dùng khi chạy
└── *.js, styles.css ở thư mục gốc   bản sao lẻ của tệp trong js/ và css/ (tải tay nhầm chỗ)
```

**Luồng chạy:** `index.html` → bundle → `app.js` đọc `#/…` → lấy bài từ `window.TEXTBOOK.lessons` (đã nằm sẵn trong bundle)
→ dựng trang. Dữ liệu cá nhân ở localStorage (khoá `sgk.*`, có tiền tố theo tài khoản); nếu đăng nhập thì đồng bộ qua `GET/PUT /api/data`.
Máy chủ kiểm tra quyền bằng cột `role` và `is_admin` trong bảng `users` (`rankOf`, dòng ~160).

**Đối chiếu nhanh với CLAUDE.md**

| Yêu cầu | Hiện trạng |
|---|---|
| Bài học 7 bước, khung POE | Chưa có; bài là trang sách + luyện tập sau bài |
| Thang song ngữ 4 bậc (`supportLevel`) | Chỉ có công tắc bật/tắt tiếng Anh; tiếng Việt luôn đi trước |
| Chấm riêng điểm môn / điểm tiếng Anh | Chưa có; XP gộp chung |
| Mỗi bài một JSON có schema, `reviewStatus` | Nội dung là JS gắn vào `window`, không có schema, không có trạng thái duyệt |
| Giao diện chung cho thí nghiệm | Mỗi tệp lab tự làm; có `selfTest` ở vài tệp, chưa có bộ kiểm thử |
| Mô hình 3D | Không có |
| Menu 4 mục | 13 mục |
| `CREDITS.md`, `NHAT_KY.md`, bản in A4, `aiPolicy` | Chưa có |

---

## (b) 10 rủi ro lớn nhất

| # | Rủi ro | Tệp | Vì sao nghiêm trọng |
|---|---|---|---|
| 1 | **Lỗi khoa học trong thí nghiệm, không có kiểm thử.** Mạch Hình 11.1: bóng ghi 2,5 V nhưng mô phỏng cho chịu ~6,1 V (R1 = 6 Ω, bóng 6,25 Ω, nguồn 12 V), định mức `vr: 7`; ampe kế để rời. Đèn trong khay mặc định `vr: 12` với 6,25 Ω. | `js/circuit-ui.js` (PRESETS.h111, hàm `mk`), `js/circuit-lab.js` | Giám khảo dễ hỏi; mâu thuẫn quy tắc "không cho linh kiện vượt định mức". Không có thư mục kiểm thử nên lỗi tương tự ở lab khác chưa được rà. |
| 2 | **Tải lần đầu ~1,55 MB nén**, gấp ~5 lần ngân sách 300 KB; mọi bài và lab nằm trong một bundle. | `index.html`, `js/eduverse.*.js` | Máy 3 GB RAM, mạng yếu tải chậm; không thể "tải theo môn và bài". |
| 3 | **Nội dung gắn vào mã**, không có schema, không có `reviewStatus`; bài nào trong `catalog.js` có `available: true` là hiện ngay cho học sinh, kể cả bài chưa ai duyệt. | `js/data/lesson-*.js`, `js/data/catalog.js` | Trái quy tắc "chỉ bài approved mới hiện"; giáo viên không sửa được nếu không biết lập trình. |
| 4 | **Hai nguồn nội dung có thể lệch nhau**: bài học vừa nằm trong `js/data`, vừa được sao vào D1 qua `db/seed_lesson_bodies.sql` (route `GET /lessons`, hiện app không gọi). | `db/seed_*.sql`, `scripts/make_seed.js`, `functions/api/[[path]].js` (~dòng 297) | Sửa một nơi, quên nơi kia; dễ đưa nhầm bản cũ vào hồ sơ. |
| 5 | **Mạng xã hội bật mặc định cho trẻ em**: diễn đàn, nhắn tin, kết bạn, nhóm chat, cửa hàng; menu có sẵn. | `js/friends.js`, `js/groups.js`, `js/social.js`, `js/app.js` (menu ~dòng 1664) | Trái mục 9 CLAUDE.md; cần người kiểm duyệt liên tục. |
| 6 | **Bảng xếp hạng công khai không cần đăng nhập** và cho phép lưu đệm công khai 60 giây. | `functions/api/[[path]].js` (`GET /leaderboard`, `GET /rank/more`, ~dòng 321–333) | Lộ biệt danh và điểm ra ngoài lớp. Các route khác (diễn đàn, hồ sơ, nhóm…) đều đã đòi đăng nhập. |
| 7 | **Chế độ Giáo viên khi chưa đăng nhập chỉ là cờ trên máy**, học sinh tự bật được; trên màn hình dưới 768 px nút này bị ẩn. | `js/roles.js` (~dòng 23–40), `css/styles.css` (`.role`) | Học sinh có thể xem phần dành cho giáo viên (đáp án, công cụ) **[CẦN KIỂM TRA từng trang]**; giáo viên dùng điện thoại lại không tìm thấy nút. Phần trên máy chủ thì đã kiểm tra quyền đúng. |
| 8 | **Cả thư mục gốc được phục vụ công khai**: `db/*.sql` (lược đồ 28 bảng), `scripts/`, `index.html.bak`, `1_js_data/`, `2_js/`, `3_goc/`, các tệp lẻ ở gốc. | `wrangler.toml` (`pages_build_output_dir = "."`) | Lộ cấu trúc dữ liệu; bản cũ có thể bị mở nhầm; repo rối khi tải tay. **[CẦN KIỂM TRA]** xem Pages có chặn thư mục `functions/` hay không. |
| 9 | **Dữ liệu trẻ em và bên thứ ba**: đồng bộ đám mây chưa có bước đồng ý của phụ huynh; chưa có chức năng xem/tải về dữ liệu (đã có xoá tài khoản); Google Fonts nhận địa chỉ IP của học sinh; `POST /ai/explain` gửi từ và ngữ cảnh tới Gemini. | `js/cloud.js`, `index.html` (dòng ~19), `functions/api/[[path]].js` (`/ai/explain`) | Luật 91/2025/QH15 yêu cầu người đại diện thực hiện quyền dữ liệu của trẻ; mục 9 CLAUDE.md. |
| 10 | **Bản quyền và nguồn**: chưa có `CREDITS.md`, chưa có trang nguồn học liệu; nhiều bài giữ số trang, số hình SGK; một phần từ vựng Toán và câu giáo viên trùng tài liệu tập huấn mà không ghi nguồn; có lỗi chép (mất công thức trong câu ví dụ Toán 9 bài 1, "system of equations" dịch thành "phương trình"). | `js/data/vocab-toan.js`, `js/phrases.js`, `js/data/lesson-*.js` | Rủi ro pháp lý và rủi ro bị trừ điểm khi dự thi. |

Hai điểm vận hành nên biết thêm:
- **Tải tay lên GitHub dễ ra trang trắng** nếu `index.html` lên trước bundle; repo có bản sao lẻ ở gốc do tải nhầm chỗ.
- **Tiến độ người dùng** nằm trong khoảng 31 khoá `sgk.*` khác nhau; mọi thay đổi định dạng đều phải có bước chuyển đổi, nếu không sẽ mất tiến độ (trái mục 2 CLAUDE.md).

---

## (c) Đề xuất chuyển dữ liệu từng bước

Nguyên tắc: mỗi bước chạy độc lập, bản đang chạy không hỏng, có cách quay lại.

| Bước | Việc làm | Tiêu chí hoàn thành |
|---|---|---|
| 0 | **Dọn repo, không đổi tính năng**: chuyển `1_js_data/`, `2_js/`, `3_goc/`, tệp lẻ ở gốc, `index.html.bak` ra khỏi thư mục phục vụ (hoặc xoá sau khi đối chiếu); đặt `pages_build_output_dir` về một thư mục riêng (ví dụ `public/`). | Trang chạy như cũ; `db/`, `scripts/` không mở được từ trình duyệt. |
| 1 | **Khoá tiến độ**: ghi danh sách khoá `sgk.*`, viết hàm `migrate(version)` chạy một lần khi mở app, kèm kiểm thử nạp dữ liệu mẫu cũ. | Dữ liệu mẫu của bản 53 mở trên bản mới: XP, xu, bài đã học, sổ từ giữ nguyên. |
| 2 | **Schema bài học** (JSON Schema theo mục 7 CLAUDE.md). Trường mới để tuỳ chọn; mặc định `reviewStatus: "draft"`, `teachingMode: "M1"`. Thêm bước kiểm tra schema khi build. | Build báo lỗi khi bài thiếu trường bắt buộc. |
| 3 | **Xuất nội dung sang JSON**: công cụ đọc `js/data/lesson-*.js` → `content/<môn><lớp>/<id>.json`, giữ nguyên khối hiện có trong `steps[]`, tách `terms[]` từ glossary. Thử 1 bài trước (KHTN 9 bài 6), so ảnh chụp 360 px và 1280 px trước/sau. | Hai ảnh giống nhau; schema hợp lệ. |
| 4 | **Tải theo bài**: app chỉ nạp `catalog` + mã lõi; mở bài nào mới tải JSON và lab của bài đó. Bỏ bản sao nội dung trong D1 hoặc sinh tự động từ JSON (một nguồn duy nhất). | Mã tải lần đầu ≤ 300 KB nén, đo bằng bản build. |
| 5 | **Cổng duyệt**: chỉ hiện bài `approved`; trong thời gian chuyển tiếp dùng cờ tạm để bài cũ vẫn hiện, gắn nhãn "Đang chờ giáo viên duyệt". Chỉ tài khoản giáo viên đã xác minh trên máy chủ mới đổi được trạng thái. | Học sinh không thấy bài `draft` khi tắt cờ tạm. |
| 6 | **Giao diện thí nghiệm chung** `mount / setLanguageLevel / getObservations / reset / destroy`: bọc lab cũ bằng lớp tương thích, rồi tách hàm tính toán thuần + ≥ 5 bộ số kiểm thử, bắt đầu từ mạch điện và quang học. | Kiểm thử chạy được bằng `node`; lab bài 11 không cho bóng vượt định mức. |
| 7 | **Thang song ngữ 4 bậc**: thêm `supportLevel`, ánh xạ công tắc cũ (tắt tiếng Anh → Bậc 1, bật → Bậc 2). | Người dùng cũ không mất cài đặt. |
| 8 | **An toàn trẻ em**: tắt mạng xã hội theo mặc định, xếp hạng chỉ trong lớp, màn hình đồng ý của phụ huynh trước khi đồng bộ, xem/tải về/xoá dữ liệu, tự lưu phông chữ. | API xếp hạng trả 401 khi chưa đăng nhập; không còn yêu cầu tới máy chủ Google khi mở trang. |

Đề nghị thứ tự: **0 → 1 → 8 (phần dễ: 401, ẩn menu) → 2 → 3 → 4 → 5 → 6 → 7**. Giai đoạn 1 trong tệp đánh giá (sửa lỗi) có thể làm song song với bước 0–1 vì không đổi định dạng dữ liệu.

## Câu hỏi cho nhóm

1. Trị số R1, R2, R3 của mạch Hình 11.1 trong SGK là bao nhiêu? Nếu sách không cho, đồng ý dùng 24, 36, 48 Ω với bóng 2,5 V – 0,4 A?
2. Có muốn đổi thư mục phục vụ sang `public/` (bước 0) không? Việc này đổi cách tải tay lên GitHub.
3. Ai là giáo viên bộ môn sẽ đặt `reviewStatus = "approved"` cho từng môn?

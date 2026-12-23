# NHẬT KÝ DỰ ÁN

Mỗi lần làm việc ghi: ngày, việc học sinh quyết định, việc AI hỗ trợ, kết quả thử (CLAUDE.md mục 12).

## 23/12/2026 — Prompt tổng và Giai đoạn 1 (sửa lỗi, khoá an toàn)

**Học sinh quyết định**
- Nâng cấp theo tệp "Đánh giá EduVerse và bộ prompt nâng cấp"; làm prompt tổng trước, rồi Giai đoạn 1.
- Cho phép AI đẩy mã lên nhánh riêng trên GitHub.

**AI hỗ trợ (Claude)**
- Lưu prompt tổng vào `CLAUDE.md`; viết báo cáo đọc repo `docs/BAO_CAO_DOC_REPO.md`.
- Giai đoạn 1, mục 1–11 (chi tiết ở `docs/GIAI_DOAN_1.md`), phiếu phản biện `docs/PHAN_BIEN_KHTN9_BAI11.md`.

**Kết quả thử**
- `npm test`: 13/13 đạt (mạch điện bài 11, bóng vượt định mức, quá thang đo; API xếp hạng 401 và chỉ trong lớp).
- `tests/e2e-giai-doan-1.mjs` ở 360 px và 1280 px: 26/26 đạt, không lỗi bảng điều khiển.
- Mở thử 229 trang của app: không trang trống, không lỗi.

**Chưa làm được / cần người thật**
- Trị số R1, R2, R3 trong SGK chưa được xác nhận (đang dùng 24, 36, 48 Ω theo đề xuất trong tệp đánh giá).
- Chưa thử trên điện thoại thật và trên trang thật sau khi gộp.
- Service worker: trình duyệt nhúng trong ứng dụng Claude không đăng ký được (lỗi của trình duyệt đó); chưa thử lại trên Chrome điện thoại.

## 23/12/2026 (chiều) — Sửa lỗi theo "Báo cáo kiểm thử EduVerse 23/12/2026"

**Học sinh quyết định:** làm tiếp và cho AI tự đẩy lên GitHub.

**AI hỗ trợ (Claude):** sửa các lỗi ở mục 2.2 của báo cáo:
- Bảng Punnett: tỉ lệ kiểu gene giữ thứ tự AA : Aa : aa → (1 : 2 : 1) (`js/gen-lab.js`, `js/mol-w37.js`).
- Tính lượng kẽm và HCl: báo "vượt vạch chia 300 mL" hai thứ tiếng (`js/chem-lab.js`).
- Chì với HCl, H₂SO₄ loãng: mô tả phản ứng gần như dừng do lớp muối ít tan [CẦN GIÁO VIÊN DUYỆT] (`js/chem-lab.js`).
- Công suất định mức: quá 1,2 lần định mức thì báo thiết bị đã cháy (`js/circuit-power.js`).
- Học nhanh: bỏ trừ tim, câu sai được hỏi lại một lần, không dừng phiên (`js/duo.js`).
- Gỡ mọi liên kết tới diễn đàn, tin nhắn, bạn bè, cửa hàng ở mọi trang khi công tắc OFF bật (`js/app.js`).
- Thẻ bài ở trang chủ mở trang đọc bài, không mở thẳng Học nhanh (`js/app.js`).
- 360 px: trang chủ hết tràn ngang; chữ nội dung bài ≥ 16 px; nút trong bài và thí nghiệm cao ≥ 44 px (`css/styles.css`).
- Lắp mạch bổ sung DNA: nhãn 5′/3′ hai đầu, chú thích hai mạch ngược chiều (`js/mol-w38.js`).

**Kết quả thử:** `npm test` 20/20 đạt; `tests/e2e-sua-loi-23-12.mjs` 9/9 đạt; `tests/e2e-giai-doan-1.mjs` 26/26 đạt; mở 223 trang không lỗi.

**Chưa làm (để giai đoạn sau):** lối vào Góc giáo viên và nghe câu trong ≤ 3 chạm; lọc bài theo môn khi giao bài; câu tiếng Anh > 15 từ; câu tự kiểm tra cho Toán 9; tự lưu phông chữ; giảm dung lượng tải.

## 23/12/2026 — Mỗi màn hình một việc

- **Học sinh quyết định:** bỏ Bạn bè, Nhóm, Thử thách; bỏ Luyện tập khỏi thanh dưới; lộ trình phải nằm trong sách (Học → mục lục chương → đọc bài), không nhảy thẳng vào làm bài.
- **AI hỗ trợ:** trang Học chỉ còn "Đọc tiếp" + "Sách của bạn"; mục lục môn chỉ còn danh sách chương/bài với một nút "Đọc bài" (bỏ chế độ Lộ trình kiểu trò chơi, bỏ thanh Luyện tập và xếp hạng); trang bài bỏ dải Khởi động và tab Trò chơi/Xếp hạng; thanh dưới: Học, Giao tiếp, Xếp hạng, Tôi; chặn #/nhom, #/cuoc-thi, #/ban-be. Thêm Góc giáo viên (2 việc: Nói tiếng Anh trong lớp; Giao bài và chấm điểm), giao bài lọc theo lớp và theo môn.
- **Kết quả thử:** npm test 20/20; e2e Giai đoạn 1 26/26; e2e sửa lỗi 9/9; e2e mỗi màn một việc 16/16; quét 112 trang không lỗi; xem ảnh 360 px và 1280 px.
- **Còn mở:** Xếp hạng theo lớp đang dựa vào nhóm (đã tắt) nên chỉ còn hiện bản thân — chờ quyết định giữ hay bỏ.

## 23/12/2026 — Giai đoạn 2: Khung thí nghiệm ảo; bật lại Cửa hàng

- **Học sinh quyết định:** bật lại Cửa hàng (mục menu bên và trang #/cua-hang; thanh dưới vẫn giữ "Tôi"); làm tiếp Giai đoạn 2 theo tệp đánh giá.
- **AI hỗ trợ:** viết khung thí nghiệm dùng chung (`js/lab-kit.js`), hàm tính thuần (`js/lab-models.js`), 3 thí nghiệm mẫu (`js/lab-specs.js`) thay cho bản cũ ở Bài 6, 11, 19; kiểm thử; phiếu phản biện bộ môn trong `docs/GIAI_DOAN_2.md`.
- **Kết quả thử:** npm test 31/31; e2e Giai đoạn 2 36/36 (cảm ứng, bàn phím, CSV, hạt giống, 360 px); e2e Giai đoạn 1 26/26; e2e sửa lỗi 9/9; e2e mỗi màn một việc 16/16; quét 113 trang không lỗi.
- **Chờ giáo viên duyệt:** chiết suất "thuỷ tinh crown" (1,5 hay 1,52); bộ điện trở 10/20/40 Ω – 5 W; phương trình Fe + AgNO₃.

## 23/12/2026 — Sửa chế độ tối; Cài đặt có Âm thanh, Giọng đọc; bỏ Xếp hạng Yêu thích/Đóng góp

- **Học sinh quyết định:** giao diện tối xấu cần sửa; Cài đặt thêm chọn âm thanh, giọng, tốc độ; đưa Hồ sơ vào Cài đặt; bỏ bảng Yêu thích và Đóng góp ở Xếp hạng.
- **AI hỗ trợ:** tìm ra nguyên nhân chế độ tối hỏng: công cụ `tools/dark.py` tách bộ chọn `.page :is(p, li, …)` theo dấu phẩy làm hỏng cả khối CSS tối (lỗi có từ bản d6af555). Sửa công cụ tách đúng, thêm luật nền màu đậm + chữ trắng, nền mực + chữ trắng (thông báo). Thêm `js/prefs.js` (kiểu âm thanh, âm lượng, giọng đọc, tốc độ) và trang `#/cai-dat` 4 tab: Hồ sơ, Âm thanh, Giọng đọc, Giao diện. Thanh bên: "Hồ sơ" đổi thành "Cài đặt"; #/tai-khoan cũ vẫn mở được.
- **Kết quả thử:** dò tương phản chế độ tối ở 10 trang: chỉ còn biểu tượng cảm xúc (không phải chữ); e2e Cài đặt 19/19; các bộ e2e cũ vẫn đạt.

## 23/12/2026 — Giai đoạn 3: Thang song ngữ 4 bậc và luyện nói

- **Học sinh quyết định:** làm tiếp Giai đoạn 3 theo tệp đánh giá cho 3 bài mẫu (Bài 6, 11, 19).
- **AI hỗ trợ:** thêm 3 bước Từ khoá, Nói, Kiểm tra nhanh vào khung thí nghiệm; thang 4 bậc; 8 từ khoá/bài có hình tự vẽ, phiên âm, câu mẫu; ghép câu theo số liệu; ghi âm trên máy và nghe lại cạnh câu mẫu; tự đánh giá 3 tiêu chí; nhận dạng giọng nói tuỳ chọn; gói phát âm; 3 lỗi thường gặp/bài; điểm môn học và tiếng Anh lưu riêng; gợi ý lên bậc. Chi tiết và phiếu phản biện: `docs/GIAI_DOAN_3.md`.
- **Kết quả thử:** npm test 35/35; e2e Giai đoạn 3 31/31 (Bậc 1 từ chối micro học trọn bằng cách viết; Bậc 4 học trọn bằng cách nói); e2e Giai đoạn 1, 2, mỗi màn một việc, Cài đặt vẫn đạt; quét 113 trang không lỗi.
- **Chưa thử được:** micro, loa, giọng đọc và nhận dạng giọng nói thật trên điện thoại.

## 23/12/2026 — Sách chia chủ đề → bài; luyện tập trong bài; Giai đoạn 4: Mô hình 3D

- **Học sinh quyết định:** phân luồng rõ, ít chữ: mở sách chỉ thấy chủ đề, bấm chủ đề mới thấy bài; luyện tập nằm trong bài. Làm tiếp Giai đoạn 4.
- **AI hỗ trợ:** trang sách 2 màn (chủ đề → bài, địa chỉ `#/khtn-9/chu-de-N`); tab bài đổi thành "Đọc bài" / "Luyện tập"; trang cuối của bài có nút "Luyện tập ✏️". Giai đoạn 4: trình xem 3D dùng chung (tải Three.js rút gọn khi bấm), 3 mô hình dựng bằng mã (máy phát điện Bài 14, lắp alkane Bài 23, DNA Bài 38), bản 2D thay thế, giải phóng bộ nhớ khi đóng. Sửa lỗi phép đặt trục làm DNA thành xoắn trái (phát hiện khi soát, đã có kiểm thử). Chi tiết: `docs/GIAI_DOAN_4.md`.
- **Kết quả thử:** npm test 40/40; e2e Giai đoạn 4 42/42 (60 khung/giây, < 2 MB, giải phóng bộ nhớ, bản 2D khi không có WebGL); e2e luồng sách 17/17; các bộ e2e cũ vẫn đạt.
- **Chờ giáo viên duyệt:** nội dung từng mô hình (phiếu trong `docs/GIAI_DOAN_4.md`).

## 23/12/2026 — Giai đoạn 5: Giáo viên dùng một tay trên điện thoại

- **Học sinh quyết định:** làm tiếp theo prompt dự án (Giai đoạn 5).
- **AI hỗ trợ:** Góc giáo viên 5 việc (`js/teacher.js`): Nói ngay (tìm không dấu, lọc A2/B1/B2, 6 tình huống, câu hay dùng, nghe chậm/thường), Thẻ tiết dạy M1/M2 (in A4, xuất Word, thẻ cặp đôi A/B), Trình chiếu (ẩn đáp án tới khi giáo viên bấm), Giao bài chọn môn trước, Minh chứng (tiết đã xác nhận / 35, không tên học sinh, câu mẫu sinh hoạt tổ). Gỡ trợ lí AI dùng khoá API trên trình duyệt. Chi tiết: `docs/GIAI_DOAN_5.md`.
- **Kết quả thử:** npm test 45/45; e2e Giai đoạn 5 41/41 (tìm và phát một câu < 10 giây; Nói ngay chạy khi mất mạng); các bộ e2e cũ vẫn đạt.
- **Chờ duyệt:** mức A2/B1/B2 của câu mới; số hiệu tiêu chí Thông tư 94; có giữ trợ lí AI (chạy qua máy chủ) hay không.

## 23/12/2026 — Luyện nói có micro kiểm tra phát âm; chỉnh "mỗi màn hình một việc"

- **Học sinh quyết định:** thêm tính năng nói vào micro để biết nói có chuẩn không; nhắc lại nguyên tắc mỗi màn hình một việc.
- **AI hỗ trợ:** `js/speak-check.js` (so khớp từng từ câu mẫu với câu máy nghe được, tô xanh/vàng/đỏ, % "máy nghe được", không chấm điểm cứng; ưu tiên nhận dạng ngay trên máy, nếu phải gửi tới hãng trình duyệt thì hỏi đồng ý); trang `#/luyen-noi` (màn 1 chọn bộ câu, màn 2 một câu) thay "Giao tiếp" trên thanh dưới; bước Nói trong thí nghiệm chia 3 việc nhỏ Ghép câu · Nói · Viết; Minh chứng chia 3 tab; Cài đặt → Giọng đọc có công tắc nhận dạng giọng nói.
- **Kết quả thử:** npm test 50/50; e2e Luyện nói 21/21 (giả lập bộ nhận dạng); e2e Giai đoạn 2, 3, 5 vẫn đạt.
- **Chưa thử được:** micro và nhận dạng giọng nói thật (máy thử không có micro); độ chính xác của dịch vụ nhận dạng với giọng học sinh Việt Nam.

## 23/12/2026 — Giai đoạn 6: Kiểm chứng và mở rộng

- **Học sinh quyết định:** làm tiếp theo prompt dự án (Giai đoạn 6), giữ mỗi màn hình một việc.
- **AI hỗ trợ:** bài đo trước – sau ẩn danh (mã DO1, giáo viên dán mã ra bảng và CSV); 5 chỉ số học tập trên máy, chỉ tạo mã gửi khi đồng ý; tab Ngoại tuyến (tải trước theo phần, dung lượng, báo bản mới); công cụ kiểm tra nội dung; trình soạn bài 6 bước cho giáo viên; 3 bài mẫu KHTN lớp 6, 7, 8 (chờ duyệt). Chi tiết: `docs/GIAI_DOAN_6.md`, `docs/HUONG_DAN_SOAN_BAI.md`.
- **Kết quả thử:** npm test 56/56; e2e Giai đoạn 6 34/34; các bộ e2e cũ vẫn đạt.
- **Chưa thử được:** bài đo với lớp thật; ngoại tuyến trên điện thoại thật.

## 23/12/2026 — Luyện nói bớt khắt khe, có màu độ chuẩn và cách đọc kiểu Việt

- **Học sinh quyết định:** phần nghe phát âm quá khắt khe; muốn hiện độ chuẩn bằng màu (≥ 80% xanh lá, 60–79% vàng, < 60% đỏ "chưa chuẩn"), có phiên âm kiểu tiếng Việt (morning → mo-ninh), cho nói lâu hơn (3–5 giây mỗi từ), không ra kết quả quá sớm.
- **AI hỗ trợ:** `js/speak-check.js` so khớp nới lỏng (từ na ná, thiếu đuôi, nghe tách đôi như "car rent" ~ "current" được tính gần đúng; the/a/is… nhẹ hơn); thanh độ chuẩn 3 màu + chú thích; nghe liên tục khoảng 4 giây mỗi từ (6–40 giây), đếm ngược, nút "Em nói xong", tự bật nghe lại nếu trình duyệt dừng sớm, chỉ trả sớm khi đã nghe đúng hết; "Đọc lại" các từ chưa chuẩn kèm cách đọc kiểu Việt. `tools/tao-phien-am-viet.py` sinh `js/data/doc-viet.js` (2347 từ, 47 KB) từ CMU Pronouncing Dictionary; hiện dưới câu luyện nói, bước Nói, thẻ từ khoá thí nghiệm, bảng từ vựng của bài. Sửa lỗi bảng từ vựng trên điện thoại: phiên âm dài đè lên từ.
- **Kết quả thử:** npm test 61/61; e2e Luyện nói 26/26; Giai đoạn 2, 3, 5, 6, Cài đặt, Sách chủ đề vẫn đạt; quét 178 trang (học sinh) + 190 trang (giáo viên) ở 360 px: không lỗi, không tràn ngang.
- **Chưa thử được:** micro thật; cách đọc kiểu Việt cần giáo viên tiếng Anh duyệt (theo giọng Mỹ của từ điển, bỏ âm r cuối).

## 23/12/2026 — Phiên bản 3.0: học tính năng hay của bản remix 2.0

- **Học sinh quyết định:** xem bản `buimai123.github.io/eduverse-khkt` (bản remix tách từ repo này sáng 23/12), học và đưa vào tất cả tính năng hay.
- **AI hỗ trợ:** so sánh hai bản; giữ toàn bộ Giai đoạn 2–6 và micro chấm độ chuẩn của bản chính, đưa vào: thanh dưới đúng 4 mục (Học · Thí nghiệm · Luyện nói · Tôi); trang Thí nghiệm lọc theo chủ đề (`js/thi-nghiem.js`); trang Tôi (`js/toi.js`); Luyện nói mới (thẻ tình huống có cá heo 3D, tìm không dấu, câu đáp, cách đọc) và gắn nút **Nói thử** chấm độ chuẩn vào câu phóng to, nói chuẩn ≥ 80% thì tự đánh dấu đã thuộc; Bài 11 đi kèm SGK với chế độ Dạy bài này (QR, đồng hồ, lời giáo viên) và phiếu A4; hình cá heo, dụng cụ 3D, nút 3D; phông Nunito/Andika đặt sẵn (bỏ Google Fonts). Sửa lỗi lấy từ bản kia: công thức mất Ω, ρ, η, ε, ∞, ∑, 𝒫. Sửa thêm: chủ đề "Di truyền" đổi thành "Sinh học" (bài 36–51, ôn tập), chữ khó đọc ở chế độ tối trong trang Bài 11, chế độ dạy bị thanh bên che.
- **Kết quả thử:** npm test (thêm kiểm thử Luyện nói, Bài 11, công thức của bản 2.0); e2e bản 3.0 30/30; e2e Giai đoạn 1–6, Luyện nói, Cài đặt, Sách chủ đề, Mỗi màn một việc, Sửa lỗi vẫn đạt; quét 565 trang (học sinh) + 577 trang (giáo viên) ở 360 px: không lỗi, không tràn.
- **Chờ duyệt:** câu mới viết và cách đọc bằng chữ Việt trong Luyện nói; nội dung Bài 11 đi kèm SGK (đang là bản nháp).

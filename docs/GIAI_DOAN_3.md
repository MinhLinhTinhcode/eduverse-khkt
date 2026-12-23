# Giai đoạn 3 — Thang song ngữ 4 bậc và luyện nói (23/12/2026)

Nguồn yêu cầu: tệp "Đánh giá EduVerse và bộ prompt nâng cấp", mục *Giai đoạn 3*. Áp dụng cho 3 bài mẫu của Giai đoạn 2:
KHTN 9 Bài 6 (phản xạ toàn phần), Bài 11 (định luật Ohm), Bài 19 (dãy hoạt động hoá học).

## Bài học nay gồm 6 bước, mỗi lần hiện một bước

Dự đoán → **Từ khoá** → Đo và ghi → Rút quy luật → **Nói** → **Kiểm tra nhanh**
(khớp 7 bước trong CLAUDE.md; "Thí nghiệm" và "Ghi số liệu" nằm chung một bước vì làm cùng lúc).

## Đã làm

| Yêu cầu | Cách làm | Tệp |
|---|---|---|
| Thang song ngữ 4 bậc | Nút **Bậc 1–4** đầu mỗi thí nghiệm, lưu ở khoá mới `sgk.supportLevel`. Bậc 1: tiếng Việt, từ khoá tiếng Anh tô vàng ngay sau từ tiếng Việt. Bậc 2: tiếng Anh trước, nút **VI** mở tiếng Việt từng câu. Bậc 3: tiếng Anh, nghĩa Việt sau mỗi từ khoá. Bậc 4: chỉ tiếng Anh, nút "Tiếng Việt khi cần". | `js/lab-kit.js` (`bi`, `markTerms`) |
| Cảnh báo an toàn, quá thang đo | Luôn đủ hai ngôn ngữ ở mọi bậc | `js/lab-kit.js` (`T2`) |
| Từ khoá 6–8 từ | 8 từ mỗi bài: hình tự vẽ (SVG), từ loại, phiên âm, nghĩa Việt, câu mẫu lấy từ chính thí nghiệm, nút nghe; 3 câu "Thử nhanh" | `js/lab-specs.js` (`CLIL_*`) |
| Khung câu | *I predict that … because …* (bước 1); ghép câu *When … increases, … increases / decreases / stays the same.* hoặc *… is more reactive than …* có kiểm tra khớp số liệu; *The results show that …* (ô viết) | `js/lab-kit.js`, `js/lab-specs.js` |
| Luyện nói | Nghe mẫu → đồng ý dùng micro → ghi âm (tối đa 30 giây) → nghe lại **cạnh** câu mẫu → tự đánh giá 3 tiêu chí (từ khoá rõ, đủ câu, trôi chảy). Bản ghi chỉ là Blob trong bộ nhớ, không lưu, không tải lên. | `js/lab-kit.js` |
| Nhận dạng giọng nói | Tuỳ chọn, chỉ hiện khi trình duyệt có; phải tick đồng ý; ghi rõ trình duyệt có thể gửi giọng nói lên máy chủ của hãng; chỉ báo từ khoá nghe được, không chấm điểm | `js/lab-kit.js` (`asrHTML`, `listen`) |
| Gói phát âm cho người Việt | Mỗi bài 5 mục: âm cuối, cụm phụ âm, trọng âm, đuôi -s/-ed, âm th/sh/ch; ví dụ lấy từ thuật ngữ của bài; bấm từ để nghe | `js/lab-specs.js` |
| Lỗi thường gặp | Mỗi bài 3 câu chọn câu đúng: thiếu -s ngôi thứ ba, thiếu to be, thiếu mạo từ; giải thích tiếng Việt ≤ 2 câu | `js/lab-specs.js` |
| Điểm tách riêng | Khoá mới `sgk.labScores`: `subject` (rút đúng quy luật ngay lần đầu) và `english` (từ khoá, sửa câu, đã nói/viết, tự đánh giá). Tiếng Anh hiện là **mức tiến bộ**, không vào bảng xếp hạng, không cộng XP. Sai ngữ pháp không đổi điểm môn. | `js/lab-kit.js` (`scores`, `saveScores`) |
| Gợi ý lên bậc | Khi đúng ≥ 80% phần tiếng Anh ở 2 bài liên tiếp cùng bậc thì gợi ý lên bậc; nút đổi bậc luôn có | `js/lab-kit.js` (`suggest`) |
| Câu tiếng Anh ≤ 15 từ | Rút gọn 5 câu quá dài; có kiểm thử tự động cho mọi câu tiếng Anh của 3 thí nghiệm | `tests/lab-kit.test.mjs` |

## Tiêu chí hoàn thành

| Tiêu chí | Kết quả |
|---|---|
| Học sinh bậc 1 học trọn bài | Đạt — Bài 11, cảm ứng, 360 px, **từ chối micro**, hoàn thành bằng cách viết (`tests/e2e-giai-doan-3.mjs`) |
| Học sinh bậc 4 học trọn bài | Đạt — Bài 6, 1280 px, ghi âm bằng micro giả lập, hoàn thành bằng cách nói |
| Điểm môn học và tiếng Anh lưu riêng | Đạt — kiểm thử trường hợp sai quy luật lần đầu (môn: chưa đạt) nhưng tiếng Anh 100% |
| Từ chối micro vẫn học được bằng cách viết | Đạt — báo rõ lí do, chỉ sang ô viết, vẫn ghi "đã học trọn bài" |
| Kiểm thử | `npm test` 35/35; e2e Giai đoạn 3 31/31; các bộ e2e cũ vẫn đạt |

Chưa kiểm tra được: micro thật và loa thật trên điện thoại; nhận dạng giọng nói thật (máy thử không có mạng tới máy chủ nhận dạng); giọng đọc thật (máy thử không có giọng tiếng Anh).

## Phiếu phản biện — Tiếng Anh (CLIL)

- **Đã kiểm tra:** phiên âm theo giọng Anh – Anh (từ điển phổ biến); nghĩa riêng trong môn: *solution* = dung dịch (không phải "giải pháp"), *current* = cường độ dòng điện, *medium* = môi trường truyền ánh sáng, *rating* = định mức.
- **Hiểu sai về tiếng Anh đã xử lí:** dùng "resistance" (điện trở – đại lượng) và "resistor" (điện trở – linh kiện) tách thành 2 từ khoá.
- **Chỗ chưa chắc [CẦN GIÁO VIÊN DUYỆT]:**
  - Tên muối: câu mẫu dùng "copper sulfate"; theo danh pháp chuẩn là copper(II) sulfate. Chọn cách đọc dễ cho Bậc 2 (A2); giáo viên Hoá quyết định.
  - "directly" có hai cách đọc /dəˈrektli/ và /daɪˈrektli/; đang ghi cách thứ nhất.
  - Ba tiêu chí tự đánh giá do nhóm đặt, chưa đối chiếu khung đánh giá nói của trường.
- **Câu hỏi cho giáo viên:** mặc định Bậc 1 cho mọi học sinh hay để giáo viên đặt theo lớp? Có muốn bắt buộc phần "Thử nhanh" từ khoá trước khi làm thí nghiệm không (hiện là không bắt buộc)?

## An toàn trẻ em và dữ liệu

- Ghi âm: chỉ khi học sinh tick đồng ý; trình duyệt hỏi quyền micro; bản ghi nằm trong bộ nhớ tab, mất khi đóng trang; không có mã tải lên.
- Nhận dạng giọng nói: tắt mặc định; có cảnh báo dữ liệu có thể đi qua máy chủ của hãng trình duyệt; cần đồng ý riêng.
- Khoá mới thêm (không đổi khoá cũ): `sgk.supportLevel`, `sgk.labScores`, `sgk.sfxkind`, `sgk.sfxvol`, `sgk.voiceName`, `sgk.rateMul`.

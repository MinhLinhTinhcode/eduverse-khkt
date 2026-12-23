# Giai đoạn 5 — Giáo viên dùng một tay trên điện thoại (23/12/2026)

Nguồn yêu cầu: tệp "Đánh giá EduVerse và bộ prompt nâng cấp", mục *Giai đoạn 5*. Mã chính: `js/teacher.js`.

Chọn vai **Giáo viên** → trang Học thành **Góc giáo viên** với 5 thẻ lớn, mỗi thẻ một việc.

| Việc | Địa chỉ | Đã làm |
|---|---|---|
| **Nói ngay** | `#/giao-vien/noi-ngay` | Ô tìm tiếng Việt có dấu hoặc không dấu; lọc A2/B1/B2 (mặc định A2); 6 tình huống: Vào lớp, Giao việc, Làm thí nghiệm, Hỏi – đáp, Nhận xét, Kết thúc; mục ⭐ Câu hay dùng (mặc định 6 câu, thêm/bớt bằng ngôi sao, lưu ở khoá mới `sgk.favPhrases`). Mỗi câu: tiếng Anh cỡ lớn (≈ 22 px), nghĩa Việt, nút **🐢 Chậm** (tốc độ 0,6) và **🔊 Nghe** (0,9) — tốc độ nhân thêm hệ số ở Cài đặt → Giọng đọc. Thêm 14 câu tình huống thí nghiệm do nhóm soạn. |
| **Thẻ tiết dạy** | `#/giao-vien/the-tiet` | Chọn môn → bài → **M1** (thuật ngữ) hoặc **M2** (hoạt động 10–20 phút). Một trang: mục tiêu (lấy từ bài), 6–8 từ khoá (bài có thí nghiệm mẫu: từ khoá của Giai đoạn 3; bài khác: từ bảng thuật ngữ của bài), 5 câu lệnh, 3 câu hỏi, khung câu cho học sinh. M2 thêm bảng 3 cột *Hoạt động và thời gian · Cách tổ chức · Minh chứng học tập*. Kèm **thẻ hỏi – đáp cặp đôi A và B** (đổi vai sau 2 phút). **In A4** (chỉ in thẻ, thẻ cặp đôi sang trang sau) và **Xuất Word** (.doc dạng HTML, Word mở và sửa được). |
| **Trình chiếu** | `#/giao-vien/trinh-chieu` | Chọn một trong 3 thí nghiệm mẫu → lớp phủ toàn màn hình (xin chế độ toàn màn hình của trình duyệt); **đáp án và công thức ẩn** tới khi giáo viên bấm *Hiện đáp án*; đổi bậc song ngữ 1–4; số liệu khi chiếu tách riêng với bài của học sinh trên cùng máy; Esc để đóng. |
| **Giao bài** | `#/giao-vien/giao-bai` | Chọn **Môn** trước, ô Bài chỉ hiện bài của môn đó (không trộn môn). |
| **Minh chứng** | `#/giao-vien/minh-chung` | Ghi tiết vừa dạy: lớp (chỉ tên lớp), môn, bài, ngày, mức M1/M2, số thí nghiệm, số sản phẩm nói/viết; **bắt buộc tick xác nhận** mới lưu (khoá mới `sgk.tlog`). Tổng hợp theo lớp và môn trong năm học: x/35 tiết, số bài, thí nghiệm, sản phẩm. Không có ô tên hay điểm học sinh. Xuất CSV. Có 11 câu mẫu **sinh hoạt tổ chuyên môn** bằng tiếng Anh, có nút nghe. |

**Trợ lí AI:** gỡ khỏi màn Giao bài. Lí do: bản cũ bắt giáo viên dán khoá API vào trình duyệt (trái CLAUDE.md mục 7 "Khoá API chỉ nằm ở máy chủ") và cho dán đoạn văn tự do (có thể lẫn tên học sinh). Chưa làm lại bản chạy qua máy chủ — chờ nhóm quyết có giữ trợ lí AI hay không.

## Tiêu chí hoàn thành

| Tiêu chí | Kết quả |
|---|---|
| Người chưa từng dùng tìm và phát một câu trong 10 giây | Đạt trong kiểm thử: từ Góc giáo viên → Nói ngay → gõ "vang" → bấm Nghe câu *Who is absent today?* ≈ 0,7 giây (máy kiểm thử thao tác nhanh hơn người; với người dùng thật cần thử bằng đồng hồ). Từ màn Nói ngay: chọn tình huống → bấm nghe = 2 lần chạm. |
| Nói ngay chạy khi mất mạng | Đạt: tải trang một lần khi có mạng, sau đó tắt mạng, tải lại vẫn mở và bấm nghe được (service worker). Giọng đọc khi mất mạng phụ thuộc máy có sẵn giọng tiếng Anh. |
| 360 px, chữ lớn, vùng chạm ≥ 44 px | Đạt ở Nói ngay, Thẻ tiết dạy, Minh chứng (nút chính cao 48–52 px). |
| Kiểm thử | `npm test` 45/45; `tests/e2e-giai-doan-5.mjs` 41/41 |

Chưa kiểm tra được: điện thoại thật, máy in thật, mở tệp .doc bằng Microsoft Word thật, chế độ toàn màn hình trên iPhone (Safari không cho phần tử thường vào toàn màn hình — lớp phủ vẫn phủ kín cửa sổ).

## Phiếu phản biện

- **Tiếng Anh:** 14 câu thí nghiệm và 11 câu sinh hoạt tổ do nhóm soạn; mức A2/B1/B2 do nhóm ước lượng [CẦN GIÁO VIÊN TIẾNG ANH DUYỆT]. Câu lệnh và câu hỏi trong Thẻ tiết dạy là mẫu chung, thay đúng từ khoá của bài.
- **Thông tư 94:** mốc 35 tiết/năm và số hiệu Tiêu chí 2.1, 2.2 lấy theo tệp yêu cầu; cần đối chiếu nguyên văn Thông tư [CẦN ĐỐI CHIẾU VĂN BẢN].
- **Bảng hoạt động M2:** thời lượng 18–19 phút, nằm trong khung 10–20 phút; giáo viên chỉnh lại theo lớp.
- **Dữ liệu:** mọi thứ nằm trên máy giáo viên; chưa đồng bộ lên máy chủ (đổi máy sẽ mất nhật kí tiết dạy — nên xuất CSV định kì).

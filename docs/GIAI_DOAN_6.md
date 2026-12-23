# Giai đoạn 6 — Kiểm chứng và mở rộng (23/12/2026)

## Đã làm

| Việc | Tệp | Ghi chú |
|---|---|---|
| Bài đo trước – sau | `js/prepost.js`, `#/bai-do`, Góc giáo viên → Đo trước – sau | 10 câu kiến thức + 10 câu thuật ngữ + 30 giây nói (4 tiêu chí × 2 điểm). Mỗi màn một câu. Không ghi tên: chỉ lớp + mã bí mật. Kết quả là mã `DO1.…` học sinh tự gửi; giáo viên dán mã → bảng Trước → Sau theo lớp, xuất CSV. |
| 5 chỉ số | `js/offline.js`, Cài đặt → Dữ liệu học tập | Bài hoàn thành, thí nghiệm hoàn thành, số lần đo, bậc song ngữ, tỉ lệ có sản phẩm nói/viết. Chỉ trên máy; tạo mã `CS1.…` gửi thầy cô khi em đánh dấu đồng ý. App không tự gửi đi đâu. |
| Ngoại tuyến | `js/offline.js`, Cài đặt → Ngoại tuyến | Tải trước theo phần (sách lớp 9, bài giáo viên soạn, thư viện 3D), hiện dung lượng từng phần và bộ nhớ đã dùng; thanh báo khi có bản mới, nói rõ tiến độ giữ nguyên. |
| Công cụ kiểm tra nội dung | `js/content-check.js`, `tools/kiem-tra-noi-dung.mjs` | Thiếu dịch, thiếu phiên âm, câu > 15 từ, chưa duyệt, thiếu nguồn, mã NLS sai, câu hỏi thiếu đáp án. Báo cáo: `docs/KIEM_TRA_NOI_DUNG.md`. |
| Soạn bài không cần lập trình | `js/lesson-editor.js`, `js/authored.js`, `content/` | 6 bước, mỗi bước một màn; lưu trên máy hoặc tải .json. Hướng dẫn: `docs/HUONG_DAN_SOAN_BAI.md`. |
| 3 bài mẫu lớp 6, 7, 8 | `content/lessons/*.json` | Đo chiều dài; Tốc độ chuyển động; Khối lượng riêng. Trạng thái **draft**: học sinh chưa thấy. |

## Kết quả kiểm thử

- `npm test`: 56/56 (thêm 6 bài kiểm thử Giai đoạn 6).
- `tests/e2e-giai-doan-6.mjs`: 34/34 — giáo viên soạn bài qua 6 bước rồi mở trong sách; học sinh không thấy bài chờ duyệt; 3 bài mẫu mở được và làm được câu hỏi khi **ngắt mạng**; báo bản mới mà tiến độ còn nguyên; 5 chỉ số và mã chỉ tạo khi đồng ý; bài đo Trước/Sau → bảng tổng hợp; 360 px không tràn, vùng chạm ≥ 44 px.
- Các bộ cũ vẫn đạt: Giai đoạn 1–5, Luyện nói, Cài đặt (đã sửa kì vọng thành 6 tab), Mỗi màn một việc (thanh dưới đổi "Giao tiếp" → "Luyện nói"), Sách chủ đề, Sửa lỗi 23/12, rà chế độ tối.
- Công cụ nội dung: 93 bài trong sách không thiếu dịch/phiên âm; **1802 câu tiếng Anh > 15 từ** trong phần đọc sách (không phải câu Bậc 2–3 của thí nghiệm) — cần giáo viên tiếng Anh rút gọn dần.

## Chưa kiểm tra được

- Thử thật với học sinh (bài đo cần lớp thật); ghi âm 30 giây bằng micro thật.
- Ngoại tuyến trên điện thoại thật và trình duyệt cũ không có service worker.

## Phiếu phản biện bộ môn

**Bài đo (10 câu kiến thức)** lấy từ 3 bài lớp 9 đã có thí nghiệm: phản xạ toàn phần (góc tới hạn thuỷ tinh n = 1,5 ≈ 41,8° — tính lại arcsin(1/1,5)), định luật Ohm (6 V / 20 Ω = 0,3 A), dãy hoạt động kim loại. Hiểu sai đã đưa vào phương án nhiễu: phản xạ toàn phần ở mọi chiều; mọi kim loại đẩy được hydrogen.
- Câu hỏi cho giáo viên: 10 câu có đủ đại diện yêu cầu cần đạt không? Thang nói 4 tiêu chí × 2 điểm có phù hợp?

**3 bài mẫu lớp 6–8** — [CẦN GIÁO VIÊN DUYỆT]: tự biên soạn theo yêu cầu cần đạt CT GDPT 2018 (TT 32/2018/TT-BGDĐT), không ghi số trang SGK. Cần giáo viên KHTN kiểm tra cách đọc vạch chia, đổi đơn vị km/h ↔ m/s, công thức D = m / V và giá trị ví dụ.

**Lưu ý pháp lí**: thu số liệu học sinh (kể cả ẩn danh) cần nhà trường và phụ huynh đồng ý trước; tham khảo quy định bảo vệ dữ liệu cá nhân hiện hành [CẦN GIÁO VIÊN DUYỆT].

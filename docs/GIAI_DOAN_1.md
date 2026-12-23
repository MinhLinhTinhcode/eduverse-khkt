# Giai đoạn 1 — Sửa lỗi và khoá an toàn (23/12/2026)

Nhánh: `claude/giai-doan-1`. Kiểm thử: `npm test` (13 đạt) và `tests/e2e-giai-doan-1.mjs` (26 đạt, 360 px và 1280 px). Ảnh chụp kèm trong báo cáo gửi nhóm.

| # | Việc | Tệp | Đã kiểm tra | Chưa kiểm tra / cần duyệt |
|---|---|---|---|---|
| 1 | Mạch Hình 11.1: bóng 2,5 V – 0,4 A, R1/R2/R3 = 24/36/48 Ω, ampe kế 0,6 A nối sẵn, báo "Quá thang đo" hai thứ tiếng. Bóng quá 1,2 lần định mức thì cháy, từ 1,05 lần có cảnh báo. Đèn khay đổi thành 6 V – 0,5 A, đèn trang trí 3 V – 0,5 A. Đã rà mọi mạch mẫu khác. | `js/circuit-lab.js`, `js/circuit-ui.js` | `tests/circuit.test.mjs`; ảnh bài 11 ở 1280 px | Trị số trong SGK, ngưỡng cháy [CẦN GIÁO VIÊN DUYỆT] |
| 2 | Nút Học sinh / Giáo viên trên màn hình < 768 px: trong menu trượt và ở màn chào lần đầu (cao 44 px). | `js/app.js`, `js/grade.js`, `css/styles.css` | e2e 360 px | Điện thoại thật |
| 3 | Học nhanh giữ địa chỉ `…/hoc-nhanh`; Quay lại hoặc đổi trang thì hộp đóng. | `js/app.js`, `js/duo.js` | e2e: mở, Quay lại, đổi trang | — |
| 4 | Nút "Ghi kết quả" chữ trắng trên nền xanh đậm (8,7 : 1). Thanh lật trang tự ẩn khi đang thao tác thí nghiệm, chừa khoảng trống đáy. | `css/styles.css`, `js/app.js` | e2e đo tương phản, kiểm tra thanh ẩn | — |
| 5 | Trang chủ trên điện thoại giữ dòng tiếng Anh của tiêu đề. | `css/styles.css` | e2e 360 px | — |
| 6 | Lớp 6, 7 ghi "Sắp có" ở bước chọn lớp, có dòng dẫn sang Từ vựng Toán 6–9. Lớp 8 đã có Toán 8 Chương I. | `js/grade.js` | e2e | Toán 8 chưa được giáo viên duyệt |
| 7 | Ẩn Diễn đàn, Tin nhắn, Bạn bè, Cửa hàng (menu và đường dẫn; công tắc `OFF` trong `app.js`). Bảng xếp hạng chỉ trong lớp (cùng nhóm học), API trả 401 khi chưa đăng nhập, không lưu đệm công khai. | `js/app.js`, `functions/api/[[path]].js`, `css/styles.css` | `tests/api-leaderboard.test.mjs` (SQLite theo `db/schema.sql`); e2e | Chạy trên D1 thật sau khi gộp |
| 8 | Service worker: máy chủ trả `/sw.js` đúng (200, `application/javascript`). Lỗi gặp trong trình duyệt nhúng của ứng dụng Claude ("unknown error when fetching the script") là của trình duyệt đó. Đã: đăng ký ngay không chờ `load`, `updateViaCache: none`, ghi lỗi ra bảng điều khiển, thêm tiêu đề `no-cache` cho `/sw.js`, sửa lỗi trang dự phòng khi mất mạng, xoá bundle cũ trong bộ nhớ đệm. | `sw.js`, `_headers`, `tools/index.template.html` | Kiểm tra tiêu đề trên trang thật | Thử lại trên Chrome điện thoại và chế độ máy bay |
| 9 | Từ vựng Toán: khôi phục 38 câu ví dụ mất công thức và 27 câu mất số mũ (đối chiếu tài liệu gốc), sửa "system of equations" → "hệ phương trình", sửa hàng bảng "tenths" bị tách sai, hiện công thức đúng trên trang. Công cụ `scripts/kiem-tra-cau-vi-du.mjs` liệt kê câu đáng ngờ → `docs/SOAT_CAU_VI_DU.md` (31 câu, phần lớn chỉ dài quá 15 từ). | `js/data/vocab-toan.js`, `js/vocab.js`, `scripts/` | e2e kiểm tra câu x + 3y = 2 và "$400" | Giáo viên soát danh sách. Ghi chú: tài liệu gốc ghi "x + 3y = 3" ở câu nghiệm tổng quát, đã sửa thành "x + 3y = 2" cho khớp |
| 10 | Câu giáo viên: nhãn A2/B1/B2 theo phụ lục, mặc định lọc A2 (trang Giao tiếp và Góc giao tiếp của giáo viên). Câu ngoài phụ lục có mức ước lượng kèm dấu *. Thêm "Work in pairs." vào nhóm Giao nhiệm vụ. | `js/phrases.js`, `js/talk.js` | e2e: chỉ hiện A2, có "Work in pairs." | Mức ước lượng chờ giáo viên tiếng Anh duyệt |
| 11 | Trang Nguồn học liệu `#/nguon-hoc-lieu` (link trong menu điện thoại và hộp "Cách dùng") + `CREDITS.md`. | `js/sources.js`, `CREDITS.md` | e2e | Quyền đăng tài liệu tập huấn |

Khác: `tools/` lưu công cụ build và mẫu `index.html`; `NHAT_KY.md`; `docs/PHAN_BIEN_KHTN9_BAI11.md`.
Mã tải lần đầu vẫn ~1,56 MB nén (chưa thuộc Giai đoạn 1; xem bước 4 trong `docs/BAO_CAO_DOC_REPO.md`).

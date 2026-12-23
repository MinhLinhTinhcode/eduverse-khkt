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

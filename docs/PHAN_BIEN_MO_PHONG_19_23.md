# Phiếu phản biện bộ môn — bốn mô hình ở bản 2.24 · BẢN NHÁP

Người lập: AI (Claude), đóng vai chuyên gia bộ môn và tiếng Anh. **Chưa phải ý kiến của giáo viên bộ môn thật.**
Hình, câu hỏi, lời đọc lấy từ tệp mẫu của giáo viên (thư mục "VER 2", số 19, 20, 22, 23). Kiểm thử: `tests/mo-phong-noi-dung.test.mjs`, `tests/e2e-mo-phong-mau.mjs`.

## 1. Đối chiếu SGK
| Mô hình | Theo SGK (đã mở bản quét) | Mở rộng, ngoài SGK |
|---|---|---|
| Toán 9 Bài 11, 12 — Đo mà không cần trèo | tr. 72 (H.4.10): vuông tại B, BC = 70 m, góc 55°; tr. 74 (H.4.11): giác kế 1,6 m, MN = 20 m; tr. 77: góc 27° và 19°; tr. 76 (Ví dụ 2): bóng 8,6 m, góc 34°, tháp 6 m; tr. 75 (Luyện tập 1): thang 3 m, góc 65° | Đổi BC, MN mà kết quả giữ nguyên |
| KHTN 9 Bài 31 — Bí mật trong quả trứng luộc | tr. 138 – 140: amino acid, liên kết peptide, vài chục nghìn đến hàng triệu amu; ba ống nghiệm với HCl 1 M; đông tụ, phân huỷ, thuỷ phân; tơ tằm và tơ nylon | Chuỗi duỗi ra rồi rối vào nhau; đục hẳn ở khoảng 80 °C; tơ nylon nóng chảy, co lại |
| KHTN 9 Bài 21 — Ruột bút chì và kim cương | tr. 100, 101: ba dạng carbon, công dụng, tính hấp phụ (H.21.1), than chì dẫn điện yếu hơn kim loại; mạng nguyên tử theo H.35.1 | Ruột bút chì có trộn đất sét; mỗi nguyên tử nối với 3 hoặc 4 nguyên tử |
| Toán 9 Bài 31, 32 — Hình trụ, hình nón, hình cầu | **Chưa đối chiếu được**: không có bản quét tập hai. Công thức đúng về mặt toán học | Nước còn lại đổ vừa đầy hình nón |

## 2. Hiểu sai được xử lí
Phải tới tận nơi mới đo được chiều cao; quên cộng chiều cao giác kế; trứng đặc lại vì mất nước hay có thêm chất; chỉ nhiệt mới làm protein đông tụ; than chì và kim cương là hai nguyên tố khác nhau; quả cầu chiếm một nửa hoặc ba phần tư hình trụ.

## 3. Cần giáo viên duyệt [CẦN GIÁO VIÊN DUYỆT]
- **Toán 9 Bài 31, 32**: đối chiếu với sách in, tập hai, số trang 94 và 101; cách nói "quay nửa hình tròn quanh đường kính được hình cầu".
- **Toán 9 Bài 12**: cách trình bày lời giải và cách làm tròn 21,24 + 1,6 = 22,84 m.
- **KHTN 9 Bài 21**: mẫu kim cương trong mạch điện là ví dụ minh hoạ; SGK chỉ viết "phi kim thường không dẫn điện".
- **KHTN 9 Bài 31**: ống 2 trong SGK là "hơ nóng nhẹ khoảng 1 phút"; mô hình dùng nồi nước sôi để minh hoạ cùng hiện tượng.
- Bổ sung cho phiếu 12–18: cầu nối lưu huỳnh (Bài 32) **có** trong SGK, tr. 101, mục "Lưu hoá cao su".

# Phiếu phản biện bộ môn — KHTN 9, Bài 11 (Điện trở. Định luật Ohm), mạch Hình 11.1

Người soạn: Claude (vai chuyên gia Vật lí, AI). **Chưa phải ý kiến của giáo viên bộ môn**; `reviewStatus` vẫn là chờ duyệt.

## Kiến thức đã kiểm tra
- Bóng 2,5 V – 0,4 A có điện trở R = U/I = 6,25 Ω (coi như không đổi theo nhiệt độ: giả thiết đơn giản hoá).
- Nguồn 12 V, mạch nối tiếp: I = 12 / (6,25 + R).
  - R1 = 24 Ω → I ≈ 0,397 A, U đèn ≈ 2,48 V (sáng gần đúng định mức).
  - R2 = 36 Ω → I ≈ 0,284 A, U đèn ≈ 1,78 V (tối hơn).
  - R3 = 48 Ω → I ≈ 0,221 A, U đèn ≈ 1,38 V (tối hơn nữa).
  - Không có điện trở → đèn chịu 12 V, gấp 4,8 lần định mức → mô phỏng cho bóng cháy, mạch hở.
- Ampe kế thang 0,6 A, nối sẵn nối tiếp; cả ba trường hợp đều dưới 0,6 A. Vượt thang thì báo "Quá thang đo" hai thứ tiếng.
- Các phép tính trên có kiểm thử tự động: `tests/circuit.test.mjs`.

## Hiểu sai đã xử lí
- *Dòng điện bị "tiêu hao" qua bóng đèn*: bảng số liệu cho thấy I qua đèn và qua R1 bằng nhau (0,397 A).
- *Linh kiện vượt định mức vẫn chạy bình thường*: nay bóng quá 20 % định mức sẽ cháy; từ 5 % đến 20 % có cảnh báo.

## Chỗ chưa chắc
- **Trị số R1, R2, R3 trong SGK** [CẦN GIÁO VIÊN DUYỆT]. 24, 36, 48 Ω là đề xuất trong tệp đánh giá, không lấy từ sách.
- **Ngưỡng cháy 1,2 lần định mức** và ngưỡng cảnh báo 1,05 lần là quy ước mô phỏng [CẦN GIÁO VIÊN DUYỆT].
- Điện trở dây tóc thực tăng khi nóng; mô hình coi là hằng số.

## Câu hỏi cho giáo viên
1. Sách cho trị số R1, R2, R3 nào? Nếu không cho, thầy cô đồng ý dùng 24, 36, 48 Ω không?
2. Có muốn học sinh tự chọn thang ampe kế (0,6 A hay 3 A) như hiện tại, hay khoá ở 0,6 A?
3. Ngưỡng cháy 1,2 lần định mức có phù hợp để dạy không?

## Cập nhật bản 2.38 (01/01/2027)

Mạch Hình 11.1 chuyển sang `js/tn-den.js`. Số đo không đổi: R₁, R₂, R₃ = 24, 36, 48 Ω cho I ≈ 0,40; 0,28; 0,22 A, đèn không vượt định mức. Độ sáng trên hình theo công suất của đèn.
Hiểu sai được xử lí: "điện trở tạo ra dòng điện", "thay điện trở thì dòng điện không đổi". Giới hạn: điện trở của đèn thật tăng khi dây tóc nóng, ở đây coi như không đổi.
[CẦN GIÁO VIÊN DUYỆT] trị số ba điện trở và câu chữ của thí nghiệm.

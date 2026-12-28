# Phiếu phản biện bộ môn — bảy mô hình ở bản 2.23 (KHTN 9) · BẢN NHÁP

Người lập: AI (Claude), đóng vai chuyên gia bộ môn và tiếng Anh. **Chưa phải ý kiến của giáo viên bộ môn thật.**
Hình, câu hỏi, trình tự lấy từ tệp mẫu của giáo viên (thư mục "VER 2", số 12–18). Đã mở bản quét SGK để xem các trang ghi dưới đây. Kiểm thử: `tests/mo-phong-noi-dung.test.mjs`, `tests/e2e-mo-phong-mau.mjs`.

## 1. Đối chiếu SGK
| Mô hình | Theo SGK | Mở rộng, ngoài SGK |
|---|---|---|
| Bài 3 Tàu lượn và cơ năng | tr. 18, 19: cơ năng = động năng + thế năng; chuyển hoá qua lại; bảo toàn khi không chuyển sang dạng khác; con lắc A – O – B | Tàu lượn, số đo 20 m và 20 m/s, phanh nóng lên |
| Bài 6 Tia sáng trong cáp quang | tr. 33: cáp quang là bó sợi quang; lõi n₁ lớn hơn vỏ n₂; phản xạ toàn phần nhiều lần; hai điều kiện | n₁ = 1,5, n₂ = 1,4; các lớp bọc cáp; tia nước giữ ánh sáng |
| Bài 7 Cầu vồng trong giọt mưa | tr. 39 (Em có biết): chiết suất với tím lớn nhất, đỏ nhỏ nhất; Mặt Trời ở sau lưng; góc từ 40° đến 42° | Đường đi vẽ trong một giọt nước phóng to |
| Bài 32 Từ mủ cao su đến lốp xe | tr. 142, 143: mắt xích, ba loại mạch, cao su lưu hoá là mạng không gian, tính đàn hồi, không thấm nước, không thấm khí, chịu mài mòn | Cầu nối lưu huỳnh; cảnh kéo hai mẫu cao su |
| Bài 35 Hành trình của carbon | tr. 156, 157: chu trình khép kín; hô hấp, đốt nhiên liệu thải CO₂; quang hợp, nước biển lấy CO₂; vùi lấp thành nhiên liệu hoá thạch | Đi theo một nguyên tử carbon |
| Bài 46 Khi nhiễm sắc thể bị đứt | tr. 197, 198 (Hình 46.1): bốn dạng, đúng thứ tự các đoạn; ruồi giấm mắt dẹt; mất đoạn ở NST số 5 | Tế bào thường sửa được chỗ đứt (nút thông tin) |
| Bài 48 Cây trồng biến đổi gene | tr. 207 (Hình 48.1): gene đích, plasmid, thể truyền tái tổ hợp, cài vào hệ gene; ngô Bt; lúa vàng | Hình vi khuẩn, các bộ phận tế bào; chọn lọc tế bào; mô sẹo |

## 2. Hiểu sai được xử lí
Đồi sau có thể cao hơn đồi đầu; nước mưa có sẵn màu; carbon trong than biến mất khi cháy; nhiễm sắc thể đứt thì luôn nối lại như cũ hoặc tan mất; cao su đàn hồi vì có lò xo bên trong; cây kháng sâu vì được phun thuốc.

## 3. Cần giáo viên duyệt [CẦN GIÁO VIÊN DUYỆT]
- **Bài 7**: SGK tr. 39 viết "phản xạ toàn phần" trong giọt nước. Mô hình chỉ nói "phản xạ", vì với tia tạo cầu vồng thì chỉ một phần ánh sáng phản xạ ở mặt sau giọt nước. Giữ cách nào?
- **Bài 46**: tệp hướng dẫn ghi Hình 46.1 ở trang 197; trong SGK hình in ở trang 198. Nút mở SGK của thẻ đang trỏ trang 198.
- **Bài 3**: thẻ đặt sau Hình 3.3 của web. Hình 3.3 trong SGK là hai vật bị ném, còn web vẽ cột năng lượng của vật rơi: số hình trên web không khớp SGK (lỗi có từ trước, chưa sửa).
- **Bài 32**: có dạy cầu nối lưu huỳnh ở lớp 9 hay chỉ để tham khảo?
- **Bài 48**: từ "mô sẹo" (callus) không thấy ở trang 207.
- **Bài 6**: câu "góc tới 55°" và chiết suất 1,5 – 1,4 là số minh hoạ, không phải số của SGK.
- Lời máy đọc: xem `docs/CAU_CAN_NGHE_LAI.md`, mục bản 2.23. Hai câu có chữ "phân nhánh" (Bài 32) nghe chưa rõ.

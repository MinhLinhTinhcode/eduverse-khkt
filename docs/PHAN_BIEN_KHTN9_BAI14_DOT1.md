# Phiếu phản biện bộ môn — KHTN 9, Bài 14: nam châm điện, nam châm quay, bóp cuộn dây (bản 2.46) · BẢN NHÁP

Người lập: AI (Claude). **Chưa phải ý kiến của giáo viên bộ môn thật.**

| Mục | Nội dung |
|---|---|
| Kiến thức | Cuộn dây kín có dòng điện cảm ứng khi số đường sức từ xuyên qua nó thay đổi. Dòng điện qua nam châm điện tăng rồi giảm thì kim lệch hai chiều ngược nhau. Hai đèn LED ngược cực sáng lần lượt khi nam châm quay. Nội dung lấy từ Bài 14 đã có trong app. Lần này không mở lại SGK. |
| Hiểu sai được xử lí | Cứ đóng K là luôn có dòng điện cảm ứng; có nam châm ở gần là đèn sáng; nam châm phải chuyển động mới có dòng điện |
| Lỗi của bản cũ đã sửa | `em-rotmagnet`: độ sáng đèn tính theo góc của nam châm nên nam châm đã dừng mà đèn vẫn sáng. Nay tính theo tốc độ đổi của số đường sức. |
| An toàn | Đèn chớp dưới 3 lần mỗi giây |

## Cần giáo viên duyệt [CẦN GIÁO VIÊN DUYỆT]
- Nút vặn dòng điện trên nguồn là cách vẽ của EduVerse. Bài trong app chỉ ghi "thay đổi dòng điện qua nam châm điện".
- Lần "bóp nhanh" do EduVerse thêm để so sánh với bóp chậm.
- Cực Bắc tới gần thì đèn đỏ sáng là quy ước hình vẽ. Thực tế tuỳ cách nối dây và cách quấn cuộn dây.
- Đèn LED thật cần nam châm quay đủ nhanh mới sáng. Chưa có số liệu nên không ghi con số nào.
- Số đường sức, mức dòng điện, độ lệch kim là hình minh hoạ, không có đơn vị.

## Việc phát hiện thêm, chưa sửa
- `em-generator` (đợt 3): đồ thị và đèn tính theo thời gian đã trôi, nên khi khung dây dừng giữa chừng, đèn vẫn có thể sáng. Sẽ sửa khi làm đợt 3.

## Còn chờ Minh và Hưng
Câu dự đoán, câu hỏi nhận xét, câu kết luận của cả ba thí nghiệm. AI không viết thay.

# Phiếu phản biện bộ môn — "Nải chuối và lọ giấm" (KHTN 9, Bài 24, 26, 27) · BẢN NHÁP

Người lập: AI (Claude), đóng vai chuyên gia Hoá học và tiếng Anh. **Chưa phải ý kiến của giáo viên bộ môn thật.** Trang ghi "Bản nháp" cho đến khi giáo viên duyệt.

Trang: `mo-phong/bai-24-26-27/` · Mã: `tools/mo-phong/bai-24-26-27/` · Kiểm thử: `tests/mo-phong-bai-24-26-27.test.mjs`, `tests/e2e-mo-phong-mau.mjs`

Từ bản 2.18, trang dựng theo tệp mẫu `nai-chuoi-va-lo-giam.html` của giáo viên. Trong mẫu, câu "Ba phân tử khác nhau ở phần tô vàng" và phần thử quỳ tím với ethylene, ethylic alcohol là mở rộng.

## 1. Đối chiếu với SGK (đọc bản quét SGK KHTN 9, trang 111–126)
| Nội dung trong mô phỏng | SGK | Loại |
|---|---|---|
| Ethylene có liên kết đôi C=C, một liên kết kém bền | tr. 111 | Theo SGK |
| CH₂=CH₂ + H₂O → C₂H₅OH (t°, H⁺) | tr. 121 | Theo SGK |
| Nhóm –OH của ethylic alcohol | tr. 119 | Theo SGK |
| Liên kết kém bền bị phá vỡ khi cộng | tr. 112 (với bromine) | Theo SGK; áp dụng cho nước |
| C₂H₅OH + O₂ → CH₃COOH + H₂O (men giấm) | tr. 126 | Theo SGK |
| Nhóm –COOH gây nên tính chất đặc trưng của acetic acid | tr. 123 | Theo SGK |
| Acetic acid là acid yếu, làm quỳ tím hoá đỏ, vị chua | tr. 124, 125 | Theo SGK |
| Ethylene thúc đẩy quả chín | tr. 111 | Theo SGK |
| "Nải chuối chín toả ra khí ethylene" | SGK chỉ nói ethylene làm quả mau chín | Mở rộng |
| Quả chín có đường lên men có mùi ethylic alcohol; làm giấm từ quả chín | câu hỏi tr. 121, 126 | SGK gợi ý; lọ giấm chuối là mở rộng |
| Cả ba chất đều có hai carbon (mức 4) | không có | Mở rộng |
| Thử quỳ tím với ethylene, ethylic alcohol (mức 5) | không có | Mở rộng |

## 2. Từng câu hỏi
| Câu | Đáp án | Loại |
|---|---|---|
| Giữa hai carbon có mấy liên kết? | Hai | Theo SGK |
| Nhóm nào vừa xuất hiện? | –OH | Theo SGK |
| Liên kết đôi còn không? | Hết rồi | Theo SGK |
| Cuối phân tử giờ là nhóm nào? | –COOH | Theo SGK |
| Cả ba giống nhau ở điểm nào? | Đều có 2 carbon | Mở rộng |
| Chất nào làm quỳ tím hoá đỏ? | Acetic acid | Đáp án theo SGK; hai lọ còn lại là mở rộng |

## 3. Kiểm tra trong mã
Số C, H, O trước và sau hai phản ứng bằng nhau; hoá trị C 4, O 2, H 1 ở mọi mức dừng; không nguyên tử nào nhảy chỗ hoặc chồng nhau; chỉ giấy thứ ba hoá đỏ, sau khi nhúng.

## 4. Hiểu sai hay gặp và cách xử lí
1. *"Giấm chua vì nhiều carbon hơn hoặc nhiều nước hơn"* → là hai lựa chọn ở bước Dự đoán; Tổng kết so lại.
2. *"Có oxygen (hoặc –OH) là acid"* → ethylic alcohol có –OH nhưng quỳ tím không đổi màu.
3. *"Cộng nước thì liên kết đôi vẫn còn"* → hỏi riêng một câu, học sinh đếm lại thanh nối.

## 5. Chỗ chưa chắc [CẦN GIÁO VIÊN DUYỆT]
- Mô hình chọn nguyên tử O nào vào –COOH, O nào vào nước là để minh hoạ, không phải cơ chế. Nút "i" có ghi phản ứng thật đi qua nhiều bước.
- "Ethylene không làm đổi màu quỳ tím ẩm" và "ethylic alcohol không làm đổi màu quỳ tím": đúng theo đề bài, SGK không nêu.
- Câu "Nhóm –COOH gây nên tính acid": SGK viết "gây nên tính chất đặc trưng của acetic acid".
- Phiên âm trên trang là Anh – Anh không có r cuối, khác vài mục trong từ điển của app.

## 6. Giọng đọc
Giọng máy. Mỗi câu đã cho hai bộ nhận dạng nghe lại. Người thật cần nghe lại: "ethylene" trong câu tiếng Việt (đọc "ê-thi-lin"), "nhóm COOH", và "Ethylic alcohol" đọc riêng (máy nghe sai khi đứng một mình, đúng khi ở trong câu).

## 7. Câu hỏi cho giáo viên
1. Có đồng ý cách đọc "ê-thi-lin", "xê-ô-ô-hát" không?
2. Hai mức mở rộng giữ trong mạch chính hay chuyển sang phần tự khám phá?

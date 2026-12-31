# Rà soát học liệu: Khoa học tự nhiên 9, chủ đề Điện

Tệp này tạo tự động bằng `node tools/ra-soat.mjs`. Tất cả là **bản nháp**, chờ giáo viên bộ môn duyệt.

Nguồn yêu cầu cần đạt: Chương trình giáo dục phổ thông môn Khoa học tự nhiên, ban hành kèm Thông tư 32/2018/TT-BGDĐT, trang 61–62. Mã DIEN là mã nội bộ của app, không phải mã của Bộ.

## Bài 11

| Yêu cầu cần đạt | Trang SGK | Hoạt động trong app | Số câu | Nhận biết / Thông hiểu / Vận dụng | Còn thiếu |
|---|---|---|---|---|---|
| **DIEN-01** Thực hiện thí nghiệm đơn giản để nêu được điện trở có tác dụng cản trở dòng điện trong mạch. | 53 | `circ-h111` | 7 | 2 / 4 / 1 | Kĩ năng làm thật: cần giáo viên quan sát trên lớp, câu hỏi không thay được |
| **DIEN-02** Nêu được (không yêu cầu thành lập): Công thức tính điện trở của một đoạn dây dẫn (theo độ dài, tiết diện, điện trở suất); công thức tính điện trở tương đương của đoạn mạch một chiều nối tiếp, song song. | 57 | `circ-wire` | 6 | 4 / 2 / 0 | Chưa có câu vận dụng |
| **DIEN-03** Sử dụng công thức đã cho để tính được điện trở của một đoạn dây dẫn, điện trở tương đương của đoạn mạch một chiều nối tiếp, song song trong một số trường hợp đơn giản. | 57 | `circ-wire` | 7 | 1 / 3 / 3 | Không |
| **DIEN-04** Thực hiện thí nghiệm để xây dựng được định luật Ohm: cường độ dòng điện đi qua một đoạn dây dẫn tỉ lệ thuận với hiệu điện thế giữa hai đầu đoạn dây và tỉ lệ nghịch với điện trở của nó. | 54 | `circ-ohm` | 14 | 4 / 4 / 6 | Không |

Vượt yêu cầu hoặc thuộc phần đọc thêm, đã chuyển sang Mở rộng, không tính kết quả:

- `khtn9-bai11.q11` Điện trở có các vòng màu vàng, tím, đen, vàng ánh kim có giá trị: (đọc vòng màu điện trở không có trong yêu cầu cần đạt, SGK giới thiệu ở mục Điện trở trong kĩ thuật.)

Hiểu sai hay gặp và hoạt động sửa khoảng 5 phút:

- Nghĩ nguồn luôn cấp cùng một dòng điện, dù mạch thay đổi. Thí nghiệm `circ-h111`: Cả lớp giơ tay dự đoán: thay điện trở lớn hơn, đèn sáng thế nào? Lần lượt nối R₁, R₂, R₃ vào mạch, đọc ampe kế mỗi lần. Hỏi: nguồn có đổi không? Vì sao dòng điện vẫn đổi?
- Lẫn tỉ lệ thuận với tỉ lệ nghịch giữa I, U và R. Thí nghiệm `circ-ohmlaw`: Giữ R, tăng U gấp đôi, ghi I. Giữ U, tăng R gấp đôi, ghi I. Mỗi em nói một câu có “tăng”, một câu có “giảm”.
- Lẫn ảnh hưởng của chiều dài và tiết diện tới điện trở của dây. Thí nghiệm `circ-wire`: Dự đoán: dây to và dây mảnh, dây nào cản trở ít hơn? Chỉ đổi tiết diện, đọc R. Sau đó chỉ đổi chiều dài, đọc R. So sánh với ống nước to và ống nước nhỏ.

## Bài 12

| Yêu cầu cần đạt | Trang SGK | Hoạt động trong app | Số câu | Nhận biết / Thông hiểu / Vận dụng | Còn thiếu |
|---|---|---|---|---|---|
| **DIEN-05** Thực hiện thí nghiệm để rút ra được: Trong đoạn mạch điện mắc nối tiếp, cường độ dòng điện là như nhau cho mọi điểm; trong đoạn mạch điện mắc song song, tổng cường độ dòng điện trong các nhánh bằng cường độ dòng điện chạy trong mạch chính. | 61 | `circ-series` | 7 | 2 / 3 / 2 | Không |
| **DIEN-06** Tính được cường độ dòng điện trong đoạn mạch một chiều mắc nối tiếp, mắc song song, trong một số trường hợp đơn giản. | 62 | `circ-ex1` | 6 | 1 / 3 / 2 | Không |
| **DIEN-10** Lắp được mạch điện và đo được giá trị cường độ dòng điện trong một đoạn mạch điện mắc nối tiếp. | 61 | `circ-series` | 6 | 2 / 3 / 1 | Kĩ năng làm thật: cần giáo viên quan sát trên lớp, câu hỏi không thay được |
| **DIEN-11** Lắp được mạch điện và đo được giá trị cường độ dòng điện trong một đoạn mạch điện mắc song song. | 62 | `circ-parallel` | 6 | 2 / 2 / 2 | Kĩ năng làm thật: cần giáo viên quan sát trên lớp, câu hỏi không thay được |

Vượt yêu cầu hoặc thuộc phần đọc thêm, đã chuyển sang Mở rộng, không tính kết quả:

- Không có

Hiểu sai hay gặp và hoạt động sửa khoảng 5 phút:

- Nghĩ dòng điện bị tiêu hao dần khi đi qua bóng đèn, điện trở. Thí nghiệm `circ-series`: Thầy cô nối sẵn mạch: ampe kế A₁ trước R₁, A₂ sau R₂. Cả lớp dự đoán: ampe kế nào chỉ số lớn hơn? Đọc hai ampe kế, so với dự đoán. Hỏi: cái gì được chuyển hoá ở điện trở, dòng điện hay năng lượng?
- Nghĩ dòng điện luôn chia đều cho các nhánh. Thí nghiệm `circ-parallel`: Thầy cô nối sẵn mạch. Cả lớp dự đoán: dòng điện qua 10 Ω hay qua 6 Ω lớn hơn? Đọc ba ampe kế, cộng hai nhánh rồi so với mạch chính. Hỏi: khi nào hai nhánh có dòng điện bằng nhau?
- Lẫn đặc điểm, công thức của mạch nối tiếp và mạch song song. Thí nghiệm `circ-compare`: Mở hai mạch cạnh nhau, cùng số bóng. Bấm “Một bóng cháy”, quan sát các bóng còn lại. Mỗi nhóm nêu một chỗ khác nhau.

## Bài 13

| Yêu cầu cần đạt | Trang SGK | Hoạt động trong app | Số câu | Nhận biết / Thông hiểu / Vận dụng | Còn thiếu |
|---|---|---|---|---|---|
| **DIEN-07** Nêu được công suất điện định mức của dụng cụ điện (công suất mà dụng cụ tiêu thụ khi hoạt động bình thường). | 65 | `pow-rated` | 6 | 3 / 2 / 1 | Không |
| **DIEN-08** Lấy ví dụ để chứng tỏ được dòng điện có năng lượng. | 64 | `pow-wui` | 6 | 2 / 3 / 1 | Không |
| **DIEN-09** Tính được năng lượng của dòng điện và công suất điện trong trường hợp đơn giản. | 64 | `pow-wui` | 11 | 4 / 3 / 4 | Không |

Vượt yêu cầu hoặc thuộc phần đọc thêm, đã chuyển sang Mở rộng, không tính kết quả:

- `khtn9-bai13.q13` Công tơ chỉ 2573 kWh đầu tháng và 2598 kWh cuối tháng. Điện năng tiêu thụ: (đọc công tơ điện, SGK trang 66 đặt ở phần đọc thêm.)
- `khtn9-bai13.q14` Thực hành ảo: bóng 110 V - 100 W nối vào 220 V (R không đổi) thì công suất thực là: (phải tự suy ra công thức có R, và tính khi dùng sai định mức, dự án xếp là vượt mức “trường hợp đơn giản”.)

Hiểu sai hay gặp và hoạt động sửa khoảng 5 phút:

- Nghĩ dụng cụ luôn tiêu thụ đúng công suất ghi trên nhãn. Thí nghiệm `pow-rated`: Đọc nhãn 220 V – 60 W. Hạ hiệu điện thế xuống 110 V, đọc công suất thực. Hỏi: khi nào bóng tiêu thụ đúng 60 W?
- Lẫn công suất với năng lượng điện. Thí nghiệm `pow-wui`: Giữ U và I, tăng thời gian gấp đôi. Xem số nào đổi, số nào giữ nguyên. Ghép thẻ: W với công suất, J với năng lượng.

## Lỗi đã sửa ở bản 2.2

| Câu | Lỗi | Cách sửa |
|---|---|---|
| Bài 12, câu 3 | Hỏi R₁ nhưng không nói R₁ là điện trở nào | Ghi rõ R₁ = 2 Ω, R₂ = 3 Ω |
| Bài 12, câu 4 | Dựa vào "đoạn mạch của q3", đứng riêng thì không làm được | Ghi đủ số liệu trong câu |
| Bài 12, câu 7 | "Hai điện trở trên", đứng riêng thì không làm được | Ghi rõ 20 Ω, 40 Ω mắc song song |
| Bài 12, câu 8 | Không nói cách mắc. Nếu mắc nối tiếp thì cả hai dòng điện bằng 0,4 A, đáp án sẽ sai | Ghi rõ mắc song song vào 24 V |
| Bài 12, câu 12 | Không nói cách mắc, chỉ dẫn tới Bảng 12.2 | Ghi rõ hai nhánh song song |
| Bài 13, câu 6 | Dựa vào "bóng ở câu q5" | Ghi rõ bóng 66 W |

## Cần giáo viên duyệt

1. 82 câu hỏi có gắn yêu cầu cần đạt, trong đó 39 câu soạn mới. Duyệt tại **Tôi → Bám chương trình** (chọn vai trò Giáo viên).
2. Mức nhận biết, thông hiểu, vận dụng của từng câu do dự án xếp.
3. Danh sách 16 hiểu sai và 8 hoạt động sửa do dự án soạn, chưa dựa trên khảo sát học sinh.
4. Việc chuyển 3 câu sang Mở rộng.
5. Hình thức đánh giá kĩ năng lắp mạch, đo thật (DIEN-10, DIEN-11).
6. Phần chữ cũ của Bài 11, 12, 13 trong mục Tóm tắt vẫn mang nhãn chưa đối chiếu.

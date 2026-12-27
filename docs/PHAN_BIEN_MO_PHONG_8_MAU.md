# Phiếu phản biện bộ môn — tám mô hình dựng ở bản 2.19 (KHTN 9) · BẢN NHÁP

Người lập: AI (Claude), đóng vai chuyên gia bộ môn và tiếng Anh. **Chưa phải ý kiến của giáo viên bộ môn thật.**
Hình, lời văn, câu hỏi, trình tự lấy từ tệp mẫu của giáo viên (thư mục "VER 2"). Đã mở bản quét SGK để đối chiếu các trang ghi dưới đây. Kiểm thử: `tests/mo-phong-noi-dung.test.mjs`, `tests/mo-phong-bai-42.test.mjs`, `tests/e2e-mo-phong-mau.mjs`.

## 1. Đối chiếu SGK
| Mô hình | Theo SGK | Mở rộng (đã ghi trong nút thông tin) |
|---|---|---|
| Bài 17 Bên trong tua-bin gió | tr. 82: gió luôn có sẵn, gió trên biển mạnh và ổn định, không phát thải khí nhà kính, tiếng ồn, vốn cao, ảnh hưởng loài chim. Bài 14: từ thông biến thiên sinh dòng điện xoay chiều | Trục, hộp số (36 : 12 hai tầng, gấp 9 lần), cáp ngầm |
| Bài 18, 20 Vì sao hợp kim cứng hơn? | tr. 87: tính dẻo. tr. 97: kim loại cơ bản, hợp kim cứng và bền hơn, đuy-ra, thép dưới 2 % carbon, gang 2–5 % | Các lớp nguyên tử trượt; carbon nằm ở khe |
| Bài 20 Lò cao luyện gang | tr. 98: nguyên liệu, C + O₂ → CO₂, C + CO₂ → 2CO, CO phản ứng với oxide của sắt, xỉ nổi, hai cửa tháo, khí thải gần miệng lò. tr. 97: công dụng của gang | Kính phóng to phân tử |
| Bài 25 Mỏ dầu dưới đáy biển | tr. 114, 115: ba lớp khí – dầu – nước mặn, khoan, thu, vận chuyển, chưng cất, ứng dụng (vẽ 5 trong 9 phân đoạn của Bảng 25.1) | Lớp đá chắn |
| Bài 30 Hạt gạo và chiếc nón lá | tr. 135–137: đều tạo từ glucose, iodine cho màu xanh tím, người chỉ có enzyme thuỷ phân tinh bột | Mạch xoắn, mạch thẳng xếp bó; mỗi chỗ nối tách một phân tử nước; iodine nằm trong lòng xoắn |
| Bài 34 Giọt nước làm nên hang động | tr. 150: CaCO₃ tan dần trong nước có CO₂ tạo muối tan, muối chuyển hoá lại thành CaCO₃ rắn, CO₂, hơi nước; hang động | Nhũ đá, măng đá, cột đá và tên tiếng Anh |
| Bài 42 Chuỗi ngọc sự sống | tr. 181, 182: tổng chiều dài DNA tới hàng mét, nhân khoảng 5 µm, protein histone, sợi nhiễm sắc cuộn xoắn nhiều mức, mỗi chromatid một phân tử DNA | 1,7 vòng quanh mỗi hạt histone; màu các base |
| Bài 43 Nhiễm sắc thể chia đôi | tr. 186–188: nhân đôi trước kì đầu, bốn kì, hai tế bào con giống tế bào mẹ; giảm phân nhân đôi một lần, chia hai lần, bốn tế bào con còn một nửa số NST, tạo giao tử | Chỉ vẽ một cách xếp cặp ở kì giữa I; không vẽ trao đổi đoạn |

## 2. Hiểu sai được xử lí
Các lựa chọn sai ở bước Dự đoán, được hỏi lại khi quan sát: dầu nằm trong nước biển; trong gió có sẵn điện; DNA bị cắt ngắn để nằm trong nhân; giấy và cơm làm từ glucose khác nhau; mỗi tế bào con chỉ lấy một nửa; hợp kim cứng hơn vì nặng hơn; hang do sóng biển đào; đập vụn quặng là lấy được sắt.

## 3. Cần giáo viên duyệt [CẦN GIÁO VIÊN DUYỆT]
- Bài 34: SGK nhấn mạnh **mưa acid**; mô hình nói nước mưa có CO₂, chỉ nhắc mưa acid trong nút thông tin.
- Bài 18, 20: có nên dùng lời giải thích "các lớp nguyên tử trượt" cho lớp 9 hay chỉ để tham khảo.
- Bài 30: chỉ vẽ mạch tinh bột không nhánh.
- Lời máy đọc các từ *chromatid, histone, enzyme, carbon monoxide* trong câu tiếng Việt: cần người nghe lại. Phụ đề ghi "khí CO", máy đọc "carbon monoxide" ở các câu thu thêm; câu có sẵn trong mẫu giữ nguyên.

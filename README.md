# EduVerse: học liệu số song ngữ Việt – Anh

Web app đi kèm sách giáo khoa Kết nối tri thức, cấp trung học cơ sở: tra thuật ngữ đúng nghĩa theo môn, nghe phát âm, làm thí nghiệm ảo, luyện nói. App **không thay sách giáo khoa** và không chép chữ hay hình của sách.

Phiên bản hiện tại và các thay đổi: [`PHIEN_BAN.md`](PHIEN_BAN.md). Nguồn và giấy phép: [`CREDITS.md`](CREDITS.md).

## Hiện có

| Môn | Bài |
|---|---|
| Khoa học tự nhiên 9 | Bài 1 đến 51 |
| Toán 9 | Chương I đến VI |
| Tin học 9 | Bài 1 đến 17 |
| Toán 8 | Chương I |

- Hơn 1 300 thuật ngữ có phiên âm, nghĩa theo môn và câu ví dụ; gần 400 thí nghiệm và mô phỏng.
- **Mô hình 3D** (bản nháp) "Từ hòn than đến ngọn đèn" (KHTN 9, Bài 14) và "Chuỗi ngọc sự sống" (Bài 42): trang riêng trong `mo-phong/`, dùng chung three.js và phần phản hồi, chạy được khi mất mạng sau lần mở đầu.
- Luyện nói có nút **Nói thử** chấm độ chuẩn phát âm; **Bài đo trước – sau** ẩn danh (chủ đề Điện) để biết lớp tiến bộ thế nào.
- Nội dung chưa được giáo viên bộ môn duyệt có nhãn "bản nháp" hoặc "chưa đối chiếu".
- Việc cần làm để đạt các yêu cầu phản biện: [`docs/HUONG_DAN_DAT_YEU_CAU.md`](docs/HUONG_DAN_DAT_YEU_CAU.md).

## Mở app

**Cách 1, có mạng:** mở địa chỉ trang web bằng Chrome, Edge hoặc Safari.

**Cách 2, không cần mạng:** tải cả thư mục về máy, nhấp đúp vào `index.html`. Không cài đặt, không cần tài khoản. Nút "Mở SGK" cần mạng; không có mạng thì dùng sách giấy.

| Việc | Cách làm |
|---|---|
| Ẩn, hiện tiếng Anh | Công tắc **Tiếng Anh** ở đầu bài, hoặc phím **E** |
| Xem nghĩa, nghe đọc | Bấm từ gạch chân |
| Cỡ chữ, giọng Anh hoặc Mỹ | Nút **Aa** |
| In | Dùng lệnh In của trình duyệt; Bài 11 KHTN 9 có phiếu A4 riêng |

Không nghe thấy tiếng: kiểm tra âm lượng, dùng Chrome hoặc Edge, hoặc cài giọng đọc tiếng Anh trong phần cài đặt của máy.

## Tài khoản và giao bài

Chỉ có khi nhà trường chạy máy chủ riêng: xem [`docs/HUONG_DAN_MAY_CHU.md`](docs/HUONG_DAN_MAY_CHU.md). App không thu họ tên, ngày sinh, số điện thoại, ảnh, giọng nói của học sinh. Chưa có phiếu đồng ý của phụ huynh thì không gửi dữ liệu lên máy chủ. Không dùng máy chủ thì kết quả học nằm trên máy của em.

## Dành cho người sửa mã

- HTML, CSS, JavaScript thuần. Khung trang ở `tools/index.template.html`, gom bằng `tools/build.mjs`; không sửa `index.html` bằng tay.
- Bắt đầu: `npm install`, sửa mã, `npm run gom`, rồi `npm test`. Hướng dẫn từng bước cho nhóm: [`docs/HUONG_DAN_NHOM.md`](docs/HUONG_DAN_NHOM.md).
- Quy ước của dự án: [`CLAUDE.md`](CLAUDE.md). Cách thêm bài và thí nghiệm: [`docs/KI_THUAT_MO_PHONG.md`](docs/KI_THUAT_MO_PHONG.md).

## Công cụ AI

Các bản 2.x được phát triển với Claude (Anthropic) theo yêu cầu của giáo viên hướng dẫn, trên nền bản 1.x. Việc đã làm từng ngày ghi ở [`NHAT_KY.md`](NHAT_KY.md).

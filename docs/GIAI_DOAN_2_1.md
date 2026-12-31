# Bản 2.1: tài khoản, bảo mật, đồng bộ

## Ai xem được gì

| Dữ liệu | Khách | Học sinh | Giáo viên | Quản trị |
| --- | --- | --- | --- | --- |
| Bài học, thí nghiệm | Có | Có | Có | Có |
| Kết quả học của em | Trên máy | Của mình | Chưa ở bản 2.1; lớp mình dạy từ bản 2.3 | Không |
| Danh sách mã của lớp, phiếu đồng ý | Không | Không | Lớp mình dạy | Chỉ thấy số lượng |
| Tài khoản giáo viên, nhật kí | Không | Không | Không | Có |
| Họ tên học sinh | Không lưu ở đâu trong app | | | |

## Đã xử lí 8 lỗ hổng nêu trong bản phân tích

1. Có máy chủ chạy được trên Cloudflare; bản GitHub ẩn nút Đăng nhập.
2. Trình duyệt không tự khai vai trò. **Còn lại:** tiến độ tự luyện vẫn do máy học sinh gửi, nên không dùng làm điểm; chấm ở máy chủ là việc của giai đoạn 3.
3. Không thu họ tên; phải có phiếu đồng ý mới đăng nhập được.
4. Học sinh không xem được kết quả của nhau.
5. Xoá tài khoản là xoá ở mọi bảng; có kiểm thử quét từng cột.
6. Sai mã và sai mật khẩu trả lời như nhau; lỗi máy chủ chỉ hiện mã lỗi.
7. Giới hạn số lần thử; có tiêu đề bảo mật; phiên nằm trong cookie mã trang không đọc được.
8. Đã gỡ khỏi máy chủ: diễn đàn, nhắn tin, kết bạn, thách đấu, xếp hạng, trợ lý AI, đăng ký tự do.

## Đồng bộ

Mỗi thay đổi có mã riêng. Máy chủ chỉ ghi khi máy học sinh đã biết bản mới nhất; nếu không, máy học sinh tải về, gộp, gửi lại. XP cộng phần tăng của từng máy, bài học giữ lần làm tốt hơn. Xem `js/gop-du-lieu.js`, `js/dong-bo.js`.

## Quay lại

App: nhánh `phien-ban-2.0`. Cơ sở dữ liệu: `db/migrations/0001_quay_lai.sql` (xoá hết, sao lưu trước).

## Chưa kiểm tra

- Chưa chạy trên Cloudflare thật; mới chạy trên máy chủ thử dùng SQLite cùng mã.
- Chưa thử với ứng dụng tạo mã trên điện thoại thật, điện thoại của học sinh, máy in của trường.
- Chưa có chuyên gia bảo mật độc lập rà soát. Phiếu đồng ý chưa được nhà trường duyệt.

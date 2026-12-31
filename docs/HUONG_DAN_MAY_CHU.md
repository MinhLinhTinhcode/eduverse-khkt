# Mở máy chủ EduVerse cho nhà trường

Làm một lần, khoảng 30 phút, trên máy tính. Không cần viết mã. Thầy cô tự đăng nhập Cloudflare; **không gửi mật khẩu hay khoá bí mật cho ai, kể cả trợ lý AI**.
Tên nút lấy từ tài liệu Cloudflare ngày 23/12/2026; giao diện của họ có thể đổi.

## Trước khi bắt đầu

- [ ] Tài khoản Cloudflare do **nhà trường** đứng tên, đã bật xác thực hai lớp.
- [ ] Nhà trường đã duyệt phiếu đồng ý (mở app, Lớp của tôi, Phiếu đồng ý) và chọn ngày xoá dữ liệu.
- [ ] Đã hỏi bộ phận pháp lí về việc đặt dữ liệu trên máy chủ Cloudflare, có thể nằm ngoài Việt Nam.

Chưa đủ ba việc này thì chỉ dùng **dữ liệu mẫu**.

## 1. Tạo cơ sở dữ liệu

1. Vào **D1 SQL database**, chọn **Create Database**, đặt tên `eduverse-truong`, chọn **Create**.
2. Mở cơ sở dữ liệu, chọn **Console**.
3. Mở tệp `db/migrations/0001_nen_2_1.sql` trên GitHub, chép toàn bộ, dán vào, chọn **Execute**.
4. Làm như vậy với `db/migrations/0002_duyet_hoc_lieu.sql` (từ bản 2.2). Đang dùng bản 2.1 thì tải bản sao lưu trước, chạy tệp này, rồi mới triển khai bản 2.2.
5. Rồi `db/migrations/0003_giao_bai.sql` (từ bản 2.6, phần giao bài). Đang dùng bản cũ hơn thì cũng tải bản sao lưu trước, chạy tệp này, rồi mới triển khai bản 2.6. Muốn quay lại: chạy `0003_quay_lai.sql`, mất mọi bài đã giao và bài làm, tài khoản vẫn còn.
6. Rồi `db/migrations/0004_thong_bao.sql` (từ bản 2.7, thông báo và nhắc bài). Đang dùng bản cũ hơn thì tải bản sao lưu trước, chạy tệp này, rồi mới triển khai bản 2.7. Muốn quay lại: chạy `0004_quay_lai.sql`, chỉ mất thông báo và yêu cầu giúp đỡ.
7. Rồi `db/migrations/0005_nang_luc.sql` (từ bản 2.8, năng lực). Đang dùng bản cũ hơn thì tải bản sao lưu trước, chạy tệp này, rồi mới triển khai bản 2.8. Muốn quay lại: chạy `0005_quay_lai.sql`, chỉ mất ngưỡng riêng và nhóm thầy cô tự chọn.

Tạo thêm một cơ sở dữ liệu `eduverse-thu` theo đúng cách trên để thử.

## 2. Tạo trang web

1. Vào **Workers & Pages**, chọn **Create application**. Ở cuối trang chọn liên kết sang **Pages**, rồi **Import an existing Git repository**.
2. Chọn GitHub, chọn repo `MinhLinhTinhcode/eduverse-khkt`, chọn **Begin setup**.
3. Điền: Production branch `main`; Framework preset để trống; Build command `node tools/dong-goi.mjs`; Build output directory `dist`.
4. Chọn **Save and Deploy**.

## 3. Đặt khoá và nối cơ sở dữ liệu

Trong trang vừa tạo, vào **Settings**.

1. **Bindings**, **Add**, **D1 database bindings**: Variable name là `DB`, chọn `eduverse-truong`.
2. **Variables and Secrets**, **Add**, thêm ba khoá, khoá nào cũng chọn **Encrypt**:

| Tên | Giá trị |
| --- | --- |
| `PEPPER` | 40 kí tự ngẫu nhiên |
| `BACKUP_KEY` | 40 kí tự ngẫu nhiên khác |
| `SETUP_CODE` | 16 kí tự ngẫu nhiên |

Dùng trình tạo mật khẩu của trình duyệt hoặc phần mềm quản lí mật khẩu. **Ghi cả ba vào giấy, niêm phong, cất ở nhà trường.** Mất `PEPPER` thì mọi mật khẩu hỏng; mất `BACKUP_KEY` thì không mở được bản sao lưu.

3. Nếu Cloudflare cho chọn môi trường, bản Preview nối với `eduverse-thu`, không nối với dữ liệu thật.
4. Vào **Deployments**, triển khai lại để các mục trên có hiệu lực.

## 4. Mở máy

1. Mở địa chỉ trang, thêm `#/mo-may` ở cuối.
2. Nhập `SETUP_CODE`, đặt mã quản trị, ví dụ `qt-truong`. Ghi lại mật khẩu dùng một lần.
3. Đăng nhập, đặt mật khẩu mới, bật mã 6 số, cất mã dự phòng.
4. Thêm giáo viên và phát thẻ. Với giáo viên KHTN được phân công duyệt câu hỏi, bấm **Giao duyệt KHTN**. Giáo viên đăng nhập, tạo lớp, tạo mã, in thẻ, ghi nhận phiếu.

Kiểm tra nhanh: mở địa chỉ trang, thêm `/db/migrations/0001_nen_2_1.sql`. Phải **không** thấy nội dung tệp.

## Việc định kì

| Khi nào | Việc | Ai |
| --- | --- | --- |
| Hằng tuần | Quản trị, Tải bản sao lưu; cất vào ổ của trường | Quản trị |
| Mỗi học kì | Thử khôi phục vào cơ sở dữ liệu trống | Quản trị |
| Có yêu cầu xoá | Xoá trong 20 ngày | Giáo viên lớp |
| Hết năm học | Xoá lớp, huỷ các bản sao lưu cũ | Giáo viên, quản trị |

Bản sao lưu cũ vẫn chứa tài khoản đã xoá. Chỉ giữ bản của **8 tuần gần nhất**. Sau khi khôi phục, xoá lại những em đã yêu cầu xoá trong khoảng thời gian đó.

## Khôi phục

1. Tạo cơ sở dữ liệu D1 mới, chạy tệp ở bước 1, đổi binding `DB` sang cơ sở dữ liệu mới, triển khai lại. Giữ nguyên `PEPPER` và `BACKUP_KEY`.
2. Mở `#/mo-may`, chọn **Khôi phục từ bản sao lưu**, nhập `SETUP_CODE`, chọn tệp `.evbk`.

## Khi có sự cố

- **Lộ mật khẩu một em:** giáo viên mở mã em đó, Làm thẻ mới. Mọi máy cũ bị đăng xuất.
- **Giáo viên mất điện thoại:** dùng mã dự phòng, hoặc nhờ quản trị bấm Đặt lại.
- **Quản trị mất cả điện thoại và mã dự phòng:** khôi phục từ bản sao lưu không giúp được. Vì vậy phải cất mã dự phòng.
- **Nghi lộ dữ liệu:** tắt trang ở Cloudflare, báo người phụ trách dữ liệu của nhà trường ngay.

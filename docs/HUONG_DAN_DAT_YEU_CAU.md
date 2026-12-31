# Làm cho đạt 3 yêu cầu phản biện (26/12/2026)

Yêu cầu: (1) giá trị thật cho người học, học liệu đúng chương trình; (2) công cụ quản lí cho giáo viên; (3) bảo mật, dữ liệu, đồng bộ.
Mã của cả ba phần đã có (bản 2.13). Phần còn lại là việc **người thật** phải làm, theo thứ tự dưới đây.

## Việc 1. Dựng máy chủ trình diễn cho giám khảo (khoảng 20 phút)

Đã làm sẵn: cơ sở dữ liệu D1 tên **`eduverse-trinh-dien`** trong tài khoản Cloudflare của nhóm, đã chạy đủ 5 tệp `db/migrations` (24 bảng, lược đồ số 5).

Em làm trên trang Cloudflare (đăng nhập bằng tài khoản của em, không gửi mật khẩu cho ai):

1. **Workers & Pages → Create → Pages → Import an existing Git repository.** Nếu chưa thấy `MinhLinhTinhcode/eduverse-khkt`, bấm *Add account* để cho Cloudflare đọc repo này.
2. Chọn repo `MinhLinhTinhcode/eduverse-khkt`, đặt tên dự án `eduverse-trinh-dien`.
   - Production branch: `main`
   - Framework preset: *None*
   - Build command: `node tools/dong-goi.mjs`
   - Build output directory: `dist`
   - Bấm **Save and Deploy**.
3. Vào dự án → **Settings → Bindings → Add → D1 database**: tên biến `DB`, chọn `eduverse-trinh-dien`.
4. **Settings → Variables and Secrets**, thêm 4 mục:
   - `MOI_TRUONG` = `thu` (chữ thường, kiểu *Text*: app hiện nhãn "máy chủ thử, dữ liệu mẫu")
   - `PEPPER`, `BACKUP_KEY`: mỗi cái 40 kí tự ngẫu nhiên, kiểu *Secret*
   - `SETUP_CODE`: 16 kí tự ngẫu nhiên, kiểu *Secret*
   Dùng trình tạo mật khẩu của trình duyệt. Ghi ba khoá bí mật vào giấy, cất kĩ.
5. **Deployments → Retry deployment** để các mục trên có hiệu lực.
6. Mở `https://eduverse-trinh-dien.pages.dev/#/mo-may`, nhập `SETUP_CODE`, đặt mã quản trị `qt-truong`, đăng nhập, đổi mật khẩu, bật mã 6 số.
7. Trong Quản trị: thêm một giáo viên mẫu `gv-mau`, bấm **Giao duyệt KHTN**. Đăng nhập `gv-mau` → **Lớp của tôi** → tạo lớp `9A9`, tạo 10 mã học sinh, in thẻ, **ghi nhận phiếu đồng ý** cho cả 10 mã (dữ liệu mẫu).
8. Kiểm tra: mở `https://eduverse-trinh-dien.pages.dev/db/migrations/0001_nen_2_1.sql` phải **không** thấy nội dung tệp.

Ghi vào hồ sơ dự thi: địa chỉ trang, mã `gv-mau` và 2 mã học sinh mẫu kèm mật khẩu thẻ. Chỉ dùng **dữ liệu mẫu**, không nhập học sinh thật.

## Việc 2. Giáo viên bộ môn duyệt câu hỏi (yêu cầu 1)

Máy chủ chỉ phát cho học sinh những câu đã được giáo viên duyệt. Hiện **chưa câu nào được duyệt**.

1. Giáo viên KHTN đăng nhập (đã được Giao duyệt KHTN) → **Tôi → Bám chương trình**.
2. Đọc từng câu của chủ đề Điện (82 câu): bấm **Duyệt**, hoặc **Cần sửa** kèm lí do.
3. Xem lại danh sách hiểu sai và hoạt động sửa 5 phút ở cùng trang.
4. Ghi họ tên giáo viên duyệt và ngày vào `NHAT_KY.md`.

AI không được thay giáo viên bấm Duyệt (CLAUDE.md mục 5).

## Việc 3. Đo trước – sau với một lớp thật (bằng chứng giá trị)

Không cần máy chủ, không thu tên học sinh. Nên xin ý kiến nhà trường trước.

1. **Trước khi học chủ đề Điện:** học sinh mở app → **Tôi → Bài đo trước – sau**, chọn "Trước khi học", ghi lớp, **chép mã bí mật vào vở**, làm khoảng 15 phút. Phần nói 30 giây: thầy cô hoặc bạn chấm 4 tiêu chí.
2. Học sinh bấm **Sao chép mã** và gửi thầy cô (Zalo lớp hoặc chép ra giấy).
3. Học xong chủ đề Điện có dùng app (Bài 11–13).
4. **Sau khi học:** làm lại, chọn "Sau khi học xong", nhập **đúng mã bí mật cũ**.
5. Thầy cô: **Tôi → Đo trước – sau** → dán tất cả mã → xem bảng Trước → Sau và mức tiến bộ → **Tải bảng CSV**.
6. Đưa bảng vào báo cáo dự thi: số em, điểm trung bình Trước/Sau, mức tiến bộ, kèm nhận xét của giáo viên. Lớp dưới khoảng 20 em thì ghi rõ là thử nhỏ, chưa kết luận chung.

Bộ câu đo lấy từ bộ câu chủ đề Điện, cũng đang là bản nháp: nên duyệt (Việc 2) trước khi đo.

## Việc 4. Mở rộng yêu cầu cần đạt sang chủ đề khác

Hiện chỉ chủ đề Điện (Bài 11–13) gắn 11 yêu cầu cần đạt. Muốn thêm, ví dụ chủ đề Ánh sáng:

1. Giáo viên mở văn bản Chương trình GDPT 2018 môn KHTN (kèm TT 32/2018/TT-BGDĐT), tìm phần lớp 9, chủ đề cần làm.
2. **Chép nguyên văn** từng yêu cầu cần đạt và **số trang** vào bảng (Word hoặc Excel): mã gợi ý (ví dụ `ASANG-01`), nội dung, trang, bài SGK.
3. Gửi bảng cho người sửa mã (hoặc Claude) để thêm vào `js/data/yccd.js` và gắn nhãn cho câu hỏi.

Không để AI tự nhớ lại nội dung yêu cầu cần đạt: phải chép từ văn bản của Bộ (đúng quy tắc ghi ở đầu `js/data/yccd.js`).

## Việc 5. Bảo mật trước khi dùng thật

- Tài khoản Cloudflare: bật xác thực hai lớp, chỉ 1–2 người giữ.
- Hằng tuần: Quản trị → **Tải bản sao lưu**, cất vào ổ của trường. Mỗi học kì thử khôi phục một lần.
- Trước khi dùng với học sinh thật: nhà trường duyệt **phiếu đồng ý của phụ huynh** (bản 2.8) và hỏi bộ phận pháp lí về việc dữ liệu nằm trên máy chủ Cloudflare (có thể ngoài Việt Nam).
- Phiếu đồng ý nên ghi thêm: nút **Nói thử** có thể gửi giọng nói tới dịch vụ nhận dạng của hãng trình duyệt (Google, Apple, Microsoft) khi máy không nhận dạng tại chỗ được; EduVerse không lưu giọng nói. Học sinh phải tự đánh dấu đồng ý mới dùng được.

# Hướng dẫn giáo viên soạn bài mới (không cần lập trình)

## Cách 1 — Soạn ngay trong EduVerse (điện thoại hoặc máy tính)

1. Chọn vai **Giáo viên** → **Góc giáo viên** → **Soạn bài**.
2. Làm lần lượt 6 bước, mỗi màn hình một việc:
   1. **Thông tin**: lớp, môn, tên bài tiếng Việt và tiếng Anh.
   2. **Mục tiêu**: mỗi dòng một mục tiêu (Việt và Anh).
   3. **Từ khoá**: 6–8 từ; mỗi từ có tiếng Anh, phiên âm, nghĩa Việt, một câu mẫu đầy đủ (tối đa 15 từ).
   4. **Nội dung**: các phần của bài, mỗi phần có đoạn Việt và đoạn Anh.
   5. **Câu hỏi**: ít nhất 3 câu, đánh dấu đáp án đúng.
   6. **Kiểm tra và lưu**: EduVerse tự báo chỗ thiếu (thiếu dịch, thiếu phiên âm, câu quá dài, thiếu nguồn…).
3. Bấm **Lưu và xem trong sách**: bài hiện ngay trong sách lớp đã chọn, chủ đề **Bài giáo viên soạn**, ghi "(chờ duyệt)". Bài chỉ nằm trên máy này.
4. Bấm **Tải tệp .json** để gửi bài cho tổ chuyên môn hoặc người quản lí trang.

Bản nháp tự lưu trên máy. Có thể mở lại tệp .json người khác gửi bằng **Mở tệp bài (.json)**.

## Cách 2 — Đưa bài lên trang cho cả trường

Người quản lí trang làm 3 việc trên GitHub, không sửa mã:

1. Tải tệp `<mã-bài>.json` vào thư mục `content/lessons/`. Tên tệp phải trùng trường `id`.
2. Mở `content/index.json`, thêm tên tệp vào danh sách `lessons`.
3. Chạy `node tools/kiem-tra-noi-dung.mjs --strict` (hoặc xem báo cáo `docs/KIEM_TRA_NOI_DUNG.md`). Còn lỗi ❌ thì sửa trước.

## Duyệt bài

- Bài có `reviewStatus` khác `"approved"` **không hiện cho học sinh**, chỉ hiện ở vai Giáo viên.
- Chỉ **giáo viên bộ môn thật** được đổi thành `"reviewStatus": "approved"` và ghi tên vào `"reviewedBy"`.
- Không chép nguyên văn hay hình của SGK; chỉ dùng tên bài và mục tiêu để liên kết. Số liệu chưa chắc ghi `[CẦN GIÁO VIÊN DUYỆT]`.
- `digitalSafetyCodes` chỉ ghi mã NLS-ATM1 … NLS-ATM8 khi bài thực sự tích hợp; không thì để trống.

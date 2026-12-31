# Hướng dẫn nhóm tự hoàn thiện EduVerse

## 1. Cài một lần

1. Cài [Node.js](https://nodejs.org) bản LTS (từ 22 trở lên) và [GitHub Desktop](https://desktop.github.com).
2. Mở GitHub Desktop, đăng nhập tài khoản **của chính em**, chọn **File → Clone repository**, chọn `MinhLinhTinhcode/eduverse-khkt`.
3. Chọn **Repository → Open in Command Prompt**, gõ `npm install`.

## 2. Mỗi lần sửa

1. Trong GitHub Desktop, bấm **Fetch origin** rồi **Pull** để lấy bản mới nhất.
2. **Current branch → New branch**, đặt tên theo việc, ví dụ `minh-mach-dien`.
3. Sửa tệp trong `js/`, `css/` hoặc `tools/index.template.html`. Không sửa `index.html` và `js/eduverse.….js`, vì hai tệp này do máy tạo.
4. Gõ `npm run gom`, rồi nhấp đúp `index.html` để xem.
5. Gõ `npm test`. Dòng `fail` phải là `0`.
6. Trong GitHub Desktop, viết ngắn gọn đã sửa gì và vì sao, bấm **Commit**, rồi **Publish branch**.
7. Bấm **Create Pull Request** để bạn cùng nhóm và cô xem trước khi gộp vào `main`. Gộp vào `main` thì trang web tự cập nhật.

Lịch sử GitHub ghi ngày giờ và tên người sửa. Mỗi em dùng tài khoản của mình, không dùng chung.

## 3. Tìm chỗ cần sửa

| Muốn sửa | Tệp |
|---|---|
| Bài mẫu Điện trở, định luật Ohm | `js/data/kem-khtn9-bai11.js` |
| Tính toán mạch điện | `js/circuit-lab.js` |
| Từ vựng | `js/data/glossary.js` |
| Câu tiếng Anh trong lớp | `js/data/cau-lop.js` |
| Màu sắc, cỡ chữ | `css/giao-dien.css`, `css/kem-sach.css` |

## 4. Khi dùng AI

- Em tự nghĩ ra việc cần làm, tự gõ yêu cầu, tự chạy thử và tự quyết định giữ hay bỏ.
- Lưu lại câu lệnh và phản hồi ngay trong buổi đó.
- Ghi vào phần mô tả commit: phần nào em viết, phần nào AI viết.
- Chỉ giữ đoạn mã mà em giải thích được.
- Không đưa tên, ảnh, điểm của bạn học vào AI hoặc vào kho này.

## 5. Nhật ký nghiên cứu

Nhật ký nghiên cứu do hai em tự ghi trong ngày, để ở sổ hoặc tệp riêng. Tệp `NHAT_KY.md` trong kho do AI ghi, không dùng thay được. Không ghi lùi ngày.

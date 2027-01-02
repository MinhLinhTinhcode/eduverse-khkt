# Khung thí nghiệm dùng chung

Dành cho nhóm, để làm Prompt 2. Bản nháp, chờ giáo viên duyệt.

## Ba tệp, mỗi tệp một việc

| Tệp | Việc |
|---|---|
| `js/khung-tn.js` | Khung chung: bốn chặng, câu hỏi, ô nhập, bảng, đồ thị. Không biết gì về điện hay ánh sáng. |
| `js/tn-ohm.js` | Một thí nghiệm cụ thể: vẽ dụng cụ, câu hỏi, cách chấm số đọc. |
| `js/tn-den.js` | Thí nghiệm bóng đèn Hình 11.1: lần đo chỉ cần một chạm, không nhập số. |
| `js/tn-mach.js` | Mạch nối tiếp, song song Bài 12: nhiều ampe kế, vừa nhập số vừa so bằng một chạm. |
| `js/tn-quang.js` | Khúc xạ (Bài 5), phản xạ toàn phần (Bài 6), dựng ảnh qua thấu kính (Bài 8): kéo đèn, vật, màn hoặc bấm nút. |
| `js/tn-tieu-cu.js` | Đo tiêu cự (Bài 9): vật và màn cùng dịch, đọc thước mm, ba lần đo lấy trung bình. |
| `js/tn-cam-ung.js` | Nam châm và cuộn dây, sáu tình huống có dòng điện cảm ứng (Bài 14): có chuyển động theo thời gian thật, điện kế để lại vệt vàng. |
| `js/tn-cam-ung-2.js` | Nam châm điện, nam châm quay với hai đèn LED, bóp cuộn dây (Bài 14). Câu của nhóm nằm gọn ở `NHOM` đầu tệp. |
| `js/tn-day-hoat-dong.js` | Kim loại với nước, acid, dung dịch muối (Bài 19): thả kim loại vào bình, soi gần, chọn điều em thấy. |
| `js/tn-ong-nghiem.js` | Tráng bạc (Bài 29), thuỷ phân tinh bột (Bài 30): hai ống nghiệm, cốc nước nóng; khai các bước ở `buoc`, hoạt cảnh ở `viec`. |
| `js/circuit-lab.js` | Tính toán mạch điện. Không sửa. |

## Máy nhớ gì khi em làm thí nghiệm

Khung giữ một "trang vở" tên `S`: đang ở chặng nào (`buoc`), em đoán gì (`doan`), các số đã đo (`so`), sai mấy lần (`sai`).
Lần đang đo luôn là **ô trống đầu tiên** của `so`. Vì vậy không thể ghi nhầm số của lần này vào hàng khác.

Mỗi lần em bấm, một hàm nhận trang vở cũ và trả trang vở mới: `doan` (chọn dự đoán), `ghi` (ghi số), `chonDo` (trả lời một chạm, máy tự ghi số), `doLai` (xoá một ô để đo lại), `tra` (trả lời câu nhận xét). Sau đó màn hình vẽ lại theo trang vở.

## Vì sao ô nhập có lúc không hiện

Trước khi mở ô nhập, khung hỏi thí nghiệm: "dụng cụ đúng mức chưa?" (hàm `san`). Với bài Ohm, vôn kế phải lệch dưới 0,02 V so với mức cần đo.

## Thêm một thí nghiệm mới

1. Chép `js/tn-ohm.js` thành tệp mới, đổi phần hình, câu hỏi và hàm `cham`.
2. Khai báo tệp trong `tools/index.template.html`, ngay sau `js/tn-ohm.js`.
3. Viết kiểm thử theo `tests/khung-tn.test.mjs`, ít nhất năm bộ số.
4. `npm run gom`, rồi `npm test`.

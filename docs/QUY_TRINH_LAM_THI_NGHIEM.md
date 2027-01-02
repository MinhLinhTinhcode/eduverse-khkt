# Quy trình làm lại thí nghiệm theo khung từng bước

Dành cho Minh, Hưng và AI cùng làm. Mỗi lần làm **một đợt ba thí nghiệm**, xong hẳn mới sang đợt sau.

## 1. Ai làm việc gì

| Người | Việc |
|---|---|
| Minh, Hưng | Chọn thí nghiệm. Tự viết câu dự đoán, câu nhận xét, câu kết luận. Làm thử trên điện thoại. Tự ghi nhật ký nghiên cứu. |
| AI | Đọc bài, vẽ dụng cụ, viết mã, kiểm thử, ghi lại việc mình đã làm. |
| Giáo viên hướng dẫn | Xem nội dung khoa học, đồng ý rồi mới đưa lên web. |

AI **không** viết hộ nhật ký nghiên cứu, số liệu thử với người dùng hay kết luận của đề tài; không ghi lùi ngày.

## 2. Bảy bước cho mỗi đợt

1. **Đọc.** AI đọc `CLAUDE.md`, tệp này, `docs/KHUNG_THI_NGHIEM.md`, bài học trong `js/data/lesson-khtn9-bai<số>.js`, bản thí nghiệm cũ và hàm tính của nó.
2. **Hỏi nhóm, rồi dừng.** Với mỗi thí nghiệm, AI viết không quá 8 dòng: học sinh sẽ thao tác gì, đo hoặc quan sát mấy lần, số liệu lấy ở đâu, chỗ nào sách không có. Sau đó hỏi nhóm ba câu: *Câu dự đoán là gì? Em muốn học sinh rút ra nhận xét nào? Câu kết luận bằng lời của em?* Chờ nhóm trả lời.
3. **Làm.** Viết theo mẫu ở mục 3. Dùng câu của nhóm; chỉ sửa chính tả và chỗ sai khoa học, sửa gì thì nói lại.
4. **Ảnh đại diện.** Mỗi thí nghiệm một ảnh riêng ở `img/bia/`, khai vào `BIA_RIENG` trong `js/giao-dien.js`. Không để hai thẻ trùng ảnh.
5. **Kiểm thử.** Xem mục 4. Còn một lỗi cũng chưa được báo là xong.
6. **Ghi lại.** `PHIEN_BAN.md`, `NHAT_KY.md` (để trống dòng "Học sinh quyết định" cho nhóm), phiếu `docs/PHAN_BIEN_KHTN9_BAI<số>.md`, tăng số phiên bản, đổi chữ "chưa" thành "xong" ở bảng mục 5.
7. **Đẩy lên nhánh mới** `tn-dot-<số đợt>`, tách từ `web`. Không đẩy thẳng lên `web`. Đưa nhóm đường dẫn tạo pull request và dừng. Giáo viên đồng ý thì Minh tự bấm Merge.

## 3. Một thí nghiệm đạt yêu cầu

- Bốn chặng: **Dự đoán, Đo, Nhận xét, Kết luận**. Mỗi lúc chỉ một câu hỏi, một việc.
- Việc chính làm được bằng **một chạm**: kéo vật trong hình hoặc bấm một nút đều được. Chữ trên nút 1 đến 3 từ.
- Học sinh **tự đọc số hoặc tự nhìn hiện tượng**, máy không hiện sẵn đáp số. Sai thì gợi ý chỗ cần nhìn, không phạt.
- Có từ 3 đến 6 lần đo, bảng tự điền, một đồ thị hoặc sơ đồ. Chạm một ô trong bảng là đo lại lần đó.
- Hình dụng cụ giống thật, sáng, sạch, có đổ bóng; không giống đồ chơi nhựa. Điện thoại có hình soi gần ngay cạnh câu hỏi.
- Mỗi câu có tiếng Việt và tiếng Anh ngắn.
- Số liệu theo SGK và giống mô hình 3D cùng bài. Sách không ghi thì tra nguồn tin cậy, ghi nguồn và ghi `[CẦN GIÁO VIÊN DUYỆT]`. Không đoán, không bịa.
- Dùng lại hàm tính có sẵn (`OpticsLab.engine`, `EmLab.engine`, `ChemLab.engine`), không viết lại công thức.
- Thí nghiệm nguy hiểm có cảnh báo không tự làm ở nhà, bằng hai thứ tiếng.
- Không chép chữ hay hình của SGK.

**Tệp mẫu để làm theo:**

| Loại thí nghiệm | Mẫu |
|---|---|
| Đọc số trên kim | `js/tn-ohm.js`, `js/tn-mach.js` |
| Chọn bằng một chạm | `js/tn-den.js` |
| Kéo vật, đọc thước hoặc góc | `js/tn-quang.js`, `js/tn-tieu-cu.js` |
| Có chuyển động | `js/tn-cam-ung.js` |
| Hoá học, ống nghiệm | `js/tn-day-hoat-dong.js`, `js/tn-ong-nghiem.js` |

**Giữ nguyên:** mã thí nghiệm (cột Mã), chỗ đặt trong `js/interactive.js`, các khoá `sgk.*`, `wrangler.toml`, cơ sở dữ liệu. Bỏ bản cũ khỏi `LabSims` nhưng giữ hàm tính nếu chỗ khác còn dùng. Nạp tệp mới trong `tools/index.template.html`, rồi chạy `npm run gom`; không sửa `index.html` bằng tay.

## 4. Kiểm thử trước khi báo xong

- `tests/<tên tệp>.test.mjs`: hàm tính với ít nhất 5 bộ số (bình thường, giới hạn, bất thường) và làm trọn kịch bản.
- `tests/e2e-<tên tệp>.mjs`: bấm, kéo, bàn phím ở 360 px và 1280 px, cả nền tối. Chép từ `tests/e2e-tn-day-hoat-dong.mjs`.
- Chạy `npm test`, `tests/e2e-khung-tn.mjs`, `tests/e2e-the-thi-nghiem.mjs`, `tests/e2e-giao-dien.mjs`.
- Mở ảnh chụp ra xem: chữ không đè nhau, nút không tràn, hình không bị cắt.
- Báo thật: kiểm thử nào đạt, việc gì chưa thử được.

## 5. Danh sách lần lượt

Đã xong 15 thí nghiệm ở Bài 5, 6, 8, 9, 11, 12, 14, 19, 29, 30. Bảng dưới là 39 thí nghiệm nên làm tiếp, do AI đề xuất; **nhóm được đổi thứ tự, bỏ hoặc thêm**. Phần lớn mục còn lại trong app là bài tập xếp thẻ, tra bảng, không cần chuyển sang khung này.

| Đợt | Chủ đề | Bài | Thí nghiệm | Mã | Tình trạng |
|---|---|---|---|---|---|
| 1 | Điện từ | 14 | Nam châm điện và cuộn dây | `em-electro` | đang làm, chờ câu của nhóm |
| 1 | Điện từ | 14 | Nam châm quay và hai đèn LED | `em-rotmagnet` | đang làm, chờ câu của nhóm |
| 1 | Điện từ | 14 | Bóp cuộn dây: có dòng điện không? | `em-squeeze` | đang làm, chờ câu của nhóm |
| 2 | Điện, nhiệt | 11 | Điện trở của dây dẫn | `circ-wire` | chưa |
| 2 | Điện, nhiệt | 13 | Điện năng và công suất điện | `pow-wui` | chưa |
| 2 | Điện, nhiệt | 15 | Tác dụng nhiệt và phát sáng | `eff-heat` | chưa |
| 3 | Điện từ, điện | 14 | Máy phát điện xoay chiều | `em-generator` | chưa |
| 3 | Điện từ, điện | 15 | Tác dụng từ của dòng điện | `eff-magnet` | chưa |
| 3 | Điện từ, điện | 11 | Đồ thị của định luật Ohm | `circ-ohmlaw` | chưa |
| 4 | Ánh sáng | 7 | Tán sắc ánh sáng trắng | `oprism-disp` | chưa |
| 4 | Ánh sáng | 7 | Màu sắc của vật | `oprism-colour` | chưa |
| 4 | Ánh sáng | 10 | Kính lúp | `omag-glass` | chưa |
| 5 | Ánh sáng | 5 | Tìm tia khúc xạ bằng đinh ghim | `olab-pins` | chưa |
| 5 | Ánh sáng | 9 | Đo tiêu cự bằng hai vị trí thấu kính | `obench-bessel` | chưa |
| 5 | Ánh sáng | 8 | Tia sáng qua thấu kính | `olens-rays` | chưa |
| 6 | Kim loại | 18 | Kim loại tác dụng với oxygen | `chem-o2` | chưa |
| 6 | Kim loại | 18 | Kim loại với chlorine, lưu huỳnh | `chem-cl` | chưa |
| 6 | Kim loại | 18 | Kim loại tác dụng với dung dịch muối | `chem-salt` | chưa |
| 7 | Carbon, hydrocarbon | 21 | Than gỗ hấp phụ chất màu | `nm-charcoal` | chưa |
| 7 | Carbon, hydrocarbon | 23 | Thí nghiệm đốt butane | `mol-burn` | chưa |
| 7 | Carbon, hydrocarbon | 24 | Phản ứng cộng Br₂ | `mol-add` | chưa |
| 8 | Ethylic alcohol, acetic acid | 26 | Thí nghiệm đốt cháy ethylic alcohol | `eth-burn` | chưa |
| 8 | Ethylic alcohol, acetic acid | 26 | Natri phản ứng với ethylic alcohol | `eth-na` | chưa |
| 8 | Ethylic alcohol, acetic acid | 27 | Tính acid của acetic acid | `ace-acid` | chưa |
| 9 | Ester, chất béo, đường | 27 | Phản ứng ester hoá | `ester` | chưa |
| 9 | Ester, chất béo, đường | 28 | Phản ứng xà phòng hoá | `saponify` | chưa |
| 9 | Ester, chất béo, đường | 29 | Lên men rượu của glucose | `gluc-ferment` | chưa |
| 10 | Tinh bột, protein | 30 | Thử iodine với hồ tinh bột | `iodine` | chưa |
| 10 | Tinh bột, protein | 30 | Enzyme và khả năng tiêu hoá | `digest` | chưa |
| 10 | Tinh bột, protein | 31 | Thí nghiệm lòng trắng trứng | `egg-lab` | chưa |
| 11 | Tơ, đá vôi, dầu mỏ | 31 | Phân biệt tơ tằm với tơ nylon | `fibre-burn` | chưa |
| 11 | Tơ, đá vôi, dầu mỏ | 33 | Phân loại đá và thử đá | `rock-test` | chưa |
| 11 | Tơ, đá vôi, dầu mỏ | 25 | Tháp chưng cất dầu mỏ | `distill` | chưa |
| 12 | Năng lượng, công | 2 | Động năng, thế năng, cơ năng | `energy` | chưa |
| 12 | Năng lượng, công | 3 | Cơ năng của vật rơi | `fall` | chưa |
| 12 | Năng lượng, công | 4 | Tính công khi kéo nghiêng | `work-force` | chưa |
| 13 | Di truyền | 36 | Vườn đậu ảo của Mendel | `pea-garden` | chưa |
| 13 | Di truyền | 37 | Lai phân tích | `test-cross` | chưa |
| 13 | Di truyền | 37 | Tự chọn phép lai | `cross-lab` | chưa |

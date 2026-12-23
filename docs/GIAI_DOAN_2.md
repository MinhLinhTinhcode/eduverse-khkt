# Giai đoạn 2 — Khung thí nghiệm ảo (23/12/2026)

Nguồn yêu cầu: tệp "Đánh giá EduVerse và bộ prompt nâng cấp", mục *Giai đoạn 2*.
Kèm theo: bật lại **Cửa hàng** theo yêu cầu của nhóm (Giai đoạn 1 đã ẩn mục này).

## Đã làm

| Thành phần | Tệp |
|---|---|
| Hàm tính toán thuần (không đụng giao diện): `tir`, `ohm`, `series`, số ngẫu nhiên có hạt giống, hồi quy, CSV | `js/lab-models.js` |
| Khung dùng chung: 3 bước Dự đoán → Đo và ghi → Rút quy luật; giao diện `mount`, `setLanguageLevel`, `getObservations`, `reset`, `destroy` | `js/lab-kit.js` |
| 3 thí nghiệm mẫu chạy trên khung | `js/lab-specs.js` |
| Thay thí nghiệm cũ ở đúng vị trí trong bài: `olab-tir` → `inq-tir` (Bài 6, tr. 30), `circ-ohmlaw` → `inq-ohm` (Bài 11, tr. 56), `ser-order` → `inq-series` (Bài 19, tr. 93) | `js/interactive.js` |
| Kiểm thử hàm tính toán (11 nhóm, mỗi thí nghiệm ≥ 5 bộ số) | `tests/lab-kit.test.mjs` |
| Kiểm thử giao diện: cảm ứng, bàn phím, CSV, hạt giống, 360 px, vùng chạm | `tests/e2e-giai-doan-2.mjs` |

Mỗi thí nghiệm có: câu hỏi nghiên cứu, ô dự đoán (khung *I predict that … because …*), biến thay đổi / biến đo / biến giữ nguyên, dụng cụ, ít nhất 3 lần ghi số liệu, đồ thị tự vẽ, câu hỏi rút quy luật, nút Đặt lại, Xuất CSV.
Biến giữ nguyên bị khoá sau lần ghi đầu (muốn đổi thì Đặt lại).
Sai số đo **tắt** mặc định; khi bật dùng hạt giống (mặc định 2026, giáo viên đổi được); lần đo thứ k dùng hạt giống `seed·1000 + k` nên cùng thao tác cho cùng số liệu.
Công thức và đáp án chỉ hiện ở bước 3, mà bước 3 chỉ mở khi đã ghi đủ 3 lần đo. Đường khớp trên đồ thị và vạch góc tới hạn cũng chỉ hiện sau khi trả lời.
Điểm môn học (câu rút quy luật) tách riêng; câu kết luận tiếng Anh chỉ lưu lại, không chấm ngữ pháp.

## Tiêu chí hoàn thành

| Tiêu chí | Kết quả |
|---|---|
| Hàm tính toán có kiểm thử | `npm test`: 31/31 đạt (11 kiểm thử mới) |
| Bài 6: góc tới hạn thuỷ tinh – không khí 41,8° (sai lệch < 0,1) | `tir.critical(1.5, 1)` = 41,81° |
| Làm trọn bằng cảm ứng | Bài 11 (chạm), Bài 19 (chạm): đạt |
| Làm trọn bằng bàn phím | Bài 6: Tab, Space, Enter, mũi tên (bước 0,1°): đạt |
| Ảnh 360 px và 1280 px, không tràn ngang, vùng chạm ≥ 44 px, không lỗi trang | `tests/e2e-giai-doan-2.mjs`: 36/36 đạt |

Chưa kiểm tra được: máy thật RAM 3 GB, trình đọc màn hình thật, chế độ tối của khung mới (màu tối sinh tự động bằng `tools/dark.py`, chưa soát bằng mắt).

---

## Phiếu phản biện bộ môn

> Vai chuyên gia do AI đảm nhận, **không thay giáo viên**. Cả 3 thí nghiệm coi là bản nháp (chưa "approved") cho tới khi giáo viên bộ môn thật kiểm tra.

### 1. KHTN 9 Bài 6 — Phản xạ toàn phần (Vật lí)

- **Yêu cầu cần đạt:** nêu được điều kiện xảy ra phản xạ toàn phần; tính được góc tới hạn.
- **Kiến thức đã kiểm tra:** định luật khúc xạ n₁·sin i = n₂·sin r; sin i_th = n₂/n₁; thuỷ tinh n = 1,5 → 41,81°; nước 1,33 → 48,75°; kim cương 2,42 → 24,41°. Tia vuông góc (i = 0) đi thẳng.
- **Hiểu sai đã xử lí:** "phản xạ toàn phần xảy ra ở mọi chiều truyền sáng" — thêm biến *chiều truyền ánh sáng*; đi từ không khí vào khối thì luôn có tia khúc xạ (đã kiểm thử ở i = 89,9°); câu hỏi rút quy luật có phương án sai đúng theo hiểu sai này.
- **Chỗ chưa chắc:** [CẦN GIÁO VIÊN DUYỆT] Tệp yêu cầu ghi "thuỷ tinh crown". Thuỷ tinh crown thực tế có n ≈ 1,52 (góc tới hạn ≈ 41,1°); bài học và mô phỏng dùng n = 1,5 (41,8°). Giao diện ghi "Thuỷ tinh (n = 1,5)", không ghi "crown". Chiết suất nước 1,33 và kim cương 2,42 là giá trị phổ biến, cần đối chiếu sách.
- **Giả thiết:** ánh sáng một màu, mặt phân cách phẳng, tia tới đi vào tâm khối bán trụ. Độ sáng tia phản xạ chỉ minh hoạ định tính (mờ khi còn tia khúc xạ, đậm khi phản xạ toàn phần).
- **Câu hỏi cho giáo viên:** có muốn dùng n = 1,52 cho đúng tên "crown" không? Có cần thêm bảng 6.1 của sách vào bước ghi số liệu không?

### 2. KHTN 9 Bài 11 — Định luật Ohm (Vật lí)

- **Yêu cầu cần đạt:** đo I theo U với điện trở không đổi, vẽ đồ thị, rút ra I tỉ lệ thuận với U, phát biểu I = U/R.
- **Kiến thức đã kiểm tra:** I = U/R; P = U²/R; ampe kế đọc tới nửa độ chia (thang 0,6 A độ chia 0,02 A; thang 3 A độ chia 0,1 A); đồ thị I–U là đường thẳng qua gốc; R ước lượng từ số liệu = 1/k với k là hệ số góc qua gốc.
- **Hiểu sai đã xử lí:** "dòng điện bị tiêu hao khi qua bóng đèn/điện trở" — thêm biến *vị trí ampe kế* (trước/sau điện trở), số chỉ như nhau (đã kiểm thử).
- **Quá thang, vượt định mức:** I > thang → "Quá thang đo / Over range", không cho ghi. P > 5 W → cảnh báo nóng, không cho ghi. P > 6 W (1,2 lần định mức) → điện trở cháy, mạch hở, I = 0 cho tới khi Đặt lại. Đã kiểm thử toàn dải: không trường hợp nào vượt định mức mà vẫn ghi được.
- **Chỗ chưa chắc:** [CẦN GIÁO VIÊN DUYỆT] Bộ điện trở 10 Ω, 20 Ω, 40 Ω, định mức 5 W và nguồn 0–12 V là giá trị của bộ thí nghiệm mô phỏng, không lấy từ sách. Ngưỡng "cháy" 1,2 lần định mức là quy ước mô phỏng (giống mạch Hình 11.1 ở Giai đoạn 1), thực tế phụ thuộc linh kiện và thời gian.
- **Câu hỏi cho giáo viên:** trường có dùng ampe kế hai thang 0,6 A / 3 A không? Có muốn bắt học sinh tự chọn thang phù hợp (hiện mặc định 3 A)?

### 3. KHTN 9 Bài 19 — Dãy hoạt động hoá học (Hoá học)

- **Yêu cầu cần đạt:** tiến hành thí nghiệm kim loại với acid và dung dịch muối, rút ra dãy hoạt động; viết được phương trình.
- **Kiến thức đã kiểm tra:** dãy K, Na, Ca, Mg, Al, Zn, Fe, Pb, (H), Cu, Ag, Au (theo sách tr. 93, như tệp `js/chem-series.js` đã ghi). Phương trình đã cân bằng: Fe + 2HCl → FeCl₂ + H₂; Fe + CuSO₄ → FeSO₄ + Cu; Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag; Mg + ZnSO₄ → MgSO₄ + Zn… Khi thử đủ 25 cặp, số dung dịch phản ứng được là Mg 5, Zn 4, Fe 3, Cu 1, Ag 0 → đúng thứ tự Mg > Zn > Fe > Cu > Ag.
- **Ba mức hiện tượng – hạt – kí hiệu:** hiện tượng (bọt khí, lớp kim loại bám, dung dịch nhạt màu) → phương trình kí hiệu ở bước 3. Mức hạt chưa có hình (để Giai đoạn 4).
- **Hiểu sai đã xử lí:** "mọi kim loại đều đẩy được hydrogen khỏi acid" — Cu, Ag + HCl cho kết quả không phản ứng; kết luận nói rõ "không phải kim loại nào cũng đẩy được hydrogen". Thêm: kim loại cùng loại với muối (Zn + ZnSO₄) không có biến đổi.
- **An toàn:** cảnh báo song ngữ (HCl ăn mòn, AgNO₃ làm đen da, kính và găng tay, có giáo viên, không làm ở nhà); ghi rõ mô phỏng không thay thế thực hành thật. Không dùng K, Na, Ca.
- **Chỗ chưa chắc:** [CẦN GIÁO VIÊN DUYỆT] Fe + AgNO₃ viết thành Fe(NO₃)₂ (sắt dư); khi AgNO₃ dư có thể tạo Fe(NO₃)₃. Mức độ sủi bọt chỉ định tính, không có số liệu tốc độ.
- **Câu hỏi cho giáo viên:** có cần bắt buộc thử ít nhất 10 cặp trước khi xếp thứ tự không (hiện tối thiểu 3 theo yêu cầu chung, có nhắc thử thêm)?

### Tiếng Anh (CLIL)

- Câu tiếng Anh ở các bước ≤ 15 từ phần lớn; một số câu giải thích ở bước 3 dài hơn (tối đa ~20 từ) — để Giai đoạn 3 rút gọn theo thang 4 bậc.
- Từ có nghĩa riêng trong môn: *solution* (dung dịch), *scale* (thang đo), *rating* (định mức), *critical angle* (góc tới hạn).
- `setLanguageLevel` đã có 4 mức hiển thị (Việt + từ Anh / Anh trước, bấm mở Việt / Anh kèm Việt nhỏ / chỉ Anh); thang 4 bậc đầy đủ thuộc Giai đoạn 3.

# Phiếu phản biện bộ môn — Mô hình 3D "Từ hòn than đến ngọn đèn" (KHTN 9, bài 14)

Người lập: AI (Claude), đóng vai chuyên gia Vật lí và tiếng Anh. **Chưa phải ý kiến của giáo viên bộ môn thật.** Chỉ giáo viên mới được duyệt.

Trang: `mo-phong/bai-14/` (bản 2.16, bản nháp) · Mã: `tools/mo-phong/bai-14/` · Kiểm thử: `tests/mo-hinh-may-phat.test.mjs`, `tests/e2e-mo-phong-bai-14.mjs`

## 1. Yêu cầu cần đạt liên quan
- Giải thích được nguyên tắc tạo ra dòng điện xoay chiều bằng khung dây quay trong từ trường (theo mục tiêu đang ghi trong `js/data/lesson-khtn9-bai14.js`).
- Nhận biết chuỗi biến đổi năng lượng ở nhà máy nhiệt điện (hoá năng → nhiệt năng → cơ năng → điện năng) — phần này chỉ là bối cảnh, không thêm kiến thức.

## 2. Kiến thức đã kiểm tra trong mã
| Nội dung | Cách làm trong mô hình | Kiểm thử |
|---|---|---|
| Mặt khung ⟂ đường sức: qua nhiều nhất, i = 0 | θ = 0°, 180°: 18/18 đường sức màu cam, đèn tắt, đồ thị qua 0 | có |
| Mặt khung ∥ đường sức: không đường nào qua, i lớn nhất | θ = 90°, 270°: 0 đường sức, đèn sáng nhất ở tốc độ đó | có |
| Đổi chiều sau mỗi nửa vòng | i(θ + 180°) = −i(θ); hạt sáng chạy ngược chiều | có |
| Quay nhanh hơn: tần số và cường độ tăng | i tỉ lệ với số vòng/giây; f (Hz) = số vòng/giây (máy 2 cực) | có |
| Khung đứng yên thật thì không có dòng điện | tốc độ 0: i = 0 ở mọi góc, nhãn "Khung đứng yên" | có |
| Dừng hình ≠ đứng yên | nhãn "Dừng hình: khoảnh khắc khung đang quay đều" | e2e |
| Vành khuyên (không phải vành bán khuyên) | hai vành riêng, mỗi đầu khung một vành, hai chổi quét | xem hình |
| Đèn không vượt mức | độ sáng giữ ở 1 khi quá tốc độ lớn nhất | có |

Số đường sức, độ sáng đèn, đồ thị và hạt dòng điện đều lấy từ **một** hàm `state(θ, n)`.

## 3. Hiểu sai hay gặp và cách mô hình xử lí
1. *"Đường sức qua khung nhiều nhất thì dòng điện lớn nhất."* → Câu hỏi 2 ở vị trí 0° buộc em nhìn đèn tắt dù 18 đường sức đang qua khung; bước So sánh nói rõ dòng điện phụ thuộc vào **sự thay đổi** số đường sức.
2. *"Dòng điện xoay chiều là dòng điện yếu lúc mạnh nhưng một chiều."* → Ở 270° có câu hỏi về chiều (cùng chiều / ngược chiều lúc 90°); chọn sai thì được nhắc so chiều hạt sáng.
3. *"Ảnh dừng hình là khung đứng yên nên có/không có dòng điện."* → Hai nhãn khác nhau; ở bước Khám phá kéo tốc độ về 0 để thấy khung đứng yên thật thì đèn tắt ở mọi góc.

## 4. Chỗ chưa chắc — cần giáo viên đối chiếu SGK [CẦN GIÁO VIÊN DUYỆT]
- Số bài "Bài 14" và tên bài lấy theo danh mục đang có trong app; chưa đối chiếu sách giấy.
- Thuật ngữ "vành khuyên", "chổi quét", "đường sức từ", "khung dây" — đúng như cách dùng trong bài 14 của app; cần xem SGK có dùng y hệt không.
- Quy ước góc 0° là lúc **mặt khung vuông góc** với đường sức. Nếu SGK dùng quy ước khác (ví dụ góc giữa mặt khung và đường sức) thì phải sửa nhãn góc.
- Dòng điện có đơn vị tương đối, không phải ampe. Tốc độ quay chỉ 0–1,6 vòng/giây để mắt theo kịp; lưới điện thật là 50 Hz.
- Nhà máy nhiệt điện được rút gọn (không có bình ngưng, máy biến áp…).
- Giấy phép giọng đọc tiếng Việt: dữ liệu CC BY 4.0 nhưng mô hình được tinh chỉnh từ giọng `lessac` — xem `CREDITS.md`.

## 5. Tiếng Anh
- Câu tiếng Anh ngắn, một ý một câu: *When is the current zero? · Field lines through the coil? · What is the current? · The current is zero when the coil is perpendicular to the field lines.*
- Câu kết luận học sinh tự ghép: *The current is zero when the most field lines pass through the coil.* (đổi ngày 30/12/2026, xem `PHAN_BIEN_CAU_KET.md`)
- Tên bộ phận có phiên âm: coil, magnet, magnetic field lines, slip rings, brushes, shaft, lamp, turbine, boiler, coal.

## 6. Lời đọc (bản 2.16)
Tiếng Anh: 23 câu giọng Anh – Anh (Piper en_GB-cori), nhận dạng giọng nói nghe đúng 23/23 (`tools/mo-phong/bai-14/am/bao_cao.json`); shaft đọc /ʃɑːft/, coil /kɔɪl/ đúng phiên âm trên màn hình. Tiếng Việt: giọng máy cũ đã bỏ; hiện bằng phụ đề cho tới khi có bản thu giọng Bắc (`docs/DANH_SACH_THU_AM_BAI14.md`).

## 6b. Điều nút thông tin đã ghi thêm
Máy thật có nhiều vòng dây; ở nhà máy điện thường nam châm quay, cuộn dây đứng yên; khi dừng hình đèn vẫn sáng vì là khoảnh khắc khung đang quay đều — khung đứng yên thật thì không có dòng điện.

## 7. Câu hỏi cho giáo viên
1. Quy ước góc ở mục 4 có khớp cách thầy cô dạy không?
2. Có muốn thêm một câu hỏi về tần số (quay nhanh gấp đôi thì đổi chiều bao nhiêu lần/giây) ở bước Khám phá không?
3. Có cần bản in A4 cho mô hình này không (hiện chưa có)?

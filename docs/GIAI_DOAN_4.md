# Giai đoạn 4 — Mô hình 3D trực quan (23/12/2026)

Nguồn yêu cầu: tệp "Đánh giá EduVerse và bộ prompt nâng cấp", mục *Giai đoạn 4*. Ba mô hình làm lần lượt A → B → C; mỗi mô hình xong kiểm thử mới sang mô hình sau.

Kèm theo (yêu cầu của nhóm cùng ngày): sách chia **chủ đề → bài** (mở sách chỉ thấy chủ đề, bấm chủ đề mới thấy bài), bớt chữ; **luyện tập nằm trong bài** (tab "✏️ Luyện tập"; đọc tới trang cuối, nút "Trang sau" đổi thành "Luyện tập ✏️" và mở luyện tập của chính bài đó; bỏ nút Luyện tập trùng trên thanh đọc sách).

## Đã làm

| Phần | Tệp |
|---|---|
| Hàm tính toán thuần: dòng điện theo góc quay, lắp alkane (hoá trị, toạ độ tứ diện), DNA (bổ sung, xoắn phải, đối song song) | `js/model-calc.js`, kiểm thử `tests/model-calc.test.mjs` |
| Trình xem chung: tải Three.js khi bấm, xoay/phóng bằng chuột, cảm ứng (kéo, chụm hai ngón), bàn phím (mũi tên, + −); chạm bộ phận → nhãn song ngữ + nghe; danh sách bộ phận bấm được bằng bàn phím; Tách lớp; Đặt lại góc nhìn; câu hỏi ngay trên mô hình; ghi chú phóng đại / màu quy ước; bản 2D; giải phóng bộ nhớ | `js/model3d.js` |
| Three.js rút gọn (chỉ các lớp cần dùng) | `js/vendor/three-lite.js`, cách dựng lại: `tools/build-three.mjs` |
| Vị trí trong sách: Bài 14 tr. 71, Bài 23 tr. 108, Bài 38 tr. 167 | `js/interactive.js` |

### A. Bài 14 — Khung dây quay giữa hai cực nam châm
Điều khiển tốc độ quay (0–3 vòng/s) và số vòng dây (1–100); nút **Dừng hình** để kéo góc quay θ và đọc giá trị tức thời. Đồ thị i(θ) hình sin; điểm đánh dấu chạy đúng pha với khung: i = 0 khi mặt khung vuông góc với đường sức (θ = 0°, 180°), lớn nhất khi song song (90°), đổi chiều sau mỗi nửa vòng. Không quay thì không có dòng điện.

### B. Bài 23 — Lắp methane, ethane, propane
Chọn nguyên tử → **+ H**, **+ C**, **Bỏ nguyên tử**, **Lắp sẵn mục tiêu**, **Làm lại**. Mỗi carbon hiện số liên kết x/4; carbon thiếu liên kết được báo bằng chữ đỏ; gắn liên kết thứ 5 bị chặn và báo. Toạ độ tứ diện đều: mọi góc liên kết 109,47° (kiểm thử từng góc của cả 3 phân tử). Nhận ra CH₄ / C₂H₆ / C₃H₈ khi đủ.

### C. Bài 38 — DNA
Chuỗi 12 cặp base, xoắn **phải**, 10 cặp/vòng; hai mạch ghi 5′ và 3′ ngược chiều. **Tách hai mạch** (có chuyển động, tắt khi máy bật "giảm chuyển động"). **Ghép base bổ sung** cho 4 vị trí bỏ trống: chọn A/T/G/C, Kiểm tra (ô sai viền đỏ), Xem đáp án; base chưa ghép hiện màu xám trên mô hình 3D để không lộ đáp án.

## Tiêu chí hoàn thành

| Tiêu chí | Kết quả |
|---|---|
| Ngân sách | Mô hình dựng bằng mã, không tệp ngoài. Thư viện tải khi cần: ~511 KB, ~128 KB nén (≤ 2 MB). Mã tải lần đầu **không** tăng phần 3D đáng kể (mã mô hình ~25 KB trong gói chung). Gói chung của cả trang vẫn vượt 300 KB nén từ trước — việc này chưa thuộc giai đoạn 4. |
| ≥ 30 khung hình/giây | 60 khung/giây khi khung dây quay, đo trên máy thử không có GPU (SwiftShader). Chưa đo trên điện thoại RAM 3 GB thật. |
| Bản 2D thay thế | Máy không có WebGL: chỉ hiện nút "Bản 2D" kèm lí do; RAM máy báo < 3 GB: mặc định 2D; học sinh có thể chọn 2D (nhớ ở khoá mới `sgk.model2d`). Bản 2D cùng nhãn, cùng danh sách bộ phận, cùng câu hỏi, không tải Three.js. |
| Giải phóng bộ nhớ khi đóng | Bấm Đóng, rời trang, hoặc trang sách vẽ lại: huỷ vòng vẽ, giải phóng hình, vật liệu, ảnh chữ, bộ dựng hình, mất ngữ cảnh WebGL (kiểm thử: `mem` = null, không còn canvas). |
| Giáo viên bộ môn duyệt từng mô hình | **Chưa** — cần giáo viên Vật lí, Hoá, Sinh thật duyệt (phiếu bên dưới). |
| Kiểm thử | `npm test` 40/40; `tests/e2e-giai-doan-4.mjs` 42/42 |

## Phiếu phản biện bộ môn

### A. Vật lí — Bài 14
- **Đã kiểm tra:** e = N·B·S·ω·sin θ (θ giữa pháp tuyến và đường sức), i = e/R; N = 40, 1 vòng/s → i lớn nhất 251,3 mA với B = 0,2 T, S = 0,01 m², R = 2 Ω.
- **Hiểu sai đã xử lí:** "dòng điện lớn nhất khi từ thông qua khung lớn nhất" — câu hỏi và đồ thị cho thấy i = 0 đúng lúc từ thông lớn nhất (mặt khung vuông góc đường sức); "khung đứng yên trong từ trường vẫn có dòng" — tốc độ 0 cho i = 0 ở mọi góc.
- **Chưa chắc [CẦN GIÁO VIÊN DUYỆT]:** B, S, R là giá trị mô phỏng, không lấy từ SGK. Hình vẽ vành khuyên + thanh quét (máy phát xoay chiều); sách có thể vẽ khác.
- **Câu hỏi cho giáo viên:** có cần thêm bóng đèn / điện kế trên mô hình không?

### B. Hoá học — Bài 23
- **Đã kiểm tra:** hoá trị C = IV, H = I; công thức chung CₙH₂ₙ₊₂ với n = 1–3; góc tứ diện arccos(−1/3) = 109,47°; độ dài liên kết C–C 1,54 Å, C–H 1,09 Å (giá trị phổ biến trong sách hoá đại cương).
- **Ba mức:** hạt (mô hình 3D) — kí hiệu (công thức phân tử, công thức cấu tạo 2D). Mức hiện tượng không có trong mô hình này.
- **Hiểu sai đã xử lí:** "phân tử methane phẳng, góc 90°" — câu hỏi 90° / 109,5° / 120° / 180° kèm giải thích; bản 2D ghi rõ "2D không thể hiện góc 109,5°".
- **Chưa chắc:** chỉ lắp mạch thẳng, tối đa 3 carbon; màu quy ước đen/trắng.
- **An toàn:** không có thí nghiệm thật; không cần cảnh báo.

### C. Sinh học — Bài 38
- **Đã kiểm tra:** A–T, G–C; hai mạch đối song song (5′→3′ ngược nhau); xoắn phải (kiểm thử hàm toạ độ và cả phép đặt trục trong 3D là phép quay, không phải phép gương); 10 cặp/vòng; đường kính 2 nm, mỗi cặp 0,34 nm.
- **Cấp tổ chức:** mức phân tử. Ghi rõ "mô hình không đúng tỉ lệ", chiều cao kéo giãn 3 lần.
- **Hiểu sai đã xử lí:** "hai mạch cùng chiều" (câu hỏi); "A ghép với G" (ghép base có kiểm tra từng vị trí).
- **Chưa chắc [CẦN GIÁO VIÊN DUYỆT]:** hai mạch đặt lệch 180°, không vẽ rãnh lớn / rãnh nhỏ; số liên kết hydrogen (A–T: 2, G–C: 3) chỉ ghi trong nhãn, chưa vẽ.

## Chưa kiểm tra được
Điện thoại thật (cảm ứng chụm hai ngón, RAM 3 GB, nhiệt độ máy khi quay lâu), trình đọc màn hình thật, Safari trên iPhone.

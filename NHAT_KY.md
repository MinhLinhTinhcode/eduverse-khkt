# NHẬT KÝ DỰ ÁN

Mỗi lần làm việc ghi: ngày, việc học sinh quyết định, việc AI hỗ trợ, kết quả thử (CLAUDE.md mục 12).

> **Đính chính 25/12/2026.** Đây là nhật ký phát triển phần mềm, do AI (Claude) ghi; **không phải** nhật ký nghiên cứu của học sinh. Các bản 2.x từ 23/12/2026 làm theo yêu cầu của giáo viên hướng dẫn. Mục "Học sinh quyết định" bên dưới là tên mục có sẵn trong khuôn: những dòng AI đã điền ở đó là yêu cầu do giáo viên hướng dẫn gửi, không phải bằng chứng về việc học sinh tự làm.

## 02/01/2027 — Bản 2.46 (chưa xong): đợt 1, ba thí nghiệm Bài 14

**Học sinh quyết định:**

**AI hỗ trợ (Claude, theo tệp "Câu 2" nhóm gửi):** viết `js/tn-cam-ung-2.js` cho nam châm điện, nam châm quay với hai đèn LED, bóp cuộn dây; ba ảnh đại diện; sửa lời hướng dẫn hoạt động trong Bài 14; sửa lỗi cũ "nam châm đã dừng mà đèn vẫn sáng". Câu dự đoán, nhận xét, kết luận để trống chờ nhóm viết.

**Kết quả thử (máy thử):** `npm test` 339/339; tn-cam-ung-2 327/327; tn-cam-ung 210/210; khung-tn 147/147; the-thi-nghiem 110/110; giao-dien 10391/10391.

**Chưa kiểm tra được:** điện thoại thật; nội dung chờ giáo viên duyệt.

## 02/01/2027 — Bản 2.45: nhãn "Demo"

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude, theo yêu cầu của giáo viên hướng dẫn):** đổi nhãn "Bản nháp – chờ giáo viên duyệt" thành "Demo"; gộp bản 2.44 của nhóm về kho buimai123.

**Kết quả thử:** `npm test` 332/332; tn-ong-nghiem 168/168, tn-day-hoat-dong 240/240, tn-cam-ung 210/210, tn-quang 201/201, tn-mach 153/153, tn-den 70/70, khung-tn 147/147, the-thi-nghiem 110/110, bat-dau 110/110, giao-dien 10391/10391, noi-de-dich 191/191, tai-khoan 69/69, giao-bai 132/132.

**Chưa kiểm tra được:** điện thoại thật.

## 02/01/2027 — Bản 2.44: tráng bạc (Bài 29), thuỷ phân tinh bột (Bài 30)

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude, theo bảng việc nhóm gửi):** làm tiếp từ bản 2.43 của giáo viên hướng dẫn; viết `js/tn-ong-nghiem.js`, ảnh bìa, kiểm thử; sửa hướng dẫn hoạt động trong Bài 29, 30. Câu dự đoán, nhận xét do AI viết nháp, nhóm cần đọc và sửa thành câu của mình.

**Kết quả thử (máy thử):** `npm test` 332/332; tn-ong-nghiem 168/168; tn-day-hoat-dong 240/240; tn-mach 153/153; khung-tn 147/147; tn-den 70/70; the-thi-nghiem 110/110; giao-dien 10391/10391. Đính chính: lần đẩy đầu (commit trước) ghi giao-dien đạt là sai, lúc đó còn 4 lỗi con trỏ; đã sửa và chạy lại.

**Chưa kiểm tra được:** điện thoại thật; nội dung chờ giáo viên duyệt.

## 01/01/2027 — Bản 2.43: ba thí nghiệm dãy hoạt động hoá học (Bài 19)

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude):** viết `js/tn-day-hoat-dong.js`; dựng ba ảnh bằng Blender (`tools/hinh-3d/bia_hoa.py`). Câu dự đoán, nhận xét do AI soạn nháp; nhóm chưa chọn câu.

**Kết quả thử:** `npm test` 327/327; tn-day-hoat-dong 240/240, tn-cam-ung 210/210, tn-quang 201/201, tn-mach 153/153, tn-den 70/70, khung-tn 147/147, the-thi-nghiem 110/110, bat-dau 110/110, giao-dien 10391/10391, noi-de-dich 191/191, tai-khoan 69/69, giao-bai 132/132 (đồng hồ thử đặt ban ngày).

**Chưa kiểm tra được:** điện thoại thật.

## 01/01/2027 — Bản 2.42: đo tiêu cự (Bài 9), cảm ứng điện từ (Bài 14)

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude):** viết `js/tn-tieu-cu.js`, `js/tn-cam-ung.js`; dựng ba ảnh bằng Blender (`tools/hinh-3d/bia_camung.py`). Câu dự đoán, nhận xét do AI soạn nháp; nhóm chưa chọn câu.

**Kết quả thử:** `npm test` 321/321; tn-cam-ung 210/210, tn-quang 201/201, tn-mach 153/153, tn-den 70/70, khung-tn 147/147, the-thi-nghiem 110/110, bat-dau 110/110, giao-dien 10391/10391, noi-de-dich 191/191, tai-khoan 69/69, giao-bai 132/132 (đồng hồ thử đặt ban ngày).

**Chưa kiểm tra được:** điện thoại thật.

## 01/01/2027 — Bản 2.41: ba thí nghiệm ánh sáng (Bài 5, 6, 8)

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude):** viết `js/tn-quang.js` theo gợi ý ở tệp 52 của giáo viên hướng dẫn; dựng ba ảnh bằng Blender (`tools/hinh-3d/bia_quang.py`). Câu dự đoán, nhận xét do AI soạn nháp; nhóm chưa chọn câu.

**Kết quả thử:** `npm test` 312/312; tn-quang 201/201, tn-mach 153/153, tn-den 70/70, khung-tn 147/147, the-thi-nghiem 110/110, bat-dau 110/110, giao-dien 10391/10391, noi-de-dich 191/191, tai-khoan 69/69, giao-bai 132/132 (đồng hồ thử đặt ban ngày, vì sau 21 giờ máy không hiện thông báo).

**Chưa kiểm tra được:** điện thoại thật.

## 01/01/2027 — Bản 2.40.1: ảnh đại diện riêng cho 9 thí nghiệm điện

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude, theo góp ý của giáo viên hướng dẫn):** dựng 9 ảnh bằng Blender (`tools/hinh-3d/bia_dien.py`).

## 01/01/2027 — Bản 2.40: mạch nối tiếp và song song (Bài 12)

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude):** viết `js/tn-mach.js` theo gợi ý ở tệp 52 của giáo viên hướng dẫn. Câu dự đoán, nhận xét do AI soạn nháp; nhóm chưa chọn câu.

**Kết quả thử:** `npm test` 304/304; tn-mach 153/153, tn-den 70/70, khung-tn 147/147, the-thi-nghiem 110/110, bat-dau 110/110, giao-dien 10391/10391.

**Chưa kiểm tra được:** điện thoại thật.

## 01/01/2027 — Bản 2.39.1: bớt một nút ở trang đầu

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude, theo góp ý của giáo viên hướng dẫn):** bỏ nút "Tiếng Anh trên lớp" ở trang đầu giáo viên; Luyện nói mở đúng phần theo vai.

**Kết quả thử:** `npm test` 298/298; bat-dau 110/110, noi-de-dich 191/191, tai-khoan 69/69.

## 01/01/2027 — Bản 2.39: đủ 51 mô hình 3D trong app

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude, theo yêu cầu của giáo viên hướng dẫn: kho 3D chưa hiện đủ)**
- Tách 21 tệp mẫu số 31 đến 51 thành trang trong app; gắn thẻ vào bài; ảnh đại diện; hình 2D dự phòng; mục "Tất cả 3D".
- Ảnh đại diện riêng cho thí nghiệm Hình 11.1 (bản 2.38.1).

**Kết quả thử:** `npm test` 298/298; `e2e-mo-phong-mau.mjs` ở 1280 × 760: 21 mô hình, mỗi mô hình 198 đến 203 bước đạt, có làm đủ ba nhiệm vụ bằng chuột; mở cả 21 ở 360 px và 1280 px không lỗi; kiểm kiến thức `e2e-khoa-hoc.mjs` 56/56 (số 31 đến 40); giao-dien 10391/10391, the-thi-nghiem 110/110, bat-dau 106/106, linh-vat 48/48, tn-den 70/70, khung-tn 147/147.

**Chưa kiểm tra được:** điện thoại thật; tốc độ trên máy yếu; nội dung chờ giáo viên bộ môn duyệt.

## 01/01/2027 — Bản 2.38: làm lại thí nghiệm Hình 11.1

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude, theo góp ý của giáo viên hướng dẫn: thí nghiệm cũ rối, khó thực hiện)**
- Viết `js/tn-den.js`; thêm lần đo một chạm vào `js/khung-tn.js`; sửa hướng dẫn hoạt động trong Bài 11.

**Kết quả thử:** `npm test` 256/256; trình duyệt tự động: tn-den 70/70, khung-tn 147/147, the-thi-nghiem 102/102, bat-dau 106/106, linh-vat 48/48, giao-dien 10391/10391, noi-de-dich 191/191, tai-khoan 69/69, giao-bai 132/132.

**Chưa kiểm tra được:** điện thoại thật; trị số R₁, R₂, R₃ chờ giáo viên duyệt.

## 23/12/2026 — Prompt tổng và Giai đoạn 1 (sửa lỗi, khoá an toàn)

**Học sinh quyết định**
- Nâng cấp theo tệp "Đánh giá EduVerse và bộ prompt nâng cấp"; làm prompt tổng trước, rồi Giai đoạn 1.
- Cho phép AI đẩy mã lên nhánh riêng trên GitHub.

**AI hỗ trợ (Claude)**
- Lưu prompt tổng vào `CLAUDE.md`; viết báo cáo đọc repo `docs/BAO_CAO_DOC_REPO.md`.
- Giai đoạn 1, mục 1–11 (chi tiết ở `docs/GIAI_DOAN_1.md`), phiếu phản biện `docs/PHAN_BIEN_KHTN9_BAI11.md`.

**Kết quả thử**
- `npm test`: 13/13 đạt (mạch điện bài 11, bóng vượt định mức, quá thang đo; API xếp hạng 401 và chỉ trong lớp).
- `tests/e2e-giai-doan-1.mjs` ở 360 px và 1280 px: 26/26 đạt, không lỗi bảng điều khiển.
- Mở thử 229 trang của app: không trang trống, không lỗi.

**Chưa làm được / cần người thật**
- Trị số R1, R2, R3 trong SGK chưa được xác nhận (đang dùng 24, 36, 48 Ω theo đề xuất trong tệp đánh giá).
- Chưa thử trên điện thoại thật và trên trang thật sau khi gộp.
- Service worker: trình duyệt nhúng trong ứng dụng Claude không đăng ký được (lỗi của trình duyệt đó); chưa thử lại trên Chrome điện thoại.

## 23/12/2026 — Làm lại giao diện cho gọn (nhánh giao-dien-moi)

**Học sinh quyết định** (nhóm tự ghi: giữ gì, bỏ gì, đổi gì sau khi xem bản này)
- …

**AI hỗ trợ (Claude, theo yêu cầu của giáo viên hướng dẫn)**
- Viết `js/giao-dien.js`, `css/giao-dien.css`; sửa `js/app.js`, `practice.js`, `duo.js`, `talk.js`, `grade.js`.
- Bốn mục Học, Thí nghiệm, Luyện nói, Tôi; bỏ khỏi màn hình thanh bên, xếp hạng, cuộc thi, nhiệm vụ, xu, cấp, tim, bốn trò chơi trùng. Dữ liệu cũ `sgk.*` không đổi.
- Sửa lỗi công thức mất kí hiệu Ω, ρ, 𝒫, η, ε; sửa bảng từ vựng bị cắt đầu trên máy tính.
- Hình cá heo trong `js/giao-dien.js` (DOLPHIN) do AI vẽ tạm. Nhóm cần thay bằng linh vật tự thiết kế.

**Kết quả thử**
- `npm test` và `tests/e2e-giao-dien.mjs` (mở mọi trang bài, thí nghiệm, luyện tập ở 360 px và 1280 px).

**Chưa thử**
- Đăng nhập, nhóm lớp và lưu lên máy chủ; điện thoại thật; học sinh dùng thử.

## 23/12/2026 — Giai đoạn 1: bài mẫu KHTN 9 Bài 11, app đi kèm SGK (nhánh bai-mau-khtn9-bai11)

**Giáo viên hướng dẫn quyết định:** app đi kèm SGK gốc, không dựng lại sách; làm một bài mẫu trước; cấp 3 để sau cùng, tách khỏi phần dự thi.

**Học sinh quyết định** (nhóm tự ghi)
- …

**AI hỗ trợ (Claude)**
- Viết `js/data/sgk-links.js`, `js/data/kem-khtn9-bai11.js`, `js/kem-sach.js`, `css/kem-sach.css`; sửa `sw.js` để dùng được khi mất mạng và khi đặt ở thư mục con.
- Soạn nháp 8 thuật ngữ, câu thầy cô, câu học sinh, 8 câu hỏi. Chưa có giáo viên duyệt.
- Thêm thư viện tạo mã QR (MIT), ghi trong `CREDITS.md`.

**Kết quả thử:** `npm test`, `tests/e2e-giao-dien.mjs` đều đạt. Đã mở SGK KHTN 9 trang 53–57 trên web để đối chiếu số trang và Bảng 11.2.

**Chưa thử:** 15 sách còn lại đúng số trang chưa; điện thoại và máy chiếu thật; giọng đọc trên từng máy; dạy thật trên lớp.

## 23/12/2026 — Phân cấp chữ Bài 11 (nhánh bai-11-phan-cap-chu)

**Góp ý của giáo viên hướng dẫn sau khi dùng thử:** giao diện thân thiện, dễ dùng hơn; nhưng chữ Anh, Việt, phiên âm, giải thích gần cùng cỡ và màu, chưa rõ đâu là trọng tâm.

**AI hỗ trợ (Claude):** đặt bốn vai trò chữ khác nhau về cỡ, độ đậm, màu, vị trí; áp dụng cho bài học, luyện tập, lời thầy cô và màn chiếu.

## 23/12/2026 — Mục Luyện nói (nhánh luyen-noi)

**Giáo viên hướng dẫn yêu cầu:** tham khảo thêm Phụ lục Common Classroom English và bản mô tả "Halo Class" cho mục Luyện nói.

**AI hỗ trợ (Claude):** gộp 17 nhóm câu của thầy cô thành 8 lúc trong tiết, mỗi lúc 6 câu dùng ngay; thêm câu còn thiếu; tìm bằng tiếng Việt không dấu; phóng to một câu; câu đáp; thu giọng rồi nghe lại ngay trên máy; soạn cách đọc bằng chữ Việt (bản nháp).

**Chờ giáo viên Tiếng Anh duyệt:** cách đọc bằng chữ Việt, câu đáp, mức A2/B1/B2 của các câu ngoài phụ lục.

**Chưa làm:** chấm phát âm, trợ lý AI, nói tiếng Việt để tìm câu (các việc này gửi giọng nói hoặc chữ ra ngoài máy).

## 23/12/2026 — Bộ hình mới (nhánh hinh-ve)

**Giáo viên hướng dẫn góp ý:** biểu tượng chưa đẹp, học sinh cần hình bắt mắt.

**AI hỗ trợ (Claude):** vẽ cá heo diễn các tình huống trong mục Luyện nói và 10 hình dụng cụ cho môn học, thí nghiệm; thay emoji và nét vẽ tạm ở các chỗ đó.

**Việc của nhóm học sinh:** chọn, sửa hoặc tự vẽ lại linh vật, rồi ghi vào đây nhóm đã quyết định gì.

## 23/12/2026 — Linh vật 3D và cách gọi (nhánh hinh-ve)

**Giáo viên hướng dẫn quyết định:** đổi nhãn thành Học sinh, Giáo viên; linh vật theo phong cách 3D trong ảnh tham khảo.

**AI hỗ trợ (Claude):** dựng cá heo 3D đội nón lá, quàng khăn đỏ (học sinh) và đeo kính, thắt nơ (giáo viên), 22 cảnh và 10 dụng cụ; thay bộ hình phẳng vẽ trước đó; chuẩn hoá cách gọi trong mục Luyện nói.

## 23/12/2026 — Thêm mẫu câu, nút 3D, linh vật cam trắng (nhánh hinh-ve)

**Giáo viên hướng dẫn quyết định:** mỗi nhóm khoảng 20 câu; nút 3D; linh vật màu cam pha trắng, đáng yêu hơn.

**AI hỗ trợ (Claude):** 11 nhóm học sinh, mỗi nhóm 20 câu; 10 nhóm giáo viên, mỗi nhóm từ 21 câu, tách riêng giờ Toán, KHTN, Tin học; bỏ mục gập; gộp câu gần trùng; làm lại nút và linh vật.

**Chờ giáo viên duyệt:** câu mới viết, cách đọc bằng chữ Việt, các câu an toàn trong giờ KHTN.

## 23/12/2026 — Phiên bản 2.0

**Giáo viên hướng dẫn quyết định:** giữ linh vật màu xanh; dùng phông Nunito; mỗi lần sửa ra một phiên bản hoàn chỉnh và đẩy lên GitHub.

## 23/12/2026 — Phiên bản 2.1: tài khoản, bảo mật, đồng bộ

**Góp ý của chuyên gia:** ưu tiên bảo mật, quản lí dữ liệu người dùng và đồng bộ.

**Giáo viên hướng dẫn quyết định:** nâng cấp theo từng giai đoạn; không thu họ tên học sinh; phải có đồng ý của phụ huynh.

**AI hỗ trợ (Claude):** viết lại mã máy chủ, đồng bộ, màn hình tài khoản, lớp, quản trị; bộ kiểm thử bằng dữ liệu mẫu; bản nháp phiếu đồng ý và hướng dẫn mở máy chủ.

**Chờ nhà trường:** duyệt phiếu đồng ý, chọn hạn lưu, mở tài khoản Cloudflare.

**Việc của nhóm học sinh:** thử đăng nhập bằng dữ liệu mẫu, tìm chỗ khó hiểu, ghi vào đây.

## 23/12/2026 — Bản 2.2: học liệu chủ đề Điện KHTN 9

**Người dùng quyết định**
- Giao AI tự tìm văn bản chương trình và làm giai đoạn 2.

**AI hỗ trợ (Claude)**
- Tìm và đọc chương trình môn KHTN (Thông tư 32/2018/TT-BGDĐT), chép 11 yêu cầu cần đạt, trang 61–62.
- Soạn 39 câu, gắn nhãn câu cũ, làm vòng hỏi lại bằng tiếng Việt và trang duyệt.

**Kết quả thử**
- `npm test`, `tests/e2e-giao-dien.mjs`, `tests/e2e-tai-khoan.mjs`: đạt hết.

**Cần người thật**
- Giáo viên KHTN đối chiếu 11 yêu cầu với bản chương trình của trường và duyệt câu hỏi.
- Chưa thử với học sinh, chưa thử trên điện thoại thật, chưa thử trên Cloudflare thật.

## 23/12/2026 — Bản 2.3: nút mở SGK cho mọi bài

**Người dùng quyết định:** gắn nút mở SGK cho tất cả các bài đang có.

**AI hỗ trợ (Claude):** đối chiếu mục lục 5 cuốn sách trên taphuan.nxbgd.vn, lập bảng trang đầu của 105 bài, gắn nút. Phát hiện số trang trong app sai ở Tin học 9 Bài 14–17 và Toán 8; phát hiện mục lục KHTN 9 ghi Bài 39 ở trang 169 trong khi bài bắt đầu ở trang 170.

**Chưa kiểm tra:** chưa mở tận trang từng bài ở những bài mà app và mục lục đã khớp nhau; chưa thử trên điện thoại thật.

## 23/12/2026 — Bản 2.4: đối chiếu nội dung với SGK

**Người dùng quyết định:** sửa luôn Tin học 9 Bài 14–17 và Toán 8.

**AI hỗ trợ (Claude):** đọc SGK, soạn lại bốn bài Tin học, chỉnh Toán 8, vẽ lại năm hình, viết kiểm thử chạy từng khối lệnh Scratch và thay số vào các đáp án Toán 8.

**Cần người thật:** giáo viên Tin học và Toán duyệt; ghép thử hai chương trình trên Scratch thật.

## 24/12/2026 — Bản 2.5: viết lại Tin học 9 Bài 1 đến 13a

**Người dùng quyết định:** đối chiếu tiếp Tin học 9 Bài 1 đến 13a rồi sửa luôn.

**AI hỗ trợ (Claude):** đọc SGK, phát hiện lời văn cũ gần giống nguyên văn SGK, viết lại 13 bài, vẽ sáu hình mới, tra hiệu lực ba văn bản pháp luật, chạy thử mọi công thức trong LibreOffice, viết kiểm thử so các bảng với dữ liệu gốc.

**Cần người thật:** giáo viên Tin học duyệt nội dung, câu tiếng Anh và bảng văn bản pháp luật; làm thử các bước trên Excel của trường.

## 24/12/2026 — Bản 2.6: giao bài, theo dõi tiến độ, chấm kết quả

**Người dùng quyết định:** làm Giai đoạn 3 theo góp ý của chuyên gia, chạy thử bằng dữ liệu mẫu.

**AI hỗ trợ (Claude):** thiết kế bảng dữ liệu, viết phần máy chủ, màn hình giáo viên và học sinh, viết kiểm thử (40 mã mẫu nộp cùng lúc, mất mạng, nộp trùng, hết hạn giữa chừng, quyền truy cập).

**Cần người thật:** duyệt câu hỏi, soạn câu lấy điểm, chạy trên Cloudflare của nhà trường, thử với giáo viên và học sinh.

## 24/12/2026 — Bản 2.7: nhắc nhở và thông báo

**Người dùng quyết định:** làm Giai đoạn 4 theo góp ý của chuyên gia, chạy thử bằng dữ liệu mẫu.

**AI hỗ trợ (Claude):** viết luật nhắc (giờ Việt Nam, một lời mỗi ngày, không nhắc ban đêm, ngừng khi hai bài liền chưa làm), thông báo trong tài khoản, nút xin giúp của học sinh, mẫu lời nhắc song ngữ, kiểm thử.

**Cần người thật:** giáo viên duyệt lời nhắc và câu tiếng Anh; nhà trường duyệt phiếu đồng ý bản mới; kiểm lại thời gian ước tính của mỗi bài.

## 24/12/2026 — Bản 2.8: phân tích năng lực

**Người dùng quyết định:** làm Giai đoạn 5 theo góp ý của chuyên gia, chạy thử bằng dữ liệu mẫu.

**AI hỗ trợ (Claude):** viết hàm tính và lời giải thích cách tính, trang Năng lực, giao lại theo nhóm, hồ sơ in A4, trang "Em đã làm được gì", kiểm thử; đối chiếu lớp mẫu 14 em với bảng tính LibreOffice.

**Cần người thật:** duyệt câu hỏi chủ đề Điện, duyệt tên gọn và câu tiếng Anh của 11 yêu cầu cần đạt, danh sách hiểu sai và hoạt động sửa; xem ngưỡng 80, 50 có hợp với lớp không.

## 25/12/2026 — Thử trên máy chủ thật, bản 2.9

**Cô hướng dẫn thực hiện:** lập tài khoản Cloudflare, dựng bản thử, tạo lớp mẫu 9THU, giao bài, vào vai học sinh trên iPhone, duyệt 7 câu của DIEN-01, tải bản sao lưu.

**Kết quả thử:** vòng giao bài, máy chấm hai điểm, năng lực, giao lại chạy đúng. Tìm được 6 chỗ cần sửa.

**AI hỗ trợ (Claude):** hướng dẫn cài đặt, sửa 6 chỗ thành bản 2.9, kiểm thử.

**Chưa thử:** khôi phục, nhiều em làm cùng lúc, học sinh thật.

## 25/12/2026 — Bản 2.10: rà app theo văn bản của Sở

**Yêu cầu của giáo viên hướng dẫn**
- Đọc lại thư mục tài liệu của dự án để tiếp tục hoàn thiện sản phẩm cho đúng.

**AI làm (Claude)**
- Đối chiếu app với Công văn 4255/SGDĐT-GDPT và tài liệu của dự án; thử mở từ tệp khi ngắt mạng, phím E, cỡ chữ, giọng đọc, nghĩa theo môn, bản in.
- Thêm quy định dùng AI vào từng bài giao; sửa hộp "Cách dùng", bản in, README; thêm đính chính ở đầu tệp này.

**Chưa kiểm tra**
- Chưa dạy thử với học sinh thật. Chữ của ba mức dùng AI chờ giáo viên duyệt.

## 26/12/2026 — Bản 2.11: để nhóm tự làm tiếp

**Yêu cầu của giáo viên hướng dẫn**
- Đẩy sản phẩm lên để cô và nhóm tiếp tục hoàn thiện.

**AI làm (Claude)**
- Sửa lỗi không gom lại được app khi tải kho mới về; viết hướng dẫn cho nhóm.

**Chưa kiểm tra**
- Chưa thử trên máy Windows của nhóm.

**Bản 2.12, cùng ngày**
- Chạy `npm test` trên máy Windows của nhóm thì hỏng 7 tệp kiểm thử, do mã AI viết lấy sai đường dẫn. AI đã sửa; thử lại trên Linux với Node 22, Node 26 và kiểu xuống dòng của Windows. Chờ nhóm chạy lại trên Windows.

## 26/12/2026 — Bản 2.13: theo góp ý phản biện

- **Học sinh quyết định:** nhờ AI kiểm tra repo theo 3 yêu cầu của phản biện (giá trị thật và học liệu đúng chương trình; công cụ quản lí cho giáo viên; bảo mật, dữ liệu, đồng bộ), làm phần nào được thì làm, phần nào không làm được thì hướng dẫn.
- **AI hỗ trợ:** kiểm tra: 103/103 kiểm thử đạt, luồng giao bài 132/132 bước đạt trên máy chủ thử, không thấy khoá bí mật trong repo. Đã làm: bài đo trước – sau ẩn danh chủ đề Điện (`js/bai-do.js`), trang tổng hợp cho giáo viên; nút Nói thử chấm độ chuẩn phát âm trong Luyện nói (`js/speak-check.js`, lấy từ repo chính bản 3.0); cách đọc kiểu Việt tự sinh cho mọi câu; dọn 64 tệp thừa ở thư mục gốc. Tạo sẵn cơ sở dữ liệu D1 `eduverse-trinh-dien` (đã chạy đủ 5 tệp migrations) cho máy chủ trình diễn.
- **Kết quả thử:** npm test 118/118; e2e bài đo 26/26, phát âm 19/19, giao bài 132/132, tài khoản 69/69, giao diện 7941/7941 (360 px và 1280 px).
- **Còn phải làm (người thật):** tạo trang Cloudflare Pages nối repo và đặt khoá bí mật; giáo viên duyệt câu hỏi; đo trước – sau với một lớp; chép yêu cầu cần đạt các chủ đề khác. Hướng dẫn: `docs/HUONG_DAN_DAT_YEU_CAU.md`.

## 27/12/2026 — Bản 2.14: mô hình 3D máy phát điện

**Học sinh quyết định**
- Nhóm gửi tệp yêu cầu "1. MÁY PHÁT ĐIỆN" (khoa học, hình 3D, chuyển động, chữ, luồng bài, lời đọc, kĩ thuật, kiểm tra trước khi giao) và yêu cầu đưa lên GitHub.

**AI hỗ trợ (Claude)**
- Viết hàm tính thuần `tools/mo-hinh-3d/src/vatly.js` (một góc quay → số đường sức, dòng điện, độ sáng đèn, tần số), cảnh 3D, luồng bài, gom thành một tệp HTML.
- Thu 37 câu lời đọc bằng Piper; nghe lại từng câu bằng nhận dạng giọng nói, câu nào khớp thấp thì đổi tham số hoặc đổi cách nói rồi thu lại (`am/bao_cao.json`).
- Phiếu phản biện: `docs/PHAN_BIEN_MO_HINH_MAY_PHAT.md`.

**Kết quả thử**
- `npm test`: 127/127 đạt (có 9 kiểm thử mới cho mô hình: 4 vị trí, đổi chiều mỗi nửa vòng, khung đứng yên, quá tốc độ, góc âm và góc lớn, tệp dưới 2 MB).
- Chạy hết bài trong mô hình ở 1280×800, 390×844 và 360×740 (qua máy chủ thử, có CSP riêng): 38/38 kiểm tra đạt mỗi cỡ; ở 4 vị trí, số đường sức, đèn và dòng điện khớp nhau; không cuộn trang trên điện thoại; không lỗi.
- `tests/e2e-giao-dien.mjs`: 7941/7941 đạt. Thẻ mô hình 3D hiện ở phòng Thí nghiệm và thẻ Thí nghiệm của bài 14.

**Chưa làm được / cần người thật**
- Chưa thử trên điện thoại và máy tính thật có card đồ hoạ (chỉ thử bằng trình duyệt giả lập đồ hoạ bằng CPU, chạy chậm).
- Câu "Tua bin và khung dây có chung một trục…" máy nghe ra "nam trầm" (khớp 82%); cần người nghe lại.
- Chưa có bản in A4 riêng cho mô hình.

## 27/12/2026 — Bản 2.15 (nhánh mo-phong-bai-42): mô hình 3D Bài 42, bản nháp

**Học sinh quyết định**
- Nhóm gửi tệp "2. Prompt Chuỗi ngọc sự sống cho EduVerse": đưa mô hình vào Bài 42, giữ quy tắc bảo mật, làm trên nhánh riêng, xem trước rồi mới gộp vào main.
- Tệp `chuoi-ngoc-su-song.html` (bản đã duyệt) và tệp giọng tiếng Việt **không có** trong lần gửi này, nên AI dựng theo phần B của tệp yêu cầu.

**AI hỗ trợ (Claude)**
- Viết hàm tính thuần `tools/mo-phong-bai-42/src/cuon.js`: một công thức cuộn ba tầng cho cả sợi, nhân đôi, hình chữ X có chỗ thắt tâm động.
- Dựng cảnh 3D, bốn bước học, phản hồi, nút Cuộn từ đầu dừng được giữa chừng; gom thành trang riêng có tệp mã, thư viện, âm thanh tách rời.
- Thu 26 câu lời đọc giọng Anh – Anh bằng Piper, sửa phiên âm centromere cho đúng /ˈsen.trə.mɪə/, nghe lại bằng nhận dạng giọng nói.
- Phiếu phản biện của bản cũ đã thay bằng `docs/PHAN_BIEN_MO_PHONG_8_MAU.md` (2.19).

**Kết quả thử**
- `npm test`: 137/137 đạt (10 kiểm thử mới: sợi liền, độ dài co, quấn trái 1,7 vòng, hạt không chồng nhau, hai phân tử không lồng nhau, hình chữ X, nhân đôi, giới hạn, gene, trang không có mã viết thẳng).
- Chạy hết bài qua máy chủ thử có đủ CSP ở 1366×700, 820×1180, 700×640, 390×780, 360×680: 123/123 kiểm tra đạt mỗi cỡ (không cuộn trang, nút ≥ 44 px và không bị che, đáp án sai và đúng, không tự chuyển trang, Cuộn từ đầu dừng sạch, mất mạng vẫn mở, bàn phím, Về bài học, không lỗi bảng điều khiển).

**Chưa làm được / cần người thật**
- Chưa có giọng tiếng Việt (chờ tệp của nhóm). Chưa thử trên điện thoại, máy tính bảng thật (chỉ thử bằng trình duyệt giả lập đồ hoạ bằng CPU).
- Giáo viên Sinh học cần duyệt; đến lúc đó trang vẫn ghi "Bản nháp".

## 27/12/2026 — Bản 2.16 (nhánh mo-phong-bai-14): đưa mô hình Bài 14 vào EduVerse đúng quy tắc bảo mật

**Học sinh quyết định**
- Nhóm gửi tệp "3. Prompt Từ hòn than đến ngọn đèn": trang riêng mo-phong/bai-14, dùng chung với Bài 42, không nới CSP, bỏ giọng máy tiếng Việt, giữ giọng Anh – Anh, xem trước rồi mới gộp.
- Tệp `tu-hon-than-den-ngon-den.html` (bản đã duyệt) và tệp thu âm tiếng Việt **không có** trong lần gửi này. AI dựng theo phần B, lấy nền từ bản 2.14.

**AI hỗ trợ (Claude)**
- Tách phần dùng chung (three.js, phản hồi, lời đọc, kiểu dáng) cho Bài 14 và Bài 42; bỏ bản một tệp và ngoại lệ CSP của bản 2.14.
- Viết lại trình tự học Bài 14 theo B5, B6; thu 23 câu tiếng Anh – Anh (nhận dạng giọng nói nghe đúng 23/23), sửa phiên âm shaft.
- Lập danh sách 15 câu tiếng Việt cần thu: `docs/DANH_SACH_THU_AM_BAI14.md`.

**Kết quả thử**
- `npm test`: 137/137 đạt. Gom app (`npm run gom`) và mô hình (`npm run mo-phong`) chạy không lỗi.
- Bài 14 qua máy chủ thử có đủ CSP ở 1366×700, 820×1180, 700×640, 390×780, 360×680: 167/167 kiểm tra đạt mỗi cỡ (4 vị trí khớp B1, sai và đúng, không cuộn, nút ≥ 44 px không bị che, mất mạng, bàn phím, giảm chuyển động, Về bài học, thẻ đứng ngay trước em-generator, không lỗi bảng điều khiển).
- Bài 42 sau khi tách phần dùng chung: 123/123 đạt ở cả 5 cỡ. Bộ kiểm thử giao diện app: xem dưới.

**Chưa làm được / cần người thật**
- Chưa có giọng tiếng Việt (chờ bản thu). Chưa thử trên thiết bị thật.

## 27/12/2026 — Bản 2.17 (nhánh mo-phong-bai-24-26-27): mô phỏng "Nải chuối và lọ giấm"

**Học sinh quyết định**
- Nhóm gửi tệp "4. Prompt Nải chuối và lọ giấm": nội dung, câu hỏi, đáp án, lời thuyết minh, vị trí đặt thẻ ở ba bài. Tệp HTML mẫu không kèm theo nên trang dựng mới theo mô tả.

**AI hỗ trợ (Claude)**
- Đọc bản quét SGK trang 111–126, lập bảng câu nào theo SGK, câu nào mở rộng (`docs/PHAN_BIEN_MO_PHONG_BAI24_26_27.md`).
- Tính hình dạng phân tử bằng RDKit; viết hàm tính, cảnh 3D, hình 2D dự phòng, bài học, kiểm thử.
- Thu 54 câu bằng giọng máy (Supertonic 3, Kokoro bf_emma), cho máy nhận dạng nghe lại và thu lại các câu đọc lặp hoặc thiếu chữ.

**Kết quả thử**
- `npm test` 147/147. Đi hết bài ở 1366×700, 820×1180, 700×640, 390×780, 360×680 (186/186 mỗi cỡ), bản có chuyển động, bản 2D, mất mạng, bàn phím, tắt tiếng. Mô hình Bài 14 và Bài 42 chạy như cũ.

**Chưa làm được / cần người thật**
- Chưa thử trên điện thoại thật; chưa có người nghe lại giọng đọc; giáo viên Hoá chưa duyệt.

## 27/12/2026 — Bản 2.18 (nhánh mo-phong-mau-cua-co): làm theo mẫu của giáo viên

**Học sinh quyết định**
- Nhóm gửi video góp ý của giáo viên và ba tệp HTML mẫu; yêu cầu thêm thuyết minh, nút đúng chức năng; chỉ ra lỗi hai nút "Thêm nước", "Thêm oxygen" trong mẫu.

**AI hỗ trợ (Claude)**
- Nghe lại lời góp ý trong video bằng máy nhận dạng; tái hiện lỗi nút trên tệp gốc (đo tiến trình từng giây) rồi mới sửa.
- Đưa ba mẫu vào app, thêm bốn mục và thuyết minh cho Bài 42, thu thêm lời đọc, viết kiểm thử `tests/e2e-mo-phong-mau.mjs`.

**Chưa làm được / cần người thật**
- Chưa thử trên điện thoại thật; chưa có người nghe lại các câu máy đọc; giáo viên Hoá, Sinh, Vật lí chưa duyệt.

## 27/12/2026 — Bản 2.19 (nhánh mo-phong-11-mau): đủ 11 mô hình theo tệp mẫu của giáo viên

**Người yêu cầu quyết định**
- Gửi thư mục "VER 2" (11 tệp mẫu, 11 prompt) và video góp ý; giao AI tự xem, tự sửa rồi đưa lên web.

**AI hỗ trợ (Claude)**
- Thay mô hình Bài 42 tự dựng bằng tệp mẫu; đưa thêm bảy mô hình mới (Bài 17, 18–20, 20, 25, 30, 34, 43); thêm Bài 38 cho "Từ gene đến protein".
- Sửa nút ở mục Khám phá để mỗi nút chỉ chạy đúng giai đoạn của nó; thu thêm lời đọc cho nút, gợi ý, lí do; thêm hình 2D dự phòng.
- Lỗi tìm thấy khi thử rồi sửa: Bài 42 đang nhân đôi mà kéo thanh thì hai sợi dừng nửa chừng.
- Đối chiếu SGK (bản quét) và lập phiếu `docs/PHAN_BIEN_MO_PHONG_8_MAU.md`.

**Kết quả thử**
- `npm test` đạt hết. Chạy hết bài bằng trình duyệt qua máy chủ thử có đủ CSP ở nhiều cỡ màn hình, gồm 360×680, 390×780, 1366×700.

**Chưa làm được / cần người thật**
- Chưa thử trên điện thoại thật; chưa có người nghe lại toàn bộ giọng máy, nhất là các từ mượn như *enzyme, histone, chromatid*.
- Giáo viên bộ môn chưa duyệt; trang vẫn ghi "Bản nháp".

## 28/12/2026 — Bản 2.20 (nhánh giong-moi-nhiem-vu): giọng đọc mới, nhiệm vụ nhỏ

**Người yêu cầu quyết định**
- Muốn giọng đọc hấp dẫn hơn; nghe thử bốn giọng và chọn giọng C (nữ trầm, nhẹ nhàng). Giao AI tự cải tiến thí nghiệm.

**AI hỗ trợ (Claude)**
- Viết lại lời dẫn, thu lại toàn bộ lời tiếng Việt, kiểm tra bằng nhận dạng giọng nói.
- Thêm ba nhiệm vụ nhỏ ở mục Khám phá của 11 mô hình; làm nhẹ Lò cao và Hợp kim trên điện thoại.

**Kết quả thử**
- `npm test` 158/158. Chạy hết bài bằng trình duyệt ở 360×680 cho cả 11 mô hình, ở 1366×700 cho phần lớn.

**Chưa làm được / cần người thật**
- Chưa đo tốc độ trên điện thoại thật. Lời mới cần giáo viên bộ môn đọc lại.

## 28/12/2026 — Giai đoạn 1: giọng đọc kiểu chương trình khoa học (nhánh giong-khoa-hoc-gd1, chưa đẩy lên)

**Người yêu cầu quyết định**
- Giọng nhanh, trầm ấm, cuốn hút hơn; biến mô hình thành thí nghiệm có đo đạc. Duyệt từng giai đoạn.
- Chọn giọng A (nam trầm) sau khi nghe bốn mẫu; đồng ý thu cả 11 bài.

**Việc học sinh làm**
- (nhóm tự điền)

**AI hỗ trợ (Claude)**
- Đo bản đang chạy của Bài 14: khoảng 2,4 âm tiết/giây. Làm 4 mẫu nghe thử ở 4,1–4,7 âm tiết/giây.
- Đưa mã giọng đọc vào repo (`giong.py`, `cach_doc.py`), viết lại `thu_vi.py`, gọn lại `thu_am.py`, sửa lỗi "khí CO" không được đổi cách đọc.
- Soạn lời dẫn mới cho 11 bài (`docs/LOI_DOC_MOI.md`), thu 444 câu bằng giọng A, nhịp trung bình 5,1 âm tiết/giây. 147 câu cần người thật nghe lại (`docs/CAU_CAN_NGHE_LAI.md`).

**Chưa làm được / cần người thật**
- AI không nghe được bằng tai: người thật cần chọn giọng và nghe lại. Giáo viên bộ môn cần đọc lại lời mới.

## 28/12/2026 — Bản 2.22: khung môn "Sắp có"

- **Người yêu cầu quyết định**: hiện sẵn khung nhạt cho các môn chưa có bài ở lớp 6, 7, 8.
- **AI hỗ trợ (Claude)**: sửa `js/giao-dien.js`, `css/giao-dien.css`; không thêm nội dung bài học nào.

## 28/12/2026 — Bản 2.23: bảy mô hình 3D mới (nhánh mo-phong-12-18, chưa đẩy lên)

**Người yêu cầu quyết định**
- Làm tiếp các mẫu số 12–18 vừa thêm vào thư mục Drive, theo đúng khuôn 11 mô hình trước.

**Việc học sinh làm**
- (nhóm tự điền)

**AI hỗ trợ (Claude)**
- Tách bảy tệp mẫu thành trang riêng trong `mo-phong/`; gắn thẻ vào Bài 3, 6, 7, 32, 35, 46, 48.
- Viết lời dẫn và nhiệm vụ cho Bài 7, 32, 35; thu lại lời tiếng Việt của Bài 6, 7, 32, 35.
- Sửa bố cục trên điện thoại; sửa phép tính năng lượng khi có ma sát; thêm kiểm thử khoa học.
- Mở bản quét SGK để đối chiếu: `docs/PHAN_BIEN_MO_PHONG_12_18.md`.

**Kết quả thử**
- `npm test` 179/179; giao diện chung 7941/7941. Chạy hết bài bằng trình duyệt cho cả bảy mô hình ở 360×680, 1280×720 và bản hình 2D 390×780: 0 lỗi. Bài 6, 32, 35, 46 thử thêm có chuyển động ở 700×640; Bài 3 ở 820×1180; Bài 48 ở 1366×700.
- Lỗi tự tìm ra và đã sửa: nút Tên bộ phận bị nút Về bài học che (Bài 3, 46 trên điện thoại); nút Tên bộ phận không hiện gì khi thanh trượt nằm giữa hai mức (Bài 32).

**Chưa làm được / cần người thật**
- Chưa thử trên điện thoại thật. AI không nghe được bằng tai. Giáo viên bộ môn chưa duyệt.

## 29/12/2026 — Bản 2.24: bốn mô hình 3D mới (nhánh mo-phong-19-23, chưa đẩy lên)

**Người yêu cầu quyết định**
- Làm tiếp các tệp mẫu vừa thêm vào thư mục Drive.

**Việc học sinh làm**
- (nhóm tự điền)

**AI hỗ trợ (Claude)**
- Tách bốn tệp mẫu (số 19, 20, 22, 23) thành trang riêng; gắn thẻ vào Toán 9 Bài 11, 12, KHTN 9 Bài 21, 31, 35 và cuối danh sách bài Toán 9.
- Nối lời thuyết minh vào các nút ở mục Khám phá; sửa bố cục trên điện thoại; thêm kiểm thử khoa học.
- Tệp số 21 "Tàu lượn" trong Drive giống hệt mẫu số 15 đã làm nên không làm lại; hai bản "Ruột bút chì" giống hệt nhau.
- Đối chiếu SGK: `docs/PHAN_BIEN_MO_PHONG_19_23.md`.

**Kết quả thử**
- `npm test` 191/191; giao diện chung 7941/7941. Chạy hết bài bằng trình duyệt cho cả bốn mô hình ở 360×680, 1280×720, bản hình 2D 390×780 và có chuyển động 700×640: 0 lỗi. Toán 11, 12 thử thêm ở 1366×700; Toán 31, 32 ở 820×1180.

**Chưa làm được / cần người thật**
- Chưa thử trên điện thoại thật. Chưa có SGK Toán 9 tập hai để đối chiếu Bài 31, 32. Giáo viên bộ môn chưa duyệt.

## 29/12/2026 — Bản 2.25: rà mọi nút bấm (nhánh sua-nut-bam, chưa đẩy lên)

**Người yêu cầu quyết định**
- Nút chưa bấm được phải có dấu ✕, nút bấm được mới có bàn tay; chỗ chọn Học sinh / Giáo viên phải là nút.

**Việc học sinh làm**
- (nhóm tự điền)

**AI hỗ trợ (Claude)**
- Viết công cụ đi hết các trang, kiểm con trỏ, bấm thử từng loại nút, tìm liên kết hỏng; sửa lỗi tìm được.

**Kết quả thử**
- `npm test` 191/191; giao diện chung 10383/10383 ở 360 và 1280 px (có thêm phép kiểm con trỏ cho từng trang); tài khoản 69/69; giao bài 132/132; phát âm 19/19; bài đo 26/26. Đi 1804 trang theo liên kết: không trang nào hỏng.
- Chưa thử trên điện thoại thật.

## 29/12/2026 — Bản 2.26: mô hình 3D "Chuyến đi của Giọt" (nhánh mo-phong-24, chưa đẩy lên)

**Người yêu cầu quyết định**
- Làm tiếp tệp mẫu vừa thêm vào thư mục Drive (số 24).

**Việc học sinh làm**
- (nhóm tự điền)

**AI hỗ trợ (Claude)**
- Tách tệp mẫu thành trang riêng `mo-phong/bai-16/`; gắn thẻ vào KHTN 9 Bài 16, trang 76, sau Hình 16.2 và trang Thí nghiệm.
- Đối chiếu SGK trang 76, 77: `docs/PHAN_BIEN_MO_PHONG_24.md`. Thêm kiểm thử khoa học cho mây, mưa, vị trí của Giọt và lúc tắt Mặt Trời.
- Sửa bố cục điện thoại; bản hình 2D tối đi khi bấm Tắt Mặt Trời.

**Kết quả thử**
- `npm test` 194/194; giao diện chung 10383/10383. Chạy hết bài bằng trình duyệt: 0 lỗi ở 360×680, 820×1180, hình 2D 390×780 (bản cuối) và 1280×720, 1366×700, 700×640 có chuyển động (trước lần chỉnh cuối cho điện thoại).
- Tìm ra và sửa: ở màn 360 px nước ngầm nằm sát mép dưới nên không chạm được, nhiệm vụ 3 bị kẹt.

**Chưa làm được / cần người thật**
- Chưa thử trên điện thoại thật. AI không nghe được bằng tai. Giáo viên bộ môn chưa duyệt.

## 29/12/2026 — Bản 2.27: Tí Hon và chiếc cổng vòm, Chuyện của Bướm Sẫm (nhánh mo-phong-23-28, chưa đẩy lên)

**Người yêu cầu quyết định**
- Làm tiếp các mẫu chưa làm trong 29 mẫu trên Drive; khoan đưa vào mẫu 17, 25, 26, 27, 29 (giáo viên dặn); cho AI thêm ý sáng tạo phù hợp.

**Việc học sinh làm**
- (nhóm tự điền)

**AI hỗ trợ (Claude)**
- Tách hai tệp mẫu thành `mo-phong/toan-18/`, `mo-phong/bai-49/`; gắn thẻ vào Toán 9 Bài 18 trang 8, 9 và KHTN 9 Bài 49 trang 212, 213.
- Đối chiếu SGK Toán 9 tập hai trang 4 đến 9, KHTN 9 trang 211 đến 213: `docs/PHAN_BIEN_MO_PHONG_23_28.md`.
- AI nghĩ ra và làm hai trò "Đố em", "Em là chim"; thu năm câu đọc mới bằng Supertonic 3, giọng M2.
- Rút mô hình Bài 48 khỏi bài học và trang Thí nghiệm.

**Kết quả thử**
- `npm test` 198/198; giao diện chung 10383/10383. Chạy hết bài bằng trình duyệt, 0 lỗi: Bài 18 ở 360×680, 1280×720, 820×1180, 700×640 có chuyển động, hình 2D 390×780; Bài 49 ở 360×680, 1366×700, 820×1180, hình 2D 390×780.
- Bài 49 ở 700×640 có chuyển động: 187 mục đạt, 1 mục quá giờ chờ (tự chạy sang mức sau) vì máy thử vẽ bằng phần mềm. Kiểm riêng thì "Xem từ đầu" chạy đủ năm mức và tự dừng.
- Kiểm thử tìm ra và đã sửa: trên điện thoại nút "Dừng lại" bị ẩn theo nút "Tên bộ phận"; nút "Tên bộ phận" mất sau khi chơi trò nhỏ.

**Chưa làm được / cần người thật**
- Chưa thử trên điện thoại thật. Cảnh rừng Bài 49 nặng hơn các mô hình khác, cần thử trên máy yếu. AI không nghe được bằng tai. Giáo viên bộ môn chưa duyệt.

## 29/12/2026 — bản 2.28: năm mô hình 25, 26, 27, 29, 30; Bài 48 trở lại (nhánh `mo-phong-25-30`)

**Học sinh / nhóm quyết định:** (nhóm tự điền). Yêu cầu nhận được: làm tiếp trên Drive và đưa lên web.

**AI hỗ trợ (Claude)**
- Tách năm tệp mẫu thành `mo-phong/bai-22-23/`, `bai-28/`, `bai-5/`, `bai-51/`, `bai-02/`; gắn 11 thẻ vào đúng trang bài học, thẻ phụ mở thẳng cảnh cần xem.
- Đối chiếu SGK KHTN 9: `docs/PHAN_BIEN_MO_PHONG_25_30.md`.
- Chép đoạn vòng sáng gợi ý ở nhiệm vụ 3 cô vừa sửa vào Bài 21, 31, 48; đưa Bài 48 trở lại.
- AI nghĩ ra và làm trò "Nghe và tìm" (nghe từ tiếng Anh, chạm đúng bộ phận).

**Kết quả thử**
- `npm test` 216/216; giao diện chung 10383/10383. Năm mô hình chạy hết bài ở 360×680, 1366×700, 820×1180, hình 2D 390×780, kết quả cuối 0 lỗi. Ở 700×640 có chuyển động: bốn mô hình 0 lỗi; Bài 2 đạt 196 mục, 4 mục quá giờ chờ vì máy thử vẽ bằng phần mềm (1,7 khung hình/giây). Kiểm riêng Bài 2 thì nhiệm vụ 1, 2 được tính đúng và "Xem từ đầu" tự sang mức. Bài 21, 31, 48 chạy lại ở 360×680, 0 lỗi.
- Lỗi tìm ra và đã sửa: Bài 2 không mở được trên máy không có 3D; vùng cầm búa giành mất cú bấm vào nút và thanh trượt; mô hình bị thu quá nhỏ ở mục Khám phá trên điện thoại. Ngày 30/12 sửa thêm: khung nhiệm vụ bị ẩn trên điện thoại (lỗi do AI gây ra khi bỏ dòng tiêu đề).
- Kiểm thử cho phép hai câu tiếng Anh nguyên văn của cô dài 17 từ (quá mức 15), đang chờ cô quyết định.

**Chưa làm được / cần người thật**
- Chưa thử trên điện thoại thật. AI không nghe được bằng tai. Giáo viên bộ môn chưa duyệt.

## 31/12/2026 — bản 2.28.1, Giai đoạn 1: sửa lỗi và nội dung (nhánh `giai-doan-1`, chờ duyệt)

**Học sinh / nhóm quyết định:** (nhóm tự điền). Yêu cầu nhận được: bản yêu cầu bốn giai đoạn, không thêm mô hình mới; làm xong Giai đoạn 1 thì dừng để duyệt.

**AI hỗ trợ (Claude)**
- Soát câu kết của 30 mô hình với câu hỏi dự đoán: viết lại 17, giữ nguyên 13. Sửa cùng lúc cụm từ ghép, gợi ý, câu tiếng Việt, phụ đề, lời đọc. Bảng đối chiếu và câu hỏi cho giáo viên: `docs/PHAN_BIEN_CAU_KET.md`.
- Sửa chủ đề của Bài 22-23; câu hỏi ở Bài 30, 16; điều kiện a ≠ 0 và đỉnh O (Toán 18); 5,8 m (Toán 11-12); nhãn dừng hình (Bài 14); nhãn "Bản nháp" đè chữ.
- Thu lại 39 câu bằng giọng máy; danh sách ở `docs/CAU_CAN_NGHE_LAI.md`.
- 14 mô hình đang làm dở (bản 2.29) được cất ở nhánh `mo-phong-31-40`, không đưa vào bản này.

**Kết quả thử**
- `npm test` 222/222; giao diện chung 10383/10383.
- Đi hết 21 mô hình có sửa ở 360×680 và 1280×720, có bàn phím ở nút mở đầu, có tắt tiếng giữa bài: kết quả cuối 0 lỗi. Bài 14 thử thêm ở 700×640 có chuyển động: 0 lỗi.
- Đo nhãn "Bản nháp" ở cả 30 mô hình tại 1280×720: tìm thêm bốn bài bị đè ngoài Bài 18-20, đã sửa.
- Lỗi tìm ra và đã sửa: giọng tiếng Anh bỏ mất hẳn từ chưa có phiên âm; hình ở màn hình câu kết Bài 14 ngược với câu.

**Chưa làm được / cần người thật**
- Chưa thử trên điện thoại thật. AI không nghe được bằng tai. Giáo viên bộ môn chưa duyệt.
- Bài 3 trên điện thoại 360 px: nhãn "Mức của đồi đầu tiên" còn chạm nhãn "Bản nháp" ở một mức. Để sang Giai đoạn 2.
- 9 mô hình không sửa thì không đi lại hết bài lần này.

## 31/12/2026 — chuyển sản phẩm sang repo MinhLinhTinhcode/eduverse-khkt

**Nhóm quyết định:** thay hẳn web eduverse-8qc bằng bản 2.28.1 lấy từ buimai123/eduverse-khkt.

**AI hỗ trợ (Claude):** gộp lịch sử hai repo (không ghi đè lịch sử), giữ `.well-known/assetlinks.json` cho app Android, bỏ nối cơ sở dữ liệu cũ vì cấu trúc khác. Bản 3.0 giữ ở nhánh `phien-ban-3.0`.

## 31/12/2026 — bản 2.28.2: soát mục Sách

**Nhóm quyết định:** (nhóm tự điền). Yêu cầu nhận được: viết tắt KHTN và NXB, tìm lỗi trong phần SGK.

**AI hỗ trợ (Claude)**
- Đối chiếu số trang và tên bài với mục lục SGK KHTN 9, Toán 9 (hai tập), Tin học 9; đọc kĩ Bài 11 (trang 53–59) và các trang có ghi chú "cần đối chiếu".
- Sửa các lỗi ghi ở `PHIEN_BAN.md`, thêm kiểm thử để ghi chú nội bộ không lọt ra màn hình nữa.
- Lập danh sách ba chỗ nghi có lỗi trong chính SGK, chờ giáo viên xem.

**Chưa làm:** chưa đọc lại từng câu của mọi bài với sách; Toán 9 Bài 31, 32 chỉ đối chiếu được mục lục.

## 31/12/2026 — bản 2.29.0: giai đoạn 2, gọn màn hình

**Nhóm quyết định:** (nhóm tự điền). Yêu cầu nhận được: trang Thí nghiệm còn 6 thẻ và có ô tìm, một kiểu nút chung, Khám phá gọn lại, chữ và nút đủ lớn; không thêm mô hình.

**AI hỗ trợ (Claude)**
- Viết ô tìm, chọn 6 thẻ đầu, cắt ảnh bìa từ ảnh chụp mô hình có sẵn; chụp thêm Bài 14 và Bài 24–27 vì hai trang này chưa có ảnh.
- Tách kiểu nút của Bài 5 thành tệp chung, bỏ phần lặp ở 8 bài.
- Viết nút "Thêm" và phần tự hiện nút cho từng nhiệm vụ.

**Chưa làm:** chưa thử trên điện thoại thật; 6 thẻ "Nên thử trước" do AI chọn, chờ nhóm và giáo viên xem lại.

## 31/12/2026 — bản 2.30: Luyện nói, Đợt 1 "Nói để dịch"

**Nhóm quyết định:** (nhóm tự điền). Yêu cầu nhận được: tệp "PROMPT nâng cấp Luyện nói", chỉ làm Đợt 1; thêm hai loại phiên âm.

**AI hỗ trợ (Claude)**
- Viết phần tìm câu, màn hình, ba bước tập nói, thanh tốc độ, phụ đề, bốn âm báo.
- Soạn nháp bảng "Cách nói khác"; sinh IPA từ từ điển Misaki / Kokoro rồi sửa tay một số từ.
- Hiểu "hai loại phiên âm" là IPA và cách đọc kiểu Việt; nhóm cần xác nhận.

**Đã thử:** kiểm thử hàm và chạy cả luồng trên trình duyệt với micro, giọng đọc GIẢ LẬP ở 360 px và 1280 px.
**Chưa thử:** điện thoại thật (Android, iPhone), giọng đọc thật, người học thật. Chưa hỏi ba người xem có nhầm với app khác không (mục 9.4).
- Sửa theo video nhóm gửi ngày 31/12: câu "Mời bạn ngồi xuống" và "Mở sách giáo khoa trang 10" trước đó app chưa nhận ra; đã sửa cách so câu, thêm câu và làm lại màn hình.

## 31/12/2026 — bản 2.31: VIỆC 4, VIỆC 5

**Giáo viên hướng dẫn yêu cầu (ảnh nhắn tin):** bỏ phiên âm và các nút phiên âm, tự cho phép nhận dạng giọng nói, bỏ nút luyện tập 8 câu ngẫu nhiên.

**AI hỗ trợ (Claude):** gỡ phần trên; bỏ thêm nút "Phát tiếng" vì cô chưa rõ công dụng; thêm một dòng nhắc lúc đang nghe thay cho ô tích.

**Cần nhóm và cô lưu ý:** trước đây dự án đòi đồng ý rõ ràng trước khi gửi giọng nói cho hãng trình duyệt. Nay bỏ ô tích theo ý cô, nên cần nói với học sinh và phụ huynh.

## 31/12/2026 — bản 2.32: khung thí nghiệm dùng chung, bài định luật Ohm

**Giáo viên hướng dẫn giao:** tệp mẫu "52. thi-nghiem-dinh-luat-ohm.html" và tệp "52b. Prompt làm lại các thí nghiệm" (mới làm Prompt 1).

**Nhóm quyết định:** đồng ý kế hoạch trước khi viết mã; đặt phần tự lắp mạch ở cả hai chỗ. (Nhóm tự điền thêm.)

**AI hỗ trợ (Claude):** tách mã của tệp mẫu thành khung `js/khung-tn.js` và kịch bản `js/tn-ohm.js`; dùng lại bộ giải mạch `js/circuit-lab.js`; viết kiểm thử.

**Chưa làm:** chưa thử trên điện thoại thật; chưa có bạn học sinh nào làm thử; câu chữ chờ giáo viên duyệt.

## 31/12/2026 — bản 2.33 (ở kho buimai123 là bản 2.29): vào app theo hai bước, linh vật bạch tuộc vàng

**Cô hướng dẫn yêu cầu và chọn:** hỏi giao diện mở đầu có hợp lý không và có nên vào theo từng bước; đổi linh vật cho đáng yêu, có thần thái, không sao chép Duolingo; góp ý dáng bị méo, chọn màu vàng; chọn bạch tuộc vàng.

**Học sinh / nhóm quyết định:** (nhóm tự điền).

**AI hỗ trợ (Claude)**
- Nhận xét trang đầu cũ, đề xuất hai bước, viết mã `js/bat-dau.js`, sửa trang đầu theo vai trò, thêm thẻ mô hình 3D, viết kiểm thử `tests/e2e-bat-dau.mjs`.
- Đề xuất và dựng các mẫu linh vật (bong bóng nói, mực, mèo, bạch tuộc); viết mã dựng 24 hình bạch tuộc.

**Kết quả thử (31/12/2026, máy thử của AI)**
- `npm test` 216/216; hai bước và trang đầu 136/136 (360 px, 1280 px, mất mạng); mọi trang 10383/10383; tài khoản với máy chủ thử 69/69.

**Chưa làm được / cần người thật**
- Chưa thử trên điện thoại thật, chưa thử với học sinh, giáo viên thật. Chưa tra trùng linh vật.
- Nhóm học sinh chưa góp ý hai màn hình mới và linh vật.

## 31/12/2026: bản 2.33, gộp hai kho; linh vật cử động; nút gọn

**Giáo viên hướng dẫn yêu cầu:** linh vật sống động, có hoạt động; nút chọn nhóm câu nhỏ lại; tên trên nút ngắn gọn.

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude):** gộp nhánh `khung-thi-nghiem` (2.32) với bản 2.29 của kho `buimai123`; dựng cử động linh vật bằng Blender; sửa nút và chữ.

**Kết quả thử (máy thử, không phải người dùng):** `npm test` 250/250; e2e-giao-dien 10391/10391; e2e-bat-dau 136/136; e2e-khung-tn 147/147; e2e-noi-de-dich 173/173; e2e-tai-khoan 69/69; e2e-linh-vat 48/48. Chưa thử trên điện thoại thật.

## 31/12/2026: bản 2.34, thẻ thí nghiệm

**Giáo viên hướng dẫn yêu cầu:** ghi "KHTN 9 - Bài 11"; bỏ chữ "bản nháp" trên thẻ; bỏ nhãn "Làm thí nghiệm" trùng; ảnh đại diện đẹp hơn.

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude):** dựng 12 ảnh bìa bằng Blender, sửa thẻ và cách ghi tên bài, viết `tests/e2e-the-thi-nghiem.mjs`.

**Kết quả thử:** chạy trên máy thử, không phải người dùng. Chưa thử trên điện thoại thật.

## 31/12/2026: bản 2.35, trang Nói để dịch

**Giáo viên hướng dẫn yêu cầu:** bỏ nút giọt nước, hai nút chiều dịch, tấm bảng giới thiệu và ô gõ; thay bằng một nút nhỏ chạm để đổi VI, EN, vì đây là phần luyện nói.

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude):** sửa giao diện, mã và bài kiểm thử.

**Kết quả thử:** giả lập nghe và đọc trên máy thử, không phải micro thật.

## 31/12/2026: gộp bản 2.35.1 vào kho của nhóm

**Giáo viên hướng dẫn yêu cầu:** gộp nhánh `phien-ban-2.35` vào nhánh `khung-thi-nghiem`, chưa đưa lên nhánh `web`.

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude):** kiểm tra việc chưa lưu, gộp (không có chỗ đụng nhau, `wrangler.toml` giữ nguyên), sửa số phiên bản trong `package-lock.json`, chạy kiểm thử. Phần làm dở của mô hình bài 31–40 cất ở nhánh `luu-mo-phong-31-40`, không nằm trong bản này.

**Kết quả thử (máy thử, không phải người dùng):** `npm test` 250/250; e2e-giao-dien 10391/10391; e2e-noi-de-dich 185/185; e2e-khung-tn 147/147; e2e-bat-dau 136/136; e2e-giao-bai 132/132 (chạy với giờ ban ngày, vì sau 21 giờ app không gửi thông báo); e2e-the-thi-nghiem 96/96; e2e-tai-khoan 69/69; e2e-linh-vat 48/48; e2e-phat-am 15/15. Chưa thử trên điện thoại thật.

## 31/12/2026: bản 2.36, bớt thao tác

**Giáo viên hướng dẫn yêu cầu:** Nói thử bấm là nói luôn, máy chấm phần trăm và đánh dấu chỗ sai; đổi Học sinh, Giáo viên bằng một chạm; đừng nhiều nút; linh vật trang đầu nhỏ hơn và có hành động dễ thương.

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude):** sửa mã, dựng hoạt cảnh bằng Blender, viết kiểm thử.

**Kết quả thử:** giả lập giọng nói trên máy thử, không phải micro thật, không phải người dùng.

## 31/12/2026: gộp bản 2.36 (nhánh `cho-nhom`) vào kho của nhóm

**Giáo viên hướng dẫn yêu cầu:** gộp nhánh `cho-nhom` vào nhánh `khung-thi-nghiem`, chưa đưa lên nhánh `web`.

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude):** gộp; một chỗ đụng nhau ở `NHAT_KY.md`, giữ cả hai phần; `wrangler.toml` giữ nguyên; sửa số phiên bản trong `package-lock.json`; chạy kiểm thử.

**Kết quả thử (máy thử, giả lập giọng nói, không phải người dùng):** `npm test` 251/251; e2e-giao-dien 10391/10391; e2e-noi-de-dich 191/191; e2e-khung-tn 147/147; e2e-giao-bai 132/132 (giờ ban ngày); e2e-bat-dau 106/106; e2e-the-thi-nghiem 96/96; e2e-tai-khoan 69/69; e2e-linh-vat 48/48; e2e-phat-am 15/15. Chưa thử trên điện thoại và micro thật.

## 31/12/2026: bản 2.37, đối chiếu bản rà soát 30 mô phỏng

**Nhóm yêu cầu:** kiểm tra các góp ý trong tệp có đúng không rồi sửa; tự tìm thêm lỗi, chỗ phức tạp; đổi tên dài, khó hình dung.

**Học sinh quyết định:** (nhóm tự ghi)

**AI hỗ trợ (Claude):** đối chiếu từng mục với mã và hình, sửa lỗi ma sát ở Bài 3, sửa câu chữ, đặt lại tên, gập hướng dẫn, viết kiểm thử và bảng `docs/RA_SOAT_30_MO_PHONG.md`.

**Kết quả thử (máy thử, không phải người dùng):** `npm test` 253/253; e2e-giao-dien 10391/10391; e2e-khung-tn 147/147; e2e-bat-dau 106/106; e2e-the-thi-nghiem 102/102; e2e-bai-do 26/26; mô hình Bài 3, 16, 51 đạt hết. Chưa thử trên điện thoại thật; tên mới và kiến thức chờ giáo viên duyệt.

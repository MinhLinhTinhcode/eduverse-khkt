# Phiếu phản biện bộ môn — Mô hình 3D "Chuỗi ngọc sự sống" (KHTN 9, Bài 42) · BẢN NHÁP

Người lập: AI (Claude), đóng vai chuyên gia Sinh học và tiếng Anh. **Chưa phải ý kiến của giáo viên bộ môn thật.** Chỉ giáo viên mới được duyệt; đến lúc đó trang vẫn ghi "Bản nháp".

Trang: `mo-phong/bai-42/` · Mã: `tools/mo-phong-bai-42/` · Kiểm thử: `tests/mo-phong-bai-42.test.mjs`

## 1. Yêu cầu cần đạt liên quan (theo mục tiêu đang ghi trong Bài 42 của app)
- Mô tả được cấu trúc NST có lõi là DNA và cách sắp xếp của gene trên NST.
- Mô tả được hình dạng NST ở kì giữa: NST kép gồm hai chromatid chị em dính nhau ở tâm động.

## 2. Kiến thức đã kiểm tra trong mã
| Nội dung | Trong mô hình | Kiểm thử |
|---|---|---|
| DNA xoắn kép, xoắn phải | hai mạch xanh ngọc – cam san hô, góc tăng theo chiều sợi trong khung T, N, B thuận | xem hình |
| DNA quấn trái ~1,7 vòng quanh mỗi hạt histone | đo được 1,7 vòng, chiều trái | có |
| DNA không bị cắt | một sợi liền, đánh số theo độ dài DNA; không có bước nhảy ở mọi mức | có |
| Các mức: DNA → chuỗi hạt → sợi nhiễm sắc → NST | một công thức ba tầng, một thanh 0–3 | có |
| Cuộn càng nhiều càng ngắn | thước Độ dài: 100% → khoảng 0,9% | có |
| Nhân đôi lúc sợi duỗi, rồi mới cuộn | nút Nhân đôi tự duỗi sợi trước; bước Quan sát 5 cũng vậy | e2e |
| NST kép gồm hai phân tử DNA, hai chromatid không lồng nhau | khoảng cách nhỏ nhất giữa hai phân tử > 2 lần bán kính sợi ở mọi mức | có |
| Gene nằm trên NST, giữ vị trí khi cuộn | đoạn vàng ở cùng chỗ trên hai chromatid chị em | có |

## 3. Hiểu sai hay gặp và cách mô hình xử lí
1. *"DNA bị cắt nhỏ để vừa trong nhân."* → Câu dự đoán có lựa chọn này; Quan sát 4 hỏi lại "DNA có bị cắt không?", gợi ý dõi theo đoạn gene vàng.
2. *"NST kép hình chữ X gồm 4 phân tử DNA" hoặc "1 phân tử"* → Quan sát 5 hỏi số phân tử DNA; phản hồi: mỗi chromatid một phân tử.
3. *"Histone nằm trong DNA" / "DNA quấn quanh DNA"* → Quan sát 2 có lựa chọn "Một phân tử DNA khác".
4. *"Nhân đôi xảy ra khi NST đã cuộn"* → mô hình luôn duỗi sợi trước khi nhân đôi, phụ đề "The DNA is copied first."

## 4. Chỗ giản lược và chỗ chưa chắc — cần giáo viên đối chiếu SGK Bài 42 [CẦN GIÁO VIÊN DUYỆT]
- Hình không đúng tỉ lệ; các mức cuộn cao (sợi nhiễm sắc, chromatid) vẽ bằng xoắn lò xo đều, đã giản lược. Ghi rõ trong nút thông tin.
- Số hạt histone (340/phân tử), số vòng xoắn, độ dài đều nhỏ hơn thật rất nhiều. Không ghi số đo thật (nm, số cặp nucleotide) để tránh nhầm.
- Nhân đôi vẽ thành nhiều "bong bóng" mở từ các điểm khởi đầu; không vẽ chi tiết mạch cũ – mạch mới (bán bảo toàn) vì ngoài yêu cầu của Bài 42.
- Tâm động đặt lệch (tâm lệch). SGK có cả tâm cân, tâm mút — mô hình chỉ thể hiện một kiểu.
- Tên mức "Histone" dùng đúng như tệp yêu cầu; trong bài đọc của app thuật ngữ là "histone proteins".
- Phiên âm trên trang dùng kiểu Anh – Anh không có r: /ˈsen.trə.mɪə/, /ˈkrəʊ.mə.tɪn ˌfaɪ.bə/ (theo tệp yêu cầu). Từ điển trong Bài 42 của app đang ghi /ˈsen.trə.mɪər/, /ˈfaɪ.bər/ — nên thống nhất một kiểu.

## 5. Tiếng Anh
- Câu hỏi ngắn, một ý: *How many strands does DNA have? · What does DNA wrap around? · What happens to the length? · Is the DNA cut into pieces? · How many DNA molecules are in this X?*
- Câu học sinh tự ghép: *DNA wraps around histone proteins and coils many times. This packs long DNA into a small chromosome.*
- Lời đọc: giọng Anh – Anh (Piper en_GB-cori). 25/26 câu máy nhận dạng nghe đúng hoàn toàn. Câu "Histone." đọc đơn lẻ máy nghe thành "his stone" — âm đọc đúng /ˈhɪs.təʊn/, chỉ là máy thiếu ngữ cảnh; trong câu "histone proteins" máy nghe đúng. Cần người nghe lại.

## 6. Câu hỏi cho giáo viên
1. Có muốn thể hiện nhân đôi bán bảo toàn (mỗi phân tử mới giữ một mạch cũ) không?
2. Có cần thêm kiểu tâm cân, tâm mút ở bước Khám phá không, hay để thí nghiệm w42-shape lo phần này?
3. Thống nhất phiên âm có r hay không có r cho cả app?

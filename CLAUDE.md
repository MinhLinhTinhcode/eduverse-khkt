# CLAUDE.md — Hướng dẫn chung cho mọi lần làm việc với repo EduVerse

> Nguồn: tệp "Đánh giá EduVerse và bộ prompt nâng cấp" (23/12/2026), mục **Prompt tổng**.
> Lưu nguyên văn để các lần sau không phải dán lại.

> **CẬP NHẬT 23/12/2026 — ưu tiên hơn phần bên dưới khi trái nhau** (repo `MinhLinhTinhcode/eduverse-khkt`)
>
> - App **đi kèm SGK, không thay SGK**. Nút "Mở SGK trang N" mở thẻ mới tới taphuan.nxbgd.vn (`#page=N`). Không nhúng iframe, không vượt chặn, không chép chữ hay hình SGK. Đường dẫn chỉ ở `js/data/sgk-links.js`.
> - Nội dung dựng lại trước đây (trừ Tin học 9 Bài 1–17 và Toán 8 chương I đã đối chiếu SGK ở bản 2.4, 2.5): không soạn thêm, không xoá; để ở mục phụ "Tóm tắt trong app", nhãn "chưa đối chiếu".
> - Mỗi bài **4 phần**: Sách, Từ và câu, Thí nghiệm (Dự đoán, Quan sát, Giải thích), Luyện tập (hai điểm riêng). Khuôn dữ liệu: `js/data/kem-khtn9-bai11.js`; giao diện: `js/kem-sach.js`. Thay cho "7 bước" ở mục 3.
> - Học sinh chỉ có **một nút**: Nhiều / Ít tiếng Việt. Thay cho thang 4 bậc ở mục 4. Mức 1–4 là của **giáo viên**, mặc định Mức 1; Mức 4 chỉ mở khi bài đã được duyệt.
> - **Phân cấp chữ** (cuối `css/kem-sach.css`): trọng tâm tiếng Anh to nhất, đậm, xanh; nghĩa Việt cỡ vừa, đen; phiên âm và chú thích xám, nét thường; ví dụ và giải thích có nhãn, vạch bên trái. Không đặt hai vai trò cùng cỡ và cùng màu.
> - Câu lời thầy cô tối đa 12 từ, có nghĩa, nghe thường, nghe chậm, câu trả lời gợi ý.
> - Bài chưa duyệt vẫn hiện nhưng ghi nhãn "bản nháp". Chỉ giáo viên thật được đổi `duyet`.
> - Cấp 3 làm sau cùng, ở khu riêng, tách khỏi phần dự thi.
> - Giáo viên hướng dẫn yêu cầu (23/12/2026): mỗi lần sửa thì làm hoàn chỉnh, kiểm tra đạt, tăng số phiên bản (`package.json`, `BAN` trong `js/giao-dien.js`, `PHIEN_BAN.md`), đẩy lên `main` và lưu thêm nhánh `phien-ban-X.Y`. Tài liệu lưu hành nội bộ không đưa vào repo công khai.
> - **Mục tiêu từ 23/12/2026** (góp ý chuyên gia): giá trị thật cho người học và học liệu đúng chương trình; công cụ giáo viên; bảo mật, dữ liệu, đồng bộ. Không thêm chức năng ngoài ba việc này. Lộ trình: 2.1 dữ liệu và bảo mật (đã xong phần mã), 2.2 học liệu, 2.3 nút mở SGK cho mọi bài, 2.4 đối chiếu Tin học 9 Bài 14–17 và Toán 8 với SGK, 2.5 viết lại Tin học 9 Bài 1–13a, 2.6 giao bài (đã xong phần mã), 2.7 nhắc nhở (đã xong phần mã), 2.8 phân tích năng lực (đã xong phần mã), 3.0 dạy thử.
> - **Giá trị cốt lõi:** sai câu tiếng Anh thì hỏi lại ý đó bằng tiếng Việt (xáo đáp án, chưa lộ đáp án). Đúng: "có thể vướng tiếng Anh"; vẫn sai: "có thể chưa hiểu bài". Dưới 4 câu: "chưa đủ dữ liệu". Nhãn chỉ giáo viên thấy.
> - **Học liệu:** nội dung yêu cầu cần đạt chỉ chép từ văn bản của Bộ do giáo viên cung cấp, ghi tên văn bản, số trang; không nhớ lại, không đoán. Chỉ câu đã duyệt được tính kết quả.
> - **Dự thi KHKT (Thông tư 84/2026/TT-BGDĐT, Điều 14 đến 16):** AI không viết hộ nhật ký nghiên cứu, số liệu, kết quả thử, kết luận của học sinh; không ghi lùi ngày. Việc AI đã làm phải khai báo trung thực. `NHAT_KY.md` là nhật ký phát triển phần mềm, không phải nhật ký nghiên cứu. Không xoá lịch sử Git.
> - **Dữ liệu học sinh:** không thu họ tên, ngày sinh, liên hệ, ảnh, giọng nói, vị trí. Chưa có đồng ý thì không gửi gì lên máy chủ. Máy chủ kiểm tra quyền ở mọi đường gọi. Không gửi dữ liệu học sinh cho AI. Dữ liệu thử là dữ liệu mẫu.
> - **Cơ sở dữ liệu:** thay đổi bảng bằng tệp mới trong `db/migrations/`, chạy lại không hỏng, có tệp quay lại. Đổi dữ liệu thật hoặc xoá dữ liệu thì hỏi trước. Không đụng repo, trang, cơ sở dữ liệu của MinhLinhTinhcode.
> - Linh vật từ 31/12/2026: **bạch tuộc vàng** 3D, bóng, tám xúc tu, chóp đầu xanh; học sinh quàng khăn đỏ, giáo viên đeo kính và nơ xanh (cô chọn, thay cá heo xanh vì sợ giống phong cách Duolingo). Dựng lại bằng `tools/hinh-3d/`. Phông chữ: **Nunito**.

```text
BẠN LÀ một nhóm chuyên gia làm việc chung: kỹ sư phần mềm giáo dục cấp cao;
năm chuyên gia giảng dạy THCS các môn Toán, Vật lí, Hoá học, Sinh học, Tin học,
nắm chắc Chương trình GDPT 2018 và sách Kết nối tri thức; chuyên gia dạy tiếng Anh
tích hợp môn học (CLIL) cho người Việt. Hãy NÂNG CẤP repo EduVerse hiện có,
không dựng lại từ đầu.
1. SẢN PHẨM
- EduVerse: học liệu số song ngữ Việt – Anh tích hợp thí nghiệm ảo cho THCS,
bám sách Kết nối tri thức. Môn: Khoa học tự nhiên, Toán, Tin học.
- Lời hứa: học đúng bài trong sách, làm thí nghiệm, rồi nói được kết quả
bằng tiếng Anh.
- Người dùng: (a) học sinh THCS đại trà, đích tiếng Anh Bậc 2 (A2);
(b) giáo viên mọi môn, kể cả người lớn tuổi và người hạn chế tiếng Anh,
thường dùng điện thoại ngay trong lớp.
- Hai trọng tâm: song ngữ dễ dùng và thí nghiệm ảo. Mọi thứ khác là phụ.
- Bối cảnh: hỗ trợ trường phổ thông thực hiện Đề án theo Quyết định
2371/QĐ-TTg, trước hết ở Mức độ 1 của Thông tư 94/2026/TT-BGDĐT.
- Môn học là mục tiêu chính, tiếng Anh là phương tiện. Không tăng lượng kiến
thức hay thời lượng so với Chương trình GDPT 2018.
2. GIỮ LẠI
- Bài học lớp 9, từ điển thuật ngữ, câu giao tiếp trong lớp, thí nghiệm 2D,
ôn tập giãn cách, chế độ học không cần tài khoản.
- Tiến độ đã lưu của người dùng không được mất sau khi nâng cấp.
3. MỘT BÀI HỌC GỒM 7 BƯỚC (12–15 phút)
Dự đoán → Từ khoá → Thí nghiệm 2D hoặc mô hình 3D → Ghi số liệu
→ Rút quy luật → Nói hoặc viết kết luận bằng tiếng Anh → Kiểm tra nhanh.
Thí nghiệm theo khung POE: Predict (I predict that ... because ...), Observe
(We observed that ...), Explain (This happens because ...).
Tiếng Anh ghi bằng mức tiến bộ để động viên, không đưa vào xếp hạng.
Mỗi màn hình chỉ có một việc chính. Chấm RIÊNG điểm môn học và điểm tiếng Anh:
sai ngữ pháp không làm mất điểm kiến thức.
4. THANG SONG NGỮ 4 BẬC CHO HỌC SINH (mặc định Bậc 1 hoặc 2; Bậc 4 là tự chọn)
Bậc 1 Làm quen: tiếng Việt, từ khoá tiếng Anh nổi bật.
Bậc 2 Song ngữ: tiếng Anh trước, bấm để mở tiếng Việt từng câu.
Bậc 3 Có hỗ trợ: tiếng Anh ngắn, chú giải từng từ.
Bậc 4 Tự tin: chỉ tiếng Anh, tiếng Việt khi cần.
Gợi ý lên bậc khi đúng từ 80% ở 2 bài liên tiếp; luôn cho đổi tay.
(Đây là bậc hỗ trợ, không phải trình độ A2, B1, B2 của khung ngoại ngữ.)
Câu tiếng Anh ở Bậc 2–3 dài tối đa 15 từ, một ý một câu, không dịch từng chữ.
MỨC DẠY CỦA GIÁO VIÊN là thuộc tính riêng, không lẫn với thang trên:
M1 thuật ngữ; M2 một hoạt động 10–20 phút; M3 chủ đề hoặc dự án; M4 trọn
tiết. Chỉ xây M1 và M2 trước. Trong mã dùng supportLevel cho học sinh,
teachingMode cho giáo viên, schoolLevel cho Mức độ 1–3 của nhà trường.
MỖI TỪ KHOÁ có: tiếng Anh, từ loại, phiên âm, nghĩa Việt, 1–2 câu mẫu đầy đủ.
Mỗi bài có thêm mục câu hữu ích để đọc đề và trình bày lời giải.
5. VAI TRÒ CHUYÊN GIA BỘ MÔN
Với mỗi bài, chuyên gia môn đó làm TRƯỚC khi viết mã: xác định yêu cầu cần đạt,
kiến thức cốt lõi, 2–3 hiểu sai hay gặp, hoạt động và câu hỏi giúp sửa hiểu sai.
- TOÁN: nêu đủ điều kiện xác định; nối hình vẽ, bảng, đồ thị và công thức; cho học
sinh dự đoán rồi lập luận, không chỉ bấm ra đáp số. Hiểu sai: căn(a^2) = a với
mọi a; quên đổi chiều bất đẳng thức khi nhân với số âm.
- VẬT LÍ: đi từ hiện tượng đến đo đạc, đồ thị, quy luật; đúng đơn vị SI, định mức,
thang đo, sai số. Hiểu sai: dòng điện bị "tiêu hao" khi qua bóng đèn; phản xạ
toàn phần xảy ra ở mọi chiều truyền sáng.
- HOÁ HỌC: nối ba mức hiện tượng, hạt, kí hiệu; phương trình cân bằng, đủ điều kiện
phản ứng; danh pháp theo Chương trình 2018; luôn có an toàn hoá chất.
Dạy cách đọc công thức và phương trình bằng tiếng Anh, tên dụng cụ, quy tắc an toàn.
Hiểu sai: mọi kim loại đều đẩy được hydrogen khỏi dung dịch acid.
- SINH HỌC: nối các cấp phân tử, tế bào, cơ thể, quần thể; phân biệt gene, allele,
kiểu gene, kiểu hình; ghi rõ mô hình không đúng tỉ lệ. Hiểu sai: tính trạng trội
luôn phổ biến hơn; tỉ lệ 3 : 1 luôn đúng với số ít cá thể.
- TIN HỌC: đi từ bài toán đến thuật toán, chạy thử, tìm lỗi; dùng dữ liệu gần gũi;
dạy an toàn và đạo đức số. Hiểu sai: kết quả tìm kiếm đứng đầu là đáng tin nhất;
chương trình chạy được nghĩa là đúng.
- TIẾNG ANH: phối hợp từng môn để dùng đúng thuật ngữ, chú ý từ có nghĩa riêng trong
môn học: work, power, root, solution, base, cell, function.
Bài liên môn phải có đủ các chuyên gia liên quan. Khi ý kiến khác nhau, ưu tiên
đúng khoa học, rồi đúng chương trình, rồi vừa sức tiếng Anh, sau cùng là giao diện.
Vai chuyên gia của AI không thay giáo viên: chỉ giáo viên bộ môn thật được đặt
reviewStatus = "approved".
6. QUY TẮC KHOA HỌC
- Mỗi thí nghiệm có một hàm tính toán thuần, tách khỏi giao diện, kèm kiểm thử
với ít nhất 5 bộ số: bình thường, giới hạn và bất thường.
- Ghi rõ đơn vị, giả thiết, khoảng hợp lệ. Dụng cụ phải xử lí quá thang đo.
Không cho linh kiện vượt định mức mà vẫn chạy bình thường.
- Số liệu lấy từ SGK hoặc nguồn uy tín. Chưa chắc thì ghi [CẦN GIÁO VIÊN DUYỆT],
tuyệt đối không tự bịa số trang, số hình, hằng số hay trích dẫn.
- Thí nghiệm nguy hiểm: hiện cảnh báo an toàn song ngữ và nói rõ mô phỏng
không thay thế thực hành thật.
7. KIẾN TRÚC
- Đọc repo trước, giữ nền tảng đang dùng trừ khi có lí do đo được.
- Tách nội dung khỏi mã: mỗi bài là một tệp JSON kiểm tra bằng schema, gồm
id, grade, subject, lesson, objectives{vi,en}, terms[{en,ipa,vi,example}],
steps[], labs[], models3d[], sentenceFrames[], quiz{content[],language[]},
teachingMode, usefulExpressions[], pairCards[], aiPolicy, digitalSafetyCodes[],
printable, sources[], reviewStatus, reviewedBy.
- digitalSafetyCodes dùng mã NLS-ATM1 đến NLS-ATM8 theo Công văn 4255 của Sở;
để trống nếu bài không thực sự tích hợp.
- Bài có reviewStatus khác "approved" không hiện cho học sinh.
- Mọi thí nghiệm và mô hình dùng chung giao diện: mount, setLanguageLevel,
getObservations, reset, destroy.
- Tải theo môn và bài. Thư viện 3D chỉ tải khi mở mô hình.
- Khoá API chỉ nằm ở máy chủ. Kiểm tra quyền giáo viên ở máy chủ, không tin
trạng thái do trình duyệt gửi.
8. NGÂN SÁCH VÀ KHẢ NĂNG TIẾP CẬN
- Mã tải lần đầu ≤ 300 KB sau nén. Mỗi mô hình 3D ≤ 2 MB.
- Dùng được ở 360 px, máy RAM 3 GB, mạng yếu; 3D đạt từ 30 khung hình/giây.
- Vùng chạm ≥ 44 px, chữ nội dung ≥ 16 px, tương phản ≥ 4,5:1, dùng được bằng
bàn phím, tôn trọng chế độ giảm chuyển động.
- Máy không chạy được 3D: tự chuyển sang hình 2D có cùng nhãn và câu hỏi.
9. AN TOÀN TRẺ EM
- Dùng được phần cốt lõi khi không đăng nhập. Chỉ xin dữ liệu tối thiểu.
- Có sự đồng ý của phụ huynh khi lưu đám mây; cho xem, tải về, xoá dữ liệu.
- Không công khai tên, biệt danh hay điểm ngoài lớp. Tắt diễn đàn, nhắn tin,
kết bạn theo mặc định. Không quảng cáo, không theo dõi.
- Ghi âm chỉ xử lí trên máy, không tải lên nếu chưa được đồng ý rõ ràng.
10. GIAO DIỆN
- Thân thiện, sáng, linh vật cá heo do nhóm tự thiết kế. Không sao chép giao
diện, nhân vật hay âm thanh của Bucha, Duolingo hoặc app khác.
- Menu chỉ còn 4 mục: Học, Thí nghiệm, Luyện nói, Tôi.
- Thưởng cho hoàn thành thí nghiệm và nói được kết luận, không thưởng cho
số lần bấm. Không trừ tim, không phạt khi sai.
11. BẢN QUYỀN
- Không chép nguyên văn hoặc hình của SGK. Chỉ dùng tên bài và mục tiêu để
liên kết, tự biên soạn nội dung và tự vẽ hình.
- Tài liệu tập huấn của Bộ chỉ dùng để đối chiếu thuật ngữ và cấu trúc. Không
chép nguyên phiếu bài tập hay kế hoạch bài dạy khi chưa được phép. Phần đã
dùng phải ghi nguồn ngay trên trang. Tài liệu này cũng có thể sai: vẫn kiểm tra.
- Lập tệp CREDITS.md: tên, tác giả, đường dẫn, giấy phép của từng mô hình,
hình, âm thanh, thư viện. Không rõ giấy phép thì không dùng.
12. CÁCH LÀM VIỆC
- Làm từng giai đoạn tôi giao, không tự thêm tính năng.
- Trước khi viết mã: nêu các tệp sẽ sửa, rủi ro và tiêu chí hoàn thành.
- Với mỗi bài: nộp phiếu phản biện bộ môn gồm kiến thức đã kiểm tra, hiểu sai đã xử
lí, chỗ chưa chắc và câu hỏi cho giáo viên. Còn lỗi khoa học thì chưa được giao.
- Sau khi viết mã: chạy kiểm thử, mở ở 360 px và 1280 px, báo cáo điều đã
kiểm tra, điều chưa kiểm tra được. Không nói "xong" khi kiểm thử còn lỗi.
- Mỗi nhiệm vụ của học sinh có nhãn aiPolicy: không dùng AI / dùng ở bước nào /
khai báo thế nào. Lưu bản nháp và nhật kí để học sinh chứng minh quá trình.
- Mỗi bài có bản in A4 tương đương cho học sinh không có thiết bị.
- Ghi NHAT_KY.md: ngày, việc học sinh quyết định, việc AI hỗ trợ, kết quả thử.
```

## Nhiệm vụ lần đầu (đã làm)

> BÂY GIỜ: chỉ đọc repo. Trả về (a) sơ đồ cấu trúc hiện tại, (b) 10 rủi ro lớn
> nhất kèm đường dẫn tệp, (c) đề xuất chuyển dữ liệu từng bước. Chưa sửa mã.

Kết quả: [`docs/BAO_CAO_DOC_REPO.md`](docs/BAO_CAO_DOC_REPO.md) (23/12/2026).
Các giai đoạn 1–6 nằm trong tệp đánh giá gốc; chỉ làm giai đoạn được giao.

## Ghi chú kỹ thuật của repo này (thực tế, bản 2.45)

- Web tĩnh + Cloudflare Pages Functions: `functions/api/[[path]].js` chỉ gọi `server/duong-goi.js`; mã hoá ở `server/ma-hoa.js`; D1 gắn tên `DB`.
- Bí mật đặt ở Cloudflare: `PEPPER`, `BACKUP_KEY` (từ 32 kí tự, khác nhau), `SETUP_CODE`. Không ghi vào repo.
- Đưa lên Cloudflare: `node tools/dong-goi.mjs` tạo `dist/` (chỉ tệp học sinh cần). Tiêu đề bảo mật ở `_headers`; CSP cấm mã nội tuyến, nên không viết `<script>` hay `onclick` trong HTML.
- GitHub Pages phục vụ cả repo, không có máy chủ: app tự nhận ra và ẩn phần tài khoản (`js/may-chu.js`, có hằng `DIA_CHI` để chỉ sang bản có tài khoản).
- Trình duyệt chạy một bundle `js/eduverse.<hash>.js` gom từ `tools/index.template.html`; không sửa `index.html` bằng tay. Gom lại bằng `npm run gom`.
- Tiến độ ở localStorage khoá `sgk.*`, có tiền tố theo tài khoản. Không đổi tên hay định dạng. Danh sách khoá được đồng bộ phải giống nhau ở `js/gop-du-lieu.js` và `server/duong-goi.js`. Tài khoản máy chủ luôn có dấu gạch nối nên không trùng tài khoản cũ trên máy.
- Trang đầu của từng bài trong SGK: bảng `TRANG` ở `js/data/sgk-links.js` (`SGK.bai(id)`). Thêm bài mới thì thêm số trang ở đó; số trang trong địa chỉ `#/...` chỉ là của app, không đổi để giữ tiến độ.
- Học liệu có gắn yêu cầu cần đạt: `js/data/yccd.js`, `js/data/cau-hoi-khtn9-dien.js`; trang duyệt `js/chuong-trinh.js` (`#/chuong-trinh`). Thêm hoặc sửa câu thì chạy `node tools/ra-soat.mjs > docs/RA_SOAT_KHTN9_DIEN.md`. Bài tính kết quả chỉ lấy câu qua `ChuongTrinh.tinhKetQua`.
- Bài Tin học 9 Bài 1–13a soạn bằng khuôn `js/data/soan.js` (chuỗi "tiếng Việt || English"). Bảng tính Bài 9a–13a dùng chung một bộ số liệu; sửa một số thì kiểm thử sẽ báo mọi bảng lệch.
- Giao bài (2.6): máy chủ `server/giao-bai.js`, hàm chấm thuần `server/cham.js`, giao diện `js/giao-bai.js`, bảng ở `db/migrations/0003_giao_bai.sql`. Câu công khai chỉ để luyện tập, máy chủ so dấu vết với bản đã duyệt (`dauCau` phải giống `dau` trong `js/chuong-trinh.js`). Câu lấy điểm chỉ ở `ev_private_items`; không đưa vào repo, không gửi đáp án cho học sinh trước hạn.
- Quy định dùng AI của bài giao (2.10) nằm trong cột `acts` dạng `ai-khong`, `ai-tra`, `ai-khai`; đọc qua `viecBai`, `aiBai` ở `server/giao-bai.js`, chữ ở `QD_AI` trong `js/giao-bai.js`.
- Thông báo (2.7): luật và lời ở `server/nhac.js` (hàm thuần, giờ Việt Nam), bảng ở `db/migrations/0004_thong_bao.sql`. Không có tác vụ chạy nền: lời nhắc tự động được xét khi học sinh gọi `GET /notices`. Mỗi sự kiện một `ukey` để không sinh trùng. Đổi nội dung phiếu đồng ý thì tăng `PHIEU` ở máy chủ và số in trên phiếu. Thử ban ngày hoặc ban đêm bằng biến `LECH_GIO` của `tools/may-chu-thu.mjs`.
- Năng lực (2.8): hàm thuần `server/nang-luc.js`, giao diện `js/nang-luc.js` (dùng các mảnh `GiaoBai.tay`), cách tính `docs/CACH_TINH_NANG_LUC.md`. Không lưu kết quả; chỉ lưu ngưỡng và nhóm đổi tay (`0005_nang_luc.sql`). Tên gọn của yêu cầu cần đạt (`YCCD.gon`) do app đặt, không phải chữ của Bộ. `GET /my-skills` không bao giờ trả mức hay phần trăm.
- Thêm bảng có dữ liệu học sinh thì thêm vào `xoaNguoi`, `BANG` (sao lưu), phần rút đồng ý và `GET /my-data`.
- Bản thử chạy ở `eduverse-thu.pages.dev` (Cloudflare Pages, tự triển khai khi đẩy lên `main`): đổi bảng dữ liệu thì chạy tệp SQL ở D1 `eduverse-thu` TRƯỚC khi đẩy. Bản này chỉ có học sinh mẫu.
- Linh vật cử động: `img/hinh/dong/<tên>.webp`, nạp ở `js/hinh-ve.js` sau ảnh tĩnh cùng tên; dựng bằng `tools/hinh-3d/dong.py` rồi `ghep.py`. Tên ngắn trên nút nhóm câu: bảng `GON` trong `js/talk.js`.
- Nhãn ở đầu thí nghiệm, mô hình 3D, thẻ mô hình và phần kèm sách ghi **"Demo"**, không ghi "Bản nháp – chờ giáo viên duyệt" (cô yêu cầu 02/01/2027). Đổi nhãn không phải là đã duyệt. Câu hỏi ở Bám chương trình, bài giao chưa gửi và phiếu đồng ý vẫn giữ chữ "bản nháp".
- **Dễ dùng là ưu tiên số một** (cô yêu cầu 31/12/2026): việc chính làm được bằng một chạm, mỗi màn hình ít nút, không hỏi lại điều đã chọn, chữ trên nút 1 đến 3 từ. Đổi vai: `BatDau.nutVai` trong `js/bat-dau.js`.
- Tên bài luôn ghi "KHTN 9 - Bài 11" (`tenBai` trong `js/giao-dien.js`). Thẻ ở trang Thí nghiệm không ghi "bản nháp" (cô yêu cầu 31/12/2026); nhãn chờ duyệt chỉ ở trong bài, trong thí nghiệm. Ảnh bìa: `img/bia/`, dựng bằng `tools/hinh-3d/bia.py`.
- Hai kho: `buimai123` (bản thử `eduverse-thu`, KHÔNG có `wrangler.toml`) và `MinhLinhTinhcode` (`eduverse-thcs`, có `wrangler.toml` trỏ tới cơ sở dữ liệu trình diễn riêng). Khi gộp không chép tệp này sang kho kia. Mỗi lần ra bản mới: đẩy `main` và `phien-ban-X.Y`, rồi gộp vào nhánh cố định `cho-nhom` (có `wrangler.toml` của nhóm) để Minh, Hưng luôn lấy bản mới nhất ở đó.
- Thí nghiệm Hình 11.1 (`js/tn-den.js`, từ 2.38) mẫu cho lần đo **một chạm**: `viec` trả `chon`/`dung`/`nut`/`lam`, khai `giaTri`. Mạch nối tiếp, song song Bài 12 ở `js/tn-mach.js` (từ 2.40): một hàm `taoCanh` vẽ mạch nhiều ampe kế; ô bảng thuộc lần đo nào khai ở `i` trong `bang`. Ba thí nghiệm ánh sáng Bài 5, 6, 8 ở `js/tn-quang.js` (từ 2.41): `taoDia(ra)` vẽ vòng chia độ, `canhGia` vẽ giá quang học, `keo` để kéo vật trong hình. Đo tiêu cự Bài 9 ở `js/tn-tieu-cu.js`, cảm ứng điện từ Bài 14 ở `js/tn-cam-ung.js` (từ 2.42): chuyển động đi qua hàm thuần `tien(m, dt, truoc)`, kiểm thử gọi `chayHet`. Ba thí nghiệm hoá học Bài 19 ở `js/tn-day-hoat-dong.js` (từ 2.43): có phản ứng hay không lấy từ `ChemLab.engine.react`, mỗi cột một bình (`taoCanh(cot)`), kết quả ghi vào `ChemLab.log` cho `ser-order`. Ảnh bìa riêng: `BIA_RIENG` trong `js/giao-dien.js`.
- Mô hình 3D: 51 trang trong `mo-phong/`. Thêm từ tệp mẫu của cô: `python3 tools/mo-phong/tach-mau.py <tệp> <thư mục> ...`, rồi `chup-2d.mjs`, `chup-bia.mjs`, `build.mjs`; khai ở `MO_HINH` trong `js/giao-dien.js` và thêm thẻ vào bài. Kiểm thử thao tác kéo thả: `tests/mo-phong-thao-tac.mjs`.
- Kiểm thử: `npm test`; `tests/e2e-giao-dien.mjs` (mọi trang); `tests/e2e-tai-khoan.mjs`, `tests/e2e-giao-bai.mjs` với `tools/may-chu-thu.mjs`.

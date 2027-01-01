# CREDITS — Nguồn và giấy phép

Bản trong app: trang **Nguồn học liệu** (`#/nguon-hoc-lieu`, mã ở `js/sources.js`). Hai nơi phải khớp nhau.
Quy tắc (CLAUDE.md mục 11): không rõ giấy phép thì không dùng.

## Nội dung

| Phần trong app | Nguồn | Giấy phép / tình trạng |
|---|---|---|
| SGK gốc, sách giáo viên | Nhà xuất bản Giáo dục Việt Nam, taphuan.nxbgd.vn | Chỉ đặt đường dẫn mở ở thẻ mới (`js/data/sgk-links.js`), không chép, không nhúng. |
| Tên bài, mục tiêu (Tin 9, Toán 8–9, KHTN 9) | SGK Kết nối tri thức với cuộc sống, NXB Giáo dục Việt Nam | Chỉ dùng tên bài và mục tiêu; lời văn biên soạn lại. Một số bài còn giữ số trang, số hình: cần rà hoặc xin phép. |
| Từ vựng Toán 6–9 (`js/data/vocab-toan.js`) | Tài liệu hướng dẫn dạy học Toán bằng tiếng Anh cấp THCS, Bộ GD&ĐT (2026), phần Key Vocabulary | Chưa có văn bản cho phép đăng công khai. |
| Câu giáo viên nhóm "Phụ lục", nhãn A2/B1/B2 (`js/phrases.js`) | Appendix – Common Classroom English (tài liệu tập huấn, 2026) | Chưa có văn bản cho phép đăng công khai. |
| Câu giao tiếp khác, thuật ngữ, câu ví dụ, lời giải | Nhóm dự án | Của nhóm. |

## Hình, thí nghiệm, âm thanh

| Tài nguyên | Tác giả | Giấy phép |
|---|---|---|
| Mọi hình minh hoạ và thí nghiệm ảo (`js/illustrations*.js`, `js/*-lab.js`, …) | Nhóm dự án, vẽ bằng mã SVG/canvas | Của nhóm |
| Âm thanh hiệu ứng | Tạo bằng Web Audio trong mã | Của nhóm |
| Giọng đọc | Bộ đọc của trình duyệt (Web Speech API) | Không kèm tệp âm thanh |
| Mô hình 3D | Chưa có | — |

## Thư viện và phông chữ

| Tên | Tác giả | Đường dẫn | Giấy phép |
|---|---|---|---|
| QR Code Generator 2.0.4 (`js/vendor/qrcode.js`) | Kazuhiko Arase | https://www.npmjs.com/package/qrcode-generator | MIT |
| Be Vietnam Pro | Lâm Bảo, Tony Le, ViệtAnh Nguyễn | https://fonts.google.com/specimen/Be+Vietnam+Pro | SIL OFL 1.1 |
| Literata | TypeTogether | https://fonts.google.com/specimen/Literata | SIL OFL 1.1 |
| Gentium Plus | SIL International | https://fonts.google.com/specimen/Gentium+Plus | SIL OFL 1.1 |
| esbuild (chỉ dùng khi đóng gói, không chạy trên máy học sinh) | Evan Wallace | https://esbuild.github.io | MIT |

Dịch vụ: Cloudflare Pages + D1 (máy chủ), Google Gemini API (trợ lí giải thích, chỉ khi nhà trường bật).

## Bộ hình 3D bạch tuộc vàng và dụng cụ (img/hinh/)

Mười hình dụng cụ (`d-*.webp`) dựng ngày 23/12/2026; 24 hình bạch tuộc vàng dựng ngày 31/12/2026. Tất cả dựng bằng Blender, do AI (Claude) viết mã dựng hình (`tools/hinh-3d/`) theo yêu cầu của giáo viên hướng dẫn. Không dùng hình hay mô hình của nơi khác.

Bạch tuộc vàng: AI đề xuất nhân vật và dựng nhiều bản nháp; giáo viên hướng dẫn yêu cầu đổi linh vật, góp ý dáng, chọn màu vàng và chọn bản này. Chưa tra xem có trùng với linh vật nào khác hay không.

Trước đó (23 đến 31/12/2026) app dùng cá heo xanh, dựng theo phong cách tham khảo từ một ảnh trên Pinterest; đã thay vì lo giống phong cách của ứng dụng khác. Hình cũ còn trong lịch sử Git.

## Mẫu câu giao tiếp trong lớp

Phụ lục Common Classroom English và bộ câu Halo Class do giáo viên hướng dẫn cung cấp. Câu theo môn do AI (Claude) viết mới, tham khảo cách dùng trong tài liệu tập huấn dạy Hoá học, Toán, Tin học bằng tiếng Anh; không chép nguyên tài liệu. Cách đọc bằng chữ Việt là bản nháp.

## Phông chữ (fonts/)

Nunito (The Nunito Project Authors) và Andika (SIL International), giấy phép SIL Open Font License 1.1, lấy từ gói Fontsource.

## Micro chấm độ chuẩn (bản 2.13)

| Mục | Nguồn | Giấy phép |
|---|---|---|
| `js/speak-check.js` | Dự án tự viết (repo MinhLinhTinhcode/eduverse-khkt bản 3.0), dùng Web Speech API có sẵn trong trình duyệt | Của dự án |

## Mô hình 3D "Từ hòn than đến ngọn đèn" (bản 2.14 — đã thay bằng bản 2.16 bên dưới)

Toàn bộ hình (than, lửa, hơi nước, nồi hơi, tua-bin, máy phát, bóng đèn, núi đá vôi, mặt nước, bầu trời) dựng bằng mã trong `tools/mo-hinh-3d/src/`, do AI (Claude) viết theo tệp yêu cầu của nhóm. Không dùng hình của SGK, không dùng mô hình tải về. Nền là vịnh núi đá vôi cách điệu, gợi cảm hứng vịnh Hạ Long, không vẽ lại địa danh cụ thể.

| Mục | Nguồn | Giấy phép |
|---|---|---|
| three.js r170 (gom vào trang) | https://threejs.org — three.js authors | MIT |
| Giọng đọc tiếng Việt (thu sẵn thành MP3) | Piper, giọng `vi_VN-vais1000-medium`, lấy từ bản phát hành sherpa-onnx (k2-fsa) trên GitHub. Dữ liệu VAIS-1000 | Dữ liệu CC BY 4.0. Giọng được tinh chỉnh từ mô hình `lessac` của Piper: **giáo viên cần xem lại giấy phép mô hình gốc trước khi dùng rộng** [CẦN GIÁO VIÊN DUYỆT] |
| Giọng đọc tiếng Anh (thu sẵn thành MP3) | Piper, giọng `en_US-ljspeech-medium`. Dữ liệu LJ Speech (Keith Ito) | Dữ liệu miền công cộng; phần mềm Piper MIT |
| Kiểm tra độ rõ của lời đọc (chỉ dùng khi làm, không có trong trang) | sherpa-onnx: Whisper small (tiếng Anh), zipformer tiếng Việt | Apache-2.0 / MIT |
| Phông chữ trong trang | Nunito, Andika (đã có ở fonts/) | SIL OFL 1.1 |
| Bạch tuộc chúc mừng | img/hinh/chuc-mung.webp (của dự án) | Của dự án |

## Mô hình 3D "Chuỗi ngọc sự sống" (bản 2.15, mo-phong/bai-42/) — bản nháp

Hình (DNA, hạt histone, sợi nhiễm sắc, nhiễm sắc thể, nền biển đêm, sinh vật phù du) dựng bằng mã trong `tools/mo-phong-bai-42/src/`, do AI (Claude) viết theo tệp yêu cầu của nhóm. Không dùng hình SGK, không dùng mô hình tải về. Hạt histone vẽ như ngọc trai (gợi hình ảnh ngọc trai Hạ Long), không vẽ địa danh.

| Mục | Nguồn | Giấy phép |
|---|---|---|
| three.js r170 (`mo-phong/bai-42/three.min.js`) | https://threejs.org — three.js authors | MIT |
| Giọng đọc tiếng Anh – Anh (thu sẵn thành MP3, `mo-phong/bai-42/am/`) | Piper, giọng `en_GB-cori-medium`, lấy từ bản phát hành sherpa-onnx (k2-fsa) trên GitHub. Dữ liệu: bản thu LibriVox của Cori Samuel; mô hình huấn luyện từ đầu (Bryce Beattie) | Dữ liệu miền công cộng; phần mềm Piper MIT |
| Kiểm tra độ rõ lời đọc (chỉ dùng khi làm) | sherpa-onnx, Whisper small | Apache-2.0 / MIT |
| Tiếng kêu khi chọn, đúng, sai | Tạo bằng Web Audio ngay trong trình duyệt, không có tệp | — |
| Phông chữ | Nunito, Andika (dùng chung `fonts/`) | SIL OFL 1.1 |
| Bạch tuộc chúc mừng | `img/hinh/chuc-mung.webp` (dùng chung) | Của dự án |

Tiếng Việt chưa có giọng đọc: chờ tệp giọng Bắc chuẩn do nhóm gửi.

## Mô hình 3D "Từ hòn than đến ngọn đèn" (bản 2.16, mo-phong/bai-14/) — bản nháp

Hình dựng bằng mã trong `tools/mo-phong/bai-14/src/` (than, lửa, nồi hơi có đồng hồ áp suất, ống hơi, tua-bin 18 cánh, máy phát có hai vành khuyên và hai chổi quét, bóng đèn đế gỗ, nền vịnh núi đá vôi cách điệu lúc hoàng hôn), do AI (Claude) làm theo tệp yêu cầu. Không dùng hình SGK.

| Mục | Nguồn | Giấy phép |
|---|---|---|
| three.js r170 — **dùng chung** `mo-phong/chung/three.min.js` (kèm OrbitControls, RoomEnvironment, RoundedBoxGeometry) | https://threejs.org | MIT |
| Giọng tiếng Anh – Anh (23 câu, `mo-phong/bai-14/am/`) và lời khen dùng chung (`mo-phong/chung/am/`) | Piper `en_GB-cori-medium`, dữ liệu LibriVox của Cori Samuel | Miền công cộng; Piper MIT |
| Giọng tiếng Việt | **Chưa có** — giọng máy (Piper vi_VN-vais1000) đã bỏ theo yêu cầu; chờ bản thu giọng Bắc của nhóm | — |
| Tiếng kêu chọn / đúng / sai | Tạo bằng Web Audio trong `mo-phong/chung/phan-hoi.js`, không có tệp | — |
| Phông Nunito, Andika; linh vật bạch tuộc | Dùng chung `fonts/`, `img/hinh/chuc-mung.webp` | SIL OFL 1.1; của dự án |

## Mô phỏng 3D "Nải chuối và lọ giấm" (bản 2.17, mo-phong/bai-24-26-27/) — bản nháp

Hình (phân tử, nải chuối, lọ giấm, bàn gỗ, vườn chuối) dựng bằng mã trong `tools/mo-phong/bai-24-26-27/src/`, do AI (Claude) làm theo tệp yêu cầu. Không dùng hình SGK, không dùng mô hình tải về.

| Mục | Nguồn | Giấy phép |
|---|---|---|
| three.js r170 — dùng chung `mo-phong/chung/three.min.js` | https://threejs.org | MIT |
| Hình dạng phân tử (`src/geo.js`, tính bằng `geo.py`; RDKit không có trong trang) | RDKit — https://www.rdkit.org | BSD 3 điều khoản |
| Giọng tiếng Anh – Anh (31 câu) | Kokoro-82M v1.0, giọng bf_emma — https://huggingface.co/hexgrad/Kokoro-82M, lấy từ bản phát hành sherpa-onnx | Apache 2.0 |
| Giọng tiếng Việt (23 câu) | Supertonic 3, giọng nữ đầu tiên — https://github.com/supertone-inc/supertonic, lấy từ bản phát hành sherpa-onnx | Mã MIT; mô hình OpenRAIL-M |
| Kiểm tra độ rõ lời đọc (chỉ dùng khi làm) | sherpa-onnx: Whisper small, zipformer tiếng Việt | Apache-2.0 / MIT |
| Tiếng kêu chọn, đúng, sai | Tạo bằng Web Audio, không có tệp | — |
| Phông Nunito, Andika; linh vật bạch tuộc | Dùng chung `fonts/`, `img/hinh/chuc-mung.webp` | SIL OFL 1.1; của dự án |

## Mười một mô hình 3D theo mẫu của giáo viên (bản 2.18, 2.19) — bản nháp

`mo-phong/bai-14/`, `mo-phong/bai-24-26-27/`, `mo-phong/bai-38-39-40/` và tám trang `bai-17`, `bai-18-20`, `bai-20`, `bai-25`, `bai-30`, `bai-34`, `bai-42`, `bai-43` dựng từ 11 tệp HTML do giáo viên hướng dẫn gửi ngày 27/12/2026 (thư mục "VER 2") (theo ghi chú trong tệp: AI Claude thiết kế và lập trình theo yêu cầu của giáo viên). Thay cho các mục 2.16 (Bài 14) và 2.17 ở trên về hình và giọng đọc.

| Mục | Nguồn | Giấy phép |
|---|---|---|
| three.js r170 — dùng chung (tệp mẫu dùng 0.188) | https://threejs.org | MIT |
| Hình dạng ethylene, ethylic alcohol, acetic acid, nước, oxygen, glucose | RDKit — https://www.rdkit.org | BSD 3 điều khoản |
| Giọng tiếng Anh – Anh, cả Bài 42 và lời khen chung | Kokoro-82M v1.0, giọng bf_emma — https://huggingface.co/hexgrad/Kokoro-82M | Apache 2.0 |
| Giọng tiếng Việt: thu lại toàn bộ ở bản 2.21 | Supertonic 3, giọng nam có sẵn M2 (máy đọc, không nhái người thật) — https://github.com/supertone-inc/supertonic | Mã MIT; mô hình OpenRAIL-M |
| Bốn mẫu nghe thử 28/12/2026 (đã chọn M2) | Supertonic 3, bốn giọng có sẵn M2, M5, M4 (nam), F3 (nữ). Giọng tổng hợp, không nhái người thật | Mã MIT; mô hình BigScience OpenRAIL-M: phải ghi rõ là giọng máy, không dùng để giả giọng người khác |
| Phông Nunito; linh vật bạch tuộc | Dùng chung `fonts/`, `img/hinh/chuc-mung.webp` | SIL OFL 1.1; của dự án |

## Bảy mô hình 3D số 12–18 (bản 2.23) — bản nháp

`mo-phong/bai-3/`, `bai-6/`, `bai-7/`, `bai-32/`, `bai-35/`, `bai-46/`, `bai-48/` dựng từ bảy tệp HTML do giáo viên hướng dẫn gửi ngày 28/12/2026 (thư mục "VER 2"; theo ghi chú trong tệp: AI Claude thiết kế và lập trình). Hình dựng bằng mã, không dùng hình SGK, không dùng mô hình tải về.

| Phần | Nguồn | Giấy phép |
|---|---|---|
| three.js r170 — dùng chung `mo-phong/chung/three.min.js` | https://threejs.org | MIT |
| Giọng tiếng Anh – Anh (có sẵn trong tệp mẫu) | Kokoro-82M, giọng bf_emma | Apache 2.0 |
| Giọng tiếng Việt: Bài 3, 46, 48 có sẵn trong tệp mẫu; Bài 6, 7, 32, 35 thu lại | Supertonic 3, giọng nam có sẵn M2 (máy đọc, không nhái người thật) | Mã MIT; mô hình OpenRAIL-M |
| Phông Nunito; linh vật bạch tuộc | SIL OFL 1.1; bộ hình EduVerse | |

## Bốn mô hình 3D số 19, 20, 22, 23 (bản 2.24) — bản nháp

`mo-phong/toan-31-32/`, `bai-31/`, `toan-11-12/`, `bai-21/` dựng từ bốn tệp HTML do giáo viên hướng dẫn gửi (thư mục "VER 2"; theo ghi chú trong tệp: AI Claude thiết kế và lập trình). Hình dựng bằng mã, không dùng hình SGK. Thư viện, phông và giọng đọc như bảng của bản 2.23: three.js r170 (MIT); Kokoro-82M, giọng bf_emma (Apache 2.0); Supertonic 3, giọng M2 (mã MIT, mô hình OpenRAIL-M); Nunito (SIL OFL 1.1).

## Mô hình 3D số 24 (bản 2.26) — bản nháp

`mo-phong/bai-16/` dựng từ tệp HTML do giáo viên hướng dẫn gửi (thư mục "VER 2"; theo ghi chú trong tệp: AI Claude thiết kế và lập trình). Hình dựng bằng mã, không dùng hình SGK. three.js r170 (MIT); Kokoro-82M, giọng bf_emma (Apache 2.0); Supertonic 3, giọng M2 (mã MIT, mô hình OpenRAIL-M); Nunito (SIL OFL 1.1).

## Mô hình 3D số 23, 28 (bản 2.27) — bản nháp

`mo-phong/toan-18/`, `mo-phong/bai-49/` dựng từ tệp HTML do giáo viên hướng dẫn gửi (theo ghi chú trong tệp: AI Claude thiết kế và lập trình). Hai trò "Đố em", "Em là chim" do AI Claude thêm. Hình dựng bằng mã, không dùng hình SGK. three.js r170 (MIT); Kokoro-82M, giọng bf_emma (Apache 2.0); Supertonic 3, giọng M2 (mã MIT, mô hình OpenRAIL-M); Nunito (SIL OFL 1.1).

## Mô hình 3D số 25, 26, 27, 29, 30 (bản 2.28) — bản nháp

`mo-phong/bai-22-23/`, `bai-28/`, `bai-5/`, `bai-51/`, `bai-02/` dựng từ tệp HTML do giáo viên hướng dẫn gửi (theo ghi chú trong tệp: AI Claude thiết kế và lập trình). Trò "Nghe và tìm" do AI Claude thêm. Hình dựng bằng mã, không dùng hình SGK. three.js r170 (MIT); tiếng Anh Kokoro-82M giọng bf_emma (Apache 2.0); tiếng Việt Supertonic 3 (OpenRAIL-M), giọng máy.

## Luyện nói "Nói để dịch" (bản 2.30) — bản nháp

- Ý tưởng, các bước và chủ đề "Tiếng nói là sóng biển": theo tệp yêu cầu do nhóm gửi ngày 31/12/2026 (tệp có liệt kê các app đã đọc để học nguyên lí; không lấy hình, âm thanh, câu chữ của app nào).
- Hình đảo, sóng, biểu tượng: AI Claude vẽ bằng SVG và CSS ngày 31/12/2026. Linh vật: hình có sẵn trong `img/hinh/`.
- Bốn âm báo: AI Claude viết bằng Web Audio, tạo âm ngay lúc chạy; không có tệp âm thanh.
- Bảng "Cách nói khác" (`js/data/cau-lop.js`): AI Claude soạn nháp. [CẦN GIÁO VIÊN TIẾNG ANH DUYỆT]
- Giọng đọc và nhận dạng giọng nói: của trình duyệt và máy người dùng.
- Cách đi của màn hình (bảng, một nút micro, tấm nghe trượt lên): học theo app "Halo phiên dịch" (buimai123.github.io) trong video nhóm gửi ngày 31/12/2026; không dùng lại mã, hình hay linh vật của app đó. Hơn 50 câu thêm: AI Claude soạn nháp. [CẦN GIÁO VIÊN TIẾNG ANH DUYỆT]

## Khung thí nghiệm và thí nghiệm định luật Ohm (bản 2.32) — bản nháp

Hình dụng cụ, lời hướng dẫn và cách chia bốn chặng theo tệp mẫu "52. thi-nghiem-dinh-luat-ohm.html" do giáo viên hướng dẫn gửi ngày 31/12/2026. AI Claude tách mã sang `js/khung-tn.js`, `js/tn-ohm.js`, `css/khung-tn.css`. Hình vẽ bằng SVG, không dùng hình SGK.

- Mô hình 3D số 31 đến 51 (bản 2.39), bản nháp: tách từ tệp HTML do giáo viên hướng dẫn gửi (theo ghi chú trong tệp: AI Claude thiết kế và lập trình). Trò "Nghe và tìm" do AI Claude thêm. Hình dựng bằng mã, không dùng hình SGK. three.js r170 (MIT); tiếng Anh Kokoro-82M giọng bf_emma (Apache 2.0); tiếng Việt Supertonic 3 (OpenRAIL-M), giọng máy; phông Nunito (SIL OFL 1.1).
- Ảnh bìa thí nghiệm `img/bia/`: dự án tự dựng bằng Blender (`tools/hinh-3d/bia.py`, `bia_dien.py`, `bia_quang.py`, `bia_camung.py`, `bia_hoa.py`). Đường bờ lục địa trên quả địa cầu lấy từ Natural Earth (miền công cộng), bản kèm trong gói geopandas 0.14.

/* Xuất bảng rà soát học liệu từ dữ liệu trong app: node tools/ra-soat.mjs > docs/RA_SOAT_KHTN9_DIEN.md */
import { load } from '../tests/_load.mjs';
const w = load(['js/data/lesson-khtn9-bai11.js', 'js/data/lesson-khtn9-bai12.js', 'js/data/lesson-khtn9-bai13.js', 'js/data/sgk-links.js', 'js/data/kem-khtn9-bai11.js', 'js/data/yccd.js', 'js/data/cau-hoi-khtn9-dien.js', 'js/chuong-trinh.js']);
const Y = w.YCCD['khtn9-dien'], D = w.ChuongTrinh.ds(), gon = (s) => s.replace(/\\text\{([^}]*)\}/g, '$1').replace(/\{,\}/g, ',').replace(/\\ /g, ' ').replace(/[$\\]/g, '').replace(/\|/g, '/'), n = (l, m) => l.filter((q) => q.muc === m).length;
let o = `# Rà soát học liệu: ${Y.ten}\n\nTệp này tạo tự động bằng \`node tools/ra-soat.mjs\`. Tất cả là **bản nháp**, chờ giáo viên bộ môn duyệt.\n\nNguồn yêu cầu cần đạt: ${Y.nguon.ten}, trang ${Y.nguon.trang}. Mã DIEN là mã nội bộ của app, không phải mã của Bộ.\n`;
for (const b of [11, 12, 13]) {
  o += `\n## Bài ${b}\n\n| Yêu cầu cần đạt | Trang SGK | Hoạt động trong app | Số câu | Nhận biết / Thông hiểu / Vận dụng | Còn thiếu |\n|---|---|---|---|---|---|\n`;
  Y.ds.filter((y) => y.bai === b).forEach((y) => { const q = D.filter((x) => x.y === y.ma), t = [['nb', 'nhận biết'], ['th', 'thông hiểu'], ['vd', 'vận dụng']].filter((m) => !n(q, m[0])).map((m) => m[1]);
    const thuc = /^(DIEN-10|DIEN-11|DIEN-01)$/.test(y.ma) ? 'Kĩ năng làm thật: cần giáo viên quan sát trên lớp, câu hỏi không thay được' : ''; o += `| **${y.ma}** ${y.nd} | ${y.trang} | \`${y.lab}\` | ${q.length} | ${n(q, 'nb')} / ${n(q, 'th')} / ${n(q, 'vd')} | ${[t.length ? 'Chưa có câu ' + t.join(', ') : '', thuc].filter(Boolean).join('. ') || 'Không'} |\n`; });
  const mr = D.filter((q) => !q.y && q.bai === 'khtn9-bai' + b); o += `\nVượt yêu cầu hoặc thuộc phần đọc thêm, đã chuyển sang Mở rộng, không tính kết quả:\n\n${mr.length ? mr.map((q) => `- \`${q.id}\` ${gon(q.vi)} (${q.ly.replace('Mở rộng: ', '')})`).join('\n') : '- Không có'}\n`;
  o += `\nHiểu sai hay gặp và hoạt động sửa khoảng 5 phút:\n\n${Y.sua.filter((s) => s.bai === b).map((s) => `- ${Y.hieuSai[s.hs]}. Thí nghiệm \`${s.lab}\`: ${s.lam.join(' ')}`).join('\n')}\n`;
}
o += `
## Lỗi đã sửa ở bản 2.2

| Câu | Lỗi | Cách sửa |
|---|---|---|
| Bài 12, câu 3 | Hỏi R₁ nhưng không nói R₁ là điện trở nào | Ghi rõ R₁ = 2 Ω, R₂ = 3 Ω |
| Bài 12, câu 4 | Dựa vào "đoạn mạch của q3", đứng riêng thì không làm được | Ghi đủ số liệu trong câu |
| Bài 12, câu 7 | "Hai điện trở trên", đứng riêng thì không làm được | Ghi rõ 20 Ω, 40 Ω mắc song song |
| Bài 12, câu 8 | Không nói cách mắc. Nếu mắc nối tiếp thì cả hai dòng điện bằng 0,4 A, đáp án sẽ sai | Ghi rõ mắc song song vào 24 V |
| Bài 12, câu 12 | Không nói cách mắc, chỉ dẫn tới Bảng 12.2 | Ghi rõ hai nhánh song song |
| Bài 13, câu 6 | Dựa vào "bóng ở câu q5" | Ghi rõ bóng 66 W |

## Cần giáo viên duyệt

1. ${D.filter((q) => q.y).length} câu hỏi có gắn yêu cầu cần đạt, trong đó ${D.filter((q) => q.moi).length} câu soạn mới. Duyệt tại **Tôi → Bám chương trình** (chọn vai trò Giáo viên).
2. Mức nhận biết, thông hiểu, vận dụng của từng câu do dự án xếp.
3. Danh sách ${Object.keys(Y.hieuSai).length} hiểu sai và ${Y.sua.length} hoạt động sửa do dự án soạn, chưa dựa trên khảo sát học sinh.
4. Việc chuyển ${D.filter((q) => !q.y).length} câu sang Mở rộng.
5. Hình thức đánh giá kĩ năng lắp mạch, đo thật (DIEN-10, DIEN-11).
6. Phần chữ cũ của Bài 11, 12, 13 trong mục Tóm tắt vẫn mang nhãn chưa đối chiếu.
`;
process.stdout.write(o);

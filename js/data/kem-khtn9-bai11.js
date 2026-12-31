/* ==========================================================================
   PHẦN ĐI KÈM SÁCH — KHTN 9, Bài 11. Điện trở. Định luật Ohm (SGK trang 53–59)
   Đây là KHUÔN MẪU cho các bài sau. Lời văn, câu tiếng Anh, câu hỏi do dự án tự soạn.
   duyet: 'nhap' = chờ giáo viên bộ môn duyệt; chỉ giáo viên thật được đổi thành 'da-duyet'.
   Quy ước: câu thầy cô tối đa 12 từ. gv: [tiếng Anh, nghĩa, câu học sinh có thể trả lời, nghĩa]
   ========================================================================== */
(function () {
  'use strict';
  window.KEM = window.KEM || {};
  window.KEM['khtn9-bai11'] = {
    duyet: 'nhap', sach: 'sgk-khoa-hoc-tu-nhien-9', sgv: 'https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgv-khoa-hoc-tu-nhien-9.4923763238', trang: 53,
    mucTieu: [
      ['Biết điện trở cản trở dòng điện.', 'Know that resistance opposes the current.'],
      ['Nêu và dùng được định luật Ohm.', 'State and use Ohm’s law.'],
      ['Tính được điện trở của một đoạn dây dẫn.', 'Calculate the resistance of a wire.'],
      ['Nói được kết quả thí nghiệm bằng một câu tiếng Anh.', 'Say the result of the experiment in English.']
    ],
    phan: [[53, 'Điện trở', 'Resistance'], [54, 'Sự phụ thuộc của cường độ dòng điện vào hiệu điện thế', 'How the current depends on the voltage'], [55, 'Định luật Ohm', 'Ohm’s law'], [57, 'Điện trở của dây dẫn', 'The resistance of a wire'], [58, 'Em có biết: Điện trở trong kĩ thuật', 'Did you know: Resistors in engineering']],
    /* Lấy phiên âm, nghĩa, câu mẫu từ từ điển chung (glossary) theo khoá; kh = kí hiệu hiện trong ô tròn */
    tu: [['elec-current', 'I'], ['elec-voltage', 'U'], ['elec-resistance', 'R'], ['elec-circuit', 'svg:mach'], ['elec-resistor', 'svg:dientro'], ['elec-ammeter', 'A'], ['elec-voltmeter', 'V'], ['elec-ohms-law', 'Ω']],
    doc: [['I = U/R', 'I equals U over R', 'I bằng U chia R'], ['R = 6 Ω', 'R equals six ohms', 'R bằng sáu ôm'], ['U = 12 V', 'U equals twelve volts', 'U bằng mười hai vôn'], ['I = 0,5 A', 'I equals zero point five amperes', 'I bằng không phẩy năm ampe']],
    mau: [
      { en: ['The current is ', ['0.5', '1', '1.5', '2'], ' amperes.'], vi: 'Cường độ dòng điện là … ampe.' },
      { en: ['The voltage is ', ['3', '6', '9', '12'], ' volts.'], vi: 'Hiệu điện thế là … vôn.' },
      { en: ['I predict that the current will ', ['increase', 'decrease', 'stay the same'], '.'], vi: 'Em dự đoán cường độ dòng điện sẽ tăng / giảm / không đổi.' },
      { en: ['We observed that the current ', ['increases', 'decreases', 'stays the same'], ' when the voltage increases.'], vi: 'Chúng em quan sát thấy khi hiệu điện thế tăng thì dòng điện tăng / giảm / không đổi.' },
      { en: ['This happens because the resistance ', ['stays the same', 'increases', 'decreases'], '.'], vi: 'Điều này xảy ra vì điện trở không đổi / tăng / giảm.' }
    ],
    thiNghiem: {
      ten: ['Tăng hiệu điện thế, dòng điện thay đổi thế nào?', 'What happens to the current when the voltage increases?'], trang: 54, R: 6, U: [0, 3, 6, 9, 12],
      duDoan: { vi: 'Khi hiệu điện thế tăng gấp đôi, cường độ dòng điện sẽ thế nào?', en: 'When the voltage doubles, the current will…', chon: [['tăng gấp đôi', 'double'], ['giảm một nửa', 'halve'], ['không đổi', 'stay the same']], dung: 0 },
      giaiThich: { vi: 'Vì sao dòng điện tăng đều theo hiệu điện thế?', en: 'This happens because…', chon: [['điện trở không đổi', 'the resistance stays the same.'], ['điện trở tăng dần', 'the resistance increases.'], ['ampe kế tạo ra dòng điện', 'the ammeter makes the current.']], dung: 0,
        ro: ['Mỗi lần đo, U chia I đều bằng 6 Ω. Điện trở không đổi nên I tỉ lệ thuận với U.', 'U divided by I is always 6 ohms. The resistance stays the same, so the current is proportional to the voltage.'] },
      anToan: ['Mô phỏng không thay thực hành thật. Không dùng điện ổ cắm trong nhà để làm thí nghiệm.', 'This simulation does not replace a real experiment. Never use mains electricity for experiments.'],
      them: ['circ-ohm', 'circ-h111', 'circ-wire', 'circ-tu-lap']
    },
    /* mon: 'hoc' chấm điểm môn học, 'anh' chấm điểm tiếng Anh. Câu môn học có y (yêu cầu cần đạt, js/data/yccd.js), muc và mã hiểu sai ở phần tử thứ ba của đáp án nhiễu. */
    cauHoi: [
      { mon: 'hoc', y: 'DIEN-01', muc: 'th', vi: 'Mạch có pin nối với bóng đèn. Mắc thêm một điện trở nối tiếp với bóng đèn thì dòng điện trong mạch sẽ…', en: 'A battery is connected to a bulb. We add a resistor in series. The current will…', chon: [['giảm', 'decrease'], ['tăng', 'increase', 'r-tao-dong'], ['không đổi', 'stay the same', 'nguon-khong-doi']], dung: 0, vi2: 'Điện trở mắc thêm cản trở dòng điện nên dòng điện trong mạch nhỏ đi.' },
      { mon: 'anh', vi: 'Từ nào nghĩa là “hiệu điện thế”?', en: '', chon: [['voltage'], ['current'], ['resistance']], dung: 0, vi2: 'voltage là hiệu điện thế, current là cường độ dòng điện, resistance là điện trở.' },
      { mon: 'hoc', y: 'DIEN-04', muc: 'nb', vi: 'Công thức nào là định luật Ohm?', en: 'Which formula is Ohm’s law?', chon: [['I = U × R', 'I = U × R', 'ti-le'], ['I = U/R', 'I = U/R'], ['I = R/U', 'I = R/U', 'ti-le']], dung: 1, vi2: 'Dòng điện tỉ lệ thuận với U và tỉ lệ nghịch với R.' },
      { mon: 'hoc', y: 'DIEN-04', muc: 'vd', vi: 'Đặt 12 V vào điện trở 6 Ω. Cường độ dòng điện là bao nhiêu?', en: 'A 6 Ω resistor is connected to 12 V. Find the current.', chon: [['0,5 A', '0.5 A', 'ti-le'], ['2 A', '2 A'], ['72 A', '72 A', 'ti-le']], dung: 1, vi2: 'I = U/R = 12/6 = 2 A.' },
      { mon: 'anh', vi: 'Đọc “I = 0,5 A” bằng tiếng Anh thế nào?', en: '', chon: [['I equals five amperes'], ['I equals zero point five amperes'], ['I equals zero point five volts']], dung: 1, vi2: 'Dấu phẩy thập phân đọc là “point”. A là amperes, V là volts.' },
      { mon: 'hoc', y: 'DIEN-04', muc: 'th', vi: 'Giữ nguyên hiệu điện thế, thay điện trở lớn gấp đôi. Dòng điện sẽ…', en: 'The voltage is fixed. The resistance doubles. The current will…', chon: [['tăng gấp đôi', 'double', 'ti-le'], ['không đổi', 'stay the same', 'nguon-khong-doi'], ['giảm một nửa', 'halve']], dung: 2, vi2: 'I tỉ lệ nghịch với R: R gấp đôi thì I còn một nửa.' },
      { mon: 'hoc', y: 'DIEN-04', muc: 'th', vi: 'Đồ thị I theo U của một điện trở có dạng nào?', en: 'What does the I–U graph of a resistor look like?', chon: [['Đường cong', 'A curve', 'ti-le'], ['Đường thẳng đi qua gốc toạ độ', 'A straight line through the origin'], ['Đường thẳng nằm ngang', 'A horizontal line', 'nguon-khong-doi']], dung: 1, vi2: 'I tỉ lệ thuận với U nên đồ thị là đường thẳng đi qua gốc toạ độ.' },
      { mon: 'anh', vi: 'Câu nào nói đúng kết quả thí nghiệm?', en: '', chon: [['The current increases when the voltage increases.'], ['The current decreases when the voltage increases.'], ['The voltage is an ammeter.']], dung: 0, vi2: 'Khi hiệu điện thế tăng, cường độ dòng điện tăng.' }
    ],
    /* Kịch bản dạy. kieu: bia, tu, doc, dudoan, do, giai, hoi (hoi: chỉ số câu trong cauHoi) */
    day: {
      1: { ten: 'Thuật ngữ', mo: 'Dạy bằng tiếng Việt như thường ngày, thêm từ khoá và 2 nhiệm vụ ngắn.', buoc: [
        { kieu: 'bia', phut: 1, ten: 'Vào bài', gv: [['Open your books to page 53.', 'Các em mở sách trang 53.'], ['Today we learn about resistance.', 'Hôm nay chúng ta học về điện trở.']] },
        { kieu: 'tu', phut: 2, ten: 'Từ khoá', tu: [0, 1, 2, 7], gv: [['Listen and repeat: current.', 'Nghe và nhắc lại: cường độ dòng điện.', 'current', 'cường độ dòng điện'], ['Voltage.', 'Hiệu điện thế.', 'voltage', 'hiệu điện thế'], ['Resistance.', 'Điện trở.', 'resistance', 'điện trở']] },
        { kieu: 'doc', phut: 2, ten: 'Đọc công thức', gv: [['How do we read this formula?', 'Công thức này đọc thế nào?', 'I equals U over R.', 'I bằng U chia R.'], ['Very good. Say it again, please.', 'Rất tốt. Em nói lại nhé.']] },
        { kieu: 'hoi', phut: 2, ten: 'Nhiệm vụ 1', hoi: 1, gv: [['Which word means hiệu điện thế?', 'Từ nào nghĩa là hiệu điện thế?', 'Voltage.', 'Hiệu điện thế.']] },
        { kieu: 'hoi', phut: 2, ten: 'Nhiệm vụ 2', hoi: 4, gv: [['Read this value in English.', 'Đọc giá trị này bằng tiếng Anh.', 'I equals zero point five amperes.', 'I bằng không phẩy năm ampe.'], ['Well done, everyone.', 'Cả lớp làm tốt lắm.']] }
      ] },
      2: { ten: 'Một hoạt động', mo: 'Thí nghiệm định luật Ohm bằng tiếng Anh trong 15 phút. Phần còn lại của tiết dạy bằng tiếng Việt.', buoc: [
        { kieu: 'bia', phut: 1, ten: 'Vào bài', gv: [['Open your books to page 54.', 'Các em mở sách trang 54.'], ['Let’s do an experiment in English.', 'Chúng ta cùng làm thí nghiệm bằng tiếng Anh.'], ['Scan the code to follow along.', 'Các em quét mã để cùng theo dõi.']] },
        { kieu: 'tu', phut: 3, ten: 'Từ khoá', tu: [0, 1, 2, 5], gv: [['Listen and repeat after me.', 'Nghe và nhắc lại theo cô/thầy.'], ['What does current mean?', 'Current nghĩa là gì?', 'It means cường độ dòng điện.', 'Nghĩa là cường độ dòng điện.'], ['What does the ammeter measure?', 'Ampe kế đo gì?', 'It measures the current.', 'Nó đo cường độ dòng điện.']] },
        { kieu: 'dudoan', phut: 2, ten: 'Dự đoán', gv: [['The voltage doubles. What will happen?', 'Hiệu điện thế tăng gấp đôi. Điều gì sẽ xảy ra?', 'I predict that the current will double.', 'Em dự đoán dòng điện sẽ tăng gấp đôi.'], ['Raise your hand for your answer.', 'Các em giơ tay chọn đáp án.']] },
        { kieu: 'do', phut: 5, ten: 'Quan sát', gv: [['Look at the ammeter.', 'Các em nhìn ampe kế.'], ['What is the current now?', 'Bây giờ dòng điện là bao nhiêu?', 'The current is one ampere.', 'Cường độ dòng điện là một ampe.'], ['Write the number in your table.', 'Ghi số này vào bảng của em.'], ['Now the voltage is twelve volts.', 'Bây giờ hiệu điện thế là mười hai vôn.', 'The current is two amperes.', 'Cường độ dòng điện là hai ampe.']] },
        { kieu: 'giai', phut: 2, ten: 'Giải thích', gv: [['Why does the current increase?', 'Vì sao dòng điện tăng?', 'Because the resistance stays the same.', 'Vì điện trở không đổi.'], ['Read the conclusion together.', 'Cả lớp cùng đọc kết luận.', 'The current is proportional to the voltage.', 'Dòng điện tỉ lệ thuận với hiệu điện thế.']] },
        { kieu: 'hoi', phut: 2, ten: 'Kiểm tra nhanh', hoi: 3, gv: [['Find the current, please.', 'Các em tính cường độ dòng điện.', 'The current is two amperes.', 'Cường độ dòng điện là hai ampe.'], ['Great work. Now we continue in Vietnamese.', 'Rất tốt. Giờ ta học tiếp bằng tiếng Việt.']] }
      ] }
    }
  };
})();

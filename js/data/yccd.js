/* ==========================================================================
   YÊU CẦU CẦN ĐẠT — chép nguyên văn từ Chương trình giáo dục phổ thông môn Khoa học tự nhiên,
   ban hành kèm Thông tư 32/2018/TT-BGDĐT ngày 26/12/2018, lớp 9, chủ đề "Điện", trang 61–62.
   Đọc trực tiếp trên bản PDF 90 trang ngày 23/12/2026; mục tiêu ở SGK KHTN 9 trang 60, 64 trùng nội dung.
   Mã (DIEN-01…) là mã nội bộ của EduVerse, KHÔNG phải mã của Bộ.
   Thêm chủ đề: chỉ chép từ văn bản của Bộ, ghi số trang; không nhớ lại, không diễn đạt lại.
   ========================================================================== */
(function () {
  'use strict';
  const Y = (ma, nd, tr, bai, trang, lab) => ({ ma: ma, nd: nd, tr: tr, bai: bai, trang: trang, lab: lab });
  window.YCCD = {
    'khtn9-dien': {
      ten: 'Khoa học tự nhiên 9, chủ đề Điện', grade: 'khtn-9',
      nguon: { ten: 'Chương trình giáo dục phổ thông môn Khoa học tự nhiên, ban hành kèm Thông tư 32/2018/TT-BGDĐT', trang: '61–62', url: 'https://thcslamsonq6.hcm.edu.vn/hoat-dong-chuyen-mon/chuong-trinh-giao-duc-pho-thong-mon-khoa-hoc-tu-nhien-ban-hanh-kem-theo-thong-t/ctmb/30978/387344' },
      /* bai, trang: bài và trang SGK Kết nối tri thức dạy yêu cầu này; lab: thí nghiệm có trong app */
      ds: [
        Y('DIEN-01', 'Thực hiện thí nghiệm đơn giản để nêu được điện trở có tác dụng cản trở dòng điện trong mạch.', '61', 11, 53, 'circ-h111'),
        Y('DIEN-02', 'Nêu được (không yêu cầu thành lập): Công thức tính điện trở của một đoạn dây dẫn (theo độ dài, tiết diện, điện trở suất); công thức tính điện trở tương đương của đoạn mạch một chiều nối tiếp, song song.', '61–62', 11, 57, 'circ-wire'),
        Y('DIEN-03', 'Sử dụng công thức đã cho để tính được điện trở của một đoạn dây dẫn, điện trở tương đương của đoạn mạch một chiều nối tiếp, song song trong một số trường hợp đơn giản.', '62', 11, 57, 'circ-wire'),
        Y('DIEN-04', 'Thực hiện thí nghiệm để xây dựng được định luật Ohm: cường độ dòng điện đi qua một đoạn dây dẫn tỉ lệ thuận với hiệu điện thế giữa hai đầu đoạn dây và tỉ lệ nghịch với điện trở của nó.', '62', 11, 54, 'circ-ohm'),
        Y('DIEN-05', 'Thực hiện thí nghiệm để rút ra được: Trong đoạn mạch điện mắc nối tiếp, cường độ dòng điện là như nhau cho mọi điểm; trong đoạn mạch điện mắc song song, tổng cường độ dòng điện trong các nhánh bằng cường độ dòng điện chạy trong mạch chính.', '62', 12, 61, 'circ-series'),
        Y('DIEN-06', 'Tính được cường độ dòng điện trong đoạn mạch một chiều mắc nối tiếp, mắc song song, trong một số trường hợp đơn giản.', '62', 12, 62, 'circ-ex1'),
        Y('DIEN-07', 'Nêu được công suất điện định mức của dụng cụ điện (công suất mà dụng cụ tiêu thụ khi hoạt động bình thường).', '62', 13, 65, 'pow-rated'),
        Y('DIEN-08', 'Lấy ví dụ để chứng tỏ được dòng điện có năng lượng.', '62', 13, 64, 'pow-wui'),
        Y('DIEN-09', 'Tính được năng lượng của dòng điện và công suất điện trong trường hợp đơn giản.', '62', 13, 64, 'pow-wui'),
        Y('DIEN-10', 'Lắp được mạch điện và đo được giá trị cường độ dòng điện trong một đoạn mạch điện mắc nối tiếp.', '62', 12, 61, 'circ-series'),
        Y('DIEN-11', 'Lắp được mạch điện và đo được giá trị cường độ dòng điện trong một đoạn mạch điện mắc song song.', '62', 12, 62, 'circ-parallel')
      ],
      /* Tên gọn: do EduVerse đặt để hiện trên màn hình nhỏ và cho học sinh đọc, KHÔNG phải chữ của Bộ. [CẦN GIÁO VIÊN DUYỆT]
         [tên cho thầy cô, câu cho học sinh, câu tiếng Anh, có phần thực hành: câu hỏi không thay được việc quan sát em làm thật] */
      gon: {
        'DIEN-01': ['Tác dụng của điện trở', 'Nêu được điện trở cản trở dòng điện', 'I can say what a resistor does.', 1],
        'DIEN-02': ['Công thức điện trở', 'Nêu được công thức tính điện trở', 'I can state the formulas for resistance.', 0],
        'DIEN-03': ['Tính điện trở', 'Tính được điện trở trong bài đơn giản', 'I can calculate resistance in simple cases.', 0],
        'DIEN-04': ['Định luật Ohm', 'Nêu được dòng điện phụ thuộc hiệu điện thế và điện trở thế nào', 'I can explain how current depends on voltage and resistance.', 1],
        'DIEN-05': ['Dòng điện trong mạch nối tiếp, song song', 'So sánh được dòng điện trong mạch nối tiếp và song song', 'I can compare current in series and parallel circuits.', 1],
        'DIEN-06': ['Tính cường độ dòng điện', 'Tính được cường độ dòng điện trong mạch đơn giản', 'I can calculate current in simple circuits.', 0],
        'DIEN-07': ['Công suất định mức', 'Nêu được công suất định mức là gì', 'I can explain rated power.', 0],
        'DIEN-08': ['Dòng điện có năng lượng', 'Lấy được ví dụ dòng điện có năng lượng', 'I can give examples of electrical energy.', 0],
        'DIEN-09': ['Tính năng lượng và công suất điện', 'Tính được năng lượng và công suất điện', 'I can calculate electrical energy and power.', 0],
        'DIEN-10': ['Đo dòng điện, mạch nối tiếp', 'Biết cách đo dòng điện trong mạch nối tiếp', 'I know how to measure current in a series circuit.', 1],
        'DIEN-11': ['Đo dòng điện, mạch song song', 'Biết cách đo dòng điện trong mạch song song', 'I know how to measure current in a parallel circuit.', 1]
      },
      /* Hiểu sai gắn với từng đáp án nhiễu. Danh sách do dự án soạn, chờ giáo viên bộ môn duyệt. */
      hieuSai: {
        'lan-dai-luong': 'Lẫn ý nghĩa của cường độ dòng điện, hiệu điện thế và điện trở',
        'r-tao-dong': 'Nghĩ điện trở tạo ra dòng điện hoặc hiệu điện thế',
        'nguon-khong-doi': 'Nghĩ nguồn luôn cấp cùng một dòng điện, dù mạch thay đổi',
        'ti-le': 'Lẫn tỉ lệ thuận với tỉ lệ nghịch giữa I, U và R',
        'day-dan': 'Lẫn ảnh hưởng của chiều dài và tiết diện tới điện trở của dây',
        'tieu-hao': 'Nghĩ dòng điện bị tiêu hao dần khi đi qua bóng đèn, điện trở',
        'lan-mach': 'Lẫn đặc điểm, công thức của mạch nối tiếp và mạch song song',
        'chia-deu': 'Nghĩ dòng điện luôn chia đều cho các nhánh',
        'mot-phan': 'Chỉ tính một điện trở hoặc một nhánh, bỏ sót phần còn lại',
        'dinh-muc': 'Nghĩ dụng cụ luôn tiêu thụ đúng công suất ghi trên nhãn',
        'cong-suat-nang-luong': 'Lẫn công suất với năng lượng điện',
        'chuyen-hoa': 'Chưa nhận ra điện năng chuyển hoá thành dạng năng lượng nào',
        'ampe-ke': 'Mắc hoặc dùng ampe kế chưa đúng',
        'bien-so': 'Đổi nhiều yếu tố cùng lúc nên không kết luận được',
        'don-vi': 'Quên đổi đơn vị hoặc sai cỡ của số',
        'tinh-nham': 'Nhầm phép tính hoặc thay số sai'
      },
      /* Hoạt động sửa khoảng 5 phút, dùng thí nghiệm có sẵn. */
      sua: [
        { bai: 11, hs: 'nguon-khong-doi', lab: 'circ-h111', lam: ['Cả lớp giơ tay dự đoán: thay điện trở lớn hơn, đèn sáng thế nào?', 'Lần lượt nối R₁, R₂, R₃ vào mạch, đọc ampe kế mỗi lần.', 'Hỏi: nguồn có đổi không? Vì sao dòng điện vẫn đổi?'], noi: ['The battery is the same, but the current changes.', 'Nguồn vẫn thế, nhưng dòng điện thay đổi.'] },
        { bai: 11, hs: 'ti-le', lab: 'circ-ohmlaw', lam: ['Giữ R, tăng U gấp đôi, ghi I.', 'Giữ U, tăng R gấp đôi, ghi I.', 'Mỗi em nói một câu có “tăng”, một câu có “giảm”.'], noi: ['When the resistance doubles, the current halves.', 'Khi điện trở tăng gấp đôi, dòng điện giảm một nửa.'] },
        { bai: 11, hs: 'day-dan', lab: 'circ-wire', lam: ['Dự đoán: dây to và dây mảnh, dây nào cản trở ít hơn?', 'Chỉ đổi tiết diện, đọc R. Sau đó chỉ đổi chiều dài, đọc R.', 'So sánh với ống nước to và ống nước nhỏ.'], noi: ['A thicker wire has a smaller resistance.', 'Dây to hơn có điện trở nhỏ hơn.'] },
        { bai: 12, hs: 'tieu-hao', lab: 'circ-series', lam: ['Thầy cô nối sẵn mạch: ampe kế A₁ trước R₁, A₂ sau R₂. Cả lớp dự đoán: ampe kế nào chỉ số lớn hơn?', 'Đọc hai ampe kế, so với dự đoán.', 'Hỏi: cái gì được chuyển hoá ở điện trở, dòng điện hay năng lượng?'], noi: ['The current is the same at every point.', 'Dòng điện như nhau tại mọi điểm.'] },
        { bai: 12, hs: 'chia-deu', lab: 'circ-parallel', lam: ['Thầy cô nối sẵn mạch. Cả lớp dự đoán: dòng điện qua 10 Ω hay qua 6 Ω lớn hơn?', 'Đọc ba ampe kế, cộng hai nhánh rồi so với mạch chính.', 'Hỏi: khi nào hai nhánh có dòng điện bằng nhau?'], noi: ['More current flows through the smaller resistance.', 'Dòng điện lớn hơn chạy qua điện trở nhỏ hơn.'] },
        { bai: 12, hs: 'lan-mach', lab: 'circ-compare', lam: ['Mở hai mạch cạnh nhau, cùng số bóng.', 'Bấm “Một bóng cháy”, quan sát các bóng còn lại.', 'Mỗi nhóm nêu một chỗ khác nhau.'], noi: ['In a parallel circuit, the other bulb stays on.', 'Trong mạch song song, bóng kia vẫn sáng.'] },
        { bai: 13, hs: 'dinh-muc', lab: 'pow-rated', lam: ['Đọc nhãn 220 V – 60 W.', 'Hạ hiệu điện thế xuống 110 V, đọc công suất thực.', 'Hỏi: khi nào bóng tiêu thụ đúng 60 W?'], noi: ['It uses 60 watts only at 220 volts.', 'Bóng chỉ tiêu thụ 60 W khi hiệu điện thế là 220 V.'] },
        { bai: 13, hs: 'cong-suat-nang-luong', lab: 'pow-wui', lam: ['Giữ U và I, tăng thời gian gấp đôi.', 'Xem số nào đổi, số nào giữ nguyên.', 'Ghép thẻ: W với công suất, J với năng lượng.'], noi: ['Power stays the same, but energy increases with time.', 'Công suất giữ nguyên, còn năng lượng tăng theo thời gian.'] }
      ]
    }
  };
})();

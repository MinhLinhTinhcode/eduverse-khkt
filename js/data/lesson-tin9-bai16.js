/* ==========================================================================
   TIN HỌC 9 — CHỦ ĐỀ 5. GIẢI QUYẾT VẤN ĐỀ VỚI SỰ TRỢ GIÚP CỦA MÁY TÍNH
     'tin9-bai16'  Bài 16. Thực hành: Lập chương trình máy tính (SGK trang 83–86)
   Đối chiếu SGK Kết nối tri thức ngày 23/12/2026, bản 2.4: theo đúng mục tiêu, trình tự và thuật ngữ của sách.
   Ví dụ, số liệu, hình vẽ do dự án tự soạn, KHÔNG chép SGK. Chờ giáo viên Tin học duyệt.
   number trong pages chỉ là số thứ tự của app, không phải số trang SGK (xem js/data/sgk-links.js).
   ========================================================================== */
(function () {
  'use strict';
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  D.lessons = D.lessons || {};
  D.glossary = D.glossary || {};
  const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });
  const P = (vi, en, x) => Object.assign({ t: 'p', vi, en }, x || {});
  const Q = (id, vi, en, opts, answer, whyVi, whyEn) => ({ id, vi, en, options: opts.map((o) => ({ vi: o[0], en: o[1] })), answer, whyVi, whyEn });

  Object.assign(D.glossary, {
    program: g('program', '/ˈprəʊ.ɡræm/', 'n', 'chương trình máy tính',
      'Dãy lệnh viết bằng ngôn ngữ lập trình để máy tính thực hiện một công việc.',
      'The program asks for the number of pages.', 'Chương trình hỏi số trang.'),
    'programming-language': g('programming language', '/ˈprəʊ.ɡræm.ɪŋ ˈlæŋ.ɡwɪdʒ/', 'n', 'ngôn ngữ lập trình',
      'Ngôn ngữ có quy tắc riêng dùng để viết chương trình.',
      'Scratch is a block-based programming language.', 'Scratch là ngôn ngữ lập trình dùng khối lệnh.'),
    'source-code': g('source code', '/sɔːs kəʊd/', 'n', 'mã nguồn',
      'Văn bản các câu lệnh do người lập trình viết, trước khi máy tính chạy.',
      'Save the source code in a file with the .py ending.', 'Lưu mã nguồn vào tệp có đuôi .py.'),
    syntax: g('syntax', '/ˈsɪn.tæks/', 'n', 'cú pháp',
      'Quy tắc viết đúng câu lệnh trong một ngôn ngữ lập trình.',
      'A missing colon is a syntax mistake.', 'Thiếu dấu hai chấm là lỗi cú pháp.'),
    debug: g('debug', '/ˌdiːˈbʌɡ/', 'v', 'gỡ lỗi',
      'Tìm và sửa lỗi trong chương trình.',
      'Debug the program with a small test case.', 'Hãy gỡ lỗi chương trình bằng một ca kiểm thử nhỏ.'),
    run: g('run', '/rʌn/', 'v', 'chạy (chương trình)',
      'Ra lệnh cho máy tính thực hiện các câu lệnh của chương trình.',
      'Run the program and type 120.', 'Chạy chương trình và gõ 120.'),
    integer: g('integer', '/ˈɪn.tɪ.dʒər/', 'n', 'số nguyên',
      'Số không có phần thập phân, như −3, 0, 25.',
      'The number of pages must be an integer.', 'Số trang phải là số nguyên.'),
    string: g('string', '/strɪŋ/', 'n', 'chuỗi kí tự',
      'Dãy kí tự đặt trong dấu nháy, như "Xin chào".',
      'The string "Hello" has five characters.', 'Chuỗi "Hello" có năm kí tự.'),
    indentation: g('indentation', '/ˌɪn.denˈteɪ.ʃən/', 'n', 'thụt lề',
      'Khoảng trống đầu dòng cho biết lệnh nào thuộc khối if hoặc vòng lặp.',
      'Python uses indentation to group lines.', 'Python dùng thụt lề để gom các dòng lệnh.'),
    comment: g('comment', '/ˈkɒm.ent/', 'n', 'chú thích',
      'Dòng ghi chú cho người đọc, máy tính bỏ qua; trong Python bắt đầu bằng dấu #.',
      'A comment explains what the line does.', 'Chú thích giải thích dòng lệnh làm gì.'),
    'error-message': g('error message', '/ˈer.ər ˈmes.ɪdʒ/', 'n', 'thông báo lỗi',
      'Dòng chữ máy tính hiện ra khi chương trình có lỗi, thường cho biết dòng gây lỗi.',
      'Read the error message to find the line with the mistake.', 'Hãy đọc thông báo lỗi để tìm dòng bị sai.')
  });

  D.lessons['tin9-bai16'] = {
    gradeId: 9, number: '16', book: 'Tin học 9',
    title: { vi: 'Thực hành: Lập chương trình máy tính', en: 'Practice: Writing a computer program' },
    topic: { number: '5', vi: 'Giải quyết vấn đề với sự trợ giúp của máy tính', en: 'Solving problems with the help of computers' },
    spreadLabels: ['Nhiệm vụ 1: chương trình tính tiền in', 'Nhiệm vụ 2: chương trình quỹ lớp'],
    pages: [
      { number: 64, blocks: [
        { t: 'banner' },
        { t: 'goals', lead: { vi: 'Sau bài học này em sẽ:', en: 'After this lesson you will:' }, items: [
          { vi: 'Dùng được cấu trúc tuần tự, rẽ nhánh và lặp khi mô tả thuật toán.', en: 'Use sequence, branches and loops to describe an algorithm.' },
          { vi: 'Giải thích được chương trình là thuật toán viết bằng ngôn ngữ mà máy tính hiểu và chạy được.', en: 'Explain that a {program|program} is an algorithm in a language the computer can {run|run}.' }
        ] },
        P('Bài này dùng **Scratch**, giống SGK. Em mở Scratch trên máy, nhìn sơ đồ ở Bài 15 rồi ghép khối lệnh theo từng nhiệm vụ.',
          'This lesson uses **Scratch**, like your textbook. Open Scratch, look at the flowchart in Lesson 15 and join the blocks for each task.', { badge: 'fire' }),
        { t: 'h2', n: '1', vi: 'Nhiệm vụ 1. Tính tiền in tài liệu', en: 'Task 1. The printing price' },
        P('**Yêu cầu.** Nhập số trang (từ 1 đến 200), cho biết số tiền. 50 trang đầu giá 500 đồng một trang, từ trang thứ 51 giá 400 đồng một trang.',
          '**Task.** Input the number of pages (1 to 200) and show the price. The first 50 pages cost 500 dong each; from page 51 on, 400 dong each.'),
        { t: 'steps', items: [
          { label: { vi: 'Bước 1', en: 'Step 1' }, vi: 'Tạo hai biến: so_trang (đầu vào) và so_tien (đầu ra).', en: 'Make two variables: so_trang (input) and so_tien (output).' },
          { label: { vi: 'Bước 2', en: 'Step 2' }, vi: 'Tìm khối lệnh ứng với từng hình trong sơ đồ khối Hình 15.2.', en: 'Find the block for each shape in the flowchart, Figure 15.2.' },
          { label: { vi: 'Bước 3', en: 'Step 3' }, vi: 'Ghép các khối đúng thứ tự như Chương trình 16.1.', en: 'Join the blocks in order, as in Program 16.1.' }
        ] },
        { t: 'h3', vi: 'Hai kiểu lặp', en: 'Two kinds of loop' },
        P('Sơ đồ Hình 15.2 nhập số trang rồi mới kiểm tra: đó là lặp với điều kiện **sau**. Khối “lặp lại cho đến khi” của Scratch kiểm tra ngay từ đầu: đó là lặp với điều kiện **trước**. Vì vậy ta hỏi một lần ở ngoài vòng lặp, rồi hỏi lại ở bên trong nếu số trang chưa hợp lệ.',
          'Figure 15.2 inputs the pages first and then checks: the condition comes **after**. The Scratch block “repeat until” checks first: the condition comes **before**. So we ask once outside the loop, and ask again inside it if the number is not valid.')
      ] },

      { number: 65, blocks: [
        { t: 'scratch', rows: [
          ['su-kien', 0, 'khi bấm vào cờ xanh', 'when green flag clicked'],
          ['cam-bien', 0, 'hỏi [Em in bao nhiêu trang?] và đợi', 'ask [How many pages?] and wait'],
          ['dieu-khien', 0, 'lặp lại cho đến khi <không phải <<trả lời < 1> hoặc <trả lời > 200>>>', 'repeat until <not <<answer < 1> or <answer > 200>>>'],
          ['cam-bien', 1, 'hỏi [Nhập lại, từ 1 đến 200] và đợi', 'ask [Type again, 1 to 200] and wait'],
          ['bien', 0, 'đặt so_trang thành (trả lời)', 'set so_trang to (answer)'],
          ['dieu-khien', 0, 'nếu <so_trang > 50> thì', 'if <so_trang > 50> then'],
          ['bien', 1, 'đặt so_tien thành (50 * 500 + (so_trang - 50) * 400)', 'set so_tien to (50 * 500 + (so_trang - 50) * 400)'],
          ['dieu-khien', 0, 'nếu không thì', 'else'],
          ['bien', 1, 'đặt so_tien thành (so_trang * 500)', 'set so_tien to (so_trang * 500)'],
          ['hien-thi', 0, 'nói (kết hợp [Số tiền: ] và so_tien) trong 5 giây', 'say (join [Price: ] and so_tien) for 5 seconds']
        ], cap: { vi: 'Chương trình 16.1. Tính tiền in', en: 'Program 16.1. The printing price' } },
        { t: 'h3', vi: 'Gỡ lỗi bằng dữ liệu kiểm thử', en: 'Debugging with test data' },
        P('Chạy chương trình với từng dòng trong Bảng 16.1 rồi so với kết quả mong đợi. Khác nhau nghĩa là chương trình có lỗi, cần tìm và sửa.',
          'Run the program with each row of Table 16.1 and compare. If the result is different, there is a mistake to find and fix ({debug|debug}).'),
        { t: 'table', head: true, rows: [
          [{ vi: 'so_trang', en: 'so_trang' }, { vi: 'Kết quả mong đợi', en: 'Expected result' }, { vi: 'Thử điều gì?', en: 'What does it test?' }],
          ['30', '15000', { vi: 'Dưới 50 trang', en: 'Below 50 pages' }],
          ['50', '25000', { vi: 'Vừa đủ 50 trang', en: 'Exactly 50 pages' }],
          ['51', '25400', { vi: 'Vừa vượt 50 trang', en: 'Just over 50 pages' }],
          ['200', '85000', { vi: 'Số trang lớn nhất', en: 'The largest number' }],
          ['0', { vi: 'Hỏi lại', en: 'Asks again' }, { vi: 'Số trang quá nhỏ', en: 'Too few pages' }],
          ['250', { vi: 'Hỏi lại', en: 'Asks again' }, { vi: 'Số trang quá lớn', en: 'Too many pages' }]
        ] },
        P('Bảng 16.1. Dữ liệu kiểm thử bài toán tính tiền in (đơn vị: đồng)', 'Table 16.1. Test data for the printing price (in dong)')
      ] },

      { number: 66, blocks: [
        { t: 'h2', n: '2', vi: 'Nhiệm vụ 2. Quỹ lớp', en: 'Task 2. The class fund' },
        P('**Yêu cầu.** Nhập lần lượt số tiền góp (nghìn đồng), nhập 0 để dừng. Cho biết tổng số tiền; nếu chưa có ai góp thì báo cho biết.',
          '**Task.** Type the money given each time (in thousand dong), and 0 to stop. Show the total; if nobody gave money, say so.'),
        P('Cần ba biến: x (đầu vào), tong và dem (đầu ra).', 'We need three variables: x (input), tong and dem (output).'),
        { t: 'scratch', rows: [
          ['su-kien', 0, 'khi bấm vào cờ xanh', 'when green flag clicked'],
          ['bien', 0, 'đặt tong thành (0)', 'set tong to (0)'],
          ['bien', 0, 'đặt dem thành (0)', 'set dem to (0)'],
          ['cam-bien', 0, 'hỏi [Số tiền góp? Nhập 0 để dừng] và đợi', 'ask [How much? Type 0 to stop] and wait'],
          ['bien', 0, 'đặt x thành (trả lời)', 'set x to (answer)'],
          ['dieu-khien', 0, 'lặp lại cho đến khi <x = 0>', 'repeat until <x = 0>'],
          ['bien', 1, 'đặt tong thành (tong + x)', 'set tong to (tong + x)'],
          ['bien', 1, 'đặt dem thành (dem + 1)', 'set dem to (dem + 1)'],
          ['cam-bien', 1, 'hỏi [Số tiền tiếp theo? Nhập 0 để dừng] và đợi', 'ask [Next amount? Type 0 to stop] and wait'],
          ['bien', 1, 'đặt x thành (trả lời)', 'set x to (answer)'],
          ['dieu-khien', 0, 'nếu <dem = 0> thì', 'if <dem = 0> then'],
          ['hien-thi', 1, 'nói [Chưa có ai góp] trong 5 giây', 'say [No money yet] for 5 seconds'],
          ['dieu-khien', 0, 'nếu không thì', 'else'],
          ['hien-thi', 1, 'nói (kết hợp [Tổng quỹ: ] và tong) trong 5 giây', 'say (join [Total: ] and tong) for 5 seconds']
        ], cap: { vi: 'Chương trình 16.2. Quỹ lớp', en: 'Program 16.2. The class fund' } },
        { t: 'table', head: true, rows: [
          [{ vi: 'Nhập', en: 'Type' }, { vi: 'Kết quả mong đợi', en: 'Expected result' }],
          ['20, 50, 10, 0', '80'], ['100, 0', '100'], ['0', { vi: 'Chưa có ai góp', en: 'No money yet' }], ['-20, 0', { vi: 'Dữ liệu chưa hợp lí, cần sửa chương trình', en: 'Bad data: the program must be improved' }]
        ] },
        { t: 'h3', vi: 'Bảng 16.2. Lỗi hay gặp khi ghép khối', en: 'Table 16.2. Common mistakes' },
        { t: 'table', head: true, rows: [
          [{ vi: 'Em thấy', en: 'You see' }, { vi: 'Có thể do', en: 'Possible reason' }],
          [{ vi: 'Chương trình cộng mãi, không dừng', en: 'The program adds forever' }, { vi: 'Quên hỏi lại x ở trong vòng lặp', en: 'x is not asked again inside the loop' }],
          [{ vi: 'Tổng chỉ bằng số cuối cùng', en: 'The total is only the last number' }, { vi: 'Đặt tong về 0 ở trong vòng lặp', en: 'tong is set to 0 inside the loop' }],
          [{ vi: 'Phép tính với số thập phân bị sai', en: 'Decimal numbers go wrong' }, { vi: 'Gõ dấu phẩy, ví dụ 0,5. Scratch dùng dấu chấm: 0.5', en: 'A comma was typed, as in 0,5. Scratch uses a point: 0.5' }]
        ] }
      ] },

      { number: 67, blocks: [
        { t: 'head', kind: 'practice', vi: 'Thực hành và luyện tập', en: 'Hands-on and practice' },
        { t: 'ex', kind: 'hands', no: 1, body: [P('Làm trên máy tính:', 'On the computer:'), { t: 'olist', style: 'num', items: [
          { vi: 'Ghép Chương trình 16.1, chạy thử đủ các dòng của Bảng 16.1.', en: 'Build Program 16.1 and try every row of Table 16.1.' },
          { vi: 'Ghép Chương trình 16.2, chạy thử với bốn bộ dữ liệu.', en: 'Build Program 16.2 and try the four sets of data.' },
          { vi: 'Ghi lại lỗi em gặp và cách em sửa.', en: 'Write down each mistake and how you fixed it.' }
        ] }] },
        { t: 'ex', kind: 'practice', no: 1, body: [P('Ở Chương trình 16.1, bạn Lan nhập 12.5 trang và máy vẫn tính tiền. Số trang như vậy có hợp lí không? Sửa chương trình thế nào?', 'In Program 16.1, Lan types 12.5 pages and still gets a price. Is that number reasonable? How can we fix the program?')],
          solution: [P('Không hợp lí, vì số trang phải là số nguyên. Có thể thêm điều kiện hỏi lại khi trả lời khác với giá trị làm tròn của nó.', 'It is not, because the number of pages must be an integer. We can ask again when the answer is different from its rounded value.')] },
        { t: 'ex', kind: 'practice', no: 2, body: [P('Sửa Chương trình 16.2 để số âm không được cộng vào quỹ.', 'Change Program 16.2 so that negative numbers are not added.')],
          solution: [P('Trong vòng lặp, chỉ cộng tong và dem khi x > 0: đặt hai khối đó vào khối “nếu <x > 0> thì”.', 'Inside the loop, change tong and dem only when x > 0: put both blocks inside “if <x > 0> then”.')] },
        { t: 'ex', kind: 'apply', no: 1, body: [P('Viết chương trình Scratch nhập số nguyên dương n rồi nói n là số chẵn hay số lẻ.', 'Write a Scratch program that takes a positive integer n and says whether it is even or odd.')] },
        { t: 'quiz', title: { vi: 'Tự kiểm tra', en: 'Self-check' }, items: [
          Q('q1', 'Chương trình máy tính là:', 'A computer program is:', [['Thuật toán viết bằng ngôn ngữ máy tính hiểu được', 'An algorithm in a language the computer understands'], ['Một loại bàn phím', 'A kind of keyboard'], ['Một tệp ảnh', 'An image file'], ['Một sơ đồ vẽ tay', 'A drawing on paper']], 0, 'Máy tính hiểu và thực hiện được các lệnh đó.', 'The computer understands and follows its commands.'),
          Q('q2', 'Khối “nếu … thì … nếu không thì …” thuộc cấu trúc:', 'The block “if … then … else …” is a:', [['Tuần tự', 'Sequence'], ['Rẽ nhánh', 'Branch'], ['Lặp', 'Loop'], ['Biến', 'Variable']], 1, 'Máy chọn một trong hai hướng.', 'The computer chooses one of two paths.'),
          Q('q3', 'Với so_trang = 51, Chương trình 16.1 nói số tiền là:', 'With so_trang = 51, Program 16.1 says:', [['25500', '25500'], ['25400', '25400'], ['20400', '20400'], ['25000', '25000']], 1, '50 × 500 + 1 × 400 = 25 400.', '50 × 500 + 1 × 400 = 25 400.'),
          Q('q4', 'Nhập 250 vào Chương trình 16.1 thì máy:', 'We type 250 in Program 16.1. The computer:', [['Báo 105000', 'Says 105000'], ['Dừng hẳn', 'Stops'], ['Hỏi lại số trang', 'Asks for the pages again'], ['Báo 0', 'Says 0']], 2, '250 lớn hơn 200 nên vòng lặp hỏi lại.', '250 is over 200, so the loop asks again.'),
          Q('q5', 'Khối “lặp lại cho đến khi” kiểm tra điều kiện:', 'The block “repeat until” checks its condition:', [['Trước mỗi lần lặp', 'Before each round'], ['Sau khi chương trình kết thúc', 'After the program ends'], ['Không bao giờ', 'Never'], ['Chỉ khi có lỗi', 'Only when there is a mistake']], 0, 'Đó là lặp với điều kiện trước.', 'The condition comes before the loop body.'),
          Q('q6', 'Nhập 5, 15, 30, 0 vào Chương trình 16.2, tổng quỹ là:', 'We type 5, 15, 30, 0 in Program 16.2. The total is:', [['30', '30'], ['20', '20'], ['50', '50'], ['0', '0']], 2, '5 + 15 + 30 = 50.', '5 + 15 + 30 = 50.'),
          Q('q7', 'Gỡ lỗi nghĩa là:', 'Debugging means:', [['Xoá chương trình', 'Deleting the program'], ['Tìm và sửa chỗ sai trong chương trình', 'Finding and fixing mistakes in the program'], ['Tắt máy', 'Turning off the computer'], ['Đổi tên biến', 'Renaming a variable']], 1, 'Ta chạy thử với dữ liệu kiểm thử để tìm lỗi.', 'We run the program with test data to find mistakes.'),
          Q('q8', 'Vì sao cần thử cả 0 trang và 250 trang?', 'Why do we also test 0 pages and 250 pages?', [['Để xem chương trình xử lí dữ liệu không hợp lệ thế nào', 'To see how the program handles bad data'], ['Vì khách hay in 0 trang', 'Because customers often print 0 pages'], ['Để chương trình chạy nhanh hơn', 'To make the program faster'], ['Không có lí do', 'For no reason']], 0, 'Người dùng có thể gõ nhầm, chương trình cần hỏi lại.', 'People can mistype, so the program should ask again.')
        ] },
        { t: 'summary', title: { vi: 'Tóm tắt bài học', en: 'Lesson summary' }, items: [
          { vi: 'Chương trình là thuật toán viết bằng ngôn ngữ lập trình, ghép từ ba cấu trúc: tuần tự, rẽ nhánh, lặp.', en: 'A program is an algorithm in a programming language, built from sequence, branches and loops.' },
          { vi: 'Chạy thử với nhiều bộ dữ liệu, cả hợp lệ và không hợp lệ, để tìm và sửa lỗi.', en: 'Test with different data, good and bad, to find and fix mistakes.' }
        ] },
        { t: 'vocab', title: { vi: 'Từ vựng trong bài', en: 'Words from this lesson' }, hint: 'Bấm vào từ để xem ví dụ, bấm loa để nghe.',
          keys: ['program', 'programming-language', 'run', 'debug', 'test-case', 'program-variable', 'branch', 'loop', 'integer'] }
      ] }
    ]
  };
})();

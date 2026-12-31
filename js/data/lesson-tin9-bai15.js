/* ==========================================================================
   TIN HỌC 9 — CHỦ ĐỀ 5. GIẢI QUYẾT VẤN ĐỀ VỚI SỰ TRỢ GIÚP CỦA MÁY TÍNH
     'tin9-bai15'  Bài 15. Bài toán tin học (SGK trang 79–82)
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
    'computing-problem': g('computing problem', '/kəmˈpjuː.tɪŋ ˈprɒb.ləm/', 'n', 'bài toán tin học',
      'Bài toán có đầu vào, đầu ra rõ ràng và có thể giải bằng các bước máy tính thực hiện được.',
      'Finding the largest number is a computing problem.', 'Tìm số lớn nhất là một bài toán tin học.'),
    pseudocode: g('pseudocode', '/ˈsjuː.dəʊ.kəʊd/', 'n', 'mã giả',
      'Cách viết thuật toán bằng lời gần giống ngôn ngữ lập trình nhưng không cần đúng cú pháp.',
      'Pseudocode is easy to read and easy to change.', 'Mã giả dễ đọc và dễ sửa.'),
    'program-variable': g('variable', '/ˈveə.ri.ə.bəl/', 'n', 'biến',
      'Vùng nhớ có tên dùng để lưu một giá trị có thể thay đổi trong lúc chạy.',
      'The variable max stores the largest number so far.', 'Biến max lưu số lớn nhất tìm được cho tới lúc này.'),
    sequence: g('sequence', '/ˈsiː.kwəns/', 'n', 'cấu trúc tuần tự',
      'Các bước được thực hiện lần lượt từ trên xuống dưới.',
      'In a sequence the steps run one after another.', 'Trong cấu trúc tuần tự, các bước chạy lần lượt.'),
    branch: g('branch', '/brɑːntʃ/', 'n', 'cấu trúc rẽ nhánh',
      'Chọn thực hiện bước này hoặc bước kia tuỳ điều kiện đúng hay sai.',
      'A branch uses IF … THEN … ELSE.', 'Cấu trúc rẽ nhánh dùng NẾU … THÌ … NẾU KHÔNG.'),
    loop: g('loop', '/luːp/', 'n', 'cấu trúc lặp',
      'Lặp lại một nhóm bước nhiều lần cho đến khi đạt điều kiện dừng.',
      'A loop repeats the steps for each number.', 'Cấu trúc lặp lặp lại các bước cho từng số.'),
    'trace-table': g('trace table', '/treɪs ˈteɪ.bəl/', 'n', 'bảng theo dõi giá trị',
      'Bảng ghi giá trị các biến sau mỗi bước để kiểm tra thuật toán bằng tay.',
      'A trace table shows how max changes.', 'Bảng theo dõi giá trị cho thấy max thay đổi thế nào.'),
    efficient: g('efficient', '/ɪˈfɪʃ.ənt/', 'adj', 'hiệu quả (ít bước, ít tài nguyên)',
      'Giải được bài toán với ít bước hoặc ít bộ nhớ hơn các cách khác.',
      'This algorithm is more efficient than checking every pair.', 'Thuật toán này hiệu quả hơn việc kiểm tra mọi cặp.')
  });

  D.lessons['tin9-bai15'] = {
    gradeId: 9, number: '15', book: 'Tin học 9',
    title: { vi: 'Bài toán tin học', en: 'Computing problems' },
    topic: { number: '5', vi: 'Giải quyết vấn đề với sự trợ giúp của máy tính', en: 'Solving problems with the help of computers' },
    spreadLabels: ['Bài toán tin học: đầu vào, đầu ra', 'Bốn bước giải bài toán tin học'],
    pages: [
      { number: 60, blocks: [
        { t: 'banner' },
        { t: 'goals', lead: { vi: 'Sau bài học này em sẽ:', en: 'After this lesson you will:' }, items: [
          { vi: 'Chỉ ra được việc nào trong một công việc có thể giao cho máy tính, và cho ví dụ.', en: 'Show which part of a job we can give to a computer, with an example.' },
          { vi: 'Giải thích được bài toán tin học là gì, nêu đúng đầu vào và đầu ra.', en: 'Explain what a {computing problem|computing-problem} is, with its {input|input} and {output|output}.' },
          { vi: 'Nêu được bốn bước để máy tính giải một bài toán.', en: 'Name the four steps that let a computer solve a problem.' }
        ] },
        P('Câu lạc bộ của trường mở quầy in tài liệu. Mỗi trang giá 500 đồng; từ trang thứ 51 trở đi, mỗi trang chỉ còn 400 đồng. Việc nào ở quầy nên để người làm, việc nào nên giao cho máy tính?',
          'A school club runs a printing desk. Each page costs 500 dong; from page 51 on, each page costs only 400 dong. Which jobs should people do, and which should the computer do?', { badge: 'fire' }),
        { t: 'h2', n: '1', vi: 'Bài toán tin học', en: 'Computing problems' },
        { t: 'activity', no: 1, title: { vi: 'Chia việc cho máy tính', en: 'Sharing work with a computer' },
          vi: 'Các việc ở quầy in: (1) chào khách; (2) hỏi số trang; (3) tính tiền; (4) kiểm tra bản in có mờ không; (5) đóng ghim. Việc nào máy tính làm nhanh và chính xác nhất? Vì sao?',
          en: 'Jobs at the desk: (1) greet customers; (2) ask for the number of pages; (3) work out the price; (4) check whether the print is clear; (5) staple the pages. Which job does a computer do fastest and most accurately? Why?', items: [], style: 'plain' },
        P('Bỏ các việc cần đến người, ta còn lại việc **tính tiền**. Việc này có dữ liệu rõ ràng, quy tắc rõ ràng nên giao được cho máy tính. Đó là một **bài toán tin học**.',
          'When we leave out the jobs that need people, we still have **working out the price**. It has clear data and clear rules, so a computer can do it. It is a **computing problem**.'),
        { t: 'fig', art: 'ipo15a', no: '15.1', vi: 'Đầu vào và đầu ra của bài toán tính tiền in', en: 'Input and output of the printing-price problem', wide: true },
        { t: 'tip', items: [
          { vi: 'Bài toán tin học là nhiệm vụ có thể giao cho máy tính. Muốn giao, phải nói rõ đầu vào (cái đã cho) và đầu ra (cái cần tìm).', en: 'A computing problem is a task we can give to a computer. We must state the input (what is given) and the output (what we want).' }
        ] },
        P('Đầu vào và đầu ra không chỉ là số. Ví dụ: đọc tin nhắn thành tiếng có đầu vào là văn bản, đầu ra là âm thanh; đếm số mèo trong ảnh có đầu vào là hình ảnh, đầu ra là một số.',
          'Input and output are not only numbers. Reading a message aloud: the input is text, the output is sound. Counting cats in a photo: the input is an image, the output is a number.'),
        { t: 'ask', items: [{ vi: 'Nêu đầu vào và đầu ra của bài toán: cho biết một năm có phải năm nhuận không.', en: 'Give the input and output of this problem: is a given year a leap year?' }] }
      ] },

      { number: 61, blocks: [
        { t: 'h2', n: '2', vi: 'Giải bài toán tin học', en: 'Solving a computing problem' },
        { t: 'activity', no: 2, title: { vi: 'Giao việc tính tiền cho máy', en: 'Giving the price problem to a computer' },
          vi: 'Muốn máy tính tự tính tiền in, ta phải làm những việc gì, theo thứ tự nào?',
          en: 'What must we do, and in which order, so that the computer works out the price by itself?', items: [], style: 'plain' },
        { t: 'h3', vi: 'Bảng 15.1. Bốn bước giải bài toán tin học', en: 'Table 15.1. Four steps to solve a computing problem' },
        { t: 'table', head: true, rows: [
          [{ vi: 'Bước', en: 'Step' }, { vi: 'Việc cần làm', en: 'What to do' }, { vi: 'Bài toán tính tiền in', en: 'The printing-price problem' }],
          [{ vi: '1. Xác định bài toán', en: '1. Define the problem' }, { vi: 'Nêu đầu vào, đầu ra.', en: 'State the input and output.' }, { vi: 'Vào: so_trang (từ 1 đến 200). Ra: so_tien.', en: 'In: so_trang (pages, 1 to 200). Out: so_tien (price).' }],
          [{ vi: '2. Xây dựng thuật toán', en: '2. Build the algorithm' }, { vi: 'Chia thành bước nhỏ, xếp thứ tự.', en: 'Split into small steps, in order.' }, { vi: 'Nhập số trang, tính tiền, xuất số tiền (Hình 15.2).', en: 'Input the pages, work out the price, output it (Figure 15.2).' }],
          [{ vi: '3. Cài đặt thuật toán', en: '3. Write the program' }, { vi: 'Chuyển thuật toán thành chương trình.', en: 'Turn the algorithm into a program.' }, { vi: 'Ghép khối lệnh Scratch ở Bài 16.', en: 'Join Scratch blocks in Lesson 16.' }],
          [{ vi: '4. Gỡ lỗi và hiệu chỉnh chương trình', en: '4. Debug and improve the program' }, { vi: 'Chạy với nhiều dữ liệu khác nhau, sửa chỗ sai.', en: 'Run it with different data and fix mistakes.' }, { vi: 'Thử 30, 50, 51, 120 trang và cả 0 trang.', en: 'Try 30, 50, 51, 120 pages, and also 0 pages.' }]
        ] },
        { t: 'fig', art: 'flow15b', no: '15.2', vi: 'Thuật toán tính tiền in', en: 'Algorithm for the printing price', wide: true },
        { t: 'ex', kind: 'example', no: 1, body: [P('Theo Hình 15.2, in 30 trang và 120 trang hết bao nhiêu tiền?', 'Use Figure 15.2. How much do 30 pages and 120 pages cost?')],
          solution: [P('30 trang: 30 × 500 = 15 000 đồng. 120 trang: 50 × 500 + 70 × 400 = 25 000 + 28 000 = 53 000 đồng.', '30 pages: 30 × 500 = 15 000 dong. 120 pages: 50 × 500 + 70 × 400 = 25 000 + 28 000 = 53 000 dong.')] }
      ] },

      { number: 62, blocks: [
        { t: 'h3', vi: 'Một bài toán khác: quỹ lớp', en: 'Another problem: the class fund' },
        P('Các bạn lần lượt đọc số tiền góp (nghìn đồng), không biết trước có bao nhiêu lượt. Nhập số 0 thì dừng. Hãy cho biết tổng số tiền và số lượt góp.',
          'Students read out the money they give (in thousand dong), one by one. We do not know how many there will be. Typing 0 stops the input. Find the total and the number of gifts.'),
        { t: 'olist', style: 'num', items: [
          { vi: '**Xác định bài toán.** Đầu vào: x, số tiền mỗi lượt, nhập nhiều lần, kết thúc bằng 0. Đầu ra: tong và dem.', en: '**Define the problem.** Input: x, the money each time, typed many times, ending with 0. Output: tong (total) and dem (count).' },
          { vi: '**Xây dựng thuật toán.** Chỉ cần một biến x: nhập xong thì cộng ngay vào tong, rồi dùng x cho lượt sau.', en: '**Build the algorithm.** One {variable|program-variable} x is enough: add it to tong at once, then use x again for the next gift.' }
        ] },
        { t: 'code', lang: 'Liệt kê các bước / List of steps', text: '1. Bắt đầu\n2. tong ← 0; dem ← 0\n3. Nhập x\n4. Lặp cho đến khi x = 0\n    4.1. tong ← tong + x; dem ← dem + 1\n    4.2. Nhập x\n5. Nếu dem = 0 thì xuất "Chưa có ai góp"\n   ngược lại xuất tong, dem\n6. Kết thúc', cap: { vi: 'Thuật toán tính quỹ lớp', en: 'Algorithm for the class fund' } },
        { t: 'h3', vi: 'Bảng 15.2. Theo dõi giá trị khi nhập 20, 50, 10, 0', en: 'Table 15.2. Values when we type 20, 50, 10, 0' },
        { t: 'table', head: true, rows: [['x', 'tong', 'dem'], ['20', '20', '1'], ['50', '70', '2'], ['10', '80', '3'], [{ vi: '0 (dừng)', en: '0 (stop)' }, '80', '3']] },
        { t: 'tip', items: [
          { vi: 'Thuật toán dùng ba cấu trúc: tuần tự (làm lần lượt), rẽ nhánh (nếu … thì …), lặp (làm lại nhiều lần).', en: 'Algorithms use three structures: {sequence|sequence} (one after another), {branch|branch} (if … then …) and {loop|loop} (repeat).' }
        ] },
        { t: 'ask', items: [{ vi: 'Bốn bước giải bài toán tin học giống những bước nào ở Bài 14?', en: 'Which steps of Lesson 14 are like these four steps?' }] }
      ] },

      { number: 63, blocks: [
        { t: 'head', kind: 'practice', vi: 'Luyện tập và vận dụng', en: 'Practice and apply' },
        { t: 'ex', kind: 'practice', no: 1, body: [P('Nêu đầu vào và đầu ra: a) tính chu vi hình chữ nhật; b) tìm bạn cao nhất lớp; c) chuyển lời nói thành chữ.', 'Give the input and output: a) find the perimeter of a rectangle; b) find the tallest student; c) turn speech into text.')],
          solution: [P('a) Vào: chiều dài, chiều rộng; ra: chu vi. b) Vào: tên và chiều cao của các bạn; ra: tên bạn cao nhất. c) Vào: âm thanh; ra: văn bản.', 'a) In: length and width; out: perimeter. b) In: names and heights; out: the name of the tallest. c) In: sound; out: text.')] },
        { t: 'ex', kind: 'practice', no: 2, body: [P('Viết thuật toán cho bài toán: nhập số nguyên dương n, cho biết n chẵn hay lẻ.', 'Write an algorithm: input a positive integer n and say whether it is even or odd.')],
          solution: [{ t: 'code', lang: 'Liệt kê các bước / List of steps', text: '1. Nhập n\n2. Nếu n chia cho 2 dư 0 thì xuất "chẵn"\n   ngược lại xuất "lẻ"' }] },
        { t: 'ex', kind: 'apply', no: 1, body: [P('Chọn một công việc ở nhà hoặc ở trường. Chỉ ra phần giao được cho máy tính, nêu đầu vào, đầu ra và vẽ sơ đồ khối.', 'Choose a job at home or at school. Show the part a computer can do, give its input and output, and draw a flowchart.')] },
        { t: 'quiz', title: { vi: 'Tự kiểm tra', en: 'Self-check' }, items: [
          Q('q1', 'Bài toán tin học là:', 'A computing problem is:', [['Một nhiệm vụ có thể giao cho máy tính', 'A task we can give to a computer'], ['Một bài toán chỉ có số', 'A problem with numbers only'], ['Một máy tính bị hỏng', 'A broken computer'], ['Một trò chơi', 'A game']], 0, 'Nhiệm vụ đó được xác định bởi đầu vào và đầu ra.', 'The task is defined by its input and output.'),
          Q('q2', 'Trong bài toán tính tiền in, đầu vào là:', 'In the printing-price problem, the input is:', [['Số tiền', 'The price'], ['Số trang', 'The number of pages'], ['Tên máy in', 'The printer name'], ['Màu giấy', 'The paper colour']], 1, 'Số trang là dữ liệu đã cho; số tiền là kết quả cần tìm.', 'The pages are given; the price is what we want.'),
          Q('q3', 'Đọc tin nhắn thành tiếng có đầu ra là:', 'Reading a message aloud has this output:', [['Văn bản', 'Text'], ['Hình ảnh', 'An image'], ['Âm thanh', 'Sound'], ['Một con số', 'A number']], 2, 'Đầu ra có thể là âm thanh, không chỉ là số.', 'Output can be sound, not only numbers.'),
          Q('q4', 'Bước nào đứng ngay sau “Xác định bài toán”?', 'Which step comes right after “Define the problem”?', [['Gỡ lỗi và hiệu chỉnh', 'Debug and improve'], ['Cài đặt thuật toán', 'Write the program'], ['Xây dựng thuật toán', 'Build the algorithm'], ['In kết quả', 'Print the result']], 2, 'Biết đầu vào, đầu ra rồi mới nghĩ các bước.', 'First the input and output, then the steps.'),
          Q('q5', 'Cài đặt thuật toán nghĩa là:', 'Writing the program means:', [['Chuyển thuật toán thành chương trình', 'Turning the algorithm into a program'], ['Vẽ lại sơ đồ cho đẹp', 'Drawing a nicer flowchart'], ['Mua máy tính mới', 'Buying a new computer'], ['Xoá dữ liệu', 'Deleting data']], 0, 'Đây là lúc dùng ngôn ngữ lập trình.', 'This is when we use a programming language.'),
          Q('q6', 'In 60 trang hết bao nhiêu tiền?', 'How much do 60 pages cost?', [['30 000 đồng', '30 000 dong'], ['24 000 đồng', '24 000 dong'], ['29 000 đồng', '29 000 dong'], ['25 000 đồng', '25 000 dong']], 2, '50 × 500 + 10 × 400 = 29 000 đồng.', '50 × 500 + 10 × 400 = 29 000 dong.'),
          Q('q7', 'Với thuật toán quỹ lớp, nhập 5, 15, 0 thì tong bằng:', 'In the class-fund algorithm, we type 5, 15, 0. The total is:', [['0', '0'], ['15', '15'], ['20', '20'], ['5', '5']], 2, '5 + 15 = 20; số 0 chỉ để dừng.', '5 + 15 = 20; the 0 only stops the input.'),
          Q('q8', 'Cấu trúc nào dùng để nhập nhiều lượt cho đến khi gặp 0?', 'Which structure repeats the input until 0?', [['Tuần tự', 'Sequence'], ['Rẽ nhánh', 'Branch'], ['Lặp', 'Loop'], ['Không cần cấu trúc nào', 'No structure']], 2, 'Lặp làm lại một nhóm bước cho đến khi đủ điều kiện dừng.', 'A loop repeats steps until the stop condition is true.')
        ] },
        { t: 'summary', title: { vi: 'Tóm tắt bài học', en: 'Lesson summary' }, items: [
          { vi: 'Bài toán tin học là nhiệm vụ có thể giao cho máy tính, được xác định bởi đầu vào và đầu ra.', en: 'A computing problem is a task we can give to a computer, defined by its input and output.' },
          { vi: 'Bốn bước: xác định bài toán, xây dựng thuật toán, cài đặt thuật toán, gỡ lỗi và hiệu chỉnh chương trình.', en: 'Four steps: define the problem, build the algorithm, write the program, debug and improve it.' }
        ] },
        { t: 'vocab', title: { vi: 'Từ vựng trong bài', en: 'Words from this lesson' }, hint: 'Bấm vào từ để xem ví dụ, bấm loa để nghe.',
          keys: ['computing-problem', 'input', 'output', 'algorithm', 'flowchart', 'program-variable', 'sequence', 'branch', 'loop', 'debug'] }
      ] }
    ]
  };
})();

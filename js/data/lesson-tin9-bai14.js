/* ==========================================================================
   TIN HỌC 9 — CHỦ ĐỀ 5. GIẢI QUYẾT VẤN ĐỀ VỚI SỰ TRỢ GIÚP CỦA MÁY TÍNH
     'tin9-bai14'  Bài 14. Giải quyết vấn đề (SGK trang 76–78)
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
    'problem-solving': g('problem solving', '/ˈprɒb.ləm ˈsɒl.vɪŋ/', 'n', 'giải quyết vấn đề',
      'Quá trình đi từ tình huống ban đầu đến mục tiêu mong muốn qua các bước có kế hoạch.',
      'Problem solving works best when you follow clear steps.', 'Giải quyết vấn đề hiệu quả nhất khi em làm theo các bước rõ ràng.'),
    problem: g('problem', '/ˈprɒb.ləm/', 'n', 'vấn đề, bài toán',
      'Tình huống có mục tiêu cần đạt nhưng chưa biết ngay cách làm.',
      'The class has a problem: the library is too noisy.', 'Lớp có một vấn đề: thư viện quá ồn.'),
    goal: g('goal', '/ɡəʊl/', 'n', 'mục tiêu',
      'Kết quả mong muốn cần đạt được khi giải quyết vấn đề.',
      'The goal is to collect 500 books for the school.', 'Mục tiêu là quyên góp 500 quyển sách cho trường.'),
    constraint: g('constraint', '/kənˈstreɪnt/', 'n', 'ràng buộc, điều kiện hạn chế',
      'Giới hạn về thời gian, tiền bạc, thiết bị hoặc quy định mà lời giải phải tuân theo.',
      'The budget is a constraint on the party.', 'Ngân sách là một ràng buộc đối với buổi liên hoan.'),
    decompose: g('decompose', '/ˌdiː.kəmˈpəʊz/', 'v', 'chia nhỏ (vấn đề)',
      'Chia vấn đề lớn thành nhiều vấn đề nhỏ dễ giải quyết hơn.',
      'First decompose the project into small tasks.', 'Trước hết hãy chia dự án thành các việc nhỏ.'),
    'problem-solution': g('solution', '/səˈluː.ʃən/', 'n', 'giải pháp, lời giải',
      'Cách làm hoặc kết quả giúp đạt mục tiêu của vấn đề.',
      'Each group proposed a different solution.', 'Mỗi nhóm đề xuất một giải pháp khác nhau.'),
    option: g('option', '/ˈɒp.ʃən/', 'n', 'phương án',
      'Một trong nhiều cách có thể chọn để giải quyết vấn đề.',
      'We compared three options before choosing.', 'Chúng em so sánh ba phương án trước khi chọn.'),
    plan: g('plan', '/plæn/', 'n', 'kế hoạch',
      'Danh sách các việc cần làm, thứ tự và người thực hiện.',
      'A clear plan saves time.', 'Một kế hoạch rõ ràng tiết kiệm thời gian.'),
    evaluate: g('evaluate', '/ɪˈvæl.ju.eɪt/', 'v', 'đánh giá',
      'So sánh kết quả thực tế với mục tiêu để biết giải pháp đã tốt chưa.',
      'After the event we evaluate the result.', 'Sau sự kiện, chúng em đánh giá kết quả.'),
    'test-case': g('test case', '/test keɪs/', 'n', 'ca kiểm thử, dữ liệu thử',
      'Bộ dữ liệu mẫu cùng kết quả mong đợi dùng để thử xem lời giải có đúng không.',
      'Try a test case with small numbers first.', 'Hãy thử một ca kiểm thử với số nhỏ trước.'),
    tool: g('tool', '/tuːl/', 'n', 'công cụ',
      'Phần mềm hoặc thiết bị hỗ trợ con người làm việc, như bảng tính, phần mềm vẽ sơ đồ.',
      'A spreadsheet is a useful tool for budgets.', 'Bảng tính là công cụ hữu ích cho ngân sách.'),
    iterate: g('iterate', '/ˈɪt.ə.reɪt/', 'v', 'lặp lại và cải tiến',
      'Làm lại nhiều vòng, mỗi vòng sửa những chỗ chưa tốt của vòng trước.',
      'Good designers iterate until the result works.', 'Người thiết kế giỏi lặp lại và cải tiến cho đến khi kết quả dùng tốt.')
  });

  D.lessons['tin9-bai14'] = {
    gradeId: 9, number: '14', book: 'Tin học 9',
    title: { vi: 'Giải quyết vấn đề', en: 'Problem solving' },
    topic: { number: '5', vi: 'Giải quyết vấn đề với sự trợ giúp của máy tính', en: 'Solving problems with the help of computers' },
    spreadLabels: ['Quá trình giải quyết vấn đề', 'Mô tả giải pháp dưới dạng thuật toán'],
    pages: [
      { number: 56, blocks: [
        { t: 'banner' },
        { t: 'goals', lead: { vi: 'Sau bài học này em sẽ:', en: 'After this lesson you will:' }, items: [
          { vi: 'Nói được một vấn đề được giải quyết qua những bước nào.', en: 'Say which steps we follow in {problem solving|problem-solving}.' },
          { vi: 'Viết được giải pháp thành thuật toán, bằng cách liệt kê các bước hoặc vẽ sơ đồ khối.', en: 'Write a {solution|problem-solution} as an {algorithm|algorithm}, as a list of steps or a {flowchart|flowchart}.' }
        ] },
        P('Lớp 9A trồng một luống rau trong sân trường. Cuối tuần không ai tưới nên sáng thứ Hai rau hay bị héo. Làm thế nào để rau luôn đủ nước?',
          'Class 9A grows vegetables in the school yard. Nobody waters them at the weekend, so they wilt by Monday. How can the plants always get enough water?', { badge: 'fire' }),
        { t: 'h2', n: '1', vi: 'Giải quyết vấn đề', en: 'Problem solving' },
        { t: 'activity', no: 1, title: { vi: 'Luống rau cuối tuần', en: 'The weekend vegetable bed' },
          vi: 'Trong chuyện luống rau: điều gì đã biết, điều gì cần đạt được? Em nghĩ ra những cách nào? Chọn cách nào, vì sao?',
          en: 'In the vegetable story: what do we know, and what is the {goal|goal}? Which {options|option} can you think of? Which one do you choose, and why?', items: [], style: 'plain' },
        P('Khi gặp vấn đề, ta không làm ngay mà đi lần lượt qua **năm bước** trong Hình 14.1. Nếu kết quả chưa tốt, ta quay lại bước trước để sửa.',
          'When we meet a problem, we do not act at once. We follow the **five steps** in Figure 14.1. If the result is not good, we go back and improve it.'),
        { t: 'fig', art: 'ps14a', no: '14.1', vi: 'Năm bước giải quyết vấn đề', en: 'Five steps of problem solving', wide: true }
      ] },

      { number: 57, blocks: [
        { t: 'h3', vi: 'Bảng 14.1. Năm bước với chuyện luống rau', en: 'Table 14.1. Five steps for the vegetable bed' },
        { t: 'table', head: true, rows: [
          [{ vi: 'Bước', en: 'Step' }, { vi: 'Câu hỏi cần trả lời', en: 'Question to answer' }, { vi: 'Luống rau của lớp', en: 'The class vegetable bed' }],
          [{ vi: '1. Tìm hiểu vấn đề', en: '1. Understand the problem' }, { vi: 'Đã biết gì? Cần đạt gì?', en: 'What do we know? What do we want?' }, { vi: 'Cuối tuần không có người. Cần đất luôn đủ ẩm.', en: 'No one is there at the weekend. The soil must stay moist.' }],
          [{ vi: '2. Phân tích vấn đề', en: '2. Analyse the problem' }, { vi: 'Có những cách nào?', en: 'Which ways are possible?' }, { vi: 'Phân công trực; đặt chai nhỏ giọt; làm máy tưới có cảm biến độ ẩm.', en: 'Take turns; use drip bottles; build a watering machine with a moisture sensor.' }],
          [{ vi: '3. Lựa chọn giải pháp', en: '3. Choose a solution' }, { vi: 'Cách nào hợp nhất?', en: 'Which way fits best?' }, { vi: 'Chọn máy tưới, vì tự làm được cả khi không có người.', en: 'Choose the machine, because it works without people.' }],
          [{ vi: '4. Thực hiện giải pháp', en: '4. Carry out the solution' }, { vi: 'Làm theo các bước nào?', en: 'Which steps do we follow?' }, { vi: 'Viết các bước cho máy, lắp máy, chạy thử.', en: 'Write the steps for the machine, build it and try it.' }],
          [{ vi: '5. Đánh giá kết quả', en: '5. Evaluate the result' }, { vi: 'Đã đạt chưa? Cải tiến gì?', en: 'Is it good enough? What can be better?' }, { vi: 'Thứ Hai rau còn tươi không? Có tưới thừa khi trời mưa không?', en: 'Are the plants fresh on Monday? Is there too much water when it rains?' }]
        ] },
        { t: 'tip', items: [
          { vi: 'Năm bước: tìm hiểu, phân tích, lựa chọn, thực hiện, đánh giá.', en: 'Five steps: understand, analyse, choose, carry out, {evaluate|evaluate}.' },
          { vi: 'Đánh giá để cải tiến, không phải để chê. Giải pháp tốt thường được sửa vài lần.', en: 'We evaluate to improve. Good solutions are often changed several times ({iterate|iterate}).' }
        ] },
        { t: 'ex', kind: 'example', no: 1, body: [
          P('Bạn Bình muốn đi học đúng giờ hơn. Bạn đã thử đặt báo thức sớm 10 phút và theo dõi trong một tuần. Việc theo dõi thuộc bước nào?', 'Binh wants to arrive at school on time. He set his alarm 10 minutes earlier and kept a record for one week. Which step is keeping the record?')
        ], solution: [
          P('Đó là bước 5, đánh giá kết quả. Nếu vẫn muộn, Bình quay lại bước 2 để tìm nguyên nhân khác, ví dụ chuẩn bị sách vở quá lâu.', 'It is step 5, evaluating the result. If he is still late, he goes back to step 2 to look for another cause, such as packing his bag too slowly.')
        ] }
      ] },

      { number: 58, blocks: [
        { t: 'h2', n: '2', vi: 'Mô tả giải pháp dưới dạng thuật toán', en: 'Describing a solution as an algorithm' },
        { t: 'activity', no: 2, title: { vi: 'Dạy máy tưới cây', en: 'Teaching the watering machine' },
          vi: 'Máy chỉ biết: đo độ ẩm đất, bật bơm, tắt bơm, chờ. Em hãy viết các bước để máy tự giữ đất đủ ẩm. Đất dưới 40% độ ẩm là khô.',
          en: 'The machine can only: measure soil moisture, turn the pump on, turn it off, and wait. Write the steps that keep the soil moist. Below 40% moisture the soil is dry.', items: [], style: 'plain' },
        P('Máy chỉ làm đúng những gì ta mô tả. Vì vậy giải pháp giao cho máy phải viết thành **thuật toán**: các bước rõ ràng, đúng thứ tự. Có hai cách viết thường dùng.',
          'A machine only does what we describe. So a solution for a machine must be written as an **algorithm**: clear steps in the right order. There are two common ways.'),
        { t: 'h3', vi: 'Cách 1. Liệt kê các bước', en: 'Way 1. A list of steps' },
        { t: 'code', lang: 'Liệt kê các bước / List of steps', text: 'Lặp lại đến khi tắt máy:\n    Đo độ ẩm đất\n    Nếu độ ẩm < 40% thì\n        Bơm 1 phút rồi tắt\n    Chờ 1 giờ', cap: { vi: 'Các dòng lùi vào là việc nằm bên trong “Lặp lại” hoặc “Nếu”.', en: 'Indented lines are inside “Repeat” or “If”.' } },
        { t: 'h3', vi: 'Cách 2. Vẽ sơ đồ khối', en: 'Way 2. A flowchart' },
        { t: 'fig', art: 'flow14b', no: '14.2', vi: 'Sơ đồ khối của máy tưới cây', en: 'Flowchart of the watering machine', wide: true },
        { t: 'tip', items: [
          { vi: 'Hình bầu dục: bắt đầu, kết thúc. Hình bình hành: nhập, xuất dữ liệu. Hình chữ nhật: việc cần làm. Hình thoi: câu hỏi đúng hay sai.', en: 'Oval: start, end. Parallelogram: input, output. Rectangle: an action. Diamond: a true-or-false question.' }
        ] },
        { t: 'ask', items: [{ vi: 'Nếu trời đang mưa, máy có nên tưới không? Em thêm câu hỏi nào vào sơ đồ?', en: 'If it is raining, should the machine water the plants? Which question do you add?' }] }
      ] },

      { number: 59, blocks: [
        { t: 'head', kind: 'practice', vi: 'Luyện tập và vận dụng', en: 'Practice and apply' },
        { t: 'ex', kind: 'practice', no: 1, body: [
          P('Sắp xếp các việc sau theo năm bước giải quyết vấn đề: (a) so sánh ba cách và chọn một; (b) xem kết quả đã tốt chưa; (c) nêu điều đã biết và điều cần đạt; (d) nghĩ ra nhiều cách; (e) làm theo cách đã chọn.', 'Put these in the order of the five steps: (a) compare three ways and choose one; (b) check whether the result is good; (c) state what we know and what we want; (d) think of several ways; (e) do it the chosen way.')
        ], solution: [P('Thứ tự: (c), (d), (a), (e), (b).', 'The order is (c), (d), (a), (e), (b).')] },
        { t: 'ex', kind: 'practice', no: 2, body: [
          P('Đèn cầu thang có cảm biến: trời tối và có người đi qua thì đèn sáng 30 giây rồi tắt. Hãy viết thuật toán bằng cách liệt kê các bước.', 'A stair light has sensors: when it is dark and someone walks by, it turns on for 30 seconds, then off. Write the algorithm as a list of steps.')
        ], solution: [{ t: 'code', lang: 'Liệt kê các bước / List of steps', text: 'Lặp lại đến khi tắt máy:\n    Đo ánh sáng, dò chuyển động\n    Nếu trời tối và có người đi qua thì\n        Bật đèn 30 giây rồi tắt đèn' }] },
        { t: 'ex', kind: 'apply', no: 1, body: [
          P('Chọn một vấn đề thật ở lớp hoặc ở nhà. Viết mỗi bước một câu, từ tìm hiểu đến đánh giá. Vẽ sơ đồ khối cho giải pháp em chọn.', 'Choose a real problem at school or at home. Write one sentence for each step, from understanding to evaluating. Draw a flowchart for your solution.')
        ] },
        { t: 'quiz', title: { vi: 'Tự kiểm tra', en: 'Self-check' }, items: [
          Q('q1', 'Bước đầu tiên khi giải quyết vấn đề là:', 'The first step of problem solving is:', [['Tìm hiểu vấn đề', 'Understand the problem'], ['Thực hiện giải pháp', 'Carry out the solution'], ['Đánh giá kết quả', 'Evaluate the result'], ['Lựa chọn giải pháp', 'Choose a solution']], 0, 'Cần biết điều đã có và điều cần đạt trước khi làm.', 'We must know what we have and what we want first.'),
          Q('q2', 'Nghĩ ra nhiều cách làm khác nhau thuộc bước:', 'Thinking of several different ways belongs to:', [['Đánh giá kết quả', 'Evaluate the result'], ['Phân tích vấn đề', 'Analyse the problem'], ['Thực hiện giải pháp', 'Carry out the solution'], ['Tìm hiểu vấn đề', 'Understand the problem']], 1, 'Phân tích giúp thấy các cách làm có thể.', 'Analysis shows the possible ways.'),
          Q('q3', 'So sánh các cách và giữ lại một cách là bước:', 'Comparing the ways and keeping one is:', [['Lựa chọn giải pháp', 'Choose a solution'], ['Tìm hiểu vấn đề', 'Understand the problem'], ['Đánh giá kết quả', 'Evaluate the result'], ['Vẽ sơ đồ khối', 'Draw a flowchart']], 0, 'Ta chọn cách phù hợp nhất với điều kiện.', 'We choose the way that fits best.'),
          Q('q4', 'Kết quả chưa tốt, em nên:', 'The result is not good. You should:', [['Bỏ cuộc', 'Give up'], ['Giấu kết quả', 'Hide the result'], ['Quay lại bước trước để sửa', 'Go back to an earlier step and fix it'], ['Coi như đã xong', 'Say it is finished']], 2, 'Đánh giá là để cải tiến giải pháp.', 'We evaluate in order to improve.'),
          Q('q5', 'Hai cách mô tả thuật toán trong bài là:', 'Two ways to describe an algorithm in this lesson are:', [['Liệt kê các bước và sơ đồ khối', 'A list of steps and a flowchart'], ['Vẽ tranh và quay phim', 'Drawing and filming'], ['Biểu đồ cột và bảng tính', 'A bar chart and a spreadsheet'], ['Thư và tin nhắn', 'A letter and a message']], 0, 'Cả hai đều cho biết các bước và thứ tự.', 'Both show the steps and their order.'),
          Q('q6', 'Trong sơ đồ khối, hình thoi dùng để:', 'In a flowchart, a diamond shows:', [['Bắt đầu', 'The start'], ['Kết thúc', 'The end'], ['Nhập dữ liệu', 'Input'], ['Câu hỏi đúng hay sai', 'A true-or-false question']], 3, 'Từ hình thoi có hai hướng đi: đúng và sai.', 'Two paths leave a diamond: true and false.'),
          Q('q7', 'Máy tưới đo được độ ẩm 55%. Máy sẽ:', 'The machine measures 55% moisture. It will:', [['Bật bơm 1 phút', 'Turn the pump on for 1 minute'], ['Không bơm, chờ 1 giờ rồi đo lại', 'Not pump, wait 1 hour and measure again'], ['Tắt hẳn', 'Switch off for good'], ['Bơm đến 100%', 'Pump until 100%']], 1, '55% không nhỏ hơn 40% nên không bơm.', '55% is not below 40%, so it does not pump.'),
          Q('q8', 'Vì sao giải pháp giao cho máy phải viết thành thuật toán?', 'Why must a solution for a machine be written as an algorithm?', [['Vì máy chỉ làm đúng các bước được mô tả', 'Because a machine only follows the described steps'], ['Để viết cho dài', 'To make it longer'], ['Vì máy tự nghĩ ra bước còn thiếu', 'Because the machine invents missing steps'], ['Để trang trí', 'For decoration']], 0, 'Máy không tự đoán ý của người.', 'A machine does not guess what people mean.')
        ] },
        { t: 'summary', title: { vi: 'Tóm tắt bài học', en: 'Lesson summary' }, items: [
          { vi: 'Giải quyết vấn đề gồm năm bước: tìm hiểu vấn đề, phân tích vấn đề, lựa chọn giải pháp, thực hiện giải pháp, đánh giá kết quả.', en: 'Problem solving has five steps: understand, analyse, choose a solution, carry it out, evaluate the result.' },
          { vi: 'Giải pháp có thể mô tả thành thuật toán bằng cách liệt kê các bước hoặc vẽ sơ đồ khối.', en: 'A solution can be described as an algorithm, with a list of steps or a flowchart.' }
        ] },
        { t: 'vocab', title: { vi: 'Từ vựng trong bài', en: 'Words from this lesson' }, hint: 'Bấm vào từ để xem ví dụ, bấm loa để nghe.',
          keys: ['problem-solving', 'problem', 'goal', 'option', 'problem-solution', 'evaluate', 'iterate', 'algorithm', 'flowchart'] }
      ] }
    ]
  };
})();

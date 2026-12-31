/* ==========================================================================
   TIN HỌC 9 — CHỦ ĐỀ 4. ỨNG DỤNG TIN HỌC
     'tin9-bai7'  Bài 7. Trình bày thông tin trong trao đổi và hợp tác (tr. 27–29)
   Trang 30 là phần mở rộng. Lời văn được biên soạn lại, không chép nguyên văn.
   ========================================================================== */
(function () {
  'use strict';
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  const { p, h2, h3, goals, act, tip, ask, ul, ol, tb, sheet, fig, code, head, ex, q, quiz, sum, voc, bai } = window.SOAN;
  D.lessons = D.lessons || {};
  D.glossary = D.glossary || {};
  const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });

  Object.assign(D.glossary, {
    presentation: g('presentation', '/ˌprez.ənˈteɪ.ʃən/', 'n', 'bài trình chiếu, bài thuyết trình',
      'Tập hợp các trang chiếu dùng để trình bày thông tin trước người nghe.',
      'A presentation helps you explain your ideas to the group.', 'Bài trình chiếu giúp em giải thích ý tưởng cho cả nhóm.'),
    'mind-map': g('mind map', '/maɪnd mæp/', 'n', 'sơ đồ tư duy',
      'Sơ đồ có nhánh toả ra từ một ý chính, giúp trình bày và liên kết các ý tưởng.',
      'A mind map shows the whole picture on one page.', 'Sơ đồ tư duy cho thấy toàn cảnh trên một trang.'),
    collaboration: g('collaboration', '/kəˌlæb.əˈreɪ.ʃən/', 'n', 'sự cộng tác, hợp tác',
      'Nhiều người cùng làm việc để hoàn thành một mục tiêu chung.',
      'Online tools support collaboration in a team.', 'Công cụ trực tuyến hỗ trợ việc cộng tác trong nhóm.'),
    collaborate: g('collaborate', '/kəˈlæb.ə.reɪt/', 'v', 'cộng tác, cùng làm việc',
      'Cùng nhau thực hiện một công việc hay dự án.',
      'We collaborate on the project in real time.', 'Chúng em cùng cộng tác làm dự án theo thời gian thực.'),
    'real-time': g('real time', '/rɪəl taɪm/', 'n', 'thời gian thực',
      'Diễn ra ngay lúc đó, mọi thành viên thấy thay đổi tức thì.',
      'Edit the document together in real time.', 'Cùng chỉnh sửa tài liệu theo thời gian thực.'),
    attach: g('attach', '/əˈtætʃ/', 'v', 'đính kèm',
      'Gắn thêm tệp văn bản, ảnh, video hay trang tính vào một nội dung.',
      'You can attach a file to a node of the mind map.', 'Em có thể đính kèm tệp vào một nhánh của sơ đồ tư duy.'),
    attachment: g('attachment', '/əˈtætʃ.mənt/', 'n', 'tệp đính kèm',
      'Tệp được gắn thêm vào một nội dung khác.',
      'Each attachment explains the idea in detail.', 'Mỗi tệp đính kèm giải thích chi tiết ý tưởng.'),
    spreadsheet: g('spreadsheet', '/ˈspred.ʃiːt/', 'n', 'trang tính, bảng tính',
      'Bảng gồm hàng và cột dùng để lưu và tính toán dữ liệu.',
      'Attach a spreadsheet with the budget.', 'Đính kèm trang tính dự kiến thu chi.'),
    node: g('node', '/nəʊd/', 'n', 'nhánh, nút (của sơ đồ)',
      'Một ô chứa ý trong sơ đồ tư duy, nối với ô khác bằng đường nhánh.',
      'Add a new node to the mind map.', 'Thêm một nhánh mới vào sơ đồ tư duy.'),
    timeline: g('timeline', '/ˈtaɪm.laɪn/', 'n', 'sơ đồ dòng thời gian',
      'Sơ đồ trình bày các sự kiện theo thứ tự thời gian.',
      'A timeline suits a history topic.', 'Sơ đồ dòng thời gian phù hợp với chủ đề lịch sử.'),
    chart: g('chart', '/tʃɑːt/', 'n', 'biểu đồ',
      'Hình thể hiện số liệu một cách trực quan.',
      'Use a chart to show the numbers clearly.', 'Dùng biểu đồ để thể hiện số liệu rõ ràng.'),
    visual: g('visual tool', '/ˈvɪʒ.u.əl tuːl/', 'n', 'công cụ trực quan',
      'Hình ảnh, biểu đồ, video dùng để minh hoạ và truyền tải thông tin.',
      'Choose the visual tool that best illustrates the message.', 'Chọn công cụ trực quan minh hoạ tốt nhất thông điệp.')
  });

  D.lessons['tin9-bai7'] = bai('7', 'Trình bày thông tin trong trao đổi và hợp tác || Presenting information to share and work together', { number: '4', vi: 'Ứng dụng tin học', en: 'Applied informatics' }, ['Dự án của nhóm', 'Bốn cách chia sẻ, đính kèm tệp', 'Tự kiểm tra'], {
    27: [
      goals('Dùng được sơ đồ tư duy và bài trình chiếu để trao đổi thông tin và hợp tác. || Use {mind maps|mind-map} and {presentations|presentation} to share information and work together.', 'Biết có thể đính kèm văn bản, ảnh, video, trang tính vào sơ đồ tư duy. || Know that texts, pictures, videos and {spreadsheets|spreadsheet} can be attached to a mind map.'),
      p('Nhóm của Hà, Long và Mai làm dự án **Nước sạch quê em**: tìm hiểu nguồn nước của xã và cách giữ nước sạch. Ba bạn ở ba thôn khác nhau, mỗi bạn có một ít ảnh, số liệu và ý tưởng. Làm sao để cả nhóm cùng nhìn thấy mọi thứ? || Ha, Long and Mai have a project, **Clean Water in Our Village**. They live far apart, and each has some photos, numbers and ideas. How can the whole group see everything?', 'fire'),
      h2(1, 'Trình bày thông tin khi trao đổi và hợp tác || Presenting information when working together'),
      act(1, 'Dùng công cụ nào? || Which tool?', 'Nhóm Hà cần làm hai việc: (1) gom ý tưởng lúc mới bắt đầu; (2) kể kết quả cho cả lớp nghe. Việc nào hợp với sơ đồ tư duy, việc nào hợp với bài trình chiếu? Vì sao? || Ha’s group must (1) collect ideas at the start and (2) tell the class the results. Which job suits a mind map and which suits a presentation? Why?'),
      p('**Sơ đồ tư duy** cho thấy mọi ý và mối liên hệ trên một trang, hợp để gom ý và chia việc. **Bài trình chiếu** dẫn người xem đi từng bước, hợp để kể lại kết quả. || A **mind map** shows all ideas and links on one page: good for collecting ideas and sharing jobs. A **presentation** leads people step by step: good for telling results.', 'book')
    ],
    28: [
      h3('Bốn cách dùng trong nhóm || Four ways to use them in a group'),
      tb(['Cách || Way', 'Khi nào dùng? || When?', 'Ví dụ || Example'], ['Trình bày trực tiếp || Present in person', 'Mọi người có mặt || Everyone is there', 'Long nói trước lớp và trả lời câu hỏi || Long talks to the class and answers questions'], ['Chia sẻ để xem || Share to view', 'Người xem không có mặt || Viewers are not there', 'Gửi cho thầy cô xem trước || Send it to the teacher first'], ['Chia sẻ để sửa, mỗi người một lúc || Share to edit, at different times', 'Mỗi bạn rảnh một giờ khác nhau || Members are free at different times', 'Mai thêm ảnh vào buổi tối || Mai adds photos in the evening'], ['Cùng sửa một lúc || Edit together in {real time|real-time}', 'Cần bàn và sửa ngay || You need to discuss and change now', 'Cả nhóm vừa gọi thoại vừa sửa || The group edits during a call']),
      h3('Hình ảnh, biểu đồ, video: dùng sao cho hợp lí? || Pictures, charts and videos: use them well'),
      ul('**Chọn đúng loại.** So sánh số liệu thì dùng biểu đồ; kể theo thời gian thì dùng dòng thời gian; cho xem cách làm thì dùng video ngắn. || **Choose the right type.** To compare numbers, use a {chart|chart}; for events in time, a {timeline|timeline}; to show how, a short video.', '**Làm cho rõ.** Chữ đủ to, ảnh nét, màu chữ khác hẳn màu nền. Người ngồi cuối lớp vẫn đọc được. || **Make it clear.** Large text, sharp pictures, strong colours. People at the back can read it.', '**Ít mà đủ.** Mỗi trang một ý chính. || **Keep it short.** One main idea on each page.'),
      tip('Bốn cách: trình bày trực tiếp; chia sẻ để xem; chia sẻ để sửa; cùng sửa theo thời gian thực. || Four ways: present in person; share to view; share to edit; edit together in real time.'),
      ask('Nhóm em ở xa nhau và cần chốt nội dung ngay tối nay. Em chọn cách nào? || Your group lives far apart and must finish tonight. Which way do you choose?')
    ],
    29: [
      h2(2, 'Đính kèm tệp vào sơ đồ tư duy || Attaching files to a mind map'),
      p('Sơ đồ tư duy chỉ nên ghi vài chữ ở mỗi nhánh. Phần chi tiết để trong **tệp đính kèm**: người xem bấm vào biểu tượng để mở. || Write only a few words on each {branch|node}. Put details in an {attachment|attachment}: viewers click the icon to open it.'),
      fig('mind7', '7.1', 'Sơ đồ tư duy của nhóm Hà; bốn nhánh có tệp hoặc liên kết đi kèm || The group’s mind map; four branches have a file or a link'),
      tb(['Nhánh || Branch', 'Đính kèm || Attached', 'Để làm gì? || Why?'], ['Nguồn nước || Water sources', 'Ảnh giếng, ảnh sông || Photos of the well and river', 'Thấy tận mắt || To see it'], ['Số liệu || Data', 'Trang tính đo độ đục || Spreadsheet of water tests', 'Kiểm tra lại được con số || To check the numbers'], ['Cách lọc nước || Filtering', 'Liên kết đến video || Link to a video', 'Xem từng bước làm || To see each step'], ['Phỏng vấn || Interview', 'Tệp văn bản || Text file', 'Đọc đủ câu trả lời || To read the full answers']),
      tip('Sơ đồ ngắn gọn, tệp đính kèm chứa chi tiết: vừa dễ nhìn, vừa đủ thông tin. || A short map with details in the attached files is easy to see and complete.'),
      head('practice', 'Luyện tập || Practice'),
      ex('practice', 1, 'Long muốn cho xem lượng nước mỗi nhà dùng trong một tháng của 5 gia đình. Long nên dùng biểu đồ, video hay đoạn văn? Nên đính kèm thêm gì? || Long wants to show how much water five families use in a month. Should he use a chart, a video or a paragraph? What should he attach?', 'Dùng biểu đồ cột vì cần so sánh các con số. Đính kèm trang tính có số liệu gốc. || A column chart, because he compares numbers. He should attach the spreadsheet with the original data.'),
      ex('apply', 1, 'Chọn một dự án của nhóm em. Vẽ sơ đồ tư duy ít nhất bốn nhánh trên giấy. Ghi ở mỗi nhánh loại tệp sẽ đính kèm và cách chia sẻ. || Choose a project for your group. Draw a mind map with at least four branches on paper. For each branch, write the file to attach and how to share it.')
    ],
    30: [
      quiz(q('q1', 'Cả nhóm cần cùng sửa một sơ đồ ngay bây giờ, mỗi bạn ở một nhà. Cách phù hợp là: || The group must edit one map now, from different homes. The best way is:', ['Cùng sửa theo thời gian thực || Edit together in real time', 'In ra giấy || Print it', 'Gửi ảnh chụp màn hình || Send a screenshot', 'Chờ đến lớp || Wait until class'], 0, 'Mọi người thấy thay đổi của nhau ngay lập tức. || Everyone sees each other’s changes at once.'),
        q('q2', 'Kể các sự kiện theo năm, nên dùng: || To tell events by year, use:', ['Dòng thời gian || A timeline', 'Biểu đồ tròn || A pie chart', 'Bài hát || A song', 'Trang trống || A blank page'], 0, 'Dòng thời gian cho thấy việc nào trước, việc nào sau. || A timeline shows what came first and next.'),
        q('q3', 'Vì sao nên đính kèm tệp thay vì viết hết lên sơ đồ? || Why attach files instead of writing everything on the map?', ['Để sơ đồ gọn mà vẫn đủ chi tiết || The map stays short but complete', 'Để người xem không đọc được || So viewers cannot read it', 'Vì sơ đồ không có chữ || Because maps have no text', 'Để tệp nặng hơn || To make the file bigger'], 0, 'Ai cần chi tiết thì mở tệp ra xem. || People who need details can open the file.')),
      sum('Sơ đồ tư duy hợp để gom ý; bài trình chiếu hợp để kể kết quả. || Mind maps collect ideas; presentations tell results.', 'Có bốn cách dùng chung trong nhóm, chọn theo tình huống. || There are four ways to share; choose for the situation.', 'Có thể đính kèm văn bản, ảnh, video, trang tính vào sơ đồ. || You can attach texts, pictures, videos and spreadsheets to a map.'),
      voc('presentation mind-map collaboration collaborate real-time attach attachment spreadsheet node timeline chart visual')
    ]
  });
})();

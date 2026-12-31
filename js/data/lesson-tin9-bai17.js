/* ==========================================================================
   TIN HỌC 9 — CHỦ ĐỀ 6. HƯỚNG NGHIỆP VỚI TIN HỌC
     'tin9-bai17'  Bài 17. Tin học và thế giới nghề nghiệp (SGK trang 87–90)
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
    career: g('career', '/kəˈrɪər/', 'n', 'nghề nghiệp, sự nghiệp',
      'Công việc lâu dài của một người, gắn với kiến thức và kĩ năng.',
      'She wants a career in software.', 'Bạn ấy muốn theo nghề phần mềm.'),
    'it-industry': g('IT industry', '/ˌaɪˈtiː ˈɪn.də.stri/', 'n', 'ngành công nghệ thông tin',
      'Lĩnh vực tạo ra và vận hành phần cứng, phần mềm, mạng và dịch vụ số.',
      'The IT industry needs many kinds of workers.', 'Ngành công nghệ thông tin cần nhiều loại người lao động.'),
    'software-developer': g('software developer', '/ˈsɒft.weər dɪˈvel.ə.pər/', 'n', 'lập trình viên, người phát triển phần mềm',
      'Người thiết kế, viết và kiểm thử phần mềm.',
      'A software developer writes and tests programs.', 'Lập trình viên viết và kiểm thử chương trình.'),
    'network-engineer': g('network engineer', '/ˈnet.wɜːk ˌen.dʒɪˈnɪər/', 'n', 'kĩ sư mạng',
      'Người thiết kế, lắp đặt và bảo trì hệ thống mạng máy tính.',
      'A network engineer keeps the school network running.', 'Kĩ sư mạng giữ cho mạng trường hoạt động.'),
    'data-analyst': g('data analyst', '/ˈdeɪ.tə ˈæn.ə.lɪst/', 'n', 'chuyên viên phân tích dữ liệu',
      'Người thu thập, làm sạch và đọc dữ liệu để rút ra kết luận.',
      'A data analyst finds patterns in numbers.', 'Chuyên viên phân tích dữ liệu tìm quy luật trong các con số.'),
    'security-specialist': g('security specialist', '/sɪˈkjʊə.rɪ.ti ˈspeʃ.ə.lɪst/', 'n', 'chuyên gia an toàn thông tin',
      'Người bảo vệ hệ thống và dữ liệu khỏi truy cập và tấn công trái phép.',
      'A security specialist protects user accounts.', 'Chuyên gia an toàn thông tin bảo vệ tài khoản người dùng.'),
    'digital-designer': g('digital designer', '/ˈdɪdʒ.ɪ.təl dɪˈzaɪ.nər/', 'n', 'nhà thiết kế số',
      'Người tạo ra hình ảnh, giao diện, video hoặc trò chơi bằng công cụ máy tính.',
      'A digital designer draws the app screens.', 'Nhà thiết kế số vẽ các màn hình của ứng dụng.'),
    'computer-science': g('Computer Science', '/kəmˈpjuː.tə ˈsaɪ.əns/', 'n', 'Khoa học máy tính',
      'Hướng nghề đi sâu vào lí thuyết, thuật toán và cách xử lí thông tin.',
      'Software and database jobs belong to Computer Science.', 'Nghề phần mềm và cơ sở dữ liệu thuộc hướng Khoa học máy tính.'),
    'applied-informatics': g('Applied Informatics', '/əˈplaɪd ˌɪn.fəˈmæt.ɪks/', 'n', 'Tin học ứng dụng',
      'Hướng nghề dùng công cụ tin học để giải quyết việc thực tế.',
      'Graphic design belongs to Applied Informatics.', 'Thiết kế đồ hoạ thuộc hướng Tin học ứng dụng.'),
    skill: g('skill', '/skɪl/', 'n', 'kĩ năng',
      'Khả năng làm tốt một việc nhờ luyện tập.',
      'Teamwork is an important skill.', 'Làm việc nhóm là một kĩ năng quan trọng.'),
    'lifelong-learning': g('lifelong learning', '/ˈlaɪf.lɒŋ ˈlɜː.nɪŋ/', 'n', 'học tập suốt đời',
      'Luôn học thêm kiến thức mới trong suốt cuộc đời làm việc.',
      'Technology changes, so lifelong learning matters.', 'Công nghệ thay đổi nên học tập suốt đời rất quan trọng.'),
    'job-market': g('job market', '/dʒɒb ˈmɑː.kɪt/', 'n', 'thị trường lao động',
      'Nơi người cần việc và nơi cần người gặp nhau; cho biết nghề nào đang cần nhiều nhân lực.',
      'The job market needs more data analysts.', 'Thị trường lao động cần thêm chuyên viên phân tích dữ liệu.'),
    'career-path': g('career path', '/kəˈrɪər pɑːθ/', 'n', 'con đường nghề nghiệp',
      'Chuỗi học tập và công việc dẫn tới một nghề.',
      'Choose a career path that fits your strengths.', 'Hãy chọn con đường nghề nghiệp hợp với thế mạnh của em.')
  });

  D.lessons['tin9-bai17'] = {
    gradeId: 9, number: '17', book: 'Tin học 9',
    title: { vi: 'Tin học và thế giới nghề nghiệp', en: 'Informatics and the world of work' },
    topic: { number: '6', vi: 'Hướng nghiệp với tin học', en: 'Careers in informatics' },
    spreadLabels: ['Ba nhóm nghề, hai hướng', 'Nghề tin học ở khắp nơi, dành cho mọi người'],
    pages: [
      { number: 68, blocks: [
        { t: 'banner' },
        { t: 'goals', lead: { vi: 'Sau bài học này em sẽ:', en: 'After this lesson you will:' }, items: [
          { vi: 'Nói được công việc và sản phẩm chính của ba nhóm nghề tin học.', en: 'Describe the work and products of three groups of computing jobs.' },
          { vi: 'Phân biệt được nghề theo hướng Khoa học máy tính và hướng Tin học ứng dụng.', en: 'Tell {Computer Science|computer-science} jobs from {Applied Informatics|applied-informatics} jobs.' },
          { vi: 'Tìm hiểu được công việc tin học ở một số cơ quan, doanh nghiệp.', en: 'Find out about computing work in some offices and companies.' },
          { vi: 'Nói được ý kiến của mình về một nghề, và giải thích vì sao nam hay nữ đều có thể làm nghề tin học.', en: 'Give your opinion about a job, and explain why both men and women can work in computing.' }
        ] },
        P('Ba bạn Hà, Nam, Vy muốn làm ứng dụng “Thư viện trường em”. Hà vẽ giao diện và hình minh hoạ. Nam viết chương trình tìm sách. Vy lo nơi lưu danh sách sách và giữ cho dữ liệu an toàn.',
          'Ha, Nam and Vy want to make an app called “Our School Library”. Ha draws the screens and pictures. Nam writes the program that finds books. Vy looks after the book data and keeps it safe.', { badge: 'fire' }),
        { t: 'h2', n: '1', vi: 'Nghề nghiệp trong tin học', en: 'Jobs in computing' },
        { t: 'activity', no: 1, title: { vi: 'Ai làm việc gì?', en: 'Who does what?' },
          vi: 'Mỗi bạn làm ra sản phẩm gì? Theo em, sau này mỗi bạn hợp với nghề nào?',
          en: 'What does each student make? Which {career|career} may suit each of them later?', items: [], style: 'plain' },
        { t: 'fig', art: 'job17a', no: '17.1', vi: 'Ba nhóm nghề và hai hướng trong tin học', en: 'Three job groups and two directions in computing', wide: true }
      ] },

      { number: 69, blocks: [
        { t: 'h3', vi: 'Bảng 17.1. Ba nhóm nghề tin học', en: 'Table 17.1. Three groups of computing jobs' },
        { t: 'table', head: true, rows: [
          [{ vi: 'Nhóm nghề', en: 'Job group' }, { vi: 'Công việc chính', en: 'Main work' }, { vi: 'Sản phẩm', en: 'Products' }, { vi: 'Hướng', en: 'Direction' }],
          [{ vi: 'Phân tích và phát triển phần mềm', en: 'Software analysis and development' }, { vi: 'Tìm hiểu yêu cầu, thiết kế, viết, thử và bảo trì phần mềm.', en: 'Study needs; design, write, test and look after software.' }, { vi: 'Ứng dụng, trang web, trò chơi', en: 'Apps, websites, games' }, { vi: 'Khoa học máy tính', en: 'Computer Science' }],
          [{ vi: 'Cơ sở dữ liệu và mạng máy tính', en: 'Databases and networks' }, { vi: 'Thiết kế, vận hành nơi lưu dữ liệu và mạng; bảo mật.', en: 'Design and run data stores and networks; keep them safe.' }, { vi: 'Hệ thống dữ liệu, hệ thống mạng', en: 'Data systems, network systems' }, { vi: 'Khoa học máy tính', en: 'Computer Science' }],
          [{ vi: 'Thiết kế đồ hoạ và truyền thông đa phương tiện', en: 'Graphic design and multimedia' }, { vi: 'Dùng phần mềm để tạo hình ảnh, âm thanh, video.', en: 'Use software to make images, sound and video.' }, { vi: 'Áp phích, phim hoạt hình, giao diện', en: 'Posters, animations, screen designs' }, { vi: 'Tin học ứng dụng', en: 'Applied Informatics' }]
        ] },
        { t: 'tip', items: [
          { vi: 'Khoa học máy tính: đi sâu vào lí thuyết, thuật toán, tìm cách mới để biểu diễn và xử lí thông tin.', en: 'Computer Science: goes deep into theory and algorithms, and finds new ways to store and process information.' },
          { vi: 'Tin học ứng dụng: dùng công cụ tin học sẵn có để giải quyết việc thực tế trong nhiều lĩnh vực.', en: 'Applied Informatics: uses computing tools to solve real problems in many fields.' }
        ] },
        { t: 'ex', kind: 'example', no: 1, body: [P('Trong nhóm làm ứng dụng thư viện, bạn nào làm việc theo hướng Tin học ứng dụng?', 'In the library-app team, who works in the direction of Applied Informatics?')],
          solution: [P('Bạn Hà, vì bạn dùng phần mềm đồ hoạ để vẽ giao diện. Việc của Nam (phần mềm) và Vy (dữ liệu, bảo mật) gần với hướng Khoa học máy tính.', 'Ha, because she uses graphics software to draw the screens. The work of Nam (software) and Vy (data, security) is closer to Computer Science.')] },
        { t: 'ask', items: [{ vi: 'Em thích nhóm nghề nào trong Bảng 17.1? Vì sao?', en: 'Which job group in Table 17.1 do you like? Why?' }] }
      ] },

      { number: 70, blocks: [
        { t: 'h2', n: '2', vi: 'Tin học và thế giới nghề nghiệp', en: 'Computing and the world of work' },
        { t: 'activity', no: 2, title: { vi: 'Tìm hiểu nơi làm việc', en: 'Exploring workplaces' },
          vi: 'Tìm trên Internet, hoặc hỏi người thân: một công ty chuyên về tin học và một nơi không chuyên về tin học nhưng cần người làm tin học. Mỗi nơi có công việc tin học nào?',
          en: 'Search the Internet or ask your family: find one computing company, and one place that is not about computing but needs computing workers. What computing work does each place have?', items: [], style: 'plain' },
        { t: 'h3', vi: 'Bảng 17.2. Người làm tin học ở những nơi khác nhau', en: 'Table 17.2. Computing workers in different places' },
        { t: 'table', head: true, rows: [
          [{ vi: 'Nơi làm việc', en: 'Workplace' }, { vi: 'Ví dụ công việc tin học', en: 'Examples of computing work' }],
          [{ vi: 'Công ty phần mềm', en: 'Software company' }, { vi: 'Phân tích, thiết kế hệ thống; viết ứng dụng; bảo mật.', en: 'Design systems; write apps; security.' }],
          [{ vi: 'Bệnh viện', en: 'Hospital' }, { vi: 'Quản lí hồ sơ bệnh án điện tử, giữ mạng hoạt động.', en: 'Manage electronic records; keep the network running.' }],
          [{ vi: 'Trường học', en: 'School' }, { vi: 'Quản trị trang web, làm học liệu số.', en: 'Run the website; make digital lessons.' }],
          [{ vi: 'Cửa hàng bán trực tuyến', en: 'Online shop' }, { vi: 'Làm ảnh, video giới thiệu; quản lí đơn hàng.', en: 'Make photos and videos; manage orders.' }]
        ] },
        P('Việc theo hướng Khoa học máy tính thường tập trung ở các công ty tin học. Việc theo hướng Tin học ứng dụng có ở hầu hết các nơi.',
          'Computer Science jobs are mostly in computing companies. Applied Informatics jobs are found almost everywhere.'),
        { t: 'activity', no: 3, title: { vi: 'Nghề này dành cho ai?', en: 'Who is this job for?' },
          vi: 'Một bạn nói: “Lập trình là việc của con trai, thiết kế là việc của con gái.” Em có đồng ý không? Hãy nói lí do của em.',
          en: 'Someone says: “Programming is for boys, design is for girls.” Do you agree? Give your reasons.', items: [], style: 'plain' },
        P('Giới tính không quyết định ai làm tốt nghề tin học. Bà Ada Lovelace được nhiều người coi là một trong những người đầu tiên viết thuật toán cho máy tính. Hãy chọn nghề theo sở thích, năng lực và nhu cầu của em.',
          'Gender does not decide who is good at computing. Many people see Ada Lovelace as one of the first to write an algorithm for a computer. Choose a job by your interests, your {skills|skill} and your needs.')
      ] },

      { number: 71, blocks: [
        { t: 'head', kind: 'practice', vi: 'Luyện tập và vận dụng', en: 'Practice and apply' },
        { t: 'ex', kind: 'practice', no: 1, body: [P('Xếp các nghề sau vào ba nhóm nghề ở Bảng 17.1: (a) người dựng phim hoạt hình; (b) lập trình viên; (c) quản trị mạng; (d) thiết kế đồ hoạ; (e) quản trị cơ sở dữ liệu.', 'Put these jobs into the three groups of Table 17.1: (a) animator; (b) programmer; (c) network administrator; (d) graphic designer; (e) database administrator.')],
          solution: [P('Phát triển phần mềm: (b). Cơ sở dữ liệu và mạng: (c), (e). Đồ hoạ và đa phương tiện: (a), (d).', 'Software: (b). Databases and networks: (c), (e). Graphics and multimedia: (a), (d).')] },
        { t: 'ex', kind: 'practice', no: 2, body: [P('Nêu hai công việc tin học trong ngành nông nghiệp hoặc giao thông.', 'Give two examples of computing work in farming or transport.')],
          solution: [P('Ví dụ: theo dõi cảm biến độ ẩm của trang trại; quản lí ứng dụng đặt vé xe. Em có thể nêu ví dụ khác.', 'For example: watching moisture sensors on a farm; running a bus-ticket app. Your own examples may be different.')] },
        { t: 'ex', kind: 'apply', no: 1, body: [P('Giới thiệu một nghề tin học em quan tâm: công việc chính, sản phẩm, theo hướng nào, em cần học thêm gì. Nói trong 2 phút.', 'Talk for two minutes about a computing job you like: its main work, its products, its direction, and what you need to learn.')] },
        { t: 'quiz', title: { vi: 'Tự kiểm tra', en: 'Self-check' }, items: [
          Q('q1', 'Sản phẩm chính của người phát triển phần mềm là:', 'The main product of a software developer is:', [['Ứng dụng, chương trình', 'Apps and programs'], ['Tranh sơn dầu', 'Oil paintings'], ['Bàn ghế', 'Furniture'], ['Báo giấy', 'Printed newspapers']], 0, 'Họ thiết kế, viết và thử phần mềm.', 'They design, write and test software.'),
          Q('q2', 'Người giữ cho mạng máy tính của trường hoạt động thuộc nhóm nghề:', 'A person who keeps the school network running belongs to:', [['Đồ hoạ và đa phương tiện', 'Graphics and multimedia'], ['Cơ sở dữ liệu và mạng máy tính', 'Databases and networks'], ['Phát triển phần mềm', 'Software development'], ['Không thuộc nhóm nào', 'No group']], 1, 'Vận hành mạng là việc của nhóm này.', 'Running networks is the work of this group.'),
          Q('q3', 'Nghề nào theo hướng Tin học ứng dụng?', 'Which job is in Applied Informatics?', [['Nghiên cứu thuật toán mới', 'Research on new algorithms'], ['Thiết kế cơ sở dữ liệu', 'Database design'], ['Thiết kế đồ hoạ', 'Graphic design'], ['Phân tích hệ thống', 'System analysis']], 2, 'Nghề này chủ yếu dùng phần mềm sẵn có để tạo sản phẩm.', 'It mainly uses existing software to make products.'),
          Q('q4', 'Đặc điểm của hướng Khoa học máy tính là:', 'Computer Science jobs:', [['Đi sâu vào lí thuyết và thuật toán', 'Go deep into theory and algorithms'], ['Không dùng máy tính', 'Do not use computers'], ['Chỉ vẽ tranh', 'Only draw pictures'], ['Chỉ bán máy tính', 'Only sell computers']], 0, 'Hướng này tìm cách mới để xử lí thông tin.', 'They find new ways to process information.'),
          Q('q5', 'Bệnh viện có cần người làm tin học không?', 'Does a hospital need computing workers?', [['Không, vì chỉ có bác sĩ', 'No, only doctors work there'], ['Có, ví dụ để quản lí hồ sơ điện tử', 'Yes, for example to manage electronic records'], ['Chỉ khi máy hỏng', 'Only when a computer breaks'], ['Không ai biết', 'Nobody knows']], 1, 'Nhiều nơi không chuyên về tin học vẫn cần người làm tin học.', 'Many places outside computing still need computing workers.'),
          Q('q6', 'Phát biểu nào đúng?', 'Which sentence is true?', [['Chỉ nam mới lập trình được', 'Only men can program'], ['Chỉ nữ mới thiết kế được', 'Only women can design'], ['Nam và nữ đều có thể làm nghề tin học hợp với mình', 'Men and women can both choose computing jobs that suit them'], ['Nữ không hợp với nghề tin học', 'Computing is not for women']], 2, 'Sở thích và năng lực mới là điều quan trọng.', 'Interests and skills are what matter.'),
          Q('q7', 'Khi chọn nghề, em nên dựa vào:', 'When choosing a job, think about:', [['Lời đồn', 'Rumours'], ['Giới tính', 'Gender'], ['Sở thích, năng lực và nhu cầu của mình', 'Your interests, skills and needs'], ['Nghề của bạn thân', 'Your best friend’s job']], 2, 'Nghề phù hợp giúp em làm việc lâu dài.', 'A suitable job is one you can do for a long time.'),
          Q('q8', 'Việc tìm hiểu nghề trên Internet nên bắt đầu từ:', 'To learn about a job online, start with:', [['Trang web chính thức của cơ quan, doanh nghiệp', 'Official websites of offices and companies'], ['Tin nhắn lạ', 'Messages from strangers'], ['Quảng cáo “việc nhẹ lương cao”', 'Ads for “easy work, high pay”'], ['Bình luận ẩn danh', 'Anonymous comments']], 0, 'Nguồn chính thức đáng tin hơn. Cẩn thận với lời mời việc nhẹ lương cao.', 'Official sources are more reliable. Be careful with offers of easy money.')
        ] },
        { t: 'summary', title: { vi: 'Tóm tắt bài học', en: 'Lesson summary' }, items: [
          { vi: 'Ba nhóm nghề: phân tích và phát triển phần mềm; cơ sở dữ liệu và mạng máy tính; thiết kế đồ hoạ và truyền thông đa phương tiện.', en: 'Three job groups: software; databases and networks; graphic design and multimedia.' },
          { vi: 'Hai nhóm đầu theo hướng Khoa học máy tính, nhóm thứ ba theo hướng Tin học ứng dụng.', en: 'The first two are Computer Science; the third is Applied Informatics.' },
          { vi: 'Nhiều cơ quan, doanh nghiệp cần người làm tin học. Nam và nữ đều có thể chọn nghề hợp với mình.', en: 'Many workplaces need computing workers. Men and women can both choose jobs that suit them.' }
        ] },
        { t: 'vocab', title: { vi: 'Từ vựng trong bài', en: 'Words from this lesson' }, hint: 'Bấm vào từ để xem ví dụ, bấm loa để nghe.',
          keys: ['career', 'computer-science', 'applied-informatics', 'software-developer', 'network-engineer', 'digital-designer', 'data-analyst', 'security-specialist', 'skill'] }
      ] }
    ]
  };
})();

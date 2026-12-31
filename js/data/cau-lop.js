/* ==========================================================================
   CÂU NÓI TRONG LỚP: cách sắp xếp và gợi ý đọc (dùng cho mục Luyện nói)
   Câu của thầy cô nằm ở js/phrases.js, câu của học sinh ở js/talk.js.
   Nguồn câu: Phụ lục Common Classroom English và bộ câu "Halo Class" do giáo
   viên hướng dẫn cung cấp; câu theo môn soạn thêm dựa trên tài liệu tập huấn Hoá học,
   Toán, Tin học của nhà trường. Cách đọc và câu đáp: bản nháp, chờ giáo viên
   Tiếng Anh duyệt.
   ========================================================================== */
(function () {
  'use strict';
  /* Các hoạt động trong một tiết: mã, tên, biểu tượng, sắc màu, nhóm câu lấy vào, 6 câu cơ bản, câu lấy thêm từ nhóm khác */
  const LUC = [
    ['chao', 'Vào lớp', '👋', 205, ['mo-dau', 'pl-mo'], ['Good morning, class!', 'Sit down, please.', 'How are you today?', 'Who\'s absent today?', 'Are you ready?', 'Let\'s start our lesson.']],
    ['trat-tu', 'Trật tự', '🤫', 265, ['quan-lop', 'pl-ql'], ['Be quiet, please.', 'Listen carefully.', 'Look at the board.', 'Eyes on me, please.', 'Hands down.', 'Please pay attention.']],
    ['mo-sach', 'Sách, giao việc', '📖', 32, ['sach', 'pl-nv'], ['Open your books to page 10.', 'Read the question carefully.', 'Repeat after me.', 'Write it down.', 'Write your answer.', 'Close your books.']],
    ['nhom', 'Làm nhóm', '👥', 170, ['hoat-dong', 'pl-td'], ['Work in pairs.', 'Work in groups of four.', 'Check with your partner.', 'You have five minutes.', 'Do you need any help?', 'Time\'s up!']],
    ['hoi', 'Hỏi và đáp', '❓', 350, ['hoi-dap', 'pl-kt', 'pl-tl'], ['Any questions?', 'Do you understand?', 'Who can answer?', 'Raise your hand, please.', 'Come to the board, please.', 'Explain your answer.']],
    ['khen-ngoi', 'Khen, động viên', '👏', 48, ['khen', 'pl-nx', 'pl-kk'], ['Good job!', 'Well done!', 'That\'s correct.', 'Great idea!', 'Try again.', 'Don\'t worry.']],
    ['gv-toan', 'Giờ Toán', '📐', 350, ['gv-toan'], ['Look at the example.', 'What is the first step?', 'Write the formula.', 'What\'s the answer?', 'Show me your work.', 'Use your calculator.'], ['Check your answer.', 'Draw a line.', 'Let\'s count together.', 'Let\'s solve this equation step by step.', 'Substitute the value of x into the formula.', 'Draw the graph on the coordinate plane.']],
    ['gv-khtn', 'Giờ Khoa học tự nhiên', '🔬', 170, ['gv-khtn'], ['Put on your safety goggles.', 'Do not touch the chemicals.', 'What do you think will happen?', 'Observe carefully.', 'What did you see?', 'Write down your results.']],
    ['gv-tin', 'Giờ Tin học', '💻', 225, ['gv-tin', 'may-tinh'], ['Turn on your computer.', 'Look at the screen.', 'Open the file.', 'Type your name here.', 'Save your work, please.', 'Shut down your computer.']],
    ['ve', 'Giao bài, kết thúc', '🏠', 130, ['ket-thuc', 'pl-kt2'], ['That\'s all for today.', 'Your homework is...', 'Don\'t forget your homework.', 'Thank you, everyone.', 'See you next time.', 'Goodbye, class!']]
  ];
  /* Câu gần trùng → câu giữ lại */
  const GOP = { 'Who is absent today?': 'Who\'s absent today?', 'Quiet, please.': 'Be quiet, please.', 'Please be quiet.': 'Be quiet, please.', 'Time is up!': 'Time\'s up!', 'Time is up.': 'Time\'s up!', 'Do you have any questions?': 'Any questions?', 'Listen and repeat after me.': 'Repeat after me.' };
  const HAY = ['Good morning, class!', 'Be quiet, please.', 'Open your books to page 10.', 'Work in pairs.', 'Good job!'];
  const CUU = ['I don\'t understand.', 'Can you say it again, please?', 'How do you say this in English?', 'Can you help me, please?'];
  /* Từ tìm thêm, không dấu: người dùng gõ gì thì ra câu nào */
  const TIM = {
    'Be quiet, please.': 'im lang dung noi chuyen on ao', 'May I go out?': 'xin ra ngoai di ra ngoai', 'May I go to the restroom?': 'nha ve sinh ra ngoai toilet', 'Good job!': 'gioi khen gioi lam tot', 'Well done!': 'gioi khen gioi', 'Excellent!': 'gioi khen gioi',
    'I\'m sorry I\'m late.': 'di muon tre', 'Open your books to page 10.': 'mo sach trang', 'Raise your hand, please.': 'gio tay phat bieu', 'Time\'s up!': 'het gio dung lai', 'Come to the board, please.': 'len bang', 'Your homework is...': 'bai tap ve nha', 'I don\'t understand.': 'khong hieu', 'Work in pairs.': 'lam cap doi', 'Work in groups of four.': 'chia nhom', 'I feel sick.': 'om met', 'Take out your notebooks.': 'lay vo mo vo'
  };
  /* CÁCH NÓI KHÁC cho "Nói để dịch": [vai, tiếng đang nói, các cách nói cách nhau bằng |, câu tiếng Anh CÓ SẴN của vai đó].
     "#" là chỗ của một con số, chỉ dùng với câu có trong DIEN. Không thêm câu dịch mới ở đây.
     BẢN NHÁP, [CẦN GIÁO VIÊN TIẾNG ANH DUYỆT]. */
  const KHAC = [
    ['thay', 'vi', 'em ngồi xuống|ngồi xuống|các em ngồi xuống|mời em ngồi|mời các em ngồi|mời em ngồi xuống|cả lớp ngồi xuống', 'Sit down, please.'],
    ['thay', 'vi', 'mở sách trang #|mở sách ra trang #|các em mở sách đến trang #|các em mở sách giáo khoa trang #|cả lớp mở sách trang #', 'Open your books to page 10.'],
    ['thay', 'vi', 'trật tự|các em im lặng|cả lớp trật tự|cả lớp im lặng|im lặng|giữ trật tự', 'Be quiet, please.'],
    ['thay', 'vi', 'giơ tay|em giơ tay lên|các em giơ tay lên|các em giơ tay', 'Raise your hand, please.'],
    ['thay', 'vi', 'các em làm việc theo cặp|làm theo cặp|các em làm theo cặp', 'Work in pairs.'],
    ['thay', 'vi', 'làm nhóm # người|làm việc nhóm # người|các em làm việc theo nhóm # người|các em làm nhóm # người|chia nhóm # người', 'Work in groups of four.'],
    ['thay', 'vi', 'các em có # phút để làm bài', 'You have five minutes to finish.'],
    ['thay', 'vi', 'các em hiểu chưa|em hiểu chưa|em có hiểu không|hiểu bài chưa|các em có hiểu bài không', 'Do you understand?'],
    ['thay', 'vi', 'em lên bảng|mời em lên bảng|em lên bảng làm bài', 'Come to the board, please.'],
    ['thay', 'vi', 'hết giờ|hết giờ rồi', 'Time\'s up!'],
    ['thay', 'vi', 'em đừng lo|đừng lo', 'Don\'t worry.'],
    ['thay', 'vi', 'em giỏi lắm|giỏi lắm|tốt lắm', 'Good job!'],
    ['thay', 'vi', 'các em đọc theo cô|đọc theo cô', 'Repeat after me.'],
    ['thay', 'en', 'open your book to page #|open your books page #|open your books at page #|open page #', 'Open your books to page 10.'],
    ['thay', 'en', 'sit down', 'Sit down, please.'], ['thay', 'en', 'silence', 'Be quiet, please.'],
    ['em', 'vi', 'em không hiểu|em chưa hiểu bài|em không hiểu bài|em không hiểu lắm', 'I don\'t understand.'],
    ['em', 'vi', 'em ra ngoài được không|em xin ra ngoài|cho em ra ngoài|em xin phép ra ngoài một lát', 'May I go out?'],
    ['em', 'vi', 'em đi vệ sinh được không|em xin đi vệ sinh|cho em đi vệ sinh', 'May I go to the restroom?'],
    ['em', 'vi', 'cô nói lại được không|cô nói lại giúp em|cô nói lại được không ạ', 'Can you say it again, please?'],
    ['em', 'vi', 'cô nói chậm lại được không|cô nói chậm thôi ạ|cô nói chậm giúp em', 'Can you speak slowly, please?'],
    ['em', 'vi', 'cô giúp em được không|cô giúp em với', 'Can you help me, please?'],
    ['em', 'vi', 'em bị ốm|em bị mệt', 'I feel sick.'],
    ['em', 'vi', 'em xin lỗi em đến muộn|em xin lỗi em đi học muộn|em xin lỗi vì đi muộn', 'I\'m sorry I\'m late.'],
    ['em', 'vi', 'em quên làm bài tập', 'Sorry, I forgot my homework.'],
    ['em', 'vi', 'em xong rồi|em làm xong bài rồi', 'I\'ve finished.'],
    ['em', 'vi', 'em mượn bút của bạn được không|bạn cho mình mượn bút', 'Can I borrow your pen?'],
    ['em', 'en', 'i no understand|i not understand|i am not understand|i no understand teacher|i do not understand teacher', 'I don\'t understand.'],
    ['em', 'en', 'can i go out|i go out ok|may i go outside', 'May I go out?'], ['em', 'en', 'can i go to the toilet|may i go to the toilet|can i go to the restroom', 'May I go to the restroom?'],
    ['em', 'en', 'can you repeat|can you repeat please|say again please|please say again', 'Can you say it again, please?'], ['em', 'en', 'please speak slowly|speak slowly please|you speak slowly please', 'Can you speak slowly, please?'],
    ['em', 'en', 'help me|please help me', 'Can you help me, please?'], ['em', 'en', 'i am finish|i finish|i am finished|i finished', 'I\'ve finished.'], ['em', 'en', 'sorry i am late|i am late', 'I\'m sorry I\'m late.']
  ];
  /* Câu cho thay số, kèm khoảng số được nhận. Câu có "..." thì số điền vào chỗ trống. */
  const DIEN = { 'Open your books to page 10.': [1, 199], 'Let\'s open your book to page...': [1, 199], 'Look at the picture on page...': [1, 199], 'Work in groups of four.': [2, 20], 'Get into groups of four.': [2, 20], 'You have five minutes.': [2, 90], 'You have five minutes to finish.': [2, 90], 'You have five minutes left.': [2, 90], 'We need five more minutes.': [2, 90], 'The answer is ten.': [0, 199], 'Therefore, the answer is five.': [0, 199] };
  /* Người kia có thể đáp */
  const DAP = {
    'Good morning, class!': [['Good morning, teacher!', 'Em chào thầy/cô ạ!']], 'How are you today?': [['I\'m fine, thank you. And you?', 'Em khoẻ ạ, em cảm ơn. Còn thầy/cô ạ?']], 'Who\'s absent today?': [['Everyone is here.', 'Cả lớp có mặt đủ ạ.']],
    'Are you ready?': [['Yes, I\'m ready.', 'Vâng, em sẵn sàng rồi ạ.']], 'Do you understand?': [['Yes, I do.', 'Vâng, em hiểu ạ.'], ['Sorry, I don\'t understand.', 'Em xin lỗi, em chưa hiểu ạ.']], 'Any questions?': [['I have a question.', 'Em có một câu hỏi ạ.']],
    'Who can answer?': [['May I answer the question?', 'Em xin phép trả lời câu hỏi ạ?']], 'Do you need any help?': [['Yes, please.', 'Có ạ.'], ['No, thank you.', 'Không ạ, em cảm ơn.']], 'Time\'s up!': [['I\'ve finished.', 'Em làm xong rồi ạ.']],
    'Good job!': [['Thank you, teacher.', 'Em cảm ơn thầy/cô ạ.']], 'Well done!': [['Thank you, teacher.', 'Em cảm ơn thầy/cô ạ.']], 'Goodbye, class!': [['Goodbye, teacher!', 'Em chào thầy/cô ạ!']],
    'May I come in?': [['Yes, come in, please.', 'Mời em vào.']], 'I\'m sorry I\'m late.': [['That\'s OK. Sit down, please.', 'Không sao. Em ngồi xuống nhé.']], 'May I go out?': [['Yes, you can.', 'Được, em đi đi.'], ['Not now, please.', 'Chưa phải lúc này nhé.']],
    'May I go to the restroom?': [['Yes, you can.', 'Được, em đi đi.'], ['Not now, please.', 'Chưa phải lúc này nhé.']], 'May I ask a question?': [['Yes, of course.', 'Tất nhiên rồi.']], 'Can you help me, please?': [['Yes, of course.', 'Tất nhiên rồi.']],
    'I don\'t understand.': [['Don\'t worry. Let\'s look at it again.', 'Đừng lo. Mình xem lại nhé.']], 'Can you say it again, please?': [['Yes. Listen carefully.', 'Được. Em nghe kỹ nhé.']], 'I feel sick.': [['Go and see the school nurse.', 'Em xuống phòng y tế nhé.']], 'I have a headache.': [['Go and see the school nurse.', 'Em xuống phòng y tế nhé.']],
    'I forgot my textbook.': [['Share with your partner.', 'Em xem chung với bạn nhé.']], 'Can I borrow your pen?': [['Here you are.', 'Của bạn đây.']], 'Whose turn is it?': [['It\'s your turn.', 'Đến lượt bạn.']]
  };
  /* Cách đọc gần đúng từng từ. x = /s/, s = /ʃ/, đ = /ð/, th = /θ/; dấu gạch nối tách âm tiết và âm cuối. */
  const DOC = {};
  ('a ờ|able ây-bồ|about ờ-bao-t|absent áp-xần-t|activity ác-ti-vờ-ti|add ét-đ|afraid ờ-phrây-đ|after áp-tờ|afternoon áp-tờ-nu-n|again ờ-ghen|agree ờ-gri|aim êm|all o-l|almost o-mâu-x-t|aloud ờ-lao-đ|already o-re-đi|an ờn|and en|another ờ-nâ-đờ|answer an-xờ|answers an-xờ-z|any e-ni|anyone e-ni-woăn|approach ờ-prâu-ch|are a|assignment ờ-xai-n-mần-t|at ét|attention ờ-ten-sần|away ờ-wây|' +
  'b bi|back béc|be bi|because bi-coz|before bi-pho|begin bi-ghin|big bích|birthday bớt-đây|board bo-đ|book búc|books búc-x|borrow bo-râu|build biu-đ|but bớt|button bớt-tần|by bai|calculation keo-kiu-lây-sần|can ken|careful ke-phồ|carefully ke-phờ-li|cell xeo|chance chan-x|change chên-j|check chéc|chemical ke-mi-cồ|class cla-x|classmate\'s cla-x-mây-t-x|clean cli-n|clear cli-ờ|click clíc|close clâu-z|code câu-đ|come câm|compare cờm-pe|complete cờm-pli-t|computer cờm-piu-tờ|congratulations cần-gra-chu-lây-sần-z|connects cờ-néc-t-x|continue cần-tin-niu|convince cần-vin-x|coordinate câu-o-đi-nớt|correct cờ-réc-t|could cút-đ|count cao-n-t|creative cri-ây-tiv|' +
  'data đây-tờ|day đây|different đíp-phrần-t|disagree đi-xờ-gri|discuss đi-x-cớt-x|discussion đi-x-câ-sần|divide đi-vai-đ|do đu|does đâ-z|doing đu-ing|don\'t đâu-n-t|done đân|down đao-n|draw đro|drink đrinh-k|each i-ch|early ớ-li|end en-đ|english inh-gli-s|enter en-tờ|equation i-kwây-giần|error e-rờ|everyone e-vri-woăn|everything e-vri-thing|example ịch-zam-pồ|excellent éc-xờ-lần-t|excuse ịch-x-kiu-z|exercise éc-xờ-xai-z|expected ịch-x-péc-tịt-đ|experiment ịch-x-pe-ri-mần-t|explain ịch-x-plên|explanation éc-x-plờ-nây-sần|eyes ai-z|' +
  'fan phen|feel phi-l|figure phi-gờ|file phai-l|fine phai-n|finish phi-ni-s|finished phi-ni-s-t|five phai-v|focus phâu-kợt-x|focused phâu-kợt-x-t|for pho|forget phờ-ghét|forgot phờ-gót|formula pho-miu-lờ|four pho|from phrom|game ghêm|get ghét|give ghiv|go gâu|goggles go-gồ-z|going gâu-ing|good gút|goodbye gút-bai|got gót|graph gráp-ph|great grây-t|group gru-p|groups gru-p-x|' +
  'hand hen-đ|hands hen-đ-z|happen he-pần|happy he-pi|has he-z|have he-v|headache hét-ây-k|help heo-p|her hơ|here hia|him him|homework hâu-m-wớc|hot hót|how hao|i ai|i\'d ai-đ|i\'ll ai-l|i\'m ai-m|i\'ve ai-v|idea ai-đia|ideas ai-đia-z|if íp-ph|improve im-pru-v|in in|individually in-đi-vi-giu-ờ-li|interesting in-trợt-x-ting|internet in-tờ-nét|interrupting in-tờ-râp-ting|into in-tu|is i-z|isn\'t i-zần-t|it ít|it\'s ít-x|its ít-x|job jóp|justify jâ-x-ti-phai|keep ki-p|key ki|know nâu|' +
  'last la-x-t|late lây-t|leader li-đờ|learn lơ-n|learned lơ-n-đ|leave li-v|left lép-ph-t|lesson le-xần|let lét|let\'s lét-x|light lai-t|like lai-k|line lai-n|listen li-xần|look lúc|lost lo-x-t|made mây-đ|make mây-k|may mây|me mi|mean mi-n|meaning mi-ning|message me-xịch-j|method me-thợt-đ|microscope mai-crờ-x-câu-p|minutes mi-nít-x|mistake mi-x-tây-k|mistakes mi-x-tây-k-x|moment mâu-mần-t|more mo|morning mo-ning|move mu-v|much mâch|my mai|need ni-đ|new niu|next néc-x-t|nice nai-x|no nâu|not nót|notebooks nâu-t-búc-x|now nao|nurse nơ-x|nurse\'s nơ-xi-z|' +
  'observation óp-zờ-vây-sần|of ợv|office o-phi-x|ok âu-kây|on on|one woăn|open âu-pần|other\'s â-đờ-z|our ao-ờ|out ao-t|page pây-j|pairs pe-z|papers pây-pờ-z|participate pa-ti-xi-pây-t|participation pa-ti-xi-pây-sần|partner pa-t-nờ|pass pa-x|pay pây|pen pen|phones phâu-n-z|picture píc-chờ|plane plên|play plây|please pli-z|possible po-xi-bồ|prepared pri-pe-đ|present pre-zần-t|press pre-x|previous pri-vi-ợt-x|problem próp-lầm|program prâu-gram|put pút|question kwe-x-chần|questions kwe-x-chần-z|quiet kwai-ợt|quite kwai-t|' +
  'raise rây-z|read ri-đ|ready re-đi|reasoning ri-zần-ning|record ri-co-đ|remember ri-mem-bờ|repeat ri-pi-t|respect ri-x-péc-t|responding ri-x-pon-đing|restroom re-x-t-rum|result ri-zâu-t|review ri-viu|reviewing ri-viu-ing|right rai-t|safety xây-ph-ti|save xây-v|say xây|school x-cu-l|seat xi-t|seats xi-t-x|see xi|send xen-đ|shall seo|share se|should sút-đ|show sâu|sick xích|sign xai-n|silently xai-lần-t-li|sit xít|slowly x-lâu-li|small x-mo-l|so xâu|solution xờ-lu-sần|solve xo-v|some xâm|something xâm-thing|sorry xo-ri|speak x-pi-k|spell x-peo|spreadsheet x-prét-đ-si-t|stand x-ten-đ|start x-ta-t|started x-ta-tịt-đ|step x-tép|steps x-tép-x|stop x-tóp|substitute xâp-x-ti-tiu-t|sure sua|swap x-wóp|' +
  'take tây-k|task ta-x-k|tasks ta-x-k-x|teacher ti-chờ|tell teo|ten ten|text téc-x-t|textbook téc-x-t-búc|than đen|thank thanh-k|that đét|that\'s đét-x|the đờ|them đem|there đe|think thinh-k|this đi-x|through thru|time tai-m|time\'s tai-m-z|tired tai-ờ-đ|to tu|today tu-đây|today\'s tu-đây-z|together tu-ghe-đờ|tomorrow tu-mo-râu|topic to-píc|track trách-k|try trai|trying trai-ing|turn tơ-n|two tu|type tai-p|underline ân-đờ-lai-n|underlined ân-đờ-lai-n-đ|understand ân-đờ-x-ten-đ|understands ân-đờ-x-ten-đ-z|up âp|us â-x|use iu-z|value ve-liu|very ve-ri|walk wo-k|wants won-t-x|warm-up wo-m-âp|was wo-z|water wo-tờ|way wây|we uy|we\'ll uy-l|wear we|website wép-xai-t|welcome weo-cầm|well weo|what wót|what\'s wót-x|when wen|which wích-ch|who hu|who\'s hu-z|whose hu-z|why wai|will wiu|window win-đâu|with wi-đ|won\'t wâu-n-t|word wớt-đ|words wớt-đ-z|work wớc|working wớc-king|worksheet wớc-si-t|worry wâ-ri|would wút-đ|write rai-t|writing rai-ting|x éc-x|year yia|yes ie-x|yesterday ie-x-tờ-đây|you iu|you\'re io|your io')
    .split('|').forEach((r) => { const i = r.indexOf(' '); DOC[r.slice(0, i)] = r.slice(i + 1); });
  ("ammeter ém-mi-tờ|angle eng-gồ|angles eng-gồ-z|anything e-ni-thing|arrange ờ-rây-n-j|bag bég|better be-tờ|black bléc|boil boi-l|both bâu-th|broken brâu-cần|browser brao-zờ|bubbles bâ-bồ-z|burner bơ-nờ|calculate keo-kiu-lây-t|calculator keo-kiu-lây-tờ|can't ken-t|checked chéc-t|chemicals ke-mi-cồ-z|choose chu-z|classroom cla-x-rum|cleaned cli-n-đ|cold câu-l-đ|colour câ-lờ|connect cờ-néc-t|copy co-pi|create cri-ây-t|decimal đe-xi-mồ|did đít-đ|didn't đi-đần-t|door đo|double-click đâ-bồ-clíc|drew đru|drop đróp|equal i-kwồ|equals i-kwồ-z|excited ịch-xai-tịt-đ|explaining ịch-x-plên-ning|expression ịch-x-pre-sần|favourite phây-vờ-rịt|find phai-n-đ|first phớt-x-t|folder phâu-đờ|football phút-bo-l|found phao-n-đ|friend phren-đ|fun phân|gently j-en-t-li|glass gla-x|happened he-pần-đ|hard ha-đ|hear hia|heat hi-t|heated hi-tịt-đ|hello hờ-lâu|hungry hâng-gri|hurt hớt|icon ai-con|insert in-xớt|join j-oi-n|kind kai-n-đ|later lây-tờ|library lai-brờ-ri|links linh-k-x|log lóg|lot lót|luck lấc|lunch lân-ch|materials mờ-tia-ri-ồ-z|measure me-giờ|meet mi-t|minh minh|mouse mao-x|name nêm|nervous nơ-vợt-x|noise noi-z|notes nâu-t-x|numbers nâm-bờ-z|observe ợp-zơ-v|observed ợp-zơ-v-đ|off óp-ph|operation o-pờ-rây-sần|order o-đờ|password pa-x-wớt-đ|paste pây-x-t|phone phâu-n|photo phâu-tâu|places p-lây-xịt-z|point poi-n-t|predict pri-đíc-t|print prin-t|pronounce prờ-nao-n-x|proud prao-đ|prove pru-v|rename ri-nêm|rest re-x-t|results ri-zâu-t-x|round rao-n-đ|run rân|same xêm|saved xây-v-đ|science xai-ần-x|screen x-cri-n|search xớt-ch|series xia-ri-z|shows sâu-z|shut sớt|sides xai-đ-z|simplify xim-p-li-phai|stomachache x-tâ-mợc-cây-k|strange x-trên-j|strong x-trong|student x-tiu-đần-t|subject xấp-j-ịch-t|switch x-wích-ch|table tây-bồ|taste tây-x-t|teachers' ti-chờ-z|team ti-m|temperature tem-prờ-chờ|test te-x-t|thanks thanh-k-x|then đen|therefore đe-pho|thermometer thờ-mo-mi-tờ|thirsty thơ-x-ti|tidy tai-đi|too tu|toothache tu-th-ây-k|touch tấch-ch|triangle trai-eng-gồ|tube tiu-b|used iu-z-đ|vietnamese việt-nờ-mi-z|wait wây-t|waiting wây-ting|want won-t|wash wo-s|weekend uy-k-en-đ|where we|women's uy-min-z|worked wớc-t|worksheets wớc-si-t-x|worried wâ-rịt-đ|share se").split('|').forEach((r) => { const i = r.indexOf(' '); DOC[r.slice(0, i)] = r.slice(i + 1); });
  DOC['10'] = 'ten'; DOC.ask = 'a-x-k'; DOC.course = 'co-x'; DOC.b2 = 'bi tu'; DOC.play = 'plây'; DOC.finish = 'phi-ni-s';
  /* Trả '' khi có từ chưa có cách đọc, để không hiện nửa câu. */
  function doc(en) {
    let ok = true;
    const s = String(en).toLowerCase().replace(/’/g, '\'').replace(/\//g, ' / ').replace(/[a-z0-9][a-z0-9'-]*/g, (w) => { if (!DOC[w]) { ok = false; return w; } return DOC[w]; });
    return ok ? s.replace(/["“”]/g, '').trim() : '';
  }
  window.CauLop = { khac: KHAC, dien: DIEN, luc: LUC, gop: GOP, hay: HAY, cuu: CUU, tim: TIM, dap: DAP, doc: doc, chua: (en) => (String(en).toLowerCase().match(/[a-z0-9][a-z0-9'-]*/g) || []).filter((w) => !DOC[w]) };
})();

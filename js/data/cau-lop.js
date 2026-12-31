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
    ['thay', 'vi', 'mở sách giáo khoa trang #|lật sang trang #', 'Open your books to page 10.'], ['thay', 'vi', 'làm bài #|làm bài tập số #', 'Do exercise 3.'], ['thay', 'vi', 'đứng dậy|đứng lên|cả lớp đứng', 'Stand up, please.'], ['thay', 'vi', 'nhìn lên bảng|nhìn bảng', 'Look at the board.'], ['thay', 'vi', 'đọc to lên', 'Read it aloud, please.'], ['thay', 'vi', 'đúng rồi|chính xác|em trả lời đúng rồi', 'That\'s correct.'], ['thay', 'vi', 'sai rồi|em làm sai rồi|không đúng', 'That is not correct.'], ['thay', 'vi', 'ai xong rồi|bạn nào xong rồi', 'Who has finished?'], ['thay', 'vi', 'không nói chuyện|đừng nói chuyện nữa|không nói chuyện riêng', 'Stop talking, please.'], ['thay', 'vi', 'cô chào các em|cô chào cả lớp', 'Good morning, class!'], ['thay', 'vi', 'chúc các em một ngày tốt lành', 'Have a nice day!'], ['thay', 'vi', 'thử lại|em thử lại xem', 'Try again.'], ['thay', 'vi', 'tạm biệt các em', 'Goodbye, class!'], ['thay', 'vi', 'nộp bài|thu bài', 'Hand in your work, please.'], ['thay', 'vi', 'đóng cửa', 'Close the door, please.'], ['thay', 'vi', 'mở cửa', 'Open the door, please.'], ['thay', 'vi', 'giải lao|ra chơi', 'Take a break.'],
    ['em', 'vi', 'em mượn bút|cho em mượn bút|em mượn bút được không', 'May I borrow a pen, please?'], ['em', 'vi', 'em không biết', 'Sorry, I don\'t know.'], ['em', 'vi', 'cô giảng lại được không|cô giải thích lại được không', 'Could you explain it again, please?'], ['em', 'vi', 'mình ngồi đây được không', 'May I sit here?'], ['em', 'vi', 'từ này đọc thế nào|từ này đọc là gì', 'How do you pronounce this word?'], ['em', 'vi', 'em hiểu bài rồi', 'Yes, I understand.'],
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
  /* CÂU THÊM cho "Nói để dịch": [vai, tiếng Anh, tiếng Việt]. Chỉ dùng để dịch, không vào danh sách học nên không đụng tiến độ đã lưu.
     BẢN NHÁP do AI soạn, [CẦN GIÁO VIÊN TIẾNG ANH DUYỆT]. */
  const THEM = [
    ['thay', 'Close the door, please.', 'Em đóng cửa lại nhé.'], ['thay', 'Open the door, please.', 'Em mở cửa ra nhé.'], ['thay', 'Close the window, please.', 'Em đóng cửa sổ lại nhé.'], ['thay', 'Turn on the fan, please.', 'Em bật quạt lên nhé.'], ['thay', 'Turn off the fan, please.', 'Em tắt quạt đi nhé.'], ['thay', 'Turn off the light, please.', 'Em tắt đèn đi nhé.'],
    ['thay', 'Stand up, please.', 'Mời các em đứng lên.'], ['thay', 'Go back to your seat, please.', 'Em về chỗ đi.'], ['thay', 'Come here, please.', 'Em lại đây.'], ['thay', 'Say it again, please.', 'Em nói lại đi.'], ['thay', 'Say your answer again, please.', 'Em nhắc lại câu trả lời nhé.'], ['thay', 'Read the text, please.', 'Em đọc bài đi.'], ['thay', 'Read louder, please.', 'Em đọc to hơn nhé.'], ['thay', 'Speak louder, please.', 'Em nói to lên.'], ['thay', 'Read the next sentence.', 'Em đọc câu tiếp theo.'],
    ['thay', 'Do exercise 3.', 'Các em làm bài tập 3.'], ['thay', 'Hand in your work, please.', 'Các em nộp bài nhé.'], ['thay', 'Take a break.', 'Các em nghỉ giải lao.'], ['thay', 'Who has finished?', 'Bạn nào làm xong rồi?'], ['thay', 'Stop talking, please.', 'Các em đừng nói chuyện.'], ['thay', 'Close your books and put them away.', 'Các em cất sách đi.'], ['thay', 'Take out your pens.', 'Các em lấy bút ra.'], ['thay', 'Take out your books.', 'Các em lấy sách ra.'], ['thay', 'Take out a piece of paper.', 'Các em lấy một tờ giấy ra.'],
    ['thay', 'What is your name?', 'Em tên là gì?'], ['thay', 'How are you, class?', 'Các em có khoẻ không?'], ['thay', 'Today we have a new lesson.', 'Hôm nay chúng ta học bài mới.'], ['thay', 'That is not correct. Try again.', 'Em làm sai rồi. Em thử lại nhé.'], ['thay', 'That is not correct.', 'Chưa đúng rồi.'], ['thay', 'Check your work again.', 'Em xem lại bài đi.'], ['thay', 'Look at the picture.', 'Các em nhìn vào bức tranh.'], ['thay', 'Copy this into your notebooks.', 'Các em chép bài vào vở.'], ['thay', 'Work on your own.', 'Các em tự làm bài.'], ['thay', 'Hurry up, please.', 'Các em nhanh lên.'], ['thay', 'Wait a moment, please.', 'Các em chờ một chút.'], ['thay', 'What is the answer?', 'Đáp án là gì?'], ['thay', 'Where is your homework?', 'Bài tập về nhà của em đâu?'], ['thay', 'Did you do your homework?', 'Các em làm bài tập về nhà chưa?'], ['thay', 'Clap your hands.', 'Các em vỗ tay nào.'], ['thay', 'Thank you.', 'Cảm ơn em.'], ['thay', 'What time is it?', 'Mấy giờ rồi?'],
    ['em', 'What time is it?', 'Mấy giờ rồi ạ?'], ['em', 'I forgot my notebook.', 'Em quên vở ạ.'], ['em', 'I forgot my pen.', 'Em quên bút ạ.'], ['em', 'What is your name?', 'Bạn tên là gì?'], ['em', 'I am sorry, teacher.', 'Em xin lỗi thầy/cô ạ.'], ['em', 'I have finished my homework.', 'Em làm xong bài tập về nhà rồi ạ.'], ['em', 'I have not finished yet.', 'Em chưa làm xong ạ.'], ['em', 'I cannot see the board.', 'Em không nhìn thấy bảng ạ.'], ['em', 'May I sit down?', 'Em ngồi xuống được không ạ?'], ['em', 'Yes, I understand.', 'Em hiểu rồi ạ.'], ['em', 'What page is it?', 'Trang bao nhiêu ạ?'], ['em', 'Sit down, please.', 'Mời bạn ngồi xuống.'], ['em', 'Thank you.', 'Mình cảm ơn bạn.']
  ];
  /* Câu cho thay số, kèm khoảng số được nhận. Câu có "..." thì số điền vào chỗ trống. */
  const DIEN = { 'Do exercise 3.': [1, 199], 'Open your books to page 10.': [1, 199], 'Let\'s open your book to page...': [1, 199], 'Look at the picture on page...': [1, 199], 'Work in groups of four.': [2, 20], 'Get into groups of four.': [2, 20], 'You have five minutes.': [2, 90], 'You have five minutes to finish.': [2, 90], 'You have five minutes left.': [2, 90], 'We need five more minutes.': [2, 90], 'The answer is ten.': [0, 199], 'Therefore, the answer is five.': [0, 199] };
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
  window.CauLop = { them: THEM, khac: KHAC, dien: DIEN, luc: LUC, gop: GOP, hay: HAY, cuu: CUU, tim: TIM, dap: DAP };
})();

/* ==========================================================================
   GIAO TIẾP TRONG LỚP  ·  #/giao-tiep[/<em|thay>/<nhóm>[/the|quiz]]
   Câu tiếng Anh dùng trong lớp song ngữ: "Học sinh" và "Giáo viên"
   (lấy từ Góc giao tiếp của giáo viên, js/phrases.js). Mỗi câu có nút loa (Web
   Speech API, chạy ngoại tuyến), đánh dấu "đã thuộc", thẻ học và quiz.
   Tiến độ lưu trong localStorage khóa sgk.talk.
   Cách bày (8 lúc trong tiết, câu dùng ngay, cách đọc, câu đáp): js/data/cau-lop.js.
   Lựa chọn hiển thị và số lần dùng từng câu: khóa eduverse.noi (chỉ trên máy).
   Thêm câu: thêm dòng [en, vi] vào CUỐI nhóm trong STUDENT; không chèn giữa vì
   tiến độ lưu theo số thứ tự.
   ========================================================================== */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'sgk.talk';
  const SPK = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M15.500 8.500a5 5 0 0 1 0 7M18 6a8.500 8.500 0 0 1 0 12"/></svg>';

  const STUDENT = [
    { id: 'chao', ico: '👋', vi: 'Chào hỏi và vào lớp', items: [
      ['Good morning, teacher.', 'Em chào thầy/cô buổi sáng ạ.'],
      ['Good afternoon, everyone.', 'Chào cả lớp buổi chiều.'],
      ['May I come in?', 'Em xin phép vào lớp ạ?'],
      ['I\'m sorry I\'m late.', 'Em xin lỗi vì em đến muộn.'],
      ['Present, teacher.', 'Em có mặt ạ.'],
      ['I was absent yesterday because I was sick.', 'Hôm qua em vắng vì em bị ốm.'],
      ['I forgot my textbook.', 'Em quên sách giáo khoa ạ.'],
      ['See you tomorrow, teacher.', 'Hẹn gặp lại thầy/cô ngày mai ạ.'],
      ['I\'m fine, thank you. And you?', 'Em khoẻ ạ, em cảm ơn. Còn thầy/cô ạ?'],
      ['Goodbye, teacher!', 'Em chào thầy/cô ạ!'],
      ['Good morning, everyone.', 'Chào cả lớp buổi sáng.'],
      ['Hello, my name is Minh.', 'Xin chào, mình tên là Minh.'],
      ['Nice to meet you.', 'Rất vui được gặp bạn.'],
      ['How are you, teacher?', 'Thầy/cô có khoẻ không ạ?'],
      ['Did we have any homework?', 'Hôm trước mình có bài tập về nhà không?'],
      ['Here is my homework.', 'Bài tập về nhà của em đây ạ.'],
      ['I\'m ready for the lesson.', 'Em sẵn sàng vào bài rồi ạ.'],
      ['We have a new student today.', 'Hôm nay lớp mình có bạn mới.'],
      ['Sorry, I forgot my homework.', 'Em xin lỗi, em quên bài tập về nhà ạ.'],
      ['Have a nice weekend, teacher!', 'Chúc thầy/cô cuối tuần vui vẻ ạ!']
    ] },
    { id: 'xin-phep', ico: '🙋', vi: 'Xin phép', items: [
      ['May I go to the restroom?', 'Em xin phép đi vệ sinh ạ?'],
      ['May I drink some water?', 'Em xin phép uống nước ạ?'],
      ['Can I open the window?', 'Em mở cửa sổ được không ạ?'],
      ['May I borrow a pen, please?', 'Cho em mượn cây bút được không ạ?'],
      ['Can I change my seat?', 'Em đổi chỗ ngồi được không ạ?'],
      ['May I go to the nurse\'s office?', 'Em xin phép xuống phòng y tế ạ?'],
      ['May I leave early today?', 'Hôm nay em xin phép về sớm ạ?'],
      ['May I turn on the fan?', 'Em bật quạt được không ạ?'],
      ['May I go out?', 'Em xin phép ra ngoài ạ?'],
      ['May I ask a question?', 'Em xin phép hỏi một câu ạ?'],
      ['Can I borrow your pen?', 'Cho mình mượn bút của bạn được không?'],
      ['May I sit here?', 'Em ngồi đây được không ạ?'],
      ['May I close the door?', 'Em đóng cửa được không ạ?'],
      ['May I clean the board?', 'Em lau bảng được không ạ?'],
      ['May I use the calculator?', 'Em dùng máy tính cầm tay được không ạ?'],
      ['May I use my phone to look up a word?', 'Em dùng điện thoại để tra từ được không ạ?'],
      ['May I work with my partner?', 'Em làm cùng bạn bên cạnh được không ạ?'],
      ['May I take a photo of the board?', 'Em chụp ảnh bảng được không ạ?'],
      ['May I hand in my work later?', 'Em nộp bài sau được không ạ?'],
      ['May I speak in Vietnamese?', 'Em nói bằng tiếng Việt được không ạ?']
    ] },
    { id: 'hoi-gv', ico: '❓', vi: 'Nhờ thầy cô giải thích', items: [
      ['Could you repeat that, please?', 'Thầy/cô nhắc lại giúp em được không ạ?'],
      ['I don\'t understand.', 'Em chưa hiểu ạ.'],
      ['Could you speak more slowly, please?', 'Thầy/cô nói chậm hơn một chút được không ạ?'],
      ['What does this word mean?', 'Từ này có nghĩa là gì ạ?'],
      ['How do you spell that?', 'Từ đó đánh vần thế nào ạ?'],
      ['How do you say this in English?', 'Cái này nói bằng tiếng Anh thế nào ạ?'],
      ['Could you explain it again, please?', 'Thầy/cô giải thích lại giúp em được không ạ?'],
      ['Which page are we on?', 'Chúng ta đang ở trang nào ạ?'],
      ['Could you give us an example?', 'Thầy/cô cho chúng em một ví dụ được không ạ?'],
      ['Can you say it again, please?', 'Thầy/cô nói lại giúp em được không ạ?'],
      ['Can you help me, please?', 'Thầy/cô giúp em với được không ạ?'],
      ['Can you speak slowly, please?', 'Thầy/cô nói chậm giúp em được không ạ?'],
      ['Could you write it on the board, please?', 'Thầy/cô viết lên bảng giúp em được không ạ?'],
      ['How do you read this formula?', 'Công thức này đọc thế nào ạ?'],
      ['How do you pronounce this word?', 'Từ này phát âm thế nào ạ?'],
      ['Is this correct?', 'Như thế này đúng chưa ạ?'],
      ['What should we do now?', 'Bây giờ chúng em làm gì ạ?'],
      ['Can you show me how to do it?', 'Thầy/cô chỉ em cách làm được không ạ?'],
      ['Could you explain this step, please?', 'Thầy/cô giải thích bước này giúp em được không ạ?'],
      ['I don\'t know this word.', 'Em chưa biết từ này ạ.']
    ] },
    { id: 'tra-loi', ico: '💬', vi: 'Trả lời câu hỏi', items: [
      ['I think the answer is B.', 'Em nghĩ đáp án là B ạ.'],
      ['I\'m not sure, but I think it\'s ten.', 'Em không chắc, nhưng em nghĩ là mười ạ.'],
      ['Could I have a moment to think?', 'Cho em một chút thời gian suy nghĩ được không ạ?'],
      ['May I answer the question?', 'Em xin phép trả lời câu hỏi ạ?'],
      ['I agree with you because it is correct.', 'Em đồng ý với bạn vì điều đó đúng.'],
      ['I disagree. I think it is different.', 'Em không đồng ý. Em nghĩ nó khác.'],
      ['I have a question.', 'Em có một câu hỏi ạ.'],
      ['Sorry, I don\'t know.', 'Xin lỗi, em không biết ạ.'],
      ['Yes, I do.', 'Vâng, có ạ.'],
      ['No, I don\'t.', 'Không ạ.'],
      ['I\'m ready.', 'Em sẵn sàng rồi ạ.'],
      ['I\'ve finished.', 'Em làm xong rồi ạ.'],
      ['I know the answer.', 'Em biết đáp án ạ.'],
      ['The answer is ten.', 'Đáp án là mười ạ.'],
      ['I think so too.', 'Em cũng nghĩ vậy ạ.'],
      ['I got the same answer.', 'Em cũng ra đáp án như vậy ạ.'],
      ['Can I try again?', 'Em thử lại được không ạ?'],
      ['Let me explain my answer.', 'Để em giải thích câu trả lời ạ.'],
      ['I need more time, please.', 'Cho em thêm thời gian ạ.'],
      ['Therefore, the answer is five.', 'Vì vậy, đáp án là năm ạ.']
    ] },
    { id: 'nhom', ico: '🤝', vi: 'Làm việc nhóm', items: [
      ['Let\'s work together.', 'Chúng ta cùng làm nhé.'],
      ['Who wants to start?', 'Ai muốn bắt đầu trước?'],
      ['It\'s your turn.', 'Đến lượt bạn.'],
      ['Can I share my idea?', 'Mình chia sẻ ý kiến được không?'],
      ['Let\'s compare our answers.', 'Chúng ta so sánh đáp án nhé.'],
      ['Shall we divide the tasks?', 'Chúng ta chia việc nhé?'],
      ['I\'ll present for our group.', 'Mình sẽ thuyết trình cho nhóm.'],
      ['Great idea!', 'Ý hay đấy!'],
      ['Could you help me, please?', 'Bạn giúp mình với được không?'],
      ['What do you think?', 'Bạn nghĩ sao?'],
      ['I agree with you.', 'Mình đồng ý với bạn.'],
      ['I have another idea.', 'Mình có ý khác.'],
      ['Can you explain your idea?', 'Bạn giải thích ý của bạn được không?'],
      ['Who will take notes?', 'Ai sẽ ghi chép?'],
      ['I\'ll write and you speak.', 'Mình viết, bạn nói nhé.'],
      ['Let\'s check our work.', 'Chúng ta kiểm tra lại bài nhé.'],
      ['Are you done?', 'Bạn làm xong chưa?'],
      ['We need five more minutes.', 'Nhóm em cần thêm năm phút ạ.'],
      ['We have finished.', 'Nhóm em làm xong rồi ạ.'],
      ['Good job, team!', 'Cả nhóm làm tốt lắm!']
    ] },
    { id: 'tin', ico: '💻', vi: 'Giờ Tin học', items: [
      ['My computer won\'t turn on.', 'Máy tính của em không bật lên được ạ.'],
      ['The program is not responding.', 'Chương trình không phản hồi ạ.'],
      ['How do I save the file?', 'Em lưu tệp thế nào ạ?'],
      ['I lost my work.', 'Em bị mất bài làm ạ.'],
      ['Could you check my code, please?', 'Thầy/cô xem giúp mã của em được không ạ?'],
      ['The Internet isn\'t working.', 'Mạng Internet không dùng được ạ.'],
      ['I got an error message.', 'Máy báo lỗi cho em ạ.'],
      ['Which button should I click?', 'Em nên bấm nút nào ạ?'],
      ['May I turn on the computer?', 'Em bật máy tính được không ạ?'],
      ['I can\'t log in.', 'Em không đăng nhập được ạ.'],
      ['I forgot my password.', 'Em quên mật khẩu ạ.'],
      ['I can\'t open this file.', 'Em không mở được tệp này ạ.'],
      ['Where is my folder?', 'Thư mục của em ở đâu ạ?'],
      ['The mouse is not working.', 'Chuột không hoạt động ạ.'],
      ['My screen is black.', 'Màn hình của em bị đen ạ.'],
      ['How do I print this page?', 'Em in trang này thế nào ạ?'],
      ['How do I insert a picture?', 'Em chèn hình thế nào ạ?'],
      ['Can I search on the Internet?', 'Em tìm trên Internet được không ạ?'],
      ['I saved my file.', 'Em lưu tệp rồi ạ.'],
      ['I found the error.', 'Em tìm ra lỗi rồi ạ.']
    ] },
    { id: 'toan', ico: '📐', vi: 'Giờ Toán', items: [
      ['Could you show us the steps?', 'Thầy/cô chỉ cho chúng em các bước được không ạ?'],
      ['I got a different answer.', 'Em ra đáp án khác ạ.'],
      ['May I write it on the board?', 'Em lên bảng viết được không ạ?'],
      ['Is this formula correct?', 'Công thức này đúng không ạ?'],
      ['Let me check my calculation.', 'Để em kiểm tra lại phép tính.'],
      ['What is the next step?', 'Bước tiếp theo là gì ạ?'],
      ['I made a mistake with the sign.', 'Em nhầm dấu ạ.'],
      ['Could you draw the figure again?', 'Thầy/cô vẽ lại hình được không ạ?'],
      ['First, we write the formula.', 'Đầu tiên, ta viết công thức.'],
      ['Then we substitute the numbers.', 'Sau đó, ta thay số vào.'],
      ['The answer is x equals two.', 'Đáp án là x bằng hai.'],
      ['Both sides are equal.', 'Hai vế bằng nhau.'],
      ['The two angles are equal.', 'Hai góc bằng nhau.'],
      ['How do we calculate this?', 'Phép này tính thế nào ạ?'],
      ['I used a calculator.', 'Em đã dùng máy tính cầm tay ạ.'],
      ['I don\'t know how to start.', 'Em chưa biết bắt đầu từ đâu ạ.'],
      ['Do we need to round the answer?', 'Có cần làm tròn đáp án không ạ?'],
      ['I drew the graph.', 'Em vẽ đồ thị rồi ạ.'],
      ['I checked my answer again.', 'Em kiểm tra lại đáp án rồi ạ.'],
      ['Can we solve it in another way?', 'Có thể giải theo cách khác không ạ?']
    ] },
    { id: 'khtn', ico: '🔬', vi: 'Giờ Khoa học tự nhiên', items: [
      ['May I use the microscope?', 'Em dùng kính hiển vi được không ạ?'],
      ['Which chemical should I add?', 'Em nên thêm hóa chất nào ạ?'],
      ['The result is different from the expected one.', 'Kết quả khác với dự đoán ạ.'],
      ['Shall I record the data?', 'Em ghi lại số liệu nhé?'],
      ['Be careful, it is hot.', 'Cẩn thận, nó nóng đấy.'],
      ['I will write down the observation.', 'Em sẽ ghi lại quan sát.'],
      ['Can we repeat the experiment?', 'Chúng ta làm lại thí nghiệm được không ạ?'],
      ['I need to wear safety goggles.', 'Em cần đeo kính bảo hộ.'],
      ['I predict that the water will boil.', 'Em dự đoán nước sẽ sôi.'],
      ['We observed a colour change.', 'Chúng em quan sát thấy sự đổi màu.'],
      ['I see bubbles in the test tube.', 'Em thấy bọt khí trong ống nghiệm.'],
      ['The temperature is going up.', 'Nhiệt độ đang tăng lên.'],
      ['What materials do we need?', 'Chúng em cần những dụng cụ gì ạ?'],
      ['How do we measure it?', 'Đo cái này thế nào ạ?'],
      ['First, we heat the water.', 'Đầu tiên, chúng em đun nước.'],
      ['Our results are different.', 'Kết quả của chúng em khác nhau.'],
      ['This graph shows our results.', 'Đồ thị này cho thấy kết quả của chúng em.'],
      ['This happened because it was heated.', 'Điều này xảy ra vì nó được đun nóng.'],
      ['The glass is broken, teacher.', 'Thầy/cô ơi, cốc bị vỡ rồi ạ.'],
      ['We have cleaned the table.', 'Chúng em dọn bàn xong rồi ạ.']
    ] },
    { id: 'cam-on', ico: '🙏', vi: 'Cảm ơn và xin lỗi', items: [
      ['Thank you for your help.', 'Cảm ơn thầy/cô/bạn đã giúp đỡ.'],
      ['Thank you very much, teacher.', 'Em cảm ơn thầy/cô nhiều ạ.'],
      ['I\'m sorry for interrupting.', 'Em xin lỗi vì đã ngắt lời ạ.'],
      ['Excuse me, teacher.', 'Thưa thầy/cô ạ.'],
      ['That was a good explanation.', 'Đó là một lời giải thích rất hay.'],
      ['No problem.', 'Không có gì.'],
      ['I\'m sorry. It won\'t happen again.', 'Em xin lỗi. Em sẽ không tái phạm ạ.'],
      ['You\'re welcome.', 'Không có gì đâu.'],
      ['Here you are.', 'Của thầy/cô/bạn đây ạ.'],
      ['Thanks a lot.', 'Cảm ơn nhiều nhé.'],
      ['Thank you for waiting.', 'Cảm ơn thầy/cô/bạn đã chờ.'],
      ['Thank you for your time.', 'Cảm ơn thầy/cô đã dành thời gian ạ.'],
      ['Thank you for explaining.', 'Em cảm ơn thầy/cô đã giải thích ạ.'],
      ['That\'s very kind of you.', 'Bạn tốt quá.'],
      ['I\'m sorry, it was my mistake.', 'Em xin lỗi, đó là lỗi của em.'],
      ['I\'m sorry for the noise.', 'Em xin lỗi vì đã làm ồn ạ.'],
      ['I\'m sorry, I didn\'t hear you.', 'Xin lỗi, em chưa nghe rõ ạ.'],
      ['That\'s OK.', 'Không sao đâu.'],
      ['Don\'t worry about it.', 'Đừng bận tâm nhé.'],
      ['After you.', 'Mời bạn trước.']
    ] },
    { id: 'suc-khoe', ico: '🌡️', vi: 'Cảm xúc và sức khoẻ', items: [
      ['I\'m happy.', 'Em vui ạ.'],
      ['I\'m tired.', 'Em mệt ạ.'],
      ['I feel sick.', 'Em thấy không khoẻ ạ.'],
      ['I have a headache.', 'Em bị đau đầu ạ.'],
      ['Are you OK?', 'Bạn có ổn không?'],
      ['I\'m excited.', 'Em rất háo hức ạ.'],
      ['I\'m nervous.', 'Em hồi hộp ạ.'],
      ['I\'m worried about the test.', 'Em lo về bài kiểm tra ạ.'],
      ['I\'m proud of our group.', 'Em tự hào về nhóm mình.'],
      ['I\'m hungry.', 'Em đói ạ.'],
      ['I\'m thirsty.', 'Em khát nước ạ.'],
      ['I\'m cold.', 'Em lạnh ạ.'],
      ['It\'s too hot in here.', 'Trong này nóng quá ạ.'],
      ['I have a cold.', 'Em bị cảm ạ.'],
      ['I have a stomachache.', 'Em bị đau bụng ạ.'],
      ['I have a toothache.', 'Em bị đau răng ạ.'],
      ['I hurt my hand.', 'Em bị đau tay ạ.'],
      ['I need to take a rest.', 'Em cần nghỉ một chút ạ.'],
      ['My friend is not well.', 'Bạn em không được khoẻ ạ.'],
      ['I feel better now.', 'Em thấy đỡ hơn rồi ạ.']
    ] },
    { id: 'ra-choi', ico: '⚽', vi: 'Ra chơi và chúc mừng', items: [
      ['Let\'s play together.', 'Mình cùng chơi nhé.'],
      ['Whose turn is it?', 'Đến lượt ai rồi?'],
      ['Happy birthday!', 'Chúc mừng sinh nhật!'],
      ['Happy New Year!', 'Chúc mừng năm mới!'],
      ['Congratulations!', 'Chúc mừng bạn!'],
      ['Do you want to play?', 'Bạn muốn chơi không?'],
      ['Can I join you?', 'Mình chơi cùng được không?'],
      ['Let\'s play football.', 'Mình chơi đá bóng nhé.'],
      ['Let\'s go to the library.', 'Mình đến thư viện nhé.'],
      ['Let\'s have lunch together.', 'Mình cùng ăn trưa nhé.'],
      ['Wait for me!', 'Chờ mình với!'],
      ['What do you do after school?', 'Sau giờ học bạn làm gì?'],
      ['What\'s your favourite subject?', 'Bạn thích môn nào nhất?'],
      ['I like science.', 'Mình thích môn khoa học.'],
      ['See you after school.', 'Hẹn gặp bạn sau giờ học.'],
      ['Good luck!', 'Chúc may mắn!'],
      ['You did a great job.', 'Bạn làm tuyệt lắm.'],
      ['Have fun!', 'Chơi vui nhé!'],
      ['Happy Teachers\' Day!', 'Chúc mừng Ngày Nhà giáo Việt Nam!'],
      ['Happy Women\'s Day!', 'Chúc mừng ngày Phụ nữ!']
    ] }
  ];

  const C = window.CauLop;
  const norm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
  /* Mỗi câu nhớ khoá tiến độ gốc (nhóm + số thứ tự), nên sắp xếp lại không mất phần đã thuộc. */
  const HINH = { chao: ['em-chao', 205], 'xin-phep': ['xin-phep', 32], 'hoi-gv': ['hoi-gv', 265], 'tra-loi': ['tra-loi', 150], nhom: ['em-nhom', 48], tin: ['tin', 225], toan: ['toan', 350], khtn: ['khtn', 170], 'cam-on': ['cam-on', 335], 'suc-khoe': ['suc-khoe', 190], 'ra-choi': ['ra-choi', 100] };
  const ve = (k, cls) => (window.HinhVe ? window.HinhVe.canh(k, cls) : '');
  let CACHE = null;
  function tabs() {
    if (CACHE) return CACHE;
    const P = (window.Phrases && window.Phrases.groups) || [], seen = {}, G = C.luc.map((l) => ({ id: l[0], vi: l[1], ico: l[2], hinh: l[0], mau: l[3], cu: l[4], items: [], ngay: 0 }));
    const make = (g, it, i) => ({ en: it[0], vi: it[1], keys: ['thay.' + g.id + '.' + i], lv: window.Phrases.levelOf(it) });
    const all = []; G.forEach((m) => P.filter((g) => m.cu.indexOf(g.id) >= 0).forEach((g) => g.items.forEach((it, i) => all.push([m, make(g, it, i)]))));
    const put = (m, x) => { const n = norm(x.en); if (seen[n]) { if (seen[n] !== x) seen[n].keys = seen[n].keys.concat(x.keys); return; } seen[n] = x; m.items.push(x); };
    C.luc.forEach((l, k) => { l[5].forEach((en) => { const f = all.find((a) => a[0] === G[k] && a[1].en === en) || all.find((a) => a[1].en === en); if (f) put(G[k], f[1]); }); G[k].ngay = G[k].items.length; });
    /* Câu gần như trùng nhau: gộp khoá tiến độ vào câu chính, không hiện hai lần. */
    Object.keys(C.gop).forEach((a) => { const m = seen[norm(C.gop[a])] || (all.find((f) => f[1].en === C.gop[a]) || [])[1], n = norm(a); if (!m) return; all.filter((f) => norm(f[1].en) === n).forEach((f) => { if (m.keys.indexOf(f[1].keys[0]) < 0) m.keys = m.keys.concat(f[1].keys); f[2] = 1; }); });
    C.luc.forEach((l, k) => (l[6] || []).forEach((en) => { const f = all.find((a) => a[1].en === en); if (f && !f[2]) put(G[k], f[1]); }));
    ['A2', 'B1', 'B2'].forEach((lv) => all.forEach((a) => { if (!a[2] && a[1].lv.lv === lv) put(a[0], a[1]); }));
    CACHE = { em: { vi: 'Học sinh', g: STUDENT.map((g) => ({ id: g.id, vi: g.vi, ico: g.ico, hinh: HINH[g.id][0], mau: HINH[g.id][1], items: g.items.map((it, i) => ({ en: it[0], vi: it[1], keys: ['em.' + g.id + '.' + i] })) })) }, thay: { vi: 'Giáo viên', g: G } };
    return CACHE;
  }
  const findG = (tab, gid) => tabs()[tab].g.find((x) => x.id === gid || (x.cu && x.cu.indexOf(gid) >= 0));
  const flat = (tab) => tabs()[tab].g.reduce((a, g) => a.concat(g.items.map((x, i) => ({ x: x, g: g, i: i }))), []);
  const byEn = (tab, en) => flat(tab).find((r) => r.x.en === en);

  let H = null;
  const PREF = 'eduverse.noi';
  const pref = () => { let o = {}; try { o = JSON.parse(window.localStorage.getItem(PREF) || '{}') || {}; } catch (e) { o = {}; } return { doc: o.doc || {}, tieng: o.tieng !== false, ipa: o.ipa, tab: o.tab === 'thay' ? 'thay' : 'em', dem: o.dem || {} }; };
  const setPref = (o) => { try { window.localStorage.setItem(PREF, JSON.stringify(o)); } catch (e) { /* bỏ qua */ } };
  const showDoc = (tab) => { const d = pref().doc[tab]; return d === undefined ? tab === 'thay' : d; };   /* thầy cô: bật sẵn; học sinh: tự bật */
  const load = () => { try { const o = JSON.parse(window.localStorage.getItem(KEY) || '{}'); return { k: o.k || {}, d: o.d || '' }; } catch (e) { return { k: {}, d: '' }; } };
  const save = (o) => { try { window.localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* bỏ qua */ } };
  const known = (x) => { const k = load().k; return x.keys.some((q) => k[q]); };
  function mark(x, on) {
    const o = load(); if (on) { if (!x.keys.some((q) => o.k[q])) o.k[x.keys[0]] = 1; } else x.keys.forEach((q) => { delete o.k[q]; }); save(o);
    if (on && Object.keys(o.k).length >= 50 && window.Coins && window.Coins.unlockHidden) window.setTimeout(() => window.Coins.unlockHidden('polyglot'), 300);
  }
  const countKnown = (g) => g.items.filter(known).length;
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  function shell(inner, extra) {
    H.app.innerHTML = H.nav(null) + '<main id="main" class="shop soc tk' + (extra ? ' ' + extra : '') + '">' + inner + '</main>';
    window.scrollTo(0, 0);
  }
  const ring = (a, b) => { const p = b ? Math.round(a / b * 100) : 0; return '<div class="tk__pg" role="img" aria-label="Đã thuộc ' + a + ' trên ' + b + ' câu"><i style="width:' + p + '%"></i></div>'; };

  const TO = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';
  const sayOf = (en) => en.replace(/\.\.\./g, ' ').replace(/\//g, ', ');
  /* Cách đọc: bản nháp soạn tay trong cau-lop.js; câu chưa có thì lấy cách đọc tự sinh (js/data/doc-viet.js). */
  const docOf = (en) => C.doc(en) || (window.SpeakCheck && window.SpeakCheck.vietOnly ? window.SpeakCheck.vietOnly(en.replace(/\.\.\./g, ' ')) : '');
  /* Hai loại phiên âm: IPA (theo giọng Anh – Anh hoặc Anh – Mỹ đang chọn) và cách đọc kiểu Việt. Mỗi loại bật, tắt riêng. */
  const ipaHTML = (en) => { const e = window.PhienDich ? window.PhienDich.gach(en) : en, d = window.PhienDich ? window.PhienDich.ipa(e, window.GiongDoc ? window.GiongDoc.giong() : 'en-GB') : ''; return d ? '<span class="cn__ipa" data-ipa="' + esc(e) + '">' + esc(d) + '</span>' : ''; };
  const showIpa = (mot) => { const v = pref().ipa; return v === undefined ? !!mot : v; };   /* chưa chọn: hiện ở màn một câu, ẩn ở danh sách cho đỡ rối */
  const docHTML = (en) => { const d = docOf(en); return ipaHTML(en) + (d ? '<span class="cn__doc"><i>Đọc:</i> ' + esc(d) + '</span>' : ''); };
  const link = (tab, r) => '#/giao-tiep/' + tab + '/' + r.g.id + '/cau/' + r.i;
  /* Thẻ câu: chạm là nghe. Khi tắt tiếng, chạm là phóng to để tự đọc. */
  function card(tab, r) {
    const x = r.x, u = link(tab, r), t = '<span class="cn__loa" aria-hidden="true">' + SPK + '</span><span class="cn__t"><b lang="en">' + esc(x.en) + '</b><span class="cn__vi">' + esc(x.vi) + '</span>' + docHTML(x.en) + '</span>';
    return '<li class="cn' + (tab === 'em' && known(x) ? ' is-k' : '') + '">' + (pref().tieng ? '<button type="button" class="cn__p" data-say="' + esc(sayOf(x.en)) + '" data-nc="' + esc(x.en) + '">' + t + '</button>' : '<a class="cn__p" href="' + u + '" data-nc="' + esc(x.en) + '">' + t + '</a>') +
      '<a class="cn__to" href="' + u + '">' + TO + '<span>' + (tab === 'thay' ? 'Phóng to' : 'Luyện nói') + '</span></a></li>';
  }
  const list = (tab, rs) => '<ul class="cn-l">' + rs.map((r) => card(tab, r)).join('') + '</ul>';
  const opts = (tab) => '<p class="cn-tuy"><button type="button" data-nc-tuy="doc" aria-pressed="' + showDoc(tab) + '">Đọc kiểu Việt</button><button type="button" data-nc-tuy="ipa" aria-pressed="' + showIpa() + '">Phiên âm IPA</button><button type="button" data-nc-tuy="tieng" aria-pressed="' + pref().tieng + '">Phát tiếng</button></p>';
  function wire(tab, again) {
    const m = $('.tk'); m.classList.toggle('is-doc', showDoc(tab)); m.classList.toggle('is-ipa', showIpa());
    m.onclick = (e) => {
      const o = e.target.closest('[data-nc-tuy]');
      if (o) { const p = pref(), k = o.getAttribute('data-nc-tuy'); if (k === 'doc') { p.doc[tab] = !showDoc(tab); setPref(p); o.setAttribute('aria-pressed', p.doc[tab]); m.classList.toggle('is-doc', p.doc[tab]); } else if (k === 'ipa') { p.ipa = !showIpa(); setPref(p); o.setAttribute('aria-pressed', p.ipa); m.classList.toggle('is-ipa', p.ipa); } else { p.tieng = !p.tieng; setPref(p); again(); } return; }
      const c = e.target.closest('[data-nc]');
      if (c) { if (tab === 'thay') { const p = pref(), n = c.getAttribute('data-nc'); p.dem[n] = (p.dem[n] || 0) + 1; setPref(p); } $$('.cn.is-on', m).forEach((z) => z.classList.remove('is-on')); c.closest('.cn').classList.add('is-on'); }
    };
  }
  /* Tìm bằng tiếng Việt hoặc tiếng Anh, có dấu hay không dấu; chạy không cần mạng. */
  function search(tab, q) {
    const ws = norm(q).split(' ').filter(Boolean); if (!ws.length) return [];
    return flat(tab).map((r) => {
      const main = ' ' + norm(r.x.vi) + ' ' + norm(r.x.en) + ' ', hay = main + norm(r.g.vi) + ' ' + (C.tim[r.x.en] || '') + ' ';
      let d = 0; ws.forEach((w) => { if (hay.indexOf(' ' + w) >= 0) d += main.indexOf(' ' + w + ' ') >= 0 ? 3 : 2; });
      const phrase = hay.indexOf(' ' + ws.join(' ') + ' ') >= 0;
      return { r: r, ok: ws.every((w) => hay.indexOf(' ' + w) >= 0), d: d + (phrase ? 6 : 0) + (r.g.ngay && r.i < r.g.ngay ? 2 : 0) };
    }).filter((z) => z.ok).sort((a, b) => b.d - a.d).slice(0, 12).map((z) => z.r);
  }
  function hay(tab) {
    if (tab === 'em') return C.cuu.map((e) => byEn('em', e)).filter(Boolean);
    const d = pref().dem, top = Object.keys(d).sort((a, b) => d[b] - d[a]);
    return top.concat(C.hay.filter((e) => top.indexOf(e) < 0)).map((e) => byEn('thay', e)).filter(Boolean).slice(0, 5);
  }

  function home(tab) {
    const T = tabs(), G = T[tab].g, thay = tab === 'thay', tt = G.reduce((n, g) => n + g.items.length, 0), tk = G.reduce((n, g) => n + countKnown(g), 0);
    const chip = (r) => (pref().tieng ? '<button type="button" data-say="' + esc(sayOf(r.x.en)) + '"' : '<a href="' + link(tab, r) + '"') + ' class="cn-h cn" data-nc="' + esc(r.x.en) + '"><b lang="en">' + esc(r.x.en) + '</b><span>' + esc(r.x.vi) + '</span>' + docHTML(r.x.en) + (pref().tieng ? '</button>' : '</a>');
    shell('<header class="tk__h"><h1 class="tk__t">Giao tiếp tiếng Anh trong lớp</h1></header>' +
      '<p class="tk__tabs">' + Object.keys(T).map((k) => '<a href="#/giao-tiep/' + k + '"' + (k === tab ? ' class="is-on" aria-current="page"' : '') + '>' + T[k].vi + '</a>').join('') + '</p>' +
      (window.NoiDeDich ? window.NoiDeDich.vao() : '') + '<input class="cn-tim" type="search" placeholder="' + (thay ? 'Tìm câu: trật tự, mở sách…' : 'Tìm câu: ra ngoài, không hiểu…') + '" aria-label="Tìm câu bằng tiếng Việt hoặc tiếng Anh" autocomplete="off"><div data-nc-kq aria-live="polite"></div>' +
      '<div data-nc-nha>' + (window.NoiDeDich ? window.NoiDeDich.cuaToi() : '') + '<h2 class="tk__h2">' + (thay ? 'Mẫu câu thường dùng' : 'Mẫu câu khi chưa hiểu bài') + '</h2><div class="cn-hay">' + hay(tab).map(chip).join('') + '</div>' +
      '<h2 class="tk__h2">' + (thay ? 'Chọn hoạt động trong tiết học' : 'Chọn tình huống giao tiếp') + '</h2>' +
      '<div class="tk__grid tk__grid--hinh">' + G.map((g) => '<a class="tk__c"' + ' style="--h:' + g.mau + '"' + ' href="#/giao-tiep/' + tab + '/' + g.id + '">' + (ve(g.hinh) || '<span class="tk__ci" aria-hidden="true">' + g.ico + '</span>') + '<b>' + esc(g.vi) + '</b>' + (thay ? '<small>' + g.items.length + ' câu</small>' : '<small>Thuộc ' + countKnown(g) + '/' + g.items.length + ' câu</small>' + ring(countKnown(g), g.items.length)) + '</a>').join('') + '</div>' +
      (thay ? '' : '<p class="tk__mix"><a class="btn btn--primary" href="#/giao-tiep/em/tat-ca/quiz">Luyện tập 8 câu ngẫu nhiên</a></p><p class="tk__s">Em đã thuộc ' + tk + '/' + tt + ' câu</p>') + '</div>' + opts(tab));
    wire(tab, () => home(tab)); $$('[data-nd-xoa]').forEach((b) => { b.onclick = () => { window.NoiDeDich.xoa(+b.dataset.ndXoa); home(tab); const d = $('[data-nd-cua]'); if (d) d.open = true; }; });
    const kq = $('[data-nc-kq]'), nha = $('[data-nc-nha]');
    $('.cn-tim').oninput = (e) => { const q = e.target.value.trim(), rs = search(tab, q); nha.hidden = !!q; kq.innerHTML = !q ? '' : rs.length ? list(tab, rs) : ve('hoi-gv', 'hv hv--to') + '<p class="tk__s">Chưa có câu này. Thử từ ngắn hơn, ví dụ “sách”, “nhóm”, “khen”.</p>'; };
  }

  function group(tab, gid) {
    const g = findG(tab, gid); if (!g) { window.location.hash = '#/giao-tiep/' + tab; return; }
    const base = '#/giao-tiep/' + tab + '/' + g.id, rs = g.items.map((x, i) => ({ x: x, g: g, i: i }));
    let body;
    if (tab === 'thay') {
      const more = rs.slice(g.ngay), nhom = (lv, t) => { const a = more.filter((r) => r.x.lv.lv === lv); return a.length ? '<h2 class="tk__h2">' + t + ' <small>mức ' + lv + '</small></h2>' + list(tab, a) : ''; };
      body = '<h2 class="tk__h2">Mẫu câu cơ bản</h2>' + list(tab, rs.slice(0, g.ngay)) + nhom('A2', 'Mẫu câu bổ sung') + nhom('B1', 'Mẫu câu trung cấp') + nhom('B2', 'Mẫu câu nâng cao') + '<div class="tk__bar tk__bar--1"><a class="btn btn--primary" href="' + base + '/the">Ôn 6 mẫu câu trước giờ dạy</a></div>';
    } else body = list(tab, rs) + '<div class="tk__bar"><a class="btn" href="' + base + '/the">Học bằng thẻ</a><a class="btn btn--primary" href="' + base + '/quiz">Luyện tập</a></div>';
    shell('<header class="tk__h tk__h--g"><a class="tk__back" href="#/giao-tiep/' + tab + '" aria-label="Quay lại">‹</a><h1 class="tk__t">' + esc(g.vi) + '</h1>' + ve(g.hinh, 'hv hv--dau') + '</header>' + '<p class="tk__s">' + (tab === 'em' ? 'Đã thuộc ' + countKnown(g) + '/' : '') + g.items.length + ' câu</p>' + opts(tab) + body);
    wire(tab, () => group(tab, gid));
  }

  /* ---------- Một câu, chữ thật to: giơ cho lớp xem, chiếu lên, hoặc học sinh nói thử ---------- */
  let dispose = null;
  function zoom(tab, gid, n) {
    const g = findG(tab, gid), i = Math.max(0, Math.min((g ? g.items.length : 1) - 1, parseInt(n, 10) || 0)); if (!g) { window.location.hash = '#/giao-tiep/' + tab; return; }
    const x = g.items[i], dap = C.dap[x.en], base = '#/giao-tiep/' + tab + '/' + g.id;
    /* Có nhận dạng giọng nói: nút "Nói thử" cho biết độ chuẩn (js/speak-check.js). Không có: ghi âm rồi tự nghe lại. */
    const SCK = !!(window.SpeakCheck && window.SpeakCheck.supported()), SCOK = SCK && window.SpeakCheck.consent();
    const MIC = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></svg>';
    const nut = (en) => '<button type="button" class="nz__b n3--xanh" data-say="' + esc(sayOf(en)) + '">' + SPK + 'Nghe</button><button type="button" class="nz__b n3--ngoc" data-say="' + esc(sayOf(en)) + '" data-rate="0.6">Chậm</button>';
    H.app.innerHTML = '<main id="main" class="nz tk' + (showDoc(tab) ? ' is-doc' : '') + (showIpa(true) ? ' is-ipa' : '') + '"><header class="nz__d"><a class="nz__b" href="' + base + '">Đóng</a><span>' + (i + 1) + '/' + g.items.length + '</span>' + (tab === 'em' ? '<button type="button" class="nz__b" data-ok aria-pressed="' + known(x) + '">Đã thuộc</button>' : '<span></span>') + '</header>' +
      '<section class="nz__g"><h1 lang="en">' + esc(x.en) + '</h1><p class="nz__vi">' + esc(x.vi) + '</p>' + docHTML(x.en) + '<p class="nz__n">' + nut(x.en) + '' + (SCK ? '<button type="button" class="nz__b n3--do" data-sc-say data-sc-target="' + esc(sayOf(x.en)) + '"' + (SCOK ? '' : ' disabled') + '>' + MIC + '<span>Nói thử</span></button>' : '') + '<button type="button" class="nz__b n3--do" data-thu' + (SCK ? ' hidden' : '') + '>' + MIC + '<span>Ghi âm</span></button><button type="button" class="nz__b n3--tim" data-lai hidden>Nghe lại</button></p><p class="nz__pa"><button type="button" class="nz__b" data-nc-tuy="ipa" aria-pressed="' + showIpa(true) + '">IPA</button><button type="button" class="nz__b" data-nc-tuy="doc" aria-pressed="' + showDoc(tab) + '">Kiểu Việt</button></p><p class="nz__tt" data-tt aria-live="polite"></p>' +
      (SCK ? '<div class="nz__sc" data-nz-consent>' + (SCOK ? '<label class="sc-okline"><input type="checkbox" data-sc-ok checked> Đã đồng ý nhận dạng giọng nói. Bỏ dấu tích để tắt.</label>' : window.SpeakCheck.consentHTML()) + '</div><div class="nz__sc ln-out" data-sc-out aria-live="polite"></div>' : '') +
      (dap ? '<div class="nz__dap"><p>' + (tab === 'thay' ? 'Học sinh có thể đáp' : 'Người nghe có thể đáp') + '</p>' + dap.map((d) => '<div><span><b lang="en">' + esc(d[0]) + '</b><span class="cn__vi">' + esc(d[1]) + '</span>' + docHTML(d[0]) + '</span><button type="button" class="tk__b" data-say="' + esc(d[0]) + '" aria-label="Nghe: ' + esc(d[0]) + '">' + SPK + '</button></div>').join('') + '</div>' : '') + '</section>' +
      '<footer class="nz__c"><a class="nz__b"' + (i ? ' href="' + base + '/cau/' + (i - 1) + '"' : ' aria-disabled="true"') + '>Câu trước</a><a class="nz__b nz__b--ch"' + (i < g.items.length - 1 ? ' href="' + base + '/cau/' + (i + 1) + '"' : ' href="' + base + '"') + '>' + (i < g.items.length - 1 ? 'Câu tiếp' : 'Xong') + '</a></footer></main>';
    window.scrollTo(0, 0);
    const main = $('.nz'), tt = $('[data-tt]'), thu = $('[data-thu]'), lai = $('[data-lai]');
    if (SCK) {
      window.SpeakCheck.bind(main);
      main.addEventListener('change', (e) => { if (e.target.matches('[data-sc-ok]')) { const b = $('[data-sc-say]', main); if (b) b.disabled = !e.target.checked; } });
      window.SpeakCheck.localMode('en-US').then((m) => { if (m === 'available') { const c = $('[data-nz-consent]', main); if (c) c.remove(); const b = $('[data-sc-say]', main); if (b) { b.disabled = false; b.dataset.local = '1'; } } });
      /* Nói chuẩn từ 80% (máy nghe rõ gần hết các từ): tự đánh dấu đã thuộc. Thưởng cho nói được, không phạt khi sai. */
      main.addEventListener('sc:result', (e) => { if (tab === 'em' && e.detail && e.detail.r && e.detail.r.pct >= 80 && !known(x)) { mark(x, true); const ok = $('[data-ok]'); if (ok) ok.setAttribute('aria-pressed', 'true'); } });
    }
    const ok = $('[data-ok]'); if (ok) ok.onclick = () => { const on = !known(x); mark(x, on); ok.setAttribute('aria-pressed', on); };
    $$('[data-nc-tuy]').forEach((cd) => { cd.onclick = () => { const p = pref(), k = cd.getAttribute('data-nc-tuy'), v = k === 'ipa' ? !showIpa(true) : !showDoc(tab); if (k === 'ipa') p.ipa = v; else p.doc[tab] = v; setPref(p); cd.setAttribute('aria-pressed', v); main.classList.toggle('is-' + k, v); }; });
    /* Giữ màn hình sáng khi đang giơ câu cho lớp */
    let lock = null, alive = true, rec = null, stream = null, url = '', au = null, tm = 0;
    const wake = () => { if (alive && !lock && navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then((l) => { if (!alive) { l.release(); return; } lock = l; l.addEventListener('release', () => { lock = null; }); }).catch(() => {}); };
    wake(); document.addEventListener('visibilitychange', wake);
    const key = (e) => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; const a = e.key === 'ArrowRight' || e.key === 'PageDown' ? $('.nz__c a:last-child') : e.key === 'ArrowLeft' || e.key === 'PageUp' ? $('.nz__c a[href]:first-child') : e.key === 'Escape' ? $('.nz__d a') : null; if (a) { e.preventDefault(); a.click(); } };
    document.addEventListener('keydown', key);
    const off = () => { if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; window.clearTimeout(tm); };
    /* Bản thu chỉ nằm trong bộ nhớ trang này: không lưu, không gửi đi đâu. */
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder)) thu.hidden = true;
    thu.onclick = async () => {
      if (rec && rec.state === 'recording') { rec.stop(); return; }
      if (thu.disabled) return; thu.disabled = true;
      if (window.speechSynthesis) window.speechSynthesis.cancel(); if (au) au.pause();
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { thu.disabled = false; if (alive) tt.textContent = 'Chưa dùng được micro. Hãy cho phép micro cho trang này rồi bấm lại.'; return; }
      thu.disabled = false; if (!alive) { off(); return; }
      const parts = [];
      try { rec = new window.MediaRecorder(stream); } catch (e) { off(); tt.textContent = 'Máy này không ghi âm được. Hãy nghe mẫu rồi nói theo.'; return; }
      rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      rec.onstop = () => { const type = rec.mimeType; off(); if (!alive) return; $('span', thu).textContent = 'Ghi lại'; thu.classList.remove('is-thu'); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob(parts, { type: type })); au = new Audio(url); lai.hidden = false; tt.textContent = 'Nghe lại rồi so với câu mẫu. Bản ghi chỉ nằm trên máy này, tự xoá khi chuyển câu.'; };
      rec.start(); $('span', thu).textContent = 'Dừng ghi'; thu.classList.add('is-thu'); tt.textContent = 'Đang ghi âm. Hãy đọc to câu trên.'; tm = window.setTimeout(() => { if (rec && rec.state === 'recording') rec.stop(); }, 15000);
    };
    lai.onclick = () => { if (au) { au.currentTime = 0; au.play(); } };
    dispose = () => { alive = false; dispose = null; document.removeEventListener('visibilitychange', wake); document.removeEventListener('keydown', key); if (lock) lock.release(); if (rec && rec.state === 'recording') rec.stop(); off(); if (au) au.pause(); if (url) URL.revokeObjectURL(url); };
  }
  window.addEventListener('hashchange', () => { if (dispose) dispose(); }, true);

  function cards(tab, gid) {
    const g = findG(tab, gid); if (!g) return;
    const src = tab === 'thay' ? g.items.slice(0, g.ngay) : g.items; let q = src.filter((c) => !known(c));
    const all = q.length === 0; if (all) q = src;
    q = shuffle(q); const n = q.length; let pos = 0, fl = false;
    const draw = () => {
      if (pos >= n) { shell('<header class="tk__h"><a class="tk__back" href="#/giao-tiep/' + tab + '/' + gid + '" aria-label="Quay lại">‹</a><h1 class="tk__t">Xong rồi!</h1></header><section class="tk__res">' + ve('chuc-mung', 'hv hv--to') + '<p>Bạn đã xem hết ' + n + ' thẻ.</p><p><a class="btn btn--primary" href="#/giao-tiep/' + tab + '/' + gid + '/quiz">Luyện tập</a> <a class="btn" href="#/giao-tiep/' + tab + '/' + gid + '">Về danh sách</a></p></section>'); if (window.Fx && window.Fx.confetti) window.Fx.confetti(); return; }
      const c = q[pos];
      shell('<header class="tk__h"><a class="tk__back" href="#/giao-tiep/' + tab + '/' + gid + '" aria-label="Quay lại">‹</a><h1 class="tk__t">Học bằng thẻ</h1><p class="tk__s">' + (pos + 1) + '/' + n + (all ? ', ôn lại' : '') + '</p>' + ring(pos, n) + '</header>' +
        '<button type="button" class="tk__card' + (fl ? ' is-flip' : '') + '" data-flip aria-label="Bấm để lật thẻ">' +
        (fl ? '<b class="en tk__en" lang="en">' + esc(c.en) + '</b><span class="tk__vi2">' + esc(c.vi) + '</span>' + (showDoc(tab) ? docHTML(c.en) : '') : '<span class="tk__hint">Nói tiếng Anh thế nào?</span><b class="tk__vq">' + esc(c.vi) + '</b><span class="tk__tap">Bấm để lật thẻ</span>') + '</button>' +
        (fl ? '<div class="tk__act"><button type="button" class="tk__b tk__b--lg" data-say="' + esc(sayOf(c.en)) + '" aria-label="Nghe">' + SPK + '</button><button type="button" class="btn" data-no>Chưa thuộc</button><button type="button" class="btn btn--primary" data-yes>Đã thuộc</button></div>' : ''));
      $('[data-flip]').onclick = () => { fl = true; draw(); const s = $('[data-say]'); if (s) s.click(); };
      const y = $('[data-yes]'), no = $('[data-no]');
      if (y) y.onclick = () => { mark(c, true); pos++; fl = false; draw(); };
      if (no) no.onclick = () => { mark(c, false); pos++; fl = false; draw(); };
    };
    draw();
  }

  function quiz(tab, gid) {
    const everything = flat(tab).map((r) => r.x), g = gid === 'tat-ca' ? null : findG(tab, gid), pool = g ? g.items : everything; if (gid !== 'tat-ca' && !g) return;
    const N = Math.min(8, pool.length);
    const qs = shuffle(pool).slice(0, N).map((it, k) => {
      const listen = k % 2 === 1;
      const key = listen ? 'vi' : 'en';
      const wrong = shuffle(Array.from(new Set(everything.filter((x) => x.en !== it.en && x.vi !== it.vi).map((x) => x[key])))).slice(0, 3);
      return { it: it, listen: listen, ans: it[key], opts: shuffle([it[key]].concat(wrong)) };
    });
    let pos = 0, score = 0, streak = 0;
    const back = '#/giao-tiep/' + tab + (gid === 'tat-ca' ? '' : '/' + gid);
    const step = () => {
      if (pos >= qs.length) { finish(); return; }
      const q = qs[pos];
      shell('<header class="tk__h"><a class="tk__back" href="' + back + '" aria-label="Thoát">×</a><h1 class="tk__t">Luyện tập</h1><p class="tk__s">' + (pos + 1) + '/' + qs.length + (streak >= 2 ? ', đúng liền ' + streak : '') + '</p>' + ring(pos, qs.length) + '</header>' +
        '<section class="tk__q">' + (q.listen ? '<p class="tk__hint">Nghe và chọn nghĩa đúng</p><button type="button" class="tk__b tk__b--lg" data-say="' + esc(sayOf(q.it.en)) + '" aria-label="Nghe câu">' + SPK + '</button>' : '<p class="tk__hint">Chọn câu tiếng Anh đúng</p><b class="tk__vq">' + esc(q.it.vi) + '</b>') +
        '<div class="tk__o">' + q.opts.map((o, j) => '<button type="button" class="btn tk__op' + (q.listen ? '' : ' en') + '" data-o="' + j + '"' + (q.listen ? '' : ' lang="en"') + '>' + esc(o) + '</button>').join('') + '</div></section>');
      if (q.listen) { const s = $('[data-say]'); if (s) window.setTimeout(() => s.click(), 250); }
      $$('.tk__op').forEach((b) => {
        b.onclick = () => {
          const ok = q.opts[Number(b.dataset.o)] === q.ans;
          $$('.tk__op').forEach((x) => { x.disabled = true; if (q.opts[Number(x.dataset.o)] === q.ans) x.classList.add('is-ok'); });
          if (ok) { score++; streak++; mark(q.it, true); } else { streak = 0; b.classList.add('is-bad'); }
          if (!q.listen) { const s = document.createElement('button'); s.setAttribute('data-say', sayOf(q.it.en)); s.hidden = true; document.body.appendChild(s); s.click(); s.remove(); }
          window.setTimeout(() => { pos++; step(); }, ok ? 700 : 1500);
        };
      });
    };
    function finish() {
      let bonus = '';
      if (score === qs.length && qs.length >= 8 && window.Coins && window.Coins.unlockHidden) window.setTimeout(() => window.Coins.unlockHidden('smooth'), 600);
      if (score === qs.length && qs.length >= 5) {
        const o = load(), today = new Date().toISOString().slice(0, 10);
        if (o.d !== today && window.Coins && window.Coins.addBonus) { o.d = today; save(o); window.Coins.addBonus(5); bonus = ''; }
        if (window.Fx && window.Fx.confetti) window.Fx.confetti();
      }
      shell('<header class="tk__h"><a class="tk__back" href="' + back + '" aria-label="Quay lại">‹</a><h1 class="tk__t">Kết quả</h1></header><section class="tk__res">' + ve(score >= qs.length * 0.6 ? 'chuc-mung' : 'co-gang', 'hv hv--to') + '<p>' + (score === qs.length ? 'Tuyệt vời, đúng hết!' : score >= qs.length * 0.6 ? 'Em làm tốt lắm!' : 'Cố lên, làm lại một lượt nhé!') + '</p><p class="tk__score">' + score + '/' + qs.length + '</p>' + bonus +
        '<p><button type="button" class="btn btn--primary" data-again>Làm lại</button> <a class="btn" href="' + back + '">Xong</a></p></section>');
      $('[data-again]').onclick = () => quiz(tab, gid);
    }
    step();
  }

  function render(parts, helpers) {
    H = helpers; if (dispose) dispose();
    if (parts[1] === 'phien' && window.NoiDeDich) { const f = window.NoiDeDich.mo(H, parts); dispose = () => { dispose = null; f(); }; return; }   /* xét trước: giá trị khác "thay" bị coi là "em" */
    const tab = parts[1] === 'thay' ? 'thay' : 'em';
    if (!parts[1]) { home(pref().tab); return; }
    if (pref().tab !== tab) { const p = pref(); p.tab = tab; setPref(p); }
    if (!parts[2]) { home(tab); return; }
    if (parts[3] === 'cau') { zoom(tab, parts[2], parts[4]); return; }
    if (parts[3] === 'the') { cards(tab, parts[2]); return; }
    if (parts[3] === 'quiz') { quiz(tab, parts[2]); return; }
    group(tab, parts[2]);
  }
  /* Thư viện cho "Nói để dịch": câu gốc của hai vai, thêm câu đáp trong CauLop.dap (người đáp là vai kia) */
  let GOC = null, TV = null;
  function cauGoc() {
    if (GOC) return GOC; GOC = []; const co = {}, them = (en, vi, vai) => { const k = vai + '|' + en; if (!co[k]) { co[k] = 1; GOC.push({ en: en, vi: vi, vai: vai }); } };
    STUDENT.forEach((g) => g.items.forEach((x) => them(x[0], x[1], 'em'))); ((window.Phrases && window.Phrases.groups) || []).forEach((g) => g.items.forEach((x) => them(x[0], x[1], 'thay')));
    Object.keys(C.dap).forEach((en) => { const vai = co['thay|' + en] ? 'em' : 'thay'; C.dap[en].forEach((d) => them(d[0], d[1], vai)); }); (C.them || []).forEach((x) => them(x[1], x[2], x[0])); return GOC;
  }
  const thuVien = () => TV || (TV = window.PhienDich.lap(cauGoc(), C.khac, C.dien, C.gop));
  window.Talk = { render: render, tabs: tabs, search: search, cauGoc: cauGoc, thuVien: thuVien, docViet: (en) => docOf(window.PhienDich ? window.PhienDich.chuSo(en) : en), vai: () => pref().tab, datVai: (v) => { const p = pref(); p.tab = v; setPref(p); } };
})();

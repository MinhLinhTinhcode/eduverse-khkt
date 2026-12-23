/* ==========================================================================
   GÓC GIAO TIẾP CỦA GIÁO VIÊN (Teacher Communication Corner)
   --------------------------------------------------------------------------
   Câu lệnh tiếng Anh dùng trong lớp song ngữ, chia theo tình huống. Mỗi câu
   có nút loa dùng chung bộ phát âm của sách ([data-say], Web Speech API, theo
   giọng Anh/Mỹ chọn trên thanh công cụ), nên chạy ngoại tuyến.

   Thêm câu mới: thêm một dòng [en, vi] vào nhóm tương ứng trong GROUPS.
   Dấu "..." trong câu là chỗ giáo viên điền (số trang, tên học sinh…).
   Giao diện: Phrases.panel() trả HTML, Phrases.mount(root) gắn lọc/tìm kiếm.
   ========================================================================== */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

  const GROUPS = [
    { id: 'mo-dau', vi: 'Bắt đầu tiết học', items: [
      ['Good morning, everyone. Please take your seats.', 'Chào cả lớp. Mời các em ngồi vào chỗ.'],
      ['Let\'s get started.', 'Chúng ta bắt đầu nhé.'],
      ['Who is absent today?', 'Hôm nay ai vắng?'],
      ['Today we are going to learn about...', 'Hôm nay chúng ta sẽ học về...'],
      ['The aim of this lesson is to...', 'Mục tiêu của bài học này là...'],
      ['Let\'s review what we learned last time.', 'Cùng ôn lại bài lần trước nhé.'],
      ['Good morning, class!', 'Cô/thầy chào cả lớp!'],
      ['Nice to see you.', 'Rất vui được gặp các em.'],
      ['Who\'s absent today?', 'Hôm nay bạn nào vắng?'],
      ['Everyone is here.', 'Cả lớp có mặt đủ.'],
      ['Let\'s start our lesson.', 'Chúng ta bắt đầu bài học nhé.']
    ] },
    { id: 'sach', vi: 'Làm việc với sách', items: [
      ['Let\'s open your book to page...', 'Chúng ta mở sách đến trang...'],
      ['Look at the picture on page...', 'Hãy nhìn hình ở trang...'],
      ['Read the text silently.', 'Đọc thầm đoạn văn.'],
      ['Read it aloud, please.', 'Em đọc to lên nhé.'],
      ['Underline the key words.', 'Gạch chân các từ khoá.'],
      ['Click on the underlined word to see its meaning.', 'Bấm vào từ gạch chân để xem nghĩa.'],
      ['Listen and repeat after me.', 'Nghe và đọc theo cô/thầy.'],
      ['Open your books to page 10.', 'Các em mở sách trang 10.'],
      ['Take out your notebooks.', 'Các em lấy vở ra.'],
      ['Repeat after me.', 'Các em đọc theo cô/thầy.'],
      ['Write it down.', 'Các em ghi vào vở.']
    ] },
    { id: 'hoi-dap', vi: 'Hỏi và trả lời', items: [
      ['Raise your hand if you know the answer.', 'Ai biết đáp án thì giơ tay.'],
      ['Can anyone tell me...?', 'Có em nào cho cô/thầy biết... không?'],
      ['Who would like to try?', 'Em nào muốn thử?'],
      ['What do you think?', 'Em nghĩ sao?'],
      ['Do you have any questions?', 'Các em có câu hỏi nào không?'],
      ['Could you say that again, please?', 'Em nói lại được không?'],
      ['What does this word mean?', 'Từ này nghĩa là gì?'],
      ['How do you say it in English?', 'Nói điều này bằng tiếng Anh thế nào?'],
      ['How do you spell it?', 'Từ này đánh vần thế nào?'],
      ['Who can answer?', 'Bạn nào trả lời được?'],
      ['Explain your answer.', 'Em giải thích câu trả lời nhé.'],
      ['Are you OK?', 'Em có ổn không?'],
      ['Go and see the school nurse.', 'Em xuống phòng y tế nhé.']
    ] },
    { id: 'khen', vi: 'Khen và động viên', items: [
      ['Well done!', 'Làm tốt lắm!'],
      ['Great job. That\'s correct.', 'Giỏi lắm. Đúng rồi.'],
      ['Good try. Let\'s look at it again.', 'Cố gắng tốt. Mình xem lại nhé.'],
      ['Not quite. Try again.', 'Chưa đúng hẳn. Em thử lại nhé.'],
      ['Don\'t worry, mistakes help us learn.', 'Đừng lo, sai sót giúp ta học tốt hơn.'],
      ['Let\'s give him a big hand.', 'Cả lớp cùng vỗ tay cho bạn nào.'],
      ['Excellent!', 'Xuất sắc!'],
      ['Great idea!', 'Ý tưởng rất hay!'],
      ['Very good!', 'Rất tốt!'],
      ['You can do it!', 'Em làm được mà!'],
      ['Nice try!', 'Em đã cố gắng tốt!'],
      ['Give her a big hand.', 'Cả lớp vỗ tay khen bạn nào.'],
      ['Congratulations!', 'Chúc mừng em!'],
      ['Happy birthday!', 'Chúc mừng sinh nhật!'],
      ['Happy New Year!', 'Chúc mừng năm mới!']
    ] },
    { id: 'hoat-dong', vi: 'Tổ chức hoạt động', items: [
      ['Work in pairs.', 'Làm việc theo cặp.'],
      ['Get into groups of four.', 'Chia thành nhóm bốn người.'],
      ['Discuss with your partner.', 'Thảo luận với bạn bên cạnh.'],
      ['You have five minutes to finish.', 'Các em có năm phút để hoàn thành.'],
      ['Time is up. Please stop writing.', 'Hết giờ. Các em dừng viết.'],
      ['Each group, please present your answer.', 'Mỗi nhóm hãy trình bày đáp án.'],
      ['Let\'s play a warm-up game.', 'Chúng ta chơi một trò khởi động nhé.'],
      ['Work in groups of four.', 'Làm việc theo nhóm bốn người.'],
      ['Swap your notebooks.', 'Các em đổi vở cho nhau.'],
      ['Check with your partner.', 'Các em kiểm tra cùng bạn bên cạnh.'],
      ['You have five minutes.', 'Các em có năm phút.'],
      ['Time\'s up!', 'Hết giờ!'],
      ['Who\'s the group leader?', 'Bạn nào là nhóm trưởng?']
    ] },
    { id: 'quan-lop', vi: 'Giữ trật tự', items: [
      ['Quiet, please.', 'Các em trật tự nào.'],
      ['Eyes on me, please.', 'Các em nhìn lên cô/thầy.'],
      ['One at a time, please.', 'Mỗi lần một bạn nói.'],
      ['Please pay attention.', 'Các em chú ý nhé.'],
      ['Put your phones away.', 'Cất điện thoại đi.'],
      ['Stand up. Sit down.', 'Đứng lên. Ngồi xuống.'],
      ['Be quiet, please.', 'Các em trật tự nào.'],
      ['Look at the board.', 'Các em nhìn lên bảng.'],
      ['Hands down.', 'Các em bỏ tay xuống.'],
      ['Come here, please.', 'Em lại đây nhé.'],
      ['Go back to your seat.', 'Em về chỗ ngồi nhé.'],
      ['Line up, please.', 'Các em xếp hàng nhé.'],
      ['Clean the board, please.', 'Em lau bảng giúp cô/thầy.'],
      ['Turn on the light, please.', 'Em bật đèn giúp cô/thầy.'],
      ['Open the window, please.', 'Em mở cửa sổ giúp cô/thầy.'],
      ['Pass the papers back.', 'Các em chuyền giấy xuống dưới.']
    ] },
    { id: 'may-tinh', vi: 'Dạy Tin học và Toán', items: [
      ['Turn on your computer and open the spreadsheet.', 'Bật máy tính và mở bảng tính.'],
      ['Click on cell B2 and type the formula.', 'Bấm vào ô B2 và nhập công thức.'],
      ['Press Enter to see the result.', 'Nhấn Enter để xem kết quả.'],
      ['Save your file before you close it.', 'Lưu tệp trước khi đóng.'],
      ['Let\'s solve this equation step by step.', 'Ta giải phương trình này từng bước.'],
      ['Substitute the value of x into the formula.', 'Thay giá trị của x vào công thức.'],
      ['Draw the graph on the coordinate plane.', 'Vẽ đồ thị trên mặt phẳng toạ độ.'],
      ['Check your answer.', 'Kiểm tra lại đáp án.'],
      ['Let\'s count together.', 'Cả lớp cùng đếm nhé.'],
      ['What\'s the answer?', 'Đáp án là gì?'],
      ['Draw a line.', 'Các em vẽ một đường thẳng.'],
      ['Show me your work.', 'Cho cô/thầy xem bài làm của em.'],
      ['Look at the example.', 'Các em nhìn ví dụ.']
    ] },
    { id: 'ket-thuc', vi: 'Kết thúc và giao bài', items: [
      ['That\'s all for today.', 'Hôm nay học đến đây.'],
      ['For homework, please do exercise... on page...', 'Bài về nhà: làm bài tập... trang...'],
      ['Please enter the assignment code on the website.', 'Hãy nhập mã bài tập trên trang web.'],
      ['Send me your result code by tomorrow.', 'Gửi cho cô/thầy mã kết quả trước ngày mai.'],
      ['See you next lesson. Goodbye, class.', 'Hẹn gặp lại tiết sau. Chào cả lớp.'],
      ['Your homework is...', 'Bài tập về nhà là...'],
      ['See you next time.', 'Hẹn gặp lại các em.'],
      ['Goodbye, class!', 'Chào cả lớp!'],
      ['Have a nice day!', 'Chúc các em một ngày vui!'],
      ['What did we learn today?', 'Hôm nay chúng ta đã học gì?'],
      ['Write down your homework, please.', 'Các em ghi bài tập về nhà nhé.'],
      ['Hand in your worksheets, please.', 'Các em nộp phiếu bài tập nhé.'],
      ['Put your books in your bag.', 'Các em cất sách vào cặp.'],
      ['Please tidy up the classroom.', 'Các em dọn lớp gọn gàng nhé.'],
      ['You worked very hard today.', 'Hôm nay các em học rất chăm.']
    ] }
,
    { id: 'pl-mo', vi: 'Phụ lục · Mở đầu bài học (Opening the Lesson)', items: [
      ['Good morning/good afternoon, everyone!', 'Chào các em!', 'A2'],
      ['How are you today?', 'Hôm nay các em thế nào?', 'A2'],
      ['Let\'s begin today\'s lesson.', 'Hãy cùng bắt đầu bài học hôm nay.', 'A2'],
      ['Please take your seats.', 'Các em ngồi vào chỗ nhé.', 'A2'],
      ['Are you ready?', 'Các em đã sẵn sàng chưa?', 'A2'],
      ['Let\'s start by reviewing the previous lesson.', 'Hãy bắt đầu bằng việc ôn lại bài học trước.', 'B1'],
      ['Can anyone remember what we learned last time?', 'Có bạn nào nhớ chúng ta đã học gì trong buổi trước không?', 'B1'],
      ['Before we begin, let\'s look at this question/problem.', 'Trước khi bắt đầu, hãy xem xét câu hỏi/vấn đề này.', 'B1'],
      ['By the end of today\'s lesson, you should be able to...', 'Kết thúc bài học hôm nay, các em có thể...', 'B2'],
      ['Today we\'ll build on what we learned in the previous lesson.', 'Hôm nay chúng ta sẽ tiếp tục với những kiến thức của bài trước.', 'B2'],
      ['Let\'s see how today\'s topic connects with what we already know.', 'Hãy xem bài học hôm nay liên hệ với những kiến thức chúng ta đã biết như thế nào.', 'B2']
    ] },
    { id: 'pl-nv', vi: 'Phụ lục · Giao nhiệm vụ (Giving Instructions)', items: [
      ['Read the question carefully.', 'Các em hãy đọc kỹ đề bài.', 'A2'],
      ['Write your answer.', 'Các em hãy viết câu trả lời của mình.', 'A2'],
      ['Work individually.', 'Các em hãy làm việc cá nhân.', 'A2'],
      ['Work in pairs.', 'Các em hãy làm việc theo cặp.', 'A2'],
      ['Work in groups.', 'Các em hãy làm việc theo nhóm.', 'A2'],
      ['Discuss your answers with your partner.', 'Các em hãy trao đổi đáp án với bạn cùng cặp.', 'B1'],
      ['Compare your answers.', 'Các em hãy so sánh các đáp án.', 'B1'],
      ['Complete the worksheet.', 'Các em hãy hoàn thành phiếu bài tập.', 'B1'],
      ['Show all your working.', 'Các em hãy trình bày đầy đủ các bước giải.', 'B1'],
      ['Work together and agree on one answer.', 'Các em hãy thảo luận và thống nhất một đáp án duy nhất.', 'B2'],
      ['Justify each step of your solution.', 'Các em hãy giải thích từng bước giải của mình.', 'B2'],
      ['Be prepared to present your solution to the class.', 'Các em hãy chuẩn bị trình bày lời giải của mình trước lớp.', 'B2']
    ] },
    { id: 'pl-kt', vi: 'Phụ lục · Kiểm tra mức độ hiểu bài (Checking Understanding)', items: [
      ['Do you understand?', 'Các em có hiểu không?', 'A2'],
      ['Is everything clear?', 'Mọi thứ đã rõ ràng chưa?', 'A2'],
      ['Any questions?', 'Các em có câu hỏi nào không?', 'A2'],
      ['Is that correct?', 'Như vậy đã đúng chưa?', 'A2'],
      ['Can you explain your answer?', 'Các em có thể giải thích câu trả lời của mình không?', 'B1'],
      ['Can you give another example?', 'Em có thể cho một ví dụ khác không?', 'B1'],
      ['Why do you think so?', 'Tại sao em nghĩ như vậy?', 'B1'],
      ['Does everyone agree?', 'Các bạn khác có đồng ý không?', 'B1'],
      ['Can anyone explain this in a different way?', 'Có bạn nào có thể giải thích theo cách khác không?', 'B2'],
      ['Can you convince the class that your answer is correct?', 'Em có thể giải thích để cả lớp thấy rằng lời giải của mình là đúng không?', 'B2'],
      ['Is there another possible approach?', 'Có cách tiếp cận nào khác không?', 'B2']
    ] },
    { id: 'pl-tl', vi: 'Phụ lục · Yêu cầu học sinh trả lời (Asking Students to Answer)', items: [
      ['Who would like to answer?', 'Bạn nào muốn trả lời?', 'A2'],
      ['Raise your hand, please.', 'Các em hãy giơ tay nhé.', 'A2'],
      ['Come to the board, please.', 'Mời em lên bảng.', 'A2'],
      ['Read your answer.', 'Các em hãy đọc câu trả lời của mình.', 'A2'],
      ['Could you explain your solution?', 'Em có thể giải thích lời giải của mình không?', 'B1'],
      ['Tell us how you got your answer.', 'Hãy cho cả lớp biết em đã làm như thế nào.', 'B1'],
      ['Would anyone like to add something?', 'Có bạn nào muốn bổ sung không?', 'B1'],
      ['Could you walk us through your solution step by step?', 'Em có thể trình bày lời giải từng bước không?', 'B2'],
      ['Can you compare your method with your classmate\'s?', 'Em hãy so sánh cách làm của mình với các bạn.', 'B2'],
      ['Can anyone solve it in a different way?', 'Có bạn nào giải theo cách khác không?', 'B2']
    ] },
    { id: 'pl-td', vi: 'Phụ lục · Theo dõi hoạt động học tập (Monitoring Activities)', items: [
      ['Keep working.', 'Các em cứ tiếp tục làm bài nhé.', 'A2'],
      ['You have five minutes left.', 'Các em còn năm phút nữa.', 'A2'],
      ['Time is up!', 'Hết giờ!', 'A2'],
      ['Do you need any help?', 'Em có cần giúp không?', 'A2'],
      ['How is your group doing?', 'Nhóm em làm đến đâu rồi?', 'B1'],
      ['Have you finished?', 'Các em làm xong chưa?', 'B1'],
      ['Check your answers before we discuss them.', 'Hãy kiểm tra lại đáp án trước khi chữa bài.', 'B1'],
      ['Make sure everyone in your group understands the solution.', 'Hãy đảm bảo mọi thành viên trong nhóm đều hiểu lời giải.', 'B2'],
      ['If you finish early, help your partner.', 'Nếu làm xong sớm, em hãy hỗ trợ bạn cùng nhóm nhé.', 'B2'],
      ['Let\'s move on to the next activity.', 'Hãy cùng chuyển sang hoạt động tiếp theo.', 'B2']
    ] },
    { id: 'pl-nx', vi: 'Phụ lục · Nhận xét và phản hồi (Giving Feedback)', items: [
      ['That\'s correct.', 'Làm như vậy là đúng rồi.', 'A2'],
      ['Good job!', 'Tốt lắm!', 'A2'],
      ['Try again.', 'Em hãy thử lại nhé.', 'A2'],
      ['You\'re almost there.', 'Em làm gần đúng rồi.', 'B1'],
      ['Check your calculation again.', 'Các em hãy kiểm tra lại phép tính nhé.', 'B1'],
      ['That\'s a good idea.', 'Đó là một ý hay.', 'B1'],
      ['You\'re on the right track.', 'Em đang đi đúng hướng rồi đấy.', 'B1'],
      ['That\'s an interesting approach.', 'Đó là một cách tiếp cận thú vị.', 'B2'],
      ['Your reasoning is correct, but there is a small mistake in the calculation.', 'Lập luận của em đúng, nhưng có một lỗi nhỏ trong tính toán.', 'B2'],
      ['Can you improve your solution?', 'Em có thể cải thiện lời giải của mình không?', 'B2']
    ] },
    { id: 'pl-ql', vi: 'Phụ lục · Quản lý lớp học (Classroom Management)', items: [
      ['Please be quiet.', 'Các em giữ trật tự nhé.', 'A2'],
      ['Listen carefully.', 'Các em chú ý lắng nghe nhé.', 'A2'],
      ['Sit down, please.', 'Mời cả lớp ngồi.', 'A2'],
      ['Stand up, please.', 'Mời cả lớp đứng lên.', 'A2'],
      ['Close your books.', 'Các em hãy gấp sách lại.', 'A2'],
      ['Let\'s focus on the task.', 'Các em hãy tập trung vào nhiệm vụ được giao.', 'B1'],
      ['Please speak one at a time.', 'Mỗi lần một bạn phát biểu nhé.', 'B1'],
      ['Let\'s make sure everyone has a chance to participate.', 'Hãy đảm bảo mọi người đều có cơ hội tham gia (vào hoạt động).', 'B2'],
      ['Please respect each other\'s ideas.', 'Các em hãy tôn trọng ý kiến của nhau.', 'B2'],
      ['Let\'s keep our discussion focused.', 'Hãy giữ cho phần thảo luận đi vào đúng trọng tâm.', 'B2']
    ] },
    { id: 'pl-kk', vi: 'Phụ lục · Khuyến khích học sinh (Encouraging Students)', items: [
      ['Keep trying.', 'Các em tiếp tục cố gắng nhé.', 'A2'],
      ['Take your time.', 'Các em cứ bình tĩnh nhé.', 'A2'],
      ['Don\'t worry.', 'Các em đừng lo.', 'A2'],
      ['That\'s a creative idea.', 'Đó là một ý tưởng sáng tạo.', 'B1'],
      ['Don\'t be afraid to make mistakes.', 'Các em đừng sợ/ngại mắc lỗi.', 'B1'],
      ['Have another look.', 'Các em xem lại một lần nữa nhé.', 'B1'],
      ['Mistakes help us learn.', 'Mắc lỗi cũng là một phần của việc học.', 'B2'],
      ['There may be more than one correct method.', 'Có thể có nhiều hơn một cách giải đúng.', 'B2'],
      ['Can anyone build on this idea?', 'Có bạn nào muốn bổ sung thêm ý này không?', 'B2']
    ] },
    { id: 'pl-kt2', vi: 'Phụ lục · Kết thúc bài học (Ending the Lesson)', items: [
      ['Time is up.', 'Hết giờ.', 'A2'],
      ['Thank you, everyone.', 'Cảm ơn các em.', 'A2'],
      ['See you next lesson.', 'Hẹn gặp các em vào buổi sau.', 'A2'],
      ['Let\'s check today\'s homework.', 'Chúng ta cùng xem bài tập về nhà nhé.', 'B1'],
      ['Don\'t forget your homework.', 'Đừng quên làm bài tập về nhà.', 'B1'],
      ['Please review today\'s lesson.', 'Hãy ôn lại bài học hôm nay.', 'B1'],
      ['Before next lesson, I\'d like you to think about...', 'Trước buổi học tới, thầy/cô muốn các em suy nghĩ về...', 'B2'],
      ['Next lesson, we\'ll continue with...', 'Buổi học sau chúng ta sẽ tiếp tục với...', 'B2'],
      ['Thank you for your participation today.', 'Cảm ơn các em đã tham gia tích cực trong buổi học hôm nay.', 'B2']
    ] },
    { id: 'gv-toan', vi: 'Giờ Toán', items: [
      ['What is the first step?', 'Bước đầu tiên là gì?'],
      ['Write the formula.', 'Các em viết công thức.'],
      ['Use your calculator.', 'Các em dùng máy tính cầm tay.'],
      ['How do we calculate it?', 'Ta tính nó thế nào?'],
      ['Which operation should we do first?', 'Ta làm phép tính nào trước?'],
      ['Read the equation aloud.', 'Em đọc to phương trình.'],
      ['Simplify the expression.', 'Rút gọn biểu thức.'],
      ['Compare the two numbers.', 'So sánh hai số.'],
      ['Arrange the numbers in order.', 'Sắp xếp các số theo thứ tự.'],
      ['Draw a triangle.', 'Các em vẽ một tam giác.'],
      ['Measure the angle.', 'Các em đo góc.'],
      ['Check both sides of the equation.', 'Kiểm tra hai vế của phương trình.'],
      ['Round the answer to two decimal places.', 'Làm tròn đáp án đến hai chữ số thập phân.'],
      ['Can you prove it?', 'Em chứng minh được không?'],
      ['How do you know your answer is correct?', 'Làm sao em biết đáp án đúng?']
    ] },
    { id: 'gv-khtn', vi: 'Giờ Khoa học tự nhiên', items: [
      ['Put on your safety goggles.', 'Các em đeo kính bảo hộ.'],
      ['Do not touch the chemicals.', 'Không chạm tay vào hoá chất.'],
      ['Do not taste anything.', 'Không nếm bất cứ thứ gì.'],
      ['Do not point the test tube at anyone.', 'Không hướng miệng ống nghiệm vào người khác.'],
      ['Be careful with the glass.', 'Cẩn thận với đồ thuỷ tinh.'],
      ['What do you think will happen?', 'Các em nghĩ điều gì sẽ xảy ra?'],
      ['Observe carefully.', 'Các em quan sát kỹ.'],
      ['What did you see?', 'Các em đã thấy gì?'],
      ['Write down your results.', 'Các em ghi lại kết quả.'],
      ['Read the thermometer.', 'Các em đọc nhiệt kế.'],
      ['Measure the temperature.', 'Các em đo nhiệt độ.'],
      ['Heat the test tube gently.', 'Đun nhẹ ống nghiệm.'],
      ['Connect the ammeter in series.', 'Mắc ampe kế nối tiếp.'],
      ['Close the switch.', 'Đóng công tắc.'],
      ['What materials did you use?', 'Các em đã dùng những dụng cụ nào?'],
      ['How did you measure it?', 'Các em đã đo bằng cách nào?'],
      ['Why did that happen?', 'Vì sao điều đó xảy ra?'],
      ['What does this graph show?', 'Đồ thị này cho biết điều gì?'],
      ['Compare your results with another group.', 'So sánh kết quả với nhóm khác.'],
      ['Turn off the burner.', 'Tắt đèn đun.'],
      ['Wash your hands, please.', 'Các em rửa tay nhé.']
    ] },
    { id: 'gv-tin', vi: 'Giờ Tin học', items: [
      ['Turn on your computer.', 'Các em bật máy tính.'],
      ['Look at the screen.', 'Các em nhìn lên màn hình.'],
      ['Open the browser.', 'Các em mở trình duyệt.'],
      ['Open the file.', 'Các em mở tệp.'],
      ['Create a new folder.', 'Các em tạo thư mục mới.'],
      ['Rename your file.', 'Các em đổi tên tệp.'],
      ['Type your name here.', 'Các em gõ tên vào đây.'],
      ['Click the left mouse button.', 'Nhấn nút trái chuột.'],
      ['Double-click the icon.', 'Nháy đúp vào biểu tượng.'],
      ['Copy and paste the text.', 'Sao chép và dán văn bản.'],
      ['Save your work, please.', 'Các em lưu bài nhé.'],
      ['Run your program.', 'Các em chạy chương trình.'],
      ['Find the error in the code.', 'Tìm lỗi trong đoạn mã.'],
      ['Check your code again.', 'Kiểm tra lại đoạn mã.'],
      ['Do not click strange links.', 'Không bấm vào đường dẫn lạ.'],
      ['Do not share your password.', 'Không chia sẻ mật khẩu.'],
      ['Choose a strong password.', 'Chọn mật khẩu mạnh.'],
      ['Log out before you leave.', 'Đăng xuất trước khi rời đi.'],
      ['Shut down your computer.', 'Các em tắt máy tính.']
    ] }
  ];

  const total = () => GROUPS.reduce((n, g) => n + g.items.length, 0);
  /* Mức tiếng Anh của câu: lấy theo Phụ lục Common Classroom English (A2/B1/B2). Câu ngoài phụ lục chưa có nhãn:
     ước lượng theo độ dài (≤ 6 từ: A2, ≤ 10 từ: B1, dài hơn: B2), hiện kèm dấu * và chờ giáo viên duyệt. */
  const LV = {}; GROUPS.forEach((g) => g.items.forEach((it) => { if (it[2]) LV[norm(it[0])] = it[2]; }));
  function lvOf(it) {
    if (it[2]) return { lv: it[2], est: false };
    if (LV[norm(it[0])]) return { lv: LV[norm(it[0])], est: false };
    const n = it[0].replace(/\.\.\./g, ' ').trim().split(/\s+/).length;
    return { lv: n <= 6 ? 'A2' : n <= 10 ? 'B1' : 'B2', est: true };
  }
  const LEVELS = ['A2', 'B1', 'B2'];
  let level = 'A2';   /* mặc định lọc A2 cho giáo viên hạn chế tiếng Anh */

  function listHTML(group, q, lvl) {
    const key = norm(q || ''), want = lvl === undefined ? level : lvl;
    let out = '', n = 0;
    GROUPS.forEach((g) => {
      if (group && group !== 'all' && g.id !== group) return;
      const rows = g.items.filter((it) => (!key || norm(it[0]).indexOf(key) >= 0 || norm(it[1]).indexOf(key) >= 0) && (!want || want === 'all' || lvOf(it).lv === want));
      if (!rows.length) return;
      n += rows.length;
      out += '<h3 class="phr__g">' + esc(g.vi) + '</h3><ul class="phr__l">' + rows.map((it) =>
        '<li class="phr__i"><div class="phr__t"><span class="en" lang="en">' + esc(it[0]) + (() => { const L = lvOf(it); return '<i class="phr__lv' + (L.est ? ' phr__lv--est' : '') + '" title="' + (L.est ? 'Mức ước lượng, chờ giáo viên duyệt' : 'Mức độ tiếng Anh theo Phụ lục Common Classroom English') + '">' + esc(L.lv) + (L.est ? '*' : '') + '</i>'; })() + '</span><span class="vi">' + esc(it[1]) + '</span></div>' +
        '<button type="button" class="btn-icon prac__say" data-say="' + esc(it[0].replace(/\.\.\./g, ' ')) + '" aria-label="Nghe câu: ' + esc(it[0]) + '">🔊</button></li>').join('') + '</ul>';
    });
    return out || '<p class="prac__note">Không tìm thấy câu nào. Thử từ khoá khác.</p>';
  }

  function panel() {
    return '<div class="tcard tcard--phr"><h2 class="prac__h">4. Góc giao tiếp tiếng Anh trong lớp</h2>' +
      '<p class="prac__intro">' + total() + ' câu thường dùng khi dạy song ngữ. Bấm 🔊 để nghe mẫu (giọng Anh hoặc Mỹ chọn ở thanh công cụ), dấu “...” là chỗ thầy cô tự điền.</p>' +
      '<div class="phr__bar"><input type="search" class="sw__in" data-phr-q placeholder="Tìm câu (tiếng Anh hoặc tiếng Việt)" aria-label="Tìm câu giao tiếp" autocomplete="off">' +
      '<select data-phr-g aria-label="Chọn tình huống"><option value="all">Tất cả tình huống</option>' + GROUPS.map((g) => '<option value="' + g.id + '">' + esc(g.vi) + '</option>').join('') + '</select></div>' +
      '<div class="phr__lvs" role="radiogroup" aria-label="Lọc theo mức tiếng Anh">' + LEVELS.concat(['all']).map((l) => '<button type="button" class="phr__lvb' + (l === level ? ' is-on' : '') + '" role="radio" aria-checked="' + (l === level) + '" data-phr-lv="' + l + '">' + (l === 'all' ? 'Tất cả' : l) + '</button>').join('') + '</div>' +
      '<p class="prac__note">Nhãn A2/B1/B2 theo Phụ lục Common Classroom English (tài liệu tập huấn dạy học bằng tiếng Anh, 2026). Dấu * là mức ước lượng, chờ giáo viên duyệt.</p>' +
      '<div data-phr-list aria-live="polite">' + listHTML('all', '') + '</div></div>';
  }

  function mount(root) {
    const box = $('.tcard--phr', root);
    if (!box) return;
    const q = $('[data-phr-q]', box), g = $('[data-phr-g]', box), out = $('[data-phr-list]', box);
    const draw = () => { out.innerHTML = listHTML(g.value, q.value); };
    q.addEventListener('input', draw);
    g.addEventListener('change', draw);
    box.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('[data-phr-lv]'); if (!b) return;
      level = b.getAttribute('data-phr-lv');
      $$('[data-phr-lv]', box).forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', String(on)); });
      draw();
    });
  }

  window.Phrases = { groups: GROUPS, panel: panel, mount: mount, total: total, levelOf: lvOf };
})();

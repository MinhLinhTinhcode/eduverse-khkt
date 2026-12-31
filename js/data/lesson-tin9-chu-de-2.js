/* ==========================================================================
   TIN HỌC 9 — CHỦ ĐỀ 2. TỔ CHỨC LƯU TRỮ, TÌM KIẾM VÀ TRAO ĐỔI THÔNG TIN
   --------------------------------------------------------------------------
     'tin9-bai2'  Bài 2. Thông tin trong giải quyết vấn đề          (tr. 9–11)
     'tin9-bai3'  Bài 3. Thực hành: Đánh giá chất lượng thông tin   (tr. 12–14)

   Cách đánh số trang giống Bài 1: các trang sách giữ nguyên số trang của sách;
   trang cuối của mỗi bài là phần mở rộng (trắc nghiệm, tóm tắt, từ vựng).
   Lời văn được biên soạn lại, không chép nguyên văn sách giáo khoa.

   Thuật ngữ tiếng Anh: {display|key} hoặc {key}; khoá tra trong glossary
   (các khoá mới của file này khai báo ngay bên dưới, cùng khuôn với glossary.js).
   Hình: { t: 'fig', art: '…' } — hàm vẽ nằm trong js/illustrations-tin2.js.
   ========================================================================== */
(function () {
  'use strict';
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  const { p, h2, h3, goals, act, tip, ask, ul, ol, tb, sheet, fig, code, head, ex, q, quiz, sum, voc, bai } = window.SOAN;
  D.lessons = D.lessons || {};
  D.glossary = D.glossary || {};

  const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });

  Object.assign(D.glossary, {
    'information-quality': g('information quality', '/ˌɪn.fəˈmeɪ.ʃən ˈkwɒl.ə.ti/', 'n', 'chất lượng thông tin',
      'Mức độ thông tin đáp ứng yêu cầu cụ thể để giải quyết vấn đề; đánh giá qua tính mới, tính chính xác, tính đầy đủ và tính sử dụng được.',
      'Good information quality leads to good decisions.', 'Thông tin có chất lượng tốt giúp đưa ra quyết định đúng.'),
    decision: g('decision', '/dɪˈsɪʒ.ən/', 'n', 'quyết định',
      'Sự lựa chọn cuối cùng sau khi cân nhắc thông tin.',
      'Information is the basis for making a decision.', 'Thông tin là cơ sở để đưa ra quyết định.'),
    criterion: g('criterion', '/kraɪˈtɪə.ri.ən/', 'n', 'tiêu chí (số nhiều: criteria)',
      'Điều kiện dùng làm thước đo khi đánh giá hoặc lựa chọn.',
      'Accuracy is one criterion for judging information.', 'Tính chính xác là một tiêu chí để đánh giá thông tin.'),
    'up-to-date': g('up-to-date', '/ˌʌp.tə ˈdeɪt/', 'adj', 'mới, được cập nhật',
      'Tính mới: thông tin còn phù hợp với thời điểm hiện tại, chưa lỗi thời.',
      'Check that the admission figures are up to date.', 'Hãy kiểm tra xem số liệu tuyển sinh có được cập nhật không.'),
    outdated: g('outdated', '/ˌaʊtˈdeɪ.tɪd/', 'adj', 'lỗi thời, cũ',
      'Thông tin đã cũ, không còn đúng với hiện tại.',
      'An outdated web page can mislead you.', 'Trang web lỗi thời có thể làm em hiểu sai.'),
    accurate: g('accurate', '/ˈæk.jər.ət/', 'adj', 'chính xác',
      'Tính chính xác: thông tin đúng với sự thật, có thể kiểm chứng.',
      'Accurate information can be checked against other sources.', 'Thông tin chính xác có thể đối chiếu với các nguồn khác.'),
    complete: g('complete', '/kəmˈpliːt/', 'adj', 'đầy đủ',
      'Tính đầy đủ: thông tin bao quát nhiều khía cạnh, cho cái nhìn tổng thể.',
      'Complete information covers every aspect of the problem.', 'Thông tin đầy đủ bao quát mọi khía cạnh của vấn đề.'),
    relevant: g('relevant', '/ˈrel.ə.vənt/', 'adj', 'liên quan, phù hợp, sử dụng được',
      'Tính sử dụng được: thông tin liên quan và phù hợp với vấn đề đang cần giải quyết.',
      'Only relevant information helps solve the problem.', 'Chỉ thông tin liên quan mới giúp giải quyết vấn đề.'),
    reliable: g('reliable', '/rɪˈlaɪ.ə.bəl/', 'adj', 'đáng tin cậy',
      'Nguồn hoặc thông tin có thể tin tưởng vì có thẩm quyền và đã được kiểm chứng.',
      'The website of the Department of Education is a reliable source.', 'Trang web của Sở Giáo dục và Đào tạo là nguồn tin đáng tin cậy.'),
    verify: g('verify', '/ˈver.ɪ.faɪ/', 'v', 'kiểm chứng, xác minh',
      'Đối chiếu thông tin với nguồn khác để biết có đúng hay không.',
      'Verify the information before you use it.', 'Hãy kiểm chứng thông tin trước khi sử dụng.'),
    'cross-check': g('cross-check', '/ˈkrɒs tʃek/', 'v', 'đối chiếu',
      'So sánh thông tin từ nhiều nguồn khác nhau để kiểm tra tính chính xác.',
      'Cross-check the news with two other websites.', 'Hãy đối chiếu tin này với hai trang web khác.'),
    'search-engine': g('search engine', '/ˈsɜːtʃ ˌen.dʒɪn/', 'n', 'máy tìm kiếm',
      'Phần mềm tìm thông tin trên Internet theo từ khoá em nhập vào.',
      'A search engine lists web pages that match your keywords.', 'Máy tìm kiếm liệt kê các trang web khớp với từ khoá của em.'),
    keyword: g('keyword', '/ˈkiː.wɜːd/', 'n', 'từ khoá',
      'Từ hoặc cụm từ nhập vào máy tìm kiếm, xác định dựa trên yêu cầu tìm kiếm.',
      'Choose keywords that match your search request.', 'Hãy chọn từ khoá khớp với yêu cầu tìm kiếm.'),
    website: g('website', '/ˈweb.saɪt/', 'n', 'trang web, website',
      'Tập hợp các trang web có chung một địa chỉ trên Internet.',
      'The school website lists its clubs.', 'Trang web của trường liệt kê các câu lạc bộ.'),
    authority: g('authority', '/ɔːˈθɒr.ə.ti/', 'n', 'thẩm quyền, cơ quan có thẩm quyền',
      'Nguồn thông tin có thẩm quyền là nơi chịu trách nhiệm chính thức về nội dung đó.',
      'Admission rules should come from the education authority.', 'Quy định tuyển sinh nên lấy từ cơ quan quản lí giáo dục.'),
    chatbot: g('smart chat tool', '/smɑːt tʃæt tuːl/', 'n', 'công cụ hội thoại thông minh (chatbot)',
      'Công cụ cho em trò chuyện với máy tính, có ứng dụng trí tuệ nhân tạo để trả lời câu hỏi.',
      'A smart chat tool can narrow down the search area.', 'Công cụ hội thoại thông minh có thể thu hẹp phạm vi tìm kiếm.'),
    kol: g('KOL', '/ˌkeɪ.əʊˈel/', 'n', 'KOL (người có ảnh hưởng)',
      'Viết tắt của Key Opinion Leader: người dẫn dắt dư luận chủ chốt, người có ảnh hưởng.',
      'A KOL promoting a product is not proof that it is good.', 'KOL quảng cáo sản phẩm chưa phải là bằng chứng sản phẩm tốt.')
  });

  /* ========================================================================
     BÀI 2. THÔNG TIN TRONG GIẢI QUYẾT VẤN ĐỀ
     ======================================================================== */
  D.lessons['tin9-bai2'] = bai('2', 'Thông tin trong giải quyết vấn đề || Information in problem solving', { number: '2', vi: 'Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin', en: 'Organising, searching and exchanging information' }, ['Vì sao cần thông tin tốt', 'Bốn tiêu chí', 'Tự kiểm tra'], {
    9: [
      goals('Giải thích được vì sao phải để ý chất lượng thông tin khi tìm, nhận và chia sẻ; nêu ví dụ. || Explain why {information quality|information-quality} matters when you search, receive and share; give examples.', 'Giải thích được bốn tiêu chí: tính mới, tính chính xác, tính đầy đủ, tính sử dụng được. || Explain four {criteria|criterion}: up to date, accurate, complete, usable.'),
      p('Hè này Nam muốn học bơi. Bạn thấy trên mạng một bài quảng cáo: “Biết bơi sau 3 buổi, giá rẻ nhất thành phố!” Nam định đăng kí ngay. Em có lời khuyên gì? || Nam wants to learn to swim this summer. He sees an ad: “Swim after 3 lessons, cheapest in town!” He wants to sign up now. What is your advice?', 'fire'),
      h2(1, 'Vì sao cần thông tin tốt? || Why do we need good information?'),
      act(1, 'Trước khi đăng kí || Before signing up', 'Bài quảng cáo đăng từ hai năm trước, không ghi tên huấn luyện viên và không nói bể sâu bao nhiêu. Nếu Nam tin ngay, điều gì có thể xảy ra? || The ad is two years old. It does not name the coach or give the depth of the pool. What could happen if Nam trusts it?')
    ],
    10: [
      p('Nam có thể đến nơi mới biết lớp đã đóng cửa, giá đã đổi, hoặc bể quá sâu so với người mới học. Thông tin kém dẫn tới **quyết định** sai, có khi nguy hiểm. || Nam may find the class closed, the price changed, or the pool too deep for a beginner. Poor information leads to a wrong {decision|decision}, sometimes a dangerous one.', 'book'),
      tip('Ta quyết định dựa trên thông tin. Muốn quyết định đúng, hãy xem chất lượng thông tin trước khi dùng và trước khi chia sẻ. || We decide with information. Check its quality before you use it and before you share it.'),
      ask('Một người nổi tiếng khen một loại kẹo giúp “học giỏi hơn”. Em sẽ kiểm tra điều gì trước khi tin? || A famous person says a candy makes you “study better”. What will you check before you believe it?'),
      h2(2, 'Bốn tiêu chí chất lượng thông tin || Four criteria of information quality'),
      act(2, 'Thông tin nào có ích? || Which information is useful?', 'Để chọn lớp bơi, Nam cần biết những gì? Viết ít nhất năm điều, rồi khoanh hai điều quan trọng nhất. || What does Nam need to know to choose a class? Write at least five things and circle the two most important.')
    ],
    11: [
      tb(['Tiêu chí || Criterion', 'Câu hỏi để kiểm tra || Question to ask', 'Ví dụ chưa đạt || A bad example'], ['Tính mới || {Up to date|up-to-date}', 'Đăng khi nào? Bây giờ còn đúng không? || When was it posted? Is it still true?', 'Lịch học của năm ngoái || Last year’s timetable'], ['Tính chính xác || {Accurate|accurate}', 'Ai nói? Có nơi khác xác nhận không? || Who says so? Does another {source|source} agree?', '“Ai cũng biết bơi sau 3 buổi” || “Everyone swims after 3 lessons”'], ['Tính đầy đủ || {Complete|complete}', 'Còn thiếu điều gì quan trọng? || Is anything important missing?', 'Có giá, không có độ sâu của bể || A price, but no pool depth'], ['Tính sử dụng được || Usable, {relevant|relevant}', 'Có giúp đúng việc em cần không? || Does it help with what you need?', 'Lớp dành cho người lớn thi đấu || A class for adult racers']),
      tip('Bốn tiêu chí: mới, chính xác, đầy đủ, sử dụng được. Thiếu một tiêu chí, quyết định có thể sai. || Four criteria: up to date, accurate, complete, usable. Missing one can lead to a wrong decision.', 'Tìm được nhiều thông tin chưa chắc đã tốt. Vài thông tin tốt có ích hơn. || More information is not always better. A little good information helps more.'),
      head('practice', 'Luyện tập || Practice'),
      ex('practice', 1, 'Lan xem dự báo thời tiết của tuần trước để chuẩn bị cho buổi cắm trại ngày mai. Thông tin này chưa đạt tiêu chí nào? Lan nên làm gì? || Lan uses last week’s forecast to prepare for tomorrow’s camping trip. Which criterion is not met? What should she do?', 'Chưa đạt tính mới. Lan nên xem dự báo mới nhất cho đúng nơi cắm trại. || It is not up to date. She should read the newest forecast for the right place.'),
      ex('apply', 1, 'Tìm trên mạng: con vật nào chạy nhanh nhất trên cạn? Ghi lại hai nguồn và chấm mỗi nguồn theo bốn tiêu chí. || Search online: which animal runs fastest on land? Write down two sources and judge each with the four criteria.')
    ],
    12: [
      quiz(q('q1', 'Điều nào KHÔNG phải là tiêu chí chất lượng thông tin? || Which is NOT a criterion of information quality?', ['Tính mới || Up to date', 'Tính chính xác || Accurate', 'Chữ in màu đẹp || Pretty colours', 'Tính đầy đủ || Complete'], 2, 'Màu chữ không cho biết thông tin có đúng hay có ích. || Colours do not tell us if information is true or useful.'),
        q('q2', 'Bảng giá vé xe từ ba năm trước chưa đạt tiêu chí nào? || A bus price list from three years ago fails which criterion?', ['Tính mới || Up to date', 'Tính sử dụng được || Usable', 'Đạt hết || None', 'Tính đầy đủ || Complete'], 0, 'Giá có thể đã thay đổi. || The prices may have changed.'),
        q('q3', 'Cách tốt để kiểm tra một tin có chính xác không là: || A good way to check if news is accurate is to:', ['Xem có nhiều lượt thích không || Count the likes', 'Đối chiếu với nguồn đáng tin khác || Compare it with another reliable source', 'Chia sẻ rồi chờ phản hồi || Share it and wait', 'Tin nếu bạn thân gửi || Believe it if a friend sent it'], 1, 'Nhiều nguồn đáng tin cùng nói giống nhau thì chắc hơn. || When {reliable|reliable} sources agree, we can be surer.'),
        q('q4', 'Em cần lớp bơi cho người mới, nhưng tìm được bài về kĩ thuật thi đấu. Thông tin này chưa đạt: || You need a beginners’ class but find an article on racing. It is not:', ['Tính mới || Up to date', 'Tính chính xác || Accurate', 'Tính sử dụng được || Usable', 'Tính đầy đủ || Complete'], 2, 'Đúng nhưng không giúp việc em đang cần. || It may be true, but it does not help you now.')),
      sum('Quyết định đúng cần thông tin tốt. || Good decisions need good information.', 'Bốn tiêu chí: tính mới, tính chính xác, tính đầy đủ, tính sử dụng được. || Four criteria: up to date, accurate, complete, usable.', 'Kiểm tra trước khi dùng và trước khi chia sẻ. || Check before you use it and before you share it.'),
      voc('information-quality decision criterion up-to-date outdated accurate complete relevant reliable verify source')
    ]
  });

  /* ========================================================================
     BÀI 3. THỰC HÀNH: ĐÁNH GIÁ CHẤT LƯỢNG THÔNG TIN
     ======================================================================== */
  D.lessons['tin9-bai3'] = bai('3', 'Thực hành: Đánh giá chất lượng thông tin || Practice: Judging information quality', { number: '2', vi: 'Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin', en: 'Organising, searching and exchanging information' }, ['Nhiệm vụ 1: tìm theo mục đích', 'Nhiệm vụ 2: đánh giá và quyết định'], {
    12: [
      goals('Tìm được thông tin để giải quyết một vấn đề. || Search for information to solve a problem.', 'Đánh giá được chất lượng thông tin tìm được. || Judge the quality of what you find.'),
      p('Em muốn tự học thêm tiếng Anh ở nhà bằng một khoá học trực tuyến miễn phí. Có rất nhiều lựa chọn. Bài này giúp em tìm và chọn có căn cứ. || You want to study English at home with a free online course. There are many choices. This lesson helps you search and choose with reasons.', 'fire'),
      h2(1, 'Nhiệm vụ 1. Tìm theo mục đích || Task 1. Search with a purpose'),
      p('**Yêu cầu.** Xác định em cần gì, rồi tìm ít nhất ba khoá học. || **Task.** Decide what you need, then find at least three courses.'),
      h3('Bước 1. Viết mục đích và yêu cầu || Step 1. Write your purpose and needs'),
      ul('Mục đích: chọn một khoá học để học 20 phút mỗi ngày. || Purpose: choose a course for 20 minutes a day.', 'Yêu cầu: miễn phí; hợp trình độ; có bài nghe; dùng được trên điện thoại; không hỏi thông tin cá nhân không cần thiết. || Needs: free; right level; listening practice; works on a phone; asks for no unneeded personal data.'),
      h3('Bước 2. Chọn từ khoá || Step 2. Choose keywords'),
      tb(['Từ khoá || {Keywords|keyword}', 'Nhận xét || Comment'], ['tiếng Anh', 'Quá rộng, kết quả lộn xộn || Too wide, messy results'], ['khoá học tiếng Anh miễn phí A2', 'Rõ hơn || Clearer'], ['khoá học tiếng Anh miễn phí A2 cho học sinh có bài nghe', 'Sát yêu cầu nhất || Closest to your needs'])
    ],
    13: [
      h3('Bước 3. Tìm và ghi lại || Step 3. Search and take notes'),
      ol('Dùng máy tìm kiếm với từ khoá đã chọn. Đọc vài kết quả, không chỉ kết quả đầu tiên. || Use a {search engine|search-engine} with your keywords. Read several results, not only the first.', 'Có thể hỏi một công cụ hội thoại thông minh để có danh sách gợi ý. Công cụ này có thể trả lời sai, nên phải mở trang gốc để kiểm tra. || You may ask an AI {chatbot|chatbot} for ideas. It can be wrong, so open the original page and check.', 'Ghi tên, địa chỉ trang web, ngày cập nhật và điều đáng chú ý vào một bảng. || Write the name, web address, date and key points in a table.'),
      tb(['Khoá học || Course', 'Ai làm ra? || Who made it?', 'Cập nhật || Updated', 'Ghi chú || Notes'], ['Khoá A || Course A', 'Một trường đại học || A university', 'Tháng trước || Last month', 'Có bài nghe, miễn phí || Listening, free'], ['Khoá B || Course B', 'Không ghi || Not given', 'Ba năm trước || Three years ago', 'Đòi số điện thoại || Asks for a phone number'], ['Khoá C || Course C', 'Một đài phát thanh || A radio station', 'Tuần này || This week', 'Nhiều bài nghe, không có bài tập || Much listening, no exercises']),
      h3('Tìm ở đâu thì đáng tin? || Where can you trust?'),
      ul('Việc của trường, của Sở, của Bộ: xem trang chính thức, thường có đuôi edu.vn hoặc gov.vn. || School and government matters: use official {websites|website}, often ending in edu.vn or gov.vn.', 'Nơi có **thẩm quyền** về việc đó đáng tin hơn bài đăng của người lạ. || A source with {authority|authority} on the subject is better than a stranger’s post.', 'Với việc quan trọng, luôn **đối chiếu** ít nhất hai nguồn. || For important things, always {cross-check|cross-check} two sources.')
    ],
    14: [
      h2(2, 'Nhiệm vụ 2. Đánh giá rồi quyết định || Task 2. Judge, then decide'),
      p('**Yêu cầu.** Chấm các khoá học đã tìm theo bốn tiêu chí, xếp thứ tự và chọn một. || **Task.** Score your courses with the four criteria, put them in order and choose one.'),
      tb(['Tiêu chí || Criterion', 'Khoá A || A', 'Khoá B || B', 'Khoá C || C'], ['Tính mới || Up to date', '2', '0', '2'], ['Tính chính xác || Accurate', '2', '0', '2'], ['Tính đầy đủ || Complete', '2', '1', '1'], ['Tính sử dụng được || Usable', '2', '1', '1'], ['Tổng || Total', '8', '2', '6']),
      p('Cách chấm: 2 là đạt, 1 là đạt một phần, 0 là chưa đạt. || Scores: 2 is good, 1 is partly good, 0 is not good.'),
      ask('Theo bảng này em chọn khoá nào? Có lí do nào khiến em chọn khác đi không? || Which course do you choose from this table? Is there a reason to choose another?'),
      tip('Điểm số giúp so sánh, nhưng em vẫn phải nghĩ: điều nào quan trọng nhất với mình? || Scores help you compare. You still have to think: what matters most to you?'),
      head('practice', 'Luyện tập || Practice'),
      ex('practice', 1, 'Tìm thông tin về hai câu lạc bộ hoặc môn học tự chọn em thích. Lập bảng chấm như trên. || Find information about two clubs or optional subjects you like. Make a score table as above.'),
      ex('apply', 1, 'Dùng cách này để tìm hiểu ba trường em có thể học sau lớp 9. Ghi rõ nguồn của từng thông tin và trao đổi với gia đình. || Use this method to study three schools you could attend after Grade 9. Note each source and talk with your family.')
    ],
    15: [
      quiz(q('q1', 'Muốn biết lịch thi vào lớp 10, nguồn nào đáng tin nhất? || For the Grade 10 exam dates, which source is best?', ['Trang chính thức của Sở Giáo dục và Đào tạo || The official site of the education department', 'Bài đăng của một tài khoản lạ || A post by an unknown account', 'Một quảng cáo || An advertisement', 'Lời kể lại || Hearsay'], 0, 'Đó là nơi có thẩm quyền về việc này. || It has authority on this matter.'),
        q('q2', 'Công cụ hội thoại thông minh trả lời em một con số. Em nên: || An AI chatbot gives you a number. You should:', ['Chép ngay vào bài || Copy it at once', 'Mở nguồn gốc để kiểm tra || Open the original source and check', 'Hỏi lại cho đến khi ra số mình thích || Ask until you like the answer', 'Tin vì máy không bao giờ sai || Trust it, machines are never wrong'], 1, 'Công cụ này có thể trả lời sai mà nghe rất chắc chắn. || It can be wrong and still sound sure.'),
        q('q3', 'Từ khoá nào tìm được kết quả sát nhất? || Which keywords give the closest results?', ['nấu ăn', 'món ăn ngon', 'cách nấu canh chua cá cho 4 người', 'canh'], 2, 'Từ khoá nêu rõ điều cần tìm thì kết quả sát hơn. || Clear, detailed keywords give closer results.')),
      sum('Viết mục đích, yêu cầu trước; rồi mới chọn từ khoá. || Write your purpose and needs first; then choose keywords.', 'Ưu tiên nguồn có thẩm quyền, đối chiếu ít nhất hai nguồn. || Prefer sources with authority and compare at least two.', 'Chấm theo bốn tiêu chí rồi quyết định. || Score with the four criteria, then decide.'),
      voc('search-engine keyword website authority reliable cross-check verify chatbot information-quality outdated')
    ]
  });
})();

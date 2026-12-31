/* ==========================================================================
   TIN HỌC 9 — ĐỊNH HƯỚNG CHỦ ĐỀ a. SỬ DỤNG BẢNG TÍNH ĐIỆN TỬ NÂNG CAO
     'tin9-bai10a'  Bài 10a. Sử dụng hàm COUNTIF (tr. 41–44)
   Trang 45 là phần mở rộng. Lời văn được biên soạn lại, không chép nguyên văn.
   ========================================================================== */
(function () {
  'use strict';
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  const { p, h2, h3, goals, act, tip, ask, ul, ol, tb, sheet, fig, code, head, ex, q, quiz, sum, voc, bai } = window.SOAN;
  D.lessons = D.lessons || {};
  D.glossary = D.glossary || {};
  const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });

  Object.assign(D.glossary, {
    countif: g('COUNTIF', '/ˈkaʊnt ɪf/', 'n', 'hàm đếm theo điều kiện',
      'Hàm của phần mềm bảng tính đếm số ô trong một vùng thoả mãn một điều kiện.',
      'COUNTIF counts the cells that meet the condition.', 'Hàm COUNTIF đếm các ô thoả mãn điều kiện.'),
    formula: g('formula', '/ˈfɔː.mjə.lə/', 'n', 'công thức',
      'Biểu thức bắt đầu bằng dấu = trong ô tính, dùng để tính toán.',
      'Type the formula in cell G2.', 'Nhập công thức vào ô G2.'),
    range: g('range', '/reɪndʒ/', 'n', 'phạm vi, vùng dữ liệu',
      'Tham số của hàm: vùng các ô cần kiểm tra, ví dụ B3:B10.',
      'The range is B3:B10.', 'Phạm vi là B3:B10.'),
    criteria: g('criteria', '/kraɪˈtɪə.ri.ə/', 'n', 'điều kiện kiểm tra',
      'Tham số của hàm: điều kiện mà ô phải thoả mãn để được đếm (hoặc cộng).',
      'The criteria can be a number, a text or a cell address.', 'Điều kiện có thể là số, chữ hoặc địa chỉ ô.'),
    'absolute-reference': g('absolute reference', '/ˈæb.sə.luːt ˈref.ər.əns/', 'n', 'địa chỉ tuyệt đối',
      'Địa chỉ ô có dấu \\$, không thay đổi khi sao chép công thức, ví dụ \\$B\\$3.',
      'Use an absolute reference so the range does not move.', 'Dùng địa chỉ tuyệt đối để vùng dữ liệu không dịch chuyển.'),
    'relative-reference': g('relative reference', '/ˈrel.ə.tɪv ˈref.ər.əns/', 'n', 'địa chỉ tương đối',
      'Địa chỉ ô không có dấu \\$, thay đổi theo vị trí khi sao chép công thức, ví dụ F2.',
      'F2 is a relative reference and becomes F3 when copied down.', 'F2 là địa chỉ tương đối và thành F3 khi sao chép xuống.'),
    'copy-formula': g('copy a formula', '/ˈkɒp.i ə ˈfɔː.mjə.lə/', 'v', 'sao chép công thức',
      'Chép công thức sang ô khác để tính cho nhiều dòng mà không phải gõ lại.',
      'Copy the formula from G2 to G10.', 'Sao chép công thức từ G2 sang G10.'),
    wildcard: g('wildcard', '/ˈwaɪld.kɑːd/', 'n', 'kí tự đại diện',
      'Dấu * thay cho một dãy kí tự bất kì, ví dụ "Y*" là xâu bắt đầu bằng Y.',
      'The wildcard * stands for any characters.', 'Kí tự đại diện * thay cho các kí tự bất kì.'),
    'test-condition': g('condition', '/kənˈdɪʃ.ən/', 'n', 'điều kiện (để kiểm tra)',
      'Trong bảng tính: yêu cầu mà một ô phải thoả mãn để được đếm hoặc cộng, ví dụ ">100".',
      'COUNTIF counts the cells that meet the condition.', 'COUNTIF đếm các ô thoả mãn điều kiện.'),
    survey: g('survey', '/ˈsɜː.veɪ/', 'n', 'khảo sát',
      'Cuộc thu thập ý kiến hoặc thông tin từ nhiều người, rồi tổng hợp kết quả.',
      'Make a survey about choosing a high school.', 'Thực hiện khảo sát về việc chọn trường THPT.'),
    summarise: g('summarise data', '/ˈsʌm.ə.raɪz ˈdeɪ.tə/', 'v', 'tổng hợp dữ liệu',
      'Gộp dữ liệu chi tiết thành số liệu ngắn gọn như số lần, tổng tiền.',
      'Summarise the data to see how often each expense occurs.', 'Tổng hợp dữ liệu để biết mỗi khoản chi xảy ra bao nhiêu lần.'),
    balance: g('balance', '/ˈbæl.əns/', 'n', 'cân đối thu chi',
      'Tình trạng tổng thu và tổng chi hợp lí với nhau.',
      'Is the family’s income and spending balanced?', 'Thu nhập và chi tiêu của gia đình đã cân đối chưa?')
  });


  D.lessons['tin9-bai10a'] = bai('10a', 'Sử dụng hàm COUNTIF || Using the COUNTIF function', { number: 'a', label: 'Định hướng', vi: 'Sử dụng bảng tính điện tử nâng cao', en: 'Advanced use of spreadsheets' }, ['Đếm có điều kiện', 'Địa chỉ tuyệt đối; thực hành', 'Luyện tập; tự kiểm tra'], {
    41: [
      goals('Dùng được hàm COUNTIF để đếm theo điều kiện trong bài toán quản lí tài chính. || Use {COUNTIF|countif} to count with a condition when managing money.'),
      p('Mẹ hỏi Khoa: “Tháng này nhà mình chi cho ăn uống mấy lần?” Khoa ngồi đếm từng dòng. Với 8 dòng thì được, nhưng nếu có 300 dòng thì sao? || Mum asks Khoa: “How many times did we pay for food this month?” Khoa counts row by row. That works for 8 rows. What about 300?', 'fire'),
      h2(1, 'Hàm COUNTIF || The COUNTIF function'),
      act(1, 'Đếm thử bằng mắt || Count by eye', 'Mở trang Chi tiêu ở Bài 9a. Đếm xem mỗi khoản chi xuất hiện mấy lần trong cột B. Em đã nhìn vào vùng nào và so với điều gì? || Look at the expense sheet in Lesson 9a. Count how often each item appears in column B. Which cells did you look at, and what did you compare them with?')
    ],
    42: [
      p('Khi đếm, em làm hai việc: nhìn vào một **vùng ô** và so từng ô với một **điều kiện**. Hàm COUNTIF làm đúng như vậy: || When you count, you look at a **{range|range}** of cells and compare each with a **{condition|criteria}**. COUNTIF does the same:', 'book'),
      p('**=COUNTIF(range, criteria)** || **=COUNTIF(range, criteria)**'),
      ul('**range**: vùng ô cần xem. || **range**: the cells to check.', '**criteria**: điều kiện để được đếm. || **criteria**: the condition for counting.'),
      ul('**=COUNTIF(B3:B10,"Ăn uống")** đếm các ô chứa chữ Ăn uống. || It counts cells that contain Ăn uống.', '**=COUNTIF(C3:C10,">1000")** đếm các ô có số lớn hơn 1000. || It counts cells with a number above 1000.', '**=COUNTIF(B3:B10,"Nh*")** đếm các ô bắt đầu bằng Nh. Dấu * thay cho mọi kí tự. || It counts cells that start with Nh. The {* sign|wildcard} means any characters.', '**=COUNTIF(B3:B10,E3)** đếm các ô giống ô E3. || It counts cells that match E3.'),
      tip('Điều kiện là chữ hoặc có dấu so sánh thì đặt trong dấu nháy kép. Địa chỉ ô thì không. || Put text and comparisons in quotation marks. Do not use them for cell addresses.')
    ],
    43: [
      h3('Một công thức cho cả cột || One formula for the whole column'),
      p('Ở F3 em gõ =COUNTIF(B3:B10,E3) rồi sao chép xuống F4. Công thức thành =COUNTIF(B4:B11,E4): vùng đếm bị trượt xuống và bỏ sót dòng 3! || In F3 you type =COUNTIF(B3:B10,E3) and {copy|copy-formula} it to F4. It becomes =COUNTIF(B4:B11,E4): the range slides down and misses row 3!'),
      p('Dấu \\$ giữ chặt địa chỉ. Viết **=COUNTIF(\\$B\\$3:\\$B\\$10,E3)** thì khi sao chép, vùng đếm đứng yên, chỉ E3 đổi thành E4, E5… || The \\$ sign locks an address. With **=COUNTIF(\\$B\\$3:\\$B\\$10,E3)**, the range stays and only E3 changes to E4, E5…'),
      tb(['', 'Địa chỉ tuyệt đối || {Absolute|absolute-reference}', 'Địa chỉ tương đối || {Relative|relative-reference}'], ['Viết || Written', '\\$B\\$3', 'E3'], ['Khi sao chép xuống || When copied down', 'Đứng yên || Stays', 'Đổi theo || Changes'], ['Dùng cho || Use it for', 'Vùng dữ liệu || The data range', 'Ô điều kiện của từng dòng || Each row’s condition']),
      h2(2, 'Thực hành: đếm số lần chi || Practice: count the payments'),
      ol('Mở TaiChinhNhaKhoa.xlsx, trang Chi tiêu. Gõ “Số lần” vào F2. || Open TaiChinhNhaKhoa.xlsx, sheet Chi tiêu. Type “Số lần” in F2.', 'Ở F3 gõ =COUNTIF(\\$B\\$3:\\$B\\$10,E3), nhấn Enter. || In F3 type =COUNTIF(\\$B\\$3:\\$B\\$10,E3) and press Enter.', 'Sao chép F3 xuống F4:F8. So với bảng dưới. || Copy F3 down to F4:F8. Compare with the table below.')
    ],
    44: [
      sheet('EF', 2, ['Khoản chi || Item', 'Số lần || Times'], ['Ăn uống', '2'], ['Nhà ở', '2'], ['Học tập', '1'], ['Đi lại', '1'], ['Giải trí', '1'], ['Tiết kiệm', '1']),
      tip('Tự kiểm tra: cộng cột Số lần phải bằng số dòng dữ liệu. 2 + 2 + 1 + 1 + 1 + 1 = 8. || Check: the times must add up to the number of rows. 2 + 2 + 1 + 1 + 1 + 1 = 8.'),
      head('practice', 'Luyện tập || Practice'),
      ex('practice', 1, 'Viết công thức đếm số lần chi từ 1500 (nghìn đồng) trở lên. Kết quả là mấy? || Write a formula that counts payments of 1500 (thousand dong) or more. What is the result?', '=COUNTIF(C3:C10,">=1500"). Kết quả 4: các số 1500, 1800, 1500, 2500. || =COUNTIF(C3:C10,">=1500"). The result is 4: 1500, 1800, 1500 and 2500.'),
      ex('practice', 2, 'Thêm hai dòng 11, 12 vào bảng. Phải sửa công thức thế nào để đếm đủ? || You add rows 11 and 12. How must the formula change?', 'Đổi vùng thành \\$B\\$3:\\$B\\$12. Cách khác: từ đầu chọn vùng rộng hơn, ví dụ \\$B\\$3:\\$B\\$30, vì ô trống không được đếm. || Change the range to \\$B\\$3:\\$B\\$12. Or use a larger range from the start, such as \\$B\\$3:\\$B\\$30. Empty cells are not counted.'),
      ex('apply', 1, 'Hỏi 10 bạn: “Bạn đến trường bằng gì?” (đi bộ, xe đạp, xe máy, xe buýt). Nhập vào bảng tính và dùng COUNTIF để tổng hợp. Không ghi tên các bạn. || Ask 10 friends: “How do you go to school?” (on foot, bicycle, motorbike, bus). Enter the answers and use COUNTIF. Do not write names.')
    ],
    45: [
      quiz(q('q1', 'Hàm COUNTIF dùng để: || COUNTIF is used to:', ['Đếm ô thoả mãn một điều kiện || Count cells that meet a condition', 'Cộng các số || Add numbers', 'Tìm số lớn nhất || Find the largest number', 'Sắp xếp || Sort'], 0, 'Count là đếm, if là nếu. || Count, if.'),
        q('q2', 'Vùng B3:B6 chứa: Ăn uống, Nhà ở, Ăn uống, Đi lại. =COUNTIF(B3:B6,"Ăn uống") cho: || B3:B6 holds Ăn uống, Nhà ở, Ăn uống, Đi lại. =COUNTIF(B3:B6,"Ăn uống") gives:', ['1', '2', '3', '4'], 1, 'Có hai ô chứa Ăn uống. || Two cells contain Ăn uống.'),
        q('q3', 'Công thức nào viết đúng? || Which formula is correct?', ['=COUNTIF(C3:C10,>1000)', '=COUNTIF(C3:C10,">1000")', '=COUNTIF(">1000",C3:C10)', '=COUNTIF(C3:C10)'], 1, 'Vùng trước, điều kiện sau; điều kiện so sánh đặt trong nháy kép. || Range first, then the condition in quotation marks.'),
        q('q4', 'Sao chép =COUNTIF(\\$B\\$3:\\$B\\$10,E3) xuống một dòng thì được: || Copying =COUNTIF(\\$B\\$3:\\$B\\$10,E3) down one row gives:', ['=COUNTIF(\\$B\\$4:\\$B\\$11,E4)', '=COUNTIF(\\$B\\$3:\\$B\\$10,E3)', '=COUNTIF(\\$B\\$3:\\$B\\$10,E4)', '=COUNTIF(\\$B\\$4:\\$B\\$11,E3)'], 2, 'Địa chỉ có \\$ đứng yên, E3 đổi thành E4. || Addresses with \\$ stay; E3 becomes E4.')),
      sum('=COUNTIF(range, criteria) đếm các ô thoả mãn điều kiện. || =COUNTIF(range, criteria) counts cells that meet a condition.', 'Khoá vùng dữ liệu bằng \\$ trước khi sao chép. || Lock the data range with \\$ before copying.', 'Kiểm tra: tổng số lần bằng số dòng. || Check: the total equals the number of rows.'),
      voc('countif formula range criteria test-condition absolute-reference relative-reference copy-formula wildcard survey summarise worksheet expense income')
    ]
  });
})();

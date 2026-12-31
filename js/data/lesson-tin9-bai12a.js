/* ==========================================================================
   TIN HỌC 9 — ĐỊNH HƯỚNG CHỦ ĐỀ a. SỬ DỤNG BẢNG TÍNH ĐIỆN TỬ NÂNG CAO
     'tin9-bai12a'  Bài 12a. Sử dụng hàm IF (tr. 48–51)

   NỘI DUNG NGUYÊN BẢN do nhóm dự án soạn theo tên bài trong mục lục và yêu cầu cần đạt
   của Chương trình Tin học 2018. Đây KHÔNG phải bản chép lại sách giáo khoa: số trang,
   ví dụ và câu hỏi đều do nhóm tự đặt. Khi có sách in, hãy đối chiếu và chỉnh lại.
   ========================================================================== */
(function () {
  'use strict';
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  const { p, h2, h3, goals, act, tip, ask, ul, ol, tb, sheet, fig, code, head, ex, q, quiz, sum, voc, bai } = window.SOAN;
  D.lessons = D.lessons || {};
  D.glossary = D.glossary || {};
  const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });

  Object.assign(D.glossary, {
    'if-function': g('IF', '/ɪf/', 'n', 'hàm điều kiện IF',
      'Hàm của phần mềm bảng tính trả về kết quả này hoặc kết quả kia tuỳ điều kiện đúng hay sai.',
      'The IF function shows one result if the test is true and another if it is false.', 'Hàm IF cho kết quả này nếu điều kiện đúng và kết quả kia nếu điều kiện sai.'),
    'logical-test': g('logical_test', '/ˈlɒdʒ.ɪ.kəl test/', 'n', 'biểu thức điều kiện',
      'Phép so sánh cho kết quả đúng (TRUE) hoặc sai (FALSE), ví dụ C2>B2.',
      'The logical_test C2>B2 is true when the spending is above the limit.', 'Biểu thức điều kiện C2>B2 đúng khi chi tiêu vượt hạn mức.'),
    'value-if-true': g('value_if_true', '/ˈvæl.juː ɪf truː/', 'n', 'giá trị khi đúng',
      'Kết quả mà hàm IF trả về khi biểu thức điều kiện đúng.',
      'Here value_if_true is the text "Vượt mức".', 'Ở đây giá trị khi đúng là văn bản "Vượt mức".'),
    'value-if-false': g('value_if_false', '/ˈvæl.juː ɪf fɔːls/', 'n', 'giá trị khi sai',
      'Kết quả mà hàm IF trả về khi biểu thức điều kiện sai.',
      'If you leave out value_if_false, the cell may show FALSE.', 'Nếu bỏ trống giá trị khi sai, ô có thể hiện FALSE.'),
    'comparison-operator': g('comparison operator', '/kəmˈpær.ɪ.sən ˈɒp.ə.reɪ.tər/', 'n', 'toán tử so sánh',
      'Kí hiệu dùng để so sánh hai giá trị, như >, <, >=, <=, =, <>.',
      'The comparison operator <> means "not equal to".', 'Toán tử so sánh <> có nghĩa là "khác".'),
    'nested-if': g('nested IF', '/ˈnes.tɪd ɪf/', 'n', 'hàm IF lồng nhau',
      'Dùng một hàm IF làm giá trị khi sai (hoặc khi đúng) của hàm IF khác để xử lí nhiều trường hợp.',
      'A nested IF lets one formula choose among several results.', 'Hàm IF lồng nhau giúp một công thức chọn trong nhiều kết quả.'),
    'text-string': g('text string', '/tekst strɪŋ/', 'n', 'chuỗi văn bản',
      'Dãy kí tự đặt trong dấu nháy kép khi viết vào công thức, ví dụ "Đạt".',
      'A text string in a formula must be written in double quotes.', 'Chuỗi văn bản trong công thức phải đặt trong dấu nháy kép.'),
    'logical-value': g('logical value', '/ˈlɒdʒ.ɪ.kəl ˈvæl.juː/', 'n', 'giá trị logic',
      'Một trong hai giá trị TRUE (đúng) hoặc FALSE (sai) do phép so sánh tạo ra.',
      'The test 5>3 gives the logical value TRUE.', 'Phép so sánh 5>3 cho giá trị logic TRUE.'),
    classify: g('classify', '/ˈklæs.ɪ.faɪ/', 'v', 'phân loại, xếp loại',
      'Xếp mỗi đối tượng vào một nhóm theo tiêu chí, như xếp loại điểm số.',
      'A nested IF can classify marks as Good, Pass or Fail.', 'Hàm IF lồng nhau có thể xếp loại điểm thành Tốt, Đạt hoặc Chưa đạt.'),
    'list-separator': g('list separator', '/lɪst ˈsep.ə.reɪ.tər/', 'n', 'dấu phân cách đối số',
      'Dấu ngăn cách các đối số của hàm, là dấu phẩy hoặc dấu chấm phẩy tuỳ cài đặt khu vực.',
      'Depending on the region, the list separator is a comma or a semicolon.', 'Tuỳ khu vực, dấu phân cách đối số là dấu phẩy hoặc dấu chấm phẩy.'),
    budget: g('budget', '/ˈbʌdʒ.ɪt/', 'n', 'hạn mức chi tiêu, ngân sách',
      'Số tiền dự định chi cho một khoản trong một khoảng thời gian.',
      'The family set a monthly budget for each expense.', 'Gia đình đặt hạn mức chi tiêu hằng tháng cho từng khoản.')
  });

  D.lessons['tin9-bai12a'] = bai('12a', 'Sử dụng hàm IF || Using the IF function', { number: 'a', label: 'Định hướng', vi: 'Sử dụng bảng tính điện tử nâng cao', en: 'Advanced use of spreadsheets' }, ['Hàm IF và quy tắc 50-30-20', 'Thực hành, luyện tập, tự kiểm tra'], {
    48: [
      goals('Dùng được hàm điều kiện IF để nhận xét chi tiêu trong bài toán quản lí tài chính. || Use the {IF function|if-function} to comment on spending when managing money.'),
      p('Nhà Khoa đã biết tiêu bao nhiêu cho mỗi khoản. Nhưng như thế là **nhiều hay ít**? Cần một thước đo, và cần máy tự nhận xét. || The family knows how much each item costs. But is that **a lot or a little**? They need a guide, and a computer that comments by itself.', 'fire'),
      h3('Quy tắc 50-30-20 || The 50-30-20 rule'),
      p('Đây là một gợi ý chia tiền dễ nhớ. Mỗi nhà có thể chỉnh cho hợp hoàn cảnh. || This is an easy guide for sharing out money. Each family can change it.'),
      tb(['Nhóm || Group', 'Gợi ý || Guide', 'Gồm những khoản nào? || Which items?'], ['A. Cần thiết || A. Needs', 'Không quá 50% || Up to 50%', 'Ăn uống, Nhà ở, Học tập, Đi lại || Food, housing, study, transport'], ['B. Mong muốn || B. Wants', 'Không quá 30% || Up to 30%', 'Giải trí || Fun'], ['C. Tiết kiệm || C. Savings', 'Từ 20% trở lên || 20% or more', 'Tiết kiệm || {Savings|savings}']),
      h2(1, 'Hàm IF || The IF function'),
      act(1, 'Nói bằng “Nếu… thì… còn không thì…” || Say it with “If… then… otherwise…”', 'Viết một câu nhận xét cho nhóm A theo mẫu trên. Rồi gạch chân: đâu là điều kiện, đâu là hai lời nhận xét. || Write a comment for group A with this pattern. Then underline the condition and the two comments.')
    ],
    49: [
      p('“**Nếu** tỉ lệ nhóm A lớn hơn 50% **thì** ghi Cao hơn mức, **còn không thì** ghi Trong mức.” Hàm IF viết câu đó cho máy hiểu: || “**If** group A is above 50%, **then** write Cao hơn mức (above the guide); **otherwise** write Trong mức (within it).” The IF function says this to the computer:', 'book'),
      p('**=IF(logical_test, [value_if_true], [value_if_false])** || **=IF(logical_test, [value_if_true], [value_if_false])**'),
      ul('**logical_test**: điều kiện, đúng hoặc sai. || **{logical_test|logical-test}**: the condition, true or false.', '**value_if_true**: kết quả khi điều kiện đúng. || **{value_if_true|value-if-true}**: the result when it is true.', '**value_if_false**: kết quả khi điều kiện sai. || **{value_if_false|value-if-false}**: the result when it is false.'),
      fig('if12', '12a.1', 'Hàm IF chọn một trong hai kết quả || IF chooses one of two results'),
      tb(['Dấu || Sign', 'Nghĩa || Meaning', 'Ví dụ || Example'], ['>  và  < || > and <', 'lớn hơn, nhỏ hơn || greater, less than', '7>5 đúng || 7>5 is true'], ['>=  và  <= || >= and <=', 'lớn hơn hoặc bằng, nhỏ hơn hoặc bằng || at least, at most', '5>=5 đúng || 5>=5 is true'], ['=  và  <> || = and <>', 'bằng, khác || equal, not equal', '5<>5 sai || 5<>5 is false']),
      h3('Hàm IF lồng nhau: ba mức nhận xét || {Nested IF|nested-if}: three comments'),
      p('Trên 80% thì “Quá cao”; trên 50% thì “Cao hơn mức”; còn lại “Trong mức”. Đặt một hàm IF vào chỗ “khi sai” của hàm IF kia: **=IF(D3>80%,"Quá cao",IF(D3>50%,"Cao hơn mức","Trong mức"))** || Above 80%: “Quá cao” (too high); above 50%: “Cao hơn mức”; otherwise “Trong mức”. Put one IF in the “false” place of another: **=IF(D3>80%,"Quá cao",IF(D3>50%,"Cao hơn mức","Trong mức"))**'),
      tip('Xét mức cao trước. Nếu xét “>50%” trước thì 90% cũng bị ghi là “Cao hơn mức”. || Test the highest level first. If “>50%” comes first, 90% also becomes “Cao hơn mức”.', 'Chữ trong công thức đặt trong nháy kép. Máy cài tiếng Việt có thể dùng dấu ; thay cho dấu phẩy. || Put text in quotation marks. Some computers use ; instead of a comma.')
    ],
    50: [
      h2(2, 'Thực hành: nhận xét chi tiêu theo 50-30-20 || Practice: comment on spending with 50-30-20'),
      h3('a) Ghi nhóm cho từng khoản || a) Mark the group of each item'),
      p('Trong trang Chi tiêu, gõ “Nhóm” vào H2, rồi gõ A hoặc B, C vào H3:H8. || On the sheet Chi tiêu, type “Nhóm” in H2, then A, B or C in H3:H8.'),
      sheet('EGH', 2, ['Khoản chi || Item', 'Tổng tiền || Total', 'Nhóm || Group'], ['Ăn uống', '2900', 'A'], ['Nhà ở', '800', 'A'], ['Học tập', '1800', 'A'], ['Đi lại', '500', 'A'], ['Giải trí', '1500', 'B'], ['Tiết kiệm', '2500', 'C'], ['Tổng', '10000', '']),
      h3('b) Lập trang tính Nhận xét || b) Make the sheet Nhận xét'),
      p('Thêm trang tính mới, đặt tên là Nhận xét. Muốn lấy ô của trang khác, viết tên trang trong nháy đơn, dấu chấm than, rồi địa chỉ ô. || Add a new sheet named Nhận xét. To use a cell on another sheet, write three things. They are: the sheet name in single quotes, an exclamation mark, the cell address.'),
      ul("**C3**, tổng tiền của nhóm: **=SUMIF('Chi tiêu'!\\$H\\$3:\\$H\\$8,A3,'Chi tiêu'!\\$G\\$3:\\$G\\$8)**. Sao chép xuống C4, C5. || **C3**, the total of the group. Copy it down to C4 and C5.", "**D3**, tỉ lệ: **=C3/'Chi tiêu'!\\$G\\$9**. Chọn kiểu phần trăm, sao chép xuống. || **D3**, the share. Choose percent style and copy it down.", '**E3**, nhận xét nhóm A: **=IF(D3>50%,"Cao hơn mức","Trong mức")** || **E3**, the comment on group A.', '**E4**, nhận xét nhóm B: **=IF(D4>30%,"Cao hơn mức","Trong mức")** || **E4**, the comment on group B.', '**E5**, tiết kiệm thì nhiều hơn là tốt: **=IF(D5>=20%,"Đạt","Cần thêm")** || **E5**, savings: more is better.')
    ],
    51: [
      sheet('ACDE', 2, ['Nhóm || Group', 'Tổng tiền || Total', 'Tỉ lệ || Share', 'Nhận xét || Comment'], ['A', '6000', '60%', 'Cao hơn mức'], ['B', '1500', '15%', 'Trong mức'], ['C', '2500', '25%', 'Đạt']),
      p('Nhà Khoa tiết kiệm tốt, nhưng khoản cần thiết chiếm 60%. Nhận xét của máy chỉ là gợi ý: nhà có con đi học thì khoản này cao hơn là bình thường. || The family saves well, but needs take 60%. The computer’s comment is only a guide: it is normal for a family with school children.'),
      head('practice', 'Luyện tập || Practice'),
      ex('practice', 1, 'Thư viện trường tính số ngày trả sách muộn ở cột B. Viết công thức ở C2 hiện “Nhắc bạn” nếu muộn quá 3 ngày, còn không thì để trống. || The school library has the days late in column B. In C2, show “Nhắc bạn” (remind) if more than 3 days late; otherwise show nothing.', '=IF(B2>3,"Nhắc bạn","") || =IF(B2>3,"Nhắc bạn","")'),
      ex('practice', 2, 'Cửa hàng giảm giá theo số vở mua ở ô B2: từ 50 quyển giảm 10%, từ 20 quyển giảm 5%, còn lại không giảm. Viết công thức. || A shop gives discounts by the number of notebooks in B2: 50 or more, 10%; 20 or more, 5%; otherwise none. Write the formula.', '=IF(B2>=50,10%,IF(B2>=20,5%,0)). Thử: 60 cho 10%; 50 cho 10%; 35 cho 5%; 12 cho 0. || =IF(B2>=50,10%,IF(B2>=20,5%,0)). Test: 60 gives 10%; 50 gives 10%; 35 gives 5%; 12 gives 0.'),
      ex('apply', 1, 'Đổi công thức E3 thành ba mức như trang 49. Sau đó giảm tiền học hoặc tăng tiết kiệm trong bảng và xem nhận xét thay đổi. || Change E3 to three levels as on page 49. Then change the study or savings amounts and watch the comments.'),
      quiz(q('q1', 'Hàm IF dùng để: || The IF function is used to:', ['Đếm ô || Count cells', 'Chọn một trong hai kết quả theo điều kiện || Choose one of two results by a condition', 'Cộng các ô || Add cells', 'Sắp xếp || Sort'], 1, 'Đếm dùng COUNTIF, cộng dùng SUMIF. || Use COUNTIF to count and SUMIF to add.'),
        q('q2', '=IF(5>3,"Đúng","Sai") cho: || =IF(5>3,"Đúng","Sai") gives:', ['Sai', 'Đúng', 'TRUE', '5'], 1, '5>3 là đúng nên lấy kết quả thứ nhất. || 5>3 is true, so it takes the first result.'),
        q('q3', 'Nếu D3 là đúng 50% thì =IF(D3>50%,"Cao hơn mức","Trong mức") cho: || If D3 is exactly 50%, =IF(D3>50%,"Cao hơn mức","Trong mức") gives:', ['Cao hơn mức', 'Trong mức', 'Báo lỗi || An error', 'Ô trống || Nothing'], 1, '50% không lớn hơn 50%. || 50% is not greater than 50%.'),
        q('q4', 'Theo quy tắc 50-30-20, nhà thu xếp chi 10 000 nghìn đồng nên để tiết kiệm ít nhất: || By the 50-30-20 rule, from 10 000 thousand dong a family should save at least:', ['5 000', '3 000', '2 000', '200'], 2, '20% của 10 000 là 2 000. || 20% of 10 000 is 2 000.'),
        q('q5', 'Công thức nào viết đúng? || Which formula is correct?', ['=IF(B2>=5,Đạt,Chưa)', '=IF(B2>=5,"Đạt","Chưa")', '=IF("B2>=5",Đạt,Chưa)', '=IF("Đạt","Chưa",B2>=5)'], 1, 'Điều kiện đứng đầu; chữ đặt trong nháy kép. || The condition comes first; text is in quotation marks.'),
        q('q6', '=IF(B2>=50,10%,IF(B2>=20,5%,0)) với B2 là 20 cho: || =IF(B2>=50,10%,IF(B2>=20,5%,0)) with B2 = 20 gives:', ['10%', '5%', '0', '20%'], 1, '20>=50 sai, rồi 20>=20 đúng nên được 5%. || 20>=50 is false, then 20>=20 is true: 5%.'),
        q('q7', 'Trong hàm IF lồng nhau để xếp từ cao xuống thấp, cần xét: || In a nested IF from high to low, test:', ['Mức cao nhất trước || The highest level first', 'Mức thấp nhất trước || The lowest level first', 'Mức nào trước cũng được || Any order', 'Chỉ một mức || Only one level'], 0, 'Máy dừng ở điều kiện đúng đầu tiên. || The computer stops at the first true condition.'),
        q('q8', 'Ô A1 chứa 8. =IF(A1<>8,"Khác","Bằng") cho: || A1 holds 8. =IF(A1<>8,"Khác","Bằng") gives:', ['Khác', 'Bằng', '8', 'Báo lỗi || An error'], 1, 'Dấu <> nghĩa là khác. 8 khác 8 là sai. || <> means not equal. 8 not equal to 8 is false.')),
      sum('=IF(điều kiện, khi đúng, khi sai) chọn một trong hai kết quả. || =IF(test, if true, if false) chooses one of two results.', 'Nhiều mức thì lồng hàm IF, xét mức cao trước. || For more levels, nest IF and test the highest first.', '50-30-20 là gợi ý, mỗi nhà điều chỉnh cho phù hợp. || 50-30-20 is a guide; each family adapts it.'),
      voc('if-function logical-test value-if-true value-if-false comparison-operator nested-if text-string logical-value classify list-separator budget')
    ]
  });
})();

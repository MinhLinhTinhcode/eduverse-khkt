/* ==========================================================================
   TIN HỌC 9 — ĐỊNH HƯỚNG CHỦ ĐỀ a. SỬ DỤNG BẢNG TÍNH ĐIỆN TỬ NÂNG CAO
     'tin9-bai13a'  Bài 13a. Hoàn thiện bảng tính quản lí tài chính gia đình (tr. 52–55)
   NỘI DUNG NGUYÊN BẢN do nhóm dự án soạn theo tên bài và yêu cầu cần đạt của Chương trình
   Tin học 2018; không phải bản chép sách giáo khoa. Hãy đối chiếu với sách in khi có.
   ========================================================================== */
(function () {
  'use strict';
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  const { p, h2, h3, goals, act, tip, ask, ul, ol, tb, sheet, fig, code, head, ex, q, quiz, sum, voc, bai } = window.SOAN;
  D.lessons = D.lessons || {};
  D.glossary = D.glossary || {};
  const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });

  Object.assign(D.glossary, {
    savings: g('savings', '/ˈseɪ.vɪŋz/', 'n', 'tiền tiết kiệm',
      'Phần tiền thu nhập còn lại sau khi đã chi tiêu, được giữ lại cho kế hoạch sau.',
      'The family puts part of its income into savings each month.', 'Mỗi tháng gia đình để dành một phần thu nhập vào tiền tiết kiệm.'),
    surplus: g('surplus', '/ˈsɜː.pləs/', 'n', 'số dư dương (thu lớn hơn chi)',
      'Số tiền còn lại khi tổng thu lớn hơn tổng chi.',
      'A surplus means income is greater than spending.', 'Số dư dương nghĩa là thu lớn hơn chi.'),
    deficit: g('deficit', '/ˈdef.ɪ.sɪt/', 'n', 'số thiếu hụt (chi lớn hơn thu)',
      'Số tiền bị thiếu khi tổng chi lớn hơn tổng thu.',
      'A deficit warns the family to cut some spending.', 'Thiếu hụt là lời cảnh báo gia đình cần cắt giảm một số khoản chi.'),
    'summary-table': g('summary table', '/ˈsʌm.ər.i ˈteɪ.bəl/', 'n', 'bảng tổng hợp',
      'Bảng ngắn gọn dùng hàm để gom dữ liệu chi tiết thành các con số chính.',
      'The summary table shows total income, total spending and the balance.', 'Bảng tổng hợp cho biết tổng thu, tổng chi và số dư.'),
    'column-chart': g('column chart', '/ˈkɒl.əm tʃɑːt/', 'n', 'biểu đồ cột',
      'Biểu đồ dùng các cột cao thấp khác nhau để so sánh giá trị giữa các nhóm.',
      'A column chart makes it easy to see which expense is largest.', 'Biểu đồ cột giúp dễ thấy khoản chi nào lớn nhất.'),
    'conditional-formatting': g('conditional formatting', '/kənˈdɪʃ.ən.əl ˈfɔː.mæt.ɪŋ/', 'n', 'định dạng có điều kiện',
      'Tự động đổi màu hoặc kiểu ô khi giá trị của ô thoả mãn một điều kiện.',
      'Conditional formatting turns a cell red when spending is over the limit.', 'Định dạng có điều kiện làm ô chuyển màu đỏ khi chi tiêu vượt hạn mức.'),
    category: g('category', '/ˈkæt.ə.ɡər.i/', 'n', 'nhóm, khoản mục',
      'Nhóm dùng để phân loại các khoản thu hoặc chi, như Ăn uống, Học tập.',
      'Each expense belongs to one category.', 'Mỗi khoản chi thuộc về một khoản mục.'),
    'data-entry': g('data entry', '/ˈdeɪ.tə ˈen.tri/', 'n', 'nhập dữ liệu',
      'Việc gõ các số liệu thu, chi vào bảng tính.',
      'Data validation reduces mistakes during data entry.', 'Xác thực dữ liệu làm giảm sai sót khi nhập dữ liệu.'),
    'monthly-report': g('monthly report', '/ˈmʌn.θli rɪˈpɔːt/', 'n', 'báo cáo tháng',
      'Bảng hoặc trang tính trình bày kết quả thu, chi của cả tháng.',
      'Every month the family prints a short monthly report.', 'Mỗi tháng gia đình in một báo cáo tháng ngắn gọn.'),
    review: g('review', '/rɪˈvjuː/', 'v', 'xem xét lại, rà soát',
      'Kiểm tra lại số liệu và kế hoạch để rút ra điều chỉnh.',
      'At the end of the month the family reviews its spending.', 'Cuối tháng gia đình xem xét lại các khoản chi.')
  });


  D.lessons['tin9-bai13a'] = bai('13a', 'Hoàn thiện bảng tính quản lí tài chính gia đình || Completing the family finance spreadsheet', { number: 'a', label: 'Định hướng', vi: 'Sử dụng bảng tính điện tử nâng cao', en: 'Advanced use of spreadsheets' }, ['Trang tính tổng hợp', 'Biểu đồ; luyện tập; tự kiểm tra'], {
    52: [
      goals('Tạo được trang tính tổng hợp thu, chi của gia đình. || Make a {summary sheet|summary-table} of family {income|income} and {expenses|expense}.', 'Hoàn thiện được bảng tính quản lí tài chính gia đình. || Complete the family finance spreadsheet.'),
      p('Nhà Khoa có trang Thu nhập, trang Chi tiêu và trang Nhận xét. Bố chỉ hỏi một câu: “Tháng này nhà mình dư hay thiếu?” Phải mở ba trang mới trả lời được. Ta cần **một trang nhìn là hiểu**. || The family has three sheets. Dad asks one question: “Did we have money left this month?” He must open three sheets. We need **one page that tells all**.', 'fire'),
      h2(1, 'Trang tính tổng hợp || The summary sheet'),
      act(1, 'Thiết kế trên giấy || Design on paper', 'Vẽ ra giấy một trang trả lời được ba câu: Thu bao nhiêu? Chi bao nhiêu? Còn lại bao nhiêu? Số nào phải lấy từ trang tính khác? || On paper, draw a page that answers: How much came in? How much went out? How much is left? Which numbers come from other sheets?'),
      p('Trước hết, mỗi trang phải có ô tổng. Trang Chi tiêu đã có G9 = 10000. Trang Thu nhập làm tương tự: || First, each sheet needs a total. Chi tiêu already has G9 = 10000. Do the same on Thu nhập:'),
      sheet('EFG', 2, ['Khoản thu || Item', 'Số lần || Times', 'Tổng tiền || Total'], ['Lương', '1', '8000'], ['Làm thêm', '2', '2500'], ['Thưởng', '1', '1000'], ['Khác', '0', '0'], ['Tổng', '4', '11500'])
    ],
    53: [
      h3('Lấy số từ trang tính khác || Take a number from another sheet'),
      p("Công thức **='Thu nhập'!G7** gồm ba phần: tên trang tính đặt trong nháy đơn, dấu chấm than, địa chỉ ô. Khi trang Thu nhập thay đổi, ô này tự thay đổi theo. || The formula **='Thu nhập'!G7** has three parts: the sheet name in single quotes, an exclamation mark, and the cell address. When Thu nhập changes, this cell changes too.", 'book'),
      tb(['Ô trong trang Tổng hợp || Cell in Tổng hợp', 'Công thức || Formula', 'Nghĩa || Meaning'], ['B3', "='Thu nhập'!G7", 'Tổng thu || Total income'], ['B4', "='Chi tiêu'!G9", 'Tổng chi || Total expenses'], ['B5', '=B3-B4', 'Còn lại (SGK gọi là Giá trị NET) || Money left (NET in the textbook)'], ['B6', '=IF(B5>=0,"Còn dư","Thiếu")', 'Máy tự nhận xét || Automatic comment']),
      sheet('AB', 2, ['Nội dung || Item', 'Số tiền (nghìn đồng) || Amount (thousand dong)'], ['Thu nhập || Income', '11500'], ['Chi tiêu || Expenses', '10000'], ['Còn lại || Left', '1500'], ['Nhận xét || Comment', 'Còn dư']),
      tip('Đừng gõ lại số bằng tay. Hãy lấy bằng công thức để số luôn khớp. || Do not type the numbers again. Use formulas so they always match.', 'Còn lại là số âm nghĩa là chi nhiều hơn thu (thâm hụt). || A negative number means spending more than income (a {deficit|deficit}).'),
      ask('Trong ví dụ này, tiền tiết kiệm được ghi là một khoản chi. Vậy thật ra nhà Khoa để dành được bao nhiêu? || Here, savings are listed as an expense. So how much did the family really keep?')
    ],
    54: [
      h2(2, 'Thực hành: hoàn thiện bảng tính || Practice: complete the spreadsheet'),
      ol('Mở TaiChinhNhaKhoa.xlsx. Trong trang Thu nhập, dùng COUNTIF và SUMIF cho từng khoản, rồi =SUM(G3:G6) ở G7. || Open TaiChinhNhaKhoa.xlsx. On Thu nhập, use COUNTIF and SUMIF for each item, then =SUM(G3:G6) in G7.', 'Thêm trang tính Tổng hợp, nhập bảng và bốn công thức ở trang 53. || Add the sheet Tổng hợp. Enter the table and the four formulas from page 53.', 'Chọn vùng A2:B4. Vào Insert, nhóm Charts, chọn biểu đồ cột (Clustered Column). || Select A2:B4. In Insert, Charts group, choose a {column chart|column-chart} (Clustered Column).', 'Đặt tên biểu đồ “Thu và chi tháng 10”, ghi đơn vị nghìn đồng. || Name the chart “Income and expenses, October” and write the unit.', 'Đổi một số ở trang Chi tiêu. Xem trang Tổng hợp và biểu đồ có đổi theo không. || Change a number on Chi tiêu. Check that the summary and the chart change.'),
      fig('cot13', '13a.1', 'Biểu đồ cột so sánh thu và chi tháng 10 || Column chart of income and expenses, October'),
      head('practice', 'Luyện tập || Practice'),
      ex('practice', 1, 'Tháng 11 nhà Khoa thu 11 000, chi 11 800 (nghìn đồng). Ô B5 và B6 hiện gì? Em gợi ý gì cho gia đình? || In November the family earns 11 000 and spends 11 800 (thousand dong). What do B5 and B6 show? What do you suggest?', 'B5 hiện −800, B6 hiện “Thiếu”. Có thể xem lại khoản Giải trí trước, vì đó là khoản mong muốn, không phải cần thiết. || B5 shows −800 and B6 shows “Thiếu”. They could look at Fun first, because it is a want, not a need.'),
      ex('apply', 1, 'Hoàn thiện bảng quỹ em đã làm từ Bài 9a: thêm trang Tổng hợp và một biểu đồ. Trình bày trước nhóm trong hai phút. || Complete the fund table you started in Lesson 9a: add a summary sheet and a chart. Present it to your group in two minutes.')
    ],
    55: [
      quiz(q('q1', "Công thức ='Chi tiêu'!G9 lấy: || The formula ='Chi tiêu'!G9 takes:", ['Ô G9 của trang Chi tiêu || Cell G9 on the sheet Chi tiêu', 'Ô G9 của trang đang mở || Cell G9 on the open sheet', 'Chữ “Chi tiêu” || The words “Chi tiêu”', 'Cả trang Chi tiêu || The whole sheet'], 0, 'Tên trang, dấu chấm than, địa chỉ ô. || Sheet name, exclamation mark, cell address.'),
        q('q2', 'Số tiền còn lại được tính bằng: || The money left is:', ['Chi trừ thu || Expenses minus income', 'Thu trừ chi || Income minus expenses', 'Thu cộng chi || Income plus expenses', 'Thu nhân chi || Income times expenses'], 1, 'Tiền vào trừ tiền ra. || Money in minus money out.'),
        q('q3', 'Thu 9 000, chi 9 800. Còn lại là: || Income 9 000, expenses 9 800. The rest is:', ['800', '−800', '18 800', '0'], 1, '9 000 − 9 800 = −800, tức là thiếu 800. || 9 000 − 9 800 = −800: 800 short.'),
        q('q4', 'Để so sánh thu và chi, biểu đồ dễ nhìn nhất là: || To compare income and expenses, the clearest chart is:', ['Biểu đồ cột || A column chart', 'Một bức ảnh || A photo', 'Đoạn văn dài || A long text', 'Không cần gì || Nothing'], 0, 'Nhìn chiều cao hai cột là biết bên nào nhiều hơn. || The heights show which is bigger.'),
        q('q5', 'Vì sao nên lấy tổng bằng công thức, không gõ tay? || Why use a formula for totals instead of typing them?', ['Để số tự cập nhật khi dữ liệu đổi || Numbers update when the data changes', 'Để tệp nặng hơn || To make the file bigger', 'Vì gõ tay bị cấm || Because typing is not allowed', 'Để chữ đẹp hơn || To look nicer'], 0, 'Gõ tay thì số cũ vẫn nằm đó dù dữ liệu đã đổi. || Typed numbers stay old even when the data changes.'),
        q('q6', '=IF(B5>=0,"Còn dư","Thiếu") với B5 = 0 cho: || =IF(B5>=0,"Còn dư","Thiếu") with B5 = 0 gives:', ['Thiếu', 'Còn dư', '0', 'Báo lỗi || An error'], 1, '0>=0 là đúng. Muốn ghi “Vừa đủ” thì cần hàm IF lồng nhau. || 0>=0 is true. To say “just enough” you need a nested IF.'),
        q('q7', 'Hàm nào cho biết khoản Ăn uống hết bao nhiêu tiền? || Which function tells how much food cost?', ['COUNTIF', 'SUMIF', 'IF', 'Data Validation'], 1, 'SUMIF cộng tiền theo điều kiện. || SUMIF adds amounts with a condition.'),
        q('q8', 'Thứ tự làm hợp lí nhất là: || The best order is:', ['Biểu đồ, nhập dữ liệu, tính tổng || Chart, enter data, totals', 'Nhập dữ liệu đúng, tính tổng, vẽ biểu đồ || Enter correct data, totals, chart', 'Tính tổng, biểu đồ, nhập dữ liệu || Totals, chart, enter data', 'Không cần thứ tự || No order'], 1, 'Dữ liệu đúng trước, kết quả và biểu đồ mới đúng. || Correct data first; then results and charts are correct.')),
      sum("Lấy số từ trang khác bằng ='Tên trang'!Ô. || Take numbers from another sheet with ='Sheet name'!Cell.", 'Còn lại bằng thu trừ chi; số âm là thiếu. || Money left is income minus expenses; negative means short.', 'Biểu đồ cột giúp nhìn nhanh; quyết định vẫn là của gia đình. || A column chart helps you see quickly; the family still decides.'),
      voc('savings surplus deficit summary-table column-chart category data-entry monthly-report review balance income expense')
    ]
  });
})();

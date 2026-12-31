/* ==========================================================================
   TIN HỌC 9 — ĐỊNH HƯỚNG CHỦ ĐỀ a. SỬ DỤNG BẢNG TÍNH ĐIỆN TỬ NÂNG CAO
     'tin9-bai11a'  Bài 11a. Sử dụng hàm SUMIF (tr. 45–46, bản mẫu)
   Bản PDF mẫu chỉ có hai trang đầu của bài; phần thực hành, luyện tập và vận dụng
   sẽ được bổ sung khi có phần còn lại của sách. Trang 47 là phần mở rộng.
   ========================================================================== */
(function () {
  'use strict';
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  const { p, h2, h3, goals, act, tip, ask, ul, ol, tb, sheet, fig, code, head, ex, q, quiz, sum, voc, bai } = window.SOAN;
  D.lessons = D.lessons || {};
  D.glossary = D.glossary || {};
  const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });

  Object.assign(D.glossary, {
    sumif: g('SUMIF', '/ˈsʌm ɪf/', 'n', 'hàm tính tổng theo điều kiện',
      'Hàm của phần mềm bảng tính cộng các giá trị của những ô thoả mãn một điều kiện.',
      'SUMIF adds up the values that meet the condition.', 'Hàm SUMIF cộng các giá trị thoả mãn điều kiện.'),
    'sum-range': g('sum_range', '/sʌm reɪndʒ/', 'n', 'vùng cần tính tổng',
      'Tham số tuỳ chọn của SUMIF: vùng chứa các giá trị sẽ được cộng.',
      'If sum_range is omitted, SUMIF adds the cells in range.', 'Nếu bỏ qua sum_range, SUMIF cộng các ô trong range.'),
    total: g('total', '/ˈtəʊ.təl/', 'n', 'tổng',
      'Kết quả của phép cộng nhiều giá trị, ví dụ tổng tiền theo từng khoản chi.',
      'The total spent on housing is 920 thousand dong.', 'Tổng tiền chi cho khoản Ở là 920 nghìn đồng.'),
    optional: g('optional', '/ˈɒp.ʃən.əl/', 'adj', 'tuỳ chọn',
      'Không bắt buộc phải có, như tham số đặt trong dấu [ ] của công thức.',
      'The third parameter is optional.', 'Tham số thứ ba là tuỳ chọn.')
  });

  D.lessons['tin9-bai11a'] = bai('11a', 'Sử dụng hàm SUMIF || Using the SUMIF function', { number: 'a', label: 'Định hướng', vi: 'Sử dụng bảng tính điện tử nâng cao', en: 'Advanced use of spreadsheets' }, ['Cộng có điều kiện', 'Thực hành, luyện tập, tự kiểm tra'], {
    45: [
      goals('Dùng được hàm SUMIF để tính tổng theo điều kiện trong bài toán quản lí tài chính gia đình. || Use {SUMIF|sumif} to add with a condition when managing family money.'),
      p('COUNTIF cho biết nhà Khoa chi cho ăn uống 2 lần. Nhưng mẹ muốn biết: “Hết bao nhiêu tiền?” Đếm không đủ, phải **cộng**. || COUNTIF says the family paid for food twice. But Mum wants to know: “How much was it?” Counting is not enough; we must **add**.', 'fire'),
      h2(1, 'Hàm SUMIF || The SUMIF function'),
      act(1, 'Cộng thử bằng tay || Add by hand', 'Trong trang Chi tiêu, tìm các dòng có khoản Ăn uống rồi cộng số tiền ở cột C. Em đã nhìn cột nào để **chọn dòng**, cột nào để **cộng**? || On the expense sheet, find the rows with Ăn uống and add the amounts in column C. Which column helped you **choose rows**, and which did you **add**?'),
      p('Em nhìn cột B để chọn dòng, rồi cộng ở cột C: 1500 + 1400 = 2900. Hàm SUMIF làm đúng hai việc đó: || You used column B to choose rows and added column C: 1500 + 1400 = 2900. SUMIF does the same two jobs:', 'book'),
      p('**=SUMIF(range, criteria, [sum_range])** || **=SUMIF(range, criteria, [sum_range])**'),
      ul('**range**: vùng để kiểm tra điều kiện. || **{range|range}**: the cells to check.', '**criteria**: điều kiện. || **{criteria|criteria}**: the condition.', '**sum_range**: vùng để cộng. Nếu bỏ trống, hàm cộng luôn các ô trong range. || **{sum_range|sum-range}**: the cells to add. If you leave it out, the function adds the cells in range.')
    ],
    46: [
      ul('**=SUMIF(B3:B10,"Ăn uống",C3:C10)** cho tổng tiền ăn uống: **2900**. || It gives the {total|total} for food: **2900**.', '**=SUMIF(C3:C10,">1500")** cộng các số lớn hơn 1500, chỉ dùng một vùng: **4300**. || It adds the numbers above 1500, with one range only: **4300**.'),
      p('Ở công thức thứ hai, máy cộng 1800 + 2500 = 4300. Hai số 1500 không được cộng vì chúng **không lớn hơn** 1500. || In the second formula, the computer adds 1800 + 2500 = 4300. The two 1500s are left out because they are **not above** 1500.'),
      p('Để sao chép cho cả cột, khoá hai vùng dữ liệu và dùng ô chứa tên khoản: **=SUMIF(\\$B\\$3:\\$B\\$10,E3,\\$C\\$3:\\$C\\$10)** || To copy it down a column, lock both ranges and use the cell with the item’s name: **=SUMIF(\\$B\\$3:\\$B\\$10,E3,\\$C\\$3:\\$C\\$10)**'),
      tip('COUNTIF đếm **bao nhiêu lần**, SUMIF cộng **bao nhiêu tiền**. || {COUNTIF|countif} counts **how many times**; SUMIF adds **how much**.', 'range và sum_range phải bắt đầu cùng dòng, dài bằng nhau. || range and sum_range must start on the same row and have the same length.'),
      h2(2, 'Thực hành: tính tổng tiền mỗi khoản || Practice: total for each item'),
      ol('Mở TaiChinhNhaKhoa.xlsx, trang Chi tiêu. Gõ “Tổng tiền” vào G2. || Open TaiChinhNhaKhoa.xlsx, sheet Chi tiêu. Type “Tổng tiền” in G2.', 'Ở G3 gõ công thức vừa học, rồi sao chép xuống G4:G8. || In G3 type the formula above and copy it down to G4:G8.', 'Ở G9 gõ =SUM(G3:G8), so với =SUM(C3:C10). || In G9 type =SUM(G3:G8) and compare it with =SUM(C3:C10).'),
      sheet('EFG', 2, ['Khoản chi || Item', 'Số lần || Times', 'Tổng tiền || Total'], ['Ăn uống', '2', '2900'], ['Nhà ở', '2', '800'], ['Học tập', '1', '1800'], ['Đi lại', '1', '500'], ['Giải trí', '1', '1500'], ['Tiết kiệm', '1', '2500'], ['Tổng', '8', '10000'])
    ],
    47: [
      head('practice', 'Luyện tập || Practice'),
      ex('practice', 1, 'Trang Thu nhập của nhà Khoa (nghìn đồng) như dưới đây. Viết công thức tính tổng tiền làm thêm. || Here is the family’s income sheet (thousand dong). Write a formula for the total of extra work.', '=SUMIF(B3:B6,"Làm thêm",C3:C6). Kết quả: 1500 + 1000 = 2500. || =SUMIF(B3:B6,"Làm thêm",C3:C6). Result: 1500 + 1000 = 2500.'),
      sheet('ABC', 2, ['Ngày || Date', 'Khoản thu || Item', 'Số tiền || Amount'], ['1/10', 'Lương', '8000'], ['8/10', 'Làm thêm', '1500'], ['15/10', 'Thưởng', '1000'], ['22/10', 'Làm thêm', '1000']),
      ex('practice', 2, 'Bạn Long viết =SUMIF(C3:C10,"Ăn uống",B3:B10) và nhận kết quả 0. Bạn sai ở đâu? || Long writes =SUMIF(C3:C10,"Ăn uống",B3:B10) and gets 0. What is wrong?', 'Bạn đổi chỗ hai vùng. Tên khoản chi nằm ở cột B nên B3:B10 phải đứng trước. || The two ranges are swapped. The names are in column B, so B3:B10 must come first.'),
      ex('apply', 1, 'Mở bảng quỹ em làm ở Bài 9a. Dùng SUMIF tính tổng mỗi khoản thu và mỗi khoản chi. Viết một nhận xét. || Open your fund table from Lesson 9a. Use SUMIF for each income and expense item. Write one comment.'),
      quiz(q('q1', 'Hàm SUMIF dùng để: || SUMIF is used to:', ['Đếm ô || Count cells', 'Cộng các ô thoả mãn điều kiện || Add cells that meet a condition', 'Làm tròn số || Round numbers', 'Tìm số nhỏ nhất || Find the smallest number'], 1, 'Đếm là việc của COUNTIF. || Counting is the job of COUNTIF.'),
        q('q2', 'Trong =SUMIF(B3:B10,"Đi lại",C3:C10), vùng được cộng là: || In =SUMIF(B3:B10,"Đi lại",C3:C10), the cells added are in:', ['B3:B10', '"Đi lại"', 'C3:C10', 'Cả hai vùng || Both ranges'], 2, 'Tham số thứ ba là vùng cộng. || The third argument is the sum range.'),
        q('q3', 'Vùng C3:C6 chứa 200, 500, 800, 300. =SUMIF(C3:C6,">=300") cho: || C3:C6 holds 200, 500, 800, 300. =SUMIF(C3:C6,">=300") gives:', ['1300', '1600', '1800', '3'], 1, '500 + 800 + 300 = 1600. || 500 + 800 + 300 = 1600.'),
        q('q4', 'Cách kiểm tra bảng tổng hợp đúng hay sai là: || To check the summary table:', ['Tổng các khoản phải bằng tổng cột Số tiền || The item totals must equal the total of the Amount column', 'Xem màu có đẹp không || See if the colours are nice', 'Đếm số cột || Count the columns', 'Không cần kiểm tra || No check is needed'], 0, 'Nếu lệch, có khoản bị sót hoặc gõ sai tên. || If they differ, an item is missing or misspelled.')),
      sum('=SUMIF(range, criteria, [sum_range]) cộng các ô thoả mãn điều kiện. || =SUMIF(range, criteria, [sum_range]) adds cells that meet a condition.', 'range để chọn dòng, sum_range để cộng. || range chooses rows; sum_range is added.', 'Kiểm tra: tổng các khoản bằng tổng cột Số tiền. || Check: item totals equal the Amount total.'),
      voc('sumif sum-range total optional range criteria formula absolute-reference countif financial-management')
    ]
  });
})();

/* ==========================================================================
   TIN HỌC 9 — ĐỊNH HƯỚNG CHỦ ĐỀ a. SỬ DỤNG BẢNG TÍNH ĐIỆN TỬ NÂNG CAO
     'tin9-bai9a'  Bài 9a. Sử dụng công cụ xác thực dữ liệu (tr. 34–40)
   Trang 41 là phần mở rộng. Lời văn được biên soạn lại, không chép nguyên văn.
   ========================================================================== */
(function () {
  'use strict';
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  const { p, h2, h3, goals, act, tip, ask, ul, ol, tb, sheet, fig, code, head, ex, q, quiz, sum, voc, bai } = window.SOAN;
  D.lessons = D.lessons || {};
  D.glossary = D.glossary || {};
  const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });

  Object.assign(D.glossary, {
    'data-validation': g('data validation', '/ˈdeɪ.tə ˌvæl.ɪˈdeɪ.ʃən/', 'n', 'xác thực dữ liệu',
      'Công cụ của phần mềm bảng tính hạn chế kiểu dữ liệu hoặc giá trị nhập vào ô tính, giúp dữ liệu chính xác.',
      'Data Validation only accepts numbers greater than 0.', 'Xác thực dữ liệu chỉ chấp nhận số lớn hơn 0.'),
    worksheet: g('worksheet', '/ˈwɜːk.ʃiːt/', 'n', 'trang tính',
      'Một bảng gồm các hàng và cột trong tệp bảng tính, ví dụ trang tính Chi tiêu.',
      'Name the current worksheet “Chi tiêu”.', 'Đặt tên cho trang tính hiện hành là “Chi tiêu”.'),
    cell: g('cell', '/sel/', 'n', 'ô tính',
      'Giao của một hàng và một cột trong trang tính, chứa dữ liệu hoặc công thức.',
      'Select cells B3 to B10.', 'Chọn các ô từ B3 đến B10.'),
    'drop-down-list': g('drop-down list', '/ˈdrɒp.daʊn lɪst/', 'n', 'danh sách thả xuống',
      'Danh sách hiện ra khi bấm vào ô để em chọn một mục có sẵn thay vì gõ.',
      'Choose the expense from the drop-down list.', 'Chọn khoản chi từ danh sách thả xuống.'),
    income: g('income', '/ˈɪn.kʌm/', 'n', 'khoản thu, thu nhập',
      'Tiền gia đình nhận được, như lương, thưởng, làm thêm.',
      'The Income sheet records the family’s earnings.', 'Trang tính Thu nhập ghi các khoản thu của gia đình.'),
    expense: g('expense', '/ɪkˈspens/', 'n', 'khoản chi, chi tiêu',
      'Tiền gia đình bỏ ra cho ở, ăn, di chuyển, học tập, sức khoẻ,…',
      'Each expense has a date, a category and an amount.', 'Mỗi khoản chi có ngày, loại và số tiền.'),
    'financial-management': g('financial management', '/faɪˈnæn.ʃəl ˈmæn.ɪdʒ.mənt/', 'n', 'quản lí tài chính',
      'Theo dõi và cân đối các khoản thu, chi để chi tiêu hợp lí.',
      'A spreadsheet helps with family financial management.', 'Bảng tính giúp quản lí tài chính gia đình.'),
    'whole-number': g('whole number', '/həʊl ˈnʌm.bər/', 'n', 'số nguyên',
      'Kiểu dữ liệu chỉ chấp nhận các số nguyên (Whole number).',
      'This cell accepts only a whole number.', 'Ô này chỉ chấp nhận số nguyên.'),
    decimal: g('decimal', '/ˈdes.ɪ.məl/', 'n', 'số thập phân',
      'Kiểu dữ liệu chỉ chấp nhận số thập phân (Decimal).',
      'Choose Decimal to allow 2.5.', 'Chọn Decimal để cho phép nhập 2,5.'),
    'text-length': g('text length', '/tekst leŋkθ/', 'n', 'độ dài văn bản',
      'Hạn chế số kí tự của văn bản nhập vào ô.',
      'Use Text length to limit the characters.', 'Dùng Text length để giới hạn số kí tự.'),
    'error-alert': g('error alert', '/ˈer.ər əˈlɜːt/', 'n', 'thông báo lỗi',
      'Hộp thông báo hiện ra khi dữ liệu nhập sai yêu cầu xác thực.',
      'The error alert tells you to enter a number greater than 0.', 'Thông báo lỗi nhắc nhập số lớn hơn 0.'),
    'input-message': g('input message', '/ˈɪn.pʊt ˈmes.ɪdʒ/', 'n', 'thông báo nhập liệu',
      'Lời nhắc hiện ra khi chọn ô, cho biết cần nhập dữ liệu như thế nào.',
      'The input message appears when the cell is selected.', 'Thông báo nhập liệu hiện ra khi chọn ô.'),
    source: g('source', '/sɔːs/', 'n', 'nguồn',
      'Trong Data Validation, vùng chứa danh sách các giá trị được phép.',
      'Enter F2:F10 in the Source box.', 'Nhập F2:F10 vào ô Source.'),
    'data-type': g('data type', '/ˈdeɪ.tə taɪp/', 'n', 'kiểu dữ liệu',
      'Loại giá trị của dữ liệu: số, văn bản, ngày tháng, thời gian.',
      'Choose the data type that fits the problem.', 'Chọn kiểu dữ liệu phù hợp với bài toán.'),
    ribbon: g('ribbon tab', '/ˈrɪb.ən tæb/', 'n', 'dải lệnh',
      'Hàng thẻ lệnh trên đầu cửa sổ phần mềm, như Home, Insert, Data.',
      'Open the Data ribbon tab.', 'Mở dải lệnh Data.')
  });


  D.lessons['tin9-bai9a'] = bai('9a', 'Sử dụng công cụ xác thực dữ liệu || Using data validation', { number: 'a', label: 'Định hướng', vi: 'Sử dụng bảng tính điện tử nâng cao', en: 'Advanced use of spreadsheets' }, ['Bảng thu, chi của gia đình', 'Công cụ xác thực dữ liệu', 'Thực hành từng bước', 'Luyện tập; tự kiểm tra'], {
    34: [
      goals('Dùng được công cụ xác thực dữ liệu (Data Validation) để nhập đúng dữ liệu vào bảng tính quản lí tài chính. || Use {data validation|data-validation} to enter correct data in a money {spreadsheet|spreadsheet}.'),
      p('Nhà bạn Khoa ghi tiền chi trong tháng. Bố gõ “ăn uống”, mẹ gõ “Đồ ăn”, Khoa gõ nhầm số tiền thành “15oo” với hai chữ o. Cuối tháng, máy cộng sai. Có cách nào để máy **không cho gõ sai** ngay từ đầu? || Khoa’s family writes down what they spend. Dad types “ăn uống”, Mum types “Đồ ăn”, and Khoa types “15oo” with two letters o. The total is wrong. Can the computer **stop mistakes** at the start?', 'fire'),
      p('Trong năm bài 9a đến 13a, em cùng nhà bạn Khoa làm một bảng tính hoàn chỉnh, mỗi bài thêm một công cụ. || In Lessons 9a to 13a you build a full spreadsheet with Khoa’s family. Each lesson adds one tool.'),
      h2(1, 'Công cụ xác thực dữ liệu || The data validation tool'),
      act(1, 'Nhà em chi những gì? || What does your family spend on?', 'Liệt kê các khoản tiền gia đình thường chi và thường thu (không cần ghi số tiền thật). Gộp thành không quá sáu nhóm chi. || List what families usually spend on and where money comes from (no real amounts). Make no more than six spending groups.')
    ],
    35: [
      p('Bảng tính có hai trang: **Chi tiêu** ghi tiền ra, **Thu nhập** ghi tiền vào. Mỗi dòng là một lần chi hoặc thu. Đây là trang Chi tiêu tháng 10 của nhà bạn Khoa (nghìn đồng). Mọi số liệu đều do app đặt ra. || The file has two {worksheets|worksheet}: **Chi tiêu** for {expenses|expense} and **Thu nhập** for {income|income}. Each row is one payment. This is the expense sheet for October (thousand dong). All numbers are made up.', 'book'),
      sheet('ABC', 1, ['Chi tiêu tháng 10 || October expenses', '', ''], ['Ngày || Date', 'Khoản chi || Item', 'Số tiền || Amount'], ['2/10', 'Ăn uống', '1500'], ['3/10', 'Nhà ở', '650'], ['5/10', 'Học tập', '1800'], ['9/10', 'Ăn uống', '1400'], ['12/10', 'Giải trí', '1500'], ['16/10', 'Nhà ở', '150'], ['20/10', 'Đi lại', '500'], ['25/10', 'Tiết kiệm', '2500']),
      p('Danh sách khoản chi để riêng ở cột E, từ E3 đến E8: || The list of items is in column E, from E3 to E8:'),
      sheet('E', 2, ['Danh sách khoản chi || List of items'], ['Ăn uống || Food'], ['Nhà ở || Housing'], ['Học tập || Study'], ['Đi lại || Transport'], ['Giải trí || Fun'], ['Tiết kiệm || Savings']),
      tip('App và SGK dùng số liệu khác nhau. Khi làm theo SGK, em dùng địa chỉ ô trong SGK. || The app and the textbook use different data. When you follow the textbook, use its cell addresses.')
    ],
    36: [
      p('**Xác thực dữ liệu** là đặt luật cho ô tính: chỉ dữ liệu đúng luật mới được nhập. Trong Excel, lệnh nằm ở thẻ **Data**, nhóm **Data Tools**, nút **Data Validation**. || **Data validation** sets a rule for a {cell|cell}: only data that follows the rule can go in. In Excel it is in the **Data** tab, **Data Tools** group, **Data Validation** button.'),
      h3('Các luật trong ô Allow || Rules in the Allow box'),
      tb(['Luật || Rule', 'Ô chỉ nhận || The cell accepts', 'Dùng khi || Use it for'], ['Any value', 'Mọi thứ (chưa có luật) || Anything (no rule)', 'Ghi chú || Notes'], ['Whole number', 'Số nguyên || {Whole numbers|whole-number}', 'Số học sinh || Number of students'], ['Decimal', 'Số, kể cả số thập phân || Numbers, also {decimals|decimal}', 'Cân nặng, điểm || Weight, marks'], ['List', 'Một mục trong danh sách || One item from a list', 'Khoản chi || Expense item'], ['Date', 'Ngày tháng || Dates', 'Ngày chi || Date of payment'], ['Time', 'Giờ phút || Times', 'Giờ vào lớp || Start of class'], ['Text length', 'Văn bản có độ dài cho phép || Text of a set {length|text-length}', 'Mã học sinh 6 kí tự || A 6-character code'], ['Custom', 'Dữ liệu làm một công thức đúng || Data that makes a formula true', 'Luật riêng || Special rules']),
      tip('Xác thực dữ liệu giúp nhập đúng ngay từ đầu. Dữ liệu đúng thì hàm mới tính đúng. || Data validation keeps data correct from the start. Correct data gives correct results.')
    ],
    37: [
      ask('Với cột Ngày, cột Khoản chi và cột Số tiền, em chọn luật nào? || Which rule do you choose for the Date, Item and Amount columns?'),
      h2(2, 'Thực hành: tạo trang tính Chi tiêu || Practice: make the expense sheet'),
      h3('Nhiệm vụ 1. Chọn khoản chi từ danh sách || Task 1. Choose the item from a list'),
      ol('Tạo tệp mới, đặt tên trang tính là Chi tiêu. Gõ tiêu đề và danh sách khoản chi vào E3:E8 như trên. || Make a new file and name the sheet Chi tiêu. Type the headings and the list in E3:E8 as above.', 'Chọn vùng B3:B30 (rộng hơn dữ liệu để dành chỗ cho dòng mới). || Select B3:B30 (larger than the data, to leave room for new rows).', 'Vào Data, Data Validation. Trong thẻ Settings: Allow chọn **List**; Source: bấm vào ô này rồi kéo chọn E3:E8. || Open Data, Data Validation. In Settings: Allow is **List**; click the {Source|source} box and drag over E3:E8.', 'Bấm OK. Bấm vào ô B3: có mũi tên nhỏ, chọn “Ăn uống”. || Press OK. Click B3: use the small arrow and choose “Ăn uống” ({drop-down list|drop-down-list}).')
    ],
    38: [
      h3('Nhiệm vụ 2. Số tiền phải là số lớn hơn 0 || Task 2. The amount must be greater than 0'),
      ol('Chọn vùng C3:C30, mở Data Validation. || Select C3:C30 and open Data Validation.', 'Allow: **Whole number**; Data: **greater than**; Minimum: **0**. || Allow: **Whole number**; Data: **greater than**; Minimum: **0**.', 'Bấm OK rồi thử gõ −500, 0, “15oo”, 1500 vào C3. || Press OK, then try −500, 0, “15oo” and 1500 in C3.'),
      tb(['Em gõ || You type', 'Máy làm gì? || What happens?', 'Vì sao? || Why?'], ['−500', 'Báo lỗi || Error', 'Nhỏ hơn 0 || Less than 0'], ['0', 'Báo lỗi || Error', 'Không lớn hơn 0 || Not greater than 0'], ['15oo', 'Báo lỗi || Error', 'Là chữ, không phải số || It is text, not a number'], ['1500', 'Nhận || Accepted', 'Số nguyên lớn hơn 0 || A whole number above 0'])
    ],
    39: [
      h3('Nhiệm vụ 3. Viết lời nhắc và lời báo lỗi || Task 3. Write a hint and an error message'),
      tb(['Thẻ || Tab', 'Hiện khi nào? || When does it show?', 'Em viết || You write'], ['Input Message', 'Khi bấm vào ô || When you click the cell', '“Gõ số tiền, đơn vị nghìn đồng” || “Type the amount in thousand dong”'], ['Error Alert', 'Khi gõ sai luật || When the data breaks the rule', '“Số tiền phải là số lớn hơn 0” || “The amount must be above 0”']),
      p('Lời báo lỗi tốt nói rõ **sai gì** và **sửa thế nào**. Đừng chỉ viết “Lỗi!”. || A good {error alert|error-alert} says **what is wrong** and **how to fix it**. Do not just write “Error!”.'),
      p('Lưu tệp với tên TaiChinhNhaKhoa.xlsx để dùng tiếp ở các bài sau. || Save the file as TaiChinhNhaKhoa.xlsx for the next lessons.'),
      tip('Luật chỉ kiểm tra dữ liệu **gõ mới**. Dữ liệu có sẵn từ trước không tự bị báo lỗi. || The rule checks **new typing** only. Old data does not show an error by itself.')
    ],
    40: [
      head('practice', 'Luyện tập || Practice'),
      ex('practice', 1, 'Thêm trang tính **Thu nhập** có cột Ngày, Khoản thu, Số tiền. Danh sách khoản thu: Lương, Làm thêm, Thưởng, Khác. Đặt luật cho hai cột sau. || Add a sheet **Thu nhập** with Date, Item and Amount. Income items: Salary, Extra work, Bonus, Other. Set rules for the last two columns.', 'Khoản thu: List, Source là vùng chứa bốn mục. Số tiền: Whole number, greater than, 0. || Item: List, with the four cells as Source. Amount: Whole number, greater than, 0.'),
      ex('practice', 2, 'Cột Điểm chỉ nhận số từ 0 đến 10, có thể là 7,5. Em chọn luật nào? || A Marks column accepts 0 to 10, including 7.5. Which rule do you choose?', 'Decimal, between, Minimum 0, Maximum 10. Không chọn Whole number vì 7,5 không phải số nguyên. || Decimal, between, Minimum 0, Maximum 10. Not Whole number, because 7.5 is not whole.'),
      ex('apply', 1, 'Tạo bảng thu, chi cho quỹ của nhóm hoặc lớp em (dùng số liệu ví dụ). Đặt ít nhất hai luật xác thực. || Make an income and expense table for your group or class fund (sample numbers). Set at least two rules.')
    ],
    41: [
      quiz(q('q1', 'Lệnh Data Validation nằm ở thẻ nào của Excel? || Which Excel tab has Data Validation?', ['Home', 'Insert', 'Data', 'View'], 2, 'Thẻ Data, nhóm Data Tools. || The Data tab, in the Data Tools group.'),
        q('q2', 'Muốn ô chỉ cho chọn một mục có sẵn, em chọn Allow là: || To let people pick only from ready items, Allow is:', ['List', 'Date', 'Any value', 'Time'], 0, 'List tạo danh sách thả xuống. || List makes a drop-down list.'),
        q('q3', 'Luật “Whole number, greater than, 0” nhận giá trị nào? || Which value does “Whole number, greater than, 0” accept?', ['0', '−3', '2,5 || 2.5', '12'], 3, '12 là số nguyên và lớn hơn 0. || 12 is whole and greater than 0.'),
        q('q4', 'Lời nhắc hiện ra khi em vừa bấm vào ô được viết ở thẻ: || The hint you see when you click a cell is written in:', ['Settings', 'Input Message', 'Error Alert', 'Clear All'], 1, 'Error Alert chỉ hiện khi gõ sai. || Error Alert shows only after a mistake.')),
      sum('Xác thực dữ liệu đặt luật cho ô tính để tránh gõ sai. || Data validation sets rules for cells to prevent mistakes.', 'List dùng cho mục có sẵn; Whole number, Decimal dùng cho số. || Use List for ready items; Whole number and Decimal for numbers.', 'Input Message để nhắc, Error Alert để báo lỗi. || Input Message gives a hint; Error Alert reports a mistake.'),
      voc('data-validation worksheet cell drop-down-list income expense financial-management whole-number decimal text-length error-alert input-message source data-type spreadsheet')
    ]
  });
})();

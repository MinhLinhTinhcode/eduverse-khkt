/* TIN HỌC 9 — BÀI 1. Trang 5–8 đi kèm SGK; trang 9–10 là phần tự kiểm tra. Lời văn, ví dụ do dự án tự viết. */
(function () {
  'use strict';
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  D.lessons = D.lessons || {};
  const { p, h2, h3, goals, act, tip, ask, ul, tb, head, ex, q, quiz, sum, voc, bai } = window.SOAN;

  D.lessons['tin9-bai1'] = bai('1', 'Thế giới kĩ thuật số || The digital world', { number: '1', vi: 'Máy tính và cộng đồng', en: 'Computers and the community' }, ['Thiết bị có bộ xử lí', 'Khả năng của máy tính', 'Tác động của công nghệ thông tin', 'Tự kiểm tra'], {
    5: [
      goals('Chỉ ra được các thiết bị có bộ xử lí ở quanh em, nêu ví dụ. || Find {devices|device} with a {processor|processor} around you, with examples.', 'Nói được máy tính làm tốt những việc gì và dùng vào đâu trong khoa học, đời sống. || Say what computers do well and where science and daily life use them.', 'Giải thích được công nghệ thông tin làm thay đổi việc học và xã hội thế nào. || Explain how {information|information} technology changes learning and {society|society}.'),
      p('Sáng nay em đã dùng bao nhiêu “máy tính”? Điện thoại, nồi cơm điện tử, thang máy, thẻ xe buýt… Nhiều đồ vật không giống máy tính nhưng bên trong vẫn có một “bộ não” nhỏ. || How many “computers” did you use this morning? Phones, rice cookers, lifts, bus cards… Many things do not look like computers. But they have a small “brain” inside.', 'fire'),
      h2(1, 'Thiết bị có bộ xử lí || Devices with a processor'),
      act(1, 'Nồi cơm điện tử biết gì? || What does an electronic rice cooker know?', 'Em bấm nút “Nấu cháo”. Nồi nhận thông tin gì? Nó tự làm gì? Em thấy kết quả gì? || You press “Porridge”. What information does the cooker get? What does it do by itself? What result do you see?'),
      p('Nồi nhận lệnh từ nút bấm và nhiệt độ từ cảm biến (**đầu vào**), quyết định đun mạnh hay nhẹ (**xử lí**), rồi đun và báo chuông (**đầu ra**). Bộ phận làm việc xử lí gọi là **bộ xử lí**. || The cooker gets your command and the temperature ({input|input}). It decides how strongly to heat (processing). Then it heats and rings a bell ({output|output}). The part that does the processing is the **processor**.')
    ],
    6: [
      h3('Bộ xử lí có ở đâu? || Where are processors?'),
      tb(['Nơi || Place', 'Thiết bị || Device', 'Nó xử lí gì? || What does it process?'], ['Nhà em || Your home', 'Máy giặt, điều hoà || Washing machine, air conditioner', 'Khối lượng đồ, nhiệt độ phòng || Weight of clothes, room temperature'], ['Trường học || School', 'Bảng tương tác, máy chiếu || Smart board, projector', 'Nét viết, hình ảnh || Handwriting, images'], ['Bệnh viện || Hospital', 'Máy đo nhịp tim, máy chụp X-quang || Heart monitor, X-ray machine', 'Tín hiệu từ cơ thể || Signals from the body'], ['Đường phố || Streets', 'Đèn giao thông thông minh || Smart traffic lights', 'Số xe đang chờ || The number of waiting cars'], ['Nông trại || Farms', 'Máy tưới có cảm biến || Watering machine with sensors', 'Độ ẩm của đất || Soil moisture']),
      tip('Thiết bị có bộ xử lí có ở khắp nơi. Chúng tự làm một phần việc xử lí thông tin thay con người. || Devices with processors are everywhere. They do part of the information processing for people.'),
      ask('Trong lớp em có những thiết bị nào có bộ xử lí? Đầu vào và đầu ra của mỗi thiết bị là gì? || Which devices in your classroom have a processor? What are their input and output?'),
      h2(2, 'Máy tính làm được gì cho khoa học và đời sống? || What can computers do for science and life?'),
      act(2, 'Thử thách 60 giây || The 60-second challenge', 'Một bạn tính nhẩm 48 × 37, một bạn dùng máy tính. Ai nhanh hơn? Nếu phải làm 1 000 phép tính như vậy thì sao? || One student works out 48 × 37 in the head, another uses a computer. Who is faster? What about 1 000 such problems?')
    ],
    7: [
      h3('Ba điểm mạnh của máy tính || Three strengths of computers'),
      ul('**Tính nhanh và chính xác:** hàng tỉ phép tính mỗi giây, không mệt. || **Fast and accurate:** billions of calculations each second, without getting tired.', '**Nhớ được nhiều:** một thẻ nhớ nhỏ chứa được hàng nghìn ảnh và bài học. || **Large {memory|memory}:** a small card can hold thousands of photos and lessons.', '**Kết nối rộng:** gửi thông tin đi khắp thế giới trong vài giây. || **Wide connection:** information goes around the world in seconds.'),
      h3('Vài ứng dụng || Some uses'),
      ul('Dự báo thời tiết: siêu máy tính tính toán từ rất nhiều số liệu đo được. || Weather forecasts: supercomputers calculate from a lot of measured {data|data}.', 'Y tế: ghép nhiều ảnh chụp thành hình bên trong cơ thể. || Medicine: many scans are joined into a picture of the inside of the body.', 'Thiên văn: kính viễn vọng không gian gửi ảnh về Trái Đất. || Astronomy: space telescopes send pictures back to Earth.', 'Đời sống: tìm đường, gọi xe, mua hàng, học trực tuyến. || Daily life: maps, taxis, shopping and online lessons.'),
      tip('Tính nhanh, nhớ nhiều, kết nối rộng: nhờ ba điểm này, máy tính có ích trong hầu hết các lĩnh vực. || Fast calculation, large memory, wide connection: these make computers useful almost everywhere.'),
      h2(3, 'Tác động lên giáo dục và xã hội || Effects on education and society'),
      act(3, 'Trước và nay || Then and now', 'Hỏi ông bà hoặc cha mẹ: ngày trước muốn tìm một thông tin, muốn nói chuyện với người ở xa thì làm thế nào? So với bây giờ. || Ask your parents or grandparents: how did they find information or talk to people far away? Compare with today.')
    ],
    8: [
      tb(['', 'Điều tốt || Benefits', 'Điều cần cẩn thận || Take care'], ['Học tập || Learning', 'Học mọi lúc, mọi nơi; nhiều bài học miễn phí. || Learn anytime, anywhere; many free lessons.', 'Dễ sao nhãng, dễ chép bài. || Easy to lose focus or copy.'], ['Giao tiếp || Communication', 'Gọi video cho người thân ở xa. || Video calls with family far away.', 'Ít trò chuyện trực tiếp. || Less talking face to face.'], ['Tin tức || News', 'Biết tin rất nhanh. || News arrives fast.', 'Có cả tin giả. || Some news is false.'], ['Sức khoẻ || Health', 'Có ứng dụng nhắc uống nước, tập thể dục. || Apps remind you to drink water and exercise.', 'Mỏi mắt, thiếu ngủ nếu dùng quá lâu. || Tired eyes and little sleep if used too long.']),
      tip('Công nghệ thông tin đem lại nhiều thay đổi tốt cho giáo dục và xã hội. Có ích hay có hại là do cách ta dùng. || Information technology brings many good changes. Whether it helps or harms depends on how we use it.'),
      head('practice', 'Luyện tập || Practice'),
      ex('practice', 1, 'Chọn một thiết bị trong nhà em. Viết đầu vào, việc xử lí và đầu ra của nó. || Choose a device at home. Write its input, processing and output.', 'Ví dụ thang máy. Đầu vào: nút tầng em bấm. Xử lí: chọn hướng đi, thứ tự dừng. Đầu ra: thang chạy, mở cửa, hiện số tầng. || Example: a lift. Input: the floor button. Processing: choose the direction and stops. Output: it moves, opens the doors and shows the floor.'),
      ex('apply', 1, 'Lập “hợp đồng dùng điện thoại” của em: dùng để học việc gì, mỗi ngày bao lâu, lúc nào thì cất đi. || Write your own “phone contract”: what you learn with it, how long each day, and when you put it away.')
    ],
    9: [
      head('extra', 'Thử nghiệm và tự kiểm tra || Try it and check yourself'),
      { t: 'bits', title: { vi: 'Thử nghiệm: bit và kí tự', en: 'Try it: bits and characters' }, vi: 'Bấm vào từng bit để đổi giữa 0 và 1, hoặc gõ một kí tự vào ô bên dưới. Máy tính lưu mỗi kí tự cơ bản bằng một byte.', en: 'Click a {bit} to switch between 0 and 1, or type a character below. A computer stores each basic character in one {byte}.' },
      quiz(q('q1', 'Thiết bị nào có bộ xử lí? || Which device has a processor?', ['Thước kẻ || A ruler', 'Thang máy || A lift', 'Quyển vở || A notebook', 'Cục tẩy || An eraser'], 1, 'Thang máy nhận lệnh từ nút bấm và tự quyết định đi đến tầng nào. || A lift takes commands and decides where to go.'),
        q('q2', 'Thứ tự làm việc của thiết bị có bộ xử lí là: || A device with a processor works in this order:', ['Xử lí, đầu vào, đầu ra || Processing, input, output', 'Đầu vào, xử lí, đầu ra || Input, processing, output', 'Đầu ra, đầu vào, xử lí || Output, input, processing', 'Đầu vào, đầu ra, xử lí || Input, output, processing'], 1, 'Nhận thông tin, xử lí, rồi đưa ra kết quả. || It gets information, processes it, then gives a result.'),
        q('q3', 'Dự báo thời tiết cần siêu máy tính chủ yếu vì: || Weather forecasts need supercomputers mainly because:', ['Phải tính rất nhiều trong thời gian ngắn || There is a lot to calculate in a short time', 'Máy tính đẹp hơn || Computers look nicer', 'Máy tính tạo ra mưa || Computers make rain', 'Không có lí do || There is no reason'], 0, 'Đó là khả năng tính nhanh và chính xác. || That is fast, accurate calculation.'),
        q('q4', 'Cách dùng công nghệ nào có ích nhất cho việc học? || Which use of technology helps learning most?', ['Chép nguyên bài giải trên mạng || Copying answers online', 'Xem lại bài giảng chỗ chưa hiểu || Watching again the part you did not understand', 'Vừa học vừa lướt tin || Studying while scrolling', 'Thức khuya chơi trò chơi || Playing games late at night'], 1, 'Công nghệ có ích khi em chủ động dùng để hiểu bài. || Technology helps when you use it to understand.'))
    ],
    10: [
      sum('Thiết bị có bộ xử lí có ở khắp nơi: nhận đầu vào, xử lí, đưa ra đầu ra. || Devices with processors are everywhere: input, processing, output.', 'Máy tính tính nhanh, nhớ nhiều, kết nối rộng nên có ích trong nhiều lĩnh vực. || Computers are fast, remember a lot and connect widely, so many fields use them.', 'Công nghệ thông tin thay đổi giáo dục và xã hội; cần dùng đúng cách. || Information technology changes education and society; use it well.'),
      voc('digital device information technology processor input output memory society computer data bit byte')
    ]
  });
})();

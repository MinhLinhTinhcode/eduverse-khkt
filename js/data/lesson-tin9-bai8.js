/* ==========================================================================
   TIN HỌC 9 — CHỦ ĐỀ 4. ỨNG DỤNG TIN HỌC
     'tin9-bai8'  Bài 8. Thực hành: Sử dụng công cụ trực quan trình bày
                  thông tin trong trao đổi và hợp tác (tr. 30–33)
   Trang 34 là phần mở rộng. Lời văn được biên soạn lại, không chép nguyên văn.
   ========================================================================== */
(function () {
  'use strict';
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  const { p, h2, h3, goals, act, tip, ask, ul, ol, tb, sheet, fig, code, head, ex, q, quiz, sum, voc, bai } = window.SOAN;
  D.lessons = D.lessons || {};
  D.glossary = D.glossary || {};
  const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });

  Object.assign(D.glossary, {
    hyperlink: g('hyperlink', '/ˈhaɪ.pə.lɪŋk/', 'n', 'đường liên kết, siêu liên kết',
      'Địa chỉ gắn vào một nhánh hay trang để mở ngay trang web hoặc tệp khác, ví dụ video trên Internet.',
      'Insert a hyperlink to the video on the Internet.', 'Chèn đường liên kết đến video trên Internet.'),
    topic: g('topic', '/ˈtɒp.ɪk/', 'n', 'chủ đề (nhánh)',
      'Một nhánh trong sơ đồ tư duy hoặc nội dung chính của một bài.',
      'Create the main topic and the sub-topics.', 'Tạo chủ đề chính và các chủ đề nhánh.'),
    'slide': g('slide', '/slaɪd/', 'n', 'trang chiếu',
      'Một trang trong bài trình chiếu.',
      'Add a slide about Blaise Pascal.', 'Thêm một trang chiếu về Blaise Pascal.'),
    'insert-video': g('insert', '/ɪnˈsɜːt/', 'v', 'chèn',
      'Đưa thêm hình ảnh, video, đường liên kết vào sơ đồ hay trang chiếu.',
      'Insert a video into the slide.', 'Chèn video vào trang chiếu.'),
    'file-name': g('file name', '/faɪl neɪm/', 'n', 'tên tệp',
      'Tên dùng để lưu và nhận biết một tệp, ví dụ LuocSu.emm.',
      'Save the file with the name LuocSu.emm.', 'Lưu tệp với tên LuocSu.emm.'),
    outline: g('outline slide', '/ˈaʊt.laɪn slaɪd/', 'n', 'trang dàn ý',
      'Trang chiếu liệt kê các mục nội dung chính của bài trình chiếu.',
      'The outline slide lists five items.', 'Trang dàn ý liệt kê năm mục.'),
    dialog: g('dialog box', '/ˈdaɪ.ə.lɒɡ bɒks/', 'n', 'hộp thoại',
      'Cửa sổ nhỏ xuất hiện để em chọn tuỳ chọn hoặc nhập thông tin.',
      'Choose a file in the Open dialog box.', 'Chọn tệp trong hộp thoại Open.'),
    generation: g('generation', '/ˌdʒen.əˈreɪ.ʃən/', 'n', 'thế hệ',
      'Giai đoạn phát triển của máy tính điện tử, ví dụ thế hệ thứ nhất (1945–1955).',
      'ENIAC belongs to the first generation of computers.', 'ENIAC thuộc thế hệ máy tính đầu tiên.')
  });

  D.lessons['tin9-bai8'] = bai('8', 'Thực hành: Sử dụng công cụ trực quan trình bày thông tin trong trao đổi và hợp tác || Practice: Using visual tools to share information and work together', { number: '4', vi: 'Ứng dụng tin học', en: 'Applied informatics' }, ['Nhiệm vụ 1: sơ đồ có đính kèm', 'Nhiệm vụ 2, 3: trình bày, trình chiếu', 'Tự kiểm tra'], {
    30: [
      goals('Dùng hình ảnh, biểu đồ, video một cách hợp lí. || Use pictures, charts and videos well.', 'Tạo được sơ đồ tư duy có đính kèm văn bản, ảnh, video, trang tính. || Make a {mind map|mind-map} with attached texts, pictures, videos and spreadsheets.', 'Tạo được bài trình chiếu có hình ảnh, biểu đồ, video hợp lí. || Make a {presentation|presentation} with suitable pictures, charts and videos.'),
      p('Bài trước, nhóm Hà đã có ý tưởng cho dự án **Nước sạch quê em**. Hôm nay em làm sản phẩm thật. Em có thể dùng dự án của nhóm em. || In the last lesson, Ha’s group planned **Clean Water in Our Village**. Today you make the real thing. You may use your own project.', 'fire'),
      h2(1, 'Nhiệm vụ 1. Sơ đồ tư duy có đính kèm || Task 1. A mind map with attachments'),
      p('**Yêu cầu.** Vẽ sơ đồ trên máy và đính kèm ít nhất ba loại tệp. || **Task.** Draw the map on a computer and attach at least three kinds of files.'),
      h3('Chuẩn bị || Get ready'),
      p('Tạo một thư mục NuocSach và để mọi tệp vào đó. Đặt tên tệp rõ ràng, không dấu: || Make a folder NuocSach and put all files in it. Use clear {file names|file-name} without accents:'),
      tb(['Tệp || File', 'Nội dung || Content'], ['gieng.jpg', 'Ảnh giếng nước do nhóm chụp || Your own photo of a well'], ['phongvan.docx', 'Câu trả lời phỏng vấn || Interview answers'], ['chiphi.xlsx', 'Chi phí làm bình lọc || Cost of the filter'])
    ],
    31: [
      h3('Bảng chi phí trong chiphi.xlsx (đồng) || The cost table in chiphi.xlsx (dong)'),
      sheet('ABCD', 1, ['Vật liệu || Material', 'Số lượng || Number', 'Đơn giá || Price', 'Tiền || Cost'], ['Chai nhựa 5 lít || 5-litre bottle', '2', '5000', '10000'], ['Than hoạt tính (gói) || Charcoal (pack)', '1', '35000', '35000'], ['Cát, sỏi (túi) || Sand, gravel (bag)', '2', '10000', '20000'], ['Tổng || Total', '', '', '65000']),
      p('Công thức ở D2 là =B2*C2, sao chép xuống D4; ở D5 là =SUM(D2:D4). || The formula in D2 is =B2*C2, copied down to D4. In D5 it is =SUM(D2:D4).'),
      h3('Các bước || Steps'),
      ol('Mở phần mềm sơ đồ tư duy trường em đang dùng. Tạo chủ đề chính “Nước sạch quê em” và bốn nhánh. || Open your school’s mind-map software. Make the main {topic|topic} “Clean Water” and four branches.', 'Chọn một nhánh, tìm lệnh đính kèm tệp (thường là hình chiếc kẹp giấy, trong thẻ Insert), rồi chọn tệp. || Select a branch. Find the attach command (often a paper clip in the Insert tab). Choose the file.', 'Với video trên mạng: chép địa chỉ, chọn nhánh, dùng lệnh chèn liên kết (Hyperlink), dán vào rồi bấm OK. || For an online video: copy its address, select a branch, use the {Hyperlink|hyperlink} command, paste and press OK.', 'Bấm thử từng biểu tượng xem tệp có mở được không. Lưu lại. || Click every icon to check that the file opens. Save.'),
      tip('Khi gửi sơ đồ cho bạn, nhớ gửi cả tệp đính kèm hoặc đặt tất cả vào thư mục dùng chung. Nếu không, bạn bấm vào sẽ không mở được. || When you send the map, send the attached files too, or use a shared folder. Otherwise they will not open.')
    ],
    32: [
      h2(2, 'Nhiệm vụ 2. Trình bày sơ đồ trước nhóm || Task 2. Present the map to your group'),
      p('**Yêu cầu.** Một bạn trình bày, cả nhóm góp ý và chia việc. || **Task.** One student presents; the group gives ideas and shares the jobs.'),
      tb(['Vai || Role', 'Việc || Job', 'Câu mẫu || Sample sentence'], ['Người trình bày || Presenter', 'Đi từng nhánh, mở tệp đính kèm || Go through each branch, open the files', 'Nhánh này nói về… || This branch is about…'], ['Người hỏi || Questioner', 'Hỏi chỗ chưa rõ || Ask about unclear points', 'Bạn lấy số liệu này ở đâu? || Where did you get this data?'], ['Thư kí || Secretary', 'Ghi góp ý, ai làm gì, bao giờ xong || Write ideas, who does what, by when', 'Mai làm phần này trước thứ Sáu. || Mai does this part before Friday.']),
      h2(3, 'Nhiệm vụ 3. Bài trình chiếu || Task 3. The presentation'),
      p('**Yêu cầu.** Làm bài trình chiếu 5 trang có đủ ảnh, biểu đồ hoặc dòng thời gian, và video ngắn. || **Task.** Make five {slides|slide} with a picture, a chart or timeline, and a short video.'),
      tb(['Trang || Slide', 'Nội dung || Content', 'Hình thức || Form'], ['1', 'Tên dự án, tên nhóm || Project and group name', 'Một ảnh lớn || One big picture'], ['2', 'Dàn ý || {Outline|outline}', 'Danh sách 3 ý || A list of 3 points'], ['3', 'Các mốc làm việc || Project dates', 'Dòng thời gian || Timeline'], ['4', 'Kết quả đo || Test results', 'Biểu đồ cột || Column chart'], ['5', 'Cách lọc nước || How to filter water', 'Video dưới 1 phút || A video under 1 minute'])
    ],
    33: [
      fig('line8', '8.1', 'Dòng thời gian dự án của nhóm Hà || The timeline of the group’s project'),
      h3('Chèn video có sẵn trong máy || Insert a video from your computer'),
      p('Trong PowerPoint: chọn thẻ **Insert**, chọn **Video**, chọn **This Device**, rồi chọn tệp. Tên lệnh có thể khác một chút tuỳ phiên bản. || In PowerPoint: choose **Insert**, **Video**, **This Device**, then the file ({insert a video|insert-video}). Names may differ a little by version.'),
      tip('Ảnh và video tự chụp, tự quay là tốt nhất. Nếu lấy của người khác thì xin phép và ghi nguồn. || Your own photos and videos are best. If they belong to others, ask and name the source.'),
      head('practice', 'Luyện tập || Practice'),
      ex('practice', 1, 'Trình bày thử trước nhóm bạn. Nhóm bạn chấm theo bốn câu hỏi, mỗi câu trả lời “rồi” hoặc “chưa”: || Present to another group. They answer four questions with “yes” or “not yet”:'),
      ol('Ngồi cuối lớp có đọc được chữ không? || Can people at the back read the text?', 'Mỗi trang có một ý chính không? || Is there one main idea on each slide?', 'Ảnh, biểu đồ có giúp hiểu nhanh hơn không? || Do the pictures and charts help?', 'Có ghi nguồn không? || Are the sources named?'),
      ex('apply', 1, 'Sửa sản phẩm theo góp ý. Chia sẻ bản cuối cho cả lớp bằng một trong bốn cách đã học ở Bài 7. || Improve your work using the comments. Share the final version in one of the four ways from Lesson 7.')
    ],
    34: [
      quiz(q('q1', 'Muốn người xem bấm vào một nhánh để mở video trên mạng, em dùng: || To let viewers open an online video from a branch, you use:', ['Chèn liên kết (Hyperlink) || Insert a hyperlink', 'Đổi màu chữ || Change text colour', 'In sơ đồ || Print the map', 'Xoá nhánh || Delete the branch'], 0, 'Liên kết mở thẳng trang có video. || The link opens the page with the video.'),
        q('q2', 'Em gửi sơ đồ cho bạn nhưng bạn không mở được ảnh đính kèm. Lí do hay gặp là: || Your friend gets the map but cannot open the attached photo. A common reason is:', ['Chưa gửi kèm tệp ảnh || You did not send the photo file', 'Sơ đồ quá đẹp || The map is too pretty', 'Bạn ngồi xa || Your friend sits far away', 'Ảnh có màu || The photo has colours'], 0, 'Sơ đồ có thể chỉ giữ đường dẫn tới tệp trên máy em. || The map may only keep the path to a file on your computer.'),
        q('q3', '2 chai giá 5 000 đồng, 1 gói than 35 000 đồng, 2 túi cát 10 000 đồng. Tổng là: || Two bottles at 5 000 dong, one pack at 35 000 and two bags at 10 000. The total is:', ['50 000 đồng || 50 000 dong', '65 000 đồng || 65 000 dong', '55 000 đồng || 55 000 dong', '80 000 đồng || 80 000 dong'], 1, '10 000 + 35 000 + 20 000 = 65 000. || 10 000 + 35 000 + 20 000 = 65 000.')),
      sum('Để mọi tệp trong một thư mục, đặt tên rõ ràng, rồi mới đính kèm. || Put all files in one folder with clear names, then attach them.', 'Trình bày, nghe góp ý, chia việc, sửa lại. || Present, listen, share the jobs, improve.', 'Mỗi trang chiếu một ý; chọn ảnh, biểu đồ, video đúng việc. || One idea per slide; choose the right picture, chart or video.'),
      voc('hyperlink topic slide insert-video file-name outline attach timeline mind-map presentation')
    ]
  });
})();

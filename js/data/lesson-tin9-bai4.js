/* ==========================================================================
   TIN HỌC 9 — CHỦ ĐỀ 3. ĐẠO ĐỨC, PHÁP LUẬT VÀ VĂN HOÁ TRONG MÔI TRƯỜNG SỐ
     'tin9-bai4'  Bài 4. Một số vấn đề pháp lí về sử dụng dịch vụ Internet (tr. 15–19)
   Trang 20 là phần mở rộng (trắc nghiệm, tóm tắt, từ vựng).
   Lời văn được biên soạn lại, không chép nguyên văn sách giáo khoa.
   ========================================================================== */
(function () {
  'use strict';
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  const { p, h2, h3, goals, act, tip, ask, ul, ol, tb, sheet, fig, code, head, ex, q, quiz, sum, voc, bai } = window.SOAN;
  D.lessons = D.lessons || {};
  D.glossary = D.glossary || {};
  const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });

  Object.assign(D.glossary, {
    'negative-impact': g('negative impact', '/ˈneɡ.ə.tɪv ˈɪm.pækt/', 'n', 'tác động tiêu cực',
      'Ảnh hưởng xấu mà công nghệ số có thể gây ra cho con người và xã hội.',
      'Digital technology can have a negative impact on health.', 'Công nghệ số có thể tác động tiêu cực đến sức khoẻ.'),
    addiction: g('addiction', '/əˈdɪk.ʃən/', 'n', 'sự nghiện',
      'Tình trạng không kiểm soát được việc sử dụng, ví dụ nghiện Internet hay trò chơi điện tử.',
      'Playing games for too long can lead to addiction.', 'Chơi trò chơi quá lâu có thể dẫn đến nghiện.'),
    privacy: g('privacy', '/ˈprɪv.ə.si/', 'n', 'quyền riêng tư',
      'Quyền giữ kín thông tin cá nhân, không bị người khác biết hoặc sử dụng trái phép.',
      'Leaked personal data puts your privacy at risk.', 'Dữ liệu cá nhân bị lộ khiến quyền riêng tư bị đe doạ.'),
    'personal-information': g('personal information', '/ˈpɜː.sən.əl ˌɪn.fəˈmeɪ.ʃən/', 'n', 'thông tin cá nhân',
      'Thông tin về một người như họ tên, số điện thoại, địa chỉ nhà, tài khoản ngân hàng.',
      'Never share personal information with strangers.', 'Đừng bao giờ chia sẻ thông tin cá nhân với người lạ.'),
    steal: g('steal', '/stiːl/', 'v', 'đánh cắp',
      'Lấy trộm, ví dụ đánh cắp dữ liệu hay tài khoản.',
      'Hackers steal bank account data.', 'Tin tặc đánh cắp dữ liệu tài khoản ngân hàng.'),
    unemployment: g('unemployment', '/ˌʌn.ɪmˈplɔɪ.mənt/', 'n', 'thất nghiệp',
      'Tình trạng người lao động mất việc, có thể tăng khi tự động hoá phát triển.',
      'Automation may increase unemployment.', 'Tự động hoá có thể làm tăng thất nghiệp.'),
    'electronic-waste': g('electronic waste', '/ˌel.ekˈtrɒn.ɪk weɪst/', 'n', 'rác thải điện tử',
      'Thiết bị số lỗi thời bị thải bỏ, gây nguy hại cho môi trường.',
      'Old phones become electronic waste.', 'Điện thoại cũ trở thành rác thải điện tử.'),
    anonymous: g('anonymous', '/əˈnɒn.ɪ.məs/', 'adj', 'ẩn danh',
      'Không để lộ danh tính thật khi hoạt động trên mạng.',
      'Chatting with anonymous people can be unsafe.', 'Trò chuyện với người ẩn danh có thể không an toàn.'),
    law: g('law', '/lɔː/', 'n', 'luật, pháp luật',
      'Quy định do Quốc hội ban hành mà mọi người phải tuân theo.',
      'The Law on Cybersecurity was issued in 2018.', 'Luật An ninh mạng được ban hành năm 2018.'),
    decree: g('decree', '/dɪˈkriː/', 'n', 'nghị định',
      'Văn bản của Chính phủ hướng dẫn thi hành luật.',
      'Decree 72/2013/ND-CP regulates Internet services.', 'Nghị định 72/2013/NĐ-CP quy định về dịch vụ Internet.'),
    cybersecurity: g('cybersecurity', '/ˈsaɪ.bə.sɪˌkjʊə.rə.ti/', 'n', 'an ninh mạng',
      'Hoạt động bảo vệ an ninh quốc gia và trật tự, an toàn xã hội trên không gian mạng.',
      'The Law on Cybersecurity bans some online acts.', 'Luật An ninh mạng nghiêm cấm một số hành vi trên mạng.'),
    'information-security': g('information security', '/ˌɪn.fəˈmeɪ.ʃən sɪˈkjʊə.rə.ti/', 'n', 'an toàn thông tin',
      'Bảo vệ thông tin và hệ thống khỏi truy cập, sửa đổi hay phá hoại trái phép.',
      'Information security protects data from attacks.', 'An toàn thông tin bảo vệ dữ liệu khỏi các cuộc tấn công.'),
    copyright: g('copyright', '/ˈkɒp.i.raɪt/', 'n', 'bản quyền',
      'Quyền của chủ sở hữu đối với tác phẩm, dữ liệu, phần mềm; dùng không phép là vi phạm.',
      'Using software without a licence breaks copyright.', 'Dùng phần mềm không có giấy phép là vi phạm bản quyền.'),
    'intellectual-property': g('intellectual property', '/ˌɪn.təˈlek.tʃu.əl ˈprɒp.ə.ti/', 'n', 'sở hữu trí tuệ',
      'Quyền đối với sản phẩm của trí óc như văn bản, hình ảnh, chương trình.',
      'Copying someone’s code violates intellectual property.', 'Sao chép mã của người khác vi phạm sở hữu trí tuệ.'),
    malware: g('malware', '/ˈmæl.weər/', 'n', 'phần mềm độc hại',
      'Phần mềm (như virus máy tính) gây hại cho máy tính và dữ liệu.',
      'Malware spreads through fake links.', 'Phần mềm độc hại lan truyền qua các liên kết giả.'),
    virus: g('computer virus', '/kəmˈpjuː.tə ˈvaɪ.rəs/', 'n', 'virus máy tính',
      'Một loại phần mềm độc hại tự lây lan và phá hoại.',
      'Do not click links that may spread a virus.', 'Đừng bấm vào liên kết có thể lây virus.'),
    spam: g('spam', '/spæm/', 'n', 'thư rác, tin nhắn rác',
      'Thư hoặc tin nhắn quảng cáo gửi nhiều lần cho người không muốn nhận.',
      'Spam fills up your inbox.', 'Thư rác làm đầy hộp thư của em.'),
    cyberbullying: g('cyberbullying', '/ˈsaɪ.bəˌbʊl.i.ɪŋ/', 'n', 'bắt nạt qua mạng',
      'Dùng lời nói, hình ảnh, video để chỉ trích, hạ nhục người khác trên mạng.',
      'Cyberbullying hurts victims deeply.', 'Bắt nạt qua mạng làm tổn thương nạn nhân sâu sắc.'),
    ethics: g('ethics', '/ˈeθ.ɪks/', 'n', 'đạo đức',
      'Chuẩn mực về điều nên và không nên làm trong ứng xử.',
      'Online ethics means respecting others.', 'Đạo đức trên mạng là tôn trọng người khác.'),
    'digital-culture': g('digital culture', '/ˈdɪdʒ.ɪ.təl ˈkʌl.tʃər/', 'n', 'văn hoá số',
      'Cách ứng xử lịch sự, văn minh khi hoạt động trong môi trường số.',
      'Polite words are part of digital culture.', 'Lời nói lịch sự là một phần của văn hoá số.'),
    'illegal-act': g('illegal act', '/ɪˈliː.ɡəl ækt/', 'n', 'hành vi vi phạm pháp luật',
      'Hành vi trái với quy định của pháp luật.',
      'Spreading false news can be an illegal act.', 'Phát tán tin sai sự thật có thể là hành vi vi phạm pháp luật.')
  });

  D.lessons['tin9-bai4'] = bai('4', 'Một số vấn đề pháp lí về sử dụng dịch vụ Internet || Some legal matters in using Internet services', { number: '3', vi: 'Đạo đức, pháp luật và văn hoá trong môi trường số', en: 'Ethics, law and culture in the digital environment' }, ['Mặt trái của công nghệ số', 'Hành vi nên tránh', 'Pháp luật nói gì', 'Tự kiểm tra'], {
    15: [
      goals('Nói được một số tác hại của công nghệ số với con người và xã hội, có ví dụ. || Describe some {negative impacts|negative-impact} of digital technology, with examples.', 'Nêu được một số văn bản pháp luật về sử dụng Internet; biết vì sao phải xin phép khi dùng thông tin của người khác. || Name some {laws|law} about using the Internet, and say why we need permission to use others’ information.', 'Nhận ra được hành vi vi phạm pháp luật, trái đạo đức, thiếu văn hoá trên mạng. || Recognise illegal, unethical and rude behaviour online.'),
      p('Vy đăng ảnh cả nhà đi biển kèm dòng chữ “Nhà mình đi vắng ba ngày!” và gắn vị trí. Tối hôm đó, một người lạ nhắn tin hỏi địa chỉ nhà. Vy nên lo điều gì? || Vy posts a family beach photo with “We are away for three days!” and her location. That night a stranger asks for her address. What should Vy worry about?', 'fire'),
      h2(1, 'Mặt trái của công nghệ số || The downside of digital technology'),
      act(1, 'Hai cột || Two columns', 'Kẻ hai cột: “Giúp em” và “Có thể hại em”. Điền ba điều cho mỗi cột từ chính việc dùng điện thoại của em. || Draw two columns: “Helps me” and “Can harm me”. Fill in three things each, from your own phone use.')
    ],
    16: [
      tb(['Ảnh hưởng đến || Effect on', 'Ví dụ || Examples', 'Em có thể làm gì? || What can you do?'], ['Sức khoẻ || Health', 'Mỏi mắt, mất ngủ, nghiện trò chơi || Tired eyes, no sleep, game {addiction|addiction}', 'Đặt giờ dừng, để điện thoại ngoài phòng ngủ || Set a stop time; keep the phone out of the bedroom'], ['Quyền riêng tư || {Privacy|privacy}', 'Lộ ảnh, địa chỉ, mật khẩu || Leaked photos, address, passwords', 'Không đăng địa chỉ, lịch đi vắng || Do not post your address or travel plans'], ['Tiền bạc || Money', 'Bị lừa chuyển tiền, mất tài khoản || Money {scams|scam}, stolen accounts', 'Không bấm liên kết lạ, hỏi người lớn || Avoid strange links; ask an adult'], ['Xã hội || Society', 'Tin giả lan nhanh; một số việc làm mất đi || False news spreads; some jobs disappear', 'Kiểm tra trước khi chia sẻ; học kĩ năng mới || Check before sharing; learn new skills'], ['Môi trường || Environment', 'Rác thải điện tử || {Electronic waste|electronic-waste}', 'Dùng bền, bỏ đúng nơi thu gom || Use devices longer; recycle properly']),
      tip('Công nghệ số có cả mặt tốt và mặt hại. Biết mặt hại để dùng an toàn, không phải để sợ. || Digital technology has good and bad sides. We learn the bad side to stay safe, not to be afraid.'),
      ask('Nhờ công cụ trí tuệ nhân tạo viết hộ cả bài văn thì em mất điều gì? Dùng thế nào cho đúng? || If an AI tool writes your whole essay, what do you lose? How can you use it well?')
    ],
    17: [
      h2(2, 'Sử dụng Internet đúng luật và có văn hoá || Using the Internet legally and politely'),
      act(2, 'Được hay không được? || OK or not OK?', 'Với mỗi việc, cả lớp giơ thẻ “Được” hoặc “Không”: (1) chúc mừng sinh nhật bạn trên mạng; (2) lấy tranh của người khác làm của mình; (3) ghép mặt bạn vào ảnh để trêu; (4) chia sẻ một khoá học hay. || For each action show “OK” or “Not OK”: (1) wish a friend happy birthday; (2) use someone’s drawing as your own; (3) put a friend’s face on a funny picture; (4) share a good course.'),
      h3('Những hành vi cần tránh || What to avoid'),
      tb(['Hành vi || Behaviour', 'Vì sao sai? || Why is it wrong?'], ['Đăng hoặc chia sẻ tin sai sự thật || Posting or sharing false news', 'Làm hại người khác, gây hoang mang || It harms people and causes fear'], ['Đưa ảnh, thông tin của người khác khi chưa được đồng ý || Posting others’ photos or data without permission', 'Xâm phạm quyền riêng tư || It breaks their privacy'], ['Lấy tranh, bài viết, phần mềm không xin phép || Using pictures, texts or software without permission', 'Xâm phạm quyền sở hữu trí tuệ || It breaks {intellectual property|intellectual-property} rights'], ['Bắt nạt, chế giễu, dùng lời thô tục || {Bullying|cyberbullying}, mocking, rude words', 'Làm người khác tổn thương || It hurts people'], ['Giả danh để lừa đảo, gửi liên kết lừa || Pretending to be someone to cheat; fake links', 'Chiếm đoạt tài sản, thông tin || It steals money or information'], ['Gửi tin quảng cáo dồn dập || Sending {spam|spam}', 'Làm phiền người không muốn nhận || It bothers people who do not want it'])
    ],
    18: [
      h3('Pháp luật nói gì? || What does the law say?'),
      p('Pháp luật thay đổi theo thời gian. SGK nhắc ba văn bản; đến nay cả ba đã được thay bằng văn bản mới. Khi cần dùng thật, em xem văn bản **đang có hiệu lực**. || Laws change with time. The textbook names three documents; all three have now been replaced. For real use, read the law that is **in force today**.', 'book'),
      tb(['Trong SGK || In the textbook', 'Đang có hiệu lực || In force now'], ['Luật Công nghệ thông tin (67/2006/QH11) || Law on Information Technology, 2006', 'Luật Chuyển đổi số (148/2025/QH15), từ 1/7/2026 || Law on Digital Transformation, 2025'], ['Nghị định 72/2013/NĐ-CP || {Decree|decree} 72/2013', 'Nghị định 147/2024/NĐ-CP, từ 25/12/2024 || Decree 147/2024'], ['Luật An ninh mạng 2018 || Law on {Cybersecurity|cybersecurity}, 2018', 'Luật An ninh mạng (116/2025/QH15), từ 1/7/2026 || Law on Cybersecurity, 2025']),
      p('Bảng tra ngày 24/12/2026. Thầy cô kiểm tra lại trên trang văn bản của Chính phủ trước khi dạy. || Checked on 24 December 2026. Teachers should check the government’s legal website before the lesson.'),
      h3('Ba câu hỏi trước khi đăng || Three questions before you post'),
      ol('**Có đúng không?** Em đã kiểm tra nguồn chưa? || **Is it true?** Have you checked the source?', '**Có được phép không?** Ảnh, bài, tên của ai? Họ đã đồng ý chưa? || **Is it allowed?** Whose photo, text or name is it? Did they agree?', '**Có tử tế không?** Nếu là mình, em có buồn không? || **Is it kind?** Would it hurt you?')
    ],
    19: [
      tip('Trên mạng cũng như ngoài đời: tôn trọng pháp luật, tôn trọng người khác, chịu trách nhiệm về lời nói và việc làm. || Online is like real life: respect the law, respect people, and take responsibility.', 'Dùng dữ liệu, phần mềm của người khác thì xin phép và ghi nguồn. || Ask for permission and name the source when you use others’ data or software.'),
      head('practice', 'Luyện tập || Practice'),
      ex('practice', 1, 'Tuấn nhận tin nhắn: “Bạn trúng tai nghe! Gửi liên kết này cho 10 người và nhập mật khẩu để nhận.” Tuấn nên làm gì? Vì sao? || Tuan gets a message: “You won headphones! Send this link to 10 people and type your password.” What should he do, and why?', 'Không bấm, không nhập mật khẩu, không gửi tiếp; báo cho người lớn. Đây là dấu hiệu lừa đảo, và gửi tiếp sẽ làm bạn bè cũng bị hại. || Do not click, type the password or send it on; tell an adult. It looks like a scam and could harm friends too.'),
      ex('practice', 2, 'Nêu một hành vi trên mạng vi phạm pháp luật và một hành vi chỉ thiếu văn hoá. || Give one online action that breaks the law and one that is only rude.', 'Ví dụ: giả danh để lừa tiền là vi phạm pháp luật. Viết toàn chữ in hoa để “hét” vào người khác là thiếu văn hoá. || For example: pretending to be someone to take money breaks the law. Typing in capitals to “shout” is rude.'),
      ex('apply', 1, 'Cùng nhóm soạn “Nội quy nhóm chat của lớp” gồm 5 điều. Mỗi điều nói rõ nên làm gì. || With your group, write five rules for the class chat. Each rule says what to do.')
    ],
    20: [
      quiz(q('q1', 'Đâu là tác hại của công nghệ số với môi trường? || Which harms the environment?', ['Gửi thư điện tử || Sending emails', 'Rác thải điện tử || Electronic waste', 'Học trực tuyến || Online lessons', 'Tra từ điển || Looking up a word'], 1, 'Thiết bị cũ bị vứt bỏ chứa chất độc hại. || Old devices contain harmful materials.'),
        q('q2', 'Em muốn dùng một bức tranh trên mạng cho báo tường. Việc nên làm là: || You want to use an online picture for the class newspaper. You should:', ['Xin phép tác giả hoặc chọn tranh cho dùng tự do, và ghi nguồn || Ask the author or choose a free picture, and name the source', 'Xoá tên tác giả || Remove the author’s name', 'Ghi tên mình || Write your own name', 'Dùng luôn vì ở trên mạng || Just use it, it is online'], 0, 'Tranh trên mạng vẫn có chủ sở hữu. || Pictures online still have owners.'),
        q('q3', 'Trước khi đăng ảnh có mặt bạn cùng lớp, em cần: || Before posting a photo of a classmate, you need:', ['Chỉnh ảnh cho đẹp || To edit it', 'Bạn ấy đồng ý || Their permission', 'Nhiều lượt thích || Many likes', 'Không cần gì || Nothing'], 1, 'Ảnh của ai thì người đó có quyền quyết định. || People have a say over their own photos.'),
        q('q4', 'Vì sao cần xem văn bản luật mới nhất? || Why should we read the newest law?', ['Vì luật có thể đã được sửa hoặc thay thế || Because laws may be changed or replaced', 'Vì luật cũ khó đọc || Because old laws are hard to read', 'Vì chữ to hơn || Because the letters are bigger', 'Không cần || We do not need to'], 0, 'Chỉ văn bản đang có hiệu lực mới được áp dụng. || Only laws in force are applied.')),
      sum('Công nghệ số có thể hại sức khoẻ, quyền riêng tư, tiền bạc, xã hội và môi trường. || Digital technology can harm health, privacy, money, society and the environment.', 'Tránh tin giả, bắt nạt, lừa đảo, dùng đồ của người khác không xin phép. || Avoid false news, bullying, scams, and using others’ work without permission.', 'Dùng Internet theo văn bản pháp luật đang có hiệu lực. || Follow the laws that are in force today.'),
      voc('negative-impact addiction privacy personal-information electronic-waste law decree cybersecurity copyright intellectual-property spam cyberbullying ethics digital-culture illegal-act scam')
    ]
  });
})();

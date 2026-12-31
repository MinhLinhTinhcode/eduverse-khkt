/* ==========================================================================
   TIN HỌC 9 — CHỦ ĐỀ 4. ỨNG DỤNG TIN HỌC
     'tin9-bai5'  Bài 5. Tìm hiểu phần mềm mô phỏng (tr. 20–22)
   Trang 23 là phần mở rộng. Lời văn được biên soạn lại, không chép nguyên văn.
   ========================================================================== */
(function () {
  'use strict';
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  const { p, h2, h3, goals, act, tip, ask, ul, ol, tb, sheet, fig, code, head, ex, q, quiz, sum, voc, bai } = window.SOAN;
  D.lessons = D.lessons || {};
  D.glossary = D.glossary || {};
  const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });

  Object.assign(D.glossary, {
    simulation: g('simulation', '/ˌsɪm.jəˈleɪ.ʃən/', 'n', 'sự mô phỏng',
      'Cách dùng máy tính để thể hiện trực quan hoạt động của một đối tượng hay hiện tượng.',
      'A simulation lets you watch an electric circuit work.', 'Mô phỏng cho phép em quan sát mạch điện hoạt động.'),
    'simulation-software': g('simulation software', '/ˌsɪm.jəˈleɪ.ʃən ˈsɒft.weər/', 'n', 'phần mềm mô phỏng',
      'Phần mềm thể hiện trực quan sự vận động của một đối tượng, cho phép người dùng tương tác và tìm hiểu cách đối tượng hoạt động.',
      'Simulation software lets you test ideas safely.', 'Phần mềm mô phỏng cho phép em thử ý tưởng một cách an toàn.'),
    simulate: g('simulate', '/ˈsɪm.jə.leɪt/', 'v', 'mô phỏng',
      'Tạo ra mô hình trên máy tính bắt chước hoạt động của sự vật thật.',
      'This program simulates a chemistry experiment.', 'Chương trình này mô phỏng một thí nghiệm hoá học.'),
    'virtual-experiment': g('virtual experiment', '/ˈvɜː.tʃu.əl ɪkˈsper.ɪ.mənt/', 'n', 'thí nghiệm ảo',
      'Thí nghiệm thực hiện trên máy tính bằng phần mềm mô phỏng.',
      'A virtual experiment costs nothing and is safe.', 'Thí nghiệm ảo không tốn kém và an toàn.'),
    interact: g('interact', '/ˌɪn.təˈrækt/', 'v', 'tương tác',
      'Tác động qua lại giữa người dùng và phần mềm, ví dụ chọn và thay đổi tỉ lệ các màu.',
      'You can interact with the software by changing the ratios.', 'Em có thể tương tác với phần mềm bằng cách đổi tỉ lệ.'),
    colour: g('colour mixing', '/ˈkʌl.ə ˈmɪk.sɪŋ/', 'n', 'pha màu',
      'Trộn các màu cơ bản theo tỉ lệ để tạo màu mới.',
      'Colour mixing needs a lot of practice.', 'Pha màu cần nhiều luyện tập.'),
    'colour-system': g('colour system', '/ˈkʌl.ə ˈsɪs.təm/', 'n', 'hệ màu',
      'Tập các màu cơ bản và cách kết hợp chúng, như RGB, CMYK, RYB.',
      'RGB and CMYK are different colour systems.', 'RGB và CMYK là các hệ màu khác nhau.'),
    experiment: g('experiment', '/ɪkˈsper.ɪ.mənt/', 'n', 'thí nghiệm',
      'Việc làm thử để quan sát và tìm hiểu một hiện tượng.',
      'A physics experiment can be simulated.', 'Thí nghiệm vật lí có thể được mô phỏng.'),
    flowchart: g('flowchart', '/ˈfləʊ.tʃɑːt/', 'n', 'sơ đồ khối',
      'Sơ đồ mô tả thuật toán bằng các khối và mũi tên.',
      'Flowgorithm runs an algorithm drawn as a flowchart.', 'Flowgorithm chạy thuật toán vẽ dưới dạng sơ đồ khối.'),
    algorithm: g('algorithm', '/ˈæl.ɡə.rɪ.ðəm/', 'n', 'thuật toán',
      'Dãy hữu hạn các bước chỉ dẫn máy tính thực hiện để giải quyết một vấn đề.',
      'An algorithm can be tested before it is coded.', 'Thuật toán có thể được chạy thử trước khi viết mã.'),
    'low-cost': g('low-cost', '/ləʊ kɒst/', 'adj', 'chi phí thấp',
      'Tốn ít tiền, vật liệu và thời gian.',
      'Simulation is a low-cost way to study an object.', 'Mô phỏng là cách tìm hiểu đối tượng với chi phí thấp.')
  });

  D.lessons['tin9-bai5'] = bai('5', 'Tìm hiểu phần mềm mô phỏng || Exploring simulation software', { number: '4', vi: 'Ứng dụng tin học', en: 'Applied informatics' }, ['Phần mềm mô phỏng là gì', 'Lợi ích và cách chọn'], {
    20: [
      goals('Nêu được ví dụ phần mềm mô phỏng và nói được lợi ích của nó. || Give examples of {simulation software|simulation-software} and say how it helps.'),
      p('Phi công tương lai không lái máy bay thật ngay buổi đầu. Họ ngồi trong buồng lái giả, nhìn màn hình, gặp đủ loại thời tiết, và có “rơi” cũng không ai bị thương. || Future pilots do not fly a real plane on day one. They sit in a pretend cockpit and meet all kinds of weather. Nobody is hurt if they “crash”.', 'fire'),
      h2(1, 'Phần mềm mô phỏng || Simulation software'),
      act(1, 'Mạch điện không bao giờ cháy || A circuit that never burns', 'Vào mục **Thí nghiệm** của EduVerse, mở một thí nghiệm điện. Tăng hiệu điện thế thật cao. Điều gì xảy ra trên màn hình? Nếu là mạch thật thì sao? || Open **Labs** in EduVerse and choose an electricity lab. Raise the voltage a lot. What happens on the screen? What would happen in a real circuit?')
    ],
    21: [
      p('Phần mềm em vừa dùng là **phần mềm mô phỏng**. Nó làm theo cách hoạt động của một vật hay một hiện tượng thật. Em đổi các điều kiện, phần mềm cho thấy kết quả. || You have just used **simulation software**. It copies how a real thing works. You change the conditions and it shows the result.', 'book'),
      tb(['Môn || Subject', 'Phần mềm || Software', 'Mô phỏng gì? || What does it {simulate|simulate}?'], ['Vật lí || Physics', 'PhET, Crocodile Physics', 'Mạch điện, chuyển động, ánh sáng || Circuits, motion, light'], ['Hoá học || Chemistry', 'ChemLab', 'Thí nghiệm hoá học || Chemistry {experiments|experiment}'], ['Toán || Maths', 'GeoGebra', 'Hình vẽ thay đổi khi kéo điểm || Shapes that change when you drag a point'], ['Tin học || Informatics', 'Flowgorithm', 'Chạy thử sơ đồ khối || Running a {flowchart|flowchart}'], ['Đời sống || Daily life', 'Phần mềm tập lái xe || Driving practice software', 'Đường phố, xe cộ, thời tiết || Streets, traffic, weather']),
      tip('Phần mềm mô phỏng cho thấy một đối tượng hoạt động thế nào và để em **tương tác**: đổi điều kiện, xem kết quả. || Simulation software shows how something works and lets you {interact|interact}: change the conditions and see the result.'),
      ask('Xem phim về núi lửa có phải là dùng phần mềm mô phỏng không? Vì sao? || Is watching a film about volcanoes using simulation software? Why?'),
      h2(2, 'Lợi ích của phần mềm mô phỏng || Benefits of simulation software'),
      act(2, 'Thật và ảo || Real and virtual', 'So sánh làm thí nghiệm mạch điện thật với thí nghiệm trên màn hình: chi phí, thời gian, an toàn, cảm giác khi làm. || Compare a real circuit experiment with one on the screen: cost, time, safety and feeling.')
    ],
    22: [
      tb(['Lợi ích || Benefit', 'Ví dụ || Example'], ['Rẻ, tiết kiệm || {Low cost|low-cost}', 'Lắp 20 mạch điện mà không tốn dây, pin || Build 20 circuits without using wires or batteries'], ['An toàn || Safe', 'Thử phản ứng nguy hiểm không sợ bỏng || Try a dangerous reaction with no burns'], ['Dễ thấy, dễ hiểu || Easy to see', 'Nhìn được electron chạy trong dây || See electrons moving in a wire'], ['Thử được nhiều trường hợp || Many cases', 'Đổi số liệu và làm lại ngay || Change the numbers and try again at once'], ['Thấy điều khó gặp || See rare things', 'Nhật thực, động đất, vũ trụ || Eclipses, earthquakes, space']),
      p('Mô phỏng vẫn có giới hạn: phần mềm làm theo quy tắc đã lập trình, có thể đơn giản hơn đời thật. Vì vậy nó hỗ trợ chứ không thay được thực hành thật. || Simulations have limits: they follow programmed rules and may be simpler than real life. They support real practice but do not replace it.'),
      tip('Chọn phần mềm tốt: nguồn rõ ràng, đúng khoa học, có bản quyền hoặc miễn phí hợp pháp. || Choose good software: clear source, correct science, licensed or legally free.'),
      head('practice', 'Luyện tập || Practice'),
      ex('practice', 1, 'Chọn một phần mềm mô phỏng. Trả lời: nó mô phỏng gì, em đổi được điều kiện nào, em học được gì? || Choose one simulation. Answer: what does it simulate, what can you change, what did you learn?', 'Ví dụ thí nghiệm định luật Ohm trong EduVerse: mô phỏng mạch điện; đổi được U và R; thấy I tăng khi U tăng, I giảm khi R tăng. || Example: the Ohm’s law lab in EduVerse. It simulates a circuit; you change U and R; I rises with U and falls when R rises.'),
      ex('apply', 1, 'Tìm một phần mềm pha màu trên mạng. Trộn từng cặp màu xanh lơ, hồng sẫm, vàng (hệ CMYK) và ghi lại màu em nhận được. || Find a colour-mixing simulator online. Mix cyan, magenta and yellow (the CMYK {system|colour-system}) in pairs and write down the results.', 'Xanh lơ với vàng cho lục; hồng sẫm với vàng cho đỏ; xanh lơ với hồng sẫm cho lam. || Cyan and yellow make green; magenta and yellow make red; cyan and magenta make blue.')
    ],
    23: [
      quiz(q('q1', 'Phần mềm mô phỏng khác phim khoa học ở điểm nào? || How is a simulation different from a science film?', ['Em đổi được điều kiện và thấy kết quả thay đổi || You change conditions and the result changes', 'Phim dài hơn || Films are longer', 'Phần mềm có nhạc || Software has music', 'Không khác gì || No difference'], 0, 'Tương tác là đặc điểm quan trọng của mô phỏng. || Interaction is the key feature.'),
        q('q2', 'Lợi ích nào đúng khi mô phỏng phản ứng hoá học nguy hiểm? || What is the benefit of simulating a dangerous reaction?', ['Không cần hiểu bài || No need to understand', 'An toàn, làm lại được nhiều lần || Safe, and can be repeated', 'Thay hẳn được phòng thí nghiệm || It fully replaces the lab', 'Luôn đúng tuyệt đối || It is always perfectly right'], 1, 'Mô phỏng an toàn và dễ làm lại, nhưng không thay hẳn thực hành. || It is safe and repeatable but does not fully replace practice.'),
        q('q3', 'GeoGebra giúp em mô phỏng: || GeoGebra helps you simulate:', ['Hình học, đồ thị || Geometry and graphs', 'Bài hát || Songs', 'Thư điện tử || Emails', 'Tường lửa || Firewalls'], 0, 'Kéo một điểm, hình và số đo thay đổi theo. || Drag a point and the shape and measures change.')),
      sum('Phần mềm mô phỏng làm theo cách hoạt động của đối tượng thật và cho em tương tác. || Simulation software copies real behaviour and lets you interact.', 'Lợi ích: rẻ, an toàn, dễ thấy, thử được nhiều trường hợp. || Benefits: cheap, safe, easy to see, many cases.', 'Mô phỏng hỗ trợ, không thay thế thực hành thật. || Simulations support real practice; they do not replace it.'),
      voc('simulation simulation-software simulate virtual-experiment interact experiment colour colour-system flowchart low-cost copyright')
    ]
  });
})();

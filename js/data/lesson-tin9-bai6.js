/* ==========================================================================
   TIN HỌC 9 — CHỦ ĐỀ 4. ỨNG DỤNG TIN HỌC
     'tin9-bai6'  Bài 6. Thực hành: Khai thác phần mềm mô phỏng (tr. 23–26)
   Trang 27 là phần mở rộng. Lời văn được biên soạn lại, không chép nguyên văn.
   ========================================================================== */
(function () {
  'use strict';
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  const { p, h2, h3, goals, act, tip, ask, ul, ol, tb, sheet, fig, code, head, ex, q, quiz, sum, voc, bai } = window.SOAN;
  D.lessons = D.lessons || {};
  D.glossary = D.glossary || {};
  const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });

  Object.assign(D.glossary, {
    'energy-conversion': g('energy conversion', '/ˈen.ə.dʒi kənˈvɜː.ʃən/', 'n', 'chuyển hoá năng lượng',
      'Quá trình năng lượng chuyển từ dạng này sang dạng khác, ví dụ cơ năng thành điện năng.',
      'The simulation shows energy conversion step by step.', 'Mô phỏng cho thấy sự chuyển hoá năng lượng từng bước.'),
    energy: g('energy', '/ˈen.ə.dʒi/', 'n', 'năng lượng',
      'Khả năng sinh công; có nhiều dạng như cơ, điện, nhiệt, quang, hoá.',
      'Heat is a form of energy.', 'Nhiệt là một dạng năng lượng.'),
    circuit: g('circuit', '/ˈsɜː.kɪt/', 'n', 'mạch điện',
      'Hệ thống gồm nguồn, dây nối và thiết bị để dòng điện chạy qua.',
      'Build a simple circuit with a battery and a bulb.', 'Hãy lắp một mạch điện đơn giản gồm pin và bóng đèn.'),
    current: g('electric current', '/ɪˈlek.trɪk ˈkʌr.ənt/', 'n', 'dòng điện, cường độ dòng điện',
      'Dòng các hạt mang điện chuyển động; cường độ đo bằng ampe.',
      'The ammeter shows the current in the bulb.', 'Ampe kế cho biết cường độ dòng điện qua bóng đèn.'),
    ammeter: g('ammeter', '/ˈæm.iː.tər/', 'n', 'ampe kế',
      'Dụng cụ đo cường độ dòng điện, phải mắc nối tiếp với đoạn mạch cần đo.',
      'Connect the ammeter in series with the bulb.', 'Hãy mắc ampe kế nối tiếp với bóng đèn.'),
    voltmeter: g('voltmeter', '/ˈvɒlt.miː.tər/', 'n', 'vôn kế',
      'Dụng cụ đo hiệu điện thế (điện áp), mắc song song với đoạn mạch cần đo.',
      'A voltmeter is connected in parallel.', 'Vôn kế được mắc song song.'),
    'in-series': g('in series', '/ɪn ˈsɪə.riːz/', 'adv', 'nối tiếp',
      'Mắc thiết bị nối đuôi nhau trên cùng một nhánh của mạch.',
      'Connect the ammeter in series.', 'Hãy mắc ampe kế nối tiếp.'),
    'in-parallel': g('in parallel', '/ɪn ˈpær.ə.lel/', 'adv', 'song song',
      'Mắc thiết bị vào hai đầu của đoạn mạch.',
      'The voltmeter is connected in parallel.', 'Vôn kế được mắc song song.'),
    resistor: g('resistor', '/rɪˈzɪs.tər/', 'n', 'điện trở',
      'Linh kiện cản trở dòng điện trong mạch.',
      'Change the value of the resistor and watch the current.', 'Hãy đổi giá trị điện trở và quan sát dòng điện.'),
    voltage: g('voltage', '/ˈvəʊl.tɪdʒ/', 'n', 'điện áp, hiệu điện thế',
      'Đại lượng đo bằng vôn, gây ra dòng điện trong mạch.',
      'The battery gives a voltage of 9 V.', 'Pin cho điện áp 9 V.'),
    'geometry-software': g('geometry software', '/dʒiˈɒm.ə.tri ˈsɒft.weər/', 'n', 'phần mềm hình học',
      'Phần mềm vẽ và đo các hình hình học, như Geometer’s Sketchpad, GeoGebra.',
      'Geometry software can measure segments exactly.', 'Phần mềm hình học đo chính xác các đoạn thẳng.'),
    'golden-ratio': g('golden ratio', '/ˈɡəʊl.dən ˈreɪ.ʃi.əʊ/', 'n', 'tỉ lệ vàng',
      'Tỉ số (1 + √5)/2 ≈ 1,618 xuất hiện giữa các đoạn thẳng trong ngôi sao năm cánh đều.',
      'The golden ratio is about 1.618.', 'Tỉ lệ vàng xấp xỉ 1,618.'),
    segment: g('line segment', '/laɪn ˈseɡ.mənt/', 'n', 'đoạn thẳng',
      'Phần đường thẳng giới hạn bởi hai điểm.',
      'Measure the length of segment AB.', 'Hãy đo độ dài đoạn thẳng AB.'),
    measure: g('measure', '/ˈmeʒ.ər/', 'v', 'đo',
      'Xác định độ dài, cường độ,… bằng dụng cụ hoặc công cụ phần mềm.',
      'Use the Measure menu to find a length.', 'Dùng mục Measure để tìm độ dài.')
  });

  D.lessons['tin9-bai6'] = bai('6', 'Thực hành: Khai thác phần mềm mô phỏng || Practice: Using simulation software', { number: '4', vi: 'Ứng dụng tin học', en: 'Applied informatics' }, ['Nhiệm vụ 1: năng lượng', 'Nhiệm vụ 2: đo dòng điện', 'Nhiệm vụ 3: khám phá hình học'], {
    23: [
      goals('Nói được em đã học được gì từ một vài phần mềm mô phỏng. || Say what you learned from some simulations.', 'Nhận ra được mô phỏng giúp con người khám phá tri thức và giải quyết vấn đề. || See that simulations help people discover knowledge and solve problems.'),
      p('Ba nhiệm vụ, ba môn học. Với mỗi nhiệm vụ em làm theo ba bước: **dự đoán**, **thử**, **ghi lại điều học được**. || Three tasks, three subjects. For each task: **predict**, **try**, and **write what you learned**.', 'fire'),
      h2(1, 'Nhiệm vụ 1. Năng lượng đi đâu? || Task 1. Where does energy go?'),
      p('**Yêu cầu.** Dùng mô phỏng để thấy năng lượng đổi từ dạng này sang dạng khác. || **Task.** Use a simulation to see {energy|energy} change from one form to another ({energy conversion|energy-conversion}).'),
      ol('Mở trang phet.colorado.edu, chọn tiếng Việt, tìm mô phỏng “Năng lượng: các dạng và sự chuyển hoá”. || Open phet.colorado.edu, choose Vietnamese, and find “Energy Forms and Changes”.', 'Dự đoán: đạp xe làm sáng bóng đèn thì năng lượng đi qua những dạng nào? || Predict: when cycling lights a bulb, which forms does the energy take?', 'Chọn nguồn (người đạp xe), bộ chuyển đổi (máy phát điện), thiết bị (bóng đèn) rồi chạy. || Choose a source (cyclist), a converter (generator) and a device (bulb), then run it.')
    ],
    24: [
      tb(['Nguồn || Source', 'Bộ chuyển đổi || Converter', 'Thiết bị || Device', 'Chuỗi năng lượng || Energy chain'], ['Người đạp xe || Cyclist', 'Máy phát điện || Generator', 'Bóng đèn || Bulb', 'Hoá năng, cơ năng, điện năng, quang năng và nhiệt || Chemical, mechanical, electrical, light and heat'], ['Mặt Trời || Sun', 'Pin mặt trời || Solar cell', 'Quạt || Fan', 'Quang năng, điện năng, cơ năng || Light, electrical, mechanical'], ['Nước chảy || Flowing water', 'Máy phát điện || Generator', '? || ?', 'Em tự điền || Fill it in']),
      ask('Em học được điều gì mà trước đó chưa nghĩ tới? || What did you learn that you had not thought of before?'),
      h2(2, 'Nhiệm vụ 2. Đo dòng điện || Task 2. Measure the current'),
      p('**Yêu cầu.** Lắp mạch điện ảo và đo cường độ dòng điện qua một bóng đèn. || **Task.** Build a virtual {circuit|circuit} and measure the {current|current} through a bulb.'),
      ol('Mở thí nghiệm mạch điện trong mục **Thí nghiệm** của EduVerse, hoặc “Bộ lắp ráp mạch điện: DC” trên PhET. || Open a circuit lab in EduVerse **Labs**, or “Circuit Construction Kit: DC” on PhET.', 'Nối nguồn, công tắc, bóng đèn, ampe kế thành một vòng kín. || Join the battery, switch, bulb and {ammeter|ammeter} in one loop.', 'Đóng công tắc, đọc số chỉ. Đổi chỗ ampe kế rồi đọc lại. || Close the switch and read the ammeter. Move it and read again.')
    ],
    25: [
      { t: 'figs', items: [{ art: 'amp65a', no: '6.1', vi: 'Đúng: ampe kế mắc nối tiếp với bóng đèn', en: 'Right: the ammeter is in series with the bulb' }, { art: 'amp65b', no: '6.2', vi: 'Sai: nối thẳng ampe kế vào hai cực của nguồn', en: 'Wrong: the ammeter is directly across the battery' }] },
      tip('Ampe kế mắc **nối tiếp** với vật cần đo. Nối thẳng vào hai cực của nguồn có thể làm hỏng dụng cụ và gây nguy hiểm. || Put the ammeter {in series|in-series}. Connecting it directly across the battery can break it and is dangerous.', 'Vôn kế mắc **song song** với vật cần đo. || Put the {voltmeter|voltmeter} {in parallel|in-parallel}.'),
      h2(3, 'Nhiệm vụ 3. Con số bí ẩn của hình tròn || Task 3. The secret number of circles'),
      p('**Yêu cầu.** Dùng phần mềm hình học để khám phá: chu vi hình tròn gấp mấy lần đường kính? || **Task.** Use {geometry software|geometry-software} to find out: how many times longer is the circumference than the diameter?'),
      ol('Mở geogebra.org, chọn phần Hình học. Vẽ một đường tròn tâm O. || Open geogebra.org and choose Geometry. Draw a circle with centre O.', 'Vẽ đường kính AB. Dùng công cụ đo để đo AB và chu vi. || Draw a diameter AB. {Measure|measure} AB and the circumference.', 'Kéo cho hình tròn to lên, nhỏ đi. Ghi lại ba lần đo. || Drag to make the circle bigger and smaller. Record three measurements.')
    ],
    26: [
      tb(['Lần || Try', 'Đường kính || Diameter', 'Chu vi || Circumference', 'Chu vi : đường kính || Ratio'], ['1', '2', '6,28 || 6.28', '3,14 || 3.14'], ['2', '5', '15,71 || 15.71', '3,14 || 3.14'], ['3', '8', '25,13 || 25.13', '3,14 || 3.14']),
      p('Hình tròn to hay nhỏ, tỉ số vẫn khoảng 3,14. Đó chính là số π. Máy đo nhanh, nhưng **em** mới là người nhận ra quy luật. || Big or small, the ratio is always about 3.14. That is the number π. The computer measures fast, but **you** find the pattern.'),
      tip('Mô phỏng giúp ta thử nhiều lần, thấy quy luật, rồi đặt câu hỏi “vì sao?”. || Simulations let us try many times, see a pattern, and ask “why?”.'),
      head('practice', 'Luyện tập || Practice'),
      ex('practice', 1, 'Muốn đo hiệu điện thế giữa hai đầu bóng đèn trong mạch ảo, em dùng dụng cụ nào và mắc thế nào? || You want the {voltage|voltage} across a bulb. Which instrument do you use, and how?', 'Dùng vôn kế, mắc song song với bóng đèn: hai dây của vôn kế nối vào hai đầu bóng. || Use a voltmeter in parallel: its two wires join the two ends of the bulb.'),
      ex('apply', 1, 'Trong mạch ảo có nguồn, điện trở, ampe kế, vôn kế: giữ nguyên điện trở, tăng hiệu điện thế và lập bảng U, I. Em thấy quy luật gì? || In a virtual circuit with a battery, a {resistor|resistor}, an ammeter and a voltmeter: keep the resistor, raise the voltage and make a table of U and I. What pattern do you see?')
    ],
    27: [
      quiz(q('q1', 'Ampe kế được mắc: || An ammeter is connected:', ['Nối tiếp với vật cần đo || In series', 'Song song với nguồn || Across the battery', 'Ở đâu cũng được || Anywhere', 'Không cần mắc || Not at all'], 0, 'Dòng điện phải chạy qua ampe kế. || The current must pass through the ammeter.'),
        q('q2', 'Đạp xe làm sáng bóng đèn. Máy phát điện đổi cơ năng thành: || Cycling lights a bulb. The generator changes mechanical energy into:', ['Hoá năng || Chemical energy', 'Điện năng || Electrical energy', 'Âm thanh || Sound', 'Không đổi || Nothing'], 1, 'Máy phát điện biến chuyển động thành điện. || A generator turns motion into electricity.'),
        q('q3', 'Khi hình tròn to gấp đôi, tỉ số chu vi : đường kính: || When a circle is twice as big, the ratio circumference : diameter:', ['Gấp đôi || Doubles', 'Giảm một nửa || Halves', 'Không đổi || Stays the same', 'Bằng 0 || Becomes 0'], 2, 'Tỉ số luôn là số π, khoảng 3,14. || The ratio is always π, about 3.14.')),
      sum('Dự đoán, thử, ghi lại: ba bước khi dùng mô phỏng. || Predict, try, record: three steps with simulations.', 'Ampe kế mắc nối tiếp, vôn kế mắc song song. || Ammeter in series, voltmeter in parallel.', 'Mô phỏng giúp khám phá quy luật; con người rút ra kết luận. || Simulations help find patterns; people draw conclusions.'),
      voc('energy-conversion energy circuit current ammeter voltmeter in-series in-parallel resistor voltage geometry-software measure')
    ]
  });
})();

/* ==========================================================================
   LAB SPECS — 3 thí nghiệm mẫu chạy trên khung LabKit (Giai đoạn 2). Nạp SAU lab-kit.js.
     inq-tir     KHTN 9 Bài 6   Phản xạ toàn phần
     inq-ohm     KHTN 9 Bài 11  Định luật Ohm
     inq-series  KHTN 9 Bài 19  Dãy hoạt động hoá học
   Phiếu phản biện bộ môn: docs/GIAI_DOAN_2.md.
   ========================================================================== */
(function () {
  'use strict';
  const K = window.LabKit, M = window.LabModels;
  if (!K || !M) return;
  const { fmt, esc } = K;
  const vn = (x, d) => fmt(x, d);
  const B = (vi, en) => ({ vi, en });
  const SIM_NOTE = B('Đây là mô phỏng: không thay thế thí nghiệm thật trong phòng thực hành.', 'This is a simulation. It does not replace a real experiment in the lab.');


  /* Hình nhỏ cho thẻ từ khoá: nhóm tự vẽ bằng SVG, không lấy từ sách. */
  const IC = (g) => '<svg viewBox="0 0 40 40" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + g + '</svg>';
  const ICO = {
    bend: IC('<path d="M4 22h32" stroke-dasharray="3 3"/><path d="M8 36 20 22l7-18" stroke="#e0393e"/>'),
    bounce: IC('<path d="M4 22h32"/><path d="M8 34 20 22l12 12" stroke="#e0393e"/>'),
    inc: IC('<path d="M20 4v32" stroke-dasharray="3 3"/><path d="M8 34 20 20" stroke="#e0393e"/><path d="M20 28a8 8 0 0 0-5-2"/>'),
    ref: IC('<path d="M20 4v32" stroke-dasharray="3 3"/><path d="M20 20 30 6" stroke="#e0393e"/><path d="M20 12a8 8 0 0 0 5-1"/>'),
    crit: IC('<path d="M20 4v32" stroke-dasharray="3 3"/><path d="M4 20h32"/><path d="M8 34 20 20 36 20" stroke="#e0393e"/>'),
    tir: IC('<path d="M4 18h32"/><path d="M6 34 20 18l14 16" stroke="#e0393e"/><path d="M14 10l-4-4M26 10l4-4" stroke-dasharray="2 3"/>'),
    index: IC('<rect x="6" y="8" width="28" height="24" rx="3"/><path d="M12 26l4-12 4 12M13.5 22h5M24 26v-9"/>'),
    medium: IC('<path d="M4 20h32"/><path d="M8 26c3 2 5 2 8 0s5-2 8 0 5 2 8 0M8 32c3 2 5 2 8 0s5-2 8 0 5 2 8 0"/>'),
    volt: IC('<circle cx="20" cy="20" r="13"/><path d="M14 14l6 13 6-13"/>'),
    amp: IC('<circle cx="20" cy="20" r="13"/><path d="M14 27l6-14 6 14M16.5 22h7"/>'),
    flow: IC('<path d="M4 20h32"/><path d="M26 14l6 6-6 6"/><circle cx="12" cy="20" r="2.5"/><circle cx="20" cy="20" r="2.5"/>'),
    res: IC('<path d="M2 20h8M30 20h8"/><rect x="10" y="14" width="20" height="12" rx="2"/>'),
    prop: IC('<path d="M6 34V6M6 34h28"/><path d="M6 34 32 10" stroke="#e0393e"/>'),
    rating: IC('<path d="M8 30a14 14 0 1 1 24 0"/><path d="M20 26l7-9" stroke="#e0393e"/>'),
    ladder: IC('<path d="M8 6h24M8 14h20M8 22h16M8 30h12"/><path d="M34 6v26" stroke="#e0393e"/>'),
    spark: IC('<path d="M20 4l3 10 10 3-10 3-3 10-3-10-10-3 10-3z"/>'),
    push: IC('<circle cx="13" cy="20" r="6"/><circle cx="28" cy="20" r="6"/><path d="M19 20h3M24 14l-3-3" stroke="#e0393e"/>'),
    flask: IC('<path d="M15 4h10M17 4v12L8 32a3 3 0 0 0 3 4h18a3 3 0 0 0 3-4l-9-16V4"/><path d="M11 26h18" stroke="#1f46d0"/>'),
    gas: IC('<circle cx="14" cy="26" r="5"/><circle cx="26" cy="18" r="4"/><circle cx="20" cy="9" r="3"/>'),
    bubble: IC('<path d="M10 36h20"/><circle cx="15" cy="26" r="4"/><circle cx="25" cy="22" r="3"/><circle cx="20" cy="12" r="2.5"/>'),
    metal: IC('<path d="M6 26l10-14h18l-10 14z"/><path d="M6 26v4l18 0 10-14v-4"/>'),
    acid: IC('<path d="M14 4h12M16 4v26a4 4 0 0 0 8 0V4"/><path d="M16 20h8" stroke="#e0393e"/>')
  };
  const P3 = (wrong, right, type, why) => ({ wrong, right, type, why });

  const CLIL_TIR = {
    terms: [
      { en: 'refraction', pos: 'n', ipa: '/rɪˈfrækʃn/', vi: 'khúc xạ', ex: 'Refraction bends the light at the surface.', icon: ICO.bend },
      { en: 'reflection', pos: 'n', ipa: '/rɪˈflekʃn/', vi: 'phản xạ', ex: 'We saw a weak reflection inside the glass.', icon: ICO.bounce },
      { en: 'angle of incidence', pos: 'phr', ipa: '/ˈæŋɡl əv ˈɪnsɪdəns/', vi: 'góc tới', ex: 'We changed the angle of incidence from 20° to 60°.', icon: ICO.inc },
      { en: 'angle of refraction', pos: 'phr', ipa: '/ˈæŋɡl əv rɪˈfrækʃn/', vi: 'góc khúc xạ', ex: 'The angle of refraction was 30.9° at 20°.', icon: ICO.ref },
      { en: 'critical angle', pos: 'phr', ipa: '/ˈkrɪtɪkl ˈæŋɡl/', vi: 'góc tới hạn', ex: 'The critical angle for this glass is 41.8°.', icon: ICO.crit },
      { en: 'total internal reflection', pos: 'phr', ipa: '/ˈtəʊtl ɪnˈtɜːnl rɪˈflekʃn/', vi: 'phản xạ toàn phần', ex: 'Total internal reflection happened at 60°.', icon: ICO.tir },
      { en: 'refractive index', pos: 'phr', ipa: '/rɪˈfræktɪv ˈɪndeks/', vi: 'chiết suất', ex: 'The refractive index of this glass is 1.5.', icon: ICO.index },
      { en: 'medium', pos: 'n', ipa: '/ˈmiːdiəm/', vi: 'môi trường', ex: 'Light goes from a dense medium into air.', icon: ICO.medium }
    ],
    frame: {
      parts: ['When', { k: 'a', opts: ['the angle of incidence'] }, 'increases,', { k: 'b', opts: ['the angle of refraction'] }, { k: 'c', opts: ['increases', 'decreases', 'stays the same'] }, '.'],
      check: (v) => v.c === 'increases'
    },
    model: ['When the angle of incidence increases, the angle of refraction increases.', 'The results show that total internal reflection happens above the critical angle.', 'It happens only when light goes from glass into air.'],
    pron: [
      { vi: 'Âm cuối', words: ['angle', 'reflect'], tip: 'Đừng nuốt âm cuối: angle có /l/, reflect có /kt/.' },
      { vi: 'Cụm phụ âm', words: ['critical', 'reflection'], tip: '/kr/ và /fl/ đọc liền, không chèn âm “ơ” ở giữa.' },
      { vi: 'Trọng âm', words: ['re·FRAC·tion', 'CRI·ti·cal', 'IN·ci·dence'], tip: 'Nhấn mạnh và kéo dài âm tiết viết hoa.' },
      { vi: 'Đuôi -s và -ed', words: ['angles', 'reflected', 'observed'], tip: 'angles /z/, reflected /ɪd/, observed /d/.' },
      { vi: 'Âm th, sh', words: ['the', 'this', 'reflection'], tip: 'the, this: đặt đầu lưỡi giữa hai răng. Đuôi -tion đọc /ʃn/ như trong she.' }
    ],
    errors: [
      P3('The angle of refraction increase.', 'The angle of refraction increases.', 'thiếu -s ngôi thứ ba', 'Chủ ngữ số ít (the angle) thì động từ thêm -s. Nhớ đọc rõ âm cuối /ɪz/.'),
      P3('The critical angle 41.8 degrees.', 'The critical angle is 41.8 degrees.', 'thiếu động từ to be', 'Tiếng Anh cần “is” để nối chủ ngữ với số đo. Tiếng Việt hay bỏ chữ “là” nên dễ quên.'),
      P3('Light goes from glass block into air.', 'Light goes from the glass block into air.', 'thiếu mạo từ', 'Danh từ đếm được số ít (block) cần mạo từ. Dùng “the” vì đó là khối trong thí nghiệm.')
    ]
  };
  const CLIL_OHM = {
    terms: [
      { en: 'voltage', pos: 'n', ipa: '/ˈvəʊltɪdʒ/', vi: 'hiệu điện thế', ex: 'We set the voltage to 2 V, 4 V and 6 V.', icon: ICO.volt },
      { en: 'current', pos: 'n', ipa: '/ˈkʌrənt/', vi: 'cường độ dòng điện', ex: 'The current was 0.1 A at 2 V.', icon: ICO.flow },
      { en: 'resistance', pos: 'n', ipa: '/rɪˈzɪstəns/', vi: 'điện trở', ex: 'The resistance of this resistor is 20 ohms.', icon: ICO.res },
      { en: 'resistor', pos: 'n', ipa: '/rɪˈzɪstə(r)/', vi: 'điện trở (linh kiện)', ex: 'The resistor gets hot above 5 W.', icon: ICO.res },
      { en: 'ammeter', pos: 'n', ipa: '/ˈæmiːtə(r)/', vi: 'ampe kế', ex: 'The ammeter shows the same reading before and after the resistor.', icon: ICO.amp },
      { en: 'voltmeter', pos: 'n', ipa: '/ˈvəʊltmiːtə(r)/', vi: 'vôn kế', ex: 'The voltmeter is connected across the resistor.', icon: ICO.volt },
      { en: 'directly proportional', pos: 'phr', ipa: '/dəˈrektli prəˈpɔːʃənl/', vi: 'tỉ lệ thuận', ex: 'The current is directly proportional to the voltage.', icon: ICO.prop },
      { en: 'power rating', pos: 'phr', ipa: '/ˈpaʊə ˌreɪtɪŋ/', vi: 'định mức công suất', ex: 'Do not go above the 5 W power rating.', icon: ICO.rating }
    ],
    frame: {
      parts: ['When', { k: 'a', opts: ['the voltage'] }, 'increases,', { k: 'b', opts: ['the current'] }, { k: 'c', opts: ['increases', 'decreases', 'stays the same'] }, '.'],
      check: (v) => v.c === 'increases'
    },
    model: ['When the voltage increases, the current increases.', 'The results show that the current is directly proportional to the voltage.', 'The current is the same before and after the resistor.'],
    pron: [
      { vi: 'Âm cuối', words: ['voltage', 'current'], tip: 'voltage kết thúc bằng /dʒ/, current có /t/ cuối.' },
      { vi: 'Cụm phụ âm', words: ['proportional', 'directly'], tip: '/pr/ đọc liền; /kt/ trong directly không bỏ.' },
      { vi: 'Trọng âm', words: ['re·SIS·tance', 'VOLT·age', 'AM·me·ter'], tip: 'Nhấn mạnh và kéo dài âm tiết viết hoa.' },
      { vi: 'Đuôi -s và -ed', words: ['volts', 'increases', 'doubled'], tip: 'volts /s/, increases /ɪz/, doubled /d/.' },
      { vi: 'Âm th', words: ['three', 'the'], tip: 'three /θ/: thổi hơi qua đầu lưỡi giữa hai răng. the /ð/: giống vậy nhưng có rung.' }
    ],
    errors: [
      P3('The current increase when the voltage increases.', 'The current increases when the voltage increases.', 'thiếu -s ngôi thứ ba', 'Chủ ngữ số ít (the current) thì động từ thêm -s. Cả hai vế đều cần -s.'),
      P3('The current 0.2 amps.', 'The current is 0.2 amps.', 'thiếu động từ to be', 'Câu tiếng Anh cần động từ. Dùng “is” để nối chủ ngữ với số đo.'),
      P3('We connected ammeter in series.', 'We connected the ammeter in series.', 'thiếu mạo từ', 'Ammeter là danh từ đếm được số ít nên cần mạo từ. Dùng “the” vì đó là ampe kế trong mạch.')
    ]
  };
  const ORDER5 = ['Mg', 'Zn', 'Fe', 'Cu', 'Ag'], MNAME = { Mg: 'magnesium', Zn: 'zinc', Fe: 'iron', Cu: 'copper', Ag: 'silver' };
  const CLIL_SER = {
    terms: [
      { en: 'reactivity series', pos: 'phr', ipa: '/ˌriːækˈtɪvəti ˈsɪəriːz/', vi: 'dãy hoạt động hoá học', ex: 'Magnesium is near the top of the reactivity series.', icon: ICO.ladder },
      { en: 'reactive', pos: 'adj', ipa: '/riˈæktɪv/', vi: 'hoạt động mạnh', ex: 'Magnesium is more reactive than copper.', icon: ICO.spark },
      { en: 'displace', pos: 'v', ipa: '/dɪsˈpleɪs/', vi: 'đẩy', ex: 'Iron displaces copper from copper sulfate solution.', icon: ICO.push },
      { en: 'solution', pos: 'n', ipa: '/səˈluːʃn/', vi: 'dung dịch', ex: 'We put a strip of zinc into each solution.', icon: ICO.flask },
      { en: 'hydrogen', pos: 'n', ipa: '/ˈhaɪdrədʒən/', vi: 'khí hydrogen', ex: 'Bubbles of hydrogen formed on the magnesium.', icon: ICO.gas },
      { en: 'bubble', pos: 'n', ipa: '/ˈbʌbl/', vi: 'bọt khí', ex: 'We saw bubbles in the acid.', icon: ICO.bubble },
      { en: 'metal', pos: 'n', ipa: '/ˈmetl/', vi: 'kim loại', ex: 'Copper is a metal that does not react with dilute acid.', icon: ICO.metal },
      { en: 'dilute acid', pos: 'phr', ipa: '/daɪˈluːt ˈæsɪd/', vi: 'acid loãng', ex: 'Zinc reacts with dilute hydrochloric acid.', icon: ICO.acid }
    ],
    frame: {
      parts: [{ k: 'a', opts: ORDER5.map((m) => MNAME[m]).map((x) => x.charAt(0).toUpperCase() + x.slice(1)) }, 'is more reactive than', { k: 'b', opts: ORDER5.map((m) => MNAME[m]) }, '.'],
      check: (v) => { const ia = ORDER5.findIndex((m) => MNAME[m] === String(v.a).toLowerCase()), ib = ORDER5.findIndex((m) => MNAME[m] === v.b); return ia >= 0 && ib >= 0 && ia < ib; }
    },
    model: ['Magnesium is more reactive than iron.', 'The results show that copper does not react with dilute acid.', 'Iron displaces copper from copper sulfate solution.'],
    pron: [
      { vi: 'Âm cuối', words: ['metal', 'displace'], tip: 'metal có /l/ cuối, displace có /s/ cuối.' },
      { vi: 'Cụm phụ âm', words: ['reactivity', 'bubbles'], tip: '/kt/ trong reactivity và /bl/ trong bubbles đọc liền.' },
      { vi: 'Trọng âm', words: ['re·AC·tive', 'HY·dro·gen', 'so·LU·tion'], tip: 'Nhấn mạnh và kéo dài âm tiết viết hoa.' },
      { vi: 'Đuôi -s và -ed', words: ['metals', 'reacted', 'displaced'], tip: 'metals /z/, reacted /ɪd/, displaced /t/.' },
      { vi: 'Âm sh, ch, th', words: ['solution', 'much', 'this'], tip: '-tion đọc /ʃn/ như she; much có /tʃ/ như cheap; this có /ð/.' }
    ],
    errors: [
      P3('Iron displace copper.', 'Iron displaces copper.', 'thiếu -s ngôi thứ ba', 'Chủ ngữ số ít (iron) thì động từ thêm -s. displaces đọc /ɪz/ ở cuối.'),
      P3('Copper not reactive with acid.', 'Copper is not reactive with acid.', 'thiếu động từ to be', 'Câu cần động từ “is” trước not. Tiếng Việt không có chữ tương ứng nên dễ quên.'),
      P3('We put strip of zinc into the solution.', 'We put a strip of zinc into the solution.', 'thiếu mạo từ', 'Strip là danh từ đếm được số ít nên cần “a”. Dùng “a” vì nhắc đến lần đầu.')
    ]
  };

  /* ======================================================================
     1. PHẢN XẠ TOÀN PHẦN
     ====================================================================== */
  const MED = M.tir.media;
  function tirApp(setup, res, level) {
    const W = 300, H = 230, cx = 150, cy = 115, R = 98, d2r = Math.PI / 180;
    const v = res.values || {}, i = Number(setup.i) || 0, dir = setup.dir === 'in' ? 'in' : 'out', med = MED[setup.medium] || MED.glass;
    const name = level >= 2 ? med.en : med.vi, air = level >= 2 ? 'air' : 'không khí';
    const si = Math.sin(i * d2r), ci = Math.cos(i * d2r);
    const inc = dir === 'out' ? [cx - R * si, cy + R * ci] : [cx - R * si, cy - R * ci];
    const refl = dir === 'out' ? [cx + R * si, cy + R * ci] : [cx + R * si, cy - R * ci];
    let g = '<rect class="ilab-air" x="0" y="0" width="' + W + '" height="' + cy + '"/>' +
      '<path class="ilab-glass" d="M ' + (cx - R - 8) + ' ' + cy + ' A ' + (R + 8) + ' ' + (R + 8) + ' 0 0 0 ' + (cx + R + 8) + ' ' + cy + ' Z"/>' +
      '<line class="ilab-normal" x1="' + cx + '" y1="8" x2="' + cx + '" y2="' + (H - 8) + '"/>' +
      '<text class="ilab-lbl" x="8" y="18">' + esc(air) + ' (n = 1)</text><text class="ilab-lbl" x="8" y="' + (H - 8) + '">' + esc(name) + ' (n = ' + vn(med.n, 2) + ')</text>';
    g += '<line class="ilab-ray" x1="' + inc[0] + '" y1="' + inc[1] + '" x2="' + cx + '" y2="' + cy + '"/>';
    g += '<line class="ilab-ray' + (v.tir ? '' : ' ilab-ray--weak') + '" x1="' + cx + '" y1="' + cy + '" x2="' + refl[0] + '" y2="' + refl[1] + '"/>';
    if (v.r != null) {
      const sr = Math.sin(v.r * d2r), cr = Math.cos(v.r * d2r);
      const out = dir === 'out' ? [cx + R * sr, cy - R * cr] : [cx + R * sr, cy + R * cr];
      g += '<line class="ilab-ray" x1="' + cx + '" y1="' + cy + '" x2="' + out[0] + '" y2="' + out[1] + '"/>';
    }
    g += '<text class="ilab-lbl" x="' + (cx - 46) + '" y="' + (dir === 'out' ? cy + 40 : cy - 30) + '">i</text>';
    return '<svg class="ilab-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc('Tia sáng tới mặt phân cách với góc tới ' + vn(i, 1) + ' độ' + (v.tir ? ', bị phản xạ toàn phần' : '')) + '">' + g + '</svg>';
  }
  K.register('inq-tir', {
    id: 'inq-tir',
    clil: CLIL_TIR,
    title: B('Khi nào xảy ra phản xạ toàn phần?', 'When does total internal reflection happen?'),
    question: B('Khi tăng góc tới, tia khúc xạ thay đổi thế nào? Có lúc nào nó biến mất không?', 'When the angle of incidence increases, how does the refracted ray change? Does it ever disappear?'),
    vars: {
      change: B('Góc tới i (độ); chiều truyền ánh sáng', 'Angle of incidence i (°); direction of the light'),
      measure: B('Góc khúc xạ r (độ); có hay không tia khúc xạ', 'Angle of refraction r (°); whether there is a refracted ray'),
      keep: [B('Chất làm khối bán trụ (chiết suất n)', 'The material of the half-cylinder (refractive index n)'), B('Ánh sáng một màu, tia tới luôn đi vào tâm khối', 'One colour of light; the ray always goes to the centre')]
    },
    tools: [B('Khối bán trụ trong suốt', 'Transparent half-cylinder block'), B('Nguồn sáng hẹp (bút laser)', 'Narrow light source (laser pointer)'), B('Bảng tròn chia độ', 'Circular protractor board')],
    safety: B('Không chiếu tia laser vào mắt người.', 'Never shine a laser into anyone\'s eyes.'),
    disclaimer: SIM_NOTE,
    noise: true,
    controls: [
      { key: 'medium', type: 'select', keep: true, string: true, value: 'glass', vi: 'Chất của khối', en: 'Block material', options: Object.keys(MED).map((k) => ({ value: k, vi: MED[k].vi + ' (n = ' + String(MED[k].n).replace('.', ',') + ')', en: MED[k].en + ' (n = ' + MED[k].n + ')' })) },
      { key: 'dir', type: 'choice', string: true, value: 'out', vi: 'Chiều truyền ánh sáng', en: 'Direction of light', options: [{ value: 'out', vi: 'Từ khối ra không khí', en: 'From the block into air' }, { value: 'in', vi: 'Từ không khí vào khối', en: 'From air into the block' }] },
      { key: 'i', type: 'range', min: 0, max: 89.9, step: 0.1, value: 20, unit: '°', vi: 'Góc tới i', en: 'Angle of incidence i' }
    ],
    measure: (s, rng) => M.tir.measure(s, rng),
    apparatus: tirApp,
    readout(res, level) {
      const v = res.values || {};
      if (!res.ok) return '';
      return '<p class="ilab-big">' + (v.tir ? (level >= 2 ? 'No refracted ray' : 'Không có tia khúc xạ') : 'r = ' + vn(v.r, 1) + '°') + '</p>';
    },
    row: (s, res) => ({ dir: res.values.dir, n: res.values.n, i: res.values.i, r: res.values.r, tir: res.values.tir }),
    columns: [
      { key: 'dir', vi: 'Chiều', en: 'Direction', show: (r, l) => (r.dir === 'out' ? (l >= 2 ? 'block → air' : 'khối → không khí') : (l >= 2 ? 'air → block' : 'không khí → khối')), csv: (r) => (r.dir === 'out' ? 'khối → không khí' : 'không khí → khối') },
      { key: 'i', vi: 'Góc tới i', en: 'Angle i', unit: '°', show: (r) => vn(r.i, 1) + '°' },
      { key: 'r', vi: 'Góc khúc xạ r', en: 'Angle r', unit: '°', show: (r, l) => (r.tir ? (l >= 2 ? 'none' : 'không có') : vn(r.r, 1) + '°'), csv: (r) => (r.tir ? '' : r.r) },
      { key: 'tir', vi: 'Phản xạ toàn phần', en: 'TIR', show: (r, l) => (r.tir ? (l >= 2 ? 'yes' : 'có') : (l >= 2 ? 'no' : 'không')), csv: (r) => (r.tir ? 'có' : 'không') }
    ],
    graph(rows, o) {
      const pts = rows.map((r) => ({ x: r.i, y: r.tir ? 90 : r.r, cls: (r.tir ? 'is-tir ' : '') + (r.dir === 'in' ? 'is-b' : '') }));
      const out = rows.find((r) => r.dir === 'out');
      const ic = out ? M.tir.critical(out.n, 1) : null;
      return {
        kind: 'scatter', points: pts, xMax: 90, yMax: 90,
        xLabel: o.level >= 2 ? 'angle of incidence i (°)' : 'góc tới i (°)', yLabel: o.level >= 2 ? 'angle r (°)' : 'góc khúc xạ r (°)',
        marks: o.lawShown && ic ? [{ x: ic, label: (o.level >= 2 ? 'critical angle ≈ ' : 'góc tới hạn ≈ ') + vn(ic, 1) + '°' }] : null,
        caption: rows.some((r) => r.tir) ? (o.level >= 2 ? '○ red circle at 90°: no refracted ray.' : '○ Vòng đỏ ở mức 90°: lần đo không có tia khúc xạ.') : '',
        aria: 'Đồ thị góc khúc xạ theo góc tới, ' + rows.length + ' điểm. Điểm ở mức 90° là lần đo không có tia khúc xạ.'
      };
    },
    predict: {
      answer: 'vanish',
      options: [
        { id: 'vanish', vi: 'Khi i đủ lớn, tia khúc xạ biến mất, chỉ còn tia phản xạ.', en: 'At a large enough angle, the refracted ray disappears. Only the reflected ray is left.' },
        { id: 'always', vi: 'Luôn có tia khúc xạ, chỉ lệch nhiều hơn.', en: 'There is always a refracted ray. It just bends more.' },
        { id: 'same', vi: 'Góc khúc xạ không đổi khi đổi góc tới.', en: 'The angle of refraction does not change.' }
      ]
    },
    law: {
      q: B('Phản xạ toàn phần xảy ra khi nào?', 'When does total internal reflection happen?'),
      answer: 'both',
      options: [
        { id: 'both', vi: 'Khi ánh sáng đi từ khối ra không khí VÀ góc tới lớn hơn hoặc bằng một góc xác định.', en: 'Light goes from the block into air. AND the angle is at least a certain value.' },
        { id: 'any', vi: 'Theo cả hai chiều, chỉ cần góc tới đủ lớn.', en: 'In both directions, if the angle of incidence is large enough.' },
        { id: 'small', vi: 'Khi góc tới nhỏ.', en: 'When the angle of incidence is small.' }
      ],
      explain(rows) {
        const out = rows.find((r) => r.dir === 'out'), n = out ? out.n : 1.5, ic = M.tir.critical(n, 1);
        return {
          vi: '<p>Hai điều kiện: (1) ánh sáng đi từ môi trường chiết quang hơn sang môi trường chiết quang kém hơn (n₁ &gt; n₂); (2) góc tới i ≥ i<sub>th</sub>.</p>' +
            '<p class="ilab-formula">sin i<sub>th</sub> = n₂ / n₁ = 1 / ' + vn(n, 2) + ' → i<sub>th</sub> ≈ ' + vn(ic, 1) + '°</p>' +
            '<p>Đi từ không khí vào khối thì luôn có tia khúc xạ, dù góc tới lớn đến đâu.</p>',
          en: '<p>Two conditions. (1) Light goes into a less dense medium (n₁ &gt; n₂). (2) The angle of incidence i ≥ the critical angle.</p>' +
            '<p class="ilab-formula">sin i<sub>c</sub> = n₂ / n₁ = 1 / ' + n + ' → i<sub>c</sub> ≈ ' + M.round(ic, 1) + '°</p>' +
            '<p>From air into the block, there is always a refracted ray.</p>'
        };
      }
    }
  }, { vi: 'Thí nghiệm: khi nào xảy ra phản xạ toàn phần?', en: 'Experiment: when does total internal reflection happen?', intro: 'Dự đoán, đổi góc tới, ghi ít nhất 3 lần đo rồi rút ra điều kiện.' });

  /* ======================================================================
     2. ĐỊNH LUẬT OHM
     ====================================================================== */
  const O = M.ohm.cfg;
  function meter(x, y, sym, val, over) {
    return '<circle class="ilab-meter' + (over ? ' is-over' : '') + '" cx="' + x + '" cy="' + y + '" r="19"/><text class="ilab-msym" x="' + x + '" y="' + (y + 6) + '" text-anchor="middle">' + sym + '</text>' +
      '<text class="ilab-mval' + (over ? ' is-over' : '') + '" x="' + x + '" y="' + (y + 36) + '" text-anchor="middle">' + val + '</text>';
  }
  function ohmApp(setup, res, level) {
    const v = res.values || {}, burned = res.flags.indexOf('burn') >= 0 || res.flags.indexOf('burned') >= 0, over = res.flags.indexOf('over') >= 0;
    const hot = res.flags.indexOf('overrated') >= 0;
    const aPos = setup.pos === 'after' ? 228 : 72;
    let g = '<path class="ilab-wire" d="M 30 60 H 270 V 180 H 30 Z"/>';
    g += '<rect class="ilab-bat" x="20" y="105" width="20" height="30" rx="3"/><text class="ilab-lbl" x="46" y="124">' + vn(setup.U, 1) + ' V</text>';
    g += '<rect class="ilab-res' + (burned ? ' is-burned' : hot ? ' is-hot' : '') + '" x="125" y="50" width="50" height="20" rx="3"/><text class="ilab-lbl" x="150" y="44" text-anchor="middle">R = ' + v.R + ' Ω</text>';
    if (burned) g += '<path class="ilab-x" d="M 140 52 L 160 68 M 160 52 L 140 68"/>';
    g += '<path class="ilab-wire" d="M 125 60 V 100 H 175 V 60"/>';
    g += meter(150, 100, 'V', res.ok || hot ? vn(v.U, 1) + ' V' : burned ? vn(v.U, 1) + ' V' : vn(v.U, 1) + ' V', false);
    g += meter(aPos, 60, 'A', over ? (level >= 2 ? 'OVER' : 'QUÁ') : vn(v.I == null ? 0 : v.I, 3) + ' A', over);
    g += '<text class="ilab-lbl" x="' + aPos + '" y="32" text-anchor="middle">0–' + String(v.scale).replace('.', ',') + ' A</text>';
    return '<svg class="ilab-svg" viewBox="0 0 300 230" role="img" aria-label="' + esc('Mạch điện: nguồn ' + vn(setup.U, 1) + ' vôn, điện trở ' + v.R + ' ôm, ampe kế thang ' + v.scale + ' ampe' + (over ? ', quá thang đo' : '') + (burned ? ', điện trở đã cháy' : '')) + '">' + g + '</svg>';
  }
  K.register('inq-ohm', {
    id: 'inq-ohm',
    clil: CLIL_OHM,
    title: B('Cường độ dòng điện phụ thuộc hiệu điện thế thế nào?', 'How does current depend on voltage?'),
    question: B('Với một điện trở không đổi, khi tăng hiệu điện thế U thì cường độ dòng điện I thay đổi thế nào?', 'For a fixed resistor, how does the current I change when the voltage U increases?'),
    vars: {
      change: B('Hiệu điện thế U giữa hai đầu điện trở (V)', 'Voltage U across the resistor (V)'),
      measure: B('Cường độ dòng điện I (A)', 'Current I (A)'),
      keep: [B('Điện trở R (chọn một giá trị rồi giữ nguyên)', 'Resistance R (choose one value and keep it)'), B('Nhiệt độ của điện trở (không vượt định mức 5 W)', 'Temperature of the resistor (stay below the 5 W rating)')]
    },
    tools: [B('Nguồn điện 0–12 V', 'Power supply 0–12 V'), B('Điện trở mẫu 10 Ω, 20 Ω, 40 Ω (định mức 5 W)', 'Resistors 10 Ω, 20 Ω, 40 Ω (5 W rating)'), B('Ampe kế hai thang 0,6 A và 3 A', 'Ammeter with 0.6 A and 3 A scales'), B('Vôn kế, khoá K, dây nối', 'Voltmeter, switch, wires')],
    safety: B('Chỉ dùng nguồn điện an toàn của phòng thí nghiệm, không thử với điện lưới 220 V.', 'Use only the school lab power supply. Never use 220 V mains.'),
    disclaimer: SIM_NOTE,
    noise: true,
    controls: [
      { key: 'R', type: 'select', keep: true, value: 20, vi: 'Điện trở R', en: 'Resistance R', options: O.resistors.map((r) => ({ value: r, vi: r + ' Ω', en: r + ' Ω' })) },
      { key: 'scale', type: 'choice', string: true, value: '3', vi: 'Thang ampe kế', en: 'Ammeter scale', options: [{ value: '0.6', vi: '0–0,6 A', en: '0–0.6 A' }, { value: '3', vi: '0–3 A', en: '0–3 A' }] },
      { key: 'pos', type: 'choice', string: true, value: 'before', vi: 'Vị trí ampe kế', en: 'Ammeter position', options: [{ value: 'before', vi: 'Trước điện trở', en: 'Before the resistor' }, { value: 'after', vi: 'Sau điện trở', en: 'After the resistor' }] },
      { key: 'U', type: 'range', min: 0, max: 12, step: 0.5, value: 2, unit: 'V', vi: 'Hiệu điện thế U', en: 'Voltage U' }
    ],
    measure: (s, rng) => M.ohm.measure(s, rng),
    apparatus: ohmApp,
    readout(res, level) {
      const v = res.values || {};
      if (res.flags.indexOf('over') >= 0) return '<p class="ilab-big ilab-big--warn">' + (level >= 2 ? 'Over range' : 'Quá thang đo') + '</p>';
      return '<p class="ilab-big">U = ' + vn(v.U, 1) + ' V · I = ' + vn(v.I == null ? 0 : v.I, 3) + ' A</p>';
    },
    row: (s, res) => ({ R: res.values.R, U: res.values.U, I: res.values.I, scale: res.values.scale, pos: s.pos }),
    columns: [
      { key: 'U', vi: 'U', en: 'U', unit: 'V', show: (r) => vn(r.U, 1) + ' V' },
      { key: 'I', vi: 'I', en: 'I', unit: 'A', show: (r) => vn(r.I, 3) + ' A' },
      { key: 'scale', vi: 'Thang', en: 'Scale', unit: 'A', show: (r) => String(r.scale).replace('.', ',') + ' A' },
      { key: 'pos', vi: 'Vị trí ampe kế', en: 'Ammeter', show: (r, l) => (r.pos === 'after' ? (l >= 2 ? 'after' : 'sau R') : (l >= 2 ? 'before' : 'trước R')), csv: (r) => (r.pos === 'after' ? 'sau R' : 'trước R') }
    ],
    graph(rows, o) {
      const fit = o.lawShown ? M.originFit(rows.map((r) => ({ x: r.U, y: r.I }))) : null;
      return {
        kind: 'scatter', points: rows.map((r) => ({ x: r.U, y: r.I })), xMax: 12,
        xLabel: 'U (V)', yLabel: 'I (A)', line: fit ? { a: fit.k, b: 0, xEnd: 12 } : null,
        aria: 'Đồ thị I theo U, ' + rows.length + ' điểm' + (fit ? ', có đường thẳng đi qua gốc toạ độ' : '') + '.'
      };
    },
    predict: {
      answer: 'up',
      options: [
        { id: 'up', vi: 'U tăng thì I tăng.', en: 'When U increases, I increases.' },
        { id: 'down', vi: 'U tăng thì I giảm.', en: 'When U increases, I decreases.' },
        { id: 'same', vi: 'U tăng thì I không đổi.', en: 'When U increases, I stays the same.' }
      ]
    },
    law: {
      q: B('Khi U tăng gấp đôi thì I thay đổi thế nào?', 'When U doubles, what happens to I?'),
      answer: 'double',
      options: [
        { id: 'double', vi: 'I cũng tăng gấp đôi (I tỉ lệ thuận với U).', en: 'I also doubles (I is directly proportional to U).' },
        { id: 'more', vi: 'I tăng, nhưng không gấp đôi.', en: 'I increases, but it does not double.' },
        { id: 'half', vi: 'I giảm một nửa.', en: 'I halves.' }
      ],
      explain(rows) {
        const fit = M.originFit(rows.map((r) => ({ x: r.U, y: r.I }))), R = rows.length ? rows[0].R : 20;
        const Rest = fit && fit.k > 0 ? 1 / fit.k : null;
        const sameI = rows.some((r) => r.pos === 'after') && rows.some((r) => r.pos !== 'after');
        return {
          vi: '<p>Các điểm nằm gần một đường thẳng đi qua gốc toạ độ: I tỉ lệ thuận với U.</p>' +
            '<p class="ilab-formula">I = U / R</p>' +
            '<p>Từ số liệu của em: U / I ≈ ' + vn(Rest, 1) + ' Ω, gần với R = ' + R + ' Ω.</p>' +
            '<p>' + (sameI ? 'Em đã thấy: ampe kế đặt trước hay sau điện trở đều chỉ cùng một số. ' : 'Thử đặt ampe kế sau điện trở: số chỉ không đổi. ') + 'Dòng điện không bị điện trở "tiêu hao".</p>',
          en: '<p>The points lie close to a straight line through the origin. I is directly proportional to U.</p>' +
            '<p class="ilab-formula">I = U / R</p>' +
            '<p>From your data: U / I ≈ ' + (Rest == null ? '—' : M.round(Rest, 1)) + ' Ω, close to R = ' + R + ' Ω.</p>' +
            '<p>The ammeter shows the same current before and after the resistor. The resistor does not "use up" the current.</p>'
        };
      }
    }
  }, { vi: 'Thí nghiệm: I phụ thuộc U thế nào?', en: 'Experiment: how does I depend on U?', intro: 'Dự đoán, đổi U, ghi ít nhất 3 lần đo, xem đồ thị rồi rút ra định luật.' });

  /* ======================================================================
     3. DÃY HOẠT ĐỘNG HOÁ HỌC
     ====================================================================== */
  const SM = M.series.metals, SS = M.series.solutions;
  const SOL_FILL = { HCl: '#eef6fb', CuSO4: '#8ec5f0', AgNO3: '#eef6fb', ZnSO4: '#eef6fb', FeSO4: '#d7ecc9' };
  const DEP = { Cu: '#b5562f', Ag: '#c9ccd3', Zn: '#8d949c', Fe: '#6f767e' };
  function serApp(setup, res, level) {
    const v = res.values || {}, S = setup.solution, Mx = setup.metal, react = !!v.reacts;
    let fill = SOL_FILL[S] || '#eef6fb';
    if (react && S === 'CuSO4') fill = '#c6e2f7';
    let g = '<path class="ilab-tube" d="M 120 20 V 180 A 30 30 0 0 0 180 180 V 20"/>' +
      '<path d="M 121 90 V 180 A 29 29 0 0 0 179 180 V 90 Z" fill="' + fill + '" class="ilab-sol"/>' +
      '<rect class="ilab-strip" x="143" y="40" width="14" height="150" rx="3"/>';
    if (react && S === 'HCl') for (let k = 0; k < 9; k++) g += '<circle class="ilab-bub" cx="' + (132 + (k * 17) % 36) + '" cy="' + (175 - k * 9) + '" r="' + (2 + k % 3) + '"/>';
    if (react && S !== 'HCl') g += '<rect x="141" y="110" width="18" height="80" rx="4" fill="' + (DEP[SS[S].ion] || '#888') + '" class="ilab-dep"/>';
    g += '<text class="ilab-lbl" x="150" y="14" text-anchor="middle">' + Mx + '</text><text class="ilab-lbl" x="192" y="140">' + esc(SS[S].vi.replace('dung dịch ', '').replace(' loãng', '')) + '</text>';
    return '<svg class="ilab-svg" viewBox="0 0 300 230" role="img" aria-label="' + esc('Ống nghiệm: ' + SM[Mx].vi + ' trong ' + SS[S].vi + '. ' + res.note.vi) + '">' + g + '</svg>';
  }
  const METAL_KEYS = Object.keys(SM), SOL_KEYS = Object.keys(SS);
  const solName = (k, l) => (l >= 2 ? SS[k].en : SS[k].vi.replace('dung dịch ', ''));
  K.register('inq-series', {
    id: 'inq-series',
    clil: CLIL_SER,
    title: B('Kim loại nào hoạt động mạnh hơn?', 'Which metal is more reactive?'),
    question: B('Thả từng kim loại vào từng dung dịch: kim loại nào phản ứng được với nhiều dung dịch hơn?', 'Put each metal in each solution. Which metal reacts with more solutions?'),
    vars: {
      change: B('Kim loại và dung dịch đem thử', 'The metal and the solution you test'),
      measure: B('Có phản ứng hay không (bọt khí, kim loại bám, đổi màu)', 'Whether there is a reaction (bubbles, metal coating, colour change)'),
      keep: [B('Nồng độ và thể tích dung dịch', 'Concentration and volume of the solution'), B('Kích thước mẫu kim loại đã làm sạch', 'Size of the clean metal sample'), B('Nhiệt độ phòng', 'Room temperature')]
    },
    tools: [B('Ống nghiệm, giá ống nghiệm, kẹp', 'Test tubes, rack, tongs'), B('Mẫu Mg, Zn, Fe, Cu, Ag', 'Samples of Mg, Zn, Fe, Cu, Ag'), B('Dung dịch HCl loãng, CuSO₄, AgNO₃, ZnSO₄, FeSO₄', 'Dilute HCl, CuSO₄, AgNO₃, ZnSO₄, FeSO₄ solutions'), B('Kính bảo hộ, găng tay', 'Safety glasses, gloves')],
    safety: B('HCl ăn mòn da và mắt; AgNO₃ làm đen da. Đeo kính và găng tay, làm dưới sự hướng dẫn của giáo viên, không làm ở nhà.', 'HCl burns skin and eyes. AgNO₃ stains skin black. Wear glasses and gloves, work with your teacher, and do not try this at home.'),
    disclaimer: SIM_NOTE,
    noise: false,
    controls: [
      { key: 'metal', type: 'choice', string: true, value: 'Fe', vi: 'Kim loại', en: 'Metal', options: METAL_KEYS.map((k) => ({ value: k, vi: k + ' (' + SM[k].vi + ')', en: k + ' (' + SM[k].en + ')' })) },
      { key: 'solution', type: 'choice', string: true, value: 'CuSO4', vi: 'Dung dịch', en: 'Solution', options: SOL_KEYS.map((k) => ({ value: k, vi: solName(k, 1), en: solName(k, 2) })) }
    ],
    measure: (s) => M.series.measure(s),
    apparatus: serApp,
    readout(res, level) {
      const v = res.values || {};
      return '<p class="ilab-big">' + (v.reacts ? (level >= 2 ? '✓ Reaction' : '✓ Có phản ứng') : (level >= 2 ? '✗ No reaction' : '✗ Không phản ứng')) + '</p>';
    },
    row: (s, res) => ({ metal: res.values.metal, solution: res.values.solution, reacts: res.values.reacts, eq: res.values.eq }),
    dupKey: (r) => r.metal + '|' + r.solution,
    columns: [
      { key: 'metal', vi: 'Kim loại', en: 'Metal' },
      { key: 'solution', vi: 'Dung dịch', en: 'Solution', show: (r, l) => esc(solName(r.solution, l)), csv: (r) => SS[r.solution].vi },
      { key: 'reacts', vi: 'Có phản ứng?', en: 'Reaction?', show: (r, l) => (r.reacts ? (l >= 2 ? '✓ yes' : '✓ có') : (l >= 2 ? '✗ no' : '✗ không')), csv: (r) => (r.reacts ? 'có' : 'không') }
    ],
    graph(rows, o) {
      const sc = M.series.score(rows);
      const ks = METAL_KEYS.slice().sort();
      return {
        kind: 'bar', yMax: SOL_KEYS.length,
        bars: ks.map((k) => ({ label: k, value: sc[k] ? sc[k].reacted : 0, note: sc[k] ? sc[k].reacted + '/' + sc[k].tried : '' })),
        xLabel: o.level >= 2 ? 'number of solutions it reacted with' : 'số dung dịch phản ứng được (đã có / đã thử)',
        aria: 'Biểu đồ cột: mỗi kim loại phản ứng được với bao nhiêu dung dịch đã thử. ' + ks.map((k) => k + ': ' + (sc[k] ? sc[k].reacted + ' trên ' + sc[k].tried : 'chưa thử')).join('; ')
      };
    },
    predict: {
      answer: 'Mg',
      options: ['Mg', 'Fe', 'Cu', 'Ag'].map((k) => ({ id: k, vi: k + ' (' + SM[k].vi + ') hoạt động mạnh nhất.', en: k + ' (' + SM[k].en + ') is the most reactive.' }))
    },
    law: {
      q: B('Xếp 5 kim loại theo mức hoạt động giảm dần.', 'Put the 5 metals in order, from most to least reactive.'),
      answer: 'a',
      options: [
        { id: 'a', vi: 'Mg > Zn > Fe > Cu > Ag', en: 'Mg > Zn > Fe > Cu > Ag' },
        { id: 'b', vi: 'Ag > Cu > Fe > Zn > Mg', en: 'Ag > Cu > Fe > Zn > Mg' },
        { id: 'c', vi: 'Fe > Mg > Zn > Ag > Cu', en: 'Fe > Mg > Zn > Ag > Cu' },
        { id: 'd', vi: 'Zn > Mg > Cu > Fe > Ag', en: 'Zn > Mg > Cu > Fe > Ag' }
      ],
      explain(rows) {
        const eqs = rows.filter((r) => r.eq).map((r) => '<li>' + r.eq + '</li>').join('');
        const fewer = rows.length < 10;
        return {
          vi: '<p>Dãy hoạt động hoá học: K, Na, Ca, Mg, Al, Zn, Fe, Pb, (H), Cu, Ag, Au.</p>' +
            '<p>Kim loại đứng trước H đẩy được hydrogen khỏi dung dịch HCl loãng. Cu và Ag đứng sau H nên không phản ứng với HCl: không phải kim loại nào cũng đẩy được hydrogen.</p>' +
            '<p>Kim loại đứng trước (từ Mg trở đi) đẩy được kim loại đứng sau ra khỏi dung dịch muối.</p>' +
            (eqs ? '<p>Phương trình các phản ứng em đã ghi:</p><ul class="ilab-eqs">' + eqs + '</ul>' : '') +
            (fewer ? '<p class="ilab-hint">Em mới thử ' + rows.length + ' cặp. Thử thêm để chắc chắn hơn.</p>' : ''),
          en: '<p>Reactivity series: K, Na, Ca, Mg, Al, Zn, Fe, Pb, (H), Cu, Ag, Au.</p>' +
            '<p>Metals before H push hydrogen out of dilute HCl. Cu and Ag come after H, so they do not react with HCl. Not every metal can do this.</p>' +
            '<p>A metal (from Mg on) displaces a less reactive metal from its salt solution.</p>' +
            (eqs ? '<ul class="ilab-eqs">' + eqs + '</ul>' : '')
        };
      }
    }
  }, { vi: 'Thí nghiệm: xếp kim loại theo mức hoạt động', en: 'Experiment: rank metals by reactivity', intro: 'Dự đoán, thử từng kim loại với từng dung dịch, ghi ít nhất 3 lần rồi xếp thứ tự.' });
})();

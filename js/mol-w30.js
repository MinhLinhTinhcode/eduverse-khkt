/* ==========================================================================
   MOL W30 — widget Bài 30 "Tinh bột và cellulose" + bài ôn Chương IX phần 1. Nạp SAU mol-w29.js.
   starch-cell (W30.1) · polymer-chain (W30.2) · iodine (W30.3, trọng tâm) · starch-hyd (W30.4, trọng tâm) · digest (W30.5) · starch-use (W30.6) · ch9-review
   Màu iodine và thuỷ phân do ChemLab.engine.CHO quyết định (hồ tinh bột → xanh tím; cellulose, glucose, saccharose, nước không đổi; ống (1) có HCl + đun sôi 10 phút → mất màu).
   Nhãn “mở rộng/bổ sung”: phương trình quang hợp, mẫu thực phẩm, enzyme amylase ở nước bọt, chất xơ, đường cong định tính. Hoá chất và đun nóng chỉ minh hoạ.
   ========================================================================== */
(function () {
  'use strict';
  const L = window.OpticsLab, ML = window.MolLab, EL = window.EnergyLab, CL = window.ChemLab;
  if (!L || !ML || !ML.org || !EL || !CL || !CL.engine.CHO || !ML.org28) return;
  const { pr, fmt, clamp } = L, U = ML.ui, O = ML.org, { $, $$ } = U, E = CL.engine, ALC = E.ALC, CHO = E.CHO, uni = E.uni;
  const NOTE = ML.NOTE(ML.org28.SAFE2), EXT = ML.org28.EXT, f1 = (x) => fmt(x, 1);
  const hexs = (cx, cy, r, f) => '<polygon points="' + [0, 1, 2, 3, 4, 5].map((i) => (cx + r * Math.cos(Math.PI / 3 * i)).toFixed(1) + ',' + (cy + r * Math.sin(Math.PI / 3 * i)).toFixed(1)).join(' ') + '" fill="' + f + '" stroke="#374151" stroke-width="1.8"/>';

  /* ------------------------------------------------------------ W30.1 : so sánh + quang hợp */
  function starchCell(body) {
    const [a, b] = U.wrap(body, 2), S = { in: {}, done: false, to: null }, P = { light: 70 };
    EL.sorter(a, { hint: ['Kéo từng đặc điểm vào cột tinh bột hoặc cellulose (Hình 30.1).', 'Drag each feature to starch or cellulose (Figure 30.1).'], boxes: [{ id: 'st', vi: 'Tinh bột (C₆H₁₀O₅)ₙ', en: 'Starch (C₆H₁₀O₅)ₙ' }, { id: 'ce', vi: 'Cellulose (C₆H₁₀O₅)ₘ', en: 'Cellulose (C₆H₁₀O₅)ₘ' }],
      items: [['chất rắn dạng bột, màu trắng', 'white solid powder', 'st'], ['chất rắn dạng sợi, màu trắng', 'white fibrous solid', 'ce'], ['không tan trong nước lạnh; tan một phần trong nước nóng tạo hồ tinh bột', 'insoluble in cold water; partly dissolves in hot water to form starch paste', 'st'], ['không tan trong nước và dung môi hữu cơ thông thường', 'insoluble in water and ordinary organic solvents', 'ce'], ['nhiều ở hạt, củ, quả (gạo, ngô, khoai, sắn)', 'abundant in seeds, tubers, fruit (rice, maize, potato, cassava)', 'st'], ['nhiều ở thân và vỏ cây (gỗ, bông, tre, nứa, đay, gai)', 'abundant in stems and bark (wood, cotton, bamboo, jute, hemp)', 'ce'], ['dự trữ năng lượng', 'stores energy', 'st'], ['xây dựng thành tế bào, giữ độ cứng và hình dáng cây', 'builds cell walls, keeps the plant stiff and shaped', 'ce']].map((x, i) => ({ id: 'k' + i, vi: x[0], en: x[1], to: [x[2]] })) });
    b.innerHTML = '<div class="olab em" data-lab><p class="olab__hint">' + pr('Sơ đồ quang hợp: kéo CO₂, H₂O, ánh sáng và chất diệp lục vào mũi tên; rồi kéo glucose về nhánh tinh bột hoặc cellulose.', 'Photosynthesis scheme: drag CO₂, H₂O, light and chlorophyll onto the arrow; then drag glucose to the starch or cellulose branch.') + '</p>' + U.ctl('light', 'Cường độ ánh sáng (định tính)', 'Light intensity (qualitative)', 0, 100, 5, P.light, ' %') +
      '<div class="olab__btns">' + O.chip('co2', 'CO₂', 'CO₂') + O.chip('h2o', 'H₂O', 'H₂O') + O.chip('light', 'Ánh sáng', 'Light') + O.chip('chl', 'Chất diệp lục', 'Chlorophyll') + O.chip('glu', 'Glucose', 'Glucose', ' data-gl="1"') + '<button type="button" class="btn btn--sm" data-reset>' + pr('Đặt lại', 'Reset') + '</button></div>' +
      '<div class="olab__cols">' + O.zone('arrow', '<b>' + pr('Quang hợp', 'Photosynthesis') + '</b><div data-in></div>', 'Mũi tên quang hợp: thả CO₂, H₂O, ánh sáng, chất diệp lục / Photosynthesis arrow', '') + O.zone('starch', '<b>' + pr('Tinh bột (dự trữ năng lượng)', 'Starch (energy store)') + '</b><div data-s></div>', 'Nhánh tinh bột / Starch branch', '') + O.zone('cell', '<b>' + pr('Cellulose (xây dựng cấu trúc)', 'Cellulose (building structure)') + '</b><div data-c></div>', 'Nhánh cellulose / Cellulose branch', '') + '</div><div class="mol__meter" role="img" aria-label="Lượng glucose tạo ra / glucose made"><i data-bar style="width:0%"></i></div><p class="olab__status" data-st role="status"></p>' + EXT('Phương trình 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ là phần bổ sung; sách chỉ vẽ sơ đồ Hình 30.1 và nói quang hợp chuyển CO₂ và nước thành glucose, giải phóng O₂.', 'The equation 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ is an extra; the book only draws Figure 30.1 and says photosynthesis turns CO₂ and water into glucose, releasing O₂.') + '</div>';
    const lab = $('[data-lab]', b), st = $('[data-st]', lab), inn = $('[data-in]', lab);
    const names = { co2: 'CO₂', h2o: 'H₂O', light: 'ánh sáng', chl: 'chất diệp lục' };
    const paint = () => { inn.innerHTML = Object.keys(names).map((k) => '<span>' + (S.in[k] ? '✓ ' : '○ ') + names[k] + '</span> ').join(''); $('[data-bar]', lab).style.width = (S.done ? P.light : 0) + '%'; };
    U.bindCtl(lab, P, paint);
    U.drag(lab, (cid, zid) => {
      if (cid === 'glu') { if (!S.done) { O.say(st, false, 'Chưa có glucose: hãy hoàn thành quang hợp trước.', 'No glucose yet: complete photosynthesis first.'); return; } if (zid === 'arrow') return; S.to = zid; $('[data-s]', lab).textContent = zid === 'starch' ? '← glucose' : ''; $('[data-c]', lab).textContent = zid === 'cell' ? '← glucose' : '';
        O.say(st, true, zid === 'starch' ? 'Một phần glucose biến đổi thành tinh bột: dự trữ năng lượng, dùng khi thiếu glucose.' : 'Một phần glucose biến đổi thành cellulose: xây dựng thành tế bào, giữ độ cứng và hình dáng của cây.', zid === 'starch' ? 'Some glucose is turned into starch: an energy store used when glucose is short.' : 'Some glucose is turned into cellulose: it builds cell walls and keeps the plant stiff and shaped.'); return; }
      if (zid !== 'arrow') { O.say(st, false, 'CO₂, H₂O, ánh sáng, chất diệp lục thả vào mũi tên quang hợp.', 'Drop CO₂, H₂O, light and chlorophyll onto the photosynthesis arrow.'); return; }
      S.in[cid] = true; const all = Object.keys(names).every((k) => S.in[k]); S.done = all; paint();
      O.say(st, all ? true : null, all ? '✓ Quang hợp: CO₂ + H₂O → glucose, giải phóng O₂ (góp phần cân bằng CO₂ và O₂ trong khí quyển). Giờ kéo glucose về một nhánh.' : 'Còn thiếu: ' + Object.keys(names).filter((k) => !S.in[k]).map((k) => names[k]).join(', ') + '.', all ? '✓ Photosynthesis: CO₂ + H₂O → glucose, releasing O₂ (helping balance CO₂ and O₂ in the air). Now drag glucose to a branch.' : 'Still missing: ' + Object.keys(names).filter((k) => !S.in[k]).map((k) => names[k]).join(', ') + '.'); });
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-reset]')) { S.in = {}; S.done = false; S.to = null; $('[data-s]', lab).textContent = ''; $('[data-c]', lab).textContent = ''; paint(); O.say(st, null, ''); } });
    paint(); return {};
  }

  /* ------------------------------------------------------------ W30.2 : mô hình mắt xích */
  function polymerChain(body) {
    const P = { e: 3 }, S = { k: 1, hyd: false };
    body.innerHTML = '<div class="olab em" data-lab><p class="olab__hint">' + pr('Thanh trượt lg n: khối lượng mol (C₆H₁₀O₅)ₙ = 162n. Kéo mắt xích vào chuỗi để nối dài; kéo H₂O để thuỷ phân thành glucose (sơ đồ minh hoạ).', 'Slider lg n: the molar mass of (C₆H₁₀O₅)ₙ is 162n. Drag units into the chain to lengthen it; drag H₂O to hydrolyse it to glucose (schematic).') + '</p>' + U.ctl('e', 'lg n (n = 10^lg n)', 'lg n (n = 10^lg n)', 0, 3.5, 0.1, P.e, '') + '<p data-m></p>' +
      '<div class="olab__btns">' + O.chip('unit', 'Mắt xích C₆H₁₀O₅', 'Unit C₆H₁₀O₅') + O.chip('h2o', 'H₂O', 'H₂O') + '<button type="button" class="btn btn--sm" data-reset>' + pr('Đặt lại', 'Reset') + '</button></div>' + O.zone('chain', '<div data-svg></div>', 'Chuỗi mắt xích: thả mắt xích hoặc H₂O vào đây / Chain: drop a unit or H₂O here', '') + '<p class="olab__status" data-st role="status"></p><div data-co></div>' + EXT('Chỉ là sơ đồ minh hoạ: không biểu diễn kiểu liên kết giữa các mắt xích (sách không nêu).', 'Only a schematic: the type of link between units is not shown (the book does not give it).') + '</div>';
    const lab = $('[data-lab]', body), st = $('[data-st]', lab), svg = $('[data-svg]', lab), m = $('[data-m]', lab);
    $('[data-co]', lab).innerHTML = O.coef(CHO.R.starchHyd); O.coefBind(lab);
    const draw = () => { const k = S.k, show = Math.min(k, 8); let s = '<svg viewBox="0 0 400 110" class="mol__board" role="img" aria-label="' + (S.hyd ? k + ' phân tử glucose / ' + k + ' glucose molecules' : 'Chuỗi ' + k + ' mắt xích / chain of ' + k + ' units') + '">';
      for (let i = 0; i < show; i++) { const x = 30 + i * (S.hyd ? 46 : 42); s += hexs(x, 50, 18, S.hyd ? '#bfdbfe' : '#fde68a') + (S.hyd ? '' : (i < show - 1 ? '<line x1="' + (x + 18) + '" y1="50" x2="' + (x + 24) + '" y2="50" stroke="#374151" stroke-width="3"/>' : '')); if (S.hyd) s += '<text x="' + x + '" y="90" text-anchor="middle" style="font-size:9px">C₆H₁₂O₆</text>'; }
      if (k > show) s += '<text x="' + (30 + show * 44) + '" y="55" style="font-size:16px">… ×' + k + '</text>'; s += '</svg>'; svg.innerHTML = s; };
    const paint = () => { const n = Math.round(Math.pow(10, P.e)); m.innerHTML = '<b>(C₆H₁₀O₅)ₙ</b> · n = ' + n + ' · M = 162 × ' + n + ' = <b>' + fmt(CHO.polyM(n), 0) + '</b> amu'; };
    U.bindCtl(lab, P, paint);
    U.drag(lab, (cid) => { if (cid === 'unit') { if (S.hyd) { O.say(st, false, 'Chuỗi đã bị thuỷ phân; bấm Đặt lại.', 'The chain has been hydrolysed; press Reset.'); return; } S.k = Math.min(S.k + 1, 60); draw(); O.say(st, null, 'Chuỗi có ' + S.k + ' mắt xích: (C₆H₁₀O₅)' + S.k + ', M = ' + CHO.polyM(S.k) + '.', 'The chain has ' + S.k + ' units: (C₆H₁₀O₅)' + S.k + ', M = ' + CHO.polyM(S.k) + '.'); }
      else { if (S.k < 2) { O.say(st, false, 'Hãy nối ít nhất 2 mắt xích rồi mới thuỷ phân.', 'Join at least 2 units before hydrolysing.'); return; } S.hyd = true; draw(); O.say(st, true, 'Thuỷ phân: (C₆H₁₀O₅)' + S.k + ' + ' + S.k + 'H₂O → ' + S.k + 'C₆H₁₂O₆ (glucose). Khối lượng: ' + CHO.polyM(S.k) + ' + ' + 18 * S.k + ' = ' + 180 * S.k + '.', 'Hydrolysis: (C₆H₁₀O₅)' + S.k + ' + ' + S.k + 'H₂O → ' + S.k + 'C₆H₁₂O₆ (glucose). Mass: ' + CHO.polyM(S.k) + ' + ' + 18 * S.k + ' = ' + 180 * S.k + '.'); } });
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-reset]')) { S.k = 1; S.hyd = false; draw(); O.say(st, null, ''); } });
    paint(); draw(); return { state: P };
  }

  /* ------------------------------------------------------------ W30.3 : thử iodine (trọng tâm) */
  const IOD = ['paste', 'cellu', 'gluc', 'sucr', 'water', 'rice', 'potato', 'cassava'], PERM = [3, 0, 4, 1, 2];
  function iodine(body) {
    const S = { seen: {}, quiz: false, ans: null };
    body.innerHTML = '<div class="olab em" data-lab><p class="olab__hint">' + pr('Kéo ống nhỏ giọt iodine vào từng ống mẫu: hồ tinh bột chuyển xanh tím. Bật “chế độ đố” để tìm ống chứa hồ tinh bột trong các ống chưa nhãn.', 'Drag the iodine dropper into each sample tube: starch paste turns blue-violet. Turn on “quiz mode” to find the starch-paste tube among unlabelled tubes.') + '</p><div class="olab__btns">' + O.chip('iod', 'Ống nhỏ giọt iodine', 'Iodine dropper') + '<button type="button" class="btn btn--sm" data-quiz>' + pr('Chế độ đố', 'Quiz mode') + '</button><button type="button" class="btn btn--sm" data-reset>' + pr('Đặt lại', 'Reset') + '</button></div><div class="olab__cols" data-tubes></div><div data-quizbar></div><p class="olab__status" data-st role="status"></p>' + EXT('Các mẫu cơm, khoai, sắn là mở rộng (mẫu thực phẩm); sách chỉ dùng hồ tinh bột. Tác dụng của nhiệt độ lên hồ tinh bột không đưa vào.', 'Rice, potato and cassava are extensions (food samples); the book uses only starch paste. The effect of temperature on starch paste is not included.') + NOTE + '</div>';
    const lab = $('[data-lab]', body), st = $('[data-st]', lab), box = $('[data-tubes]', lab), qb = $('[data-quizbar]', lab);
    const list = () => S.quiz ? PERM.map((i) => IOD[i]) : IOD;
    const col = (k) => { const c = CHO.iodine(k); return c === 'xanh tím' ? '#4c1d95' : c === 'xanh tím nhạt' ? '#a78bfa' : '#fde68a'; };
    function paint() { box.innerHTML = list().map((k, i) => { const s = CHO.SAMPLES[k], tested = S.seen[k]; return O.zone(k, '<div>' + O.tube({ level: 0.5, col: tested ? col(k) : '#e0f2fe', w: 90, label: S.quiz ? 'Ống ' + (i + 1) : s.vi }) + '</div><small>' + (S.quiz ? pr('Ống ' + (i + 1), 'Tube ' + (i + 1)) : pr(s.vi + (s.book ? '' : ' (mở rộng)'), s.en + (s.book ? '' : ' (extension)'))) + '</small>', (S.quiz ? 'Ống ' + (i + 1) : s.vi) + ': thả ống nhỏ giọt iodine / drop the iodine dropper', ''); }).join('');
      qb.innerHTML = S.quiz ? '<label class="olab__ctl"><span>' + pr('Ống chứa hồ tinh bột là:', 'The tube with starch paste is:') + '</span><select data-ans><option value="">—</option>' + PERM.map((_, i) => '<option value="' + i + '">' + pr('Ống ' + (i + 1), 'Tube ' + (i + 1)) + '</option>').join('') + '</select></label><button type="button" class="btn btn--sm" data-chk>' + pr('Kiểm tra', 'Check') + '</button>' : ''; }
    U.drag(lab, (cid, zid) => { S.seen[zid] = true; paint(); const c = CHO.iodine(zid), s = CHO.SAMPLES[zid];
      O.say(st, c === 'xanh tím' ? true : null, S.quiz ? 'Kết quả: ' + (c === 'xanh tím' ? 'xanh tím.' : 'không đổi màu.') : s.vi + ': ' + (c === 'xanh tím' ? 'xanh tím — có tinh bột (hồ tinh bột phản ứng với iodine tạo hợp chất màu xanh tím).' : 'không đổi màu — không phải tinh bột.'), S.quiz ? 'Result: ' + (c === 'xanh tím' ? 'blue-violet.' : 'no colour change.') : s.en + ': ' + (c === 'xanh tím' ? 'blue-violet — starch present (starch paste reacts with iodine to give a blue-violet compound).' : 'no colour change — not starch.')); });
    lab.addEventListener('change', (e) => { if (e.target.matches('[data-ans]')) S.ans = e.target.value; });
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-reset]')) { S.seen = {}; S.quiz = false; S.ans = null; paint(); O.say(st, null, ''); } else if (e.target.closest('[data-quiz]')) { S.quiz = !S.quiz; S.seen = {}; S.ans = null; paint(); O.say(st, null, S.quiz ? 'Các ống đã bị đổi chỗ và ẩn tên; hãy thử iodine để tìm hồ tinh bột.' : '', S.quiz ? 'The tubes are shuffled and unlabelled; test with iodine to find the starch paste.' : ''); }
      else if (e.target.closest('[data-chk]')) { if (S.ans === null || S.ans === '') { O.say(st, false, 'Hãy chọn một ống.', 'Pick a tube.'); return; } const ok = IOD[PERM[+S.ans]] === 'paste'; O.say(st, ok, ok ? '✓ Đúng: ống đó chứa hồ tinh bột.' : 'Chưa đúng: thử iodine ở các ống rồi xem ống nào xanh tím.', ok ? '✓ Correct: that tube holds the starch paste.' : 'Not yet: test the tubes with iodine and see which turns blue-violet.'); } });
    paint(); return {};
  }

  /* W30.4 : từ 2.44 ở js/tn-ong-nghiem.js */

  /* ------------------------------------------------------------ W30.5 : enzyme và tiêu hoá */
  function digest(body) {
    body.innerHTML = '<div class="olab em" data-lab><p class="olab__hint">' + pr('Cơ thể người chỉ có enzyme thuỷ phân tinh bột (ở tuyến nước bọt và ruột non). Kéo tinh bột hoặc cellulose qua miệng (tuyến nước bọt) và ruột non.', 'The human body has only the enzyme that hydrolyses starch (in the salivary glands and the small intestine). Drag starch or cellulose through the mouth (salivary glands) and the small intestine.') + '</p><div class="olab__btns">' + O.chip('st', 'Tinh bột (cơm)', 'Starch (rice)') + O.chip('ce', 'Cellulose (giấy, xơ)', 'Cellulose (paper, fibre)') + '<button type="button" class="btn btn--sm" data-reset>' + pr('Đặt lại', 'Reset') + '</button></div><div class="olab__cols">' + O.zone('mouth', '<b>' + pr('Miệng — tuyến nước bọt', 'Mouth — salivary glands') + '</b><div data-r="mouth"></div>', 'Miệng và tuyến nước bọt / Mouth and salivary glands', '') + O.zone('gut', '<b>' + pr('Ruột non', 'Small intestine') + '</b><div data-r="gut"></div>', 'Ruột non / Small intestine', '') + '</div><p class="olab__status" data-st role="status"></p><ul data-log></ul>' + EXT('Enzyme amylase ở nước bọt và chất xơ là phần mở rộng; sách chỉ nêu “enzyme thuỷ phân tinh bột ở tuyến nước bọt và ruột non”.', 'The amylase enzyme in saliva and dietary fibre are extensions; the book only says “the enzyme that hydrolyses starch in the salivary glands and the small intestine”.') + '</div>';
    const lab = $('[data-lab]', body), st = $('[data-st]', lab), log = $('[data-log]', lab), seen = {};
    U.drag(lab, (cid, zid) => { const starch = cid === 'st', where = zid === 'mouth' ? ['miệng', 'mouth'] : ['ruột non', 'small intestine']; seen[cid + zid] = starch;
      $('[data-r="' + zid + '"]', lab).innerHTML = '<span>' + pr(starch ? '→ glucose' : '→ đi qua, không bị thuỷ phân', starch ? '→ glucose' : '→ passes through, not hydrolysed') + '</span>';
      O.say(st, starch ? true : null, starch ? 'Tinh bột bị thuỷ phân ở ' + where[0] + ' thành glucose: cung cấp năng lượng cho cơ thể.' : 'Cellulose không bị thuỷ phân vì cơ thể người không có enzyme thuỷ phân cellulose (đi qua dưới dạng chất xơ — mở rộng).', starch ? 'Starch is hydrolysed in the ' + where[1] + ' to glucose, giving the body energy.' : 'Cellulose is not hydrolysed because the human body lacks an enzyme for it (it passes through as dietary fibre — extension).');
      log.innerHTML = Object.keys(seen).map((k) => '<li>' + pr(k.slice(0, 2) === 'st' ? 'Tinh bột' : 'Cellulose', k.slice(0, 2) === 'st' ? 'Starch' : 'Cellulose') + ' / ' + pr(k.slice(2) === 'mouth' ? 'miệng' : 'ruột non', k.slice(2) === 'mouth' ? 'mouth' : 'small intestine') + ': ' + pr(seen[k] ? 'thuỷ phân → glucose' : 'không thuỷ phân', seen[k] ? 'hydrolysed → glucose' : 'not hydrolysed') + '</li>').join(''); });
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-reset]')) { $$('[data-r]', lab).forEach((x) => { x.innerHTML = ''; }); log.innerHTML = ''; Object.keys(seen).forEach((k) => delete seen[k]); O.say(st, null, ''); } });
    return {};
  }

  /* ------------------------------------------------------------ W30.6 : ứng dụng và khẩu phần */
  function starchUse(body) {
    const [a, b] = U.wrap(body, 2);
    EL.sorter(a, { hint: ['Kéo ứng dụng vào nhóm tinh bột hoặc cellulose (Hình 30.2).', 'Drag each use to starch or cellulose (Figure 30.2).'], boxes: [{ id: 'st', vi: 'Tinh bột', en: 'Starch' }, { id: 'ce', vi: 'Cellulose', en: 'Cellulose' }],
      items: [['cơm (nguồn dinh dưỡng chính)', 'cooked rice (main nutrition)', 'st'], ['rượu (nguyên liệu: tinh bột)', 'rice wine (made from starch)', 'st'], ['hồ dán', 'paste (glue)', 'st'], ['giấy', 'paper', 'ce'], ['tơ sợi', 'fibres', 'ce'], ['nhà gỗ và vật dụng gỗ', 'wooden houses and furniture', 'ce'], ['cồn công nghiệp (nguyên liệu: cellulose)', 'industrial alcohol (from cellulose)', 'ce']].map((x, i) => ({ id: 'u' + i, vi: x[0], en: x[1], to: [x[2]] })) });
    EL.sorter(b, { hint: ['Kéo thực phẩm vào ô giàu tinh bột hoặc không giàu tinh bột.', 'Drag each food into rich in starch or not rich in starch.'], boxes: [{ id: 'rich', vi: 'Giàu tinh bột', en: 'Rich in starch' }, { id: 'not', vi: 'Không giàu tinh bột', en: 'Not rich in starch' }],
      items: [['gạo', 'rice', 'rich'], ['ngô (bắp)', 'maize (corn)', 'rich'], ['khoai', 'potato', 'rich'], ['sắn', 'cassava', 'rich'], ['bột mì', 'wheat flour', 'rich'], ['dầu ăn', 'cooking oil', 'not'], ['đường (saccharose)', 'sugar (sucrose)', 'not'], ['nước', 'water', 'not']].map((x, i) => ({ id: 'f' + i, vi: x[0], en: x[1], to: [x[2]] })),
      note: ['Tinh bột là nguồn dinh dưỡng chính của con người; nên ăn hợp lí, cân đối với các nhóm thực phẩm khác. Đây là kiến thức chung theo sách, không phải khẩu phần cụ thể.', 'Starch is a main source of human nutrition; eat it sensibly and balanced with other food groups. This is general knowledge from the book, not a specific diet.'] });
    return {};
  }

  /* ------------------------------------------------------------ ôn Chương IX phần 1 */
  function ch9Review(body) {
    const IT = [['(RCOO)₃C₃H₅', 'f'], ['triester của glycerol và acid béo', 'f'], ['xà phòng hoá với NaOH', 'f'], ['dầu ăn, mỡ, bơ; nhiên liệu diesel sinh học', 'f'], ['C₆H₁₂O₆', 'g'], ['tráng bạc, lên men rượu', 'g'], ['dịch truyền, tráng gương', 'g'], ['C₁₂H₂₂O₁₁', 's'], ['thuỷ phân thành glucose và fructose', 's'], ['chất tạo ngọt trong bánh kẹo, nước uống', 's'], ['(C₆H₁₀O₅)ₙ — dạng bột', 't'], ['hồ tinh bột + iodine → xanh tím', 't'], ['cơm, hồ dán, nguyên liệu sản xuất ethylic alcohol', 't'], ['(C₆H₁₀O₅)ₘ — dạng sợi', 'c'], ['không có enzyme thuỷ phân trong cơ thể người', 'c'], ['giấy, tơ sợi, gỗ', 'c']];
    EL.sorter(body, { hint: ['Bài ôn: kéo từng ý vào chất đúng (chất béo, glucose, saccharose, tinh bột, cellulose).', 'Review: drag each statement to the right substance (fat, glucose, sucrose, starch, cellulose).'], boxes: [{ id: 'f', vi: 'Chất béo', en: 'Fats' }, { id: 'g', vi: 'Glucose', en: 'Glucose' }, { id: 's', vi: 'Saccharose', en: 'Sucrose' }, { id: 't', vi: 'Tinh bột', en: 'Starch' }, { id: 'c', vi: 'Cellulose', en: 'Cellulose' }],
      items: IT.map((x, i) => ({ id: 'v' + i, vi: x[0], en: x[0], to: [x[1]] })), note: ['Bảng “chất – công thức – tính chất đặc trưng – ứng dụng” của Chương IX phần 1.', 'The “substance – formula – characteristic property – use” table of Chapter IX, part 1.'] });
    return {};
  }
  const sims = {
    'starch-cell': { fn: starchCell, vi: 'So sánh tinh bột và cellulose; quang hợp (Hình 30.1)', en: 'Comparing starch and cellulose; photosynthesis (Figure 30.1)', intro: 'Kéo thẻ; dựng sơ đồ quang hợp.' },
    'polymer-chain': { fn: polymerChain, vi: 'Mô hình mắt xích (C₆H₁₀O₅)ₙ', en: 'The chain model (C₆H₁₀O₅)ₙ', intro: 'Thanh lg n; kéo mắt xích và H₂O.' },
    iodine: { fn: iodine, vi: 'Thử iodine với hồ tinh bột', en: 'Testing starch paste with iodine', intro: 'Kéo ống nhỏ giọt iodine vào ống mẫu.' },
    digest: { fn: digest, vi: 'Enzyme và khả năng tiêu hoá', en: 'Enzymes and digestion', intro: 'Kéo tinh bột và cellulose qua đường tiêu hoá.' },
    'starch-use': { fn: starchUse, vi: 'Ứng dụng của tinh bột và cellulose (Hình 30.2)', en: 'Uses of starch and cellulose (Figure 30.2)', intro: 'Kéo thẻ vào ô.' },
    'ch9-review': { fn: ch9Review, vi: 'Ôn Chương IX (phần 1)', en: 'Review of Chapter IX (part 1)', intro: 'Ghép tính chất với chất.' }
  };
  window.LabSims = Object.assign(window.LabSims || {}, sims);
})();

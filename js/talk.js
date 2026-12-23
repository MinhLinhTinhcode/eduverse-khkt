/* ==========================================================================
   GIAO TIẾP TRONG LỚP  ·  #/giao-tiep[/<em|thay>/<nhóm>[/the|quiz]]
   Câu tiếng Anh dùng trong lớp song ngữ: "Em nói" (học sinh) và "Thầy cô nói"
   (lấy từ Góc giao tiếp của giáo viên, js/phrases.js). Mỗi câu có nút loa (Web
   Speech API, chạy ngoại tuyến), đánh dấu "đã thuộc", thẻ học và quiz.
   Tiến độ lưu trong localStorage khóa sgk.talk.
   Thêm câu: thêm dòng [en, vi] vào nhóm tương ứng trong STUDENT.
   ========================================================================== */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'sgk.talk';
  const SPK = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M15.500 8.500a5 5 0 0 1 0 7M18 6a8.500 8.500 0 0 1 0 12"/></svg>';

  const STUDENT = [
    { id: 'chao', ico: '👋', vi: 'Chào hỏi và vào lớp', items: [
      ['Good morning, teacher.', 'Em chào thầy/cô buổi sáng ạ.'],
      ['Good afternoon, everyone.', 'Chào cả lớp buổi chiều.'],
      ['May I come in?', 'Em xin phép vào lớp ạ?'],
      ['I\'m sorry I\'m late.', 'Em xin lỗi vì em đến muộn.'],
      ['Present, teacher.', 'Em có mặt ạ.'],
      ['I was absent yesterday because I was sick.', 'Hôm qua em vắng vì em bị ốm.'],
      ['I forgot my textbook.', 'Em quên sách giáo khoa ạ.'],
      ['See you tomorrow, teacher.', 'Hẹn gặp lại thầy/cô ngày mai ạ.']
    ] },
    { id: 'xin-phep', ico: '🙋', vi: 'Xin phép', items: [
      ['May I go to the restroom?', 'Em xin phép đi vệ sinh ạ?'],
      ['May I drink some water?', 'Em xin phép uống nước ạ?'],
      ['Can I open the window?', 'Em mở cửa sổ được không ạ?'],
      ['May I borrow a pen, please?', 'Cho em mượn cây bút được không ạ?'],
      ['Can I change my seat?', 'Em đổi chỗ ngồi được không ạ?'],
      ['May I go to the nurse\'s office?', 'Em xin phép xuống phòng y tế ạ?'],
      ['May I leave early today?', 'Hôm nay em xin phép về sớm ạ?'],
      ['May I turn on the fan?', 'Em bật quạt được không ạ?']
    ] },
    { id: 'hoi-gv', ico: '❓', vi: 'Nhờ thầy cô giải thích', items: [
      ['Could you repeat that, please?', 'Thầy/cô nhắc lại giúp em được không ạ?'],
      ['I don\'t understand.', 'Em chưa hiểu ạ.'],
      ['Could you speak more slowly, please?', 'Thầy/cô nói chậm hơn một chút được không ạ?'],
      ['What does this word mean?', 'Từ này có nghĩa là gì ạ?'],
      ['How do you spell that?', 'Từ đó đánh vần thế nào ạ?'],
      ['How do you say this in English?', 'Cái này nói bằng tiếng Anh thế nào ạ?'],
      ['Could you explain it again, please?', 'Thầy/cô giải thích lại giúp em được không ạ?'],
      ['Which page are we on?', 'Chúng ta đang ở trang nào ạ?'],
      ['Could you give us an example?', 'Thầy/cô cho chúng em một ví dụ được không ạ?']
    ] },
    { id: 'tra-loi', ico: '💬', vi: 'Trả lời câu hỏi', items: [
      ['I think the answer is B.', 'Em nghĩ đáp án là B ạ.'],
      ['I\'m not sure, but I think it\'s ten.', 'Em không chắc, nhưng em nghĩ là mười ạ.'],
      ['Could I have a moment to think?', 'Cho em một chút thời gian suy nghĩ được không ạ?'],
      ['May I answer the question?', 'Em xin phép trả lời câu hỏi ạ?'],
      ['I agree with you because it is correct.', 'Em đồng ý với bạn vì điều đó đúng.'],
      ['I disagree. I think it is different.', 'Em không đồng ý. Em nghĩ nó khác.'],
      ['I have a question.', 'Em có một câu hỏi ạ.'],
      ['Sorry, I don\'t know.', 'Xin lỗi, em không biết ạ.']
    ] },
    { id: 'nhom', ico: '🤝', vi: 'Làm việc nhóm', items: [
      ['Let\'s work together.', 'Chúng ta cùng làm nhé.'],
      ['Who wants to start?', 'Ai muốn bắt đầu trước?'],
      ['It\'s your turn.', 'Đến lượt bạn.'],
      ['Can I share my idea?', 'Mình chia sẻ ý kiến được không?'],
      ['Let\'s compare our answers.', 'Chúng ta so sánh đáp án nhé.'],
      ['Shall we divide the tasks?', 'Chúng ta chia việc nhé?'],
      ['I\'ll present for our group.', 'Mình sẽ thuyết trình cho nhóm.'],
      ['Great idea!', 'Ý hay đấy!'],
      ['Could you help me, please?', 'Bạn giúp mình với được không?']
    ] },
    { id: 'tin', ico: '💻', vi: 'Giờ Tin học', items: [
      ['My computer won\'t turn on.', 'Máy tính của em không bật lên được ạ.'],
      ['The program is not responding.', 'Chương trình không phản hồi ạ.'],
      ['How do I save the file?', 'Em lưu tệp thế nào ạ?'],
      ['I lost my work.', 'Em bị mất bài làm ạ.'],
      ['Could you check my code, please?', 'Thầy/cô xem giúp mã của em được không ạ?'],
      ['The Internet isn\'t working.', 'Mạng Internet không dùng được ạ.'],
      ['I got an error message.', 'Máy báo lỗi cho em ạ.'],
      ['Which button should I click?', 'Em nên bấm nút nào ạ?']
    ] },
    { id: 'toan', ico: '📐', vi: 'Giờ Toán', items: [
      ['Could you show us the steps?', 'Thầy/cô chỉ cho chúng em các bước được không ạ?'],
      ['I got a different answer.', 'Em ra đáp án khác ạ.'],
      ['May I write it on the board?', 'Em lên bảng viết được không ạ?'],
      ['Is this formula correct?', 'Công thức này đúng không ạ?'],
      ['Let me check my calculation.', 'Để em kiểm tra lại phép tính.'],
      ['What is the next step?', 'Bước tiếp theo là gì ạ?'],
      ['I made a mistake with the sign.', 'Em nhầm dấu ạ.'],
      ['Could you draw the figure again?', 'Thầy/cô vẽ lại hình được không ạ?']
    ] },
    { id: 'khtn', ico: '🔬', vi: 'Giờ Khoa học tự nhiên', items: [
      ['May I use the microscope?', 'Em dùng kính hiển vi được không ạ?'],
      ['Which chemical should I add?', 'Em nên thêm hóa chất nào ạ?'],
      ['The result is different from the expected one.', 'Kết quả khác với dự đoán ạ.'],
      ['Shall I record the data?', 'Em ghi lại số liệu nhé?'],
      ['Be careful, it is hot.', 'Cẩn thận, nó nóng đấy.'],
      ['I will write down the observation.', 'Em sẽ ghi lại quan sát.'],
      ['Can we repeat the experiment?', 'Chúng ta làm lại thí nghiệm được không ạ?'],
      ['I need to wear safety goggles.', 'Em cần đeo kính bảo hộ.']
    ] },
    { id: 'cam-on', ico: '🙏', vi: 'Cảm ơn và xin lỗi', items: [
      ['Thank you for your help.', 'Cảm ơn thầy/cô/bạn đã giúp đỡ.'],
      ['Thank you very much, teacher.', 'Em cảm ơn thầy/cô nhiều ạ.'],
      ['I\'m sorry for interrupting.', 'Em xin lỗi vì đã ngắt lời ạ.'],
      ['Excuse me, teacher.', 'Thưa thầy/cô ạ.'],
      ['That was a good explanation.', 'Đó là một lời giải thích rất hay.'],
      ['No problem.', 'Không có gì.'],
      ['I\'m sorry. It won\'t happen again.', 'Em xin lỗi. Em sẽ không tái phạm ạ.'],
      ['You\'re welcome.', 'Không có gì đâu.']
    ] }
  ];

  const short = (s) => String(s).replace(/^Phụ lục · /, '').replace(/\s*\(.*\)\s*$/, '');
  const ICO_T = { 'mo-dau': '🔔', sach: '📖', 'hoi-dap': '❓', khen: '⭐', 'hoat-dong': '🎲', 'quan-lop': '🤫', 'may-tinh': '🖥️', 'ket-thuc': '👋', 'pl-mo': '🚪', 'pl-nv': '📝', 'pl-kt': '🔍', 'pl-tl': '🙋', 'pl-td': '👀', 'pl-nx': '💡', 'pl-ql': '🧑‍🏫', 'pl-kk': '💪', 'pl-kt2': '🏁' };
  const teacher = () => ((window.Phrases && window.Phrases.groups) || []).map((g) => ({ id: g.id, ico: ICO_T[g.id] || '🗣️', vi: short(g.vi), items: g.items }));
  const tabs = () => ({ em: { vi: 'Em nói', g: STUDENT }, thay: { vi: 'Thầy cô nói', g: teacher() } });

  let H = null;
  let tkLevel = 'A2';   /* câu của thầy cô: mặc định lọc A2 */
  const load = () => { try { const o = JSON.parse(window.localStorage.getItem(KEY) || '{}'); return { k: o.k || {}, d: o.d || '' }; } catch (e) { return { k: {}, d: '' }; } };
  const save = (o) => { try { window.localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* bỏ qua */ } };
  const pid = (tab, gid, i) => tab + '.' + gid + '.' + i;
  const known = (tab, gid, i) => !!load().k[pid(tab, gid, i)];
  function mark(tab, gid, i, on) {
    const o = load(); if (on) o.k[pid(tab, gid, i)] = 1; else delete o.k[pid(tab, gid, i)]; save(o);
    if (on && Object.keys(o.k).length >= 50 && window.Coins && window.Coins.unlockHidden) window.setTimeout(() => window.Coins.unlockHidden('polyglot'), 300);
  }
  const countKnown = (tab, g) => g.items.reduce((n, it, i) => n + (known(tab, g.id, i) ? 1 : 0), 0);
  const total = (T) => Object.keys(T).reduce((n, t) => n + T[t].g.reduce((m, g) => m + g.items.length, 0), 0);
  const totalKnown = (T) => Object.keys(T).reduce((n, t) => n + T[t].g.reduce((m, g) => m + countKnown(t, g), 0), 0);
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  function shell(inner, extra) {
    H.app.innerHTML = H.nav(null) + '<main id="main" class="shop soc tk' + (extra ? ' ' + extra : '') + '">' + inner + '</main>';
    window.scrollTo(0, 0);
  }
  const ring = (a, b) => { const p = b ? Math.round(a / b * 100) : 0; return '<div class="tk__pg" role="img" aria-label="Đã thuộc ' + a + ' trên ' + b + ' câu"><i style="width:' + p + '%"></i></div>'; };

  function home(tab) {
    const T = tabs(), cur = T[tab], tk = totalKnown({ x: cur }.x ? { [tab]: cur } : T), tt = total({ [tab]: cur });
    shell('<header class="tk__h"><h1 class="tk__t">Giao tiếp trong lớp</h1><p class="tk__s">' + tk + '/' + tt + ' câu đã thuộc</p>' + ring(tk, tt) + '</header>' +
      '<p class="tk__tabs" role="tablist">' + Object.keys(T).map((k) => '<a role="tab" href="#/giao-tiep/' + k + '"' + (k === tab ? ' class="is-on" aria-selected="true"' : '') + '>' + T[k].vi + '</a>').join('') + '</p>' +
      '<div class="tk__grid">' + cur.g.map((g) => '<a class="tk__c" href="#/giao-tiep/' + tab + '/' + g.id + '"><span class="tk__ci" aria-hidden="true">' + g.ico + '</span><b>' + esc(g.vi) + '</b><small>' + countKnown(tab, g) + '/' + g.items.length + '</small>' + ring(countKnown(tab, g), g.items.length) + '</a>').join('') + '</div>' +
      '<p class="tk__mix"><a class="btn btn--primary" href="#/giao-tiep/' + tab + '/tat-ca/quiz">🎯 Quiz ngẫu nhiên</a></p>');
  }

  function group(tab, gid) {
    const T = tabs(), g = T[tab].g.find((x) => x.id === gid);
    const LVF = tab === 'thay' && window.Phrases && window.Phrases.levelOf;
    if (!g) { window.location.hash = '#/giao-tiep/' + tab; return; }
    const base = '#/giao-tiep/' + tab + '/' + gid;
    shell('<header class="tk__h"><a class="tk__back" href="#/giao-tiep/' + tab + '" aria-label="Quay lại">‹</a><h1 class="tk__t">' + g.ico + ' ' + esc(g.vi) + '</h1><p class="tk__s" data-tk-n>' + countKnown(tab, g) + '/' + g.items.length + ' câu đã thuộc</p>' + '<label class="tk__hide"><input type="checkbox" data-tk-hide> Ẩn nghĩa tiếng Việt</label></header>' +
      (LVF ? '<div class="phr__lvs" role="radiogroup" aria-label="Lọc theo mức tiếng Anh">' + ['A2', 'B1', 'B2', 'all'].map((l) => '<button type="button" class="phr__lvb' + (l === tkLevel ? ' is-on' : '') + '" role="radio" aria-checked="' + (l === tkLevel) + '" data-tk-lv="' + l + '">' + (l === 'all' ? 'Tất cả' : l) + '</button>').join('') + '</div>' : '') +
      '<ul class="tk__l" data-want="' + (LVF ? tkLevel : 'all') + '">' + g.items.map((it, i) => { const L = LVF ? LVF(it) : null; return '<li class="tk__i' + (known(tab, gid, i) ? ' is-k' : '') + '" data-i="' + i + '"' + (L ? ' data-lv="' + L.lv + '"' : '') + '><div class="tk__tx"><b class="en" lang="en">' + esc(it[0]) + (L ? ' <i class="phr__lv' + (L.est ? ' phr__lv--est' : '') + '" title="' + (L.est ? 'Mức ước lượng, chờ giáo viên duyệt' : 'Mức theo Phụ lục Common Classroom English') + '">' + L.lv + (L.est ? '*' : '') + '</i>' : '') + '</b><span class="tk__vi">' + esc(it[1]) + '</span></div>' +
        '<button type="button" class="tk__b" data-say="' + esc(it[0]) + '" aria-label="Nghe câu này">' + SPK + '</button>' +
        '<button type="button" class="tk__b tk__ok" data-ok aria-pressed="' + known(tab, gid, i) + '" aria-label="Đã thuộc">✓</button></li>'; }).join('') + '</ul>' +
      '<div class="tk__bar"><a class="btn" href="' + base + '/the">🃏 Thẻ học</a><a class="btn btn--primary" href="' + base + '/quiz">🎯 Quiz</a></div>');
    const ul = $('.tk__l');
    ul.onclick = (e) => {
      const ok = e.target.closest('[data-ok]'); const li = e.target.closest('.tk__i'); if (!li) return;
      if (ok) {
        const i = Number(li.dataset.i), on = !known(tab, gid, i); mark(tab, gid, i, on);
        li.classList.toggle('is-k', on); ok.setAttribute('aria-pressed', on); $('[data-tk-n]').textContent = countKnown(tab, g) + '/' + g.items.length + ' câu đã thuộc';
        return;
      }
      const v = e.target.closest('.tk__vi'); if (v) v.classList.toggle('is-show');
    };
    $('[data-tk-hide]').onchange = (e) => ul.classList.toggle('is-hide', e.target.checked);
    document.querySelectorAll('[data-tk-lv]').forEach((b) => { b.onclick = () => {
      tkLevel = b.getAttribute('data-tk-lv'); ul.setAttribute('data-want', tkLevel);
      document.querySelectorAll('[data-tk-lv]').forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', String(on)); });
    }; });
  }

  function cards(tab, gid) {
    const T = tabs(), g = T[tab].g.find((x) => x.id === gid); if (!g) return;
    let q = g.items.map((it, i) => ({ en: it[0], vi: it[1], i: i })).filter((c) => !known(tab, gid, c.i));
    const all = q.length === 0; if (all) q = g.items.map((it, i) => ({ en: it[0], vi: it[1], i: i }));
    q = shuffle(q); const n = q.length; let pos = 0, fl = false;
    const draw = () => {
      if (pos >= n) { shell('<header class="tk__h"><a class="tk__back" href="#/giao-tiep/' + tab + '/' + gid + '" aria-label="Quay lại">‹</a><h1 class="tk__t">Xong rồi!</h1></header><section class="tk__res"><p class="tk__big">🎉</p><p>Bạn đã xem hết ' + n + ' thẻ.</p><p><a class="btn btn--primary" href="#/giao-tiep/' + tab + '/' + gid + '/quiz">🎯 Làm quiz</a> <a class="btn" href="#/giao-tiep/' + tab + '/' + gid + '">Về danh sách</a></p></section>'); if (window.Fx && window.Fx.confetti) window.Fx.confetti(); return; }
      const c = q[pos];
      shell('<header class="tk__h"><a class="tk__back" href="#/giao-tiep/' + tab + '/' + gid + '" aria-label="Quay lại">‹</a><h1 class="tk__t">Thẻ học</h1><p class="tk__s">' + (pos + 1) + '/' + n + (all ? ' · ôn lại' : '') + '</p>' + ring(pos, n) + '</header>' +
        '<button type="button" class="tk__card' + (fl ? ' is-flip' : '') + '" data-flip aria-label="Bấm để lật thẻ">' +
        (fl ? '<b class="en tk__en" lang="en">' + esc(c.en) + '</b><span class="tk__vi2">' + esc(c.vi) + '</span>' : '<span class="tk__hint">Nói tiếng Anh thế nào?</span><b class="tk__vq">' + esc(c.vi) + '</b><span class="tk__tap">Bấm để lật thẻ</span>') + '</button>' +
        (fl ? '<div class="tk__act"><button type="button" class="tk__b tk__b--lg" data-say="' + esc(c.en) + '" aria-label="Nghe">' + SPK + '</button><button type="button" class="btn" data-no>Chưa thuộc</button><button type="button" class="btn btn--primary" data-yes>Đã thuộc</button></div>' : ''));
      $('[data-flip]').onclick = () => { fl = true; draw(); const s = $('[data-say]'); if (s) s.click(); };
      const y = $('[data-yes]'), no = $('[data-no]');
      if (y) y.onclick = () => { mark(tab, gid, c.i, true); pos++; fl = false; draw(); };
      if (no) no.onclick = () => { mark(tab, gid, c.i, false); pos++; fl = false; draw(); };
    };
    draw();
  }

  function quiz(tab, gid) {
    const T = tabs(); let pool;
    if (gid === 'tat-ca') pool = T[tab].g.reduce((a, g) => a.concat(g.items.map((it, i) => ({ en: it[0], vi: it[1], g: g.id, i: i }))), []);
    else { const g = T[tab].g.find((x) => x.id === gid); if (!g) return; pool = g.items.map((it, i) => ({ en: it[0], vi: it[1], g: g.id, i: i })); }
    const everything = T[tab].g.reduce((a, g) => a.concat(g.items.map((it) => ({ en: it[0], vi: it[1] }))), []);
    const N = Math.min(8, pool.length);
    const qs = shuffle(pool).slice(0, N).map((it, k) => {
      const listen = k % 2 === 1;
      const key = listen ? 'vi' : 'en';
      const wrong = shuffle(everything.filter((x) => x[key] !== it[key])).slice(0, 3).map((x) => x[key]);
      return { it: it, listen: listen, ans: it[key], opts: shuffle([it[key]].concat(wrong)) };
    });
    let pos = 0, score = 0, streak = 0;
    const back = '#/giao-tiep/' + tab + (gid === 'tat-ca' ? '' : '/' + gid);
    const step = () => {
      if (pos >= qs.length) { finish(); return; }
      const q = qs[pos];
      shell('<header class="tk__h"><a class="tk__back" href="' + back + '" aria-label="Thoát">×</a><h1 class="tk__t">Quiz</h1><p class="tk__s">' + (pos + 1) + '/' + qs.length + (streak >= 2 ? ' · 🔥 ' + streak : '') + '</p>' + ring(pos, qs.length) + '</header>' +
        '<section class="tk__q">' + (q.listen ? '<p class="tk__hint">Nghe và chọn nghĩa đúng</p><button type="button" class="tk__b tk__b--lg" data-say="' + esc(q.it.en) + '" aria-label="Nghe câu">' + SPK + '</button>' : '<p class="tk__hint">Chọn câu tiếng Anh đúng</p><b class="tk__vq">' + esc(q.it.vi) + '</b>') +
        '<div class="tk__o">' + q.opts.map((o, j) => '<button type="button" class="btn tk__op' + (q.listen ? '' : ' en') + '" data-o="' + j + '"' + (q.listen ? '' : ' lang="en"') + '>' + esc(o) + '</button>').join('') + '</div></section>');
      if (q.listen) { const s = $('[data-say]'); if (s) window.setTimeout(() => s.click(), 250); }
      $$('.tk__op').forEach((b) => {
        b.onclick = () => {
          const ok = q.opts[Number(b.dataset.o)] === q.ans;
          $$('.tk__op').forEach((x) => { x.disabled = true; if (q.opts[Number(x.dataset.o)] === q.ans) x.classList.add('is-ok'); });
          if (ok) { score++; streak++; mark(tab, q.it.g, q.it.i, true); } else { streak = 0; b.classList.add('is-bad'); }
          if (!q.listen) { const s = document.createElement('button'); s.setAttribute('data-say', q.it.en); s.hidden = true; document.body.appendChild(s); s.click(); s.remove(); }
          window.setTimeout(() => { pos++; step(); }, ok ? 700 : 1500);
        };
      });
    };
    function finish() {
      let bonus = '';
      if (score === qs.length && qs.length >= 8 && window.Coins && window.Coins.unlockHidden) window.setTimeout(() => window.Coins.unlockHidden('smooth'), 600);
      if (score === qs.length && qs.length >= 5) {
        const o = load(), today = new Date().toISOString().slice(0, 10);
        if (o.d !== today && window.Coins && window.Coins.addBonus) { o.d = today; save(o); window.Coins.addBonus(5); bonus = '<p class="tk__bonus">+5 xu 🪙</p>'; }
        if (window.Fx && window.Fx.confetti) window.Fx.confetti();
      }
      shell('<header class="tk__h"><a class="tk__back" href="' + back + '" aria-label="Quay lại">‹</a><h1 class="tk__t">Kết quả</h1></header><section class="tk__res"><p class="tk__big">' + (score === qs.length ? '🏆' : score >= qs.length * 0.6 ? '👍' : '💪') + '</p><p class="tk__score">' + score + '/' + qs.length + '</p>' + bonus +
        '<p><button type="button" class="btn btn--primary" data-again>Làm lại</button> <a class="btn" href="' + back + '">Xong</a></p></section>');
      $('[data-again]').onclick = () => quiz(tab, gid);
    }
    step();
  }

  function render(parts, helpers) {
    H = helpers;
    const tab = parts[1] === 'thay' ? 'thay' : 'em';
    if (!parts[1]) { home('em'); return; }
    if (!parts[2]) { home(tab); return; }
    if (parts[3] === 'the') { cards(tab, parts[2]); return; }
    if (parts[3] === 'quiz') { quiz(tab, parts[2]); return; }
    group(tab, parts[2]);
  }
  window.Talk = { render: render };
})();

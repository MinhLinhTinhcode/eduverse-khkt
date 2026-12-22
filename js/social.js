/* ==========================================================================
   CUỘC THI THỜI GIAN THỰC VÀ DIỄN ĐÀN
   --------------------------------------------------------------------------
   - Cuộc thi: giáo viên/quản trị viên tạo (gõ câu hỏi hoặc lấy ngẫu nhiên từ ngân hàng
     câu hỏi của sách). Đồng hồ do MÁY CHỦ giữ: tới giờ là tự chạy từng câu, máy học sinh
     hỏi lại máy chủ mỗi ~2 giây để lấy câu hiện tại và bảng điểm. Đáp án đúng chỉ được
     gửi sau khi hết giờ câu đó. Điểm: đúng được 100 + tối đa 50 điểm thưởng tốc độ.
   - Diễn đàn: bài viết và bình luận; mỗi người thích mỗi bình luận đúng một lần
     (máy chủ chặn bằng khoá chính, không tự thích bình luận của mình). Có bảng xếp
     hạng theo lượt thích. Chỉ hiện biệt danh, không hiện họ tên.
   Chỉ dùng được khi đã bật ☁ và đăng nhập tài khoản.
   ========================================================================== */
(function () {
  'use strict';
  let H = null, stopFns = [];
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const multi = (s) => esc(s).replace(/\n/g, '<br>');
  const me = () => (window.Auth && window.Auth.user && window.Auth.user()) || null;
  const isTeacher = () => { const u = me(); return !!(u && (u.role === 'teacher' || u.admin)); };
  const call = (m, p, b) => window.Cloud.call(m, p, b);
  const hueOf = (h) => (window.Coins && window.Coins.hueCss[h]) || '#1f46d0';
  const av = (u, cls) => '<span' + (/^#\d{1,9}$/.test(u.username || '') ? ' data-user="' + u.username + '"' : '') + ' class="soc__av ' + (cls || '') + (/^[a-z]{2,12}$/.test(u.frame || '') ? ' fr-' + u.frame : '') + '" style="background:' + hueOf(u.hue) + '" aria-hidden="true">' + esc(u.avatar || String(u.nick || '?').trim().charAt(0).toUpperCase()) + '</span>';
  const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const ago = (t) => { const s = Math.max(0, (Date.now() - t) / 1000); if (s < 60) return 'vừa xong'; if (s < 3600) return Math.floor(s / 60) + ' phút trước'; if (s < 86400) return Math.floor(s / 3600) + ' giờ trước'; return Math.floor(s / 86400) + ' ngày trước'; };
  const clock = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + d.getDate() + '/' + (d.getMonth() + 1); };
  const stopAll = () => { stopFns.forEach((f) => { try { f(); } catch (e) { /* bỏ qua */ } }); stopFns = []; };
  const every = (fn, ms) => { const id = window.setInterval(() => { if (!document.hidden) fn(); }, ms); stopFns.push(() => window.clearInterval(id)); return id; };

  function shell(title, en, inner, tabs) {
    H.app.innerHTML = H.nav(null) + '<main id="main" class="shop soc"><header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Trang chủ</a><span aria-hidden="true">›</span><span aria-current="page">' + esc(title) + '</span></nav>' +
      '<h1 class="lessons__title"><span class="vi">' + esc(title) + '</span><span class="en" lang="en">' + esc(en) + '</span></h1>' +
      '<p class="soc__tabs"><a href="#/hoc-lieu" class="' + (tabs === 'm' ? 'is-on' : '') + '">📚 Học liệu</a><a href="#/cuoc-thi" class="' + (tabs === 'c' ? 'is-on' : '') + '">🏁 Cuộc thi</a><a href="#/dien-dan" class="' + (tabs === 'f' ? 'is-on' : '') + '">💬 Diễn đàn</a><a href="#/nhom">👥 Nhóm</a></p></header>' + inner + '</main>';
    window.scrollTo(0, 0);
  }
  const VCARD = '<a class="soc__vocab" href="#/tu-vung-toan"><b>📐</b><span><b>Từ vựng Toán song ngữ</b><small>Hơn 1.100 thuật ngữ Việt – Anh, lớp 6–9, có nghe phát âm và kiểm tra nhanh</small></span></a>' + '<a class="soc__vocab" href="#/giao-tiep"><b>🗣️</b><span><b>Giao tiếp trong lớp</b><small>Câu tiếng Anh em và thầy cô hay dùng, có loa, thẻ học và quiz</small></span></a>' + '<a class="soc__vocab" href="#/so-tu"><b>⭐</b><span><b>Sổ từ vựng của tôi</b><small>Từ đã lưu, từ hay sai, thêm từ riêng và ôn nhanh bằng thẻ lật</small></span></a>';
  function gate(title, en, tabs) {
    const vc = tabs === 'm' ? VCARD : '';
    if (!me()) { shell(title, en, vc + '<p class="shp__note">Hãy đăng nhập tài khoản để dùng tính năng này.</p>', tabs); return false; }
    if (!window.Cloud || !window.Cloud.enabled()) { shell(title, en, vc + '<p class="shp__note">Tính năng này cần đám mây. Bấm nút ☁ ở góc trái dưới và đăng nhập đám mây bằng tài khoản của bạn.</p>', tabs); return false; }
    return true;
  }
  const alive = (prefix) => (window.location.hash || '').indexOf(prefix) === 0;

  /* ======================================================================
     CUỘC THI
     ====================================================================== */
  const bankItems = () => {
    const D = window.TEXTBOOK, F = window.TextbookFmt, out = [];
    if (!D || !F) return out;
    Object.keys(D.lessons || {}).forEach((k) => {
      const c = D.lessons[k]; if (!c || !c.pages) return;
      const subj = (/^[a-z]+/.exec(k) || ['khac'])[0];
      c.pages.forEach((p) => (p.blocks || []).forEach((b) => { if (b.t === 'quiz') (b.items || []).forEach((q) => {
        if (!q.options || q.options.length < 2 || q.options.length > 4 || typeof q.answer !== 'number') return;
        out.push({ subj: subj, q: F.plain(q.vi), o: q.options.map((o) => F.plain(o.vi)), a: q.answer });
      }); }));
    });
    return out;
  };
  const SUBJ = { tin: 'Tin học', toan: 'Toán', khtn: 'KHTN', khac: 'Khác' };
  const line = (q) => [q.q].concat(q.o).concat(['ABCD'[q.a]]).map((x) => String(x).replace(/\|/g, '/').replace(/\s+/g, ' ').trim()).join(' | ');
  function parseQs(text) {
    const qs = [];
    String(text || '').split('\n').forEach((ln) => {
      const p = ln.split('|').map((x) => x.trim()); if (p.length < 4) return;
      const ans = p.pop().toUpperCase(), a = 'ABCD'.indexOf(ans) >= 0 ? 'ABCD'.indexOf(ans) : (Number(ans) - 1);
      const q = p.shift(); if (!q || p.length < 2 || p.length > 4 || !(a >= 0 && a < p.length)) return;
      qs.push({ q: q, o: p, a: a });
    });
    return qs;
  }

  function contestList() {
    if (!gate('Cuộc thi', 'Live contest', 'c')) return;
    shell('Cuộc thi', 'Live contest', '<p class="shp__note">Đang tải…</p>', 'c');
    Promise.all([call('GET', '/contests'), isTeacher() ? call('GET', '/groups') : Promise.resolve(null)]).then((both) => {
      const r = both[0], mineG = ((both[1] && both[1].groups) || []).filter((g) => g.mine === 'owner');
      let preG = ''; try { preG = window.sessionStorage.getItem('eduverse_ct_group') || ''; window.sessionStorage.removeItem('eduverse_ct_group'); } catch (e) { /* bỏ qua */ }
      if (!r.ok) { shell('Cuộc thi', 'Live contest', '<p class="shp__note">' + esc(r.error || 'Không tải được.') + '</p>', 'c'); return; }
      const off = r.now - Date.now();
      const chip = (c) => { const n = Date.now() + off, end = c.start_at + c.nq * c.qsec * 1000; return n < c.start_at ? '<span class="soc__chip is-soon">Sắp diễn ra · ' + clock(c.start_at) + '</span>' : n < end ? '<span class="soc__chip is-live">● Đang diễn ra</span>' : '<span class="soc__chip">Đã kết thúc</span>'; };
      const rows = (r.contests || []).map((c) => '<li class="soc__ci"><div><b>' + esc(c.title) + '</b>' + (c.kind === 'group' ? ' <i class="soc__gv">' + esc(c.gname || 'Nhóm') + '</i>' : '') + '<small>' + c.nq + ' câu · ' + c.qsec + ' giây/câu · ' + c.players + ' người chơi</small></div>' + chip(c) + '<a class="btn btn--sm btn--primary" href="#/cuoc-thi/' + c.id + '">Vào phòng</a></li>').join('');
      const subjOpts = Object.keys(bankItems().reduce((m, q) => { m[q.subj] = 1; return m; }, {})).map((k) => '<option value="' + k + '">' + esc(SUBJ[k] || k) + '</option>').join('');
      const create = isTeacher() ? '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Tạo cuộc thi</span></h2><form class="soc__new" data-soc-new autocomplete="off">' +
        '<label>Tên cuộc thi<input name="title" maxlength="80" required></label>' +
        '<label>Dành cho<select name="group"><option value="">Mọi người trên EduVerse</option>' + mineG.map((g) => '<option value="' + g.id + '"' + (String(g.id) === preG ? ' selected' : '') + '>Chỉ nhóm: ' + esc(g.name) + '</option>').join('') + '</select></label>' +
        '<div class="soc__row"><label>Giây mỗi câu<select name="qsec"><option>15</option><option>20</option><option selected>30</option><option>45</option><option>60</option></select></label><label>Bắt đầu sau (phút)<input name="in_min" type="number" min="1" max="1440" value="2"></label></div>' +
        '<div class="soc__row soc__bank"><label>Lấy từ ngân hàng câu hỏi<select name="subj"><option value="">Tất cả môn</option>' + subjOpts + '</select></label><label>Số câu<input name="n" type="number" min="3" max="40" value="10"></label><button type="button" class="btn btn--ghost" data-soc-bank>🎲 Lấy ngẫu nhiên</button></div>' +
        '<label>Câu hỏi (mỗi dòng một câu: <code>Câu hỏi | A | B | C | D | đáp án đúng (A-D)</code>)<textarea name="qs" rows="8" placeholder="Thủ đô của Việt Nam là? | Hà Nội | Huế | Đà Nẵng | Cần Thơ | A"></textarea></label>' +
        '<p class="adm__msg" data-soc-msg role="status"></p><button type="submit" class="btn btn--primary">Tạo cuộc thi</button></form></section>' : '';
      shell('Cuộc thi', 'Live contest', create + '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Các cuộc thi</span></h2><ul class="soc__cl">' + (rows || '<li class="shp__note">Chưa có cuộc thi nào.</li>') + '</ul></section>', 'c');
      const f = $('[data-soc-new]'); if (!f) return;
      const say = (t, bad) => { const m = $('[data-soc-msg]'); m.textContent = t; m.className = 'adm__msg' + (bad ? ' is-bad' : ''); };
      $('[data-soc-bank]').onclick = () => {
        const subj = f.elements.subj.value, n = Math.max(3, Math.min(40, Number(f.elements.n.value) || 10));
        const pool = bankItems().filter((q) => !subj || q.subj === subj);
        if (pool.length < 3) { say('Ngân hàng chưa có đủ câu hỏi.', true); return; }
        for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
        f.elements.qs.value = pool.slice(0, n).map(line).join('\n'); say('Đã lấy ' + Math.min(n, pool.length) + ' câu ngẫu nhiên. Bạn có thể sửa trước khi tạo.');
      };
      f.onsubmit = (e) => {
        e.preventDefault(); const qs = parseQs(f.elements.qs.value);
        if (qs.length < 3) { say('Cần ít nhất 3 câu đúng định dạng (đang đọc được ' + qs.length + ' câu).', true); return; }
        call('POST', '/contests', { title: f.elements.title.value, qsec: Number(f.elements.qsec.value), in_min: Number(f.elements.in_min.value), questions: qs, group_id: Number(f.elements.group.value) || undefined }).then((x) => {
          if (!x.ok) { say(x.error || 'Không tạo được.', true); return; }
          window.location.hash = '#/cuoc-thi/' + x.id;
        });
      };
    });
  }

  function contestRoom(id) {
    if (!gate('Phòng thi', 'Contest room', 'c')) return;
    if (window.Guard) window.Guard.exam(document.body, { kind: 'cuộc thi', ref: 'phòng ' + id, done: () => !!document.querySelector('.soc__end'), leaveText: ' Hãy giữ nguyên màn hình trong lúc thi.', alive: () => (window.location.hash || '').indexOf('#/cuoc-thi/') === 0 });
    let st = null, off = 0, chosen = {}, sig = '', joinedSent = false, finished = false, busy = false;
    const key = () => id + ':' + (st ? st.phase + ':' + st.qi + ':' + (chosen[st.qi] != null ? 1 : 0) : '');
    const board = (list) => '<ol class="soc__bd">' + list.map((x, i) => '<li class="' + (x.me ? 'is-me' : '') + '"><span class="soc__rk">' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</span>' + av(x, 'soc__av--s') + '<b>' + esc(x.nick) + '</b><span class="soc__sc">' + x.score + '</span></li>').join('') + '</ol>';
    function paintBoard() {
      const b = $('[data-room-board]'); if (!b || !st) return;
      b.innerHTML = '<h3>Bảng điểm trực tiếp <small>' + st.players + ' người chơi</small></h3>' + (st.board.length ? board(st.board) : '<p class="shp__note">Chưa có ai vào phòng.</p>') +
        (st.me.rank && st.me.rank > 15 ? '<p class="soc__me">Hạng của bạn: <b>' + st.me.rank + '</b> · ' + st.me.score + ' điểm</p>' : '');
    }
    function paintTimer() {
      if (!st || st.phase === 'ended') return;
      const now = Date.now() + off, t = $('[data-room-timer]'), bar = $('[data-room-bar]');
      if (st.phase === 'lobby') { if (t) t.textContent = mmss(st.start_at - now); }
      else { const left = st.q_end - now; if (t) t.textContent = mmss(left); if (bar) bar.style.width = Math.max(0, Math.min(100, left / (st.qsec * 1000) * 100)) + '%'; if (left <= 0 && !busy) { busy = true; window.setTimeout(() => { busy = false; poll(); }, 350); } }
    }
    function paint() {
      const body = $('[data-room]'); if (!body || !st) return;
      let h = '';
      if (st.phase === 'lobby') {
        h = '<div class="soc__card soc__lobby"><p class="soc__big">Bắt đầu sau <b data-room-timer>' + mmss(st.start_at - (Date.now() + off)) + '</b></p><p>' + st.nq + ' câu · ' + st.qsec + ' giây mỗi câu · bắt đầu lúc ' + clock(st.start_at) + '</p><p class="shp__note">Giữ trang này mở. Khi tới giờ, câu hỏi sẽ tự hiện cho mọi người cùng lúc. Trả lời đúng và nhanh được nhiều điểm hơn.</p></div>';
      } else if (st.phase === 'live') {
        const my = chosen[st.qi] != null ? chosen[st.qi] : ((st.me.answers.find((a) => a.qi === st.qi) || {}).choice);
        const rv = st.reveal ? '<p class="soc__rv ' + (st.reveal.ok ? 'is-ok' : 'is-bad') + '">Câu trước: ' + (st.reveal.choice == null ? 'bạn chưa trả lời' : st.reveal.ok ? 'ĐÚNG +' + st.reveal.pts + ' điểm' : 'sai') + ' · đáp án đúng: <b>' + 'ABCD'[st.reveal.a] + '. ' + esc(st.reveal.o[st.reveal.a]) + '</b></p>' : '';
        h = rv + '<div class="soc__card"><div class="soc__qh"><span>Câu ' + (st.qi + 1) + '/' + st.nq + '</span><b class="soc__t" data-room-timer></b></div><div class="soc__tb"><i data-room-bar></i></div><p class="soc__q">' + esc(st.q.q) + '</p><div class="soc__opts">' +
          st.q.o.map((o, i) => '<button type="button" class="soc__o soc__o--' + i + (my === i ? ' is-pick' : '') + '" data-room-pick="' + i + '"' + (my != null ? ' disabled' : '') + '><b>' + 'ABCD'[i] + '</b><span>' + esc(o) + '</span></button>').join('') + '</div>' +
          (my != null ? '<p class="soc__wait">Đã chọn ' + 'ABCD'[my] + '. Chờ hết giờ để xem đáp án…</p>' : '') + '</div>';
      } else {
        const top = st.board.slice(0, 3), podium = top.map((x, i) => '<div class="soc__pd soc__pd--' + i + '">' + av(x, 'soc__av--l') + '<b>' + esc(x.nick) + '</b><span>' + x.score + ' điểm</span><i>' + ['🥇', '🥈', '🥉'][i] + '</i></div>').join('');
        h = '<div class="soc__card soc__end"><h2>' + (st.kind === 'pvp' ? { win: '🏆 Bạn thắng!', lose: 'Bạn thua rồi, đấu lại nhé!', tie: '🤝 Hoà nhau!' }[st.result || 'tie'] : 'Cuộc thi đã kết thúc') + '</h2><div class="soc__pod">' + podium + '</div><p class="soc__big">Bạn: hạng <b>' + (st.me.rank || '—') + '</b> · <b>' + st.me.score + '</b> điểm · đúng <b>' + st.me.correct + '/' + st.nq + '</b></p></div>' +
          '<details class="soc__rev"><summary>Xem lại đáp án</summary><ol>' + (st.review || []).map((q) => '<li><p><b>' + esc(q.q) + '</b></p><ul>' + q.o.map((o, i) => '<li class="' + (i === q.a ? 'is-ok' : (i === q.choice ? 'is-bad' : '')) + '">' + 'ABCD'[i] + '. ' + esc(o) + (i === q.a ? ' ✔' : '') + (i === q.choice && i !== q.a ? ' ✘ (bạn chọn)' : '') + '</li>').join('') + '</ul></li>').join('') + '</ol></details>';
      }
      body.innerHTML = h; paintTimer();
    }
    function frame() {
      shell(st.kind === 'pvp' ? '⚔️ Thách đấu' + (st.opp ? ' · ' + st.opp.nick : '') : st.title, 'Contest room', '<div class="soc__room"><div data-room></div><aside class="soc__side" data-room-board></aside></div><p><a class="btn btn--ghost btn--sm" href="' + (st.kind === 'pvp' ? '#/nhan-tin' : '#/cuoc-thi') + '">' + (st.kind === 'pvp' ? '← Nhắn tin' : '← Danh sách cuộc thi') + '</a>' + (st.manage ? ' <button type="button" class="btn btn--sm adm__del" data-room-del>Xoá cuộc thi</button>' : '') + '</p>', 'c');
    }
    function finish() {
      if (finished || st.phase !== 'ended') return; finished = true;
      try {
        const k = 'sgk.contest.' + id;
        if (!window.localStorage.getItem(k) && st.me.answers.length) { window.localStorage.setItem(k, '1'); const xp = 10 + 5 * st.me.correct; if (window.Practice && window.Practice.award) window.Practice.award(xp); if (window.Fx) { if ((st.me.rank && st.me.rank <= 3) || st.result === 'win') window.Fx.confetti(120, 50, 40); window.Fx.xp(xp); } }
      } catch (e) { /* bỏ qua */ }
      window.setTimeout(() => CB.check(), 900);
    }
    function poll() {
      if (!alive('#/cuoc-thi/')) { stopAll(); return; }
      call('GET', '/contest?id=' + id).then((r) => {
        if (!alive('#/cuoc-thi/')) return;
        if (!r.ok) { shell('Phòng thi', 'Contest room', '<p class="shp__note">' + esc(r.error || 'Không tải được.') + '</p>', 'c'); stopAll(); return; }
        const first = !st; st = r; off = r.now - Date.now();
        if (first) frame();
        if (!r.joined && r.phase !== 'ended' && !joinedSent) { joinedSent = true; call('POST', '/contest/join', { id: Number(id) }); }
        const s = key(); if (s !== sig || first) { sig = s; paint(); }
        paintBoard(); finish();
      });
    }
    H.app.innerHTML = H.nav(null) + '<main id="main" class="shop soc"><p class="shp__note">Đang vào phòng…</p></main>';
    if (!window.__socBound) {
      window.__socBound = true;
      document.addEventListener('click', (e) => {
        const p = e.target.closest && e.target.closest('[data-room-pick]'); if (p && window.__socPick) { window.__socPick(Number(p.dataset.roomPick)); return; }
        const d = e.target.closest && e.target.closest('[data-room-del]'); if (d && window.__socDel) window.__socDel();
      });
    }
    window.__socPick = (i) => {
      if (!st || st.phase !== 'live' || chosen[st.qi] != null) return;
      const qi = st.qi; chosen[qi] = i; sig = ''; paint();
      call('POST', '/contest/answer', { id: Number(id), qi: qi, choice: i }).then((r) => { if (!r.ok) { chosen[qi] = null; H.toast(r.error || 'Không gửi được đáp án.'); poll(); } });
    };
    window.__socDel = () => { if (!window.confirm('Xoá cuộc thi này cùng toàn bộ điểm?')) return; call('POST', '/contest/delete', { id: Number(id) }).then((r) => { if (r.ok) window.location.hash = '#/cuoc-thi'; else H.toast(r.error || 'Không xoá được.'); }); };
    stopAll(); poll(); every(poll, 2000); every(paintTimer, 250);
  }

  /* ======================================================================
     DIỄN ĐÀN
     ====================================================================== */
  function forumList() {
    if (!gate('Diễn đàn', 'Forum', 'f')) return;
    shell('Diễn đàn', 'Forum', '<p class="shp__note">Đang tải…</p>', 'f');
    Promise.all([call('GET', '/forum/posts'), call('GET', '/forum/ranking')]).then((x) => {
      const r = x[0], k = x[1];
      if (!r.ok) { shell('Diễn đàn', 'Forum', '<p class="shp__note">' + esc(r.error || 'Không tải được.') + '</p>', 'f'); return; }
      const rows = (r.posts || []).map((p) => '<li class="soc__pi">' + av(p) + '<div><a href="#/dien-dan/' + p.id + '"><b>' + esc(p.title) + '</b></a><small>' + esc(p.nick) + ' · ' + ago(p.created_at) + '</small></div><span class="soc__st">💬 ' + p.ccount + ' · ❤ ' + p.likes + '</span></li>').join('');
      const rk = k.ok ? '<aside class="adm__box soc__rank"><h2 class="hm-sub"><span class="vi">Xếp hạng lượt thích</span></h2>' + ((k.users || []).length ? '<ol class="soc__bd">' + k.users.map((u, i) => '<li><span class="soc__rk">' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</span>' + av(u, 'soc__av--s') + '<b>' + esc(u.nick) + '</b><span class="soc__sc">❤ ' + u.likes + '</span></li>').join('') + '</ol>' : '<p class="shp__note">Chưa có lượt thích nào. Hãy bình luận hay để được thích!</p>') +
        ((k.comments || []).length ? '<h3>Bình luận được thích nhất</h3><ul class="soc__top">' + k.comments.slice(0, 5).map((c) => '<li><a href="#/dien-dan/' + c.post_id + '">“' + esc(c.body.length > 70 ? c.body.slice(0, 70) + '…' : c.body) + '”</a><small>' + esc(c.nick) + ' · ❤ ' + c.likes + '</small></li>').join('') + '</ul>' : '') + '</aside>' : '';
      shell('Diễn đàn', 'Forum', '<div class="soc__forum"><div><section class="adm__box"><h2 class="hm-sub"><span class="vi">Đăng bài mới</span></h2><form class="soc__new" data-forum-new autocomplete="off"><label>Tiêu đề<input name="title" maxlength="100" required></label><label>Nội dung<textarea name="body" rows="4" maxlength="2000" required></textarea></label><p class="adm__msg" data-forum-msg role="status"></p><button type="submit" class="btn btn--primary">Đăng bài</button></form></section>' +
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Bài mới nhất</span></h2><ul class="soc__pl">' + (rows || '<li class="shp__note">Chưa có bài nào. Hãy là người đầu tiên!</li>') + '</ul></section></div>' + rk + '</div>', 'f');
      const f = $('[data-forum-new]');
      f.onsubmit = (e) => {
        e.preventDefault(); const m = $('[data-forum-msg]');
        call('POST', '/forum/post', { title: f.elements.title.value, body: f.elements.body.value }).then((z) => { if (!z.ok) { m.textContent = z.error || 'Không đăng được.'; m.className = 'adm__msg is-bad'; return; } window.location.hash = '#/dien-dan/' + z.id; });
      };
    });
  }

  function forumPost(id) {
    if (!gate('Diễn đàn', 'Forum', 'f')) return;
    shell('Diễn đàn', 'Forum', '<p class="shp__note">Đang tải…</p>', 'f');
    let data = null;
    const draw = () => {
      const d = data, p = d.post;
      const cm = d.comments.map((c) => '<li class="soc__cm" data-cm="' + c.id + '">' + av(c) + '<div class="soc__cb"><p class="soc__ch"><b>' + esc(c.nick) + '</b>' + (c.teacher ? '<i class="soc__gv">GV</i>' : '') + '<small>' + ago(c.created_at) + '</small></p><p>' + multi(c.body) + '</p>' +
        '<p class="soc__ca"><button type="button" class="soc__like' + (c.liked ? ' is-on' : '') + '" data-like="' + c.id + '"' + (c.liked || c.mine ? ' disabled' : '') + ' title="' + (c.mine ? 'Bạn không thể thích bình luận của mình' : c.liked ? 'Bạn đã thích bình luận này' : 'Thích bình luận này (mỗi người chỉ thích một lần)') + '">❤ <span data-lk>' + c.likes + '</span></button>' +
        ((c.mine || d.mod) ? '<button type="button" class="soc__x" data-del-c="' + c.id + '">Xoá</button>' : '') + '</p></div></li>').join('');
      const body = '<p><a class="btn btn--ghost btn--sm" href="#/dien-dan">← Diễn đàn</a></p><article class="adm__box soc__post"><div class="soc__ph">' + av(p, 'soc__av--l') + '<div><h2>' + esc(p.title) + '</h2><small>' + esc(p.nick) + (p.teacher ? ' <i class="soc__gv">GV</i>' : '') + ' · ' + ago(p.created_at) + '</small></div></div><p>' + multi(p.body) + '</p>' + ((p.mine || d.mod) ? '<p><button type="button" class="soc__x" data-del-p>Xoá bài</button></p>' : '') + '</article>' +
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Bình luận (' + d.comments.length + ')</span></h2><ul class="soc__cl2">' + (cm || '<li class="shp__note">Chưa có bình luận.</li>') + '</ul>' +
        '<form class="soc__new" data-cm-new autocomplete="off"><label>Viết bình luận<textarea name="body" rows="3" maxlength="1000" required></textarea></label><p class="adm__msg" data-cm-msg role="status"></p><button type="submit" class="btn btn--primary">Gửi bình luận</button></form></section>';
      shell('Diễn đàn', 'Forum', body, 'f');
      const f = $('[data-cm-new]');
      f.onsubmit = (e) => { e.preventDefault(); call('POST', '/forum/comment', { post_id: Number(id), body: f.elements.body.value }).then((z) => { if (!z.ok) { const m = $('[data-cm-msg]'); m.textContent = z.error || 'Không gửi được.'; m.className = 'adm__msg is-bad'; return; } load(); }); };
      $('.soc').addEventListener('click', (e) => {
        const l = e.target.closest('[data-like]');
        if (l && !l.disabled) { l.disabled = true; call('POST', '/forum/like', { comment_id: Number(l.dataset.like) }).then((z) => { if (!z.ok) { H.toast(z.error || 'Không thích được.'); l.disabled = false; return; } l.classList.add('is-on'); l.querySelector('[data-lk]').textContent = z.likes; l.title = 'Bạn đã thích bình luận này'; }); return; }
        const dc = e.target.closest('[data-del-c]');
        if (dc) { if (window.confirm('Xoá bình luận này?')) call('POST', '/forum/delete', { kind: 'comment', id: Number(dc.dataset.delC) }).then((z) => { if (z.ok) load(); else H.toast(z.error || 'Không xoá được.'); }); return; }
        if (e.target.closest('[data-del-p]') && window.confirm('Xoá cả bài viết và mọi bình luận?')) call('POST', '/forum/delete', { kind: 'post', id: Number(id) }).then((z) => { if (z.ok) window.location.hash = '#/dien-dan'; else H.toast(z.error || 'Không xoá được.'); });
      });
    };
    function load() {
      call('GET', '/forum/post?id=' + id).then((r) => { if (!r.ok) { shell('Diễn đàn', 'Forum', '<p class="shp__note">' + esc(r.error || 'Không tải được.') + '</p><p><a href="#/dien-dan">← Diễn đàn</a></p>', 'f'); return; } data = r; draw(); });
    }
    load();
  }


  /* ======================================================================
     HỌC LIỆU (phân loại theo môn và lớp; giáo viên/quản trị viên đăng)
     ====================================================================== */
  const MSUBJ = { tin: ['Tin học', '💻'], toan: ['Toán', '📐'], khtn: ['KHTN', '🔬'], khac: ['Khác', '📎'] };
  /* Định dạng gọn: "## Tiêu đề", "- ý", **đậm**, dòng trống tách đoạn. Luôn thoát kí tự HTML trước. */
  function fmtBody(t) {
    const inl = (x) => esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const out = []; let list = false;
    String(t || '').split('\n').forEach((ln) => {
      const l = ln.trim();
      if (/^[-•] /.test(l)) { if (!list) { out.push('<ul>'); list = true; } out.push('<li>' + inl(l.slice(2)) + '</li>'); return; }
      if (list) { out.push('</ul>'); list = false; }
      if (/^##? /.test(l)) out.push('<h3>' + inl(l.replace(/^##? /, '')) + '</h3>'); else if (l) out.push('<p>' + inl(l) + '</p>');
    });
    if (list) out.push('</ul>');
    return out.join('');
  }
  function matForm(m) {
    m = m || {};
    const o = (v, l, cur) => '<option value="' + v + '"' + (String(cur) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>';
    return '<form class="soc__new" data-mat-form autocomplete="off"><label>Tiêu đề<input name="title" maxlength="120" value="' + esc(m.title || '') + '" required></label>' +
      '<div class="soc__row"><label>Môn<select name="subject">' + Object.keys(MSUBJ).map((k) => o(k, MSUBJ[k][0], m.subject || 'tin')).join('') + '</select></label>' +
      '<label>Lớp<select name="grade">' + o(0, 'Chung', m.grade || 0) + [6, 7, 8, 9].map((g) => o(g, 'Lớp ' + g, m.grade || 0)).join('') + '</select></label>' +
      '<label>Loại<select name="kind"><option value="text"' + (m.kind === 'link' ? '' : ' selected') + '>Bài viết</option><option value="link"' + (m.kind === 'link' ? ' selected' : '') + '>Liên kết (web, video, tài liệu)</option></select></label></div>' +
      '<label data-mat-url>Liên kết (https://…)<input name="url" maxlength="500" value="' + esc(m.url || '') + '" placeholder="https://"></label>' +
      '<label>Nội dung / mô tả <small>(dùng "## Tiêu đề", "- ý", **đậm**)</small><textarea name="body" rows="8" maxlength="8000">' + esc(m.body || '') + '</textarea></label>' +
      '<p class="adm__msg" data-mat-msg role="status"></p><button type="submit" class="btn btn--primary">' + (m.id ? 'Lưu thay đổi' : 'Đăng học liệu') + '</button></form>';
  }
  function bindMatForm(id, done) {
    const f = $('[data-mat-form]'); if (!f) return;
    const sync = () => { $('[data-mat-url]').style.display = f.elements.kind.value === 'link' ? '' : 'none'; }; f.elements.kind.onchange = sync; sync();
    f.onsubmit = (e) => {
      e.preventDefault(); const m = $('[data-mat-msg]');
      const b = { title: f.elements.title.value, subject: f.elements.subject.value, grade: Number(f.elements.grade.value), kind: f.elements.kind.value, url: f.elements.url.value, body: f.elements.body.value };
      if (id) b.id = Number(id);
      call('POST', id ? '/material/update' : '/materials', b).then((r) => { if (!r.ok) { m.textContent = r.error || 'Không lưu được.'; m.className = 'adm__msg is-bad'; return; } done(r.id || id); });
    };
  }
  function matList(q) {
    if (!gate('Học liệu', 'Study materials', 'm')) return;
    q = q || { subject: '', grade: '' };
    shell('Học liệu', 'Study materials', '<p class="shp__note">Đang tải…</p>', 'm');
    call('GET', '/materials?subject=' + encodeURIComponent(q.subject) + '&grade=' + encodeURIComponent(q.grade)).then((r) => {
      if (!r.ok) { shell('Học liệu', 'Study materials', '<p class="shp__note">' + esc(r.error || 'Không tải được.') + '</p>', 'm'); return; }
      const chip = (k, l) => '<button type="button" class="soc__f' + (q.subject === k ? ' is-on' : '') + '" data-mat-subj="' + k + '">' + l + '</button>';
      const by = {}; (r.items || []).forEach((x) => { (by[x.subject] = by[x.subject] || []).push(x); });
      const card = (x) => '<li class="soc__mi"><a href="#/hoc-lieu/' + x.id + '"><span class="soc__mk">' + (x.kind === 'link' ? '🔗' : '📄') + '</span><span class="soc__mt"><b>' + esc(x.title) + '</b><small>' + (x.grade ? 'Lớp ' + x.grade : 'Chung') + ' · ' + esc(x.nick) + ' · ' + ago(x.updated_at) + '</small></span></a></li>';
      const groups = Object.keys(MSUBJ).filter((k) => by[k]).map((k) => '<section class="adm__box"><h2 class="hm-sub"><span class="vi">' + MSUBJ[k][1] + ' ' + MSUBJ[k][0] + '</span><span class="en" lang="en">' + by[k].length + ' học liệu</span></h2><ul class="soc__ml">' + by[k].map(card).join('') + '</ul></section>').join('');
      const tools = r.can ? '<section class="adm__box"><div class="soc__tools"><details data-mat-new><summary class="btn btn--primary btn--sm">+ Đăng học liệu</summary>' + matForm() + '</details><a class="btn btn--ghost btn--sm" href="#/cuoc-thi">🏁 Tạo cuộc thi</a></div></section>' : '';
      shell('Học liệu', 'Study materials', VCARD + tools + '<div class="soc__filters">' + chip('', 'Tất cả') + Object.keys(MSUBJ).map((k) => chip(k, MSUBJ[k][1] + ' ' + MSUBJ[k][0])).join('') +
        '<select data-mat-grade aria-label="Lớp"><option value="">Mọi lớp</option>' + [6, 7, 8, 9].map((g) => '<option value="' + g + '"' + (String(q.grade) === String(g) ? ' selected' : '') + '>Lớp ' + g + '</option>').join('') + '</select></div>' +
        (groups || '<p class="shp__note">Chưa có học liệu nào' + (q.subject || q.grade ? ' trong mục này' : '') + '.' + (r.can ? ' Hãy đăng học liệu đầu tiên!' : ' Thầy cô sẽ đăng thêm.') + '</p>'), 'm');
      document.querySelectorAll('[data-mat-subj]').forEach((b) => { b.onclick = () => matList({ subject: b.dataset.matSubj, grade: q.grade }); });
      $('[data-mat-grade]').onchange = (e) => matList({ subject: q.subject, grade: e.target.value });
      bindMatForm(null, (id) => { window.location.hash = '#/hoc-lieu/' + id; });
    });
  }
  function matView(id) {
    if (!gate('Học liệu', 'Study materials', 'm')) return;
    shell('Học liệu', 'Study materials', '<p class="shp__note">Đang tải…</p>', 'm');
    call('GET', '/material?id=' + id).then((r) => {
      if (!r.ok) { shell('Học liệu', 'Study materials', '<p class="shp__note">' + esc(r.error || 'Không tải được.') + '</p><p><a href="#/hoc-lieu">← Học liệu</a></p>', 'm'); return; }
      const m = r.item, sj = MSUBJ[m.subject] || MSUBJ.khac;
      const link = m.kind === 'link' && m.url ? '<p><a class="btn btn--primary" href="' + esc(m.url) + '" target="_blank" rel="noopener noreferrer">Mở liên kết ↗</a> <small class="soc__host">' + esc((/^https?:\/\/([^\/]+)/i.exec(m.url) || [])[1] || '') + '</small></p><p class="shp__note">Liên kết dẫn tới trang bên ngoài EduVerse. Chỉ mở khi bạn tin tưởng trang đó.</p>' : '';
      shell('Học liệu', 'Study materials', '<p><a class="btn btn--ghost btn--sm" href="#/hoc-lieu">← Học liệu</a></p><article class="adm__box soc__mat"><p class="soc__badges"><span>' + sj[1] + ' ' + sj[0] + '</span><span>' + (m.grade ? 'Lớp ' + m.grade : 'Chung') + '</span></p><h2>' + esc(m.title) + '</h2><p><small>' + esc(m.nick) + ' · cập nhật ' + ago(m.updated_at) + '</small></p>' + link + '<div class="soc__body">' + fmtBody(m.body) + '</div>' +
        (m.can ? '<p class="soc__act"><button type="button" class="btn btn--ghost btn--sm" data-mat-edit>Sửa</button><button type="button" class="btn btn--sm adm__del" data-mat-del>Xoá</button></p><div data-mat-editor hidden>' + matForm(m) + '</div>' : '') + '</article>', 'm');
      if (!m.can) return;
      $('[data-mat-edit]').onclick = () => { $('[data-mat-editor]').hidden = false; };
      $('[data-mat-del]').onclick = () => { if (window.confirm('Xoá học liệu này?')) call('POST', '/material/delete', { id: Number(id) }).then((z) => { if (z.ok) window.location.hash = '#/hoc-lieu'; else H.toast(z.error || 'Không xoá được.'); }); };
      bindMatForm(id, () => matView(id));
    });
  }

  function render(parts, helpers) {
    H = helpers; stopAll();
    if (parts[0] === 'hoc-lieu') { if (parts[1]) matView(parts[1]); else matList(); }
    else if (parts[0] === 'cuoc-thi') { if (parts[1]) contestRoom(parts[1]); else contestList(); }
    else if (parts[1]) forumPost(parts[1]); else forumList();
  }
  /* ======================================================================
     HUY HIỆU CUỘC THI / THÁCH ĐẤU / NHÓM (máy chủ trao; ở đây chỉ hiển thị)
     ====================================================================== */
  const BADGE_LIST = [
    ['ct_join', '🎟️', 'Thí sinh', 'Hoàn thành 1 cuộc thi'], ['ct_5', '🔥', 'Chiến binh', 'Tham gia 5 cuộc thi'], ['ct_15', '⚔️', 'Dũng sĩ', 'Tham gia 15 cuộc thi'],
    ['ct_top3', '🥉', 'Top 3', 'Vào top 3 một cuộc thi (từ 3 người)'], ['ct_win', '🏆', 'Quán quân', 'Đứng nhất một cuộc thi'], ['ct_perfect', '💯', 'Điểm tuyệt đối', 'Đúng hết mọi câu trong một cuộc thi'],
    ['pvp_first', '🤺', 'Tay đấu mới', 'Hoàn thành 1 trận thách đấu'], ['pvp_w1', '🥊', 'Thắng trận đầu', 'Thắng 1 trận thách đấu'], ['pvp_w5', '🛡️', 'Đấu sĩ', 'Thắng 5 trận thách đấu'], ['pvp_w10', '👑', 'Huyền thoại PvP', 'Thắng 10 trận thách đấu'],
    ['grp_join', '👥', 'Thành viên nhóm', 'Vào một nhóm học'],
    ['grp_make', '🏗️', 'Người lập nhóm', 'Tự tạo một nhóm học tập'],
    ['grp_task', '📝', 'Chăm bài nhóm', 'Nộp một bài tập nhóm']
  ];
  const CB = {
    list: BADGE_LIST,
    html: (codes) => { const have = {}; (codes || []).forEach((c) => { have[c] = 1; }); return '<ul class="prf__bg cb__bg">' + BADGE_LIST.map((b) => have[b[0]] ? '<li class="prf__b is-on" title="' + esc(b[3]) + '"><span class="prf__hx">' + b[1] + '</span><small>' + esc(b[2]) + '</small></li>' : '<li class="prf__b" title="' + esc(b[3]) + '"><span class="prf__hx">🔒</span><small>' + esc(b[2]) + '</small></li>').join('') + '</ul>'; },
    check: () => {
      if (!window.Cloud || !window.Cloud.enabled || !window.Cloud.enabled() || !me()) return Promise.resolve(null);
      return call('GET', '/badges').then((r) => {
        if (!r || !r.ok) return null;
        let seen = null; try { seen = JSON.parse(window.localStorage.getItem('sgk.cbadges')); } catch (e) { seen = null; }
        const codes = r.badges.map((b) => b.code), fresh = Array.isArray(seen) ? codes.filter((c) => seen.indexOf(c) < 0) : codes;
        try { window.localStorage.setItem('sgk.cbadges', JSON.stringify(codes)); } catch (e) { /* bỏ qua */ }
        fresh.forEach((c, i) => { const b = BADGE_LIST.find((x) => x[0] === c); if (b && window.Fx) window.setTimeout(() => { window.Fx.popup({ kind: 'ach', icon: b[1], title: 'Huy hiệu mới: ' + b[2], sub: b[3] }); window.Fx.confetti(70, 50, 30); }, 700 * i); });
        return r;
      });
    }
  };
  window.CBadges = CB;
  window.Social = { render: render, stop: stopAll, bank: bankItems };
})();

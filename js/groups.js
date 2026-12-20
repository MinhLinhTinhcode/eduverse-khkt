/* ==========================================================================
   NHÓM HỌC  ·  #/nhom  và  #/nhom/<id>
   --------------------------------------------------------------------------
   Hai loại nhóm, tách riêng nhau:
   • Lớp của giáo viên (kind=class): giáo viên tạo, giao bài, thấy họ tên thật học sinh.
   • Nhóm học tập (kind=study): học sinh tự tạo, có giới thiệu, công khai hoặc riêng tư,
     mọi thành viên đều tạo được bài tập nhóm; không ai thấy họ tên thật.
   Cả hai đều có chat nhóm, bài tập nhóm (chấm ở máy chủ), bảng xếp hạng, thông báo và
   cuộc thi riêng. Đường dẫn: #/nhom, #/nhom/<id>, #/nhom/<id>/chat, #/nhom/<id>/bai-tap,
   #/bai-nhom/<idBàiTập>. Máy chủ kiểm tra lại mọi quyền.
   ========================================================================== */
(function () {
  'use strict';
  let H = null;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const call = (m, p, b) => window.Cloud.call(m, p, b);
  const me = () => (window.Auth && window.Auth.user && window.Auth.user()) || null;
  let timer = 0;
  const stop = () => { if (timer) { window.clearInterval(timer); timer = 0; } };
  const hueOf = (h) => (window.Coins && window.Coins.hueCss[h]) || '#1f46d0';
  const av = (u, cls) => '<span class="soc__av ' + (cls || '') + (/^[a-z]{2,12}$/.test(u.frame || '') ? ' fr-' + u.frame : '') + '" style="background:' + hueOf(u.hue) + '" aria-hidden="true">' + esc(u.avatar || String(u.nick || '?').trim().charAt(0).toUpperCase()) + '</span>';
  const SUBJ = { tin: 'Tin học', toan: 'Toán', khtn: 'KHTN', khac: 'Khác' };
  const isTeacher = () => { const u = me(); return !!(u && (u.role === 'teacher' || u.admin)); };
  const toast = (t) => { if (H && H.toast) H.toast(t); };
  const alive = (pre) => (window.location.hash || '').indexOf(pre) === 0;
  const clock = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + d.getDate() + '/' + (d.getMonth() + 1); };
  const ago = (t) => { const s = Math.max(0, (Date.now() - t) / 1000); if (s < 60) return 'vừa xong'; if (s < 3600) return Math.floor(s / 60) + ' phút trước'; if (s < 86400) return Math.floor(s / 3600) + ' giờ trước'; return Math.floor(s / 86400) + ' ngày trước'; };
  const multi = (t) => esc(t).replace(/\n/g, '<br>');

  function shell(title, en, inner) {
    H.app.innerHTML = H.nav(null) + '<main id="main" class="shop soc"><header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Trang chủ</a><span aria-hidden="true">›</span><span aria-current="page">' + esc(title) + '</span></nav>' +
      '<h1 class="lessons__title"><span class="vi">' + esc(title) + '</span><span class="en" lang="en">' + esc(en) + '</span></h1>' +
      '<p class="soc__tabs"><a href="#/hoc-lieu">📚 Học liệu</a><a href="#/cuoc-thi">🏁 Cuộc thi</a><a href="#/dien-dan">💬 Diễn đàn</a><a href="#/nhom" class="is-on">👥 Nhóm</a></p></header>' + inner + '</main>';
    window.scrollTo(0, 0);
  }
  function gate() {
    if (!me()) { shell('Nhóm học', 'Study groups', '<p class="shp__note">Hãy đăng nhập tài khoản để dùng tính năng này.</p>'); return false; }
    if (!window.Cloud || !window.Cloud.enabled()) { shell('Nhóm học', 'Study groups', '<p class="shp__note">Tính năng này cần đám mây. Bấm nút ☁ ở góc trái dưới và đăng nhập đám mây bằng tài khoản của bạn.</p>'); return false; }
    return true;
  }
  const say = (sel, t, bad) => { const m = $(sel); if (m) { m.textContent = t; m.className = 'adm__msg' + (bad ? ' is-bad' : ''); } };


  const linkOf = (id, tab) => '#/nhom/' + id + (tab ? '/' + tab : '');
  const kindChip = (k) => k === 'study' ? '<span class="grp__k grp__k--s">Nhóm học tập</span>' : '<span class="grp__k">Lớp của giáo viên</span>';

  /* ---------- Danh sách nhóm ---------- */
  function list() {
    if (!gate()) return;
    shell('Nhóm học', 'Study groups', '<p class="shp__note">Đang tải…</p>');
    Promise.all([call('GET', '/groups'), call('GET', '/groups/discover')]).then((rr) => {
      const r = rr[0], dz = rr[1];
      if (!alive('#/nhom') ) return;
      if (!r.ok) { shell('Nhóm học', 'Study groups', '<p class="shp__note">' + esc(r.error || 'Không tải được.') + '</p>'); return; }
      const card = (g) => '<li class="grp__card"><a href="#/nhom/' + g.id + '"><span class="grp__ico">' + (g.kind === 'study' ? '🧑‍🤝‍🧑' : '🎓') + '</span><span class="grp__nm"><b>' + esc(g.name) + '</b>' + (g.about ? '<small class="grp__ab">' + esc(g.about) + '</small>' : '') + '<small>' + g.members + ' thành viên · ' + (g.kind === 'study' ? 'tạo bởi ' : 'GV ') + esc(g.owner_nick) + (g.mine === 'owner' ? ' · bạn là chủ nhóm' : '') + '</small></span></a></li>';
      const classes = r.groups.filter((g) => g.kind !== 'study'), study = r.groups.filter((g) => g.kind === 'study');
      const disc = dz && dz.ok ? dz.groups : [];
      const dcard = (g) => '<li class="grp__card"><div class="grp__dc"><span class="grp__ico">🧑‍🤝‍🧑</span><span class="grp__nm"><b>' + esc(g.name) + '</b><small class="grp__ab">' + esc(g.about || 'Nhóm chưa có giới thiệu.') + '</small><small>' + g.members + ' thành viên · ' + esc(g.owner_nick) + '</small></span><button type="button" class="btn btn--sm btn--primary" data-dj="' + g.id + '">Tham gia</button></div></li>';
      shell('Nhóm học', 'Study groups',
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Vào nhóm bằng mã</span></h2><form class="fr__add" data-grp-join autocomplete="off"><input name="code" placeholder="Nhập mã 6 kí tự" maxlength="8" style="text-transform:uppercase" required><button type="submit" class="btn btn--primary">Vào nhóm</button></form><p class="adm__msg" data-grp-jm role="status"></p></section>' +
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">🧑‍🤝‍🧑 Nhóm học tập của bạn</span><span class="en" lang="en">Student groups</span></h2><p class="auth__hint">Do học sinh tự lập để cùng ôn bài, nhắn tin và làm bài tập. Không liên quan đến lớp của giáo viên.</p><ul class="grp__list">' + (study.map(card).join('') || '<li class="shp__note">Bạn chưa ở nhóm học tập nào.</li>') + '</ul>' +
        '<details class="grp__new"><summary class="btn btn--ghost btn--sm">＋ Tạo nhóm học tập</summary><form class="soc__new" data-grp-new="study" autocomplete="off"><label>Tên nhóm<input name="name" maxlength="40" placeholder="Ví dụ: Team ôn Tin 9" required></label><label>Giới thiệu nhóm<textarea name="about" rows="3" maxlength="400" placeholder="Nhóm học gì, ai nên vào, quy tắc chung…"></textarea></label><label class="grp__chk"><input type="checkbox" name="pub" checked> Công khai: ai cũng thấy nhóm ở mục Khám phá và bấm tham gia được</label><p class="adm__msg" data-grp-nm role="status"></p><button type="submit" class="btn btn--primary">Tạo nhóm</button></form></details></section>' +
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">🎓 Lớp của giáo viên</span><span class="en" lang="en">Classes</span></h2><ul class="grp__list">' + (classes.map(card).join('') || '<li class="shp__note">Bạn chưa vào lớp nào. Nhập mã lớp thầy cô đưa ở trên.</li>') + '</ul>' +
        (isTeacher() ? '<details class="grp__new"><summary class="btn btn--ghost btn--sm">＋ Tạo lớp mới</summary><form class="soc__new" data-grp-new="class" autocomplete="off"><label>Tên lớp<input name="name" maxlength="40" placeholder="Ví dụ: Lớp 9A Tin học" required></label><label>Giới thiệu<textarea name="about" rows="2" maxlength="400"></textarea></label><p class="adm__msg" data-grp-nm2 role="status"></p><button type="submit" class="btn btn--primary">Tạo lớp</button></form></details>' : '') + '</section>' +
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">🔎 Khám phá nhóm học tập</span><span class="en" lang="en">Discover</span></h2><form class="fr__add" data-grp-find autocomplete="off"><input name="q" placeholder="Tìm theo tên hoặc chủ đề" maxlength="30"><button type="submit" class="btn btn--ghost">Tìm</button></form><ul class="grp__list" data-grp-disc>' + (disc.map(dcard).join('') || '<li class="shp__note">Chưa có nhóm công khai nào để tham gia.</li>') + '</ul></section>');
      const goJoin = (p) => call('POST', '/groups/join', p).then((z) => { if (!z.ok) { say('[data-grp-jm]', z.error || 'Không vào được nhóm.', true); toast(z.error || 'Không vào được nhóm.'); return; } window.location.hash = '#/nhom/' + z.id; if (window.CBadges) window.setTimeout(() => window.CBadges.check(), 600); });
      $('[data-grp-join]').onsubmit = (e) => { e.preventDefault(); goJoin({ code: e.target.elements.code.value }); };
      $('main').onclick = (e) => { const b = e.target.closest('[data-dj]'); if (b) goJoin({ id: Number(b.dataset.dj) }); };
      Array.prototype.forEach.call(document.querySelectorAll('[data-grp-new]'), (nf) => { nf.onsubmit = (e) => { e.preventDefault(); const st = nf.dataset.grpNew === 'study'; call('POST', '/groups', { kind: st ? 'study' : 'class', name: nf.elements.name.value, about: nf.elements.about.value, is_public: st && nf.elements.pub ? nf.elements.pub.checked : false }).then((z) => { if (!z.ok) { say(st ? '[data-grp-nm]' : '[data-grp-nm2]', z.error || 'Không tạo được nhóm.', true); return; } window.location.hash = '#/nhom/' + z.id; if (window.CBadges) window.setTimeout(() => window.CBadges.check(), 600); }); }; });
      $('[data-grp-find]').onsubmit = (e) => { e.preventDefault(); call('GET', '/groups/discover?q=' + encodeURIComponent(e.target.elements.q.value)).then((z) => { $('[data-grp-disc]').innerHTML = (z.ok && z.groups.length ? z.groups.map(dcard).join('') : '<li class="shp__note">Không tìm thấy nhóm nào.</li>'); }); };
    });
  }

  /* ---------- Trang một nhóm ---------- */
  function page(id, tab) {
    if (!gate()) return;
    stop();
    shell('Nhóm học', 'Study groups', '<p class="shp__note">Đang tải…</p>');
    const load = () => call('GET', '/group?id=' + encodeURIComponent(id)).then((r) => {
      if (!alive('#/nhom/')) return;
      if (!r.ok) { shell('Nhóm học', 'Study groups', '<p class="shp__note">' + esc(r.error || 'Không tải được.') + '</p><p><a href="#/nhom">← Nhóm học</a></p>'); return; }
      const g = r.group, boss = g.mine === 'owner' || g.mine === 'admin', study = g.kind === 'study', off = r.now - Date.now();
      const tabs = '<nav class="grp__tabs" aria-label="Mục của nhóm"><a href="' + linkOf(g.id) + '"' + (!tab ? ' class="is-on"' : '') + '>🏠 Tổng quan</a><a href="' + linkOf(g.id, 'chat') + '"' + (tab === 'chat' ? ' class="is-on"' : '') + '>💬 Chat nhóm</a><a href="' + linkOf(g.id, 'bai-tap') + '"' + (tab === 'bai-tap' ? ' class="is-on"' : '') + '>📝 Bài tập <i>' + r.tasks.length + '</i></a></nav>';
      const head = '<p><a class="btn btn--ghost btn--sm" href="#/nhom">← Nhóm học</a></p><section class="adm__box grp__head"><div><h2>' + esc(g.name) + ' ' + kindChip(g.kind) + (study && g.is_public ? ' <span class="grp__k">Công khai</span>' : study ? ' <span class="grp__k">Riêng tư</span>' : '') + '</h2>' +
        (g.about ? '<p class="grp__about">' + multi(g.about) + '</p>' : '<p class="grp__about is-empty">Nhóm chưa có giới thiệu.</p>') + '<p>' + (study ? 'Người tạo: ' : 'Giáo viên: ') + '<b>' + esc(g.owner ? g.owner.nick : '') + '</b> · ' + r.members.length + ' thành viên</p></div>' +
        '<div class="grp__code">' + (g.code ? '<small>Mã mời bạn bè</small><b data-grp-code>' + esc(g.code) + '</b><button type="button" class="btn btn--ghost btn--sm" data-copy>Sao chép</button>' : '') + (boss ? '<button type="button" class="btn btn--ghost btn--sm" data-regen title="Đổi mã mới, mã cũ sẽ không dùng được">Đổi mã</button><button type="button" class="btn btn--ghost btn--sm" data-edit>✏️ Sửa giới thiệu</button><button type="button" class="soc__x" data-del>Xoá nhóm</button>' : '<button type="button" class="soc__x" data-leave>Rời nhóm</button>') + '</div></section>' + tabs;
      let inner = '';
      if (tab === 'chat') inner = '<section class="adm__box gc"><div class="gc__msgs" data-gc-msgs aria-live="polite"></div><form class="gc__form" data-gc-form autocomplete="off"><textarea name="body" rows="1" maxlength="500" placeholder="Nhắn cho cả nhóm… (10 giây gửi được 1 tin)" required></textarea><button type="submit" class="btn btn--primary">Gửi</button></form><p class="adm__msg" data-gc-m role="status"></p></section>';
      else if (tab === 'bai-tap') inner = tasksHtml(r, g, boss, study);
      else inner = overview(r, g, boss, off);
      shell(g.name, 'Study group', head + inner);
      wire(r, g, boss, study);
      if (!tab && boss && !study) alerts(g);
      if (tab === 'chat') chat(g);
      if (tab === 'bai-tap') taskForm(g);
    });
    const reload = load;
    function overview(r, g, boss, off) {
      const seeReal = boss && g.kind !== 'study';
      const rows = r.members.map((u, i) => {
        const plate = window.Coins ? window.Coins.row(u, { rank: i, tag: 'div' }) : '<li>' + esc(u.nick) + '</li>';
        const extra = (seeReal ? '<span class="grp__real">' + esc(u.real || '') + '</span>' : '') + (boss ? '<button type="button" class="soc__x" data-kick="' + esc(u.username) + '" title="Mời ra khỏi nhóm">Mời ra</button>' : '');
        return '<div class="grp__mem">' + plate + extra + '</div>';
      }).join('');
      const chip = (c) => { const n = Date.now() + off, end = c.start_at + c.nq * c.qsec * 1000; return n < c.start_at ? '<span class="soc__chip is-soon">Sắp diễn ra · ' + clock(c.start_at) + '</span>' : n < end ? '<span class="soc__chip is-live">Đang diễn ra</span>' : '<span class="soc__chip">Đã kết thúc</span>'; };
      const cts = r.contests.map((c) => '<li class="soc__ci"><div><b>' + esc(c.title) + '</b><small>' + c.nq + ' câu · ' + c.qsec + ' giây/câu</small></div>' + chip(c) + '<a class="btn btn--sm btn--primary" href="#/cuoc-thi/' + c.id + '">Vào phòng</a></li>').join('');
      const posts = r.posts.map((p) => '<li class="grp__post"><p>' + multi(p.body) + '</p><small>' + ago(p.created_at) + '</small>' + (boss ? ' <button type="button" class="soc__x" data-pdel="' + p.id + '">Xoá</button>' : '') + '</li>').join('');
      return (seeReal ? '<section class="adm__box grp__alerts" data-alerts><h2 class="hm-sub"><span class="vi">⚠ Cảnh báo gian lận</span><span class="en" lang="en">Cheating alerts</span></h2><p class="shp__note">Đang tải…</p></section>' : '') + '<div class="grp__cols"><div><section class="adm__box"><h2 class="hm-sub"><span class="vi">Bảng xếp hạng nhóm</span><span class="en" lang="en">XP</span></h2><div class="grp__rank">' + (rows || '<p class="shp__note">Chưa có thành viên.</p>') + '</div></section></div>' +
        '<div><section class="adm__box"><h2 class="hm-sub"><span class="vi">Thông báo</span></h2>' +
        (boss ? '<form class="grp__pf" data-post autocomplete="off"><textarea name="body" rows="2" maxlength="1500" placeholder="Viết thông báo cho cả nhóm…" required></textarea><button type="submit" class="btn btn--primary btn--sm">Đăng</button></form><p class="adm__msg" data-pm role="status"></p>' : '') +
        '<ul class="grp__posts">' + (posts || '<li class="shp__note">Chưa có thông báo nào.</li>') + '</ul></section>' +
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Cuộc thi của nhóm</span></h2>' + (boss && isTeacher() ? '<p><a class="btn btn--primary btn--sm" href="#/cuoc-thi" data-grp-ct>＋ Tạo cuộc thi cho nhóm</a></p>' : '') + '<ul class="soc__cl">' + (cts || '<li class="shp__note">Chưa có cuộc thi nào.</li>') + '</ul></section></div></div>';
    }
    function tasksHtml(r, g, boss, study) {
      const can = study || boss;
      const ts = r.tasks.map((t) => {
        const late = t.due_at && Date.now() + (r.now - Date.now()) > t.due_at;
        const st = t.my_score != null ? '<span class="soc__chip is-live">Điểm của bạn: ' + t.my_score + '/' + t.nq + '</span>' : late ? '<span class="soc__chip">Hết hạn</span>' : '<span class="soc__chip is-soon">Chưa làm</span>';
        return '<li class="soc__ci"><div><b>' + esc(t.title) + '</b><small>' + esc(SUBJ[t.subject] || '') + ' · ' + t.nq + ' câu · ' + t.done + ' bạn đã làm' + (t.due_at ? ' · hạn ' + clock(t.due_at) : '') + '</small></div>' + st + '<a class="btn btn--sm btn--primary" href="#/bai-nhom/' + t.id + '">' + (t.my_score != null ? 'Xem / làm lại' : 'Làm bài') + '</a></li>';
      }).join('');
      return '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Bài tập của nhóm</span><span class="en" lang="en">' + r.tasks.length + '</span></h2><ul class="soc__cl">' + (ts || '<li class="shp__note">Chưa có bài tập nào.' + (can ? ' Hãy tạo bài đầu tiên bên dưới.' : '') + '</li>') + '</ul></section>' +
        (can ? '<section class="adm__box"><h2 class="hm-sub"><span class="vi">＋ Tạo bài tập mới</span></h2><p class="auth__hint">' + (study ? 'Ai trong nhóm cũng tạo được bài cho cả nhóm cùng làm.' : 'Chỉ giáo viên giao bài trong lớp.') + ' Chấm điểm tự động, lấy điểm cao nhất của mỗi người.</p>' + formHtml() + '</section>' : '');
    }
    function formHtml() {
      const bank = window.Social && window.Social.bank ? window.Social.bank() : [];
      const so = Object.keys(bank.reduce((m, q) => { m[q.subj] = 1; return m; }, {})).map((k) => '<option value="' + k + '">' + esc(SUBJ[k] || k) + '</option>').join('');
      return '<form class="soc__new" data-tk autocomplete="off"><label>Tên bài tập<input name="title" maxlength="80" required placeholder="Ví dụ: Ôn chương 1 – Thế giới kĩ thuật số"></label><label>Ghi chú (tuỳ chọn)<textarea name="note" rows="2" maxlength="500"></textarea></label>' +
        '<div class="soc__row"><label>Hạn nộp<select name="days"><option value="0">Không giới hạn</option><option value="1">1 ngày</option><option value="3">3 ngày</option><option value="7" selected>7 ngày</option><option value="14">14 ngày</option></select></label><label>Môn<select name="subj"><option value="">Tất cả môn</option>' + so + '</select></label><label>Số câu<input name="n" type="number" min="3" max="30" value="10"></label><button type="button" class="btn btn--ghost" data-tk-bank>🎲 Lấy ngẫu nhiên</button></div>' +
        '<label>Câu hỏi (mỗi dòng: <code>Câu hỏi | A | B | C | D | đáp án đúng (A-D)</code>)<textarea name="qs" rows="7"></textarea></label><p class="adm__msg" data-tk-m role="status"></p><button type="submit" class="btn btn--primary">Giao bài cho nhóm</button></form>';
    }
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
    function taskForm(g) {
      const f = $('[data-tk]'); if (!f) return;
      const m = (t, bad) => { const e = $('[data-tk-m]'); e.textContent = t; e.className = 'adm__msg' + (bad ? ' is-bad' : ''); };
      $('[data-tk-bank]').onclick = () => {
        const sub = f.elements.subj.value, n = Math.max(3, Math.min(30, Number(f.elements.n.value) || 10));
        const pool = (window.Social && window.Social.bank ? window.Social.bank() : []).filter((q) => !sub || q.subj === sub);
        if (pool.length < 3) { m('Ngân hàng chưa có đủ câu hỏi.', true); return; }
        for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
        f.elements.qs.value = pool.slice(0, n).map(line).join('\n'); m('Đã lấy ' + Math.min(n, pool.length) + ' câu. Bạn có thể sửa trước khi giao.');
      };
      f.onsubmit = (e) => {
        e.preventDefault(); const qs = parseQs(f.elements.qs.value);
        if (qs.length < 3) { m('Cần ít nhất 3 câu đúng định dạng (đang đọc được ' + qs.length + ' câu).', true); return; }
        const sub = f.elements.subj.value || 'khac';
        call('POST', '/group/task', { id: g.id, title: f.elements.title.value, note: f.elements.note.value, days: Number(f.elements.days.value), subject: sub, questions: qs }).then((z) => { if (!z.ok) { m(z.error || 'Không giao được bài.', true); return; } window.location.hash = '#/bai-nhom/' + z.id; });
      };
    }
    function wire(r, g, boss, study) {
      $('main').onclick = (e) => {
        const k = e.target.closest('[data-kick]'); if (k) { if (window.confirm('Mời bạn này ra khỏi nhóm?')) call('POST', '/groups/kick', { id: g.id, user: k.dataset.kick }).then(reload); return; }
        const d = e.target.closest('[data-pdel]'); if (d) { call('POST', '/group/post-delete', { id: Number(d.dataset.pdel) }).then(reload); return; }
        if (e.target.closest('[data-leave]')) { if (window.confirm('Rời nhóm “' + g.name + '”?')) call('POST', '/groups/leave', { id: g.id }).then(() => { window.location.hash = '#/nhom'; }); return; }
        if (e.target.closest('[data-del]')) { if (window.confirm('Xoá hẳn nhóm “' + g.name + '” cùng tin nhắn, bài tập và thông báo? Không thể khôi phục.')) call('POST', '/groups/delete', { id: g.id }).then(() => { window.location.hash = '#/nhom'; }); return; }
        if (e.target.closest('[data-regen]')) { if (window.confirm('Đổi mã mới? Mã cũ sẽ không dùng được nữa.')) call('POST', '/groups/regen', { id: g.id }).then((z) => { if (z.ok) reload(); }); return; }
        if (e.target.closest('[data-edit]')) { editDlg(g, reload); return; }
        if (e.target.closest('[data-copy]')) { const t = g.code; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => toast('Đã sao chép mã ' + t)); else toast('Mã nhóm: ' + t); return; }
        if (e.target.closest('[data-grp-ct]')) { try { window.sessionStorage.setItem('eduverse_ct_group', String(g.id)); } catch (x) { /* bỏ qua */ } }
      };
      const pf = $('[data-post]'); if (pf) pf.onsubmit = (e) => { e.preventDefault(); call('POST', '/group/post', { id: g.id, body: pf.elements.body.value }).then((z) => { if (!z.ok) { say('[data-pm]', z.error || 'Không đăng được.', true); return; } reload(); }); };
    }
    load();
  }

  function alerts(g) {
    const box = $('[data-alerts]'); if (!box) return;
    call('GET', '/group/alerts?id=' + g.id).then((r) => {
      const b = $('[data-alerts]'); if (!b) return;
      const rows = r.ok ? r.events.map((e) => '<li><b>' + esc(e.real || e.nick) + '</b> <small>(' + esc(e.nick) + ')</small> · ' + esc(e.kind) + (e.ref ? ' “' + esc(e.ref) + '”' : '') + '<br><span class="grp__why">' + esc(e.why) + '</span> <small>' + ago(e.at) + '</small></li>').join('') : '';
      b.innerHTML = '<h2 class="hm-sub"><span class="vi">⚠ Cảnh báo gian lận</span><span class="en" lang="en">' + (r.ok ? r.events.length : 0) + ' gần đây</span></h2><p class="auth__hint">Khi học sinh trong lớp rời màn hình, thoát trang làm bài, thoát toàn màn hình hoặc mở F12 lúc đang làm bài, hệ thống ghi lại ở đây.</p><ul class="grp__alist">' + (rows || '<li class="shp__note">Chưa có cảnh báo nào.</li>') + '</ul>';
    });
  }

  function editDlg(g, done) {
    const d = document.createElement('dialog'); d.className = 'rkmodal adm__dlg';
    d.innerHTML = '<form class="adm__edit" autocomplete="off"><h3>Sửa nhóm</h3><label>Tên nhóm<input name="name" maxlength="40" required value="' + esc(g.name) + '"></label><label>Giới thiệu nhóm<textarea name="about" rows="4" maxlength="400">' + esc(g.about || '') + '</textarea></label>' +
      (g.kind === 'study' ? '<label class="grp__chk"><input type="checkbox" name="pub"' + (g.is_public ? ' checked' : '') + '> Công khai (hiện ở mục Khám phá)</label>' : '') + '<p class="adm__msg" data-em role="status"></p><div class="adm__act"><button type="submit" class="btn btn--primary">Lưu</button><button type="button" class="btn btn--ghost" data-x>Đóng</button></div></form>';
    document.body.appendChild(d); d.showModal(); d.addEventListener('close', () => d.remove());
    d.querySelector('[data-x]').onclick = () => d.close();
    d.querySelector('form').onsubmit = (e) => { e.preventDefault(); const f = e.target; call('POST', '/groups/update', { id: g.id, name: f.elements.name.value, about: f.elements.about.value, is_public: !!(f.elements.pub && f.elements.pub.checked) }).then((z) => { if (!z.ok) { const m = d.querySelector('[data-em]'); m.textContent = z.error || 'Không lưu được.'; m.className = 'adm__msg is-bad'; return; } d.close(); done(); }); };
  }

  /* ---------- Chat nhóm ---------- */
  function chat(g) {
    const box = $('[data-gc-msgs]'); if (!box) return;
    let last = 0, first = true;
    const one = (m) => '<div class="gc__m' + (m.mine ? ' is-me' : '') + '" data-mid="' + m.id + '">' + av(m.user, 'soc__av--s') + '<div class="gc__b"><b>' + esc(m.user.nick) + '</b> <small>' + clock(m.created_at) + '</small>' + (m.mine || g.mine !== 'member' ? ' <button type="button" class="soc__x gc__x" data-mdel="' + m.id + '" title="Xoá tin">✕</button>' : '') + '<p>' + multi(m.body) + '</p></div></div>';
    function poll() {
      if (!alive('#/nhom/') || !$('[data-gc-msgs]')) { stop(); return; }
      if (document.hidden) return;
      call('GET', '/group/chat?id=' + g.id + '&after=' + last).then((r) => {
        if (!r.ok || !$('[data-gc-msgs]')) return;
        if (!r.messages.length) { if (first) { box.innerHTML = '<p class="shp__note">Chưa có tin nhắn. Hãy chào cả nhóm nhé!</p>'; first = false; } return; }
        const stick = first || box.scrollHeight - box.scrollTop - box.clientHeight < 80;
        if (first || box.querySelector('.shp__note')) box.innerHTML = '';
        r.messages.forEach((m) => { if (m.id > last) { last = m.id; box.insertAdjacentHTML('beforeend', one(m)); } });
        first = false; if (stick) box.scrollTop = box.scrollHeight;
      });
    }
    box.onclick = (e) => { const b = e.target.closest('[data-mdel]'); if (b && window.confirm('Xoá tin nhắn này?')) call('POST', '/group/chat/delete', { id: Number(b.dataset.mdel) }).then((z) => { if (z.ok) { const el = box.querySelector('[data-mid="' + b.dataset.mdel + '"]'); if (el) el.remove(); } }); };
    const f = $('[data-gc-form]'), ta = f.elements.body; if (window.Guard) window.Guard.typing(ta);
    ta.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); } };
    f.onsubmit = (e) => { e.preventDefault(); const t = ta.value.trim(); if (!t) return; ta.value = ''; call('POST', '/group/chat/send', { id: g.id, body: t }).then((z) => { if (!z.ok) { say('[data-gc-m]', z.error || 'Không gửi được.', true); ta.value = t; return; } say('[data-gc-m]', ''); if (window.Guard) window.Guard.cooldown(f.querySelector('button[type=submit]'), 10); poll(); }); };
    poll(); stop(); timer = window.setInterval(poll, 3000);
  }

  /* ---------- Làm bài tập nhóm ---------- */
  function taskPage(id) {
    if (!gate()) return;
    stop();
    shell('Bài tập nhóm', 'Group exercise', '<p class="shp__note">Đang tải…</p>');
    const load = () => call('GET', '/group/task?id=' + encodeURIComponent(id)).then((r) => {
      if (!alive('#/bai-nhom/')) return;
      if (!r.ok) { shell('Bài tập nhóm', 'Group exercise', '<p class="shp__note">' + esc(r.error || 'Không tải được.') + '</p><p><a href="#/nhom">← Nhóm học</a></p>'); return; }
      const t = r.task, mine = t.mine;
      const board = '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Kết quả của nhóm</span><span class="en" lang="en">' + r.results.length + '/' + t.members + ' đã làm</span></h2>' + (r.results.length ? '<ol class="soc__bd">' + r.results.map((x, i) => '<li><span class="soc__rk">' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</span>' + av(x.user, 'soc__av--s') + '<b>' + esc(x.user.nick) + '</b>' + (x.leaves ? '<small class="tk__lv" title="Số lần rời màn hình khi làm bài">⚠ rời màn hình ' + x.leaves + ' lần</small>' : '') + '<span class="soc__sc">' + x.score + '/' + x.total + '</span></li>').join('') + '</ol>' : '<p class="shp__note">Chưa ai nộp bài. Bạn làm trước nhé!</p>') + '</section>';
      const shuf = (n) => { const a = []; for (let i = 0; i < n; i++) a.push(i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
      const qOrd = shuf(t.questions.length), oOrd = t.questions.map((q) => shuf(q.o.length));
      const qs = qOrd.map((qi, i) => { const q = t.questions[qi]; return '<fieldset class="tk__q" data-q="' + qi + '"><legend><b>Câu ' + (i + 1) + '.</b> ' + esc(q.q) + '</legend>' + oOrd[qi].map((oj, j) => '<label class="tk__o" data-oj="' + oj + '"><input type="radio" name="q' + qi + '" value="' + oj + '"><span>' + 'ABCD'[j] + '. ' + esc(q.o[oj]) + '</span></label>').join('') + '</fieldset>'; }).join('');
      const top = '<p><a class="btn btn--ghost btn--sm" href="' + linkOf(t.group_id, 'bai-tap') + '">← ' + esc(t.group) + '</a>' + (t.can_delete ? ' <button type="button" class="soc__x" data-tdel>Xoá bài tập</button>' : '') + '</p>' +
        '<section class="adm__box"><h2>' + esc(t.title) + '</h2>' + (t.note ? '<p class="grp__about">' + multi(t.note) + '</p>' : '') + '<p class="auth__hint">' + esc(SUBJ[t.subject] || '') + ' · ' + t.nq + ' câu · ' + (t.due_at ? (t.closed ? 'đã hết hạn lúc ' : 'hạn nộp ') + clock(t.due_at) : 'không giới hạn thời gian') + (mine ? ' · điểm tốt nhất của bạn: <b>' + mine.score + '/' + mine.total + '</b>' : '') + '</p></section>';
      const form = t.closed ? '<p class="shp__note">Bài tập đã hết hạn, bạn chỉ xem được kết quả.</p>' : '<form class="adm__box tk" data-tk-do autocomplete="off">' + qs + '<p class="adm__msg" data-tk-m role="status"></p><button type="submit" class="btn btn--primary">Nộp bài</button></form>';
      shell(t.title, 'Group exercise', top + '<div data-tk-res></div>' + form + board);
      const del = $('[data-tdel]'); if (del) del.onclick = () => { if (window.confirm('Xoá bài tập này và kết quả của mọi người?')) call('POST', '/group/task/delete', { id: t.id }).then((z) => { if (z.ok) window.location.hash = linkOf(t.group_id, 'bai-tap'); }); };
      const f = $('[data-tk-do]'); if (!f) return;
      if (!t.closed) call('POST', '/group/task/start', { id: t.id });
      if (window.Guard) window.Guard.exam(f, { kind: 'bài tập nhóm', ref: t.title, done: () => !!$('[data-again]'), onViolation: () => call('POST', '/group/task/leave', { id: t.id }), onLeave: () => { if (!$('[data-tk-do]')) return; f.reset(); f.hidden = true; window.scrollTo(0, 0); }, onRestart: () => { load(); }, alive: () => alive('#/bai-nhom/') && !!$('[data-tk-do]') && !$('[data-again]') });
      f.onsubmit = (e) => {
        e.preventDefault();
        const ans = t.questions.map((q, i) => { const c = f.querySelector('input[name="q' + i + '"]:checked'); return c ? Number(c.value) : -1; });
        const miss = ans.filter((a) => a < 0).length;
        if (miss && !window.confirm('Còn ' + miss + ' câu chưa chọn. Vẫn nộp bài?')) return;
        call('POST', '/group/task/submit', { id: t.id, answers: ans }).then((z) => {
          if (!z.ok) { say('[data-tk-m]', z.error || 'Không nộp được.', true); return; }
          t.questions.forEach((q, i) => { const fs = f.querySelector('[data-q="' + i + '"]'); fs.classList.add(ans[i] === z.key[i] ? 'is-ok' : 'is-bad'); Array.prototype.forEach.call(fs.querySelectorAll('.tk__o'), (lb) => { lb.classList.toggle('is-key', Number(lb.dataset.oj) === z.key[i]); lb.querySelector('input').disabled = true; }); });
          $('[data-tk-res]').innerHTML = '<section class="adm__box tk__res"><h2>' + (z.score === z.total ? '🎉 ' : '') + 'Bạn đúng ' + z.score + '/' + z.total + ' câu</h2><p>Điểm tốt nhất của bạn: <b>' + z.best + '/' + z.total + '</b>. Đáp án đúng đã được tô xanh bên dưới.</p><p><button type="button" class="btn btn--primary" data-again>Làm lại</button> <a class="btn btn--ghost" href="' + linkOf(t.group_id, 'bai-tap') + '">Về danh sách bài tập</a></p></section>';
          f.querySelector('button[type=submit]').hidden = true; window.scrollTo(0, 0); if (window.Guard) window.Guard.stop();
          $('[data-again]').onclick = load;
          if (window.CBadges) window.setTimeout(() => window.CBadges.check(), 600);
          if (window.Fx && z.score === z.total && window.Fx.confetti) window.Fx.confetti();
        });
      };
    });
    load();
  }

  function render(parts, helpers) {
    H = helpers; stop();
    if (parts[0] === 'bai-nhom') taskPage(decodeURIComponent(parts[1] || ''));
    else if (parts[1]) page(decodeURIComponent(parts[1]), parts[2] === 'chat' || parts[2] === 'bai-tap' ? parts[2] : '');
    else list();
  }
  window.Groups = { render: render, stop: stop };
})();

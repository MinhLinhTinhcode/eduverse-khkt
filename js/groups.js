/* ==========================================================================
   NHÓM HỌC  ·  #/nhom  và  #/nhom/<id>
   --------------------------------------------------------------------------
   Giáo viên (hoặc quản trị) tạo nhóm, nhận một mã 6 kí tự; học sinh nhập mã để vào.
   Trong nhóm: bảng xếp hạng XP của thành viên, thông báo của giáo viên, cuộc thi riêng
   của nhóm. Học sinh chỉ thấy biệt danh; giáo viên (chủ nhóm) thấy thêm họ tên thật
   để quản lí lớp. Máy chủ kiểm tra lại mọi quyền.
   ========================================================================== */
(function () {
  'use strict';
  let H = null;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const call = (m, p, b) => window.Cloud.call(m, p, b);
  const me = () => (window.Auth && window.Auth.user && window.Auth.user()) || null;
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

  /* ---------- Danh sách nhóm ---------- */
  function list() {
    if (!gate()) return;
    shell('Nhóm học', 'Study groups', '<p class="shp__note">Đang tải…</p>');
    call('GET', '/groups').then((r) => {
      if (!r.ok) { shell('Nhóm học', 'Study groups', '<p class="shp__note">' + esc(r.error || 'Không tải được.') + '</p>'); return; }
      const cards = r.groups.map((g) => '<li class="grp__card"><a href="#/nhom/' + g.id + '"><span class="grp__ico">' + (g.mine === 'owner' ? '🎓' : '👥') + '</span><span class="grp__nm"><b>' + esc(g.name) + '</b><small>' + g.members + ' thành viên · GV ' + esc(g.owner_nick) + (g.mine === 'owner' ? ' · mã <code>' + esc(g.code) + '</code>' : '') + '</small></span></a></li>').join('');
      shell('Nhóm học', 'Study groups',
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Vào nhóm bằng mã</span></h2><form class="fr__add" data-grp-join autocomplete="off"><input name="code" placeholder="Nhập mã 6 kí tự giáo viên đưa" maxlength="8" style="text-transform:uppercase" required><button type="submit" class="btn btn--primary">Vào nhóm</button></form><p class="adm__msg" data-grp-jm role="status"></p></section>' +
        (isTeacher() ? '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Tạo nhóm mới</span></h2><form class="fr__add" data-grp-new autocomplete="off"><input name="name" placeholder="Tên nhóm, ví dụ: Lớp 9A Tin học" maxlength="40" required><button type="submit" class="btn btn--primary">Tạo nhóm</button></form><p class="adm__msg" data-grp-nm role="status"></p></section>' : '') +
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Nhóm của bạn</span><span class="en" lang="en">' + r.groups.length + '</span></h2><ul class="grp__list">' + (cards || '<li class="shp__note">Bạn chưa ở nhóm nào. Hãy nhập mã nhóm của giáo viên để vào.</li>') + '</ul></section>');
      $('[data-grp-join]').onsubmit = (e) => { e.preventDefault(); call('POST', '/groups/join', { code: e.target.elements.code.value }).then((z) => { if (!z.ok) { say('[data-grp-jm]', z.error || 'Không vào được nhóm.', true); return; } window.location.hash = '#/nhom/' + z.id; if (window.CBadges) window.setTimeout(() => window.CBadges.check(), 600); }); };
      const nf = $('[data-grp-new]'); if (nf) nf.onsubmit = (e) => { e.preventDefault(); call('POST', '/groups', { name: nf.elements.name.value }).then((z) => { if (!z.ok) { say('[data-grp-nm]', z.error || 'Không tạo được nhóm.', true); return; } window.location.hash = '#/nhom/' + z.id; }); };
    });
  }

  /* ---------- Trang một nhóm ---------- */
  function page(id) {
    if (!gate()) return;
    shell('Nhóm học', 'Study groups', '<p class="shp__note">Đang tải…</p>');
    const load = () => call('GET', '/group?id=' + encodeURIComponent(id)).then((r) => {
      if (!alive('#/nhom/')) return;
      if (!r.ok) { shell('Nhóm học', 'Study groups', '<p class="shp__note">' + esc(r.error || 'Không tải được.') + '</p><p><a href="#/nhom">← Nhóm học</a></p>'); return; }
      const g = r.group, boss = g.mine === 'owner' || g.mine === 'admin', off = r.now - Date.now();
      const rows = r.members.map((u, i) => {
        const plate = window.Coins ? window.Coins.row(u, { rank: i, tag: 'div' }) : '<li>' + esc(u.nick) + '</li>';
        const extra = boss ? '<span class="grp__real">' + esc(u.real || '') + '</span><button type="button" class="soc__x" data-kick="' + esc(u.username) + '" title="Mời ra khỏi nhóm">Mời ra</button>' : '';
        return '<div class="grp__mem">' + plate + extra + '</div>';
      }).join('');
      const chip = (c) => { const n = Date.now() + off, end = c.start_at + c.nq * c.qsec * 1000; return n < c.start_at ? '<span class="soc__chip is-soon">Sắp diễn ra · ' + clock(c.start_at) + '</span>' : n < end ? '<span class="soc__chip is-live">Đang diễn ra</span>' : '<span class="soc__chip">Đã kết thúc</span>'; };
      const cts = r.contests.map((c) => '<li class="soc__ci"><div><b>' + esc(c.title) + '</b><small>' + c.nq + ' câu · ' + c.qsec + ' giây/câu</small></div>' + chip(c) + '<a class="btn btn--sm btn--primary" href="#/cuoc-thi/' + c.id + '">Vào phòng</a></li>').join('');
      const posts = r.posts.map((p) => '<li class="grp__post"><p>' + multi(p.body) + '</p><small>' + ago(p.created_at) + '</small>' + (boss ? ' <button type="button" class="soc__x" data-pdel="' + p.id + '">Xoá</button>' : '') + '</li>').join('');
      shell(g.name, 'Study group',
        '<p><a class="btn btn--ghost btn--sm" href="#/nhom">← Nhóm học</a></p>' +
        '<section class="adm__box grp__head"><div><h2>' + esc(g.name) + '</h2><p>Giáo viên: <b>' + esc(g.owner ? g.owner.nick : '') + '</b> · ' + r.members.length + ' thành viên</p></div>' +
        (boss ? '<div class="grp__code"><small>Mã vào nhóm</small><b data-grp-code>' + esc(g.code) + '</b><button type="button" class="btn btn--ghost btn--sm" data-copy>Sao chép</button><button type="button" class="btn btn--ghost btn--sm" data-regen title="Đổi mã mới, mã cũ sẽ không dùng được">Đổi mã</button></div>' : '<button type="button" class="soc__x" data-leave>Rời nhóm</button>') + '</section>' +
        '<div class="grp__cols"><div><section class="adm__box"><h2 class="hm-sub"><span class="vi">Bảng xếp hạng nhóm</span><span class="en" lang="en">XP</span></h2><div class="grp__rank">' + (rows || '<p class="shp__note">Chưa có thành viên.</p>') + '</div></section></div>' +
        '<div><section class="adm__box"><h2 class="hm-sub"><span class="vi">Thông báo</span></h2>' +
        (boss ? '<form class="grp__pf" data-post autocomplete="off"><textarea name="body" rows="2" maxlength="1500" placeholder="Viết thông báo cho cả nhóm…" required></textarea><button type="submit" class="btn btn--primary btn--sm">Đăng</button></form><p class="adm__msg" data-pm role="status"></p>' : '') +
        '<ul class="grp__posts">' + (posts || '<li class="shp__note">Chưa có thông báo nào.</li>') + '</ul></section>' +
        '<section class="adm__box"><h2 class="hm-sub"><span class="vi">Cuộc thi của nhóm</span></h2>' + (boss ? '<p><a class="btn btn--primary btn--sm" href="#/cuoc-thi" data-grp-ct>＋ Tạo cuộc thi cho nhóm</a></p>' : '') + '<ul class="soc__cl">' + (cts || '<li class="shp__note">Chưa có cuộc thi nào.</li>') + '</ul></section></div></div>');
      const body = $('main');
      body.onclick = (e) => {
        const k = e.target.closest('[data-kick]'); if (k) { if (window.confirm('Mời bạn này ra khỏi nhóm?')) call('POST', '/groups/kick', { id: g.id, user: k.dataset.kick }).then(load); return; }
        const d = e.target.closest('[data-pdel]'); if (d) { call('POST', '/group/post-delete', { id: Number(d.dataset.pdel) }).then(load); return; }
        if (e.target.closest('[data-leave]')) { if (window.confirm('Rời nhóm “' + g.name + '”?')) call('POST', '/groups/leave', { id: g.id }).then(() => { window.location.hash = '#/nhom'; }); return; }
        if (e.target.closest('[data-regen]')) { if (window.confirm('Đổi mã mới? Mã cũ sẽ không dùng được nữa.')) call('POST', '/groups/regen', { id: g.id }).then((z) => { if (z.ok) load(); }); return; }
        if (e.target.closest('[data-copy]')) { const t = g.code; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => toast('Đã sao chép mã ' + t)); else toast('Mã nhóm: ' + t); return; }
        if (e.target.closest('[data-grp-ct]')) { try { window.sessionStorage.setItem('eduverse_ct_group', String(g.id)); } catch (x) { /* bỏ qua */ } }
      };
      const pf = $('[data-post]'); if (pf) pf.onsubmit = (e) => { e.preventDefault(); call('POST', '/group/post', { id: g.id, body: pf.elements.body.value }).then((z) => { if (!z.ok) { say('[data-pm]', z.error || 'Không đăng được.', true); return; } load(); }); };
    });
    load();
  }

  function render(parts, helpers) { H = helpers; if (parts[1]) page(decodeURIComponent(parts[1])); else list(); }
  window.Groups = { render: render };
})();

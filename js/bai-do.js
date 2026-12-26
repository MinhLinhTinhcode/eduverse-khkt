/* ==========================================================================
   BÀI ĐO TRƯỚC – SAU, CHỦ ĐỀ ĐIỆN KHTN 9 (bản 2.13). Bằng chứng app có giúp học sinh tiến bộ hay không.
   Ẩn danh: không tên, không mã học sinh, chỉ lớp + một mã ngẫu nhiên em tự giữ để nối lần Trước với lần Sau.
   Chạy được KHÔNG cần máy chủ (cả bản GitHub Pages): kết quả là một mã DO1.… em gửi thầy cô.
     Học sinh  #/bai-do              mỗi màn một việc: bắt đầu → 10 câu kiến thức → 8 câu thuật ngữ → nói 30 giây → mã kết quả
     Giáo viên #/do-truoc-sau        dán các mã → bảng Trước → Sau theo lớp, mức tiến bộ, tải CSV ẩn danh
   Câu kiến thức: 10 câu trong bộ câu gắn yêu cầu cần đạt (js/data/cau-hoi-khtn9-dien.js), mỗi yêu cầu một câu.
   Bộ câu giống hệt nhau ở lần Trước và lần Sau. Tất cả là BẢN NHÁP như bộ câu gốc. [CẦN GIÁO VIÊN BỘ MÔN DUYỆT]
   Khoá mới: sgk.prepost (bài đang làm và kết quả trên máy em), sgk.prepostCodes (mã thầy cô đã dán).
   Không gửi gì lên máy chủ; ghi âm 30 giây chỉ nằm trên máy, tắt trang là mất.
   ========================================================================== */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const rd = (k, d) => { try { const v = JSON.parse(window.localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const wr = (k, v) => { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };
  /* Mỗi yêu cầu cần đạt lấy câu đầu tiên ở mức thông hiểu (không có thì câu đầu tiên); DIEN-06 thêm một câu vận dụng. */
  const PICK = [['DIEN-01', 'th'], ['DIEN-02', 'nb'], ['DIEN-03', 'th'], ['DIEN-05', 'th'], ['DIEN-06', 'th'], ['DIEN-06', 'vd'], ['DIEN-07', 'th'], ['DIEN-08', 'th'], ['DIEN-10', 'th'], ['DIEN-11', 'th']];
  /* Xáo cố định theo vị trí câu, để lần Trước và lần Sau giống hệt nhau. */
  const rot = (a, n) => a.slice(n % a.length).concat(a.slice(0, n % a.length));
  function know() {
    const B = window.CAUHOI && window.CAUHOI['khtn9-dien']; if (!B) return [];
    const used = {};
    return PICK.map(([y, m], i) => {
      const q = B.moi.find((c) => c.y === y && c.muc === m && !used[c.id]) || B.moi.find((c) => c.y === y && !used[c.id]);
      if (!q) return null; used[q.id] = 1;
      const opts = rot(q.chon.map((c, k) => ({ vi: c[0], en: c[1], ok: k === q.dung })), i);
      return { id: q.id, y: q.y, vi: q.vi, en: q.en, opts };
    }).filter(Boolean);
  }
  const TERM_KEYS = ['elec-resistance', 'elec-current', 'elec-voltage', 'elec-ohms-law', 'elec-series', 'elec-parallel', 'pw-power', 'pw-rated-power'];
  function terms() {
    const G = (window.TEXTBOOK && window.TEXTBOOK.glossary) || {};
    const all = TERM_KEYS.map((k) => G[k] && { en: G[k].word, vi: String(G[k].vi || '').split(/[;,(]/)[0].trim() }).filter((t) => t && t.en && t.vi);
    return all.map((t, i) => {
      const d = Array.from(new Set([3, 5, 1, 6].map((k) => all[(i + k) % all.length].vi))).filter((v) => v !== t.vi).slice(0, 2);
      const opts = rot([{ vi: t.vi, ok: true }].concat(d.map((v) => ({ vi: v, ok: false }))), i);
      return { id: 't' + i, en: '“' + t.en + '”', vi: 'nghĩa là gì?', term: true, opts };
    });
  }
  const Q = () => know().concat(terms());
  const RUBRIC = [['tk', 'Dùng đúng ít nhất 3 từ khoá', 'Uses 3 key words'], ['y', 'Nói đủ: làm gì, thấy gì, kết luận gì', 'Says what, saw, so what'], ['r', 'Nói rõ, nghe hiểu được', 'Clear'], ['kh', 'Nội dung đúng khoa học', 'Scientifically correct']];
  const PROMPT = { vi: 'Trong 30 giây, nói bằng tiếng Anh về mạch điện: em thay đổi gì, ampe kế chỉ thế nào, điều đó cho thấy gì.', en: 'In 30 seconds, talk about a circuit: what you changed, what the ammeter showed, and what it means.' };
  const newCode = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = new Uint8Array(5); (window.crypto || {}).getRandomValues ? window.crypto.getRandomValues(r) : r.forEach((_, i) => { r[i] = Math.random() * 256; }); return Array.from(r, (x) => A[x % A.length]).join(''); };
  /* Mã gửi thầy cô: DO1.<base64 JSON> — chỉ có mã ẩn danh, lớp, lần đo, điểm, ngày. */
  function encode(r) { return 'DO1.' + btoa(unescape(encodeURIComponent(JSON.stringify({ c: r.code, l: r.cls, p: r.phase, k: r.k, t: r.t, s: r.s, by: r.by, d: r.date })))); }
  function decode(code) {
    const m = /^DO1\.([A-Za-z0-9+/=]+)$/.exec(String(code).trim()); if (!m) return null;
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
      if (!/^[A-Z0-9]{4,8}$/.test(o.c) || ['truoc', 'sau'].indexOf(o.p) < 0) return null;
      const n = (v, max) => Math.max(0, Math.min(max, v | 0));
      return { code: o.c, cls: String(o.l || '').toUpperCase().slice(0, 12), phase: o.p, k: n(o.k, 10), t: n(o.t, 8), s: o.s == null ? null : n(o.s, 8), by: o.by === 'gv' ? 'gv' : o.by === 'ban' ? 'ban' : 'hs', date: String(o.d || '').slice(0, 10) };
    } catch (e) { return null; }
  }
  /* Tổng hợp theo lớp: trung bình Trước, Sau; "cặp" = em có đủ hai lần (nối bằng mã ẩn danh) và mức tiến bộ trung bình của các cặp. */
  function aggregate(rows) {
    const cls = {};
    rows.forEach((r) => { const c = (cls[r.cls] = cls[r.cls] || { cls: r.cls, truoc: [], sau: [] }); c[r.phase].push(r); });
    const avg = (a, f) => { const v = a.map(f).filter((x) => x != null); return v.length ? +(v.reduce((x, y) => x + y, 0) / v.length).toFixed(1) : null; };
    return Object.keys(cls).sort().map((k) => {
      const c = cls[k], pairs = c.sau.map((s) => ({ s, t: c.truoc.find((t) => t.code === s.code) })).filter((p) => p.t);
      const side = (a) => ({ n: a.length, k: avg(a, (r) => r.k), t: avg(a, (r) => r.t), s: avg(a, (r) => r.s) });
      return { cls: c.cls, truoc: side(c.truoc), sau: side(c.sau), cap: pairs.length, tienBo: pairs.length ? { k: avg(pairs, (p) => p.s.k - p.t.k), t: avg(pairs, (p) => p.s.t - p.t.t), s: avg(pairs.filter((p) => p.s.s != null && p.t.s != null), (p) => p.s.s - p.t.s) } : null };
    });
  }
  function csv(rows) { return '\ufeff' + ['Mã ẩn danh,Lớp,Lần đo,Kiến thức /10,Thuật ngữ /8,Nói /8,Người chấm nói,Ngày'].concat(rows.map((r) => [r.code, r.cls, r.phase === 'truoc' ? 'Trước' : 'Sau', r.k, r.t, r.s == null ? '' : r.s, { gv: 'Thầy cô', ban: 'Bạn', hs: 'Em tự chấm' }[r.by], r.date].join(','))).join('\r\n'); }

  /* ---------- HỌC SINH ---------- */
  const st = () => rd('sgk.prepost', {});
  const save = (o) => wr('sgk.prepost', Object.assign(st(), o));
  const shell = (inner, back) => '<main id="main" class="gd-page gd-page--mid bdo"><nav class="bd-back"><a href="' + (back || '#/toi') + '">‹ ' + (back ? 'Quay lại' : 'Tôi') + '</a></nav>' + inner + '</main>';
  function start() {
    const s = st(), last = s.last;
    return shell('<header class="gd-ph"><h1>Bài đo trước – sau</h1></header>' +
      '<p class="bd-lead">Khoảng 15 phút. <b>Không ghi tên.</b> Kết quả không tính điểm, chỉ để thầy cô biết app có giúp lớp tiến bộ không.</p>' +
      '<section class="gd-sec bd-card"><h2>Đây là lần đo nào?</h2><div class="gd-seg" role="radiogroup" aria-label="Lần đo">' +
        [['truoc', 'Trước khi học chủ đề Điện'], ['sau', 'Sau khi học xong']].map(([v, t]) => '<button type="button" role="radio" data-bd-ph="' + v + '" aria-checked="' + ((s.phase || 'truoc') === v) + '">' + t + '</button>').join('') + '</div>' +
        '<label class="bd-f">Lớp <input data-bd-cls maxlength="8" autocomplete="off" placeholder="9A2" value="' + esc(s.cls || '') + '"></label>' +
        '<label class="bd-f">Mã bí mật của em <input data-bd-code maxlength="8" autocomplete="off" value="' + esc(s.code || newCode()) + '"></label>' +
        '<p class="bd-note">Chép mã này vào vở. Lần đo sau, nhập đúng mã này để thầy cô so em với chính em. Mã không cho biết em là ai.</p></section>' +
      '<p class="bd-go"><button type="button" class="gd-btn gd-btn--sea" data-bd-start>Bắt đầu</button></p>' +
      (last ? '<p class="bd-note">Lần trước em đã có mã kết quả. <a href="#/bai-do/ket-qua">Xem lại</a></p>' : ''));
  }
  function ask(i) {
    const L = Q(), q = L[i], s = st(), a = (s.ans || {})[q.id];
    const part = q.term ? 'Phần 2 · Thuật ngữ' : 'Phần 1 · Kiến thức';
    return shell('<p class="bd-step">' + part + ' · Câu ' + (i + 1) + '/' + L.length + '</p><div class="bd-bar"><i style="width:' + Math.round(i / L.length * 100) + '%"></i></div>' +
      '<section class="bd-q"><h1 lang="en">' + esc(q.en) + '</h1><p class="bd-vi">' + esc(q.vi) + '</p>' +
      '<div class="bd-opts" role="radiogroup">' + q.opts.map((o, k) => '<button type="button" role="radio" class="bd-o" data-bd-ans="' + k + '" aria-checked="' + (a === k) + '">' + (o.en ? '<b lang="en">' + esc(o.en) + '</b>' : '') + '<span>' + esc(o.vi) + '</span></button>').join('') + '</div></section>' +
      '<p class="bd-nav">' + (i ? '<a class="gd-btn" href="#/bai-do/cau/' + i + '">Câu trước</a>' : '<span></span>') + '<button type="button" class="gd-btn gd-btn--sea" data-bd-next="' + i + '"' + (a == null ? ' disabled' : '') + '>' + (i + 1 < L.length ? 'Câu tiếp' : 'Sang phần nói') + '</button></p>', '#/bai-do');
  }
  function speak() {
    const s = st();
    return shell('<p class="bd-step">Phần 3 · Nói 30 giây</p><section class="bd-q"><h1 lang="en">' + esc(PROMPT.en) + '</h1><p class="bd-vi">' + esc(PROMPT.vi) + '</p>' +
      '<p class="bd-rec">' + (window.MediaRecorder ? '<button type="button" class="gd-btn gd-btn--sea" data-bd-rec>🎙 Ghi âm 30 giây</button><audio data-bd-audio controls hidden></audio>' : '<span class="bd-note">Máy này không ghi âm được: em nói trực tiếp cho thầy cô hoặc bạn nghe.</span>') + '</p>' +
      '<p class="bd-note">Ghi âm chỉ nằm trên máy này, không gửi đi đâu, tắt trang là mất.</p></section>' +
      '<section class="gd-sec bd-card"><h2>Chấm phần nói</h2><div class="gd-seg" role="radiogroup" aria-label="Ai chấm">' + [['gv', 'Thầy cô'], ['ban', 'Bạn'], ['hs', 'Em tự chấm']].map(([v, t]) => '<button type="button" role="radio" data-bd-by="' + v + '" aria-checked="' + ((s.by || 'gv') === v) + '">' + t + '</button>').join('') + '</div>' +
      '<table class="bd-rb"><thead><tr><th>Tiêu chí</th><th>0</th><th>1</th><th>2</th></tr></thead><tbody>' + RUBRIC.map(([k, vi, en]) => '<tr><th scope="row">' + esc(vi) + '<small lang="en">' + esc(en) + '</small></th>' + [0, 1, 2].map((v) => '<td><input type="radio" name="bd-' + k + '" data-bd-r="' + k + '" value="' + v + '" aria-label="' + esc(vi) + ': ' + v + ' điểm"' + (((s.rb || {})[k]) === v ? ' checked' : '') + '></td>').join('') + '</tr>').join('') + '</tbody></table>' +
      '<p class="bd-note">Chưa chấm được thì bỏ trống: kết quả chỉ có phần kiến thức và thuật ngữ.</p></section>' +
      '<p class="bd-nav"><a class="gd-btn" href="#/bai-do/cau/' + Q().length + '">Câu trước</a><button type="button" class="gd-btn gd-btn--sea" data-bd-finish>Xem kết quả</button></p>', '#/bai-do');
  }
  function result() {
    const r = st().last; if (!r) return start();
    const code = encode(r);
    return shell('<header class="gd-ph"><h1>Em đã làm xong</h1></header>' +
      '<ul class="gd-list bd-sum"><li class="gd-row"><span><b>Kiến thức</b></span><b>' + r.k + '/10</b></li><li class="gd-row"><span><b>Thuật ngữ</b></span><b>' + r.t + '/8</b></li><li class="gd-row"><span><b>Nói</b></span><b>' + (r.s == null ? 'Chưa chấm' : r.s + '/8') + '</b></li></ul>' +
      '<section class="gd-sec bd-card"><h2>Gửi thầy cô mã này</h2><textarea class="bd-out" data-bd-out readonly rows="3">' + esc(code) + '</textarea>' +
      '<p class="bd-go"><button type="button" class="gd-btn gd-btn--sea" data-bd-copy>Sao chép mã</button></p><p class="bd-note">Mã chỉ có: mã bí mật ' + esc(r.code) + ', lớp, lần đo, điểm. Không có tên em.</p></section>' +
      '<p class="bd-go"><button type="button" class="gd-btn" data-bd-new>Làm bài đo mới</button></p>');
  }

  /* ---------- GIÁO VIÊN ---------- */
  const codes = () => rd('sgk.prepostCodes', []);
  function teacher(msg) {
    const rows = codes().map(decode).filter(Boolean), A = aggregate(rows), f = (v) => (v == null ? '—' : String(v).replace('.', ',')), d = (v) => (v == null ? '' : ' <em class="' + (v > 0 ? 'up' : v < 0 ? 'dn' : '') + '">(' + (v > 0 ? '+' : '') + f(v) + ')</em>');
    return shell('<header class="gd-ph"><h1>Đo trước – sau</h1></header>' +
      '<p class="bd-lead">Học sinh làm <b>#/bai-do</b> trước và sau khi học chủ đề Điện, rồi gửi thầy cô mã kết quả (Zalo lớp, giấy…). Dán các mã vào đây, mỗi dòng một mã. Không có tên học sinh.</p>' +
      '<section class="gd-sec bd-card"><textarea class="bd-out" data-bd-paste rows="4" placeholder="DO1.…"></textarea><p class="bd-go"><button type="button" class="gd-btn gd-btn--sea" data-bd-add>Thêm mã</button></p><p class="bd-note" data-bd-msg role="status">' + esc(msg || '') + '</p></section>' +
      (A.length ? '<section class="gd-sec"><h2>Theo lớp</h2><ul class="gd-list">' + A.map((c) => '<li class="gd-row bd-cls"><span><b>Lớp ' + esc(c.cls) + '</b><small>Trước: ' + c.truoc.n + ' bài · Sau: ' + c.sau.n + ' bài · ' + c.cap + ' em đủ hai lần</small>' +
        '<small>Kiến thức /10: ' + f(c.truoc.k) + ' → ' + f(c.sau.k) + (c.tienBo ? d(c.tienBo.k) : '') + '</small><small>Thuật ngữ /8: ' + f(c.truoc.t) + ' → ' + f(c.sau.t) + (c.tienBo ? d(c.tienBo.t) : '') + '</small><small>Nói /8: ' + f(c.truoc.s) + ' → ' + f(c.sau.s) + (c.tienBo ? d(c.tienBo.s) : '') + '</small></span></li>').join('') + '</ul>' +
        '<p class="bd-note">Số trong ngoặc: tiến bộ trung bình của những em có đủ hai lần (so em với chính em). Lớp ít bài thì chưa nên kết luận.</p>' +
        '<p class="bd-go"><button type="button" class="gd-btn" data-bd-csv>Tải bảng CSV</button> <button type="button" class="gd-btn" data-bd-clear>Xoá các mã đã dán</button></p></section>' : '<p class="bd-note">Chưa có mã nào.</p>'), '#/toi');
  }

  /* ---------- Định tuyến và sự kiện ---------- */
  function render(parts) {
    if (parts[0] === 'do-truoc-sau') return teacher();
    if (parts[1] === 'cau') { const i = Math.max(1, parseInt(parts[2], 10) || 1) - 1; const L = Q(); if (!st().run) return start(); return i < L.length ? ask(i) : speak(); }
    if (parts[1] === 'noi') return st().run ? speak() : start();
    if (parts[1] === 'ket-qua') return result();
    return start();
  }
  const go = (h) => { window.location.hash = h; };
  document.addEventListener('click', (e) => {
    const t = e.target; if (!t.closest || !t.closest('.bdo')) return;
    const ph = t.closest('[data-bd-ph]'); if (ph) { save({ phase: ph.dataset.bdPh }); ph.parentNode.querySelectorAll('[role="radio"]').forEach((b) => b.setAttribute('aria-checked', String(b === ph))); return; }
    const by = t.closest('[data-bd-by]'); if (by) { save({ by: by.dataset.bdBy }); by.parentNode.querySelectorAll('[role="radio"]').forEach((b) => b.setAttribute('aria-checked', String(b === by))); return; }
    if (t.closest('[data-bd-start]')) {
      const cls = String($('[data-bd-cls]').value || '').trim().toUpperCase().replace(/\s+/g, ''), code = String($('[data-bd-code]').value || '').trim().toUpperCase();
      if (!/^[0-9]{1,2}[A-Z0-9]{1,5}$/.test(cls)) { $('[data-bd-cls]').focus(); $('[data-bd-cls]').setCustomValidity('Ghi lớp, ví dụ 9A2'); $('[data-bd-cls]').reportValidity(); return; }
      if (!/^[A-Z0-9]{4,8}$/.test(code)) { $('[data-bd-code]').focus(); return; }
      save({ cls, code, phase: st().phase || 'truoc', run: 1, ans: {}, rb: {} }); go('#/bai-do/cau/1'); return;
    }
    const an = t.closest('[data-bd-ans]');
    if (an) { const L = Q(), i = parseInt((window.location.hash.split('/')[3]) || '1', 10) - 1, s = st(); s.ans = s.ans || {}; s.ans[L[i].id] = +an.dataset.bdAns; save({ ans: s.ans }); an.parentNode.querySelectorAll('[role="radio"]').forEach((b) => b.setAttribute('aria-checked', String(b === an))); const nx = $('[data-bd-next]'); if (nx) nx.disabled = false; return; }
    const nx = t.closest('[data-bd-next]'); if (nx) { go('#/bai-do/cau/' + (+nx.dataset.bdNext + 2)); return; }
    const rec = t.closest('[data-bd-rec]');
    if (rec && navigator.mediaDevices) {
      rec.disabled = true;
      navigator.mediaDevices.getUserMedia({ audio: true }).then((sm) => {
        const mr = new MediaRecorder(sm), ch = []; let n = 30;
        mr.ondataavailable = (ev) => ch.push(ev.data);
        mr.onstop = () => { sm.getTracks().forEach((x) => x.stop()); const au = $('[data-bd-audio]'); if (au) { au.src = URL.createObjectURL(new Blob(ch, { type: mr.mimeType })); au.hidden = false; } rec.disabled = false; rec.textContent = '🎙 Ghi lại'; };
        mr.start(); rec.textContent = 'Đang ghi… 30 giây';
        const tm = setInterval(() => { n--; rec.textContent = 'Đang ghi… ' + n + ' giây'; if (n <= 0 || !document.body.contains(rec)) { clearInterval(tm); if (mr.state !== 'inactive') mr.stop(); } }, 1000);
      }).catch(() => { rec.disabled = false; rec.textContent = 'Không mở được micro'; });
      return;
    }
    if (t.closest('[data-bd-finish]')) {
      const s = st(), L = Q(), K = L.filter((q) => !q.term), T = L.filter((q) => q.term), sc = (a) => a.filter((q) => { const k = (s.ans || {})[q.id]; return k != null && q.opts[k] && q.opts[k].ok; }).length;
      const rb = s.rb || {}, full = RUBRIC.every(([k]) => rb[k] != null);
      const r = { code: s.code, cls: s.cls, phase: s.phase || 'truoc', k: sc(K), t: sc(T), s: full ? RUBRIC.reduce((x, [k]) => x + rb[k], 0) : null, by: s.by || 'gv', date: new Date().toISOString().slice(0, 10) };
      save({ run: 0, last: r }); go('#/bai-do/ket-qua'); return;
    }
    if (t.closest('[data-bd-copy]')) { const o = $('[data-bd-out]'); o.select(); try { navigator.clipboard.writeText(o.value); } catch (er) { document.execCommand && document.execCommand('copy'); } t.closest('[data-bd-copy]').textContent = 'Đã sao chép'; return; }
    if (t.closest('[data-bd-new]')) { save({ last: null, run: 0, phase: 'sau' }); go('#/bai-do'); window.dispatchEvent(new HashChangeEvent('hashchange')); return; }
    if (t.closest('[data-bd-add]')) {
      const lines = String($('[data-bd-paste]').value || '').split(/\s+/).filter(Boolean), have = codes(), seen = new Set(have);
      let ok = 0, bad = 0, dup = 0; lines.forEach((c) => { if (!decode(c)) bad++; else if (seen.has(c)) dup++; else { have.push(c); seen.add(c); ok++; } });
      wr('sgk.prepostCodes', have); $('#main').outerHTML = teacher('Đã thêm ' + ok + ' mã' + (dup ? ', ' + dup + ' mã trùng bỏ qua' : '') + (bad ? ', ' + bad + ' mã không đọc được' : '') + '.'); return;
    }
    if (t.closest('[data-bd-csv]')) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv(codes().map(decode).filter(Boolean))], { type: 'text/csv;charset=utf-8' })); a.download = 'do-truoc-sau.csv'; document.body.appendChild(a); a.click(); a.remove(); return; }
    if (t.closest('[data-bd-clear]') && window.confirm('Xoá mọi mã đã dán trên máy này?')) { wr('sgk.prepostCodes', []); $('#main').outerHTML = teacher('Đã xoá.'); }
  });
  document.addEventListener('change', (e) => {
    const r = e.target.closest && e.target.closest('[data-bd-r]'); if (!r) return;
    const s = st(); s.rb = s.rb || {}; s.rb[r.dataset.bdR] = +r.value; save({ rb: s.rb });
  });
  document.addEventListener('input', (e) => { if (e.target.matches && e.target.matches('[data-bd-cls]')) e.target.setCustomValidity(''); });
  window.BaiDo = { render, know, terms, encode, decode, aggregate, csv, PICK, TERM_KEYS };
})();

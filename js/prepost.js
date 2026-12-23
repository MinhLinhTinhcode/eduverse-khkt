/* ==========================================================================
   BÀI ĐO TRƯỚC – SAU (Giai đoạn 6, mục 1). Ẩn danh: không tên học sinh, chỉ lớp + mã ngẫu nhiên.
     Học sinh  #/bai-do            mỗi màn hình một việc: bắt đầu → 10 câu kiến thức KHTN → 10 câu thuật ngữ → nói 30 giây → kết quả + mã gửi thầy cô
     Giáo viên #/giao-vien/do-truoc-sau   dán các mã → bảng trung bình theo lớp, Trước / Sau; xuất CSV ẩn danh
   Nội dung đo: 3 bài mẫu KHTN 9 (Bài 6, 11, 19). Bộ câu giống nhau cho lần Trước và lần Sau.
   Khoá mới: sgk.prepost (kết quả trên máy học sinh), sgk.prepostCodes (mã giáo viên đã dán).
   ========================================================================== */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const rd = (k, d) => { try { const v = JSON.parse(window.localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const wr = (k, v) => { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };
  /* 10 câu kiến thức (đáp án là chỉ số phương án đúng). [CẦN GIÁO VIÊN BỘ MÔN DUYỆT] */
  const KNOW = [
    ['Phản xạ toàn phần có thể xảy ra khi ánh sáng đi từ đâu sang đâu?', ['Từ nước ra không khí', 'Từ không khí vào nước', 'Từ không khí vào thuỷ tinh', 'Từ chân không vào không khí'], 0],
    ['Góc tới hạn khi ánh sáng đi từ thuỷ tinh (n = 1,5) ra không khí khoảng bao nhiêu?', ['30°', '41,8°', '48,6°', '90°'], 1],
    ['Ánh sáng đi từ thuỷ tinh ra không khí, góc tới NHỎ hơn góc tới hạn. Em thấy gì?', ['Chỉ có tia phản xạ', 'Chỉ có tia khúc xạ', 'Có cả tia phản xạ và tia khúc xạ', 'Không có tia nào'], 2],
    ['Thiết bị nào dùng phản xạ toàn phần?', ['Kính lúp', 'Sợi quang', 'Pin mặt trời', 'Nam châm điện'], 1],
    ['Định luật Ohm được viết là:', ['I = U · R', 'I = R / U', 'I = U / R', 'I = U + R'], 2],
    ['Đặt hiệu điện thế 6 V vào điện trở 20 Ω. Cường độ dòng điện là:', ['0,3 A', '3,3 A', '120 A', '0,03 A'], 0],
    ['Giữ điện trở không đổi, tăng hiệu điện thế lên gấp đôi thì cường độ dòng điện:', ['Giảm một nửa', 'Không đổi', 'Tăng gấp bốn', 'Tăng gấp đôi'], 3],
    ['Kim loại nào KHÔNG phản ứng với dung dịch HCl loãng?', ['Mg', 'Zn', 'Fe', 'Cu'], 3],
    ['Ngâm đinh sắt vào dung dịch CuSO₄. Hiện tượng là:', ['Có khí thoát ra', 'Có lớp kim loại màu đỏ bám trên đinh sắt', 'Không có hiện tượng gì', 'Dung dịch chuyển màu đỏ'], 1],
    ['Dãy nào xếp theo mức hoạt động hoá học GIẢM dần?', ['Ag, Cu, Fe, Zn, Mg', 'Fe, Mg, Cu, Zn, Ag', 'Mg, Zn, Fe, Cu, Ag', 'Zn, Mg, Ag, Fe, Cu'], 2]
  ];
  const TERM_IDS = [['inq-tir', [4, 0, 2, 5]], ['inq-ohm', [0, 1, 2, 4]], ['inq-series', [2, 3]]];
  function terms() {
    const K = window.LabKit, all = [], out = [];
    if (!K) return out;
    TERM_IDS.forEach(([id, idx]) => { const t = K.specs[id] && K.specs[id].clil.terms; if (t) idx.forEach((i) => t[i] && all.push(t[i])); });
    all.forEach((t, i) => {
      const d = Array.from(new Set([3, 5, 7, 1, 2].map((k) => all[(i + k) % all.length].vi))).filter((v) => v !== t.vi).slice(0, 3);
      const opts = [t.vi].concat(d).slice(0, 4), rot = i % opts.length;
      const o2 = opts.slice(rot).concat(opts.slice(0, rot));
      out.push(['“' + t.en + '” nghĩa là gì?', o2, o2.indexOf(t.vi)]);
    });
    return out;
  }
  const RUBRIC = [['tk', 'Dùng đúng ít nhất 3 từ khoá'], ['y', 'Nói đủ ý: làm gì, thấy gì, kết luận gì'], ['r', 'Nói rõ, nghe hiểu được'], ['kh', 'Nội dung đúng khoa học']];
  const PROMPT = { vi: 'Trong 30 giây, hãy nói bằng tiếng Anh về một thí nghiệm em đã làm: em thay đổi gì, em thấy gì và điều đó cho thấy gì.', en: 'In 30 seconds, talk about one experiment: what you changed, what you saw and what it shows.' };
  const newCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 5; i++) s += A[Math.floor(Math.random() * A.length)]; return s; };
  /* Mã kết quả gửi giáo viên: DO1.<base64 của JSON> — chỉ có mã ẩn danh, lớp, lần đo, điểm. */
  function encode(r) { const j = JSON.stringify({ c: r.code, l: r.cls, p: r.phase, k: r.k, t: r.t, s: r.s, by: r.by, d: r.date }); return 'DO1.' + btoa(unescape(encodeURIComponent(j))); }
  function decode(code) {
    const m = /^DO1\.([A-Za-z0-9+/=]+)$/.exec(String(code).trim()); if (!m) return null;
    try { const o = JSON.parse(decodeURIComponent(escape(atob(m[1])))); if (!/^[A-Z0-9]{4,8}$/.test(o.c) || ['truoc', 'sau'].indexOf(o.p) < 0) return null; return { code: o.c, cls: String(o.l || '').slice(0, 12), phase: o.p, k: o.k | 0, t: o.t | 0, s: o.s == null ? null : o.s | 0, by: o.by === 'gv' ? 'gv' : 'hs', date: String(o.d || '').slice(0, 10) }; } catch (e) { return null; }
  }
  /* Tổng hợp theo lớp × lần đo: số bài, trung bình kiến thức /10, thuật ngữ /10, nói /8. */
  function aggregate(rows) {
    const by = {}; rows.forEach((r) => { const k = r.cls + '|' + r.phase; (by[k] = by[k] || { cls: r.cls, phase: r.phase, n: 0, k: 0, t: 0, s: 0, ns: 0 }); const b = by[k]; b.n++; b.k += r.k; b.t += r.t; if (r.s != null) { b.s += r.s; b.ns++; } });
    return Object.keys(by).sort().map((k) => { const b = by[k]; return { cls: b.cls, phase: b.phase, n: b.n, k: +(b.k / b.n).toFixed(1), t: +(b.t / b.n).toFixed(1), s: b.ns ? +(b.s / b.ns).toFixed(1) : null }; });
  }
  function csv(rows) { return '\ufeff' + ['Mã ẩn danh,Lớp,Lần đo,Kiến thức /10,Thuật ngữ /10,Nói /8,Người chấm nói,Ngày'].concat(rows.map((r) => [r.code, r.cls, r.phase === 'truoc' ? 'Trước' : 'Sau', r.k, r.t, r.s == null ? '' : r.s, r.by === 'gv' ? 'Giáo viên' : 'Tự chấm', r.date].join(','))).join('\r\n') + '\r\n'; }

  /* ---------- HỌC SINH: mỗi màn hình một việc ---------- */
  let T = null;                                                                         /* bài đang làm */
  const Q = () => KNOW.concat(terms());
  function page(app, nav, inner) { app.innerHTML = nav(null) + '<main id="main" class="lessons ppg"><header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Trang chủ</a></nav><h1 class="lessons__title"><span class="vi">Bài đo trước – sau</span></h1></header>' + inner + '</main>'; window.scrollTo(0, 0); }
  function student(app, nav) {
    if (!T) {
      page(app, nav, '<section class="ln"><p>Bài đo gồm 10 câu kiến thức, 10 câu thuật ngữ và 30 giây nói tiếng Anh. <b>Không ghi tên.</b> Em chỉ cần lớp và một mã bí mật.</p>' +
        '<fieldset class="stg__fs"><legend>Lần đo</legend><label class="stg__chip"><input type="radio" name="pp-ph" value="truoc" checked> <span>Trước khi học</span></label><label class="stg__chip"><input type="radio" name="pp-ph" value="sau"> <span>Sau khi học</span></label></fieldset>' +
        '<label class="stg__sel"><span>Lớp</span><input data-pp-cls maxlength="12" placeholder="Ví dụ: 9A"></label>' +
        '<label class="stg__sel"><span>Mã bí mật (lần Sau: nhập lại mã của lần Trước)</span><input data-pp-code maxlength="8" value="' + newCode() + '" autocapitalize="characters"></label>' +
        '<p class="shp__note">Ghi mã này vào vở. Thầy cô chỉ thấy mã, không thấy tên em.</p>' +
        '<p class="ilab-warn" data-pp-msg role="status"></p><button type="button" class="btn btn--primary ln-mic" data-pp-start>Bắt đầu</button></section>');
      return;
    }
    const qs = Q();
    if (T.i < qs.length) {
      const q = qs[T.i], part = T.i < KNOW.length ? 'Kiến thức' : 'Thuật ngữ';
      page(app, nav, '<section class="ln"><p class="ln-k">' + part + ' · Câu ' + (T.i + 1) + ' / ' + qs.length + '</p><p class="ln-en">' + esc(q[0]) + '</p>' +
        '<div class="pp-opts">' + q[1].map((o, k) => '<button type="button" class="ilab-opt pp-o" data-pp-ans="' + k + '" aria-pressed="' + (T.a[T.i] === k) + '">' + 'ABCD'.charAt(k) + '. ' + esc(o) + '</button>').join('') + '</div>' +
        '<nav class="ln-nav">' + (T.i ? '<button type="button" class="btn" data-pp-go="-1">← Câu trước</button>' : '<span></span>') + '<button type="button" class="btn btn--primary" data-pp-go="1"' + (T.a[T.i] == null ? ' disabled' : '') + '>Câu sau →</button></nav></section>');
      return;
    }
    if (!T.done) {
      page(app, nav, '<section class="ln"><p class="ln-k">Phần nói · 30 giây</p><p class="ln-vi">' + esc(PROMPT.vi) + '</p><p class="ln-ex" lang="en">' + esc(PROMPT.en) + '</p>' +
        '<div class="ln-b"><button type="button" class="btn btn--primary" data-pp-rec>🎙 Nói 30 giây</button><button type="button" class="btn" data-pp-stop disabled>⏹ Dừng</button></div><p class="sc-live" data-pp-timer role="status"></p><div data-pp-audio></div>' +
        '<fieldset class="stg__fs"><legend>Người chấm phần nói</legend><label class="stg__chip"><input type="radio" name="pp-by" value="gv"' + (T.by === 'gv' ? ' checked' : '') + '> <span>Thầy cô chấm</span></label><label class="stg__chip"><input type="radio" name="pp-by" value="hs"' + (T.by === 'hs' ? ' checked' : '') + '> <span>Em tự chấm</span></label></fieldset>' +
        RUBRIC.map((r) => '<fieldset class="ilab-self"><legend>' + esc(r[1]) + '</legend>' + [0, 1, 2].map((v) => '<label class="ilab-chip"><input type="radio" name="pp-r-' + r[0] + '" data-pp-r="' + r[0] + '" value="' + v + '"' + (T.r[r[0]] === v ? ' checked' : '') + '><span>' + v + ' điểm</span></label>').join('') + '</fieldset>').join('') +
        '<p class="shp__note">Bản ghi chỉ nằm trên máy này để nghe lại khi chấm, không lưu, không gửi đi.</p>' +
        '<nav class="ln-nav"><button type="button" class="btn" data-pp-go="-1">← Câu trước</button><button type="button" class="btn btn--primary" data-pp-finish>Xem kết quả</button></nav></section>');
      return;
    }
    const code = encode(T.res);
    page(app, nav, '<section class="ln"><p class="ln-en">Xong rồi!</p><p>Kiến thức: <b>' + T.res.k + '/10</b> · Thuật ngữ: <b>' + T.res.t + '/10</b> · Nói: <b>' + (T.res.s == null ? 'chưa chấm' : T.res.s + '/8') + '</b></p>' +
      '<p>Gửi mã dưới đây cho thầy cô (mã không có tên em):</p><textarea class="tarea" rows="3" readonly data-pp-out>' + esc(code) + '</textarea>' +
      '<div class="ilab-nav"><button type="button" class="btn btn--primary" data-pp-copy>Sao chép mã</button><button type="button" class="btn" data-pp-new>Làm bài đo mới</button></div></section>');
  }
  let rec = null, tick = 0;
  document.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target : null; if (!t || !t.closest('.ppg')) return;
    const msg = $('[data-pp-msg]');
    if (t.closest('[data-pp-start]')) {
      const cls = ($('[data-pp-cls]').value || '').trim().toUpperCase(), code = ($('[data-pp-code]').value || '').trim().toUpperCase();
      if (!/^[0-9A-ZÀ-Ỹ .\-]{1,12}$/i.test(cls)) { msg.textContent = 'Nhập tên lớp, ví dụ 9A (không ghi tên em).'; return; }
      if (!/^[A-Z0-9]{4,8}$/.test(code)) { msg.textContent = 'Mã bí mật gồm 4–8 chữ cái hoặc số.'; return; }
      const ph = (document.querySelector('input[name="pp-ph"]:checked') || {}).value || 'truoc';
      T = { cls, code, phase: ph, i: 0, a: {}, r: {}, by: 'gv', done: false };
      window.dispatchEvent(new HashChangeEvent('hashchange')); return;
    }
    if (t.closest('[data-pp-new]')) { T = null; window.dispatchEvent(new HashChangeEvent('hashchange')); return; }
    const an = t.closest('[data-pp-ans]'); if (an && T) { T.a[T.i] = Number(an.dataset.ppAns); window.dispatchEvent(new HashChangeEvent('hashchange')); return; }
    const go = t.closest('[data-pp-go]'); if (go && T && !go.disabled) { T.i = Math.max(0, T.i + Number(go.dataset.ppGo)); window.dispatchEvent(new HashChangeEvent('hashchange')); return; }
    if (t.closest('[data-pp-rec]') && navigator.mediaDevices && window.MediaRecorder) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then((st) => {
        const ch = []; rec = new MediaRecorder(st); rec.ondataavailable = (ev) => ch.push(ev.data);
        let left = 30; const tm = $('[data-pp-timer]'); if (tm) tm.textContent = '🎙 Còn ' + left + ' giây';
        clearInterval(tick); tick = setInterval(() => { left--; if (tm) tm.textContent = '🎙 Còn ' + left + ' giây'; if (left <= 0 && rec && rec.state === 'recording') rec.stop(); }, 1000);
        rec.onstop = () => { clearInterval(tick); st.getTracks().forEach((x) => x.stop()); const a = $('[data-pp-audio]'); if (a) a.innerHTML = '<audio controls src="' + URL.createObjectURL(new Blob(ch)) + '"></audio>'; if (tm) tm.textContent = 'Đã ghi xong. Nghe lại rồi chấm theo 4 tiêu chí.'; const sb = $('[data-pp-stop]'); if (sb) sb.disabled = true; };
        rec.start(); const sb = $('[data-pp-stop]'); if (sb) sb.disabled = false;
      }).catch(() => { const tm = $('[data-pp-timer]'); if (tm) tm.textContent = 'Không dùng được micro. Em nói trực tiếp với thầy cô, thầy cô chấm theo 4 tiêu chí.'; });
      return;
    }
    if (t.closest('[data-pp-stop]') && rec && rec.state === 'recording') { rec.stop(); return; }
    if (t.closest('[data-pp-finish]') && T) {
      const qs = Q(); let k = 0, tt = 0;
      qs.forEach((q, i) => { if (T.a[i] === q[2]) { if (i < KNOW.length) k++; else tt++; } });
      const scored = RUBRIC.every((r) => T.r[r[0]] != null);
      T.res = { code: T.code, cls: T.cls, phase: T.phase, k, t: tt, s: scored ? RUBRIC.reduce((a, r) => a + T.r[r[0]], 0) : null, by: T.by, date: new Date().toISOString().slice(0, 10) };
      const all = rd('sgk.prepost', []); all.push(T.res); wr('sgk.prepost', all);
      T.done = true; window.dispatchEvent(new HashChangeEvent('hashchange')); return;
    }
    if (t.closest('[data-pp-copy]')) { const o = $('[data-pp-out]'); o.select(); try { document.execCommand('copy'); } catch (er) { /* bỏ qua */ } t.closest('[data-pp-copy]').textContent = 'Đã sao chép'; }
  });
  document.addEventListener('change', (e) => {
    const t = e.target; if (!T || !t.closest || !t.closest('.ppg')) return;
    if (t.dataset.ppR) T.r[t.dataset.ppR] = Number(t.value);
    if (t.name === 'pp-by') T.by = t.value;
  });
  window.addEventListener('hashchange', () => { if (!/^#\/bai-do/.test(location.hash) && T && T.done) T = null; });

  /* ---------- GIÁO VIÊN: tổng hợp ẩn danh ---------- */
  function teacher(app, nav) {
    const rows = rd('sgk.prepostCodes', []), A = aggregate(rows);
    const cls = Array.from(new Set(A.map((a) => a.cls)));
    app.innerHTML = nav(null) + '<main id="main" class="lessons ppg-t"><header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="#/">Góc giáo viên</a></nav><h1 class="lessons__title"><span class="vi">Đo trước – sau</span></h1></header>' +
      '<p class="shp__note">Học sinh làm bài ở <b>#/bai-do</b> rồi gửi mã kết quả (bắt đầu bằng DO1.). Mã không có tên học sinh. Cần sự đồng ý của nhà trường và phụ huynh trước khi thu số liệu; báo cáo cả kết quả không như mong đợi.</p>' +
      '<label class="stg__sel"><span>Dán các mã, mỗi mã một dòng</span><textarea class="tarea" rows="4" data-pp-paste placeholder="DO1.eyJjIjoi…"></textarea></label>' +
      '<div class="ilab-nav"><button type="button" class="btn btn--primary" data-pp-addcodes>Thêm vào bảng</button>' + (rows.length ? '<button type="button" class="btn" data-pp-csv>⬇ Xuất CSV ẩn danh</button><button type="button" class="btn" data-pp-clear>Xoá hết</button>' : '') + '</div><p class="ilab-warn" data-pp-tmsg role="status"></p>' +
      (A.length ? '<ul class="mc-s">' + cls.map((c) => {
        const pre = A.find((a) => a.cls === c && a.phase === 'truoc'), post = A.find((a) => a.cls === c && a.phase === 'sau');
        const f = (x, key) => (x && x[key] != null ? x[key] : '—');
        const diff = (key) => (pre && post && pre[key] != null && post[key] != null ? ' (' + (post[key] - pre[key] >= 0 ? '+' : '') + (post[key] - pre[key]).toFixed(1) + ')' : '');
        return '<li class="mc-row"><p class="mc-k"><b>' + esc(c) + '</b> · Trước: ' + (pre ? pre.n : 0) + ' bài · Sau: ' + (post ? post.n : 0) + ' bài</p>' +
          '<p class="mc-d">Kiến thức /10: ' + f(pre, 'k') + ' → ' + f(post, 'k') + diff('k') + '</p><p class="mc-d">Thuật ngữ /10: ' + f(pre, 't') + ' → ' + f(post, 't') + diff('t') + '</p><p class="mc-d">Nói /8: ' + f(pre, 's') + ' → ' + f(post, 's') + diff('s') + '</p></li>';
      }).join('') + '</ul>' : '<p class="shp__note">Chưa có mã nào.</p>') + '</main>';
    window.scrollTo(0, 0);
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target : null; if (!t || !t.closest('.ppg-t')) return;
    if (t.closest('[data-pp-addcodes]')) {
      const lines = ($('[data-pp-paste]').value || '').split(/\s+/).filter(Boolean), rows = rd('sgk.prepostCodes', []);
      let ok = 0, bad = 0, dup = 0;
      lines.forEach((l) => { const r = decode(l); if (!r) { bad++; return; } if (rows.some((x) => x.code === r.code && x.phase === r.phase)) { dup++; return; } rows.push(r); ok++; });
      wr('sgk.prepostCodes', rows); window.dispatchEvent(new HashChangeEvent('hashchange'));
      setTimeout(() => { const m = $('[data-pp-tmsg]'); if (m) m.textContent = 'Đã thêm ' + ok + ' mã' + (dup ? ', bỏ ' + dup + ' mã trùng' : '') + (bad ? ', ' + bad + ' mã không đọc được' : '') + '.'; }, 50);
      return;
    }
    if (t.closest('[data-pp-csv]')) { const b = new Blob([csv(rd('sgk.prepostCodes', []))], { type: 'text/csv;charset=utf-8' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'do-truoc-sau-an-danh.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); return; }
    if (t.closest('[data-pp-clear]') && (!window.confirm || window.confirm('Xoá hết mã đã dán?'))) { wr('sgk.prepostCodes', []); window.dispatchEvent(new HashChangeEvent('hashchange')); }
  });
  window.PrePost = { student, teacher, encode, decode, aggregate, csv, KNOW, terms, RUBRIC };
})();

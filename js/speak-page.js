/* ==========================================================================
   LUYỆN NÓI (#/luyen-noi) — nói vào micro, máy cho biết nói có rõ không. Mỗi màn hình một việc:
     Màn 1  #/luyen-noi                chọn một bộ câu
     Màn 2  #/luyen-noi/<bộ>/<số>       MỘT câu: nghe mẫu → bấm micro nói → xem từ nào máy nghe được
   Nạp SAU speak-check.js, lab-specs.js, teacher.js; TRƯỚC app.js.
   ========================================================================== */
(function () {
  'use strict';
  const SC = window.SpeakCheck;
  if (!SC) return;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const isTeacher = () => !!(window.Roles && window.Roles.isTeacher && window.Roles.isTeacher());
  /* Câu học sinh hay dùng trong lớp (nhóm tự soạn, mức A2). [CẦN GIÁO VIÊN TIẾNG ANH DUYỆT] */
  const STUDENT = [
    ['Can you say that again, please?', 'Thầy/cô nói lại được không ạ?'],
    ['I don\'t understand.', 'Em chưa hiểu.'],
    ['I have a question.', 'Em có một câu hỏi.'],
    ['How do you say this in English?', 'Cái này nói bằng tiếng Anh thế nào ạ?'],
    ['I think the answer is B.', 'Em nghĩ đáp án là B.'],
    ['I agree with you.', 'Mình đồng ý với bạn.'],
    ['I\'m not sure.', 'Em không chắc.'],
    ['Can I work with my partner?', 'Em làm cùng bạn được không ạ?']
  ];
  const LABS = [['inq-tir', 'Phản xạ toàn phần'], ['inq-ohm', 'Định luật Ohm'], ['inq-series', 'Dãy hoạt động hoá học']];
  function sets() {
    const out = [], K = window.LabKit;
    if (isTeacher() && window.Teacher) {
      const P = window.Teacher.phrases();
      window.Teacher.SIT.forEach((s) => { const it = P.filter((p) => p.sits.indexOf(s[0]) >= 0 && p.lv === 'A2').map((p) => ({ en: p.en.replace(/\.\.\./g, '…'), vi: p.vi })); if (it.length) out.push({ id: 'gv-' + s[0], ico: s[1], vi: 'Câu giáo viên: ' + s[2], items: it }); });
    }
    if (K) LABS.forEach(([id, name]) => { const sp = K.specs[id]; if (sp && sp.clil) out.push({ id: 'tu-' + id.slice(4), ico: '🔤', vi: 'Từ khoá: ' + name, items: sp.clil.terms.map((t) => ({ en: t.en, vi: t.vi, ipa: t.ipa, ex: t.ex })) }); });
    if (K) { const it = []; LABS.forEach(([id]) => { const sp = K.specs[id]; if (sp && sp.clil) sp.clil.model.forEach((m) => it.push({ en: m, vi: '' })); }); if (it.length) out.push({ id: 'ket-luan', ico: '🧪', vi: 'Câu kết luận thí nghiệm', items: it }); }
    out.push({ id: 'hoc-sinh', ico: '🙋', vi: 'Câu học sinh hay dùng', items: STUDENT.map((x) => ({ en: x[0], vi: x[1] })) });
    return out;
  }
  function head(nav, title, back) {
    return nav(null) + '<main id="main" class="lessons lnpg"><header class="lessons__head"><nav class="crumbs" aria-label="Đường dẫn"><a href="' + back[0] + '">' + esc(back[1]) + '</a></nav>' +
      '<h1 class="lessons__title"><span class="vi">' + esc(title) + '</span></h1></header>';
  }
  /* Màn 1: chọn bộ câu */
  function list(app, nav) {
    /* Câu giao tiếp trong lớp nằm ở #/giao-tiep (thẻ tình huống); trang này chỉ còn câu của thí nghiệm. */
    const S = sets().filter((s) => /^(tu-|ket-luan)/.test(s.id));
    app.innerHTML = head(nav, 'Nói về thí nghiệm', ['#/giao-tiep', 'Luyện nói']) +
      '<p class="shp__note">Chọn một bộ câu. Nghe mẫu, bấm micro và nói — máy cho biết em nói chuẩn đến đâu.</p>' +
      '<ul class="tch">' + S.map((s) => '<li><a class="tch__a" href="#/luyen-noi/' + s.id + '/1"><span class="tch__i" aria-hidden="true">' + s.ico + '</span><span class="tch__t"><b>' + esc(s.vi) + '</b><small>' + s.items.length + ' câu</small></span></a></li>').join('') + '</ul></main>';
  }
  /* Màn 2: một câu */
  function one(app, nav, set, n) {
    const it = set.items[n - 1], total = set.items.length;
    const can = SC.supported(), consented = SC.consent();
    app.innerHTML = head(nav, set.vi, /^(tu-|ket-luan)/.test(set.id) ? ['#/luyen-noi', 'Nói về thí nghiệm'] : ['#/giao-tiep', 'Luyện nói']) +
      '<section class="ln" data-ln>' +
      '<p class="ln-k">' + n + ' / ' + total + '</p>' +
      '<p class="ln-en" lang="en">' + esc(it.en) + '</p>' + SC.vietHTML(it.en) + (it.ipa ? '<p class="ln-ipa">' + esc(it.ipa) + '</p>' : '') + (it.vi ? '<p class="ln-vi">' + esc(it.vi) + '</p>' : '') +
      (it.ex ? '<p class="ln-ex" lang="en">' + esc(it.ex) + '</p>' : '') +
      '<div class="ln-b"><button type="button" class="btn" data-say="' + esc(it.en) + '" data-rate="0.6">🐢 Mẫu chậm</button><button type="button" class="btn" data-say="' + esc(it.en) + '" data-rate="0.9">🔊 Nghe mẫu</button></div>' +
      (can ? (consented ? '' : '<div data-ln-consent>' + SC.consentHTML() + '</div>') +
        '<button type="button" class="btn btn--primary ln-mic" data-sc-say data-sc-target="' + esc(it.en) + '"' + (consented ? '' : ' disabled') + '>🎙 Bấm rồi nói</button>' +
        '<div class="ln-out" data-sc-out aria-live="polite"></div>'
        : '<p class="ilab-warn">' + esc(SC.errText('unsupported')) + '</p><div class="ln-b"><button type="button" class="btn btn--primary" data-ln-rec>🎙 Ghi âm</button><button type="button" class="btn" data-ln-stop disabled>⏹ Dừng</button></div><div class="ln-out" data-ln-play></div>') +
      '<nav class="ln-nav" aria-label="Câu khác">' + (n > 1 ? '<a class="btn" href="#/luyen-noi/' + set.id + '/' + (n - 1) + '">← Câu trước</a>' : '<span></span>') +
      (n < total ? '<a class="btn btn--primary" href="#/luyen-noi/' + set.id + '/' + (n + 1) + '">Câu sau →</a>' : '<a class="btn btn--primary" href="#/luyen-noi">Xong bộ này ✓</a>') + '</nav></section></main>';
    const box = $('[data-ln]', app);
    SC.bind(box);
    /* Máy nhận dạng ngay trên máy: không cần hỏi đồng ý gửi giọng nói đi. */
    SC.localMode('en-US').then((m) => { if (m === 'available') { const c = $('[data-ln-consent]', box); if (c) c.remove(); const b = $('[data-sc-say]', box); if (b) { b.disabled = false; b.dataset.local = '1'; } } });
    box.addEventListener('change', (e) => { if (e.target.matches('[data-sc-ok]')) { const b = $('[data-sc-say]', box); if (b) b.disabled = !e.target.checked; } });
    bindRec(box);
  }
  /* Không có nhận dạng: ghi âm trong bộ nhớ, nghe lại cạnh mẫu, không lưu. */
  function bindRec(box) {
    let rec = null, url = null;
    box.addEventListener('click', (e) => {
      if (e.target.closest('[data-ln-rec]')) {
        if (!navigator.mediaDevices || !window.MediaRecorder) { $('[data-ln-play]', box).innerHTML = '<p class="ilab-warn">Máy này không ghi âm được trong trình duyệt.</p>'; return; }
        navigator.mediaDevices.getUserMedia({ audio: true }).then((st) => {
          const ch = []; rec = new MediaRecorder(st); rec.ondataavailable = (ev) => ch.push(ev.data);
          rec.onstop = () => { st.getTracks().forEach((t) => t.stop()); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob(ch)); $('[data-ln-play]', box).innerHTML = '<p>Bản ghi của em (chỉ trên máy này):</p><audio controls src="' + url + '"></audio>'; $('[data-ln-stop]', box).disabled = true; };
          rec.start(); $('[data-ln-stop]', box).disabled = false; setTimeout(() => { if (rec && rec.state === 'recording') rec.stop(); }, 15000);
        }).catch(() => { $('[data-ln-play]', box).innerHTML = '<p class="ilab-warn">' + esc(SC.errText('not-allowed')) + '</p>'; });
      }
      if (e.target.closest('[data-ln-stop]') && rec && rec.state === 'recording') rec.stop();
    });
  }
  function render(parts, app, nav) {
    if (!parts[1]) { list(app, nav); return true; }
    const set = sets().find((s) => s.id === parts[1]);
    if (!set) { list(app, nav); return true; }
    const n = Math.min(set.items.length, Math.max(1, Number(parts[2]) || 1));
    one(app, nav, set, n);
    return true;
  }
  window.SpeakPage = { render, sets, STUDENT };
})();

/* ==========================================================================
   NÓI ĐỂ DỊCH  ·  #/giao-tiep/phien  (Luyện nói, Đợt 1)
   Nói hoặc gõ một câu → tìm trong thư viện câu có sẵn → đọc bằng tiếng kia, phụ đề chạy theo → Nói thử: đọc lại, máy chấm phần trăm và đánh dấu từ chưa đúng.
   - Đây là phiên dịch: không trả lời câu hỏi, không bịa bản dịch (js/phien-dich.js).
   - Không ghi âm, không gửi câu nói lên máy chủ EduVerse. Chỉ lưu câu khi người dùng bấm "Lưu câu này".
   - Hai khoá lưu, chỉ trên máy này, không đồng bộ: eduverse.dich (tốc độ, phụ đề, cách gọi, âm báo), eduverse.cau (tối đa 30 câu).
   - Luồng: cho → nghe → dich → doc → xong; từ đâu cũng sang được "loi" rồi về "cho". Mỗi lượt có một mã số tăng dần,
     kết quả về trễ của lượt cũ bị bỏ. Không bao giờ vừa nghe vừa đọc.
   ========================================================================== */
(function () {
  'use strict';
  const P = window.PhienDich, SC = window.SpeakCheck;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KD = 'eduverse.dich', KC = 'eduverse.cau', TOI_DA = 30;
  const doc1 = (k, m) => { try { return JSON.parse(window.localStorage.getItem(k) || 'null') || m; } catch (e) { return m; } };
  const ghi1 = (k, v) => { try { window.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const nho = () => { const o = doc1(KD, {}); return { toc: o.toc >= 70 && o.toc <= 130 ? o.toc : 100, pd: ['song', 'en', 'vi', 'an'].indexOf(o.pd) >= 0 ? o.pd : 'song', goi: o.goi === 'thầy' ? 'thầy' : 'cô', am: o.am || {}, chinh: o.chinh || {} }; };
  const datNho = (f) => { const o = nho(); f(o); ghi1(KD, o); };
  const cauLuu = () => doc1(KC, []).filter((c) => c && c.en && c.vi).slice(0, TOI_DA);

  const I = {
    mic: '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', loa: '<path fill="currentColor" stroke="none" d="M3 9v6h4l5 4V5L7 9z"/><path d="M15.500 8.500a5 5 0 0 1 0 7M18 6a8.500 8.500 0 0 1 0 12"/>', dung: '<rect x="6" y="6" width="12" height="12" rx="2.500" fill="currentColor" stroke="none"/>',
    luu: '<path d="M6 4h12v16l-6-4-6 4z"/>', xoa: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', but: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', sau: '<path d="M9 5l7 7-7 7"/>'
  };
  const ic = (k) => '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">' + I[k] + '</svg>';
  const DAO = '<div class="nd-dao" aria-hidden="true"><svg viewBox="0 0 1200 170" preserveAspectRatio="none"><path class="d1" d="M0 170V120c28-6 40-62 74-66 30-3 34 48 70 52 26 3 40-30 66-30 34 0 40 44 86 46v48zM820 170v-40c34-4 40-78 88-80 44-2 46 58 82 62 24 3 34-26 60-24 40 3 46 40 150 46v36z"/><path class="d2" d="M180 170v-26c30-2 38-52 78-54 36-2 46 44 84 48 60 6 90 2 118 32zM640 170c10-26 40-22 60-30 26-10 28-46 60-46 36 0 40 44 78 48 40 4 60 2 84 28z"/></svg><i class="nd-song"></i></div>';
  const lv = (k) => (window.HinhVe ? window.HinhVe.canh(k, 'nd-lv') : '');

  /* ---------- Bốn âm báo, tự tạo bằng mã (Web Audio): giọt nước và tiếng gảy mềm, thang năm âm ---------- */
  let AC = null;
  function am(kieu, bat) {
    const C = window.AudioContext || window.webkitAudioContext; if (!bat || !C) return Promise.resolve();
    try { AC = AC || new C(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return Promise.resolve(); }
    const t = AC.currentTime + 0.01, not = (f1, f2, luc, dai, to, loai) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = loai || 'sine'; o.frequency.setValueAtTime(f1, t + luc); if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + luc + dai * 0.7); g.gain.setValueAtTime(0.0001, t + luc); g.gain.exponentialRampToValueAtTime(to, t + luc + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + luc + dai); o.connect(g); g.connect(AC.destination); o.start(t + luc); o.stop(t + luc + dai + 0.02); };
    const dai = { nghe: 0.14, xong: 0.14, ro: 0.58, lai: 0.24 }[kieu];
    if (kieu === 'nghe') not(430, 860, 0, 0.14, 0.10); else if (kieu === 'xong') not(820, 410, 0, 0.14, 0.09); else if (kieu === 'lai') not(294, 294, 0, 0.24, 0.09, 'triangle'); else [[440, 0], [587.3, 0.14], [659.3, 0.28]].forEach((n) => not(n[0], n[0], n[1], 0.3, 0.09, 'triangle'));
    return new Promise((k) => window.setTimeout(k, dai * 1000 + 40));   /* phát xong mới mở micro hoặc đọc câu */
  }

  /* ---------- Lời báo lỗi: nói rõ việc cần làm; ô gõ chữ luôn còn ---------- */
  const UA = () => navigator.userAgent || '', iOS = () => /iPhone|iPad|iPod/.test(UA()) || (/Macintosh/.test(UA()) && navigator.maxTouchPoints > 1), trongApp = () => /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram/i.test(UA());
  function loiNghe(m) {
    if (/unsupported|not-allowed|service-not-allowed|audio-capture/.test(m)) {
      if (trongApp()) return { t: 'Đang mở trong Zalo hoặc Facebook', v: 'Micro không chạy ở đây. Bấm dấu ba chấm ở góc màn hình, chọn “Mở bằng trình duyệt”. Hoặc gõ câu ở dưới.', go: 1 };
      if (iOS() && navigator.standalone) return { t: 'iPhone chưa cho nghe từ biểu tượng này', v: 'Chạm ô gõ, rồi bấm micro trên bàn phím để nói. Hoặc mở trang này bằng Safari.', go: 1 };
    }
    if (m === 'not-allowed') return { t: 'Micro đang bị chặn', v: iOS() ? 'Bấm nút bên trái địa chỉ trang trong Safari, chọn Cài đặt trang web, Micro, Cho phép. Rồi bấm Thử lại.' : 'Bấm biểu tượng bên trái địa chỉ trang trong Chrome, chọn Quyền, Micro, Cho phép. Rồi bấm Thử lại.', lai: 1 };
    if (m === 'unsupported' || m === 'service-not-allowed' || m === 'language-not-supported') return { t: 'Trình duyệt này chưa nghe được giọng nói', v: 'Chạm ô gõ, rồi bấm micro trên bàn phím điện thoại để nói. Hoặc gõ chữ.', go: 1 };
    if (m === 'network') return { t: 'Đang mất mạng', v: 'Nghe giọng nói thường cần mạng. Gõ câu và tra thư viện thì không cần.', lai: 1, go: 1 };
    if (m === 'audio-capture') return { t: 'Không tìm thấy micro', v: 'Kiểm tra micro hoặc tai nghe, rồi thử lại. Hoặc gõ câu ở dưới.', lai: 1 };
    if (m === 'busy') return { t: 'Micro đang bận', v: 'Đợi vài giây rồi thử lại.', lai: 1 };
    return { t: 'Chưa nghe rõ', v: iOS() ? 'Thử lại, đưa máy gần miệng hơn. Nếu micro sáng mà không ra chữ, dùng micro trên bàn phím.' : 'Thử lại, đưa máy gần miệng và nói to hơn một chút.', lai: 1 };
  }
  const caiGiong = (tieng) => { const T = tieng === 'vi' ? 'tiếng Việt' : 'tiếng Anh'; return 'Máy chưa đọc được giọng ' + T + '. ' + (iOS() ? 'Vào Cài đặt, Trợ năng, Nội dung được đọc, Giọng nói, tải giọng ' + T + '.' : 'Vào Cài đặt, tìm “Chuyển văn bản thành giọng nói”, tải giọng ' + T + '.') + ' Phụ đề vẫn dùng được.'; };

  function mo(H, parts) {
    let luot = 0, tt = 'cho', song = true, ctl = null, tatDoc = null, hen = [], view = 'cho', viewCu = '', kq = null, lang0 = 'vi', them = false, luyen = null;
    const vai = () => window.Talk.vai(), O = (l) => ({ lang: l, vai: vai(), goi: nho().goi }), amBat = () => { const a = nho().am[vai()]; return a === undefined ? vai() === 'em' : a; };
    const sau = (f, ms) => { const t = window.setTimeout(f, ms); hen.push(t); return t; }, bao = (s) => { const e = $('[data-nd-bao]'); if (e) e.textContent = s; };
    /* Dừng mọi việc đang chạy và mở lượt mới */
    const moi = () => { luot++; hen.forEach(window.clearTimeout); hen = []; if (ctl) { ctl.daHuy = true; if (ctl.huy) ctl.huy(); ctl = null; } if (tatDoc) { const f = tatDoc; tatDoc = null; f(); } return luot; };

    function khung(inner, cls) {
      H.app.innerHTML = H.nav(null) + '<main id="main" class="tk nd ' + (cls || '') + '"><header class="nd-h"><a class="tk__back" href="#/giao-tiep/' + vai() + '" aria-label="Quay lại Luyện nói">‹</a><h1>' + (view === 'luyen' ? 'Nói thử' : 'Nói để dịch') + '</h1>' + (view === 'luyen' ? '' : doiTieng()) + '</header>' + inner + '<p class="sr-only" role="status" aria-live="polite" data-nd-bao></p>' + DAO + '</main>';
      if (view !== viewCu) { viewCu = view; window.scrollTo(0, 0); }
      const m = $('.nd'); m.onclick = bam; m.addEventListener('input', go); m.addEventListener('change', tha); m.addEventListener('submit', (e) => { e.preventDefault(); const v = $('#nd-go').value.trim(); if (v) dich([v], lang0); });
    }
    const nut = (a, chu, cls, them2) => '<button type="button" class="nz__b ' + (cls || '') + '" data-a="' + a + '"' + (them2 || '') + '>' + chu + '</button>';
    const doi = (nhan, ten, ds, dang) => '<div class="nd-chon" role="group" aria-label="' + nhan + '"><span>' + nhan + '</span>' + ds.map((d) => '<button type="button" data-' + ten + '="' + d[0] + '" aria-pressed="' + (d[0] === dang) + '">' + d[1] + '</button>').join('') + '</div>';
    /* Cảnh chính: một tấm bảng màu biển, linh vật đứng trên sóng ngay dưới bảng */
    const bang = (than, hinh, cls) => '<section class="nd-canh ' + (cls || '') + '"><div class="nd-bang">' + than + '</div><div class="nd-bien">' + lv(hinh) + '<i></i></div></section>';
    /* Một nút nhỏ, một chạm đổi tiếng sẽ nói: VI (nói tiếng Việt) hoặc EN (nói tiếng Anh) */
    const doiTieng = () => '<button type="button" class="nd-doi nd-m--' + lang0 + '" data-a="doi-tieng" aria-label="Đang nói ' + TEN[lang0] + '. Chạm để đổi sang ' + KIA[lang0] + '"><span' + (lang0 === 'vi' ? ' class="on"' : '') + '>VI</span><span' + (lang0 === 'en' ? ' class="on"' : '') + '>EN</span></button>';
    const oGo = () => '<form class="nd-go"><label class="sr-only" for="nd-go">Hoặc gõ câu ở đây</label><input id="nd-go" type="text" autocomplete="off" autocapitalize="sentences" enterkeyhint="go" maxlength="200" placeholder="Hoặc gõ câu ở đây"><button type="submit" class="nz__b">Dịch</button></form>';
    const TEN = { vi: 'tiếng Việt', en: 'tiếng Anh' }, KIA = { vi: 'tiếng Anh', en: 'tiếng Việt' };
    const viDu = () => (lang0 === 'en' ? 'May I go out?' : vai() === 'thay' ? 'Các em mở sách trang 10' : 'Em chưa hiểu ạ');
    const micTo = () => '<button type="button" class="nd-to nd-m--' + lang0 + '" data-nghe="' + lang0 + '"><span>' + ic('mic') + '</span><b>Bấm rồi nói ' + TEN[lang0] + '</b></button>';
    const hinhVai = () => (vai() === 'thay' ? 'chao' : 'linhvat');   /* vai đã chọn ở trang Luyện nói; giáo viên thì linh vật đeo kính */
    const bien = (hinh) => '<div class="nd-bien nd-bien--to">' + lv(hinh) + '<i></i></div>';

    /* ---------- Màn hình chờ: linh vật và một nút micro. Ô gõ chỉ hiện khi micro không dùng được hoặc khi sửa câu ---------- */
    function cho(loi, giuChu) {
      view = 'cho'; tt = loi ? 'loi' : 'cho';
      const coGo = !!loi || giuChu !== undefined;
      khung(bien(loi ? 'co-gang' : hinhVai()) + (loi ? '<div class="nd-loi" role="alert"><b>' + esc(loi.t) + '</b><p>' + esc(loi.v) + '</p></div>' : '') + micTo() + (coGo ? oGo() : ''), 'nd--cho');
      if (giuChu) $('#nd-go').value = giuChu; if (loi) { bao(loi.t + '. ' + loi.v); $('.nd-to b').textContent = loi.lai ? 'Thử lại' : 'Bấm rồi nói ' + TEN[lang0]; if (loi.go) $('#nd-go').focus(); }
    }
    /* ---------- Nghe một câu ---------- */
    async function nghe(tieng) {
      lang0 = tieng; const l = moi(), tag = tieng === 'vi' ? 'vi-VN' : 'en-US';
      try {
        if (!SC || !SC.supported()) throw new Error('unsupported');
        if (navigator.onLine === false && !(await SC.localMode(tag)).startsWith('avail')) throw new Error('network');
        view = 'nghe'; tt = 'nghe';
        khung(bien(hinhVai()) + '<div class="nd-man"></div><section class="nd-tam2 nd-m--' + tieng + '" role="dialog" aria-label="Đang nghe"><div class="nd-gon" aria-hidden="true"><i></i><i></i><i></i><span>' + ic('mic') + '</span></div><p class="nd-nhac" data-nd-nhac>Đang nghe… hãy nói</p><p class="nd-vd">Nói bằng ' + TEN[tieng] + ', ví dụ: “' + viDu() + '”</p><p class="nd-tam" data-nd-tam lang="' + tieng + '"></p>' + nut('noi-xong', 'Xong', 'nz__b--ch') + '<p class="nd-rieng">' + SC.noiRo + '</p></section>', 'nd--nghe');
        bao('Đang nghe'); await am('nghe', amBat()); if (l !== luot) return;
        const c = ctl = {}, r = await SC.listen({ motCau: true, lang: tag, ctl: c, onTick: (t) => { if (l !== luot) return; const e = $('[data-nd-tam]'), n = $('[data-nd-nhac]'); if (e && t.text) e.textContent = t.text; if (n && !t.text && t.im > 6000) n.textContent = 'Nói to hơn một chút nhé'; } });
        if (l !== luot) return; ctl = null; await am('xong', amBat()); if (l !== luot) return; dich(r.alts, tieng);
      } catch (e) { if (l !== luot || !song || e.message === 'aborted') return; ctl = null; am('lai', amBat()); cho(loiNghe(e.message)); }
    }

    /* ---------- Dịch ---------- */
    function dich(ds, tieng) {
      const l = moi(); lang0 = tieng; tt = 'dich'; view = 'dich';
      khung(bang('<p class="nd-tam" data-nd-tam lang="' + tieng + '"></p><p class="nd-nghi">Đang tìm câu…</p><div class="nd-con nd-dich--' + tieng + '" aria-hidden="true"><i></i></div>', 'hoi-gv')); $('[data-nd-tam]').textContent = '“' + ds[0] + '”';
      sau(() => { if (l !== luot) return; const c = P.chonNghe(ds, O(tieng), window.Talk.thuVien()); kq = { nghe: c.nghe, lang: tieng, ok: c.r.ok, en: c.r.en, vi: c.r.vi, kia: c.r.kia, gan: c.r.ok ? [] : P.ganGiong(c.nghe, O(tieng), window.Talk.search) }; them = false; ketQua(true); }, 420);
    }

    /* ---------- Kết quả ---------- */
    /* Một dòng phụ đề, mỗi từ một ô để làm sáng theo giọng; từ tiếng Anh chạm được để nghe riêng */
    function dong(el, text, tieng) {
      el.textContent = ''; el.lang = tieng;
      text.split(/\s+/).filter(Boolean).forEach((w, i) => { if (i) el.appendChild(document.createTextNode(' ')); const s = document.createElement(tieng === 'en' ? 'button' : 'span'); s.className = 'nd-t'; s.textContent = w; if (tieng === 'en') { s.type = 'button'; s.dataset.tu = w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}']+$/gu, ''); } el.appendChild(s); });
      const n = document.createElement('i'); n.className = 'nd-nuoc'; n.setAttribute('aria-hidden', 'true'); el.appendChild(n);
    }
    const nhanToc = (t, tieng) => P.vung(t) + (tieng === 'vi' ? '' : ', ' + t + ' từ/phút');
    const thanhToc = (tieng) => { const t = nho().toc; return '<div class="nd-toc" data-tieng="' + tieng + '" style="--p:' + (t - 70) / 60 + '"><p><label for="nd-toc">Tốc độ đọc</label><output for="nd-toc" data-nd-toc>' + nhanToc(t, tieng) + '</output></p><div class="nd-toc__k"><svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 11c30-1 40 1 60 0s26-3 40 0 22 5 34 0 18-7 28 0 16 8 24 0 14-9 21 0 13 9 19 0 12-10 17 0 11 10 16 0 10-10 14 0 9 10 13 0 8-9 14 0"/></svg><input id="nd-toc" type="range" min="70" max="130" step="5" value="' + t + '" aria-valuetext="' + nhanToc(t, tieng).replace('từ/phút', 'từ mỗi phút') + '"><i aria-hidden="true"></i></div><p class="nd-toc__d" aria-hidden="true"><span>Chậm</span><span>Nhanh</span></p></div>'; };
    function ketQua(docNgay) {
      view = 'kq'; tt = 'xong'; const o = nho(), dich2 = kq.lang === 'vi' ? 'en' : 'vi';
      const khac = '<div class="nd-khac">' + nut('cau-khac', 'Nói câu khác', 'nz__b--ch') + '</div>';
      if (!kq.ok) {
        khung(bang('<p class="nd-chua">Chưa có câu này trong thư viện</p><p class="nd-vua"><span data-nd-nguon lang="' + kq.lang + '"></span></p>', 'co-gang') + '<section class="nd-kq"><div class="nd-hang nd-hang--1">' + nut('sua', ic('but') + 'Sửa câu này') + '</div>' + (kq.gan.length ? '<h3>Câu gần giống, chạm để nghe</h3><ul class="nd-gan">' + kq.gan.map((g, i) => '<li><button type="button" data-gan="' + i + '"><b lang="en">' + esc(P.gach(g.en, o.goi)) + '</b><span>' + esc(P.gach(g.vi, o.goi)) + '</span></button></li>').join('') + '</ul>' : '<p class="nd-goi">Thử nói câu ngắn hơn.</p>') + '</section>' + khac);
        $('[data-nd-nguon]').textContent = kq.nghe; bao('Chưa có câu này trong thư viện'); return;
      }
      khung(bang('<p class="nd-lon nd-lon--' + dich2 + '" data-dong="' + dich2 + '" data-nd-lon></p><p class="nd-an">Phụ đề đang ẩn. Nghe rồi đoán nhé.</p><p class="nd-vua" data-dong="' + kq.lang + '"><span data-nd-nguon lang="' + kq.lang + '"></span><button type="button" class="nd-sua" data-a="sua" aria-label="Sửa câu vừa nói">' + ic('but') + '</button></p>', hinhVai(), 'pd-' + o.pd) +
        '<section class="nd-kq pd-' + o.pd + '">' + (kq.kia ? '<p class="nd-kia">Cũng có thể là: <button type="button" data-a="kia" lang="en">' + esc(kq.kia.en) + '</button></p>' : '') + '<div class="nd-doc" data-nd-doc></div>' +
        '<div class="nd-ba">' + nut('nghe-lai', ic('loa') + '<span>Nghe lại</span>', 'nd-o1') + nut('noi-thu', ic('mic') + '<span>Nói thử</span>', 'nd-o2') + nut('luu', ic('luu') + '<span>' + (daLuu(kq.en) ? 'Đã lưu' : 'Lưu câu này') + '</span>', 'nd-o3', daLuu(kq.en) ? ' disabled' : '') + '</div>' +
        '<details class="nd-them"' + (them ? ' open' : '') + '><summary>Thêm</summary><div>' + thanhToc(dich2) + doi('Phụ đề', 'pd', [['song', 'Song ngữ'], ['en', 'Chỉ tiếng Anh'], ['vi', 'Chỉ tiếng Việt'], ['an', 'Ẩn']], o.pd) + doi('Giọng', 'giong', [['en-GB', 'Anh – Anh'], ['en-US', 'Anh – Mỹ']], window.GiongDoc.giong()) + doi('Gọi giáo viên là', 'goi', [['thầy', 'thầy'], ['cô', 'cô']], o.goi) + doi('Tiếng báo khi nghe', 'am', [['1', 'Bật'], ['0', 'Tắt']], amBat() ? '1' : '0') + '</div></details></section>' + khac);
      $('[data-nd-nguon]').textContent = kq.nghe; dong($('[data-nd-lon]'), kq[dich2], dich2);
      $('.nd-them').ontoggle = (e) => { them = e.target.open; };
      if (docNgay) docKq();
    }
    const daLuu = (en) => cauLuu().some((c) => c.en === en);

    /* ---------- Đọc, phụ đề chạy theo ---------- */
    /* Đọc một câu trên một dòng phụ đề. Trả Promise: 'xong' | 'bo' | mã lỗi */
    async function docCau(text, tieng, el, toc) {
      const l = luot, T = $$('.nd-t', el), t = toc || nho().toc, cham = tieng === 'en' && t <= 85 && P.soTu(text) > 8, dai = P.uocLuong(text, t, tieng).het > 12;
      const C = cham ? P.chiaCum(text) : dai ? (text.match(/[^.!?]+[.!?]*/g) || [text]).map((s) => s.trim()) : [text]; let off = 0;
      const sang = (i) => { if (l !== luot || !T[i]) return; T.forEach((x, k) => { x.classList.toggle('da', k < i); x.classList.toggle('dang', k === i); }); const r = T[i].getBoundingClientRect(), b = el.getBoundingClientRect(); el.style.setProperty('--x', r.left - b.left + r.width / 2 + 'px'); el.style.setProperty('--y', r.bottom - b.top + 'px'); };
      el.classList.add('dang-doc');
      const tat = () => { el.classList.remove('dang-doc'); T.forEach((x) => x.classList.remove('da', 'dang')); };
      for (let i = 0; i < C.length; i++) {
        const goc = off, n = P.soTu(C[i]); off += n; let H1 = [];
        const ma = await new Promise((k) => {
          let luc = 0, giong = '', that = false; const heSo = (v) => (tieng === 'en' ? nho().chinh[v] || 1 : 1);
          const rate = P.rate(t, tieng, heSo(nho().chinh.cuoi ? nho().chinh.cuoi : ''));
          tatDoc = (() => { const f = window.GiongDoc.doc({ text: C[i], tieng: tieng, rate: rate,
            batDau: (v) => { luc = Date.now(); giong = v; if (l !== luot) return; const u = P.uocLuong(C[i], t, tieng); H1 = u.tu.map((s, j) => sau(() => { if (!that) sang(goc + j); }, s * 1000)); },
            tu: (ki) => { that = true; sang(goc + P.tuThu(C[i], ki)); },
            xong: () => { if (tieng === 'en' && luc && giong && n >= 6 && C.length === 1) { const s = (Date.now() - luc) / 1000, wpm = n / s * 60; if (s > 0.8 && wpm > 40 && wpm < 260) datNho((o) => { o.chinh[giong] = P.chinh(o.chinh[giong], wpm, t); o.chinh.cuoi = giong; }); } k('xong'); },
            loi: (m) => k(m) }); return () => { f(); k('bo'); }; })();
        });
        H1.forEach(window.clearTimeout); if (l !== luot) { tat(); return 'bo'; } tatDoc = null; if (ma !== 'xong') { tat(); return ma; }
        if (i < C.length - 1) { await new Promise((k) => sau(k, 400)); if (l !== luot) { tat(); return 'bo'; } }
      }
      tat(); return 'xong';
    }
    const nutNghe = (dang) => { const b = $('[data-a="nghe-lai"]'); if (b) b.innerHTML = ic(dang ? 'dung' : 'loa') + '<span>' + (dang ? 'Dừng' : view === 'luyen' ? 'Nghe mẫu' : 'Nghe lại') + '</span>'; };
    function baoDoc(m, tieng, lai) {
      const e = $('[data-nd-doc]'); if (!e) return; const thieu = m !== 'chan' || e.dataset.thu === '1';
      e.innerHTML = m === 'chan' && !thieu ? nut(lai, ic('loa') + 'Chạm để nghe', 'nz__b--ch nd-cham') : '<p>' + esc(m === 'khong' ? 'Trình duyệt này chưa đọc thành tiếng được. Hãy mở bằng Chrome hoặc Safari. Phụ đề vẫn dùng được.' : caiGiong(tieng)) + '</p>'; if (m === 'chan') e.dataset.thu = '1';
    }
    async function docKq() {
      const l = moi(), tieng = kq.lang === 'vi' ? 'en' : 'vi', el = $('[data-nd-lon]'); if (!el) return; tt = 'doc'; nutNghe(true); const m = await docCau(kq[tieng], tieng, el); if (l !== luot) return;
      tt = 'xong'; nutNghe(false); if (m === 'xong') { const e = $('[data-nd-doc]'); if (e) e.textContent = ''; } else if (m !== 'bo') baoDoc(m, tieng, 'nghe-lai');
    }
    const docTu = (w) => { moi(); nutNghe(false); tt = 'xong'; window.GiongDoc.doc({ text: P.chuSo(w), tieng: 'en', rate: P.rate(75, 'en'), xong: () => {}, loi: (m) => baoDoc(m, 'en', 'nghe-lai') }); };

    /* ---------- Nói thử: bấm là micro mở, đọc xong máy chấm phần trăm và đánh dấu từ chưa đúng ---------- */
    const IM_LANG = 2200;   /* im lặng chừng này sau khi đã có chữ thì tự chấm */
    function luyenMo(c, ve, noiLuon) { luyen = { c: c, ve: ve }; if (noiLuon) noi(); else sanSang(); }
    const luyenKhung = (than, nutHang) => { view = 'luyen'; khung('<section class="nd-kq nd-luyen">' + than + '<div class="nd-doc" data-nd-doc></div><div class="nd-hang">' + nutHang + '</div></section>', 'nd--luyen'); };
    const nutMau = () => nut('nghe-lai', ic('loa') + '<span>Nghe mẫu</span>', 'n3--xanh'), nutVe = () => nut('ve', 'Quay lại', 'nd-bo'), nghia = () => '<p class="nd-nghia" lang="vi">' + esc(luyen.c.vi) + '</p>';
    function loiNoi(m) {
      const e = loiNghe(m), V = { unsupported: 'Mở EduVerse bằng Chrome hoặc Safari để máy chấm. Vẫn nghe mẫu và đọc theo được.', network: 'Máy chấm giọng nói thường cần mạng. Có mạng rồi thử lại.', 'audio-capture': 'Kiểm tra micro hoặc tai nghe, rồi thử lại.', 'no-speech': 'Thử lại, đưa máy gần miệng và đọc to hơn một chút.' };
      V['service-not-allowed'] = V['language-not-supported'] = V.unsupported;
      return { t: e.t, v: trongApp() && /unsupported|not-allowed|audio-capture/.test(m) ? 'Micro không chạy ở đây. Bấm dấu ba chấm ở góc màn hình, chọn “Mở bằng trình duyệt”.' : V[m] || e.v };
    }
    /* Chờ bấm: chỉ dùng khi mở thẳng bằng địa chỉ (trình duyệt cần một lần chạm mới mở micro) hoặc khi micro lỗi */
    function sanSang(loi) {
      const co = SC && SC.supported(); tt = loi ? 'loi' : 'xong';
      luyenKhung((loi ? '<div class="nd-loi" role="alert"><b>' + esc(loi.t) + '</b><p>' + esc(loi.v) + '</p></div>' : '') + '<p class="nd-lon nd-lon--en" data-nd-lon></p>' + nghia() + (co ? '<button type="button" class="nd-to nd-m--vi" data-a="noi-lai"><span>' + ic('mic') + '</span><b>' + (loi ? 'Thử lại' : 'Bấm rồi đọc câu này') + '</b></button>' : ''), nutMau() + nutVe());
      dong($('[data-nd-lon]'), luyen.c.en, 'en'); if (loi) bao(loi.t + '. ' + loi.v);
    }
    async function noi() {
      const l = moi(), en = luyen.c.en; let cu = '', luc = 0;
      try {
        if (!SC || !SC.supported()) throw new Error('unsupported');
        tt = 'nghe'; luyenKhung('<p class="nd-luot" role="status">Đang nghe… hãy đọc to câu này</p><p class="nd-lon nd-lon--en" lang="en">' + esc(en) + '</p>' + nghia() + '<button type="button" class="nd-xong nd-xong--nho nd-m--vi" data-a="noi-xong"><i></i><i></i><i></i><span>' + ic('mic') + '<b>Đọc xong</b></span></button><p class="nd-tam" data-nd-tam lang="en"></p><p class="nd-rieng">' + SC.noiRo + '</p>', '');
        await am('nghe', amBat()); if (l !== luot) return;
        const c = ctl = {}, r = await SC.listen({ lang: 'en-US', target: en, ctl: c, onTick: (t) => {
          if (l !== luot) return; const e = $('[data-nd-tam]'), gio = Date.now(); if (!luc) luc = gio; if (t.text !== cu) { cu = t.text; luc = gio; if (e) e.textContent = cu; }
          if (gio - luc > (cu ? IM_LANG : 9000) && c.stop) c.stop();
        } });
        if (l !== luot) return; ctl = null; const d = P.chamCau(en, r.alts, SC); await am(d.pct >= 80 ? 'ro' : 'lai', amBat()); if (l !== luot) return; ketNoi(d);
      } catch (e) { if (l !== luot || !song || e.message === 'aborted') return; ctl = null; sanSang(loiNoi(e.message)); }
    }
    function ketNoi(d) {
      tt = 'xong'; const muc = d.pct >= 80 ? 3 : d.pct >= 60 ? 2 : 1, dem = [d.dung + ' từ đúng', d.gan ? d.gan + ' từ gần đúng' : '', d.sai ? d.sai + ' từ chưa đúng' : ''].filter(Boolean).join(', ');
      luyenKhung('<div class="nd-diem nd-diem--' + muc + '" role="status"><div class="nd-diem__so"><b>' + d.pct + '%</b><span>' + (d.pct === 100 ? 'Đúng cả câu!' : muc === 3 ? 'Đọc tốt lắm!' : muc === 2 ? 'Gần đúng rồi' : 'Đọc lại nhé') + '</span></div>' + lv(muc === 3 ? 'chuc-mung' : 'co-gang') + '</div><p class="nd-dem">' + dem + '</p><p class="nd-lon nd-lon--en nd-cham2" data-nd-lon></p>' + nghia() + (d.pct < 100 ? '<p class="nd-goi">Chạm từ được đánh dấu để nghe đọc mẫu.</p>' : '') + '<p class="nd-rieng">Máy nghe được: <i lang="en">“' + esc(d.nghe) + '”</i>. Máy chấm theo từ nghe được, chỉ để tham khảo.</p>',
        nutMau() + nut('noi-lai', ic('mic') + 'Đọc lại', 'n3--do') + nutVe());
      const el = $('[data-nd-lon]'); dong(el, luyen.c.en, 'en'); $$('.nd-t', el).forEach((x, i) => { const k = d.tu[i]; if (!k) return; x.classList.add('c-' + k); if (k !== 'dung') x.setAttribute('aria-label', x.textContent + (k === 'gan' ? ', gần đúng' : ', chưa đúng') + ', chạm để nghe'); });
    }
    async function docMau() { const l = moi(), el = $('[data-nd-lon]'); if (!el) return; tt = 'doc'; nutNghe(true); const m = await docCau(luyen.c.en, 'en', el); if (l !== luot) return; tt = 'xong'; nutNghe(false); if (m !== 'xong' && m !== 'bo') baoDoc(m, 'en', 'nghe-lai'); }

    /* ---------- Bấm, kéo ---------- */
    function bam(e) {
      const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
      if (d.nghe) { nghe(d.nghe); return; } if (d.tu !== undefined) { docTu(d.tu); return; }
      if (d.gan) { const g = kq.gan[+d.gan]; kq = { nghe: P.gach(kq.lang === 'vi' ? g.vi : g.en, nho().goi), lang: kq.lang, ok: true, en: P.gach(g.en, nho().goi), vi: P.gach(g.vi, nho().goi), gan: [] }; ketQua(true); return; }
      if (d.goi) { datNho((o) => { o.goi = d.goi; }); const c = P.chonNghe([kq.nghe], O(kq.lang), window.Talk.thuVien()); if (c.r.ok && c.r.en === kq.en) kq.vi = c.r.vi; moi(); them = true; ketQua(false); return; }
      if (d.am) { const v = d.am === '1'; datNho((o) => { o.am[vai()] = v; }); $$('[data-am]').forEach((x) => x.setAttribute('aria-pressed', x === b)); am('nghe', v); return; }
      if (d.pd) { datNho((o) => { o.pd = d.pd; }); $$('[data-pd]').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('.nd-kq').className = 'nd-kq pd-' + d.pd; $('.nd-canh').className = 'nd-canh pd-' + d.pd; return; }
      if (d.giong) { window.GiongDoc.doi(d.giong); $$('[data-giong]').forEach((x) => x.setAttribute('aria-pressed', x === b)); return; }
      const A = {
        'doi-tieng': () => { if (tt === 'dich') return; const o = $('#nd-go'), v = o && o.value ? o.value : undefined; moi(); lang0 = lang0 === 'vi' ? 'en' : 'vi'; cho(null, v); $('.nd-doi').focus(); bao('Bạn sẽ nói ' + TEN[lang0]); },
        'thu-lai': () => nghe(lang0),
        'noi-xong': () => { if (ctl && ctl.stop) ctl.stop(); }, bo: () => { moi(); cho(); }, sua: () => { const v = kq.nghe, g = kq.lang; moi(); lang0 = g; cho(null, v); const i = $('#nd-go'); i.focus(); i.select(); },
        'cau-khac': () => { moi(); cho(); },
        kia: () => { kq = { nghe: kq.nghe, lang: kq.lang, ok: true, en: kq.kia.en, vi: kq.kia.vi, kia: { en: kq.en, vi: kq.vi }, gan: [] }; ketQua(true); },
        'nghe-lai': () => { if (tt === 'doc') { moi(); tt = 'xong'; nutNghe(false); $$('.dang-doc').forEach((x) => x.classList.remove('dang-doc')); } else if (view === 'luyen') docMau(); else docKq(); },
        'noi-thu': () => luyenMo({ en: kq.en, vi: kq.vi }, 'kq', true), luu: () => { const L = cauLuu(); if (L.length >= TOI_DA) { H.toast('Đã đủ ' + TOI_DA + ' câu. Xoá bớt ở “Câu của tôi” rồi lưu tiếp.'); return; } L.unshift({ en: kq.en, vi: kq.vi }); if (ghi1(KC, L)) { b.disabled = true; b.querySelector('span').textContent = 'Đã lưu'; } else H.toast('Máy không cho lưu. Hãy thử lại.'); },
        'noi-lai': () => noi(), ve: () => luyenXong()
      }; if (A[d.a]) A[d.a]();
    }
    function luyenXong() { moi(); const v = luyen.ve; luyen = null; if (v === 'kq' && kq) ketQua(false); else window.location.hash = '#/giao-tiep/' + vai(); }
    const chuToc = (i) => { const k = i.closest('.nd-toc'), s = nhanToc(+i.value, k.dataset.tieng); $('[data-nd-toc]', k).textContent = s; i.setAttribute('aria-valuetext', s.replace('từ/phút', 'từ mỗi phút')); k.style.setProperty('--p', (i.value - 70) / 60); };
    function go(e) { if (e.target.id === 'nd-toc') chuToc(e.target); }                      /* đang kéo: chỉ đổi chữ */
    function tha(e) { if (e.target.id !== 'nd-toc') return; chuToc(e.target); datNho((o) => { o.toc = +e.target.value; }); if (tt === 'doc') { docKq(); } }   /* thả tay: đang đọc thì đọc lại từ đầu */

    const an = () => { if (document.visibilityState !== 'hidden') return; const v = tt; moi(); if (v === 'nghe' && view === 'nghe') cho(); else if (v === 'nghe') sanSang(); else { tt = 'xong'; nutNghe(false); $$('.dang-doc').forEach((x) => x.classList.remove('dang-doc')); } };
    const roi = () => moi(); document.addEventListener('visibilitychange', an); window.addEventListener('pagehide', roi);
    window.scrollTo(0, 0); const s = parts[2] === 'luyen' ? cauLuu()[parseInt(parts[3], 10) || 0] : null; if (s) luyenMo(s, 'nha', !!(navigator.userActivation && navigator.userActivation.isActive)); else cho();
    window.scrollTo(0, 0);
    return () => { song = false; moi(); if (window.GiongDoc) window.GiongDoc.dung(); document.removeEventListener('visibilitychange', an); window.removeEventListener('pagehide', roi); };
  }

  /* ---------- Phần trên trang Luyện nói ---------- */
  const vao = () => '<a class="nd-vao" href="#/giao-tiep/phien"><span class="nd-vao__i">' + ic('mic') + '</span><span><b>Nói để dịch</b><small>Nói tiếng Việt, nghe tiếng Anh</small></span><i aria-hidden="true"></i></a>';
  function cuaToi() {
    const L = cauLuu(); if (!L.length) return '';
    return '<details class="nd-cua" data-nd-cua><summary>Câu của tôi <small>' + L.length + ' câu, chỉ trên máy này</small></summary><ul>' + L.map((c, i) => '<li><span><b lang="en">' + esc(c.en) + '</b><span>' + esc(c.vi) + '</span></span><div><button type="button" class="nz__b n3--xanh" data-say="' + esc(c.en) + '" aria-label="Nghe: ' + esc(c.en) + '">' + ic('loa') + '</button><a class="nz__b" href="#/giao-tiep/phien/luyen/' + i + '">Nói thử</a><button type="button" class="nz__b" data-nd-xoa="' + i + '" aria-label="Xoá: ' + esc(c.en) + '">' + ic('xoa') + '</button></div></li>').join('') + '</ul></details>';
  }
  const xoa = (i) => { const L = cauLuu(); L.splice(i, 1); ghi1(KC, L); };
  window.NoiDeDich = { mo: mo, vao: vao, cuaToi: cuaToi, xoa: xoa };
})();

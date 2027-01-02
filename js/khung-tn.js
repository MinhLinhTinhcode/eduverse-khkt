/* ==========================================================================
   KHUNG THÍ NGHIỆM DÙNG CHUNG: Dự đoán → Đo → Nhận xét → Kết luận.
   Theo tệp mẫu số 52 của giáo viên. Mỗi lúc một câu hướng dẫn, một việc phải làm; học sinh tự đọc, tự nhập số.
   Mỗi thí nghiệm chỉ khai báo một "kịch bản" (xem js/tn-ohm.js) rồi gọi KhungTN.dung(vùng, kịch bản).

   Kịch bản: {
     muc: [mức cần đo của từng lần], nhan: 'I', donVi: 'A',
     duDoan: { q: [vi, en], chon: [[vi, en], …], dung },
     may() → trạng thái riêng của dụng cụ (tạo mới mỗi lần Làm lại),
     viec(may, lần) → { san, q: [vi, en], viec: tên vật cần chạm, phong: hình phóng to, goiY },   san = dụng cụ đã ở đúng mức, mở ô nhập
     cham(số em nhập, may, lần, số lần sai) → '' nếu đúng, hoặc câu gợi ý cách đọc,
     Lần đo chỉ cần một chạm (không nhập số): viec trả thêm chon, dung, sai; nut và lam() là nút làm thay thao tác trên hình; khai giaTri(may) → số đo máy tự ghi; gon: bảng nhiều hàng, hàng thấp hơn; meo: dòng nhắc dưới bảng. Xem js/tn-den.js.
     nhanXet: [{ q, chon, dung, goiY }], ketLuan(các số đã đo, dự đoán đúng?) → { q: [vi, en], goiY },
     bang(S) → [{ ten, o: [chữ…], i: [ô này thuộc lần đo nào, bỏ trống nếu mỗi cột một lần], doLai }], doThi(S) → SVG, canh(vùng, máy) → { ve(), capNhat(vật cần chạm), huy() }, them: [{ href, chu }], ghiChu }
   Không chấm điểm, không trừ điểm, không lưu, không gửi dữ liệu.
   Phần thuần (kiểm thử: tests/khung-tn.test.mjs): KhungTN.docSo, KhungTN.moi, KhungTN.doan, KhungTN.ghi, KhungTN.doLai, KhungTN.tra.
   ========================================================================== */
(function () {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Trạng thái, tách khỏi giao diện ---------- */
  const moi = (n) => ({ buoc: 'doan', doan: -1, so: new Array(n).fill(null), nx: 0, sai: 0, loi: '', nhap: '' });
  const lan = (S) => S.so.indexOf(null);                       /* lần đang đo: ô trống đầu tiên, nên không ghi nhầm sang hàng khác */
  /* "0,5" hoặc "0.5" → 0.5; chữ, để trống, "1e3" → null */
  const docSo = (t) => (/^[+-]?\d+([.,]\d+)?$/.test(String(t).trim()) ? Number(String(t).trim().replace(',', '.')) : null);
  const doan = (S, i) => Object.assign({}, S, { doan: i, buoc: 'do', loi: '', sai: 0 });
  /* Ghi một số đo. san: dụng cụ đúng mức chưa; cham(v, sai) → '' là đúng */
  function ghi(S, chu, san, cham) {
    if (S.buoc !== 'do' || !san || lan(S) < 0) return S;
    const v = docSo(chu); if (v === null) return Object.assign({}, S, { nhap: chu, loi: 'Em nhập một số, ví dụ 0,3.' });
    const g = cham(v, S.sai + 1); if (g) return Object.assign({}, S, { nhap: chu, sai: S.sai + 1, loi: g });
    const so = S.so.slice(); so[lan(S)] = v; return Object.assign({}, S, { so: so, sai: 0, loi: '', nhap: '', buoc: so.indexOf(null) < 0 ? 'nx' : 'do', nx: 0 });
  }
  /* Lần đo trả lời bằng một chạm (v.chon, v.dung, v.sai): đúng thì máy ghi luôn số đo giaTri, sai thì nhắc nhìn lại */
  function chonDo(S, i, v, giaTri) { if (S.buoc !== 'do' || !v || !v.san || !v.chon || lan(S) < 0) return S; if (i !== v.dung) return Object.assign({}, S, { sai: S.sai + 1, loi: v.sai || 'Em nhìn lại nhé.' }); const so = S.so.slice(); so[lan(S)] = giaTri; return Object.assign({}, S, { so: so, sai: 0, loi: '', nhap: '', buoc: so.indexOf(null) < 0 ? 'nx' : 'do', nx: 0 }); }
  const doLai = (S, i) => { const so = S.so.slice(); so[i] = null; return Object.assign({}, S, { so: so, buoc: 'do', sai: 0, loi: '', nhap: '' }); };
  function tra(S, i, NX) { const c = NX[S.nx]; if (S.buoc !== 'nx' || !c) return S; if (i !== c.dung) return Object.assign({}, S, { loi: c.goiY }); return Object.assign({}, S, { loi: '', nx: S.nx + 1, buoc: S.nx + 1 >= NX.length ? 'kl' : 'nx' }); }

  /* ---------- Giao diện ---------- */
  let uid = 0;
  function dung(vung, kb) {
    const id = 'kt' + (++uid), N = root.NgonNgu || { en: () => false, dat() {} }; let S = moi(kb.muc.length), may = kb.may(), song = true;
    vung.innerHTML = '<div class="kt" id="' + id + '"><div class="kt-dau"><h2>' + esc(kb.ten[0]) + '<small class="kt-en" lang="en">' + esc(kb.ten[1]) + '</small></h2><span class="kt-nhap" title="Chưa được giáo viên bộ môn duyệt">Demo</span><button type="button" class="kt-nut" data-kt-en aria-label="Hiện tiếng Anh">EN</button><button type="button" class="kt-nut" data-kt-lai>Làm lại</button></div>' +
      '<section class="kt-hoi"><div class="kt-chu" aria-live="polite"><ol class="kt-chang"></ol><p class="kt-q"></p><p class="kt-qe kt-en" lang="en"></p><p class="kt-goi"></p></div><div class="kt-viec"></div></section>' +
      '<div class="kt-than"><div class="kt-canh"></div><div class="kt-ben"><div><table class="kt-bang' + (kb.gon ? ' gon' : '') + '"></table><p class="kt-meo"></p></div><svg class="kt-dt" viewBox="0 0 330 230" role="img" aria-label="' + esc(kb.tenDoThi) + '"></svg></div><p class="kt-ghi">' + esc(kb.ghiChu) + '</p></div></div>';
    const goc = vung.firstChild, $ = (s) => goc.querySelector(s), $$ = (s) => Array.from(goc.querySelectorAll(s));
    /* canh báo về khung mỗi khi dụng cụ đổi: xong = đã thả tay */
    const C = kb.canh($('.kt-canh'), { may: () => may, lan: () => (S.buoc === 'do' ? lan(S) : -1), en: () => N.en(), id: id, doi: () => { S.loi = ''; S.sai = 0; ve(); } });
    const chon = (ds) => ds.map((x, i) => '<button type="button" data-kt-o="' + i + '">' + esc(x[0]) + '<small class="kt-en" lang="en">' + esc(x[1]) + '</small></button>').join('');

    function ve() {
      if (!song) return; const r = lan(S), b = S.buoc, giu = goc.contains(document.activeElement) && document.activeElement.closest('.kt-viec'); goc.classList.toggle('co-en', N.en()); goc.classList.toggle('het-do', b === 'nx' || b === 'kl'); $('[data-kt-en]').setAttribute('aria-pressed', N.en());
      const k = { doan: 0, do: 1, nx: 2, kl: 3 }[b]; $('.kt-chang').innerHTML = ['Dự đoán', b === 'do' ? 'Đo lần ' + (r + 1) + '/' + S.so.length : 'Đo', 'Nhận xét', 'Kết luận'].map((t, i) => '<li class="' + (i < k ? 'qua' : i === k ? 'nay' : '') + '"' + (i === k ? ' aria-current="step"' : '') + '>' + t + '</li>').join('');
      let q, a = '', cham = '', goi = S.loi;
      if (b === 'doan') { q = kb.duDoan.q; a = chon(kb.duDoan.chon); }
      else if (b === 'do') {
        const v = kb.viec(may, r); q = v.q; cham = v.viec || ''; goi = goi || v.goiY || ''; a = v.phong || '';
        if (v.lam) a += '<button type="button" class="chinh" data-kt-lam>' + esc(v.nut[0]) + '<small class="kt-en" lang="en">' + esc(v.nut[1]) + '</small></button>';   /* làm thay thao tác trên hình: khỏi cuộn tìm dụng cụ ở màn hình nhỏ */
        if (v.chon) a += chon(v.chon); else if (v.san) a += '<form><label>' + esc(v.nhan || kb.nhan) + ' = <input type="text" inputmode="decimal" autocomplete="off" maxlength="8" aria-label="Số em đọc được, đơn vị ' + esc(kb.donVi) + '"> ' + esc(kb.donVi) + '</label><button type="submit" class="chinh">Ghi</button></form>';
      } else if (b === 'nx') { q = kb.nhanXet[S.nx].q; a = chon(kb.nhanXet[S.nx].chon); }
      else { const z = kb.ketLuan(S.so, S.doan === kb.duDoan.dung); q = z.q; goi = z.goiY; a = '<button type="button" class="chinh" data-kt-lai>Làm lại từ đầu</button>' + (kb.them || []).map((x) => '<a href="' + esc(x.href) + '">' + esc(x.chu) + '</a>').join(''); }
      $('.kt-q').textContent = q[0]; $('.kt-qe').textContent = q[1]; $('.kt-goi').textContent = goi; $('.kt-viec').innerHTML = a.replace(/url\(#kt-m-/g, 'url(#' + id + '-');
      const nv = $('.kt-viec'), cn = Array.from(nv.querySelectorAll('[data-kt-o]')); nv.classList.toggle('ngan', cn.length > 1 && cn.every((x) => x.firstChild.textContent.length <= 10));
      const o = $('.kt-viec input'); if (o) { o.value = S.nhap; if (giu || (root.matchMedia && root.matchMedia('(hover:hover)').matches)) o.focus({ preventScroll: true }); } else if (giu) { const n = $('.kt-viec button'); if (n) n.focus({ preventScroll: true }); }
      const nay = b === 'do' ? r : -1;
      $('.kt-bang').innerHTML = '<caption>' + esc(kb.tenBang) + '</caption>' + kb.bang(S).map((h) => '<tr><th scope="row">' + esc(h.ten) + '</th>' + h.o.map((x, c) => { const i = h.i ? h.i[c] : c; return '<td' + (i === nay ? ' class="nay"' : '') + '>' + (h.doLai && S.so[i] !== null ? '<button type="button" data-kt-do="' + i + '" aria-label="Đo lại lần ' + (i + 1) + '">' + esc(x) + '</button>' : esc(h.doLai && i === nay ? '?' : x)) + '</td>'; }).join('') + '</tr>').join('');
      $('.kt-meo').textContent = S.so.some((x) => x !== null) ? (kb.meo || 'Chạm một số ' + kb.nhan + ' để đo lại.') : ''; $('.kt-dt').innerHTML = kb.doThi(S); C.capNhat(cham);
    }
    const lamLai = () => { S = moi(kb.muc.length); may = kb.may(); ve(); };
    goc.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if ('ktLai' in d) lamLai(); else if ('ktEn' in d) { N.dat(!N.en()); C.ve(); ve(); }
      else if ('ktLam' in d) { const v = kb.viec(may, lan(S)); if (v.lam) { v.lam(); S.loi = ''; S.sai = 0; ve(); } }
      else if (d.ktDo !== undefined) { S = doLai(S, +d.ktDo); C.chinh(); ve(); }
      else if (d.ktO !== undefined) { S = S.buoc === 'doan' ? doan(S, +d.ktO) : S.buoc === 'do' ? chonDo(S, +d.ktO, kb.viec(may, lan(S)), kb.giaTri && kb.giaTri(may, S.so, lan(S))) : tra(S, +d.ktO, kb.nhanXet); ve(); }
    });
    goc.addEventListener('input', (e) => { if (e.target.closest('.kt-viec')) S.nhap = e.target.value; });
    goc.addEventListener('submit', (e) => { e.preventDefault(); const r = lan(S); S = ghi(S, S.nhap, r >= 0 && kb.viec(may, r).san, (v, sai) => kb.cham(v, may, r, sai)); ve(); });
    C.ve(); ve();
    return { huy: () => { song = false; C.huy(); } };
  }

  /* ---------- Mặt đồng hồ kim: chia độ thật, 30 vạch; lon = khoảng giữa hai số ghi trên mặt ---------- */
  const so = (v, n) => String(+Number(v).toFixed(n === undefined ? 2 : n)).replace('.', ',');
  const goc = (v, max) => -50 + 100 * Math.max(-0.04, Math.min(1.05, v / max));   /* quá thang thì kim chạm chốt */
  function mat(max, lon, donVi, kim, id) {
    let s = ''; const V = (a, r) => [+(r * Math.sin(a * Math.PI / 180)).toFixed(2), +(-r * Math.cos(a * Math.PI / 180)).toFixed(2)];
    for (let i = 0; i <= 30; i++) { const v = max * i / 30, a = goc(v, max), to = Math.abs(v / lon - Math.round(v / lon)) < 1e-6, vua = i % 5 === 0, p = V(a, 88), q = V(a, to ? 72 : vua ? 76 : 80); s += '<path d="M' + p + 'L' + q + '" stroke="#1b2733" stroke-width="' + (to ? 2.4 : vua ? 1.8 : 1.1) + '"/>'; if (to) { const c = V(a, 58); s += '<text x="' + c[0] + '" y="' + (c[1] + 6) + '" text-anchor="middle" class="' + (max > 9 ? 'm1' : 'm2') + '">' + so(v) + '</text>'; } }
    return s + '<path d="M' + V(-50, 88) + 'A88 88 0 0 1 ' + V(50, 88) + '" fill="none" stroke="#1b2733" stroke-width="1.6"/><text y="-22" text-anchor="middle" class="m3">' + donVi + '</text><g class="kt-kim ' + kim + '"><path d="M-1.6 0L0 -84L1.6 0Z" fill="#d4202c"/></g><circle r="7" fill="url(#' + id + '-dong)" stroke="#7b5613"/>';
  }
  const phong = (max, lon, donVi, kim, id, ten) => '<svg class="kt-phong" viewBox="-86 -98 172 110" role="img" aria-label="' + ten + '">' + mat(max, lon, donVi, kim, id) + '</svg>';

  root.KhungTN = { dung, moi, lan, docSo, doan, ghi, chonDo, doLai, tra, so, goc, mat, phong };
})();

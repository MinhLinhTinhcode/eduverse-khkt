/* ==========================================================================
   NỐI VỚI MÁY CHỦ CỦA NHÀ TRƯỜNG
   --------------------------------------------------------------------------
   - Bản trên GitHub Pages hoặc mở bằng tệp: không có máy chủ, app chạy như thường, không có tài khoản.
   - Bản trên Cloudflare: đăng nhập bằng mã. Mã phiên nằm trong cookie mà mã trang không đọc được.
   - Chỉ tài khoản học sinh mới gửi tiến độ. Khách và giáo viên không gửi gì.
   Nạp sau auth.js, gop-du-lieu.js, dong-bo.js.
   ========================================================================== */
(function () {
  'use strict';
  /* Khi nhà trường mở máy chủ xong, ghi địa chỉ vào đây để bản GitHub chỉ đường tới đó. */
  const DIA_CHI = '';
  const NHO = 'eduverse_mc', CHUNG = 'eduverse_chung', NGHI = 30 * 60000;
  const A = window.Auth, G = window.GopDuLieu, LS = window.localStorage;
  const tinh = window.location.protocol === 'file:' || /\.github\.io$/.test(window.location.hostname);
  const doc = (k) => { try { return LS.getItem(k); } catch (e) { return null; } }, ghi = (k, v) => { try { if (v == null) LS.removeItem(k); else LS.setItem(k, v); } catch (e) { /* trình duyệt chặn lưu */ } };
  let co = !tinh && doc(NHO) === '1', thongTin = null, trangThai = '', bao = false;
  const em = () => { const u = A.user(); return u && u.cloud ? u : null; };

  async function api(method, path, body) {
    try {
      const r = await fetch('/api' + path, { method: method, credentials: 'same-origin', cache: 'no-store', headers: { 'content-type': 'application/json', 'x-eduverse': '1' }, body: body === undefined ? undefined : JSON.stringify(body) });
      const j = await r.json(); j.status = r.status; return j;
    } catch (e) { return { ok: false, status: 0, ma: 'mang', error: 'Chưa nối được máy chủ. Kiểm tra mạng rồi thử lại.' }; }
  }
  const veLai = () => { try { window.dispatchEvent(new CustomEvent('eduverse-profile')); if (/^#\/(toi|tai-khoan)?$/.test(window.location.hash || '#/')) window.dispatchEvent(new HashChangeEvent('hashchange')); } catch (e) { /* bỏ qua */ } };

  /* ---------- Đồng bộ ---------- */
  let dang = null, hen = 0, tuGhi = false;
  const LOI = { xong: 'Đã lưu lên máy chủ', dang: 'Đang lưu…', 'cho-mang': 'Chờ có mạng để lưu', 'dang-nhap': 'Cần đăng nhập lại để lưu', dung: 'Chỉ lưu trên máy này' };
  function dat(t) { if (t === trangThai) return; trangThai = t; document.querySelectorAll('[data-mc-tt]').forEach((x) => { x.textContent = LOI[t] || ''; x.dataset.mcTt = t; }); if (t === 'dang-nhap' && !bao) { bao = true; A.notice('Phiên đã hết hạn. Em đăng nhập lại để lưu kết quả nhé.'); } }
  const DB = window.DongBo.tao({ api: api,
    kho: { get: doc, set: (k, v) => { tuGhi = true; ghi(k, v); tuGhi = false; }, del: (k) => { tuGhi = true; ghi(k, null); tuGhi = false; } },
    so: { get: (k) => doc('eduverse_db.' + em().username + '.' + k), set: (k, v) => ghi('eduverse_db.' + em().username + '.' + k, v) },
    doi: () => { try { window.dispatchEvent(new CustomEvent('eduverse-dong-bo')); if (/^#\/(toi|tai-khoan|[a-z]+-\d)?$/.test(window.location.hash || '#/')) window.dispatchEvent(new HashChangeEvent('hashchange')); } catch (e) { /* bỏ qua */ } } });
  function dongBo() {
    const u = em(); if (!co || !u || u.role !== 'student') return Promise.resolve('');
    if (dang) return dang;
    window.clearTimeout(hen); dat('dang');
    const chay = () => DB.dongBo().catch(() => 'cho-mang');
    dang = (window.navigator.locks ? window.navigator.locks.request('eduverse-dong-bo', chay) : chay()).then((t) => { dang = null; dat(t); return t; });
    return dang;
  }
  const lat = () => { window.clearTimeout(hen); hen = window.setTimeout(dongBo, 4000); };
  const P = window.Storage && window.Storage.prototype;
  if (P) ['setItem', 'removeItem'].forEach((n) => { const cu = P[n]; P[n] = function (k) { const r = cu.apply(this, arguments); if (!tuGhi && this === LS && G.KHOA.indexOf(k) >= 0 && co && em()) lat(); return r; }; });
  window.addEventListener('online', () => dongBo());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && em() && co && hen) dongBo(); });

  /* ---------- Vào và ra ---------- */
  function vao(n, chung) {      // đã qua đủ các bước ở máy chủ
    A.adopt({ username: n.ma, name: n.goi, role: n.vai === 'hs' ? 'student' : 'teacher', kind: n.vai });
    ghi(CHUNG, chung ? JSON.stringify({ t: Date.now() }) : null);
  }
  async function ra() {
    const u = em(); if (!u) return;
    const chung = !!doc(CHUNG); let sach = false;
    if (u.role === 'student') { const t = await dongBo(); sach = t === 'xong' && !DB.conCho(); }
    await api('POST', '/logout', {});
    ghi(CHUNG, null);
    if (chung && (sach || u.role !== 'student')) { A.forget(u.username); ['goc', 'cho'].forEach((k) => ghi('eduverse_db.' + u.username + '.' + k, null)); } else A.logout();
    window.location.hash = '#/'; window.location.reload();
  }
  /* Máy dùng chung: nghỉ 30 phút thì tự đăng xuất. auth.js cũng kiểm tra lúc mở lại trình duyệt. */
  let ghiLuc = 0;
  ['pointerdown', 'keydown'].forEach((e) => document.addEventListener(e, () => { if (doc(CHUNG) && Date.now() - ghiLuc > 20000) { ghiLuc = Date.now(); ghi(CHUNG, JSON.stringify({ t: ghiLuc })); } }, true));
  window.setInterval(() => { let c = null; try { c = JSON.parse(doc(CHUNG)); } catch (e) { c = null; } if (c && em() && Date.now() - c.t > NGHI) ra(); }, 60000);

  const sanSang = tinh ? Promise.resolve(false) : api('GET', '/ping').then(async (r) => {
    if (r.ok) { thongTin = r; co = true; ghi(NHO, '1'); } else if (r.status === 404) { co = false; ghi(NHO, null); }
    if (r.ok && em()) {
      const m = await api('GET', '/me');
      if (m.ok && m.buoc === 'du' && m.nguoi.ma === em().username) dongBo();
      else if (m.status === 401 && doc(CHUNG)) { ghi(CHUNG, null); A.logout(); window.location.reload(); }
      else if (m.status) dat('dang-nhap');
    } else if (em()) dat('cho-mang');
    veLai(); return co;
  });

  window.MayChu = { co: () => co, sanSang: sanSang, thongTin: () => thongTin, api: api, vao: vao, ra: ra, dongBo: dongBo, conCho: () => DB.conCho(), trangThai: () => trangThai, loi: () => LOI[trangThai] || '', diaChi: DIA_CHI, em: em };
  /* Các mô-đun cũ hỏi window.Cloud: luôn trả lời "không có". */
  window.Cloud = { available: () => false, enabled: () => false };
})();

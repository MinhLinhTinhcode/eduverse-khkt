/* ==========================================================================
   ĐỒNG BỘ TIẾN ĐỘ VỚI MÁY CHỦ
   --------------------------------------------------------------------------
   - Dữ liệu học luôn nằm trên máy trước. Có mạng thì gửi phần thay đổi, mất mạng thì chờ.
   - Mỗi thay đổi có mã riêng, ghi lại trước khi gửi: gửi lại bao nhiêu lần cũng chỉ tính một lần.
   - Máy khác đã ghi trước thì tải về, gộp (js/gop-du-lieu.js), rồi gửi bản gộp. Không ghi đè.
   - Trạng thái: xong | dang | cho-mang | dang-nhap | dung (chưa đồng ý hoặc hết hạn lưu)
   Hàm tao() không đụng tới giao diện nên kiểm thử được bằng Node.
   ========================================================================== */
(function (root) {
  'use strict';
  const G = root.GopDuLieu;
  const maMoi = () => Array.from(root.crypto.getRandomValues(new Uint8Array(12))).map((x) => x.toString(16).padStart(2, '0')).join('');
  /* kho: {get, set, del} đọc ghi tiến độ của em · so: {get, set} sổ theo dõi trên máy · api(method, path, body) → {status, ok, ma, …} */
  function tao(o) {
    const doc = (k, d) => { try { return JSON.parse(o.so.get(k)) || d; } catch (e) { return d; } };
    const nay = (k) => G.sach(k, o.kho.get(k));
    const tinh = (r) => (r.status === 401 ? 'dang-nhap' : r.status === 403 ? (r.ma === 'chua-xong' ? 'dang-nhap' : 'dung') : 'cho-mang');
    async function gui(ops) {
      const r = await o.api('POST', '/sync', { ops: ops }); if (!r.ok) { if (r.status >= 400 && r.status < 500 && r.status !== 401 && r.status !== 429) o.so.set('cho', '[]'); return { loi: tinh(r) }; }
      const goc = doc('goc', {}); let dung = 0;
      r.kq.forEach((x) => { const p = ops.find((y) => y.id === x.id); if (x.r) goc[p.k] = { r: x.r, b: p.v }; else dung++; });
      o.so.set('goc', JSON.stringify(goc)); o.so.set('cho', '[]'); return { trung: dung };
    }
    async function keo() {
      const r = await o.api('GET', '/sync'); if (!r.ok) return { loi: tinh(r) };
      const goc = doc('goc', {}), co = {}; let doi = false;
      r.muc.forEach((x) => { co[x.k] = 1; const g = goc[x.k]; if (G.KHOA.indexOf(x.k) < 0 || (g && g.r === x.r)) return;
        const l = nay(x.k), m = G.gop(x.k, g ? g.b : null, l, x.v);
        if (m !== l) { doi = true; if (m == null) o.kho.del(x.k); else o.kho.set(x.k, G.tra(x.k, m, o.kho.get(x.k))); }
        goc[x.k] = { r: x.r, b: x.v }; });
      Object.keys(goc).forEach((k) => { if (!co[k]) delete goc[k]; });       // máy chủ đã xoá (rút đồng ý rồi đồng ý lại): bắt đầu lại từ bản trên máy
      o.so.set('goc', JSON.stringify(goc)); if (doi && o.doi) o.doi(); return {};
    }
    function thayDoi() {
      const goc = doc('goc', {}), ds = []; let nang = 0;
      G.KHOA.forEach((k) => { const l = nay(k), g = goc[k] || { r: 0, b: null }; if (l === g.b || (l && l.length > 200000)) return; const n = l ? l.length : 0; if (ds.length < 12 && (!ds.length || nang + n < 900000)) { nang += n; ds.push({ id: maMoi(), k: k, r: g.r, v: l }); } });
      return ds;
    }
    async function dongBo() {
      const cho = doc('cho', []); if (cho.length) { const x = await gui(cho); if (x.loi) return x.loi; }
      for (let v = 0; v < 8; v++) {
        const a = await keo(); if (a.loi) return a.loi;
        let trung = 0;
        for (let t = 0; t < 4; t++) { const ds = thayDoi(); if (!ds.length) break; o.so.set('cho', JSON.stringify(ds)); const x = await gui(ds); if (x.loi) return x.loi; trung += x.trung; if (x.trung) break; }
        if (!trung) return 'xong';
      }
      return 'cho-mang';
    }
    return { dongBo: dongBo, conCho: () => doc('cho', []).length > 0 || thayDoi().length > 0 };
  }
  root.DongBo = { tao: tao };
})(typeof window === 'undefined' ? globalThis : window);

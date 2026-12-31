/* ==========================================================================
   GỘP TIẾN ĐỘ GIỮA HAI MÁY (hàm tính thuần, có kiểm thử)
   --------------------------------------------------------------------------
   gop(khoá, gốc, máyNày, máyKia): "gốc" là bản mà máy này và máy chủ từng giống nhau.
   Bên nào thay đổi thì lấy bên đó; cả hai cùng thay đổi thì gộp, không bên nào mất.
   Điểm XP và số lượt học cộng phần tăng thêm của cả hai máy, không tính hai lần.
   KHOA phải giống danh sách trong server/duong-goi.js.
   ========================================================================== */
(function (root) {
  'use strict';
  const KHOA = ['sgk.prog', 'sgk.srs', 'sgk.words', 'sgk.mywords', 'sgk.talk', 'sgk.act', 'sgk.badges', 'sgk.coins', 'sgk.quests', 'sgk.wquests', 'sgk.grade', 'sgk.enfirst'];
  const la = (v) => (Array.isArray(v) ? 'm' : v && typeof v === 'object' ? 'o' : typeof v);
  /* Chuỗi chuẩn: thứ tự tên trường không làm hai bản giống nhau bị coi là khác. */
  const chuan = (v) => (la(v) === 'm' ? '[' + v.map(chuan).join() + ']' : la(v) === 'o' ? '{' + Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ':' + chuan(v[k])).join() + '}' : JSON.stringify(v));
  const giong = (a, b) => a === b || (a !== undefined && b !== undefined && chuan(a) === chuan(b));
  const so = (v) => typeof v === 'number' && isFinite(v);

  function g3(b, l, r, d) {
    if (giong(l, b)) return r; if (giong(r, b) || giong(l, r)) return l;
    if (l === undefined || l === null) return r; if (r === undefined || r === null) return l;
    if (la(l) !== la(r)) return l;
    if (la(l) === 'm') { const c = (v) => chuan(v), B = new Set((la(b) === 'm' ? b : []).map(c)), L = new Set(l.map(c)), R = new Set(r.map(c)), ra = new Set(); return l.concat(r).filter((v) => { const k = c(v); if (ra.has(k) || (B.has(k) && (!L.has(k) || !R.has(k)))) return false; ra.add(k); return true; }); }
    if (la(l) === 'o') {
      if (so(l.s) && so(l.t) && so(r.s) && so(r.t)) { const f = (v) => (v.t > 0 ? v.s / v.t : -1); return f(l) > f(r) || (f(l) === f(r) && l.t >= r.t) ? l : r; }          // kết quả bài: giữ lần làm tốt hơn
      if (so(l.b) && so(l.d) && so(l.n) && so(r.n)) { const c = la(b) === 'o' ? b : {}, x = l.n > r.n || (l.n === r.n && l.d >= r.d) ? l : r; return Object.assign({}, x, { n: cong(c.n, l.n, r.n), w: cong(c.w, l.w, r.w) }); }   // thẻ ôn từ
      const o = {}, bb = la(b) === 'o' ? b : {};
      Object.keys(Object.assign({}, r, l)).forEach((k) => { const v = g3(bb[k], l[k], r[k], d); if (v !== undefined) o[k] = v; });
      return o;
    }
    if (so(l)) return d ? cong(b, l, r) : Math.max(l, r);
    return l;
  }
  const cong = (b, l, r) => (so(b) && l >= b && r >= b ? l + r - b : Math.max(l || 0, r || 0));

  function gop(k, goc, nay, kia) {
    if (nay === goc) return kia; if (kia === goc || kia === nay) return nay;
    if (nay == null) return kia; if (kia == null) return nay;
    let b, l, r; try { l = JSON.parse(nay); r = JSON.parse(kia); } catch (e) { return nay; }
    try { b = goc == null ? undefined : JSON.parse(goc); } catch (e) { b = undefined; }
    if (la(l) !== la(r)) return nay;
    if (k === 'sgk.quests' || k === 'sgk.wquests') { const t = k === 'sgk.quests' ? 'd' : 'w'; if (l[t] !== r[t]) return String(l[t] || '') > String(r[t] || '') ? nay : kia; }      // nhiệm vụ: ngày hoặc tuần mới hơn
    const o = g3(b, l, r, k === 'sgk.act');
    if (k === 'sgk.prog') { o.xp = cong(b && b.xp, l.xp || 0, r.xp || 0); if (Array.isArray(o.days)) o.days.sort(); }
    if (k === 'sgk.srs' && l['~'] && r['~']) o['~'] = { r: cong(b && b['~'] && b['~'].r, l['~'].r || 0, r['~'].r || 0) };
    return JSON.stringify(o);
  }
  /* Bản gửi đi: bỏ biệt danh, sắp thứ tự ổn định. Bản nhận về: trả lại biệt danh của máy. */
  function sach(k, v) { if (v == null) return null; let o; try { o = JSON.parse(v); } catch (e) { return JSON.stringify(String(v)); } if (k === 'sgk.prog' && la(o) === 'o') delete o.nick; return chuan(o); }
  function tra(k, v, cu) { if (v == null) return null; if (k !== 'sgk.prog') return v; const o = JSON.parse(v); let c = {}; try { c = JSON.parse(cu) || {}; } catch (e) { c = {}; } o.nick = c.nick || ''; return JSON.stringify(o); }
  root.GopDuLieu = { KHOA: KHOA, gop: (k, b, l, r) => { const x = gop(k, b, l, r); return x == null ? null : sach(k, x); }, sach: sach, tra: tra };
})(typeof window === 'undefined' ? globalThis : window);

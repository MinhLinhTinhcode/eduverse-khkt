/* Phân tích năng lực. Hàm thuần, kiểm thử riêng. Không dùng AI, không xếp hạng học sinh.
   Quy tắc: chỉ lượt làm đầu; chỉ câu đang được duyệt; mỗi câu chỉ tính LẦN ĐẦU em gặp; câu bỏ trống không tính. */
export const NGUONG = { dat: 80, hinh: 50 }, TOI_THIEU = 4;
export const nguongOk = (d, h) => Number.isInteger(d) && Number.isInteger(h) && h >= 1 && h < d && d <= 100;

/* Gom câu trả lời thành bằng chứng, mỗi câu của mỗi em một dòng.
   tl: [{ u, a, i, vong, pick, ok, at }] của lượt đầu đã nộp; A: { mã bài: { kind, cau: [câu trong bản chụp] } }; duyet(kind, câu) -> có được tính không
   Trả về [{ u, item, y, bai, kq: 'dung' | 'viet' | 'sai', lt, at, hs, co }]
   viet = sai khi hỏi tiếng Anh, đúng khi hỏi lại bằng tiếng Việt; hs = hiểu sai gắn với đáp án em chọn khi vẫn sai; co = các hiểu sai mà câu này có thể phát hiện */
export function bangChung(tl, A, duyet) {
  const g = {}; tl.forEach((x) => { const k = x.u + '|' + x.a + '|' + x.i; (g[k] = g[k] || {})[x.vong] = x; });
  const ra = [];
  Object.values(g).forEach((v) => {
    const x = v[1], a = x && A[x.a], c = a && a.cau[x.i]; if (!c || !c.y || c.mon === 'anh' || !duyet(a.kind, c)) return;
    const lt = a.kind === 'lt'; if (lt && !x.ok && !v[2]) return;      // chưa hỏi lại nên chưa biết vì sao sai
    const cuoi = x.ok ? x : lt ? v[2] : x, kq = x.ok ? 'dung' : lt && v[2].ok ? 'viet' : 'sai';
    ra.push({ u: x.u, item: String(c.id), y: c.y, bai: a.bai, kq, lt, at: x.at, hs: kq === 'sai' ? (c.chon[cuoi.pick] || [])[2] || '' : '', co: [...new Set(c.chon.map((o) => o[2]).filter(Boolean))] });
  });
  ra.sort((p, q) => p.at - q.at); const da = new Set();
  return ra.filter((x) => { const k = x.u + '|' + x.item; if (da.has(k)) return false; da.add(k); return true; });
}
/* Kết quả một em ở một yêu cầu cần đạt. ds: bằng chứng của em đó, xếp theo thời gian. */
export function tinh(ds, ng = NGUONG) {
  const n = ds.length, dem = (f) => ds.filter(f).length, viet = dem((x) => x.kq === 'viet'), sai = dem((x) => x.kq === 'sai'), dung = n - sai, nAnh = dem((x) => x.lt), dungAnh = dem((x) => x.lt && x.kq === 'dung');
  const tu = (d, m, p) => d * 100 >= p * m, muc = n < TOI_THIEU ? 'thieu' : tu(dung, n, ng.dat) ? 'dat' : tu(dung, n, ng.hinh) ? 'hinh' : 'can';
  const nhom = muc === 'thieu' ? 'thieu' : muc !== 'dat' ? 'bai' : nAnh >= TOI_THIEU && !tu(dungAnh, nAnh, ng.dat) ? 'anh' : 'san', d4 = (a) => a.filter((x) => x.kq !== 'sai').length;
  return { n, dung, viet, sai, nAnh, dungAnh, moi: n ? ds[n - 1].at : null, muc, nhom, tien: n >= 2 * TOI_THIEU ? [d4(ds.slice(0, TOI_THIEU)), d4(ds.slice(-TOI_THIEU))] : null };
}
const theo = (ds, k) => { const o = {}; ds.forEach((x) => { (o[x[k]] = o[x[k]] || []).push(x); }); return o; };
export const tinhEm = (ds, ng) => Object.fromEntries(Object.entries(theo(ds, 'y')).map(([y, d]) => [y, tinh(d, ng)]));
/* Cả lớp. em: [mã số]; tay: { 'em|yêu cầu': nhóm thầy cô chọn }. Yêu cầu nhiều em cần giúp nhất đứng trước. */
export function tinhLop(ds, em, ng, tay = {}) {
  const Y = Object.entries(theo(ds, 'y')).map(([y, d]) => {
    const t = theo(d, 'u'), ds2 = em.map((id) => { const r = tinh(t[id] || [], ng), k = tay[id + '|' + y]; return { id, ...r, nhom: k || r.nhom, tay: !!k }; }), dem = { bai: 0, anh: 0, san: 0, thieu: 0 }; ds2.forEach((x) => { dem[x.nhom]++; });
    return { y, bai: d[0].bai, em: ds2, dem };
  }).sort((a, b) => b.dem.bai + b.dem.anh - a.dem.bai - a.dem.anh || b.dem.bai - a.dem.bai || (a.y < b.y ? -1 : 1));
  const H = {}; ds.forEach((x) => x.co.forEach((h) => { const o = (H[h] = H[h] || { hs: h, gap: new Set(), em: new Set(), cau: new Set() }); o.gap.add(x.u); if (x.hs === h) { o.em.add(x.u); o.cau.add(x.item); } }));
  return { y: Y, hieuSai: Object.values(H).filter((h) => h.em.size).map((h) => ({ hs: h.hs, em: [...h.em], n: h.gap.size, cau: [...h.cau] })).sort((a, b) => b.em.length - a.em.length || (a.hs < b.hs ? -1 : 1)) };
}
/* Phần học sinh thấy: chỉ mã yêu cầu, không mức, không phần trăm, không nhãn. */
export function choEm(kq, toiDa = 3) {
  const L = Object.entries(kq), lam = L.filter(([, x]) => x.muc === 'dat').map(([y]) => y).sort(), thu = L.filter(([, x]) => x.nhom === 'bai' || x.nhom === 'anh').sort((a, b) => (a[1].moi - b[1].moi) || (a[0] < b[0] ? -1 : 1)).slice(0, toiDa).map(([y, x]) => ({ y, on: x.nhom }));
  return { lam, thu };
}

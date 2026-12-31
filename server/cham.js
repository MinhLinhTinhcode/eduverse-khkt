/* Phần tính của giao bài: chấm, trạng thái, dấu vết câu hỏi. Hàm thuần, không đụng cơ sở dữ liệu, kiểm thử riêng. */

/* Dấu vết nội dung câu hỏi. PHẢI giống hàm dau trong js/chuong-trinh.js. */
export function dauCau(q) {
  const s = JSON.stringify([q.y, q.muc, q.vi, q.en, q.chon, q.dung, q.vi2]); let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  return ((a ^ (a >>> 15)) >>> 0).toString(16).padStart(8, '0') + ((b ^ (b >>> 13)) >>> 0).toString(16).padStart(8, '0');
}
/* tl: [{ i, vong, ok }].
   Luyện tập (lt): điểm môn = đúng ở lần hỏi tiếng Anh HOẶC lần hỏi lại tiếng Việt; điểm tiếng Anh = đúng ngay khi hỏi tiếng Anh.
   Lấy điểm (ld): mỗi câu một lần trả lời; câu mon 'hoc' vào điểm môn, câu mon 'anh' vào điểm tiếng Anh.
   Câu bỏ trống tính là chưa đúng. */
export function cham(kind, cau, tl) {
  const d = { hoc: 0, hocMax: 0, anh: 0, anhMax: 0 }, dung = (i, v) => tl.some((x) => x.i === i && x.vong === v && x.ok);
  cau.forEach((q, i) => {
    if (kind === 'lt') { d.hocMax++; d.anhMax++; if (dung(i, 1)) d.anh++; if (dung(i, 1) || dung(i, 2)) d.hoc++; }
    else if (q.mon === 'anh') { d.anhMax++; if (dung(i, 1)) d.anh++; } else { d.hocMax++; if (dung(i, 1)) d.hoc++; }
  });
  return d;
}
/* Trạng thái một em với một bài. x: { viec: [mã việc], lam: { việc: lúc }, cau: có câu hỏi, luot: [{ start_at, end_at }], han, now } */
export function trangThai(x) {
  const lam = x.lam || {}, nop = x.luot.filter((l) => l.end_at).map((l) => l.end_at);
  const du = x.viec.every((v) => lam[v]) && (!x.cau || nop.length > 0) && (x.viec.length > 0 || x.cau);
  if (du) { const luc = Math.max(0, ...x.viec.map((v) => lam[v]), ...(x.cau ? [Math.min(...nop)] : [])); return { tt: 'xong', luc, muon: luc > x.han }; }
  if (x.now > x.han) return { tt: 'tre', luc: null, muon: false };
  return { tt: x.viec.some((v) => lam[v]) || x.luot.length ? 'dang' : 'chua', luc: null, muon: false };
}
/* Điểm lần đầu để chẩn đoán, điểm tốt nhất để động viên. luot xếp theo n, chỉ lượt đã nộp. */
export function tomTat(luot) {
  const a = luot.filter((l) => l.end_at).sort((p, q) => p.n - q.n); if (!a.length) return null;
  const m = (l) => ({ hoc: l.hoc, hocMax: l.hoc_max, anh: l.anh, anhMax: l.anh_max });
  return { dau: m(a[0]), tot: { hoc: Math.max(...a.map((l) => l.hoc)), hocMax: a[0].hoc_max, anh: Math.max(...a.map((l) => l.anh)), anhMax: a[0].anh_max }, soLuot: a.length };
}
/* Thứ tự đáp án khi hiện, suy từ một chuỗi hex bí mật: chỗ hiện -> số đáp án gốc. */
export function xao(n, hex) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = parseInt(hex.slice(i * 4, i * 4 + 4), 16) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

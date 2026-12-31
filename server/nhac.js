/* Luật nhắc nhở và lời thông báo. Hàm thuần, kiểm thử riêng. Mọi giờ tính theo giờ Việt Nam (UTC+7, không đổi giờ mùa). */
const GIO = 3600000, NGAY = 24 * GIO, LECH = 7 * GIO, THU = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
const vn = (t) => new Date(t + LECH);
export const ngayVn = (t) => vn(t).toISOString().slice(0, 10);
export const lucVn = (t) => { const d = vn(t); return d.getUTCHours() + ':' + String(d.getUTCMinutes()).padStart(2, '0') + ', ' + THU[d.getUTCDay()] + ' ' + d.getUTCDate() + '/' + (d.getUTCMonth() + 1); };
export const gioYen = (t) => { const h = vn(t).getUTCHours(); return h >= 21 || h < 6; };
/* Thông báo sinh ra trong giờ yên lặng thì đợi tới 6 giờ sáng gần nhất mới hiện. */
export function hienLuc(t) { if (!gioYen(t)) return t; const d0 = Math.floor((t + LECH) / NGAY) * NGAY - LECH; return d0 + 6 * GIO + (vn(t).getUTCHours() >= 21 ? NGAY : 0); }
/* Hai bài đã hết hạn gần nhất đều chưa làm xong. ds: [{ han, tt }] */
export const haiLien = (ds, now) => { const a = ds.filter((x) => x.han < now).sort((p, q) => q.han - p.han).slice(0, 2); return a.length === 2 && a.every((x) => x.tt === 'tre'); };
/* Có nên tạo lời nhắc tự động lúc này không. ds: [{ id, han, tt }]; daNhac: các mã "bài:hạn" đã nhắc; trả về null hoặc { sap: [...], tre: [...] } */
export function nhacTuDong({ ds, now, tat, daNhacHomNay, daSap, daTre }) {
  if (tat || daNhacHomNay || gioYen(now) || haiLien(ds, now)) return null;
  const k = (x) => x.id + ':' + x.han, con = ds.filter((x) => x.tt !== 'xong');
  const sap = con.filter((x) => x.han >= now && x.han - now <= NGAY && daSap.indexOf(k(x)) < 0).map(k), tre = con.filter((x) => x.han < now && now - x.han <= 7 * NGAY && daTre.indexOf(k(x)) < 0).map(k);
  return sap.length || tre.length ? { sap, tre } : null;
}
/* Thời gian ước tính (phút), làm tròn lên bội số của 5. Đây là ước lượng của nhóm, chưa đo trên học sinh. */
const PHUT_VIEC = { sach: 10, doc: 5, tn: 10, lam: 5, noi: 5 };
export const uocTinh = (viec, soCau) => Math.max(5, Math.ceil((viec.reduce((a, v) => a + (PHUT_VIEC[v] || 5), 0) + soCau * 1.5) / 5) * 5);
/* Mẫu thầy cô chọn khi bấm Nhắc: [mã, tên, tiếng Việt, tiếng Anh, dùng khi]. Lời ấm, không trách, không so sánh. */
export const MAU = [
  ['nhe', 'Nhắc nhẹ', (b) => 'Bài “' + b.ten + '” còn chờ em. Khoảng ' + b.phut + ' phút là xong.', (b) => 'Your task is waiting. It takes about ' + b.phut + ' minutes.', 'truoc'],
  ['sap', 'Sắp hết hạn', (b) => 'Bài “' + b.ten + '” có hạn lúc ' + lucVn(b.han) + '. Em làm dần từng phần nhé.', () => 'Your task is due soon. Do it step by step.', 'truoc'],
  ['kho', 'Mời em hỏi', (b) => 'Bài “' + b.ten + '” có chỗ nào khó không? Em bấm “Em chưa hiểu chỗ này” để thầy cô biết nhé.', () => 'Is something hard? Tap the button to tell your teacher.', ''],
  ['tre', 'Đã quá hạn', (b) => 'Bài “' + b.ten + '” đã quá hạn. Em cần thêm thời gian thì bấm nút trong bài để báo thầy cô nhé.', () => 'The task is past its due date. You can ask for more time.', 'sau']
];
/* Lời của một thông báo. n: { kind, data }, bai: { mã: { ten, han, phut } } (hạn của chính em). Bài đã bị xoá thì bỏ qua; không còn bài nào thì trả null. */
export function loi(n, bai) {
  const b = bai[n.assignment_id];
  if (n.kind === 'nhac' && !n.data.mau) {
    const lay = (a) => (a || []).map((k) => { const [id, han] = String(k).split(':'); return bai[id] ? { ...bai[id], han: Number(han), id: Number(id) } : null; }).filter(Boolean), sap = lay(n.data.sap), tre = lay(n.data.tre); if (!sap.length && !tre.length) return null;
    return { ten: 'Bài còn chờ em', vi: sap.map((x) => '“' + x.ten + '”: hạn ' + lucVn(x.han) + '.').concat(tre.map((x) => '“' + x.ten + '” đã quá hạn. Em cần thêm thời gian thì bấm nút trong bài.')).join('\n'), en: 'Some work is waiting for you. Take it step by step.', bai: (sap[0] || tre[0]).id };
  }
  if (!b) return null; const o = { bai: n.assignment_id };
  if (n.kind === 'nhac') { const m = MAU.find((x) => x[0] === n.data.mau) || MAU[0]; return { ...o, ten: 'Lời nhắc của thầy cô', vi: m[2]({ ...b, han: n.data.han || b.han }), en: m[3](b) }; }
  if (n.kind === 'moi') return { ...o, ten: 'Bài mới', vi: b.ten + '. Hạn ' + lucVn(b.han) + ', làm khoảng ' + b.phut + ' phút.', en: 'You have a new task.' };
  if (n.kind === 'han') return { ...o, ten: 'Hạn nộp đã đổi', vi: b.ten + '. Hạn mới: ' + lucVn(n.data.han) + '.', en: 'The due date has changed.' };
  return { ...o, ten: 'Có nhận xét mới', vi: 'Thầy cô đã nhận xét bài “' + b.ten + '” của em.', en: 'Your teacher left you a comment.' };
}
/* Lí do có sẵn. Không có lí do nào hỏi về sức khoẻ hay chuyện riêng. */
export const LY_DO = { gio: ['nhieu-bai', 'may-mang', 'cham', 'khac'], hieu: ['tu-anh', 'bai', 'tn', 'cau'] };

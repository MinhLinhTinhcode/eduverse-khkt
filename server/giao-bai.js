/* Đường gọi của phần giao bài (bản 2.6). Dùng chung phiên, quyền, nhật kí với duong-goi.js.
   Quy tắc: máy chủ chấm; không gửi đáp án cho học sinh trước khi được phép; hết hạn tính theo giờ máy chủ;
   học sinh chỉ thấy bài của mình; giáo viên chỉ thấy lớp mình dạy; không có đường nào nhận điểm từ trình duyệt. */
import { dau } from './ma-hoa.js';
import { dauCau, cham, trangThai, tomTat, xao } from './cham.js';
import { NGUONG, nguongOk, bangChung, tinhEm, tinhLop, choEm } from './nang-luc.js';
import { ngayVn, hienLuc, haiLien, nhacTuDong, uocTinh, MAU, LY_DO, loi as loiBao } from './nhac.js';

const PHUT = 60000, NGAY = 864e5, VIEC = ['sach', 'doc', 'tn', 'lam', 'noi'], DU_GIAY = PHUT;      // DU_GIAY: bù lúc mạng chậm khi vừa hết giờ
const doc = (s, d) => { try { return JSON.parse(s); } catch (e) { return d; } };
/* Quy định dùng AI của bài (Công văn 4255/SGDĐT-GDPT, mục 3.4) nằm chung cột acts, dạng 'ai-khong', để không phải đổi bảng. Bài giao trước bản 2.10 không có dòng này. */
const AI = ['khong', 'tra', 'khai'], viecBai = (a) => doc(a.acts, []).filter((v) => VIEC.indexOf(v) >= 0), aiBai = (a) => AI.find((k) => doc(a.acts, []).indexOf('ai-' + k) >= 0) || '';

export function duongGiaoBai({ q, one, all, json, loi, dung, than, vai, lopCua, emTrongLop, nhatKi, hocSinhDuDieuKien }) {
  const co = '(SELECT value FROM json_each(?))';
  const baiCua = async (env, u, id) => (await one(env, 'SELECT a.*, c.code AS lop FROM ev_assignments a JOIN ev_class_teachers t ON t.class_id = a.class_id JOIN ev_classes c ON c.id = a.class_id WHERE a.id = ? AND t.user_id = ?', Number(id) | 0, u.id)) || dung(404, 'khong-co', 'Không tìm thấy bài này trong các lớp thầy cô dạy.');
  const baiEm = async (env, u, id) => {
    const a = await one(env, "SELECT a.*, t.due AS rieng, t.acts AS lam, t.note, t.note_at FROM ev_assignments a JOIN ev_targets t ON t.assignment_id = a.id WHERE a.id = ? AND t.user_id = ? AND a.status <> 'nhap' AND a.open_at <= ?", Number(id) | 0, u.id, Date.now());
    if (!a) dung(404, 'khong-co', 'Không tìm thấy bài này.');
    a.han = a.rieng || a.due; a.cau = doc(a.items, []); return a;
  };
  const luotCua = (env, a, u) => all(env, 'SELECT * FROM ev_attempts WHERE assignment_id = ? AND user_id = ? ORDER BY n', a.id, u.id);

  /* Nộp một lượt: đọc câu trả lời đã lưu, chấm, đóng lại. Gọi lại nhiều lần không đổi kết quả. */
  async function dongLuot(env, a, luot, luc) {
    const tl = await all(env, 'SELECT i, vong, ok FROM ev_answers WHERE attempt_id = ?', luot.id), d = cham(a.kind, doc(a.items, []), tl);
    await q(env, 'UPDATE ev_attempts SET end_at = ?, hoc = ?, hoc_max = ?, anh = ?, anh_max = ? WHERE id = ? AND end_at IS NULL', luc, d.hoc, d.hocMax, d.anh, d.anhMax, luot.id).run();
  }
  /* Bài lấy điểm đã hết giờ mà em chưa bấm nộp: tính theo những câu máy chủ đã nhận trước hạn. */
  async function dongHetHan(env, ids) {
    const now = Date.now(), r = await all(env, "SELECT p.id, p.assignment_id, a.kind, a.items, COALESCE(t.due, a.due) AS han FROM ev_attempts p JOIN ev_assignments a ON a.id = p.assignment_id JOIN ev_targets t ON t.assignment_id = p.assignment_id AND t.user_id = p.user_id WHERE p.assignment_id IN " + co + " AND p.end_at IS NULL AND a.kind = 'ld' AND COALESCE(t.due, a.due) + ? < ? AND EXISTS (SELECT 1 FROM ev_answers x WHERE x.attempt_id = p.id)", JSON.stringify(ids), DU_GIAY, now);
    for (const x of r) await dongLuot(env, x, x, x.han);
  }
  /* Bảng trạng thái của nhiều bài. Trả về { mã bài: [{ id, ma, tt, luc, muon, diem, han, giaHan, nx }] } */
  async function bangTrangThai(env, ds) {
    const ids = ds.map((a) => a.id), ra = {}, now = Date.now(); ds.forEach((a) => { ra[a.id] = []; }); if (!ids.length) return ra;
    await dongHetHan(env, ids); const j = JSON.stringify(ids);
    const T = await all(env, 'SELECT t.*, u.username AS ma FROM ev_targets t JOIN ev_users u ON u.id = t.user_id WHERE t.assignment_id IN ' + co + ' ORDER BY u.stt', j), P = await all(env, 'SELECT * FROM ev_attempts WHERE assignment_id IN ' + co + ' ORDER BY n', j);
    const Q = await all(env, 'SELECT * FROM ev_asks WHERE assignment_id IN ' + co, j);
    const L = {}; P.forEach((p) => { (L[p.assignment_id + '.' + p.user_id] = L[p.assignment_id + '.' + p.user_id] || []).push(p); });
    const A = {}; ds.forEach((a) => { A[a.id] = a; });
    T.forEach((t) => {
      const a = A[t.assignment_id], luot = L[a.id + '.' + t.user_id] || [], han = t.due || a.due, lam = doc(t.acts, {});
      ra[a.id].push({ hoi: Q.filter((x) => x.assignment_id === a.id && x.user_id === t.user_id).map((x) => ({ loai: x.kind, ly: x.reason, luc: x.at, xong: !!x.done_at })), id: t.user_id, ma: t.ma.toUpperCase(), ...trangThai({ viec: viecBai(a), lam, cau: !!a.kind, luot, han, now }), lam, han, giaHan: !!t.due, diem: tomTat(luot), nx: t.note, nxLuc: t.note_at });
    });
    return ra;
  }
  const dem = (r) => { const d = { chua: 0, dang: 0, xong: 0, tre: 0, choNx: 0, hoi: 0, n: r.length }; r.forEach((x) => { d[x.tt]++; if (x.tt === 'xong' && !x.nxLuc) d.choNx++; if (x.hoi.some((h) => !h.xong)) d.hoi++; }); return d; };
  const gon = (a) => ({ id: a.id, lop: a.class_id, maLop: a.lop, bai: a.lesson, ten: a.title, viec: viecBai(a), ai: aiBai(a), loai: a.kind, soCau: doc(a.items, []).length, luot: a.tries, mo: a.open_at, han: a.due, tt: a.status });

  /* ---------- Thông báo ---------- */
  /* Mỗi sự kiện một khoá cho mỗi em: chạy lại không sinh thêm. Sinh ban đêm thì 6 giờ sáng mới hiện. */
  const bao = (env, ids, kind, khoa, bai, data, tu) => q(env, 'INSERT INTO ev_notices (user_id, kind, ukey, assignment_id, data, made_at, show_at) SELECT value, ?1, ?2, ?3, ?4, ?5, ?6 FROM json_each(?7) WHERE true ON CONFLICT(user_id, ukey) DO ' + (kind === 'nx' ? 'UPDATE SET made_at = excluded.made_at, show_at = excluded.show_at, read_at = NULL' : 'NOTHING'), kind, khoa, bai, JSON.stringify(data || {}), Date.now(), hienLuc(Math.max(Date.now(), tu || 0)), JSON.stringify(ids));
  /* Hai bài liền chưa làm: { mã em: { ma, lop } } từ bảng trạng thái của nhiều bài. */
  function canHoiTham(ds, b, now) {
    const e = {}; ds.filter((a) => a.status !== 'nhap').forEach((a) => b[a.id].forEach((x) => { (e[x.id] = e[x.id] || { id: x.id, ma: x.ma, lop: a.class_id, bai: a.id, ds: [] }).ds.push({ han: x.han, tt: x.tt }); }));
    return Object.values(e).filter((x) => haiLien(x.ds, now)).map(({ ds: _, ...x }) => x);
  }
  /* Mọi bài của một em, kèm trạng thái. Dùng cho mục Học và cho lời nhắc. */
  async function baiCuaEm(env, u) {
    const now = Date.now(), ds = await all(env, "SELECT a.*, t.due AS rieng, t.acts AS lam, t.note, t.note_at FROM ev_assignments a JOIN ev_targets t ON t.assignment_id = a.id WHERE t.user_id = ? AND a.status <> 'nhap' AND a.open_at <= ? ORDER BY COALESCE(t.due, a.due) DESC LIMIT 60", u.id, now), ids = JSON.stringify(ds.map((a) => a.id)); await dongHetHan(env, ds.map((a) => a.id));
    const P = await all(env, 'SELECT * FROM ev_attempts WHERE user_id = ? AND assignment_id IN ' + co, u.id, ids), Q = await all(env, 'SELECT * FROM ev_asks WHERE user_id = ? AND assignment_id IN ' + co, u.id, ids);
    return ds.map((a) => { const luot = P.filter((p) => p.assignment_id === a.id), lam = doc(a.lam, {}), han = a.rieng || a.due, nop = luot.filter((l) => l.end_at).length, mo = luot.some((l) => !l.end_at), g = gon(a);
      const lamDuoc = !!a.kind && (a.kind === 'ld' ? now <= han && (mo || nop < a.tries) : mo || (nop < a.tries && (now <= han || !nop)));
      return { ...g, maLop: undefined, han, phut: uocTinh(g.viec, g.soCau), giaHan: !!a.rieng, ...trangThai({ viec: g.viec, lam, cau: !!a.kind, luot, han, now }), lam, diem: tomTat(luot), nop, lamDuoc, dangDo: mo, nx: a.note, nxLuc: a.note_at, hoi: Q.filter((x) => x.assignment_id === a.id).map((x) => ({ loai: x.kind, ly: x.reason, xong: !!x.done_at })) }; });
  }

  /* ---------- Năng lực ---------- */
  /* Bằng chứng từ các bài A; dk, x: điều kiện chọn học sinh. Câu luyện tập phải còn đang được duyệt đúng bản đã giao. */
  async function layBangChung(env, A, dk, ...x) {
    await dongHetHan(env, A.map((a) => a.id)); const m = {}, B = {}; A.forEach((a) => { B[a.id] = { kind: a.kind, bai: a.lesson, cau: doc(a.items, []) }; });
    if (A.some((a) => a.kind === 'lt')) (await all(env, "SELECT item, hash FROM ev_reviews WHERE status = 'duyet'")).forEach((r) => { m[r.item] = r.hash; });
    const nho = new Map(), duyet = (k, c) => { if (k === 'ld') return true; if (!nho.has(c)) nho.set(c, !!m[c.id] && m[c.id] === dauCau(c)); return nho.get(c); };
    const tl = await all(env, 'SELECT x.user_id AS u, p.assignment_id AS a, x.i, x.vong, x.pick, x.ok, x.at FROM ev_answers x JOIN ev_attempts p ON p.id = x.attempt_id JOIN ev_users s ON s.id = p.user_id WHERE p.n = 1 AND p.end_at IS NOT NULL AND s.consent = 1 AND p.assignment_id IN ' + co + ' AND ' + dk, JSON.stringify(A.map((a) => a.id)), ...x);
    return bangChung(tl, B, duyet);
  }
  const nguongLop = async (env, id) => { const r = await one(env, 'SELECT dat, hinh FROM ev_levels WHERE class_id = ?', id); return r || { ...NGUONG }; };
  /* Chỉ dùng bài giao ở chính lớp này: em chuyển lớp thì thầy cô lớp mới không thấy bài làm ở lớp cũ. */
  const baiTinh = (env, lop) => all(env, "SELECT id, lesson, title, kind, items, due FROM ev_assignments WHERE class_id = ? AND kind <> '' AND status <> 'nhap' ORDER BY id DESC LIMIT 100", lop);
  const ghiXem = (env, u, lop, viec) => q(env, "INSERT INTO ev_audit (at, actor, action, class_id) SELECT ?1,?2,?5,?3 WHERE NOT EXISTS (SELECT 1 FROM ev_audit WHERE actor = ?2 AND class_id = ?3 AND action = ?5 AND at > ?4)", Date.now(), u.id, lop, Math.floor(Date.now() / NGAY) * NGAY, viec).run();
  const emCuaLop = (env, lop) => all(env, "SELECT id, username AS ma FROM ev_users WHERE class_id = ? AND role = 'hs' AND consent = 1 ORDER BY stt", lop);

  /* ---------- Câu hỏi khi giao ---------- */
  const chu = (s, n) => typeof s === 'string' && s.trim().length > 0 && s.length <= n;
  function soCau(b) {      // câu lấy điểm do giáo viên soạn
    const c = Array.isArray(b.chon) ? b.chon : [], x = { mon: b.mon === 'anh' ? 'anh' : 'hoc', vi: String(b.vi || '').trim(), en: String(b.en || '').trim(), chon: c.map((o) => [String((o || [])[0] || '').trim(), String((o || [])[1] || '').trim()]), dung: Number(b.dung), vi2: String(b.vi2 || '').trim().slice(0, 400), y: /^[A-Z]{2,8}-\d{2}$/.test(b.y || '') ? b.y : null };
    if (x.mon === 'hoc' && !chu(x.vi, 400)) return dung(400, 'thieu', 'Câu môn học cần có câu hỏi tiếng Việt.');
    if (x.mon === 'anh' && !chu(x.en, 400)) return dung(400, 'thieu', 'Câu tiếng Anh cần có câu hỏi tiếng Anh.');
    if (x.vi.length > 400 || x.en.length > 400) return dung(400, 'dai', 'Câu hỏi dài tối đa 400 kí tự.');
    if (x.chon.length < 2 || x.chon.length > 4 || x.chon.some((o) => !chu(o[0] || o[1], 200))) return dung(400, 'thieu', 'Mỗi câu cần 2 đến 4 đáp án, không để trống đáp án nào.');
    if (new Set(x.chon.map((o) => (o[0] || o[1]).toLowerCase())).size !== x.chon.length) return dung(400, 'trung', 'Có hai đáp án giống nhau.');
    if (!Number.isInteger(x.dung) || x.dung < 0 || x.dung >= x.chon.length) return dung(400, 'thieu', 'Hãy chọn đáp án đúng.');
    return x;
  }
  async function layCau(env, u, b) {
    const ds = Array.isArray(b.cau) ? b.cau : [];
    if (!b.loai) return [];
    if (['lt', 'ld'].indexOf(b.loai) < 0) return dung(400, 'sai-dang', 'Loại bài không đúng.');
    if (!ds.length || ds.length > 20) return dung(400, 'so-cau', 'Mỗi bài giao từ 1 đến 20 câu hỏi.');
    if (b.loai === 'ld') {
      const ids = ds.map(Number), r = await all(env, "SELECT id, body FROM ev_private_items WHERE user_id = ? AND lesson = ? AND status = 'duyet' AND id IN " + co, u.id, String(b.bai || ''), JSON.stringify(ids));
      if (r.length !== new Set(ids).size) return dung(400, 'chua-duyet', 'Có câu chưa được thầy cô xác nhận dùng được.');
      return r.map((x) => Object.assign({ id: 'R' + x.id }, doc(x.body, {})));
    }
    /* Luyện tập: máy chủ tự tính lại dấu vết từ nội dung gửi lên và so với bản giáo viên đã duyệt. Sửa một chữ là không khớp. */
    const m = {}; (await all(env, "SELECT item, hash FROM ev_reviews WHERE status = 'duyet' AND item IN " + co, JSON.stringify(ds.map((x) => String(x && x.id))))).forEach((x) => { m[x.item] = x.hash; });
    if (ds.some((x) => !x || !x.y || !Array.isArray(x.chon) || m[x.id] !== dauCau(x)) || new Set(ds.map((x) => x.id)).size !== ds.length) return dung(400, 'chua-duyet', 'Có câu chưa được giáo viên bộ môn duyệt, hoặc đã sửa sau khi duyệt.');
    return ds.map((x) => ({ id: x.id, y: x.y, muc: x.muc, vi: x.vi, en: x.en, chon: x.chon, dung: x.dung, vi2: x.vi2 }));
  }
  /* Câu gửi cho học sinh: không đáp án, không giải thích, không nhãn hiểu sai; đáp án xáo theo bí mật của máy chủ. */
  const thuTu = async (env, luot, i, vong, n) => xao(n, await dau(env, 'xao:' + luot + ':' + i + ':' + vong));
  async function cauHien(env, a, luot, i, vong) {
    const c = a.cau[i], p = await thuTu(env, luot, i, vong, c.chon.length), anh = a.kind === 'lt' ? vong === 1 : c.mon === 'anh';
    return { i, vong, mon: c.mon || 'hoc', vi: a.kind === 'lt' && vong === 1 ? '' : c.mon === 'anh' ? '' : c.vi, en: a.kind === 'lt' && vong === 2 ? '' : c.en, chon: p.map((k) => (anh ? ['', c.chon[k][1] || c.chon[k][0]] : a.kind === 'lt' ? [c.chon[k][0], ''] : [c.chon[k][0], c.chon[k][1]])) };
  }
  async function viecLuot(env, a, luot) {      // những gì em cần để làm tiếp
    const tl = await all(env, 'SELECT i, vong, pick, ok FROM ev_answers WHERE attempt_id = ? ORDER BY i, vong', luot.id), ds = [], xong = {};
    if (a.kind === 'ld') { for (let i = 0; i < a.cau.length; i++) ds.push(await cauHien(env, a, luot.id, i, 1)); for (const x of tl) xong[x.i] = (await thuTu(env, luot.id, x.i, 1, a.cau[x.i].chon.length)).indexOf(x.pick); return { cau: ds, daChon: xong }; }
    const tiep = a.cau.findIndex((_, i) => { const t = tl.filter((x) => x.i === i); return !(t.some((x) => x.ok) || t.length === 2); });
    return { tong: a.cau.length, cau: tiep < 0 ? null : await cauHien(env, a, luot.id, tiep, tl.some((x) => x.i === tiep) ? 2 : 1) };
  }
  async function luotMo(env, a, u, id) { const p = await one(env, 'SELECT * FROM ev_attempts WHERE id = ? AND user_id = ? AND assignment_id = ?', Number(id) | 0, u.id, a.id); return p || dung(404, 'khong-co', 'Không tìm thấy lượt làm này.'); }

  return {
    /* ===== GIÁO VIÊN ===== */
    async 'GET /today'({ env, request, url }) {
      const u = await vai({ env, request, url }, 'gv'), now = Date.now();
      const lop = await all(env, 'SELECT c.id, c.code AS ma, (SELECT count(*) FROM ev_users WHERE class_id = c.id) AS n, (SELECT count(*) FROM ev_users WHERE class_id = c.id AND consent = 1) AS dongY FROM ev_classes c JOIN ev_class_teachers t ON t.class_id = c.id WHERE t.user_id = ? ORDER BY c.code', u.id);
      const ds = await all(env, 'SELECT a.*, c.code AS lop FROM ev_assignments a JOIN ev_class_teachers t ON t.class_id = a.class_id JOIN ev_classes c ON c.id = a.class_id WHERE t.user_id = ? ORDER BY a.due DESC, a.id DESC LIMIT 120', u.id), b = await bangTrangThai(env, ds);
      return json({ ok: true, luc: now, lop, bai: ds.map((a) => ({ ...gon(a), dem: dem(b[a.id]) })), hoiTham: canHoiTham(ds, b, now) });
    },
    async 'GET /task'(ctx) {
      const u = await vai(ctx, 'gv'), a = await baiCua(ctx.env, u, ctx.url.searchParams.get('id')), b = await bangTrangThai(ctx.env, [a]);
      await q(ctx.env, "INSERT INTO ev_audit (at, actor, action, class_id) SELECT ?1,?2,'xem-tien-do',?3 WHERE NOT EXISTS (SELECT 1 FROM ev_audit WHERE actor = ?2 AND class_id = ?3 AND action = 'xem-tien-do' AND at > ?4)", Date.now(), u.id, a.class_id, Math.floor(Date.now() / NGAY) * NGAY).run();
      const da = b[a.id].map((x) => x.id), ngoai = await all(ctx.env, "SELECT id, username AS ma, consent FROM ev_users WHERE class_id = ? AND role = 'hs' AND id NOT IN " + co + ' ORDER BY stt', a.class_id, JSON.stringify(da));
      return json({ ok: true, luc: Date.now(), bai: gon(a), dem: dem(b[a.id]), em: b[a.id], chuaGiao: ngoai.filter((x) => x.consent).map((x) => ({ id: x.id, ma: x.ma.toUpperCase() })), chuaPhieu: ngoai.filter((x) => !x.consent).map((x) => x.ma.toUpperCase()) });
    },
    /* Bài làm của một em: chỉ giáo viên của lớp. */
    async 'GET /task/student'(ctx) {
      const u = await vai(ctx, 'gv'), a = await baiCua(ctx.env, u, ctx.url.searchParams.get('id')), em = Number(ctx.url.searchParams.get('em')) | 0, x = (await bangTrangThai(ctx.env, [a]))[a.id].find((y) => y.id === em); if (!x) return loi(404, 'khong-co', 'Em này không được giao bài.');
      const P = await all(ctx.env, 'SELECT id, n, start_at, end_at, hoc, hoc_max, anh, anh_max FROM ev_attempts WHERE assignment_id = ? AND user_id = ? ORDER BY n', a.id, em), tl = await all(ctx.env, 'SELECT attempt_id, i, vong, lang, pick, ok FROM ev_answers WHERE attempt_id IN ' + co, JSON.stringify(P.map((p) => p.id)));
      return json({ ok: true, bai: gon(a), em: x, cau: doc(a.items, []), luot: P.map((p) => ({ n: p.n, tu: p.start_at, nop: p.end_at, hoc: p.hoc, hocMax: p.hoc_max, anh: p.anh, anhMax: p.anh_max, tl: tl.filter((t) => t.attempt_id === p.id).map((t) => ({ i: t.i, vong: t.vong, chon: t.pick, ok: !!t.ok })) })) });
    },
    /* Giao mới, lưu nháp, sửa nháp, giao từ nháp. */
    async 'POST /task'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), c = await lopCua(ctx.env, u, b.lop), now = Date.now(), nhap = b.nhap === true;
      const viec = VIEC.filter((v) => (Array.isArray(b.viec) ? b.viec : []).indexOf(v) >= 0), ten = String(b.ten || '').trim().slice(0, 160);
      if (!/^[a-z0-9-]{3,40}$/.test(b.bai || '') || !ten) return loi(400, 'thieu-bai', 'Hãy chọn bài học.');
      if (!viec.length && !b.loai) return loi(400, 'thieu-viec', 'Hãy chọn ít nhất một việc cho học sinh làm.');
      const mo = Number(b.mo) > now ? Math.floor(Number(b.mo)) : now, han = Math.floor(Number(b.han));
      if (!(han >= mo + 5 * PHUT) || han > now + 200 * NGAY) return loi(400, 'sai-han', 'Hạn phải sau giờ mở ít nhất 5 phút và trong vòng 200 ngày.');
      if (c.keep_until < now) return loi(400, 'het-han-giu', 'Lớp đã hết hạn lưu dữ liệu. Hãy gia hạn lớp trước.');
      const luot = b.loai ? Math.min(3, Math.max(1, Number(b.luot) | 0)) : 1, cau = await layCau(ctx.env, u, b), items = JSON.stringify(cau); if (items.length > 100000) return loi(413, 'qua-lon', 'Bài có quá nhiều chữ.');
      let em = b.em === 'ca-lop' ? await all(ctx.env, "SELECT id, consent FROM ev_users WHERE class_id = ? AND role = 'hs' ORDER BY stt", c.id) : await emTrongLop(ctx.env, c, b.em); em = em.filter((e) => e.consent);
      if (!em.length) return loi(400, 'khong-em', 'Không có em nào nhận được bài. Em cần có phiếu đồng ý của phụ huynh; em chưa có phiếu thì thầy cô giao bằng bản giấy.');
      const v = [c.id, u.id, b.bai, ten, JSON.stringify(viec.concat('ai-' + (AI.indexOf(b.ai) >= 0 ? b.ai : 'khong'))), b.loai || '', items, luot, mo, han, nhap ? 'nhap' : 'giao', now]; let id = Number(b.id) | 0;
      if (id) {
        const cu = await baiCua(ctx.env, u, id); if (cu.status !== 'nhap' || cu.class_id !== c.id) return loi(409, 'da-giao', 'Bài đã giao thì chỉ sửa được hạn.');
        await q(ctx.env, 'UPDATE ev_assignments SET class_id = ?, by_user = ?, lesson = ?, title = ?, acts = ?, kind = ?, items = ?, tries = ?, open_at = ?, due = ?, status = ?, made_at = ? WHERE id = ?', ...v, id).run();
      } else id = (await q(ctx.env, 'INSERT INTO ev_assignments (class_id, by_user, lesson, title, acts, kind, items, tries, open_at, due, status, made_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id', ...v).first()).id;
      await ctx.env.DB.batch([q(ctx.env, 'DELETE FROM ev_targets WHERE assignment_id = ?', id), q(ctx.env, 'INSERT INTO ev_targets (assignment_id, user_id) SELECT ?, value FROM json_each(?)', id, JSON.stringify(em.map((e) => e.id))), ...(nhap ? [] : [bao(ctx.env, em.map((e) => e.id), 'moi', 'moi:' + id, id, {}, mo)]), nhatKi(ctx.env, u.id, nhap ? 'luu-nhap-bai' : 'giao-bai', { lop: c.id, ghi: b.bai + ', ' + em.length + ' em' })]);
      return json({ ok: true, id, n: em.length });
    },
    /* Giao thêm cho em chưa nhận, ví dụ em vừa nộp phiếu đồng ý. */
    async 'POST /task/add'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), a = await baiCua(ctx.env, u, b.id), em = (await emTrongLop(ctx.env, { id: a.class_id }, b.em)).filter((e) => e.consent); if (!em.length) return loi(400, 'khong-em', 'Em cần có phiếu đồng ý trước.');
      await ctx.env.DB.batch([q(ctx.env, 'INSERT OR IGNORE INTO ev_targets (assignment_id, user_id) SELECT ?, value FROM json_each(?)', a.id, JSON.stringify(em.map((e) => e.id))), ...(a.status === 'nhap' ? [] : [bao(ctx.env, em.map((e) => e.id), 'moi', 'moi:' + a.id, a.id, {}, a.open_at)]), nhatKi(ctx.env, u.id, 'giao-bai', { lop: a.class_id, ghi: a.lesson + ', thêm ' + em.length + ' em' })]);
      return json({ ok: true });
    },
    /* Sửa hạn chung, hoặc gia hạn riêng cho vài em. */
    async 'POST /task/due'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), a = await baiCua(ctx.env, u, b.id), han = Math.floor(Number(b.han)), now = Date.now();
      if (!(han > now) || han > now + 200 * NGAY) return loi(400, 'sai-han', 'Hạn mới phải sau lúc này.');
      /* Lượt bị đóng vì hết giờ (chưa bấm nộp) được mở lại để em làm tiếp. */
      const truoc = (await bangTrangThai(ctx.env, [a]))[a.id], baoHan = (ids) => (a.status === 'nhap' || !ids.length ? [] : [bao(ctx.env, ids, 'han', 'han:' + a.id + ':' + han, a.id, { han }, a.open_at)]), xongGio = (ids) => q(ctx.env, "UPDATE ev_asks SET done_at = ? WHERE assignment_id = ? AND kind = 'gio' AND done_at IS NULL AND user_id IN " + co, now, a.id, JSON.stringify(ids));
      const moLai = (dk, ...x) => q(ctx.env, 'UPDATE ev_attempts SET end_at = NULL, hoc = NULL, hoc_max = NULL, anh = NULL, anh_max = NULL WHERE assignment_id = ? AND end_at = (SELECT COALESCE(t.due, ?) FROM ev_targets t WHERE t.assignment_id = ev_attempts.assignment_id AND t.user_id = ev_attempts.user_id)' + dk, a.id, a.due, ...x);
      if (b.em === undefined) await ctx.env.DB.batch([...(han > a.due ? [moLai('')] : []), q(ctx.env, "UPDATE ev_assignments SET due = ?, status = CASE WHEN status = 'dong' THEN 'giao' ELSE status END WHERE id = ?", han, a.id), q(ctx.env, 'UPDATE ev_targets SET due = NULL WHERE assignment_id = ? AND due <= ?', a.id, han), ...(han === a.due ? [] : (() => { const ai = truoc.filter((x) => x.tt !== 'xong' && !(x.giaHan && x.han > han)).map((x) => x.id); return [...baoHan(ai), ...(han > a.due ? [xongGio(ai)] : [])]; })()), nhatKi(ctx.env, u.id, 'sua-han', { lop: a.class_id, ghi: a.lesson })]);
      else {
        if (han <= a.due) return loi(400, 'sai-han', 'Hạn riêng phải sau hạn chung.');
        const em = await emTrongLop(ctx.env, { id: a.class_id }, b.em); await ctx.env.DB.batch([moLai(' AND user_id IN ' + co, JSON.stringify(em.map((e) => e.id))), q(ctx.env, 'UPDATE ev_targets SET due = ? WHERE assignment_id = ? AND user_id IN ' + co, han, a.id, JSON.stringify(em.map((e) => e.id))), ...baoHan(em.map((e) => e.id).filter((i) => truoc.some((x) => x.id === i))), xongGio(em.map((e) => e.id)), nhatKi(ctx.env, u.id, 'gia-han', { lop: a.class_id, ai: em.length === 1 ? em[0].id : null, ghi: a.lesson })]);
      }
      return json({ ok: true });
    },
    async 'POST /task/note'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), a = await baiCua(ctx.env, u, b.id), nx = String(b.nx || '').trim(); if (nx.length > 600) return loi(400, 'dai', 'Nhận xét dài tối đa 600 kí tự.');
      const cu = await one(ctx.env, 'SELECT note FROM ev_targets WHERE assignment_id = ? AND user_id = ?', a.id, Number(b.em) | 0); if (cu && cu.note === nx) return json({ ok: true });
      const r = await q(ctx.env, 'UPDATE ev_targets SET note = ?, note_at = ? WHERE assignment_id = ? AND user_id = ?', nx, nx ? Date.now() : null, a.id, Number(b.em) | 0).run(); if (!r.meta.changes) return loi(404, 'khong-co', 'Em này không được giao bài.');
      await ctx.env.DB.batch([q(ctx.env, "UPDATE ev_asks SET done_at = ? WHERE assignment_id = ? AND user_id = ? AND kind = 'hieu' AND done_at IS NULL AND ? <> ''", Date.now(), a.id, Number(b.em) | 0, nx), nx ? bao(ctx.env, [Number(b.em) | 0], 'nx', 'nx:' + a.id, a.id) : q(ctx.env, 'DELETE FROM ev_notices WHERE user_id = ? AND ukey = ?', Number(b.em) | 0, 'nx:' + a.id), nhatKi(ctx.env, u.id, 'nhan-xet', { lop: a.class_id, ai: Number(b.em) | 0, ghi: a.lesson })]); return json({ ok: true });
    },
    /* Nhắc bài: xem = true thì chỉ cho biết ai nhận, chưa gửi. Không nhắc em đã xong; mỗi em tối đa một lời nhắc mỗi ngày. */
    async 'POST /task/remind'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), a = await baiCua(ctx.env, u, b.id), now = Date.now(), m = MAU.find((x) => x[0] === b.mau), hien = hienLuc(now), khoa = 'nhac:' + ngayVn(hien); if (!m) return loi(400, 'thieu-mau', 'Hãy chọn một mẫu lời nhắc.');
      if (a.status === 'nhap' || a.open_at > now) return loi(409, 'chua-mo', 'Bài này chưa mở cho học sinh.');
      const ds = (await bangTrangThai(ctx.env, [a]))[a.id], chon = Array.isArray(b.em) ? b.em.map(Number) : null, da = (await all(ctx.env, 'SELECT user_id FROM ev_notices WHERE ukey = ? AND user_id IN ' + co, khoa, JSON.stringify(ds.map((x) => x.id)))).map((x) => x.user_id);
      const lop = await all(ctx.env, "SELECT a.*, '' AS lop FROM ev_assignments a WHERE a.class_id = ? AND a.status <> 'nhap' ORDER BY a.due DESC LIMIT 60", a.class_id), tham = canHoiTham(lop, await bangTrangThai(ctx.env, lop), now).map((x) => x.id);
      const xet = ds.filter((x) => !chon || chon.indexOf(x.id) >= 0).map((x) => ({ id: x.id, ma: x.ma, tham: tham.indexOf(x.id) >= 0, bo: x.tt === 'xong' ? 'xong' : da.indexOf(x.id) >= 0 ? 'da-nhac' : (m[4] === 'truoc' && x.han < now) || (m[4] === 'sau' && x.han >= now) ? 'khac-mau' : '' })), nhan = xet.filter((x) => !x.bo), bai = { ten: a.title, han: a.due, phut: uocTinh(viecBai(a), doc(a.items, []).length) };
      const ra = { ok: true, nhan: nhan.map((x) => x.ma), tham: nhan.filter((x) => x.tham).map((x) => x.ma), boXong: xet.filter((x) => x.bo === 'xong').length, daNhac: xet.filter((x) => x.bo === 'da-nhac').map((x) => x.ma), khacMau: xet.filter((x) => x.bo === 'khac-mau').map((x) => x.ma), vi: m[2](bai), en: m[3](bai), hien: hien > now ? hien : null };
      if (b.xem === true || !nhan.length) return json({ ...ra, gui: 0 });
      /* Hạn của từng em có thể khác nhau nên ghi hạn riêng vào lời nhắc. */
      const theoHan = {}; nhan.forEach((x) => { const h = ds.find((y) => y.id === x.id).han; (theoHan[h] = theoHan[h] || []).push(x.id); });
      await ctx.env.DB.batch([...Object.entries(theoHan).slice(0, 50).map(([h, ids]) => bao(ctx.env, ids, 'nhac', khoa, a.id, { mau: m[0], han: Number(h) })), nhatKi(ctx.env, u.id, 'nhac-bai', { lop: a.class_id, ghi: a.lesson + ', ' + nhan.length + ' em' })]);
      return json({ ...ra, gui: nhan.length });
    },
    async 'POST /task/ask-done'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), a = await baiCua(ctx.env, u, b.id); await q(ctx.env, 'UPDATE ev_asks SET done_at = ? WHERE assignment_id = ? AND user_id = ? AND done_at IS NULL', Date.now(), a.id, Number(b.em) | 0).run(); return json({ ok: true });
    },
    async 'POST /task/delete'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), a = await baiCua(ctx.env, u, b.id);
      await ctx.env.DB.batch([...xoaBai(ctx.env, 'id = ?', a.id), nhatKi(ctx.env, u.id, 'xoa-bai', { lop: a.class_id, ghi: a.lesson })]); return json({ ok: true });
    },
    async 'POST /task/export'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), a = await baiCua(ctx.env, u, b.id), r = (await bangTrangThai(ctx.env, [a]))[a.id];
      await nhatKi(ctx.env, u.id, 'xuat-ket-qua', { lop: a.class_id, ghi: a.lesson }).run(); return json({ ok: true, bai: gon(a), em: r });
    },
    /* ----- Năng lực: chỉ giáo viên của lớp; tính lại mỗi lần mở, không lưu kết quả ----- */
    async 'GET /skills'(ctx) {
      const u = await vai(ctx, 'gv'), c = await lopCua(ctx.env, u, ctx.url.searchParams.get('lop')), E = await emCuaLop(ctx.env, c.id), ng = await nguongLop(ctx.env, c.id), ds = await layBangChung(ctx.env, await baiTinh(ctx.env, c.id), 's.class_id = ?', c.id), tay = {};
      (await all(ctx.env, 'SELECT user_id, y, grp FROM ev_groups WHERE class_id = ?', c.id)).forEach((x) => { tay[x.user_id + '|' + x.y] = x.grp; }); await ghiXem(ctx.env, u, c.id, 'xem-nang-luc');
      const da = {}; ds.forEach((x) => { (da[x.item] = da[x.item] || []).push(x.u); });
      return json({ ok: true, luc: Date.now(), lop: { id: c.id, ma: c.code }, nguong: ng, em: E.map((e) => ({ id: e.id, ma: e.ma.toUpperCase() })), da, ...tinhLop(ds, E.map((e) => e.id), ng, tay) });
    },
    async 'GET /skills/student'(ctx) {
      const u = await vai(ctx, 'gv'), c = await lopCua(ctx.env, u, ctx.url.searchParams.get('lop')), id = Number(ctx.url.searchParams.get('em')) | 0, e = (await emCuaLop(ctx.env, c.id)).find((x) => x.id === id); if (!e) return loi(404, 'khong-co', 'Không tìm thấy em này, hoặc em chưa có phiếu đồng ý.');
      const A = await baiTinh(ctx.env, c.id), ng = await nguongLop(ctx.env, c.id), ds = await layBangChung(ctx.env, A, 's.class_id = ? AND s.id = ?', c.id, id);
      const P = await all(ctx.env, 'SELECT p.assignment_id AS a, p.end_at, p.hoc, p.hoc_max, p.anh, p.anh_max FROM ev_attempts p WHERE p.user_id = ? AND p.n = 1 AND p.end_at IS NOT NULL AND p.assignment_id IN ' + co + ' ORDER BY p.end_at DESC LIMIT 8', id, JSON.stringify(A.map((a) => a.id)));
      const nx = await all(ctx.env, "SELECT a.id, a.title AS ten, t.note AS nx, t.note_at AS luc FROM ev_targets t JOIN ev_assignments a ON a.id = t.assignment_id WHERE t.user_id = ? AND a.class_id = ? AND t.note <> '' ORDER BY t.note_at DESC LIMIT 3", id, c.id); await ghiXem(ctx.env, u, c.id, 'xem-nang-luc');
      return json({ ok: true, luc: Date.now(), lop: { id: c.id, ma: c.code }, em: { id, ma: e.ma.toUpperCase() }, nguong: ng, y: tinhEm(ds, ng), bai: P.map((p) => ({ id: p.a, ten: A.find((a) => a.id === p.a).title, luc: p.end_at, hoc: p.hoc, hocMax: p.hoc_max, anh: p.anh, anhMax: p.anh_max })), nx });
    },
    async 'POST /skills/levels'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), c = await lopCua(ctx.env, u, b.lop), d = Number(b.dat), h = Number(b.hinh); if (!nguongOk(d, h)) return loi(400, 'sai-nguong', 'Ngưỡng là số nguyên từ 1 đến 100, mức Đạt phải cao hơn mức Đang hình thành.');
      await ctx.env.DB.batch([q(ctx.env, 'INSERT INTO ev_levels (class_id, dat, hinh) VALUES (?,?,?) ON CONFLICT(class_id) DO UPDATE SET dat = excluded.dat, hinh = excluded.hinh', c.id, d, h), nhatKi(ctx.env, u.id, 'sua-nguong', { lop: c.id, ghi: d + ', ' + h })]); return json({ ok: true });
    },
    async 'POST /skills/group'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), c = await lopCua(ctx.env, u, b.lop), id = Number(b.em) | 0, y = String(b.y || ''), n = String(b.nhom || ''); if (!/^[A-Z]{2,8}-\d{2}$/.test(y) || ['', 'bai', 'anh', 'san'].indexOf(n) < 0) return loi(400, 'sai-dang', 'Nhóm không đúng.');
      if (!(await emCuaLop(ctx.env, c.id)).some((x) => x.id === id)) return loi(404, 'khong-co', 'Không tìm thấy em này trong lớp.');
      await (n ? q(ctx.env, 'INSERT INTO ev_groups (class_id, user_id, y, grp, at) VALUES (?,?,?,?,?) ON CONFLICT(class_id, user_id, y) DO UPDATE SET grp = excluded.grp, at = excluded.at', c.id, id, y, n, Date.now()) : q(ctx.env, 'DELETE FROM ev_groups WHERE class_id = ? AND user_id = ? AND y = ?', c.id, id, y)).run(); return json({ ok: true });
    },
    /* ----- Câu lấy điểm: chỉ người soạn xem và dùng được ----- */
    async 'GET /items'(ctx) {
      const u = await vai(ctx, 'gv'); return json({ ok: true, cau: (await all(ctx.env, 'SELECT * FROM ev_private_items WHERE user_id = ? ORDER BY lesson, id', u.id)).map((x) => ({ id: x.id, bai: x.lesson, tt: x.status, ...doc(x.body, {}) })) });
    },
    async 'POST /item'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), x = soCau(b), tt = b.xacNhan === true ? 'duyet' : 'nhap', id = Number(b.id) | 0; if (!/^[a-z0-9-]{3,40}$/.test(b.bai || '')) return loi(400, 'thieu-bai', 'Hãy chọn bài học.');
      if (id) { const r = await q(ctx.env, 'UPDATE ev_private_items SET lesson = ?, body = ?, status = ?, at = ? WHERE id = ? AND user_id = ?', b.bai, JSON.stringify(x), tt, Date.now(), id, u.id).run(); return r.meta.changes ? json({ ok: true, id }) : loi(404, 'khong-co', 'Không tìm thấy câu này.'); }
      if ((await one(ctx.env, 'SELECT count(*) AS n FROM ev_private_items WHERE user_id = ?', u.id)).n >= 500) return loi(400, 'qua-nhieu', 'Mỗi thầy cô lưu tối đa 500 câu.');
      return json({ ok: true, id: (await q(ctx.env, 'INSERT INTO ev_private_items (user_id, lesson, body, status, at) VALUES (?,?,?,?,?) RETURNING id', u.id, b.bai, JSON.stringify(x), tt, Date.now()).first()).id });
    },
    async 'POST /item/delete'(ctx) { const u = await vai(ctx, 'gv'), b = await than(ctx.request); await q(ctx.env, 'DELETE FROM ev_private_items WHERE id = ? AND user_id = ?', Number(b.id) | 0, u.id).run(); return json({ ok: true }); },

    /* ===== HỌC SINH ===== */
    /* Em đã làm được gì. Bài lấy điểm chỉ tính sau khi mọi bạn hết hạn, để không lộ đáp án. */
    async 'GET /my-skills'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), now = Date.now(), A = await all(ctx.env, "SELECT a.id, a.lesson, a.title, a.kind, a.items FROM ev_assignments a JOIN ev_targets t ON t.assignment_id = a.id WHERE t.user_id = ?1 AND a.kind <> '' AND a.status <> 'nhap' AND (a.kind = 'lt' OR (SELECT max(COALESCE(z.due, a.due)) FROM ev_targets z WHERE z.assignment_id = a.id) + ?2 < ?3) ORDER BY a.id DESC LIMIT 100", u.id, DU_GIAY, now);
      return json({ ok: true, ...choEm(tinhEm(await layBangChung(ctx.env, A, 's.id = ?', u.id), await nguongLop(ctx.env, u.class_id))) });
    },
    async 'GET /my-tasks'(ctx) {
      const u = await hocSinhDuDieuKien(ctx); return json({ ok: true, luc: Date.now(), bai: await baiCuaEm(ctx.env, u) });
    },
    async 'POST /my-tasks/done'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), b = await than(ctx.request), a = await baiEm(ctx.env, u, b.id), v = String(b.viec || ''); if (viecBai(a).indexOf(v) < 0) return loi(400, 'sai-dang', 'Bài này không có việc đó.');
      await q(ctx.env, b.bo ? "UPDATE ev_targets SET acts = json_remove(acts, '$." + v + "') WHERE assignment_id = ?2 AND user_id = ?3 AND ?1 > 0" : "UPDATE ev_targets SET acts = json_set(acts, '$." + v + "', COALESCE(json_extract(acts, '$." + v + "'), ?1)) WHERE assignment_id = ?2 AND user_id = ?3", Date.now(), a.id, u.id).run();      // v đã nằm trong danh sách cố định VIEC
      return json({ ok: true });
    },
    /* Xin giúp: chỉ chọn lí do có sẵn, không có ô gõ chữ. */
    async 'POST /my-tasks/ask'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), b = await than(ctx.request), a = await baiEm(ctx.env, u, b.id), k = String(b.loai || ''); if (!Object.prototype.hasOwnProperty.call(LY_DO, k) || (!b.bo && LY_DO[k].indexOf(b.ly) < 0)) return loi(400, 'sai-dang', 'Hãy chọn một lí do có sẵn.');
      if (b.bo) await q(ctx.env, 'DELETE FROM ev_asks WHERE assignment_id = ? AND user_id = ? AND kind = ?', a.id, u.id, k).run();
      else await q(ctx.env, 'INSERT INTO ev_asks (assignment_id, user_id, kind, reason, at) VALUES (?,?,?,?,?) ON CONFLICT(assignment_id, user_id, kind) DO UPDATE SET reason = excluded.reason, at = excluded.at, done_at = NULL', a.id, u.id, k, b.ly, Date.now()).run();
      return json({ ok: true });
    },
    /* Thông báo của chính em. Lời nhắc tự động được xét ngay lúc em mở app: đã xong thì không nhắc, ban đêm không nhắc, một ngày một lời. */
    async 'GET /notices'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), now = Date.now(), ds = await baiCuaEm(ctx.env, u), homNay = 'nhac:' + ngayVn(now), p = await one(ctx.env, 'SELECT auto_off FROM ev_prefs WHERE user_id = ?', u.id), cu = await all(ctx.env, "SELECT ukey, data FROM ev_notices WHERE user_id = ? AND kind = 'nhac'", u.id), gop = (k) => cu.reduce((a, x) => a.concat(doc(x.data, {})[k] || []), []);
      const tao = nhacTuDong({ ds, now, tat: !!(p && p.auto_off), daNhacHomNay: cu.some((x) => x.ukey === homNay), daSap: gop('sap'), daTre: gop('tre') }); if (tao) await bao(ctx.env, [u.id], 'nhac', homNay, null, tao).run();
      const B = {}, xong = ds.filter((x) => x.tt === 'xong').map((x) => x.id); ds.forEach((x) => { B[x.id] = { ten: x.ten, han: x.han, phut: x.phut }; });
      const r = await all(ctx.env, 'SELECT * FROM ev_notices WHERE user_id = ? AND show_at <= ? ORDER BY show_at DESC, id DESC LIMIT 40', u.id, now), ra = [], het = [];
      for (const n of r) { const data = doc(n.data, {}), t = loiBao({ ...n, data }, B); if (!t) continue; const lien = n.assignment_id ? [n.assignment_id] : (data.sap || []).concat(data.tre || []).map((k) => parseInt(k, 10)); if (n.kind === 'nhac' && lien.every((i) => xong.indexOf(i) >= 0)) { if (!n.read_at) het.push(n.id); continue; } ra.push({ id: n.id, loai: n.kind, luc: n.show_at, moi: !n.read_at, ...t }); }
      if (het.length) await q(ctx.env, 'UPDATE ev_notices SET read_at = ? WHERE id IN ' + co, now, JSON.stringify(het)).run();      // làm xong rồi thì lời nhắc cũ tự ẩn
      return json({ ok: true, luc: now, tuDong: !(p && p.auto_off), chua: ra.filter((x) => x.moi).length, ds: ra });
    },
    async 'POST /notices/read'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), b = await than(ctx.request), ids = (Array.isArray(b.ids) ? b.ids : []).map(Number).filter(Number.isInteger).slice(0, 60); await q(ctx.env, 'UPDATE ev_notices SET read_at = ? WHERE user_id = ? AND read_at IS NULL AND id IN ' + co, Date.now(), u.id, JSON.stringify(ids)).run(); return json({ ok: true });
    },
    async 'POST /notices/auto'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), b = await than(ctx.request); await q(ctx.env, 'INSERT INTO ev_prefs (user_id, auto_off) VALUES (?,?) ON CONFLICT(user_id) DO UPDATE SET auto_off = excluded.auto_off', u.id, b.bat === false ? 1 : 0).run(); return json({ ok: true });
    },
    async 'POST /my-tasks/start'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), b = await than(ctx.request), a = await baiEm(ctx.env, u, b.id), now = Date.now(); if (!a.kind) return loi(400, 'khong-cau', 'Bài này không có câu hỏi.');
      let P = await luotCua(ctx.env, a, u), p = P.find((x) => !x.end_at); const nop = P.filter((x) => x.end_at).length;
      if (a.kind === 'ld' && now > a.han) return loi(409, 'het-han', 'Bài đã hết hạn. Em xin thầy cô gia hạn nhé.');
      if (!p) {
        if (nop >= a.tries) return loi(409, 'het-luot', 'Em đã dùng hết số lượt.'); if (nop && now > a.han) return loi(409, 'het-han', 'Bài đã hết hạn.');
        await q(ctx.env, 'INSERT OR IGNORE INTO ev_attempts (assignment_id, user_id, n, start_at) VALUES (?,?,?,?)', a.id, u.id, nop + 1, now).run(); P = await luotCua(ctx.env, a, u); p = P.find((x) => !x.end_at); if (!p) return loi(409, 'thu-lai', 'Em mở lại bài nhé.');
      }
      return json({ ok: true, luc: now, luot: p.id, n: p.n, toiDa: a.tries, loai: a.kind, ten: a.title, bai: a.lesson, han: a.han, ...(await viecLuot(ctx.env, a, p)) });
    },
    /* Trả lời một câu. Gửi lại cùng câu (mất mạng) thì nhận đúng kết quả cũ, không tính hai lần. */
    async 'POST /my-tasks/answer'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), b = await than(ctx.request), a = await baiEm(ctx.env, u, b.id), p = await luotMo(ctx.env, a, u, b.luot), i = Number(b.i), v = a.kind === 'lt' && Number(b.vong) === 2 ? 2 : 1, c = Number.isInteger(i) && a.cau[i], now = Date.now();
      const k = Number(b.chon); if (!c || !Number.isInteger(k) || k < 0 || k >= c.chon.length) return loi(400, 'sai-dang', 'Câu trả lời không đúng dạng.');
      if (p.end_at) return loi(409, 'da-nop', 'Lượt này đã nộp.'); if (a.kind === 'ld' && now > a.han + DU_GIAY) return loi(409, 'het-han', 'Đã hết giờ. Máy chủ tính những câu em gửi trước hạn.');
      if (v === 2) { const t = await one(ctx.env, 'SELECT ok FROM ev_answers WHERE attempt_id = ? AND i = ? AND vong = 1', p.id, i); if (!t || t.ok) return loi(409, 'sai-buoc', 'Câu này không cần hỏi lại.'); }
      const pick = (await thuTu(ctx.env, p.id, i, v, c.chon.length))[k], ok = pick === c.dung ? 1 : 0, lang = a.kind === 'lt' ? (v === 1 ? 'en' : 'vi') : c.mon === 'anh' ? 'en' : 'vi';
      await q(ctx.env, 'INSERT INTO ev_answers (attempt_id, i, vong, user_id, item, lang, pick, ok, at) SELECT ?1,?2,?3,?4,?5,?6,?7,?8,?9 WHERE EXISTS (SELECT 1 FROM ev_attempts WHERE id = ?1 AND end_at IS NULL) ON CONFLICT(attempt_id, i, vong) DO ' + (a.kind === 'ld' ? 'UPDATE SET pick = excluded.pick, ok = excluded.ok, at = excluded.at' : 'NOTHING'), p.id, i, v, u.id, String(c.id), lang, pick, ok, now).run();
      if (a.kind === 'ld') return json({ ok: true });      // bài lấy điểm: không báo đúng sai
      const t = await one(ctx.env, 'SELECT ok FROM ev_answers WHERE attempt_id = ? AND i = ? AND vong = ?', p.id, i, v);
      return json({ ok: true, dung: !!(t && t.ok), vong: v, tiep: await viecLuot(ctx.env, a, p) });
    },
    async 'POST /my-tasks/submit'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), b = await than(ctx.request), a = await baiEm(ctx.env, u, b.id), p = await luotMo(ctx.env, a, u, b.luot), now = Date.now(), tre = a.kind === 'ld' && now > a.han + DU_GIAY;
      if (!p.end_at) {
        if (a.kind === 'ld' && !tre && b.chon && typeof b.chon === 'object') {      // gửi kèm mọi câu, phòng khi có câu chưa tới nơi
          const r = []; for (const [s, k] of Object.entries(b.chon).slice(0, 20)) { const i = Number(s), c = a.cau[i]; if (c && Number.isInteger(k) && k >= 0 && k < c.chon.length) { const pick = (await thuTu(ctx.env, p.id, i, 1, c.chon.length))[k]; r.push([i, String(c.id), c.mon === 'anh' ? 'en' : 'vi', pick, pick === c.dung ? 1 : 0]); } }
          await q(ctx.env, "INSERT INTO ev_answers (attempt_id, i, vong, user_id, item, lang, pick, ok, at) SELECT ?1, json_extract(value,'$[0]'), 1, ?2, json_extract(value,'$[1]'), json_extract(value,'$[2]'), json_extract(value,'$[3]'), json_extract(value,'$[4]'), ?3 FROM json_each(?4) WHERE EXISTS (SELECT 1 FROM ev_attempts WHERE id = ?1 AND end_at IS NULL) ON CONFLICT(attempt_id, i, vong) DO UPDATE SET pick = excluded.pick, ok = excluded.ok, at = excluded.at", p.id, u.id, now, JSON.stringify(r)).run();
        }
        await dongLuot(ctx.env, a, p, tre ? a.han : now);
      }
      return json({ ok: true, tre });
    },
    /* Kết quả của chính em. Đáp án chỉ có khi được phép xem. */
    async 'GET /my-tasks/result'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), a = await baiEm(ctx.env, u, ctx.url.searchParams.get('id')), now = Date.now(); await dongHetHan(ctx.env, [a.id]);
      const P = (await luotCua(ctx.env, a, u)).filter((p) => p.end_at), cuoi = P[P.length - 1]; if (!cuoi) return loi(404, 'chua-nop', 'Em chưa nộp bài này.');
      const tl = await all(ctx.env, 'SELECT i, vong, pick, ok FROM ev_answers WHERE attempt_id = ?', cuoi.id);
      let xem = P.length >= a.tries || now > a.han;
      if (a.kind === 'ld') { const m = await one(ctx.env, 'SELECT max(COALESCE(t.due, a.due)) AS m FROM ev_targets t JOIN ev_assignments a ON a.id = t.assignment_id WHERE a.id = ?', a.id); xem = now > m.m + DU_GIAY; }      // đợi cả bạn được gia hạn
      return json({ ok: true, loai: a.kind, bai: a.lesson, ten: a.title, diem: tomTat(P), lan: { hoc: cuoi.hoc, hocMax: cuoi.hoc_max, anh: cuoi.anh, anhMax: cuoi.anh_max }, conLuot: Math.max(0, a.tries - P.length), nx: a.note, xemDapAn: xem,
        cau: a.cau.map((c, i) => { const t = tl.filter((x) => x.i === i), g = { y: c.y || null, vi: c.vi, en: c.en }; if (a.kind === 'lt') g.kq = t.some((x) => x.vong === 1 && x.ok) ? 'dung' : t.some((x) => x.vong === 2 && x.ok) ? 'dung-viet' : 'on-lai'; if (xem) { g.kq = g.kq || (t.some((x) => x.ok) ? 'dung' : 'on-lai'); g.dapAn = c.chon[c.dung]; g.vi2 = c.vi2; } return g; }) });
    }
  };
  function xoaBai(env, dk, ...a) { const ds = '(SELECT id FROM ev_assignments WHERE ' + dk + ')'; return [q(env, 'DELETE FROM ev_notices WHERE assignment_id IN ' + ds, ...a), q(env, 'DELETE FROM ev_asks WHERE assignment_id IN ' + ds, ...a), q(env, 'DELETE FROM ev_answers WHERE attempt_id IN (SELECT id FROM ev_attempts WHERE assignment_id IN ' + ds + ')', ...a), q(env, 'DELETE FROM ev_attempts WHERE assignment_id IN ' + ds, ...a), q(env, 'DELETE FROM ev_targets WHERE assignment_id IN ' + ds, ...a), q(env, 'DELETE FROM ev_assignments WHERE ' + dk, ...a)]; }
}
/* Xoá mọi bài giao của một lớp; dùng khi xoá lớp. */
export const xoaBaiLop = (q, env, lop) => [q(env, 'DELETE FROM ev_groups WHERE class_id = ?', lop), q(env, 'DELETE FROM ev_levels WHERE class_id = ?', lop), q(env, 'DELETE FROM ev_notices WHERE assignment_id IN (SELECT id FROM ev_assignments WHERE class_id = ?)', lop), q(env, 'DELETE FROM ev_asks WHERE assignment_id IN (SELECT id FROM ev_assignments WHERE class_id = ?)', lop), q(env, 'DELETE FROM ev_answers WHERE attempt_id IN (SELECT p.id FROM ev_attempts p JOIN ev_assignments a ON a.id = p.assignment_id WHERE a.class_id = ?)', lop), q(env, 'DELETE FROM ev_attempts WHERE assignment_id IN (SELECT id FROM ev_assignments WHERE class_id = ?)', lop), q(env, 'DELETE FROM ev_targets WHERE assignment_id IN (SELECT id FROM ev_assignments WHERE class_id = ?)', lop), q(env, 'DELETE FROM ev_assignments WHERE class_id = ?', lop)];

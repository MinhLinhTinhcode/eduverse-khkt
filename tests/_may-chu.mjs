/* Giả lập D1 bằng SQLite trong bộ nhớ, gọi thẳng mã máy chủ. Mọi dữ liệu ở đây là DỮ LIỆU MẪU. */
import fs from 'node:fs'; import path from 'node:path'; import { DatabaseSync } from 'node:sqlite'; import { root } from './_load.mjs';
import { xuLi } from '../server/duong-goi.js'; import { maTotp } from '../server/ma-hoa.js';
export const LUOC_DO = ['0001_nen_2_1', '0002_duyet_hoc_lieu', '0003_giao_bai', '0004_thong_bao', '0005_nang_luc'].map((f) => fs.readFileSync(path.join(root, 'db/migrations/' + f + '.sql'), 'utf8')).join('\n');
export function d1(file = ':memory:') {
  const db = new DatabaseSync(file); db.exec(LUOC_DO);
  const chay = (sql, a, kieu) => { const p = db.prepare(sql); if (kieu === 'all') return { results: p.all(...a).map((x) => ({ ...x })) }; if (kieu === 'first') { const r = p.get(...a); return r ? { ...r } : null; } const r = p.run(...a); return { meta: { changes: Number(r.changes) } }; };
  const st = (sql, a = []) => ({ bind: (...b) => { if (b.length > 100) throw new Error('D1: quá 100 tham số'); if (b.some((x) => x === undefined)) throw new Error('D1: tham số undefined'); return st(sql, b); }, all: async () => chay(sql, a, 'all'), first: async () => chay(sql, a, 'first'), run: async () => chay(sql, a, 'run'), _r: () => chay(sql, a, 'run') });
  return { raw: db, prepare: (s) => st(s), batch: async (l) => { db.exec('BEGIN'); try { const r = l.map((s) => s._r()); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } } };
}
export const KHOA_MAU = { PEPPER: 'mau-'.repeat(12), BACKUP_KEY: 'sao-luu-mau-'.repeat(4), SETUP_CODE: 'ma-mo-may-mau-123' };
export const taoEnv = (DB = d1()) => ({ DB, ...KHOA_MAU });
/* Một "trình duyệt" có cookie riêng. */
export function may(env, ip = '10.0.0.1') {
  let ck = '';
  const goi = async (method, p, body, h = {}) => {
    const r = await xuLi({ env, request: new Request('https://thu.test/api' + p, { method, headers: { 'x-eduverse': '1', 'cf-connecting-ip': ip, 'user-agent': 'Mozilla/5.0 (Linux; Android 14) Chrome/140', ...(ck ? { cookie: ck } : {}), ...h }, body: body === undefined ? undefined : JSON.stringify(body) }) });
    const c = r.headers.get('set-cookie'); if (c) { const v = /^([^;]*)/.exec(c)[1]; ck = /=$/.test(v) ? '' : v; }
    return { status: r.status, h: r.headers, ...(await r.json()) };
  };
  return { get: (p, h) => goi('GET', p, undefined, h), post: (p, b = {}, h) => goi('POST', p, b, h), cookie: () => ck };
}
export const totpNow = (khoa, lech = 0) => maTotp(khoa, Math.floor(Date.now() / 30000) + lech);
export async function vaoHaiLop(m, the, mk) {
  await m.post('/login', { ma: the.ma, matKhau: the.matKhau }); await m.post('/password', { moi: mk });
  const s = await m.post('/2fa/start'); const r = await m.post('/2fa/confirm', { ma: await totpNow(s.khoa, -1) }); return { khoa: s.khoa, dp: r.maDuPhong, r };
}
/* Trường mẫu: 1 quản trị, 2 giáo viên, lớp 9A2 và 9A1, mỗi lớp vài em. */
export async function truongMau(env = taoEnv()) {
  const qt = may(env), g1 = may(env), g2 = may(env), giu = Date.now() + 200 * 864e5;
  const s = await qt.post('/setup', { ma: KHOA_MAU.SETUP_CODE, ten: 'qt-mau' }); const h0 = await vaoHaiLop(qt, s, 'quantri2026');
  const t1 = (await qt.post('/admin/teacher', { ma: 'gv-mot', goi: 'Cô Mẫu' })).the[0], t2 = (await qt.post('/admin/teacher', { ma: 'gv-hai', goi: 'Thầy Mẫu' })).the[0];
  const h1 = await vaoHaiLop(g1, t1, 'giaovien2026'); await vaoHaiLop(g2, t2, 'giaovien2027');
  const l1 = (await g1.post('/classes', { ma: '9A2', giu })).id, l2 = (await g2.post('/classes', { ma: '9A1', giu })).id;
  const e1 = (await g1.post('/class/students', { lop: l1, n: 4 })).the, e2 = (await g2.post('/class/students', { lop: l2, n: 2 })).the;
  const ds1 = (await g1.get('/class?id=' + l1)).em, ds2 = (await g2.get('/class?id=' + l2)).em;
  const dongY = (g, lop, em) => g.post('/class/consent', { lop, em, trangThai: 'dong-y', phieu: '2.8', daNhanPhieu: true });
  await dongY(g1, l1, ds1.slice(0, 3).map((x) => x.id)); await dongY(g2, l2, ds2.map((x) => x.id));
  const vao = async (the, mk = 'cahoc2026') => { const m = may(env); const a = await m.post('/login', the); if (a.buoc === 'doi') await m.post('/password', { moi: mk }); return m; };
  return { env, qt, g1, g2, h0, h1, l1, l2, e1, e2, ds1, ds2, dongY, vao };
}

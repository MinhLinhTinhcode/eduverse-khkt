/* Một máy học sinh giả lập: có kho riêng, tắt bật mạng được, làm rớt câu trả lời được. */
import '../js/gop-du-lieu.js'; import '../js/dong-bo.js'; import { may } from './_may-chu.mjs';
export async function chayMay(env, the) {
  const m = may(env); let r = await m.post('/login', the); if (r.status !== 200) { const { ma } = the; throw new Error('không vào được ' + ma + ' ' + r.error); }
  const S = {}, X = {}; let mang = true, rot = false; const k = 'sgk.prog'; S[k] = JSON.stringify({ nick: 'bí danh mẫu', xp: 0, days: [], best: {} });
  const db = globalThis.DongBo.tao({ kho: { get: (a) => S[a] ?? null, set: (a, v) => { S[a] = v; }, del: (a) => { delete S[a]; } }, so: { get: (a) => X[a] ?? null, set: (a, v) => { X[a] = v; } },
    api: async (me, p, b) => { if (!mang) return { ok: false, status: 0 }; const x = await (me === 'GET' ? m.get(p) : m.post(p, b)); if (rot && me === 'POST') { rot = false; return { ok: false, status: 0 }; } return x; } });
  const prog = () => JSON.parse(S[k]);
  return { prog, dongBo: () => db.dongBo(), mang: (v) => { mang = v; }, rotTraLoi: () => { rot = true; }, conCho: () => db.conCho(), hoc: (xp, bai, s) => { const p = prog(); p.xp += xp; const c = p.best[bai]; if (!c || s > c.kem.s) p.best[bai] = { kem: { s, t: 5 } }; S[k] = JSON.stringify(p); } };
}

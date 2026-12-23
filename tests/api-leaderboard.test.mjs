/* Giai đoạn 1 – mục 7: API bảng xếp hạng trả 401 khi chưa đăng nhập và chỉ hiện bạn cùng lớp (nhóm học).
   Dùng SQLite trong bộ nhớ (node:sqlite) giả lập D1 với đúng lược đồ db/schema.sql. */
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import path from 'node:path'; import { DatabaseSync } from 'node:sqlite';
import { root } from './_load.mjs';

function d1() {
  const db = new DatabaseSync(':memory:');
  db.exec(fs.readFileSync(path.join(root, 'db/schema.sql'), 'utf8'));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    first: async () => db.prepare(sql).get(...args) || null,
    run: async () => { const r = db.prepare(sql).run(...args); return { meta: { last_row_id: Number(r.lastInsertRowid), changes: r.changes } }; }
  });
  return { raw: db, prepare: (sql) => stmt(sql), batch: async (list) => Promise.all(list.map((s) => s.run())) };
}
const sha = async (s) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))).map((b) => b.toString(16).padStart(2, '0')).join('');
const src = fs.readFileSync(path.join(root, 'functions/api/[[path]].js'), 'utf8');
const mod = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));

async function setup() {
  const DB = d1(), now = Date.now();
  const ins = DB.raw.prepare("INSERT INTO users (username, name, role, salt, pin_hash, nick, xp, created_at, last_login) VALUES (?,?,?,?,?,?,?,?,?)");
  const id = (u, xp, role = 'student') => Number(ins.run(u, u, role, 's', 'h', u, xp, now, now).lastInsertRowid);
  const me = id('hs01', 100), ban = id('hs02', 300), nguoiLa = id('hs99', 900), gv = id('gv01', 0, 'teacher');
  DB.raw.prepare('INSERT INTO groups (id, name, code, owner, created_at) VALUES (1, ?, ?, ?, ?)').run('9A', 'ABC123', gv, now);
  for (const u of [me, ban]) DB.raw.prepare('INSERT INTO group_members (group_id, user_id, joined_at) VALUES (1, ?, ?)').run(u, now);
  const tok = 'a'.repeat(64);
  DB.raw.prepare('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?,?,?,?)').run(await sha(tok), me, now, now + 3600e3);
  return { env: { DB }, tok };
}
const call = (env, p, tok) => mod.onRequest({ env, request: new Request('https://x.test/api' + p, { headers: tok ? { authorization: 'Bearer ' + tok } : {} }) });

test('GET /leaderboard chưa đăng nhập: 401', async () => {
  const { env } = await setup(); const r = await call(env, '/leaderboard');
  assert.equal(r.status, 401);
});
test('GET /rank/more chưa đăng nhập: 401', async () => {
  const { env } = await setup(); const r = await call(env, '/rank/more');
  assert.equal(r.status, 401);
});
test('Token sai: 401', async () => {
  const { env } = await setup(); const r = await call(env, '/leaderboard', 'b'.repeat(64));
  assert.equal(r.status, 401);
});
test('Đã đăng nhập: chỉ thấy mình và bạn cùng nhóm, không thấy người ngoài lớp, không lưu đệm công khai', async () => {
  const { env, tok } = await setup(); const r = await call(env, '/leaderboard', tok);
  assert.equal(r.status, 200);
  assert.match(r.headers.get('cache-control'), /no-store/);
  const j = await r.json(); const nicks = j.top.map((u) => u.nick);
  assert.deepEqual(nicks, ['hs02', 'hs01']);
  assert.ok(!nicks.includes('hs99'));
  assert.ok(j.top.every((u) => !('name' in u)), 'không trả họ tên');
});
test('GET /rank/more đã đăng nhập: chạy được và trả 200', async () => {
  const { env, tok } = await setup(); const r = await call(env, '/rank/more', tok);
  assert.equal(r.status, 200);
});

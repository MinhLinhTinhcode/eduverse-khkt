/* Bảng cách đọc từ mượn (tools/mo-phong/cach_doc.py) và lời dẫn mới: kí hiệu phải được đổi hết trước khi đưa cho giọng máy */
import test from 'node:test'; import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process'; import fs from 'node:fs';
const T = new URL('../tools/mo-phong/', import.meta.url).pathname;
const noi = (ds) => { const r = spawnSync('python3', ['-B', '-c', 'import sys,json;sys.path.insert(0,sys.argv[1]);from cach_doc import noi;print(json.dumps([noi(t) for t in json.load(sys.stdin)]))', T], { input: JSON.stringify(ds), encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return JSON.parse(r.stdout); };
const boQua = spawnSync('python3', ['--version']).status !== 0 && 'máy không có python3';
test('khí CO, CO₂, COOH, RNA đọc đúng và không lẫn nhau', { skip: boQua }, () => {
  assert.deepEqual(noi(['Khí CO rất độc.', 'thành khí CO, không phải khí CO₂', 'Nhóm –COOH', 'mRNA, tRNA và DNA', 'Gang có carbon.']),
    ['Khí xê ô rất độc.', 'thành khí xê ô, không phải khí các bon đai ốc xai', 'Nhóm xê, ô, ô, hát', 'Em a rờ en a, tê a rờ en a và đê en a', 'Gang có các bon.']);
});
test('lời dẫn mới: không còn kí hiệu chưa đổi, mỗi câu ngắn', { skip: boQua }, () => {
  const L = JSON.parse(fs.readFileSync(T + 'loi_moi.json', 'utf8')), ds = Object.values(L).flatMap((d) => Object.values(d)).map((t) => t.replace(/\[(nhanh|thuong|cham|ratcham)\]|\|/g, ' ').replace(/\s+/g, ' ').trim());
  assert.equal(Object.keys(L).length, 11);
  noi(ds).forEach((t, i) => { assert.ok(!/[₀-₉→+%[\]|]|(?<!\p{L})[A-Z]{2,}/u.test(t), t); for (const c of ds[i].split(/[.!?…]/)) assert.ok(c.trim().split(/\s+/).length <= 24, 'câu dài: ' + c); });
});

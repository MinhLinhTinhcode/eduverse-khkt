/* Bài đã đối chiếu SGK: Tin học 9 Bài 1–13a (bản 2.5), Bài 14–17 và Toán 8 chương I (bản 2.4). */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { load } from './_load.mjs';
const w = load([...fs.readFileSync('tools/index.template.html', 'utf8').matchAll(/src="(js\/(?:data\/|illustrations|interactive|icons)[^"]*)"/g)].map((m) => m[1])), T = w.TEXTBOOK;
const TIN = [1, 2, 3, 4, 5, 6, 7, 8, '9a', '10a', '11a', '12a', '13a', 14, 15, 16, 17].map((n) => 'tin9-bai' + n), TOAN = Object.keys(T.lessons).filter((k) => /^toan8-/.test(k)), khoi = (id) => T.lessons[id].pages.flatMap((p) => p.blocks);
const gia = (n) => (n > 50 ? 50 * 500 + (n - 50) * 400 : n * 500), so = (s) => Number(String(s).replace(/[^\d-]/g, ''));
test('Từ khoá, hình vẽ, câu hỏi: đủ và hợp lệ', () => {
  [...TIN, ...TOAN].forEach((id) => { const s = JSON.stringify(T.lessons[id]); [...s.matchAll(/\{([^{}|"$\\]+)\|([a-z-]+)\}/g)].forEach((m) => assert.ok(T.glossary[m[2]], id + ' thiếu từ ' + m[2]));
    khoi(id).forEach((b) => { if (b.t === 'fig') assert.ok(T.art[b.art], id + ' ' + b.art); if (b.t === 'vocab') b.keys.forEach((k) => assert.ok(T.glossary[k], id + ' ' + k));
      if (b.t === 'quiz') { assert.equal(new Set(b.items.map((q) => q.id)).size, b.items.length); b.items.forEach((q) => { assert.ok(q.options[q.answer] && q.whyVi && q.whyEn && q.en); assert.equal(new Set(q.options.map((o) => o.vi)).size, q.options.length, id + q.id); }); } }); });
});
test('Tin học 9: đúng ngôn ngữ của SGK, đủ các bước, số trang trong app giữ nguyên', () => {
  TIN.forEach((id) => assert.doesNotMatch(JSON.stringify(T.lessons[id]), /python|input\(|print\(/i, id));
  [['tin9-bai14', [56, 57, 58, 59]], ['tin9-bai15', [60, 61, 62, 63]], ['tin9-bai16', [64, 65, 66, 67]], ['tin9-bai17', [68, 69, 70, 71]]].forEach(([id, l]) => assert.deepEqual([...T.lessons[id].pages].map((p) => p.number), l));
  assert.equal(khoi('tin9-bai14').find((b) => b.t === 'table').rows.length, 6); assert.equal(khoi('tin9-bai15').find((b) => b.t === 'table').rows.length, 5); assert.equal(khoi('tin9-bai16').filter((b) => b.t === 'scratch').length, 2);
});
test('Tính tiền in: bảng kiểm thử, lời giải, câu hỏi khớp phép tính', () => {
  khoi('tin9-bai16').find((b) => b.t === 'table').rows.slice(1).forEach((r) => { const n = so(r[0]); if (n < 1 || n > 200) assert.equal(r[1].vi, 'Hỏi lại'); else assert.equal(so(r[1]), gia(n), r[0]); });
  assert.equal(gia(30), 15000); assert.equal(gia(120), 53000); assert.equal(gia(60), 29000); const q = (id, k) => { const x = khoi(id).find((b) => b.t === 'quiz').items.find((i) => i.id === k); return so(x.options[x.answer].vi); };
  assert.equal(q('tin9-bai15', 'q6'), gia(60)); assert.equal(q('tin9-bai16', 'q3'), gia(51));
});
/* Chạy đúng từng dòng của Chương trình 16.1 và 16.2 */
function chay(rows, nhap) {
  const B = {}; let tl = '', noi = null, hoi = 0; const tinh = (e) => { e = e.replace(/trả lời/g, 'tl').replace(/không phải/g, '!').replace(/hoặc/g, '||').replace(/ = /g, ' == '); let k = 0; e = e.replace(/<(?=[<!a-z(])/g, '(').replace(/>(?=>|$)/g, ')').replace(/(\d)>(?= \|\|)/g, '$1)'); return Function('B', 'tl', 'with(B){return (' + e + ')}')(B, Number(tl)); };
  const than = (i) => { let j = i + 1; while (j < rows.length && rows[j][1] > rows[i][1]) j++; return j; };
  const di = (a, b) => { for (let i = a; i < b; i++) { const s = rows[i][2]; let m;
    if (/^hỏi/.test(s)) { hoi++; if (hoi > 50) throw new Error('lặp mãi'); tl = nhap.shift(); if (tl === undefined) throw new Error('hết dữ liệu'); }
    else if ((m = /^đặt (\w+) thành (.+)$/.exec(s))) B[m[1]] = tinh(m[2]);
    else if ((m = /^lặp lại cho đến khi (.+)$/.exec(s))) { const j = than(i); while (!tinh(m[1])) di(i + 1, j); i = j - 1; }
    else if ((m = /^nếu (<.+>) thì$/.exec(s))) { const j = than(i), k = than(j); if (tinh(m[1])) di(i + 1, j); else di(j + 1, k); i = k - 1; }
    else if (/^nói/.test(s)) noi = /\[Chưa có ai góp\]/.test(s) ? 'chưa có' : B[/và (\w+)\)/.exec(s)[1]]; } };
  di(0, rows.length); return { noi, hoi };
}
test('Chạy từng khối lệnh Scratch cho đúng kết quả mong đợi', () => {
  const [a, b] = khoi('tin9-bai16').filter((x) => x.t === 'scratch').map((x) => x.rows);
  [1, 30, 50, 51, 120, 200].forEach((n) => assert.deepEqual(chay(a, [n]), { noi: gia(n), hoi: 1 }));
  assert.deepEqual(chay(a, [0, 250, 60]), { noi: 29000, hoi: 3 });
  assert.equal(chay(b, [20, 50, 10, 0]).noi, 80); assert.equal(chay(b, [100, 0]).noi, 100); assert.equal(chay(b, [0]).noi, 'chưa có'); assert.equal(chay(b, [5, 15, 30, 0]).noi, 50);
});
test('Toán 8: mỗi câu hỏi chỉ có một đáp án đúng khi thay số', () => {
  /* Đọc biểu thức: tổng, tích (·), chia (:), tích ngầm như 3x^2y; "A : 3xy" là chia cho cả đơn thức 3xy */
  const tinh = (src, V) => { const t = src.replace(/[$\s]|\\left|\\right/g, '').replace(/−/g, '-').replace(/=$/, '').match(/\\frac|\\cdot|\d+|[a-z]|[-+:^(){}]/g); let i = 0; const la = (c) => t[i] === c && (i++, true);
    const nt = () => { let v; if (la('(') || la('{')) { v = tong(); i++; } else if (la('\\frac')) { const a = nt(), b = nt(); v = a / b; } else { const k = t[i++]; v = /\d/.test(k) ? Number(k) : V[k]; } if (la('^')) v = v ** nt(); return v; };
    const don = () => { let g = 1; while (la('-')) g = -g; let v = nt(); while (i < t.length && /^(\\frac|\d+|[a-z]|\()$/.test(t[i])) v *= nt(); return g * v; };
    const tich = () => { let v = don(); for (;;) { if (la('\\cdot')) v *= don(); else if (la(':')) v /= don(); else return v; } };
    const tong = () => { let v = tich(); for (;;) { if (la('+')) v += tich(); else if (la('-')) v -= tich(); else return v; } }; const r = tong(); assert.equal(i, t.length, src); return r; };
  const v = (e) => [tinh(e, { x: 1.7, y: 0.6, a: 1.3, b: 2.1, c: 0.4 }), tinh(e, { x: -2.3, y: 1.9, a: 0.7, b: -1.1, c: 3 })];
  let n = 0; TOAN.forEach((id) => khoi(id).filter((b) => b.t === 'quiz').forEach((b) => b.items.forEach((q) => { const m = /^\$([^$]*)=\$$/.exec(q.vi); if (!m) return; const d = v(m[1]); q.options.forEach((o, i) => { const e = v(o.vi), bang = e.every((x, k) => Math.abs(x - d[k]) < 1e-6 * (1 + Math.abs(x))); assert.equal(bang, i === q.answer, id + ' ' + q.id + ' đáp án ' + i); }); n++; })));
  assert.ok(n >= 14, String(n));
});
test('Toán 8: bài tập của app đánh số "Câu", không trùng kiểu số của SGK', () => { TOAN.forEach((id) => assert.doesNotMatch(JSON.stringify(T.lessons[id]), /\*\*\d\.\d+\.\*\*/, id)); });

/* Bảng tính nhà bạn Khoa đi suốt Bài 9a–13a: tính lại từ dữ liệu gốc rồi so với mọi bảng kết quả */
test('Bài 9a–13a: số lần, tổng tiền, tỉ lệ, còn lại khớp dữ liệu gốc', () => {
  const bang = (id) => khoi('tin9-bai' + id).filter((b) => b.cls === 'vtbl--sheet').map((b) => b.rows.slice(1).map((r) => r.slice(1).map((c) => (c && c.vi) || c)));
  const chi = bang('9a')[0].slice(2).map((r) => [r[1], Number(r[2])]), thu = bang('11a')[1].slice(1).map((r) => [r[1], Number(r[2])]);
  assert.equal(chi.length, 8); const dem = (D, k) => D.filter((r) => r[0] === k).length, tong = (D, k) => D.filter((r) => k === undefined || r[0] === k).reduce((a, r) => a + r[1], 0);
  const ds = bang('9a')[1].slice(1).map((r) => r[0]); chi.forEach((r) => assert.ok(ds.includes(r[0]), r[0]));
  bang('10a')[0].slice(1).forEach((r) => assert.equal(Number(r[1]), dem(chi, r[0]), r[0]));
  const so2 = (B, D) => B.slice(1).forEach((r) => { const k = r[0] === 'Tổng' ? undefined : r[0]; assert.equal(Number(r[1]), k ? dem(D, k) : D.length, r[0]); assert.equal(Number(r[2]), tong(D, k), r[0]); });
  so2(bang('11a')[0], chi); so2(bang('13a')[0], thu);
  const nhom = bang('12a')[0].slice(1, -1), tatCa = tong(chi); bang('12a')[1].slice(1).forEach(([n, t, p]) => { const v = nhom.filter((r) => r[2] === n).reduce((a, r) => a + tong(chi, r[0]), 0); assert.equal(Number(t), v); assert.equal(p, v / tatCa * 100 + '%'); });
  const th = bang('13a')[1].slice(1).map((r) => r[1]); assert.equal(th.join(), [tong(thu), tatCa, tong(thu) - tatCa, 'Còn dư'].join());
  const v8 = bang('8')[0].slice(1); v8.slice(0, 3).forEach((r) => assert.equal(r[1] * r[2], Number(r[3]))); assert.equal(v8.slice(0, 3).reduce((a, r) => a + Number(r[3]), 0), Number(v8[3][3]));
});
test('Tin học 9 Bài 1–13a: số trang trong app giữ nguyên để không mất tiến độ', () => {
  const P = { 1: [5, 10], 2: [9, 12], 3: [12, 15], 4: [15, 20], 5: [20, 23], 6: [23, 27], 7: [27, 30], 8: [30, 34], '9a': [34, 41], '10a': [41, 45], '11a': [45, 47], '12a': [48, 51], '13a': [52, 55] };
  Object.entries(P).forEach(([k, [a, b]]) => assert.equal(T.lessons['tin9-bai' + k].pages.map((p) => p.number).join(), Array.from({ length: b - a + 1 }, (_, i) => a + i).join(), k));
});

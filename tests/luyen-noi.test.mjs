/* (Lấy từ bản remix buimai123/eduverse-khkt 2.0, sửa đường dẫn số phiên bản sang js/toi.js.) Mục Luyện nói: đủ câu dùng ngay, có cách đọc, tìm không dấu, không mất tiến độ cũ. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const kho = {}; const w = { localStorage: { getItem: (k) => kho[k] || null, setItem: (k, v) => { kho[k] = v; } }, addEventListener() {} }; w.window = w; w.document = { addEventListener() {} };
const c = vm.createContext(w);
['js/hinh-ve.js', 'js/phrases.js', 'js/data/cau-lop.js', 'js/talk.js'].forEach((f) => vm.runInContext(fs.readFileSync(f, 'utf8'), c));
const T = w.Talk.tabs(), moi = ['em', 'thay'].flatMap((t) => T[t].g.flatMap((g) => g.items));
test('Mỗi lúc trong tiết có đúng 6 câu dùng ngay', () => T.thay.g.forEach((g) => assert.equal(g.ngay, 6, g.id)));
test('Từ 200 câu, câu nào cũng có nghĩa và cách đọc', () => {
  assert.ok(moi.length >= 200, String(moi.length)); moi.forEach((x) => { assert.ok(x.vi, x.en); assert.deepEqual([...w.CauLop.chua(x.en)], [], x.en); });
  Object.values(w.CauLop.dap).flat().forEach((d) => assert.deepEqual([...w.CauLop.chua(d[0])], [], d[0]));
});
test('Hay dùng, cứu nguy, câu đáp, từ tìm đều trỏ tới câu có thật', () => {
  const co = new Set(moi.map((x) => x.en)); [...w.CauLop.hay, ...w.CauLop.cuu, ...Object.keys(w.CauLop.dap), ...Object.keys(w.CauLop.tim)].forEach((e) => assert.ok(co.has(e), e));
});
test('Không câu nào lặp trong phần thầy cô; không câu cũ nào bị rơi', () => {
  const k = T.thay.g.flatMap((g) => g.items.flatMap((x) => x.keys)); assert.equal(new Set(k).size, k.length); assert.equal(k.length, w.Phrases.total());
  [...T.em.g, ...T.thay.g].forEach((g) => { assert.ok(g.items.length >= 20, g.id + ' ' + g.items.length); const n = g.items.map((x) => x.en.toLowerCase()); assert.equal(new Set(n).size, n.length, g.id); });
  assert.equal(T.em.g[0].items[7].keys[0], 'em.chao.7'); assert.equal(T.em.g[0].items[7].en, 'See you tomorrow, teacher.');
});
test('Tìm bằng tiếng Việt, có dấu hoặc không', () => {
  const dau = (t, q) => w.Talk.search(t, q).slice(0, 3).map((r) => r.x.en);
  assert.ok(dau('thay', 'trat tu').includes('Be quiet, please.')); assert.ok(dau('thay', 'mở sách').includes('Open your books to page 10.'));
  assert.ok(dau('em', 'xin phép ra ngoài').includes('May I go out?')); assert.ok(dau('thay', 'khen gioi').some((e) => /Good job|Well done|Excellent/.test(e))); assert.equal(w.Talk.search('thay', 'zzz').length, 0);
});
test('Nhóm câu nào cũng có hình riêng, không trùng', () => {
  const h = ['em', 'thay'].flatMap((t) => T[t].g.map((g) => g.hinh)); assert.equal(new Set(h).size, h.length); h.forEach((k) => { assert.ok(w.HinhVe.canh(k), k); });
  let nang = 0; [...w.HinhVe.ds, ...w.HinhVe.dsMon.map((k) => 'd-' + k)].forEach((k) => { const n = fs.statSync('img/hinh/' + k + '.webp').size; nang += n; assert.ok(n < 60000, k + ' ' + n); }); assert.ok(nang < 1200000, String(nang));
});
test('Số phiên bản khớp nhau; phông chữ có đủ tệp', () => {
  const v = JSON.parse(fs.readFileSync('package.json', 'utf8')).version.replace(/\.0$/, ''); assert.ok(fs.readFileSync('js/toi.js', 'utf8').includes("BAN = '" + v + ' ')); assert.ok(fs.readFileSync('PHIEN_BAN.md', 'utf8').includes('## ' + v + ' '));
  const css = fs.readFileSync('css/styles.css', 'utf8'); [...css.matchAll(/url\(\.\.\/(fonts\/[^)]+)\)/g)].forEach((m) => assert.ok(fs.existsSync(m[1]), m[1])); assert.ok(!/fonts\.googleapis/.test(fs.readFileSync('index.html', 'utf8')));
});

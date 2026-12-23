/* Mọi lệnh LaTeX dùng trong dữ liệu bài học phải được js/app.js hỗ trợ (tránh mất Ω, ρ… mà không ai biết). */
import test from 'node:test'; import assert from 'node:assert'; import fs from 'node:fs';
const app = fs.readFileSync('js/app.js', 'utf8');
test('Lệnh công thức trong bài học đều được hỗ trợ', () => {
  const used = {};
  fs.readdirSync('js/data').filter((f) => /^lesson-.*\.js$/.test(f)).forEach((f) => fs.readFileSync('js/data/' + f, 'utf8').replace(/\$([^$\n]{1,200})\$/g, (m, t) => t.replace(/\\\\([A-Za-z]+)/g, (q, k) => { used[k] = f; })));
  const miss = Object.keys(used).filter((k) => !new RegExp("'" + k + "'|\\b" + k + ": '").test(app));
  assert.deepEqual(miss.map((k) => k + ' (' + used[k] + ')'), []);
});

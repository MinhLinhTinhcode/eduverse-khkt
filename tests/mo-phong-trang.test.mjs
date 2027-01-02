/* Mọi trang trong mo-phong/: mã tách tệp (chạy được với CSP), không gửi dữ liệu, đủ tiếng cho từng câu, đủ bốn mục, dưới 2 MB */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const M = new URL('../mo-phong/', import.meta.url), T = new URL('../tools/mo-phong/', import.meta.url), doc = (u) => fs.readFileSync(u, 'utf8');
const chung = JSON.parse(doc(new URL('chung/loi.json', T))).map((r) => r[0]);
for (const b of ['bai-14', 'bai-17', 'bai-18-20', 'bai-20', 'bai-24-26-27', 'bai-25', 'bai-30', 'bai-34', 'bai-38-39-40', 'bai-42', 'bai-43', 'bai-3', 'bai-6', 'bai-7', 'bai-32', 'bai-35', 'bai-46', 'toan-31-32', 'bai-31', 'toan-11-12', 'bai-21', 'bai-16', 'toan-18', 'bai-49', 'bai-48', 'bai-22-23', 'bai-28', 'bai-5', 'bai-51', 'bai-02', 'bai-29', 'bai-33', 'bai-4', 'bai-44', 'bai-41', 'bai-45', 'bai-50', 'bai-15', 'bai-47', 'bai-1', 'toan-10', 'bai-36-37', 'toan-25-26', 'bai-10', 'toan-115', 'toan-30', 'toan-22-23-24', 'bai-8-9', 'bai-19', 'bai-11-12', 'bai-13']) test('trang ' + b, () => {
  const D = new URL(b + '/', M), html = doc(new URL('index.html', D)), app = doc(new URL('app.js', D)), src = doc(new URL(b + '/src/main.js', T));
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html) && !/\son[a-z]+=/i.test(html) && !/<iframe/i.test(html), 'không mã viết thẳng, không iframe');
  assert.ok(/class="nhap"[^>]*>Demo</.test(html) && !html.includes('Bản nháp') && html.includes('Về bài học'));
  for (const t of ['Dự đoán', 'Quan sát', 'Giải thích', 'Khám phá']) assert.ok(html.includes('>' + t + '</button>'), 'mục ' + t);
  assert.ok(!/sendBeacon|XMLHttpRequest|localStorage|speechSynthesis|data:audio|https?:\/\//.test(app.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')), 'không gọi ra ngoài');
  let tong = 0; const loi = JSON.parse(doc(new URL(b + '/loi.json', T))), keys = loi.map((r) => r[0]);
  for (const f of ['index.html', 'app.js', 'style.css', ...keys.map((k) => 'am/' + k + '.mp3')]) tong += fs.statSync(new URL(f, D)).size;
  assert.ok(tong < 2 * 1024 * 1024, 'nặng ' + (tong / 1048576).toFixed(2) + ' MB');
  // câu được gọi bằng tên viết thẳng trong mã đều có trong danh sách và có tệp tiếng
  for (const m of src.matchAll(/say\(\[?((?:'\w+'(?:,\s*)?)+)\]?\)/g)) for (const k of m[1].match(/\w+/g)) assert.ok(keys.includes(k) || chung.includes(k), 'thiếu câu ' + k);
});

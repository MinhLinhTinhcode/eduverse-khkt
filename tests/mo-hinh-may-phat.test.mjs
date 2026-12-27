/* Kiểm thử hàm tính thuần của mô hình 3D máy phát điện xoay chiều (tools/mo-phong/bai-14/src/vatly.js)
   và trang đã gom (mo-phong/bai-14/). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { state, count, through, deg, wrap, N0, N_MAX, N_OBS, LINES_Y, LINES_Z } from '../tools/mo-phong/bai-14/src/vatly.js';

const R = Math.PI / 180;
const TOTAL = LINES_Y.length * LINES_Z.length;

test('có đúng 18 đường sức', () => { assert.equal(TOTAL, 18); });

test('bốn vị trí quan sát: số đường sức, dòng điện, đèn khớp nhau', () => {
  const s0 = state(0, N_OBS), s90 = state(90 * R, N_OBS), s180 = state(180 * R, N_OBS), s270 = state(270 * R, N_OBS);
  // 0° và 180°: mặt khung vuông góc đường sức → qua nhiều nhất, dòng điện bằng 0, đèn tắt
  for (const s of [s0, s180]) { assert.equal(s.count, 18); assert.equal(s.i, 0); assert.equal(s.dir, 0); assert.equal(s.bright, 0); }
  // 90° và 270°: mặt khung song song đường sức → không đường nào qua, dòng điện lớn nhất, đèn sáng nhất (ở tốc độ đó)
  for (const s of [s90, s270]) { assert.equal(s.count, 0); assert.ok(Math.abs(Math.abs(s.i) - N_OBS / N0) < 1e-12); assert.ok(s.bright > 0.6); }
  // 270° ngược chiều 90°
  assert.equal(s90.dir, 1); assert.equal(s270.dir, -1);
  assert.equal(s90.bright, s270.bright);
});

test('dòng điện đổi chiều sau mỗi nửa vòng', () => {
  for (let d = 5; d < 180; d += 20) {
    const a = state(d * R, 0.5), b = state((d + 180) * R, 0.5);
    assert.equal(a.dir, -b.dir, 'góc ' + d);
    assert.ok(Math.abs(a.i + b.i) < 1e-12);
  }
});

test('quay nhanh hơn: tần số và cường độ đều tăng', () => {
  const slow = state(60 * R, 0.4), fast = state(60 * R, 1.2);
  assert.ok(fast.f > slow.f);
  assert.ok(Math.abs(fast.i) > Math.abs(slow.i));
  assert.ok(fast.bright > slow.bright);
  assert.ok(Math.abs(fast.i / slow.i - 3) < 1e-12); // tỉ lệ thuận với tốc độ quay
});

test('giới hạn: khung đứng yên thật (n = 0) thì không có dòng điện ở mọi góc', () => {
  for (let d = 0; d < 360; d += 15) { const s = state(d * R, 0); assert.equal(s.i, 0); assert.equal(s.bright, 0); assert.equal(s.f, 0); }
  // nhưng số đường sức vẫn đúng theo góc (đó là hình học, không phải dòng điện)
  assert.equal(state(0, 0).count, 18); assert.equal(state(90 * R, 0).count, 0);
});

test('giới hạn: tốc độ lớn nhất cho đèn sáng hết mức, không vượt 1', () => {
  const s = state(90 * R, N_MAX); assert.equal(s.bright, 1);
  const over = state(90 * R, N_MAX * 3); assert.equal(over.bright, 1); // vượt thang thì giữ ở 1, không “sáng hơn mức”
});

test('bất thường: góc âm, góc lớn hơn 360°, góc rất lớn đều quy về 0–359', () => {
  assert.equal(deg(-90 * R), 270);
  assert.equal(deg(450 * R), 90);
  assert.equal(deg(360 * 1000 * R + 180 * R), 180);
  assert.ok(wrap(-1) >= 0 && wrap(-1) < Math.PI * 2);
  assert.equal(state(-90 * R, N_OBS).dir, -1);
});

test('số đường sức giảm dần từ 0° đến 90°, đối xứng qua 90°', () => {
  let prev = 99;
  for (let d = 0; d <= 90; d += 5) { const c = count(d * R); assert.ok(c <= prev, 'góc ' + d); prev = c; assert.equal(count((180 - d) * R), c); }
  assert.ok(through(0, 0.6) && !through(90 * R, 0));
});

test('trang mô hình Bài 14: tệp riêng cùng tên miền, không mã viết thẳng, dùng chung three.js và phản hồi, không gửi dữ liệu', () => {
  const D = new URL('../mo-phong/bai-14/', import.meta.url), html = fs.readFileSync(new URL('index.html', D), 'utf8');
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), 'không có <script> viết thẳng');
  assert.ok(!/\son[a-z]+=/i.test(html) && !/<iframe/i.test(html));
  assert.ok(html.includes('../chung/three.min.js') && html.includes('../chung/phan-hoi.js') && html.includes('../chung/chung.css'), 'dùng chung');
  assert.ok(!fs.existsSync(new URL('three.min.js', D)), 'không chép bản three.js thứ hai');
  assert.ok(/href="\.\.\/\.\.\/#\/khtn-9\/bai-14\/71"/.test(html), 'nút Về bài học');
  for (const s of ['nhiều vòng dây', 'nam châm (nam châm điện) quay, cuộn dây đứng yên', 'đèn vẫn sáng', 'Bản nháp']) assert.ok(html.includes(s), 'thông tin: ' + s);
  const app = fs.readFileSync(new URL('app.js', D), 'utf8');
  assert.ok(!/sendBeacon|XMLHttpRequest|https?:\/\//.test(app.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')), 'không gọi ra ngoài');
  assert.ok(app.includes('../../img/hinh/chuc-mung.webp'));
  const loi = JSON.parse(fs.readFileSync(new URL('../tools/mo-phong/bai-14/loi.json', import.meta.url), 'utf8'));
  for (const [k, lang] of loi) {
    const has = fs.existsSync(new URL('am/' + k + '.mp3', D));
    if (lang === 'en') assert.ok(has, 'thiếu tiếng Anh ' + k);
    if (lang === 'vi') assert.ok(!has || fs.existsSync(new URL('../tools/mo-phong/bai-14/am/' + k + '.mp3', import.meta.url)), 'tiếng Việt chỉ lấy từ tệp thu âm của nhóm');
  }
  assert.ok(!fs.existsSync(new URL('../mo-hinh/', import.meta.url)), 'đã bỏ bản một tệp cũ');
  assert.ok(!fs.readFileSync(new URL('../_headers', import.meta.url), 'utf8').includes('unsafe-inline\'; style'), 'không nới quy tắc bảo mật');
});

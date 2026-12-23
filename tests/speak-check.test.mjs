/* So khớp câu mẫu với câu máy nghe được (js/speak-check.js). Chạy: npm test */
import test from 'node:test'; import assert from 'node:assert/strict';
import { load } from './_load.mjs';
const SC = load(['js/data/doc-viet.js', 'js/speak-check.js']).SpeakCheck;

test('Tách từ: bỏ dấu câu, chữ thường, số đếm thành chữ số', () => {
  assert.equal(SC.words('When the voltage increases, the current increases.').join(' '), 'when the voltage increases the current increases');
  assert.equal(SC.words("I don't understand!").join(' '), "i don't understand");
  assert.equal(SC.words('Repeat it three times').join(' '), 'repeat it 3 times');
  assert.equal(SC.words('').length, 0);
});
test('Nghe đúng hết → 100%, mức Chuẩn (xanh)', () => {
  const r = SC.compare('The critical angle is 41.8 degrees.', 'the critical angle is 41.8 degrees');
  assert.equal(r.pct, 100); assert.equal(SC.verdict(r).level, 3);
});
test('Thiếu đuôi -s: tính nửa từ, tô vàng; thiếu từ: tô đỏ', () => {
  const r = SC.compare('When the voltage increases, the current increases.', 'when the voltage increase the current');
  assert.equal(r.words.find((w) => w.w === 'increases').ok, 'near');
  assert.equal(r.words[r.words.length - 1].ok, false);
  assert.ok(r.pct > 60 && r.pct < 100, String(r.pct));
  assert.equal(SC.verdict(r).level, 2);
  assert.equal(SC.verdict(r).tag, 'Gần chuẩn');
});
test('Nói sai hết hoặc không nói → mức thấp, không lỗi', () => {
  assert.equal(SC.compare('Iron displaces copper.', 'hello world').pct, 0);
  assert.equal(SC.verdict(SC.compare('Iron displaces copper.', 'hello world')).level, 1);
  assert.equal(SC.verdict(SC.compare('', '')).level, 0);
});
test('Thứ tự từ quan trọng; chọn bản nghe khớp nhất trong nhiều bản', () => {
  assert.ok(SC.compare('magnesium is more reactive than copper', 'copper is more reactive than magnesium').pct < 100);
  const b = SC.best('Work in pairs.', ['work in peers', 'work in pairs']);
  assert.equal(b.pct, 100);
});

test('Ngưỡng màu: từ 80% xanh lá, từ 60% vàng, dưới 60% đỏ', () => {
  const v = (pct) => SC.verdict({ words: [{ w: 'x' }], pct, heard: 'x' });
  assert.equal(v(80).level, 3); assert.equal(v(80).tag, 'Chuẩn'); assert.equal(v(79).level, 2);
  assert.equal(v(60).level, 2); assert.equal(v(59).level, 1); assert.equal(v(59).tag, 'Chưa chuẩn');
  assert.equal(SC.verdict(SC.compare('hello', '')).level, 0);
});
test('Không quá khắt khe: từ na ná, tách đôi, thiếu đuôi vẫn được tính gần đúng; từ chức năng nhẹ hơn', () => {
  const r = SC.compare('current', 'car rent'); assert.equal(r.words[0].ok, 'near'); assert.equal(r.pct, 75);
  assert.equal(SC.match('resistance', 'resistence'), 0.75);
  assert.equal(SC.match('cat', 'cut'), 0);                   /* từ ngắn phải đúng hẳn */
  assert.ok(SC.compare('The current increases.', 'current increases').pct >= 80);  /* sót "the" vẫn Chuẩn */
  assert.ok(SC.compare('Good morning, everyone.', 'good mornin everyone').pct >= 80);
});
test('Phiên âm kiểu Việt: morning → mo-ninh; từ lạ giữ nguyên', () => {
  assert.equal(SC.viet('Good morning!'), 'gut mo-ninh');
  assert.equal(SC.viet('voltage'), 'vôn-tơ-gi');
  assert.equal(SC.viet('zzqx'), 'zzqx');
  assert.match(SC.vietHTML('Good morning'), /Đọc gần giống: <b>gut mo-ninh<\/b>/);
});
test('Thời gian nghe khoảng 4 giây mỗi từ (6–40 giây)', () => {
  assert.equal(SC.budget('Hello'), 6000); assert.equal(SC.budget('When the voltage increases the current increases'), 28000);
  assert.equal(SC.budget('a b c d e f g h i j k l m'), 40000);
});
test('Cạnh phiên âm IPA: chỉ hiện cách đọc kiểu Việt khi biết hết các từ', () => {
  assert.equal(SC.vietOnly('critical angle'), 'c-ri-ti-cân eng-gân');
  assert.equal(SC.vietOnly('zzqx angle'), '');
  assert.equal(SC.vietOnly(''), '');
});

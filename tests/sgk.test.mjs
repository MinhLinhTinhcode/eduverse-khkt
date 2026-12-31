/* Số trang SGK: các chỗ từng sai không được quay lại; thứ tự bài tăng dần trong từng cuốn. */
import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from './_load.mjs';
const { SGK } = load(['js/data/sgk-links.js']);
test('Trang đầu của bài trong SGK', () => {
  Object.entries({ 'khtn9-bai11': 53, 'khtn9-bai39': 170, 'khtn9-bai51': 219, 'tin9-bai14': 76, 'tin9-bai15': 79, 'tin9-bai16': 83, 'tin9-bai17': 87, 'toan8-bai1': 5, 'toan8-bai2': 11, 'toan8-bai3': 15, 'toan8-bai4': 19, 'toan8-ltc1': 25, 'toan8-btcc1': 27, 'toan9-bai17': 104, 'toan9-bai18': 4, 'toan9-bai20': 21 }).forEach(([k, t]) => assert.equal(SGK.bai(k).trang, t, k));
  assert.match(SGK.bai('toan9-bai17').url, /tap-mot.*#page=104$/); assert.match(SGK.bai('toan9-bai18').url, /tap-hai.*#page=4$/); assert.equal(SGK.bai('khong-co'), null); assert.equal(SGK.bai('toString'), null);
  [['khtn9-bai', 1, 51], ['toan9-bai', 1, 17], ['toan9-bai', 18, 20], ['toan8-bai', 1, 5]].forEach(([d, a, b]) => { for (let i = a + 1; i <= b; i++) assert.ok(SGK.bai(d + i).trang > SGK.bai(d + (i - 1)).trang, d + i); });
});

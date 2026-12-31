/* Kiểm thử hàm tính của máy phát điện xoay chiều (tools/mo-phong/bai-14/src/vatly.js) */
import test from 'node:test'; import assert from 'node:assert/strict';
import { ROWS, COLS, dong, demDuong } from '../tools/mo-phong/bai-14/src/vatly.js';
const R = Math.PI / 180;
test('18 đường sức', () => assert.equal(ROWS.length * COLS.length, 18));
test('0° và 180°: 18 đường sức xuyên qua, dòng điện bằng 0', () => { for (const g of [0, 180]) { assert.equal(demDuong(g * R), 18); assert.ok(Math.abs(dong(g * R, 0.5)) < 1e-12); } });
test('90° và 270°: không đường nào xuyên qua, dòng điện lớn nhất và ngược chiều nhau', () => { for (const g of [90, 270]) { assert.equal(demDuong(g * R), 0); assert.ok(Math.abs(Math.abs(dong(g * R, 0.5)) - 0.5) < 1e-12); } assert.ok(dong(90 * R, 1) > 0 && dong(270 * R, 1) < 0); });
test('đổi chiều sau mỗi nửa vòng; số đường sức giảm dần từ 0° đến 90°', () => { let t = 99; for (let g = 5; g < 90; g += 5) { assert.ok(Math.abs(dong(g * R, 1) + dong((g + 180) * R, 1)) < 1e-12); assert.ok(demDuong(g * R) <= t); t = demDuong(g * R); } });
test('quay nhanh hơn thì dòng điện lớn hơn, tỉ lệ thuận', () => assert.ok(Math.abs(dong(1, 1) / dong(1, 0.25) - 4) < 1e-12));
test('giới hạn và bất thường: đứng yên (f = 0) không có dòng điện; góc âm, góc rất lớn', () => { for (let g = 0; g < 360; g += 30) assert.equal(Math.abs(dong(g * R, 0)), 0); assert.ok(dong(-90 * R, 1) < 0); assert.equal(demDuong(360 * 1000 * R), 18); });

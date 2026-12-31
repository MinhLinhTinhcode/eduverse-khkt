/* Kiểm thử trình tự ví dụ của "Từ gene đến protein" (tools/mo-phong/bai-38-39-40/src/matma.js) theo bảng mã di truyền (SGK KHTN 9, Hình 40.1) */
import test from 'node:test'; import assert from 'node:assert/strict'; import { RNA, AA, CO_, CR, TM } from '../tools/mo-phong/bai-38-39-40/src/matma.js';
const B = 'UCAG', TT = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG', T3 = { M: 'Met', A: 'Ala', C: 'Cys', K: 'Lys', G: 'Gly', S: 'Ser', E: 'Glu', '*': '*' };
const ma = (c) => T3[TT[B.indexOf(c[0]) * 16 + B.indexOf(c[1]) * 4 + B.indexOf(c[2])]];
test('8 codon, mở đầu AUG, kết thúc UAA; amino acid đúng bảng mã di truyền', () => { const C = RNA.match(/.{3}/g); assert.equal(C.length, 8); assert.equal(C[0], 'AUG'); assert.equal(ma(C[7]), '*'); assert.deepEqual(C.slice(0, 7).map(ma), AA); });
test('mạch khuôn bổ sung với mRNA: A–T, U–A, G–C, C–G; mạch khuôn không có U, mRNA không có T', () => { assert.equal(TM.length, RNA.length); TM.forEach((t, i) => assert.equal(t, { A: 'T', U: 'A', G: 'C', C: 'G' }[RNA[i]])); assert.ok(!TM.includes('U') && !RNA.includes('T')); });
test('bộ ba đối mã bổ sung với codon, hai chiều', () => { for (const x of 'AUGC') assert.equal(CR[CR[x]], x); assert.equal([...'AUG'].map((x) => CR[x]).join(''), 'UAC'); assert.equal(CO_.T, undefined); });

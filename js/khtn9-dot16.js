/* EduVerse — Đợt 16: KHTN 9, Bài 45–46 (Chương XII) và Bài 47 (Chương XIII). Một tệp duy nhất: engine, giao diện, hình SVG, bài học, từ điển, widget. */
(function () {
  'use strict';
  /* ======================================================================
     1. ENGINE ĐỢT 16 (thuần tính toán, không đụng DOM) — ChromoLab16.engine
        liên kết gene · đột biến NST · phả hệ và xác suất bệnh lặn
     ====================================================================== */
  const E = {};
  E.rng = (seed) => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);

  /* ---- liên kết gene (2 gene: B/b thân, V/v cánh) ---- */
  E.TRAITS = { B: { vi: 'thân xám', en: 'grey body' }, b: { vi: 'thân đen', en: 'black body' }, V: { vi: 'cánh dài', en: 'long wings' }, v: { vi: 'cánh cụt', en: 'vestigial wings' } };
  E.parseHap = (g) => { const m = /^([A-Za-z]{2})\/([A-Za-z]{2})$/.exec(String(g || '').trim()); if (!m) throw new Error('kiểu gene liên kết phải có dạng BV/bv'); return [m[1], m[2]]; };
  E.phenoHap = (a, b) => { let s = ''; for (let i = 0; i < 2; i++) s += (a[i] === a[i].toUpperCase() || b[i] === b[i].toUpperCase()) ? (a[i] === a[i].toUpperCase() ? a[i] : b[i]) : a[i]; return s; };
  E.normHap = (a, b) => (a <= b ? a + '/' + b : b + '/' + a);
  /* giao tử của kiểu gene trên một cặp NST; r = tần số hoán vị 0..0.5 (0 = liên kết hoàn toàn). Trả về {haplotype: xác suất} */
  E.gametesLinked = (g, r) => {
    r = r == null ? 0 : r; if (!(r >= 0 && r <= 0.5)) throw new Error('tần số hoán vị phải trong 0–0.5');
    const [a, b] = E.parseHap(g), out = {}, add = (h, p) => { out[h] = (out[h] || 0) + p; };
    if (a === b) { add(a, 1); return out; }
    add(a, (1 - r) / 2); add(b, (1 - r) / 2);
    const x = a[0] + b[1], y = b[0] + a[1]; add(x, r / 2); add(y, r / 2);
    return out;
  };
  /* phân li độc lập: BbVv → BV, Bv, bV, bv mỗi loại 1/4 */
  E.gametesIndep = (g) => {
    const s = String(g).trim(); if (!/^[A-Za-z]{4}$/.test(s)) throw new Error('kiểu gene độc lập phải có dạng BbVv');
    const out = {}, A = s[0] === s[1] ? [s[0]] : [s[0], s[1]], B = s[2] === s[3] ? [s[2]] : [s[2], s[3]];
    A.forEach((x) => B.forEach((y) => { out[x + y] = (out[x + y] || 0) + 1 / (A.length * B.length); }));
    return out;
  };
  E.cross = (gam1, gam2) => {            // gam: {haplotype: p}. Trả về phân bố kiểu hình + kiểu gene
    const pheno = {}, geno = {};
    Object.keys(gam1).forEach((a) => Object.keys(gam2).forEach((b) => { const p = gam1[a] * gam2[b], ph = E.phenoHap(a, b), gt = E.normHap(a, b); pheno[ph] = (pheno[ph] || 0) + p; geno[gt] = (geno[gt] || 0) + p; }));
    return { pheno, geno };
  };
  E.ratioOf = (dist) => {                // dist: {nhãn: xác suất} → mảng số nguyên nhỏ nhất (nếu tỉ lệ hữu tỉ đẹp), sắp giảm dần
    const keys = Object.keys(dist).filter((k) => dist[k] > 1e-12), v = keys.map((k) => dist[k]);
    const den = 1000000, ints = v.map((x) => Math.round(x * den)), d = ints.reduce(gcd, 0) || 1; return keys.map((k, i) => ({ k, n: ints[i] / d })).sort((a, b) => b.n - a.n);
  };
  E.testcrossLinked = (g, r) => E.cross(E.gametesLinked(g, r), E.gametesLinked('bv/bv', 0));
  E.testcrossIndep = (g) => E.cross(E.gametesIndep(g), E.gametesIndep('bbvv'));
  E.nGametes = (dist) => Object.keys(dist).filter((k) => dist[k] > 1e-12).length;
  E.sampleDist = (dist, n, seed) => { const r = E.rng(seed || 1), keys = Object.keys(dist), cnt = {}; keys.forEach((k) => { cnt[k] = 0; }); for (let i = 0; i < n; i++) { let u = r(), acc = 0, pick = keys[keys.length - 1]; for (const k of keys) { acc += dist[k]; if (u < acc) { pick = k; break; } } cnt[pick]++; } return cnt; };
  E.mapDistance = (r) => r * 100;          // 1% hoán vị ≈ 1 đơn vị bản đồ (mở rộng)

  /* ---- chuỗi đoạn NST: 'ABCDE·FGH' (dấu · là tâm động) ---- */
  E.parseChr = (s) => { const t = String(s || ''); const i = t.indexOf('·'); if (i < 0 || t.indexOf('·', i + 1) >= 0) throw new Error('NST cần đúng một tâm động (·)'); const L = [...t.slice(0, i)], R = [...t.slice(i + 1)]; if (!L.length && !R.length) throw new Error('NST rỗng'); return { L, R }; };
  E.fmtChr = (c) => c.L.join('') + '·' + c.R.join('');
  const arm = (c, side) => (side === 'L' ? c.L : c.R);
  const rng2 = (i, j, len) => { if (!(Number.isInteger(i) && Number.isInteger(j)) || i < 0 || j >= len || i > j) throw new Error('đoạn không hợp lệ'); };
  E.deleteSeg = (s, side, i, j) => { const c = E.parseChr(s), a = arm(c, side); rng2(i, j, a.length); if (a.length - (j - i + 1) < 0) throw new Error('hỏng'); a.splice(i, j - i + 1); return E.fmtChr(c); };
  E.duplicateSeg = (s, side, i, j) => { const c = E.parseChr(s), a = arm(c, side); rng2(i, j, a.length); a.splice(j + 1, 0, ...a.slice(i, j + 1)); return E.fmtChr(c); };
  E.invertSeg = (s, side, i, j) => { const c = E.parseChr(s), a = arm(c, side); rng2(i, j, a.length); const mid = a.slice(i, j + 1).reverse(); a.splice(i, j - i + 1, ...mid); return E.fmtChr(c); };
  /* chuyển đoạn tương hỗ: đổi n1 đoạn đầu mút trái của NST 1 với n2 đoạn đầu mút trái của NST 2 (không qua tâm động) */
  E.translocate = (s1, s2, n1, n2) => { const a = E.parseChr(s1), b = E.parseChr(s2); if (!(Number.isInteger(n1) && Number.isInteger(n2)) || n1 < 1 || n2 < 1 || n1 > a.L.length || n2 > b.L.length) throw new Error('số đoạn không hợp lệ'); const A = [...b.L.slice(0, n2), ...a.L.slice(n1)], B = [...a.L.slice(0, n1), ...b.L.slice(n2)]; return [E.fmtChr({ L: A, R: a.R }), E.fmtChr({ L: B, R: b.R })]; };
  const flat = (s) => { const c = E.parseChr(s); return c.L.concat(['·'], c.R); };
  const counts = (arr) => { const m = {}; arr.forEach((x) => { if (x !== '·') m[x] = (m[x] || 0) + 1; }); return m; };
  const sameMulti = (x, y) => { const a = counts(x), b = counts(y), k = new Set(Object.keys(a).concat(Object.keys(b))); for (const q of k) if ((a[q] || 0) !== (b[q] || 0)) return false; return true; };
  const isSubseq = (small, big) => { let i = 0; for (const x of big) if (i < small.length && x === small[i]) i++; return i === small.length; };
  /* phân loại biến đổi trên MỘT NST: 'none' | 'deletion' | 'duplication' | 'inversion' | 'other' */
  E.classify = (before, after) => {
    const a = flat(before), b = flat(after);
    if (a.join('') === b.join('')) return 'none';
    const ca = counts(a), cb = counts(b), la = Object.keys(ca).reduce((s, k) => s + ca[k], 0), lb = Object.keys(cb).reduce((s, k) => s + cb[k], 0);
    if (lb < la) return Object.keys(cb).every((k) => (cb[k] || 0) <= (ca[k] || 0)) && isSubseq(b.filter((x) => x !== '·'), a.filter((x) => x !== '·')) ? 'deletion' : 'other';
    if (lb > la) return Object.keys(ca).every((k) => (cb[k] || 0) >= ca[k]) ? 'duplication' : 'other';
    if (sameMulti(a, b)) { const ia = a.indexOf('·'), ib = b.indexOf('·'); if (ia !== ib) return 'other'; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const t = a.slice(); const mid = t.slice(i, j + 1).reverse(); t.splice(i, j - i + 1, ...mid); if (t.join('') === b.join('') && t.indexOf('·') === ib) return 'inversion'; } return 'other'; }
    return 'other';
  };
  /* phân loại khi có hai NST: nếu chữ cái chuyển giữa hai NST mà tổng không đổi ⇒ 'translocation' */
  E.classify2 = (b1, b2, a1, a2) => {
    const x1 = flat(b1), x2 = flat(b2), y1 = flat(a1), y2 = flat(a2);
    if (sameMulti(x1.concat(x2), y1.concat(y2)) && !sameMulti(x1, y1)) return 'translocation';
    const c1 = E.classify(b1, a1), c2 = E.classify(b2, a2); return c1 !== 'none' ? c1 : c2;
  };
  E.FIG461 = { before: 'ABCDE·FGH', before2: 'MNOPQ·R', m1: 'ABDE·FGH', m2: 'ABCBCDE·FGH', m3: 'AEDCB·FGH', t4: 'MNOCDE·FGH', t5: 'ABPQ·R' };

  /* ---- đột biến số lượng ---- */
  /* counts: số NST của từng cặp tương đồng, ví dụ [2,2,2] bình thường (2n=6), [3,2,2] lệch bội 2n+1, [3,3,3] tam bội */
  E.ploidyOf = (cs) => {
    if (!Array.isArray(cs) || !cs.length || cs.some((c) => !Number.isInteger(c) || c < 0 || c > 12)) throw new Error('số NST mỗi cặp không hợp lệ');
    const total = cs.reduce((a, b) => a + b, 0), k = cs.length, all = (v) => cs.every((c) => c === v);
    if (all(2)) return { type: 'normal', total, formula: '2n', n: k };
    if (all(1)) return { type: 'haploid', total, formula: 'n', n: k };
    if (cs.every((c) => c === cs[0]) && cs[0] >= 3) return { type: 'polyploid', total, formula: cs[0] + 'n', n: k, level: cs[0] };
    if (cs.every((c) => c <= 3 && c >= 1) || cs.some((c) => c === 0 || c === 1 || c === 3 || c === 4)) { const d = total - 2 * k; return { type: 'aneuploid', total, formula: '2n' + (d > 0 ? '+' + d : d < 0 ? '−' + Math.abs(d) : ''), n: k, diff: d }; }
    return { type: 'mixed', total, formula: '?', n: k };
  };
  E.polyploidTotal = (n2, level) => { if (!Number.isInteger(n2) || n2 < 2 || n2 % 2) throw new Error('2n phải chẵn'); return (n2 / 2) * level; };
  E.nondisjunction = (n2) => { if (!Number.isInteger(n2) || n2 < 2 || n2 % 2) throw new Error('2n phải chẵn'); const n = n2 / 2; return { gametes: [n + 1, n + 1, n - 1, n - 1], zygotes: [n2 + 1, n2 - 1] }; };
  /* người: bộ NST theo số lượng của NST 21, 18 và NST giới tính */
  E.humanKaryo = (o) => {
    o = o || {}; const c21 = o.c21 == null ? 2 : o.c21, c18 = o.c18 == null ? 2 : o.c18, sex = o.sex || 'XX';
    if (!/^(XX|XY|XXY|X|XYY|XXX)$/.test(sex)) throw new Error('NST giới tính không hợp lệ');
    const total = 44 + (c21 - 2) + (c18 - 2) + sex.length; let name = null;
    if (c21 === 3 && c18 === 2 && sex.length === 2) name = 'down'; else if (c18 === 3 && c21 === 2 && sex.length === 2) name = 'edward'; else if (c21 === 2 && c18 === 2 && sex === 'XXY') name = 'klinefelter'; else if (c21 === 2 && c18 === 2 && sex === 'X') name = 'turner';
    return { total, name, formula: '44A+' + sex, c21, c18, sex };
  };

  /* ---- xác suất bệnh lặn, hôn nhân cận huyết (Bảng 47.3) ---- */
  E.mendel1 = (g1, g2) => { const al = (g) => (g.length === 2 && /^[Aa]{2}$/.test(g) ? [g[0], g[1]] : null), a = al(g1), b = al(g2); if (!a || !b) throw new Error('kiểu gene dạng AA, Aa, aa'); const c = { AA: 0, Aa: 0, aa: 0 }; a.forEach((x) => b.forEach((y) => { const k = [x, y].sort().join(''); c[k === 'aA' ? 'Aa' : k]++; })); const o = { AA: c.AA / 4, Aa: c.Aa / 4, aa: c.aa / 4 }; return { counts: c, prob: o, pAffected: o.aa }; };
  E.BOOK_RISK = [0.25, 0.125, 0.0625, 0.0313, 0.0106];      // giá trị sách in (Bảng 47.3), tính theo tỉ lệ %/100
  E.riskFraction = (k) => { if (!Number.isInteger(k) || k < 1 || k > 5) throw new Error('k từ 1 đến 5'); return { num: 1, den: Math.pow(2, k + 1) }; };
  E.riskComputed = (k) => { const f = E.riskFraction(k); return f.num / f.den; };
  E.riskBook = (k) => { E.riskFraction(k); return E.BOOK_RISK[k - 1]; };
  /* phát hiện lệch giữa số tính và số sách, làm tròn 2 chữ số %: trả về mảng k bị lệch */
  E.riskDiffs = () => { const out = []; for (let k = 1; k <= 5; k++) { const c = Math.round(E.riskComputed(k) * 10000) / 100, b = E.riskBook(k) * 100; if (Math.abs(c - b) > 0.0051) out.push({ k, computed: c, book: b, frac: '1/' + E.riskFraction(k).den }); } return out; };
  /* Monte Carlo theo mô hình sách: xác suất nhận allele a đi dọc hai nhánh phả hệ, mỗi bước ½. Trả về số cặp "cả hai cùng mang a" */
  E.simulateRisk = (k, pairs, seed) => { E.riskFraction(k); const r = E.rng(seed || 1), s1 = Math.ceil((k + 1) / 2), s2 = k + 1 - s1; let both = 0, aff = 0; const walk = (steps) => { for (let i = 0; i < steps; i++) if (r() >= 0.5) return false; return true; }; for (let i = 0; i < pairs; i++) { const x = walk(s1), y = walk(s2); if (x && y) { both++; if (r() < 0.25) aff++; } } return { pairs, both, affectedExt: aff, rateBook: both / pairs, rateExt: aff / pairs }; };
  /* ---- liên kết giới tính (mở rộng): gene lặn trên X ---- */
  E.xlinked = (mom, dad) => { const m = mom === 'XAXa' ? ['XA', 'Xa'] : mom === 'XaXa' ? ['Xa', 'Xa'] : mom === 'XAXA' ? ['XA', 'XA'] : null, f = dad === 'XaY' ? ['Xa', 'Y'] : dad === 'XAY' ? ['XA', 'Y'] : null; if (!m || !f) throw new Error('kiểu gene không hợp lệ'); const out = { daughterAff: 0, sonAff: 0, daughters: 0, sons: 0 }; m.forEach((x) => f.forEach((y) => { if (y === 'Y') { out.sons++; if (x === 'Xa') out.sonAff++; } else { out.daughters++; if (x === 'Xa' && y === 'Xa') out.daughterAff++; } })); return out; };

  /* ---- kiểm thử tự động ---- */
  E.selfTest = () => {
    const bad = [], T = (n, ok) => { if (!ok) bad.push(n); }, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), near = (a, b) => Math.abs(a - b) < 1e-9;
    const tc = E.testcrossLinked('BV/bv', 0); T('liên kết 1:1', eq(E.ratioOf(tc.pheno).map((x) => x.n), [1, 1]) && E.nGametes(E.gametesLinked('BV/bv', 0)) === 2 && near(tc.pheno.BV, 0.5) && near(tc.pheno.bv, 0.5));
    const ti = E.testcrossIndep('BbVv'); T('độc lập 1:1:1:1', eq(E.ratioOf(ti.pheno).map((x) => x.n), [1, 1, 1, 1]) && E.nGametes(E.gametesIndep('BbVv')) === 4);
    const tr = E.testcrossLinked('BV/bv', 0.2); T('hoán vị 0,2', near(tr.pheno.BV, 0.4) && near(tr.pheno.bv, 0.4) && near(tr.pheno.Bv, 0.1) && near(tr.pheno.bV, 0.1) && near(Object.keys(tr.pheno).reduce((s, k) => s + tr.pheno[k], 0), 1));
    T('r ngoài khoảng bị từ chối', (() => { try { E.gametesLinked('BV/bv', 0.7); return false; } catch (e) { return true; } })());
    T('chuỗi lạ bị từ chối', ['', 'ABC', 'A·B·C'].every((s) => { try { E.parseChr(s); return false; } catch (e) { return true; } }));
    const F = E.FIG461;
    T('mất đoạn C', E.deleteSeg(F.before, 'L', 2, 2) === F.m1);
    T('lặp BC', E.duplicateSeg(F.before, 'L', 1, 2) === F.m2);
    T('đảo BCDE', E.invertSeg(F.before, 'L', 1, 4) === F.m3);
    const t = E.translocate(F.before, F.before2, 2, 3); T('chuyển đoạn', t[0] === F.t4 && t[1] === F.t5);
    T('classify', E.classify(F.before, F.m1) === 'deletion' && E.classify(F.before, F.m2) === 'duplication' && E.classify(F.before, F.m3) === 'inversion' && E.classify(F.before, F.before) === 'none');
    T('classify2 chuyển đoạn', E.classify2(F.before, F.before2, F.t4, F.t5) === 'translocation');
    T('ploidy', E.ploidyOf([2, 2, 2]).formula === '2n' && E.ploidyOf([3, 2, 2]).formula === '2n+1' && E.ploidyOf([1, 2, 2]).formula === '2n−1' && E.ploidyOf([3, 3, 3]).formula === '3n' && E.ploidyOf([4, 4, 4]).formula === '4n' && E.ploidyOf([3, 2, 2]).type === 'aneuploid' && E.ploidyOf([4, 4, 4]).type === 'polyploid');
    T('củ cải 3n=27', E.polyploidTotal(18, 3) === 27 && E.polyploidTotal(18, 4) === 36 && E.polyploidTotal(14, 6) === 42);
    T('không phân li', eq(E.nondisjunction(6).gametes, [4, 4, 2, 2]) && eq(E.nondisjunction(46).zygotes, [47, 45]));
    T('hội chứng', E.humanKaryo({ c21: 3 }).name === 'down' && E.humanKaryo({ c21: 3 }).total === 47 && E.humanKaryo({ c18: 3 }).name === 'edward' && E.humanKaryo({ sex: 'XXY' }).total === 47 && E.humanKaryo({ sex: 'XXY' }).name === 'klinefelter' && E.humanKaryo({ sex: 'X' }).total === 45 && E.humanKaryo({ sex: 'X' }).name === 'turner' && E.humanKaryo().total === 46 && E.humanKaryo().name === null);
    T('Aa×Aa', near(E.mendel1('Aa', 'Aa').pAffected, 0.25) && near(E.mendel1('Aa', 'aa').pAffected, 0.5) && near(E.mendel1('AA', 'aa').pAffected, 0));
    T('bảng 47.3 tính', [1, 2, 3, 4, 5].every((k) => near(E.riskComputed(k), 1 / Math.pow(2, k + 1))) && E.riskFraction(5).den === 64);
    const df = E.riskDiffs(); T('phát hiện lệch 1,06% vs 1,56%', df.length === 1 && df[0].k === 5 && df[0].book === 1.06 && df[0].computed === 1.56);
    T('k ngoài khoảng', [0, 6, 1.5].every((k) => { try { E.riskFraction(k); return false; } catch (e) { return true; } }));
    const s1 = E.simulateRisk(1, 20000, 7), s2 = E.simulateRisk(1, 20000, 7); T('PRNG tái lập', eq(s1, s2) && Math.abs(s1.rateBook - 0.25) < 0.02);
    T('XaY', E.xlinked('XAXa', 'XaY').sonAff === 1 && E.xlinked('XAXa', 'XAY').daughterAff === 0);
    T('không NaN', [E.sampleDist({ a: 0.5, b: 0.5 }, 100, 3).a, E.simulateRisk(3, 100, 2).both].every((x) => isFinite(x)));
    return bad;
  };
  /* ======================================================================
     2. TIỆN ÍCH GIAO DIỆN: CSS riêng (tiền tố chl-), kéo thả, hình NST
     ====================================================================== */
  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  D.lessons = D.lessons || {}; D.glossary = D.glossary || {}; D.art = D.art || {};
  const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const strip = (s) => String(s).replace(/<[^>]+>/g, '');
  const pr = (v, e) => '<span class="chl-pr"><span class="vi">' + v + '</span><span class="en" lang="en">' + e + '</span></span>';
  const aria = (v, e) => esc(strip(v) + ' / ' + strip(e));
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const nf = (x, d) => { if (!isFinite(x)) return '—'; const t = Number(x).toFixed(d == null ? 0 : d); const [a, b] = t.split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };
  const sci = (x) => { if (!isFinite(x) || x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e); return nf(m, 2) + ' × 10<sup>' + e + '</sup>'; };
  const KS = 'eduverse.chromo.v1';  /* dùng chung với đợt 15 */
  const store = { get(k, d) { try { const o = JSON.parse(window.localStorage.getItem(KS)) || {}; return k in o ? o[k] : d; } catch (e) { return d; } }, set(k, v) { try { const o = JSON.parse(window.localStorage.getItem(KS)) || {}; o[k] = v; window.localStorage.setItem(KS, JSON.stringify(o)); } catch (e) { /* bỏ qua */ } } };
  const award = (id) => { const b = store.get('badges', {}); if (!b[id]) { b[id] = new Date().toISOString().slice(0, 10); store.set('badges', b); const t = document.getElementById('toast'); const bd = BADGES.find((x) => x.id === id); if (t && bd) { t.textContent = 'Huy hiệu mới: ' + bd.vi; t.classList.add('is-show'); setTimeout(() => t.classList.remove('is-show'), 3600); } } };
  const BADGES = [
    { id: 'chl-morgan', ico: '🪰', vi: 'Học trò của Morgan', need: 'Làm thí nghiệm lai phân tích ruồi giấm và thấy tỉ lệ 1 : 1', key: 'chl-morgan' },
    { id: 'chl-nstedit', ico: '✂️', vi: 'Thợ sửa NST', need: 'Tạo đúng các NST đột biến ở Hình 46.1 bằng thao tác kéo', key: 'chl-nstedit' },
    { id: 'chl-phahe', ico: '🌳', vi: 'Nhà phả hệ', need: 'Khám phá xác suất đồng hợp lặn theo số đời ở Bảng 47.3', key: 'chl-phahe' },
    { id: 'chl-tham-tu', ico: '🔎', vi: 'Thám tử NST', need: 'Nhận diện đúng 5 ca bộ NST bất thường trong phòng thí nghiệm di truyền người', key: 'chl-tham-tu' },
    { id: 'chl-tu-van', ico: '🧭', vi: 'Nhà tư vấn tưởng tượng', need: 'Trả lời đúng 3 tình huống gia đình tưởng tượng (không thay tư vấn thật)', key: 'chl-tu-van' }
  ];
  /* gắn huy hiệu vào hệ thống huy hiệu cũ (nếu có) mà không sửa quests.js */
  if (window.Quests && Array.isArray(window.Quests.badges)) BADGES.forEach((b) => { if (!window.Quests.badges.some((x) => x.id === b.id)) window.Quests.badges.push({ id: b.id, ico: b.ico, vi: b.vi, need: b.need, ok: () => !!store.get('badges', {})[b.id] }); });

  (function css() {
    if (document.getElementById('chl-css')) return;
    const st = document.createElement('style'); st.id = 'chl-css';
    st.textContent = [
      '.chl{border:2px solid var(--ink,#14224a);border-radius:12px;padding:12px;margin:10px 0;background:var(--paper,#fff);color:var(--ink,#14224a);font-size:.95rem;line-height:1.4}',
      '.chl-pr .vi{display:block}.chl-pr .en{display:block;font-size:.86em;margin-top:.05em}',
      '.chl-chip .chl-pr .en,.chl-btn .chl-pr .en,.chl-zone .chl-pr .en{font-size:.76em;line-height:1.15}',
      '.chl-hint{margin:.1em 0 .6em}.chl-note{font-size:.84em;opacity:.85;margin:.4em 0}',
      '.chl-ext{display:inline-block;font-size:.72em;font-weight:700;padding:1px 7px;border-radius:99px;background:#fff3cd;color:#664d03;border:1px solid #e0c46a;margin-left:6px;vertical-align:middle}',
      '.chl-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}.chl-col{display:flex;flex-direction:column;gap:6px}',
      '.chl-btn{min-height:44px;padding:6px 12px;border:2px solid #14224a;border-radius:10px;background:#fff;color:#14224a;font:inherit;font-weight:600;cursor:pointer}',
      '.chl-btn:hover{background:#eef3ff}.chl-btn[disabled]{opacity:.45;cursor:not-allowed}.chl-btn--pri{background:#0f77b5;color:#fff;border-color:#0b5a88}.chl-btn--pri:hover{background:#0c6aa1}',
      '.chl-btn[aria-pressed="true"],.chl-btn.is-on{background:#14224a;color:#fff}',
      '.chl :focus-visible{outline:3px solid #f59e0b;outline-offset:2px}',
      '.chl-chip{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-width:44px;min-height:44px;padding:4px 8px;margin:2px;border:2px solid #14224a;border-radius:10px;background:#fff;color:#14224a;font:inherit;font-size:.9em;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}',
      '.chl-chip.is-sel{outline:3px solid #f59e0b;background:#fff7e0}.chl-chip.is-used{opacity:.35}.chl-chip.is-ok{border-color:#0e7a42;background:#e6f7ee}.chl-chip.is-bad{border-color:#b42318;background:#fdecea}',
      '.chl-zone{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px;min-width:56px;min-height:48px;padding:3px;margin:2px;border:2px dashed #5b6b9a;border-radius:10px;background:rgba(15,119,181,.07);color:#14224a;vertical-align:middle;text-align:center}',
      '.chl-zone.is-over{background:#dff3ff;border-color:#0f77b5}.chl-zone.is-ok{border:2px solid #0e7a42;background:#e6f7ee}.chl-zone.is-bad{border:2px solid #b42318;background:#fdecea}',
      '.chl-zone:focus-visible{outline:3px solid #f59e0b}.chl-zone .chl-chip{margin:1px;cursor:grab}',
      '.chl-zlab{font-size:.78em;font-weight:700;opacity:.8;width:100%;text-align:center}',
      '.chl-ghost{position:fixed;z-index:99999;pointer-events:none;transform:translate(-50%,-50%);padding:4px 10px;border-radius:10px;border:2px solid #14224a;background:#fff;color:#14224a;box-shadow:0 4px 14px rgba(0,0,0,.25);font-size:.9em}',
      '.chl-svg{display:block;width:100%;height:auto;background:#f8faff;color:#14224a;border:1px solid #c9d3ef;border-radius:10px}',
      '.chl-status{min-height:1.5em;font-weight:600;margin:.3em 0}.chl-status.ok{color:#0e7a42}.chl-status.bad{color:#b42318}',
      '.chl-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0}.chl-ctl input[type=range]{flex:1;min-width:140px;min-height:32px}.chl-ctl input[type=number]{width:5.5em;min-height:36px}',
      '.chl table{border-collapse:collapse;max-width:100%}.chl td,.chl th{border:1px solid #9fb0d8;padding:4px 7px;text-align:center;vertical-align:middle}.chl th{background:#e8eefc;color:#14224a}',
      '.chl-wrap{overflow-x:auto}.chl-bar{display:flex;align-items:flex-end;gap:4px;height:120px;padding:4px;border-bottom:2px solid #14224a}',
      '.chl-bar>div{flex:1;min-width:14px;background:#0f77b5;border-radius:4px 4px 0 0;position:relative;color:#fff;font-size:.72em;text-align:center}',
      '.chl-bar>div.f{background:#d9480f}.chl-bar>div span{position:absolute;top:-1.4em;left:0;right:0;color:#14224a;font-weight:700}',
      '.chl-cnt{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:6px;margin:6px 0}.chl-cnt div{border:1px solid #9fb0d8;border-radius:8px;padding:4px 8px;background:#f4f7ff;color:#14224a}.chl-cnt b{display:block;font-size:1.25em}',
      '.chl-legend{font-size:.82em;margin:.2em 0}.chl-sw{display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:-2px;margin-right:4px;border:1px solid #14224a}',
      '.chl-sw.f{background:#3b5bdb}.chl-sw.m{background:repeating-linear-gradient(45deg,#d9480f 0 3px,#fff 3px 6px)}',
      '.chl-tabs{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px}',
      '@media (max-width:520px){.chl{padding:8px}.chl-chip{min-width:40px}}'
    ].join('\n');
    document.head.appendChild(st);
    if (!document.getElementById('chl-defs')) {
      const d = document.createElement('div'); d.id = 'chl-defs'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      d.innerHTML = '<svg width="0" height="0"><defs><pattern id="chl-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#fff"/><rect width="2.4" height="5" fill="#d9480f"/></pattern><pattern id="chl-dots" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><circle cx="3" cy="3" r="1.6" fill="#2b8a3e"/></pattern></defs></svg>';
      document.body.appendChild(d);
    }
  })();

  /* ---- hình một NST: (cx, cy) tâm; len chiều dài; cent vị trí tâm động 0..1; kep: NST kép; org: 'F' nền đặc | 'M' sọc chéo ---- */
  const gly = (cx, cy, len, cent, kep, org, w) => {
    w = w || 6; const y0 = -len / 2, yc = y0 + cent * len, d = kep ? w * 0.95 : 0, fillc = org === 'M' ? 'url(#chl-hatch)' : '#3b5bdb';
    const body = kep
      ? ['M' + -d + ',' + y0 + 'L0,' + yc + 'L' + d + ',' + -y0, 'M' + d + ',' + y0 + 'L0,' + yc + 'L' + -d + ',' + -y0]
      : ['M0,' + y0 + 'L0,' + (yc - 0.5), 'M0,' + (yc + 0.5) + 'L0,' + -y0];
    const mk = (sw, col) => body.map((p) => '<path d="' + p + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>').join('');
    return '<g transform="translate(' + cx + ',' + cy + ')">' + mk(w + 2.4, '#14224a') + mk(w, fillc) + (kep ? '' : '<circle cx="0" cy="' + yc + '" r="' + (w * 0.42) + '" fill="#fff" stroke="#14224a" stroke-width="1"/>') + (kep ? '<circle cx="0" cy="' + yc + '" r="' + (w * 0.5) + '" fill="#fff" stroke="#14224a" stroke-width="1"/>' : '') + '</g>';
  };
  const chipSvg = (c, kep) => { const h = c.size * 0.9 + 6, w = kep ? 26 : 18; return '<svg width="' + w + '" height="' + h + '" viewBox="' + -w / 2 + ' ' + -h / 2 + ' ' + w + ' ' + h + '" aria-hidden="true">' + gly(0, 0, c.size * 0.9, c.cent, kep, c.origin, 5) + '</svg>'; };

  /* ---- kéo thả dùng chung: [data-dg] (nguồn) → [data-dz] (đích). Cũng chọn–đặt bằng chuột/phím. ---- */
  function dnd(root, cb) {
    let sel = null;
    const mark = () => $$('[data-dg]', root).forEach((c) => { const on = sel === c.dataset.dg; c.classList.toggle('is-sel', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    const zoneAt = (x, y) => { const els = document.elementsFromPoint ? document.elementsFromPoint(x, y) : []; for (const el of els) { const z = el.closest && el.closest('[data-dz]'); if (z && root.contains(z)) return z; } return null; };
    root.addEventListener('pointerdown', (e) => {
      const c = e.target.closest && e.target.closest('[data-dg]'); if (!c || (e.button != null && e.button > 0) || c.disabled) return;
      const st = { id: c.dataset.dg, x: e.clientX, y: e.clientY, moved: false, gh: null, over: null };
      const mv = (ev) => {
        if (!st.moved && Math.abs(ev.clientX - st.x) + Math.abs(ev.clientY - st.y) > 8) { st.moved = true; st.gh = document.createElement('div'); st.gh.className = 'chl-ghost'; st.gh.innerHTML = c.innerHTML; document.body.appendChild(st.gh); }
        if (st.gh) { st.gh.style.left = ev.clientX + 'px'; st.gh.style.top = ev.clientY + 'px'; const z = zoneAt(ev.clientX, ev.clientY); if (z !== st.over) { if (st.over) st.over.classList.remove('is-over'); st.over = z; if (z) z.classList.add('is-over'); } ev.preventDefault(); }
      };
      const end = (ev, cancel) => {
        document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', cn);
        if (st.gh) st.gh.remove(); if (st.over) st.over.classList.remove('is-over');
        if (st.moved && !cancel) { st.suppress = true; const z = zoneAt(ev.clientX, ev.clientY); if (z) { sel = null; mark(); cb(st.id, z.dataset.dz, z); } root.__chlSup = Date.now(); }
      };
      const up = (ev) => end(ev, false), cn = (ev) => end(ev, true);
      document.addEventListener('pointermove', mv, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', cn);
    });
    root.addEventListener('click', (e) => {
      if (root.__chlSup && Date.now() - root.__chlSup < 350) return;
      const c = e.target.closest && e.target.closest('[data-dg]'), z = e.target.closest && e.target.closest('[data-dz]');
      if (c && !c.disabled) { sel = sel === c.dataset.dg ? null : c.dataset.dg; mark(); return; }
      if (z && sel) { const id = sel; sel = null; mark(); cb(id, z.dataset.dz, z); }
    });
    root.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-dz]')) { e.preventDefault(); e.target.click(); } else if (e.key === 'Escape' && sel) { sel = null; mark(); } });
    return { clear() { sel = null; mark(); }, selected: () => sel, mark };
  }
  const chip = (id, inner, label, extra) => '<button type="button" class="chl-chip' + ((extra && extra.cls) ? ' ' + extra.cls : '') + '" data-dg="' + esc(id) + '" aria-pressed="false" aria-label="' + esc(label) + '"' + ((extra && extra.dis) ? ' disabled' : '') + '>' + inner + '</button>';
  const zone = (id, inner, label, cls) => '<div class="chl-zone' + (cls ? ' ' + cls : '') + '" data-dz="' + esc(id) + '" role="button" tabindex="0" aria-label="' + esc(label) + '">' + (inner || '') + '</div>';
  const say = (el, ok, v, e) => { if (!el) return; el.className = 'chl-status' + (ok === true ? ' ok' : ok === false ? ' bad' : ''); el.innerHTML = v ? pr(v, e) : ''; };
  const btn = (attr, v, e, cls) => '<button type="button" class="chl-btn' + (cls ? ' ' + cls : '') + '" ' + attr + '>' + pr(v, e) + '</button>';
  const ctl = (k, v, e, min, max, step, val, unit) => '<label class="chl-ctl"><span>' + pr(v, e) + '</span><input type="range" data-p="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" aria-label="' + aria(v, e) + '"><output data-o="' + k + '">' + nf(val, step < 1 ? 1 : 0) + '</output>' + (unit || '') + '<input type="number" data-n="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" aria-label="' + aria(v, e) + '"></label>';
  const bindCtl = (root, P, fn) => root.addEventListener('input', (e) => {
    const k = e.target.dataset && (e.target.dataset.p || e.target.dataset.n); if (!k || e.target.value === '') return;
    const sl = $('[data-p="' + k + '"]', root), nu = $('[data-n="' + k + '"]', root); if (!sl) return;
    const v = Math.max(+sl.min, Math.min(+sl.max, +e.target.value)); if (!isFinite(v)) return; P[k] = v; if (e.target === sl) nu.value = v; else sl.value = v;
    const o = $('[data-o="' + k + '"]', root); if (o) o.textContent = nf(v, +sl.step < 1 ? 1 : 0); fn(k);
  });
  const setCtl = (root, P, k, v) => { P[k] = v; const sl = $('[data-p="' + k + '"]', root), nu = $('[data-n="' + k + '"]', root), o = $('[data-o="' + k + '"]', root); if (sl) { sl.value = v; nu.value = v; if (o) o.textContent = nf(v, +sl.step < 1 ? 1 : 0); } };
  const shuffle = (a, seed) => { const r = E.rng(seed), b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const EXTL = '<span class="chl-ext">mở rộng (ngoài SGK) · extension</span>';
  const legend = pr('<span class="chl-sw f"></span>Từ bố (F, nền đặc) · <span class="chl-sw m"></span>Từ mẹ (M, sọc chéo)', '<span class="chl-sw f"></span>From father (F, solid) · <span class="chl-sw m"></span>From mother (M, striped)');
  const shell = (body, hv, he, inner, ext) => { body.innerHTML = '<div class="chl" data-lab><p class="chl-hint">' + pr(hv, he) + (ext ? ' ' + EXTL : '') + '</p>' + inner + '</div>'; return $('[data-lab]', body); };
  /* ======================================================================
     3. HÌNH VẼ TĨNH (tự vẽ bằng SVG, biểu tượng trung tính; không dùng ảnh trong sách)
     ====================================================================== */
  const tx = (x, y, v, e, a, cls) => '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || 'middle') + '" font-size="11" fill="#14224a" ' + (cls || '') + '>' + v + '</text>' + (e ? '<text x="' + x + '" y="' + (y + 11) + '" text-anchor="' + (a || 'middle') + '" font-size="9.5" font-style="italic" fill="#4a5a8a" class="en">' + e + '</text>' : '');
  const svg = (w, h, label, inner) => '<svg class="art" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto">' + inner + '</svg>';
  const arrow = (x1, y1, x2, y2, col) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 6; return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (col || '#14224a') + '" stroke-width="1.6"/><path d="M' + x2 + ',' + y2 + 'L' + (x2 - h * Math.cos(a - 0.45)) + ',' + (y2 - h * Math.sin(a - 0.45)) + 'L' + (x2 - h * Math.cos(a + 0.45)) + ',' + (y2 - h * Math.sin(a + 0.45)) + 'Z" fill="' + (col || '#14224a') + '"/>'; };
  /* NST nằm ngang gồm các đoạn có chữ cái, tâm động là chấm tròn. s = 'ABCDE·FGH'; trả về chuỗi SVG; bề rộng = (số đoạn) × sw + tâm động */
  const segChr = (x, y, s, sw, hh, col, hl) => {
    sw = sw || 16; hh = hh || 16; col = col || '#7b8aa8'; const c = E.parseChr(s), nL = c.L.length, nR = c.R.length, gap = 10; let o = '';
    const wL = nL * sw, wR = nR * sw, W = wL + gap + wR;
    o += '<rect x="' + x + '" y="' + y + '" width="' + W + '" height="' + hh + '" rx="' + hh / 2 + '" fill="' + col + '" stroke="#14224a" stroke-width="1.4"/>';
    c.L.forEach((ch, i) => { o += '<line x1="' + (x + (i + 1) * sw) + '" y1="' + y + '" x2="' + (x + (i + 1) * sw) + '" y2="' + (y + hh) + '" stroke="#14224a" stroke-width=".8" opacity="' + (i === nL - 1 ? 0 : 0.7) + '"/><text x="' + (x + i * sw + sw / 2) + '" y="' + (y - 3) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#14224a">' + ch + '</text>'; });
    c.R.forEach((ch, i) => { const X = x + wL + gap + i * sw; o += (i < nR - 1 ? '<line x1="' + (X + sw) + '" y1="' + y + '" x2="' + (X + sw) + '" y2="' + (y + hh) + '" stroke="#14224a" stroke-width=".8" opacity=".7"/>' : '') + '<text x="' + (X + sw / 2) + '" y="' + (y - 3) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#14224a">' + ch + '</text>'; });
    o += '<circle cx="' + (x + wL + gap / 2) + '" cy="' + (y + hh / 2) + '" r="3.6" fill="#fff" stroke="#14224a" stroke-width="1.2"/>';
    return o;
  };
  /* ruồi giấm (biểu tượng đơn giản): grey|black, long|vest */
  const fly = (x, y, body, wing, s) => { s = s || 1; const col = body === 'grey' ? '#9aa4b5' : '#2b2b33', wl = wing === 'long' ? 44 : 13, hatch = body === 'grey' ? '<path d="M-12,-2l6,6M-6,-4l8,8M2,-4l8,8" stroke="#fff" stroke-width="1.2" opacity=".7"/>' : '<path d="M-12,-2l6,6M-6,-4l8,8M2,-4l8,8" stroke="#888" stroke-width="1" opacity=".5"/>';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')"><ellipse cx="0" cy="0" rx="22" ry="11" fill="' + col + '" stroke="#14224a" stroke-width="1.6"/>' + hatch + '<circle cx="-24" cy="-2" r="8" fill="' + col + '" stroke="#14224a" stroke-width="1.6"/><circle cx="-27" cy="-4" r="2.4" fill="#c92a2a"/><ellipse cx="' + (4 + wl / 2) + '" cy="-8" rx="' + wl / 2 + '" ry="5" fill="#e7f1ff" stroke="#14224a" stroke-width="1.2" opacity=".9"/></g>'; };
  /* cặp NST tương đồng dọc, với các gene (haplotype) ghi chữ: (x,y) tâm, h1,h2 chuỗi 2 chữ */
  const hapPair = (x, y, h1, h2, lab, labE) => { const bar = (bx, h) => '<rect x="' + (bx - 6) + '" y="' + (y - 28) + '" width="12" height="56" rx="6" fill="#d0d8ee" stroke="#14224a" stroke-width="1.4"/><circle cx="' + bx + '" cy="' + y + '" r="2.8" fill="#fff" stroke="#14224a"/><text x="' + bx + '" y="' + (y - 14) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#14224a">' + h[0] + '</text><text x="' + bx + '" y="' + (y + 22) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#14224a">' + h[1] + '</text>'; return bar(x - 11, h1) + bar(x + 11, h2) + (lab ? tx(x, y + 44, lab, labE) : ''); };

  const art16 = {
    ch45a: () => svg(560, 330, 'Hình 45.1: sơ đồ lai ruồi giấm liên kết gene: P BV/BV × bv/bv; F1 BV/bv; lai phân tích cho Fa gồm BV/bv và bv/bv tỉ lệ 1 : 1 (hình tự vẽ)',
      tx(10, 36, 'P_tc', '', 'start') + hapPair(120, 50, 'BV', 'BV', '', '') + tx(160, 54, '×') + hapPair(200, 50, 'bv', 'bv', '', '') +
      tx(10, 110, 'G_P', '', 'start') + tx(120, 112, 'BV') + tx(200, 112, 'bv') + arrow(160, 122, 160, 140) +
      tx(10, 170, 'F₁', '', 'start') + hapPair(160, 172, 'BV', 'bv', '', '') + tx(260, 160, '100% thân xám, cánh dài', '100% grey body, long wings', 'start') +
      tx(330, 34, 'Lai phân tích', 'Test cross', 'start') + hapPair(380, 90, 'BV', 'bv', '♂ F₁', '') + tx(420, 94, '×') + hapPair(460, 90, 'bv', 'bv', '♀', '') +
      tx(300, 168, 'G_F₁: BV, bv', 'F₁ gametes: BV, bv', 'start') + arrow(430, 178, 430, 196) +
      hapPair(360, 252, 'BV', 'bv', '', '') + tx(360, 300, 'thân xám, cánh dài', 'grey, long', '') + hapPair(480, 252, 'bv', 'bv', '', '') + tx(480, 300, 'thân đen, cánh cụt', 'black, vestigial', '') + tx(420, 256, '1 : 1', '', '') + tx(300, 232, 'F_a', '', 'start')),
    ch45b: () => svg(420, 170, 'Ruồi giấm thân xám cánh dài và ruồi giấm thân đen cánh cụt (biểu tượng tự vẽ)', fly(100, 70, 'grey', 'long', 1.4) + tx(100, 130, 'Thân xám, cánh dài', 'Grey body, long wings') + fly(300, 70, 'black', 'vest', 1.4) + tx(300, 130, 'Thân đen, cánh cụt', 'Black body, vestigial wings')),
    ch45c: () => svg(540, 270, 'So sánh: hai cặp gene cùng một cặp NST cho 2 loại giao tử BV và bv; hai cặp gene trên hai cặp NST cho 4 loại giao tử BV, Bv, bV, bv (hình tự vẽ)',
      tx(130, 22, 'Di truyền liên kết', 'Linked inheritance') + hapPair(130, 90, 'BV', 'bv', '', '') + tx(130, 150, 'Giao tử: BV, bv', 'Gametes: BV, bv') + tx(130, 180, '2 loại giao tử', '2 types') + tx(130, 215, 'Lai phân tích: 1 : 1', 'Test cross: 1 : 1') +
      tx(400, 22, 'Phân li độc lập', 'Independent assortment') + hapPair(350, 90, 'B', 'b', '', '').replace(/>V<|>v</g, '><') + hapPair(450, 90, 'V', 'v', '', '').replace(/>B<|>b</g, '><') + tx(400, 150, 'Giao tử: BV, Bv, bV, bv', 'Gametes: BV, Bv, bV, bv') + tx(400, 180, '4 loại giao tử', '4 types') + tx(400, 215, 'Lai phân tích: 1 : 1 : 1 : 1', 'Test cross: 1 : 1 : 1 : 1')),
    ch46a: () => { const F = E.FIG461, row = (y, s, lab) => segChr(20, y, s, 17, 14, '#8a98b5') + (lab ? tx(330, y + 11, lab, '', 'start') : ''); let o = tx(10, 14, 'Trước đột biến', 'Before mutation', 'start') + row(40, F.before) + tx(250, 14, 'Sau đột biến', 'After mutation', 'start');
      o += segChr(250, 40, F.m1, 17, 14, '#8a98b5') + tx(420, 52, '(1) mất đoạn C', '(1) deletion of C', 'start') + segChr(250, 80, F.m2, 17, 14, '#8a98b5') + tx(480, 92, '(2) lặp đoạn BC', '(2) duplication of BC', 'start') + segChr(250, 120, F.m3, 17, 14, '#8a98b5') + tx(420, 132, '(3) đảo đoạn BCDE', '(3) inversion of BCDE', 'start');
      o += tx(10, 170, 'Hai NST', 'Two chromosomes', 'start') + segChr(20, 196, F.before, 17, 14, '#8a98b5') + segChr(20, 226, F.before2, 17, 14, '#a9b4cc') + segChr(250, 196, F.t4, 17, 14, '#8a98b5') + segChr(250, 226, F.t5, 17, 14, '#a9b4cc') + tx(430, 212, '(4)(5) chuyển đoạn', '(4)(5) translocation', 'start') + arrow(215, 214, 240, 214);
      return svg(560, 262, 'Hình 46.1: các dạng đột biến cấu trúc nhiễm sắc thể: mất đoạn, lặp đoạn, đảo đoạn, chuyển đoạn; chữ cái minh hoạ các đoạn DNA (hình tự vẽ)', o); },
    ch46b: () => { const cell = (cx, cy, counts, lab, labE) => { let g = '<circle cx="' + cx + '" cy="' + cy + '" r="42" fill="#e8f4ff" stroke="#14224a" stroke-width="1.6"/>'; counts.forEach((c, p) => { for (let k = 0; k < c; k++) g += '<rect x="' + (cx - 24 + p * 18 + k * 5) + '" y="' + (cy - 20 + p * 4) + '" width="3.6" height="' + (30 - p * 4) + '" rx="1.8" fill="' + ['#2b8a3e', '#c92a2a', '#1971c2'][p] + '" stroke="#14224a" stroke-width=".6"/>'; }); return g + tx(cx, cy + 62, lab, labE); };
      return svg(560, 150, 'Hình 46.2 (mô hình tự vẽ, 2n = 6 gồm 3 cặp NST): tế bào lưỡng bội 2n và các tế bào a, b, c, d có số NST thay đổi', cell(50, 60, [2, 2, 2], '2n', 'diploid') + cell(160, 60, [3, 2, 2], 'a', '') + cell(270, 60, [1, 2, 2], 'b', '') + cell(380, 60, [3, 3, 3], 'c', '') + cell(490, 60, [4, 4, 4], 'd', '')); },
    ch46c: () => svg(560, 200, 'Hình 46.3: a) cà chua tam bội quả to không hạt; b) cặp NST số 5 bình thường và NST bị mất đoạn; c) chuối tam bội không hạt; d) bộ NST 44A+XXY (hình tượng trưng, tự vẽ)',
      '<circle cx="70" cy="70" r="42" fill="#e03131" stroke="#14224a" stroke-width="2"/><path d="M58,32q12,-12 24,0" fill="none" stroke="#2b8a3e" stroke-width="4"/>' + tx(70, 140, 'a) Cà chua 3n quả to, không hạt', 'a) Triploid tomato, large, seedless') +
      '<rect x="190" y="30" width="12" height="64" rx="6" fill="#74c0fc" stroke="#14224a"/><rect x="214" y="30" width="12" height="64" rx="6" fill="#74c0fc" stroke="#14224a"/><rect x="262" y="30" width="12" height="64" rx="6" fill="#74c0fc" stroke="#14224a"/><rect x="262" y="62" width="12" height="32" rx="6" fill="#f783ac" stroke="#14224a"/>' + tx(208, 112, '5', '') + tx(268, 112, '5', '') + tx(208, 128, 'bình thường', 'normal') + tx(268, 128, 'mất đoạn', 'deletion') + tx(238, 160, 'b) Cặp NST số 5', 'b) Chromosome pair 5') +
      '<path d="M340,100q40,-55 90,-10q-40,10 -90,10z" fill="#fcc419" stroke="#14224a" stroke-width="2"/><path d="M350,108q40,-45 95,-10q-40,14 -95,10z" fill="#ffe066" stroke="#14224a" stroke-width="2"/>' + tx(395, 140, 'c) Chuối 3n, không hạt', 'c) Triploid banana, seedless') +
      '<rect x="476" y="60" width="12" height="40" rx="6" fill="#d0d8ee" stroke="#14224a"/><rect x="494" y="60" width="12" height="40" rx="6" fill="#d0d8ee" stroke="#14224a"/><rect x="512" y="60" width="12" height="40" rx="6" fill="#ffd8a8" stroke="#14224a"/>' + tx(500, 120, 'XXY', '') + tx(500, 146, 'd) Bộ NST 44A+XXY', 'd) Chromosome set 44A+XXY')),
    ch47a: () => { const person = (x, sex) => '<circle cx="' + x + '" cy="44" r="20" fill="#ffe8cc" stroke="#14224a" stroke-width="1.8"/><path d="M' + (x - 20) + ',40q20,-30 40,0' + (sex === 'f' ? 'q4,34 -2,50M' + (x - 20) + ',40q-4,34 2,50' : '') + '" fill="#5c3b1e" stroke="#14224a" stroke-width="1.4"/><circle cx="' + (x - 7) + '" cy="46" r="2.4" fill="#14224a"/><circle cx="' + (x + 7) + '" cy="46" r="2.4" fill="#14224a"/><path d="M' + (x - 6) + ',54q6,5 12,0" fill="none" stroke="#14224a" stroke-width="1.6"/><path d="M' + (x - 22) + ',140L' + (x - 16) + ',66h32l6,74z" fill="' + (sex === 'f' ? '#f783ac' : '#4dabf7') + '" stroke="#14224a" stroke-width="1.6"/>';
      return svg(460, 200, 'Hình 47.1: hai nhân vật hoạt hình trung tính để quan sát các tính trạng ở người như chiều cao, dạng tóc, màu mắt, màu da (hình tự vẽ)', person(90, 'm') + person(330, 'f') + tx(90, 170, 'Nam', 'Male') + tx(330, 170, 'Nữ', 'Female') + tx(210, 80, 'Chiều cao', 'Height') + tx(210, 102, 'Dạng tóc', 'Hair form') + tx(210, 124, 'Màu mắt', 'Eye colour') + tx(210, 146, 'Màu da', 'Skin colour') + tx(210, 168, 'Má lúm đồng tiền', 'Dimples')); },
    ch47b: () => svg(520, 230, 'Sơ đồ: gene A quy định enzyme tạo melanin, bảo vệ cơ thể khỏi tia UV; allele đột biến lặn a làm không tạo được melanin, gây bạch tạng (sơ đồ minh hoạ, tự vẽ)',
      tx(130, 20, 'Có allele A (A–)', 'Has allele A (A–)') + '<rect x="60" y="34" width="140" height="34" rx="8" fill="#d3f9d8" stroke="#14224a"/>' + tx(130, 56, 'gene A', '') + arrow(130, 70, 130, 100) + '<rect x="60" y="102" width="140" height="34" rx="8" fill="#ffe8cc" stroke="#14224a"/>' + tx(130, 124, 'enzyme → melanin', 'enzyme → melanin') + arrow(130, 138, 130, 166) + tx(130, 184, 'Da, mắt, tóc có sắc tố', 'Skin, eyes, hair pigmented') +
      tx(390, 20, 'Đồng hợp lặn aa', 'Homozygous recessive aa') + '<rect x="320" y="34" width="140" height="34" rx="8" fill="#ffe3e3" stroke="#14224a"/>' + tx(390, 56, 'gene a (đột biến)', 'gene a (mutant)') + arrow(390, 70, 390, 100) + '<rect x="320" y="102" width="140" height="34" rx="8" fill="#f1f3f5" stroke="#14224a" stroke-dasharray="4 3"/>' + tx(390, 124, 'không tạo melanin', 'no melanin made') + arrow(390, 138, 390, 166) + tx(390, 184, 'Sắc tố nhạt: bạch tạng', 'Pale pigment: albinism') + tx(260, 218, 'Melanin giúp bảo vệ cơ thể khỏi tia UV', 'Melanin helps protect the body from UV rays')),
    ch47c: () => svg(520, 150, 'Biểu tượng một số tác nhân có thể làm tăng tần số đột biến: chất phóng xạ, tia UV, hoá chất công nghiệp, thuốc trừ sâu và thuốc diệt cỏ (biểu tượng trung tính, tự vẽ)',
      '<circle cx="60" cy="50" r="26" fill="#fff3bf" stroke="#14224a" stroke-width="1.8"/><path d="M60,50l0,-22a22,22 0 0 1 19,11zM60,50l19,11a22,22 0 0 1 -19,11zM60,50l-19,11a22,22 0 0 1 0,-22z" fill="#f59f00" stroke="#14224a"/>' + tx(60, 100, 'Chất phóng xạ', 'Radioactive material') +
      '<circle cx="190" cy="50" r="16" fill="#ffe066" stroke="#14224a" stroke-width="1.8"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => '<line x1="' + (190 + 22 * Math.cos(a * Math.PI / 180)) + '" y1="' + (50 + 22 * Math.sin(a * Math.PI / 180)) + '" x2="' + (190 + 32 * Math.cos(a * Math.PI / 180)) + '" y2="' + (50 + 32 * Math.sin(a * Math.PI / 180)) + '" stroke="#f59f00" stroke-width="3"/>').join('') + tx(190, 100, 'Tia UV', 'UV rays') +
      '<path d="M310,30h20v12l12,28h-44l12,-28z" fill="#d0ebff" stroke="#14224a" stroke-width="1.8"/>' + tx(320, 100, 'Hoá chất công nghiệp', 'Industrial chemicals') +
      '<rect x="430" y="36" width="30" height="44" rx="6" fill="#d8f5a2" stroke="#14224a" stroke-width="1.8"/><rect x="438" y="26" width="14" height="12" fill="#adb5bd" stroke="#14224a"/>' + tx(445, 100, 'Thuốc trừ sâu, thuốc diệt cỏ', 'Pesticides, herbicides') + tx(260, 140, 'Chỉ là biểu tượng minh hoạ', 'Illustrative symbols only')),
    ch47d: () => { const dia = (x, y, t) => '<path d="M' + x + ',' + (y - 13) + 'L' + (x + 15) + ',' + y + 'L' + x + ',' + (y + 13) + 'L' + (x - 15) + ',' + y + 'Z" fill="#fff" stroke="#14224a" stroke-width="1.4"/>' + tx(x, y + 4, t, ''), cols = [[1, 0.5, 0.5], [2, 0.5, 0.25], [3, 0.25, 0.25], [4, 0.25, 0.125], [5, 0.125, 0.125]], f = (v) => ({ 0.5: '½', 0.25: '¼', 0.125: '⅛' }[v]);
      let o = ''; cols.forEach((c, i) => { const x = 50 + i * 100; o += tx(x, 16, 'k = ' + c[0], '') + dia(x - 14, 40, '1') + dia(x + 14, 40, '0') + '<line x1="' + (x - 14 + 15) + '" y1="40" x2="' + (x + 14 - 15) + '" y2="40" stroke="#14224a"/>' + dia(x - 22, 90, f(c[1])) + dia(x + 22, 90, f(c[2])) + '<line x1="' + (x - 22 + 15) + '" y1="88" x2="' + (x + 22 - 15) + '" y2="88" stroke="#c92a2a" stroke-width="2"/>' + tx(x, 130, f(c[1]) + ' × ' + f(c[2]) + ' = 1/' + Math.pow(2, c[0] + 1), '') + tx(x, 150, nf(100 / Math.pow(2, c[0] + 1), c[0] >= 3 ? 2 : 1) + '%', ''); });
      return svg(520, 170, 'Bảng 47.3 vẽ lại giản lược: sơ đồ ông bà chung và xác suất đồng hợp gene lặn khi số đời khoảng cách k = 1 đến 5 là 1/4, 1/8, 1/16, 1/32, 1/64 (hình tự vẽ; số sách in ở cột bên dưới trong bài)', o); }
  };
  Object.keys(art16).forEach((k) => { if (!D.art[k]) D.art[k] = art16[k]; });
  /* ======================================================================
     4. TỪ VỰNG MỚI (khoá tiền tố g16- để không ghi đè từ đã có)
     ====================================================================== */
  const gk = (n) => 'g16-' + n;
  (function () {
    const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });
    const GL = [
      ['linked-inheritance', 'linked inheritance', '/lɪŋkt ɪnˈher.ɪ.təns/', 'n', 'di truyền liên kết', 'Trong KHTN: Hiện tượng các gene cùng nằm trên một NST có xu hướng di truyền cùng nhau.', 'Linked inheritance limits recombinant offspring.', 'Di truyền liên kết làm hạn chế biến dị tổ hợp.'],
      ['linked-genes', 'linked genes', '/lɪŋkt dʒiːnz/', 'n', 'các gene liên kết', 'Trong KHTN: Các gene nằm trên cùng một NST nên thường đi cùng nhau.', 'Linked genes travel together in meiosis.', 'Các gene liên kết đi cùng nhau trong giảm phân.'],
      ['linkage-group', 'linkage group', '/ˈlɪŋ.kɪdʒ ɡruːp/', 'n', 'nhóm gene liên kết', 'Trong KHTN: Tập hợp các gene cùng nằm trên một NST.', 'Each chromosome forms one linkage group.', 'Mỗi NST là một nhóm gene liên kết.'],
      ['independent-assortment', 'independent assortment', '/ˌɪn.dɪˈpen.dənt əˈsɔːt.mənt/', 'n', 'phân li độc lập', 'Trong KHTN: Các cặp gene trên các cặp NST khác nhau phân li không phụ thuộc nhau.', 'Independent assortment gives many gamete types.', 'Phân li độc lập cho nhiều loại giao tử.'],
      ['test-cross', 'test cross', '/test krɒs/', 'n', 'lai phân tích', 'Trong KHTN: Phép lai giữa cơ thể mang tính trạng trội với cơ thể mang tính trạng lặn để xác định kiểu gene.', 'A test cross uses a homozygous recessive parent.', 'Lai phân tích dùng cơ thể đồng hợp lặn.'],
      ['morgan', 'Thomas Hunt Morgan', '/ˈtɒm.əs hʌnt ˈmɔː.ɡən/', 'n', 'Thomas Hunt Morgan', 'Trong KHTN: Nhà di truyền học người Mĩ (1866–1945), phát hiện di truyền liên kết trên ruồi giấm.', 'Morgan worked on fruit flies.', 'Morgan nghiên cứu trên ruồi giấm.'],
      ['fruit-fly', 'fruit fly (Drosophila)', '/fruːt flaɪ/', 'n', 'ruồi giấm', 'Trong KHTN: Côn trùng nhỏ, vòng đời ngắn, ít NST, là đối tượng nghiên cứu di truyền kinh điển.', 'Fruit flies have only four pairs of chromosomes.', 'Ruồi giấm chỉ có bốn cặp NST.'],
      ['grey-body', 'grey body', '/ɡreɪ ˈbɒd.i/', 'n', 'thân xám', 'Trong KHTN: Tính trạng màu thân trội ở ruồi giấm (allele B).', 'Grey body is dominant over black body.', 'Thân xám trội so với thân đen.'],
      ['black-body', 'black body', '/blæk ˈbɒd.i/', 'n', 'thân đen', 'Trong KHTN: Tính trạng màu thân lặn ở ruồi giấm (allele b).', 'Black body is the recessive trait.', 'Thân đen là tính trạng lặn.'],
      ['long-wings', 'long wings', '/lɒŋ wɪŋz/', 'n', 'cánh dài', 'Trong KHTN: Tính trạng trội ở ruồi giấm (allele V).', 'Long wings are dominant.', 'Cánh dài là tính trạng trội.'],
      ['vestigial-wings', 'vestigial wings', '/vesˈtɪdʒ.i.əl wɪŋz/', 'n', 'cánh cụt', 'Trong KHTN: Tính trạng lặn ở ruồi giấm (allele v), cánh rất ngắn.', 'Vestigial wings are very short.', 'Cánh cụt rất ngắn.'],
      ['gene-map', 'gene map (genetic map)', '/dʒiːn mæp/', 'n', 'bản đồ gene', 'Trong KHTN: Sơ đồ vị trí tương đối của các gene trên NST.', 'A gene map shows the order of genes.', 'Bản đồ gene cho biết thứ tự các gene.'],
      ['crossing-over', 'crossing over', '/ˈkrɒs.ɪŋ ˈəʊ.vər/', 'n', 'trao đổi chéo (mở rộng)', 'Mở rộng (ngoài SGK): Sự trao đổi đoạn giữa các chromatid không chị em của cặp NST tương đồng, làm liên kết không hoàn toàn.', 'Crossing over breaks up linked genes.', 'Trao đổi chéo làm các gene liên kết tách nhau.'],
      ['recombinant', 'recombinant', '/riːˈkɒm.bɪ.nənt/', 'adj', 'tái tổ hợp', 'Trong KHTN: Mang tổ hợp gene khác với bố mẹ.', 'Recombinant offspring differ from both parents.', 'Đời con tái tổ hợp khác cả bố mẹ.'],
      ['chromosomal-mutation', 'chromosomal mutation', '/ˌkrəʊ.məˈsəʊ.məl mjuːˈteɪ.ʃən/', 'n', 'đột biến nhiễm sắc thể', 'Trong KHTN: Biến đổi về cấu trúc hoặc số lượng của một hoặc nhiều NST.', 'A chromosomal mutation changes structure or number.', 'Đột biến NST làm đổi cấu trúc hoặc số lượng.'],
      ['structural-mutation', 'structural mutation', '/ˈstrʌk.tʃər.əl mjuːˈteɪ.ʃən/', 'n', 'đột biến cấu trúc NST', 'Trong KHTN: Gồm mất đoạn, lặp đoạn, đảo đoạn, chuyển đoạn.', 'Deletion is a structural mutation.', 'Mất đoạn là một đột biến cấu trúc.'],
      ['deletion', 'deletion', '/dɪˈliː.ʃən/', 'n', 'mất đoạn', 'Trong KHTN: Một đoạn của NST bị mất.', 'A deletion removes a segment.', 'Mất đoạn làm mất một đoạn NST.'],
      ['duplication', 'duplication', '/ˌdjuː.plɪˈkeɪ.ʃən/', 'n', 'lặp đoạn', 'Trong KHTN: Một đoạn của NST được lặp lại một hay nhiều lần.', 'A duplication repeats a segment.', 'Lặp đoạn làm một đoạn bị lặp lại.'],
      ['inversion', 'inversion', '/ɪnˈvɜː.ʒən/', 'n', 'đảo đoạn', 'Trong KHTN: Một đoạn NST quay ngược 180° và gắn lại.', 'In an inversion the order of genes is reversed.', 'Ở đảo đoạn, thứ tự gene bị đảo.'],
      ['translocation', 'translocation', '/ˌtræns.ləʊˈkeɪ.ʃən/', 'n', 'chuyển đoạn', 'Trong KHTN: Một đoạn NST chuyển sang NST khác (không tương đồng).', 'A translocation moves a segment to another chromosome.', 'Chuyển đoạn đưa một đoạn sang NST khác.'],
      ['numerical-mutation', 'numerical mutation', '/njuːˈmer.ɪ.kəl mjuːˈteɪ.ʃən/', 'n', 'đột biến số lượng NST', 'Trong KHTN: Thay đổi số lượng NST; gồm lệch bội và đa bội.', 'Aneuploidy and polyploidy are numerical mutations.', 'Lệch bội và đa bội là đột biến số lượng.'],
      ['aneuploidy', 'aneuploidy', '/ˌæn.juːˈplɔɪ.di/', 'n', 'đột biến lệch bội', 'Trong KHTN: Tăng hoặc giảm số NST ở một hoặc một số cặp tương đồng.', 'Aneuploidy gives 2n + 1 or 2n − 1.', 'Lệch bội cho 2n + 1 hoặc 2n − 1.'],
      ['polyploidy', 'polyploidy', '/ˈpɒl.i.plɔɪ.di/', 'n', 'đột biến đa bội', 'Trong KHTN: Tăng đều số NST ở tất cả các cặp tương đồng (lớn hơn 2n).', 'Polyploidy is common in plants.', 'Đa bội thường gặp ở thực vật.'],
      ['triploid', 'triploid', '/ˈtrɪp.lɔɪd/', 'adj', 'tam bội (3n)', 'Trong KHTN: Có ba bộ NST đơn bội.', 'Triploid cells have 3n chromosomes.', 'Tế bào tam bội có 3n NST.'],
      ['tetraploid', 'tetraploid', '/ˈtet.rə.plɔɪd/', 'adj', 'tứ bội (4n)', 'Trong KHTN: Có bốn bộ NST đơn bội.', 'A tetraploid has 4n chromosomes.', 'Thể tứ bội có 4n NST.'],
      ['hexaploid', 'hexaploid', '/ˈhek.sə.plɔɪd/', 'adj', 'lục bội (6n)', 'Trong KHTN: Có sáu bộ NST đơn bội, ví dụ lúa mì.', 'Bread wheat is hexaploid.', 'Lúa mì thường là lục bội.'],
      ['trisomy', 'trisomy', '/ˈtraɪ.səʊ.mi/', 'n', 'thể ba (2n + 1)', 'Trong KHTN: Một cặp NST có ba chiếc.', 'Down syndrome is a trisomy of chromosome 21.', 'Hội chứng Down là thể ba ở NST số 21.'],
      ['monosomy', 'monosomy', '/ˈmɒn.əʊ.səʊ.mi/', 'n', 'thể một (2n − 1)', 'Trong KHTN: Một cặp NST chỉ còn một chiếc.', 'Monosomy lacks one chromosome of a pair.', 'Thể một thiếu một NST của một cặp.'],
      ['nondisjunction', 'nondisjunction', '/ˌnɒn.dɪsˈdʒʌŋk.ʃən/', 'n', 'không phân li (mở rộng)', 'Mở rộng (ngoài SGK): Cặp NST không tách nhau trong giảm phân nên giao tử n + 1 hoặc n − 1.', 'Nondisjunction produces n + 1 and n − 1 gametes.', 'Không phân li tạo giao tử n + 1 và n − 1.'],
      ['seedless', 'seedless', '/ˈsiːd.ləs/', 'adj', 'không hạt', 'Trong KHTN: Quả không có hạt, thường gặp ở cây tam bội.', 'Triploid bananas are seedless.', 'Chuối tam bội không có hạt.'],
      ['segment', 'segment', '/ˈseɡ.mənt/', 'n', 'đoạn', 'Trong KHTN: Một đoạn DNA trên NST (chữ cái trong hình minh hoạ).', 'Each letter stands for a segment.', 'Mỗi chữ cái là một đoạn.'],
      ['down-syndrome', 'Down syndrome', '/daʊn ˈsɪn.drəʊm/', 'n', 'hội chứng Down', 'Trong KHTN: Hội chứng do thừa một NST số 21 (3 NST số 21).', 'People with Down syndrome have three copies of chromosome 21.', 'Người mắc hội chứng Down có ba NST số 21.'],
      ['edward-syndrome', 'Edwards syndrome', '/ˈed.wədz ˈsɪn.drəʊm/', 'n', 'hội chứng Edward', 'Trong KHTN: Hội chứng do có ba NST số 18 (2n + 1 = 47).', 'Edwards syndrome involves three copies of chromosome 18.', 'Hội chứng Edward có ba NST số 18.'],
      ['turner-syndrome', 'Turner syndrome', '/ˈtɜː.nər ˈsɪn.drəʊm/', 'n', 'hội chứng Turner', 'Trong KHTN: Hội chứng ở nữ do thiếu một NST giới tính X (44A + X).', 'Turner syndrome involves one X chromosome.', 'Hội chứng Turner có một NST X.'],
      ['klinefelter-syndrome', 'Klinefelter syndrome', '/ˈklaɪn.fel.tər ˈsɪn.drəʊm/', 'n', 'hội chứng Klinefelter', 'Trong KHTN: Hội chứng ở nam có bộ NST 44A + XXY.', 'Klinefelter syndrome has the set 44A + XXY.', 'Hội chứng Klinefelter có bộ NST 44A + XXY.'],
      ['cri-du-chat', 'cri-du-chat syndrome', '/ˌkriː duː ˈʃɑː ˈsɪn.drəʊm/', 'n', 'hội chứng cri-du-chat (mèo kêu)', 'Trong KHTN: Hội chứng do mất đoạn trên cánh ngắn NST số 5.', 'Cri-du-chat syndrome is caused by a deletion on chromosome 5.', 'Hội chứng cri-du-chat do mất đoạn trên NST số 5.'],
      ['human-trait', 'human trait', '/ˈhjuː.mən treɪt/', 'n', 'tính trạng ở người', 'Trong KHTN: Đặc điểm quan sát được của người, như màu da, kiểu tóc, màu mắt.', 'Eye colour is a human trait.', 'Màu mắt là một tính trạng ở người.'],
      ['genetic-disease', 'genetic disease', '/dʒəˈnet.ɪk dɪˈziːz/', 'n', 'bệnh di truyền', 'Trong KHTN: Rối loạn chức năng của các cơ quan do đột biến gene hoặc NST.', 'A genetic disease has a hereditary cause.', 'Bệnh di truyền có nguyên nhân di truyền.'],
      ['genetic-disorder', 'genetic abnormality (tật di truyền)', '/dʒəˈnet.ɪk æbˈnɔː.məl.ə.ti/', 'n', 'tật di truyền', 'Trong KHTN: Bất thường về hình thái trên cơ thể do đột biến gây ra.', 'Some genetic abnormalities can be corrected by surgery.', 'Một số tật di truyền có thể khắc phục bằng phẫu thuật.'],
      ['syndrome', 'syndrome', '/ˈsɪn.drəʊm/', 'n', 'hội chứng', 'Trong KHTN: Tập hợp nhiều triệu chứng cùng xuất hiện.', 'A syndrome has several symptoms.', 'Hội chứng có nhiều triệu chứng.'],
      ['hereditary', 'hereditary', '/həˈred.ɪ.tər.i/', 'adj', 'di truyền (từ bố mẹ)', 'Trong KHTN: Truyền từ thế hệ trước sang thế hệ sau.', 'Hereditary traits pass to children.', 'Tính trạng di truyền truyền cho con.'],
      ['congenital-deafness', 'congenital deafness', '/kənˈdʒen.ɪ.təl ˈdef.nəs/', 'n', 'câm điếc bẩm sinh', 'Trong KHTN: Không nghe, nói được từ khi sinh; trên 75% do đột biến gene lặn.', 'Most congenital deafness is caused by recessive genes.', 'Phần lớn câm điếc bẩm sinh do gene lặn.'],
      ['albinism', 'albinism', '/ˈæl.bɪ.nɪ.zəm/', 'n', 'bạch tạng', 'Trong KHTN: Da, mắt, tóc có màu nhạt do đột biến gene tổng hợp melanin (gene lặn trên NST thường).', 'Albinism results from a recessive gene.', 'Bạch tạng do gene lặn.'],
      ['melanin', 'melanin', '/ˈmel.ə.nɪn/', 'n', 'melanin (sắc tố da)', 'Trong KHTN: Sắc tố bảo vệ cơ thể khỏi tia cực tím.', 'Melanin absorbs UV rays.', 'Melanin hấp thụ tia UV.'],
      ['cleft-lip-palate', 'cleft lip and palate', '/kleft lɪp ənd ˈpæl.ət/', 'n', 'tật hở khe môi, hàm', 'Trong KHTN: Tật di truyền ở vùng mặt; có thể phẫu thuật tạo hình.', 'Surgery can repair a cleft lip.', 'Phẫu thuật có thể sửa tật hở môi.'],
      ['polydactyly', 'polydactyly', '/ˌpɒl.iˈdæk.tɪ.li/', 'n', 'tật thừa ngón', 'Trong KHTN: Có thêm ngón tay hoặc ngón chân.', 'Polydactyly means extra fingers or toes.', 'Thừa ngón là có thêm ngón tay hoặc chân.'],
      ['syndactyly', 'syndactyly', '/sɪnˈdæk.tɪ.li/', 'n', 'tật dính ngón', 'Trong KHTN: Các ngón tay hoặc ngón chân dính nhau.', 'Syndactyly means joined fingers or toes.', 'Dính ngón là các ngón dính nhau.'],
      ['mutagen', 'mutagen', '/ˈmjuː.tə.dʒən/', 'n', 'tác nhân gây đột biến', 'Trong KHTN: Tác nhân vật lí hoặc hoá học làm tăng tần số đột biến.', 'Radiation is a physical mutagen.', 'Bức xạ là tác nhân vật lí gây đột biến.'],
      ['radiation', 'radiation', '/ˌreɪ.diˈeɪ.ʃən/', 'n', 'bức xạ, chất phóng xạ', 'Trong KHTN: Năng lượng hoặc hạt phát ra từ nguồn phóng xạ, có thể gây đột biến.', 'High radiation raises the mutation rate.', 'Bức xạ mạnh làm tăng tần số đột biến.'],
      ['uv-rays', 'ultraviolet (UV) rays', '/ˌʌl.trəˈvaɪ.ə.lət reɪz/', 'n', 'tia cực tím (UV)', 'Trong KHTN: Tia có thể làm hỏng DNA ở da.', 'UV rays can damage DNA.', 'Tia UV có thể làm hỏng DNA.'],
      ['pesticide', 'pesticide', '/ˈpes.tɪ.saɪd/', 'n', 'thuốc trừ sâu', 'Trong KHTN: Hoá chất diệt sinh vật gây hại; dùng sai có thể ô nhiễm môi trường.', 'Pesticides must be used safely.', 'Thuốc trừ sâu phải dùng an toàn.'],
      ['herbicide', 'herbicide', '/ˈhɜː.bɪ.saɪd/', 'n', 'thuốc diệt cỏ', 'Trong KHTN: Hoá chất diệt cỏ dại.', 'Herbicides can pollute water.', 'Thuốc diệt cỏ có thể gây ô nhiễm nước.'],
      ['consanguineous-marriage', 'consanguineous marriage', '/ˌkɒn.sæŋˈɡwɪn.i.əs ˈmær.ɪdʒ/', 'n', 'kết hôn cận huyết (gần huyết thống)', 'Trong KHTN: Kết hôn giữa những người có quan hệ họ hàng gần.', 'Consanguineous marriage raises the risk of recessive diseases.', 'Kết hôn gần huyết thống làm tăng nguy cơ bệnh lặn.'],
      ['inbreeding', 'inbreeding', '/ˈɪn.briː.dɪŋ/', 'n', 'giao phối cận huyết', 'Trong KHTN: Giao phối giữa các cá thể có quan hệ họ hàng gần.', 'Inbreeding increases homozygosity.', 'Giao phối cận huyết làm tăng đồng hợp.'],
      ['close-relatives', 'close relatives (within three generations)', '/kləʊs ˈrel.ə.tɪvz/', 'n', 'họ hàng trong phạm vi ba đời', 'Trong KHTN: Những người có chung tổ tiên trong ba đời.', 'Marriage within three generations is prohibited.', 'Cấm kết hôn trong phạm vi ba đời.'],
      ['homozygous-recessive', 'homozygous recessive', '/ˌhəʊ.məˈzaɪ.ɡəs rɪˈses.ɪv/', 'adj', 'đồng hợp lặn', 'Trong KHTN: Có hai allele lặn giống nhau (aa), biểu hiện tính trạng lặn.', 'Only aa individuals show the recessive disease.', 'Chỉ cá thể aa mắc bệnh lặn.'],
      ['carrier', 'carrier', '/ˈkær.i.ər/', 'n', 'người mang gene (dị hợp)', 'Trong KHTN: Cá thể mang allele lặn gây bệnh nhưng không biểu hiện bệnh (Aa).', 'Two carriers can have an affected child.', 'Hai người mang gene có thể sinh con mắc bệnh.'],
      ['pedigree', 'pedigree', '/ˈped.ɪ.ɡriː/', 'n', 'phả hệ', 'Trong KHTN: Sơ đồ quan hệ giữa các cá thể trong gia đình qua các thế hệ.', 'A pedigree shows how a trait is inherited.', 'Phả hệ cho thấy tính trạng di truyền thế nào.'],
      ['sex-selection', 'sex selection', '/seks sɪˈlek.ʃən/', 'n', 'lựa chọn giới tính', 'Trong KHTN: Việc chọn giới tính con; ở nước ta bị cấm đối với thai nhi.', 'Sex selection of a foetus is prohibited.', 'Lựa chọn giới tính thai nhi bị cấm.'],
      ['gender-equality', 'gender equality', '/ˈdʒen.dər iˈkwɒl.ə.ti/', 'n', 'bình đẳng giới', 'Trong KHTN: Nam và nữ có vị trí, cơ hội và quyền như nhau.', 'Gender equality benefits society.', 'Bình đẳng giới có lợi cho xã hội.'],
      ['family-planning', 'family planning', '/ˈfæm.əl.i ˈplæn.ɪŋ/', 'n', 'kế hoạch hoá gia đình', 'Trong KHTN: Việc chủ động quyết định số con và thời điểm sinh con.', 'Genetics supports family planning.', 'Di truyền học hỗ trợ kế hoạch hoá gia đình.'],
      ['marriage-family-law', 'Law on Marriage and Family', '/lɔː ɒn ˈmær.ɪdʒ ənd ˈfæm.əl.i/', 'n', 'Luật Hôn nhân và Gia đình', 'Trong KHTN: Luật quy định độ tuổi kết hôn, cấm kết hôn gần huyết thống và cấm lựa chọn giới tính thai nhi.', 'The law sets the marriage age.', 'Luật quy định độ tuổi kết hôn.']
    ];
    GL.forEach((r) => { const k = gk(r[0]); if (!D.glossary[k]) D.glossary[k] = g(r[1], r[2], r[3], r[4], r[5], r[6], r[7]); });
  })();
  /* ======================================================================
     5. BÀI HỌC (nội dung nguyên bản do nhóm dự án soạn theo cấu trúc, số hiệu hình/bảng của bài;
        không chép sách giáo khoa; đối chiếu sách in trước khi dùng chính thức)
     ====================================================================== */
  /* {từ|khoá} chỉ có tác dụng ở phần tiếng Anh; ở phần tiếng Việt thay bằng nghĩa tiếng Việt trong từ điển */
  const viTerm = (vi) => String(vi).replace(/\{([^{}|]+)\|([^{}]+)\}/g, (m, w, k) => (D.glossary[k] && D.glossary[k].vi ? D.glossary[k].vi.replace(/\s*\(.*?\)/g, '') : w));
  const P = (vi, en) => ({ t: 'p', vi: viTerm(vi), en });
  const H2 = (n, vi, en) => ({ t: 'h2', n, vi, en });
  const H3 = (vi, en) => ({ t: 'h3', vi, en });
  const L = (vi, en) => ({ vi, en });
  const ASK = (items) => ({ t: 'ask', style: 'num', lead: { vi: 'Câu hỏi', en: 'Questions' }, items: items.map((x) => L(x[0], x[1])) });
  const FIGB = (art, no, vi, en, wide) => ({ t: 'fig', art, no, vi, en, wide: wide !== false });
  const ACT = (no, tv, te, v, e) => ({ t: 'activity', no, title: { vi: tv, en: te }, vi: v, en: e });
  const SIM = (id) => ({ t: 'sim', id });
  const TIP = (items) => ({ t: 'tip', items: items.map((x) => L(x[0], x[1])) });
  const LIST = (items) => ({ t: 'list', items: items.map((x) => L(x[0], x[1])) });
  const KEY = (tv, te, items) => ({ t: 'key', title: { vi: tv, en: te }, blocks: [LIST(items)] });
  const SUM = (items) => ({ t: 'summary', title: { vi: 'Tóm tắt bài học', en: 'Lesson summary' }, items: items.map((x) => L(x[0], x[1])) });
  const VOC = (keys) => ({ t: 'vocab', title: { vi: 'Từ vựng trong bài', en: 'Words from this lesson' }, hint: 'Bấm vào từ để xem ví dụ, bấm loa để nghe.', keys: keys.map(gk) });
  const GOALS = (items) => ({ t: 'goals', lead: { vi: 'Mục tiêu. Sau bài này em sẽ:', en: 'Aims. After this lesson you will:' }, items: items.map((x) => L(x[0], x[1])) });
  const Qz = (id, vi, en, opts, answer, whyVi, whyEn) => ({ id, vi, en, options: opts.map((o) => ({ vi: o[0], en: o[1] })), answer, whyVi, whyEn });
  const QUIZ = (items) => ({ t: 'quiz', title: { vi: 'Tự kiểm tra', en: 'Self-check' }, items });
  const TBL = (rows, head) => ({ t: 'table', head: head !== false, rows });
  const TOPIC12 = { label: 'Chương', labelEn: 'Chapter', number: 'XII', vi: 'Di truyền nhiễm sắc thể', en: 'Chromosomal inheritance' };
  const TOPIC13 = { label: 'Chương', labelEn: 'Chapter', number: 'XIII', vi: 'Di truyền học với con người và đời sống', en: 'Human genetics and everyday life' };
  /* câu hỏi có đáp án tính bằng engine: các phương án nhận vào là chuỗi, đáp án đúng đặt đầu rồi xáo bằng PRNG */
  const mc = (id, vi, en, right, wrongs, whyVi, whyEn, seed) => { const set = [right].concat(wrongs.filter((x) => x !== right).slice(0, 3)), order = shuffle(set.map((_, i) => i), seed || 5); return Qz(id, vi, en, order.map((i) => [String(set[i]), String(set[i])]), order.indexOf(0), whyVi, whyEn); };
  const mt = (id, vi, en, rightVi, rightEn, wrongs, whyVi, whyEn, seed) => { const set = [[rightVi, rightEn]].concat(wrongs).slice(0, 4), order = shuffle(set.map((_, i) => i), seed || 5); return Qz(id, vi, en, order.map((i) => set[i]), order.indexOf(0), whyVi, whyEn); };
  D.lessons['khtn9-bai45'] = {
    gradeId: 9, number: '45', book: 'Khoa học tự nhiên 9', title: { vi: 'Di truyền liên kết', en: 'Linked inheritance' }, topic: TOPIC12,
    spreadLabels: ['Thí nghiệm của Morgan', 'Giải thích, so sánh', 'Ứng dụng, tổng kết'],
    pages: [
      { number: 194, blocks: [
        { t: 'banner' },
        GOALS([['Dựa vào sơ đồ phép lai, trình bày được khái niệm di truyền liên kết và phân biệt được với phân li độc lập.', 'From a cross diagram, state what linked inheritance is and tell it apart from independent assortment.'], ['Nêu được một số ứng dụng của di truyền liên kết trong thực tiễn.', 'Give some practical uses of linked inheritance.']]),
        P('Khi nuôi ruồi giấm, người ta thấy các cá thể thân xám thường có cánh dài, còn cá thể thân đen thường có cánh cụt. Hai tính trạng này dường như luôn đi cùng nhau. Đó là hiện tượng gì và vì sao lại xảy ra?', 'When fruit flies are bred, grey-bodied flies usually have long wings, while black-bodied flies usually have vestigial wings. The two traits seem to travel together. What is this phenomenon and why does it happen?'),
        FIGB('ch45b', '45.0', 'Hai kiểu hình của ruồi giấm trong thí nghiệm (biểu tượng tự vẽ)', 'The two fruit-fly phenotypes in the experiment (own symbols)', false),
        { t: 'mohinh', sgk: 'khtn9-bai45', trang: 194, href: 'mo-phong/bai-45/?muc=0&trang=194#bai-45', vi: 'Mô hình 3D: Hai dòng ruồi giấm', en: '3D model: Two Kinds of Fruit Fly', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        H2('I', 'Quy luật di truyền liên kết', 'The law of linked inheritance'),
        H3('1. Thí nghiệm của Morgan', '1. Morgan’s experiment'),
        P('{Thomas Hunt Morgan|g16-morgan} (1866–1945), nhà di truyền học người Mĩ, là người đầu tiên phát hiện hiện tượng {linked inheritance|g16-linked-inheritance} ở {fruit flies|g16-fruit-fly} vào năm 1910.', 'Thomas Hunt Morgan (1866–1945), an American geneticist, was the first to discover linked inheritance in fruit flies, in 1910.'),
        ACT('', 'Hoạt động: đọc thông tin và trả lời câu hỏi', 'Activity: read and answer', 'Ruồi giấm dòng thuần thân xám, cánh dài lai với ruồi thân đen, cánh cụt. Đời F₁ đều thân xám, cánh dài. Cho ruồi đực F₁ lai phân tích với ruồi cái thân đen, cánh cụt thì đời con F_a có 50% thân xám, cánh dài và 50% thân đen, cánh cụt.', 'A pure-breeding grey, long-winged fly is crossed with a black, vestigial-winged fly. All F₁ are grey with long wings. A male F₁ is then test-crossed with a black, vestigial-winged female, and the F_a offspring are 50% grey, long-winged and 50% black, vestigial-winged.'),
        ASK([['1. Phép lai trên xét mấy tính trạng?', '1. How many traits does the cross follow?'], ['2. Nếu hai tính trạng phân li độc lập theo Mendel thì phép lai phân tích cho mấy kiểu hình, tỉ lệ nào?', '2. If the two traits assorted independently as Mendel found, how many phenotypes, in what ratio, would the test cross give?'], ['3. Nhận xét về sự di truyền của hai tính trạng này.', '3. Comment on how the two traits are inherited.']]),
        SIM('w45-morgan')
      ] },
      { number: 195, blocks: [
        H3('2. Giải thích thí nghiệm', '2. Explaining the experiment'),
        P('F₁ đều thân xám, cánh dài nên thân xám và cánh dài là các tính trạng trội; thân đen và cánh cụt là tính trạng lặn. Nếu phân li độc lập, phép lai phân tích sẽ cho bốn kiểu hình tỉ lệ 1 : 1 : 1 : 1. Thực tế chỉ thu được hai kiểu hình tỉ lệ 1 : 1, tức là hai tính trạng không phân li độc lập.', 'All F₁ are grey with long wings, so grey body and long wings are dominant; black body and vestigial wings are recessive. With independent assortment the test cross would give four phenotypes in a 1 : 1 : 1 : 1 ratio. In fact only two phenotypes appeared, 1 : 1, so the two traits do not assort independently.'),
        P('Morgan giải thích rằng hai cặp gene B/b (màu thân) và V/v (chiều dài cánh) cùng nằm trên một cặp NST tương đồng nên di truyền cùng nhau. Quy ước: B thân xám, b thân đen, V cánh dài, v cánh cụt.', 'Morgan explained that the two gene pairs B/b (body colour) and V/v (wing length) lie on the same pair of homologous chromosomes and so are inherited together. Key: B grey body, b black body, V long wings, v vestigial wings.'),
        FIGB('ch45a', '45.1', 'Sơ đồ lai thể hiện di truyền liên kết ở ruồi giấm (tự vẽ lại)', 'Cross diagram showing linked inheritance in fruit flies (redrawn)'),
        { t: 'mohinh', sgk: 'khtn9-bai45', trang: 195, href: 'mo-phong/bai-45/#bai-45', vi: 'Mô hình 3D: Đôi bạn trên nhiễm sắc thể', en: '3D model: Genes That Travel Together', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        P('Vậy {linked inheritance|g16-linked-inheritance} là hiện tượng các gene cùng nằm trên một NST có xu hướng di truyền cùng nhau; sự phân li và tổ hợp của chúng trong giảm phân và thụ tinh được thể hiện ở Hình 45.1.', 'So linked inheritance is the tendency of genes on the same chromosome to be inherited together; their separation and combination in meiosis and fertilisation are shown in Figure 45.1.'),
        ASK([['1. Vì sao ruồi đực F₁ chỉ tạo hai loại giao tử?', '1. Why does the male F₁ make only two kinds of gametes?'], ['2. Nêu khái niệm di truyền liên kết.', '2. State what linked inheritance is.'], ['3. Hoàn thành Bảng 45.1 để phân biệt di truyền liên kết với phân li độc lập.', '3. Complete Table 45.1 to tell linked inheritance from independent assortment.']]),
        SIM('w45-gene'),
        TBL([['Đặc điểm', 'Di truyền liên kết', 'Phân li độc lập'], ['Sự di truyền các tính trạng', '?', '?'], ['Sự phân bố các gene quy định các tính trạng', '?', '?'], ['Biến dị tổ hợp ở đời con', '?', '?']]),
        P('Bảng 45.1. Phân biệt di truyền liên kết và phân li độc lập (kéo thẻ ở khung thực hành bên dưới để điền).', 'Table 45.1. Linked inheritance versus independent assortment (drag the cards in the practice box below to fill it in).'),
        SIM('w45-compare')
      ] },
      { number: 196, blocks: [
        H2('II', 'Ứng dụng về di truyền liên kết', 'Applications of linked inheritance'),
        P('Di truyền liên kết bảo đảm sự di truyền bền vững của cả nhóm tính trạng. Nhờ đó, trong chọn giống, người ta có thể chọn được các nhóm tính trạng tốt luôn đi cùng nhau, phù hợp mục tiêu sản xuất.', 'Linked inheritance keeps a whole group of traits stable across generations. In breeding, this lets breeders select good groups of traits that always go together, to suit the aim of production.'),
        { t: 'mohinh', sgk: 'khtn9-bai45', trang: 196, href: 'mo-phong/bai-45/?canh=ngo&trang=196#bai-45', vi: 'Mô hình 3D: Nhà chọn giống', en: '3D model: The Plant Breeder', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        P('Các nhà khoa học đã xây dựng {gene maps|g16-gene-map} cho nhiều loài, tức xác định vị trí các gene trên NST; điều này có nhiều ý nghĩa trong nông nghiệp. Con người cũng có thể chuyển các gene tốt nằm cạnh nhau trên một NST để tạo nhóm tính trạng tốt, ví dụ nhóm gene giúp cây chống chịu thuốc diệt cỏ, sâu hại hoặc tăng sản lượng, giá trị dinh dưỡng.', 'Scientists have built gene maps for many species, locating genes on chromosomes, which is useful in agriculture. People can also move good genes lying together on one chromosome to make a group of good traits, for example genes for resistance to herbicides or insects, higher yield or better nutrition.'),
        ASK([['Nêu ý nghĩa của di truyền liên kết trong nông nghiệp và cho ví dụ.', 'State the significance of linked inheritance in agriculture and give an example.']]),
        SIM('w45-breed'),
        SIM('w45-map'),
        KEY('Em đã học', 'You have learned', [['Di truyền liên kết là hiện tượng các gene cùng nằm trên một NST có xu hướng di truyền cùng nhau qua giảm phân.', 'Linked inheritance is the tendency of genes on one chromosome to be inherited together through meiosis.'], ['Phân li độc lập tạo nhiều biến dị tổ hợp và làm sinh giới đa dạng; di truyền liên kết hạn chế biến dị tổ hợp, giữ nhóm tính trạng bền vững.', 'Independent assortment creates many recombinants and diversity; linked inheritance limits recombinants and keeps trait groups stable.'], ['Ứng dụng: chọn giống bằng nhóm tính trạng tốt đi cùng nhau.', 'Use: breeding with groups of good traits that go together.']]),
        KEY('Em có thể', 'You can', [['Nhận biết các tính trạng di truyền liên kết ở sinh vật.', 'Recognise linked traits in organisms.'], ['Giải thích cơ sở của việc ứng dụng di truyền liên kết gene trong chọn giống.', 'Explain the basis for using gene linkage in breeding.']]),
        SUM([['Gene trên cùng một NST di truyền cùng nhau (liên kết).', 'Genes on the same chromosome are inherited together (linked).'], ['Lai phân tích BV/bv × bv/bv cho 1 : 1; BbVv × bbvv (độc lập) cho 1 : 1 : 1 : 1.', 'Test cross BV/bv × bv/bv gives 1 : 1; BbVv × bbvv (independent) gives 1 : 1 : 1 : 1.']]),
        VOC(['linked-inheritance', 'linked-genes', 'linkage-group', 'independent-assortment', 'test-cross', 'morgan', 'fruit-fly', 'grey-body', 'black-body', 'long-wings', 'vestigial-wings', 'gene-map', 'crossing-over', 'recombinant']),
        QUIZ([
          mc('b45q1', 'Ruồi đực F₁ BV/bv lai phân tích với ruồi cái bv/bv (liên kết hoàn toàn). Số loại giao tử của ruồi đực F₁ là bao nhiêu?', 'A male F₁ BV/bv is test-crossed with a bv/bv female (complete linkage). How many gamete types does the male F₁ make?', String(E.nGametes(E.gametesLinked('BV/bv', 0))), ['3', '4', '1'], 'Hai gene cùng một NST nên chỉ có BV và bv.', 'The genes lie on one chromosome, so only BV and bv.', 2),
          mc('b45q2', 'Lai phân tích BbVv × bbvv, hai gene phân li độc lập. Tỉ lệ kiểu hình ở đời con?', 'Test cross BbVv × bbvv with independent genes. Phenotype ratio?', E.ratioOf(E.testcrossIndep('BbVv').pheno).map((x) => x.n).join(' : '), ['1 : 1', '3 : 1', '9 : 3 : 3 : 1'], 'Bốn loại giao tử mỗi loại ¼ nên 1 : 1 : 1 : 1.', 'Four gamete types at ¼ each give 1 : 1 : 1 : 1.', 3),
          mt('b45q3', 'Di truyền liên kết khác phân li độc lập ở chỗ nào?', 'How does linked inheritance differ from independent assortment?', 'Các gene nằm trên cùng một cặp NST', 'The genes lie on the same chromosome pair', [['Các gene nằm trên các cặp NST khác nhau', 'The genes lie on different chromosome pairs'], ['Không có giảm phân', 'There is no meiosis'], ['Tạo nhiều biến dị tổ hợp', 'It creates many recombinants']], 'Liên kết: cùng một cặp NST; độc lập: các cặp khác nhau.', 'Linked: one chromosome pair; independent: different pairs.', 4),
          mt('b45q4', 'Kết quả F₁ đều thân xám, cánh dài cho biết điều gì?', 'What does the all grey, long-winged F₁ show?', 'Thân xám và cánh dài là tính trạng trội', 'Grey body and long wings are dominant', [['Thân xám và cánh dài là tính trạng lặn', 'Grey body and long wings are recessive'], ['Hai tính trạng không di truyền', 'The traits are not inherited'], ['Bố mẹ không thuần chủng', 'The parents are not pure-breeding']], 'F₁ chỉ biểu hiện tính trạng trội.', 'F₁ shows only the dominant traits.', 5),
          mt('b45q5', 'Di truyền liên kết có ý nghĩa gì trong chọn giống?', 'What is the use of linkage in breeding?', 'Giữ nhóm tính trạng tốt luôn đi cùng nhau', 'Keeps a group of good traits together', [['Tạo càng nhiều biến dị tổ hợp càng tốt', 'Creates as many recombinants as possible'], ['Làm mất gene có lợi', 'Removes useful genes'], ['Làm đổi số NST', 'Changes the chromosome number']], 'Liên kết bảo đảm sự di truyền bền vững của nhóm tính trạng.', 'Linkage keeps a trait group stable.', 6),
          mt('b45q6', 'Phép lai nào cho thấy hai gene liên kết?', 'Which result shows two genes are linked?', 'Lai phân tích cho 2 kiểu hình, tỉ lệ 1 : 1', 'A test cross gives 2 phenotypes in 1 : 1', [['Lai phân tích cho 4 kiểu hình 1 : 1 : 1 : 1', 'A test cross gives 4 phenotypes 1 : 1 : 1 : 1'], ['Con đều giống mẹ', 'All offspring resemble the mother'], ['Không có đời con', 'No offspring']], 'Chỉ hai tổ hợp xuất hiện nên các gene đi cùng nhau.', 'Only two combinations appear, so the genes travel together.', 7),
          mt('b45q7', 'Biến dị tổ hợp ở di truyền liên kết so với phân li độc lập:', 'Recombinants in linkage compared with independent assortment:', 'Hạn chế hơn', 'More limited', [['Xuất hiện nhiều hơn', 'More frequent'], ['Giống hệt', 'Identical'], ['Không xác định được', 'Cannot be decided']], 'Gene đi cùng nhau nên ít tổ hợp mới.', 'Genes go together so there are fewer new combinations.', 8),
          mc('b45q8', 'Ruồi cái bv/bv chỉ tạo bao nhiêu loại giao tử?', 'How many gamete types does a bv/bv female make?', String(E.nGametes(E.gametesLinked('bv/bv', 0))), ['2', '3', '4'], 'Đồng hợp lặn tạo một loại giao tử bv.', 'The homozygous recessive makes one type, bv.', 9),
          mt('b45q9', 'Quy luật di truyền liên kết do ai phát hiện đầu tiên trên ruồi giấm?', 'Who first found linked inheritance in fruit flies?', 'Thomas Hunt Morgan', 'Thomas Hunt Morgan', [['Gregor Mendel', 'Gregor Mendel'], ['Watson và Crick', 'Watson and Crick'], ['Charles Darwin', 'Charles Darwin']], 'Morgan, năm 1910.', 'Morgan, in 1910.', 10),
          mt('b45q10', 'Bản đồ gene cho biết điều gì?', 'What does a gene map show?', 'Vị trí các gene trên NST', 'Where genes lie on a chromosome', [['Số NST của loài', 'The chromosome number'], ['Tuổi của sinh vật', 'The age of the organism'], ['Tên bệnh di truyền', 'Names of diseases']], 'Bản đồ gene xác định vị trí gene trên NST.', 'A gene map locates genes on chromosomes.', 11)
        ])
      ] }
    ]
  };
  D.lessons['khtn9-bai46'] = {
    gradeId: 9, number: '46', book: 'Khoa học tự nhiên 9', title: { vi: 'Đột biến nhiễm sắc thể', en: 'Chromosomal mutations' }, topic: TOPIC12,
    spreadLabels: ['Khái niệm, đột biến cấu trúc', 'Ý nghĩa, tác hại', 'Đột biến số lượng', 'Có lợi hay có hại, tổng kết'],
    pages: [
      { number: 197, blocks: [
        { t: 'banner' },
        GOALS([['Nêu được khái niệm đột biến nhiễm sắc thể và lấy được ví dụ minh hoạ.', 'State what a chromosomal mutation is and give examples.'], ['Trình bày được ý nghĩa và tác hại của đột biến nhiễm sắc thể.', 'Explain the significance and harm of chromosomal mutations.']]),
        P('Có những quả dưa hấu to, không hạt và có hàm lượng đường cao hơn dưa hấu tự nhiên. Đột biến nhiễm sắc thể là gì và nó có thể tác động thế nào đến con người?', 'Some watermelons are large, seedless and sweeter than natural ones. What is a chromosomal mutation and how can it affect people?'),
        H2('I', 'Khái niệm đột biến nhiễm sắc thể', 'The concept of chromosomal mutation'),
        P('Bộ NST đặc trưng của loài thường được truyền nguyên vẹn qua các thế hệ nhờ nhân đôi, nguyên phân, giảm phân và thụ tinh. Khi các nhân tố của môi trường trong và ngoài cơ thể tác động vào những quá trình này, cấu trúc hoặc số lượng của một hay nhiều NST có thể bị biến đổi. Đó là {chromosomal mutation|g16-chromosomal-mutation}.', 'The chromosome set of a species is normally passed on intact through replication, mitosis, meiosis and fertilisation. When factors inside or outside the body act on these processes, the structure or number of one or more chromosomes may change. This is a chromosomal mutation.'),
        H2('II', 'Đột biến cấu trúc nhiễm sắc thể', 'Structural chromosomal mutations'),
        H3('1. Khái niệm', '1. The concept'),
        ACT('', 'Hoạt động: quan sát Hình 46.1 và hoàn thành Bảng 46.1', 'Activity: study Figure 46.1 and complete Table 46.1', 'Chữ cái trên NST minh hoạ các đoạn DNA; dấu chấm tròn là tâm động. So sánh từng NST đột biến với NST trước đột biến và nêu sự thay đổi.', 'Letters on a chromosome stand for DNA segments; the round dot is the centromere. Compare each mutant chromosome with the one before mutation and describe the change.'),
        FIGB('ch46a', '46.1', 'Một số dạng đột biến cấu trúc NST (tự vẽ lại; chữ cái là các đoạn DNA)', 'Some structural mutations (redrawn; letters are DNA segments)'),
        { t: 'mohinh', sgk: 'khtn9-bai46', trang: 198, href: 'mo-phong/bai-46/', vi: 'Mô hình 3D: Nhiễm sắc thể bị đứt', en: '3D model: When a Chromosome Breaks', note: 'Bản nháp · chỉ tải khi em bấm mở' }
      ] },
      { number: 198, blocks: [
        TBL([['NST đột biến', 'Sự thay đổi so với NST trước đột biến', 'Tên dạng đột biến'], ['(1) ABDE·FGH', '?', '?'], ['(2) ABCBCDE·FGH', '?', '?'], ['(3) AEDCB·FGH', '?', '?'], ['(4)(5) MNOCDE·FGH và ABPQ·R', '?', '?']]),
        P('Bảng 46.1. Sự thay đổi cấu trúc NST sau đột biến (dùng trình soạn thảo NST bên dưới để kiểm tra đáp án).', 'Table 46.1. Changes in chromosome structure after mutation (check your answers with the chromosome editor below).'),
        SIM('w46-edit'),
        P('Đột biến cấu trúc NST gồm các dạng: {deletion|g16-deletion}, {duplication|g16-duplication}, {inversion|g16-inversion} và {translocation|g16-translocation}. Ví dụ: ruồi giấm mắt dẹt mang đột biến lặp đoạn trên NST giới tính X.', 'Structural mutations include deletion, duplication, inversion and translocation. Example: flat-eyed fruit flies carry a duplication on the sex chromosome X.'),
        H3('2. Ý nghĩa và tác hại', '2. Significance and harm'),
        P('Đột biến cấu trúc làm các gene trong hệ gene sắp xếp lại, có thể tạo kiểu hình mới và cung cấp nguyên liệu cho tiến hoá và chọn giống. Lặp gene có thể làm tăng số bản sao của một gene có lợi. Con người có thể dùng mất đoạn để loại bỏ gene có hại khỏi hệ gene.', 'Structural mutations rearrange genes in the genome; they may give new phenotypes and supply raw material for evolution and breeding. A duplication can raise the copy number of a useful gene. People can use deletions to remove harmful genes from the genome.'),
        P('Ngược lại, đột biến cấu trúc có thể làm hỏng hoặc mất gene. Vì thường liên quan đến nhiều gene, chúng dễ làm mất cân bằng hệ gene, giảm sức sống, giảm khả năng sinh sản hoặc gây chết. Ví dụ ở người: chuyển đoạn giữa NST số 9 và số 22 liên quan đến một dạng ung thư bạch cầu; mất một đoạn trên cánh ngắn NST số 5 gây hội chứng cri-du-chat (hội chứng mèo kêu), trẻ có tiếng khóc giống tiếng mèo kêu và thường tử vong trong năm đầu sau sinh.', 'On the other hand, structural mutations can damage or delete genes. Because they usually involve many genes, they tend to unbalance the genome and reduce survival or fertility, or cause death. Human examples: a translocation between chromosomes 9 and 22 is linked to a form of leukaemia; a deletion on the short arm of chromosome 5 causes cri-du-chat syndrome, where the cry sounds like a cat and infants usually die within the first year.'),
        ASK([['1. Dạng đột biến cấu trúc NST nào có thể được ứng dụng trong chọn giống để đem lại lợi ích cho con người?', '1. Which structural mutation can be used in breeding to benefit people?'], ['2. Dạng đột biến cấu trúc NST nào gây hại cho sinh vật? Giải thích.', '2. Which structural mutation harms organisms? Explain.']]),
        TIP([['Các hội chứng ở người chỉ nhắc để hiểu cơ chế đột biến: người mắc hội chứng cần được tôn trọng và hỗ trợ như mọi người khác.', 'Human syndromes are mentioned only to explain mutation mechanisms: people with a syndrome deserve respect and support like anyone else.']]),
        SIM('w46-examples')
      ] },
      { number: 199, blocks: [
        H2('III', 'Đột biến số lượng nhiễm sắc thể', 'Numerical chromosomal mutations'),
        H3('1. Khái niệm', '1. The concept'),
        ACT('', 'Hoạt động: quan sát Hình 46.2', 'Activity: study Figure 46.2', 'Nhận xét sự thay đổi số lượng NST trong mỗi tế bào đột biến a, b, c, d so với tế bào lưỡng bội 2n, rồi nêu khái niệm đột biến số lượng NST.', 'Describe how the chromosome number changes in each mutant cell a, b, c, d compared with the diploid 2n cell, then state what a numerical mutation is.'),
        FIGB('ch46b', '46.2', 'Tế bào bình thường và các tế bào đột biến số lượng (mô hình 2n = 6, tự vẽ; cần đối chiếu số NST với sách)', 'A normal cell and numerical-mutant cells (a 2n = 6 model, own drawing; check chromosome counts against the book)'),
        P('Số lượng NST trong tế bào có thể thay đổi ở một, một số hoặc tất cả các cặp tương đồng. Có hai dạng: {aneuploidy|g16-aneuploidy} là tăng hoặc giảm số NST ở một hoặc một số cặp (ví dụ người mắc hội chứng Edward có 3 NST số 18, 2n + 1 = 47); {polyploidy|g16-polyploidy} là tăng đều số NST ở tất cả các cặp, bộ NST lớn hơn 2n (ví dụ củ cải đường lưỡng bội 2n = 18, tam bội 3n = 27).', 'The chromosome number may change in one, some or all homologous pairs. There are two forms: aneuploidy, where one or a few pairs gain or lose chromosomes (for example people with Edwards syndrome have three chromosomes 18, 2n + 1 = 47), and polyploidy, where every pair increases so the set is larger than 2n (for example diploid sugar beet 2n = 18, triploid 3n = 27).'),
        ASK([['Cho biết tế bào nào ở Hình 46.2 mang đột biến lệch bội, tế bào nào mang đột biến đa bội.', 'Which cells in Figure 46.2 carry aneuploidy and which carry polyploidy?']]),
        SIM('w46-count'),
        H3('2. Ý nghĩa và tác hại', '2. Significance and harm'),
        P('Đột biến đa bội thường gặp ở thực vật, ít gặp ở động vật. Tế bào đa bội có hàm lượng DNA tăng theo bội số của n, quá trình tổng hợp chất hữu cơ diễn ra mạnh nên cơ quan sinh dưỡng lớn, sinh trưởng nhanh, chống chịu tốt. Vì vậy nhiều loài đa bội sống ở vùng khí hậu khắc nghiệt. Đột biến số lượng NST cung cấp nguyên liệu cho tiến hoá, đa bội góp phần hình thành loài mới ở thực vật, còn lệch bội được dùng trong nghiên cứu di truyền.', 'Polyploidy is common in plants and rare in animals. A polyploid cell has DNA in proportion to its multiple of n and builds organic matter vigorously, so its vegetative organs are large, it grows fast and withstands harsh conditions. Many polyploid species therefore live in harsh climates. Numerical mutations supply raw material for evolution; polyploidy helps form new plant species, and aneuploidy is used in genetic research.'),
        SIM('w46-meiosis')
      ] },
      { number: 200, blocks: [
        P('Nhiều giống đa bội cho năng suất cao đang được trồng ở nhiều nước, như lúa mì lục bội (6n), nho tam bội (3n), bông tứ bội (4n). Tôm sú 3n sinh trưởng nhanh, kích thước lớn, năng suất cao hơn tôm sú 2n.', 'Many high-yielding polyploid crops are grown around the world, such as hexaploid wheat (6n), triploid grapes (3n) and tetraploid cotton (4n). Triploid tiger prawns grow faster, are larger and yield more than diploid ones.'),
        P('Đột biến lệch bội thường gây hại vì làm mất cân bằng hệ gene, làm giảm sức sống, có thể mất khả năng sinh sản hoặc gây chết. Ví dụ ở người, ba NST ở cặp số 21 gây hội chứng Down, kèm nhiều bất thường và vô sinh. Cần nhớ: người mắc hội chứng vẫn là một thành viên bình đẳng của cộng đồng.', 'Aneuploidy is usually harmful because it unbalances the genome, lowering survival and sometimes fertility, or causing death. In humans, three chromosomes 21 cause Down syndrome, with various differences and infertility. Remember that people with a syndrome remain equal members of the community.'),
        ASK([['1. Trong các đột biến ở Hình 46.3, đột biến nào có lợi, đột biến nào có hại đối với con người?', '1. Among the mutations in Figure 46.3, which are beneficial and which harmful to people?'], ['2. Nêu thêm ví dụ về ý nghĩa và tác hại của đột biến số lượng NST.', '2. Give more examples of the significance and harm of numerical mutations.']]),
        FIGB('ch46c', '46.3', 'Một số dạng đột biến NST (biểu tượng tự vẽ)', 'Some chromosomal mutations (own symbols)'),
        SIM('w46-poly'),
        SIM('w46-sort'),
        KEY('Em đã học', 'You have learned', [['Đột biến NST là biến đổi về cấu trúc và số lượng NST.', 'Chromosomal mutations change the structure and number of chromosomes.'], ['Đột biến cấu trúc gồm mất đoạn, lặp đoạn, đảo đoạn, chuyển đoạn.', 'Structural mutations include deletion, duplication, inversion and translocation.'], ['Đột biến số lượng gồm lệch bội và đa bội, phổ biến ở thực vật.', 'Numerical mutations include aneuploidy and polyploidy, common in plants.'], ['Đột biến NST có thể có lợi, có hại hoặc trung tính; cung cấp nguyên liệu cho tạo giống và tiến hoá.', 'Chromosomal mutations may be beneficial, harmful or neutral, and supply raw material for breeding and evolution.']]),
        KEY('Em có thể', 'You can', [['Giải thích vì sao khi trồng cây thu hoạch thân, lá (như dâu tằm), người ta thường trồng giống đa bội hơn giống lưỡng bội.', 'Explain why plants grown for stems and leaves (such as mulberry) are usually polyploid rather than diploid varieties.']]),
        SUM([['Cấu trúc: mất, lặp, đảo, chuyển đoạn. Số lượng: lệch bội (2n ± 1…), đa bội (3n, 4n…).', 'Structure: deletion, duplication, inversion, translocation. Number: aneuploidy (2n ± 1…), polyploidy (3n, 4n…).']]),
        VOC(['chromosomal-mutation', 'structural-mutation', 'deletion', 'duplication', 'inversion', 'translocation', 'numerical-mutation', 'aneuploidy', 'polyploidy', 'triploid', 'tetraploid', 'hexaploid', 'trisomy', 'monosomy', 'nondisjunction', 'seedless', 'segment', 'down-syndrome', 'edward-syndrome', 'turner-syndrome', 'klinefelter-syndrome', 'cri-du-chat']),
        QUIZ((function () { const F = E.FIG461; return [
          mt('b46q1', 'NST ABCDE·FGH thành ABDE·FGH là đột biến gì?', 'ABCDE·FGH becomes ABDE·FGH. Which mutation is this?', 'Mất đoạn', 'Deletion', [['Lặp đoạn', 'Duplication'], ['Đảo đoạn', 'Inversion'], ['Chuyển đoạn', 'Translocation']], 'Đoạn C biến mất.', 'Segment C is lost.', 2),
          mt('b46q2', 'NST ABCDE·FGH thành ABCBCDE·FGH là đột biến gì?', 'ABCDE·FGH becomes ABCBCDE·FGH. Which mutation?', 'Lặp đoạn', 'Duplication', [['Mất đoạn', 'Deletion'], ['Đảo đoạn', 'Inversion'], ['Chuyển đoạn', 'Translocation']], 'Đoạn BC xuất hiện hai lần.', 'Segment BC appears twice.', 3),
          mt('b46q3', 'NST ABCDE·FGH thành AEDCB·FGH là đột biến gì?', 'ABCDE·FGH becomes AEDCB·FGH. Which mutation?', 'Đảo đoạn', 'Inversion', [['Mất đoạn', 'Deletion'], ['Lặp đoạn', 'Duplication'], ['Chuyển đoạn', 'Translocation']], 'Đoạn BCDE bị đảo thành EDCB.', 'BCDE is reversed to EDCB.', 4),
          mt('b46q4', 'Hai NST trao đổi đoạn cho nhau thuộc dạng nào?', 'Two chromosomes exchange segments. Which type?', 'Chuyển đoạn', 'Translocation', [['Mất đoạn', 'Deletion'], ['Lặp đoạn', 'Duplication'], ['Lệch bội', 'Aneuploidy']], 'Đoạn chuyển giữa hai NST là chuyển đoạn.', 'Segments moving between chromosomes is translocation.', 5),
          mc('b46q5', 'Củ cải đường 2n = 18. Thể tam bội 3n có bao nhiêu NST?', 'Sugar beet has 2n = 18. How many chromosomes in the triploid 3n?', String(E.polyploidTotal(18, 3)), ['36', '19', '54'], '(18 : 2) × 3 = 27.', '(18 ÷ 2) × 3 = 27.', 6),
          mc('b46q6', 'Người có 3 NST số 18 (hội chứng Edward) có tổng số NST là bao nhiêu?', 'A person with three chromosomes 18 (Edwards syndrome) has how many chromosomes in all?', String(E.humanKaryo({ c18: 3 }).total), ['46', '48', '45'], '46 + 1 = 47.', '46 + 1 = 47.', 7),
          mt('b46q7', 'Tế bào có 3 NST ở một cặp, các cặp khác bình thường, là:', 'A cell with three chromosomes in one pair and normal elsewhere is:', 'Lệch bội (2n + 1)', 'Aneuploid (2n + 1)', [['Đa bội (3n)', 'Polyploid (3n)'], ['Bình thường', 'Normal'], ['Đột biến cấu trúc', 'A structural mutation']], 'Chỉ một cặp thay đổi nên là lệch bội.', 'Only one pair changed, so it is aneuploidy.', 8),
          mt('b46q8', 'Tế bào có 3 NST ở mọi cặp là:', 'A cell with three chromosomes in every pair is:', 'Đa bội (3n)', 'Polyploid (3n)', [['Lệch bội (2n + 1)', 'Aneuploid (2n + 1)'], ['Bình thường', 'Normal'], ['Thể một', 'Monosomic']], 'Tăng đều ở tất cả các cặp là đa bội.', 'An even increase in all pairs is polyploidy.', 9),
          mt('b46q9', 'Vì sao cây tam bội như chuối, cà chua 3n thường không hạt?', 'Why are triploid plants such as bananas and 3n tomatoes usually seedless?', 'Giảm phân rối loạn nên không tạo được giao tử bình thường', 'Meiosis is disturbed so normal gametes are not made', [['Vì có quá ít NST', 'They have too few chromosomes'], ['Vì không có DNA', 'They have no DNA'], ['Vì không quang hợp', 'They cannot photosynthesise']], 'Ba NST mỗi loại khó chia đều khi giảm phân (mở rộng).', 'Three of each chromosome cannot divide evenly in meiosis (extension).', 10),
          mt('b46q10', 'Đột biến nào ở Hình 46.3 có lợi cho con người?', 'Which mutations in Figure 46.3 are beneficial to people?', 'Cà chua 3n và chuối tam bội', '3n tomato and triploid banana', [['Mất đoạn NST số 5', 'Deletion on chromosome 5'], ['Bộ NST 44A + XXY', 'The set 44A + XXY'], ['Cả bốn', 'All four']], 'a và c có lợi; b và d có hại.', 'a and c are beneficial; b and d are harmful.', 11),
          mt('b46q11', 'Vì sao thường trồng dâu tằm đa bội để lấy lá?', 'Why are polyploid mulberries grown for leaves?', 'Cơ quan sinh dưỡng lớn, sinh trưởng nhanh', 'Large vegetative organs, fast growth', [['Có nhiều hạt hơn', 'They bear more seeds'], ['Ít DNA hơn', 'They have less DNA'], ['Không cần nước', 'They need no water']], 'Đa bội làm lá, thân lớn, chống chịu tốt.', 'Polyploidy enlarges leaves and stems and improves resilience.', 12),
          mt('b46q12', 'Đột biến NST có thể:', 'A chromosomal mutation can be:', 'Có lợi, có hại hoặc trung tính', 'Beneficial, harmful or neutral', [['Luôn có lợi', 'Always beneficial'], ['Luôn có hại', 'Always harmful'], ['Không bao giờ di truyền', 'Never inherited']], 'Tuỳ trường hợp cụ thể.', 'It depends on the case.', 13)
        ]; })())
      ] }
    ]
  };
  D.lessons['khtn9-bai47'] = {
    gradeId: 9, number: '47', book: 'Khoa học tự nhiên 9', title: { vi: 'Di truyền học với con người', en: 'Genetics and humans' }, topic: TOPIC13,
    spreadLabels: ['Tính trạng, bệnh và tật di truyền', 'Hội chứng, bệnh di truyền', 'Tác nhân gây bệnh di truyền', 'Di truyền học với hôn nhân', 'Tìm hiểu địa phương, tổng kết', 'Em có biết'],
    pages: [
      { number: 201, blocks: [
        { t: 'banner' },
        GOALS([['Nêu được một số ví dụ về tính trạng ở người, khái niệm bệnh và tật di truyền ở người.', 'Give examples of human traits and state what genetic diseases and abnormalities are.'], ['Kể tên một số hội chứng và bệnh di truyền ở người (Down, Turner, câm điếc bẩm sinh, bạch tạng) và một số tật di truyền.', 'Name some human syndromes and diseases (Down, Turner, congenital deafness, albinism) and some genetic abnormalities.'], ['Nêu một số tác nhân gây bệnh di truyền (chất phóng xạ, hoá chất công nghiệp, thuốc trừ sâu, thuốc diệt cỏ).', 'Name some agents causing genetic disease (radiation, industrial chemicals, pesticides, herbicides).'], ['Nêu vai trò của di truyền học với hôn nhân, ý nghĩa của việc cấm kết hôn gần huyết thống; trình bày quan điểm về lựa chọn giới tính trong sinh sản.', 'State the role of genetics in marriage, why close-relative marriage is prohibited, and give a view on sex selection.'], ['Tìm hiểu một số bệnh di truyền và độ tuổi kết hôn ở địa phương.', 'Look into genetic diseases and the marriage age in your locality.']]),
        P('Vì sao Luật Hôn nhân và Gia đình ở nước ta cấm kết hôn giữa những người có họ trong phạm vi ba đời?', 'Why does Vietnam’s Law on Marriage and Family prohibit marriage between people who are relatives within three generations?'),
        TIP([['Bài này nói về di truyền người bằng giọng khoa học và tôn trọng. Mọi mô hình trong bài chỉ để học tập, không thay thế tư vấn y tế hay tư vấn di truyền.', 'This lesson treats human genetics in a scientific and respectful tone. All models are for learning only and do not replace medical or genetic counselling.']]),
        H2('I', 'Tính trạng ở người', 'Human traits'),
        ACT('', 'Hoạt động: quan sát Hình 47.1', 'Activity: study Figure 47.1', 'Xác định các tính trạng được nêu và kiểu hình của em ở từng tính trạng; nêu thêm một số ví dụ về tính trạng ở người.', 'Identify the traits shown and your own phenotype for each; give more examples of human traits.'),
        FIGB('ch47a', '47.1', 'Một số tính trạng ở người (hai nhân vật trung tính, tự vẽ)', 'Some human traits (two neutral characters, own drawing)', false),
        SIM('w47-trait')
      ] },
      { number: 202, blocks: [
        H2('II', 'Bệnh và tật di truyền ở người', 'Genetic diseases and abnormalities in humans'),
        H3('1. Khái niệm', '1. The concept'),
        P('Đột biến NST và đột biến ở một số gene gây nên các bệnh và tật di truyền. Những thay đổi bất thường về hình thái trên cơ thể do đột biến gọi là {genetic abnormalities|g16-genetic-disorder}; những rối loạn chức năng của các cơ quan do đột biến gọi là {genetic diseases|g16-genetic-disease}. Một số bệnh di truyền biểu hiện phức tạp với nhiều triệu chứng được gọi là {syndromes|g16-syndrome}.', 'Chromosomal mutations and mutations in some genes cause genetic diseases and abnormalities. Unusual changes in body form caused by mutation are genetic abnormalities; disorders of organ function caused by mutation are genetic diseases. Some genetic diseases show many symptoms and are called syndromes.'),
        H3('2. Một số hội chứng di truyền', '2. Some genetic syndromes'),
        P('Hội chứng {Down|g16-down-syndrome}: người mắc có chậm phát triển trí tuệ, cổ ngắn, lưỡi dày…; nguyên nhân thường gặp (trên 90% trường hợp) là thừa một NST số 21, ngoài ra còn do chuyển đoạn NST số 21 hoặc đột biến nhiều gene. Hội chứng {Turner|g16-turner-syndrome}: bề ngoài là nữ, chậm lớn, cổ và ngực to ngang, tuyến vú không phát triển; nguyên nhân là thiếu một NST giới tính X (44A + X), một số trường hợp do mất đoạn trên NST X. Hội chứng {Klinefelter|g16-klinefelter-syndrome} có bộ NST 44A + XXY (Hình 46.3d).', 'Down syndrome: affected people have delayed intellectual development, a short neck, a thick tongue and so on; the usual cause (over 90% of cases) is an extra chromosome 21, with others due to a translocation of chromosome 21 or mutations in many genes. Turner syndrome: outwardly female, slow growth, a broad neck and chest, undeveloped breasts; the cause is a missing sex chromosome X (44A + X), and in some cases a deletion on X. Klinefelter syndrome has the chromosome set 44A + XXY (Figure 46.3d).'),
        SIM('w47-karyo'),
        SIM('w47-class')
      ] },
      { number: 203, blocks: [
        H3('3. Một số bệnh di truyền', '3. Some genetic diseases'),
        P('{Congenital deafness|g16-congenital-deafness}: trẻ không nghe và nói được từ khi sinh; trên 75% trường hợp do đột biến gene lặn trên NST thường hoặc NST X, có nhiều gene gây bệnh và phần lớn nằm trên NST thường. {Albinism|g16-albinism}: người bệnh có da, mắt, tóc… màu nhạt; do đột biến gene tổng hợp {melanin|g16-melanin}, sắc tố giúp bảo vệ cơ thể khỏi tia cực tím; là đột biến gene lặn trên NST thường (Hình 47.3).', 'Congenital deafness: a child cannot hear or speak from birth; over 75% of cases are due to recessive gene mutations on autosomes or the X chromosome, with many causal genes, most on autosomes. Albinism: skin, eyes and hair are pale; caused by a mutation in a gene that makes melanin, the pigment that protects the body from UV rays; it is a recessive autosomal gene mutation (Figure 47.3).'),
        FIGB('ch47b', '47.3', 'Sơ đồ gene tổng hợp melanin và bạch tạng (tự vẽ; không dùng hình người bệnh)', 'Melanin gene and albinism (own diagram; no images of patients)', false),
        { t: 'mohinh', sgk: 'khtn9-bai47', trang: 202, href: 'mo-phong/bai-47/#bai-47', vi: 'Mô hình 3D: Bộ nhiễm sắc thể kể chuyện', en: '3D model: What Chromosomes Tell Us', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        SIM('w47-albino'),
        SIM('w47-deaf'),
        H3('4. Một số tật di truyền', '4. Some genetic abnormalities'),
        P('Tật hở khe môi, hàm (Hình 47.4a) ảnh hưởng khả năng ăn uống, phát âm và răng miệng; phần lớn do đột biến gene. Tật dính hoặc thừa ngón tay, ngón chân (Hình 47.4b): đã biết khoảng 20 gene liên quan. Nhiều tật có thể được khắc phục và tạo hình thẩm mĩ nhờ phẫu thuật.', 'Cleft lip and palate (Figure 47.4a) affects eating, speech and teeth; most cases are due to gene mutations. Joined or extra fingers and toes (Figure 47.4b): about 20 genes are known to be involved. Many abnormalities can be corrected and reshaped by surgery.'),
        ASK([['1. Đặc điểm nào giúp phân biệt bệnh di truyền và tật di truyền?', '1. What helps tell a genetic disease from a genetic abnormality?'], ['2. Nêu thêm ví dụ về hội chứng, bệnh và tật di truyền ở người.', '2. Give more examples of human syndromes, diseases and abnormalities.']]),
        H2('III', 'Một số tác nhân gây bệnh di truyền', 'Some agents that cause genetic disease'),
        P('Bệnh và tật di truyền do đột biến NST hoặc đột biến gene gây ra. Ở tần số thấp, đột biến xảy ra tự nhiên (như sai hỏng tự phát khi tái bản DNA hay nhân đôi NST). Tuy nhiên khi môi trường ô nhiễm bởi các tác nhân vật lí, hoá học thì tần số đột biến tăng, như chất phóng xạ (Hình 47.5a), tia UV, nhiều hoá chất công nghiệp (nhuộm, giấy, nhựa) và thuốc trừ sâu, thuốc diệt cỏ hoá học (Hình 47.5b).', 'Genetic diseases and abnormalities result from chromosomal or gene mutations. At a low frequency mutations occur naturally (for instance spontaneous errors in DNA replication or chromosome duplication). When the environment is polluted by physical or chemical agents, however, the mutation rate rises: radioactive materials (Figure 47.5a), UV rays, many industrial chemicals (dyes, paper, plastics) and chemical pesticides and herbicides (Figure 47.5b).'),
        FIGB('ch47c', '47.5', 'Một số tác nhân có thể làm tăng tần số đột biến (biểu tượng tự vẽ)', 'Some agents that can raise the mutation rate (own symbols)', false),
        { t: 'mohinh', sgk: 'khtn9-bai47', trang: 203, href: 'mo-phong/bai-47/?muc=4&trang=203#bai-47', vi: 'Mô hình 3D: Giữ cho gene an toàn', en: '3D model: Keep Genes Safe', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        SIM('w47-mutagen')
      ] },
      { number: 204, blocks: [
        ASK([['Cần làm gì để hạn chế tác nhân gây bệnh di truyền?', 'What can be done to limit agents that cause genetic disease?']]),
        H2('IV', 'Vai trò của di truyền học với hôn nhân', 'The role of genetics in marriage'),
        H3('1. Di truyền học với hôn nhân và kế hoạch hoá gia đình', '1. Genetics, marriage and family planning'),
        P('Di truyền học là cơ sở giải thích một số tiêu chí trong hôn nhân và kế hoạch hoá gia đình: độ tuổi kết hôn nam từ đủ 20 tuổi trở lên, nữ từ đủ 18 tuổi trở lên; hôn nhân một vợ một chồng; cấm kết hôn giữa những người có họ trong phạm vi ba đời; không lựa chọn giới tính thai nhi; không nên sinh con quá sớm hoặc quá muộn, người mẹ không nên sinh con sau 35 tuổi.', 'Genetics explains some criteria in marriage and family planning: marriage age of at least 20 for men and 18 for women; one husband and one wife; no marriage between relatives within three generations; no selection of a foetus’s sex; avoid having children too early or too late, with mothers not advised to give birth after 35.'),
        ASK([['Vận dụng kiến thức di truyền học, giải thích cơ sở của tiêu chí hôn nhân một vợ một chồng và không nên sinh con quá sớm hoặc quá muộn.', 'Using genetics, explain the basis for one husband and one wife and for not having children too early or too late.']]),
        SIM('w47-plan'),
        H3('2. Ý nghĩa của việc cấm kết hôn gần huyết thống', '2. Why close-relative marriage is prohibited'),
        P('Di truyền học cho biết kết hôn gần làm các đột biến lặn có hại biểu hiện ở cá thể đồng hợp với tần số tăng đáng kể so với tự nhiên. Tần số bệnh và tật di truyền ở các quần thể tự nhiên vào khoảng 3–4% số trẻ sơ sinh, còn ở các cặp hôn nhân có họ hàng thân thuộc khoảng 20–30% số con cháu bị chết non hoặc mang bệnh và tật di truyền bẩm sinh.', 'Genetics shows that close-relative marriage raises, considerably above the natural level, the frequency at which harmful recessive mutations appear in homozygous individuals. Genetic diseases and abnormalities affect about 3–4% of newborns in natural populations, whereas among closely related couples about 20–30% of offspring die young or carry congenital genetic diseases and abnormalities.'),
        TIP([['Các tỉ lệ này là số liệu của quần thể theo sách, không dùng để đánh giá nguy cơ của một gia đình cụ thể.', 'These rates are population figures from the book and cannot be used to judge the risk of any particular family.']]),
        H3('3. Vấn đề lựa chọn giới tính trong sinh sản', '3. Sex selection in reproduction'),
        P('Tư tưởng “trọng nam khinh nữ” tồn tại lâu ở nhiều nơi trên thế giới, dẫn đến các vấn đề xã hội và y tế như tăng tỉ lệ phá thai, mất cân bằng và kì thị giới tính, giảm sức khoẻ ở phụ nữ. Luật Hôn nhân và Gia đình nước ta nghiêm cấm lựa chọn giới tính thai nhi dưới mọi hình thức.', 'The idea of valuing sons over daughters has lasted long in many places and leads to social and health problems such as more abortions, sex imbalance and discrimination, and poorer health for women. Vietnam’s Law on Marriage and Family strictly forbids selecting the sex of a foetus in any form.'),
        ASK([['1. Lựa chọn giới tính trong sinh sản dẫn đến nguy cơ gì?', '1. What risks does sex selection lead to?'], ['2. Thái độ và hành động của em thế nào trước hiện tượng lựa chọn giới tính thai nhi và trọng nam khinh nữ?', '2. What is your attitude and action towards sex selection and the preference for sons?']]),
        SIM('w47-sex')
      ] },
      { number: 205, blocks: [
        ACT('', 'Tìm hiểu một số bệnh di truyền và độ tuổi kết hôn ở địa phương', 'Look into genetic diseases and marriage age in your locality', 'Điều tra hoặc tìm thông tin trên internet và các tài liệu khác để (1) tìm hiểu các bệnh di truyền phổ biến ở địa phương: tên bệnh, số người/tỉ lệ mắc, nguyên nhân, giải pháp phòng bệnh hiện hành; (2) tìm hiểu độ tuổi kết hôn ở địa phương. Ghi kết quả vào Bảng 47.1 và 47.2.', 'Survey or search the internet and other sources to (1) find common genetic diseases in your area: name, number or rate of cases, cause and current prevention; (2) find the usual marriage age locally. Record the results in Tables 47.1 and 47.2.'),
        SIM('w47-local'),
        KEY('Em đã học', 'You have learned', [['Một số tính trạng ở người: màu da, kiểu tóc, màu tóc, màu mắt, kiểu mí mắt…', 'Some human traits: skin colour, hair form, hair colour, eye colour, eyelid type…'], ['Bệnh di truyền là rối loạn chức năng các cơ quan; tật di truyền là bất thường về hình thái. Chúng do đột biến gene và đột biến NST; ngoài nguyên nhân tự phát, ô nhiễm môi trường làm tăng tần số mắc.', 'Genetic diseases are disorders of organ function and abnormalities are changes of form; both come from gene and chromosome mutations, and pollution raises their frequency beyond spontaneous causes.'], ['Di truyền học là cơ sở khoa học của kế hoạch hoá gia đình và các quy định của Luật Hôn nhân và Gia đình, gồm cấm kết hôn gần huyết thống và cấm lựa chọn giới tính thai nhi.', 'Genetics is the scientific basis of family planning and of the Law on Marriage and Family, including the ban on close-relative marriage and on sex selection.']]),
        KEY('Em có thể', 'You can', [['Đề xuất giải pháp phòng tránh và giảm thiểu nguy cơ mắc bệnh di truyền.', 'Suggest ways to prevent and reduce the risk of genetic disease.'], ['Áp dụng kiến thức di truyền trong hôn nhân và sinh sản để có hành vi đúng đắn.', 'Apply genetics to marriage and reproduction to act responsibly.']]),
        SIM('w47-lab')
      ] },
      { number: 206, blocks: [
        H3('Em có biết: Tại sao cấm kết hôn giữa những người có họ trong phạm vi ba đời?', 'Did you know: why is marriage prohibited between relatives within three generations?'),
        P('Tình huống giả định cho thấy khi một trong hai cá thể ở thế hệ xuất phát mang allele đột biến lặn gây bệnh, xác suất con cháu của họ đồng hợp lặn tăng dần khi khoảng cách số đời giảm từ 5 xuống 1. Sách ghi các giá trị 1,06%; 3,13%; 6,25%; 12,5% và 25% (Bảng 47.3).', 'In the hypothetical situation, if one of the two founders carries a recessive disease allele, the probability that their descendants are homozygous recessive rises as the number of generations between them falls from 5 to 1. The book gives 1.06%, 3.13%, 6.25%, 12.5% and 25% (Table 47.3).'),
        FIGB('ch47d', '47.3', 'Bảng 47.3 vẽ lại giản lược: phả hệ giả định và xác suất theo số đời khoảng cách (tự vẽ)', 'Table 47.3 redrawn in short form: hypothetical pedigrees and probability by number of generations (own drawing)'),
        TBL([['Số đời khoảng cách k', '1', '2', '3', '4', '5'], ['Biểu thức', '½ × ½ = ¼', '½ × ¼ = ⅛', '¼ × ¼ = 1/16', '¼ × ⅛ = 1/32', '⅛ × ⅛ = 1/64'], ['Số in trong sách', '25%', '12,5%', '6,25%', '3,13%', '1,06%']]),
        { t: 'mohinh', sgk: 'khtn9-bai47', trang: 206, href: 'mo-phong/bai-47/?canh=hohang&trang=206#bai-47', vi: 'Mô hình 3D: Họ hàng gần và gene lặn', en: '3D model: Close Relatives and Recessive Genes', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        TIP([['Lưu ý để duyệt: 1/64 = 1,5625% ≈ 1,56%, trong khi sách in 1,06%. Ứng dụng giữ nguyên số của sách và hiển thị thêm số tính để so sánh.', 'Review note: 1/64 = 1.5625% ≈ 1.56%, while the book prints 1.06%. The app keeps the book’s figure and also shows the computed value for comparison.']]),
        SIM('w47-risk'),
        SUM([['Bệnh, tật và hội chứng di truyền do đột biến gene hoặc NST; ô nhiễm làm tăng tần số đột biến.', 'Genetic diseases, abnormalities and syndromes arise from gene or chromosome mutations; pollution raises the mutation rate.'], ['Cấm kết hôn gần huyết thống để tránh làm tăng tần số bệnh lặn; cấm lựa chọn giới tính thai nhi.', 'Close-relative marriage is banned to avoid raising recessive disease rates; sex selection of a foetus is banned.']]),
        VOC(['human-trait', 'genetic-disease', 'genetic-disorder', 'syndrome', 'hereditary', 'down-syndrome', 'turner-syndrome', 'klinefelter-syndrome', 'edward-syndrome', 'congenital-deafness', 'albinism', 'melanin', 'cleft-lip-palate', 'polydactyly', 'syndactyly', 'mutagen', 'radiation', 'uv-rays', 'pesticide', 'herbicide', 'consanguineous-marriage', 'inbreeding', 'close-relatives', 'homozygous-recessive', 'carrier', 'pedigree', 'sex-selection', 'gender-equality', 'family-planning', 'marriage-family-law']),
        QUIZ([
          mt('b47q1', 'Phân biệt bệnh di truyền và tật di truyền:', 'Telling a genetic disease from a genetic abnormality:', 'Bệnh là rối loạn chức năng cơ quan; tật là bất thường hình thái', 'A disease is disordered organ function; an abnormality is a change of form', [['Bệnh là bất thường hình thái; tật là rối loạn chức năng', 'A disease is a change of form; an abnormality is disordered function'], ['Hai khái niệm hoàn toàn giống nhau', 'They are exactly the same'], ['Bệnh do môi trường, tật do di truyền', 'Disease is environmental, abnormality is genetic']], 'Theo định nghĩa trong bài.', 'By the definitions in the lesson.', 2),
          mc('b47q2', 'Người mắc hội chứng Down có tổng số NST là bao nhiêu (3 NST số 21)?', 'How many chromosomes does a person with Down syndrome have (three chromosomes 21)?', String(E.humanKaryo({ c21: 3 }).total), ['46', '45', '48'], 'Thừa một NST: 46 + 1 = 47.', '46 + 1 = 47.', 3),
          mc('b47q3', 'Người mắc hội chứng Turner (44A + X) có bao nhiêu NST?', 'How many chromosomes does a person with Turner syndrome (44A + X) have?', String(E.humanKaryo({ sex: 'X' }).total), ['46', '47', '44'], '44 + 1 = 45.', '44 + 1 = 45.', 4),
          mt('b47q4', 'Bạch tạng là đột biến:', 'Albinism is a mutation that is:', 'Gene lặn trên NST thường', 'A recessive gene on an autosome', [['Gene trội trên NST thường', 'A dominant gene on an autosome'], ['Mất đoạn NST số 5', 'A deletion on chromosome 5'], ['Thừa NST số 21', 'An extra chromosome 21']], 'Gene tổng hợp melanin bị đột biến lặn.', 'The melanin gene has a recessive mutation.', 5),
          mc('b47q5', 'Aa × Aa: xác suất con aa (phần trăm)?', 'Aa × Aa: probability of an aa child (percent)?', nf(E.mendel1('Aa', 'Aa').pAffected * 100, 0) + '%', ['50%', '75%', '12,5%'], '¼ = 25%.', '¼ = 25%.', 6),
          mc('b47q6', 'Hai người Aa kết hôn. Xác suất sinh con bình thường về kiểu hình (A–) là?', 'Two Aa people marry. Probability that a child has the normal phenotype (A–)?', nf((1 - E.mendel1('Aa', 'Aa').pAffected) * 100, 0) + '%', ['25%', '50%', '100%'], '¾ = 75% có ít nhất một allele A.', '¾ = 75% carry at least one A.', 7),
          mt('b47q7', 'Vì sao cấm kết hôn gần huyết thống?', 'Why is close-relative marriage prohibited?', 'Làm tăng tần số đột biến lặn có hại ở dạng đồng hợp', 'It raises how often harmful recessive mutations appear in homozygotes', [['Vì làm giảm số NST', 'It lowers the chromosome number'], ['Vì tạo ra đột biến có lợi', 'It creates beneficial mutations'], ['Không có lí do', 'There is no reason']], 'Con cháu dễ nhận hai allele lặn giống nhau.', 'Offspring more easily receive two identical recessive alleles.', 8),
          mc('b47q8', 'Theo mô hình Bảng 47.3, khoảng cách k = 3 có xác suất tính là (phân số)?', 'In the Table 47.3 model, what is the computed probability for k = 3 (fraction)?', '1/' + E.riskFraction(3).den, ['1/8', '1/32', '1/4'], '¼ × ¼ = 1/16.', '¼ × ¼ = 1/16.', 9),
          mc('b47q9', 'Theo mô hình Bảng 47.3, k nào cho xác suất 1/32?', 'In the Table 47.3 model, which k gives 1/32?', '4', ['1', '3', '5'], '2^−(k+1) = 1/32 khi k = 4.', '2^−(k+1) = 1/32 when k = 4.', 10),
          mt('b47q10', 'Tác nhân nào có thể làm tăng tần số đột biến?', 'Which agent can raise the mutation rate?', 'Chất phóng xạ và tia UV', 'Radioactive material and UV rays', [['Nước sạch', 'Clean water'], ['Không khí trong lành', 'Fresh air'], ['Ánh sáng đèn nhà', 'Ordinary room light']], 'Tác nhân vật lí và hoá học làm tăng đột biến.', 'Physical and chemical agents raise mutation.', 11),
          mt('b47q11', 'Pháp luật nước ta quy định gì về lựa chọn giới tính thai nhi?', 'What does Vietnamese law say about selecting a foetus’s sex?', 'Nghiêm cấm dưới mọi hình thức', 'It is strictly forbidden in any form', [['Cho phép nếu gia đình muốn', 'Allowed if the family wishes'], ['Chỉ cấm với con gái', 'Forbidden only for girls'], ['Không có quy định', 'There is no rule']], 'Luật Hôn nhân và Gia đình nghiêm cấm.', 'The Law on Marriage and Family forbids it.', 12),
          mt('b47q12', 'Thái độ đúng trước tư tưởng trọng nam khinh nữ là:', 'A proper attitude to preferring sons over daughters is:', 'Tôn trọng bình đẳng giới và tuyên truyền thay đổi nhận thức', 'Respect gender equality and help change attitudes', [['Ủng hộ để có con trai', 'Support it to have a son'], ['Bỏ qua mọi hậu quả', 'Ignore the consequences'], ['Phân biệt đối xử với người mắc bệnh di truyền', 'Discriminate against people with genetic disease']], 'Bình đẳng giới và tôn trọng mọi người.', 'Gender equality and respect for everyone.', 13)
        ])
      ] }
    ]
  };
  /* ======================================================================
     6. WIDGET CHUNG: trò chơi phân loại kéo–thả
     ====================================================================== */
  const SIMS = {};
  const TV = (k) => { const t = E.TRAITS[k]; return t ? t.vi : k; };
  const TE = (k) => { const t = E.TRAITS[k]; return t ? t.en : k; };
  const phenoName = (h) => ({ vi: h.split('').map(TV).join(', '), en: h.split('').map(TE).join(', ') });
  function sortGame(body, o) {
    const S = { placed: {}, wrong: 0 };
    const lab = shell(body, o.hv, o.he, '<div data-pool class="chl-row"></div><div data-zones class="chl-row" style="align-items:stretch"></div><p class="chl-status" data-st role="status" aria-live="polite"></p><div class="chl-row">' + btn('data-reset', 'Làm lại', 'Start over') + '</div>', o.ext);
    const st = $('[data-st]', lab), by = {}; o.cards.forEach((c) => { by[c.id] = c; });
    const draw = () => {
      $('[data-pool]', lab).innerHTML = o.cards.filter((c) => !S.placed[c.id]).map((c) => chip('c-' + c.id, pr(c.vi, c.en), c.vi + ' / ' + c.en)).join('') || '<span class="chl-note">' + pr('Đã xếp hết các thẻ.', 'All cards are placed.') + '</span>';
      $('[data-zones]', lab).innerHTML = o.zones.map((z) => '<div style="flex:1 1 200px">' + zone('z-' + z.id, '<span class="chl-zlab">' + pr(z.vi, z.en) + '</span>' + o.cards.filter((c) => S.placed[c.id] && c.z === z.id).map((c) => '<span class="chl-note" style="display:block;text-align:left">✓ ' + pr(c.vi, c.en) + '</span>').join(''), z.vi + ' / ' + z.en) + '</div>').join('');
    };
    dnd(lab, (id, zid) => {
      if (!/^c-/.test(id) || !/^z-/.test(zid)) return; const c = by[id.slice(2)]; if (!c) return;
      if (c.z === zid.slice(2)) { S.placed[c.id] = true; const n = Object.keys(S.placed).length; if (n === o.cards.length) { say(st, true, 'Hoàn thành! Số lần xếp sai: ' + S.wrong + '.', 'Done! Wrong placements: ' + S.wrong + '.'); if (o.onDone) o.onDone(S); } else say(st, true, 'Đúng. ' + c.why[0], 'Correct. ' + c.why[1]); }
      else { S.wrong++; say(st, false, 'Chưa đúng. ' + c.why[0], 'Not quite. ' + c.why[1]); }
      draw();
    });
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-reset]')) { S.placed = {}; S.wrong = 0; say(st, null, ''); draw(); } });
    draw(); return { state: S };
  }

  /* W45.1 – Morgan: lai phân tích ruồi giấm */
  SIMS['w45-morgan'] = { vi: 'Thí nghiệm của Morgan', en: 'Morgan’s experiment', intro: '', fn(body) {
    const S = { n: 200, seed: 7, ext: false }, P = { r: 0, n: 200 };
    const lab = shell(body, 'Ruồi cái F1 thân xám, cánh dài (BV/bv) lai phân tích với ruồi đực thân đen, cánh cụt (bv/bv). Bấm “Lai” để xem tỉ lệ kiểu hình ở đời con.', 'F1 grey long-winged females (BV/bv) are test-crossed with black, vestigial-winged males (bv/bv). Press “Cross” to see the offspring ratio.',
      '<div class="chl-row"><label><input type="checkbox" data-ext> ' + pr('Cho phép hoán vị gene (mở rộng)', 'Allow recombination (extension)') + '</label></div><div data-r style="display:none">' + ctl('r', 'Tần số hoán vị (%)', 'Recombination frequency (%)', 0, 50, 1, 0) + '</div>' + ctl('n', 'Số ruồi con', 'Number of offspring', 50, 1000, 50, 200) + '<div class="chl-row">' + btn('data-go', 'Lai', 'Cross', 'chl-btn--pri') + btn('data-again', 'Lai lại (hạt giống mới)', 'Repeat (new seed)') + '</div><div data-out></div><p class="chl-status" data-st role="status" aria-live="polite"></p>');
    const st = $('[data-st]', lab), out = $('[data-out]', lab); let ran = 0;
    const run = () => {
      const r = S.ext ? P.r / 100 : 0, dist = E.testcrossLinked('BV/bv', r).pheno, cnt = E.sampleDist(dist, P.n, S.seed), rat = E.ratioOf(dist);
      const keys = Object.keys(dist).filter((k) => dist[k] > 1e-12), mx = Math.max.apply(null, keys.map((k) => cnt[k] || 0)) || 1;
      out.innerHTML = '<div class="chl-bar">' + keys.map((k, i) => '<div class="' + (i % 2 ? 'f' : '') + '" style="height:' + Math.max(6, 100 * (cnt[k] || 0) / mx) + '%"><span>' + nf(cnt[k] || 0) + '</span></div>').join('') + '</div><div class="chl-row">' + keys.map((k) => '<span class="chl-note">' + pr(phenoName(k).vi, phenoName(k).en) + '</span>').join('') + '</div><p>' + pr('Tỉ lệ lí thuyết: <b>' + rat.map((x) => x.n).join(' : ') + '</b> (' + rat.map((x) => phenoName(x.k).vi).join(' ; ') + ').', 'Theoretical ratio: <b>' + rat.map((x) => x.n).join(' : ') + '</b>.') + '</p>';
      ran++; const ok = !S.ext && keys.length === 2;
      say(st, true, ok ? 'Chỉ có 2 loại kiểu hình, tỉ lệ 1 : 1 — hai gene liên kết hoàn toàn trên cùng một NST, di truyền cùng nhau.' : 'Có thêm kiểu hình tái tổ hợp do trao đổi chéo (nội dung mở rộng).', ok ? 'Only 2 phenotypes in 1 : 1 — the genes are completely linked on one chromosome and inherited together.' : 'Recombinant phenotypes appear because of crossing over (extension).');
      if (ok) award('chl-morgan');
    };
    bindCtl(lab, P, () => {});
    lab.addEventListener('change', (e) => { if (e.target.matches('[data-ext]')) { S.ext = e.target.checked; $('[data-r]', lab).style.display = S.ext ? '' : 'none'; if (!S.ext) setCtl(lab, P, 'r', 0); } });
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-go]')) run(); else if (e.target.closest('[data-again]')) { S.seed += 11; run(); } });
    return { run };
  } };

  /* W45.2 – vị trí gene: hai gene trên cùng NST hay trên hai NST */
  SIMS['w45-gene'] = { vi: 'Vị trí gene và kết quả lai', en: 'Gene position and cross result', intro: '', fn(body) {
    const S = { mode: null, guess: null };
    const lab = shell(body, 'Chọn vị trí hai gene B và V của cá thể dị hợp BbVv, đoán số loại kiểu hình ở đời con khi lai phân tích, rồi bấm “Kiểm tra”.', 'Choose where genes B and V of a BbVv individual are placed, guess the number of offspring phenotypes in a test cross, then press “Check”.',
      '<div class="chl-row" data-mode>' + btn('data-m="lk"', 'Hai gene trên cùng một NST', 'Both genes on one chromosome') + btn('data-m="dl"', 'Hai gene trên hai cặp NST khác nhau', 'Genes on two different chromosome pairs') + '</div><div data-pic></div><div class="chl-row" data-guess>' + [2, 3, 4].map((n) => btn('data-g="' + n + '"', n + ' loại kiểu hình', n + ' phenotypes')).join('') + '</div><div class="chl-row">' + btn('data-chk', 'Kiểm tra', 'Check', 'chl-btn--pri') + '</div><div data-res></div><p class="chl-status" data-st role="status" aria-live="polite"></p>');
    const st = $('[data-st]', lab);
    const pic = () => {
      const bar = (x, a, b, f) => '<rect x="' + x + '" y="20" width="16" height="110" rx="8" fill="' + f + '" stroke="#14224a" stroke-width="2"/><circle cx="' + (x + 8) + '" cy="60" r="5" fill="#fff" stroke="#14224a"/><text x="' + (x + 8) + '" y="50" text-anchor="middle" font-size="12" font-weight="700">' + a + '</text><text x="' + (x + 8) + '" y="100" text-anchor="middle" font-size="12" font-weight="700">' + b + '</text>';
      let s = ''; if (S.mode === 'lk') s = bar(110, 'B', 'V', '#a5d8ff') + bar(150, 'b', 'v', '#ffd8a8') + '<text x="130" y="150" text-anchor="middle" font-size="12">BV/bv</text>'; else if (S.mode === 'dl') s = bar(60, 'B', '', '#a5d8ff') + bar(90, 'b', '', '#ffd8a8') + bar(170, 'V', '', '#a5d8ff') + bar(200, 'v', '', '#ffd8a8') + '<text x="135" y="150" text-anchor="middle" font-size="12">Bb</text><text x="195" y="150" text-anchor="middle" font-size="12">Vv</text>';
      $('[data-pic]', lab).innerHTML = '<svg class="chl-svg" viewBox="0 0 300 165" role="img" aria-label="' + aria(S.mode === 'lk' ? 'Hai gene trên cùng một NST' : S.mode === 'dl' ? 'Hai gene trên hai cặp NST' : 'Chưa chọn', 'Gene placement') + '">' + s + '</svg>';
      $$('[data-m]', lab).forEach((b) => b.classList.toggle('is-on', b.dataset.m === S.mode)); $$('[data-g]', lab).forEach((b) => b.classList.toggle('is-on', +b.dataset.g === S.guess));
    };
    lab.addEventListener('click', (e) => {
      const m = e.target.closest('[data-m]'), g = e.target.closest('[data-g]');
      if (m) { S.mode = m.dataset.m; $('[data-res]', lab).innerHTML = ''; pic(); } else if (g) { S.guess = +g.dataset.g; pic(); }
      else if (e.target.closest('[data-chk]')) {
        if (!S.mode || !S.guess) { say(st, false, 'Hãy chọn vị trí gene và số loại kiểu hình trước.', 'Choose gene placement and a number of phenotypes first.'); return; }
        const d = S.mode === 'lk' ? E.testcrossLinked('BV/bv', 0).pheno : E.testcrossIndep('BbVv').pheno, n = E.nGametes(d), rat = E.ratioOf(d);
        $('[data-res]', lab).innerHTML = '<p>' + pr('Kết quả tính bằng engine: <b>' + n + ' loại kiểu hình</b>, tỉ lệ <b>' + rat.map((x) => x.n).join(' : ') + '</b>.', 'Engine result: <b>' + n + ' phenotypes</b>, ratio <b>' + rat.map((x) => x.n).join(' : ') + '</b>.') + '</p>';
        say(st, S.guess === n, S.guess === n ? 'Dự đoán đúng!' : 'Chưa khớp. Gene liên kết đi cùng nhau nên chỉ cho 2 loại; gene độc lập cho 4 loại.', S.guess === n ? 'Correct prediction!' : 'Not matching. Linked genes travel together (2 types); independent genes give 4 types.');
      }
    });
    pic(); return {};
  } };

  /* W45.3 – Bảng 45.1: so sánh phân li độc lập và di truyền liên kết */
  SIMS['w45-compare'] = { vi: 'So sánh phân li độc lập và liên kết', en: 'Independent assortment vs linkage', intro: '', fn(body) {
    const C = (id, z, vi, en, wv, we) => ({ id, z, vi, en, why: [wv, we] });
    return sortGame(body, { hv: 'Kéo từng thẻ vào đúng cột của Bảng 45.1 (do nhóm tự diễn đạt lại).', he: 'Drag each card into the right column of Table 45.1 (reworded by the team).', zones: [{ id: 'dl', vi: 'Phân li độc lập', en: 'Independent assortment' }, { id: 'lk', vi: 'Di truyền liên kết', en: 'Linked inheritance' }], cards: [
      C('a', 'dl', 'Các gene nằm trên các cặp NST khác nhau', 'Genes lie on different chromosome pairs', 'Mỗi cặp NST phân li riêng.', 'Each pair separates on its own.'),
      C('b', 'lk', 'Các gene nằm trên cùng một NST', 'Genes lie on the same chromosome', 'Cùng NST thì đi cùng nhau.', 'Same chromosome travels together.'),
      C('c', 'dl', 'Lai phân tích cho 4 loại kiểu hình tỉ lệ 1 : 1 : 1 : 1', 'Test cross gives 4 phenotypes in 1 : 1 : 1 : 1', 'Bốn loại giao tử bằng nhau.', 'Four equal gamete types.'),
      C('d', 'lk', 'Lai phân tích cho 2 loại kiểu hình tỉ lệ 1 : 1', 'Test cross gives 2 phenotypes in 1 : 1', 'Chỉ có 2 loại giao tử.', 'Only 2 gamete types.'),
      C('e', 'dl', 'Làm xuất hiện nhiều biến dị tổ hợp', 'Produces many recombinant variants', 'Các tính trạng tổ hợp tự do.', 'Traits combine freely.'),
      C('f', 'lk', 'Hạn chế xuất hiện biến dị tổ hợp, giữ nhóm tính trạng tốt đi cùng nhau', 'Limits recombinant variants and keeps good traits together', 'Ý nghĩa của liên kết trong chọn giống.', 'The breeding value of linkage.'),
      C('g', 'dl', 'Số nhóm gene không bị ràng buộc theo từng NST', 'Gene groups are not bound by chromosome', 'Mỗi gene phân li theo cặp NST riêng.', 'Each gene follows its own pair.'),
      C('h', 'lk', 'Số nhóm gene liên kết bằng số NST trong bộ đơn bội (n)', 'Number of linkage groups equals haploid number (n)', 'Mỗi NST là một nhóm gene liên kết.', 'Each chromosome is a linkage group.')] });
  } };

  /* W45.4 – trò chơi chọn giống: câu hỏi sinh bằng engine */
  SIMS['w45-breed'] = { vi: 'Trò chơi chọn giống', en: 'Breeding game', intro: '', fn(body) {
    const S = { i: 0, score: 0, done: false };
    const Q = [['lk', 0, 'BV/bv', 'BV'], ['dl', 0, 'BbVv', 'BV'], ['lk', 0, 'BV/bv', 'Bv'], ['dl', 0, 'BbVv', 'bV'], ['lk', 0, 'BV/bv', 'bv']].map((q, i) => { const d = q[0] === 'lk' ? E.testcrossLinked(q[2], q[1]).pheno : E.testcrossIndep(q[2]).pheno, p = d[q[3]] || 0; return { mode: q[0], g: q[2], target: q[3], p, i }; });
    const lab = shell(body, 'Ba dòng thuần được lai phân tích. Dự đoán phần trăm đời con có kiểu hình đích; engine tính đáp án.', 'Test crosses are made. Predict the percentage of offspring with the target phenotype; the engine computes the answer.', '<div data-q></div><p class="chl-status" data-st role="status" aria-live="polite"></p>');
    const st = $('[data-st]', lab);
    const draw = () => {
      if (S.i >= Q.length) { $('[data-q]', lab).innerHTML = '<p><b>' + pr('Điểm: ' + S.score + '/' + Q.length, 'Score: ' + S.score + '/' + Q.length) + '</b></p>' + btn('data-restart', 'Chơi lại', 'Play again'); return; }
      const q = Q[S.i], nm = phenoName(q.target), opts = shuffle([0, 25, 50, 100].map(String), 3 + S.i * 5);
      $('[data-q]', lab).innerHTML = '<p>' + pr('Câu ' + (S.i + 1) + '/' + Q.length + '. Cá thể ' + q.g + (q.mode === 'lk' ? ' (hai gene liên kết hoàn toàn)' : ' (hai gene trên hai cặp NST)') + ' lai phân tích. Phần trăm đời con có kiểu hình <b>' + nm.vi + '</b>?', 'Question ' + (S.i + 1) + '/' + Q.length + '. Individual ' + q.g + (q.mode === 'lk' ? ' (completely linked genes)' : ' (genes on two pairs)') + ' is test-crossed. What percentage of offspring show <b>' + nm.en + '</b>?') + '</p><div class="chl-row">' + opts.map((o) => btn('data-a="' + o + '"', o + '%', o + '%')).join('') + '</div>';
    };
    lab.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]'); if (a) { const q = Q[S.i], ok = Math.abs(+a.dataset.a - q.p * 100) < 0.01; if (ok) S.score++; say(st, ok, ok ? 'Đúng! Đáp án ' + nf(q.p * 100, 0) + '%.' : 'Chưa đúng, đáp án là ' + nf(q.p * 100, 0) + '%.', ok ? 'Correct! The answer is ' + nf(q.p * 100, 0) + '%.' : 'Not quite; the answer is ' + nf(q.p * 100, 0) + '%.'); S.i++; draw(); }
      else if (e.target.closest('[data-restart]')) { S.i = 0; S.score = 0; say(st, null, ''); draw(); }
    });
    draw(); return {};
  } };

  /* W45.5 – bản đồ gene (mở rộng) */
  SIMS['w45-map'] = { vi: 'Hoán vị gene và bản đồ gene', en: 'Recombination and gene map', intro: '', fn(body) {
    const P = { r: 17 };
    const lab = shell(body, 'Kéo thanh trượt tần số hoán vị r. Xem tỉ lệ bốn loại giao tử của BV/bv, rồi làm bài tập về khoảng cách bản đồ (1% hoán vị ≈ 1 đơn vị).', 'Drag the recombination frequency r. See the four gamete types of BV/bv, then try the map-distance exercise (1% recombination ≈ 1 map unit).',
      ctl('r', 'Tần số hoán vị r (%)', 'Recombination frequency r (%)', 0, 50, 1, 17) + '<div data-out></div><hr><p>' + pr('Bài tập: hai gene cách nhau <b data-d>12</b> đơn vị bản đồ. Tần số hoán vị là bao nhiêu %?', 'Exercise: two genes lie <b data-d>12</b> map units apart. What is the recombination frequency (%)?') + '</p><div class="chl-row"><input type="number" data-ans min="0" max="50" aria-label="Tần số hoán vị / Recombination frequency" style="width:6em;min-height:44px"> ' + btn('data-chk', 'Kiểm tra', 'Check') + '</div><p class="chl-status" data-st role="status" aria-live="polite"></p>', true);
    const st = $('[data-st]', lab), draw = () => {
      const g = E.gametesLinked('BV/bv', P.r / 100), ks = Object.keys(g);
      $('[data-out]', lab).innerHTML = '<div class="chl-bar">' + ks.map((k, i) => '<div class="' + (i > 1 ? 'f' : '') + '" style="height:' + Math.max(4, g[k] * 200) + '%;max-height:100%"><span>' + nf(g[k] * 100, 1) + '%</span></div>').join('') + '</div><div class="chl-row">' + ks.map((k, i) => '<span class="chl-note">' + k + (i > 1 ? ' (tái tổ hợp / recombinant)' : ' (nguyên bản / parental)') + '</span>').join('') + '</div><p class="chl-note">' + pr('Khoảng cách bản đồ ≈ ' + nf(E.mapDistance(P.r / 100), 0) + ' đơn vị. r tối đa là 50% vì khi đó hai gene phân li độc lập.', 'Map distance ≈ ' + nf(E.mapDistance(P.r / 100), 0) + ' units. r never exceeds 50%, where genes assort independently.') + '</p>';
    };
    bindCtl(lab, P, draw);
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-chk]')) { const v = +$('[data-ans]', lab).value, ok = v === 12; say(st, ok, ok ? 'Đúng: 12 đơn vị ≈ 12% hoán vị.' : 'Chưa đúng. 1 đơn vị bản đồ ứng với 1% hoán vị.', ok ? 'Correct: 12 units ≈ 12% recombination.' : 'Not quite. 1 map unit equals 1% recombination.'); } });
    draw(); return {};
  } };

  /* ======================================================================
     7. WIDGET BÀI 46
     ====================================================================== */
  const CLS = { none: ['không đổi', 'unchanged'], deletion: ['mất đoạn', 'deletion'], duplication: ['lặp đoạn', 'duplication'], inversion: ['đảo đoạn', 'inversion'], translocation: ['chuyển đoạn', 'translocation'], other: ['biến đổi khác', 'other change'] };
  /* W46.1 – trình sửa NST (Hình 46.1, Bảng 46.1) */
  SIMS['w46-edit'] = { vi: 'Trình sửa nhiễm sắc thể', en: 'Chromosome editor', intro: '', fn(body) {
    const F = E.FIG461, TG = [['m1', 'Mất đoạn (Hình 46.1b)', 'Deletion (Figure 46.1b)'], ['m2', 'Lặp đoạn (Hình 46.1c)', 'Duplication (Figure 46.1c)'], ['m3', 'Đảo đoạn (Hình 46.1d)', 'Inversion (Figure 46.1d)'], ['t4', 'Chuyển đoạn (Hình 46.1e)', 'Translocation (Figure 46.1e)']];
    const S = { c: [F.before, F.before2], sel: null, tg: 'm1', done: {} };
    const lab = shell(body, 'Bấm hai chữ cái cùng một cánh để chọn đoạn, rồi chọn thao tác. Mục tiêu: tạo đúng NST đột biến ở Hình 46.1. Chữ cái là kí hiệu đoạn, không phải gene thật.', 'Click two letters on the same arm to choose a segment, then choose an operation. Goal: build the mutant chromosome of Figure 46.1. Letters are segment labels, not real genes.',
      '<div class="chl-row" data-tg></div><div data-area></div><div class="chl-row">' + btn('data-op="deletion"', 'Mất đoạn', 'Delete') + btn('data-op="duplication"', 'Lặp đoạn', 'Duplicate') + btn('data-op="inversion"', 'Đảo đoạn', 'Invert') + '</div><div class="chl-row"><label>' + pr('Chuyển đoạn: số đoạn đầu mút của NST 1', 'Translocation: end segments of chr. 1') + ' <input type="number" data-n1 min="1" max="5" value="2" style="width:4em;min-height:44px"></label><label>' + pr('của NST 2', 'of chr. 2') + ' <input type="number" data-n2 min="1" max="5" value="3" style="width:4em;min-height:44px"></label>' + btn('data-op="trans"', 'Chuyển đoạn', 'Translocate') + btn('data-reset', 'Đặt lại', 'Reset') + '</div><p class="chl-status" data-st role="status" aria-live="polite"></p><div data-info class="chl-note"></div>');
    const st = $('[data-st]', lab);
    const row = (ci) => { const c = E.parseChr(S.c[ci]), mk = (side, arr) => arr.map((ch, i) => '<button type="button" class="chl-chip' + (S.sel && S.sel.ci === ci && S.sel.side === side && i >= S.sel.i && i <= S.sel.j ? ' is-sel' : '') + '" data-seg="' + ci + side + i + '" aria-label="' + esc('NST ' + (ci + 1) + ' cánh ' + (side === 'L' ? 'trái' : 'phải') + ' đoạn ' + ch + ' / chromosome ' + (ci + 1) + ' ' + (side === 'L' ? 'left' : 'right') + ' arm segment ' + ch) + '" style="min-width:36px"><b>' + ch + '</b></button>').join(''); return '<div class="chl-row"><b>NST ' + (ci + 1) + '</b>' + mk('L', c.L) + '<span aria-label="tâm động / centromere" title="tâm động">⬤</span>' + mk('R', c.R) + '</div>'; };
    const draw = () => {
      $('[data-tg]', lab).innerHTML = TG.map((t) => '<button type="button" class="chl-btn' + (S.tg === t[0] ? ' is-on' : '') + '" data-t="' + t[0] + '">' + pr(t[1] + (S.done[t[0]] ? ' ✓' : ''), t[2] + (S.done[t[0]] ? ' ✓' : '')) + '</button>').join('');
      $('[data-area]', lab).innerHTML = row(0) + row(1);
      const tg = S.tg === 't4' ? F.t4 + ' & ' + F.t5 : F[S.tg]; $('[data-info]', lab).innerHTML = pr('Ban đầu: ' + F.before + ' và ' + F.before2 + '. Đích: ' + tg + '.', 'Start: ' + F.before + ' and ' + F.before2 + '. Target: ' + tg + '.');
    };
    const check = () => {
      const tg = S.tg, ok = tg === 't4' ? (S.c[0] === F.t4 && S.c[1] === F.t5) : (S.c[0] === F[tg] && S.c[1] === F.before2);
      const k = tg === 't4' ? E.classify2(F.before, F.before2, S.c[0], S.c[1]) : E.classify(F.before, S.c[0]);
      if (ok) { S.done[tg] = true; say(st, true, 'Đúng! Đây là ' + CLS[k][0] + '.', 'Correct! This is ' + (/^[aeiou]/.test(CLS[k][1]) ? 'an ' : 'a ') + CLS[k][1] + '.'); if (['m1', 'm2', 'm3', 't4'].every((x) => S.done[x])) award('chl-nstedit'); }
      else say(st, null, 'Kết quả hiện tại: ' + S.c[0] + ' và ' + S.c[1] + ' (' + CLS[k][0] + ').', 'Now: ' + S.c[0] + ' and ' + S.c[1] + ' (' + CLS[k][1] + ').');
    };
    lab.addEventListener('click', (e) => {
      const t = e.target.closest('[data-t]'), sg = e.target.closest('[data-seg]'), op = e.target.closest('[data-op]');
      if (t) { S.tg = t.dataset.t; S.c = [F.before, F.before2]; S.sel = null; say(st, null, ''); draw(); }
      else if (sg) { const m = /^(\d)([LR])(\d+)$/.exec(sg.dataset.seg), ci = +m[1], side = m[2], i = +m[3]; if (S.sel && S.sel.ci === ci && S.sel.side === side && S.sel.open) { S.sel = { ci, side, i: Math.min(S.sel.i, i), j: Math.max(S.sel.i, i), open: false }; } else S.sel = { ci, side, i, j: i, open: true }; draw(); }
      else if (e.target.closest('[data-reset]')) { S.c = [F.before, F.before2]; S.sel = null; say(st, null, ''); draw(); }
      else if (op) {
        try {
          if (op.dataset.op === 'trans') { const r = E.translocate(S.c[0], S.c[1], +$('[data-n1]', lab).value, +$('[data-n2]', lab).value); S.c = r; }
          else { if (!S.sel) { say(st, false, 'Hãy chọn một đoạn trước (bấm một hoặc hai chữ cái cùng cánh).', 'Choose a segment first (click one or two letters on the same arm).'); return; } const f = { deletion: E.deleteSeg, duplication: E.duplicateSeg, inversion: E.invertSeg }[op.dataset.op]; S.c[S.sel.ci] = f(S.c[S.sel.ci], S.sel.side, S.sel.i, S.sel.j); }
          S.sel = null; draw(); check();
        } catch (err) { say(st, false, 'Không thực hiện được: ' + err.message, 'Cannot do that: ' + err.message); }
      }
    });
    draw(); return { state: S };
  } };

  /* W46.2 – ví dụ đột biến cấu trúc */
  SIMS['w46-examples'] = { vi: 'Các dạng đột biến cấu trúc', en: 'Kinds of structural mutation', intro: '', fn(body) {
    const C = (id, z, vi, en) => ({ id, z, vi, en, why: ['Dạng này là ' + CLS[{ md: 'deletion', ld: 'duplication', dd: 'inversion', cd: 'translocation' }[z]][0] + '.', 'This is ' + (z === 'dd' ? 'an ' : 'a ') + CLS[{ md: 'deletion', ld: 'duplication', dd: 'inversion', cd: 'translocation' }[z]][1] + '.'] });
    return sortGame(body, { hv: 'Kéo mỗi ví dụ vào đúng dạng đột biến cấu trúc NST. Ví dụ ghi theo kiến thức phổ thông; cần đối chiếu với bài in.', he: 'Drag each example onto the right structural mutation. Examples follow general school knowledge; check against the printed lesson.', zones: [{ id: 'md', vi: 'Mất đoạn', en: 'Deletion' }, { id: 'ld', vi: 'Lặp đoạn', en: 'Duplication' }, { id: 'dd', vi: 'Đảo đoạn', en: 'Inversion' }, { id: 'cd', vi: 'Chuyển đoạn', en: 'Translocation' }], cards: [
      C('a', 'md', 'Mất một đoạn NST số 21 ở người, liên quan ung thư máu', 'Loss of part of human chromosome 21, linked to blood cancer'),
      C('b', 'ld', 'Lặp đoạn trên NST X ở ruồi giấm làm mắt dẹt', 'Duplicated segment on the fruit-fly X chromosome gives bar eyes'),
      C('c', 'ld', 'Lặp đoạn làm tăng hoạt tính enzyme amylase ở đại mạch', 'A duplicated segment raises amylase activity in barley'),
      C('d', 'dd', 'Một đoạn NST quay ngược 180° rồi nối lại', 'A segment turns 180° and rejoins'),
      C('e', 'cd', 'Đoạn NST này nối sang NST kia và ngược lại', 'A segment of one chromosome joins another and vice versa'),
      C('f', 'md', 'Mất đoạn nhỏ được dùng để loại gene không mong muốn ở cây trồng', 'Small deletions used to remove unwanted genes in crops'),
      C('g', 'cd', 'Chuyển đoạn giữa NST 9 và 22 ở một dạng ung thư máu', 'Translocation between chromosomes 9 and 22 in a blood cancer')] });
  } };

  /* W46.3 – bộ chỉnh số lượng NST (Hình 46.2) */
  SIMS['w46-count'] = { vi: 'Bộ chỉnh số lượng NST', en: 'Chromosome number editor', intro: '', fn(body) {
    const S = { c: [2, 2, 2], goal: '2n+1', done: {} }, GOALS = [['2n+1', 'Thể ba (2n + 1)', 'Trisomy (2n + 1)'], ['2n−1', 'Thể một (2n − 1)', 'Monosomy (2n − 1)'], ['3n', 'Thể tam bội (3n)', 'Triploid (3n)'], ['4n', 'Thể tứ bội (4n)', 'Tetraploid (4n)'], ['n', 'Thể đơn bội (n)', 'Haploid (n)']];
    const lab = shell(body, 'Mô hình loài có 2n = 6 (3 cặp NST). Bấm + hoặc − dưới từng cặp để đổi số NST, đạt mục tiêu được chọn.', 'A model species with 2n = 6 (3 pairs). Press + or − under each pair to change its chromosome count and reach the chosen goal.',
      '<div class="chl-row" data-goals></div><div data-pairs class="chl-row"></div><div data-out></div><p class="chl-status" data-st role="status" aria-live="polite"></p>');
    const st = $('[data-st]', lab);
    const draw = () => {
      $('[data-goals]', lab).innerHTML = GOALS.map((g) => '<button type="button" class="chl-btn' + (S.goal === g[0] ? ' is-on' : '') + '" data-g="' + g[0] + '">' + pr(g[1] + (S.done[g[0]] ? ' ✓' : ''), g[2] + (S.done[g[0]] ? ' ✓' : '')) + '</button>').join('');
      $('[data-pairs]', lab).innerHTML = S.c.map((n, i) => '<div class="chl-col" style="align-items:center"><b>' + pr('Cặp ' + (i + 1), 'Pair ' + (i + 1)) + '</b><span aria-hidden="true" style="font-size:1.4em">' + '▮'.repeat(n) + '</span><span>' + n + '</span><span>' + btn('data-pm="' + i + ',-1"', '−', 'minus') + btn('data-pm="' + i + ',1"', '+', 'plus') + '</span></div>').join('');
      const p = E.ploidyOf(S.c); $('[data-out]', lab).innerHTML = '<p>' + pr('Tổng số NST: <b>' + p.total + '</b>. Kí hiệu: <b>' + p.formula + '</b>.', 'Total chromosomes: <b>' + p.total + '</b>. Symbol: <b>' + p.formula + '</b>.') + '</p>';
      if (p.formula === S.goal) { S.done[S.goal] = true; say(st, true, 'Đạt mục tiêu ' + S.goal + '!', 'Goal ' + S.goal + ' reached!'); } else say(st, null, '');
    };
    lab.addEventListener('click', (e) => {
      const g = e.target.closest('[data-g]'), pm = e.target.closest('[data-pm]');
      if (g) { S.goal = g.dataset.g; S.c = [2, 2, 2]; draw(); } else if (pm) { const [i, d] = pm.dataset.pm.split(',').map(Number); S.c[i] = Math.max(0, Math.min(6, S.c[i] + d)); draw(); }
    });
    draw(); return { state: S };
  } };

  /* W46.4 – không phân li (mở rộng) */
  SIMS['w46-meiosis'] = { vi: 'Không phân li trong giảm phân', en: 'Nondisjunction in meiosis', intro: '', fn(body) {
    const S = { n2: 6, bad: false, g: null };
    const lab = shell(body, 'Chọn bộ NST 2n, chọn giảm phân bình thường hoặc có một cặp NST không phân li, rồi chọn một giao tử kết hợp với giao tử bình thường (n).', 'Choose the 2n set, then normal meiosis or one pair failing to separate, then pick a gamete to join a normal gamete (n).',
      '<div class="chl-row">' + [6, 8, 46].map((n) => btn('data-n2="' + n + '"', '2n = ' + n, '2n = ' + n)).join('') + btn('data-bad', 'Bật / tắt không phân li', 'Toggle nondisjunction') + '</div><div data-out></div><p class="chl-status" data-st role="status" aria-live="polite"></p>', true);
    const st = $('[data-st]', lab);
    const draw = () => {
      const n = S.n2 / 2, nd = E.nondisjunction(S.n2), gam = S.bad ? nd.gametes : [n, n, n, n];
      $$('[data-n2]', lab).forEach((b) => b.classList.toggle('is-on', +b.dataset.n2 === S.n2)); $$('[data-bad]', lab).forEach((b) => b.classList.toggle('is-on', S.bad));
      $('[data-out]', lab).innerHTML = '<p>' + pr(S.bad ? 'Một cặp NST không phân li: 4 giao tử có ' + gam.join(', ') + ' NST.' : 'Giảm phân bình thường: 4 giao tử đều có n = ' + n + ' NST.', S.bad ? 'One pair fails to separate: the 4 gametes have ' + gam.join(', ') + ' chromosomes.' : 'Normal meiosis: all 4 gametes have n = ' + n + ' chromosomes.') + '</p><div class="chl-row">' + gam.map((x, i) => btn('data-gm="' + i + '"', 'Giao tử ' + x + ' NST', 'Gamete ' + x)).join('') + '</div>';
    };
    lab.addEventListener('click', (e) => {
      const nn = e.target.closest('[data-n2]'), gm = e.target.closest('[data-gm]');
      if (nn) { S.n2 = +nn.dataset.n2; say(st, null, ''); draw(); } else if (e.target.closest('[data-bad]')) { S.bad = !S.bad; say(st, null, ''); draw(); }
      else if (gm) { const n = S.n2 / 2, nd = E.nondisjunction(S.n2), gam = S.bad ? nd.gametes : [n, n, n, n], tot = gam[+gm.dataset.gm] + n, d = tot - S.n2, p = d === 0 ? 'bình thường' : d > 0 ? 'thể ba (2n+1)' : 'thể một (2n−1)', pe = d === 0 ? 'normal' : d > 0 ? 'trisomy (2n+1)' : 'monosomy (2n−1)'; say(st, d === 0, 'Hợp tử có ' + tot + ' NST: ' + p + (S.n2 === 46 && d > 0 ? ' — ví dụ thừa một NST có thể gây hội chứng ở người.' : '.'), 'The zygote has ' + tot + ' chromosomes: ' + pe + '.'); }
    });
    draw(); return {};
  } };

  /* W46.5 – đa bội trong nông nghiệp */
  SIMS['w46-poly'] = { vi: 'Đa bội trong trồng trọt', en: 'Polyploidy in crops', intro: '', fn(body) {
    const SP = [['dưa hấu', 'watermelon', 22], ['ngô', 'maize', 20], ['lúa nước', 'rice', 24], ['cà chua', 'tomato', 24]];
    const S = { sp: 0 }, P = { lv: 3 };
    const lab = shell(body, 'Chọn một loài và mức bội thể (số bộ NST đơn bội), xem tổng số NST, rồi đọc ý nghĩa. Số 2n của loài lấy theo tài liệu phổ thông; nên kiểm tra lại.', 'Pick a species and a ploidy level (number of haploid sets) and see the total. The 2n values come from general school sources; please double-check.',
      '<div class="chl-row">' + SP.map((s, i) => btn('data-sp="' + i + '"', s[0] + ' (2n = ' + s[2] + ')', s[1] + ' (2n = ' + s[2] + ')')).join('') + '</div>' + ctl('lv', 'Mức bội (x của n)', 'Ploidy level (x of n)', 2, 6, 1, 3) + '<div data-out></div>');
    const draw = () => {
      const s = SP[S.sp], tot = E.polyploidTotal(s[2], P.lv);
      $$('[data-sp]', lab).forEach((b) => b.classList.toggle('is-on', +b.dataset.sp === S.sp));
      const note = P.lv === 2 ? ['Mức 2n: thể lưỡng bội bình thường.', 'Level 2n: the normal diploid.'] : P.lv === 3 ? ['Tam bội thường không tạo được giao tử bình thường nên không có hạt (dưa hấu không hạt).', 'Triploids usually cannot make normal gametes, so fruit is seedless (seedless watermelon).'] : P.lv % 2 === 0 ? ['Mức chẵn như 4n vẫn có thể sinh sản hữu tính; cơ quan thường to hơn.', 'Even levels such as 4n can still reproduce sexually; organs are often larger.'] : ['Mức lẻ thường kém sinh sản hữu tính.', 'Odd levels are usually poor at sexual reproduction.'];
      $('[data-out]', lab).innerHTML = '<p>' + pr(s[0] + ': ' + P.lv + 'n = <b>' + tot + '</b> NST (2n = ' + s[2] + ', n = ' + s[2] / 2 + ').', s[1] + ': ' + P.lv + 'n = <b>' + tot + '</b> chromosomes (2n = ' + s[2] + ', n = ' + s[2] / 2 + ').') + '</p><p class="chl-note">' + pr(note[0], note[1]) + '</p>';
    };
    lab.addEventListener('click', (e) => { const b = e.target.closest('[data-sp]'); if (b) { S.sp = +b.dataset.sp; draw(); } });
    bindCtl(lab, P, draw); draw(); return {};
  } };

  /* W46.6 – lợi hay hại (Hình 46.3) */
  SIMS['w46-sort'] = { vi: 'Đột biến: lợi hay hại?', en: 'Mutation: helpful or harmful?', intro: '', fn(body) {
    const C = (id, z, vi, en, wv, we) => ({ id, z, vi, en, why: [wv, we] });
    return sortGame(body, { hv: 'Kéo từng ví dụ vào cột phù hợp. Lợi hay hại còn tuỳ môi trường và mục đích; ở người, đột biến số lượng NST thường gây bệnh.', he: 'Drag each example into a column. Whether a mutation helps depends on environment and purpose; in humans, chromosome-number changes usually cause disease.', zones: [{ id: 'harm', vi: 'Thường gây hại', en: 'Usually harmful' }, { id: 'use', vi: 'Có thể có ích trong chọn giống', en: 'Can be useful in breeding' }], cards: [
      C('a', 'harm', 'Thêm một NST 21 ở người (hội chứng Down)', 'An extra human chromosome 21 (Down syndrome)', 'Gây rối loạn phát triển.', 'Disturbs development.'),
      C('b', 'harm', 'Thiếu một NST giới tính X ở nữ (hội chứng Turner)', 'Missing one X in a female (Turner syndrome)', 'Gây rối loạn phát triển và sinh sản.', 'Disturbs growth and reproduction.'),
      C('c', 'harm', 'Bộ NST 44A + XXY (hội chứng Klinefelter)', 'Chromosome set 44A + XXY (Klinefelter syndrome)', 'Ảnh hưởng phát triển và sinh sản.', 'Affects development and fertility.'),
      C('d', 'use', 'Dưa hấu tam bội không hạt', 'Seedless triploid watermelon', 'Người trồng thu quả không hạt.', 'Growers get seedless fruit.'),
      C('e', 'use', 'Cây tứ bội có cơ quan sinh dưỡng to', 'Tetraploid plants with larger organs', 'Tăng sinh khối ở cây trồng.', 'More biomass in crops.'),
      C('f', 'use', 'Lặp đoạn tăng hoạt tính amylase ở đại mạch', 'Duplication raising amylase in barley', 'Có ích trong sản xuất bia.', 'Useful in brewing.')] });
  } };

  /* ======================================================================
     8. WIDGET BÀI 47 (nhạy cảm: dùng hình trung tính, không lưu dữ liệu cá nhân)
     ====================================================================== */
  const SYN = { down: ['hội chứng Down', 'Down syndrome'], edward: ['hội chứng Edwards', 'Edwards syndrome'], klinefelter: ['hội chứng Klinefelter', 'Klinefelter syndrome'], turner: ['hội chứng Turner', 'Turner syndrome'] };
  /* W47.1 – tính trạng ở người */
  SIMS['w47-trait'] = { vi: 'Tính trạng ở người', en: 'Human traits', intro: '', fn(body) {
    const T = [['Dạng tóc', 'Hair form', [['thẳng', 'straight'], ['gợn sóng', 'wavy'], ['xoăn', 'curly']]], ['Kiểu mí mắt', 'Eyelid type', [['một mí', 'monolid'], ['hai mí', 'double eyelid']]], ['Màu mắt', 'Eye colour', [['nâu sẫm', 'dark brown'], ['nâu nhạt', 'light brown'], ['xanh / xám', 'blue / grey']]], ['Dái tai', 'Earlobe', [['dính', 'attached'], ['rời', 'free']]]];
    const S = {};
    const lab = shell(body, 'Chọn kiểu hình của em ở từng tính trạng (không ghi lại, không gửi đi đâu). Mỗi tính trạng có nhiều kiểu hình; nhiều tính trạng do nhiều gene và môi trường cùng quy định.', 'Choose your own phenotype for each trait (nothing is saved or sent). Each trait has several phenotypes; many traits depend on several genes plus environment.',
      T.map((t, i) => '<div class="chl-row"><b>' + pr(t[0], t[1]) + '</b>' + t[2].map((o, j) => btn('data-t="' + i + ',' + j + '"', o[0], o[1])).join('') + '</div>').join('') + '<p class="chl-status" data-st role="status" aria-live="polite"></p>');
    lab.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; const [i, j] = b.dataset.t.split(',').map(Number); S[i] = j; $$('[data-t]', lab).forEach((x) => { const [a, c] = x.dataset.t.split(',').map(Number); if (a === i) x.classList.toggle('is-on', c === j); }); const n = Object.keys(S).length; say($('[data-st]', lab), true, 'Đã chọn ' + n + '/' + T.length + ' tính trạng. Ai cũng có bộ kiểu hình riêng; không có kiểu hình nào “tốt hơn”.', 'Chosen ' + n + '/' + T.length + ' traits. Everyone has their own set of phenotypes; none is “better”.'); });
    return {};
  } };

  /* W47.2 – bộ NST người */
  SIMS['w47-karyo'] = { vi: 'Bộ nhiễm sắc thể người', en: 'The human chromosome set', intro: '', fn(body) {
    const S = { c21: 2, c18: 2, sex: 'XX' };
    const lab = shell(body, 'Thay đổi số NST số 21, số 18 và NST giới tính để xem tổng số NST và tên hội chứng tương ứng. Đây là mô hình số lượng, không phải hình ảnh người bệnh.', 'Change the number of chromosomes 21 and 18 and the sex chromosomes to see the total and the matching syndrome. This is a counting model, not a picture of patients.',
      '<div class="chl-row"><b>' + pr('NST số 21', 'Chromosome 21') + '</b>' + [1, 2, 3].map((n) => btn('data-c21="' + n + '"', String(n), String(n))).join('') + '</div><div class="chl-row"><b>' + pr('NST số 18', 'Chromosome 18') + '</b>' + [2, 3].map((n) => btn('data-c18="' + n + '"', String(n), String(n))).join('') + '</div><div class="chl-row"><b>' + pr('NST giới tính', 'Sex chromosomes') + '</b>' + ['XX', 'XY', 'XXY', 'X', 'XXX', 'XYY'].map((s) => btn('data-sx="' + s + '"', s, s)).join('') + '</div><div data-out></div>');
    const draw = () => {
      const k = E.humanKaryo(S); $$('[data-c21]', lab).forEach((b) => b.classList.toggle('is-on', +b.dataset.c21 === S.c21)); $$('[data-c18]', lab).forEach((b) => b.classList.toggle('is-on', +b.dataset.c18 === S.c18)); $$('[data-sx]', lab).forEach((b) => b.classList.toggle('is-on', b.dataset.sx === S.sex));
      const nm = k.name ? SYN[k.name] : (k.total === 46 && !k.name ? ['bộ NST bình thường', 'a typical chromosome set'] : ['tổ hợp khác (chưa gọi tên trong bài)', 'another combination (not named in this lesson)']);
      $('[data-out]', lab).innerHTML = '<p>' + pr('Tổng số NST: <b>' + k.total + '</b>. Kí hiệu: <b>' + k.formula + '</b>. Tên gọi: <b>' + nm[0] + '</b>.', 'Total: <b>' + k.total + '</b>. Symbol: <b>' + k.formula + '</b>. Name: <b>' + nm[1] + '</b>.') + '</p>';
    };
    lab.addEventListener('click', (e) => { const a = e.target.closest('[data-c21]'), b = e.target.closest('[data-c18]'), c = e.target.closest('[data-sx]'); if (a) S.c21 = +a.dataset.c21; else if (b) S.c18 = +b.dataset.c18; else if (c) S.sex = c.dataset.sx; else return; draw(); });
    draw(); return {};
  } };

  /* W47.3 – phân loại bệnh / tật / hội chứng */
  SIMS['w47-class'] = { vi: 'Bệnh, tật hay hội chứng?', en: 'Disease, abnormality or syndrome?', intro: '', fn(body) {
    const C = (id, z, vi, en) => ({ id, z, vi, en, why: ['Phân loại theo định nghĩa trong bài.', 'Classified by the lesson’s definitions.'] });
    return sortGame(body, { hv: 'Kéo từng tên vào đúng nhóm: bệnh (rối loạn chức năng), tật (bất thường hình thái) hoặc hội chứng (nhiều biểu hiện).', he: 'Drag each name to its group: disease (organ-function disorder), abnormality (change of form) or syndrome (many signs).', zones: [{ id: 'be', vi: 'Bệnh di truyền', en: 'Genetic disease' }, { id: 'ta', vi: 'Tật di truyền', en: 'Genetic abnormality' }, { id: 'hc', vi: 'Hội chứng', en: 'Syndrome' }], cards: [
      C('a', 'be', 'Bạch tạng', 'Albinism'), C('b', 'be', 'Câm điếc bẩm sinh', 'Congenital deafness'), C('c', 'ta', 'Hở khe môi, hàm', 'Cleft lip and palate'), C('d', 'ta', 'Thừa hoặc dính ngón tay, ngón chân', 'Extra or joined fingers and toes'), C('e', 'hc', 'Hội chứng Down', 'Down syndrome'), C('f', 'hc', 'Hội chứng Turner', 'Turner syndrome'), C('g', 'hc', 'Hội chứng Klinefelter', 'Klinefelter syndrome')] });
  } };

  /* W47.4 – bạch tạng: ô Punnett */
  SIMS['w47-albino'] = { vi: 'Bạch tạng: ô Punnett', en: 'Albinism: Punnett square', intro: '', fn(body) {
    const S = { a: 'Aa', b: 'Aa' };
    const lab = shell(body, 'Chọn kiểu gene của hai người bố mẹ trong một gia đình tưởng tượng (A: bình thường, a: bạch tạng, gene lặn trên NST thường). Xem xác suất kiểu gene và kiểu hình ở con.', 'Choose the genotypes of two parents in an imaginary family (A: typical, a: albinism, recessive autosomal gene). See offspring probabilities.',
      '<div class="chl-row"><b>' + pr('Bố', 'Father') + '</b>' + ['AA', 'Aa', 'aa'].map((g) => btn('data-p1="' + g + '"', g, g)).join('') + '</div><div class="chl-row"><b>' + pr('Mẹ', 'Mother') + '</b>' + ['AA', 'Aa', 'aa'].map((g) => btn('data-p2="' + g + '"', g, g)).join('') + '</div><div data-out></div>');
    const draw = () => {
      $$('[data-p1]', lab).forEach((b) => b.classList.toggle('is-on', b.dataset.p1 === S.a)); $$('[data-p2]', lab).forEach((b) => b.classList.toggle('is-on', b.dataset.p2 === S.b));
      const m = E.mendel1(S.a, S.b), pc = (x) => nf(x * 100, 1) + '%';
      const sq = '<table><tr><th></th><th>' + S.b[0] + '</th><th>' + S.b[1] + '</th></tr>' + [0, 1].map((i) => '<tr><th>' + S.a[i] + '</th>' + [0, 1].map((j) => '<td>' + [S.a[i], S.b[j]].sort().join('') + '</td>').join('') + '</tr>').join('') + '</table>';
      $('[data-out]', lab).innerHTML = '<div class="chl-wrap">' + sq + '</div><p>' + pr('AA: ' + pc(m.prob.AA) + ' · Aa: ' + pc(m.prob.Aa) + ' · aa: ' + pc(m.prob.aa) + '. Con bạch tạng (aa): <b>' + pc(m.pAffected) + '</b>; con có kiểu hình bình thường: <b>' + pc(1 - m.pAffected) + '</b>.', 'AA: ' + pc(m.prob.AA) + ' · Aa: ' + pc(m.prob.Aa) + ' · aa: ' + pc(m.prob.aa) + '. Albinism (aa): <b>' + pc(m.pAffected) + '</b>; typical phenotype: <b>' + pc(1 - m.pAffected) + '</b>.') + '</p><p class="chl-note">' + pr('Xác suất áp dụng cho từng lần sinh, các lần sinh độc lập nhau. Đây là mô hình học tập, không thay tư vấn di truyền.', 'The probability applies to each birth independently. A learning model, not genetic counselling.') + '</p>';
    };
    lab.addEventListener('click', (e) => { const a = e.target.closest('[data-p1]'), b = e.target.closest('[data-p2]'); if (a) S.a = a.dataset.p1; else if (b) S.b = b.dataset.p2; else return; draw(); });
    draw(); return {};
  } };

  /* W47.5 – câm điếc: NST thường hay NST X (mở rộng) */
  SIMS['w47-deaf'] = { vi: 'Câm điếc bẩm sinh: gene ở đâu?', en: 'Congenital deafness: where is the gene?', intro: '', fn(body) {
    const S = { mode: 'auto', a: 'Aa', b: 'Aa', mom: 'XAXa', dad: 'XAY' };
    const lab = shell(body, 'Sách nêu gene gây bệnh có thể nằm trên NST thường hoặc NST X. So sánh kết quả hai cách (tình huống tưởng tượng, a là allele lặn).', 'The lesson says disease genes may lie on autosomes or the X chromosome. Compare both cases (imaginary families, a is the recessive allele).',
      '<div class="chl-row">' + btn('data-mode="auto"', 'Gene trên NST thường', 'Autosomal gene') + btn('data-mode="x"', 'Gene lặn trên NST X', 'Recessive X-linked gene') + '</div><div data-ctl></div><div data-out></div>', true);
    const draw = () => {
      $$('[data-mode]', lab).forEach((b) => b.classList.toggle('is-on', b.dataset.mode === S.mode));
      if (S.mode === 'auto') { $('[data-ctl]', lab).innerHTML = '<div class="chl-row"><b>' + pr('Bố', 'Father') + '</b>' + ['AA', 'Aa', 'aa'].map((g) => btn('data-a="' + g + '"', g, g, S.a === g ? 'is-on' : '')).join('') + '<b>' + pr('Mẹ', 'Mother') + '</b>' + ['AA', 'Aa', 'aa'].map((g) => btn('data-b="' + g + '"', g, g, S.b === g ? 'is-on' : '')).join('') + '</div>'; const m = E.mendel1(S.a, S.b); $('[data-out]', lab).innerHTML = '<p>' + pr('Con (cả trai và gái) mắc bệnh: <b>' + nf(m.pAffected * 100, 1) + '%</b>.', 'Children (sons and daughters alike) affected: <b>' + nf(m.pAffected * 100, 1) + '%</b>.') + '</p>'; }
      else { $('[data-ctl]', lab).innerHTML = '<div class="chl-row"><b>' + pr('Mẹ', 'Mother') + '</b>' + ['XAXA', 'XAXa', 'XaXa'].map((g) => btn('data-mom="' + g + '"', g, g, S.mom === g ? 'is-on' : '')).join('') + '<b>' + pr('Bố', 'Father') + '</b>' + ['XAY', 'XaY'].map((g) => btn('data-dad="' + g + '"', g, g, S.dad === g ? 'is-on' : '')).join('') + '</div>'; const x = E.xlinked(S.mom, S.dad); $('[data-out]', lab).innerHTML = '<p>' + pr('Con trai mắc bệnh: <b>' + nf(100 * x.sonAff / x.sons, 0) + '%</b>; con gái mắc bệnh: <b>' + nf(100 * x.daughterAff / x.daughters, 0) + '%</b>.', 'Sons affected: <b>' + nf(100 * x.sonAff / x.sons, 0) + '%</b>; daughters affected: <b>' + nf(100 * x.daughterAff / x.daughters, 0) + '%</b>.') + '</p><p class="chl-note">' + pr('Gene trên X khiến tỉ lệ ở con trai và con gái có thể khác nhau, còn gene trên NST thường thì như nhau.', 'An X-linked gene can give different rates in sons and daughters; an autosomal gene gives the same.') + '</p>'; }
    };
    lab.addEventListener('click', (e) => { const m = e.target.closest('[data-mode]'), a = e.target.closest('[data-a]'), b = e.target.closest('[data-b]'), mo = e.target.closest('[data-mom]'), da = e.target.closest('[data-dad]'); if (m) S.mode = m.dataset.mode; else if (a) S.a = a.dataset.a; else if (b) S.b = b.dataset.b; else if (mo) S.mom = mo.dataset.mom; else if (da) S.dad = da.dataset.dad; else return; draw(); });
    draw(); return {};
  } };

  /* W47.6 – bàn thí nghiệm tác nhân gây đột biến */
  SIMS['w47-mutagen'] = { vi: 'Tác nhân gây đột biến', en: 'Mutagens', intro: '', fn(body) {
    const P = { f: 3 };
    const lab = shell(body, 'Phần 1: kéo biện pháp vào cột phù hợp. Phần 2: mô hình minh hoạ, tần số đột biến nền được đặt giả định rồi nhân với mức ô nhiễm; không phải số đo thật.', 'Part 1: drag each measure to a column. Part 2: an illustrative model; a made-up background rate is multiplied by a pollution factor. It is not a real measurement.', '<div data-sort></div><hr>' + ctl('f', 'Mức tác nhân (nhân với mức nền)', 'Exposure factor (× background)', 1, 10, 1, 3) + '<div data-out></div>', true);
    const C = (id, z, vi, en) => ({ id, z, vi, en, why: ['Thay đổi mức tiếp xúc tác nhân.', 'It changes the level of exposure.'] });
    sortGame($('[data-sort]', lab), { hv: '', he: '', zones: [{ id: 'low', vi: 'Giảm nguy cơ', en: 'Lowers risk' }, { id: 'high', vi: 'Làm tăng nguy cơ', en: 'Raises risk' }], cards: [C('a', 'low', 'Dùng thuốc trừ sâu đúng hướng dẫn, ưu tiên biện pháp sinh học', 'Use pesticides as directed and prefer biological control'), C('b', 'low', 'Xử lí chất thải công nghiệp trước khi thải ra môi trường', 'Treat industrial waste before release'), C('c', 'low', 'Hạn chế chụp X-quang không cần thiết', 'Avoid unnecessary X-rays'), C('d', 'high', 'Đốt hoặc xả chất thải hoá học bừa bãi', 'Burn or dump chemical waste carelessly'), C('e', 'high', 'Lạm dụng thuốc diệt cỏ hoá học', 'Overuse chemical herbicides'), C('f', 'low', 'Che chắn và bảo vệ khi làm việc gần nguồn phóng xạ', 'Shield and protect yourself near radiation sources')] });
    const draw = () => { const base = 1e-4, n = 100000, p = Math.min(1, base * P.f), c = Math.round(E.simulateRisk(1, 10, 3).pairs * 0 + n * p), r = E.rng(11 + P.f); let obs = 0; for (let i = 0; i < n; i++) if (r() < p) obs++; $('[data-out]', lab).innerHTML = '<p>' + pr('Trong ' + nf(n) + ' bản sao gene giả định: kì vọng ≈ <b>' + nf(c) + '</b> đột biến; mô phỏng cho <b>' + nf(obs) + '</b>.', 'Out of ' + nf(n) + ' imagined gene copies: expected ≈ <b>' + nf(c) + '</b> mutations; the simulation gives <b>' + nf(obs) + '</b>.') + '</p>'; };
    bindCtl(lab, P, draw); draw(); return {};
  } };

  /* W47.7 – kế hoạch hoá gia đình: ghép tiêu chí với cơ sở */
  SIMS['w47-plan'] = { vi: 'Kế hoạch hoá gia đình', en: 'Family planning', intro: '', fn(body) {
    const C = (id, z, vi, en, wv, we) => ({ id, z, vi, en, why: [wv, we] });
    return sortGame(body, { hv: 'Kéo từng tiêu chí hôn nhân và sinh đẻ vào cơ sở khoa học phù hợp.', he: 'Drag each marriage and family criterion onto its matching scientific basis.', zones: [{ id: 'gene', vi: 'Giảm nguy cơ bệnh, tật di truyền', en: 'Lowers genetic disease risk' }, { id: 'sex', vi: 'Giữ cân bằng giới tính, bình đẳng', en: 'Keeps sex balance and equality' }, { id: 'age', vi: 'Phù hợp tuổi sinh sản và sức khoẻ', en: 'Fits reproductive age and health' }], cards: [
      C('a', 'gene', 'Cấm kết hôn giữa những người có họ trong phạm vi ba đời', 'No marriage between relatives within three generations', 'Giảm tần số đồng hợp lặn có hại.', 'Cuts harmful homozygous recessive cases.'),
      C('b', 'sex', 'Hôn nhân một vợ một chồng', 'One husband and one wife', 'Tỉ lệ nam : nữ khi sinh xấp xỉ 1 : 1.', 'Births are near 1 : 1 male to female.'),
      C('c', 'sex', 'Không lựa chọn giới tính thai nhi', 'No selection of foetus sex', 'Tránh mất cân bằng giới tính.', 'Avoids sex imbalance.'),
      C('d', 'age', 'Độ tuổi kết hôn nam từ đủ 20, nữ từ đủ 18', 'Marriage age: men at least 20, women at least 18', 'Cơ thể và tâm lí đã phát triển.', 'Body and mind are developed.'),
      C('e', 'age', 'Người mẹ không nên sinh con sau 35 tuổi', 'Mothers are advised not to give birth after 35', 'Nguy cơ bất thường NST ở con tăng theo tuổi mẹ.', 'Chromosome risk for the child rises with maternal age.')] });
  } };

  /* W47.8 – lựa chọn giới tính: giáo dục, không hướng dẫn */
  SIMS['w47-sex'] = { vi: 'Vì sao không lựa chọn giới tính?', en: 'Why not select sex?', intro: '', fn(body) {
    const P = { pct: 30, n: 1000 };
    const lab = shell(body, 'Mô hình giáo dục về hậu quả xã hội, không hướng dẫn cách thực hiện. Trước hết, mô phỏng tỉ lệ giới tính tự nhiên; sau đó xem điều gì xảy ra nếu một số gia đình ưu tiên con trai.', 'An educational model about social consequences, with no instructions on how to do it. First simulate natural sex ratios, then see what happens if some families prefer sons.',
      '<div class="chl-row">' + btn('data-sim', 'Mô phỏng 1000 ca sinh tự nhiên', 'Simulate 1,000 natural births', 'chl-btn--pri') + '</div><div data-nat></div><hr>' + ctl('pct', 'Tỉ lệ gia đình ưu tiên con trai (%)', 'Families preferring sons (%)', 0, 60, 5, 30) + '<div data-out></div><p class="chl-note">' + pr('Mô hình đơn giản: mỗi nhóm 100 cặp vợ chồng; nhóm ưu tiên dừng sinh khi có con trai. Con số chỉ minh hoạ xu hướng.', 'Simple model: 100 couples; preferring families stop after a son. Numbers only illustrate a trend.') + '</p><div class="chl-row">' + btn('data-ref="1"', 'Em tôn trọng bình đẳng giới', 'I respect gender equality') + btn('data-ref="2"', 'Em chia sẻ kiến thức để thay đổi quan niệm', 'I share knowledge to change attitudes') + '</div><p class="chl-status" data-st role="status" aria-live="polite"></p>', true);
    const nat = () => { const r = E.rng(5), N = 1000; let b = 0; for (let i = 0; i < N; i++) if (r() < 0.5) b++; $('[data-nat]', lab).innerHTML = '<p>' + pr('Trai: ' + b + ' · Gái: ' + (N - b) + ' → gần 1 : 1 vì tinh trùng X và Y bằng nhau.', 'Boys: ' + b + ' · Girls: ' + (N - b) + ' → near 1 : 1 because X and Y sperm are equally frequent.') + '</p>'; };
    const draw = () => { const f = P.pct / 100, nb = 100; let boys = 0, girls = 0; const r = E.rng(21 + P.pct); for (let i = 0; i < nb; i++) { if (r() < f) { let g = 0; while (true) { if (r() < 0.5) { boys++; break; } g++; if (g > 8) break; } girls += g; } else { if (r() < 0.5) boys++; else girls++; } } const lack = Math.max(0, boys - girls); $('[data-out]', lab).innerHTML = '<p>' + pr('Sau một thế hệ trong mô hình: trai ≈ <b>' + boys + '</b>, gái ≈ <b>' + girls + '</b>. Với chọn lựa có ý đồ, tỉ lệ có thể lệch mạnh, kèm gánh nặng sức khoẻ cho phụ nữ và nhiều người khó lập gia đình.', 'After one generation in the model: boys ≈ <b>' + boys + '</b>, girls ≈ <b>' + girls + '</b>. Deliberate selection can skew this strongly, with health burdens for women and many unable to marry.') + '</p>'; };
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-sim]')) nat(); else if (e.target.closest('[data-ref]')) say($('[data-st]', lab), true, 'Cảm ơn em. Pháp luật nước ta nghiêm cấm lựa chọn giới tính thai nhi; mỗi người đều có giá trị như nhau.', 'Thank you. Vietnamese law forbids selecting a foetus’s sex; every person has equal worth.'); });
    bindCtl(lab, P, draw); draw(); return {};
  } };

  /* W47.9 – điều tra địa phương (Bảng 47.1, 47.2) — dữ liệu chỉ lưu trong trình duyệt này */
  SIMS['w47-local'] = { vi: 'Điều tra địa phương', en: 'Local survey', intro: '', fn(body) {
    const KEY = 'local47', get = () => store.get(KEY, { dis: [], marry: { m: '', f: '' } });
    const lab = shell(body, 'Ghi kết quả điều tra vào Bảng 47.1 và 47.2. Chỉ nhập số liệu chung của địa phương, không nhập tên hay thông tin của bất kì người nào. Dữ liệu chỉ nằm trong trình duyệt này và không gửi đi đâu.', 'Record your survey in Tables 47.1 and 47.2. Enter only general local figures, never names or details of any person. Data stays in this browser and is never sent anywhere.',
      '<h4>' + pr('Bảng 47.1 – bệnh di truyền ở địa phương', 'Table 47.1 – local genetic diseases') + '</h4><div class="chl-wrap" data-t1></div><div class="chl-row"><input type="text" data-name maxlength="40" placeholder="Tên bệnh / disease" aria-label="Tên bệnh / disease name" style="min-height:44px"><input type="number" data-cases min="0" placeholder="Số ca" aria-label="Số ca / cases" style="width:6em;min-height:44px"><input type="number" data-pop min="1" placeholder="Dân số khảo sát" aria-label="Dân số khảo sát / population surveyed" style="width:9em;min-height:44px">' + btn('data-add', 'Thêm dòng', 'Add row') + btn('data-clear', 'Xoá hết', 'Clear all') + '</div><h4>' + pr('Bảng 47.2 – độ tuổi kết hôn', 'Table 47.2 – marriage age') + '</h4><div class="chl-row"><label>' + pr('Tuổi trung bình khi kết hôn của nam', 'Average age at marriage, men') + ' <input type="number" data-am min="10" max="60" style="width:5em;min-height:44px"></label><label>' + pr('của nữ', 'women') + ' <input type="number" data-af min="10" max="60" style="width:5em;min-height:44px"></label></div><div data-t2></div><p class="chl-status" data-st role="status" aria-live="polite"></p>');
    const st = $('[data-st]', lab);
    const draw = () => {
      const d = get(); $('[data-t1]', lab).innerHTML = d.dis.length ? '<table><tr><th>' + pr('Bệnh', 'Disease') + '</th><th>' + pr('Số ca', 'Cases') + '</th><th>' + pr('Dân số', 'Population') + '</th><th>' + pr('Tỉ lệ', 'Rate') + '</th></tr>' + d.dis.map((r) => '<tr><td>' + esc(r.n) + '</td><td>' + nf(r.c) + '</td><td>' + nf(r.p) + '</td><td>' + nf(100 * r.c / r.p, 2) + '%</td></tr>').join('') + '</table>' : '<p class="chl-note">' + pr('Chưa có dòng nào.', 'No rows yet.') + '</p>';
      const am = +d.marry.m, af = +d.marry.f; $('[data-am]', lab).value = d.marry.m; $('[data-af]', lab).value = d.marry.f;
      $('[data-t2]', lab).innerHTML = am && af ? '<p>' + pr('Quy định của luật: nam từ đủ 20, nữ từ đủ 18. Địa phương: nam ' + am + (am >= 20 ? ' (phù hợp)' : ' (thấp hơn quy định)') + ', nữ ' + af + (af >= 18 ? ' (phù hợp)' : ' (thấp hơn quy định)') + '.', 'Law: men at least 20, women at least 18. Local: men ' + am + ', women ' + af + '.') + '</p>' : '';
    };
    lab.addEventListener('click', (e) => {
      if (e.target.closest('[data-add]')) { const n = $('[data-name]', lab).value.trim().slice(0, 40), c = +$('[data-cases]', lab).value, p = +$('[data-pop]', lab).value; if (!n || !(c >= 0) || !(p > 0) || c > p) { say(st, false, 'Nhập tên bệnh, số ca (≥ 0) và dân số (> 0, không nhỏ hơn số ca).', 'Enter a disease name, cases (≥ 0) and population (> 0, not smaller than cases).'); return; } const d = get(); d.dis.push({ n, c, p }); store.set(KEY, d); $('[data-name]', lab).value = ''; say(st, true, 'Đã thêm.', 'Added.'); draw(); }
      else if (e.target.closest('[data-clear]')) { store.set(KEY, { dis: [], marry: { m: '', f: '' } }); say(st, null, ''); draw(); }
    });
    lab.addEventListener('input', (e) => { if (e.target.matches('[data-am],[data-af]')) { const d = get(); d.marry.m = $('[data-am]', lab).value; d.marry.f = $('[data-af]', lab).value; store.set(KEY, d); const am = +d.marry.m, af = +d.marry.f; $('[data-t2]', lab).innerHTML = am && af ? '<p>' + pr('Quy định: nam từ đủ 20, nữ từ đủ 18. Địa phương: nam ' + am + ', nữ ' + af + '.', 'Law: men 20+, women 18+. Local: men ' + am + ', women ' + af + '.') + '</p>' : ''; } });
    draw(); return {};
  } };

  /* W47.10 – bảng 47.3: khám phá xác suất theo số đời */
  SIMS['w47-risk'] = { vi: 'Hôn nhân gần: xác suất theo số đời', en: 'Close marriage: probability by generations', intro: '', fn(body) {
    const S = { seen: {} }, P = { k: 1, n: 20000 };
    const lab = shell(body, 'Kéo k (số đời khoảng cách giữa hai người có chung tổ tiên, 1–5). Xem xác suất con đồng hợp lặn theo mô hình sách, rồi mô phỏng ngẫu nhiên để kiểm tra.', 'Drag k (generations between two people with a common ancestor, 1–5). See the probability of a homozygous recessive child in the book’s model, then run a random simulation to check.',
      ctl('k', 'Số đời khoảng cách k', 'Generations apart k', 1, 5, 1, 1) + ctl('n', 'Số cặp mô phỏng', 'Simulated pairs', 1000, 100000, 1000, 20000) + '<div class="chl-row">' + btn('data-go', 'Mô phỏng', 'Simulate', 'chl-btn--pri') + '</div><div data-out></div><p class="chl-status" data-st role="status" aria-live="polite"></p>', true);
    const st = $('[data-st]', lab), out = $('[data-out]', lab);
    const show = (sim) => {
      const f = E.riskFraction(P.k), cp = E.riskComputed(P.k) * 100, bk = E.riskBook(P.k) * 100, diff = Math.abs(Math.round(cp * 100) / 100 - bk) > 0.0051;
      out.innerHTML = '<table><tr><th>k</th><th>' + pr('Phân số tính', 'Computed fraction') + '</th><th>' + pr('Tính (%)', 'Computed (%)') + '</th><th>' + pr('Sách in (%)', 'Book (%)') + '</th></tr><tr><td>' + P.k + '</td><td>1/' + f.den + '</td><td>' + nf(cp, 2) + '</td><td>' + nf(bk, 2) + '</td></tr></table>' + (diff ? '<p class="chl-status bad">' + pr('Số in trong sách (' + nf(bk, 2) + '%) khác số tính (' + nf(cp, 2) + '%). 1/64 = 1,56%, nên có thể sách in nhầm. Em hỏi thầy cô nhé.', 'The book’s figure (' + nf(bk, 2) + '%) differs from the computed one (' + nf(cp, 2) + '%). 1/64 = 1.56%, so this may be a misprint. Ask your teacher.') + '</p>' : '') + (sim ? '<p>' + pr('Mô phỏng ' + nf(sim.pairs) + ' cặp: cả hai mang allele lặn ở ' + nf(sim.both) + ' cặp ≈ <b>' + nf(sim.rateBook * 100, 2) + '%</b> (mô hình sách). Nếu nhân thêm ¼ (hai người mang đều là dị hợp sinh con aa) ≈ <b>' + nf(sim.rateExt * 100, 2) + '%</b> (mở rộng).', 'Simulated ' + nf(sim.pairs) + ' pairs: both carry the allele in ' + nf(sim.both) + ' ≈ <b>' + nf(sim.rateBook * 100, 2) + '%</b> (book model). With a further ¼ ≈ <b>' + nf(sim.rateExt * 100, 2) + '%</b> (extension).') + '</p>' : '');
      S.seen[P.k] = true; if ([1, 2, 3, 4, 5].every((x) => S.seen[x])) award('chl-phahe');
    };
    bindCtl(lab, P, () => show(null));
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-go]')) { show(E.simulateRisk(P.k, P.n, 100 + P.k)); say(st, true, 'Mô phỏng chỉ gần đúng; kết quả dao động quanh giá trị lí thuyết.', 'A simulation is approximate and fluctuates around the theoretical value.'); } });
    show(null); return { state: S };
  } };

  /* W47.11 – phòng thí nghiệm di truyền người */
  SIMS['w47-lab'] = { vi: 'Phòng thí nghiệm di truyền người', en: 'Human genetics lab', intro: '', fn(body) {
    const S = { tab: 'det', di: 0, ds: 0, ci: 0, cs: 0, ri: 0, rs: 0 };
    const CASES = [{ o: { c21: 3 }, a: 'down' }, { o: { sex: 'X' }, a: 'turner' }, { o: { sex: 'XXY' }, a: 'klinefelter' }, { o: { c18: 3 }, a: 'edward' }, { o: { c21: 3, sex: 'XY' }, a: 'down' }];
    const FAM = [['Aa', 'Aa'], ['Aa', 'aa'], ['AA', 'Aa']].map((g) => ({ g, ans: E.mendel1(g[0], g[1]).pAffected }));
    const REV = [['Bộ NST 44A + X là hội chứng nào?', 'Which syndrome has 44A + X?', 'turner', ['down', 'klinefelter', 'edward']], ['2n = 8, thể tam bội 3n có bao nhiêu NST?', 'For 2n = 8, how many chromosomes in a triploid 3n?', String(E.polyploidTotal(8, 3)), ['8', '16', '32']], ['Aa × Aa: xác suất con aa (%)?', 'Aa × Aa: probability of aa (%)?', '25', ['50', '75', '12,5']], ['k = 2: xác suất theo mô hình Bảng 47.3 (phân số)?', 'k = 2: model probability (fraction)?', '1/8', ['1/4', '1/16', '1/32']]];
    const lab = shell(body, 'Ba trạm: nhận diện bộ NST bất thường, tư vấn gia đình tưởng tượng và ôn tập chương. Tất cả chỉ là tình huống học tập.', 'Three stations: identify unusual chromosome sets, advise an imaginary family, and a chapter review. All are learning scenarios.',
      '<div class="chl-row">' + [['det', 'Thám tử NST', 'Chromosome detective'], ['cou', 'Nhà tư vấn tưởng tượng', 'Imaginary adviser'], ['rev', 'Ôn tập chương', 'Chapter review']].map((t) => btn('data-tab="' + t[0] + '"', t[1], t[2])).join('') + '</div><div data-pane></div><p class="chl-status" data-st role="status" aria-live="polite"></p>');
    const st = $('[data-st]', lab), pane = $('[data-pane]', lab);
    const draw = () => {
      $$('[data-tab]', lab).forEach((b) => b.classList.toggle('is-on', b.dataset.tab === S.tab));
      if (S.tab === 'det') { if (S.di >= CASES.length) { pane.innerHTML = '<p><b>' + pr('Đúng ' + S.ds + '/' + CASES.length, 'Correct ' + S.ds + '/' + CASES.length) + '</b></p>' + btn('data-rd', 'Làm lại', 'Again'); return; } const k = E.humanKaryo(CASES[S.di].o), opts = shuffle(['down', 'turner', 'klinefelter', 'edward'], 9 + S.di); pane.innerHTML = '<p>' + pr('Ca ' + (S.di + 1) + ': bộ NST có <b>' + k.total + '</b> NST, kí hiệu <b>' + k.formula + '</b>' + (k.c21 === 3 ? ', thừa NST số 21' : k.c18 === 3 ? ', thừa NST số 18' : '') + '. Đây là hội chứng nào?', 'Case ' + (S.di + 1) + ': <b>' + k.total + '</b> chromosomes, symbol <b>' + k.formula + '</b>' + (k.c21 === 3 ? ', extra chromosome 21' : k.c18 === 3 ? ', extra chromosome 18' : '') + '. Which syndrome?') + '</p><div class="chl-row">' + opts.map((o) => btn('data-da="' + o + '"', SYN[o][0], SYN[o][1])).join('') + '</div>'; }
      else if (S.tab === 'cou') { if (S.ci >= FAM.length) { pane.innerHTML = '<p><b>' + pr('Đúng ' + S.cs + '/' + FAM.length, 'Correct ' + S.cs + '/' + FAM.length) + '</b></p>' + btn('data-rc', 'Làm lại', 'Again'); return; } const f = FAM[S.ci]; pane.innerHTML = '<p class="chl-note">' + pr('Tình huống tưởng tượng, không phải người thật và không thay tư vấn di truyền.', 'An imaginary scenario, not real people, and not a substitute for genetic counselling.') + '</p><p>' + pr('Gia đình ' + (S.ci + 1) + ': bố ' + f.g[0] + ', mẹ ' + f.g[1] + ' (a gây bệnh lặn trên NST thường). Xác suất một người con mắc bệnh?', 'Family ' + (S.ci + 1) + ': father ' + f.g[0] + ', mother ' + f.g[1] + ' (a is a recessive autosomal disease allele). Probability that a child is affected?') + '</p><div class="chl-row">' + shuffle(['0', '25', '50', '100'], 4 + S.ci).map((o) => btn('data-ca="' + o + '"', o + '%', o + '%')).join('') + '</div>'; }
      else { if (S.ri >= REV.length) { pane.innerHTML = '<p><b>' + pr('Đúng ' + S.rs + '/' + REV.length, 'Correct ' + S.rs + '/' + REV.length) + '</b></p>' + btn('data-rr', 'Làm lại', 'Again'); return; } const q = REV[S.ri]; pane.innerHTML = '<p>' + pr(q[0], q[1]) + '</p><div class="chl-row">' + shuffle([q[2]].concat(q[3]), 6 + S.ri).map((o) => btn('data-ra="' + o + '"', SYN[o] ? SYN[o][0] : o, SYN[o] ? SYN[o][1] : o)).join('') + '</div>'; }
    };
    lab.addEventListener('click', (e) => {
      const t = e.target.closest('[data-tab]'), da = e.target.closest('[data-da]'), ca = e.target.closest('[data-ca]'), ra = e.target.closest('[data-ra]');
      if (t) { S.tab = t.dataset.tab; say(st, null, ''); draw(); }
      else if (da) { const ok = da.dataset.da === CASES[S.di].a; if (ok) S.ds++; say(st, ok, ok ? 'Đúng!' : 'Chưa đúng. Đáp án: ' + SYN[CASES[S.di].a][0] + '.', ok ? 'Correct!' : 'Not quite: ' + SYN[CASES[S.di].a][1] + '.'); S.di++; if (S.di >= CASES.length && S.ds === CASES.length) award('chl-tham-tu'); draw(); }
      else if (ca) { const f = FAM[S.ci], ok = Math.abs(+ca.dataset.ca - f.ans * 100) < 0.01; if (ok) S.cs++; say(st, ok, ok ? 'Đúng!' : 'Chưa đúng. Đáp án ' + nf(f.ans * 100, 0) + '%.', ok ? 'Correct!' : 'Not quite: ' + nf(f.ans * 100, 0) + '%.'); S.ci++; if (S.ci >= FAM.length && S.cs === FAM.length) award('chl-tu-van'); draw(); }
      else if (ra) { const q = REV[S.ri], ok = ra.dataset.ra === q[2]; if (ok) S.rs++; say(st, ok, ok ? 'Đúng!' : 'Chưa đúng.', ok ? 'Correct!' : 'Not quite.'); S.ri++; draw(); }
      else if (e.target.closest('[data-rd]')) { S.di = 0; S.ds = 0; draw(); } else if (e.target.closest('[data-rc]')) { S.ci = 0; S.cs = 0; draw(); } else if (e.target.closest('[data-rr]')) { S.ri = 0; S.rs = 0; draw(); }
    });
    draw(); return { state: S };
  } };

  /* ======================================================================
     9. ĐĂNG KÝ, DANH MỤC, NHÃN MÔN HỌC CHO BẢNG THUẬT NGỮ, XUẤT API
     ====================================================================== */
  window.LabSims = window.LabSims || {};
  Object.keys(SIMS).forEach((k) => { if (!window.LabSims[k]) window.LabSims[k] = SIMS[k]; });

  (function patchCatalog() {
    const g = (D.grades || []).find((x) => x.slug === 'khtn-9'); if (!g || !g.topics) return;
    let t12 = g.topics.find((x) => /Chương XII\./.test(x.vi || ''));
    if (!t12) { t12 = { vi: 'Chương XII. Di truyền nhiễm sắc thể', en: 'Chapter XII. Chromosomal inheritance', lessons: [] }; g.topics.push(t12); }
    [['45', 'Di truyền liên kết', 'Linked inheritance'], ['46', 'Đột biến nhiễm sắc thể', 'Chromosomal mutations']].forEach((x) => { if (!t12.lessons.some((l) => l.content === 'khtn9-bai' + x[0])) t12.lessons.push({ slug: 'bai-' + x[0], number: x[0], vi: x[1], en: x[2], content: 'khtn9-bai' + x[0] }); });
    let t13 = g.topics.find((x) => /Chương XIII\./.test(x.vi || ''));
    if (!t13) { t13 = { vi: 'Chương XIII. Di truyền học với con người và đời sống', en: 'Chapter XIII. Human genetics and everyday life', lessons: [] }; g.topics.push(t13); }
    if (!t13.lessons.some((l) => l.content === 'khtn9-bai47')) t13.lessons.push({ slug: 'bai-47', number: '47', vi: 'Di truyền học với con người', en: 'Genetics and humans', content: 'khtn9-bai47' });
  })();

  /* Bảng Thuật ngữ: gắn nhãn môn (Toán / Tin học / KHTN…) cho mỗi mục để không nhầm các từ cùng gốc ở các môn khác nhau,
     ví dụ “median” (Toán: đường trung tuyến) và các từ gần giống trong KHTN. Chỉ thêm nhãn, không đổi nghĩa. */
  (function subjectTags() {
    const SUBJ = [[/^\s*Trong\s+To[áa]n/i, 'Toán', 'Math'], [/^\s*Trong\s+Tin\s*học/i, 'Tin học', 'ICT'], [/^\s*Trong\s+KHTN/i, 'KHTN', 'Science']];
    const tag = (li) => {
      if (li.dataset.subj) return; const w = li.querySelector('.gl__w'); if (!w) return; const k = w.getAttribute('data-key'), e = (D.glossary || {})[k]; if (!e) return;
      const s = SUBJ.find((x) => x[0].test(e.ctx || '')); li.dataset.subj = s ? s[1] : '-'; if (!s) return;
      const vi = li.querySelector('.gl__vi'); if (!vi || vi.querySelector('.gl__subj')) return;
      const b = document.createElement('span'); b.className = 'gl__subj'; b.textContent = s[1]; b.title = 'Môn / Subject: ' + s[1] + ' / ' + s[2]; b.style.cssText = 'display:inline-block;margin-right:6px;padding:0 6px;border-radius:99px;border:1px solid currentColor;font-size:.72em;font-weight:700;vertical-align:middle';
      vi.insertBefore(b, vi.firstChild);
    };
    const run = (root) => { (root.querySelectorAll ? root.querySelectorAll('.gl__i') : []).forEach(tag); };
    const start = () => { run(document); new MutationObserver((ms) => { ms.forEach((m) => { m.addedNodes.forEach((n) => { if (n.nodeType === 1) { if (n.matches && n.matches('.gl__i')) tag(n); else run(n); } }); }); }).observe(document.body, { childList: true, subtree: true }); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  })();

  const failures = E.selfTest();
  if (failures.length && window.console) console.warn('[chromo-lab16] selfTest thất bại:', failures);
  window.ChromoLab16 = {
    engine: E, sims: SIMS, version: 'dot16',
    hooks: {
      geneticTech: 'Bài 48 – công nghệ di truyền: dùng engine.mendel1 / engine.cross để minh hoạ tạo giống, liệu pháp gene; thêm sim mới qua window.LabSims.',
      evolution: 'Bài 49–51 – tiến hoá: đột biến là nguyên liệu; dùng engine.simulateRisk / sampleDist (PRNG tái lập) cho mô hình tần số allele.',
      addSyndrome: 'Thêm hội chứng: sửa E.humanKaryo (tên) và bảng SYN trong widget w47-karyo.',
      addPedigree: 'Thêm phả hệ: mở rộng E.BOOK_RISK và E.riskFraction.'
    }
  };
})();

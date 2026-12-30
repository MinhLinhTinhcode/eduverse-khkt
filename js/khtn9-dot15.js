/* EduVerse — Đợt 15: KHTN 9, Chương XII (Bài 42–44). Một tệp duy nhất: engine, giao diện, hình SVG, bài học, từ điển, widget. */
(function () {
  'use strict';
  /* ======================================================================
     1. ENGINE  (thuần tính toán, không đụng DOM) — ChromoLab.engine
     ====================================================================== */
  const E = {};
  E.rng = (seed) => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  /* Bảng 42.1 (số liệu đọc từ bản scan, đã đối chiếu: tr.183) */
  E.SPECIES = [
    { id: 'human', vi: 'Người', en: 'Human', n2: 46 }, { id: 'chimp', vi: 'Tinh tinh', en: 'Chimpanzee', n2: 48 },
    { id: 'chicken', vi: 'Gà', en: 'Chicken', n2: 78 }, { id: 'tomato', vi: 'Cà chua', en: 'Tomato', n2: 24 },
    { id: 'fly', vi: 'Ruồi giấm', en: 'Fruit fly', n2: 8 }, { id: 'pea', vi: 'Đậu Hà Lan', en: 'Pea', n2: 14 },
    { id: 'maize', vi: 'Ngô', en: 'Maize', n2: 20 }, { id: 'rice', vi: 'Lúa nước', en: 'Rice', n2: 24 },
    { id: 'cabbage', vi: 'Bắp cải', en: 'Cabbage', n2: 18 }
  ];
  E.species = (id) => E.SPECIES.find((s) => s.id === id);
  E.haploid = (n2) => { if (!(n2 > 0) || n2 % 2) throw new Error('2n phải là số chẵn dương'); return n2 / 2; };
  E.pairs = (n2) => E.haploid(n2);
  E.gameteTypes = (k) => Math.pow(2, k);                       // số loại giao tử của cơ thể có k cặp NST/gene dị hợp
  E.cellsAfter = (k) => Math.pow(2, k);                        // số tế bào sau k lần nguyên phân từ 1 tế bào
  E.divisionsFor = (cells) => Math.round(Math.log2(cells));    // ngược lại
  E.DNA_NM_PER_PAIR = 0.34;                                    // 3,4 Å/cặp (Bài 38) — giả thiết ghi rõ
  E.dnaLength = (pairs, nm) => (pairs == null ? 3e9 : pairs) * (nm == null ? E.DNA_NM_PER_PAIR : nm) * 1e-9;   // mét
  E.packRatio = (len, nuc) => (len == null ? E.dnaLength() : len) / (nuc == null ? 5e-6 : nuc);

  /* ---- mô hình NST ---- */
  const CENT = [0.5, 0.36, 0.2, 0.64, 0.1, 0.45];
  E.cenType = (p) => { const m = Math.min(p, 1 - p); return m >= 0.4 ? 'meta' : m >= 0.15 ? 'sub' : 'acro'; };   // tâm cân / lệch / mút
  E.shapeOf = (p) => ({ meta: 'X', sub: 'V', acro: 'I' })[E.cenType(p)];
  E.karyotype = (n2, seed) => {
    const k = E.pairs(n2), r = E.rng((seed || 7) * 131 + n2), out = [];
    for (let i = 0; i < k; i++) out.push({ pair: i, size: Math.round((60 - (36 * i) / Math.max(1, k - 1)) * 100) / 100, cent: CENT[Math.floor(r() * CENT.length)], bands: 1 + Math.floor(r() * 3) });
    return out;                                                // đã sắp từ lớn đến nhỏ
  };
  E.chrom = (kp, origin) => ({ id: kp.pair + (origin === 'M' ? 'm' : 'f'), pair: kp.pair, origin, size: kp.size, cent: kp.cent, bands: kp.bands, chromatids: 1 });
  E.cell = (kar) => { const a = []; kar.forEach((kp) => { a.push(E.chrom(kp, 'F'), E.chrom(kp, 'M')); }); return a; };
  E.replicate = (c) => { if (c.chromatids === 2) throw new Error('NST đã ở trạng thái kép'); return Object.assign({}, c, { chromatids: 2 }); };
  E.separate = (c) => { if (c.chromatids !== 2) throw new Error('NST đơn không tách được'); return [Object.assign({}, c, { chromatids: 1 }), Object.assign({}, c, { chromatids: 1 })]; };
  E.homologous = (a, b) => a.id !== b.id && a.pair === b.pair;
  E.ploidy = (cell) => {
    const cnt = {}; cell.forEach((c) => { cnt[c.pair] = (cnt[c.pair] || 0) + 1; });
    const v = Object.keys(cnt).map((k) => cnt[k]);
    return v.length && v.every((x) => x === 2) ? '2n' : v.length && v.every((x) => x === 1) ? 'n' : 'khac';
  };
  E.countsOf = (cell) => { const nst = cell.length, kep = cell.filter((c) => c.chromatids === 2).length; return { nst, chromatids: nst + kep, dna: nst + kep }; };

  /* ---- máy phân bào: bất biến từng kì (n2 = 2n) ---- */
  E.MIT = ['I0', 'I1', 'P', 'M', 'A', 'T', 'C'];
  E.MEI = ['I0', 'I1', 'P1', 'M1', 'A1', 'T1', 'P2', 'M2', 'A2', 'T2'];
  E.STAGE_NAME = {
    I0: { vi: 'Kì trung gian (trước nhân đôi)', en: 'Interphase (before replication)' }, I1: { vi: 'Kì trung gian (đã nhân đôi NST)', en: 'Interphase (chromosomes replicated)' },
    P: { vi: 'Kì đầu', en: 'Prophase' }, M: { vi: 'Kì giữa', en: 'Metaphase' }, A: { vi: 'Kì sau', en: 'Anaphase' }, T: { vi: 'Kì cuối', en: 'Telophase' }, C: { vi: 'Hai tế bào con', en: 'Two daughter cells' },
    P1: { vi: 'Kì đầu I', en: 'Prophase I' }, M1: { vi: 'Kì giữa I', en: 'Metaphase I' }, A1: { vi: 'Kì sau I', en: 'Anaphase I' }, T1: { vi: 'Kì cuối I', en: 'Telophase I' },
    P2: { vi: 'Kì đầu II', en: 'Prophase II' }, M2: { vi: 'Kì giữa II', en: 'Metaphase II' }, A2: { vi: 'Kì sau II', en: 'Anaphase II' }, T2: { vi: 'Kì cuối II (4 tế bào n)', en: 'Telophase II (4 n cells)' }
  };
  E.stageInfo = (kind, step, n2) => {
    const seq = kind === 'mit' ? E.MIT : E.MEI; if (step < 0 || step >= seq.length) throw new Error('kì không hợp lệ');
    const code = seq[step], dbl = (nst) => ({ nst, chromatids: 2 * nst, dna: 2 * nst }), sgl = (nst) => ({ nst, chromatids: 0, dna: nst });
    let cells, per;
    if (kind === 'mit') {
      if (code === 'I0') { cells = 1; per = sgl(n2); } else if (code === 'I1' || code === 'P' || code === 'M') { cells = 1; per = dbl(n2); }
      else if (code === 'A' || code === 'T') { cells = 1; per = sgl(2 * n2); } else { cells = 2; per = sgl(n2); }
    } else {
      if (code === 'I0') { cells = 1; per = sgl(n2); } else if (['I1', 'P1', 'M1', 'A1'].indexOf(code) >= 0) { cells = 1; per = dbl(n2); }
      else if (['T1', 'P2', 'M2'].indexOf(code) >= 0) { cells = 2; per = dbl(n2 / 2); } else if (code === 'A2') { cells = 2; per = sgl(n2); } else { cells = 4; per = sgl(n2 / 2); }
    }
    return { code, cells, perCell: per, total: { nst: per.nst * cells, chromatids: per.chromatids * cells, dna: per.dna * cells } };
  };

  /* ---- gene trên cặp NST: kiểu gene viết 'AaBb' (mỗi cặp gene một cặp NST riêng, phân li độc lập) ---- */
  E.norm = (g) => { let o = ''; for (let i = 0; i < g.length; i += 2) { const a = g[i], b = g[i + 1]; o += a === a.toUpperCase() ? a + b : (b === b.toUpperCase() ? b + a : a + b); } return o; };
  E.geneList = (g) => { const a = []; for (let i = 0; i < g.length; i += 2) a.push(g.slice(i, i + 2)); return a; };
  E.gametes = (g) => { let out = ['']; E.geneList(E.norm(g)).forEach((p) => { const al = p[0] === p[1] ? [p[0]] : [p[0], p[1]]; const nx = []; out.forEach((s) => al.forEach((x) => nx.push(s + x))); out = nx; }); return out; };
  E.hetCount = (g) => E.geneList(g).filter((p) => p[0] !== p[1]).length;
  E.pheno = (g) => E.geneList(E.norm(g)).map((p) => (p[0] === p[0].toUpperCase() ? p[0] : p[0].toLowerCase())).join('');
  E.meiosis = (pairs, orient) => {                               // pairs: ['Aa','Bb']; orient[i]=0: allele đầu về cực A; 1: allele sau về cực A
    const A = pairs.map((p, i) => p[orient[i] ? 1 : 0]).join(''), B = pairs.map((p, i) => p[orient[i] ? 0 : 1]).join('');
    return { poles: [A, B], gametes: [A, A, B, B] };
  };
  E.cross = (g1, g2) => {
    const G1 = E.gametes(g1), G2 = E.gametes(g2), cells = [], geno = {}, phen = {};
    G1.forEach((a) => G2.forEach((b) => {
      let s = ''; for (let i = 0; i < a.length; i++) s += a[i] + b[i]; s = E.norm(s); const ph = E.pheno(s);
      cells.push({ a, b, geno: s, pheno: ph }); geno[s] = (geno[s] || 0) + 1; phen[ph] = (phen[ph] || 0) + 1;
    }));
    const vals = Object.keys(phen).map((k) => phen[k]).sort((x, y) => y - x), gcd = (a, b) => (b ? gcd(b, a % b) : a), d = vals.reduce(gcd, 0) || 1;
    return { g1: G1, g2: G2, cells, combos: cells.length, genoCount: geno, phenoCount: phen, nGeno: Object.keys(geno).length, nPheno: Object.keys(phen).length, ratio: vals.map((v) => v / d) };
  };

  /* ---- giới tính ---- */
  E.SEXSYS = {
    XY: { male: 'XY', female: 'XX', mg: ['X', 'Y'], fg: ['X'], vi: 'XY (người, ruồi giấm, thú)', en: 'XY (humans, fruit flies, mammals)' },
    ZW: { male: 'ZZ', female: 'ZW', mg: ['Z'], fg: ['Z', 'W'], vi: 'ZW (chim, một số cá, côn trùng)', en: 'ZW (birds, some fish and insects)' },
    XO: { male: 'XO', female: 'XX', mg: ['X', 'O'], fg: ['X'], vi: 'XO (châu chấu — Em có biết)', en: 'XO (grasshopper — Did you know)' }
  };
  E.sexOf = (sys, genotype) => (genotype === E.SEXSYS[sys].male ? 'male' : genotype === E.SEXSYS[sys].female ? 'female' : null);
  E.fertilise = (sys, gm, gf) => { const g = [gm, gf].sort().join(''); return sys === 'XY' ? { genotype: g === 'XX' ? 'XX' : 'XY', sex: g === 'XX' ? 'female' : 'male' } : sys === 'ZW' ? { genotype: g === 'WZ' ? 'ZW' : 'ZZ', sex: g === 'WZ' ? 'female' : 'male' } : { genotype: g === 'XX' ? 'XX' : 'XO', sex: g === 'XX' ? 'female' : 'male' }; };
  E.sexTable = (sys) => { const S = E.SEXSYS[sys], out = {}; S.mg.forEach((a) => S.fg.forEach((b) => { const r = E.fertilise(sys, a, b); out[r.genotype] = (out[r.genotype] || 0) + 1; })); return out; };
  E.haplodiploid = (fertilised) => (fertilised ? { sex: 'female', ploidy: '2n' } : { sex: 'male', ploidy: 'n' });
  E.binom = (n, k) => { if (k < 0 || k > n) return 0; let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c / Math.pow(2, n); };
  E.TURTLE = { lo: 28.5, hi: 30.3 };                              // Hình 44.3 (đọc từ scan, đã đối chiếu tr.193)
  E.turtleMale = (T) => { if (!isFinite(T)) throw new Error('nhiệt độ không hợp lệ'); return T < E.TURTLE.lo ? 1 : T > E.TURTLE.hi ? 0 : 0.5; };
  E.simSex = (pMale, n, seed) => { const r = E.rng(seed || 1); let m = 0; for (let i = 0; i < n; i++) if (r() < pMale) m++; return { male: m, female: n - m }; };
  E.simBirths = (n, seed) => { const r = E.rng(seed || 1); let b = 0; for (let i = 0; i < n; i++) if (r() < 0.5) b++; return { boys: b, girls: n - b }; };

  /* ---- kiểm thử tự động (gọi ChromoLab.engine.selfTest(); trả về danh sách lỗi) ---- */
  E.selfTest = () => {
    const bad = [], T = (name, ok) => { if (!ok) bad.push(name); }, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    T('người 2n=46, n=23', E.species('human').n2 === 46 && E.haploid(46) === 23);
    T('Bảng 42.1: n', eq(E.SPECIES.map((s) => E.haploid(s.n2)), [23, 24, 39, 12, 4, 7, 10, 12, 9]));
    T('2n lẻ bị từ chối', (() => { try { E.haploid(7); return false; } catch (e) { return true; } })());
    T('DNA người ≈ 1,02 m', Math.abs(E.dnaLength() - 1.02) < 1e-9);
    T('tỉ lệ đóng gói ≈ 2,04e5', Math.abs(E.packRatio() - 2.04e5) < 1);
    [8, 14, 46, 78, 4, 6].forEach((n2) => {
      const kar = E.karyotype(n2, 3), c = E.cell(kar);
      T('karyotype ' + n2, kar.length === n2 / 2 && c.length === n2 && E.ploidy(c) === '2n' && new Set(kar.map((k) => k.size)).size === kar.length);
      const hap = c.filter((x) => x.origin === 'F'); T('đơn bội ' + n2, E.ploidy(hap) === 'n' && hap.length === n2 / 2);
      const ct = E.countsOf(c.map(E.replicate)); T('nhân đôi ' + n2, ct.nst === n2 && ct.chromatids === 2 * n2 && ct.dna === 2 * n2);
      T('tách chromatid', E.separate(E.replicate(c[0])).length === 2);
      E.MIT.forEach((_, s) => { const a = E.stageInfo('mit', s, n2); T('mit bất biến ' + n2 + '/' + s, a.total.nst === a.cells * a.perCell.nst && a.perCell.dna >= a.perCell.nst); });
      const m = E.stageInfo('mit', 6, n2), m0 = E.stageInfo('mit', 0, n2); T('nguyên phân: 2 tế bào 2n, ADN bảo toàn', m.cells === 2 && m.perCell.nst === n2 && m.total.dna === 2 * m0.total.dna);
      const i1 = E.stageInfo('mei', 1, n2), f = E.stageInfo('mei', 9, n2); T('giảm phân: 4 tế bào n', f.cells === 4 && f.perCell.nst === n2 / 2 && f.total.dna === i1.total.dna);
    });
    const a8 = E.stageInfo('mit', 3, 8), s8 = E.stageInfo('mit', 4, 8); T('2n=8 kì giữa: 8 kép/16 chromatid', a8.perCell.nst === 8 && a8.perCell.chromatids === 16 && s8.perCell.nst === 16 && s8.perCell.chromatids === 0);
    const k1 = E.stageInfo('mei', 5, 8), k2 = E.stageInfo('mei', 8, 8); T('giảm phân 2n=8: cuối I mỗi tế bào 4 kép; sau II 8 đơn/tế bào', k1.perCell.nst === 4 && k1.perCell.chromatids === 8 && k2.perCell.nst === 8 && k2.cells === 2);
    T('2^k', E.cellsAfter(20) === 1048576 && E.divisionsFor(1024) === 10 && E.gameteTypes(2) === 4 && E.gameteTypes(3) === 8);
    T('giao tử AaBb', eq(E.gametes('AaBb').sort(), ['AB', 'Ab', 'aB', 'ab']) && eq(E.gametes('Aabb').sort(), ['Ab', 'ab']) && E.gametes('AABB').length === 1);
    const x = E.cross('AaBb', 'Aabb');
    T('Hình 43.3: 8 tổ hợp, 6 kiểu gene, 4 kiểu hình 3:3:1:1', x.combos === 8 && x.nGeno === 6 && x.nPheno === 4 && eq(x.ratio, [3, 3, 1, 1]));
    T('AaBb×AaBb 9:3:3:1', eq(E.cross('AaBb', 'AaBb').ratio, [9, 3, 3, 1]) && E.cross('AaBb', 'AaBb').combos === 16);
    T('AaBb×aabb 1:1:1:1', eq(E.cross('AaBb', 'aabb').ratio, [1, 1, 1, 1]));
    T('chuẩn hoá kiểu gene', E.norm('aAbB') === 'AaBb');
    const mm = E.meiosis(['Aa', 'Bb'], [0, 1]); T('giảm phân 2 cặp', mm.poles[0] === 'Ab' && mm.poles[1] === 'aB' && mm.gametes.length === 4);
    const found = new Set(); for (let o = 0; o < 4; o++) found.add(E.meiosis(['Aa', 'Bb'], [o & 1, o >> 1]).poles[0]); T('2n=4: 4 loại giao tử', found.size === 4);
    const found6 = new Set(); for (let o = 0; o < 8; o++) { const r = E.meiosis(['Aa', 'Bb', 'Dd'], [o & 1, (o >> 1) & 1, o >> 2]); found6.add(r.poles[0]); found6.add(r.poles[1]); } T('2n=6: 8 loại giao tử', found6.size === 8);
    T('XY×XX = 1:1', eq(E.sexTable('XY'), { XX: 1, XY: 1 }) && E.fertilise('XY', 'Y', 'X').sex === 'male' && E.fertilise('XY', 'X', 'X').sex === 'female');
    T('ZZ×ZW = 1:1', eq(E.sexTable('ZW'), { ZZ: 1, ZW: 1 }) && E.fertilise('ZW', 'Z', 'W').sex === 'female');
    T('XO', eq(E.sexTable('XO'), { XX: 1, XO: 1 }));
    T('ong', E.haplodiploid(false).ploidy === 'n' && E.haplodiploid(true).sex === 'female');
    T('C(n,k)/2^n', E.binom(2, 0) === 0.25 && E.binom(2, 1) === 0.5 && E.binom(2, 2) === 0.25 && Math.abs([0, 1, 2, 3, 4].reduce((s, k) => s + E.binom(4, k), 0) - 1) < 1e-12);
    T('rùa', E.turtleMale(27) === 1 && E.turtleMale(32) === 0 && E.turtleMale(29) === 0.5 && E.turtleMale(28.5) === 0.5 && E.turtleMale(30.3) === 0.5);
    T('PRNG tái lập', eq(E.simBirths(100, 5), E.simBirths(100, 5)) && E.simBirths(10000, 9).boys > 4800 && E.simBirths(10000, 9).boys < 5200);
    T('không NaN', [0, 1, 78].every((n) => { try { const v = E.stageInfo('mit', 3, n || 2); return isFinite(v.total.dna); } catch (e) { return false; } }));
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
  const KS = 'eduverse.chromo.v1';
  const store = { get(k, d) { try { const o = JSON.parse(window.localStorage.getItem(KS)) || {}; return k in o ? o[k] : d; } catch (e) { return d; } }, set(k, v) { try { const o = JSON.parse(window.localStorage.getItem(KS)) || {}; o[k] = v; window.localStorage.setItem(KS, JSON.stringify(o)); } catch (e) { /* bỏ qua */ } } };
  const award = (id) => { const b = store.get('badges', {}); if (!b[id]) { b[id] = new Date().toISOString().slice(0, 10); store.set('badges', b); const t = document.getElementById('toast'); const bd = BADGES.find((x) => x.id === id); if (t && bd) { t.textContent = 'Huy hiệu mới: ' + bd.vi; t.classList.add('is-show'); setTimeout(() => t.classList.remove('is-show'), 3600); } } };
  const BADGES = [
    { id: 'chl-phanbao', ico: '🧬', vi: 'Nhà phân bào', need: 'Chạy hết nguyên phân và giảm phân trong phòng thí nghiệm ảo', key: 'chl-phanbao' },
    { id: 'chl-karyo', ico: '🔬', vi: 'Người lập bộ NST', need: 'Ghép đủ các cặp NST tương đồng của một loài', key: 'chl-karyo' },
    { id: 'chl-dichuyen', ico: '🌱', vi: 'Nhà di truyền', need: 'Tạo phép lai cho tỉ lệ kiểu hình 3 : 3 : 1 : 1', key: 'chl-dichuyen' }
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
     3. HÌNH VẼ: máy vẽ tế bào phân chia (dùng cho widget) và hình tĩnh D.art
        Toàn bộ do nhóm dự án tự vẽ bằng SVG; không dùng ảnh trong sách.
     ====================================================================== */
  const KAR = {}; const kar = (n2) => KAR[n2] || (KAR[n2] = E.karyotype(n2, 3));
  const tx = (x, y, v, e, a, cls) => '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || 'middle') + '" font-size="11" fill="#14224a" ' + (cls || '') + '>' + v + '</text>' + (e ? '<text x="' + x + '" y="' + (y + 11) + '" text-anchor="' + (a || 'middle') + '" font-size="9.5" font-style="italic" fill="#4a5a8a" class="en">' + e + '</text>' : '');
  const svg = (w, h, label, inner) => '<svg class="art" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto">' + inner + '</svg>';
  const arrow = (x1, y1, x2, y2, col) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 6; return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (col || '#14224a') + '" stroke-width="1.6"/><path d="M' + x2 + ',' + y2 + 'L' + (x2 - h * Math.cos(a - 0.45)) + ',' + (y2 - h * Math.sin(a - 0.45)) + 'L' + (x2 - h * Math.cos(a + 0.45)) + ',' + (y2 - h * Math.sin(a + 0.45)) + 'Z" fill="' + (col || '#14224a') + '"/>'; };
  const rot = (g, a, x, y) => '<g transform="rotate(' + a + ' ' + x + ' ' + y + ')">' + g + '</g>';

  /* vẽ một tế bào ở một kì. kind: 'mit' | 'mei'; o: {orient:[…], alleles:['Aa',…], cross:bool, hl:Set} → chuỗi SVG trong khung 300 × 220 */
  function drawDivision(kind, step, n2, o) {
    o = o || {}; const code = (kind === 'mit' ? E.MIT : E.MEI)[step], k = n2 / 2, K = kar(n2), big = n2 > 12, w = big ? 3 : 5;
    const len = (pi) => (big ? 11 : 22) + K[pi].size * (big ? 0.12 : 0.24), orient = o.orient || [];
    const CY = 110, CX = 150;
    const G = (pi, org, kep, x, y, a, align) => { const l = len(pi), c = K[pi].cent, yy = align ? y - (c - 0.5) * l : y; return rot(gly(x, yy, l, c, kep, org, w), a || 0, x, y); };
    const al = (pi, org, x, y) => (o.alleles ? '<text x="' + x + '" y="' + y + '" font-size="12" font-weight="700" text-anchor="middle" fill="#14224a" stroke="#fff" stroke-width="3" paint-order="stroke">' + o.alleles[pi][org === 'F' ? 0 : 1] + '</text>' : '');
    const cellE = (cx, cy, rx, ry) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#fff7ec" stroke="#d9780f" stroke-width="3"/>';
    const gap = (m) => Math.min(big ? 11 : 30, 210 / Math.max(1, m));
    const rowX = (i, m, cx) => cx + (i - (m - 1) / 2) * gap(m);
    const hash = (i, s) => { const r = E.rng(i * 977 + s)(); return r; };
    const chrom = (idx) => { const pi = Math.floor(idx / 2), org = idx % 2 ? 'M' : 'F'; return { pi, org }; };
    let s = '', lab = '';
    const nucleus = (r, dashed) => '<circle cx="' + CX + '" cy="' + CY + '" r="' + r + '" fill="#f1e9ff" fill-opacity=".7" stroke="#6741d9" stroke-width="2"' + (dashed ? ' stroke-dasharray="4 3"' : '') + '/>';
    const spind = (pts) => pts.map((p) => '<line x1="' + CX + '" y1="26" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#8aa0c8" stroke-width=".8"/><line x1="' + CX + '" y1="194" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#8aa0c8" stroke-width=".8"/>').join('') + '<circle cx="' + CX + '" cy="22" r="3" fill="#e8590c"/><circle cx="' + CX + '" cy="198" r="3" fill="#e8590c"/>';
    const curl = (idx, dbl, cx, cy, r) => { const c = chrom(idx), a = idx * 2.4, rad = 8 + ((idx * 7) % Math.max(10, r - 14)), x = cx + rad * Math.cos(a) - 9, y = cy + rad * Math.sin(a), col = c.org === 'F' ? '#3b5bdb' : '#d9480f', da = c.org === 'F' ? '' : ' stroke-dasharray="5 2"'; const p = 'M' + x + ',' + y + 'q5,-9 9,0t9,0'; return '<path d="' + p + '" fill="none" stroke="' + col + '" stroke-width="2.4"' + da + ' stroke-linecap="round"/>' + (dbl ? '<path d="' + p + '" transform="translate(0,3.4)" fill="none" stroke="' + col + '" stroke-width="2.4"' + da + ' stroke-linecap="round"/>' : ''); };
    const scatter = (i, cx, cy, r, kep, extra) => { const a = i * 2.4 + 0.5, rad = 6 + ((i * 11) % Math.max(8, r - 14)); return { x: cx + rad * Math.cos(a), y: cy + rad * Math.sin(a) * 0.9, a: ((i * 53) % 90) - 45 }; };
    const nChr = kind === 'mit' ? n2 : n2;                         // số NST trong tế bào ở kì trung gian
    if (code === 'I0' || code === 'I1') {
      s += cellE(CX, CY, 118, 84) + nucleus(56, false);
      for (let i = 0; i < nChr; i++) s += curl(i, code === 'I1', CX, CY, 56);
    } else if (kind === 'mit') {
      if (code === 'P') { s += cellE(CX, CY, 118, 84) + nucleus(58, true); for (let i = 0; i < n2; i++) { const c = chrom(i), p = scatter(i, CX, CY, 58); s += G(c.pi, c.org, true, p.x, p.y, p.a, false); } }
      else if (code === 'M') { const pts = []; s += cellE(CX, CY, 118, 84); for (let i = 0; i < n2; i++) { const c = chrom(i), x = rowX(i, n2, CX); pts.push([x, CY]); s += G(c.pi, c.org, true, x, CY, 0, true); } s = cellE(CX, CY, 118, 84) + spind(pts) + s.replace(cellE(CX, CY, 118, 84), ''); }
      else if (code === 'A') { const pts = []; let g = ''; for (let i = 0; i < n2; i++) { const c = chrom(i), x = rowX(i, n2, CX); [-1, 1].forEach((sg) => { pts.push([x, CY + sg * 34]); g += G(c.pi, c.org, false, x, CY + sg * 34, 0, false); }); } s += '<ellipse cx="' + CX + '" cy="' + CY + '" rx="118" ry="92" fill="#fff7ec" stroke="#d9780f" stroke-width="3"/>' + spind(pts) + g; }
      else if (code === 'T') { let g = ''; for (let i = 0; i < n2; i++) { const c = chrom(i), x = CX + (i - (n2 - 1) / 2) * 22; [-1, 1].forEach((sg) => { g += G(c.pi, c.org, false, x, CY + sg * 56, 0, false); }); } s += '<path d="M150,18C230,18 262,60 232,98C224,110 224,110 232,122C262,160 230,202 150,202C70,202 38,160 68,122C76,110 76,110 68,98C38,60 70,18 150,18Z" fill="#fff7ec" stroke="#d9780f" stroke-width="3"/><path d="M80,110H220" stroke="#d9780f" stroke-width="2" stroke-dasharray="3 3"/>' + g; }
      else { [-1, 1].forEach((sg) => { const cy = CY + sg * 60; s += cellE(CX, cy, 100, 46) + '<circle cx="' + CX + '" cy="' + cy + '" r="30" fill="#f1e9ff" fill-opacity=".7" stroke="#6741d9" stroke-width="2"/>'; for (let i = 0; i < n2; i++) { const c = chrom(i); s += curl(i, false, CX, cy, 30); } }); }
    } else {
      const cellK = (cx, cy, rx, ry) => cellE(cx, cy, rx, ry);
      if (code === 'P1') { s += cellE(CX, CY, 118, 84) + nucleus(58, true); for (let i = 0; i < k; i++) { const p = scatter(i, CX, CY, 58), a = p.a; s += G(i, 'F', true, p.x - 6, p.y, a, false) + G(i, 'M', true, p.x + 6, p.y, a, false) + (o.cross ? '<path d="M' + (p.x - 4) + ',' + p.y + 'l8,0" stroke="#e8590c" stroke-width="3"/>' : ''); } }
      else if (code === 'M1') { const pts = []; let g = ''; for (let i = 0; i < k; i++) { const x = rowX(i, k, CX), top = orient[i] ? 'M' : 'F'; pts.push([x, CY - 20], [x, CY + 20]); g += G(i, top, true, x, CY - 22, 0, false) + G(i, top === 'F' ? 'M' : 'F', true, x, CY + 22, 0, false) + al(i, top, x + 14, CY - 22) + al(i, top === 'F' ? 'M' : 'F', x + 14, CY + 26); } s += cellE(CX, CY, 118, 90) + spind(pts) + g; }
      else if (code === 'A1') { const pts = []; let g = ''; for (let i = 0; i < k; i++) { const x = rowX(i, k, CX), top = orient[i] ? 'M' : 'F'; pts.push([x, CY - 48], [x, CY + 48]); g += G(i, top, true, x, CY - 50, 0, false) + G(i, top === 'F' ? 'M' : 'F', true, x, CY + 50, 0, false) + al(i, top, x + 14, CY - 50) + al(i, top === 'F' ? 'M' : 'F', x + 14, CY + 54); } s += '<ellipse cx="' + CX + '" cy="' + CY + '" rx="118" ry="96" fill="#fff7ec" stroke="#d9780f" stroke-width="3"/>' + spind(pts) + g; }
      else if (code === 'T1' || code === 'P2' || code === 'M2' || code === 'A2') {
        [0, 1].forEach((sg) => {
          const cy = CY + (sg ? 58 : -58); s += cellK(CX, cy, 112, 46);
          for (let i = 0; i < k; i++) {
            const org = (sg ? (orient[i] ? 'F' : 'M') : (orient[i] ? 'M' : 'F')), x = rowX(i, k, CX);
            if (code === 'A2') s += G(i, org, false, x, cy - 15, 0, false) + G(i, org, false, x, cy + 15, 0, false) + al(i, org, x + 12, cy - 12);
            else s += G(i, org, true, code === 'T1' || code === 'P2' ? CX + (i - (k - 1) / 2) * gap(k) * 0.9 : x, cy, code === 'P2' ? ((i * 37) % 60) - 30 : 0, code === 'M2') + al(i, org, rowX(i, k, CX) + 13, cy - 6);
          }
          if (code === 'M2') s += '<line x1="40" y1="' + cy + '" x2="260" y2="' + cy + '" stroke="#8aa0c8" stroke-dasharray="3 3"/>';
        });
      } else {
        [[78, 64], [222, 64], [78, 156], [222, 156]].forEach((c, qi) => {
          const sg = qi >> 1, org0 = (idx) => (sg ? (orient[idx] ? 'F' : 'M') : (orient[idx] ? 'M' : 'F'));
          s += cellE(c[0], c[1], 62, 44);
          for (let i = 0; i < k; i++) { const org = org0(i), x = c[0] + (i - (k - 1) / 2) * Math.min(20, 100 / k); s += G(i, org, false, x, c[1], 0, false) + al(i, org, x + 9, c[1] + 22); }
        });
      }
    }
    return s;
  }
  const divSvg = (kind, step, n2, o, W) => '<svg class="chl-svg" viewBox="0 0 300 220" role="img" aria-label="' + aria(E.STAGE_NAME[(kind === 'mit' ? E.MIT : E.MEI)[step]].vi, E.STAGE_NAME[(kind === 'mit' ? E.MIT : E.MEI)[step]].en) + '" style="max-width:' + (W || 420) + 'px;margin:auto">' + drawDivision(kind, step, n2, o) + '</svg>';

  /* ---- hình tĩnh cho trang sách ---- */
  const FY = (a) => rot(a, 0, 0, 0);
  const miniCell = (x, y, sc, kind, step, n2, o) => '<g transform="translate(' + x + ',' + y + ') scale(' + sc + ')">' + drawDivision(kind, step, n2, o) + '</g>';
  const ART = {
    ch42a: () => svg(450, 262, 'Tế bào nhuộm màu: trung thể, nhân con, màng tế bào, NST dạng sợi mảnh, màng nhân (hình tự vẽ)',
      '<circle cx="180" cy="125" r="100" fill="#ffd9a8" stroke="#e8590c" stroke-width="5"/><circle cx="180" cy="130" r="62" fill="#233a8c" stroke="#14224a" stroke-width="3"/>' +
      Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = 6 + ((i * 11) % 50); const x = 180 + r * Math.cos(a), y = 130 + r * Math.sin(a); return '<path d="M' + x + ',' + y + 'q4,-7 8,0t8,0" stroke="#bcd0ff" stroke-width="1.6" fill="none"/>'; }).join('') +
      '<circle cx="152" cy="48" r="9" fill="#ffe066" stroke="#e8590c"/><circle cx="196" cy="118" r="4" fill="#ffd8ff"/>' +
      '<line x1="152" y1="38" x2="112" y2="22" stroke="#14224a"/>' + tx(112, 16, 'Trung thể', 'Centrosome', 'end') + '<line x1="196" y1="118" x2="262" y2="40" stroke="#14224a"/>' + tx(262, 34, 'Nhân con', 'Nucleolus', 'start') +
      '<line x1="270" y1="95" x2="300" y2="70" stroke="#14224a"/>' + tx(300, 64, 'Màng tế bào', 'Cell membrane', 'start') + '<line x1="140" y1="150" x2="112" y2="232" stroke="#14224a"/>' + tx(112, 240, 'NST dạng sợi mảnh', 'Chromosomes as thin threads', 'start') +
      '<line x1="220" y1="180" x2="262" y2="215" stroke="#14224a"/>' + tx(262, 222, 'Màng nhân', 'Nuclear envelope', 'start')),
    ch42b: () => { const items = [['a', 70, 0.5, 'I'], ['b', 150, 0.18, 'V'], ['c', 230, 0.5, 'dot'], ['d', 310, 0.5, 'X']]; return svg(380, 190, 'Bốn hình dạng của NST: que, chữ V, hạt, chữ X (hình tự vẽ)', items.map((it) => { const x = it[1]; if (it[3] === 'dot') return '<circle cx="' + x + '" cy="90" r="9" fill="#3b5bdb" stroke="#14224a" stroke-width="2"/>' + tx(x, 170, it[0] + ')', ''); return gly(x, 90, 110, it[1] === 150 ? 0.12 : 0.5, it[3] !== 'I', 'F', 9) + tx(x, 170, it[0] + ')', ''); }).join('') + '<line x1="318" y1="38" x2="352" y2="28" stroke="#14224a"/>' + tx(356, 28, 'A', '', 'start') + '<line x1="318" y1="90" x2="352" y2="90" stroke="#14224a"/>' + tx(356, 90, 'B', '', 'start') + '<line x1="323" y1="130" x2="352" y2="140" stroke="#14224a"/>' + tx(356, 143, 'C', '', 'start')); },
    ch42c: () => svg(400, 250, 'NST đơn nhân đôi thành NST kép gồm hai chromatid chị em gắn nhau ở tâm động (hình tự vẽ)',
      gly(80, 125, 170, 0.35, false, 'F', 10) + arrow(115, 125, 190, 125) + tx(152, 152, 'Nhân đôi', 'Replication') + gly(270, 125, 170, 0.35, true, 'F', 10) +
      tx(80, 20, 'NST đơn', 'Single chromosome') + tx(270, 20, 'NST kép', 'Duplicated chromosome') +
      '<line x1="96" y1="48" x2="128" y2="40" stroke="#14224a"/>' + tx(130, 40, 'Cánh ngắn', 'Short arm', 'start') + '<line x1="86" y1="125" x2="128" y2="100" stroke="#14224a"/>' + tx(130, 100, 'Tâm động', 'Centromere', 'start') + '<line x1="86" y1="190" x2="128" y2="218" stroke="#14224a"/>' + tx(130, 218, 'Cánh dài', 'Long arm', 'start') + '<line x1="282" y1="225" x2="300" y2="236" stroke="#14224a"/>' + tx(300, 236, 'Chromatid chị em', 'Sister chromatids', 'start')),
    ch42d: () => { let dna = '<path d="M20,70 q15,-24 30,0 t30,0 t30,0" fill="none" stroke="#1971c2" stroke-width="3"/><path d="M20,70 q15,24 30,0 t30,0 t30,0" fill="none" stroke="#e8590c" stroke-width="3"/>'; let beads = '<path d="M20,70H100" stroke="#14224a" stroke-width="2"/>' + [30, 50, 70, 90].map((x) => '<circle cx="' + x + '" cy="70" r="9" fill="#f59f00" stroke="#14224a"/>').join(''); let fibre = '<path d="M20,70 q10,-18 20,0 t20,0 t20,0 t20,0 t20,0" fill="none" stroke="#6741d9" stroke-width="9" stroke-linecap="round"/>'; return svg(560, 250, 'Từ DNA quấn quanh protein histone đến sợi nhiễm sắc và nhiễm sắc thể (hình tự vẽ, minh hoạ)',
      '<g transform="translate(0,20)">' + dna + '</g>' + tx(60, 125, 'DNA', 'DNA') + '<g transform="translate(130,20)">' + beads + '</g>' + tx(190, 125, 'DNA quấn histone', 'DNA around histones') + '<g transform="translate(260,20)">' + fibre + '</g>' + tx(320, 125, 'Sợi nhiễm sắc', 'Chromatin fibre') + gly(470, 95, 150, 0.5, true, 'F', 14) + tx(470, 190, 'Nhiễm sắc thể kép', 'Duplicated chromosome') +
      arrow(120, 90, 140, 90) + arrow(250, 90, 270, 90) + arrow(380, 90, 420, 90) + tx(280, 235, 'Gene sắp xếp theo chiều dọc của DNA', 'Genes lie one after another along the DNA')); },
    ch42e: () => { const k = kar(8); const fly = [0, 1, 2].map((i) => gly(70 + i * 70, 90, 70 - i * 10, [0.5, 0.35, 0.5][i], false, 'F', 9) + gly(88 + i * 70, 90, 70 - i * 10, [0.5, 0.35, 0.5][i], false, 'M', 9)).join(''); return svg(380, 170, 'Bộ NST lưỡng bội của ruồi giấm cái: bốn cặp tương đồng, 2n = 8 (hình tự vẽ)', fly + gly(290, 100, 42, 0.5, false, 'F', 9) + gly(308, 100, 42, 0.5, false, 'M', 9) + tx(190, 160, '2n = 8 (4 cặp NST tương đồng)', '2n = 8 (4 homologous pairs)')); },
    ch42f: () => { const mic = (x, lab, extra) => '<g transform="translate(' + x + ',0)"><rect x="40" y="150" width="80" height="12" rx="3" fill="#495057"/><rect x="74" y="60" width="12" height="94" fill="#868e96"/><rect x="50" y="42" width="56" height="26" rx="4" fill="#adb5bd" stroke="#14224a" transform="rotate(-18 78 55)"/><rect x="56" y="112" width="48" height="6" fill="#e9ecef" stroke="#14224a"/><rect x="70" y="86" width="16" height="22" fill="#495057"/>' + (extra || '') + tx(80, 185, lab[0], lab[1]) + '</g>'; return svg(420, 210, 'Ba bước dùng kính hiển vi: vật kính 10×, vật kính 40×, nhỏ dầu soi kính cho vật kính 100× (hình tự vẽ)', mic(0, ['a) Vật kính 10×', 'Objective 10×']) + mic(140, ['b) Vật kính 40×', 'Objective 40×']) + mic(280, ['c) Dầu + vật kính 100×', 'Oil + objective 100×'], '<path d="M80,98 q-5,10 0,14 q5,-4 0,-14" fill="#ffd43b" stroke="#e8590c"/>')); },
    ch43a: () => svg(640, 190, 'Sơ đồ nguyên phân ở tế bào động vật: tế bào mẹ, kì đầu, kì giữa, kì sau, kì cuối, tế bào con (hình tự vẽ)',
      [0, 2, 3, 4, 5, 6].map((st, i) => miniCell(i * 106, 20, 0.34, 'mit', st, 4)).join('') + [['Tế bào mẹ', 'Mother cell'], ['Kì đầu', 'Prophase'], ['Kì giữa', 'Metaphase'], ['Kì sau', 'Anaphase'], ['Kì cuối', 'Telophase'], ['Tế bào con', 'Daughter cells']].map((t, i) => tx(i * 106 + 50, 118, t[0], t[1])).join('') + [0, 1, 2, 3, 4].map((i) => arrow(i * 106 + 92, 62, i * 106 + 110, 62)).join('')),
    ch43b: () => svg(640, 290, 'Sơ đồ giảm phân: giảm phân I rồi giảm phân II tạo bốn tế bào đơn bội (hình tự vẽ)',
      [1, 2, 3, 4].map((st, i) => miniCell(i * 110, 14, 0.34, 'mei', st + (st > 1 ? 0 : 0), 4, { orient: [0, 1] })).join('') + [5, 6, 7, 8, 9].map((st, i) => miniCell(i * 110, 150, 0.34, 'mei', st, 4, { orient: [0, 1] })).join('') +
      [['Kì trung gian', 'Interphase'], ['Kì đầu I', 'Prophase I'], ['Kì giữa I', 'Metaphase I'], ['Kì sau I', 'Anaphase I']].map((t, i) => tx(i * 110 + 50, 108, t[0], t[1])).join('') + [['Kì cuối I', 'Telophase I'], ['Kì đầu II', 'Prophase II'], ['Kì giữa II', 'Metaphase II'], ['Kì sau II', 'Anaphase II'], ['Kì cuối II', 'Telophase II']].map((t, i) => tx(i * 110 + 50, 244, t[0], t[1])).join('')),
    ch43c: () => { const c = (x, y, t) => '<circle cx="' + x + '" cy="' + y + '" r="19" fill="#fff" stroke="#14224a" stroke-width="2"/>' + tx(x, y + 4, t, ''); const F1 = [['AABb', 'cao, tím'], ['AaBb', 'cao, tím'], ['AAbb', 'cao, trắng'], ['Aabb', 'cao, trắng'], ['AaBb', 'cao, tím'], ['aaBb', 'thấp, tím'], ['Aabb', 'cao, trắng'], ['aabb', 'thấp, trắng']]; return svg(560, 290, 'Phép lai hai cặp gene ở đậu Hà Lan: ♂ AaBb × ♀ Aabb, giao tử và 8 tổ hợp ở F1 (hình tự vẽ)',
      tx(60, 24, 'P', '') + tx(160, 24, '♂ AaBb (cao, tím)', '♂ AaBb (tall, purple)') + tx(240, 24, '×', '') + tx(360, 24, '♀ Aabb (cao, trắng)', '♀ Aabb (tall, white)') +
      tx(60, 80, 'G', '') + ['AB', 'Ab', 'aB', 'ab'].map((t, i) => c(110 + i * 44, 72, t)).join('') + ['Ab', 'ab'].map((t, i) => c(330 + i * 60, 72, t)).join('') +
      tx(60, 150, 'F₁', '') + F1.map((g, i) => '<rect x="' + (90 + (i % 4) * 105) + '" y="' + (120 + Math.floor(i / 4) * 70) + '" width="98" height="58" rx="8" fill="#eef3ff" stroke="#14224a"/>' + tx(139 + (i % 4) * 105, 144 + Math.floor(i / 4) * 70, g[0], '') + tx(139 + (i % 4) * 105, 162 + Math.floor(i / 4) * 70, g[1], '')).join('')); },
    ch43d: () => svg(520, 200, 'Mối quan hệ giữa giảm phân, thụ tinh và nguyên phân: bố mẹ 2n, giao tử n, hợp tử 2n, cơ thể 2n (hình tự vẽ)',
      tx(40, 28, 'P:', '', 'start') + tx(150, 28, '♂ (2n)', '') + tx(210, 28, '×', '') + tx(330, 28, '♀ (2n)', '') + arrow(150, 38, 150, 78) + arrow(330, 38, 330, 78) + tx(190, 62, 'Giảm phân', 'Meiosis', 'start') + tx(370, 62, 'Giảm phân', 'Meiosis', 'start') +
      tx(40, 100, 'G:', '', 'start') + tx(150, 100, 'n', '') + tx(330, 100, 'n', '') + arrow(160, 108, 230, 150) + arrow(320, 108, 270, 150) + tx(250, 128, 'Thụ tinh', 'Fertilisation') + tx(40, 168, 'F:', '', 'start') + tx(250, 170, 'Hợp tử (2n)', 'Zygote (2n)') + arrow(300, 166, 400, 166) + tx(350, 156, 'Nguyên phân', 'Mitosis') + tx(450, 170, 'Cơ thể (2n)', 'Organism (2n)')),
    ch43e: () => { const jar = (x) => '<rect x="' + x + '" y="40" width="62" height="70" rx="8" fill="#e7f5ff" stroke="#14224a" stroke-width="2"/><rect x="' + (x - 3) + '" y="34" width="68" height="10" rx="3" fill="#868e96"/>' + [14, 31, 48].map((d) => '<path d="M' + (x + d) + ',108 v-26 m0,10 l-8,-8 m8,-2 l8,-8" stroke="#2f9e44" stroke-width="3" fill="none"/>').join(''); return svg(560, 190, 'Bốn công nghệ: nuôi cấy mô thực vật, nuôi cấy tế bào phôi (tế bào gốc), thụ tinh trong ống nghiệm, nuôi cấy tế bào ung thư (hình tự vẽ)',
      jar(14) + tx(45, 132, 'a) Nuôi cấy mô', 'Tissue culture') + '<circle cx="190" cy="76" r="34" fill="#f3d9fa" stroke="#9c36b5" stroke-width="2"/>' + [[175, 66], [200, 60], [190, 88], [172, 90], [208, 84]].map((p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#fff" stroke="#9c36b5"/>').join('') + tx(190, 132, 'b) Tế bào gốc', 'Stem cells') +
      '<circle cx="340" cy="76" r="32" fill="#ffe8cc" stroke="#e8590c" stroke-width="2"/><circle cx="340" cy="76" r="10" fill="#fff" stroke="#e8590c"/><path d="M400,40 L352,70" stroke="#14224a" stroke-width="3"/>' + tx(340, 132, 'c) Thụ tinh ống nghiệm', 'In-vitro fertilisation') +
      [[470, 62], [500, 82], [478, 96], [510, 58], [452, 86]].map((p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="12" fill="#ffc9c9" stroke="#c92a2a" stroke-width="2"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#c92a2a"/>').join('') + tx(485, 132, 'd) Tế bào ung thư (nghiên cứu)', 'Cancer cells (research)')); },
    ch44a: () => { const k = kar(46); const row = (x0, y0, sex, lab) => k.slice(0, 22).map((kp, i) => { const col = i % 11, rw = Math.floor(i / 11); return gly(x0 + col * 21, y0 + rw * 62, 26 + kp.size * 0.35, kp.cent, false, 'F', 4) + gly(x0 + col * 21 + 8, y0 + rw * 62, 26 + kp.size * 0.35, kp.cent, false, 'M', 4); }).join('') + gly(x0 + 60, y0 + 140, 40, 0.5, false, 'F', 5) + gly(x0 + 72, y0 + 146, sex === 'XY' ? 22 : 40, sex === 'XY' ? 0.3 : 0.5, false, 'M', 5) + tx(x0 + 66, y0 + 175, lab[0], lab[1]); return svg(560, 260, 'Bộ NST lưỡng bội của nam và nữ: 22 cặp NST thường giống nhau, cặp thứ 23 là XY ở nam và XX ở nữ (hình tự vẽ, sơ đồ)', row(28, 40, 'XY', ['Nam: 44A + XY', 'Male: 44A + XY']) + row(300, 40, 'XX', ['Nữ: 44A + XX', 'Female: 44A + XX']) + tx(140, 18, 'Nam', 'Male') + tx(420, 18, 'Nữ', 'Female')); },
    ch44b: () => { const person = (x, col, lab) => '<circle cx="' + x + '" cy="40" r="26" fill="' + col + '" stroke="#14224a" stroke-width="2"/><circle cx="' + (x - 8) + '" cy="36" r="2.6" fill="#14224a"/><circle cx="' + (x + 8) + '" cy="36" r="2.6" fill="#14224a"/><path d="M' + (x - 8) + ',50 q8,7 16,0" stroke="#14224a" fill="none" stroke-width="2"/>' + tx(x, 92, lab, ''); return svg(520, 330, 'Cơ chế xác định giới tính ở người: tinh trùng 22A+X hoặc 22A+Y, trứng 22A+X, con gái 44A+XX hoặc con trai 44A+XY (hình tự vẽ)',
      person(150, '#ffe3a3', '44A + XY') + person(370, '#ffc9d9', '44A + XX') + tx(4, 130, 'Giảm phân', 'Meiosis', 'start') + arrow(150, 100, 100, 150) + arrow(150, 100, 200, 150) + arrow(370, 100, 370, 150) + tx(100, 170, '22A + X', '') + tx(200, 170, '22A + Y', '') + tx(370, 170, '22A + X (trứng)', 'egg') + tx(4, 180, 'Giao tử', 'Gametes', 'start') +
      arrow(100, 180, 180, 250) + arrow(370, 180, 190, 250) + arrow(200, 180, 360, 250) + arrow(370, 180, 350, 250) + tx(4, 232, 'Thụ tinh', 'Fertilisation', 'start') + tx(180, 270, '44A + XX', '') + tx(180, 284, 'con gái', 'girl') + tx(360, 270, '44A + XY', '') + tx(360, 284, 'con trai', 'boy')); },
    ch44c: () => { const bx = (x, y, w, t, e, col) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="46" rx="10" fill="' + col + '" stroke="#14224a" stroke-width="1.6"/>' + tx(x + w / 2, y + 20, t, e); return svg(560, 230, 'Nhiệt độ ấp trứng ảnh hưởng đến giới tính rùa xanh: dưới 28,5 °C nở con đực, trên 30,3 °C nở con cái, ở giữa 50 : 50 (hình tự vẽ)',
      bx(14, 92, 120, 'Trứng rùa xanh', 'Green turtle egg', '#ffe8cc') + '<path d="M134,115 C170,115 170,45 200,45 M134,115 H200 M134,115 C170,115 170,185 200,185" stroke="#14224a" fill="none" stroke-width="2"/>' +
      tx(250, 40, 'Ấp dưới 28,5 °C', 'Incubated below 28.5 °C') + bx(330, 24, 200, 'Nở thành con đực', 'Hatch as males', '#d0ebff') + tx(250, 112, 'Ấp trong 28,5–30,3 °C', 'Incubated at 28.5–30.3 °C') + bx(330, 92, 200, '50% đực, 50% cái', '50% male, 50% female', '#e6fcf5') + tx(250, 182, 'Ấp trên 30,3 °C', 'Incubated above 30.3 °C') + bx(330, 160, 200, 'Nở thành con cái', 'Hatch as females', '#ffdeeb')); }
  };
  Object.keys(ART).forEach((k) => { D.art[k] = ART[k]; });
  /* ======================================================================
     4. TỪ VỰNG MỚI (khoá tiền tố c12- để không ghi đè từ đã có)
     ====================================================================== */
  const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });
  const GL = [
    ['chromosome', '/ˈkrəʊ.mə.səʊm/', 'n', 'nhiễm sắc thể (NST)', 'Trong KHTN: Cấu trúc mang gene nằm trong nhân tế bào, gồm DNA và protein histone.', 'Genes lie along a chromosome.', 'Các gene nằm dọc theo nhiễm sắc thể.'],
    ['chromatid', '/ˈkrəʊ.mə.tɪd/', 'n', 'chromatid (nhiễm sắc tử)', 'Trong KHTN: Mỗi một trong hai nửa của NST kép, chứa một phân tử DNA.', 'A duplicated chromosome has two chromatids.', 'NST kép có hai chromatid.'],
    ['sister-chromatids', '/ˈsɪs.tə ˈkrəʊ.mə.tɪdz/', 'n', 'các chromatid chị em', 'Trong KHTN: Hai chromatid giống hệt nhau của một NST kép, gắn nhau ở tâm động.', 'Sister chromatids are identical.', 'Các chromatid chị em giống hệt nhau.'],
    ['centromere', '/ˈsen.trə.mɪər/', 'n', 'tâm động', 'Trong KHTN: Vị trí thắt ở NST, nơi hai chromatid gắn nhau và gắn vào thoi phân bào.', 'The spindle attaches to the centromere.', 'Thoi phân bào gắn vào tâm động.'],
    ['arm', '/ɑːm/', 'n', 'cánh (của NST)', 'Trong KHTN: Phần NST ở hai bên tâm động; có cánh ngắn và cánh dài.', 'The short arm lies on one side of the centromere.', 'Cánh ngắn nằm ở một bên tâm động.'],
    ['metacentric', '/ˌmet.ə.ˈsen.trɪk/', 'adj', 'tâm cân', 'Trong KHTN: NST có tâm động ở giữa nên hai cánh gần bằng nhau.', 'A metacentric chromosome looks like an X.', 'NST tâm cân trông như chữ X.'],
    ['submetacentric', '/ˌsʌb.met.ə.ˈsen.trɪk/', 'adj', 'tâm lệch', 'Trong KHTN: NST có tâm động lệch về một phía nên hai cánh dài ngắn khác nhau.', 'A submetacentric chromosome has unequal arms.', 'NST tâm lệch có hai cánh không bằng nhau.'],
    ['acrocentric', '/ˌæk.rəʊ.ˈsen.trɪk/', 'adj', 'tâm mút', 'Trong KHTN: NST có tâm động ở gần đầu mút, cánh ngắn rất nhỏ.', 'An acrocentric chromosome looks like a rod.', 'NST tâm mút trông như hình que.'],
    ['histone-protein', '/ˈhɪs.təʊn ˈprəʊ.tiːn/', 'n', 'protein histone', 'Trong KHTN: Protein mà DNA quấn quanh, cùng DNA tạo nên NST.', 'DNA winds around histone proteins.', 'DNA quấn quanh các protein histone.'],
    ['chromatin-fibre', '/ˈkrəʊ.mə.tɪn ˈfaɪ.bər/', 'n', 'sợi nhiễm sắc', 'Trong KHTN: Sợi gồm DNA liên kết với protein histone, cuộn xoắn thành NST.', 'The chromatin fibre coils up into a chromosome.', 'Sợi nhiễm sắc cuộn xoắn thành NST.'],
    ['homologous-chromosomes', '/həˈmɒl.ə.gəs ˈkrəʊ.mə.səʊmz/', 'n', 'cặp NST tương đồng', 'Trong KHTN: Hai NST giống nhau về hình dạng, kích thước và cấu trúc, một từ bố, một từ mẹ.', 'Homologous chromosomes come in pairs.', 'NST tương đồng tồn tại thành từng cặp.'],
    ['diploid', '/ˈdɪp.lɔɪd/', 'adj', 'lưỡng bội (2n)', 'Trong KHTN: Có các NST thành từng cặp tương đồng.', 'Body cells are diploid.', 'Tế bào cơ thể là lưỡng bội.'],
    ['haploid', '/ˈhæp.lɔɪd/', 'adj', 'đơn bội (n)', 'Trong KHTN: Mỗi cặp NST chỉ còn một chiếc, như ở giao tử.', 'A gamete is haploid.', 'Giao tử là đơn bội.'],
    ['karyotype', '/ˈkær.i.ə.taɪp/', 'n', 'bộ NST (karyotype)', 'Trong KHTN: Toàn bộ NST của một loài, xếp theo cặp, đặc trưng về số lượng, hình dạng, cấu trúc.', 'A karyotype lays the chromosome pairs in order.', 'Bộ NST xếp các cặp NST theo thứ tự.'],
    ['species-specific', '/ˈspiː.ʃiːz spəˈsɪf.ɪk/', 'adj', 'đặc trưng cho loài', 'Trong KHTN: Chỉ có ở loài đó; mỗi loài có bộ NST đặc trưng.', 'Each species has a species-specific chromosome set.', 'Mỗi loài có bộ NST đặc trưng.'],
    ['somatic-cell', '/səʊˈmæt.ɪk sel/', 'n', 'tế bào sinh dưỡng', 'Trong KHTN: Tế bào của cơ thể không phải giao tử, mang bộ NST lưỡng bội.', 'A somatic cell is diploid.', 'Tế bào sinh dưỡng là lưỡng bội.'],
    ['gamete', '/ˈɡæm.iːt/', 'n', 'giao tử', 'Trong KHTN: Tế bào sinh sản đơn bội (tinh trùng, trứng).', 'Gametes are haploid.', 'Giao tử là đơn bội.'],
    ['sex-cell', '/seks sel/', 'n', 'tế bào sinh dục', 'Trong KHTN: Tế bào tham gia sinh sản hữu tính; giai đoạn chín thì giảm phân.', 'Sex cells divide by meiosis.', 'Tế bào sinh dục phân chia bằng giảm phân.'],
    ['microscope', '/ˈmaɪ.krə.skəʊp/', 'n', 'kính hiển vi', 'Trong KHTN: Dụng cụ phóng đại để quan sát tế bào và NST.', 'We use a microscope to see chromosomes.', 'Ta dùng kính hiển vi để nhìn NST.'],
    ['objective-lens', '/əbˈdʒek.tɪv lenz/', 'n', 'vật kính', 'Trong KHTN: Thấu kính gần tiêu bản của kính hiển vi, có các độ phóng đại 10×, 40×, 100×.', 'Start with the 10× objective lens.', 'Bắt đầu với vật kính 10×.'],
    ['eyepiece', '/ˈaɪ.piːs/', 'n', 'thị kính', 'Trong KHTN: Thấu kính ở nơi mắt nhìn vào của kính hiển vi.', 'Look through the eyepiece.', 'Nhìn qua thị kính.'],
    ['coarse-focus', '/kɔːs ˈfəʊ.kəs/', 'n', 'ốc sơ cấp (chỉnh nét thô)', 'Trong KHTN: Núm vặn lớn để đưa vật kính lại gần tiêu bản và lấy nét tạm.', 'Use the coarse focus with the 10× lens.', 'Dùng ốc sơ cấp với vật kính 10×.'],
    ['fine-focus', '/faɪn ˈfəʊ.kəs/', 'n', 'ốc thứ cấp (chỉnh nét tinh)', 'Trong KHTN: Núm vặn nhỏ để làm hình ảnh thật rõ nét.', 'Use only the fine focus with the 100× lens.', 'Chỉ dùng ốc thứ cấp với vật kính 100×.'],
    ['immersion-oil', '/ɪˈmɜː.ʃən ɔɪl/', 'n', 'dầu soi kính', 'Trong KHTN: Giọt dầu nhỏ lên tiêu bản để vật kính 100× quan sát rõ.', 'Put a drop of immersion oil on the slide.', 'Nhỏ một giọt dầu soi kính lên tiêu bản.'],
    ['prepared-slide', '/prɪˈpeəd slaɪd/', 'n', 'tiêu bản (làm sẵn)', 'Trong KHTN: Mẫu vật đã cố định, nhuộm, đặt trên lam kính.', 'This prepared slide shows chromosomes.', 'Tiêu bản này cho thấy NST.'],
    ['specimen', '/ˈspes.ɪ.mən/', 'n', 'mẫu vật', 'Trong KHTN: Vật mẫu để quan sát hoặc nghiên cứu.', 'Place the specimen on the stage.', 'Đặt mẫu vật lên bàn kính.'],
    ['cell-division', '/sel dɪˈvɪʒ.ən/', 'n', 'phân bào', 'Trong KHTN: Quá trình một tế bào mẹ tạo ra các tế bào con.', 'Cells grow and then divide.', 'Tế bào lớn lên rồi phân chia.'],
    ['mitosis', '/maɪˈtəʊ.sɪs/', 'n', 'nguyên phân', 'Trong KHTN: Phân bào tạo hai tế bào con có bộ NST giống nhau và giống tế bào mẹ.', 'Mitosis makes two identical daughter cells.', 'Nguyên phân tạo hai tế bào con giống nhau.'],
    ['meiosis', '/maɪˈəʊ.sɪs/', 'n', 'giảm phân', 'Trong KHTN: Phân bào ở tế bào sinh dục chín, tạo bốn tế bào con có số NST giảm một nửa.', 'Meiosis makes four haploid cells.', 'Giảm phân tạo bốn tế bào đơn bội.'],
    ['interphase', '/ˈɪn.tə.feɪz/', 'n', 'kì trung gian', 'Trong KHTN: Giai đoạn giữa hai lần phân bào, NST nhân đôi, NST ở dạng sợi mảnh.', 'Chromosomes replicate in interphase.', 'NST nhân đôi ở kì trung gian.'],
    ['prophase', '/ˈprəʊ.feɪz/', 'n', 'kì đầu', 'Trong KHTN: Kì phân bào đầu tiên, NST kép đóng xoắn, màng nhân tiêu biến.', 'Chromosomes condense in prophase.', 'NST đóng xoắn ở kì đầu.'],
    ['metaphase', '/ˈmet.ə.feɪz/', 'n', 'kì giữa', 'Trong KHTN: Kì NST đóng xoắn cực đại và xếp ở mặt phẳng xích đạo; dễ quan sát NST nhất.', 'Chromosomes line up in metaphase.', 'NST xếp hàng ở kì giữa.'],
    ['anaphase', '/ˈæn.ə.feɪz/', 'n', 'kì sau', 'Trong KHTN: Kì NST hoặc chromatid di chuyển về hai cực tế bào.', 'Chromatids move apart in anaphase.', 'Các chromatid tách nhau ở kì sau.'],
    ['telophase', '/ˈtel.ə.feɪz/', 'n', 'kì cuối', 'Trong KHTN: Kì NST về hai cực, nhân mới hình thành, tế bào chất phân chia.', 'The cell pinches in two in telophase.', 'Tế bào thắt lại ở kì cuối.'],
    ['cytokinesis', '/ˌsaɪ.təʊ.kɪˈniː.sɪs/', 'n', 'phân chia tế bào chất', 'Trong KHTN: Giai đoạn chia tế bào chất, diễn ra cùng kì cuối của phân chia nhân.', 'Cytokinesis splits the cytoplasm.', 'Phân chia tế bào chất chia đôi tế bào chất.'],
    ['spindle-fibre', '/ˈspɪn.dəl ˈfaɪ.bər/', 'n', 'sợi thoi phân bào', 'Trong KHTN: Sợi gắn vào tâm động, kéo NST về hai cực.', 'Spindle fibres pull chromosomes apart.', 'Sợi thoi kéo NST ra hai phía.'],
    ['equatorial-plane', '/ˌek.wəˈtɔː.ri.əl pleɪn/', 'n', 'mặt phẳng xích đạo', 'Trong KHTN: Mặt phẳng ở giữa tế bào, nơi NST xếp hàng ở kì giữa.', 'Chromosomes line up on the equatorial plane.', 'NST xếp hàng trên mặt phẳng xích đạo.'],
    ['cell-cycle', '/sel ˈsaɪ.kəl/', 'n', 'chu kì tế bào', 'Trong KHTN: Chuỗi giai đoạn từ khi tế bào sinh ra đến khi phân chia xong.', 'The cell cycle includes interphase and mitosis.', 'Chu kì tế bào gồm kì trung gian và nguyên phân.'],
    ['tissue-culture', '/ˈtɪʃ.uː ˈkʌl.tʃər/', 'n', 'nuôi cấy mô', 'Trong KHTN: Kĩ thuật nhân nhanh cây có cùng kiểu gene nhờ nguyên phân.', 'Tissue culture copies plants quickly.', 'Nuôi cấy mô nhân nhanh cây trồng.'],
    ['stem-cell', '/stem sel/', 'n', 'tế bào gốc', 'Trong KHTN: Tế bào còn khả năng phân chia để tạo nhiều loại tế bào khác.', 'Stem cells can be stored in a bank.', 'Tế bào gốc có thể lưu trong ngân hàng.'],
    ['in-vitro-fertilisation', '/ɪn ˈviː.trəʊ ˌfɜː.tɪ.laɪˈzeɪ.ʃən/', 'n', 'thụ tinh trong ống nghiệm', 'Trong KHTN: Cho trứng và tinh trùng gặp nhau ngoài cơ thể, phục vụ y học, hiếm muộn.', 'In-vitro fertilisation helps some couples.', 'Thụ tinh trong ống nghiệm giúp một số cặp vợ chồng.'],
    ['fertilisation', '/ˌfɜː.tɪ.laɪˈzeɪ.ʃən/', 'n', 'thụ tinh', 'Trong KHTN: Giao tử đực kết hợp giao tử cái tạo hợp tử, phục hồi bộ NST lưỡng bội.', 'Fertilisation restores the diploid number.', 'Thụ tinh phục hồi bộ NST lưỡng bội.'],
    ['zygote', '/ˈzaɪ.ɡəʊt/', 'n', 'hợp tử', 'Trong KHTN: Tế bào lưỡng bội đầu tiên được tạo ra khi hai giao tử kết hợp.', 'The zygote divides by mitosis.', 'Hợp tử phân chia bằng nguyên phân.'],
    ['genetic-recombination', '/dʒəˈnet.ɪk ˌriː.kɒm.bɪˈneɪ.ʃən/', 'n', 'biến dị tổ hợp', 'Trong KHTN: Sự tổ hợp lại các allele của bố mẹ tạo kiểu gene, kiểu hình mới ở đời con.', 'Meiosis and fertilisation create recombination.', 'Giảm phân và thụ tinh tạo biến dị tổ hợp.'],
    ['independent-assortment', '/ˌɪn.dɪˈpen.dənt əˈsɔːt.mənt/', 'n', 'phân li độc lập', 'Trong KHTN: Các cặp NST phân li về giao tử độc lập với nhau.', 'Independent assortment gives many gamete types.', 'Phân li độc lập cho nhiều loại giao tử.'],
    ['autosome', '/ˈɔː.tə.səʊm/', 'n', 'NST thường', 'Trong KHTN: NST không phải NST giới tính; giống nhau ở cá thể đực và cái.', 'Humans have 22 pairs of autosomes.', 'Người có 22 cặp NST thường.'],
    ['sex-chromosome', '/seks ˈkrəʊ.mə.səʊm/', 'n', 'NST giới tính', 'Trong KHTN: NST mang gene xác định giới tính; khác nhau giữa đực và cái.', 'The sex chromosomes differ between the sexes.', 'NST giới tính khác nhau giữa hai giới.'],
    ['x-chromosome', '/eks ˈkrəʊ.mə.səʊm/', 'n', 'NST X', 'Trong KHTN: NST giới tính; nữ có hai chiếc XX, nam có một chiếc.', 'Females carry two X chromosomes.', 'Nữ mang hai NST X.'],
    ['y-chromosome', '/waɪ ˈkrəʊ.mə.səʊm/', 'n', 'NST Y', 'Trong KHTN: NST giới tính chỉ có ở cá thể đực của người và nhiều thú.', 'A sperm may carry an X or a Y chromosome.', 'Tinh trùng có thể mang X hoặc Y.'],
    ['z-chromosome', '/zed ˈkrəʊ.mə.səʊm/', 'n', 'NST Z', 'Trong KHTN: NST giới tính ở chim; con đực mang hai chiếc ZZ.', 'A male bird has two Z chromosomes.', 'Chim đực có hai NST Z.'],
    ['w-chromosome', '/ˈdʌb.əl.juː ˈkrəʊ.mə.səʊm/', 'n', 'NST W', 'Trong KHTN: NST giới tính ở chim; con cái mang ZW.', 'A female bird is ZW.', 'Chim cái là ZW.'],
    ['sex-determination', '/seks dɪˌtɜː.mɪˈneɪ.ʃən/', 'n', 'xác định giới tính', 'Trong KHTN: Cơ chế quyết định cá thể là đực hay cái.', 'Sex determination depends on the sex chromosomes.', 'Xác định giới tính phụ thuộc NST giới tính.'],
    ['sex-ratio', '/seks ˈreɪ.ʃiː.əʊ/', 'n', 'tỉ lệ giới tính', 'Trong KHTN: Tỉ lệ đực : cái; về lí thuyết là 1 : 1.', 'The sex ratio is about one to one.', 'Tỉ lệ giới tính xấp xỉ 1 : 1.'],
    ['haplodiploidy', '/ˌhæp.ləʊˈdɪp.lɔɪ.di/', 'n', 'xác định giới tính theo mức bội thể (ong, kiến)', 'Trong KHTN: Đực n từ trứng không thụ tinh, cái 2n từ trứng thụ tinh.', 'Bees use haplodiploidy.', 'Ong xác định giới tính theo mức bội thể.'],
    ['temperature-dependent-sex-determination', '/ˈtem.prɪ.tʃə dɪˈpen.dənt/', 'n', 'giới tính phụ thuộc nhiệt độ', 'Trong KHTN: Nhiệt độ ấp trứng quyết định tỉ lệ đực, cái ở một số bò sát.', 'Turtle sex depends on temperature.', 'Giới tính rùa phụ thuộc nhiệt độ.'],
    ['sex-hormone', '/seks ˈhɔː.məʊn/', 'n', 'hormone sinh dục', 'Trong KHTN: Hormone có thể làm đổi giới tính biểu hiện nếu tác động sớm.', 'A sex hormone can change a fish’s sex.', 'Hormone sinh dục có thể đổi giới tính của cá.'],
    ['sex-differentiation', '/seks ˌdɪf.ər.en.ʃiˈeɪ.ʃən/', 'n', 'phân hoá giới tính', 'Trong KHTN: Quá trình cơ thể phát triển thành đực hoặc cái, chịu ảnh hưởng của môi trường.', 'Sex differentiation is affected by the environment.', 'Phân hoá giới tính chịu ảnh hưởng của môi trường.'],
    ['sea-turtle', '/siː ˈtɜː.təl/', 'n', 'rùa biển (rùa xanh – vích)', 'Trong KHTN: Bò sát biển; giới tính con non phụ thuộc nhiệt độ ấp trứng.', 'Sea turtles lay eggs in the sand.', 'Rùa biển đẻ trứng trong cát.']
  ];
  GL.forEach((r) => { const k = 'c12-' + r[0]; if (!D.glossary[k]) D.glossary[k] = g(r[0].replace(/-/g, ' '), r[1], r[2], r[3], r[4], r[5], r[6]); });
  const gk = (n) => 'c12-' + n;
  /* ======================================================================
     5. BÀI HỌC (nội dung nguyên bản do nhóm dự án soạn theo cấu trúc, số hiệu hình/bảng của bài;
        không chép sách giáo khoa; đối chiếu sách in trước khi dùng chính thức)
     ====================================================================== */
  const P = (vi, en) => ({ t: 'p', vi, en });
  const H2 = (n, vi, en) => ({ t: 'h2', n, vi, en });
  const H3 = (vi, en) => ({ t: 'h3', vi, en });
  const L = (vi, en) => ({ vi, en });
  const ASK = (items) => ({ t: 'ask', style: 'num', lead: { vi: 'Câu hỏi', en: 'Questions' }, items: items.map((x) => L(x[0], x[1])) });
  const FIGB = (art, no, vi, en, wide) => ({ t: 'fig', art, no, vi, en, wide: wide !== false });
  const ACT = (no, tv, te, v, e) => ({ t: 'activity', no, title: { vi: tv, en: te }, vi: v, en: e });
  const SIM = (id) => ({ t: 'sim', id });
  const TIP = (items) => ({ t: 'tip', items: items.map((x) => L(x[0], x[1])) });
  const LIST = (items) => ({ t: 'list', items: items.map((x) => L(x[0], x[1])) });
  const OLIST = (items) => ({ t: 'olist', style: 'num', items: items.map((x) => L(x[0], x[1])) });
  const KEY = (tv, te, items) => ({ t: 'key', title: { vi: tv, en: te }, blocks: [LIST(items)] });
  const SUM = (items) => ({ t: 'summary', title: { vi: 'Tóm tắt bài học', en: 'Lesson summary' }, items: items.map((x) => L(x[0], x[1])) });
  const VOC = (keys) => ({ t: 'vocab', title: { vi: 'Từ vựng trong bài', en: 'Words from this lesson' }, hint: 'Bấm vào từ để xem ví dụ, bấm loa để nghe.', keys: keys.map(gk) });
  const GOALS = (items) => ({ t: 'goals', lead: { vi: 'Mục tiêu. Sau bài này em sẽ:', en: 'Aims. After this lesson you will:' }, items: items.map((x) => L(x[0], x[1])) });
  const Qz = (id, vi, en, opts, answer, whyVi, whyEn) => ({ id, vi, en, options: opts.map((o) => ({ vi: o[0], en: o[1] })), answer, whyVi, whyEn });
  const QUIZ = (items) => ({ t: 'quiz', title: { vi: 'Tự kiểm tra', en: 'Self-check' }, items });
  const TBL = (rows, head) => ({ t: 'table', head: head !== false, rows });
  const TOPIC = { label: 'Chương', labelEn: 'Chapter', number: 'XII', vi: 'Di truyền nhiễm sắc thể', en: 'Chromosomal inheritance' };
  /* câu hỏi sinh từ engine: đáp án luôn đúng theo tính toán */
  const nOf = (id) => E.species(id).n2;
  const opts4 = (right, wrongs) => { const a = [right].concat(wrongs.filter((x) => x !== right).slice(0, 3)); return a; };
  const numQ = (id, vi, en, right, wrong, whyVi, whyEn, shiftSeed) => { const set = opts4(right, wrong), order = shuffle(set.map((_, i) => i), shiftSeed || 3); const options = order.map((i) => [String(set[i]), String(set[i])]); return Qz(id, vi, en, options, order.indexOf(0), whyVi, whyEn); };

  D.lessons['khtn9-bai42'] = {
    gradeId: 9, number: '42', book: 'Khoa học tự nhiên 9', title: { vi: 'Nhiễm sắc thể và bộ nhiễm sắc thể', en: 'Chromosomes and the chromosome set' }, topic: TOPIC,
    spreadLabels: ['Mở đầu', 'Hình dạng, cấu trúc NST', 'Bộ NST', 'Thực hành kính hiển vi', 'Tổng kết'],
    pages: [
      { number: 181, blocks: [
        { t: 'banner' },
        GOALS([['Nêu được khái niệm nhiễm sắc thể.', 'State the concept of a chromosome.'], ['Mô tả được hình dạng NST qua hình vẽ NST ở kì giữa, có tâm động và các cánh.', 'Describe chromosome shape from a metaphase drawing with its centromere and arms.'], ['Mô tả được cấu trúc NST có lõi là DNA và cách sắp xếp của gene trên NST.', 'Describe the chromosome, whose core is DNA, and how genes are arranged on it.'], ['Phân biệt được bộ NST lưỡng bội và đơn bội; lấy được ví dụ minh hoạ.', 'Tell diploid from haploid chromosome sets, with examples.'], ['Lấy được ví dụ chứng minh mỗi loài có bộ NST đặc trưng.', 'Give examples showing that every species has its own chromosome set.'], ['Thực hành: quan sát tiêu bản NST dưới kính hiển vi.', 'Practice: observe a chromosome slide under a microscope.']]),
        P('Các nghiên cứu gần đây cho biết hệ gene của người gồm nhiều phân tử DNA rất dài, tổng cộng khoảng 3 tỉ cặp nucleotide, xếp thẳng ra dài tới cỡ một mét. Vậy làm cách nào chừng ấy DNA lại nằm gọn trong một cái nhân có đường kính chỉ khoảng 5 µm?', 'Recent research shows that the human gene set is made of very long DNA molecules, about 3 billion nucleotide pairs in all, which laid out straight would be about a metre long. How can that much DNA fit inside a nucleus only about 5 µm across?'),
        { t: 'mohinh', sgk: 'khtn9-bai42', trang: 181, href: 'mo-phong/bai-42/', vi: 'Mô hình 3D: Chuỗi ngọc sự sống', en: '3D model: From DNA to Chromosome', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        SIM('w42-pack'),
        H2('I', 'Nhiễm sắc thể', 'Chromosomes'),
        H3('1. Khái niệm nhiễm sắc thể', '1. The concept of a chromosome'),
        P('Khi nhuộm tế bào bằng thuốc nhuộm có tính kiềm rồi soi dưới kính hiển vi quang học, trong nhân thấy những cấu trúc bắt màu đậm; hình dạng của chúng thay đổi khi tế bào phân chia. Người ta gọi các cấu trúc đó là {chromosomes|c12-chromosome} (viết tắt NST).', 'When cells are stained with a basic dye and viewed under a light microscope, the nucleus shows strongly stained structures whose shape changes as the cell divides. These structures are called {chromosomes|c12-chromosome} (NST in Vietnamese).'),
        ASK([['Hoạt động: đọc thông tin và quan sát Hình 42.1. 1. NST phân bố ở đâu trong tế bào? 2. Nêu khái niệm NST.', 'Activity: read the text and look at Figure 42.1. 1. Where are chromosomes found in the cell? 2. State what a chromosome is.']]),
        FIGB('ch42a', '42.1', 'Nhiễm sắc thể trong tế bào (do nhóm dự án tự vẽ)', 'Chromosomes in a cell (drawn by the project team)')
      ] },
      { number: 182, blocks: [
        H3('2. Hình dạng và cấu trúc của nhiễm sắc thể', '2. Shape and structure of chromosomes'),
        H3('a) Hình dạng', 'a) Shape'),
        P('Hình dạng NST quan sát rõ nhất ở kì giữa của phân bào: lúc này NST ở trạng thái kép và đóng xoắn cực đại. Khi đó NST thường có dạng que, chữ V, chữ X hoặc hạt (Hình 42.2). Mỗi NST kép gồm hai {sister chromatids|c12-sister-chromatids} dính nhau ở {centromere|c12-centromere}; tâm động giúp NST bám vào thoi phân bào. Tâm động có thể ở giữa (tâm cân), sát đầu mút (tâm mút) hoặc ở các vị trí còn lại (tâm lệch); ở NST tâm lệch, tâm động chia NST thành cánh ngắn và cánh dài (Hình 42.3).', 'Chromosome shape is clearest at metaphase, when chromosomes are duplicated and coiled to the maximum. They are then usually rod-, V-, X- or dot-shaped (Figure 42.2). Each duplicated chromosome has two {sister chromatids|c12-sister-chromatids} joined at the {centromere|c12-centromere}, which helps it attach to the spindle. The centromere may be central (metacentric), near an end (acrocentric) or elsewhere (submetacentric); in a submetacentric chromosome it divides the chromosome into a short arm and a long arm (Figure 42.3).'),
        FIGB('ch42b', '42.2', 'Một số hình dạng của nhiễm sắc thể (tự vẽ)', 'Some shapes of chromosomes (own drawing)', false),
        FIGB('ch42c', '42.3', 'Hình dạng NST ở trạng thái đơn và kép (tự vẽ)', 'A chromosome in single and duplicated states (own drawing)', false),
        ASK([['1. Mô tả hình dạng và gọi tên vị trí tâm động của NST ở Hình 42.2a, b, c, d. 2. Các vị trí A, B, C ở Hình 42.2d ứng với bộ phận nào của NST?', '1. Describe the shape and name the centromere position in Figure 42.2a, b, c, d. 2. Which parts of a chromosome are A, B and C in Figure 42.2d?']]),
        SIM('w42-shape'),
        H3('b) Cấu trúc', 'b) Structure'),
        P('NST được tạo từ DNA và {histone proteins|c12-histone-protein}. Mỗi chromatid chứa một phân tử DNA liên kết với nhiều phân tử histone thành {chromatin fibre|c12-chromatin-fibre}; sợi này cuộn xoắn qua nhiều mức khác nhau để thành NST (Hình 42.4). Nhờ cách “đóng gói” đó, phân tử DNA rất dài mang nhiều gene vẫn nằm gọn trong nhân. Trong nhân tế bào, NST là cấu trúc mang gene, các gene xếp nối tiếp nhau theo chiều dọc của NST.', 'A chromosome is made of DNA and {histone proteins|c12-histone-protein}. Each chromatid holds one DNA molecule bound to many histone molecules as a {chromatin fibre|c12-chromatin-fibre}, which coils through several levels into the chromosome (Figure 42.4). This packaging lets a very long DNA molecule with many genes fit inside the nucleus. In the nucleus the chromosome is the structure that carries genes, arranged one after another along its length.'),
        FIGB('ch42d', '42.4', 'Cấu trúc của nhiễm sắc thể (mô hình minh hoạ tự vẽ)', 'Structure of a chromosome (own illustrative model)'),
        ASK([['1. Mỗi NST trong Hình 42.4 chứa bao nhiêu phân tử DNA? 2. Các gene sắp xếp thế nào trên NST?', '1. How many DNA molecules does each chromosome in Figure 42.4 hold? 2. How are genes arranged on a chromosome?']]),
        SIM('w42-gene')
      ] },
      { number: 183, blocks: [
        H2('II', 'Bộ nhiễm sắc thể', 'The chromosome set'),
        H3('1. Khái niệm bộ nhiễm sắc thể', '1. The concept of a chromosome set'),
        P('Trong nhân tế bào sinh dưỡng, các NST tồn tại thành từng cặp; hai chiếc của một cặp giống nhau về hình dạng, kích thước và cấu trúc nên gọi là cặp NST tương đồng (ví dụ ở ruồi giấm cái, Hình 42.5). Bộ NST gồm các cặp tương đồng gọi là bộ NST lưỡng bội, kí hiệu 2n. Trong giao tử, mỗi cặp tương đồng chỉ còn một chiếc, số NST giảm một nửa: đó là bộ NST đơn bội, kí hiệu n.', 'In the nucleus of a body cell chromosomes exist in pairs; the two members of a pair look alike in shape, size and structure, so they are homologous chromosomes (for example in a female fruit fly, Figure 42.5). A set made of homologous pairs is the diploid set, written 2n. In a gamete only one member of each pair is left, so the number is halved: this is the haploid set, written n.'),
        FIGB('ch42e', '42.5', 'Bộ NST lưỡng bội ở ruồi giấm cái (tự vẽ)', 'Diploid chromosome set of a female fruit fly (own drawing)', false),
        ACT(1, 'Bảng 42.1: số NST của một số loài', 'Table 42.1: chromosome numbers of some species', 'Nghiên cứu Bảng 42.1: 1. Xác định số NST trong giao tử của mỗi loài. 2. Nêu điểm khác nhau giữa bộ NST lưỡng bội và đơn bội. 3. Nhận xét về số NST của các loài.', 'Study Table 42.1: 1. Work out the number of chromosomes in the gametes of each species. 2. State how diploid and haploid sets differ. 3. Comment on the chromosome numbers of the species.'),
        TBL([[L('Loài', 'Species'), L('Người', 'Human'), L('Tinh tinh', 'Chimpanzee'), L('Gà', 'Chicken'), L('Cà chua', 'Tomato'), L('Ruồi giấm', 'Fruit fly'), L('Đậu Hà Lan', 'Pea'), L('Ngô', 'Maize'), L('Lúa nước', 'Rice'), L('Bắp cải', 'Cabbage')], [L('Tế bào sinh dưỡng (2n)', 'Body cell (2n)'), '46', '48', '78', '24', '8', '14', '20', '24', '18'], [L('Giao tử (n)', 'Gamete (n)'), '?', '?', '?', '?', '?', '?', '?', '?', '?']]),
        SIM('w42-karyo'),
        H3('2. Tính chất đặc trưng của bộ nhiễm sắc thể', '2. A species-specific property of the chromosome set'),
        ASK([['1. Dựa vào thông tin nào của Bảng 42.1 để nhận biết sự khác biệt bộ NST giữa các loài? 2. Đúng hay sai: cà chua và lúa nước cùng 2n = 24 nên có chung một bộ NST? Giải thích.', '1. From which information in Table 42.1 can you tell that species differ in their chromosome sets? 2. True or false: tomato and rice both have 2n = 24, so they share one chromosome set? Explain.']]),
        P('Mỗi loài có một bộ NST riêng, đặc trưng về số lượng, hình dạng và cấu trúc; mọi cá thể cùng loài đều mang bộ NST ấy (các giống ngô trồng ở nhiều nước đều có 2n = 20, nhiều giống chó nhà có 2n = 78). Số lượng NST khác nhau giữa các loài không cho biết loài nào tiến hoá hơn. Hai loài có thể cùng số NST nhưng hình dạng và cấu trúc NST vẫn khác nhau.', 'Each species has its own chromosome set, specific in number, shape and structure, and every individual of the species carries it (maize varieties grown in many countries all have 2n = 20; many dog breeds have 2n = 78). A different chromosome number does not show which species is more advanced in evolution. Two species can have the same number of chromosomes and still differ in their shape and structure.'),
        SIM('w42-compare')
      ] },
      { number: 184, blocks: [
        H2('III', 'Thực hành: quan sát tiêu bản NST dưới kính hiển vi', 'Practice: observing a chromosome slide under a microscope'),
        H3('1. Chuẩn bị', '1. Preparation'),
        LIST([['Dụng cụ: kính hiển vi quang học có vật kính 10×, 40×, 100×; dầu soi kính; giấy mềm, cồn 70°; bút vẽ, vở ghi; máy ảnh (nếu có).', 'Equipment: a light microscope with 10×, 40× and 100× objective lenses; immersion oil; soft paper and 70° alcohol; drawing pencil and notebook; a camera if available.'], ['Mẫu vật: tiêu bản cố định NST của tế bào một số loài.', 'Specimen: fixed chromosome slides of cells of some species.'], ['Cơ sở quan sát: dùng vật kính nhỏ để chọn vùng quan sát; tế bào ở kì trung gian không thấy rõ NST; NST rõ nhất ở kì giữa, khi đó NST tập trung ở giữa tế bào; sau đó đổi sang vật kính lớn hơn để đếm số lượng và nhìn hình dạng.', 'Basis: use a low-power lens to choose an area; chromosomes are not clear in interphase; they are clearest at metaphase, gathered in the middle of the cell; then switch to a stronger lens to count them and see their shape.']]),
        H3('2. Cách tiến hành', '2. Procedure'),
        OLIST([['Chọn vật kính 10× và chỉnh ánh sáng cho vừa mắt (Hình 42.6a).', 'Choose the 10× lens and adjust the light (Figure 42.6a).'], ['Đặt tiêu bản lên bàn kính, kẹp giữ lại; vặn ốc sơ cấp đưa vật kính 10× lại gần tiêu bản.', 'Put the slide on the stage and clip it; turn the coarse focus to bring the 10× lens close to the slide.'], ['Vặn ốc sơ cấp rồi ốc thứ cấp để hình NST thật rõ nét.', 'Turn the coarse and then the fine focus until the chromosomes are sharp.'], ['Chuyển sang vật kính 40× (Hình 42.6b).', 'Switch to the 40× lens (Figure 42.6b).'], ['Quan sát bằng vật kính 100×: nhỏ một giọt dầu soi kính lên tiêu bản (Hình 42.6c), hạ vật kính 100× cho đầu kính chạm giọt dầu, chỉ vặn ốc thứ cấp để lấy nét.', 'Observe with the 100× lens: put a drop of immersion oil on the slide (Figure 42.6c), lower the 100× lens so its tip touches the oil, and focus with the fine focus only.'], ['Lau sạch dầu trên vật kính 100× bằng giấy mềm tẩm cồn 70°, giữ yên vài giây cho giấy hút hết dầu, rồi kiểm tra mâm kính.', 'Wipe the oil off the 100× lens with soft paper wetted with 70° alcohol, hold still a few seconds so the paper takes up all the oil, then check the lens turret.']]),
        FIGB('ch42f', '42.6', 'Các bước quan sát tiêu bản NST dưới kính hiển vi (tự vẽ)', 'Steps for viewing a chromosome slide under a microscope (own drawing)'),
        SIM('w42-scope')
      ] },
      { number: 185, blocks: [
        H3('3. Kết quả', '3. Results'),
        P('Viết báo cáo thực hành gồm: họ tên, lớp; mục đích; dụng cụ; các bước tiến hành; kết quả quan sát hoặc ảnh chụp, vẽ NST vào vở rồi hoàn thành Bảng 42.2. Phần Kính hiển vi ảo ở trên có sẵn bảng này để em điền và lưu lại.', 'Write a practice report with: name and class; aim; equipment; steps; the observation results or photos, with the chromosomes drawn in your notebook, then complete Table 42.2. The virtual microscope above includes this table so you can fill it in and save it.'),
        TBL([[L('Loại tế bào', 'Cell type'), L('Số lượng NST', 'Number of chromosomes'), L('Mô tả hình dạng NST', 'Shape of the chromosomes'), L('Kiểu sắp xếp NST (giữa tế bào / ở 2 cực / ngẫu nhiên)', 'Arrangement (middle / two poles / random)')], ['?', '?', '?', '?'], ['?', '?', '?', '?']]),
        QUIZ([
          Qz('q1', 'Nhiễm sắc thể là:', 'A chromosome is:', [['cấu trúc mang gene nằm trong nhân tế bào', 'a structure carrying genes inside the nucleus'], ['một loại protein của màng', 'a protein of the membrane'], ['bào quan tạo năng lượng', 'an organelle making energy'], ['chất dự trữ trong tế bào chất', 'a store in the cytoplasm']], 0, 'NST là cơ sở vật chất chủ yếu của di truyền ở cấp độ tế bào.', 'It is the main material basis of heredity at cell level.'),
          Qz('q2', 'Hình dạng NST quan sát rõ nhất ở:', 'Chromosome shape is seen best at:', [['kì trung gian', 'interphase'], ['kì giữa', 'metaphase'], ['kì cuối', 'telophase'], ['lúc tế bào nghỉ', 'when the cell rests']], 1, 'Ở kì giữa NST kép và đóng xoắn cực đại.', 'At metaphase chromosomes are duplicated and coiled to the maximum.'),
          Qz('q3', 'Một NST kép gồm:', 'A duplicated chromosome consists of:', [['hai chromatid chị em dính nhau ở tâm động', 'two sister chromatids joined at the centromere'], ['hai NST khác nhau', 'two different chromosomes'], ['một phân tử RNA', 'one RNA molecule'], ['hai cặp tương đồng', 'two homologous pairs']], 0, 'Tâm động giữ hai chromatid và gắn thoi phân bào.', 'The centromere holds the two chromatids and the spindle.'),
          Qz('q4', 'NST được cấu tạo chủ yếu từ:', 'Chromosomes are made mainly of:', [['DNA và protein histone', 'DNA and histone proteins'], ['lipid và đường', 'lipids and sugars'], ['chỉ RNA', 'RNA only'], ['nước và muối', 'water and salts']], 0, 'DNA quấn quanh histone tạo sợi nhiễm sắc.', 'DNA winds around histones to form chromatin.'),
          Qz('q5', 'Một NST kép chứa bao nhiêu phân tử DNA?', 'How many DNA molecules does a duplicated chromosome hold?', [['1', '1'], ['2', '2'], ['4', '4'], ['46', '46']], 1, 'Mỗi chromatid chứa một phân tử DNA; NST đơn chỉ có 1.', 'Each chromatid has one DNA molecule; a single chromosome has 1.'),
          Qz('q6', 'Các gene sắp xếp trên NST:', 'Genes are arranged on a chromosome:', [['theo chiều dọc, nối tiếp nhau', 'lengthwise, one after another'], ['chồng lên nhau thành đống', 'piled up in a heap'], ['chỉ ở tâm động', 'only at the centromere'], ['ở màng nhân', 'on the nuclear envelope']], 0, 'Nhờ vậy gene được “đóng gói” gọn trong nhân.', 'So genes are packed neatly in the nucleus.'),
          numQ('q7', 'Người có 2n = 46. Giao tử của người có bao nhiêu NST?', 'Humans have 2n = 46. How many chromosomes does a human gamete have?', E.haploid(nOf('human')), [46, 92, 22], 'n = 2n : 2 = 46 : 2 = 23.', 'n = 2n : 2 = 46 : 2 = 23.', 2),
          numQ('q8', 'Ruồi giấm có 2n = 8. Có bao nhiêu cặp NST tương đồng?', 'A fruit fly has 2n = 8. How many homologous pairs?', E.pairs(nOf('fly')), [8, 2, 16], '8 : 2 = 4 cặp.', '8 : 2 = 4 pairs.', 4),
          numQ('q9', 'Gà có 2n = 78. Số NST trong tinh trùng của gà là:', 'A chicken has 2n = 78. A chicken sperm has how many chromosomes?', E.haploid(nOf('chicken')), [78, 156, 13], 'n = 78 : 2 = 39.', 'n = 78 : 2 = 39.', 5),
          numQ('q10', 'Ngô có 2n = 20. Tế bào hạt phấn có bao nhiêu NST?', 'Maize has 2n = 20. How many chromosomes in a pollen cell?', E.haploid(nOf('maize')), [20, 40, 5], 'n = 10.', 'n = 10.', 6),
          Qz('q11', 'Đúng hay sai: cà chua và lúa nước đều có 2n = 24 nên có cùng một bộ NST.', 'True or false: tomato and rice both have 2n = 24, so they have the same chromosome set.', [['Đúng', 'True'], ['Sai, vì hình dạng và cấu trúc NST của hai loài khác nhau', 'False, because the shape and structure of their chromosomes differ'], ['Đúng, vì cùng là thực vật', 'True, because both are plants'], ['Không thể biết', 'Cannot tell']], 1, 'Bộ NST đặc trưng cho loài về số lượng, hình dạng và cấu trúc.', 'A set is species-specific in number, shape and structure.'),
          Qz('q12', 'Khi quan sát NST bằng vật kính 100× cần nhỏ thêm:', 'To view chromosomes with the 100× lens you must add:', [['nước cất', 'distilled water'], ['dầu soi kính', 'immersion oil'], ['cồn 70°', '70° alcohol'], ['thuốc nhuộm', 'dye']], 1, 'Dầu giúp vật kính 100× cho hình rõ; cuối buổi lau sạch bằng giấy tẩm cồn 70°.', 'Oil gives the 100× lens a clear image; wipe it off with alcohol paper at the end.'),
          Qz('q13', 'Ở kì trung gian, NST thường:', 'In interphase chromosomes usually:', [['không nhìn rõ hình dạng', 'cannot be seen clearly in shape'], ['xếp ở giữa tế bào', 'line up in the middle'], ['đóng xoắn cực đại', 'are coiled to the maximum'], ['về hai cực', 'move to the poles']], 0, 'Phải tìm tế bào ở kì giữa để đếm NST.', 'Look for a metaphase cell to count chromosomes.'),
          Qz('q14', 'Số lượng NST khác nhau giữa hai loài cho biết:', 'A different chromosome number between two species shows:', [['loài nào tiến hoá hơn', 'which species is more advanced'], ['hai loài có bộ NST khác nhau về số lượng, chưa nói gì về mức tiến hoá', 'their sets differ in number, saying nothing about evolutionary level'], ['loài nào lớn hơn', 'which species is bigger'], ['loài nào sống lâu hơn', 'which species lives longer']], 1, 'Người (46) ít NST hơn gà (78) nhưng không kém tiến hoá hơn.', 'Humans (46) have fewer than chickens (78) but are not less evolved.')
        ]),
        KEY('Em đã học', 'What you have learned', [['NST là cấu trúc mang gene nằm trong nhân tế bào, là cơ sở vật chất chủ yếu của tính di truyền ở cấp độ tế bào.', 'Chromosomes carry genes in the nucleus and are the main material basis of heredity at cell level.'], ['Mỗi loài có bộ NST đặc trưng về số lượng, hình dạng và cấu trúc. Ở tế bào sinh dưỡng, NST thành từng cặp tương đồng (2n); ở giao tử, mỗi cặp chỉ còn một chiếc (n).', 'Each species has a set specific in number, shape and structure. In body cells chromosomes form homologous pairs (2n); in gametes one of each pair remains (n).'], ['NST gồm DNA và protein histone; mỗi NST đơn chứa một phân tử DNA, khi DNA tái bản NST đơn thành NST kép.', 'A chromosome is DNA plus histones; a single chromosome holds one DNA molecule, and when DNA replicates it becomes a duplicated chromosome.'], ['Gene xếp theo chiều dọc trên NST. Quan sát được NST dưới kính hiển vi và vẽ lại hình ảnh quan sát.', 'Genes lie lengthwise on the chromosome. Chromosomes can be seen under a microscope and drawn.']]),
        KEY('Em có thể', 'You can', [['Nhận biết trong cơ thể sinh vật, tế bào ở cơ quan nào mang bộ NST lưỡng bội hoặc đơn bội.', 'Tell which cells of an organism carry the diploid or the haploid set.'], ['Xác định số lượng và phân biệt hình dạng các NST trong tế bào qua tiêu bản dưới kính hiển vi.', 'Find the number of chromosomes in a cell and tell their shapes on a slide under the microscope.']]),
        TIP([['Em có biết? Ở ruồi giấm, NST Y vẫn có trong tế bào nhưng các nhà khoa học cho biết nó không mang gene nào. (Nhóm dự án diễn đạt lại; đối chiếu khung “Em có biết” của sách in.)', 'Did you know? In the fruit fly the Y chromosome is present in cells, yet scientists report that it carries no gene. (Reworded by the project team; check against the “Did you know” box of the printed book.)']]),
        SUM([['NST = DNA + histone, mang gene theo chiều dọc; kép gồm hai chromatid chị em dính ở tâm động.', 'Chromosome = DNA + histone, carrying genes lengthwise; a duplicated one has two sister chromatids joined at the centromere.'], ['Bộ NST 2n gồm các cặp tương đồng; giao tử có n = 2n : 2; mỗi loài một bộ đặc trưng.', 'The 2n set has homologous pairs; a gamete has n = 2n : 2; each species has its own set.']]),
        VOC(['chromosome', 'chromatid', 'sister-chromatids', 'centromere', 'arm', 'metacentric', 'submetacentric', 'acrocentric', 'histone-protein', 'chromatin-fibre', 'homologous-chromosomes', 'diploid', 'haploid', 'karyotype', 'species-specific', 'somatic-cell', 'gamete', 'microscope', 'objective-lens', 'eyepiece', 'coarse-focus', 'fine-focus', 'immersion-oil', 'prepared-slide', 'specimen']),
        SIM('w42-review')
      ] }
    ]
  };
  D.lessons['khtn9-bai43'] = {
    gradeId: 9, number: '43', book: 'Khoa học tự nhiên 9', title: { vi: 'Nguyên phân và giảm phân', en: 'Mitosis and meiosis' }, topic: TOPIC,
    spreadLabels: ['Nguyên phân', 'Giảm phân', 'Biến dị tổ hợp', 'So sánh, mối quan hệ', 'Ứng dụng, tổng kết'],
    pages: [
      { number: 186, blocks: [
        { t: 'banner' },
        GOALS([['Nêu được khái niệm nguyên phân và giảm phân, lấy được ví dụ; nêu được ý nghĩa di truyền học của hai quá trình.', 'State what mitosis and meiosis are, give examples, and state their genetic significance.'], ['Phân biệt được nguyên phân, giảm phân và mối liên hệ giữa hai quá trình trong sinh sản hữu tính.', 'Tell mitosis from meiosis and describe how they relate in sexual reproduction.'], ['Qua sơ đồ lai hai cặp gene, trình bày được cơ chế biến dị tổ hợp trong giảm phân và thụ tinh.', 'Using a two-gene cross, explain how recombination arises in meiosis and fertilisation.'], ['Nêu được NST vừa mang thông tin di truyền vừa là đơn vị truyền đạt vật chất di truyền qua các thế hệ tế bào và cơ thể.', 'State that chromosomes both carry genetic information and pass genetic material on through cell and body generations.'], ['Trình bày được các ứng dụng của nguyên phân và giảm phân trong thực tiễn.', 'Describe practical uses of mitosis and meiosis.']]),
        P('Tại sao một quả trứng gà mới đẻ chỉ chứa một tế bào hợp tử, mà sau thời gian gà mẹ ấp lại nở ra một gà con gồm hàng tỉ tế bào?', 'Why does a newly laid hen’s egg hold a single zygote, yet after incubation it hatches a chick made of billions of cells?'),
        H2('I', 'Nguyên phân', 'Mitosis'),
        H3('1. Khái niệm nguyên phân', '1. The concept of mitosis'),
        P('Ở sinh vật nhân thực, tế bào sinh ra và lớn lên đến một mức nhất định thì phân chia bằng nguyên phân để tạo tế bào mới. {Mitosis|c12-mitosis} xảy ra ở hầu hết tế bào sinh dưỡng và ở tế bào sinh sản đang giai đoạn sinh trưởng. Quá trình gồm hai giai đoạn: phân chia nhân và phân chia tế bào chất. Phân chia nhân đi qua bốn kì (Hình 43.1); NST đã nhân đôi từ trước khi vào kì đầu. Phân chia tế bào chất diễn ra cùng lúc với kì cuối.', 'In eukaryotes, cells that are born and grow to a certain size divide by mitosis to make new cells. {Mitosis|c12-mitosis} occurs in most body cells and in reproductive cells that are still growing. It has two stages: division of the nucleus and division of the cytoplasm. Nuclear division passes through four phases (Figure 43.1); the chromosomes were already replicated before prophase. The cytoplasm divides at the same time as telophase.'),
        FIGB('ch43a', '43.1', 'Sơ đồ quá trình nguyên phân ở tế bào động vật (tự vẽ, sơ đồ giản lược)', 'Mitosis in an animal cell (own drawing, simplified diagram)'),
        ASK([['Hoạt động: đọc thông tin và quan sát Hình 43.1. 1. Từ một tế bào mẹ, một lần nguyên phân tạo ra bao nhiêu tế bào con? 2. So sánh bộ NST của tế bào con với tế bào mẹ. 3. Nguyên phân là gì?', 'Activity: read and observe Figure 43.1. 1. How many daughter cells does one mitosis make from one mother cell? 2. Compare the chromosome set of the daughter cells with the mother cell. 3. What is mitosis?']]),
        { t: 'mohinh', sgk: 'khtn9-bai43', trang: 186, href: 'mo-phong/bai-43/', vi: 'Mô hình 3D: Nhiễm sắc thể chia đôi', en: '3D model: Mitosis and Meiosis', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        SIM('w43-mit')
      ] },
      { number: 187, blocks: [
        P('Mỗi lần nguyên phân, một tế bào mẹ cho hai tế bào con. Các tế bào con lại có thể tiếp tục nguyên phân để tạo nhiều thế hệ tế bào mới, xây dựng mô, cơ quan hoặc thay thế tế bào bị thương, tế bào già chết. Ví dụ: ở thực vật, khi hạt nảy mầm, tế bào phôi nguyên phân liên tiếp rồi biệt hoá thành rễ, thân, lá; ở người, tế bào ở tầng sống của da nguyên phân liên tục để thay tế bào da chết.', 'Each mitosis turns one mother cell into two daughter cells. These may divide again to give many generations of new cells that build tissues and organs or replace injured and dying cells. Examples: when a seed germinates the embryo cells divide again and again and then differentiate into roots, stem and leaves; in humans, cells in the living layer of the skin divide continually to replace dead skin cells.'),
        ASK([['Nêu thêm ví dụ về nguyên phân mà em biết.', 'Give another example of mitosis that you know.']]),
        SIM('w43-examples'),
        H3('2. Ý nghĩa di truyền học của nguyên phân', '2. Genetic significance of mitosis'),
        P('Ở cơ thể đa bào, nhờ nguyên phân mà các thế hệ tế bào luôn nhận bộ NST giống nhau và giống tế bào mẹ. Ở loài sinh sản vô tính, vật chất di truyền của cơ thể mẹ được truyền nguyên vẹn cho đời con cháu. Ở sinh vật đơn bào nhân thực, nguyên phân chính là hình thức sinh sản của tế bào mẹ để tạo thế hệ con có vật chất di truyền giống mình.', 'In a many-celled body, mitosis ensures that all generations of cells receive the same chromosome set as the mother cell. In organisms reproducing asexually, the mother’s genetic material passes intact to the offspring. In single-celled eukaryotes mitosis itself is reproduction, giving offspring with the same genetic material.'),
        H2('II', 'Giảm phân', 'Meiosis'),
        H3('1. Khái niệm giảm phân', '1. The concept of meiosis'),
        P('Trong sinh sản hữu tính, vật chất di truyền của hợp tử là sự kết hợp vật chất di truyền của bố và mẹ. Để bộ NST đặc trưng của loài không đổi qua các thế hệ, quá trình giảm phân ở bố mẹ phải tạo giao tử có số NST giảm đi một nửa so với tế bào sinh dưỡng.', 'In sexual reproduction the genetic material of the zygote combines that of father and mother. To keep the species’ chromosome set unchanged across generations, meiosis in the parents must make gametes with half the chromosome number of body cells.'),
        ASK([['Quan sát Hình 43.2. 1. Từ một tế bào mẹ, giảm phân tạo ra bao nhiêu tế bào con? 2. So sánh bộ NST của tế bào con với tế bào mẹ. 3. Giảm phân là gì?', 'Observe Figure 43.2. 1. How many daughter cells does meiosis make from one mother cell? 2. Compare the chromosome set of the daughter cells with the mother cell. 3. What is meiosis?']]),
        FIGB('ch43b', '43.2', 'Sơ đồ quá trình giảm phân ở tế bào động vật (tự vẽ, sơ đồ giản lược)', 'Meiosis in an animal cell (own drawing, simplified diagram)'),
        { t: 'mohinh', sgk: 'khtn9-bai43', trang: 187, href: 'mo-phong/bai-43/', vi: 'Mô hình 3D: Nhiễm sắc thể chia đôi', en: '3D model: Mitosis and Meiosis', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        SIM('w43-mei')
      ] },
      { number: 188, blocks: [
        P('{Meiosis|c12-meiosis} xảy ra ở các tế bào tham gia sinh sản hữu tính (tế bào sinh dục ở giai đoạn chín). Quá trình gồm hai lần phân bào liên tiếp là giảm phân I và giảm phân II, trong khi NST chỉ nhân đôi một lần, trước khi vào giảm phân I. Ví dụ: ở nam giới đến tuổi dậy thì, tế bào sinh tinh (2n) trong tinh hoàn giảm phân tạo tinh trùng (n); ở cây ngô, tế bào trứng (n) hình thành trong noãn nằm ở bầu nhụy, trong đó mỗi tế bào mẹ đại bào tử (2n) giảm phân cho bốn đại bào tử (n).', '{Meiosis|c12-meiosis} occurs in cells taking part in sexual reproduction (sex cells in their maturing stage). It consists of two successive divisions, meiosis I and meiosis II, while the chromosomes replicate only once, before meiosis I. Examples: in boys at puberty, sperm-making cells (2n) in the testis divide by meiosis into sperm (n); in maize the egg cell (n) forms in an ovule inside the ovary, where each megaspore mother cell (2n) undergoes meiosis to give four megaspores (n).'),
        ASK([['Nêu thêm ví dụ về giảm phân mà em biết.', 'Give another example of meiosis that you know.']]),
        H3('2. Ý nghĩa di truyền học của giảm phân', '2. Genetic significance of meiosis'),
        P('Giảm phân tạo giao tử đơn bội. Khi thụ tinh, giao tử đực kết hợp giao tử cái để khôi phục bộ NST lưỡng bội của hợp tử. Nhờ giảm phân đi cùng thụ tinh, đời con nhận vật chất di truyền của cả bố và mẹ. Mặt khác, giảm phân tạo giao tử mang các tổ hợp NST khác nhau, nên khi thụ tinh các giao tử đực và cái kết hợp ngẫu nhiên cho vô số kiểu tổ hợp NST ở hợp tử (biến dị tổ hợp), làm đời con có nhiều kiểu gene và kiểu hình. Sự đa dạng đó là nguồn biến dị di truyền phong phú của quần thể.', 'Meiosis makes haploid gametes. At fertilisation a male and a female gamete join to restore the diploid set of the zygote. Meiosis together with fertilisation lets offspring receive genetic material from both parents. Also, meiosis makes gametes with different combinations of chromosomes, so at fertilisation male and female gametes combine at random into countless chromosome combinations in the zygote (genetic recombination), giving offspring many genotypes and phenotypes. This variety is a rich source of heritable variation in a population.'),
        ASK([['Quan sát Hình 43.3 và vận dụng kiến thức đã học. 1. Thế hệ F₁ có bao nhiêu loại kiểu gene và kiểu hình mới do tổ hợp lại các allele của bố mẹ? 2. Những quá trình nào làm xuất hiện biến dị tổ hợp ở phép lai này? Giải thích.', 'Observe Figure 43.3 and use what you know. 1. How many new genotypes and phenotypes does the F₁ have from recombining the parents’ alleles? 2. Which processes create recombination in this cross? Explain.']]),
        P('Xét phép lai hai cặp gene quy định chiều cao cây và màu hoa ở đậu Hà Lan. Quy ước: A thân cao, a thân thấp; B hoa tím, b hoa trắng. Hai cặp gene nằm trên hai cặp NST tương đồng khác nhau.', 'Consider a cross of two gene pairs for plant height and flower colour in pea. Key: A tall, a short; B purple, b white. The two gene pairs lie on two different pairs of homologous chromosomes.'),
        FIGB('ch43c', '43.3', 'Sơ đồ phép lai hai cặp gene ở đậu Hà Lan (tự vẽ)', 'Diagram of a two-gene cross in pea (own drawing)'),
        SIM('w43-recomb')
      ] },
      { number: 189, blocks: [
        H2('III', 'Phân biệt nguyên phân, giảm phân và mối quan hệ giữa hai quá trình', 'Telling mitosis and meiosis apart, and how they are related'),
        H3('1. Phân biệt nguyên phân, giảm phân', '1. Mitosis versus meiosis'),
        P('Ở cơ thể đa bào, phần lớn tế bào chỉ có một kiểu phân bào là nguyên phân. Riêng các tế bào tham gia sinh sản hữu tính có thể thực hiện cả nguyên phân và giảm phân. Hai quá trình có điểm khác nhau nhưng cũng có quan hệ qua lại.', 'In a many-celled body most cells only divide by mitosis. Only cells taking part in sexual reproduction can do both mitosis and meiosis. The two processes differ, yet they are linked.'),
        ACT(1, 'Bảng 43.1: phân biệt nguyên phân và giảm phân', 'Table 43.1: mitosis versus meiosis', 'Cho các từ khoá: bộ NST n; bộ NST 2n; khác tế bào mẹ; giống tế bào mẹ; hai tế bào con; bốn tế bào con; tế bào sinh dưỡng; tế bào sinh dục giai đoạn chín. Dựa vào kiến thức đã học, dùng các từ khoá để hoàn thành bảng phân biệt.', 'Given the key terms: n set; 2n set; different from the mother cell; same as the mother cell; two daughter cells; four daughter cells; body cell; maturing sex cell. Use what you have learned to complete the comparison table.'),
        TBL([[L('Nội dung phân biệt', 'Point of comparison'), L('Nguyên phân', 'Mitosis'), L('Giảm phân', 'Meiosis')], [L('Tế bào thực hiện phân bào', 'Cell that divides'), '?', '?'], [L('Kết quả từ một tế bào mẹ (2n)', 'Result from one mother cell (2n)'), '?', '?'], [L('Số lượng NST trong tế bào con', 'Chromosomes in the daughter cells'), '?', '?'], [L('Bộ NST tế bào con giống hay khác tế bào mẹ', 'Daughter set same as or different from mother'), '?', '?']]),
        SIM('w43-compare'),
        H3('2. Mối quan hệ giữa nguyên phân và giảm phân trong sinh sản hữu tính', '2. How mitosis and meiosis relate in sexual reproduction'),
        P('Ở sinh vật sinh sản hữu tính, bộ NST đặc trưng của loài được giữ ổn định qua các thế hệ cơ thể nhờ ba quá trình: nguyên phân, giảm phân và thụ tinh. Mối quan hệ giữa ba quá trình thể hiện ở Hình 43.4.', 'In sexually reproducing organisms the species’ chromosome set stays stable over generations through three processes: mitosis, meiosis and fertilisation. Figure 43.4 shows how they are linked.'),
        FIGB('ch43d', '43.4', 'Mối quan hệ giữa nguyên phân, giảm phân và thụ tinh (tự vẽ)', 'How mitosis, meiosis and fertilisation are linked (own drawing)'),
        ASK([['1. Nêu mối quan hệ giữa nguyên phân, giảm phân trong sinh sản hữu tính. 2. Đúng hay sai: NST vừa là vật chất mang thông tin di truyền, vừa là đơn vị truyền đạt vật chất di truyền qua các thế hệ tế bào và thế hệ cơ thể? Giải thích.', '1. State how mitosis and meiosis are related in sexual reproduction. 2. True or false: a chromosome both carries genetic information and is the unit that passes genetic material through cell generations and body generations? Explain.']]),
        SIM('w43-cycle')
      ] },
      { number: 190, blocks: [
        H2('IV', 'Ứng dụng của nguyên phân và giảm phân trong thực tiễn', 'Practical uses of mitosis and meiosis'),
        P('Nguyên phân và giảm phân giúp sinh vật sinh trưởng, phát triển và sinh sản. Con người đã và đang ứng dụng các quá trình này trên nhiều đối tượng sinh vật khác nhau.', 'Mitosis and meiosis let organisms grow, develop and reproduce. People have used and still use these processes with many kinds of organisms.'),
        ASK([['Quan sát Hình 43.5, cho biết công nghệ nào ứng dụng nguyên phân, công nghệ nào ứng dụng giảm phân và thụ tinh.', 'Look at Figure 43.5 and say which technology uses mitosis and which uses meiosis and fertilisation.']]),
        FIGB('ch43e', '43.5', 'Một số công nghệ ứng dụng nguyên phân, giảm phân và thụ tinh (tự vẽ, minh hoạ)', 'Some technologies using mitosis, meiosis and fertilisation (own illustration)'),
        SIM('w43-apps'),
        QUIZ([
          Qz('q1', 'Từ một tế bào mẹ, một lần nguyên phân tạo ra:', 'From one mother cell one mitosis makes:', [['2 tế bào con giống nhau và giống tế bào mẹ', '2 daughter cells identical to each other and to the mother cell'], ['4 tế bào con n', '4 daughter cells with n'], ['1 tế bào', '1 cell'], ['2 tế bào có số NST giảm một nửa', '2 cells with half the chromosomes']], 0, 'Nguyên phân giữ nguyên bộ NST.', 'Mitosis keeps the chromosome set.'),
          Qz('q2', 'Từ một tế bào sinh dục chín (2n), giảm phân tạo ra:', 'From one maturing sex cell (2n), meiosis makes:', [['2 tế bào 2n', '2 cells with 2n'], ['4 tế bào n', '4 cells with n'], ['4 tế bào 2n', '4 cells with 2n'], ['1 tế bào n', '1 cell with n']], 1, 'Hai lần phân bào liên tiếp, NST nhân đôi một lần.', 'Two successive divisions, one replication.'),
          Qz('q3', 'Số lần NST nhân đôi trong cả quá trình giảm phân là:', 'The number of times chromosomes replicate in the whole of meiosis is:', [['0', '0'], ['1', '1'], ['2', '2'], ['4', '4']], 1, 'Chỉ một lần, trước giảm phân I.', 'Only once, before meiosis I.'),
          Qz('q4', 'Với 2n = 8, ở kì giữa nguyên phân mỗi tế bào có:', 'With 2n = 8, at mitotic metaphase each cell has:', [['8 NST kép (16 chromatid)', '8 duplicated chromosomes (16 chromatids)'], ['16 NST đơn', '16 single chromosomes'], ['4 NST kép', '4 duplicated chromosomes'], ['8 NST đơn', '8 single chromosomes']], 0, 'NST đã nhân đôi nên mỗi NST có 2 chromatid.', 'Chromosomes have replicated, so each has 2 chromatids.'),
          numQ('q5', 'Với 2n = 8, ở kì sau nguyên phân tế bào có bao nhiêu NST (đơn)?', 'With 2n = 8, how many (single) chromosomes does the cell have at mitotic anaphase?', E.stageInfo('mit', 4, 8).perCell.nst, [8, 4, 32], 'Các chromatid tách ra thành NST đơn: 8 × 2 = 16.', 'Chromatids separate into single chromosomes: 8 × 2 = 16.', 7),
          numQ('q6', 'Một tế bào nguyên phân 10 lần liên tiếp tạo ra bao nhiêu tế bào?', 'How many cells does one cell make after 10 successive mitoses?', E.cellsAfter(10), [100, 20, 512], '2¹⁰ = 1 024.', '2¹⁰ = 1,024.', 8),
          numQ('q7', 'Nuôi cấy mô: từ 1 tế bào cần mấy lần nguyên phân để có 1 024 tế bào?', 'In tissue culture, how many mitoses turn 1 cell into 1,024 cells?', E.divisionsFor(1024), [20, 1024, 5], '2ᵏ = 1 024 nên k = 10.', '2ᵏ = 1,024 so k = 10.', 9),
          numQ('q8', 'Cơ thể AaBb (hai cặp gene phân li độc lập) cho bao nhiêu loại giao tử?', 'How many gamete types does an AaBb organism (two independently assorting gene pairs) make?', E.gametes('AaBb').length, [2, 8, 16], '2² = 4: AB, Ab, aB, ab.', '2² = 4: AB, Ab, aB, ab.', 10),
          numQ('q9', 'Phép lai ♂ AaBb × ♀ Aabb cho bao nhiêu tổ hợp ở F₁?', 'The cross ♂ AaBb × ♀ Aabb gives how many combinations in the F₁?', E.cross('AaBb', 'Aabb').combos, [16, 4, 6], '4 loại giao tử đực × 2 loại giao tử cái = 8.', '4 male gamete types × 2 female types = 8.', 11),
          numQ('q10', 'Phép lai trên cho bao nhiêu loại kiểu gene ở F₁?', 'How many genotypes does the cross give in the F₁?', E.cross('AaBb', 'Aabb').nGeno, [8, 4, 9], '(AA, Aa, aa) × (Bb, bb) = 6 kiểu gene.', '(AA, Aa, aa) × (Bb, bb) = 6 genotypes.', 12),
          Qz('q11', 'Tỉ lệ kiểu hình ở F₁ của phép lai trên là:', 'The phenotype ratio in the F₁ of that cross is:', [['9 : 3 : 3 : 1', '9 : 3 : 3 : 1'], ['3 : 3 : 1 : 1', '3 : 3 : 1 : 1'], ['1 : 1 : 1 : 1', '1 : 1 : 1 : 1'], ['3 : 1', '3 : 1']], 1, 'Cao–tím 3/8, cao–trắng 3/8, thấp–tím 1/8, thấp–trắng 1/8.', 'Tall–purple 3/8, tall–white 3/8, short–purple 1/8, short–white 1/8.'),
          Qz('q12', 'Biến dị tổ hợp xuất hiện nhờ:', 'Genetic recombination arises thanks to:', [['giảm phân và thụ tinh', 'meiosis and fertilisation'], ['chỉ nguyên phân', 'mitosis only'], ['chỉ quang hợp', 'photosynthesis only'], ['chỉ trao đổi chất', 'metabolism only']], 0, 'Giảm phân tạo giao tử khác nhau; thụ tinh kết hợp ngẫu nhiên.', 'Meiosis makes different gametes; fertilisation joins them at random.'),
          Qz('q13', 'Công nghệ nào dưới đây ứng dụng giảm phân và thụ tinh?', 'Which technology uses meiosis and fertilisation?', [['nuôi cấy mô thực vật', 'plant tissue culture'], ['thụ tinh trong ống nghiệm', 'in-vitro fertilisation'], ['nuôi cấy tế bào gốc', 'stem-cell culture'], ['nuôi cấy tế bào ung thư', 'cancer-cell culture']], 1, 'Các công nghệ còn lại nhân tế bào bằng nguyên phân.', 'The others multiply cells by mitosis.'),
          Qz('q14', 'Sơ đồ đúng của sinh sản hữu tính là:', 'The correct scheme of sexual reproduction is:', [['2n → nguyên phân → n → thụ tinh → 2n', '2n → mitosis → n → fertilisation → 2n'], ['2n → giảm phân → n → thụ tinh → 2n → nguyên phân → cơ thể 2n', '2n → meiosis → n → fertilisation → 2n → mitosis → organism 2n'], ['n → giảm phân → 2n', 'n → meiosis → 2n'], ['2n → thụ tinh → n', '2n → fertilisation → n']], 1, 'Giữ bộ NST ổn định qua các thế hệ.', 'It keeps the chromosome set stable across generations.')
        ]),
        KEY('Em đã học', 'What you have learned', [['Nguyên phân là phân bào mà các tế bào con có bộ NST giống nhau và giống tế bào mẹ.', 'Mitosis is a division in which daughter cells have the same chromosome set as one another and as the mother cell.'], ['Giảm phân là phân bào ở tế bào tham gia sinh sản hữu tính: từ một tế bào mẹ tạo bốn tế bào con có số NST giảm đi một nửa, chứa các tổ hợp NST khác nhau.', 'Meiosis is the division of cells in sexual reproduction: one mother cell gives four daughter cells with half the chromosomes and different chromosome combinations.'], ['Nguyên phân, giảm phân và thụ tinh phối hợp để duy trì bộ NST đặc trưng của loài; giảm phân và thụ tinh làm xuất hiện biến dị tổ hợp.', 'Mitosis, meiosis and fertilisation work together to keep the species’ chromosome set; meiosis and fertilisation create recombination.'], ['NST vừa là vật chất mang thông tin di truyền, vừa là đơn vị truyền đạt vật chất di truyền qua các thế hệ tế bào và cơ thể.', 'The chromosome both carries genetic information and is the unit passing genetic material through generations of cells and bodies.']]),
        KEY('Em có thể', 'You can', [['Giải thích được hiện tượng vết thương ở người liền lại sau một thời gian.', 'Explain why a wound in a person heals after some time.']]),
        TIP([['Em có biết? Kỉ lục thời gian phân bào thuộc về tế bào sinh trứng của nữ giới: các noãn bào đã bắt đầu giảm phân khi bé gái còn trong bụng mẹ rồi dừng lại ở giai đoạn đầu giảm phân I; đến tuổi dậy thì, mỗi tháng thường có một noãn bào chín, kết thúc giảm phân I và dừng ở kì giữa giảm phân II; giảm phân II chỉ hoàn tất nếu tinh trùng xâm nhập. Nếu mẹ sinh con đầu lòng năm 24 tuổi thì tế bào trứng ấy đã bắt đầu giảm phân khoảng 24 + 1 = 25 năm trước. (Nhóm dự án diễn đạt lại.)', 'Did you know? The record for the length of a cell division belongs to egg-making cells: the oocytes start meiosis before the girl is born and pause early in meiosis I; from puberty one usually matures each month, finishes meiosis I and pauses at metaphase II; meiosis II is completed only if a sperm enters. If a mother has her first child at 24, that egg cell began meiosis about 24 + 1 = 25 years earlier. (Reworded by the project team.)']]),
        SIM('w43-record'),
        SUM([['Nguyên phân: 1 tế bào 2n → 2 tế bào 2n giống nhau; sau k lần được 2ᵏ tế bào.', 'Mitosis: 1 cell 2n → 2 identical 2n cells; after k rounds 2ᵏ cells.'], ['Giảm phân: 1 tế bào 2n → 4 tế bào n; k cặp gene dị hợp cho 2ᵏ loại giao tử.', 'Meiosis: 1 cell 2n → 4 cells n; k heterozygous gene pairs give 2ᵏ gamete types.'], ['Giảm phân + thụ tinh → biến dị tổ hợp; nguyên phân + giảm phân + thụ tinh giữ bộ NST ổn định.', 'Meiosis + fertilisation → recombination; mitosis + meiosis + fertilisation keep the set stable.']]),
        VOC(['cell-division', 'mitosis', 'meiosis', 'interphase', 'prophase', 'metaphase', 'anaphase', 'telophase', 'cytokinesis', 'spindle-fibre', 'equatorial-plane', 'cell-cycle', 'tissue-culture', 'stem-cell', 'in-vitro-fertilisation', 'fertilisation', 'zygote', 'genetic-recombination', 'independent-assortment'])
      ] }
    ]
  };
  D.lessons['khtn9-bai44'] = {
    gradeId: 9, number: '44', book: 'Khoa học tự nhiên 9', title: { vi: 'Nhiễm sắc thể giới tính và cơ chế xác định giới tính', en: 'Sex chromosomes and sex determination' }, topic: TOPIC,
    spreadLabels: ['NST thường và NST giới tính', 'Cơ chế xác định giới tính', 'Yếu tố ảnh hưởng, tổng kết'],
    pages: [
      { number: 191, blocks: [
        { t: 'banner' },
        GOALS([['Nêu được khái niệm nhiễm sắc thể giới tính và nhiễm sắc thể thường.', 'State what sex chromosomes and autosomes are.'], ['Trình bày được cơ chế xác định giới tính; nêu được một số yếu tố ảnh hưởng đến sự phân hoá giới tính.', 'Describe how sex is determined and name some factors affecting sex differentiation.']]),
        P('Một cặp vợ chồng có thể sinh con trai hoặc con gái. Theo em, giới tính của con là do bố hay do mẹ truyền cho? Hãy giải thích.', 'A married couple may have a boy or a girl. In your opinion, is the child’s sex passed on by the father or the mother? Explain.'),
        H2('I', 'Nhiễm sắc thể thường và nhiễm sắc thể giới tính', 'Autosomes and sex chromosomes'),
        P('Bộ NST trong tế bào của đa số sinh vật nhân thực gồm {autosomes|c12-autosome} và {sex chromosomes|c12-sex-chromosome}. Ví dụ ở người, tế bào sinh dưỡng có 46 NST, tức 23 cặp: 22 cặp NST thường giống nhau ở nam và nữ, cặp còn lại là cặp NST giới tính, khác nhau giữa nam và nữ. Nam có cặp NST giới tính không tương đồng hoàn toàn, kí hiệu XY; nữ có cặp tương đồng, kí hiệu XX (Hình 44.1). Bộ NST lưỡng bội của nam viết 44A + XY, của nữ viết 44A + XX.', 'The chromosome set of most eukaryotic cells has {autosomes|c12-autosome} and {sex chromosomes|c12-sex-chromosome}. In humans a body cell has 46 chromosomes, or 23 pairs: 22 pairs of autosomes alike in men and women, and one pair of sex chromosomes that differ between men and women. A man has a pair that is not fully homologous, written XY; a woman has a homologous pair, written XX (Figure 44.1). The diploid set of a man is written 44A + XY, of a woman 44A + XX.'),
        FIGB('ch44a', '44.1', 'Bộ NST lưỡng bội ở nam và nữ (sơ đồ tự vẽ)', 'The diploid chromosome set of a man and a woman (own diagram)'),
        ASK([['Đọc thông tin và quan sát Hình 44.1. 1. Nhận xét về số lượng, hình dạng của NST thường và NST giới tính. 2. Nêu khái niệm NST thường, NST giới tính.', 'Read and observe Figure 44.1. 1. Comment on the number and shape of autosomes and sex chromosomes. 2. State what autosomes and sex chromosomes are.']]),
        SIM('w44-karyo')
      ] },
      { number: 192, blocks: [
        H2('II', 'Cơ chế xác định giới tính', 'Mechanisms of sex determination'),
        P('Giới tính của đa số loài phụ thuộc vào cặp NST giới tính có trong tế bào. Ở ruồi giấm, ở người và các động vật có vú khác, cá thể đực có cặp NST giới tính gồm hai chiếc khác nhau (XY), cá thể cái có hai chiếc giống nhau (XX). Ở chim, một số loài cá và một số côn trùng thì ngược lại: con đực mang hai chiếc giống nhau (ZZ), con cái mang hai chiếc khác nhau (ZW).', 'In most species sex depends on the pair of sex chromosomes in the cell. In fruit flies, humans and other mammals the male has two different sex chromosomes (XY) and the female two alike (XX). In birds, some fish and some insects it is the other way round: the male has two alike (ZZ) and the female two different (ZW).'),
        P('Ngoài kiểu phụ thuộc vào NST giới tính, ở một số loài ong và kiến giới tính được xác định bằng mức bội thể: con đực phát triển từ trứng không được thụ tinh nên là cơ thể đơn bội (n); con cái phát triển từ trứng được thụ tinh nên là lưỡng bội (2n). Ở đa số loài giao phối, cơ chế xác định giới tính là sự phân li của cặp NST giới tính trong phát sinh giao tử và sự tổ hợp lại của cặp đó khi thụ tinh. Cơ chế ở người thể hiện ở Hình 44.2.', 'Besides depending on sex chromosomes, in some bees and ants sex is set by ploidy: a male grows from an unfertilised egg and is haploid (n); a female grows from a fertilised egg and is diploid (2n). In most species that mate, sex determination means the separation of the sex-chromosome pair when gametes form and its recombination at fertilisation. Figure 44.2 shows this in humans.'),
        FIGB('ch44b', '44.2', 'Cơ chế xác định giới tính ở người (sơ đồ tự vẽ)', 'How sex is determined in humans (own diagram)'),
        { t: 'mohinh', sgk: 'khtn9-bai44', trang: 192, href: 'mo-phong/bai-44/#bai-44', vi: 'Mô hình 3D: X hay Y?', en: '3D model: X or Y?', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        ASK([['Quan sát Hình 44.2 và đọc thông tin trên. 1. Trình bày cơ chế xác định giới tính ở người. 2. Giải thích vì sao trong thực tế tỉ lệ bé trai và bé gái sơ sinh xấp xỉ 1 : 1.', 'Observe Figure 44.2 and read the text. 1. Describe how sex is determined in humans. 2. Explain why in reality newborn boys and girls are in a ratio of about 1 : 1.']]),
        SIM('w44-baby'),
        SIM('w44-systems'),
        H2('III', 'Các yếu tố ảnh hưởng đến sự phân hoá giới tính', 'Factors affecting sex differentiation'),
        P('Cặp NST giới tính trong bộ NST lưỡng bội quyết định giới tính của cơ thể. Bên cạnh đó, giới tính còn chịu ảnh hưởng của các yếu tố môi trường trong và ngoài cơ thể.', 'The pair of sex chromosomes in the diploid set decides the sex of the body. Besides this, sex is also affected by environmental factors inside and outside the body.'),
        P('Yếu tố môi trường trong cơ thể: nếu hormone sinh dục tác động vào giai đoạn sớm của sự phát triển, giới tính có thể đổi dù cặp NST giới tính không đổi. Ví dụ: dùng hormone sinh dục đực methyltestosterone tác động lên cá vàng cái có thể làm cá cái chuyển thành cá đực.', 'Factors inside the body: if a sex hormone acts early in development, sex can change although the sex-chromosome pair does not. Example: the male sex hormone methyltestosterone acting on female goldfish can turn females into males.')
      ] },
      { number: 193, blocks: [
        P('Yếu tố môi trường ngoài: nhiệt độ ấp trứng sau thụ tinh ở một số loài bò sát như rắn, rùa cũng ảnh hưởng đến tỉ lệ đực, cái ở con non (Hình 44.3); ở dưa chuột, khi được hun khói thì tỉ lệ hoa cái tăng; ở thầu dầu, trồng trong ánh sáng yếu thì tỉ lệ hoa đực giảm.', 'Factors outside the body: the temperature at which eggs are incubated after fertilisation in some reptiles such as snakes and turtles also changes the share of males and females among the young (Figure 44.3); in cucumber, smoking raises the share of female flowers; in castor oil plant, growing in weak light lowers the share of male flowers.'),
        FIGB('ch44c', '44.3', 'Nhiệt độ ấp trứng ảnh hưởng đến giới tính rùa con ở rùa xanh (sơ đồ tự vẽ)', 'Incubation temperature affects the sex of young green turtles (own diagram)'),
        { t: 'mohinh', sgk: 'khtn9-bai44', trang: 193, href: 'mo-phong/bai-44/?muc=4&trang=193#bai-44', vi: 'Mô hình 3D: Ba ổ trứng rùa', en: '3D model: Three Turtle Nests', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        P('Nhờ hiểu cơ chế xác định giới tính và các yếu tố ảnh hưởng đến sự phân hoá giới tính, con người có thể chủ động điều chỉnh tỉ lệ đực, cái ở vật nuôi cho phù hợp với mục tiêu sản xuất. Ví dụ: tạo nhiều bê đực để nuôi lấy thịt, nhiều bê cái để nuôi lấy sữa, nhiều tằm đực để lấy tơ. (Bài học chỉ nói về vật nuôi, cây trồng.)', 'Understanding how sex is determined and what affects sex differentiation, people can adjust the male to female ratio in farm animals to suit production aims. Examples: many male calves for meat, many female calves for milk, many male silkworms for silk. (This lesson concerns farm animals and crops only.)'),
        ASK([['Nêu những yếu tố ảnh hưởng đến sự phân hoá giới tính và lấy thêm ví dụ.', 'Name the factors that affect sex differentiation and give more examples.']]),
        SIM('w44-turtle'),
        SIM('w44-env'),
        QUIZ([
          Qz('q1', 'Bộ NST lưỡng bội của nam giới là:', 'The diploid chromosome set of a man is:', [['44A + XX', '44A + XX'], ['44A + XY', '44A + XY'], ['46A', '46A'], ['22A + X', '22A + X']], 1, 'Nam có 22 cặp NST thường và cặp XY.', 'A man has 22 autosome pairs and the XY pair.'),
          numQ('q2', 'Tế bào sinh dưỡng của người có bao nhiêu cặp NST thường?', 'How many autosome pairs does a human body cell have?', E.pairs(46) - 1, [23, 44, 1], '23 cặp trừ 1 cặp giới tính = 22.', '23 pairs minus 1 sex pair = 22.', 13),
          Qz('q3', 'Ở người, giới tính của con được quyết định bởi:', 'In humans the child’s sex is decided by:', [['trứng mang X hay Y', 'whether the egg carries X or Y'], ['tinh trùng mang X hay Y', 'whether the sperm carries X or Y'], ['nhóm máu', 'blood group'], ['tuổi của mẹ', 'age of the mother']], 1, 'Trứng luôn mang X; tinh trùng mang X (con gái) hoặc Y (con trai).', 'The egg always carries X; the sperm carries X (girl) or Y (boy).'),
          Qz('q4', 'Tỉ lệ bé trai : bé gái sơ sinh xấp xỉ 1 : 1 vì:', 'The newborn boy : girl ratio is about 1 : 1 because:', [['tinh trùng X và Y được tạo ra với số lượng ngang nhau và thụ tinh ngẫu nhiên', 'X and Y sperm are made in equal numbers and fertilise at random'], ['mẹ chọn giới tính', 'the mother chooses the sex'], ['bố luôn cho Y', 'the father always gives Y'], ['trứng có hai loại', 'eggs are of two kinds']], 0, 'XY × XX cho 1 XX : 1 XY.', 'XY × XX gives 1 XX : 1 XY.'),
          Qz('q5', 'Ở chim, con đực có cặp NST giới tính:', 'In birds the male has the sex-chromosome pair:', [['XY', 'XY'], ['XX', 'XX'], ['ZZ', 'ZZ'], ['ZW', 'ZW']], 2, 'Con cái là ZW, nên giới tính do giao tử cái (Z hoặc W) quyết định.', 'The female is ZW, so the female gamete (Z or W) decides the sex.'),
          Qz('q6', 'Ở ong, con đực phát triển từ:', 'In bees a male develops from:', [['trứng được thụ tinh, 2n', 'a fertilised egg, 2n'], ['trứng không được thụ tinh, n', 'an unfertilised egg, n'], ['tinh trùng', 'a sperm'], ['hợp tử XY', 'an XY zygote']], 1, 'Giới tính xác định bằng mức bội thể.', 'Sex is set by ploidy.'),
          numQ('q7', 'Một gia đình có 2 con; xác suất đúng 1 trai và 1 gái (mỗi lần sinh trai hoặc gái đều 1/2) là bao nhiêu?', 'A family has 2 children; what is the probability of exactly one boy and one girl (each birth is boy or girl with probability 1/2)?', '1/2', ['1/4', '1/3', '3/4'], 'C(2,1)/2² = 2/4 = 1/2.', 'C(2,1)/2² = 2/4 = 1/2.', 14),
          Qz('q8', 'Theo Hình 44.3, trứng rùa xanh ấp dưới 28,5 °C nở thành:', 'According to Figure 44.3, green-turtle eggs incubated below 28.5 °C hatch as:', [['con đực', 'males'], ['con cái', 'females'], ['50% đực, 50% cái', '50% males, 50% females'], ['không nở', 'do not hatch']], 0, 'Trên 30,3 °C nở con cái; ở giữa 50 : 50 (số đọc từ bản scan, cần đối chiếu sách in).', 'Above 30.3 °C they hatch as females; in between 50 : 50 (read from a scan, check against the printed book).'),
          Qz('q9', 'Dùng hormone methyltestosterone lên cá vàng cái có thể làm:', 'Methyltestosterone given to female goldfish can:', [['đổi cặp NST thành XY', 'change the pair to XY'], ['chuyển cá cái thành cá đực dù cặp NST giới tính không đổi', 'turn females into males although the sex-chromosome pair does not change'], ['cá chết', 'kill the fish'], ['không có tác dụng', 'have no effect']], 1, 'Hormone tác động sớm có thể đổi giới tính biểu hiện.', 'A hormone acting early can change the sex that shows.'),
          Qz('q10', 'Ở châu chấu (theo mục Em có biết), con đực có kiểu NST giới tính là:', 'In grasshoppers (from “Did you know”), the male has the sex-chromosome type:', [['XX', 'XX'], ['XY', 'XY'], ['XO', 'XO'], ['ZW', 'ZW']], 2, 'Chỉ có một NST giới tính X; con cái XX.', 'Only one X sex chromosome; the female is XX.'),
          Qz('q11', 'Ví dụ ứng dụng điều khiển giới tính vật nuôi là:', 'An example of controlling sex in farm animals is:', [['tạo nhiều bê cái để nuôi lấy sữa', 'producing many female calves for milk'], ['chọn giới tính con người', 'choosing the sex of people'], ['làm gà đẻ ít trứng', 'making hens lay fewer eggs'], ['nhuộm màu lông', 'dyeing the coat']], 0, 'Bài học chỉ nói về vật nuôi, cây trồng.', 'The lesson concerns farm animals and crops only.'),
          Qz('q12', 'NST thường khác NST giới tính ở chỗ:', 'Autosomes differ from sex chromosomes in that they:', [['giống nhau ở cá thể đực và cái', 'are alike in males and females'], ['chỉ có ở con đực', 'occur only in males'], ['không chứa gene', 'carry no genes'], ['chỉ có một chiếc', 'are a single one']], 0, 'NST giới tính thường một cặp và khác nhau giữa đực và cái.', 'The sex chromosomes are usually one pair and differ between male and female.')
        ]),
        KEY('Em đã học', 'What you have learned', [['NST thường gồm nhiều cặp tương đồng, giống nhau ở đực và cái, chứa gene quy định tính trạng thường. NST giới tính thường có một cặp, tương đồng hoặc không tương đồng, khác nhau giữa đực và cái, có thể chứa gene quy định giới tính và các gene khác.', 'Autosomes form many homologous pairs, alike in males and females, carrying genes for ordinary traits. Sex chromosomes usually form one pair, homologous or not, differing between males and females, carrying genes for sex and other genes.'], ['Cơ chế xác định giới tính là sự phân li cặp NST giới tính trong giảm phân và tổ hợp lại trong thụ tinh; theo lí thuyết tỉ lệ giới tính là 1 đực : 1 cái.', 'Sex determination is the separation of the sex-chromosome pair in meiosis and its recombination at fertilisation; in theory the sex ratio is 1 male : 1 female.'], ['Sự phân hoá giới tính chịu ảnh hưởng của yếu tố trong cơ thể và ngoài môi trường; con người chủ động điều khiển giới tính vật nuôi phù hợp mục tiêu sản xuất.', 'Sex differentiation is affected by factors inside the body and in the environment; people deliberately control the sex of farm animals to suit production aims.']]),
        KEY('Em có thể', 'You can', [['Vận dụng kiến thức về các yếu tố ảnh hưởng đến sự phân hoá giới tính để đề xuất biện pháp điều khiển giới tính của một số vật nuôi phù hợp với mục tiêu sản xuất.', 'Use what you know about factors affecting sex differentiation to suggest ways of controlling the sex of some farm animals to suit production aims.']]),
        TIP([['Em có biết? Ngoài hệ XY và ZW còn có cơ chế khác: ở ong và một số côn trùng, giới tính do số bộ NST quyết định (lưỡng bội là con cái, đơn bội là con đực); ở châu chấu và một số loài khác chỉ có một NST giới tính: con đực là XO (chỉ có một NST X), con cái là XX. (Nhóm dự án diễn đạt lại; đối chiếu sách in.)', 'Did you know? Besides XY and ZW there are other systems: in bees and some insects the number of chromosome sets decides sex (diploid is female, haploid is male); in grasshoppers and some others there is only one sex chromosome: males are XO (a single X), females XX. (Reworded by the project team; check against the printed book.)']]),
        SIM('w44-lab'),
        SUM([['Người: nam 44A + XY, nữ 44A + XX; tinh trùng 22A + X hoặc 22A + Y, trứng 22A + X; con = 1 XX : 1 XY.', 'Humans: man 44A + XY, woman 44A + XX; sperm 22A + X or 22A + Y, egg 22A + X; children = 1 XX : 1 XY.'], ['XY (thú, ruồi giấm), ZW (chim, một số cá và côn trùng), n/2n (ong, kiến), XO (châu chấu).', 'XY (mammals, fruit flies), ZW (birds, some fish and insects), n/2n (bees, ants), XO (grasshoppers).'], ['Hormone và nhiệt độ có thể làm đổi giới tính biểu hiện; chỉ ứng dụng cho vật nuôi, cây trồng.', 'Hormones and temperature can change the sex that shows; used for farm animals and crops only.']]),
        VOC(['sex-chromosome', 'autosome', 'x-chromosome', 'y-chromosome', 'z-chromosome', 'w-chromosome', 'sex-determination', 'sex-ratio', 'haplodiploidy', 'temperature-dependent-sex-determination', 'sex-hormone', 'sex-differentiation', 'sea-turtle'])
      ] }
    ]
  };
  /* ======================================================================
     6. WIDGET BÀI 42
     ====================================================================== */
  const SIMS = {};
  const kseed = (id) => { let h = 0; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973; return h + 1; };
  const karOf = (id) => { const s = E.species(id); return E.karyotype(s.n2, kseed(id)); };

  /* W42.1 – đóng gói DNA */
  function wPack(body) {
    const S = { f: 0, lvl: 0 }, P = { lvl: 0 };
    const lab = shell(body, 'Kéo 6 hạt histone vào sợi DNA, rồi kéo thanh trượt để cuộn xoắn từng mức. Đây là mô hình minh hoạ; sách không nêu kích thước từng mức cuộn.', 'Drag 6 histone beads onto the DNA, then slide to coil it level by level. This is an illustrative model; the book gives no sizes for the individual coiling levels.',
      '<div data-bar></div><div class="chl-row" data-beads></div><div data-area></div>' + ctl('lvl', 'Mức cuộn xoắn (0–4)', 'Coiling level (0–4)', 0, 4, 1, 0) + '<p class="chl-status" data-st role="status" aria-live="polite"></p><div data-len></div>');
    const st = $('[data-st]', lab), NAMES = [['DNA trần, duỗi thẳng', 'Bare DNA, stretched out'], ['DNA quấn quanh các hạt histone', 'DNA wound around histone beads'], ['Sợi nhiễm sắc', 'Chromatin fibre'], ['Sợi nhiễm sắc cuộn xoắn thêm', 'Chromatin fibre coiled further'], ['Nhiễm sắc thể kép', 'Duplicated chromosome']];
    const wave = (y, sw, col) => '<path d="M-10,' + y + ' q15,-26 30,0' + ' t30,0'.repeat(13) + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round"/>';
    const draw = () => {
      const L = S.lvl; let g = '';
      if (L === 0) g = wave(80, 3, '#1971c2') + wave(80, 3, '#e8590c').replace('q15,-26', 'q15,26').replace(/t30,0/g, 't30,0') + '<text x="350" y="30" text-anchor="end" font-size="11" fill="#14224a">→ ' + nf(E.dnaLength(), 2) + ' m</text>';
      else if (L === 1) g = '<path d="M10,80H350" stroke="#14224a" stroke-width="2"/>' + [0, 1, 2, 3, 4, 5].map((i) => '<circle cx="' + (45 + i * 54) + '" cy="80" r="' + (i < S.f ? 18 : 0) + '" fill="#f59f00" stroke="#14224a" stroke-width="2"/>').join('');
      else if (L === 2) g = '<path d="M20,80 q18,-40 36,0' + ' t36,0'.repeat(8) + '" fill="none" stroke="#6741d9" stroke-width="16" stroke-linecap="round"/>';
      else if (L === 3) g = '<path d="M60,40 h240 q22,0 22,20 t-22,20 h-240 q-22,0 -22,20 t22,20 h240" fill="none" stroke="#6741d9" stroke-width="14" stroke-linecap="round"/>';
      else g = gly(180, 82, 130, 0.45, true, 'F', 20);
      $('[data-area]', lab).innerHTML = '<svg class="chl-svg" viewBox="0 0 360 160" role="img" aria-label="' + aria(NAMES[L][0], NAMES[L][1]) + '">' + g + '<text x="10" y="150" font-size="12" fill="#14224a">' + strip(NAMES[L][0]) + '</text></svg>';
      $('[data-beads]', lab).innerHTML = Array.from({ length: 6 }, (_, i) => i >= S.f ? chip('hb' + i, '<span aria-hidden="true">🟠</span>' + pr('histone', 'histone'), 'hạt histone ' + (i + 1) + ' / histone bead ' + (i + 1)) : '').join('') + zone('dnaz', pr('Sợi DNA (' + S.f + ' / 6 hạt)', 'DNA strand (' + S.f + ' / 6 beads)'), 'sợi DNA / DNA strand');
      const lo = Math.log10(1e-6), hi = Math.log10(10), pos = (v) => 8 + (92 * (Math.log10(v) - lo)) / (hi - lo);
      $('[data-bar]', lab).innerHTML = '<svg class="chl-svg" viewBox="0 0 360 54" role="img" aria-label="Thang logarit: nhân 5 micromet và DNA 1,02 m / Log scale: 5 µm nucleus and 1.02 m DNA"><line x1="8" y1="26" x2="352" y2="26" stroke="#14224a"/><circle cx="' + pos(5e-6) * 3.44 + '" cy="26" r="5" fill="#6741d9"/><circle cx="' + pos(E.dnaLength()) * 3.44 + '" cy="26" r="5" fill="#e8590c"/><text x="' + pos(5e-6) * 3.44 + '" y="14" font-size="10" text-anchor="middle" fill="#14224a">nhân ≈ 5 µm</text><text x="' + pos(E.dnaLength()) * 3.44 + '" y="14" font-size="10" text-anchor="middle" fill="#14224a">DNA ≈ ' + nf(E.dnaLength(), 2) + ' m</text><text x="8" y="46" font-size="9" fill="#4a5a8a">1 µm</text><text x="352" y="46" font-size="9" text-anchor="end" fill="#4a5a8a">10 m</text></svg>';
      $('[data-len]', lab).innerHTML = '<p class="chl-note">' + pr('Tính bằng code: 3 × 10⁹ cặp × 0,34 nm (3,4 Å mỗi cặp, Bài 38) ≈ ' + nf(E.dnaLength(), 2) + ' m; nhân ~5 µm ⇒ DNA dài gấp ≈ ' + sci(E.packRatio()) + ' lần đường kính nhân. Đó là lí do DNA phải được “đóng gói”.', 'Computed by code: 3 × 10⁹ pairs × 0.34 nm (3.4 Å per pair, Lesson 38) ≈ ' + nf(E.dnaLength(), 2) + ' m; with a ~5 µm nucleus the DNA is ≈ ' + sci(E.packRatio()) + ' times the nucleus diameter. That is why DNA must be packaged.') + '</p>';
    };
    dnd(lab, (id, zid) => { if (zid === 'dnaz' && /^hb/.test(id) && S.f < 6) { S.f++; say(st, true, S.f === 6 ? 'Đủ 6 hạt histone! Kéo thanh trượt để cuộn xoắn.' : 'Đã quấn ' + S.f + ' hạt.', S.f === 6 ? 'All 6 histone beads on! Slide to coil.' : S.f + ' beads wound.'); draw(); } });
    bindCtl(lab, P, () => { if (P.lvl >= 1 && S.f < 6) { say(st, false, 'Hãy kéo đủ 6 hạt histone vào sợi DNA trước.', 'Drag all 6 histone beads onto the DNA first.'); setCtl(lab, P, 'lvl', 0); S.lvl = 0; } else { S.lvl = P.lvl; say(st, null, ''); } draw(); });
    draw(); return {};
  }

  /* W42.2 – hình dạng NST, tâm động */
  function wShape(body) {
    const S = { cent: 0.5, kep: true, placed: {} }, P = { cent: 50 };
    const lab = shell(body, 'Kéo tâm động (chấm trắng) dọc thân NST để đổi dạng tâm cân / tâm lệch / tâm mút; rồi kéo nhãn vào đúng số ①–④ trên hình. Bấm “Nhân đôi” để đổi NST đơn ↔ kép.', 'Drag the centromere (white dot) along the chromosome to make it metacentric / submetacentric / acrocentric, then drag each label onto the right number ①–④. Press “Replicate” to switch single ↔ duplicated.',
      '<div class="chl-row"><div style="flex:1 1 260px;max-width:340px" data-area></div><div style="flex:1 1 220px"><div data-chips></div><div data-zones></div></div></div>' + ctl('cent', 'Vị trí tâm động (% chiều dài)', 'Centromere position (% of length)', 8, 92, 1, 50) + '<div class="chl-row">' + btn('data-kep', 'Nhân đôi / về NST đơn', 'Replicate / back to single') + btn('data-reset', 'Đặt lại', 'Reset') + '</div><p class="chl-status" data-st role="status" aria-live="polite"></p><div data-info></div>');
    const st = $('[data-st]', lab), LAB = { cen: ['tâm động', 'centromere'], shr: ['cánh ngắn', 'short arm'], lng: ['cánh dài', 'long arm'], sis: ['chromatid chị em', 'sister chromatid'] };
    const Ly = (c) => 150 - 100 + c * 200;
    const geom = () => { const yc = Ly(S.cent); return { 1: { x: 150, y: yc }, 2: { x: 150, y: (50 + yc) / 2 }, 3: { x: 150, y: (250 + yc) / 2 }, 4: { x: 150 + (S.kep ? 14 : 8), y: 232 } }; };
    const draw = () => {
      const g = geom(), c = S.cent, yc = g[1].y;
      let s = gly(150, 150, 200, c, S.kep, 'F', 22);
      ['1', '2', '3', '4'].forEach((k) => { s += '<circle cx="' + (g[k].x + (k === '4' ? 26 : 38)) + '" cy="' + g[k].y + '" r="11" fill="#fff" stroke="#14224a" stroke-width="2"/><text x="' + (g[k].x + (k === '4' ? 26 : 38)) + '" y="' + (g[k].y + 4) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#14224a">' + '①②③④'[+k - 1] + '</text>'; });
      s += '<circle data-handle cx="150" cy="' + yc + '" r="9" fill="#fff" stroke="#f59e0b" stroke-width="3" tabindex="0" role="slider" aria-valuemin="8" aria-valuemax="92" aria-valuenow="' + Math.round(c * 100) + '" aria-label="Kéo tâm động / Drag the centromere" style="cursor:ns-resize;touch-action:none"/>';
      $('[data-area]', lab).innerHTML = '<svg class="chl-svg" viewBox="0 0 300 300" role="group" aria-label="NST với tâm động kéo được / Chromosome with draggable centromere">' + s + '</svg>';
      $('[data-chips]', lab).innerHTML = Object.keys(LAB).map((k) => (S.placed[k] ? '' : chip('lb-' + k, pr(LAB[k][0], LAB[k][1]), LAB[k][0] + ' / ' + LAB[k][1]))).join('');
      $('[data-zones]', lab).innerHTML = [1, 2, 3, 4].map((k) => { const v = Object.keys(S.placed).find((x) => S.placed[x] === k); return zone('pz-' + k, '<b>' + '①②③④'[k - 1] + '</b> ' + (v ? pr(LAB[v][0], LAB[v][1]) : ''), 'vị trí ' + k + ' / position ' + k, v ? 'is-ok' : ''); }).join('');
      const ty = E.cenType(c), tn = { meta: ['tâm cân (hình chữ X)', 'metacentric (X-shaped)'], sub: ['tâm lệch (hình chữ V)', 'submetacentric (V-shaped)'], acro: ['tâm mút (hình que)', 'acrocentric (rod-shaped)'] }[ty];
      $('[data-info]', lab).innerHTML = '<p>' + pr('Dạng: <b>' + tn[0] + '</b>. Cánh ngắn ≈ ' + nf(Math.min(c, 1 - c) * 100, 0) + '%, cánh dài ≈ ' + nf(Math.max(c, 1 - c) * 100, 0) + '% chiều dài. Số phân tử DNA: <b>' + (S.kep ? 2 : 1) + '</b> (' + (S.kep ? 'NST kép: 2 chromatid' : 'NST đơn: 1') + ').', 'Type: <b>' + tn[1] + '</b>. Short arm ≈ ' + nf(Math.min(c, 1 - c) * 100, 0) + '%, long arm ≈ ' + nf(Math.max(c, 1 - c) * 100, 0) + '% of the length. DNA molecules: <b>' + (S.kep ? 2 : 1) + '</b> (' + (S.kep ? 'duplicated: 2 chromatids' : 'single: 1') + ').') + '</p>';
    };
    const ok = (k, z) => { if (k === 'cen') return z === 1; if (k === 'sis') return z === 4 && S.kep; const shortTop = S.cent <= 0.5, eq = Math.abs(S.cent - 0.5) < 0.04; if (k === 'shr') return eq ? z === 2 || z === 3 : z === (shortTop ? 2 : 3); if (k === 'lng') return eq ? z === 2 || z === 3 : z === (shortTop ? 3 : 2); return false; };
    dnd(lab, (id, zid) => { const k = id.slice(3), z = +zid.slice(3); if (!/^lb-/.test(id) || !/^pz-/.test(zid)) return; if (Object.keys(S.placed).some((x) => S.placed[x] === z)) { say(st, false, 'Ô này đã có nhãn.', 'That spot already has a label.'); return; } if (ok(k, z)) { S.placed[k] = z; say(st, true, 'Đúng: ' + LAB[k][0] + '.', 'Correct: ' + LAB[k][1] + '.'); } else say(st, false, k === 'sis' && !S.kep ? 'NST đơn chưa có chromatid chị em: hãy nhân đôi.' : 'Chưa đúng vị trí cho “' + LAB[k][0] + '”.', k === 'sis' && !S.kep ? 'A single chromosome has no sister chromatids yet: replicate it.' : 'Not the right spot for “' + LAB[k][1] + '”.'); draw(); });
    const setC = (v) => { S.cent = Math.max(0.08, Math.min(0.92, v)); setCtl(lab, P, 'cent', Math.round(S.cent * 100)); S.placed = {}; draw(); };
    bindCtl(lab, P, () => { S.cent = P.cent / 100; S.placed = {}; say(st, null, ''); draw(); });
    lab.addEventListener('pointerdown', (e) => { const h = e.target.closest && e.target.closest('[data-handle]'); if (!h) return; const svgEl = h.ownerSVGElement; const mv = (ev) => { const r = svgEl.getBoundingClientRect(); setC(((ev.clientY - r.top) / r.height * 300 - 50) / 200); ev.preventDefault(); }; const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); }; document.addEventListener('pointermove', mv, { passive: false }); document.addEventListener('pointerup', up); e.preventDefault(); });
    lab.addEventListener('keydown', (e) => { if (e.target.matches && e.target.matches('[data-handle]') && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); setC(S.cent + (e.key === 'ArrowUp' ? -0.02 : 0.02)); const h = $('[data-handle]', lab); if (h) h.focus(); } });
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-kep]')) { S.kep = !S.kep; delete S.placed.sis; draw(); } else if (e.target.closest('[data-reset]')) { S.placed = {}; S.kep = true; setC(0.5); say(st, null, ''); } });
    draw(); return {};
  }

  /* W42.3 – gene trên NST */
  function wGene(body) {
    const GENES = { A: 'ATGGCTAAA', B: 'ATGCCGTTA', C: 'ATGTCAGGC', D: 'ATGAAACCC', E: 'ATGGGATTT' }, S = { slots: [null, null, null, null, null], kep: false, show: null };
    const lab = shell(body, 'Kéo 5 gene (khối có nhãn) vào các ô dọc theo chromatid. Bấm một gene đã đặt để xem đoạn DNA mẫu (minh hoạ, tự đặt) và mạch bổ sung do code tính.', 'Drag 5 genes (labelled blocks) into the slots along the chromatid. Click a placed gene to see a model DNA piece (invented for illustration) and its complementary strand, computed by code.',
      '<div class="chl-row" data-chips></div><div class="chl-row"><div style="flex:0 0 150px" data-area></div><div style="flex:1 1 200px" data-slots></div></div><div class="chl-row">' + btn('data-kep', 'Nhân đôi NST', 'Replicate') + btn('data-reset', 'Đặt lại', 'Reset') + '</div><p class="chl-status" data-st role="status" aria-live="polite"></p><div data-dna></div>');
    const st = $('[data-st]', lab);
    const draw = () => {
      const used = S.slots.filter(Boolean);
      $('[data-chips]', lab).innerHTML = Object.keys(GENES).filter((k) => used.indexOf(k) < 0).map((k) => chip('g-' + k, '<b>gene ' + k + '</b>', 'gene ' + k)).join('');
      $('[data-slots]', lab).innerHTML = S.slots.map((v, i) => zone('s-' + i, v ? '<button type="button" class="chl-chip is-ok" data-show="' + v + '" aria-label="gene ' + v + ': xem DNA / show DNA"><b>gene ' + v + '</b></button>' : '<span class="chl-zlab">' + (i + 1) + '</span>', 'ô ' + (i + 1) + ' trên chromatid / slot ' + (i + 1) + ' on the chromatid', v ? 'is-ok' : '')).join('<br>');
      let s = gly(75, 120, 210, 0.1, S.kep, 'F', 16);
      S.slots.forEach((v, i) => { const y = 36 + i * 36; if (v) s += '<text x="' + (S.kep ? 100 : 94) + '" y="' + (y + 4) + '" font-size="13" font-weight="700" fill="#14224a" stroke="#fff" stroke-width="3" paint-order="stroke">' + v + '</text>'; });
      $('[data-area]', lab).innerHTML = '<svg class="chl-svg" viewBox="0 0 150 240" role="img" aria-label="Chromatid mang các gene xếp dọc / A chromatid carrying genes in a row">' + s + '</svg>';
      $('[data-dna]', lab).innerHTML = S.show ? '<p><b>gene ' + S.show + '</b> (mẫu / model): 5′-' + GENES[S.show] + '-3′<br>' + pr('mạch bổ sung', 'complementary strand') + ': 3′-' + [...GENES[S.show]].map((c) => ({ A: 'T', T: 'A', G: 'C', C: 'G' })[c]).join('') + '-5′</p>' : '';
      if (S.slots.every(Boolean)) say(st, true, 'Gene xếp nối tiếp nhau theo chiều dọc NST. Số phân tử DNA: ' + (S.kep ? '2 (mỗi chromatid 1, hai chromatid mang các gene giống hệt nhau)' : '1') + '.', 'Genes lie one after another along the chromosome. DNA molecules: ' + (S.kep ? '2 (one per chromatid, both carrying identical genes)' : '1') + '.');
    };
    dnd(lab, (id, zid) => { if (!/^g-/.test(id) || !/^s-/.test(zid)) return; const i = +zid.slice(2); if (S.slots[i]) { say(st, false, 'Ô đã có gene.', 'That slot is taken.'); return; } S.slots[i] = id.slice(2); say(st, null, ''); draw(); });
    lab.addEventListener('click', (e) => { const sh = e.target.closest('[data-show]'); if (sh) { S.show = sh.dataset.show; draw(); e.stopPropagation(); } else if (e.target.closest('[data-kep]')) { S.kep = !S.kep; draw(); } else if (e.target.closest('[data-reset]')) { S.slots = [null, null, null, null, null]; S.kep = false; S.show = null; say(st, null, ''); draw(); } }, true);
    draw(); return {};
  }

  /* W42.4 – lập bộ NST (karyotype) + Bảng 42.1 */
  function wKaryo(body) {
    const S = { sp: 'fly', slots: [], gam: [], done: false, seed: 1 };
    const lab = shell(body, 'Kéo từng NST vào ô để ghép thành cặp tương đồng (cùng hình dạng, kích thước). Xong thì bộ NST tự sắp theo cỡ; sau đó kéo một NST của mỗi cặp ra ô “giao tử” để thấy n.', 'Drag each chromosome into a box to make homologous pairs (same shape and size). When done the set is ordered by size; then drag one chromosome of each pair into the “gamete” box to see n.',
      '<div class="chl-row"><label>' + pr('Loài', 'Species') + ' <select data-sp aria-label="Loài / Species">' + E.SPECIES.map((s) => '<option value="' + s.id + '"' + (s.id === 'fly' ? ' selected' : '') + '>' + s.vi + ' / ' + s.en + ' (2n = ' + s.n2 + ')</option>').join('') + '</select></label>' + btn('data-reset', 'Làm lại', 'Restart') + btn('data-auto', 'Tự ghép giúp', 'Pair for me') + '</div><div class="chl-legend">' + legend + '</div><div data-pool class="chl-row" style="max-height:220px;overflow:auto"></div><div data-boxes class="chl-row"></div><p class="chl-status" data-st role="status" aria-live="polite"></p><div data-out></div><div data-t42></div>');
    const st = $('[data-st]', lab);
    const setup = () => { const s = E.species(S.sp), kar = karOf(S.sp); S.n2 = s.n2; S.cell = E.cell(kar); S.byId = {}; S.cell.forEach((c) => { S.byId[c.id] = c; }); S.pool = shuffle(S.cell.map((c) => c.id), S.seed * 7 + s.n2); S.slots = Array.from({ length: s.n2 / 2 }, () => []); S.gam = []; S.done = false; };
    const where = (id) => S.slots.findIndex((a) => a.indexOf(id) >= 0);
    const draw = () => {
      $('[data-pool]', lab).innerHTML = S.pool.map((id) => chip(id, chipSvg(S.byId[id], false), 'nhiễm sắc thể ' + id + ' / chromosome ' + id)).join('') || '<span class="chl-note">' + pr('Đã ghép hết NST.', 'All chromosomes are paired.') + '</span>';
      $('[data-boxes]', lab).innerHTML = S.slots.map((a, i) => zone('b-' + i, a.filter((id) => S.gam.indexOf(id) < 0).map((id) => chip(id, chipSvg(S.byId[id], false), 'NST ' + id)).join('') || '<span class="chl-zlab">' + (i + 1) + '</span>', 'ô cặp ' + (i + 1) + ' / pair box ' + (i + 1), a.length === 2 ? 'is-ok' : '')).join('') + (S.done ? zone('gam', S.gam.map((id) => chip(id, chipSvg(S.byId[id], false), 'NST ' + id)).join('') || pr('Giao tử (kéo 1 NST mỗi cặp vào đây)', 'Gamete (drag 1 chromosome per pair here)'), 'ô giao tử / gamete box', S.gam.length === S.n2 / 2 ? 'is-ok' : '') : '');
      const out = $('[data-out]', lab);
      if (S.done) { const kar = karOf(S.sp); out.innerHTML = '<svg class="chl-svg" viewBox="0 0 ' + Math.max(300, kar.length * 30 + 20) + ' 100" role="img" aria-label="bộ NST đã sắp xếp / karyotype in order">' + kar.map((kp, i) => gly(22 + i * 30, 50, kp.size * 0.8, kp.cent, false, 'F', 5) + gly(34 + i * 30, 50, kp.size * 0.8, kp.cent, false, 'M', 5)).join('') + '</svg><p><b>2n = ' + S.n2 + ' ' + pr('(' + S.n2 / 2 + ' cặp tương đồng)', '(' + S.n2 / 2 + ' homologous pairs)') + ' · n = ' + S.n2 / 2 + '</b></p>'; } else out.innerHTML = '';
      const rows = E.SPECIES.map((s) => '<th scope="col">' + s.vi + '<br><small>' + s.en + '</small></th>').join(''), r1 = E.SPECIES.map((s) => '<td>' + s.n2 + '</td>').join(''), r2 = E.SPECIES.map((s) => '<td><input type="number" min="0" max="200" data-t="' + s.id + '" style="width:3.8em" aria-label="n của ' + s.vi + ' / n of ' + s.en + '"></td>').join('');
      if (!$('[data-t42]', lab).innerHTML) $('[data-t42]', lab).innerHTML = '<h4>' + pr('Bảng 42.1: điền số NST trong giao tử (n)', 'Table 42.1: fill in the chromosomes in the gamete (n)') + '</h4><div class="chl-wrap"><table><tr><th></th>' + rows + '</tr><tr><th scope="row">2n</th>' + r1 + '</tr><tr><th scope="row">n</th>' + r2 + '</tr></table></div><div class="chl-row">' + btn('data-chk', 'Chấm bảng', 'Check the table') + '</div><p class="chl-status" data-st2 role="status" aria-live="polite"></p>';
    };
    const finishCheck = () => { if (S.slots.every((a) => a.length === 2)) { S.done = true; say(st, true, 'Đã ghép đủ ' + S.n2 / 2 + ' cặp: 2n = ' + S.n2 + '. Bộ NST đã sắp xếp theo cỡ.', 'All ' + S.n2 / 2 + ' pairs made: 2n = ' + S.n2 + '. The set is ordered by size.'); award('chl-karyo'); } };
    dnd(lab, (id, zid) => {
      if (!S.byId[id]) return; const c = S.byId[id];
      if (zid === 'gam') { if (!S.done) { say(st, false, 'Ghép xong các cặp trước đã.', 'Finish the pairs first.'); return; } if (S.gam.some((x) => S.byId[x].pair === c.pair)) { say(st, false, 'Giao tử chỉ nhận MỘT NST của mỗi cặp.', 'A gamete gets only ONE chromosome of each pair.'); return; } S.gam.push(id); say(S.gam.length === S.n2 / 2 ? st : st, S.gam.length === S.n2 / 2 ? true : null, S.gam.length === S.n2 / 2 ? 'Giao tử có n = ' + S.n2 / 2 + ' NST: đơn bội.' : 'Đã có ' + S.gam.length + ' / ' + S.n2 / 2 + ' NST.', S.gam.length === S.n2 / 2 ? 'The gamete has n = ' + S.n2 / 2 + ' chromosomes: haploid.' : S.gam.length + ' / ' + S.n2 / 2 + ' chromosomes.'); draw(); return; }
      if (zid === 'pool') return; const i = +zid.slice(2); if (S.done) return;
      const cur = where(id); if (cur === i) return;
      if (S.slots[i].length >= 2) { say(st, false, 'Ô này đã đủ cặp.', 'This box already holds a pair.'); return; }
      if (S.slots[i].length === 1 && !E.homologous(S.byId[S.slots[i][0]], c)) { say(st, false, 'Chưa phải cặp tương đồng: khác hình dạng hoặc kích thước.', 'Not a homologous pair: shape or size differs.'); return; }
      if (cur >= 0) S.slots[cur] = S.slots[cur].filter((x) => x !== id); else S.pool = S.pool.filter((x) => x !== id);
      S.slots[i].push(id); say(st, S.slots[i].length === 2 ? true : null, S.slots[i].length === 2 ? 'Ghép đúng: cặp NST tương đồng.' : 'Đã đặt một NST; tìm chiếc còn lại.', S.slots[i].length === 2 ? 'Correct: a homologous pair.' : 'One placed; find its partner.'); draw(); finishCheck(); draw();
    });
    lab.addEventListener('change', (e) => { if (e.target.matches('[data-sp]')) { S.sp = e.target.value; S.seed++; setup(); say(st, null, ''); draw(); } });
    lab.addEventListener('click', (e) => {
      if (e.target.closest('[data-reset]')) { S.seed++; setup(); say(st, null, ''); draw(); }
      else if (e.target.closest('[data-auto]')) { S.cell.forEach((c) => { }); S.slots = Array.from({ length: S.n2 / 2 }, (_, i) => [i + 'f', i + 'm']); S.pool = []; finishCheck(); draw(); }
      else if (e.target.closest('[data-chk]')) { let ok = 0; E.SPECIES.forEach((s) => { const el = $('[data-t="' + s.id + '"]', lab), good = +el.value === E.haploid(s.n2) && el.value !== ''; el.style.outline = good ? '3px solid #0e7a42' : '3px solid #b42318'; if (good) ok++; }); say($('[data-st2]', lab), ok === 9, ok === 9 ? 'Đúng cả 9 loài: n = 2n : 2.' : 'Đúng ' + ok + ' / 9. Nhớ n = 2n : 2.', ok === 9 ? 'All 9 species right: n = 2n : 2.' : ok + ' / 9 right. Remember n = 2n : 2.'); }
    });
    setup(); draw(); return {};
  }

  /* W42.5 – mỗi loài một bộ NST */
  function wCompare(body) {
    const S = { a: 'tomato', b: 'rice', ans: null, ord: [] };
    const lab = shell(body, 'So hai bộ NST cùng 2n = 24: số lượng bằng nhau nhưng hình dạng và cấu trúc khác nhau. Sau đó kéo thẻ loài xếp theo 2n tăng dần.', 'Compare two chromosome sets with the same 2n = 24: equal in number but different in shape and structure. Then drag species cards into order of increasing 2n.',
      '<div class="chl-row"><label>' + pr('Loài 1', 'Species 1') + ' <select data-a>' + E.SPECIES.map((s) => '<option value="' + s.id + '"' + (s.id === 'tomato' ? ' selected' : '') + '>' + s.vi + ' (' + s.n2 + ')</option>').join('') + '</select></label><label>' + pr('Loài 2', 'Species 2') + ' <select data-b>' + E.SPECIES.map((s) => '<option value="' + s.id + '"' + (s.id === 'rice' ? ' selected' : '') + '>' + s.vi + ' (' + s.n2 + ')</option>').join('') + '</select></label></div><div data-view></div><p><b>' + pr('Đúng hay sai: cà chua và lúa nước cùng 2n = 24 nên có chung một bộ NST?', 'True or false: tomato and rice both have 2n = 24, so they share one chromosome set?') + '</b></p><div class="chl-row">' + chip('tf-t', pr('Đúng', 'True'), 'Đúng / True') + chip('tf-f', pr('Sai', 'False'), 'Sai / False') + zone('tfz', S.ans || pr('Thả câu trả lời', 'Drop your answer'), 'ô trả lời / answer box') + '</div><p class="chl-status" data-st role="status" aria-live="polite"></p><h4>' + pr('Xếp loài theo 2n tăng dần', 'Order the species by increasing 2n') + '</h4><div data-ord></div><p class="chl-status" data-st2 role="status" aria-live="polite"></p>');
    const st = $('[data-st]', lab), st2 = $('[data-st2]', lab);
    const strip = (id, y) => { const kar = karOf(id); return kar.map((kp, i) => gly(14 + (i % 14) * 24, y + Math.floor(i / 14) * 64, kp.size * 0.8, kp.cent, false, 'F', 4) + gly(22 + (i % 14) * 24, y + Math.floor(i / 14) * 64, kp.size * 0.8, kp.cent, false, 'M', 4)).join(''); };
    const stats = (id) => { const kar = karOf(id), c = { meta: 0, sub: 0, acro: 0 }; kar.forEach((k) => c[E.cenType(k.cent)]++); return c; };
    const draw = () => {
      const A = E.species(S.a), B = E.species(S.b), sa = stats(S.a), sb = stats(S.b);
      $('[data-view]', lab).innerHTML = [[S.a, A, sa], [S.b, B, sb]].map((x) => '<div class="chl-wrap"><p><b>' + x[1].vi + ' / ' + x[1].en + ' — 2n = ' + x[1].n2 + '</b></p><svg class="chl-svg" viewBox="0 0 345 ' + (Math.ceil(x[1].n2 / 2 / 14) * 64 + 8) + '" role="img" aria-label="bộ NST của ' + x[1].vi + '">' + strip(x[0], 34) + '</svg><small>' + pr('Số cặp tâm cân: ' + x[2].meta + ' · tâm lệch: ' + x[2].sub + ' · tâm mút: ' + x[2].acro, 'Metacentric pairs: ' + x[2].meta + ' · submetacentric: ' + x[2].sub + ' · acrocentric: ' + x[2].acro) + '</small></div>').join('') + '<p class="chl-note">' + (A.n2 === B.n2 && S.a !== S.b ? pr('Cùng 2n = ' + A.n2 + ' nhưng hình dạng, kích thước và kiểu tâm động các cặp khác nhau ⇒ hai bộ NST khác nhau. (Hình NST do code sinh minh hoạ, không phải ảnh thật.)', 'Same 2n = ' + A.n2 + ' but the shape, size and centromere type of the pairs differ ⇒ two different sets. (Chromosome shapes are generated for illustration, not real photos.)') : pr('Hai loài có số NST khác nhau. Lưu ý: số NST nhiều hay ít không cho biết loài nào tiến hoá hơn.', 'The two species differ in chromosome number. Note: more or fewer chromosomes does not tell which species is more advanced.')) + '</p>';
      $('[data-ord]', lab).innerHTML = '<div class="chl-row">' + shuffle(E.SPECIES.map((s) => s.id).filter((id) => S.ord.indexOf(id) < 0), 5).map((id) => chip('o-' + id, pr(E.species(id).vi, E.species(id).en), E.species(id).vi + ' / ' + E.species(id).en)).join('') + '</div><div class="chl-row">' + Array.from({ length: 9 }, (_, i) => zone('os-' + i, S.ord[i] ? '<button type="button" class="chl-chip is-ok" data-dg="o-' + S.ord[i] + '" aria-pressed="false" aria-label="' + E.species(S.ord[i]).vi + '"><b>' + E.species(S.ord[i]).vi + '</b><small>2n=' + E.species(S.ord[i]).n2 + '</small></button>' : '<span class="chl-zlab">' + (i + 1) + '</span>', 'vị trí ' + (i + 1) + ' / place ' + (i + 1))).join('') + '</div>';
    };
    dnd(lab, (id, zid) => {
      if (/^tf-/.test(id) && zid === 'tfz') { S.ans = id === 'tf-t' ? 'Đúng' : 'Sai'; $('[data-dz="tfz"]', lab).textContent = S.ans; say(st, id === 'tf-f', id === 'tf-f' ? 'Chính xác: SAI. Cùng 2n nhưng hình dạng và cấu trúc NST khác nhau.' : 'Chưa đúng: bộ NST còn đặc trưng bởi hình dạng, cấu trúc.', id === 'tf-f' ? 'Right: FALSE. Same 2n but different chromosome shape and structure.' : 'Not right: a set is also specific in shape and structure.'); return; }
      if (/^o-/.test(id) && /^os-/.test(zid)) { const sid = id.slice(2), i = +zid.slice(3); S.ord = S.ord.filter((x) => x !== sid); S.ord[i] = sid; S.ord = S.ord.filter((x, k) => x || k < 9); draw(); const full = S.ord.length === 9 && S.ord.every(Boolean); if (full) { const v = S.ord.map((x) => E.species(x).n2), good = v.every((x, k) => k === 0 || v[k - 1] <= x); say(st2, good, good ? 'Đúng thứ tự tăng dần. Nhớ: số NST nhiều hay ít KHÔNG phản ánh mức độ tiến hoá.' : 'Chưa đúng: kiểm tra lại từ nhỏ đến lớn.', good ? 'Right order. Remember: more or fewer chromosomes does NOT show evolutionary level.' : 'Not right: check from small to large.'); } }
    });
    lab.addEventListener('change', (e) => { if (e.target.matches('[data-a]')) { S.a = e.target.value; draw(); } else if (e.target.matches('[data-b]')) { S.b = e.target.value; draw(); } });
    draw(); return {};
  }

  /* W42.6 – kính hiển vi ảo + Báo cáo thực hành (Bảng 42.2) */
  function wScope(body) {
    const S = { sp: 'fly', slide: false, clip: false, obj: 10, oil: false, wiped: false, used100: false, coarse: 20, fine: 20, ct: 0, ft: 0, px: 0, py: 0, ticks: {}, sel: null, rows: [], warn: 0 }, P = { coarse: 20, fine: 20 };
    const Z = { 10: 1, 40: 2.4, 100: 4.6 }, PH = { inter: 0, pro: 2, meta: 3, ana: 4, telo: 5 };
    const PN = { inter: ['kì trung gian', 'interphase'], pro: ['kì đầu', 'prophase'], meta: ['kì giữa', 'metaphase'], ana: ['kì sau', 'anaphase'], telo: ['kì cuối', 'telophase'] };
    const mkScene = (seed) => { const r = E.rng(seed), ph = ['meta', 'meta', 'pro', 'pro', 'ana', 'telo', 'inter', 'inter', 'inter', 'inter', 'inter', 'inter'], cells = []; ph.forEach((p, i) => { let x, y, k = 0; do { x = -90 + r() * 180; y = -90 + r() * 180; k++; } while (k < 60 && cells.some((c) => Math.hypot(c.x - x, c.y - y) < 34)); cells.push({ x, y, p, r: 14 }); }); return cells; };
    const setup = () => { S.n2 = E.species(S.sp).n2; S.cells = mkScene(11 + kseed(S.sp)); const r = E.rng(kseed(S.sp) + 3); S.ct = 25 + Math.round(r() * 50); S.ft = 30 + Math.round(r() * 40); S.slide = S.clip = S.oil = S.wiped = S.used100 = false; S.obj = 10; S.px = S.py = 0; S.ticks = {}; S.sel = null; S.rows = []; S.coarse = 5; S.fine = 5; P.coarse = 5; P.fine = 5; };
    const lab = shell(body, 'Kính hiển vi ảo: kéo tiêu bản và kẹp lên bàn kính, chọn vật kính, vặn ốc sơ cấp rồi ốc thứ cấp cho nét. Với 100× phải nhỏ dầu soi kính trước; cuối buổi lau vật kính. Kéo tiêu bản trong khung nhìn để đưa tế bào kì giữa vào chữ thập, bấm “Chọn tế bào”, rồi điền Báo cáo.', 'Virtual microscope: drag the slide and clip onto the stage, choose an objective, turn the coarse then the fine focus until sharp. The 100× lens needs immersion oil first; wipe the lens at the end. Drag the slide in the view to bring a metaphase cell into the crosshair, press “Select cell”, then fill in the report.',
      '<div class="chl-row"><label>' + pr('Tiêu bản', 'Slide') + ' <select data-sp>' + ['fly', 'pea', 'human'].map((id) => '<option value="' + id + '">' + E.species(id).vi + ' / ' + E.species(id).en + ' (2n=' + E.species(id).n2 + ')</option>').join('') + '</select></label>' + btn('data-reset', 'Làm lại', 'Restart') + btn('data-demo', 'Làm mẫu 6 bước', 'Show the 6 steps') + '</div><div class="chl-row"><div style="flex:1 1 280px"><div data-tools class="chl-row"></div><div data-zones class="chl-row"></div><div data-obj class="chl-row"></div><div data-focus></div></div><div style="flex:1 1 300px;max-width:340px"><div data-view style="position:relative"></div><div class="chl-row">' + btn('data-mv="l"', '◀', 'Left') + btn('data-mv="u"', '▲', 'Up') + btn('data-mv="d"', '▼', 'Down') + btn('data-mv="r"', '▶', 'Right') + btn('data-pick', 'Chọn tế bào', 'Select cell', 'chl-btn--pri') + '</div></div></div><p class="chl-status" data-st role="status" aria-live="polite"></p><div data-steps></div><div data-rep></div>');
    const st = $('[data-st]', lab);
    const STEPS = [['slide', 'Đặt tiêu bản lên bàn kính', 'Put the slide on the stage'], ['clip', 'Kẹp giữ tiêu bản', 'Clip the slide'], ['f10', 'Lấy nét ở vật kính 10×', 'Focus at 10×'], ['f40', 'Chuyển 40× và lấy nét', 'Switch to 40× and focus'], ['oil', 'Nhỏ giọt dầu soi kính', 'Add immersion oil'], ['f100', 'Quan sát ở 100× (chỉ ốc thứ cấp)', 'View at 100× (fine focus only)'], ['cnt', 'Chọn tế bào kì giữa và đếm NST đúng', 'Pick a metaphase cell and count correctly'], ['wipe', 'Lau sạch dầu vật kính bằng giấy tẩm cồn 70°', 'Wipe the oil off with 70° alcohol paper']];
    const blur = () => { const d = S.obj === 100 ? Math.abs(S.fine - S.ft) * 0.18 : Math.abs(S.coarse - S.ct) * 0.16 + Math.abs(S.fine - S.ft) * 0.05; return Math.min(9, d); };
    const sharp = () => S.slide && S.clip && blur() < 1.3;
    const tick = (k) => { if (!S.ticks[k]) { S.ticks[k] = true; } };
    const viewHTML = () => {
      if (!(S.slide && S.clip)) return '<svg class="chl-svg" viewBox="0 0 260 260" role="img" aria-label="khung nhìn trống / empty field"><rect width="260" height="260" fill="#222"/><text x="130" y="130" text-anchor="middle" fill="#fff" font-size="13">Chưa có tiêu bản</text></svg>';
      const z = Z[S.obj], s = (S.cells[0].r * z * 2) / 236; let g = '';
      S.cells.forEach((c, i) => { const x = 130 + (c.x + S.px) * z * 0.9, y = 130 + (c.y + S.py) * z * 0.9; if (x < -80 || x > 340 || y < -80 || y > 340) return; g += '<g transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') scale(' + s.toFixed(3) + ') translate(-150,-110)">' + drawDivision('mit', PH[c.p], S.n2, {}) + '</g>'; });
      return '<div style="filter:blur(' + blur().toFixed(2) + 'px);border-radius:50%;overflow:hidden"><svg class="chl-svg" viewBox="0 0 260 260" role="img" aria-label="khung nhìn kính hiển vi ' + S.obj + '× / microscope view ' + S.obj + '×" style="background:#f1ecff;border-radius:50%"><defs><clipPath id="chl-vc"><circle cx="130" cy="130" r="128"/></clipPath></defs><g clip-path="url(#chl-vc)">' + g + '</g><path d="M130,100V160M100,130H160" stroke="#c92a2a" stroke-width="1.2" opacity=".8"/><rect x="95" y="95" width="70" height="70" fill="none" stroke="#e8590c" stroke-width="2" stroke-dasharray="5 3"/></svg></div>';
    };
    const draw = () => {
      $('[data-tools]', lab).innerHTML = (S.slide ? '' : chip('slide', '🧫 ' + pr('Tiêu bản', 'Slide'), 'tiêu bản / slide')) + (S.clip ? '' : chip('clip', '📎 ' + pr('Kẹp', 'Clip'), 'kẹp / clip')) + (S.oil ? '' : chip('oil', '💧 ' + pr('Dầu soi kính', 'Immersion oil'), 'dầu soi kính / immersion oil')) + (S.wiped ? '' : chip('wipe', '🧻 ' + pr('Giấy tẩm cồn 70°', '70° alcohol paper'), 'giấy tẩm cồn / alcohol paper'));
      $('[data-zones]', lab).innerHTML = zone('stage', (S.slide ? '🧫 ' : '') + (S.clip ? '📎 ' : '') + pr('Bàn kính', 'Stage'), 'bàn kính / stage', S.slide && S.clip ? 'is-ok' : '') + zone('slidez', (S.oil ? '💧 ' : '') + pr('Trên tiêu bản', 'On the slide'), 'trên tiêu bản / on the slide', S.oil ? 'is-ok' : '') + zone('lensz', (S.wiped ? '✔ ' : '') + pr('Đầu vật kính 100×', 'Tip of the 100× lens'), 'đầu vật kính 100× / 100× lens tip', S.wiped ? 'is-ok' : '');
      $('[data-obj]', lab).innerHTML = [10, 40, 100].map((o) => '<button type="button" class="chl-btn' + (S.obj === o ? ' is-on' : '') + '" data-o="' + o + '" aria-pressed="' + (S.obj === o) + '">' + pr('Vật kính ' + o + '×', 'Objective ' + o + '×') + '</button>').join('');
      $('[data-focus]', lab).innerHTML = '<label class="chl-ctl"><span>' + pr('Ốc sơ cấp (thô)', 'Coarse focus') + '</span><input type="range" data-fc min="0" max="100" value="' + S.coarse + '"' + (S.obj === 100 ? ' disabled' : '') + ' aria-label="Ốc sơ cấp / Coarse focus"></label><label class="chl-ctl"><span>' + pr('Ốc thứ cấp (tinh)', 'Fine focus') + '</span><input type="range" data-ff min="0" max="100" value="' + S.fine + '" aria-label="Ốc thứ cấp / Fine focus"></label><p class="chl-note">' + (sharp() ? '✔ ' + pr('Ảnh đã nét.', 'The image is sharp.') : '… ' + pr('Ảnh còn mờ: vặn ốc để lấy nét.', 'Still blurry: turn the knobs to focus.')) + '</p>';
      $('[data-view]', lab).innerHTML = viewHTML();
      $('[data-steps]', lab).innerHTML = '<ol class="chl-note">' + STEPS.map((s) => '<li>' + (S.ticks[s[0]] ? '✅ ' : '⬜ ') + pr(s[1], s[2]) + '</li>').join('') + '</ol><p class="chl-note">' + pr('Điểm: ' + STEPS.filter((s) => S.ticks[s[0]]).length + ' / 8' + (S.warn ? ' · cảnh báo sai trình tự: ' + S.warn : ''), 'Score: ' + STEPS.filter((s) => S.ticks[s[0]]).length + ' / 8' + (S.warn ? ' · order warnings: ' + S.warn : '')) + '</p>';
      const sel = S.sel; $('[data-rep]', lab).innerHTML = '<h4>' + pr('Báo cáo thực hành: Bảng 42.2 (tự lưu)', 'Practice report: Table 42.2 (autosaved)') + '</h4>' + (sel ? '<div class="chl-row"><b>' + pr('Tế bào đã chọn', 'Selected cell') + ':</b> ' + pr('Loại', 'Phase') + ' <select data-rp>' + Object.keys(PN).map((k) => '<option value="' + k + '">' + PN[k][0] + ' / ' + PN[k][1] + '</option>').join('') + '</select> ' + pr('Số NST', 'Chromosomes') + ' <input type="number" data-rc min="0" max="200" style="width:4.5em"> ' + pr('Sắp xếp', 'Arrangement') + ' <select data-ra><option value="mid">giữa tế bào / middle</option><option value="poles">hai cực / two poles</option><option value="rand">ngẫu nhiên / random</option></select> ' + btn('data-add', 'Ghi vào bảng', 'Add to table') + '</div>' : '<p class="chl-note">' + pr('Chưa chọn tế bào nào.', 'No cell selected yet.') + '</p>') +
        '<div class="chl-wrap"><table><tr><th>' + pr('Loại tế bào', 'Cell type') + '</th><th>' + pr('Số lượng NST', 'Chromosomes') + '</th><th>' + pr('Mô tả hình dạng', 'Shape') + '</th><th>' + pr('Kiểu sắp xếp', 'Arrangement') + '</th><th>✓</th></tr>' + (S.rows.map((r) => '<tr><td>' + PN[r.p][0] + '</td><td>' + r.c + '</td><td>' + r.shape + '</td><td>' + ({ mid: 'giữa tế bào', poles: 'hai cực', rand: 'ngẫu nhiên' })[r.a] + '</td><td>' + (r.ok ? '✔' : '✘') + '</td></tr>').join('') || '<tr><td>?</td><td>?</td><td>?</td><td>?</td><td></td></tr>') + '</table></div><div class="chl-row">' + btn('data-exp', 'Xuất văn bản', 'Export as text') + '</div><textarea data-expt rows="4" style="width:100%;display:none" readonly aria-label="Văn bản báo cáo / Report text"></textarea>';
    };
    const truth = (p) => ({ meta: { c: S.n2, a: 'mid', shape: 'chữ X / que (NST kép)' }, pro: { c: S.n2, a: 'rand', shape: 'NST kép đang đóng xoắn' }, ana: { c: 2 * S.n2, a: 'poles', shape: 'NST đơn hình chữ V / que' }, telo: { c: 2 * S.n2, a: 'poles', shape: 'NST đơn ở hai cực' }, inter: { c: 0, a: 'rand', shape: 'không nhìn rõ (sợi mảnh)' } })[p];
    const refresh = () => { if (S.obj === 10 && sharp()) tick('f10'); if (S.obj === 40 && sharp() && S.ticks.f10) tick('f40'); if (S.obj === 100 && sharp() && S.oil) { tick('f100'); S.used100 = true; } if (S.slide) tick('slide'); if (S.slide && S.clip) tick('clip'); if (S.oil) tick('oil'); if (S.wiped) tick('wipe'); draw(); };
    dnd(lab, (id, zid) => {
      if (id === 'slide' && zid === 'stage') { S.slide = true; say(st, true, 'Đã đặt tiêu bản lên bàn kính.', 'Slide placed on the stage.'); } else if (id === 'clip' && zid === 'stage') { if (!S.slide) { say(st, false, 'Đặt tiêu bản lên bàn kính trước khi kẹp.', 'Put the slide on the stage before clipping.'); S.warn++; } else { S.clip = true; say(st, true, 'Đã kẹp giữ tiêu bản.', 'Slide clipped.'); } }
      else if (id === 'oil' && zid === 'slidez') { if (!S.slide) { say(st, false, 'Chưa có tiêu bản để nhỏ dầu.', 'No slide to put oil on.'); S.warn++; } else { S.oil = true; say(st, true, 'Đã nhỏ một giọt dầu soi kính. Giờ có thể dùng vật kính 100×.', 'One drop of oil added. You may now use the 100× lens.'); } }
      else if (id === 'wipe' && zid === 'lensz') { if (!S.used100) { say(st, false, 'Chưa dùng vật kính 100× nên chưa cần lau.', 'You have not used the 100× lens yet.'); S.warn++; } else { S.wiped = true; say(st, true, 'Đã lau sạch dầu, giữ yên vài giây cho giấy hút hết dầu.', 'Oil wiped off; hold still a few seconds so the paper takes up the oil.'); } }
      else { say(st, false, 'Thả vào ô khác: tiêu bản và kẹp → bàn kính; dầu → trên tiêu bản; giấy → đầu vật kính.', 'Wrong place: slide and clip → stage; oil → on the slide; paper → lens tip.'); S.warn++; }
      refresh();
    });
    lab.addEventListener('change', (e) => { if (e.target.matches('[data-sp]')) { S.sp = e.target.value; setup(); say(st, null, ''); draw(); } });
    lab.addEventListener('input', (e) => { if (e.target.matches('[data-fc]')) { S.coarse = +e.target.value; if (!(S.slide && S.clip)) say(st, false, 'Chưa có tiêu bản trên bàn kính.', 'No slide on the stage yet.'); refresh(); } else if (e.target.matches('[data-ff]')) { S.fine = +e.target.value; refresh(); } });
    lab.addEventListener('click', (e) => {
      const o = e.target.closest('[data-o]'); if (o) { const v = +o.dataset.o; if (v === 100 && !S.oil) { say(st, false, 'Cần nhỏ dầu soi kính trước khi dùng vật kính 100×.', 'Add immersion oil before using the 100× lens.'); S.warn++; draw(); return; } if (v === 100 && S.obj !== 100) { S.coarse = Math.max(0, Math.min(100, S.ct)); } S.obj = v; say(st, null, ''); refresh(); return; }
      const mv = e.target.closest('[data-mv]'); if (mv) { const d = { l: [10, 0], r: [-10, 0], u: [0, 10], d: [0, -10] }[mv.dataset.mv]; S.px = Math.max(-100, Math.min(100, S.px + d[0])); S.py = Math.max(-100, Math.min(100, S.py + d[1])); draw(); return; }
      if (e.target.closest('[data-pick]')) { if (!sharp()) { say(st, false, 'Hãy lấy nét trước khi chọn tế bào.', 'Focus before selecting a cell.'); return; } const z = Z[S.obj] * 0.9; let best = null, bd = 1e9; S.cells.forEach((c) => { const d = Math.hypot((c.x + S.px) * z, (c.y + S.py) * z); if (d < bd) { bd = d; best = c; } }); if (bd > 38) { say(st, false, 'Chưa có tế bào nào nằm trong khung. Kéo tiêu bản hoặc bấm mũi tên.', 'No cell is inside the frame. Drag the slide or use the arrows.'); return; } S.sel = best; say(st, true, 'Đã chọn một tế bào. Hãy quan sát rồi điền loại, số NST, kiểu sắp xếp.', 'Cell selected. Observe, then fill in the type, number of chromosomes and arrangement.'); draw(); return; }
      if (e.target.closest('[data-add]') && S.sel) { const p = $('[data-rp]', lab).value, c = +$('[data-rc]', lab).value, a = $('[data-ra]', lab).value, t = truth(S.sel.p), ok = p === S.sel.p && c === t.c && a === t.a; S.rows.push({ p, c, a, shape: t.shape, ok }); if (ok && S.sel.p === 'meta' && S.obj >= 40) tick('cnt'); say(st, ok, ok ? 'Đúng: ' + PN[p][0] + ', ' + c + ' NST.' : 'Chưa đúng: đối chiếu loại tế bào, số NST (đếm tâm động) và kiểu sắp xếp. Kì giữa xếp ở giữa tế bào và NST rõ nhất.', ok ? 'Right: ' + PN[p][1] + ', ' + c + ' chromosomes.' : 'Not right: check the phase, the count (count centromeres) and the arrangement. Metaphase lines up mid-cell and is clearest.'); store.set('scopeRep', S.rows); draw(); return; }
      if (e.target.closest('[data-exp]')) { const t = $('[data-expt]', lab); t.style.display = 'block'; t.value = 'BÁO CÁO THỰC HÀNH — Quan sát NST (' + E.species(S.sp).vi + ', 2n = ' + S.n2 + ')\n' + 'Loại tế bào | Số NST | Hình dạng | Sắp xếp\n' + S.rows.map((r) => [PN[r.p][0], r.c, r.shape, ({ mid: 'giữa tế bào', poles: 'hai cực', rand: 'ngẫu nhiên' })[r.a]].join(' | ')).join('\n'); t.select(); return; }
      if (e.target.closest('[data-reset]')) { setup(); say(st, null, ''); draw(); return; }
      if (e.target.closest('[data-demo]')) { setup(); draw(); const seq = [() => { S.slide = true; }, () => { S.clip = true; }, () => { S.obj = 10; S.coarse = S.ct; S.fine = S.ft; }, () => { S.obj = 40; }, () => { S.oil = true; }, () => { S.obj = 100; S.coarse = S.ct; S.fine = S.ft; }, () => { S.wiped = true; S.used100 = true; }]; let i = 0; const stp = () => { if (!lab.isConnected || i >= seq.length) return; seq[i++](); say(st, null, 'Làm mẫu bước ' + i + ' / ' + seq.length, 'Demo step ' + i + ' / ' + seq.length); refresh(); setTimeout(stp, REDUCED ? 100 : 900); }; stp(); }
    });
    let drag = null;
    lab.addEventListener('pointerdown', (e) => { const v = e.target.closest && e.target.closest('[data-view]'); if (!v) return; drag = { x: e.clientX, y: e.clientY, px: S.px, py: S.py }; const mv = (ev) => { const r = v.getBoundingClientRect(), z = Z[S.obj] * 0.9; S.px = Math.max(-100, Math.min(100, drag.px + ((ev.clientX - drag.x) / r.width * 260) / z)); S.py = Math.max(-100, Math.min(100, drag.py + ((ev.clientY - drag.y) / r.height * 260) / z)); $('[data-view]', lab).innerHTML = viewHTML(); }; const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); drag = null; }; document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); });
    setup(); S.rows = store.get('scopeRep', []).slice(0, 6); draw(); return {};
  }

  /* W42.7 – ôn bộ NST */
  function wKaryoReview(body) {
    const CARDS = [['tế bào da người', 'human skin cell', 'a', 'human'], ['tinh trùng người', 'human sperm', 'b', 'human'], ['trứng ruồi giấm', 'fruit-fly egg', 'b', 'fly'], ['tế bào lá ngô', 'maize leaf cell', 'a', 'maize'], ['hạt phấn ngô (tế bào sinh sản)', 'maize pollen cell', 'b', 'maize'], ['hợp tử gà', 'chicken zygote', 'a', 'chicken'], ['tế bào rễ lúa nước', 'rice root cell', 'a', 'rice'], ['trứng gà', 'hen egg cell', 'b', 'chicken']];
    const S = { put: {}, k: 0 };
    const lab = shell(body, 'Kéo thẻ vào “lưỡng bội 2n” hoặc “đơn bội n”; thẻ tự hiện số NST theo Bảng 42.1. Dưới có bài tính số NST do code sinh.', 'Drag each card to “diploid 2n” or “haploid n”; the card then shows its chromosome number from Table 42.1. Below is a code-generated numeric question.',
      '<div data-cards></div><div class="chl-row">' + zone('za', pr('Lưỡng bội 2n', 'Diploid 2n'), 'lưỡng bội / diploid') + zone('zb', pr('Đơn bội n', 'Haploid n'), 'đơn bội / haploid') + '</div><div data-put></div><p class="chl-status" data-st role="status" aria-live="polite"></p><hr><div data-gen></div>');
    const st = $('[data-st]', lab);
    const draw = () => {
      $('[data-cards]', lab).innerHTML = '<div class="chl-row">' + CARDS.map((c, i) => (S.put[i] ? '' : chip('c' + i, pr(c[0], c[1]), c[0] + ' / ' + c[1]))).join('') + '</div>';
      $('[data-put]', lab).innerHTML = Object.keys(S.put).map((i) => { const c = CARDS[i], n2 = nOf(c[3]), ok = S.put[i] === c[2]; return '<div>' + (ok ? '✔ ' : '✘ ') + pr(c[0] + ': ' + (c[2] === 'a' ? '2n = ' + n2 : 'n = ' + n2 / 2), c[1] + ': ' + (c[2] === 'a' ? '2n = ' + n2 : 'n = ' + n2 / 2)) + '</div>'; }).join('');
      const r = E.rng(S.k * 31 + 5), sp = E.SPECIES[Math.floor(r() * E.SPECIES.length)], ask2n = r() < 0.5; S.q = { sp, ask2n, ans: ask2n ? sp.n2 : sp.n2 / 2 };
      $('[data-gen]', lab).innerHTML = '<p><b>' + pr((ask2n ? 'Giao tử của ' + sp.vi + ' có n = ' + sp.n2 / 2 + '. Tế bào sinh dưỡng có 2n = ?' : sp.vi + ' có 2n = ' + sp.n2 + '. Giao tử có n = ?'), (ask2n ? 'A gamete of ' + sp.en + ' has n = ' + sp.n2 / 2 + '. A body cell has 2n = ?' : sp.en + ' has 2n = ' + sp.n2 + '. A gamete has n = ?')) + '</b></p><div class="chl-row"><input type="number" data-ans min="0" max="200" aria-label="đáp án / answer" style="width:5em">' + btn('data-go', 'Kiểm tra', 'Check') + btn('data-nx', 'Câu khác', 'Another') + '</div><p class="chl-status" data-st2 role="status" aria-live="polite"></p>';
    };
    dnd(lab, (id, zid) => { if (!/^c\d+$/.test(id) || !/^z[ab]$/.test(zid)) return; const i = +id.slice(1), v = zid.slice(1); S.put[i] = v; const ok = v === CARDS[i][2]; say(st, ok, ok ? 'Đúng!' : 'Chưa đúng: giao tử, tinh trùng, trứng, hạt phấn là đơn bội; tế bào sinh dưỡng, hợp tử là lưỡng bội.', ok ? 'Right!' : 'Not right: gametes (sperm, eggs, pollen) are haploid; body cells and zygotes are diploid.'); draw(); });
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-go]')) { const v = +$('[data-ans]', lab).value, ok = v === S.q.ans; say($('[data-st2]', lab), ok, ok ? 'Đúng!' : 'Chưa đúng: n = 2n : 2.', ok ? 'Right!' : 'Not right: n = 2n : 2.'); } else if (e.target.closest('[data-nx]')) { S.k++; draw(); } });
    draw(); return {};
  }

  Object.assign(SIMS, {
    'w42-pack': { fn: wPack, vi: 'Đóng gói DNA vào nhân (câu hỏi mở đầu)', en: 'Packing the DNA into the nucleus (opening question)', intro: 'Kéo hạt histone, kéo thanh trượt để cuộn xoắn.' },
    'w42-shape': { fn: wShape, vi: 'Hình dạng NST và tâm động (Hình 42.2–42.3)', en: 'Chromosome shape and the centromere (Figures 42.2–42.3)', intro: 'Kéo tâm động; kéo nhãn vào hình.' },
    'w42-gene': { fn: wGene, vi: 'Gene trên NST (Hình 42.4)', en: 'Genes on a chromosome (Figure 42.4)', intro: 'Kéo gene vào các ô dọc chromatid.' },
    'w42-karyo': { fn: wKaryo, vi: 'Lập bộ NST; Bảng 42.1 tương tác (Hình 42.5)', en: 'Building the karyotype; interactive Table 42.1 (Figure 42.5)', intro: 'Kéo NST ghép cặp tương đồng; điền n.' },
    'w42-compare': { fn: wCompare, vi: 'Mỗi loài một bộ NST đặc trưng', en: 'Each species has its own chromosome set', intro: 'So hai bộ NST; xếp loài theo 2n.' },
    'w42-scope': { fn: wScope, vi: 'Kính hiển vi ảo — Thực hành quan sát NST', en: 'Virtual microscope — observing chromosomes', intro: 'Kéo tiêu bản, lấy nét, nhỏ dầu, đếm NST, điền báo cáo.' },
    'w42-review': { fn: wKaryoReview, vi: 'Ôn tập bộ NST', en: 'Review: chromosome sets', intro: 'Kéo thẻ vào 2n hoặc n; làm bài tính.' }
  });
  /* ======================================================================
     7. WIDGET BÀI 43
     ====================================================================== */
  const stName = (code) => E.STAGE_NAME[code];
  function divLab(kind) {
    return function (body) {
      const SEQ = kind === 'mit' ? E.MIT : E.MEI, mei = kind === 'mei';
      const S = { n2: 4, step: 0, ord: [], orient: [0, 1, 0, 1], cross: false, k: 3, q: null, qk: 0 };
      const lab = shell(body, mei ? 'Kéo thanh trượt qua 10 bước của giảm phân; ở kì giữa I, bấm vào cặp để đổi hướng xếp (phân li độc lập). Rồi kéo tên kì vào đúng thứ tự và trả lời câu đếm.' : 'Kéo thanh trượt qua 7 bước của nguyên phân; mỗi bước hiện số tế bào, số NST, chromatid, DNA do code tính. Rồi kéo tên kì vào đúng thứ tự và trả lời câu đếm.',
        mei ? 'Slide through the 10 steps of meiosis; at metaphase I click a pair to flip its orientation (independent assortment). Then drag the stage names into order and answer the counting question.' : 'Slide through the 7 steps of mitosis; each step shows the cells, chromosomes, chromatids and DNA computed by code. Then drag the stage names into order and answer the counting question.',
        '<div class="chl-row"><label>2n <select data-n2><option value="4">4</option><option value="6">6 (mở rộng)</option><option value="8">8 (mở rộng)</option></select></label>' + (mei ? '<label><input type="checkbox" data-x> ' + pr('Bật trao đổi chéo', 'Show crossing over') + '</label>' : '') + '</div><div data-view></div>' + ctl('step', 'Bước', 'Step', 0, SEQ.length - 1, 1, 0) + '<div data-info></div><h4>' + pr('Xếp đúng thứ tự', 'Put in order') + '</h4><div data-chips class="chl-row"></div><div data-slots class="chl-row"></div><p class="chl-status" data-st role="status" aria-live="polite"></p><hr><div data-q></div>' + (mei ? '<hr>' + ctl('k', 'Số cặp NST k (2n = 2k)', 'Number of pairs k (2n = 2k)', 1, 10, 1, 3) + '<div data-kk></div>' : ''), mei);
      const P = { step: 0, k: 3 }, st = $('[data-st]', lab);
      const alleles = () => ['Aa', 'Bb', 'Dd', 'Ee'].slice(0, S.n2 / 2);
      const draw = () => {
        const si = E.stageInfo(kind, S.step, S.n2), code = SEQ[S.step];
        $('[data-view]', lab).innerHTML = '<svg class="chl-svg" viewBox="0 0 300 220" aria-hidden="true" style="max-width:420px">' + drawDivision(kind, S.step, S.n2, { orient: S.orient, alleles: alleles(), cross: S.cross && mei }) + '</svg><p><b>' + pr(stName(code).vi, stName(code).en) + '</b></p>';
        $('[data-info]', lab).innerHTML = '<div class="chl-wrap"><table><tr><th>' + pr('Tế bào', 'Cells') + '</th><th>' + pr('NST / tế bào', 'Chromosomes / cell') + '</th><th>chromatid / ' + pr('tế bào', 'cell') + '</th><th>DNA / ' + pr('tế bào', 'cell') + '</th><th>' + pr('Tổng NST', 'Total chromosomes') + '</th></tr><tr><td>' + si.cells + '</td><td>' + si.perCell.nst + (mei ? (si.perCell.nst === S.n2 ? ' (2n)' : ' (n)') : (si.perCell.nst === S.n2 ? ' (2n)' : ' (4n tạm thời)')) + '</td><td>' + si.perCell.chromatids + '</td><td>' + si.perCell.dna + '</td><td>' + si.total.nst + '</td></tr></table></div>';
        const used = S.ord.filter((x) => x != null);
        $('[data-chips]', lab).innerHTML = shuffle(SEQ.map((c, i) => i), 9 + S.n2).filter((i) => used.indexOf(i) < 0).map((i) => chip('s' + i, pr(stName(SEQ[i]).vi, stName(SEQ[i]).en), stName(SEQ[i]).vi + ' / ' + stName(SEQ[i]).en)).join('');
        $('[data-slots]', lab).innerHTML = SEQ.map((c, i) => zone('o' + i, S.ord[i] != null ? pr(stName(SEQ[S.ord[i]]).vi, stName(SEQ[S.ord[i]]).en) : '<span class="chl-zlab">' + (i + 1) + '</span>', 'vị trí ' + (i + 1) + ' / place ' + (i + 1), S.ord[i] === i ? 'is-ok' : '')).join('');
        mkQ();
      };
      const mkQ = () => { const r = E.rng(S.qk * 13 + S.n2), i = Math.floor(r() * SEQ.length), what = ['nst', 'chromatids', 'dna'][Math.floor(r() * 3)], si = E.stageInfo(kind, i, S.n2); S.q = { i, what, ans: si.perCell[what], cells: si.cells };
        const W = { nst: ['số NST trong MỘT tế bào', 'chromosomes in ONE cell'], chromatids: ['số chromatid trong MỘT tế bào', 'chromatids in ONE cell'], dna: ['số phân tử DNA trong MỘT tế bào', 'DNA molecules in ONE cell'] }[what];
        $('[data-q]', lab).innerHTML = '<p><b>' + pr('Ở ' + stName(SEQ[i]).vi.toLowerCase() + ' (2n = ' + S.n2 + '), ' + W[0] + ' là bao nhiêu?', 'At ' + stName(SEQ[i]).en.toLowerCase() + ' (2n = ' + S.n2 + '), how many ' + W[1] + '?') + '</b></p><div class="chl-row"><input type="number" data-ans min="0" max="200" style="width:5em" aria-label="đáp án / answer">' + btn('data-go', 'Kiểm tra', 'Check') + btn('data-nx', 'Câu khác', 'Another') + '</div><p class="chl-status" data-st2 role="status" aria-live="polite"></p>'; };
      const kk = () => { if (!mei) return; const k = P.k; $('[data-kk]', lab).innerHTML = '<p>' + pr('Số kiểu giao tử khác nhau (không trao đổi chéo) = 2<sup>' + k + '</sup> = <b>' + nf(Math.pow(2, k)) + '</b>. Một tế bào sinh tinh cho 4 tinh trùng nhưng chỉ <b>2</b> kiểu; một tế bào sinh trứng chỉ cho <b>1</b> trứng. Với k = 23 (người): 2²³ = <b>' + nf(Math.pow(2, 23)) + '</b> kiểu; hợp tử có thể tạo 2²³ × 2²³ = ' + sci(Math.pow(2, 46)) + ' tổ hợp.', 'Distinct gamete types (no crossing over) = 2<sup>' + k + '</sup> = <b>' + nf(Math.pow(2, k)) + '</b>. One sperm-forming cell gives 4 sperm but only <b>2</b> types; one egg-forming cell gives just <b>1</b> egg. With k = 23 (human): 2²³ = <b>' + nf(Math.pow(2, 23)) + '</b> types; a zygote can arise from 2²³ × 2²³ = ' + sci(Math.pow(2, 46)) + ' combinations.') + '</p>'; };
      dnd(lab, (id, zid) => { if (!/^s\d+$/.test(id) || !/^o\d+$/.test(zid)) return; const i = +id.slice(1), j = +zid.slice(1); if (S.ord[j] != null) { say(st, false, 'Vị trí đã có thẻ.', 'That place is taken.'); return; } S.ord[j] = i; const ok = i === j; say(st, ok, ok ? 'Đúng vị trí ' + (j + 1) + '.' : 'Chưa đúng: kì này không đứng ở vị trí ' + (j + 1) + '.', ok ? 'Right place.' : 'Not right: that stage does not belong at ' + (j + 1) + '.'); if (!ok) { S.ord[j] = null; } else if (S.ord.filter((x, k) => x === k).length === SEQ.length) { say(st, true, 'Đúng cả ' + SEQ.length + ' bước!', 'All ' + SEQ.length + ' steps right!'); award('chl-phanbao'); } draw(); });
      bindCtl(lab, P, () => { S.step = P.step; if (mei) { S.k = P.k; kk(); } say(st, null, ''); draw(); });
      lab.addEventListener('change', (e) => { if (e.target.matches('[data-n2]')) { S.n2 = +e.target.value; S.orient = [0, 1, 0, 1]; S.ord = []; draw(); } else if (e.target.matches('[data-x]')) { S.cross = e.target.checked; draw(); } });
      lab.addEventListener('click', (e) => { if (e.target.closest('[data-go]')) { const v = $('[data-ans]', lab).value, ok = v !== '' && +v === S.q.ans; say($('[data-st2]', lab), ok, ok ? 'Đúng! Đáp án ' + S.q.ans + '.' : 'Chưa đúng. Gợi ý: sau nhân đôi mỗi NST có 2 chromatid; chromatid chỉ tính khi NST còn kép.', ok ? 'Right! The answer is ' + S.q.ans + '.' : 'Not right. Hint: after replication each chromosome has 2 chromatids; count chromatids only while chromosomes are duplicated.'); } else if (e.target.closest('[data-nx]')) { S.qk++; mkQ(); } else if (mei && e.target.closest('[data-view]') && SEQ[S.step] === 'M1') { S.orient = S.orient.map((v, i) => (i === 1 || i === 3 ? 1 - v : v)); draw(); } });
      draw(); kk(); return {};
    };
  }

  /* W43.3 – ví dụ phân bào + giảm phân vs nguyên phân */
  function wExamples(body) {
    const CARDS = [['tế bào da tăng sinh khi liền sẹo', 'skin cells multiplying while a wound heals', 'mit'], ['tạo tinh trùng ở tinh hoàn', 'making sperm in the testis', 'mei'], ['rễ hành dài ra', 'an onion root growing longer', 'mit'], ['tạo trứng ở buồng trứng', 'making eggs in the ovary', 'mei'], ['hợp tử phát triển thành phôi', 'a zygote developing into an embryo', 'mit'], ['tạo hạt phấn trong nhị hoa', 'making pollen in the stamen', 'mei'], ['tế bào gan tái sinh', 'liver cells regenerating', 'mit']];
    const S = { put: {} };
    const lab = shell(body, 'Kéo mỗi tình huống vào “nguyên phân” hoặc “giảm phân”.', 'Drag each situation to “mitosis” or “meiosis”.', '<div data-c class="chl-row"></div><div class="chl-row">' + zone('mit', pr('Nguyên phân', 'Mitosis'), 'nguyên phân / mitosis') + zone('mei', pr('Giảm phân', 'Meiosis'), 'giảm phân / meiosis') + '</div><div data-put></div><p class="chl-status" data-st role="status" aria-live="polite"></p>');
    const st = $('[data-st]', lab);
    const draw = () => { $('[data-c]', lab).innerHTML = CARDS.map((c, i) => (S.put[i] ? '' : chip('c' + i, pr(c[0], c[1]), c[0] + ' / ' + c[1]))).join(''); $('[data-put]', lab).innerHTML = Object.keys(S.put).map((i) => '<div>✔ ' + pr(CARDS[i][0], CARDS[i][1]) + ' → ' + pr(CARDS[i][2] === 'mit' ? 'nguyên phân' : 'giảm phân', CARDS[i][2] === 'mit' ? 'mitosis' : 'meiosis') + '</div>').join(''); };
    dnd(lab, (id, zid) => { if (!/^c\d+$/.test(id) || (zid !== 'mit' && zid !== 'mei')) return; const i = +id.slice(1), ok = CARDS[i][2] === zid; if (ok) { S.put[i] = 1; say(st, true, 'Đúng!', 'Right!'); } else say(st, false, 'Chưa đúng: nguyên phân tạo tế bào cho cơ thể sinh trưởng, tái sinh; giảm phân tạo giao tử.', 'Not right: mitosis serves growth and repair; meiosis makes gametes.'); draw(); });
    draw(); return {};
  }

  /* W43.4 – Bảng 43.1 so sánh */
  function wCompare43(body) {
    const ROWS = [['Số lần phân bào', 'Number of divisions', '1', '2'], ['Số tế bào con', 'Daughter cells', '2', '4'], ['Số NST mỗi tế bào con', 'Chromosomes per daughter cell', '2n', 'n'], ['Xảy ra ở', 'Occurs in', 'tế bào sinh dưỡng, hợp tử', 'tế bào sinh dục chín'], ['Ý nghĩa', 'Significance', 'sinh trưởng, tái sinh, sinh sản vô tính', 'tạo giao tử, duy trì bộ NST qua thụ tinh']];
    const S = { put: {}, par: false };
    const lab = shell(body, 'Kéo ô đáp án vào đúng cột. Bật “song song” để xem hai quá trình cạnh nhau. Nội dung ô là tóm tắt tự viết, hãy đối chiếu Bảng 43.1 trong sách.', 'Drag each answer into the right column. Turn on “side by side” to see both processes together. Cell text is my own summary; check it against Table 43.1 in the book.',
      '<label><input type="checkbox" data-par> ' + pr('Song song', 'Side by side') + '</label><div data-chips class="chl-row"></div><div data-t></div><p class="chl-status" data-st role="status" aria-live="polite"></p>');
    const st = $('[data-st]', lab);
    const draw = () => {
      const chips = []; ROWS.forEach((r, i) => ['mit', 'mei'].forEach((k, j) => { if (!S.put[i + k]) chips.push(chip('x' + i + k, r[2 + j], r[2 + j])); }));
      $('[data-chips]', lab).innerHTML = shuffle(chips, 4).join('');
      $('[data-t]', lab).innerHTML = '<div class="chl-wrap"><table><tr><th>' + pr('Tiêu chí', 'Criterion') + '</th><th>' + pr('Nguyên phân', 'Mitosis') + '</th><th>' + pr('Giảm phân', 'Meiosis') + '</th></tr>' + ROWS.map((r, i) => '<tr><th scope="row">' + pr(r[0], r[1]) + '</th>' + ['mit', 'mei'].map((k, j) => '<td>' + (S.put[i + k] ? '✔ ' + r[2 + j] : zone('z' + i + k, '?', r[0] + ' – ' + (k === 'mit' ? 'nguyên phân' : 'giảm phân') + ' / ' + r[1] + ' – ' + (k === 'mit' ? 'mitosis' : 'meiosis'))) + '</td>').join('') + '</tr>').join('') + '</table></div>';
    };
    dnd(lab, (id, zid) => { if (!/^x/.test(id) || !/^z/.test(zid)) return; const ok = id.slice(1) === zid.slice(1); if (ok) { S.put[id.slice(1)] = 1; say(st, true, 'Đúng!', 'Right!'); if (Object.keys(S.put).length === 10) say(st, true, 'Hoàn thành Bảng 43.1!', 'Table 43.1 complete!'); } else say(st, false, 'Chưa khớp ô này.', 'Does not match this cell.'); draw(); });
    lab.addEventListener('change', (e) => { if (e.target.matches('[data-par]')) { const on = e.target.checked; if (on) { ROWS.forEach((r, i) => { S.put[i + 'mit'] = 1; S.put[i + 'mei'] = 1; }); } else S.put = {}; draw(); } });
    draw(); return {};
  }

  /* W43.5 – vòng đời Hình 43.4 */
  function wCycle(body) {
    const NODES = [['Giao tử đực (n)', 'Male gamete (n)'], ['Giao tử cái (n)', 'Female gamete (n)'], ['Hợp tử (2n)', 'Zygote (2n)'], ['Cơ thể (2n)', 'Organism (2n)']], ARR = [['Thụ tinh', 'Fertilisation'], ['Nguyên phân + lớn lên', 'Mitosis + growth'], ['Giảm phân', 'Meiosis']];
    const S = { put: {} };
    const lab = shell(body, 'Kéo tên quá trình vào mũi tên đúng trên vòng đời: giao tử → hợp tử → cơ thể → giao tử.', 'Drag each process name onto the right arrow of the life cycle: gametes → zygote → organism → gametes.', '<div class="chl-row">' + ARR.map((a, i) => (S.put[i] ? '' : chip('p' + i, pr(a[0], a[1]), a[0] + ' / ' + a[1]))).join('') + '</div><div data-v></div><p class="chl-status" data-st role="status" aria-live="polite"></p>');
    const st = $('[data-st]', lab);
    const draw = () => { $('.chl-row', lab).innerHTML = ARR.map((a, i) => (S.put[i] ? '' : chip('p' + i, pr(a[0], a[1]), a[0] + ' / ' + a[1]))).join(''); $('[data-v]', lab).innerHTML = '<div class="chl-row">' + NODES.map((n, i) => '<span class="chl-chip is-ok">' + pr(n[0], n[1]) + '</span>' + (i < 3 ? '→' : '')).join('') + '</div><div class="chl-row">' + zone('a0', S.put[0] ? pr(ARR[0][0], ARR[0][1]) : '(1) giao tử → hợp tử', 'mũi tên 1: giao tử → hợp tử / arrow 1: gametes → zygote') + zone('a1', S.put[1] ? pr(ARR[1][0], ARR[1][1]) : '(2) hợp tử → cơ thể', 'mũi tên 2 / arrow 2') + zone('a2', S.put[2] ? pr(ARR[2][0], ARR[2][1]) : '(3) cơ thể → giao tử', 'mũi tên 3 / arrow 3') + '</div>'; };
    dnd(lab, (id, zid) => { if (!/^p\d$/.test(id) || !/^a\d$/.test(zid)) return; const ok = id[1] === zid[1]; if (ok) { S.put[id[1]] = 1; say(st, true, 'Đúng!', 'Right!'); if (Object.keys(S.put).length === 3) say(st, true, 'Giảm phân + thụ tinh giữ bộ NST 2n ổn định qua các thế hệ.', 'Meiosis + fertilisation keep 2n stable across generations.'); } else say(st, false, 'Gợi ý: giảm phân tạo giao tử (n); thụ tinh làm n + n thành 2n.', 'Hint: meiosis makes gametes (n); fertilisation turns n + n into 2n.'); draw(); });
    draw(); return {};
  }

  /* W43.6 – lai AaBb × Aabb */
  function wRecomb(body) {
    const S = { g1: 'AaBb', g2: 'Aabb', ph: {}, free: false };
    const lab = shell(body, 'Kéo giao tử của mỗi bên vào bảng 4 × 2 (Punnett), rồi đếm kiểu hình. Bấm “Tự lai” để thử các kiểu gene khác (các cặp gene nằm trên các cặp NST khác nhau).', 'Drag each parent\'s gametes into the 4 × 2 grid (Punnett), then count phenotypes. Press “Free cross” to try other genotypes (gene pairs on different chromosome pairs).',
      '<div class="chl-row"><label>♂ <input data-g1 value="AaBb" size="6" aria-label="kiểu gene bố / father genotype"></label><label>♀ <input data-g2 value="Aabb" size="6" aria-label="kiểu gene mẹ / mother genotype"></label>' + btn('data-go', 'Lập bảng', 'Build the grid') + '</div><div data-p class="chl-row"></div><div data-grid></div><p class="chl-status" data-st role="status" aria-live="polite"></p><div data-res></div>');
    const st = $('[data-st]', lab);
    const valid = (g) => /^([A-Za-z])\1?$|^(?:[A-Za-z]{2})+$/.test(g) && g.length % 2 === 0 && g.length >= 2 && g.length <= 6 && E.geneList(g).every((p) => p[0].toLowerCase() === p[1].toLowerCase());
    const setup = () => { S.X = E.cross(S.g1, S.g2); S.G1 = E.gametes(S.g1); S.G2 = E.gametes(S.g2); S.cols = [...new Set(S.G1)]; S.rows = [...new Set(S.G2)]; S.cellsPut = {}; };
    const draw = () => {
      const pool = []; S.cols.forEach((a) => pool.push(['m', a])); S.rows.forEach((b) => pool.push(['f', b]));
      $('[data-p]', lab).innerHTML = '<span>♂:</span>' + S.cols.map((a) => chip('m' + a, '<b>' + a + '</b>', 'giao tử đực ' + a + ' / male gamete ' + a)).join('') + '<span>♀:</span>' + S.rows.map((b) => chip('f' + b, '<b>' + b + '</b>', 'giao tử cái ' + b + ' / female gamete ' + b)).join('');
      S.hdrC = S.hdrC || {}; S.hdrR = S.hdrR || {};
      $('[data-grid]', lab).innerHTML = '<div class="chl-wrap"><table><tr><th></th>' + S.cols.map((a, i) => '<th>' + (S.hdrC[i] ? a : zone('hc' + i, '♂ ?', 'đầu cột ' + (i + 1) + ' / column ' + (i + 1))) + '</th>').join('') + '</tr>' + S.rows.map((b, j) => '<tr><th>' + (S.hdrR[j] ? b : zone('hr' + j, '♀ ?', 'đầu hàng ' + (j + 1) + ' / row ' + (j + 1))) + '</th>' + S.cols.map((a, i) => '<td>' + (S.hdrC[i] && S.hdrR[j] ? (function () { let s = ''; for (let k = 0; k < a.length; k++) s += a[k] + b[k]; return E.norm(s); })() : '·') + '</td>').join('') + '</tr>').join('') + '</table></div>';
    };
    const result = () => { const X = S.X, g = Object.keys(X.genoCount).map((k) => k + ': ' + X.genoCount[k] + '/' + X.combos), p = Object.keys(X.phenoCount).map((k) => k + ': ' + X.phenoCount[k]); $('[data-res]', lab).innerHTML = '<p>' + pr(X.combos + ' tổ hợp (' + X.g1.length + ' × ' + X.g2.length + '); ' + X.nGeno + ' kiểu gene: ' + g.join(', ') + '; ' + X.nPheno + ' kiểu hình (' + p.join(', ') + ') ⇒ tỉ lệ <b>' + X.ratio.join(' : ') + '</b>.', X.combos + ' combinations (' + X.g1.length + ' × ' + X.g2.length + '); ' + X.nGeno + ' genotypes: ' + g.join(', ') + '; ' + X.nPheno + ' phenotypes (' + p.join(', ') + ') ⇒ ratio <b>' + X.ratio.join(' : ') + '</b>.') + '</p>'; };
    const build = () => { S.hdrC = {}; S.hdrR = {}; setup(); draw(); $('[data-res]', lab).innerHTML = ''; };
    dnd(lab, (id, zid) => { const m = /^([mf])(.+)$/.exec(id), z = /^h([cr])(\d+)$/.exec(zid); if (!m || !z) return; const wantCol = z[1] === 'c', isM = m[1] === 'm', idx = +z[2], target = (wantCol ? S.cols : S.rows)[idx]; if (wantCol !== isM) { say(st, false, 'Giao tử đực xếp ở đầu cột, giao tử cái ở đầu hàng.', 'Male gametes go on columns, female on rows.'); return; } if (m[2] !== target) { say(st, false, 'Chưa khớp: kiểm tra lại giao tử ' + target + '.', 'Not matching: check gamete ' + target + ' again.'); return; } (wantCol ? S.hdrC : S.hdrR)[idx] = 1; say(st, true, 'Đúng.', 'Right.'); draw(); if (S.cols.every((_, i) => S.hdrC[i]) && S.rows.every((_, j) => S.hdrR[j])) { result(); say(st, true, 'Bảng đã đầy đủ. Đếm kiểu hình để được tỉ lệ.', 'Grid complete. Count the phenotypes for the ratio.'); award('chl-dichuyen'); } });
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-go]')) { const a = $('[data-g1]', lab).value.trim(), b = $('[data-g2]', lab).value.trim(); if (!valid(a) || !valid(b) || a.length !== b.length) { say(st, false, 'Nhập kiểu gene dạng AaBb (cùng số cặp gene, mỗi cặp là một chữ cái, hoa/thường).', 'Enter genotypes like AaBb (same number of gene pairs, one letter each, upper/lower case).'); return; } S.g1 = a; S.g2 = b; build(); say(st, null, ''); } });
    setup(); build(); return {};
  }

  /* W43.7 – ứng dụng + nuôi cấy mô 2^k */
  function wApps(body) {
    const A = [['nuôi cấy mô tạo nhiều cây giống từ một mẩu mô', 'tissue culture makes many plants from a piece of tissue', 'mit'], ['giâm cành, chiết cành', 'cuttings and layering', 'mit'], ['lai tạo giống bằng thụ tinh giữa hai cây khác nhau', 'breeding by crossing two different plants', 'mei'], ['nhân bản vô tính tế bào da', 'cloning skin cells', 'mit']];
    const S = { put: {} }, P = { k: 5 };
    const lab = shell(body, 'Kéo mỗi ứng dụng vào quá trình sinh học nằm sau nó. Thanh trượt cho thấy 1 tế bào nguyên phân liên tiếp k lần cho 2ᵏ tế bào.', 'Drag each application to the biological process behind it. The slider shows that one cell dividing k times gives 2ᵏ cells.', '<div data-c class="chl-row"></div><div class="chl-row">' + zone('mit', pr('Nguyên phân', 'Mitosis'), 'nguyên phân / mitosis') + zone('mei', pr('Giảm phân + thụ tinh', 'Meiosis + fertilisation'), 'giảm phân và thụ tinh / meiosis and fertilisation') + '</div><p class="chl-status" data-st role="status" aria-live="polite"></p>' + ctl('k', 'Số lần nguyên phân k', 'Number of mitoses k', 0, 20, 1, 5) + '<div data-o></div>');
    const st = $('[data-st]', lab);
    const draw = () => { $('[data-c]', lab).innerHTML = A.map((c, i) => (S.put[i] ? '<span class="chl-chip is-ok">✔ ' + pr(c[0], c[1]) + '</span>' : chip('c' + i, pr(c[0], c[1]), c[0] + ' / ' + c[1]))).join(''); const n = Math.pow(2, P.k); $('[data-o]', lab).innerHTML = '<p>' + pr('1 tế bào, ' + P.k + ' lần nguyên phân ⇒ 2<sup>' + P.k + '</sup> = <b>' + nf(n) + '</b> tế bào (mọi tế bào có bộ NST giống nhau).' + (P.k === 20 ? ' 2²⁰ = 1 048 576.' : ''), '1 cell, ' + P.k + ' mitoses ⇒ 2<sup>' + P.k + '</sup> = <b>' + nf(n) + '</b> cells (all with the same chromosome set).') + '</p>'; };
    dnd(lab, (id, zid) => { if (!/^c\d$/.test(id) || (zid !== 'mit' && zid !== 'mei')) return; const i = +id[1], ok = A[i][2] === zid; if (ok) S.put[i] = 1; say(st, ok, ok ? 'Đúng!' : 'Chưa đúng: tạo cơ thể giống hệt mẹ cần nguyên phân; tạo biến dị cần giảm phân và thụ tinh.', ok ? 'Right!' : 'Not right: an identical copy needs mitosis; new variation needs meiosis and fertilisation.'); draw(); });
    bindCtl(lab, P, draw); draw(); return {};
  }

  /* W43.8 – kỉ lục (Bài tập về nhà) */
  function wRecord(body) {
    const lab = shell(body, 'Mô phỏng khoảng thời gian một số sự kiện ở phần Em có biết. Số liệu (24 + 1 = 25 năm) cần bạn đối chiếu với sách trước khi dùng.', 'A timeline from the Did-you-know part. Check the figures (24 + 1 = 25 years) against the book before relying on them.', ctl('age', 'Tuổi (năm)', 'Age (years)', 0, 30, 1, 24) + '<div data-o></div>');
    const P = { age: 24 };
    const draw = () => { $('[data-o]', lab).innerHTML = '<p>' + pr('Sau ' + P.age + ' năm + 1 năm = <b>' + (P.age + 1) + '</b> năm.', 'After ' + P.age + ' years + 1 year = <b>' + (P.age + 1) + '</b> years.') + '</p>'; };
    bindCtl(lab, P, draw); draw(); return {};
  }

  Object.assign(SIMS, {
    'w43-mit': { fn: divLab('mit'), vi: 'Phòng thí nghiệm nguyên phân', en: 'Mitosis lab', intro: 'Qua 7 bước; xếp kì; đếm NST.' },
    'w43-mei': { fn: divLab('mei'), vi: 'Phòng thí nghiệm giảm phân', en: 'Meiosis lab', intro: 'Qua 10 bước; phân li độc lập; 2ᵏ giao tử.' },
    'w43-examples': { fn: wExamples, vi: 'Nguyên phân hay giảm phân?', en: 'Mitosis or meiosis?', intro: 'Kéo tình huống vào quá trình.' },
    'w43-compare': { fn: wCompare43, vi: 'Bảng 43.1: so sánh nguyên phân và giảm phân', en: 'Table 43.1: mitosis vs meiosis', intro: 'Kéo ô đáp án vào đúng cột.' },
    'w43-cycle': { fn: wCycle, vi: 'Vòng đời và bộ NST (Hình 43.4)', en: 'Life cycle and chromosome set (Figure 43.4)', intro: 'Kéo tên quá trình vào mũi tên.' },
    'w43-recomb': { fn: wRecomb, vi: 'Tổ hợp gene: AaBb × Aabb', en: 'Gene combinations: AaBb × Aabb', intro: 'Lập bảng Punnett 4 × 2.' },
    'w43-apps': { fn: wApps, vi: 'Ứng dụng nguyên phân (Hình 43.5)', en: 'Applications of mitosis (Figure 43.5)', intro: 'Kéo ứng dụng; thanh trượt 2ᵏ.' },
    'w43-record': { fn: wRecord, vi: 'Em có biết: kỉ lục về tuổi', en: 'Did you know: age record', intro: 'Thanh trượt tuổi.' }
  });
  /* ======================================================================
     8. WIDGET BÀI 44
     ====================================================================== */
  function wKaryo44(body) {
    const S = { sex: 'F', put: {} };
    const lab = shell(body, 'Bộ NST người 2n = 46 gồm 22 cặp NST thường và 1 cặp NST giới tính. Chọn giới tính rồi kéo 2 NST giới tính vào ô cặp số 23.', 'The human set 2n = 46 has 22 pairs of autosomes and 1 pair of sex chromosomes. Pick a sex, then drag the two sex chromosomes into pair 23.',
      '<div class="chl-row"><label><input type="radio" name="chl-sx" value="F" checked> ' + pr('Nữ', 'Female') + '</label><label><input type="radio" name="chl-sx" value="M"> ' + pr('Nam', 'Male') + '</label></div><div data-v></div><div class="chl-row" data-c></div><div class="chl-row">' + zone('p23a', '?', 'NST giới tính thứ nhất / first sex chromosome') + zone('p23b', '?', 'NST giới tính thứ hai / second sex chromosome') + '</div><p class="chl-status" data-st role="status" aria-live="polite"></p><p data-i></p>');
    const st = $('[data-st]', lab);
    const draw = () => {
      $('[data-v]', lab).innerHTML = '<p>' + pr('22 cặp NST thường + 1 cặp NST giới tính = 44 + 2 = <b>46</b> NST.', '22 pairs of autosomes + 1 pair of sex chromosomes = 44 + 2 = <b>46</b> chromosomes.') + '</p>';
      const need = S.sex === 'F' ? ['X', 'X'] : ['X', 'Y'], pool = ['X', 'Y', 'X', 'Y'];
      $('[data-c]', lab).innerHTML = pool.map((c, i) => (S.put[i] ? '' : chip('sc' + i + c, '<b>' + c + '</b>', 'NST ' + c + ' / chromosome ' + c))).join('');
      $('[data-dz="p23a"]', lab).innerHTML = S.put.a || '?'; $('[data-dz="p23b"]', lab).innerHTML = S.put.b || '?';
      $('[data-i]', lab).innerHTML = S.put.a && S.put.b ? pr('Bộ NST: 44 + ' + S.put.a + S.put.b + ' ⇒ ' + (S.sex === 'F' ? 'nữ (XX)' : 'nam (XY)') + '.', 'Set: 44 + ' + S.put.a + S.put.b + ' ⇒ ' + (S.sex === 'F' ? 'female (XX)' : 'male (XY)') + '.') : '';
      void need;
    };
    const need = () => (S.sex === 'F' ? ['X', 'X'] : ['X', 'Y']);
    dnd(lab, (id, zid) => { const m = /^sc(\d)([XY])$/.exec(id); if (!m || !/^p23[ab]$/.test(zid)) return; const slot = zid.slice(3), want = need()[slot === 'a' ? 0 : 1]; if (m[2] === want) { S.put[slot] = m[2]; $('[data-c] [data-dg="' + id + '"]', lab) && $('[data-c] [data-dg="' + id + '"]', lab).remove(); say(st, true, 'Đúng.', 'Right.'); } else say(st, false, S.sex === 'F' ? 'Nữ có hai NST X (XX).' : 'Nam có một X và một Y (XY).', S.sex === 'F' ? 'A female has two X chromosomes (XX).' : 'A male has one X and one Y (XY).'); const dz = $('[data-dz="' + zid + '"]', lab); if (S.put[slot]) dz.innerHTML = S.put[slot]; $('[data-i]', lab).innerHTML = S.put.a && S.put.b ? pr('Bộ NST: 44 + ' + S.put.a + S.put.b + '.', 'Set: 44 + ' + S.put.a + S.put.b + '.') : ''; });
    lab.addEventListener('change', (e) => { if (e.target.name === 'chl-sx') { S.sex = e.target.value; S.put = {}; draw(); } });
    draw(); return {};
  }

  /* W44.2 – con trai hay con gái + thống kê */
  function wBaby(body) {
    const S = { gm: null, gf: 'X', seed: 7, k: 0 };
    const lab = shell(body, 'Mẹ luôn cho trứng mang X. Kéo tinh trùng (X hoặc Y) vào trứng để thụ tinh. Mô phỏng này chỉ minh hoạ xác suất, không dùng để chọn giới tính con.', 'The mother always supplies an X egg. Drag a sperm (X or Y) onto the egg. This simulation only illustrates probability; it is not for choosing a baby\'s sex.',
      '<div class="chl-row">' + chip('sp-X', '<b>X</b> ' + pr('tinh trùng', 'sperm'), 'tinh trùng X / X sperm') + chip('sp-Y', '<b>Y</b> ' + pr('tinh trùng', 'sperm'), 'tinh trùng Y / Y sperm') + zone('egg', pr('Trứng (X)', 'Egg (X)'), 'trứng X / X egg') + '</div><p class="chl-status" data-st role="status" aria-live="polite"></p><hr>' + ctl('n', 'Số ca sinh mô phỏng', 'Simulated births', 10, 10000, 10, 100) + '<div class="chl-row">' + btn('data-sim', 'Mô phỏng lại', 'Run again') + '</div><div data-o></div><hr><div class="chl-row"><label>' + pr('Số con n', 'Children n') + ' <input type="number" data-fn min="1" max="12" value="4" style="width:4em"></label><label>' + pr('Số con trai k', 'Boys k') + ' <input type="number" data-fk min="0" max="12" value="2" style="width:4em"></label></div><div data-f></div>');
    const st = $('[data-st]', lab), P = { n: 100 };
    const sim = () => { const r = E.simBirths(P.n, ++S.seed), pb = r.boys / P.n * 100; $('[data-o]', lab).innerHTML = '<svg class="chl-svg" viewBox="0 0 300 70" role="img" aria-label="' + aria('Nam ' + r.boys + ', nữ ' + r.girls, 'Boys ' + r.boys + ', girls ' + r.girls) + '"><rect x="10" y="10" width="' + (280 * pb / 100) + '" height="22" fill="#1971c2"/><rect x="' + (10 + 280 * pb / 100) + '" y="10" width="' + (280 - 280 * pb / 100) + '" height="22" fill="#d6336c"/><line x1="150" y1="4" x2="150" y2="38" stroke="#14224a" stroke-dasharray="3 2"/><text x="10" y="56" font-size="11" fill="#14224a">' + pr('', '') .replace(/<[^>]+>/g, '') + 'Trai/Boys ' + r.boys + ' (' + nf(pb, 1) + '%) · Gái/Girls ' + r.girls + ' (' + nf(100 - pb, 1) + '%)</text></svg><p class="chl-note">' + pr('Khi số ca càng lớn, tỉ lệ càng sát 50 : 50 (quy luật số lớn); số ca nhỏ có thể lệch nhiều.', 'The larger the sample, the closer to 50 : 50 (law of large numbers); small samples can deviate a lot.') + '</p>'; };
    const fam = () => { const n = Math.max(1, Math.min(12, +$('[data-fn]', lab).value || 1)), k = Math.max(0, Math.min(n, +$('[data-fk]', lab).value || 0)), p = E.binom(n, k); $('[data-f]', lab).innerHTML = '<p>' + pr('Xác suất đúng ' + k + ' con trai trong ' + n + ' con = C(' + n + ',' + k + ') / 2<sup>' + n + '</sup> = <b>' + nf(p * 100, 2) + '%</b>. Mỗi lần sinh vẫn độc lập, 50 : 50.', 'Probability of exactly ' + k + ' boys among ' + n + ' children = C(' + n + ',' + k + ') / 2<sup>' + n + '</sup> = <b>' + nf(p * 100, 2) + '%</b>. Each birth is still independent, 50 : 50.') + '</p>'; };
    dnd(lab, (id, zid) => { if (!/^sp-/.test(id) || zid !== 'egg') return; const y = id === 'sp-Y', r = E.fertilise('XY', id.slice(3), 'X'); $('[data-dz="egg"]', lab).innerHTML = '<b>' + r.genotype + '</b> ' + pr(r.sex === 'male' ? 'con trai' : 'con gái', r.sex === 'male' ? 'boy' : 'girl'); say(st, true, y ? 'X (mẹ) + Y (bố) = XY: con trai.' : 'X (mẹ) + X (bố) = XX: con gái.', y ? 'X (mother) + Y (father) = XY: a boy.' : 'X (mother) + X (father) = XX: a girl.'); });
    bindCtl(lab, P, sim);
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-sim]')) sim(); }); lab.addEventListener('input', (e) => { if (e.target.matches('[data-fn],[data-fk]')) fam(); });
    sim(); fam(); return {};
  }

  /* W44.3 – các cơ chế xác định giới tính */
  function wSystems(body) {
    const S = { sys: 'XY' }, SP = { XY: [['người', 'human'], ['ruồi giấm', 'fruit fly']], ZW: [['gà', 'chicken'], ['bướm tằm', 'silkworm moth']], XO: [['châu chấu', 'grasshopper']] };
    const lab = shell(body, 'Chọn kiểu xác định giới tính, xem bảng giao tử và tổ hợp do code tính. Với ong (haplodiploid): thụ tinh ⇒ cái 2n, không thụ tinh ⇒ đực n. Kiểm tra lại thông tin loài với sách.', 'Pick a sex-determination system and see the gamete grid computed by code. Bees (haplodiploid): fertilised ⇒ female 2n, unfertilised ⇒ male n. Check species details against the book.',
      '<div class="chl-row" data-tabs></div><div data-o></div>');
    const draw = () => {
      $('[data-tabs]', lab).innerHTML = ['XY', 'ZW', 'XO', 'HD'].map((s) => '<button type="button" class="chl-btn' + (S.sys === s ? ' is-on' : '') + '" data-s="' + s + '" aria-pressed="' + (S.sys === s) + '">' + (s === 'HD' ? pr('Ong (đơn–lưỡng bội)', 'Bees (haplodiploid)') : s) + '</button>').join('');
      if (S.sys === 'HD') { const f = E.haplodiploid(true), m = E.haplodiploid(false); $('[data-o]', lab).innerHTML = '<p>' + pr('Trứng được thụ tinh ⇒ ' + f.ploidy + ', ong cái; trứng không thụ tinh ⇒ ' + m.ploidy + ', ong đực.', 'Fertilised egg ⇒ ' + f.ploidy + ', female bee; unfertilised egg ⇒ ' + m.ploidy + ', male bee.') + '</p>'; return; }
      const sys = E.SEXSYS[S.sys], T = E.sexTable(S.sys);
      $('[data-o]', lab).innerHTML = '<p><b>' + pr(sys.vi, sys.en) + '</b></p><p>' + pr('Đực: ' + sys.male + '; cái: ' + sys.female + '. Giao tử đực: ' + sys.mg.join(', ') + '; giao tử cái: ' + sys.fg.join(', ') + '.', 'Male: ' + sys.male + '; female: ' + sys.female + '. Male gametes: ' + sys.mg.join(', ') + '; female gametes: ' + sys.fg.join(', ') + '.') + '</p><div class="chl-wrap"><table><tr><th></th>' + sys.fg.map((f) => '<th>♀ ' + f + '</th>').join('') + '</tr>' + sys.mg.map((m) => '<tr><th>♂ ' + m + '</th>' + sys.fg.map((f) => { const r = E.fertilise(S.sys, m, f); return '<td>' + r.genotype + ' → ' + (r.sex === 'male' ? '♂' : '♀') + '</td>'; }).join('') + '</tr>').join('') + '</table></div><p class="chl-note">' + pr('Ví dụ loài: ' + SP[S.sys].map((x) => x[0]).join(', '), 'Example species: ' + SP[S.sys].map((x) => x[1]).join(', ')) + '. ' + pr('Giới tính được quyết định bởi giao tử của bên có hai loại giao tử.', 'Sex is decided by the parent that makes two kinds of gametes.') + '</p>';
    };
    lab.addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) { S.sys = b.dataset.s; draw(); } });
    draw(); return {};
  }

  /* W44.4 – rùa và nhiệt độ (Hình 44.3) */
  function wTurtle(body) {
    const S = { seed: 3, n: 100 }, P = { T: 29 };
    const lab = shell(body, 'Kéo tổ trứng hoặc thanh trượt nhiệt độ ấp từ 24 đến 34 °C: dưới 28,5 °C và trên 30,3 °C cho tỉ lệ giới tính khác nhau (đọc từ Hình 44.3; hãy đối chiếu số liệu và chiều của hiệu ứng với sách). Đây là ví dụ cho thấy môi trường tác động tới giới tính.', 'Slide the incubation temperature from 24 to 34 °C: below 28.5 °C and above 30.3 °C give different sex ratios (read from Figure 44.3; check the numbers and direction against the book). This shows that the environment can affect sex.',
      ctl('T', 'Nhiệt độ ấp (°C)', 'Incubation temperature (°C)', 24, 34, 0.1, 29, '°C') + '<div data-o></div><div class="chl-row">' + btn('data-hatch', 'Ấp 100 trứng', 'Hatch 100 eggs') + '</div><div data-r></div>', true);
    const draw = () => { const T = P.T, pm = E.turtleMale(T); $('[data-o]', lab).innerHTML = '<svg class="chl-svg" viewBox="0 0 320 90" role="img" aria-label="' + aria('Nhiệt độ ' + nf(T, 1) + ' °C: ' + nf(pm * 100, 0) + '% con đực', 'Temperature ' + nf(T, 1) + ' °C: ' + nf(pm * 100, 0) + '% males') + '"><rect x="10" y="30" width="100" height="14" fill="#d6336c" opacity=".35"/><rect x="110" y="30" width="100" height="14" fill="#adb5bd" opacity=".5"/><rect x="210" y="30" width="100" height="14" fill="#1971c2" opacity=".35"/><line x1="' + (10 + (T - 24) * 30) + '" y1="20" x2="' + (10 + (T - 24) * 30) + '" y2="54" stroke="#14224a" stroke-width="3"/><text x="10" y="76" font-size="10">24</text><text x="100" y="76" font-size="10">28,5</text><text x="200" y="76" font-size="10">30,3</text><text x="300" y="76" font-size="10">34 °C</text></svg><p>' + pr('Ở ' + nf(T, 1) + ' °C: xác suất ra con đực = <b>' + nf(pm * 100, 0) + '%</b>.' + (pm === 0.5 ? ' (Vùng giữa: mỗi giới khoảng 50%.)' : ''), 'At ' + nf(T, 1) + ' °C: probability of a male = <b>' + nf(pm * 100, 0) + '%</b>.' + (pm === 0.5 ? ' (Middle zone: about 50% each.)' : '')) + '</p><p class="chl-note">' + pr('Mở rộng (ngoài SGK): nhiệt độ cao do biến đổi khí hậu có thể làm lệch tỉ lệ giới tính ở rùa.', 'Extension (beyond the book): higher temperatures from climate change can skew turtle sex ratios.') + '</p>'; };
    bindCtl(lab, P, draw);
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-hatch]')) { const r = E.simSex(E.turtleMale(P.T), S.n, ++S.seed); $('[data-r]', lab).innerHTML = '<p>' + pr('Kết quả ấp ' + S.n + ' trứng: <b>' + r.male + '</b> đực, <b>' + r.female + '</b> cái (mô phỏng ngẫu nhiên).', 'Result of hatching ' + S.n + ' eggs: <b>' + r.male + '</b> males, <b>' + r.female + '</b> females (random simulation).') + '</p>'; } });
    draw(); return {};
  }

  /* W44.5 – môi trường và giới tính */
  function wEnv(body) {
    const A = [['cá vàng: dùng hormone ngoại sinh làm đổi giới tính', 'goldfish: an external hormone changes sex', 'hormone'], ['rùa: nhiệt độ ấp trứng', 'turtles: egg incubation temperature', 'temp'], ['cây dưa chuột: khói và độ dài ngày ảnh hưởng hoa đực/hoa cái', 'cucumber: smoke and day length affect male/female flowers', 'light'], ['người: giới tính do tinh trùng X hay Y', 'humans: sex set by an X or Y sperm', 'gene']];
    const S = { put: {} };
    const lab = shell(body, 'Kéo mỗi ví dụ vào nhân tố chủ yếu: hormone, nhiệt độ, ánh sáng hay NST. Các chi tiết về cá vàng và dưa chuột cần đối chiếu với sách.', 'Drag each example to the main factor: hormone, temperature, light or chromosomes. Check the goldfish and cucumber details against the book.',
      '<div data-c class="chl-row"></div><div class="chl-row">' + zone('hormone', 'Hormone', 'hormone') + zone('temp', pr('Nhiệt độ', 'Temperature'), 'nhiệt độ / temperature') + zone('light', pr('Ánh sáng / khói', 'Light / smoke'), 'ánh sáng / light') + zone('gene', pr('NST giới tính', 'Sex chromosomes'), 'NST giới tính / sex chromosomes') + '</div><div data-put></div><p class="chl-status" data-st role="status" aria-live="polite"></p>');
    const st = $('[data-st]', lab);
    const draw = () => { $('[data-c]', lab).innerHTML = A.map((c, i) => (S.put[i] ? '' : chip('c' + i, pr(c[0], c[1]), c[0] + ' / ' + c[1]))).join(''); $('[data-put]', lab).innerHTML = Object.keys(S.put).map((i) => '<div>✔ ' + pr(A[i][0], A[i][1]) + '</div>').join(''); };
    dnd(lab, (id, zid) => { if (!/^c\d$/.test(id)) return; const i = +id[1], ok = A[i][2] === zid; if (ok) S.put[i] = 1; say(st, ok, ok ? 'Đúng!' : 'Chưa đúng: xem lại nhân tố tác động trong ví dụ này.', ok ? 'Right!' : 'Not right: re-read which factor acts in this example.'); draw(); });
    draw(); return {};
  }

  /* W44.6 – phòng thí nghiệm tự do */
  function wLab44(body) {
    const S = { sys: 'XY', done: {}, par: null };
    const CH = [['Cho XY, cha mẹ nào quyết định giới tính con?', 'In XY, which parent decides the child\'s sex?', 'father'], ['Cho ZW (chim), bên nào quyết định?', 'In ZW (birds), which parent decides?', 'mother']];
    const lab = shell(body, 'Thử thách cuối bài: kéo cha hoặc mẹ vào ô trả lời. Hoàn thành cả hai để nhận huy hiệu “Nhà di truyền”.', 'End-of-lesson challenges: drag father or mother into the answer box. Finish both to earn the “Geneticist” badge.',
      '<div class="chl-row">' + chip('fa', pr('Cha', 'Father'), 'cha / father') + chip('mo', pr('Mẹ', 'Mother'), 'mẹ / mother') + '</div><div data-q></div><p class="chl-status" data-st role="status" aria-live="polite"></p>');
    const st = $('[data-st]', lab);
    const draw = () => { $('[data-q]', lab).innerHTML = CH.map((c, i) => '<div class="chl-row"><span>' + (S.done[i] ? '✔ ' : '') + pr(c[0], c[1]) + '</span>' + zone('q' + i, S.done[i] ? pr(c[2] === 'father' ? 'Cha' : 'Mẹ', c[2] === 'father' ? 'Father' : 'Mother') : '?', 'trả lời câu ' + (i + 1) + ' / answer ' + (i + 1)) + '</div>').join(''); };
    dnd(lab, (id, zid) => { if (!/^(fa|mo)$/.test(id) || !/^q\d$/.test(zid)) return; const i = +zid[1], ans = id === 'fa' ? 'father' : 'mother', ok = CH[i][2] === ans; if (ok) S.done[i] = 1; say(st, ok, ok ? 'Đúng!' : 'Chưa đúng: bên tạo hai loại giao tử quyết định giới tính con.', ok ? 'Right!' : 'Not right: the parent making two kinds of gametes decides the offspring\'s sex.'); draw(); if (S.done[0] && S.done[1]) award('chl-dichuyen'); });
    draw(); return {};
  }

  Object.assign(SIMS, {
    'w44-karyo': { fn: wKaryo44, vi: 'Bộ NST người: 22 cặp thường + 1 cặp giới tính', en: 'Human karyotype: 22 autosomes + 1 sex pair', intro: 'Kéo X, Y vào cặp 23.' },
    'w44-baby': { fn: wBaby, vi: 'Con trai hay con gái? Xác suất 50 : 50', en: 'Boy or girl? A 50 : 50 chance', intro: 'Kéo tinh trùng; thống kê; C(n,k)/2ⁿ.' },
    'w44-systems': { fn: wSystems, vi: 'Các cơ chế xác định giới tính', en: 'Sex-determination systems', intro: 'XY, ZW, XO, ong.' },
    'w44-turtle': { fn: wTurtle, vi: 'Rùa và nhiệt độ ấp trứng (Hình 44.3)', en: 'Turtles and incubation temperature (Figure 44.3)', intro: 'Thanh trượt nhiệt độ; ấp 100 trứng.' },
    'w44-env': { fn: wEnv, vi: 'Môi trường tác động tới giới tính', en: 'Environment and sex', intro: 'Kéo ví dụ vào nhân tố.' },
    'w44-lab': { fn: wLab44, vi: 'Thử thách di truyền giới tính', en: 'Sex inheritance challenges', intro: 'Kéo cha/mẹ vào ô trả lời.' }
  });

  /* ======================================================================
     9. ĐĂNG KÝ, DANH MỤC, XUẤT API, MÓC CHO BÀI 45–46
     ====================================================================== */
  window.LabSims = window.LabSims || {};
  Object.keys(SIMS).forEach((k) => { window.LabSims[k] = SIMS[k]; });

  (function patchCatalog() {
    const g = (D.grades || []).find((x) => x.slug === 'khtn-9'); if (!g || !g.topics) return;
    let t = g.topics.find((x) => /Chương XII\./.test(x.vi || ''));
    if (!t) { t = { vi: 'Chương XII. Di truyền nhiễm sắc thể', en: 'Chapter XII. Chromosomal inheritance', lessons: [] }; g.topics.push(t); }
    [['42', 'Nhiễm sắc thể và bộ nhiễm sắc thể', 'Chromosomes and the chromosome set'], ['43', 'Nguyên phân và giảm phân', 'Mitosis and meiosis'], ['44', 'Nhiễm sắc thể giới tính và cơ chế xác định giới tính', 'Sex chromosomes and sex determination']].forEach((x) => {
      if (!t.lessons.some((l) => l.content === 'khtn9-bai' + x[0])) t.lessons.push({ slug: 'bai-' + x[0], number: x[0], vi: x[1], en: x[2], content: 'khtn9-bai' + x[0] });
    });
  })();

  const failures = E.selfTest();
  if (failures.length && window.console) console.warn('[chromo-lab] selfTest thất bại:', failures);
  window.ChromoLab = {
    engine: E, drawDivision, sims: SIMS, version: 'dot15',
    hooks: { linkage: 'Bài 45 – di truyền liên kết: dùng ChromoLab.engine.cross cho các gene trên cùng NST (cần mở rộng gametes theo nhóm liên kết).', chromMutation: 'Bài 46 – đột biến NST: dùng engine.karyotype / engine.cell để thêm mất đoạn, lặp đoạn, đảo đoạn, chuyển đoạn, lệch bội.', aneuploidy: 'Ca bất thường số lượng NST: engine.stageInfo + chromosomes.nondisjunction (chưa có).' }
  };
})();

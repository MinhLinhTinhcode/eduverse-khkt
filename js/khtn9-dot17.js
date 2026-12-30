/* EduVerse — Đợt 17: KHTN 9, Bài 48 (Chương XIII), Bài 49–51 (Chương XIV. Tiến hoá), ôn tập Sinh học và tra cứu cuối sách. Một tệp duy nhất: engine, giao diện, hình SVG, bài học, từ điển, widget. */
(function () {
  'use strict';
  /* ======================================================================
     1. ENGINE ĐỢT 17 (thuần tính toán, không đụng DOM) — ChromoLab17.engine
        công nghệ di truyền giản lược · quần thể và nhân tố tiến hoá · thời gian địa chất
     ====================================================================== */
  const E = {};
  E.rng = (seed) => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const num = (x, d) => (typeof x === 'number' && isFinite(x) ? x : d);
  E.clamp01 = (x) => clamp(num(x, 0), 0, 1);

  /* ---- quần thể: tần số allele p (A), q = 1 − p (a) ---- */
  E.q = (p) => 1 - E.clamp01(p);
  E.hw = (p) => { p = E.clamp01(p); const q = 1 - p; return { AA: p * p, Aa: 2 * p * q, aa: q * q }; };
  E.freqFromGeno = (g) => { const s = g.AA + g.Aa + g.aa; if (!(s > 0)) return 0.5; return (g.AA + g.Aa / 2) / s; };
  E.mutate = (p, mu, nu) => { p = E.clamp01(p); mu = E.clamp01(mu); nu = E.clamp01(nu || 0); return E.clamp01(p * (1 - mu) + (1 - p) * nu); };            // A→a tốc độ mu, a→A tốc độ nu
  E.migrate = (p, m, pSource) => E.clamp01((1 - E.clamp01(m)) * E.clamp01(p) + E.clamp01(m) * E.clamp01(pSource));
  /* chọn lọc: độ thích nghi w cho AA, Aa, aa (0..1) */
  E.select = (p, w) => { p = E.clamp01(p); const q = 1 - p, wAA = E.clamp01(w.AA), wAa = E.clamp01(w.Aa), waa = E.clamp01(w.aa), wb = p * p * wAA + 2 * p * q * wAa + q * q * waa; if (!(wb > 0)) return p; return E.clamp01((p * p * wAA + p * q * wAa) / wb); };
  /* kiểu hình trội A–: wDom cho AA và Aa, wRec cho aa */
  E.selectDominant = (p, s) => E.select(p, { AA: 1, Aa: 1, aa: 1 - E.clamp01(s) });
  E.binom = (n, p, r) => { n = Math.max(0, Math.floor(num(n, 0))); p = E.clamp01(p); let k = 0; for (let i = 0; i < n; i++) if (r() < p) k++; return k; };
  /* trôi dạt: lấy mẫu 2N allele */
  E.drift = (p, N, r) => { N = Math.floor(num(N, 0)); if (N < 1) return E.clamp01(p); return E.binom(2 * N, p, r) / (2 * N); };
  /* thiên tai: mỗi cá thể chết với xác suất kill, nhưng sống sót chọn ngẫu nhiên (không theo kiểu gene); N còn lại tối thiểu 1 */
  E.catastrophe = (p, N, kill, r) => { N = Math.max(1, Math.floor(num(N, 1))); const survivors = Math.max(1, Math.round(N * (1 - E.clamp01(kill)))); return { p: E.drift(p, survivors, r), N: survivors }; };
  /* giao phối không ngẫu nhiên: hệ số cận huyết F — chỉ đổi tần số kiểu gene */
  E.inbreed = (p, F) => { p = E.clamp01(p); F = E.clamp01(F); const q = 1 - p; return { AA: p * p + F * p * q, Aa: 2 * p * q * (1 - F), aa: q * q + F * p * q }; };
  /* một thế hệ: các nhân tố bật/tắt độc lập. params: {mu, nu, m, pSource, s, N, F}; trả về {p, N} */
  E.generation = (p, params, r) => {
    const o = params || {}; let x = E.clamp01(p), N = o.N;
    if (o.mu || o.nu) x = E.mutate(x, o.mu, o.nu);
    if (o.m) x = E.migrate(x, o.m, num(o.pSource, 0.5));
    if (o.s) x = E.selectDominant(x, o.s);
    if (o.w) x = E.select(x, o.w);
    if (o.disaster) { const c = E.catastrophe(x, N, o.disaster, r); x = c.p; N = c.N; }
    if (N && isFinite(N) && N >= 1) x = E.drift(x, N, r);
    return { p: E.clamp01(x), N };
  };
  E.run = (p0, params, gens, seed) => { const r = E.rng(seed || 1), h = [E.clamp01(p0)]; let p = h[0], N = params && params.N; const n = Math.max(0, Math.min(10000, Math.floor(num(gens, 0)))); for (let i = 0; i < n; i++) { const o = E.generation(p, Object.assign({}, params, { N, disaster: 0 }), r); p = o.p; h.push(p); } return h; };
  /* bướm Biston: A = allele màu tối (trội), pol 0..1 độ ô nhiễm (bồ hóng) */
  E.mothFitness = (pol, s) => { pol = E.clamp01(pol); s = E.clamp01(s == null ? 0.3 : s); return { dark: 1 - s * (1 - pol), light: 1 - s * pol }; };
  E.mothStep = (p, pol, s) => { const f = E.mothFitness(pol, s); return E.select(p, { AA: f.dark, Aa: f.dark, aa: f.light }); };
  E.mothRun = (p0, pol, s, gens) => { const h = [E.clamp01(p0)]; for (let i = 0; i < gens; i++) h.push(E.mothStep(h[i], pol, s)); return h; };
  /* kháng thuốc (đơn bội): p = tỉ lệ kháng; liều dose 0..1; cost = giá phải trả của tính kháng khi không có thuốc */
  E.drugStep = (p, dose, cost) => { p = E.clamp01(p); const wS = 1 - E.clamp01(dose), wR = 1 - E.clamp01(cost == null ? 0.05 : cost), wb = p * wR + (1 - p) * wS; return wb > 0 ? E.clamp01(p * wR / wb) : p; };
  /* chọn lọc nhân tạo: quần thể tính trạng số */
  E.normalPop = (N, mean, sd, r) => { const a = []; for (let i = 0; i < Math.max(1, Math.floor(N)); i++) { const u = Math.max(1e-12, r()), v = r(); a.push(mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)); } return a; };
  E.mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  E.sd = (a) => { if (a.length < 2) return 0; const m = E.mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / (a.length - 1)); };
  /* chọn giữ lại các chỉ số keep; sinh N con: trung bình mới = trung bình quần thể + h2 × (TB bố mẹ giữ − TB quần thể), độ lệch giữ nguyên một phần */
  E.breed = (pop, keep, h2, N, r, sdOffspring) => {
    if (!pop.length || !keep.length) return pop.slice(); h2 = E.clamp01(h2 == null ? 0.5 : h2);
    const mu = E.mean(pop), S = E.mean(keep.map((i) => pop[i])) - mu, sdp = sdOffspring == null ? E.sd(pop) * 0.9 : sdOffspring, base = mu + h2 * S;
    return E.normalPop(N, base, Math.max(1e-9, sdp), r);
  };
  E.topIdx = (pop, frac) => { const k = Math.max(1, Math.round(pop.length * E.clamp01(frac))); return pop.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, k).map((x) => x[1]); };
  E.ratio = (a, b) => (b ? a / b : NaN);
  E.BOOK_CHICKEN = [{ y: 1957, g: 905 }, { y: 1978, g: 1808 }, { y: 2005, g: 4200 }];

  /* ---- công nghệ di truyền (khái niệm): thao tác khối ---- */
  E.STEPS_TRANSGENIC = ['plasmid', 'gene', 'recombine', 'deliver', 'grow'];  // thứ tự đúng ở Hình 48.1 / 48.2
  E.checkOrder = (given, correct) => { let ok = 0, first = -1; for (let i = 0; i < correct.length; i++) { if (given[i] === correct[i]) ok++; else if (first < 0) first = i; } return { ok, total: correct.length, first, done: ok === correct.length && given.length === correct.length }; };
  /* plasmid giản lược: vòng gồm các vùng có nhãn; site = vị trí còn trống để ghép */
  E.makePlasmid = () => ({ regions: ['ori', 'marker', 'site'], inserted: null, open: false });
  E.openPlasmid = (pl) => { if (!pl || pl.open || pl.inserted) throw new Error('plasmid không thể mở lúc này'); return Object.assign({}, pl, { open: true }); };
  E.recombine = (pl, gene) => {
    if (!pl || !Array.isArray(pl.regions)) throw new Error('plasmid rỗng'); if (!gene || !gene.id) throw new Error('chưa có gene đích');
    if (!pl.open) throw new Error('hãy mở vòng plasmid trước'); if (pl.inserted) throw new Error('plasmid đã có gene đích'); if (gene.complete === false) throw new Error('gene đích bị cắt dở, không hoàn chỉnh');
    if (!pl.regions.includes('site')) throw new Error('plasmid không còn vị trí ghép');
    return { regions: pl.regions.map((x) => (x === 'site' ? gene.id : x)), inserted: gene.id, open: false };
  };
  E.countSteps = (kind) => ({ plant: 5, animal: 5, therapy: 4 }[kind] || 0);
  /* điện di giản lược: kích thước càng nhỏ càng chạy xa. size: số cặp base ảo (50..10000) */
  E.migration = (size) => { size = Math.max(50, Math.min(10000, num(size, 1000))); return (Math.log10(10000) - Math.log10(size)) / (Math.log10(10000) - Math.log10(50)); };   // 0 = gần giếng, 1 = xa nhất
  E.lane = (sizes) => sizes.map(E.migration).sort((a, b) => a - b);
  E.matchFP = (A, B, tol) => { tol = num(tol, 0.03); const used = new Set(); let m = 0; A.forEach((x) => { const j = B.findIndex((y, i) => !used.has(i) && Math.abs(x - y) <= tol); if (j >= 0) { used.add(j); m++; } }); const mx = Math.max(A.length, B.length); return { match: m, a: A.length, b: B.length, frac: mx ? m / mx : 0, identical: m === A.length && m === B.length && mx > 0 }; };
  E.chanceMatch = (slots, k, q) => { slots = Math.max(1, Math.floor(num(slots, 1))); k = Math.max(0, Math.floor(num(k, 0))); q = E.clamp01(num(q, 0.3)); return Math.pow(q, k); };   // mở rộng: xác suất ngẫu nhiên trùng khi chỉ dùng k vạch

  /* ---- thời gian ---- */
  E.TIME = { earth: 4540, chem: 4000, protocell: 3800, prokaryote: 3500, eukaryote: 2100, multicell: 1800, animals: 600, humanGenus: 2, sapiens: 0.15 };   // triệu năm trước; THAM SỐ giả định, SGK chỉ nêu một số mốc: kiểm tra
  E.timeFrac = (mya, mode, total) => { total = num(total, 4600); const v = Math.max(0, Math.min(total, num(mya, 0))); if (mode === 'log') return 1 - Math.log10(1 + v) / Math.log10(1 + total); return 1 - v / total; };   // 0 = quá khứ xa, 1 = nay
  E.span = (a, b) => Math.abs(num(a, 0) - num(b, 0));
  E.HOMO = [
    { id: 'pan', name: 'Pan troglodytes', from: null, to: null },
    { id: 'aus', name: 'Australopithecus', from: 8, to: 2 },       // 2–8 triệu năm: đọc từ scan, KIỂM TRA
    { id: 'hab', name: 'Homo habilis', from: 2.5, to: 1.6 },
    { id: 'ere', name: 'Homo erectus', from: 1.7, to: 0.035 },     // 35 000 đến 1,7 triệu năm: sách ghi như vậy, KIỂM TRA
    { id: 'nea', name: 'Homo neanderthalensis', from: 0.6, to: 0.04 },
    { id: 'sap', name: 'Homo sapiens', from: 0.15, to: 0 }
  ];
  E.horseEpochs = [{ id: 'eoc', from: 55, to: 35 }, { id: 'oli', from: 35, to: 20 }, { id: 'mio', from: 20, to: 5 }, { id: 'plio', from: 5, to: 2 }, { id: 'plei', from: 2, to: 0 }];   // ranh giới đọc gần đúng trên Hình 49.1: KIỂM TRA
  E.epochAt = (mya) => { const e = E.horseEpochs.find((x) => mya <= x.from && mya > x.to) || E.horseEpochs[E.horseEpochs.length - 1]; return e.id; };
  /* hoá học: tầng của chất */
  E.CHEM = { inorganic: ['CO2', 'H2', 'H2O', 'CH4', 'NH3'], simple: ['amino-acid', 'nucleotide', 'carbohydrate', 'lipid'], complex: ['polypeptide', 'protein', 'RNA', 'DNA', 'phospholipid'] };
  E.chemTier = (x) => (E.CHEM.inorganic.includes(x) ? 0 : E.CHEM.simple.includes(x) ? 1 : E.CHEM.complex.includes(x) ? 2 : -1);
  E.chemOrderOk = (seq) => { let t = 0; for (const x of seq) { const k = E.chemTier(x); if (k < 0 || k < t) return false; t = k; } return seq.length > 0; };
  /* Miller–Urey (định tính): cần khí, tia lửa, nhiệt, bộ ngưng tụ để THU được amino acid */
  E.miller = (c, t) => { t = Math.max(0, num(t, 0)); const gases = ['CH4', 'NH3', 'H2', 'H2O'].filter((g) => c.gases && c.gases.includes(g)).length; const need = gases >= 4 && c.spark && c.heat; const made = need ? 1 - Math.exp(-t / 3) : 0; return { made, collected: need && c.condenser ? made : 0, need }; };
  /* cây phân loại / tiến hoá lớn: tách nhánh */
  E.speciate = (tree, id, t) => { const n = tree.nodes.length; if (!tree.nodes.some((x) => x.id === id)) throw new Error('không có nhánh này'); const a = { id: n, parent: id, t }, b = { id: n + 1, parent: id, t }; tree.nodes.push(a, b); return tree; };
  E.leaves = (tree) => tree.nodes.filter((x) => !tree.nodes.some((y) => y.parent === x.id));

  E.selfTest = () => {
    const bad = [], T = (n, ok) => { if (!ok) bad.push(n); }, near = (a, b, e) => Math.abs(a - b) < (e || 1e-9), r = E.rng(5);
    T('hw tổng 1', near(E.hw(0.3).AA + E.hw(0.3).Aa + E.hw(0.3).aa, 1));
    T('p+q=1', [0, 0.3, 1].every((p) => near(p + E.q(p), 1)));
    T('đột biến A→a giảm p', near(E.mutate(0.5, 0.1), 0.45) && E.mutate(0.5, 0.2) < 0.5);
    T('di nhập', near(E.migrate(0.5, 0.2, 1), 0.6) && near(E.migrate(0.5, 0, 1), 0.5));
    T('chọn lọc', E.selectDominant(0.5, 0.5) > 0.5 && E.selectDominant(0.5, 0) === 0.5);
    T('chọn lọc đơn điệu', (() => { let p = 0.1, ok = true; for (let i = 0; i < 40; i++) { const n = E.selectDominant(p, 0.4); if (n < p) ok = false; p = n; } return ok; })());
    T('cận huyết giữ p', (() => { const g = E.inbreed(0.4, 0.5); return near(E.freqFromGeno(g), 0.4) && g.Aa < E.hw(0.4).Aa; })());
    T('ngoài [0,1] kẹp', E.mutate(2, 5) >= 0 && E.mutate(-1, 0) === 0 && E.migrate(NaN, 0.1, 2) <= 1);
    T('N=0 không lỗi', isFinite(E.drift(0.5, 0, r)) && isFinite(E.run(0.5, { N: 0 }, 5, 1)[5]));
    T('NaN an toàn', [E.selectDominant(NaN, NaN), E.mothStep(0.2, 2, -1), E.drugStep(0.1, 5, 5)].every(isFinite));
    T('trôi dạt: N nhỏ lệch mạnh hơn', (() => { const v = (N) => { let s = 0; for (let k = 0; k < 150; k++) { const h = E.run(0.5, { N }, 20, 100 + k); s += Math.abs(h[20] - 0.5); } return s / 150; }; return v(10) > v(400); })());
    T('PRNG tái lập', JSON.stringify(E.run(0.5, { N: 50 }, 10, 3)) === JSON.stringify(E.run(0.5, { N: 50 }, 10, 3)));
    T('bướm: cây bồ hóng tăng tối', E.mothRun(0.1, 1, 0.3, 20)[20] > 0.1 && E.mothRun(0.9, 0, 0.3, 20)[20] < 0.9);
    T('kháng thuốc tăng', E.drugStep(0.01, 0.9, 0.05) > 0.01 && E.drugStep(0.5, 0, 0.1) < 0.5);
    T('chọn giống tăng TB', (() => { const rr = E.rng(9); let pop = E.normalPop(200, 100, 10, rr); const m0 = E.mean(pop); for (let g = 0; g < 5; g++) pop = E.breed(pop, E.topIdx(pop, 0.2), 0.6, 200, rr); return E.mean(pop) > m0 + 5; })());
    T('điện di: nhỏ chạy xa', E.migration(100) > E.migration(1000) && E.migration(1000) > E.migration(9000));
    T('khớp vạch phản xạ/đối xứng', (() => { const A = E.lane([300, 800, 2000]), B = E.lane([310, 790, 4000]); return E.matchFP(A, A).identical && E.matchFP(A, B).match === E.matchFP(B, A).match; })());
    T('recombine hợp lệ', (() => { const pl = E.openPlasmid(E.makePlasmid()), g = E.recombine(pl, { id: 'target', complete: true }); let err = 0; try { E.recombine(E.makePlasmid(), { id: 'x' }); } catch (e) { err++; } try { E.recombine(pl, { id: 'x', complete: false }); } catch (e) { err++; } try { E.recombine(g, { id: 'y' }); } catch (e) { err++; } return g.inserted === 'target' && err === 3; })());
    T('thứ tự bước', E.checkOrder(E.STEPS_TRANSGENIC, E.STEPS_TRANSGENIC).done && !E.checkOrder(['gene', 'plasmid', 'recombine', 'deliver', 'grow'], E.STEPS_TRANSGENIC).done);
    T('gà', near(E.ratio(1808, 905), 1.998, 0.002) && near(E.ratio(4200, 905), 4.641, 0.002));
    T('thời gian', E.timeFrac(0, 'lin') === 1 && E.timeFrac(4600, 'lin') === 0 && E.timeFrac(1, 'log') > E.timeFrac(1, 'lin') - 1);
    T('hoá học', E.chemOrderOk(['CH4', 'amino-acid', 'protein']) && !E.chemOrderOk(['protein', 'CH4']));
    T('Miller', E.miller({ gases: ['CH4', 'NH3', 'H2', 'H2O'], spark: true, heat: true, condenser: true }, 6).collected > 0.8 && E.miller({ gases: ['CH4', 'NH3', 'H2', 'H2O'], spark: false, heat: true, condenser: true }, 6).made === 0);
    T('tiến hoá lớn', (() => { const t = { nodes: [{ id: 0, parent: null, t: 0 }] }; E.speciate(t, 0, 1); E.speciate(t, 1, 2); return E.leaves(t).length === 3; })());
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
    { id: 'chl-chongiong', ico: '🐔', vi: 'Người chọn giống', need: 'Dùng chọn lọc nhân tạo để tăng giá trị trung bình của quần thể ít nhất 50%', key: 'chl-chongiong' },
    { id: 'chl-tienhoa', ico: '🦋', vi: 'Nhà tiến hoá', need: 'Quan sát chọn lọc tự nhiên đổi tần số allele màu bướm', key: 'chl-tienhoa' },
    { id: 'chl-cosinh', ico: '🦴', vi: 'Nhà cổ sinh vật', need: 'Xếp đúng các dạng người và mốc thời gian trên dòng thời gian', key: 'chl-cosinh' },
    { id: 'chl-phapy', ico: '🧬', vi: 'Điều tra viên DNA (giả lập)', need: 'So khớp đúng dấu vết DNA trong vụ án hư cấu', key: 'chl-phapy' }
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
  const bx = (x, y, w, h, v, e, fill) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="' + (fill || '#e7f5ff') + '" stroke="#14224a" stroke-width="1.5"/>' + tx(x + w / 2, y + h / 2 - (e ? 2 : -4), v, e);
  const ring = (x, y, r, col, gap) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + (col || '#1971c2') + '" stroke-width="4"' + (gap ? ' stroke-dasharray="' + (2 * Math.PI * r * 0.8) + ' ' + (2 * Math.PI * r * 0.2) + '"' : '') + '/>';
  /* dữ liệu pháp y HƯ CẤU: vị trí vạch 0..1 (0 gần giếng, 1 chạy xa); đọc gần đúng từ Hình 48.4, KIỂM TRA */
  const FORENSIC = { scene: [0.0, 0.2, 0.5, 0.7, 1.0], s1: [0.04, 0.26, 0.31, 0.7, 0.82], s2: [0.0, 0.2, 0.5, 0.7, 1.0], s3: [0.0, 0.24, 0.38, 0.62, 0.78] };
  const gel = (x, y, h, pos, w) => '<rect x="' + x + '" y="' + y + '" width="' + (w || 40) + '" height="' + h + '" fill="#dee2e6"/>' + pos.map((p) => '<rect x="' + (x + 4) + '" y="' + (y + 6 + p * (h - 14)) + '" width="' + ((w || 40) - 8) + '" height="3" fill="#14224a"/>').join('');
  const art17 = {
    ch48a: () => svg(560, 160, 'Hình 48.1 vẽ lại: plasmid cộng gene đích tạo thể truyền tái tổ hợp, đưa vào mô sẹo, mọc thành cây biến đổi gene (sơ đồ khái niệm tự vẽ)',
      ring(50, 60, 22, '#1971c2') + '<rect x="30" y="26" width="40" height="7" fill="#e8590c"/>' + tx(50, 100, 'Plasmid', 'Vector') + tx(50, 10, 'Gene đích', 'Target gene') + arrow(75, 60, 105, 60) + ring(135, 60, 22, '#1971c2', true) + '<path d="M120,40 q15,-10 30,0" stroke="#e8590c" stroke-width="5" fill="none"/>' + tx(135, 100, 'Thể truyền tái tổ hợp', 'Recombinant vector') + arrow(165, 60, 210, 60) +
      '<ellipse cx="240" cy="60" rx="30" ry="20" fill="#d8f5a2" stroke="#14224a" stroke-width="1.5"/>' + tx(240, 100, 'Tế bào mô sẹo', 'Callus cells') + arrow(275, 60, 330, 60) + '<rect x="360" y="45" width="6" height="40" fill="#2f9e44"/><ellipse cx="350" cy="50" rx="16" ry="8" fill="#51cf66" stroke="#14224a"/><ellipse cx="376" cy="40" rx="16" ry="8" fill="#51cf66" stroke="#14224a"/>' + tx(363, 100, 'Cây biến đổi gene', 'Transgenic plant') + arrow(395, 60, 440, 60) + tx(490, 56, 'Tính trạng mong muốn', 'Desired trait') + tx(280, 140, 'Mô hình khái niệm, không phải quy trình thực hành', 'A concept model, not a lab procedure')),
    ch48b: () => svg(680, 150, 'Hình 48.2 vẽ lại: gene đích và plasmid tạo thể truyền tái tổ hợp, đưa vào trứng đã thụ tinh tạo phôi, thành động vật chuyển gene (sơ đồ khái niệm tự vẽ)',
      ring(70, 60, 20, '#1971c2') + tx(70, 98, 'Plasmid + gene đích', 'Plasmid + target gene') + arrow(100, 60, 140, 60) + ring(190, 60, 20, '#1971c2', true) + tx(190, 98, 'Thể truyền tái tổ hợp', 'Recombinant vector') + arrow(220, 60, 260, 60) + '<circle cx="300" cy="60" r="26" fill="#a5d8ff" stroke="#14224a" stroke-width="1.5"/><circle cx="300" cy="60" r="7" fill="#74c0fc" stroke="#14224a"/>' + tx(300, 104, 'Trứng thụ tinh → phôi', 'Fertilised egg → embryo') + arrow(335, 60, 375, 60) +
      '<ellipse cx="420" cy="62" rx="26" ry="14" fill="#f1f3f5" stroke="#14224a" stroke-width="1.5"/><rect x="400" y="72" width="4" height="16" fill="#14224a"/><rect x="434" y="72" width="4" height="16" fill="#14224a"/><circle cx="442" cy="50" r="7" fill="#f1f3f5" stroke="#14224a"/>' + tx(420, 104, 'Động vật chuyển gene', 'Transgenic animal') + arrow(455, 50, 490, 36) + arrow(455, 70, 490, 88) + tx(495, 34, 'Protein làm thuốc trong sữa', 'Milk protein as medicine', 'start') + tx(495, 92, 'Lớn nhanh, kháng bệnh', 'Fast growth, resistance', 'start')),
    ch48c: () => svg(520, 190, 'Hình 48.3 vẽ lại: liệu pháp gene ở mức sơ đồ: lấy tế bào bệnh, dùng virus mang gene lành, tế bào đã sửa trả về cơ thể (sơ đồ khái niệm tự vẽ)',
      bx(20, 20, 130, 40, 'Tế bào lấy từ người bệnh', 'Cells from the patient', '#ffe3e3') + arrow(150, 40, 190, 40) + bx(190, 20, 140, 40, 'Gene lành chuyển vào virus', 'Healthy gene put in a virus', '#fff3bf') + arrow(330, 40, 370, 40) + bx(370, 20, 130, 40, 'Virus xâm nhập tế bào', 'Virus enters the cell', '#e7f5ff') + arrow(435, 60, 435, 100) + bx(370, 100, 130, 40, 'Gene lành cài vào NST', 'Healthy gene joins the chromosome', '#d3f9d8') + arrow(370, 120, 330, 120) + bx(190, 100, 140, 40, 'Tế bào đã sửa', 'Corrected cells', '#d3f9d8') + arrow(190, 120, 150, 120) + bx(20, 100, 130, 40, 'Đưa trở lại cơ thể', 'Returned to the body', '#ffe3e3') + tx(260, 172, 'Sơ đồ khái niệm cho bệnh u xơ nang theo sách, không phải hướng dẫn', 'Concept diagram of the book’s cystic fibrosis example, not instructions')),
    ch48d: () => svg(520, 190, 'Hình 48.4 vẽ lại với dữ liệu hư cấu: bản so sánh dấu vết DNA tại hiện trường và ba nghi phạm; vạch của nghi phạm 2 trùng với hiện trường',
      [['Hiện trường', 'Scene', FORENSIC.scene], ['Nghi phạm 1', 'Suspect 1', FORENSIC.s1], ['Nghi phạm 2', 'Suspect 2', FORENSIC.s2], ['Nghi phạm 3', 'Suspect 3', FORENSIC.s3]].map((l, i) => tx(70 + i * 125, 18, l[0], l[1]) + gel(50 + i * 125, 40, 110, l[2])).join('') + tx(260, 176, 'Dữ liệu giả lập, hư cấu', 'Simulated, fictional data')),
    ch49a: () => { const hs = [['Eohippus', 70, 22, 4], ['Mesohippus', 190, 28, 3], ['Merychippus', 330, 34, 3], ['Equus', 460, 42, 1]]; return svg(560, 190, 'Hình 49.1 vẽ lại giản lược: bốn dạng ngựa tăng dần kích thước, số ngón chân giảm dần từ 4 xuống 1, trên trục thời gian từ 55 triệu năm trước đến nay (sơ đồ tự vẽ; mốc cần kiểm tra)',
      hs.map((h) => '<ellipse cx="' + h[1] + '" cy="' + (60 - h[2] / 3) + '" rx="' + h[2] + '" ry="' + h[2] / 2 + '" fill="#e9d8b4" stroke="#14224a" stroke-width="1.4"/><circle cx="' + (h[1] + h[2] + 4) + '" cy="' + (50 - h[2] / 3) + '" r="' + h[2] / 4 + '" fill="#e9d8b4" stroke="#14224a"/>' + [0, 1, 2, 3].map((k) => (k < h[3] ? '<rect x="' + (h[1] - 12 + k * 8) + '" y="' + (62 - h[2] / 3 + h[2] / 2) + '" width="4" height="' + (22 + h[2] / 4) + '" fill="#14224a"/>' : '')).join('') + tx(h[1], 20, h[0], '', 'middle', 'font-style="italic"') + tx(h[1], 120, h[3] + ' ngón', h[3] + ' toes')).join('') +
      '<rect x="40" y="140" width="130" height="14" fill="#8ce99a"/><rect x="170" y="140" width="80" height="14" fill="#ffc078"/><rect x="250" y="140" width="150" height="14" fill="#ffec99"/><rect x="400" y="140" width="80" height="14" fill="#fcc2d7"/><rect x="480" y="140" width="40" height="14" fill="#e9ecef"/>' + tx(105, 170, 'Eocen', '') + tx(210, 170, 'Oligocen', '') + tx(325, 170, 'Miocen', '') + tx(440, 170, 'Pliocen', '') + tx(500, 170, 'Pleistocen', '') + tx(40, 186, '55', '', 'start') + tx(520, 186, '0 triệu năm trước', 'million years ago', 'end')); },
    ch49b: () => { const v = [['Su hào', 'Kohlrabi', 'chọn thân', 'stem'], ['Cải Brussels', 'Brussels sprouts', 'chọn chồi nách', 'side buds'], ['Súp lơ', 'Cauliflower', 'chọn hoa', 'flowers'], ['Súp lơ xanh', 'Broccoli', 'chọn hoa và thân', 'flowers and stem'], ['Bắp cải', 'Cabbage', 'chọn chồi ngọn', 'terminal bud'], ['Cải xoăn', 'Kale', 'chọn lá', 'leaves']]; return svg(560, 230, 'Hình 49.2 vẽ lại: từ cây mù tạc hoang dại, chọn lọc nhân tạo các bộ phận khác nhau tạo ra su hào, cải Brussels, súp lơ, súp lơ xanh, bắp cải, cải xoăn (sơ đồ tự vẽ)',
      '<rect x="272" y="100" width="6" height="50" fill="#2f9e44"/><ellipse cx="262" cy="108" rx="14" ry="7" fill="#69db7c" stroke="#14224a"/><ellipse cx="290" cy="108" rx="14" ry="7" fill="#69db7c" stroke="#14224a"/><circle cx="275" cy="96" r="6" fill="#ffd43b" stroke="#14224a"/>' + tx(275, 172, 'Mù tạc hoang dại', 'Wild mustard') +
      v.map((x, i) => { const px = 60 + i * 88, py = i % 2 ? 195 : 18; return arrow(275, 130 - (i % 2 ? 0 : 40), px, py + (i % 2 ? 0 : 38), '#868e96') + '<rect x="' + (px - 38) + '" y="' + py + '" width="76" height="34" rx="8" fill="#f1f8e9" stroke="#14224a"/>' + tx(px, py + 14, x[0], x[1]) + (i % 2 ? '' : '') + tx(px, i % 2 ? 190 : 62, x[2], '').replace('11"', '9"'); }).join('')); },
    ch49c: () => { const d = E.BOOK_CHICKEN, mx = 4200; return svg(420, 200, 'Hình 49.3 vẽ lại: khối lượng gà lấy thịt tăng từ 905 g năm 1957 lên 1 808 g năm 1978 và 4 200 g năm 2005 (số liệu sách; tỉ số tính bằng code)',
      d.map((x, i) => { const h = 130 * x.g / mx, X = 60 + i * 110; return '<rect x="' + X + '" y="' + (150 - h) + '" width="70" height="' + h + '" fill="#f59f00" stroke="#14224a" stroke-width="1.5"/>' + tx(X + 35, 146 - h, nf(x.g) + ' g', '') + tx(X + 35, 168, String(x.y), '') + (i ? tx(X + 35, 182, '≈ ' + nf(E.ratio(x.g, d[0].g), 1) + ' lần so với 1957', '') .replace('11"', '9"') : ''); }).join('')); },
    ch49d: () => svg(520, 220, 'Hình 49.4 vẽ lại: bướm sáng và bướm tối trên thân cây sáng và thân cây bị bồ hóng; bướm dễ thấy hơn bị chim bắt nhiều hơn (sơ đồ tự vẽ; bướm sáng để trống, bướm tối có gạch chéo)',
      [[20, '#f1f3f5', 'Cây sạch', 'Clean tree'], [280, '#495057', 'Cây bị bồ hóng', 'Sooty tree']].map((t, i) => '<rect x="' + (t[0] + 20) + '" y="14" width="190" height="130" fill="' + t[1] + '" stroke="#14224a" stroke-width="1.5"/>' + '<ellipse cx="' + (t[0] + 80) + '" cy="70" rx="22" ry="11" fill="#ffffff" stroke="#14224a" stroke-width="2"/>' + '<ellipse cx="' + (t[0] + 150) + '" cy="100" rx="22" ry="11" fill="#212529" stroke="#fff" stroke-width="2"/><path d="M' + (t[0] + 134) + ',106 l32,-12 M' + (t[0] + 140) + ',110 l30,-14" stroke="#fff" stroke-width="1.5"/>' + tx(t[0] + 115, 164, t[2], t[3]) + tx(t[0] + 115, 190, i ? 'Bướm sáng dễ bị thấy' : 'Bướm tối dễ bị thấy', i ? 'Light moths stand out' : 'Dark moths stand out').replace('11"', '10"')).join('') + tx(260, 60, '⟶', '')),
    ch50a: () => svg(520, 170, 'Hình 50.1 vẽ lại: theo Lamarck hươu cổ ngắn vươn cổ lên cao, biến đổi nhỏ được truyền cho đời sau, qua nhiều thế hệ cổ dài ra (sơ đồ tự vẽ)',
      [[70, 30, 'Cổ ngắn, không với tới lá cao', 'Short neck cannot reach high leaves'], [260, 55, 'Vươn cổ nhiều lần', 'Keeps stretching'], [450, 85, 'Cổ dài hơn, truyền cho con', 'Longer neck passed on']].map((g, i) => '<ellipse cx="' + g[0] + '" cy="120" rx="30" ry="16" fill="#ffe8cc" stroke="#14224a" stroke-width="1.5"/><rect x="' + (g[0] + 14) + '" y="' + (112 - g[1]) + '" width="10" height="' + (g[1] + 4) + '" fill="#ffe8cc" stroke="#14224a"/><circle cx="' + (g[0] + 22) + '" cy="' + (108 - g[1]) + '" r="7" fill="#ffe8cc" stroke="#14224a"/>' + tx(g[0], 156, g[2], g[3]).replace('11"', '9.5"')).join('') + arrow(110, 110, 215, 110) + arrow(300, 110, 410, 110) + '<circle cx="470" cy="20" r="12" fill="#69db7c" stroke="#14224a"/>'),
    ch50b: () => svg(520, 170, 'Hình 50.2 vẽ lại: theo Darwin quần thể có biến dị về độ dài cổ, cá thể cổ dài sống sót và sinh sản nhiều hơn, qua nhiều thế hệ hình thành loài cổ dài (sơ đồ tự vẽ)',
      [[40, [18, 30, 44], 'Biến dị về độ dài cổ', 'Variation in neck length'], [210, [30, 44], 'Cổ dài sống sót', 'Long necks survive'], [380, [44, 46, 48], 'Nhiều thế hệ sau', 'Many generations later']].map((g) => g[1].map((n, k) => '<ellipse cx="' + (g[0] + 20 + k * 40) + '" cy="120" rx="14" ry="9" fill="#ffe8cc" stroke="#14224a"/><rect x="' + (g[0] + 26 + k * 40) + '" y="' + (116 - n) + '" width="5" height="' + n + '" fill="#ffe8cc" stroke="#14224a"/>').join('') + tx(g[0] + 60, 156, g[2], g[3]).replace('11"', '9.5"')).join('') + arrow(165, 100, 200, 100) + arrow(335, 100, 370, 100)),
    ch50c: () => { const dots = (cx, cy, r, seed) => { const rr = E.rng(seed); let o = ''; for (let i = 0; i < 14; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * (r - 6); const red = rr() < 0.4; o += red ? '<path d="M' + (cx + d * Math.cos(a)) + ',' + (cy + d * Math.sin(a) - 4) + 'l4,7h-8z" fill="#e03131"/>' : '<circle cx="' + (cx + d * Math.cos(a)) + '" cy="' + (cy + d * Math.sin(a)) + '" r="3.5" fill="#1971c2"/>'; } return o; };
      const flower = (x) => '<line x1="' + x + '" y1="130" x2="' + x + '" y2="80" stroke="#2f9e44" stroke-width="3"/><circle cx="' + x + '" cy="70" r="9" fill="#f783ac" stroke="#14224a"/>' + [0, 1, 2, 3, 4].map((k) => '<ellipse cx="' + (x + 14 * Math.cos(k * 1.26)) + '" cy="' + (70 + 14 * Math.sin(k * 1.26)) + '" rx="8" ry="5" fill="#ffc9de" stroke="#14224a" stroke-width="0.8"/>').join('');
      return svg(520, 182, 'Hình 50.3 vẽ lại: a) hai quần thể có các allele khác nhau, một nhóm cá thể di cư từ quần thể này sang quần thể kia; b) thụ phấn giữa các hoa (sơ đồ tự vẽ; nhãn nhân tố tiến hoá cần kiểm tra theo sách)',
        '<circle cx="90" cy="70" r="42" fill="#f8f9fa" stroke="#14224a" stroke-width="1.5"/><circle cx="210" cy="70" r="42" fill="#f8f9fa" stroke="#14224a" stroke-width="1.5"/>' + dots(90, 70, 42, 4) + dots(210, 70, 42, 9) + arrow(120, 40, 180, 40, '#868e96') + arrow(180, 105, 120, 105, '#868e96') + tx(150, 150, 'a) Quần thể trao đổi cá thể', 'a) Populations exchange individuals') + tx(330, 150, '', '') +
        flower(370) + flower(430) + '<path d="M376,60 q25,-30 48,0" fill="none" stroke="#e8590c" stroke-width="2" stroke-dasharray="3 3"/>' + tx(400, 150, 'b) Thụ phấn giữa các hoa', 'b) Pollination between flowers') + tx(150, 172, '● allele 1  ▲ allele 2', '')); },
    ch50d: () => svg(580, 230, 'Hình 50.4 vẽ lại: sơ đồ phát sinh chủng loại từ tổ tiên A; tiến hoá nhỏ ở nhánh gần gốc, tiến hoá lớn hình thành các đơn vị phân loại trên loài (sơ đồ tự vẽ)',
      '<path d="M60,180 V120 M60,120 H200 M200,120 V70 M200,70 H330 M200,70 V30 M200,30 H330 M200,120 V160 M200,160 H330 M330,70 V60 M330,70 V82 M330,30 V22 M330,30 V40 M330,160 V152 M330,160 V170" stroke="#14224a" stroke-width="2.4" fill="none"/>' + '<circle cx="60" cy="180" r="9" fill="#ffd43b" stroke="#14224a"/>' + tx(60, 204, 'A (tổ tiên)', 'A (ancestor)') + tx(345, 26, 'Bộ I', 'Order I', 'start') + tx(345, 76, 'Bộ II', 'Order II', 'start') + tx(345, 166, 'Họ, chi, loài mới', 'Family, genus, new species', 'start') + '<rect x="40" y="96" width="180" height="46" rx="8" fill="none" stroke="#e8590c" stroke-dasharray="5 4"/>' + tx(130, 92, 'Tiến hoá nhỏ', 'Microevolution') + '<rect x="230" y="8" width="330" height="178" rx="8" fill="none" stroke="#2f9e44" stroke-dasharray="5 4"/>' + tx(500, 110, 'Tiến hoá lớn', 'Macroevolution')),
    ch51a: () => svg(560, 170, 'Hình 51.1 vẽ lại: sơ đồ ba giai đoạn tiến hoá hoá học, tiến hoá tiền sinh học, tiến hoá sinh học (hình tự vẽ; thứ tự chất cần kiểm tra theo sách)',
      bx(10, 20, 100, 40, 'Chất vô cơ đơn giản', 'Simple inorganic', '#e7f5ff') + arrow(110, 40, 140, 40) + bx(140, 20, 110, 40, 'Hữu cơ đơn giản', 'Simple organic', '#fff3bf') + arrow(250, 40, 280, 40) + bx(280, 20, 120, 40, 'Hữu cơ phức tạp', 'Complex organic', '#ffe8cc') + arrow(400, 40, 430, 40) + bx(430, 20, 120, 40, 'Tế bào sơ khai', 'Protocells', '#d3f9d8') + '<rect x="10" y="90" width="390" height="18" rx="6" fill="#74c0fc"/>' + tx(205, 103, 'Tiến hoá hoá học · Chemical evolution', '') + '<rect x="410" y="90" width="140" height="18" rx="6" fill="#ffd43b"/>' + tx(480, 103, 'Tiền sinh học · Prebiotic', '') + tx(280, 140, 'Sau đó: tiến hoá sinh học (các sinh vật đầu tiên đến sinh giới hiện nay)', 'Then biological evolution (first organisms to today’s biosphere)')),
    ch51b: () => svg(560, 195, 'Hình 51.2 vẽ lại: tế bào nhân sơ lớn cộng sinh với vi khuẩn hiếu khí và vi khuẩn quang hợp tạo thành tế bào nhân thực đơn bào (sơ đồ tự vẽ)',
      '<ellipse cx="90" cy="70" rx="55" ry="34" fill="#e7f5ff" stroke="#14224a" stroke-width="1.8"/>' + tx(90, 74, 'Nhân sơ lớn', 'Large prokaryote') + '<ellipse cx="90" cy="145" rx="30" ry="12" fill="#ffe8cc" stroke="#14224a"/>' + tx(90, 165, 'Vi khuẩn hiếu khí', 'Aerobic bacterium').replace('11"', '9"') + '<ellipse cx="200" cy="145" rx="30" ry="12" fill="#b2f2bb" stroke="#14224a"/>' + tx(200, 165, 'Vi khuẩn quang hợp', 'Photosynthetic bacterium').replace('11"', '9"') + arrow(120, 140, 130, 110) + arrow(200, 130, 150, 100) + tx(250, 48, 'cộng sinh', 'symbiosis') + arrow(220, 70, 330, 70) + '<ellipse cx="420" cy="70" rx="70" ry="42" fill="#fff3bf" stroke="#14224a" stroke-width="1.8"/><circle cx="410" cy="62" r="14" fill="#f3d9fa" stroke="#14224a"/><ellipse cx="450" cy="80" rx="14" ry="8" fill="#ffe8cc" stroke="#14224a"/><ellipse cx="385" cy="90" rx="13" ry="7" fill="#b2f2bb" stroke="#14224a"/>' + tx(420, 130, 'Tế bào nhân thực đơn bào', 'Unicellular eukaryote')),
    ch51c: () => svg(560, 220, 'Hình 51.3 vẽ lại: sơ đồ sinh giới: tổ tiên chung, sinh vật nhân sơ (giới Khởi sinh), sinh vật nhân thực (giới Nguyên sinh, Thực vật, Nấm, Động vật) (sơ đồ tự vẽ)',
      '<path d="M60,200 V100 H200 M200,31 V163 M200,31 H300 M200,75 H300 M200,119 H300 M200,163 H300 M60,200 H330" stroke="#14224a" stroke-width="2.4" fill="none"/>' + bx(10, 190, 100, 26, 'Tổ tiên chung', 'Last common ancestor', '#ffd43b') + bx(330, 186, 130, 28, 'Khởi sinh (vi khuẩn)', 'Monera', '#e7f5ff') + bx(300, 14, 110, 34, 'Thực vật', 'Plants', '#d3f9d8') + bx(300, 58, 110, 34, 'Động vật', 'Animals', '#ffe8cc') + bx(300, 102, 110, 34, 'Nấm', 'Fungi', '#f3d9fa') + bx(300, 146, 110, 34, 'Nguyên sinh', 'Protista', '#fff3bf') + tx(120, 86, 'Sinh vật nhân thực', 'Eukaryotes') + tx(200, 186, 'Sinh vật nhân sơ', 'Prokaryotes')),
    ch51d: () => { const H = [['Pan troglodytes', 'tinh tinh', 0], ['Australopithecus', '2–8 triệu năm (kiểm tra)', 1], ['Homo habilis', '1,6–2,5 triệu năm', 2], ['Homo erectus', '35 000–1,7 triệu năm (kiểm tra)', 3], ['Homo neanderthalensis', 'đến khoảng 40 000 năm trước', 4], ['Homo sapiens', 'khoảng 100 000–150 000 năm', 5]]; return svg(560, 250, 'Hình 51.4 vẽ lại bằng khung chữ trung tính: tổ tiên chung, Pan troglodytes, Australopithecus, Homo habilis, Homo erectus, Homo neanderthalensis, Homo sapiens (không dùng hình người)',
      '<line x1="40" y1="232" x2="40" y2="30" stroke="#2f9e44" stroke-width="4"/>' + H.map((h, i) => { const y = 24 + i * 34; return '<line x1="40" y1="' + (y + 14) + '" x2="70" y2="' + (y + 14) + '" stroke="#2f9e44" stroke-width="3"/><rect x="70" y="' + y + '" width="330" height="28" rx="8" fill="#ffe8cc" stroke="#14224a"/>' + tx(80, y + 18, '<tspan font-style="italic" font-weight="700">' + h[0] + '</tspan> · ' + h[1], '', 'start'); }).join('') + bx(10, 226, 110, 20, 'Tổ tiên chung', '', '#d8f5a2')); },
    ch51e: () => svg(520, 230, 'Hình 51.5 vẽ lại: thí nghiệm Miller–Urey giản lược: bình khí có điện cực phóng điện, bộ ngưng tụ làm mát, bình đun nóng, bẫy chứa chất thu được (sơ đồ tự vẽ)',
      '<circle cx="200" cy="70" r="44" fill="#e7f5ff" stroke="#14224a" stroke-width="2"/><line x1="170" y1="70" x2="190" y2="70" stroke="#14224a" stroke-width="3"/><line x1="210" y1="70" x2="230" y2="70" stroke="#14224a" stroke-width="3"/><path d="M190,70 l8,-8 l4,14 l8,-8" fill="none" stroke="#f08c00" stroke-width="2.5"/>' + tx(200, 38, 'Tia lửa điện', 'Spark').replace('y="38"', 'y="22"') + '<path d="M244,60 H330 V150 H310" fill="none" stroke="#14224a" stroke-width="3"/><rect x="290" y="80" width="40" height="50" fill="#a5d8ff" stroke="#14224a"/>' + tx(415, 100, 'Bộ ngưng tụ, làm mát', 'Condenser (cooling)') + '<path d="M310,150 H200 V196" fill="none" stroke="#14224a" stroke-width="3"/><path d="M185,150 V190" stroke="#14224a" stroke-width="3" fill="none"/><path d="M185,114 V150" stroke="#14224a" stroke-width="3" fill="none"/><path d="M215,150 V114" stroke="#14224a" stroke-width="3" fill="none"/><ellipse cx="200" cy="200" rx="38" ry="20" fill="#a5d8ff" stroke="#14224a" stroke-width="2"/><path d="M178,226 q10,-10 20,0 t20,0 t20,0" stroke="#e8590c" stroke-width="3" fill="none"/>' + tx(400, 206, 'Nguồn nhiệt · Bẫy chứa chất', 'Heat source · Collecting trap') + tx(4, 66, 'Khí: CH₄, NH₃, H₂, hơi nước', 'Gases: CH₄, NH₃, H₂, water vapour', 'start') + tx(430, 20, 'Sơ đồ khái niệm', 'Concept diagram'))
  };
  Object.keys(art17).forEach((k) => { if (!D.art[k]) D.art[k] = art17[k]; });
  /* ======================================================================
     4. TỪ VỰNG MỚI (khoá tiền tố g17- để không ghi đè từ đã có)
     ====================================================================== */
  const gk = (n) => 'g17-' + n;
  (function () {
    const g = (word, ipa, pos, vi, ctx, en, viEx) => ({ word, ipa, pos, vi, ctx, ex: { en, vi: viEx } });
    const GL = [
      ["genetic-technology", "genetic technology", "/dʒəˈnet.ɪk tekˈnɒl.ə.dʒi/", "n", "công nghệ di truyền", "Trong KHTN: Dùng tế bào sống và các quá trình sinh học để tạo ra sản phẩm hoặc cơ thể có đặc tính mong muốn.", "Genetic technology gives us new medicines.", "Công nghệ di truyền cho ta những loại thuốc mới."],
      ["gmo", "genetically modified organism (GMO)", "/dʒəˈnet.ɪ.kəl.i ˈmɒd.ɪ.faɪd ˈɔː.ɡə.nɪ.zəm/", "n", "sinh vật biến đổi gene", "Trong KHTN: Sinh vật có hệ gene được thay đổi bằng công nghệ di truyền, thường bằng cách chuyển thêm gene đích.", "A GMO carries a gene from another species.", "Sinh vật biến đổi gene mang một gene từ loài khác."],
      ["transgenic", "transgenic", "/trænzˈdʒen.ɪk/", "adj", "chuyển gene", "Trong KHTN: Mang gene được chuyển từ nơi khác vào bằng công nghệ di truyền.", "The transgenic maize resists pests.", "Ngô chuyển gene kháng được sâu hại."],
      ["plasmid", "plasmid", "/ˈplæz.mɪd/", "n", "plasmid", "Trong KHTN: DNA vòng nhỏ ngoài NST của vi khuẩn, được dùng làm thể truyền để chuyển gene.", "The target gene is joined to a plasmid.", "Gene đích được ghép vào plasmid."],
      ["vector", "vector", "/ˈvek.tər/", "n", "thể truyền (vector)", "Trong KHTN: Phân tử hoặc virus dùng để đưa gene đích vào tế bào nhận.", "A plasmid can act as a vector.", "Plasmid có thể làm thể truyền."],
      ["target-gene", "target gene", "/ˈtɑː.ɡɪt dʒiːn/", "n", "gene đích", "Trong KHTN: Gene cần chuyển, quy định tính trạng mong muốn.", "The target gene codes for a pest-killing protein.", "Gene đích mã hoá protein diệt sâu."],
      ["recombinant-vector", "recombinant vector", "/riˈkɒm.bɪ.nənt ˈvek.tər/", "n", "thể truyền tái tổ hợp", "Trong KHTN: Thể truyền đã được ghép gene đích.", "The recombinant vector carries the target gene.", "Thể truyền tái tổ hợp mang gene đích."],
      ["gene-therapy", "gene therapy", "/dʒiːn ˈθer.ə.pi/", "n", "liệu pháp gene", "Trong KHTN: Chữa bệnh do gene sai hỏng bằng cách đưa gene lành vào tế bào.", "Gene therapy is studied for cystic fibrosis.", "Liệu pháp gene được nghiên cứu cho bệnh u xơ nang."],
      ["biopharmaceutical", "biopharmaceutical", "/ˌbaɪ.əʊ.fɑː.məˈsuː.tɪ.kəl/", "n", "thuốc sinh học", "Trong KHTN: Thuốc là protein hoặc RNA do sinh vật hay tế bào sản xuất.", "Insulin is a biopharmaceutical.", "Insulin là một thuốc sinh học."],
      ["erythropoietin", "erythropoietin", "/ɪˌrɪθ.rəʊ.pɔɪˈiː.tɪn/", "n", "erythropoietin", "Trong KHTN: Protein thúc đẩy tạo hồng cầu, dùng điều trị thiếu máu.", "Erythropoietin treats some kinds of anaemia.", "Erythropoietin điều trị một số dạng thiếu máu."],
      ["insulin", "insulin", "/ˈɪn.sjə.lɪn/", "n", "insulin", "Trong KHTN: Hormone hạ đường huyết, dùng điều trị đái tháo đường.", "Insulin lowers blood sugar.", "Insulin làm giảm đường huyết."],
      ["mrna-vaccine", "mRNA vaccine", "/ˌem.ɑːrˈen.eɪ ˈvæk.siːn/", "n", "vaccine mRNA", "Trong KHTN: Vaccine dùng mRNA để tế bào tạo protein kháng nguyên, như vaccine phòng COVID-19.", "An mRNA vaccine helped fight COVID-19.", "Vaccine mRNA góp phần phòng COVID-19."],
      ["dna-fingerprint", "DNA fingerprint", "/ˌdiː.enˈeɪ ˈfɪŋ.ɡə.prɪnt/", "n", "dấu vết DNA", "Trong KHTN: Hình ảnh các vạch DNA riêng của mỗi cá thể, dùng đối chiếu trong pháp y.", "The DNA fingerprint of the sample was compared.", "Dấu vết DNA của mẫu đã được đối chiếu."],
      ["forensic-science", "forensic science", "/fəˈren.zɪk ˈsaɪ.əns/", "n", "pháp y", "Trong KHTN: Dùng khoa học để điều tra, thu thập bằng chứng cho các vụ việc pháp luật.", "Forensic science studies evidence.", "Pháp y nghiên cứu các bằng chứng."],
      ["gel-electrophoresis", "gel electrophoresis", "/dʒel ɪˌlek.trəʊ.fəˈriː.sɪs/", "n", "điện di trên gel", "Trong KHTN: Tách các đoạn DNA theo kích thước: đoạn nhỏ chạy xa hơn.", "Gel electrophoresis separates DNA by size.", "Điện di trên gel tách DNA theo kích thước."],
      ["cystic-fibrosis", "cystic fibrosis", "/ˈsɪs.tɪk faɪˈbrəʊ.sɪs/", "n", "bệnh u xơ nang", "Trong KHTN: Bệnh di truyền do gene sai hỏng, ảnh hưởng chủ yếu đến phổi và tiêu hoá.", "Cystic fibrosis is a genetic disease.", "U xơ nang là một bệnh di truyền."],
      ["biosafety", "biosafety", "/ˌbaɪ.əʊˈseɪf.ti/", "n", "an toàn sinh học", "Trong KHTN: Các biện pháp tránh tác hại của sinh vật hoặc sản phẩm sinh học lên con người và môi trường.", "Biosafety rules protect people.", "Quy định an toàn sinh học bảo vệ con người."],
      ["bioethics", "bioethics", "/ˌbaɪ.əʊˈeθ.ɪks/", "n", "đạo đức sinh học", "Trong KHTN: Cân nhắc lợi ích, rủi ro để ứng xử đúng đắn khi nghiên cứu và dùng công nghệ sinh học.", "Bioethics weighs benefits and risks.", "Đạo đức sinh học cân nhắc lợi ích và rủi ro."],
      ["crispr-cas9", "CRISPR/Cas9", "/ˈkrɪs.pər kæs naɪn/", "n", "CRISPR/Cas9", "Trong KHTN: Công cụ chỉnh sửa gene tại vị trí xác định, được ví như chiếc kéo phân tử.", "CRISPR/Cas9 is like molecular scissors.", "CRISPR/Cas9 giống như chiếc kéo phân tử."],
      ["bt-maize", "Bt maize", "/biː.tiː meɪz/", "n", "ngô Bt", "Trong KHTN: Ngô mang gene từ vi khuẩn Bacillus thuringiensis tạo protein diệt sâu.", "Bt maize resists some pests.", "Ngô Bt kháng được một số sâu hại."],
      ["golden-rice", "golden rice", "/ˈɡəʊl.dən raɪs/", "n", "lúa vàng", "Trong KHTN: Lúa chuyển gene tổng hợp β-carotene, giúp cơ thể tạo vitamin A.", "Golden rice contains β-carotene.", "Lúa vàng chứa β-carotene."],
      ["beta-carotene", "β-carotene", "/ˌbiː.tə ˈkær.ə.tiːn/", "n", "β-carotene", "Trong KHTN: Sắc tố mà cơ thể người chuyển thành vitamin A.", "β-carotene is turned into vitamin A.", "β-carotene được chuyển thành vitamin A."],
      ["evolution", "evolution", "/ˌiː.vəˈluː.ʃən/", "n", "tiến hoá", "Trong KHTN: Sự thay đổi các đặc tính di truyền của quần thể sinh vật qua các thế hệ nối tiếp nhau theo thời gian.", "Evolution changes populations over generations.", "Tiến hoá làm quần thể thay đổi qua các thế hệ."],
      ["fossil", "fossil", "/ˈfɒs.əl/", "n", "hoá thạch", "Trong KHTN: Dấu tích của sinh vật sống từ thời xa xưa được giữ lại trong đá.", "Fossils show how horses changed.", "Hoá thạch cho thấy ngựa đã thay đổi thế nào."],
      ["adaptation", "adaptation", "/ˌæd.æpˈteɪ.ʃən/", "n", "đặc điểm thích nghi", "Trong KHTN: Đặc điểm giúp sinh vật sống sót và sinh sản tốt hơn trong môi trường của nó.", "Camouflage is an adaptation.", "Màu nguỵ trang là một đặc điểm thích nghi."],
      ["natural-selection", "natural selection", "/ˈnætʃ.ər.əl sɪˈlek.ʃən/", "n", "chọn lọc tự nhiên", "Trong KHTN: Cá thể thích nghi hơn sống sót và sinh sản nhiều hơn nên đặc điểm đó phổ biến dần trong quần thể.", "Natural selection favours useful traits.", "Chọn lọc tự nhiên ưu tiên các đặc điểm có ích."],
      ["artificial-selection", "artificial selection", "/ˌɑː.tɪˈfɪʃ.əl sɪˈlek.ʃən/", "n", "chọn lọc nhân tạo", "Trong KHTN: Con người giữ lại và nhân giống cá thể có tính trạng mong muốn.", "Artificial selection produced many vegetables.", "Chọn lọc nhân tạo tạo ra nhiều loại rau."],
      ["selective-breeding", "selective breeding", "/sɪˈlek.tɪv ˈbriː.dɪŋ/", "n", "chọn giống", "Trong KHTN: Quá trình giữ lại cá thể tốt để làm giống qua nhiều thế hệ.", "Selective breeding raised chicken weight.", "Chọn giống làm tăng khối lượng gà."],
      ["variation", "variation", "/ˌveə.riˈeɪ.ʃən/", "n", "biến dị", "Trong KHTN: Sự khác nhau giữa các cá thể trong cùng loài.", "Variation exists in every population.", "Biến dị có trong mọi quần thể."],
      ["population", "population", "/ˌpɒp.jəˈleɪ.ʃən/", "n", "quần thể", "Trong KHTN: Tập hợp các cá thể cùng loài sống trong một khu vực và giao phối với nhau.", "The population is the unit of evolution.", "Quần thể là đơn vị của tiến hoá."],
      ["allele-frequency", "allele frequency", "/ˈæl.iːl ˈfriː.kwən.si/", "n", "tần số allele", "Trong KHTN: Tỉ lệ một allele trong tổng số allele của gene đó ở quần thể.", "The allele frequency changed after one generation.", "Tần số allele đã đổi sau một thế hệ."],
      ["genotype-frequency", "genotype frequency", "/ˈdʒen.ə.taɪp ˈfriː.kwən.si/", "n", "tần số kiểu gene", "Trong KHTN: Tỉ lệ một kiểu gene trong quần thể.", "Inbreeding changes genotype frequency.", "Giao phối cận huyết làm đổi tần số kiểu gene."],
      ["lamarck", "Lamarck", "/ləˈmɑːk/", "n", "Lamarck", "Trong KHTN: Nhà tự nhiên học Pháp (1744–1829), người đầu tiên đưa ra quan điểm về tiến hoá của sinh giới.", "Lamarck proposed an early theory of evolution.", "Lamarck nêu một thuyết tiến hoá đầu tiên."],
      ["darwin", "Darwin", "/ˈdɑː.wɪn/", "n", "Darwin", "Trong KHTN: Nhà tự nhiên học Anh (1809–1882), tác giả của Nguồn gốc các loài (1859).", "Darwin stressed natural selection.", "Darwin nhấn mạnh chọn lọc tự nhiên."],
      ["origin-of-species", "On the Origin of Species", "/ɒn ðə ˈɒr.ɪ.dʒɪn əv ˈspiː.ʃiːz/", "n", "Nguồn gốc các loài", "Trong KHTN: Sách của Darwin xuất bản năm 1859.", "He published On the Origin of Species in 1859.", "Ông xuất bản Nguồn gốc các loài năm 1859."],
      ["individual-variation", "individual variation", "/ˌɪn.dɪˈvɪdʒ.u.əl ˌveə.riˈeɪ.ʃən/", "n", "biến dị cá thể", "Trong KHTN: Sai khác giữa các cá thể con cùng bố mẹ, theo Darwin phát sinh vô hướng khi sinh sản.", "Individual variation supplies raw material.", "Biến dị cá thể cung cấp nguyên liệu."],
      ["modern-synthesis", "modern synthesis", "/ˈmɒd.ən ˈsɪn.θə.sɪs/", "n", "thuyết tiến hoá tổng hợp hiện đại", "Trong KHTN: Thuyết kết hợp chọn lọc tự nhiên với di truyền học quần thể.", "The modern synthesis links genetics and selection.", "Thuyết tổng hợp nối di truyền học và chọn lọc."],
      ["microevolution", "microevolution", "/ˌmaɪ.krəʊ.ˌev.əˈluː.ʃən/", "n", "tiến hoá nhỏ", "Trong KHTN: Biến đổi tần số allele và kiểu gene của quần thể qua các thế hệ, trong phạm vi hẹp và thời gian ngắn.", "Microevolution can be tested by experiment.", "Tiến hoá nhỏ có thể nghiên cứu bằng thực nghiệm."],
      ["macroevolution", "macroevolution", "/ˌmæk.rəʊ.ˌev.əˈluː.ʃən/", "n", "tiến hoá lớn", "Trong KHTN: Quá trình hình thành các đơn vị phân loại trên loài, trong thời gian dài và không gian rộng.", "Macroevolution forms genera and families.", "Tiến hoá lớn hình thành chi và họ."],
      ["evolutionary-factor", "evolutionary factor", "/ˌiː.vəˈluː.ʃən.ər.i ˈfæk.tər/", "n", "nhân tố tiến hoá", "Trong KHTN: Nhân tố làm thay đổi tần số allele hoặc kiểu gene của quần thể.", "Selection is an evolutionary factor.", "Chọn lọc là một nhân tố tiến hoá."],
      ["gene-flow", "gene flow (migration)", "/dʒiːn fləʊ/", "n", "di–nhập gene", "Trong KHTN: Cá thể di cư giữa các quần thể làm đổi tần số allele.", "Gene flow mixes populations.", "Di–nhập gene trộn các quần thể."],
      ["genetic-drift", "genetic drift", "/dʒəˈnet.ɪk drɪft/", "n", "biến động di truyền (phiêu bạt di truyền)", "Trong KHTN: Tần số allele đổi đột ngột do yếu tố ngẫu nhiên như thiên tai, rõ nhất ở quần thể nhỏ.", "Genetic drift is strong in small populations.", "Phiêu bạt di truyền mạnh ở quần thể nhỏ."],
      ["non-random-mating", "non-random mating", "/ˌnɒn ˈræn.dəm ˈmeɪ.tɪŋ/", "n", "giao phối không ngẫu nhiên", "Trong KHTN: Tự thụ phấn, giao phối cận huyết hoặc có chọn lọc: đổi tần số kiểu gene, không đổi tần số allele.", "Non-random mating changes genotype frequency.", "Giao phối không ngẫu nhiên đổi tần số kiểu gene."],
      ["inbreeding", "inbreeding", "/ˈɪn.briː.dɪŋ/", "n", "giao phối cận huyết", "Trong KHTN: Giao phối giữa các cá thể có quan hệ họ hàng gần.", "Inbreeding raises homozygotes.", "Giao phối cận huyết làm tăng thể đồng hợp."],
      ["speciation", "speciation", "/ˌspiː.ʃiˈeɪ.ʃən/", "n", "hình thành loài", "Trong KHTN: Quá trình một loài tách thành các loài mới.", "Speciation creates new branches.", "Hình thành loài tạo nhánh mới."],
      ["phylogenetic-tree", "phylogenetic tree", "/ˌfaɪ.ləʊ.dʒəˈnet.ɪk triː/", "n", "cây phát sinh chủng loại", "Trong KHTN: Sơ đồ phân nhánh thể hiện quan hệ tiến hoá giữa các nhóm sinh vật.", "The phylogenetic tree starts from an ancestor.", "Cây phát sinh chủng loại bắt đầu từ tổ tiên."],
      ["taxon", "taxon (taxa)", "/ˈtæk.sɒn/", "n", "đơn vị phân loại", "Trong KHTN: Nhóm sinh vật được xếp ở một bậc phân loại như chi, họ, bộ, lớp.", "A family is a taxon above genus.", "Họ là đơn vị phân loại trên chi."],
      ["chemical-evolution", "chemical evolution", "/ˈkem.ɪ.kəl ˌiː.vəˈluː.ʃən/", "n", "tiến hoá hoá học", "Trong KHTN: Giai đoạn hình thành các hợp chất hữu cơ từ chất vô cơ trong điều kiện Trái Đất nguyên thuỷ.", "Chemical evolution came before cells.", "Tiến hoá hoá học có trước tế bào."],
      ["prebiotic-evolution", "prebiotic evolution", "/ˌpriː.baɪˈɒt.ɪk ˌiː.vəˈluː.ʃən/", "n", "tiến hoá tiền sinh học", "Trong KHTN: Giai đoạn hình thành màng, tế bào sơ khai và phân tử tự sao chép.", "Prebiotic evolution led to protocells.", "Tiến hoá tiền sinh học dẫn đến tế bào sơ khai."],
      ["biological-evolution-stage", "biological evolution", "/ˌbaɪ.əˈlɒdʒ.ɪ.kəl ˌiː.vəˈluː.ʃən/", "n", "tiến hoá sinh học", "Trong KHTN: Giai đoạn phát triển của sinh giới từ sinh vật đầu tiên đến nay.", "Biological evolution produced all living things.", "Tiến hoá sinh học tạo ra mọi sinh vật."],
      ["protocell", "protocell", "/ˈprəʊ.təʊ.sel/", "n", "tế bào sơ khai", "Trong KHTN: Giọt nhỏ có màng, có thể trao đổi chất và sinh sản đơn giản, chưa phải tế bào hoàn chỉnh.", "A protocell is a droplet with a membrane.", "Tế bào sơ khai là giọt có màng."],
      ["phospholipid-bilayer", "phospholipid bilayer", "/ˌfɒs.fəʊˈlɪp.ɪd ˈbaɪ.leɪ.ər/", "n", "màng phospholipid kép", "Trong KHTN: Hai lớp phospholipid, đuôi kị nước quay vào trong, tạo ra màng bao tế bào.", "The phospholipid bilayer encloses the cell.", "Màng phospholipid kép bao quanh tế bào."],
      ["ribozyme", "ribozyme", "/ˈraɪ.bəʊ.zaɪm/", "n", "ribozyme (RNA xúc tác)", "Trong KHTN: RNA có khả năng xúc tác phản ứng.", "A ribozyme is a catalytic RNA.", "Ribozyme là RNA có tính xúc tác."],
      ["self-replicating-molecule", "self-replicating molecule", "/ˌself ˈrep.lɪ.keɪ.tɪŋ ˈmɒl.ɪ.kjuːl/", "n", "phân tử tự sao chép", "Trong KHTN: Phân tử có thể tạo bản sao chính nó, dùng làm vật liệu di truyền.", "RNA may have been a self-replicating molecule.", "RNA có thể từng là phân tử tự sao chép."],
      ["prokaryote", "prokaryote", "/prəʊˈkær.i.əʊt/", "n", "sinh vật nhân sơ", "Trong KHTN: Sinh vật chưa có nhân hoàn chỉnh, như vi khuẩn.", "A bacterium is a prokaryote.", "Vi khuẩn là sinh vật nhân sơ."],
      ["eukaryote", "eukaryote", "/juːˈkær.i.əʊt/", "n", "sinh vật nhân thực", "Trong KHTN: Sinh vật có tế bào với nhân hoàn chỉnh.", "Plants and animals are eukaryotes.", "Thực vật và động vật là sinh vật nhân thực."],
      ["symbiosis", "symbiosis", "/ˌsɪm.baɪˈəʊ.sɪs/", "n", "cộng sinh", "Trong KHTN: Quan hệ sống chung hai bên cùng có lợi.", "Symbiosis helped form eukaryotic cells.", "Cộng sinh góp phần hình thành tế bào nhân thực."],
      ["unicellular", "unicellular", "/ˌjuː.nɪˈsel.jə.lər/", "adj", "đơn bào", "Trong KHTN: Cơ thể chỉ có một tế bào.", "A bacterium is unicellular.", "Vi khuẩn là đơn bào."],
      ["multicellular", "multicellular", "/ˌmʌl.tiˈsel.jə.lər/", "adj", "đa bào", "Trong KHTN: Cơ thể có nhiều tế bào.", "Animals are multicellular.", "Động vật là đa bào."],
      ["kingdom", "kingdom", "/ˈkɪŋ.dəm/", "n", "giới", "Trong KHTN: Bậc phân loại lớn nhất trong sách: Khởi sinh, Nguyên sinh, Thực vật, Nấm, Động vật.", "Fungi form their own kingdom.", "Nấm tạo thành một giới riêng."],
      ["last-common-ancestor", "last common ancestor", "/lɑːst ˈkɒm.ən ˈæn.ses.tər/", "n", "tổ tiên chung", "Trong KHTN: Dạng sống mà các nhóm sinh vật hiện nay cùng bắt nguồn.", "All life has a common ancestor.", "Mọi sinh vật có chung một tổ tiên."],
      ["hominin", "hominin", "/ˈhɒm.ɪ.nɪn/", "n", "nhóm người và họ hàng gần", "Trong KHTN: Nhóm gồm người hiện đại và các dạng người đã tuyệt chủng.", "Hominins walked on two legs.", "Nhóm này đi bằng hai chân."],
      ["australopithecus", "Australopithecus", "/ˌɒs.trə.ləʊˈpɪθ.ɪ.kəs/", "n", "người vượn phương nam", "Trong KHTN: Người tối cổ, đi bằng hai chân, biết dùng cành cây, hòn đá làm công cụ.", "Australopithecus walked upright.", "Australopithecus đi thẳng."],
      ["homo-habilis", "Homo habilis", "/ˌhəʊ.məʊ ˈhæb.ɪ.lɪs/", "n", "người khéo léo", "Trong KHTN: Người cổ đại, biết chế tạo và dùng công cụ bằng đá.", "Homo habilis made stone tools.", "Homo habilis chế tạo công cụ đá."],
      ["homo-erectus", "Homo erectus", "/ˌhəʊ.məʊ ɪˈrek.təs/", "n", "người đứng thẳng", "Trong KHTN: Người cổ đại đi thẳng, nhanh nhẹn, sống theo tổ chức xã hội.", "Homo erectus lived in groups.", "Homo erectus sống thành nhóm."],
      ["neanderthal", "Neanderthal", "/niˈæn.də.θɔːl/", "n", "người Neanderthal", "Trong KHTN: Người cận đại, dùng lửa thành thạo, bị tuyệt chủng khoảng 40 000 năm trước.", "Neanderthals used fire.", "Người Neanderthal dùng lửa."],
      ["homo-sapiens", "Homo sapiens", "/ˌhəʊ.məʊ ˈseɪ.pi.enz/", "n", "người tinh khôn", "Trong KHTN: Người hiện đại, xuất hiện ở châu Phi khoảng 100 000–150 000 năm trước.", "Homo sapiens spread across continents.", "Người tinh khôn lan khắp các châu lục."],
      ["pan-troglodytes", "Pan troglodytes", "/ˌpæn ˈtrɒɡ.lə.daɪts/", "n", "tinh tinh", "Trong KHTN: Loài trong chi Tinh tinh, họ Người, bộ Linh trưởng.", "Pan troglodytes is the chimpanzee.", "Pan troglodytes là tinh tinh."],
      ["geological-epoch", "geological epoch", "/ˌdʒiː.əˈlɒdʒ.ɪ.kəl ˈiː.pɒk/", "n", "kỉ (thời kì địa chất)", "Trong KHTN: Đơn vị thời gian địa chất như Eocen, Oligocen, Miocen, Pliocen, Pleistocen.", "The Miocene is a geological epoch.", "Miocen là một kỉ địa chất."],
      ["miller-urey", "Miller–Urey experiment", "/ˈmɪl.ər ˈjʊə.ri ɪkˈsper.ɪ.mənt/", "n", "thí nghiệm Miller–Urey", "Trong KHTN: Thí nghiệm năm 1953 cho thấy có thể tạo hợp chất hữu cơ từ khí vô cơ nhờ phóng điện.", "The Miller–Urey experiment produced amino acids.", "Thí nghiệm Miller–Urey tạo ra amino acid."],
      ["primitive-atmosphere", "primitive atmosphere", "/ˈprɪm.ɪ.tɪv ˈæt.mə.sfɪə/", "n", "khí quyển nguyên thuỷ", "Trong KHTN: Khí quyển của Trái Đất thời đầu với các khí như CH₄, NH₃, H₂, hơi nước.", "The primitive atmosphere had no oxygen.", "Khí quyển nguyên thuỷ chưa có oxygen."]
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
    const TOPIC13 = { label: 'Chương', labelEn: 'Chapter', number: 'XIII', vi: 'Di truyền học với con người và đời sống', en: 'Human genetics and everyday life' };
  const TOPIC14 = { label: 'Chương', labelEn: 'Chapter', number: 'XIV', vi: 'Tiến hoá', en: 'Evolution' };
  /* câu hỏi có đáp án tính bằng engine: các phương án nhận vào là chuỗi, đáp án đúng đặt đầu rồi xáo bằng PRNG */
  const mc = (id, vi, en, right, wrongs, whyVi, whyEn, seed) => { const set = [right].concat(wrongs.filter((x) => x !== right).slice(0, 3)), order = shuffle(set.map((_, i) => i), seed || 5); return Qz(id, vi, en, order.map((i) => [String(set[i]), String(set[i])]), order.indexOf(0), whyVi, whyEn); };
  const mt = (id, vi, en, rightVi, rightEn, wrongs, whyVi, whyEn, seed) => { const set = [[rightVi, rightEn]].concat(wrongs).slice(0, 4), order = shuffle(set.map((_, i) => i), seed || 5); return Qz(id, vi, en, order.map((i) => set[i]), order.indexOf(0), whyVi, whyEn); };
  D.lessons['khtn9-bai48'] = {
    gradeId: 9, number: '48', book: 'Khoa học tự nhiên 9', title: { vi: 'Ứng dụng công nghệ di truyền vào đời sống', en: 'Applications of genetic technology in life' }, topic: TOPIC13,
    spreadLabels: ['Mục tiêu, nông nghiệp', 'Vật nuôi chuyển gene, y tế', 'Pháp y, môi trường', 'Đạo đức sinh học'],
    pages: [
      { number: 207, blocks: [
        { t: 'banner' },
        GOALS([['Nêu được một số ứng dụng công nghệ di truyền trong nông nghiệp, y tế, pháp y, làm sạch môi trường và an toàn sinh học.', 'State some applications of genetic technology in agriculture, medicine, forensics, environmental clean-up and biosafety.'], ['Tìm hiểu một số sản phẩm ứng dụng công nghệ di truyền ở địa phương.', 'Find out about products of genetic technology in your locality.'], ['Nêu được một số vấn đề đạo đức sinh học trong nghiên cứu và ứng dụng công nghệ di truyền.', 'State some bioethical issues in researching and applying genetic technology.']]),
        P('Công nghệ di truyền dùng tế bào sống và các quá trình sinh học để tạo ra sản phẩm. Em hãy kể tên một số sản phẩm như vậy, ví dụ giống cây trồng mang gene quy định protein diệt sâu.', 'Genetic technology uses living cells and biological processes to make products. Name some, for example crop varieties carrying a gene for a pest-killing protein.'),
        TIP([['Các sơ đồ trong bài là mô hình khái niệm để hiểu nguyên lí. Bài không có hướng dẫn thực hành, không có dữ liệu DNA thật của người thật.', 'The diagrams are concept models to understand the principle. There are no lab instructions and no real human DNA data.']]),
        H2('I', 'Ứng dụng công nghệ di truyền trong nông nghiệp', 'Genetic technology in agriculture'),
        H3('1. Tạo giống cây trồng biến đổi gene', '1. Making genetically modified crops'),
        P('Người ta dùng {plasmid|g17-plasmid} làm {vector|g17-vector}, ghép {target gene|g17-target-gene} (gene cần chuyển, quy định tính trạng mong muốn) vào plasmid để có {recombinant vector|g17-recombinant-vector}. Thể truyền này giúp cài gene đích vào hệ gene của tế bào cây (qua mô sẹo); tế bào được nuôi để sinh trưởng thành cây biến đổi gene.', 'A {plasmid|g17-plasmid} is used as the {vector|g17-vector}; the {target gene|g17-target-gene} (the gene to transfer, which controls the desired trait) is joined to it to make a {recombinant vector|g17-recombinant-vector}. The vector helps insert the target gene into the plant cell’s genome (via callus), and the cells grow into a genetically modified plant.'),
        ACT('', 'Quan sát Hình 48.1', 'Study Figure 48.1', 'Mô tả quá trình tạo cây biến đổi gene theo các bước trong hình.', 'Describe how a genetically modified plant is made, step by step.'),
        FIGB('ch48a', '48.1', 'Công nghệ tạo cây biến đổi gene (sơ đồ tự vẽ lại)', 'Making a genetically modified plant (own redrawn diagram)'),
        P('Ví dụ: ngô Bt kháng sâu (gene tạo protein diệt sâu có nguồn gốc từ vi khuẩn Bacillus thuringiensis), “lúa vàng” chuyển gene tổng hợp β-carotene giúp cơ thể người tạo vitamin A, đu đủ mang gene kháng virus gây bệnh…', 'Examples: Bt maize resists pests (the pest-killing protein gene comes from the bacterium Bacillus thuringiensis), golden rice carries a gene for β-carotene so the body can make vitamin A, and papaya carries a gene for resistance to a disease virus.'),
        { t: 'mohinh', sgk: 'khtn9-bai48', trang: 207, href: 'mo-phong/bai-48/', vi: 'Mô hình 3D: Cây trồng biến đổi gene', en: '3D model: Genetically Modified Crops', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        SIM('w48-trans')
      ] },
      { number: 208, blocks: [
        H3('2. Tạo vật nuôi chuyển gene', '2. Making transgenic livestock'),
        ACT('', 'Quan sát Hình 48.2', 'Study Figure 48.2', 'Mô tả quá trình tạo động vật chuyển gene.', 'Describe how a transgenic animal is made.'),
        FIGB('ch48b', '48.2', 'Công nghệ tạo động vật chuyển gene (sơ đồ tự vẽ lại)', 'Making a transgenic animal (own redrawn diagram)'),
        P('Gene đích được ghép vào plasmid; thể truyền tái tổ hợp được cài gene đích vào trứng đã thụ tinh để tạo phôi chuyển gene; động vật sinh ra là động vật chuyển gene. Ví dụ bò hoặc dê chuyển gene lớn nhanh, hoặc cho sữa có protein dùng làm thuốc sinh học.', 'The target gene is joined to a plasmid; the recombinant vector delivers the gene into a fertilised egg to make a transgenic embryo; the animal born is transgenic. Examples are cattle or goats that grow fast or give milk containing a protein used as a biopharmaceutical.'),
        ASK([['Nêu thêm một số ứng dụng công nghệ di truyền trong nông nghiệp.', 'Give more applications of genetic technology in agriculture.']]),
        SIM('w48-animal'),
        H2('II', 'Ứng dụng công nghệ di truyền trong y tế và pháp y', 'Genetic technology in medicine and forensics'),
        P('Trong y tế, người ta tạo các dòng tế bào (vi khuẩn, nấm, động vật, thực vật) hoặc cơ thể mang gene đích để sản xuất protein hay RNA làm {biopharmaceuticals|g17-biopharmaceutical}. Ví dụ: {erythropoietin|g17-erythropoietin} điều trị thiếu máu, {insulin|g17-insulin} điều trị đái tháo đường, {mRNA vaccines|g17-mrna-vaccine} phòng COVID-19.', 'In medicine, cell lines (bacteria, fungi, animal, plant) or organisms carrying a target gene are used to make proteins or RNA as {biopharmaceuticals|g17-biopharmaceutical}. Examples: {erythropoietin|g17-erythropoietin} for anaemia, {insulin|g17-insulin} for diabetes, {mRNA vaccines|g17-mrna-vaccine} against COVID-19.'),
        P('Ngoài ra, {gene therapy|g17-gene-therapy} chữa bệnh do gene sai hỏng bằng cách dùng virus làm vector chuyển gene lành vào tế bào thay thế gene bệnh (Hình 48.3).', 'In addition, {gene therapy|g17-gene-therapy} treats diseases caused by faulty genes by using a virus as the vector to carry a healthy gene into cells in place of the faulty one (Figure 48.3).')
      ] },
      { number: 209, blocks: [
        FIGB('ch48c', '48.3', 'Liệu pháp gene cho người bị bệnh u xơ nang (sơ đồ khái niệm tự vẽ)', 'Gene therapy for a person with cystic fibrosis (own concept diagram)'),
        SIM('w48-med'),
        P('Trong pháp y, đối chiếu dấu vết DNA thu ở hiện trường với DNA của các nghi phạm là cơ sở xác định thủ phạm. Nguyên tắc tương tự dùng để xác định huyết thống, danh tính hài cốt liệt sĩ, tử thi trong các vụ án hoặc thảm hoạ khi các dữ liệu khác không đủ định danh.', 'In forensic work, matching {DNA fingerprints|g17-dna-fingerprint} from the scene with DNA from suspects identifies the culprit. The same principle is used to determine kinship, identify remains of war martyrs and victims of crimes or disasters when other data are not enough.'),
        ACT('', 'Quan sát Hình 48.4', 'Study Figure 48.4', 'Cho biết nghi phạm số mấy có thể là thủ phạm. Giải thích. (Dữ liệu trong ứng dụng là giả lập, hư cấu.)', 'Say which suspect may be the culprit and explain. (Data in the app are simulated and fictional.)'),
        FIGB('ch48d', '48.4', 'So sánh dấu vết DNA (vẽ lại với dữ liệu hư cấu)', 'Comparing DNA fingerprints (redrawn with fictional data)'),
        SIM('w48-forensic'),
        H2('III', 'Làm sạch môi trường và an toàn sinh học', 'Environmental clean-up and biosafety'),
        P('Để làm sạch môi trường bị ô nhiễm do rò rỉ xăng dầu hay chất thải công nghiệp, người ta có thể tạo các chủng vi khuẩn tổng hợp enzyme phân giải chất gây ô nhiễm. Dấu vết DNA cũng giúp xác định và loại bỏ tác nhân gây mất an toàn sinh học, như vi khuẩn gây ngộ độc thực phẩm hay vũ khí sinh học mang vi khuẩn gây bệnh.', 'To clean up pollution from leaked petrol or industrial waste, bacterial strains that make enzymes breaking down the pollutant can be created. DNA fingerprints also help identify and remove agents that cause biosafety problems, such as food-poisoning bacteria or biological weapons.'),
        ASK([['Nêu thêm một số ứng dụng công nghệ di truyền trong làm sạch môi trường.', 'Give more applications of genetic technology in environmental clean-up.']]),
        SIM('w48-clean')
      ] },
      { number: 210, blocks: [
        ACT('', 'Tìm hiểu địa phương', 'Look into your locality', 'Tìm thông tin về một số sản phẩm ứng dụng công nghệ di truyền ở Việt Nam và ở địa phương em đang sống.', 'Find information about products of genetic technology in Vietnam and in your locality.'),
        SIM('w48-local'),
        H2('IV', 'Đạo đức sinh học trong nghiên cứu và ứng dụng công nghệ di truyền', 'Bioethics in genetic technology'),
        P('Như mọi công nghệ mới, công nghệ di truyền mang lại nhiều lợi ích tiềm năng nhưng cũng tiềm ẩn rủi ro gây hại cho con người và môi trường. {Bioethics|g17-bioethics} giúp đánh giá lợi ích, rủi ro để mỗi người kiểm soát hành vi, ứng dụng công nghệ một cách chính đáng, tuân thủ quy định và đạo đức xã hội.', 'Like any new technology, genetic technology has many potential benefits and hidden risks to people and nature. {Bioethics|g17-bioethics} helps weigh benefits and risks so that everyone controls their behaviour and applies the technology properly, following rules and social ethics.'),
        TBL([['Lợi ích / Benefit', 'Rủi ro / Risk'], ['Chưa có bằng chứng cho thấy cây, vật nuôi chuyển gene gây hại / No evidence yet of harm from transgenic crops or animals', 'Ảnh hưởng của một số sản phẩm chưa được biết rõ / Effects of some products are not well known'], ['Giống cây trồng năng suất, chất lượng tốt / Productive, high-quality crops', 'Có thể làm giảm đa dạng sinh học (nguồn gene tự nhiên) / May reduce biodiversity (natural gene pool)'], ['Vi khuẩn, virus dùng làm vector thường không tồn tại tự nhiên / Bacteria and viruses used as vectors are usually not found in nature', 'Cơ thể mang gene mới có thể thoát ra ngoài, khó kiểm soát / Organisms with new genes may escape and be hard to control'], ['Các biện pháp an toàn sinh học / Biosafety measures', 'Nhiều nước chưa có quy định ghi nhãn sản phẩm biến đổi gene / Many countries lack labelling rules for modified products']]),
        TIP([['Bảng 48.1 ở đây chỉ nêu ý chính theo cách nhóm diễn đạt lại, các ý và cặp ghép lợi ích – rủi ro cần đối chiếu với sách in.', 'Table 48.1 here only gives the main ideas in our own words; the ideas and benefit–risk pairs should be checked against the printed book.']]),
        ASK([['1. Cần có những hành vi nào để hạn chế rủi ro khi dùng công nghệ di truyền?', '1. What behaviour is needed to limit risk when using genetic technology?'], ['2. Nêu các biện pháp giảm rủi ro.', '2. State measures that reduce risk.']]),
        SIM('w48-risk'),
        KEY('Em đã học', 'You have learned', [['Công nghệ di truyền được ứng dụng trong nông nghiệp (cây trồng và vật nuôi biến đổi gene), y tế (thuốc sinh học, liệu pháp gene), pháp y, làm sạch môi trường và an toàn sinh học.', 'Genetic technology is applied in agriculture (modified crops and animals), medicine (biopharmaceuticals, gene therapy), forensics, environmental clean-up and biosafety.'], ['Mỗi ứng dụng có lợi ích và rủi ro, cần được đánh giá theo đạo đức sinh học.', 'Each application has benefits and risks that must be weighed by bioethics.']]),
        KEY('Em có thể', 'You can', [['Nêu và đánh giá một số sản phẩm ứng dụng công nghệ di truyền ở địa phương.', 'Name and evaluate local products of genetic technology.']]),
        H3('Em có biết: chiếc kéo phân tử chỉnh sửa gene', 'Did you know: molecular scissors for editing genes'),
        P('Công nghệ CRISPR/Cas9 cho phép chỉnh sửa gene tại một vị trí xác định. Bài này chỉ nêu khái niệm; việc chỉnh sửa gene ở người đòi hỏi những quy định nghiêm ngặt về y đức.', 'CRISPR/Cas9 technology can edit a gene at a chosen site. This lesson only names the idea; editing human genes needs strict ethical rules.'),
        SUM([['Gene đích + plasmid → thể truyền tái tổ hợp → tế bào nhận → sinh vật biến đổi gene.', 'Target gene + plasmid → recombinant vector → recipient cell → modified organism.'], ['Pháp y so khớp dấu vết DNA; mọi ứng dụng cần cân nhắc lợi ích – rủi ro.', 'Forensics matches DNA fingerprints; every use needs a benefit–risk balance.']]),
        VOC(['genetic-technology', 'gmo', 'transgenic', 'plasmid', 'vector', 'target-gene', 'recombinant-vector', 'gene-therapy', 'biopharmaceutical', 'erythropoietin', 'insulin', 'mrna-vaccine', 'dna-fingerprint', 'forensic-science', 'gel-electrophoresis', 'cystic-fibrosis', 'biosafety', 'bioethics', 'crispr-cas9', 'bt-maize', 'golden-rice', 'beta-carotene']),
        QUIZ([
          mt('b48q1', 'Thể truyền thường được dùng để chuyển gene là:', 'The vector commonly used to carry a gene is:', 'Plasmid', 'A plasmid', [['Ribosome', 'A ribosome'], ['Màng sinh chất', 'The plasma membrane'], ['Lục lạp', 'A chloroplast']], 'Plasmid là DNA vòng nhỏ dùng làm thể truyền.', 'A plasmid is a small ring of DNA used as a vector.', 2),
          mt('b48q2', 'Gene cần chuyển, quy định tính trạng mong muốn, gọi là:', 'The gene to be transferred, controlling the desired trait, is called the:', 'Gene đích', 'Target gene', [['Gene lặn', 'Recessive gene'], ['Gene mồi', 'Primer gene'], ['Gene đột biến vô nghĩa', 'Nonsense gene']], 'Theo định nghĩa trong bài.', 'By the definition in the lesson.', 3),
          mc('b48q3', 'Hình 48.1 gồm mấy bước chính được dựng trong ứng dụng?', 'How many main steps of Figure 48.1 are built in the app?', String(E.STEPS_TRANSGENIC.length), ['3', '4', '7'], 'Plasmid, gene đích, thể truyền tái tổ hợp, đưa vào tế bào, cây sinh trưởng.', 'Plasmid, target gene, recombinant vector, delivery, growth.', 4),
          mt('b48q4', 'Ngô Bt kháng sâu nhờ gene có nguồn gốc từ:', 'Bt maize resists pests thanks to a gene from:', 'Vi khuẩn Bacillus thuringiensis', 'The bacterium Bacillus thuringiensis', [['Virus cúm', 'The flu virus'], ['Nấm men', 'Yeast'], ['Cá', 'Fish']], 'Gene mã hoá protein diệt sâu.', 'The gene codes for a pest-killing protein.', 5),
          mt('b48q5', '“Lúa vàng” giúp cơ thể người tạo vitamin A vì chứa:', 'Golden rice helps the body make vitamin A because it contains:', 'Gene tổng hợp β-carotene', 'A gene for making β-carotene', [['Gene kháng sâu', 'A pest-resistance gene'], ['Gene tạo insulin', 'An insulin gene'], ['Gene chịu hạn', 'A drought-tolerance gene']], 'β-carotene được chuyển thành vitamin A.', 'β-carotene is changed to vitamin A.', 6),
          mt('b48q6', 'Sản phẩm nào dùng để điều trị bệnh đái tháo đường?', 'Which product treats diabetes?', 'Insulin', 'Insulin', [['Erythropoietin', 'Erythropoietin'], ['Vaccine mRNA', 'An mRNA vaccine'], ['β-carotene', 'β-carotene']], 'Erythropoietin điều trị thiếu máu.', 'Erythropoietin treats anaemia.', 7),
          mt('b48q7', 'Liệu pháp gene ở Hình 48.3 dùng gì làm vector?', 'What acts as the vector in the gene therapy of Figure 48.3?', 'Virus', 'A virus', [['Plasmid', 'A plasmid'], ['Tia lửa điện', 'An electric spark'], ['Nước muối', 'Salt water']], 'Virus mang gene lành vào tế bào.', 'A virus carries a healthy gene into cells.', 8),
          mt('b48q8', 'Trong điện di, đoạn DNA nhỏ hơn thường chạy:', 'In electrophoresis a smaller DNA fragment usually runs:', 'Xa giếng hơn', 'Farther from the well', [['Gần giếng hơn', 'Closer to the well'], ['Không chạy', 'Not at all'], ['Chạy lên trên', 'Upwards']], 'Đoạn nhỏ di chuyển nhanh hơn trong gel.', 'Small fragments move faster through the gel.', 9),
          mc('b48q9', 'Nghi phạm có dấu vết trùng hoàn toàn 5/5 vạch với hiện trường là nghi phạm số (dữ liệu hư cấu):', 'Which suspect matches the scene on 5 of 5 bands (fictional data)?', '2', ['1', '3', 'Không ai'], 'Nghi phạm 2 trùng cả 5 vạch.', 'Suspect 2 matches all 5 bands.', 10),
          mt('b48q10', 'Vi khuẩn tổng hợp enzyme phân giải được dùng để:', 'Bacteria making breakdown enzymes are used to:', 'Làm sạch môi trường ô nhiễm', 'Clean polluted environments', [['Tăng ô nhiễm', 'Increase pollution'], ['Sản xuất vũ khí sinh học', 'Make biological weapons'], ['Thay DNA người', 'Replace human DNA']], 'Enzyme phân giải chất gây ô nhiễm.', 'The enzymes break down pollutants.', 11),
          mt('b48q11', 'Đạo đức sinh học giúp:', 'Bioethics helps us to:', 'Cân nhắc lợi ích, rủi ro và kiểm soát hành vi', 'Weigh benefits and risks and control behaviour', [['Cấm mọi nghiên cứu', 'Ban all research'], ['Bỏ qua rủi ro', 'Ignore risk'], ['Chỉ tìm lợi nhuận', 'Seek only profit']], 'Theo nội dung mục IV.', 'As in section IV.', 12),
          mt('b48q12', 'Biện pháp nào làm giảm rủi ro của sinh vật biến đổi gene?', 'Which measure lowers the risk of modified organisms?', 'Đánh giá an toàn và kiểm soát phát tán', 'Safety assessment and control of spread', [['Phát tán tự do', 'Free release'], ['Giấu thông tin', 'Hiding information'], ['Không thử nghiệm', 'No testing']], 'An toàn sinh học là biện pháp quản lí rủi ro.', 'Biosafety manages risk.', 13)
        ])
      ] }
    ]
  };
  D.lessons['khtn9-bai49'] = {
    gradeId: 9, number: '49', book: 'Khoa học tự nhiên 9', title: { vi: 'Khái niệm tiến hoá và các hình thức chọn lọc', en: 'The concept of evolution and forms of selection' }, topic: TOPIC14,
    spreadLabels: ['Khái niệm tiến hoá', 'Chọn lọc nhân tạo', 'Chọn lọc tự nhiên'],
    pages: [
      { number: 211, blocks: [
        { t: 'banner' },
        GOALS([['Phát biểu được khái niệm tiến hoá.', 'State the concept of evolution.'], ['Phát biểu được khái niệm chọn lọc nhân tạo; trình bày bằng chứng chọn lọc do con người tiến hành tạo ra sự đa dạng và thích nghi của vật nuôi, cây trồng từ vài dạng hoang dại ban đầu.', 'State what artificial selection is and give evidence that it produced varied, adapted livestock and crops from a few wild forms.'], ['Phát biểu được khái niệm chọn lọc tự nhiên; dựa vào hình hoặc sơ đồ mô tả quá trình chọn lọc tự nhiên.', 'State what natural selection is and describe it from pictures or diagrams.'], ['Phân tích ví dụ tiến hoá thích nghi, chứng minh vai trò của chọn lọc tự nhiên với đặc điểm thích nghi và sự đa dạng của sinh vật.', 'Analyse examples of adaptive evolution to show the role of natural selection.']]),
        P('Thế giới sinh vật rất đa dạng nhưng các loài cũng có nhiều đặc điểm chung. Bằng cách nào đã tạo ra sinh giới đa dạng như vậy? Sinh vật hiện nay có phải là những loài khoẻ nhất hay thông minh nhất không?', 'Living things are very varied yet share many features. How was such diversity produced? Are today’s organisms the strongest or the smartest species?'),
        TIP([['Tiến hoá không có “cao” hay “thấp”, “tiến bộ” hay “lạc hậu”: sinh vật tồn tại là nhờ phù hợp với môi trường của chúng. Chọn lọc tự nhiên không dùng để biện minh cho sự phân biệt giữa người với người.', 'Evolution has no “higher” or “lower”: organisms persist because they suit their environment. Natural selection must never be used to justify discrimination between people.']]),
        H2('I', 'Khái niệm tiến hoá', 'The concept of evolution'),
        P('Các đặc tính di truyền của loài do gene quy định và được duy trì từ bố mẹ sang con qua sinh sản, nhưng cũng có những thay đổi. {Biological evolution|g17-evolution} là sự thay đổi các đặc tính di truyền của {populations|g17-population} sinh vật qua các thế hệ nối tiếp nhau theo thời gian.', 'The inherited features of a species are set by genes and passed from parents to offspring, yet they also change. {Biological evolution|g17-evolution} is the change in the inherited features of {populations|g17-population} of organisms over successive generations in time.'),
        ACT('', 'Quan sát Hình 49.1', 'Study Figure 49.1', 'Nhận xét sự thay đổi kích thước và hình thái xương chi của ngựa qua thời gian. Sự thay đổi ấy phù hợp thế nào với nơi sống và cách di chuyển?', 'Describe how the size and limb-bone shape of horses changed over time, and how this fits habitat and way of moving.'),
        FIGB('ch49a', '49.1', 'Sự tiến hoá xương chi của ngựa qua thời gian (vẽ lại giản lược; mốc thời gian cần kiểm tra theo sách)', 'Horse limb evolution through time (simplified redraw; dates to be checked)'),
        SIM('w49-horse')
      ] },
      { number: 212, blocks: [
        H2('II', 'Chọn lọc nhân tạo', 'Artificial selection'),
        P('Con người vận dụng nguyên lí tiến hoá để tạo giống vật nuôi, cây trồng có tính trạng mong muốn: từ vài dạng ban đầu, giữ lại và nhân giống các cá thể có đặc tính tốt, loại bỏ cá thể không có đặc tính đó. Quá trình này là {artificial selection|g17-artificial-selection}.', 'People apply evolution’s principle to breed livestock and crops with wanted traits: from a few starting forms they keep and breed individuals with good traits and discard the rest. This process is {artificial selection|g17-artificial-selection}.'),
        FIGB('ch49b', '49.2', 'Từ cây mù tạc hoang dại tạo nhiều loại rau (vẽ lại)', 'Many vegetables from wild mustard (redrawn)'),
        SIM('w49-mustard'),
        P('Hình 49.3: khối lượng gà lấy thịt tăng từ 905 g (1957) lên 1 808 g (1978) và 4 200 g (2005) nhờ chọn giống.', 'Figure 49.3: the weight of meat chickens rose from 905 g (1957) to 1 808 g (1978) and 4 200 g (2005) through selective breeding.'),
        FIGB('ch49c', '49.3', 'Khối lượng gà qua các năm (số liệu sách, tỉ số do máy tính tính)', 'Chicken weight over the years (book data, ratios computed)', false),
        { t: 'mohinh', sgk: 'khtn9-bai49', trang: 212, href: 'mo-phong/bai-49/?canh=ga#bai-49', vi: 'Mô hình 3D: Gà siêu thịt', en: '3D model: Meat Chickens', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        ASK([['1. Cây nào là nguồn gốc của các loại rau cải trong Hình 49.2?', '1. Which plant is the source of the vegetables in Figure 49.2?'], ['2. Mục đích chọn lọc của con người là gì?', '2. What is the aim of human selection?'], ['3. Kể tên ba loại cây trồng khác được tạo ra bằng chọn lọc nhân tạo.', '3. Name three other crops made by artificial selection.']]),
        SIM('w49-breed')
      ] },
      { number: 213, blocks: [
        H2('III', 'Chọn lọc tự nhiên', 'Natural selection'),
        P('Những cá thể thích nghi hơn với môi trường có khả năng sống sót và sinh sản cao hơn, để lại nhiều con cho thế hệ sau, nên số cá thể mang đặc điểm thích nghi (biến dị di truyền) tăng dần trong quần thể. Đây là {natural selection|g17-natural-selection}, dẫn đến tiến hoá thích nghi.', 'Individuals better suited to their environment survive and reproduce more, leave more offspring, so individuals with the adaptive (heritable) trait become more common. This is {natural selection|g17-natural-selection}, leading to adaptive evolution.'),
        ACT('', 'Quan sát Hình 49.4: bướm Biston betularia', 'Study Figure 49.4: the Biston betularia moth', 'Ở nước Anh thế kỉ XIX, thân cây bạch dương sẫm dần do khói công nghiệp; bướm sáng ngày càng bị chim bắt, bướm tối trở nên phổ biến. Phân tích vì sao.', 'In 19th-century England tree trunks darkened with industrial smoke; light moths were increasingly eaten and dark moths became common. Analyse why.'),
        FIGB('ch49d', '49.4', 'Bướm sáng và tối trên thân cây sáng và thân cây bị bồ hóng (tự vẽ, kèm hoa văn)', 'Light and dark moths on clean and sooty trunks (own drawing, with patterns)'),
        { t: 'mohinh', sgk: 'khtn9-bai49', trang: 213, href: 'mo-phong/bai-49/#bai-49', vi: 'Mô hình 3D: Chuyện của Bướm Sẫm', en: '3D model: The Story of a Dark Moth', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        SIM('w49-moth'),
        ASK([['1. Màu sắc của quần thể bướm thay đổi thế nào?', '1. How did moth colour change?'], ['2. Chọn lọc tự nhiên tác động vào kiểu hình hay kiểu gene?', '2. Does natural selection act on phenotype or genotype?'], ['3. Sự đa dạng màu bướm do ô nhiễm hay do nguyên nhân khác?', '3. Is the colour variety due to pollution or something else?']]),
        P('Tần số gene (allele) quy định đặc điểm thích nghi tăng dần qua các thế hệ. Cơ chế tương tự giải thích hiện tượng côn trùng kháng thuốc trừ sâu, vi khuẩn kháng kháng sinh, virus kháng vaccine.', 'The frequency of the allele for the adaptive trait rises across generations. The same mechanism explains insects resisting pesticides, bacteria resisting antibiotics and viruses resisting vaccines.'),
        SIM('w49-drug'),
        SIM('w49-compare'),
        KEY('Em đã học', 'You have learned', [['Tiến hoá sinh học là sự thay đổi đặc tính di truyền của quần thể qua các thế hệ.', 'Biological evolution is change in a population’s inherited features across generations.'], ['Chọn lọc nhân tạo do con người giữ lại cá thể có tính trạng mong muốn; chọn lọc tự nhiên do môi trường, qua khả năng sống sót và sinh sản.', 'Artificial selection keeps individuals with wanted traits; natural selection works through the environment and survival and reproduction.']]),
        KEY('Em có thể', 'You can', [['Vận dụng giải thích sự thích nghi của sinh vật và hiện tượng kháng thuốc.', 'Use these ideas to explain adaptation and drug resistance.']]),
        SUM([['Tiến hoá = thay đổi đặc tính di truyền của quần thể qua thế hệ.', 'Evolution = change in a population’s inherited features across generations.'], ['Chọn lọc làm tăng tần số allele thích nghi.', 'Selection raises the frequency of adaptive alleles.']]),
        VOC(['evolution', 'fossil', 'adaptation', 'natural-selection', 'artificial-selection', 'selective-breeding', 'variation', 'population', 'allele-frequency', 'genotype-frequency', 'geological-epoch']),
        QUIZ([
          mt('b49q1', 'Tiến hoá sinh học là sự thay đổi:', 'Biological evolution is the change in:', 'Đặc tính di truyền của quần thể qua các thế hệ', 'The inherited features of a population over generations', [['Hình dáng của một cá thể trong đời', 'One individual’s shape during its life'], ['Số lượng cá thể mỗi năm', 'Numbers of individuals each year'], ['Chỉ môi trường sống', 'Only the habitat']], 'Đơn vị tiến hoá là quần thể.', 'The unit of evolution is the population.', 2),
          mt('b49q2', 'Xương chi ngựa qua thời gian thay đổi theo hướng:', 'Through time the horse limb changed towards:', 'Chi dài hơn, ít ngón hơn, phù hợp chạy nhanh trên thảo nguyên', 'Longer limbs, fewer toes, suited to fast running on grassland', [['Ngắn hơn, nhiều ngón hơn', 'Shorter limbs, more toes'], ['Không thay đổi', 'No change'], ['Biến mất', 'Disappearing']], 'Theo nhận xét Hình 49.1.', 'From the notes on Figure 49.1.', 3),
          mt('b49q3', 'Các loại su hào, súp lơ, bắp cải… cùng bắt nguồn từ:', 'Kohlrabi, cauliflower, cabbage and others all come from:', 'Cây mù tạc hoang dại', 'Wild mustard', [['Cây lúa', 'Rice'], ['Cây ngô', 'Maize'], ['Cây dừa', 'Coconut palm']], 'Chọn lọc nhân tạo các bộ phận khác nhau.', 'Artificial selection of different parts.', 4),
          mc('b49q4', 'Khối lượng gà năm 1978 gấp khoảng mấy lần năm 1957 (làm tròn 1 chữ số)?', 'About how many times heavier were chickens in 1978 than in 1957 (1 decimal)?', nf(E.ratio(1808, 905), 1), ['1,5', '3,0', '4,6'], '1 808 ÷ 905 ≈ 2,0.', '1 808 ÷ 905 ≈ 2.0.', 5),
          mc('b49q5', 'Khối lượng gà năm 2005 gấp khoảng mấy lần năm 1957 (làm tròn 1 chữ số)?', 'About how many times heavier were chickens in 2005 than in 1957 (1 decimal)?', nf(E.ratio(4200, 905), 1), ['2,0', '3,5', '5,5'], '4 200 ÷ 905 ≈ 4,6.', '4 200 ÷ 905 ≈ 4.6.', 6),
          mt('b49q6', 'Chọn lọc tự nhiên diễn ra thông qua:', 'Natural selection works through:', 'Khả năng sống sót và sinh sản khác nhau giữa các cá thể', 'Different survival and reproduction among individuals', [['Ý muốn của con người', 'What people want'], ['Sự cố gắng của cá thể trong đời', 'An individual’s effort in life'], ['Chỉ đột biến', 'Mutation alone']], 'Cá thể thích nghi hơn để lại nhiều con hơn.', 'Better-adapted individuals leave more offspring.', 7),
          mt('b49q7', 'Bướm tối phổ biến ở vùng khói công nghiệp vì:', 'Dark moths became common in smoky areas because:', 'Chúng khó bị chim phát hiện hơn trên thân cây sẫm', 'They were harder for birds to see on dark trunks', [['Chúng tự đổi màu', 'They changed colour themselves'], ['Chim thích bướm sáng hơn', 'Birds prefer light moths in general'], ['Khói làm bướm sinh sản nhiều', 'Smoke makes moths breed more']], 'Biến dị màu có sẵn, môi trường chọn lọc.', 'Colour variation pre-existed; the environment selected.', 8),
          mc('b49q8', 'Cây bồ hóng (độ ô nhiễm 1), s = 0,3, bắt đầu p(tối) = 0,1: sau 10 thế hệ p có xu hướng:', 'Sooty tree (pollution 1), s = 0.3, starting dark allele p = 0.1: after 10 generations p tends to:', 'tăng (' + nf(E.mothRun(0.1, 1, 0.3, 10)[10], 2) + ')', ['giảm', 'không đổi', 'bằng 0'], 'Bướm tối ít bị bắt hơn nên allele tối tăng.', 'Dark moths are taken less, so the dark allele rises.', 9),
          mt('b49q9', 'Vi khuẩn kháng kháng sinh phổ biến lên theo cơ chế:', 'Antibiotic-resistant bacteria become common by:', 'Chọn lọc tự nhiên', 'Natural selection', [['Do vi khuẩn muốn kháng', 'The bacteria wanting to resist'], ['Chọn lọc nhân tạo trong rừng', 'Artificial selection in forests'], ['Do nhiệt độ', 'Temperature']], 'Thuốc loại bỏ cá thể không kháng.', 'The drug removes non-resistant individuals.', 10),
          mt('b49q10', 'Tình huống “nông dân giữ lại hạt của cây to nhất làm giống” là:', 'A farmer keeping seeds of the biggest plants for sowing is:', 'Chọn lọc nhân tạo', 'Artificial selection', [['Chọn lọc tự nhiên', 'Natural selection'], ['Đột biến', 'Mutation'], ['Di–nhập gene', 'Gene flow']], 'Con người chọn theo nhu cầu của mình.', 'People select to suit their needs.', 11),
          mt('b49q11', 'Nhận định đúng về tiến hoá là:', 'A correct statement about evolution is:', 'Không có sinh vật “cao hơn” hay “thấp hơn”, chỉ có mức phù hợp với môi trường', 'There are no “higher” or “lower” organisms, only different fit to environments', [['Loài mạnh nhất luôn thắng', 'The strongest species always wins'], ['Tiến hoá có mục đích', 'Evolution has a purpose'], ['Người này “tiến hoá hơn” người khác', 'Some people are “more evolved”']], 'Tiến hoá không có thang giá trị.', 'Evolution carries no scale of value.', 12)
        ])
      ] }
    ]
  };
  D.lessons['khtn9-bai50'] = {
    gradeId: 9, number: '50', book: 'Khoa học tự nhiên 9', title: { vi: 'Cơ chế tiến hoá', en: 'Mechanisms of evolution' }, topic: TOPIC14,
    spreadLabels: ['Lamarck', 'Darwin', 'Thuyết tiến hoá tổng hợp', 'Các nhân tố tiến hoá', 'Tiến hoá lớn, Em có biết'],
    pages: [
      { number: 214, blocks: [
        { t: 'banner' },
        GOALS([['Nêu được quan điểm của Lamarck về cơ chế tiến hoá.', 'State Lamarck’s view of the mechanism of evolution.'], ['Trình bày được quan điểm của Darwin về cơ chế tiến hoá.', 'Present Darwin’s view of the mechanism of evolution.'], ['Trình bày một số luận điểm của thuyết tiến hoá tổng hợp hiện đại: nguồn biến dị di truyền của quần thể, các nhân tố tiến hoá và cơ chế tiến hoá lớn.', 'Present some points of the modern synthesis: sources of heritable variation, evolutionary factors and macroevolution.']]),
        P('Sâu bọ có hình thái và màu sắc rất đa dạng. Nguyên nhân và cơ chế nào tạo ra sự đa dạng ấy?', 'Insects are very varied in form and colour. What causes and mechanisms produced this variety?'),
        H2('I', 'Quan điểm của Lamarck', 'Lamarck’s view'),
        P('Jean-Baptiste Lamarck (1744–1829), nhà tự nhiên học người Pháp, là người đầu tiên đưa ra quan điểm về sự tiến hoá của sinh giới (1809). Theo ông, các loài biến đổi dưới tác dụng của ngoại cảnh; sinh vật chủ động thích ứng với sự thay đổi chậm của môi trường và vươn tới tổ chức cao hơn; ngoại cảnh thay đổi nhiều hướng nên tạo ra nhiều loài mới.', 'Jean-Baptiste Lamarck (1744–1829), a French naturalist, was the first to put forward a view of the evolution of living things (1809). He held that species change under the influence of the environment; organisms actively adjust to slow environmental change and move towards higher organisation; environments change in many directions, producing many new species.'),
        TIP([['Mô hình “Lamarck” trong ứng dụng chỉ minh hoạ quan điểm lịch sử. Khoa học hiện đại không xem đặc điểm cơ thể tập luyện trong đời là di truyền được.', 'The “Lamarck” model in the app only illustrates a historical view. Modern science does not treat traits acquired by use during life as heritable.']]),
        ACT('', 'Quan sát Hình 50.1: hươu cao cổ theo Lamarck', 'Study Figure 50.1: giraffes according to Lamarck', 'Hươu cổ ngắn không ăn được lá trên cao nên vươn cổ; biến đổi nhỏ tích luỹ và truyền cho đời sau; qua nhiều thế hệ hình thành loài cổ cao.', 'Short-necked deer cannot reach high leaves, so they stretch their necks; small changes accumulate and pass to offspring; over generations a long-necked species forms.'),
        FIGB('ch50a', '50.1', 'Hươu cao cổ theo quan điểm của Lamarck (tự vẽ)', 'Giraffes according to Lamarck (own drawing)'),
        { t: 'mohinh', sgk: 'khtn9-bai50', trang: 214, href: 'mo-phong/bai-50/?canh=lamarck&trang=214#bai-50', vi: 'Mô hình 3D: Lamarck nghĩ gì?', en: '3D model: What Did Lamarck Think?', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        ASK([['Theo em, hạn chế nổi bật nhất của quan điểm Lamarck là gì?', 'In your view, what is the most striking limitation of Lamarck’s view?']])
      ] },
      { number: 215, blocks: [
        H2('II', 'Quan điểm của Darwin', 'Darwin’s view'),
        P('Charles Darwin (1809–1882), nhà tự nhiên học người Anh, công bố “Nguồn gốc các loài” năm 1859. Theo ông, quá trình sinh sản phát sinh nhiều {individual variations|g17-individual-variation} vô hướng; {natural selection|g17-natural-selection} đào thải biến dị bất lợi, giữ lại biến dị có lợi và di truyền cho thế hệ sau, làm loài thích nghi ngày càng cao.', 'Charles Darwin (1809–1882), an English naturalist, published On the Origin of Species in 1859. In his view reproduction produces many undirected {individual variations|g17-individual-variation}; {natural selection|g17-natural-selection} removes unfavourable ones, keeps favourable ones that are inherited, and the species becomes better adapted.'),
        FIGB('ch50b', '50.2', 'Hươu cao cổ theo quan điểm của Darwin (tự vẽ)', 'Giraffes according to Darwin (own drawing)'),
        { t: 'mohinh', sgk: 'khtn9-bai50', trang: 215, href: 'mo-phong/bai-50/#bai-50', vi: 'Mô hình 3D: Vì sao hươu có cổ dài?', en: '3D model: How Giraffes Got Long Necks', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        SIM('w50-giraffe'),
        ASK([['1. Mô tả quá trình hình thành loài hươu cao cổ theo Darwin.', '1. Describe how giraffes form according to Darwin.'], ['2. Quan điểm của Darwin khác Lamarck ở điểm nào?', '2. How does Darwin’s view differ from Lamarck’s?'], ['3. Nêu một hạn chế của quan điểm Darwin.', '3. Give one limitation of Darwin’s view.']]),
        SIM('w50-time')
      ] },
      { number: 216, blocks: [
        H2('III', 'Một số luận điểm của thuyết tiến hoá tổng hợp hiện đại', 'Some points of the modern synthesis'),
        H3('1. Tiến hoá nhỏ', '1. Microevolution'),
        P('{Microevolution|g17-microevolution} là quá trình biến đổi tần số allele và tần số kiểu gene của quần thể qua các thế hệ. Phạm vi hẹp, thời gian ngắn, nghiên cứu được bằng thực nghiệm. Quần thể là đơn vị của tiến hoá.', 'Microevolution is change in a population’s allele and genotype frequencies across generations. It is narrow in range, short in time and can be studied experimentally. The population is the unit of evolution.'),
        H3('2. Nguồn biến dị di truyền của quần thể', '2. Sources of heritable variation'),
        P('Đột biến và biến dị tổ hợp là nguyên liệu cho chọn lọc; ngoài ra còn có di–nhập gene. Quần thể trở thành kho dự trữ biến dị di truyền phong phú.', 'Mutation and recombination supply raw material for selection; gene flow adds more. The population becomes a rich store of heritable variation.'),
        ASK([['Nguồn biến dị nào là nguyên liệu chính cho tiến hoá? Vì sao?', 'Which source of variation is the main raw material? Why?']]),
        SIM('w50-source'),
        H3('3. Các nhân tố tiến hoá', '3. Evolutionary factors'),
        P('Mỗi {evolutionary factor|g17-evolutionary-factor} làm thay đổi tần số allele hoặc tần số kiểu gene. a) Đột biến: ví dụ quần thể có A = a = 0,5, nếu đột biến A → a thì tần số A giảm, a tăng.', 'Each {evolutionary factor|g17-evolutionary-factor} changes allele or genotype frequency. a) Mutation: for instance in a population with A = a = 0.5, mutation A → a lowers A and raises a.')
      ] },
      { number: 217, blocks: [
        P('b) {Gene flow|g17-gene-flow}: một nhóm cá thể di cư sang quần thể khác rồi giao phối làm đổi tần số allele và kiểu gene. c) Chọn lọc tự nhiên: đào thải kiểu hình kém thích nghi, nhân rộng kiểu hình thích nghi, phá cân bằng cũ và thiết lập cân bằng mới. d) Yếu tố ngẫu nhiên: thiên tai, cháy rừng… làm tần số allele đổi đột ngột, gọi là {genetic drift|g17-genetic-drift}. e) {Non-random mating|g17-non-random-mating} (tự thụ phấn, giao phối cận huyết, giao phối có chọn lọc): không đổi tần số allele nhưng đổi tần số kiểu gene.', 'b) {Gene flow|g17-gene-flow}: a group of individuals moves to another population and mates, changing allele and genotype frequencies. c) Natural selection: removes poorly adapted phenotypes and multiplies adapted ones, breaking the old balance and setting a new one. d) Chance events: disasters or forest fires change allele frequencies suddenly, called {genetic drift|g17-genetic-drift}. e) {Non-random mating|g17-non-random-mating} (self-pollination, inbreeding, selective mating): it does not change allele frequency but changes genotype frequency.'),
        ACT('', 'Xác định nhân tố tiến hoá ở Hình 50.3a và 50.3b', 'Identify the evolutionary factor in Figures 50.3a and 50.3b', 'Quan sát hai hình và nêu nhân tố tiến hoá thể hiện ở mỗi hình.', 'Study the two figures and name the factor shown in each.'),
        FIGB('ch50c', '50.3', 'Các nhân tố tiến hoá (vẽ lại giản lược; nhãn cần kiểm tra theo sách)', 'Evolutionary factors (simplified redraw; labels to be checked)'),
        { t: 'mohinh', sgk: 'khtn9-bai50', trang: 217, href: 'mo-phong/bai-50/?canh=gene&trang=217#bai-50', vi: 'Mô hình 3D: Trao đổi gene giữa hai quần thể', en: '3D model: Gene Flow Between Two Populations', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        SIM('w50-lab'),
        H3('4. Cơ chế tiến hoá lớn', '4. The mechanism of macroevolution'),
        P('Biến đổi tần số allele và kiểu gene dẫn đến các loài có nhiều đặc điểm tương đồng. Trong không gian địa lí rộng và thời gian lịch sử dài, quá trình này tạo các loài rất khác biệt, xếp vào các đơn vị phân loại trên loài (chi, họ, bộ, lớp, ngành, giới); đó là {macroevolution|g17-macroevolution}.', 'Changes in allele and genotype frequency lead to species with many similar features. Over wide geography and a long history the process yields species with great differences that fall in taxa above species (genus, family, order, class, phylum, kingdom); this is {macroevolution|g17-macroevolution}.')
      ] },
      { number: 218, blocks: [
        FIGB('ch50d', '50.4', 'Sơ đồ phát sinh chủng loại (tự vẽ)', 'A phylogenetic tree (own drawing)'),
        SIM('w50-tree'),
        ASK([['1. Mô tả sự hình thành các đơn vị phân loại trong Hình 50.4.', '1. Describe how the taxa in Figure 50.4 form.'], ['2. Tiến hoá lớn diễn ra theo cơ chế nào?', '2. By what mechanism does macroevolution proceed?']]),
        KEY('Em đã học', 'You have learned', [['Lamarck: các loài biến đổi do ngoại cảnh, đặc điểm tích luỹ truyền lại.', 'Lamarck: species change under the environment and accumulated changes are passed on.'], ['Darwin: chọn lọc tự nhiên giữ biến dị có lợi trong các biến dị cá thể.', 'Darwin: natural selection keeps favourable variation among individual variations.'], ['Thuyết tổng hợp: nguồn biến dị là đột biến và biến dị tổ hợp; các nhân tố tiến hoá gồm đột biến, di–nhập gene, chọn lọc tự nhiên, yếu tố ngẫu nhiên và giao phối không ngẫu nhiên.', 'Modern synthesis: variation comes from mutation and recombination; factors are mutation, gene flow, natural selection, chance events and non-random mating.']]),
        KEY('Em có thể', 'You can', [['Giải thích vì sao mỗi loài thích nghi với một môi trường nhất định và sinh giới đa dạng.', 'Explain why each species fits a certain environment and why life is so varied.']]),
        H3('Em có biết: những đóng góp của Lamarck cho khoa học', 'Did you know: Lamarck’s contributions to science'),
        P('Lamarck đưa ra một thuyết tiến hoá có hệ thống, thừa nhận sinh giới tiến hoá và nêu vai trò của ngoại cảnh.', 'Lamarck put forward a systematic theory of evolution, accepted that living things evolve and pointed to the role of the environment.'),
        SIM('w50-sum'),
        SUM([['Tiến hoá nhỏ đổi tần số allele trong quần thể; tiến hoá lớn hình thành các đơn vị phân loại trên loài.', 'Microevolution changes allele frequency in a population; macroevolution forms taxa above species.'], ['Đột biến, di–nhập gene, chọn lọc, yếu tố ngẫu nhiên và giao phối không ngẫu nhiên là các nhân tố tiến hoá.', 'Mutation, gene flow, selection, chance and non-random mating are evolutionary factors.']]),
        VOC(['lamarck', 'darwin', 'origin-of-species', 'individual-variation', 'modern-synthesis', 'microevolution', 'macroevolution', 'evolutionary-factor', 'gene-flow', 'genetic-drift', 'non-random-mating', 'inbreeding', 'speciation', 'phylogenetic-tree', 'taxon']),
        QUIZ([
          mt('b50q1', 'Quan điểm tiến hoá đầu tiên (1809) thuộc về:', 'The first view of evolution (1809) came from:', 'Lamarck', 'Lamarck', [['Darwin', 'Darwin'], ['Mendel', 'Mendel'], ['Morgan', 'Morgan']], 'Lamarck công bố năm 1809.', 'Lamarck published in 1809.', 2),
          mt('b50q2', '“Nguồn gốc các loài” được công bố năm:', 'On the Origin of Species was published in:', '1859', '1859', [['1809', '1809'], ['1900', '1900'], ['1882', '1882']], 'Darwin (1809–1882).', 'Darwin (1809–1882).', 3),
          mt('b50q3', 'Điểm khác cơ bản của Darwin so với Lamarck là:', 'The main difference of Darwin from Lamarck is:', 'Biến dị có sẵn và chọn lọc tự nhiên giữ lại biến dị có lợi', 'Variation pre-exists and natural selection keeps the favourable', [['Sinh vật chủ động biến đổi cổ', 'Organisms actively change their necks'], ['Không có biến dị', 'There is no variation'], ['Không có môi trường', 'There is no environment']], 'Darwin nhấn mạnh chọn lọc trên biến dị cá thể.', 'Darwin stressed selection on individual variation.', 4),
          mc('b50q4', 'Quần thể A = a = 0,5. Sau đột biến A → a với tốc độ 0,1, tần số A là:', 'A = a = 0.5. After mutation A → a at rate 0.1, the frequency of A is:', nf(E.mutate(0.5, 0.1), 2), ['0,50', '0,55', '0,10'], 'p′ = 0,5 × (1 − 0,1) = 0,45.', 'p′ = 0.5 × (1 − 0.1) = 0.45.', 5),
          mc('b50q5', 'Tính q (a) sau đột biến ở câu trước:', 'Find q (a) after mutation in the previous question:', nf(1 - E.mutate(0.5, 0.1), 2), ['0,45', '0,10', '0,60'], 'p + q = 1.', 'p + q = 1.', 6),
          mc('b50q6', 'Di–nhập gene: p = 0,5, nhập cư m = 0,2 từ nguồn có p = 1. p mới là:', 'Gene flow: p = 0.5, immigration m = 0.2 from a source with p = 1. New p is:', nf(E.migrate(0.5, 0.2, 1), 2), ['0,50', '0,70', '0,40'], 'p′ = 0,8 × 0,5 + 0,2 × 1 = 0,6.', 'p′ = 0.8 × 0.5 + 0.2 × 1 = 0.6.', 7),
          mt('b50q7', 'Nhân tố nào KHÔNG làm đổi tần số allele nhưng đổi tần số kiểu gene?', 'Which factor does NOT change allele frequency but does change genotype frequency?', 'Giao phối không ngẫu nhiên', 'Non-random mating', [['Đột biến', 'Mutation'], ['Chọn lọc tự nhiên', 'Natural selection'], ['Di–nhập gene', 'Gene flow']], 'Tự thụ, cận huyết đổi tỉ lệ đồng hợp.', 'Selfing and inbreeding change the homozygote share.', 8),
          mt('b50q8', 'Thiên tai làm tần số allele đổi đột ngột thuộc nhân tố:', 'A disaster that suddenly changes allele frequency belongs to:', 'Yếu tố ngẫu nhiên (phiêu bạt di truyền)', 'Chance events (genetic drift)', [['Chọn lọc tự nhiên', 'Natural selection'], ['Đột biến', 'Mutation'], ['Giao phối có chọn lọc', 'Selective mating']], 'Tác động không theo hướng thích nghi.', 'It does not follow adaptation.', 9),
          mt('b50q9', 'Đơn vị của tiến hoá theo thuyết tổng hợp là:', 'The unit of evolution in the modern synthesis is:', 'Quần thể', 'The population', [['Cá thể', 'The individual'], ['Một gene', 'A single gene'], ['Một tế bào', 'A cell']], 'Tần số allele là tính chất của quần thể.', 'Allele frequency is a feature of a population.', 10),
          mt('b50q10', 'Nguồn nguyên liệu chính cho tiến hoá là:', 'The main raw material for evolution is:', 'Đột biến và biến dị tổ hợp', 'Mutation and recombination', [['Tập luyện của cá thể', 'An individual’s exercise'], ['Chỉ ngoại cảnh', 'The environment alone'], ['Không có', 'None']], 'Cung cấp biến dị di truyền.', 'They supply heritable variation.', 11),
          mt('b50q11', 'Tiến hoá lớn hình thành:', 'Macroevolution forms:', 'Các đơn vị phân loại trên loài', 'Taxa above species', [['Chỉ biến đổi trong một quần thể', 'Only changes within a population'], ['Chỉ đột biến gene', 'Only gene mutation'], ['Cá thể mới', 'New individuals']], 'Thời gian dài, không gian rộng.', 'Long time, wide space.', 12),
          mt('b50q12', 'Tiến hoá nhỏ có thể nghiên cứu bằng thực nghiệm vì:', 'Microevolution can be studied by experiment because it is:', 'Diễn ra trong phạm vi hẹp, thời gian ngắn', 'Narrow in range and short in time', [['Diễn ra hàng triệu năm', 'It takes millions of years'], ['Không đo được', 'It cannot be measured'], ['Chỉ xảy ra ở hoá thạch', 'It happens only in fossils']], 'Theo định nghĩa.', 'By definition.', 13)
        ])
      ] }
    ]
  };
  D.lessons['khtn9-bai51'] = {
    gradeId: 9, number: '51', book: 'Khoa học tự nhiên 9', title: { vi: 'Sự phát sinh và phát triển sự sống trên Trái Đất', en: 'Origin and development of life on Earth' }, topic: TOPIC14,
    spreadLabels: ['Phát sinh sự sống', 'Tiền sinh học', 'Phát triển sự sống', 'Phát sinh loài người', 'Thí nghiệm Miller–Urey'],
    pages: [
      { number: 219, blocks: [
        { t: 'banner' },
        GOALS([['Dựa vào sơ đồ, trình bày khái quát sự phát triển của thế giới sinh vật trên Trái Đất: nguồn gốc sinh vật nhân thực từ nhân sơ, sự xuất hiện và đa dạng hoá của sinh vật đa bào.', 'From diagrams, outline the development of life on Earth: origin of eukaryotes from prokaryotes, and the appearance and diversification of multicellular organisms.'], ['Dựa vào sơ đồ, trình bày khái quát sự hình thành loài người.', 'From a diagram, outline the origin of humans.']]),
        P('Trái Đất mới hình thành chỉ có các chất vô cơ, chưa có sự sống. Con người và các sinh vật hiện nay được tạo ra từ đâu và phát triển như thế nào?', 'The newly formed Earth held only inorganic matter and no life. Where did people and today’s organisms come from and how did they develop?'),
        TIP([['Bài trình bày khoa học về lịch sử sự sống, giữ giọng trung tính, không bình luận về niềm tin tôn giáo. Các mốc thời gian chưa rõ trên bản scan được để thành tham số có thể sửa, kèm “kiểm tra”.', 'This lesson presents the scientific history of life in a neutral voice, without commenting on religious belief. Dates unclear in the scan are left as editable parameters marked “check”.']]),
        H2('I', 'Các giai đoạn phát sinh và phát triển sự sống trên Trái Đất', 'Stages in the origin and development of life'),
        FIGB('ch51a', '51.1', 'Các giai đoạn phát sinh sự sống (vẽ lại giản lược; thứ tự chất cần kiểm tra)', 'Stages in the origin of life (simplified redraw; order of substances to be checked)'),
        { t: 'mohinh', sgk: 'khtn9-bai51', trang: 219, href: 'mo-phong/bai-51/#bai-51', vi: 'Mô hình 3D: Từ phân tử đến tế bào', en: '3D model: From Molecules to Cells', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        ASK([['1. Sự sống phát sinh và phát triển qua những giai đoạn nào?', '1. Through which stages did life arise and develop?'], ['2. Nguồn gốc của thế giới sinh vật là gì?', '2. What is the origin of the living world?']]),
        H3('1. Sự phát sinh sự sống theo quan điểm hiện đại', '1. The origin of life, in the modern view'),
        P('a) {Chemical evolution|g17-chemical-evolution}: trong điều kiện thích hợp, từ C, H, O, N của các phân tử vô cơ trong khí quyển nguyên thuỷ hình thành các hợp chất đơn giản hơn, rồi các phân tử hữu cơ đơn giản (amino acid, nucleotide, carbohydrate, lipid), rồi các hợp chất hữu cơ phức tạp (RNA, DNA, protein, phospholipid).', 'a) {Chemical evolution|g17-chemical-evolution}: under suitable conditions, from C, H, O and N of inorganic molecules in the early atmosphere formed simpler compounds, then simple organic molecules (amino acids, nucleotides, carbohydrates, lipids), then complex organic compounds (RNA, DNA, proteins, phospholipids).'),
        SIM('w51-chem')
      ] },
      { number: 220, blocks: [
        P('b) {Prebiotic evolution|g17-prebiotic-evolution} gồm ba sự kiện: hình thành lớp {phospholipid bilayer|g17-phospholipid-bilayer}; hình thành {protocells|g17-protocell} (giọt nhỏ có chọn lọc, có thể trao đổi chất và sinh sản đơn giản); xuất hiện {self-replicating molecules|g17-self-replicating-molecule} làm vật liệu di truyền: mạch RNA ngẫu nhiên, có RNA xúc tác ({ribozyme|g17-ribozyme}), RNA làm khuôn tổng hợp DNA mạch kép, vật liệu di truyền ổn định và sao chép chính xác hơn RNA.', 'b) {Prebiotic evolution|g17-prebiotic-evolution} has three events: formation of a {phospholipid bilayer|g17-phospholipid-bilayer}; formation of {protocells|g17-protocell} (small droplets that select what enters and may show simple metabolism and reproduction); and appearance of {self-replicating molecules|g17-self-replicating-molecule} as genetic material: random RNA strands, catalytic RNA ({ribozyme|g17-ribozyme}), RNA serving as a template for double-stranded DNA, a more stable genetic material copying more accurately than RNA.'),
        ASK([['1. Tiến hoá hoá học là gì? Vẽ sơ đồ.', '1. What is chemical evolution? Draw a scheme.'], ['2. Tóm tắt ba sự kiện của tiến hoá tiền sinh học.', '2. Summarise the three events of prebiotic evolution.']]),
        SIM('w51-pre'),
        H3('2. Sự phát triển sự sống theo quan điểm hiện đại', '2. The development of life, in the modern view'),
        P('a) Sinh vật nhân thực xuất hiện từ sinh vật nhân sơ: từ tế bào sơ khai, dưới tác dụng của chọn lọc tự nhiên hình thành các tế bào nhân sơ (vi khuẩn, vi khuẩn cổ); sau đó vi khuẩn quang hợp và vi khuẩn hiếu khí sống {symbiosis|g17-symbiosis} với tế bào nhân sơ lớn, tạo sinh vật đơn bào nhân thực (Hình 51.2).', 'a) Eukaryotes arose from prokaryotes: from protocells, natural selection produced prokaryotic cells (bacteria, archaea); later photosynthetic and aerobic bacteria lived in {symbiosis|g17-symbiosis} with a large prokaryotic cell, producing unicellular eukaryotes (Figure 51.2).'),
        FIGB('ch51b', '51.2', 'Sự xuất hiện sinh vật nhân thực đơn bào (tự vẽ)', 'Origin of unicellular eukaryotes (own drawing)'),
        { t: 'mohinh', sgk: 'khtn9-bai51', trang: 220, href: 'mo-phong/bai-51/?canh=nhanthuc&trang=220#bai-51', vi: 'Mô hình 3D: Tế bào nhân thực', en: '3D model: The Eukaryotic Cell', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        SIM('w51-euk')
      ] },
      { number: 221, blocks: [
        P('b) Sinh vật đa bào: một số sinh vật nhân thực đơn bào cộng sinh tạo dạng đa bào; sinh vật đa bào đầu tiên là các tảo nhỏ, xuất hiện khoảng 1,8 tỉ năm trước. Khí hậu Trái Đất thay đổi, các đợt đại tuyệt chủng xảy ra, sau đó lại phát sinh loài mới (Hình 51.3).', 'b) Multicellular life: some unicellular eukaryotes living together formed multicellular types; the first multicellular organisms were small algae, about 1.8 billion years ago. Earth’s climate changed, mass extinctions occurred, and new species arose afterwards (Figure 51.3).'),
        FIGB('ch51c', '51.3', 'Sơ đồ sinh giới (tự vẽ)', 'A scheme of the living world (own drawing)'),
        { t: 'mohinh', sgk: 'khtn9-bai51', trang: 221, href: 'mo-phong/bai-51/?canh=cay&trang=221#bai-51', vi: 'Mô hình 3D: Cây sự sống', en: '3D model: The Tree of Life', note: 'Bản nháp · chỉ tải khi em bấm mở' },
        ASK([['Trình bày quá trình phát triển của sinh giới.', 'Describe how the living world developed.']]),
        SIM('w51-kingdom'),
        SIM('w51-timeline')
      ] },
      { number: 222, blocks: [
        H2('II', 'Sự phát sinh loài người', 'The origin of humans'),
        P('Theo bằng chứng hoá thạch và phân tử, loài người trải qua một số giai đoạn chính (Hình 51.4): từ tổ tiên chung đến {Australopithecus|g17-australopithecus}, {Homo habilis|g17-homo-habilis}, {Homo erectus|g17-homo-erectus}, {Neanderthal|g17-neanderthal} và {Homo sapiens|g17-homo-sapiens}; tinh tinh {Pan troglodytes|g17-pan-troglodytes} là một nhánh khác.', 'By fossil and molecular evidence, humans passed through some main stages (Figure 51.4): from a common ancestor to {Australopithecus|g17-australopithecus}, {Homo habilis|g17-homo-habilis}, {Homo erectus|g17-homo-erectus}, {Neanderthals|g17-neanderthal} and {Homo sapiens|g17-homo-sapiens}; the chimpanzee {Pan troglodytes|g17-pan-troglodytes} is another branch.'),
        FIGB('ch51d', '51.4', 'Sơ đồ sự hình thành loài người bằng khung chữ trung tính (các mốc thời gian có “kiểm tra” cần đối chiếu sách)', 'The origin of humans as neutral text boxes (dates marked “check” must be compared with the book)'),
        TIP([['Các dạng người được trình bày trung tính, không xếp “cao – thấp”. Mốc Australopithecus 2–8 triệu năm và Homo erectus 35 000–1,7 triệu năm đọc từ bản scan, cần kiểm tra.', 'Human forms are presented neutrally with no “higher/lower” ranking. The Australopithecus (2–8 million years) and Homo erectus (35 000–1.7 million years) dates are read from the scan and need checking.']]),
        SIM('w51-human'),
        ASK([['1. Gọi tên các giai đoạn chính của quá trình phát sinh loài người.', '1. Name the main stages of human origin.'], ['2. Tóm tắt đặc điểm hình thái và đời sống của các dạng người.', '2. Summarise the form and way of life of each human type.']])
      ] },
      { number: 223, blocks: [
        KEY('Em đã học', 'You have learned', [['Sự sống phát sinh qua tiến hoá hoá học và tiến hoá tiền sinh học, rồi phát triển qua tiến hoá sinh học.', 'Life arose through chemical and prebiotic evolution, then developed through biological evolution.'], ['Từ tế bào sơ khai hình thành sinh vật nhân sơ, nhân thực, đa bào; loài người phát sinh qua một số giai đoạn chính.', 'From protocells came prokaryotes, eukaryotes and multicellular life; humans arose through some main stages.']]),
        KEY('Em có thể', 'You can', [['Giải thích lịch sử hình thành, tính thống nhất và đa dạng của sinh giới.', 'Explain the history, unity and diversity of the living world.']]),
        H3('Thí nghiệm chứng minh sự tạo thành hợp chất hữu cơ từ chất vô cơ', 'An experiment showing organic compounds forming from inorganic ones'),
        P('Năm 1953, Stanley Miller và Harold Urey dùng một bình chứa hỗn hợp khí vô cơ mô phỏng khí quyển nguyên thuỷ, cho phóng điện, có bộ phận ngưng tụ và làm mát; sau khoảng một tuần thu được amino acid và các hợp chất hữu cơ. Có thể tạo hợp chất hữu cơ từ chất vô cơ mà không cần sự sống. (Ứng dụng chỉ làm sơ đồ khái niệm, không có hướng dẫn thực hành.)', 'In 1953 Stanley Miller and Harold Urey used a vessel holding inorganic gases that imitated the early atmosphere, applied electrical discharge, and had a condenser with cooling; after about a week amino acids and other organic compounds were obtained. Organic compounds can form from inorganic ones without life. (The app gives only a concept diagram, not lab instructions.)'),
        FIGB('ch51e', '51.5', 'Thí nghiệm Miller–Urey (sơ đồ khái niệm tự vẽ)', 'The Miller–Urey experiment (own concept diagram)'),
        SIM('w51-miller'),
        SIM('w51-lab'),
        SUM([['Tiến hoá hoá học → tiền sinh học → sinh học.', 'Chemical → prebiotic → biological evolution.'], ['Nhân sơ → nhân thực (cộng sinh) → đa bào; loài người phát sinh qua các dạng người.', 'Prokaryote → eukaryote (symbiosis) → multicellular; humans arose through several forms.']]),
        VOC(['chemical-evolution', 'prebiotic-evolution', 'biological-evolution-stage', 'protocell', 'phospholipid-bilayer', 'ribozyme', 'self-replicating-molecule', 'prokaryote', 'eukaryote', 'symbiosis', 'unicellular', 'multicellular', 'kingdom', 'last-common-ancestor', 'hominin', 'australopithecus', 'homo-habilis', 'homo-erectus', 'neanderthal', 'homo-sapiens', 'pan-troglodytes', 'miller-urey', 'primitive-atmosphere']),
        QUIZ([
          mt('b51q1', 'Thứ tự các giai đoạn phát sinh sự sống là:', 'The order of the stages in the origin of life is:', 'Tiến hoá hoá học → tiền sinh học → sinh học', 'Chemical → prebiotic → biological evolution', [['Sinh học → hoá học → tiền sinh học', 'Biological → chemical → prebiotic'], ['Tiền sinh học → sinh học → hoá học', 'Prebiotic → biological → chemical'], ['Không có thứ tự', 'No order']], 'Theo Hình 51.1.', 'As in Figure 51.1.', 2),
          mt('b51q2', 'Chất nào thuộc nhóm hợp chất hữu cơ đơn giản?', 'Which belongs to the simple organic compounds?', 'Amino acid', 'Amino acid', [['CH₄', 'CH₄'], ['DNA', 'DNA'], ['Protein', 'Protein']], 'CH₄ là chất vô cơ, DNA và protein phức tạp.', 'CH₄ is inorganic; DNA and protein are complex.', 3),
          mc('b51q3', 'Ba sự kiện của tiến hoá tiền sinh học gồm có mấy sự kiện?', 'How many events does prebiotic evolution include?', '3', ['2', '4', '5'], 'Màng kép, tế bào sơ khai, phân tử tự sao chép.', 'Bilayer, protocell, self-replicating molecule.', 4),
          mt('b51q4', 'Vật liệu di truyền ổn định và sao chép chính xác hơn RNA là:', 'The genetic material more stable and accurate than RNA is:', 'DNA mạch kép', 'Double-stranded DNA', [['Protein', 'Protein'], ['Lipid', 'Lipid'], ['Nước', 'Water']], 'Theo nội dung sách.', 'According to the book.', 5),
          mt('b51q5', 'Tế bào nhân thực đơn bào hình thành nhờ:', 'Unicellular eukaryotes formed by:', 'Cộng sinh giữa tế bào nhân sơ lớn với vi khuẩn', 'Symbiosis between a large prokaryote and bacteria', [['Chỉ đột biến lặn', 'Recessive mutation alone'], ['Quang hợp ở người', 'Photosynthesis in humans'], ['Nguyên phân', 'Mitosis']], 'Hình 51.2.', 'Figure 51.2.', 6),
          mc('b51q6', 'Từ khi có sinh vật đa bào (khoảng 1,8 tỉ năm) đến nay là bao nhiêu tỉ năm?', 'How many billion years from the first multicellular life (about 1.8 billion years ago) to now?', nf(E.span(E.TIME.multicell, 0) / 1000, 1), ['0,18', '18', '4,5'], 'E.span(1800, 0) = 1800 triệu = 1,8 tỉ năm.', '1 800 million = 1.8 billion years.', 7),
          mt('b51q7', 'Sinh vật đa bào đầu tiên là:', 'The first multicellular organisms were:', 'Các tảo nhỏ', 'Small algae', [['Thú lớn', 'Large mammals'], ['Chim', 'Birds'], ['Người', 'Humans']], 'Theo sách.', 'According to the book.', 8),
          mt('b51q8', 'Homo sapiens xuất hiện ở:', 'Homo sapiens appeared in:', 'Châu Phi', 'Africa', [['Châu Mỹ', 'The Americas'], ['Nam Cực', 'Antarctica'], ['Châu Đại Dương', 'Oceania']], 'Khoảng 100 000–150 000 năm trước.', 'About 100 000–150 000 years ago.', 9),
          mt('b51q9', 'Dạng người biết chế tạo và dùng công cụ bằng đá, tên “người khéo léo” là:', 'The form that made and used stone tools, “handy human”, is:', 'Homo habilis', 'Homo habilis', [['Pan troglodytes', 'Pan troglodytes'], ['Homo sapiens', 'Homo sapiens'], ['Neanderthal', 'Neanderthal']], 'Theo Hình 51.4.', 'By Figure 51.4.', 10),
          mt('b51q10', 'Thí nghiệm Miller–Urey chứng minh:', 'The Miller–Urey experiment showed that:', 'Có thể tạo hợp chất hữu cơ từ chất vô cơ mà không cần sự sống', 'Organic compounds can form from inorganic ones without life', [['Sự sống tạo ra vô cơ', 'Life makes inorganic matter'], ['Con người tạo ra Trái Đất', 'People made the Earth'], ['Không tạo được gì', 'Nothing can form']], 'Thu được amino acid.', 'Amino acids were obtained.', 11),
          mt('b51q11', 'Để thí nghiệm Miller–Urey thu được amino acid cần có:', 'To obtain amino acids in the Miller–Urey model you need:', 'Khí, tia lửa điện, nhiệt và bộ ngưng tụ', 'Gases, spark, heat and a condenser', [['Chỉ khí', 'Gases only'], ['Chỉ tia lửa', 'A spark only'], ['Chỉ nước lạnh', 'Cold water only']], 'Mô hình định tính của ứng dụng.', 'The app’s qualitative model.', 12),
          mt('b51q12', 'Cách mô tả đúng về các dạng người là:', 'A correct way to describe the human forms is:', 'Mỗi dạng có đặc điểm và thời gian riêng, không có thang cao – thấp', 'Each has its own traits and time span, with no high–low ladder', [['Dạng sau luôn “hơn” dạng trước', 'Later forms are always “better”'], ['Chỉ có một dạng', 'There is only one form'], ['Không có bằng chứng', 'There is no evidence']], 'Mô tả trung tính.', 'A neutral description.', 13)
        ])
      ] }
    ]
  };

  /* ======================================================================
     6. THÀNH PHẦN DÙNG CHUNG CHO WIDGET
     ====================================================================== */
  const SIMS = {};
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


  /* trò chơi xếp thứ tự: steps = [{id, vi, en}] theo thứ tự đúng; chip xáo ngẫu nhiên; kéo vào ô số hoặc chọn–đặt bằng phím */
  function seqGame(body, o) {
    const n = o.steps.length, S = { slots: Array(n).fill(null), tries: 0, done: false }, by = {}; o.steps.forEach((s) => { by[s.id] = s; });
    const order = shuffle(o.steps.map((s) => s.id), o.seed || 7);
    const lab = shell(body, o.hv, o.he, '<div data-pool class="chl-row"></div><div data-slots class="chl-col"></div><div class="chl-row">' + btn('data-check', 'Kiểm tra thứ tự', 'Check order', 'chl-btn--pri') + btn('data-demo', 'Làm mẫu từng bước', 'Show next step') + btn('data-reset', 'Làm lại', 'Start over') + '</div><p class="chl-status" data-st role="status" aria-live="polite"></p>', o.ext);
    const st = $('[data-st]', lab);
    const draw = () => {
      const used = new Set(S.slots.filter(Boolean));
      $('[data-pool]', lab).innerHTML = order.filter((id) => !used.has(id)).map((id) => chip('s-' + id, pr(by[id].vi, by[id].en), by[id].vi + ' / ' + by[id].en)).join('') || '<span class="chl-note">' + pr('Đã đặt hết các bước.', 'All steps placed.') + '</span>';
      $('[data-slots]', lab).innerHTML = S.slots.map((id, i) => zone('q-' + i, '<span class="chl-zlab">' + pr('Bước ' + (i + 1), 'Step ' + (i + 1)) + '</span>' + (id ? '<span class="chl-note" style="display:block">' + pr(by[id].vi, by[id].en) + '</span>' : ''), 'Bước ' + (i + 1) + ' / Step ' + (i + 1))).join('');
    };
    dnd(lab, (id, zid) => { if (!/^s-/.test(id) || !/^q-/.test(zid)) return; const i = +zid.slice(2); S.slots[i] = id.slice(2); draw(); });
    lab.addEventListener('click', (e) => {
      if (e.target.closest('[data-check]')) {
        const given = S.slots.map((x) => x || ''), r = E.checkOrder(given, o.steps.map((s) => s.id)); S.tries++;
        if (r.done) { S.done = true; say(st, true, 'Đúng thứ tự! ' + (o.okVi || ''), 'Correct order! ' + (o.okEn || '')); if (o.onDone) o.onDone(S); }
        else say(st, false, 'Đúng ' + r.ok + '/' + r.total + ' bước. ' + (r.first >= 0 ? 'Xem lại bước ' + (r.first + 1) + '.' : ''), r.ok + '/' + r.total + ' correct. ' + (r.first >= 0 ? 'Recheck step ' + (r.first + 1) + '.' : ''));
      } else if (e.target.closest('[data-demo]')) { const i = S.slots.findIndex((x, k) => x !== o.steps[k].id); if (i >= 0) { S.slots[i] = o.steps[i].id; for (let k = i + 1; k < n; k++) if (S.slots[k] === o.steps[i].id) S.slots[k] = null; draw(); say(st, null, 'Bước ' + (i + 1) + ': ' + o.steps[i].vi, 'Step ' + (i + 1) + ': ' + o.steps[i].en); } }
      else if (e.target.closest('[data-reset]')) { S.slots = Array(n).fill(null); say(st, null, ''); draw(); }
    });
    draw(); return { state: S };
  }
  /* biểu đồ đường: series [{n, v:[0..1], dash}]; trục x = thế hệ; không dựa vào màu duy nhất (nét liền / đứt / chấm + nhãn) */
  const DASH = ['', '6 4', '2 3', '10 3 2 3'], COL = ['#1971c2', '#d9480f', '#2f9e44', '#862e9c'];
  function lineChart(series, o) {
    o = o || {}; const W = 360, H = 170, L = 34, B = 24, T = 10, R = 8, n = Math.max.apply(null, series.map((s) => s.v.length)) - 1 || 1, ymax = o.ymax || 1, xs = (i) => L + (W - L - R) * i / n, ys = (v) => T + (H - T - B) * (1 - Math.max(0, Math.min(ymax, v)) / ymax);
    let g = '<line x1="' + L + '" y1="' + (H - B) + '" x2="' + (W - R) + '" y2="' + (H - B) + '" stroke="#14224a"/><line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (H - B) + '" stroke="#14224a"/>';
    [0, 0.5, 1].forEach((f) => { g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + ys(f * ymax) + '" y2="' + ys(f * ymax) + '" stroke="#c9d3ef" stroke-dasharray="2 3"/><text x="' + (L - 4) + '" y="' + (ys(f * ymax) + 3) + '" text-anchor="end" font-size="9" fill="#14224a">' + nf(f * ymax, f === 0.5 ? 2 : 1) + '</text>'; });
    series.forEach((s, k) => { g += '<polyline fill="none" stroke="' + COL[k % 4] + '" stroke-width="2.2" stroke-dasharray="' + DASH[k % 4] + '" points="' + s.v.map((v, i) => xs(i).toFixed(1) + ',' + ys(v).toFixed(1)).join(' ') + '"/><text x="' + (L + 6 + k * 110) + '" y="' + (H - 6) + '" font-size="9.5" fill="' + COL[k % 4] + '">' + (['━', '╌', '┈', '╍'][k % 4]) + ' ' + esc(s.n) + '</text>'; });
    g += '<text x="' + (W - R) + '" y="' + (H - B + 12) + '" text-anchor="end" font-size="9" fill="#14224a">' + esc(o.xl || 'thế hệ / generation') + ' (0–' + n + ')</text>';
    return '<svg class="chl-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || 'Biểu đồ / Chart') + '">' + g + '</svg>';
  }
  /* chấm quần thể: allele A = hình tròn đặc, a = hình tam giác (khác hình, không chỉ khác màu) */
  const popDots = (p, n, seed, label) => {
    n = n || 100; const rr = E.rng(seed || 3), nA = Math.round(E.clamp01(p) * n), arr = shuffle(Array.from({ length: n }, (_, i) => (i < nA ? 'A' : 'a')), (seed || 3) + 1), cols = 20; let o = '';
    arr.forEach((a, i) => { const x = 10 + (i % cols) * 16, y = 10 + Math.floor(i / cols) * 16; o += a === 'A' ? '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#1971c2"/>' : '<path d="M' + x + ',' + (y - 6) + 'l6,11h-12z" fill="#e03131" stroke="#7a0000" stroke-width="0.6"/>'; });
    return '<svg class="chl-svg" viewBox="0 0 330 ' + (Math.ceil(n / cols) * 16 + 12) + '" role="img" aria-label="' + esc((label || 'Quần thể') + ': A = ' + nA + ', a = ' + (n - nA)) + '">' + o + '</svg>';
  };
  /* vùng con trong một widget: tạo thẻ div, trả về phần tử */
  const sub = (lab, cls) => { const d = document.createElement('div'); d.className = cls || 'chl-sub'; lab.appendChild(d); return d; };
  const gp = (x, d) => nf(x, d == null ? 2 : d);

  /* ======================================================================
     7. WIDGET BÀI 48 (chỉ mô hình khái niệm; dữ liệu giả lập, hư cấu)
     ====================================================================== */
  const NOTE48 = pr('Mô hình khái niệm, không phải hướng dẫn thực hành.', 'A concept model, not lab instructions.');
  /* W48.1 và W48.2 – kéo gene đích vào plasmid, rồi dựng thứ tự các bước */
  function transWidget(body, cfg) {
    const S = { pl: E.makePlasmid(), geneId: cfg.ex[0].id, ex: 0 };
    const lab = shell(body, cfg.hv, cfg.he, '<div class="chl-row" data-ex>' + cfg.ex.map((x, i) => btn('data-ex="' + i + '"', x.vi, x.en, i === 0 ? 'is-on' : '')).join('') + '</div>' +
      '<div class="chl-row"><div data-ring style="flex:0 0 180px"></div><div style="flex:1 1 200px"><p class="chl-note">' + pr('Bước 1: bấm “Mở vòng plasmid”, rồi kéo gene đích vào ô plasmid.', 'Step 1: press “Open plasmid ring”, then drag the target gene into the plasmid box.') + '</p><div class="chl-row">' + btn('data-open', 'Mở vòng plasmid', 'Open plasmid ring') + btn('data-cut', 'Cắt dở gene (thử lỗi)', 'Half-cut gene (error test)') + '</div><div data-gene></div>' + zone('pl', '<span class="chl-zlab">' + pr('Plasmid', 'Plasmid') + '</span>', 'Plasmid') + '</div></div><p class="chl-status" data-st role="status" aria-live="polite"></p><div data-seq></div><p class="chl-note">' + NOTE48 + '</p>');
    const st = $('[data-st]', lab); let seqBuilt = null, cut = false;
    const ex = () => cfg.ex[S.ex];
    const ringSvg = () => { const pl = S.pl; return '<svg class="chl-svg" viewBox="0 0 180 160" role="img" aria-label="' + aria('Plasmid vòng ' + (pl.open ? 'đang mở' : pl.inserted ? 'đã ghép gene' : 'đóng'), 'Plasmid ring ' + (pl.open ? 'open' : pl.inserted ? 'with gene' : 'closed')) + '"><circle cx="90" cy="80" r="46" fill="none" stroke="#1971c2" stroke-width="8"' + (pl.open ? ' stroke-dasharray="230 60"' : '') + '/>' + (pl.inserted ? '<path d="M64,48 q26,-18 52,0" stroke="#e8590c" stroke-width="9" fill="none"/>' : '') + '<text x="90" y="84" text-anchor="middle" font-size="11" fill="#14224a">' + (pl.inserted ? esc(ex().gene) : 'plasmid') + '</text></svg>'; };
    const draw = () => {
      $('[data-ring]', lab).innerHTML = ringSvg();
      $('[data-gene]', lab).innerHTML = S.pl.inserted ? '' : chip('gene', '<b>' + esc(ex().gene) + '</b>' + pr(ex().vi, ex().en), 'gene đích ' + ex().vi + ' / target gene ' + ex().en);
      $$('[data-ex]', lab).forEach((b) => { if (b.dataset.ex !== undefined && b.tagName === 'BUTTON') b.classList.toggle('is-on', +b.dataset.ex === S.ex); });
    };
    const build = () => {
      const steps = [{ id: 'plasmid', vi: 'Có plasmid làm thể truyền', en: 'Have the plasmid as vector' }, { id: 'gene', vi: 'Chuẩn bị ' + ex().gene, en: 'Prepare ' + ex().gene }, { id: 'recombine', vi: 'Ghép gene đích vào plasmid: thể truyền tái tổ hợp', en: 'Join the target gene to the plasmid: recombinant vector' }, { id: 'deliver', vi: cfg.deliverVi, en: cfg.deliverEn }, { id: 'grow', vi: cfg.growVi, en: cfg.growEn }];
      const box = $('[data-seq]', lab); box.innerHTML = '';
      seqBuilt = seqGame(box, { hv: 'Dựng đúng thứ tự các bước ' + cfg.fig + '.', he: 'Build the right order of the steps of ' + cfg.fig + '.', steps, seed: 11 + S.ex, okVi: 'Sản phẩm: ' + ex().prodVi + '.', okEn: 'Product: ' + ex().prodEn + '.', onDone: () => { if (cfg.award) award(cfg.award); } });
    };
    lab.addEventListener('click', (e) => {
      const x = e.target.closest('button[data-ex]');
      if (x) { S.ex = +x.dataset.ex; S.pl = E.makePlasmid(); cut = false; say(st, null, ''); draw(); build(); }
      else if (e.target.closest('[data-open]')) { try { S.pl = E.openPlasmid(S.pl); say(st, true, 'Vòng plasmid đã mở. Kéo gene đích vào.', 'The plasmid ring is open. Drag the target gene in.'); } catch (err) { say(st, false, err.message, err.message); } draw(); }
      else if (e.target.closest('[data-cut]')) { cut = true; say(st, null, 'Gene bị cắt dở: thử ghép sẽ báo lỗi.', 'The gene is half-cut: trying to join it will give an error.'); }
    });
    dnd(lab, (id, zid) => { if (id !== 'gene' || zid !== 'pl') return; try { S.pl = E.recombine(S.pl, { id: S.geneId, complete: !cut }); say(st, true, 'Đã tạo thể truyền tái tổ hợp mang ' + ex().gene + '.', 'Recombinant vector made, carrying ' + ex().gene + '.'); } catch (err) { say(st, false, 'Chưa ghép được: ' + err.message + '.', 'Cannot join yet: ' + err.message + '.'); } draw(); });
    draw(); build(); return { state: S };
  }
  SIMS['w48-trans'] = { vi: 'Tạo cây biến đổi gene (Hình 48.1)', en: 'Making a modified plant (Figure 48.1)', intro: '', fn(body) {
    return transWidget(body, { fig: 'Hình 48.1', hv: 'Kéo gene đích vào plasmid, rồi dựng đúng các bước tạo cây biến đổi gene. Chọn một ví dụ để đổi gene đích. Kéo thả hoặc chọn rồi bấm vào ô.', he: 'Drag the target gene into the plasmid, then build the steps of making a modified plant. Pick an example to change the gene. Drag, or select then click a box.', award: null,
      ex: [{ id: 'bt', gene: 'gene Bt', vi: 'ngô Bt kháng sâu', en: 'Bt maize (pest resistance)', prodVi: 'ngô kháng sâu', prodEn: 'pest-resistant maize' }, { id: 'carot', gene: 'gene β-carotene', vi: 'lúa vàng', en: 'golden rice', prodVi: 'lúa vàng chứa β-carotene', prodEn: 'golden rice with β-carotene' }, { id: 'virus', gene: 'gene kháng virus', vi: 'đu đủ kháng virus', en: 'virus-resistant papaya', prodVi: 'đu đủ kháng virus', prodEn: 'virus-resistant papaya' }],
      deliverVi: 'Đưa thể truyền vào tế bào mô sẹo của cây', deliverEn: 'Deliver the vector into the plant’s callus cells', growVi: 'Nuôi tế bào sinh trưởng thành cây biến đổi gene', growEn: 'Grow the cells into a modified plant' });
  } };
  SIMS['w48-animal'] = { vi: 'Tạo vật nuôi chuyển gene (Hình 48.2)', en: 'Making transgenic livestock (Figure 48.2)', intro: '', fn(body) {
    return transWidget(body, { fig: 'Hình 48.2', hv: 'Kéo gene đích vào plasmid rồi dựng các bước tạo động vật chuyển gene. Chọn mục đích để đổi sản phẩm. Mô hình khái niệm, không có thao tác thực tế.', he: 'Drag the target gene into the plasmid and build the steps of making a transgenic animal. Pick an aim to change the product. A concept model, no real procedure.',
      ex: [{ id: 'milk', gene: 'gene protein thuốc', vi: 'dê cho sữa có protein làm thuốc', en: 'goat milk with a drug protein', prodVi: 'sữa có protein làm thuốc sinh học', prodEn: 'milk with a biopharmaceutical protein' }, { id: 'growth', gene: 'gene tăng trưởng', vi: 'vật nuôi lớn nhanh', en: 'fast-growing livestock', prodVi: 'vật nuôi tăng tốc độ sinh trưởng', prodEn: 'faster-growing livestock' }, { id: 'resist', gene: 'gene kháng bệnh', vi: 'vật nuôi kháng bệnh', en: 'disease-resistant livestock', prodVi: 'vật nuôi tăng khả năng kháng bệnh', prodEn: 'disease-resistant livestock' }],
      deliverVi: 'Cài gene đích của thể truyền vào trứng đã thụ tinh để tạo phôi chuyển gene', deliverEn: 'Insert the target gene into a fertilised egg to make a transgenic embryo', growVi: 'Phôi phát triển thành động vật chuyển gene', growEn: 'The embryo develops into a transgenic animal' });
  } };

  /* W48.3 – thuốc sinh học và liệu pháp gene */
  SIMS['w48-med'] = { vi: 'Y tế: thuốc sinh học và liệu pháp gene', en: 'Medicine: biopharmaceuticals and gene therapy', intro: '', fn(body) {
    const lab = shell(body, 'Phần 1: kéo sản phẩm vào bệnh phù hợp. Phần 2: dựng đúng thứ tự sơ đồ liệu pháp gene (Hình 48.3).', 'Part 1: drag each product to the matching disease. Part 2: build the gene-therapy scheme of Figure 48.3 in order.', '<div data-a></div><hr><div data-b></div><p class="chl-note">' + NOTE48 + '</p>');
    const C = (id, z, vi, en) => ({ id, z, vi, en, why: ['Theo ví dụ trong bài.', 'As in the lesson’s examples.'] });
    sortGame($('[data-a]', lab), { hv: '', he: '', zones: [{ id: 'an', vi: 'Thiếu máu', en: 'Anaemia' }, { id: 'di', vi: 'Đái tháo đường', en: 'Diabetes' }, { id: 'co', vi: 'COVID-19', en: 'COVID-19' }], cards: [C('a', 'an', 'Erythropoietin', 'Erythropoietin'), C('b', 'di', 'Insulin', 'Insulin'), C('c', 'co', 'Vaccine mRNA', 'mRNA vaccine')] });
    seqGame($('[data-b]', lab), { hv: 'Liệu pháp gene cho bệnh u xơ nang: bốn bước.', he: 'Gene therapy for cystic fibrosis: four steps.', seed: 5, steps: [{ id: 'cells', vi: 'Lấy tế bào từ người bệnh', en: 'Take cells from the patient' }, { id: 'virus', vi: 'Gene lành được chuyển vào virus; virus nhiễm vào tế bào', en: 'A healthy gene is put in a virus; the virus infects the cells' }, { id: 'fixed', vi: 'Gene bình thường cài vào NST: tế bào đã sửa', en: 'The normal gene joins the chromosome: corrected cells' }, { id: 'back', vi: 'Đưa tế bào trở lại cơ thể', en: 'Return the cells to the body' }] });
    return {};
  } };

  /* W48.4 – pháp y: so sánh dấu vết DNA (dữ liệu giả lập, hư cấu) */
  SIMS['w48-forensic'] = { vi: 'Pháp y: so sánh dấu vết DNA', en: 'Forensics: comparing DNA fingerprints', intro: '', fn(body) {
    const SUS = [['s1', 'Nghi phạm 1', 'Suspect 1'], ['s2', 'Nghi phạm 2', 'Suspect 2'], ['s3', 'Nghi phạm 3', 'Suspect 3']];
    const S = { cur: null, k: 5 };
    const lab = shell(body, 'Kéo thẻ nghi phạm vào ô “so sánh” cạnh cột hiện trường để so thẳng hàng. Dữ liệu HOÀN TOÀN giả lập, hư cấu; ứng dụng không nhận DNA thật và không xác định danh tính thật.', 'Drag a suspect card into the “compare” box next to the scene lane to line them up. All data are SIMULATED and fictional; the app accepts no real DNA and identifies no real person.',
      '<div class="chl-row">' + SUS.map((s) => chip('sp-' + s[0], pr(s[1], s[2]), s[1] + ' / ' + s[2])).join('') + zone('cmp', '<span class="chl-zlab">' + pr('So sánh', 'Compare') + '</span>', 'Ô so sánh / Compare box') + '</div>' + ctl('k', 'Số vạch dùng để so (mở rộng)', 'Bands used for comparison (extension)', 2, 5, 1, 5) + '<div data-out></div><div class="chl-row" data-ans>' + SUS.map((s) => btn('data-a="' + s[0] + '"', 'Thủ phạm có thể là ' + s[1].toLowerCase(), 'Culprit may be ' + s[2].toLowerCase())).join('') + '</div><p class="chl-status" data-st role="status" aria-live="polite"></p>', true);
    const P = { k: 5 }, st = $('[data-st]', lab);
    const draw = () => {
      const k = P.k, sc = FORENSIC.scene.slice(0, k), other = S.cur ? FORENSIC[S.cur].slice(0, k) : [], m = S.cur ? E.matchFP(sc, other, 0.03) : null;
      const lane = (x, pos, lbl) => gel(x, 24, 110, pos, 50) + tx(x + 25, 16, lbl[0], lbl[1]);
      let g = lane(20, sc, ['Hiện trường', 'Scene']);
      if (S.cur) { g += lane(120, other, SUS.find((s) => s[0] === S.cur).slice(1)); sc.forEach((p) => { g += '<line x1="70" x2="120" y1="' + (24 + 6 + p * 96 + 1.5) + '" y2="' + (24 + 6 + p * 96 + 1.5) + '" stroke="#e8590c" stroke-dasharray="3 3"/>'; }); }
      $('[data-out]', lab).innerHTML = '<svg class="chl-svg" viewBox="0 0 330 150" role="img" aria-label="' + aria('Bản điện di giả lập', 'Simulated electrophoresis') + '">' + g + (m ? tx(250, 70, m.match + '/' + Math.max(m.a, m.b) + ' vạch trùng', 'bands match') : tx(250, 70, 'Chọn một nghi phạm', 'Pick a suspect')) + '</svg>' + (m ? '<p class="chl-note">' + pr('Nếu chỉ dùng ' + k + ' vạch, khả năng một người không liên quan trùng ngẫu nhiên (mô hình, mỗi vạch có xác suất 30%) ≈ ' + nf(E.chanceMatch(10, k, 0.3) * 100, 2) + '%. Càng dùng nhiều vạch càng chắc chắn.', 'With only ' + k + ' bands, the chance that an unrelated person matches by luck (model, 30% per band) ≈ ' + nf(E.chanceMatch(10, k, 0.3) * 100, 2) + '%. More bands means more certainty.') + '</p>' : '');
    };
    dnd(lab, (id, zid) => { if (zid === 'cmp' && /^sp-/.test(id)) { S.cur = id.slice(3); draw(); } });
    bindCtl(lab, P, draw);
    lab.addEventListener('click', (e) => { const a = e.target.closest('[data-a]'); if (!a) return; const ok = a.dataset.a === 's2'; say(st, ok, ok ? 'Đúng: chỉ nghi phạm 2 có các vạch trùng hoàn toàn với hiện trường (trong dữ liệu hư cấu).' : 'Chưa đúng: có vạch không trùng. Hãy so từng nghi phạm.', ok ? 'Correct: only suspect 2 matches the scene on every band (fictional data).' : 'Not right: some bands do not match. Compare each suspect.'); if (ok && P.k >= 4) award('chl-phapy'); });
    draw(); return {};
  } };

  /* W48.5 – làm sạch môi trường và an toàn sinh học */
  SIMS['w48-clean'] = { vi: 'Làm sạch môi trường, an toàn sinh học', en: 'Clean-up and biosafety', intro: '', fn(body) {
    const S = { on: false, level: 1, t: 0 };
    const lab = shell(body, 'Kéo “chủng vi khuẩn phân giải” (giả định) vào vùng ô nhiễm rồi bấm “Tua nhanh” để xem độ ô nhiễm giảm (mô hình định tính). Sau đó phân loại các ứng dụng.', 'Drag the “degrading strain” (hypothetical) into the polluted zone and press “Fast-forward” to see pollution fall (qualitative model). Then sort the applications.',
      '<div class="chl-row">' + chip('bac', pr('Chủng vi khuẩn phân giải (giả định)', 'Degrading strain (hypothetical)'), 'chủng vi khuẩn / strain') + zone('oil', '<span class="chl-zlab">' + pr('Vùng ô nhiễm dầu', 'Oil-polluted zone') + '</span>', 'Vùng ô nhiễm / polluted zone') + btn('data-ff', 'Tua nhanh', 'Fast-forward') + btn('data-rs', 'Đặt lại', 'Reset') + '</div><div data-out></div><hr><div data-sort></div><p class="chl-note">' + NOTE48 + '</p>');
    const draw = () => { const w = Math.round(S.level * 100); $('[data-out]', lab).innerHTML = '<div class="chl-bar" style="height:70px"><div class="f" style="height:' + Math.max(4, w) + '%"><span>' + w + '%</span></div></div><p class="chl-note">' + pr('Độ ô nhiễm còn lại: ' + w + '%' + (S.on ? ' (có vi khuẩn)' : ' (chưa có vi khuẩn: gần như không đổi)'), 'Pollution left: ' + w + '%' + (S.on ? ' (strain present)' : ' (no strain: almost unchanged)')) + '</p>'; };
    dnd(lab, (id, zid) => { if (id === 'bac' && zid === 'oil') { S.on = true; draw(); } });
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-ff]')) { S.level = S.on ? S.level * 0.7 : S.level * 0.99; draw(); } else if (e.target.closest('[data-rs]')) { S.on = false; S.level = 1; draw(); } });
    const C = (id, z, vi, en) => ({ id, z, vi, en, why: ['Theo mục III của bài.', 'As in section III.'] });
    sortGame($('[data-sort]', lab), { hv: '', he: '', zones: [{ id: 'env', vi: 'Làm sạch môi trường', en: 'Environmental clean-up' }, { id: 'bio', vi: 'An toàn sinh học', en: 'Biosafety' }], cards: [C('a', 'env', 'Vi khuẩn phân giải xăng dầu', 'Bacteria that break down petrol'), C('b', 'env', 'Vi khuẩn xử lí chất thải công nghiệp', 'Bacteria treating industrial waste'), C('c', 'bio', 'Xác định vi khuẩn gây ngộ độc thực phẩm bằng dấu vết DNA', 'Identifying food-poisoning bacteria by DNA fingerprint'), C('d', 'bio', 'Phát hiện và loại bỏ tác nhân gây mất an toàn sinh học', 'Detecting and removing biosafety hazards')] });
    draw(); return {};
  } };

  /* W48.6 – cán cân lợi ích – rủi ro (Bảng 48.1) */
  SIMS['w48-risk'] = { vi: 'Cán cân lợi ích – rủi ro', en: 'The benefit–risk balance', intro: '', fn(body) {
    const lab = shell(body, 'Phần 1: kéo thẻ vào cột Lợi ích hoặc Rủi ro (theo cách nhóm diễn đạt lại Bảng 48.1). Phần 2: chọn một ứng dụng rồi kéo biện pháp giảm rủi ro vào ô “Biện pháp”.', 'Part 1: drag each card into Benefit or Risk (our rewording of Table 48.1). Part 2: pick an application and drag risk-reducing measures into the “Measures” box.', '<div data-a></div><hr><div data-b></div>');
    const C = (id, z, vi, en) => ({ id, z, vi, en, why: ['Xem Bảng 48.1.', 'See Table 48.1.'] });
    sortGame($('[data-a]', lab), { hv: '', he: '', zones: [{ id: 'be', vi: 'Lợi ích', en: 'Benefits' }, { id: 'ri', vi: 'Rủi ro', en: 'Risks' }], cards: [C('b1', 'be', 'Chưa có bằng chứng gây hại', 'No evidence of harm yet'), C('b2', 'be', 'Năng suất và chất lượng tốt', 'Better yield and quality'), C('b3', 'be', 'Vector thường không có sẵn trong tự nhiên', 'Vectors are usually not found in nature'), C('b4', 'be', 'Có biện pháp an toàn sinh học', 'Biosafety measures exist'), C('r1', 'ri', 'Ảnh hưởng của một số sản phẩm chưa biết rõ', 'Effects of some products are unknown'), C('r2', 'ri', 'Giảm đa dạng sinh học', 'Reduced biodiversity'), C('r3', 'ri', 'Cơ thể mang gene mới có thể thoát ra ngoài', 'Organisms with new genes may escape'), C('r4', 'ri', 'Nhiều nước chưa có quy định ghi nhãn', 'Many countries lack labelling rules')] });
    const B = $('[data-b]', lab), S = { app: 0, got: {} };
    const APPS = [['Cây biến đổi gene', 'Modified crop', 3], ['Vi khuẩn xử lí ô nhiễm', 'Pollution-treating bacteria', 3]], MEA = [['ms1', 'Đánh giá an toàn trước khi dùng', 'Safety assessment before use'], ['ms2', 'Ghi nhãn sản phẩm', 'Label products'], ['ms3', 'Kiểm soát phát tán ra môi trường', 'Control release into the environment'], ['ms4', 'Thử nghiệm kĩ và theo dõi lâu dài', 'Careful testing and long-term monitoring'], ['ms5', 'Giấu thông tin để tránh lo lắng', 'Hide information to avoid worry']];
    B.innerHTML = '<div class="chl-row">' + APPS.map((a, i) => btn('data-app="' + i + '"', a[0], a[1])).join('') + '</div><div class="chl-row" data-mea></div>' + zone('me', '<span class="chl-zlab">' + pr('Biện pháp', 'Measures') + '</span><span data-placed></span>', 'Ô biện pháp / Measures box') + '<p data-res></p><p class="chl-status" data-st role="status" aria-live="polite"></p>';
    const st = $('[data-st]', B), LV = [['thấp', 'low'], ['trung bình', 'medium'], ['cao', 'high']];
    const draw = () => { $$('[data-app]', B).forEach((b) => b.classList.toggle('is-on', +b.dataset.app === S.app)); $('[data-mea]', B).innerHTML = MEA.filter((m) => !S.got[m[0]]).map((m) => chip('m-' + m[0], pr(m[1], m[2]), m[1] + ' / ' + m[2])).join(''); $('[data-placed]', B).innerHTML = MEA.filter((m) => S.got[m[0]]).map((m) => '<span class="chl-note" style="display:block">✓ ' + pr(m[1], m[2]) + '</span>').join(''); const good = Object.keys(S.got).filter((k) => k !== 'ms5').length, lv = Math.max(0, 2 - Math.floor(good / 2)); $('[data-res]', B).innerHTML = pr('Mức rủi ro còn lại (định tính): <b>' + LV[lv][0] + '</b>.', 'Remaining risk (qualitative): <b>' + LV[lv][1] + '</b>.'); };
    dnd(B, (id, zid) => { if (zid !== 'me' || !/^m-/.test(id)) return; const k = id.slice(2); if (k === 'ms5') { say(st, false, 'Giấu thông tin trái với nguyên tắc minh bạch của đạo đức sinh học.', 'Hiding information goes against bioethics’ principle of transparency.'); return; } S.got[k] = true; say(st, true, 'Đã thêm biện pháp.', 'Measure added.'); draw(); });
    B.addEventListener('click', (e) => { const a = e.target.closest('[data-app]'); if (a) { S.app = +a.dataset.app; S.got = {}; draw(); } });
    draw(); return {};
  } };

  /* W48.7 – tìm hiểu địa phương (chỉ lưu trong trình duyệt này) */
  SIMS['w48-local'] = { vi: 'Sản phẩm công nghệ di truyền ở địa phương', en: 'Genetic-technology products locally', intro: '', fn(body) {
    const KEY = 'local48', get = () => store.get(KEY, { rows: [], note: '' });
    const lab = shell(body, 'Ghi lại sản phẩm em tìm được bằng nguồn công khai (sách báo, trang web chính thống). Dữ liệu chỉ lưu trong trình duyệt này, không gửi đi đâu; không nhập thông tin cá nhân.', 'Record products you found from public sources. Data stay in this browser only and are not sent anywhere; do not enter personal information.',
      '<div class="chl-wrap" data-t></div><div class="chl-row"><input data-f="n" maxlength="50" placeholder="Tên sản phẩm" aria-label="Tên sản phẩm / Product" style="min-height:44px"><input data-f="d" maxlength="40" placeholder="Lĩnh vực" aria-label="Lĩnh vực / Field" style="min-height:44px"><input data-f="o" maxlength="50" placeholder="Nguồn gốc" aria-label="Nguồn gốc / Origin" style="min-height:44px"><input data-f="b" maxlength="60" placeholder="Lợi ích" aria-label="Lợi ích / Benefit" style="min-height:44px"><input data-f="r" maxlength="60" placeholder="Rủi ro" aria-label="Rủi ro / Risk" style="min-height:44px"><input data-f="s" maxlength="60" placeholder="Nguồn tin" aria-label="Nguồn tin / Source" style="min-height:44px">' + btn('data-add', 'Thêm', 'Add') + btn('data-clear', 'Xoá hết', 'Clear') + '</div><label>' + pr('Ghi chú / áp phích dạng văn bản', 'Notes / poster text') + '<br><textarea data-note rows="4" maxlength="800" style="width:100%"></textarea></label><p class="chl-status" data-st role="status" aria-live="polite"></p>');
    const st = $('[data-st]', lab);
    const draw = () => { const d = get(); $('[data-t]', lab).innerHTML = d.rows.length ? '<table><tr>' + ['Sản phẩm', 'Lĩnh vực', 'Nguồn gốc', 'Lợi ích', 'Rủi ro', 'Nguồn'].map((h) => '<th>' + h + '</th>').join('') + '</tr>' + d.rows.map((r) => '<tr>' + ['n', 'd', 'o', 'b', 'r', 's'].map((k) => '<td>' + esc(r[k] || '') + '</td>').join('') + '</tr>').join('') + '</table>' : '<p class="chl-note">' + pr('Chưa có dòng nào.', 'No rows yet.') + '</p>'; $('[data-note]', lab).value = d.note || ''; };
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-add]')) { const r = {}; $$('[data-f]', lab).forEach((i) => { r[i.dataset.f] = i.value.trim(); i.value = ''; }); if (!r.n) { say(st, false, 'Nhập ít nhất tên sản phẩm.', 'Enter at least a product name.'); return; } const d = get(); d.rows.push(r); store.set(KEY, d); say(st, true, 'Đã thêm.', 'Added.'); draw(); } else if (e.target.closest('[data-clear]')) { store.set(KEY, { rows: [], note: '' }); draw(); } });
    lab.addEventListener('input', (e) => { if (e.target.matches('[data-note]')) { const d = get(); d.note = e.target.value; store.set(KEY, d); } });
    draw(); return {};
  } };

  /* ======================================================================
     8. WIDGET BÀI 49 – CHỌN LỌC
     ====================================================================== */
  const NEUTRAL = pr('Mô hình khoa học về quần thể sinh vật; không dùng để đánh giá con người.', 'A scientific model of populations; not for judging people.');
  const CC = (id, z, vi, en, wv, we) => ({ id, z, vi, en, why: [wv || 'Theo nội dung bài.', we || 'As in the lesson.'] });
  const EPOCH_NAMES = { eoc: ['Eocene', 'Eocene'], oli: ['Oligocene', 'Oligocene'], mio: ['Miocene', 'Miocene'], plio: ['Pliocene', 'Pliocene'], plei: ['Pleistocene – nay', 'Pleistocene – today'] };
  SIMS['w49-horse'] = { vi: 'Tiến hoá của ngựa theo thời gian (Hình 49.1)', en: 'Horse evolution through time (Figure 49.1)', intro: '', fn(body) {
    const P = { t: 55 };
    const lab = shell(body, 'Kéo thanh thời gian (triệu năm trước). Ranh giới các thời kì đọc gần đúng từ hình, cần kiểm tra với sách.', 'Drag the time bar (million years ago). Epoch limits are read approximately from the figure; check with the book.',
      ctl('t', 'Thời điểm (triệu năm trước)', 'Time (million years ago)', 0, 55, 1, 55) + '<p data-o></p><div data-s></div><p class="chl-note">' + pr('Hình mô tả sự thay đổi qua các thời kì, không có nghĩa “cao hơn” hay “thấp hơn”.', 'The figure shows change across epochs, not “higher” or “lower”.') + '</p>', true);
    const draw = () => { const id = E.epochAt(P.t), e = E.horseEpochs.find((x) => x.id === id), k = E.horseEpochs.indexOf(e); $('[data-o]', lab).innerHTML = pr('Thời kì: <b>' + EPOCH_NAMES[id][0] + '</b> (khoảng ' + e.from + '–' + e.to + ' triệu năm trước)', 'Epoch: <b>' + EPOCH_NAMES[id][1] + '</b> (about ' + e.from + '–' + e.to + ' Mya)');
      $('[data-s]', lab).innerHTML = '<svg class="chl-svg" viewBox="0 0 330 70" role="img" aria-label="' + aria('Thời kì thứ ' + (k + 1) + ' trong 5', 'Epoch ' + (k + 1) + ' of 5') + '">' + E.horseEpochs.map((x, i) => '<rect x="' + (10 + i * 62) + '" y="10" width="58" height="34" rx="6" fill="' + (i === k ? '#ffd8a8' : '#e7f5ff') + '" stroke="#14224a" stroke-width="' + (i === k ? 3 : 1) + '"/><text x="' + (39 + i * 62) + '" y="31" text-anchor="middle" font-size="9">' + EPOCH_NAMES[x.id][0].split(' ')[0] + '</text>').join('') + '</svg>'; };
    bindCtl(lab, P, draw); draw(); return {};
  } };
  SIMS['w49-mustard'] = { vi: 'Chọn lọc nhân tạo ở họ cải', en: 'Artificial selection in the mustard family', intro: '', fn(body) {
    const lab = shell(body, 'Kéo mỗi giống rau vào bộ phận mà người trồng đã chọn giữ lại qua nhiều thế hệ.', 'Drag each vegetable to the part that growers kept selecting over generations.', '<div data-a></div>');
    sortGame($('[data-a]', lab), { hv: '', he: '', zones: [{ id: 'leaf', vi: 'Lá', en: 'Leaves' }, { id: 'flow', vi: 'Hoa', en: 'Flowers' }, { id: 'stem', vi: 'Thân', en: 'Stem' }, { id: 'bud', vi: 'Chồi bên', en: 'Side buds' }], cards: [CC('a', 'leaf', 'Cải bắp', 'Cabbage'), CC('b', 'flow', 'Súp lơ', 'Cauliflower'), CC('c', 'stem', 'Su hào', 'Kohlrabi'), CC('d', 'bud', 'Cải Brussels', 'Brussels sprouts')] });
    return {};
  } };
  SIMS['w49-breed'] = { vi: 'Chọn lọc nhân tạo qua nhiều thế hệ', en: 'Artificial selection over generations', intro: '', fn(body) {
    const P = { keep: 20, h2: 0.5 };
    const lab = shell(body, 'Mỗi lần bấm là một thế hệ: giữ lại phần trăm cá thể có tính trạng lớn nhất để làm giống. Thử đổi tỉ lệ giữ lại và hệ số di truyền (mở rộng).', 'Each press is one generation: keep the top percent of individuals as parents. Try changing the kept share and the heritability (extension).',
      ctl('keep', 'Tỉ lệ giữ lại làm giống (%)', 'Share kept as parents (%)', 5, 50, 5, 20) + ctl('h2', 'Hệ số di truyền h² (mở rộng)', 'Heritability h² (extension)', 0, 1, 0.1, 0.5) + '<div class="chl-row">' + btn('data-gen', 'Thế hệ tiếp theo', 'Next generation', 'chl-btn--pri') + btn('data-rs', 'Đặt lại', 'Reset') + '</div><div data-o></div><p class="chl-status" data-st role="status" aria-live="polite"></p><p class="chl-note">' + pr('Số liệu gà trong sách: ' + E.BOOK_CHICKEN.map((x) => x.y + ': ' + x.g + ' g').join('; ') + ' → gấp ' + gp(E.ratio(E.BOOK_CHICKEN[2].g, E.BOOK_CHICKEN[0].g), 1) + ' lần (kiểm tra với sách).', 'Chicken data in the book: ' + E.BOOK_CHICKEN.map((x) => x.y + ': ' + x.g + ' g').join('; ') + ' → ' + gp(E.ratio(E.BOOK_CHICKEN[2].g, E.BOOK_CHICKEN[0].g), 1) + ' times (check with the book).') + '</p>', true);
    const st = $('[data-st]', lab); let r, pop, hist;
    const reset = () => { r = E.rng(21); pop = E.normalPop(200, 100, 10, r); hist = [E.mean(pop)]; };
    const draw = () => { const m0 = hist[0]; $('[data-o]', lab).innerHTML = lineChart([{ n: 'trung bình / mean', v: hist.map((m) => (m - 80) / 120) }], { ymax: 1, label: 'Trung bình tính trạng qua thế hệ', xl: 'thế hệ / generation' }) + '<p class="chl-note">' + pr('Trung bình: ' + gp(hist[hist.length - 1], 1) + ' (ban đầu ' + gp(m0, 1) + '). Trục tung quy đổi (giá trị − 80)/120.', 'Mean: ' + gp(hist[hist.length - 1], 1) + ' (start ' + gp(m0, 1) + '). The y-axis is rescaled as (value − 80)/120.') + '</p>'; };
    bindCtl(lab, P, () => {});
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-gen]')) { const keep = E.topIdx(pop, P.keep / 100); pop = E.breed(pop, keep, P.h2, 200, r); hist.push(E.mean(pop)); draw(); if (hist.length > 8 && hist[hist.length - 1] > hist[0] + 10) { say(st, true, 'Giữ chọn đều đặn làm trung bình tính trạng dịch chuyển: đó là chọn lọc nhân tạo.', 'Steady selection shifts the trait mean: that is artificial selection.'); award('chl-chongiong'); } } else if (e.target.closest('[data-rs]')) { reset(); say(st, null, ''); draw(); } });
    reset(); draw(); return {};
  } };
  SIMS['w49-moth'] = { vi: 'Chọn lọc tự nhiên: bướm đêm', en: 'Natural selection: peppered moth', intro: '', fn(body) {
    const P = { pol: 0.8, s: 0.3 };
    const lab = shell(body, 'Đổi mức ô nhiễm (thân cây sẫm) và sức ép chọn lọc để xem tần số allele màu sẫm thay đổi qua 40 thế hệ. Mô hình đơn giản hoá.', 'Change the pollution level (dark trunks) and selection pressure to see the dark-allele frequency over 40 generations. A simplified model.',
      ctl('pol', 'Mức ô nhiễm (0 = sạch, 1 = rất bẩn)', 'Pollution (0 = clean, 1 = very dirty)', 0, 1, 0.1, 0.8) + ctl('s', 'Sức ép chọn lọc s (mở rộng)', 'Selection pressure s (extension)', 0.05, 0.6, 0.05, 0.3) + '<div data-o></div><p class="chl-status" data-st role="status" aria-live="polite"></p><p class="chl-note">' + NEUTRAL + '</p>', true);
    const st = $('[data-st]', lab);
    const draw = () => { const h = E.mothRun(0.1, P.pol, P.s, 40), f = h[40]; $('[data-o]', lab).innerHTML = lineChart([{ n: 'allele sẫm / dark allele', v: h }], { label: 'Tần số allele màu sẫm' }) + popDots(f, 100, 4, 'Quần thể sau 40 thế hệ'); say(st, null, 'Tần số allele sẫm: ' + gp(h[0]) + ' → ' + gp(f) + '.', 'Dark allele frequency: ' + gp(h[0]) + ' → ' + gp(f) + '.'); if (f > 0.6 && P.pol >= 0.7) award('chl-tienhoa'); };
    bindCtl(lab, P, draw); draw(); return {};
  } };
  SIMS['w49-drug'] = { vi: 'Chọn lọc và tính kháng thuốc', en: 'Selection and drug resistance', intro: '', fn(body) {
    const P = { dose: 0.8, cost: 0.05 };
    const lab = shell(body, 'Mô hình khái niệm về một quần thể vi khuẩn giả định: chỉ ra vì sao dùng thuốc không đúng làm tăng tỉ lệ cá thể kháng. Không phải hướng dẫn dùng thuốc.', 'A concept model of a hypothetical bacterial population: it shows why misuse of a drug raises the share of resistant individuals. Not medical advice.',
      ctl('dose', 'Mức áp lực của thuốc (mô hình)', 'Drug pressure (model)', 0, 1, 0.1, 0.8) + ctl('cost', 'Cái giá của tính kháng (mở rộng)', 'Cost of resistance (extension)', 0, 0.3, 0.05, 0.05) + '<div data-o></div>', true);
    const draw = () => { const mk = (d) => { const h = [0.01]; for (let i = 0; i < 30; i++) h.push(E.drugStep(h[i], d, P.cost)); return h; }; $('[data-o]', lab).innerHTML = lineChart([{ n: 'áp lực này / this', v: mk(P.dose) }, { n: 'không thuốc / none', v: mk(0) }], { label: 'Tỉ lệ cá thể kháng qua 30 thế hệ' }) + '<p class="chl-note">' + pr('Quần thể bắt đầu với 1% cá thể kháng. Khi có áp lực thuốc, tỉ lệ kháng tăng; khi không có thì không tăng.', 'The population starts with 1% resistant individuals. With drug pressure the share rises; without it, it does not.') + '</p>'; };
    bindCtl(lab, P, draw); draw(); return {};
  } };
  SIMS['w49-compare'] = { vi: 'So sánh chọn lọc nhân tạo và tự nhiên', en: 'Artificial vs natural selection', intro: '', fn(body) {
    const lab = shell(body, 'Kéo mỗi đặc điểm vào cột phù hợp.', 'Drag each feature to the matching column.', '<div data-a></div>');
    sortGame($('[data-a]', lab), { hv: '', he: '', zones: [{ id: 'art', vi: 'Chọn lọc nhân tạo', en: 'Artificial selection' }, { id: 'nat', vi: 'Chọn lọc tự nhiên', en: 'Natural selection' }], cards: [CC('a', 'art', 'Do con người chọn giữ lại', 'Kept by humans'), CC('b', 'art', 'Tạo giống vật nuôi, cây trồng', 'Produces breeds and crop varieties'), CC('c', 'nat', 'Do điều kiện môi trường tác động', 'Driven by environmental conditions'), CC('d', 'nat', 'Cá thể phù hợp để lại nhiều con hơn', 'Better-suited individuals leave more offspring')] });
    return {};
  } };

  /* ======================================================================
     9. WIDGET BÀI 50 – CƠ CHẾ TIẾN HOÁ
     ====================================================================== */
  SIMS['w50-giraffe'] = { vi: 'Hai cách giải thích: Lamarck và Darwin', en: 'Two explanations: Lamarck and Darwin', intro: '', fn(body) {
    const lab = shell(body, 'So sánh hai mô hình qua các thế hệ. Mô hình Lamarck chỉ để minh hoạ quan điểm lịch sử; khoa học hiện đại không ủng hộ việc tính trạng tập nhiễm di truyền được.', 'Compare two models across generations. The Lamarck model only illustrates a historical view; modern science does not support inheritance of acquired traits.', '<div class="chl-row">' + btn('data-gen', 'Thế hệ tiếp theo', 'Next generation', 'chl-btn--pri') + btn('data-rs', 'Đặt lại', 'Reset') + '</div><div data-o></div>', true);
    let r, A, B, ha, hb;
    const reset = () => { r = E.rng(8); A = E.normalPop(150, 100, 8, r); B = A.slice(); ha = [E.mean(A)]; hb = [E.mean(B)]; };
    const draw = () => { $('[data-o]', lab).innerHTML = lineChart([{ n: 'Darwin: biến dị + chọn lọc', v: ha.map((m) => (m - 90) / 60) }, { n: 'Lamarck (lịch sử)', v: hb.map((m) => (m - 90) / 60) }], { label: 'Chiều dài cổ trung bình' }) + '<p class="chl-note">' + pr('Mô hình Darwin: có biến dị di truyền sẵn, môi trường chọn cá thể có lợi. Mô hình Lamarck: cho rằng cố gắng vươn cổ làm cổ dài ra rồi truyền lại.', 'Darwin model: heritable variation exists, the environment selects the advantageous. Lamarck model: assumes stretching lengthens the neck and is passed on.') + '</p>'; };
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-gen]')) { A = E.breed(A, E.topIdx(A, 0.3), 0.6, 150, r); B = E.normalPop(150, E.mean(B) + 3, 8, r); ha.push(E.mean(A)); hb.push(E.mean(B)); draw(); } else if (e.target.closest('[data-rs]')) { reset(); draw(); } });
    reset(); draw(); return {};
  } };
  SIMS['w50-time'] = { vi: 'Thang thời gian tiến hoá', en: 'The timescale of evolution', intro: '', fn(body) {
    const EV = [['earth', 'Trái Đất hình thành', 'Earth forms'], ['chem', 'Tiến hoá hoá học', 'Chemical evolution'], ['prokaryote', 'Sinh vật nhân sơ', 'Prokaryotes'], ['eukaryote', 'Sinh vật nhân thực', 'Eukaryotes'], ['multicell', 'Sinh vật đa bào', 'Multicellular life'], ['animals', 'Động vật', 'Animals'], ['humanGenus', 'Chi Homo', 'Genus Homo'], ['sapiens', 'Homo sapiens', 'Homo sapiens']];
    const P = {}; let mode = 'linear';
    const lab = shell(body, 'Xem các mốc theo thang tuyến tính hoặc thang logarit. Mốc là tham số giả định, trừ khi sách nêu rõ (kiểm tra).', 'View milestones on a linear or logarithmic scale. Dates are assumed parameters unless the book states them (check).', '<div class="chl-row">' + btn('data-m="linear"', 'Tuyến tính', 'Linear', 'is-on') + btn('data-m="log"', 'Logarit', 'Log') + '</div><div data-o></div>', true);
    const draw = () => { const g = EV.map((e, i) => { const f = E.timeFrac(E.TIME[e[0]], mode), x = 12 + f * 300; return '<circle cx="' + x + '" cy="' + (30 + (i % 2) * 30) + '" r="4" fill="#1971c2"/><text x="' + x + '" y="' + (22 + (i % 2) * 44) + '" text-anchor="middle" font-size="8">' + e[1] + '</text>'; }).join(''); $('[data-o]', lab).innerHTML = '<svg class="chl-svg" viewBox="0 0 330 100" role="img" aria-label="' + aria('Thang thời gian ' + mode, 'Timeline ' + mode) + '"><line x1="12" y1="45" x2="312" y2="45" stroke="#14224a"/>' + g + '</svg>'; $$('[data-m]', lab).forEach((b) => b.classList.toggle('is-on', b.dataset.m === mode)); };
    lab.addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) { mode = b.dataset.m; draw(); } });
    draw(); return {};
  } };
  /* mô phỏng các nhân tố tiến hoá lên tần số allele */
  function evoLab(body, o) {
    const P = Object.assign({ p0: 0.5, mu: 0, m: 0, s: 0, N: 1000, seed: 3 }, o.def || {});
    const lab = shell(body, o.hv, o.he, (o.ctls || []).join('') + '<div class="chl-row">' + btn('data-go', 'Chạy 50 thế hệ', 'Run 50 generations', 'chl-btn--pri') + btn('data-rr', 'Chạy lại với hạt giống khác', 'Re-run with another seed') + '</div><div data-o></div><p class="chl-note">' + NEUTRAL + '</p>', true);
    const run = () => { const hs = []; for (let k = 0; k < (o.runs || 1); k++) hs.push(E.run(P.p0, { mu: P.mu, nu: 0, m: P.m, pm: 0.5, s: P.s, N: P.N }, 50, P.seed + k * 17)); $('[data-o]', lab).innerHTML = lineChart(hs.map((h, k) => ({ n: (o.runs > 1 ? 'lần ' + (k + 1) : 'tần số A / freq. A'), v: h })), { label: 'Tần số allele A qua 50 thế hệ' }); };
    bindCtl(lab, P, () => {});
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-go]')) run(); else if (e.target.closest('[data-rr]')) { P.seed += 101; run(); } });
    run(); return { P };
  }
  SIMS['w50-source'] = { vi: 'Nhân tố tiến hoá làm đổi tần số allele', en: 'Evolutionary factors change allele frequency', intro: '', fn(body) {
    return evoLab(body, { hv: 'Bật từng nhân tố (đột biến, di–nhập gene, chọn lọc, kích thước quần thể) và xem tần số allele A. Mô hình đơn giản hoá.', he: 'Switch on each factor (mutation, gene flow, selection, population size) and watch allele A. A simplified model.', def: { p0: 0.3, s: 0.1, N: 500 },
      ctls: [ctl('mu', 'Tốc độ đột biến A→a', 'Mutation rate A→a', 0, 0.05, 0.005, 0), ctl('m', 'Tỉ lệ di–nhập gene', 'Gene flow rate', 0, 0.2, 0.01, 0), ctl('s', 'Sức ép chọn lọc chống allele a', 'Selection against allele a', 0, 0.5, 0.05, 0.1), ctl('N', 'Kích thước quần thể N', 'Population size N', 10, 1000, 10, 500)] });
  } };
  SIMS['w50-lab'] = { vi: 'Phòng thí nghiệm ảo: biến động di truyền', en: 'Virtual lab: genetic drift', intro: '', fn(body) {
    return evoLab(body, { runs: 4, hv: 'Quần thể nhỏ: tần số allele dao động ngẫu nhiên. Đổi N rồi so 4 lần chạy (mở rộng, ngoài SGK).', he: 'Small populations: allele frequency fluctuates by chance. Change N and compare 4 runs (extension, beyond the textbook).', def: { N: 20 }, ctls: [ctl('N', 'Kích thước quần thể N', 'Population size N', 10, 1000, 10, 20)] });
  } };
  SIMS['w50-tree'] = { vi: 'Cách li và hình thành loài mới', en: 'Isolation and the origin of new species', intro: '', fn(body) {
    const T = { nodes: [{ id: 0, parent: null, t: 0 }] }; let tt = 0;
    const lab = shell(body, 'Chọn một nhánh rồi bấm “Cách li”: quần thể tách làm hai nhánh. Cây dưới đây chỉ là mô hình khái niệm, không có “nhánh cao hơn”.', 'Pick a branch and press “Isolate”: the population splits into two branches. The tree is a concept model, with no “higher” branch.', '<div data-leaves class="chl-row"></div><div class="chl-row">' + btn('data-sp', 'Cách li', 'Isolate', 'chl-btn--pri') + btn('data-rs', 'Đặt lại', 'Reset') + '</div><div data-o></div>');
    let sel = 0;
    const draw = () => { const lv = E.leaves(T); if (!lv.some((x) => x.id === sel)) sel = lv[0].id; $('[data-leaves]', lab).innerHTML = lv.map((x) => btn('data-l="' + x.id + '"', 'Quần thể ' + (x.id + 1), 'Population ' + (x.id + 1), x.id === sel ? 'is-on' : '')).join(''); const pos = {}; let c = 0; lv.forEach((x) => { pos[x.id] = 20 + c++ * (290 / Math.max(1, lv.length)); }); const y = (n) => 120 - n.t * 20, f = (n) => { if (pos[n.id] != null) return pos[n.id]; const kids = T.nodes.filter((k) => k.parent === n.id).map(f); return kids.reduce((a, b) => a + b, 0) / kids.length; }; $('[data-o]', lab).innerHTML = '<svg class="chl-svg" viewBox="0 0 330 130" role="img" aria-label="' + aria('Cây có ' + lv.length + ' nhánh', 'Tree with ' + lv.length + ' branches') + '">' + T.nodes.filter((n) => n.parent !== null).map((n) => { const p = T.nodes[n.parent]; return '<line x1="' + f(p) + '" y1="' + y(p) + '" x2="' + f(n) + '" y2="' + y(n) + '" stroke="#14224a" stroke-width="2"/>'; }).join('') + lv.map((n) => '<circle cx="' + f(n) + '" cy="' + y(n) + '" r="5" fill="' + (n.id === sel ? '#e8590c' : '#1971c2') + '"/>').join('') + '</svg><p class="chl-note">' + pr('Số nhánh hiện có: ' + lv.length, 'Branches now: ' + lv.length) + '</p>'; };
    lab.addEventListener('click', (e) => { const l = e.target.closest('[data-l]'); if (l) { sel = +l.dataset.l; draw(); } else if (e.target.closest('[data-sp]')) { if (tt < 5) { tt++; E.speciate(T, sel, tt); draw(); } } else if (e.target.closest('[data-rs]')) { T.nodes = [{ id: 0, parent: null, t: 0 }]; tt = 0; sel = 0; draw(); } });
    draw(); return {};
  } };
  SIMS['w50-sum'] = { vi: 'Tổng kết các nhân tố tiến hoá', en: 'Summary of evolutionary factors', intro: '', fn(body) {
    const lab = shell(body, 'Kéo mỗi mô tả vào nhân tố tiến hoá tương ứng.', 'Drag each description to the matching evolutionary factor.', '<div data-a></div>');
    sortGame($('[data-a]', lab), { hv: '', he: '', zones: [{ id: 'mut', vi: 'Đột biến', en: 'Mutation' }, { id: 'sel', vi: 'Chọn lọc tự nhiên', en: 'Natural selection' }, { id: 'flow', vi: 'Di–nhập gene', en: 'Gene flow' }, { id: 'drift', vi: 'Biến động ngẫu nhiên', en: 'Genetic drift' }], cards: [CC('a', 'mut', 'Tạo allele mới', 'Creates new alleles'), CC('b', 'sel', 'Cá thể thích nghi để lại nhiều con hơn', 'Better-suited individuals leave more offspring'), CC('c', 'flow', 'Allele chuyển giữa các quần thể', 'Alleles move between populations'), CC('d', 'drift', 'Tần số allele thay đổi ngẫu nhiên, rõ ở quần thể nhỏ', 'Allele frequency changes by chance, clearer in small populations')] });
    return {};
  } };

  /* ======================================================================
     10. WIDGET BÀI 51 – PHÁT SINH VÀ PHÁT TRIỂN SỰ SỐNG
     ====================================================================== */
  SIMS['w51-chem'] = { vi: 'Tiến hoá hoá học: thứ tự các chất', en: 'Chemical evolution: order of substances', intro: '', fn(body) {
    const lab = shell(body, 'Kéo các chất vào ba tầng: chất vô cơ đơn giản → chất hữu cơ đơn giản → chất hữu cơ phức tạp. Thứ tự các chất cụ thể cần kiểm tra với Hình 51.1.', 'Drag substances into three tiers: simple inorganic → simple organic → complex organic. Check the exact order against Figure 51.1.', '<div data-a></div>');
    const T = (id, z, vi, en) => CC(id, z, vi, en, 'Theo sơ đồ tiến hoá hoá học.', 'As in the chemical-evolution scheme.');
    sortGame($('[data-a]', lab), { hv: '', he: '', zones: [{ id: 'inorg', vi: 'Vô cơ đơn giản', en: 'Simple inorganic' }, { id: 'simple', vi: 'Hữu cơ đơn giản', en: 'Simple organic' }, { id: 'complex', vi: 'Hữu cơ phức tạp', en: 'Complex organic' }], cards: [T('a', 'inorg', 'CH₄, NH₃, H₂O', 'CH₄, NH₃, H₂O'), T('b', 'simple', 'Amino acid', 'Amino acids'), T('c', 'simple', 'Nucleotide', 'Nucleotides'), T('d', 'complex', 'Protein', 'Proteins'), T('e', 'complex', 'Acid nucleic (DNA, RNA)', 'Nucleic acids (DNA, RNA)')] });
    return {};
  } };
  SIMS['w51-pre'] = { vi: 'Tế bào nguyên thuỷ', en: 'Protocells', intro: '', fn(body) {
    const lab = shell(body, 'Phân loại đặc điểm nào đã có ở tế bào nguyên thuỷ giả định và đặc điểm nào chỉ xuất hiện về sau. Đây là giả thuyết khoa học.', 'Sort which features a hypothetical protocell had and which appeared later. This is a scientific hypothesis.', '<div data-a></div>');
    sortGame($('[data-a]', lab), { hv: '', he: '', zones: [{ id: 'has', vi: 'Có thể đã có', en: 'May have had' }, { id: 'late', vi: 'Xuất hiện về sau', en: 'Appeared later' }], cards: [CC('a', 'has', 'Màng bao lớp lipid', 'A lipid membrane'), CC('b', 'has', 'Trao đổi chất đơn giản', 'Simple metabolism'), CC('c', 'late', 'Nhân có màng', 'A membrane-bound nucleus'), CC('d', 'late', 'Cơ thể đa bào', 'A multicellular body')] });
    return {};
  } };
  SIMS['w51-euk'] = { vi: 'Nguồn gốc tế bào nhân thực (mở rộng)', en: 'Origin of eukaryotic cells (extension)', intro: '', fn(body) {
    const lab = shell(body, 'Mở rộng ngoài SGK: dựng thứ tự giả thuyết nội cộng sinh.', 'Extension beyond the textbook: build the order of the endosymbiosis hypothesis.', '<div data-a></div>', true);
    seqGame($('[data-a]', lab), { hv: '', he: '', seed: 9, steps: [{ id: 'a', vi: 'Tế bào nhân sơ lớn', en: 'A large prokaryotic cell' }, { id: 'b', vi: 'Nuốt một tế bào nhỏ hơn mà không tiêu hoá', en: 'Engulfs a smaller cell without digesting it' }, { id: 'c', vi: 'Hai bên cùng tồn tại và phụ thuộc nhau', en: 'The two persist and depend on each other' }, { id: 'd', vi: 'Tế bào nhỏ trở thành bào quan', en: 'The smaller cell becomes an organelle' }] });
    return {};
  } };
  SIMS['w51-kingdom'] = { vi: 'Các giới sinh vật', en: 'Kingdoms of life', intro: '', fn(body) {
    const lab = shell(body, 'Kéo mỗi nhóm vào đặc điểm tế bào của nó.', 'Drag each group to its cell type.', '<div data-a></div>');
    sortGame($('[data-a]', lab), { hv: '', he: '', zones: [{ id: 'pro', vi: 'Nhân sơ', en: 'Prokaryotic' }, { id: 'euk', vi: 'Nhân thực', en: 'Eukaryotic' }], cards: [CC('a', 'pro', 'Vi khuẩn', 'Bacteria'), CC('b', 'euk', 'Nấm', 'Fungi'), CC('c', 'euk', 'Thực vật', 'Plants'), CC('d', 'euk', 'Động vật', 'Animals')] });
    return {};
  } };
  SIMS['w51-timeline'] = { vi: 'Lịch sử sự sống theo thang thời gian', en: 'History of life on a timescale', intro: '', fn(body) {
    const EV = [['earth', 'Trái Đất', 'Earth'], ['chem', 'Hoá học', 'Chemical'], ['protocell', 'Nguyên thuỷ', 'Protocell'], ['prokaryote', 'Nhân sơ', 'Prokaryote'], ['eukaryote', 'Nhân thực', 'Eukaryote'], ['multicell', 'Đa bào', 'Multicell'], ['animals', 'Động vật', 'Animals'], ['sapiens', 'H. sapiens', 'H. sapiens']];
    const P = { t: 4540 };
    const lab = shell(body, 'Kéo thanh để chọn thời điểm; xem những gì đã xuất hiện. Mốc là tham số giả định, cần kiểm tra với Hình 51.4.', 'Drag the bar to pick a time; see what has appeared. Dates are assumed parameters; check against Figure 51.4.', ctl('t', 'Thời điểm (triệu năm trước)', 'Time (million years ago)', 0, 4540, 10, 4540) + '<div data-o></div>', true);
    const draw = () => { const done = EV.filter((e) => E.TIME[e[0]] >= P.t); $('[data-o]', lab).innerHTML = '<svg class="chl-svg" viewBox="0 0 330 70" role="img" aria-label="' + aria('Đã xuất hiện ' + done.length + ' mốc', done.length + ' milestones so far') + '"><line x1="10" y1="30" x2="320" y2="30" stroke="#14224a"/>' + EV.map((e) => { const x = 10 + E.timeFrac(E.TIME[e[0]], 'log', 4540) * 310, on = E.TIME[e[0]] >= P.t; return '<circle cx="' + x + '" cy="30" r="5" fill="' + (on ? '#1971c2' : '#fff') + '" stroke="#14224a"/>'; }).join('') + '</svg><p class="chl-note">' + pr('Đã xuất hiện: ' + (done.map((e) => e[1]).join(', ') || 'chưa có'), 'Appeared: ' + (done.map((e) => e[2]).join(', ') || 'none yet')) + '</p>'; };
    bindCtl(lab, P, draw); draw(); return {};
  } };
  SIMS['w51-human'] = { vi: 'Các nhóm người cổ và người hiện đại', en: 'Hominin groups', intro: '', fn(body) {
    const NAMES = { aus: ['Australopithecus', 'Australopithecus'], hab: ['Homo habilis', 'Homo habilis'], ere: ['Homo erectus', 'Homo erectus'], nea: ['Homo neanderthalensis', 'Homo neanderthalensis'], sap: ['Homo sapiens', 'Homo sapiens'] };
    const H = E.HOMO.filter((x) => x.from != null), P = { t: 2 }, seen = {};
    const lab = shell(body, 'Chọn thời điểm; các khoảng thời gian cùng tồn tại được tô đậm. Đây là thang thời gian, không phải “bậc thang tiến bộ”; các khoảng đọc từ hình cần kiểm tra.', 'Pick a time; groups existing at that time are highlighted. This is a timescale, not a “ladder of progress”; ranges read from the figure need checking.', ctl('t', 'Thời điểm (triệu năm trước)', 'Time (million years ago)', 0, 8, 0.1, 2) + '<div data-o></div><p class="chl-note">' + NEUTRAL + '</p>', true);
    const draw = () => { const on = H.filter((x) => P.t <= x.from && P.t >= x.to); on.forEach((x) => { seen[x.id] = 1; }); $('[data-o]', lab).innerHTML = '<svg class="chl-svg" viewBox="0 0 330 ' + (H.length * 22 + 10) + '" role="img" aria-label="' + aria('Có ' + on.length + ' nhóm tồn tại', on.length + ' groups existing') + '">' + H.map((x, i) => { const x0 = 10 + (1 - x.from / 8) * 300, x1 = 10 + (1 - Math.max(0, x.to) / 8) * 300, a = on.includes(x); return '<rect x="' + x0 + '" y="' + (6 + i * 22) + '" width="' + Math.max(3, x1 - x0) + '" height="14" rx="4" fill="' + (a ? '#e8590c' : '#a5d8ff') + '" stroke="#14224a"/><text x="12" y="' + (17 + i * 22) + '" font-size="8.5" fill="#14224a">' + NAMES[x.id][0] + '</text>'; }).join('') + '</svg><p class="chl-note">' + pr('Cùng tồn tại ở thời điểm này: ' + (on.map((x) => NAMES[x.id][0]).join(', ') || 'không có trong dữ liệu'), 'Existing together now: ' + (on.map((x) => NAMES[x.id][1]).join(', ') || 'none in the data')) + '</p>'; if (Object.keys(seen).length >= 4) award('chl-cosinh'); };
    bindCtl(lab, P, draw); draw(); return {};
  } };
  SIMS['w51-miller'] = { vi: 'Thí nghiệm Miller–Urey (mô hình định tính)', en: 'Miller–Urey experiment (qualitative model)', intro: '', fn(body) {
    const P = { t: 6 }, C = { gases: ['CH4', 'NH3', 'H2', 'H2O'], spark: true, heat: true, condenser: true };
    const G = [['CH4', 'CH₄'], ['NH3', 'NH₃'], ['H2', 'H₂'], ['H2O', 'H₂O']];
    const lab = shell(body, 'Bật tắt các điều kiện của mô hình để xem lượng chất hữu cơ đơn giản tạo ra (định tính, không có số liệu thật). Không phải hướng dẫn thí nghiệm.', 'Toggle the model’s conditions to see how much simple organic matter forms (qualitative, no real data). Not lab instructions.',
      '<div class="chl-row">' + G.map((g) => '<label class="chl-ctl"><input type="checkbox" data-g="' + g[0] + '" checked> ' + g[1] + '</label>').join('') + '<label class="chl-ctl"><input type="checkbox" data-c="spark" checked> ' + pr('Tia lửa điện', 'Spark') + '</label><label class="chl-ctl"><input type="checkbox" data-c="heat" checked> ' + pr('Đun nóng', 'Heating') + '</label><label class="chl-ctl"><input type="checkbox" data-c="condenser" checked> ' + pr('Bộ ngưng tụ', 'Condenser') + '</label></div>' + ctl('t', 'Thời gian (ngày, mô hình)', 'Time (days, model)', 0, 14, 1, 6) + '<div data-o></div>', true);
    const draw = () => { const r = E.miller(C, P.t), w = Math.round(r.collected * 100); $('[data-o]', lab).innerHTML = '<div class="chl-bar" style="height:70px"><div class="f" style="height:' + Math.max(3, w) + '%"><span>' + w + '%</span></div></div><p class="chl-note">' + pr(r.need ? 'Đủ điều kiện: chất hữu cơ đơn giản tích tụ theo thời gian.' : 'Thiếu điều kiện trong mô hình: gần như không tạo được chất hữu cơ.', r.need ? 'Conditions met: simple organic matter accumulates over time.' : 'A condition is missing in the model: almost no organic matter forms.') + '</p>'; };
    lab.addEventListener('change', (e) => { const g = e.target.dataset.g, c = e.target.dataset.c; if (g) { C.gases = e.target.checked ? C.gases.concat(g) : C.gases.filter((x) => x !== g); } else if (c) C[c] = e.target.checked; draw(); });
    bindCtl(lab, P, draw); draw(); return {};
  } };
  SIMS['w51-lab'] = { vi: 'Ôn tập: dòng thời gian của sự sống', en: 'Review: the timeline of life', intro: '', fn(body) {
    const lab = shell(body, 'Dựng đúng thứ tự các sự kiện từ xưa đến nay.', 'Build the right order of events from oldest to newest.', '<div data-a></div>');
    seqGame($('[data-a]', lab), { hv: '', he: '', seed: 13, steps: [{ id: 'a', vi: 'Tiến hoá hoá học', en: 'Chemical evolution' }, { id: 'b', vi: 'Tế bào nguyên thuỷ', en: 'Protocells' }, { id: 'c', vi: 'Sinh vật nhân sơ', en: 'Prokaryotes' }, { id: 'd', vi: 'Sinh vật nhân thực', en: 'Eukaryotes' }, { id: 'e', vi: 'Sinh vật đa bào', en: 'Multicellular organisms' }] });
    return {};
  } };

  /* ======================================================================
     11. HOÀN THIỆN SÁCH: ÔN TẬP SINH HỌC BÀI 36–51, THUẬT NGỮ CUỐI SÁCH, BẢNG PHIÊN ÂM
         (thuật ngữ: chỉ ghi tên, ý chính viết lại ngắn bằng lời nhóm và số trang sách; đọc từ bản scan, ô nào mờ ghi “kiểm tra”)
     ====================================================================== */
  const BOOK_GLOSS = [ // [thuật ngữ, ý chính (nhóm viết lại), trang sách]
    ['Allele kiểu dại', 'allele phổ biến nhất trong quần thể', 178], ['An toàn sinh học', 'biện pháp quản lí giữ an toàn cho môi trường và sức khoẻ', 207], ['Ảnh ảo', 'ảnh không hứng được trên màn', 43], ['Ánh sáng đơn sắc', 'ánh sáng một màu, không bị tán sắc qua lăng kính', 36], ['Ánh sáng trắng', 'hỗn hợp nhiều ánh sáng đơn sắc từ đỏ đến tím', 35], ['Ảnh thật', 'ảnh hứng được trên màn', 43],
    ['Biến dị di truyền', 'khác biệt giữa các cá thể do gene hoặc DNA', 188],
    ['Cảm ứng điện từ', 'xuất hiện dòng điện trong cuộn dây kín khi từ thông biến thiên', 67], ['Chất bán dẫn', 'dẫn điện mức trung bình giữa dẫn điện và cách điện', 101], ['Công nghệ di truyền', 'quy trình dùng DNA tái tổ hợp để đổi kiểu gene, kiểu hình', 207], ['Cổ khuẩn (Archaea)', 'sinh vật đơn bào nhân sơ, một lãnh giới cùng với vi khuẩn', 220], ['Chiết suất', 'tỉ số tốc độ ánh sáng trong chân không và trong môi trường', 28], ['Chromatid', 'một trong hai bản sao của NST sau nhân đôi, nối ở tâm động', 182], ['Công (cơ học)', 'lực nhân quãng đường dịch chuyển theo hướng lực', 21], ['Công nghiệp silicate', 'sản xuất gốm sứ, xi măng, thuỷ tinh từ hợp chất silicon', 151], ['Công suất', 'tốc độ thực hiện công', 23], ['Công suất điện định mức', 'công suất thiết bị tiêu thụ khi hoạt động bình thường', 65], ['Cộng sinh', 'quan hệ hỗ trợ có lợi cho cả hai loài', 221], ['Cơ năng', 'tổng động năng và thế năng của vật', 18],
    ['Dòng điện xoay chiều', 'dòng điện luân phiên đổi chiều, biến thiên tuần hoàn', 67], ['Đặc điểm thích nghi', 'đặc điểm giúp cơ thể sống sót, sinh sản trong môi trường đặc thù', 211], ['Đoạn mạch nối tiếp', 'cực cuối linh kiện này nối cực đầu linh kiện kia', 60], ['Đoạn mạch song song', 'các linh kiện chung điểm đầu và điểm cuối', 61], ['Đuy-ra (duralumin)', 'hợp kim nhôm với đồng, manganese, magnesium…, nhẹ và bền', 97],
    ['Hấp phụ', 'hút phân tử, ion của chất khác lên bề mặt', 100], ['Hệ gene', 'toàn bộ vật chất di truyền của một cá thể hoặc virus', 166],
    ['Kỉ', 'đơn vị thời gian địa chất, hàng triệu đến hàng chục triệu năm', 211], ['Khúc xạ ánh sáng', 'tia sáng bị gãy khúc ở mặt phân cách hai môi trường', 6],
    ['Lăng kính', 'khối trong suốt giới hạn bởi hai mặt phẳng không song song', 34], ['Liệu pháp gene', 'đưa gene lành vào cơ thể để chữa rối loạn do sai hỏng gene', 208],
    ['Mức bội thể', 'số bộ NST đơn bội trong tế bào', 192],
    ['Noãn nguyên bào', 'tế bào mầm trong buồng trứng, sinh ra noãn bào bậc 1', 190], ['Noãn bào bậc 1 (2n)', 'do noãn nguyên bào giảm phân, dừng ở kì đầu giảm phân I', 190], ['Noãn bào bậc 2 (n kép)', 'do noãn bào bậc 1 giảm phân, dừng ở kì giữa giảm phân II', 190],
    ['Phản xạ toàn phần', 'phản xạ toàn bộ tia tới ở mặt phân cách hai môi trường', 6],
    ['Tán sắc ánh sáng', 'tách chùm sáng không đơn sắc thành các chùm đơn sắc', 35], ['Tần số allele', 'tỉ lệ một allele trên tổng số allele của gene đó', 216], ['Tần số kiểu gene', 'tỉ lệ cá thể mang một kiểu gene trong quần thể', 216], ['Tế bào mẹ đại bào tử (2n)', 'tế bào ở lá noãn của thực vật hạt kín, giảm phân tạo đại bào tử', 188], ['Than cốc', 'chất rắn từ chưng luyện than mỡ, nhiều carbon, dùng luyện kim', 98], ['Thấu kính', 'khối trong suốt giới hạn bởi hai mặt cong hoặc một cong một phẳng', 7], ['Thể đột biến', 'cơ thể mang allele đột biến biểu hiện ra kiểu hình', 179], ['Thể truyền (vector)', 'phân tử DNA từ plasmid hoặc virus để mang DNA đích vào tế bào chủ', 207], ['Thể truyền tái tổ hợp', 'thể truyền đã cài đoạn DNA mang gene đích', 207],
    ['Vỏ Trái Đất', 'lớp vỏ cứng ngoài cùng, dày khoảng 5 km (đáy đại dương) đến 70 km (lục địa)', 146]
  ];
  const BOOK_PHONETIC = [ // [tên gốc, phiên âm, trang]; ô nào nhìn mờ trên bản scan ghi chú “kiểm tra”
    ['Bessel', 'Bét-sen', 49], ['Charles Darwin', 'Sác-lơ Đác-uyn', 215], ['Charles Goodyear', 'Sác-lơ Gút-đi-ơ', 101], ['Down', 'Đao', 200], ['Francis Crick', 'Prăng-xích Cờ-rích', 167], ['Friedrich Wöhler', 'Phri-đrích Vô-lơ', 104], ['Georg Simon Ohm', 'Geo Si-môn Ôm', 56], ['Gregor Johann Mendel', 'Grê-gô Giô-han Men-đen', 159], ['Harold Urey', 'Harâu-Uruây', 223, 'kiểm tra'], ['Jacob Berzelius', 'Gia-cốp Bơ-giê-li-ớt', 104], ['James Watson', 'Giêm Oát-xơn', 167], ['Jean-Baptiste Lamarck', 'Giăng Báp-tít-tơ La-mác', 214], ['Johannes Heinrich Matthaei', 'Jô-han Hai-rích Mát-ta-ê', 174, 'kiểm tra'], ['Johansen', 'Giô-han-xen', 169], ['Klinefelter', 'Clai-phen-tơ', 200], ['Marshall Warren Nirenberg', 'Mác-san oa-ren Ni-ren-bớc', 174], ['Stanley Miller', 'Xtanlây-Milơ', 223, 'kiểm tra'], ['Silbermann', 'Si-bơ-man', 47], ['Thomas Hunt Morgan', 'Thô-mát Hănt Moóc-gan', 194, 'kiểm tra'], ['Turner', 'Tớc-nơ', 202], ['William Wood', 'Uy-li-am Út', 97]
  ];
  const fold = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

  /* Ôn tập Sinh học Bài 36–51: bảng kéo thả di truyền → biến dị → chọn lọc → tiến hoá → phát sinh sự sống */
  SIMS['w6-review'] = { vi: 'Ôn tập Sinh học: từ di truyền đến tiến hoá', en: 'Biology review: from heredity to evolution', intro: '', fn(body) {
    const lab = shell(body, 'Kéo mỗi khái niệm vào mạch kiến thức đúng của nó (Bài 36–51).', 'Drag each concept into its strand of knowledge (Lessons 36–51).', '<div data-a></div>');
    const R = (id, z, vi, en) => CC(id, z, vi, en, 'Xem lại bài tương ứng.', 'Review the matching lesson.');
    sortGame($('[data-a]', lab), { hv: '', he: '', zones: [{ id: 'gen', vi: 'Di truyền', en: 'Heredity' }, { id: 'var', vi: 'Biến dị', en: 'Variation' }, { id: 'sel', vi: 'Chọn lọc, tiến hoá', en: 'Selection, evolution' }, { id: 'life', vi: 'Phát sinh sự sống', en: 'Origin of life' }], cards: [R('a', 'gen', 'Quy luật phân li của Mendel', 'Mendel’s law of segregation'), R('b', 'gen', 'Gene nằm trên nhiễm sắc thể', 'Genes lie on chromosomes'), R('c', 'var', 'Đột biến gene', 'Gene mutation'), R('d', 'var', 'Đột biến nhiễm sắc thể', 'Chromosomal mutation'), R('e', 'sel', 'Chọn lọc tự nhiên', 'Natural selection'), R('f', 'sel', 'Tần số allele thay đổi qua thế hệ', 'Allele frequency changes across generations'), R('g', 'life', 'Tiến hoá hoá học', 'Chemical evolution'), R('h', 'life', 'Thí nghiệm Miller–Urey', 'The Miller–Urey experiment')] });
    return {};
  } };
  /* Bài kiểm tra cuối kì ngẫu nhiên lấy từ ngân hàng câu hỏi của các bài Sinh học */
  SIMS['w6-test'] = { vi: 'Kiểm tra tổng hợp Sinh học (ngẫu nhiên)', en: 'Random biology end-term test', intro: '', fn(body) {
    const lab = shell(body, 'Mỗi lần bấm “Đề mới” lấy 10 câu ngẫu nhiên từ các bài Sinh học đã có trong sách điện tử. Chọn đáp án rồi bấm “Chấm điểm”.', 'Each “New test” draws 10 random questions from the biology lessons in this e-book. Choose answers, then press “Grade”.', '<div class="chl-row">' + btn('data-new', 'Đề mới', 'New test', 'chl-btn--pri') + btn('data-grade', 'Chấm điểm', 'Grade') + '</div><div data-q></div><p class="chl-status" data-st role="status" aria-live="polite"></p>');
    const st = $('[data-st]', lab); let Q = [], ans = {}, seed = 1;
    const bank = () => { const b = []; for (let n = 36; n <= 51; n++) { const l = D.lessons['khtn9-bai' + n]; if (!l) continue; l.pages.forEach((pg) => pg.blocks.forEach((bl) => { if (bl.t === 'quiz') bl.items.forEach((it) => b.push({ n, it })); })); } return b; };
    const mk = () => { const b = bank(); seed = (seed * 7919 + Date.now()) % 100000; Q = shuffle(b, seed).slice(0, Math.min(10, b.length)); ans = {}; draw(); say(st, null, b.length ? '' : 'Chưa có câu hỏi nào.', 'No questions yet.'); };
    const draw = () => { $('[data-q]', lab).innerHTML = Q.map((x, i) => '<fieldset class="chl-q"><legend>' + (i + 1) + '. ' + pr(x.it.vi, x.it.en) + ' <small>(Bài ' + x.n + ')</small></legend>' + x.it.options.map((o, k) => '<label style="display:block;min-height:36px"><input type="radio" name="q' + i + '" data-q="' + i + '" value="' + k + '"> ' + pr(o.vi, o.en) + '</label>').join('') + '</fieldset>').join(''); };
    lab.addEventListener('change', (e) => { if (e.target.dataset.q != null) ans[e.target.dataset.q] = +e.target.value; });
    lab.addEventListener('click', (e) => { if (e.target.closest('[data-new]')) mk(); else if (e.target.closest('[data-grade]')) { let ok = 0; Q.forEach((x, i) => { if (ans[i] === x.it.answer) ok++; }); say(st, ok >= Math.ceil(Q.length * 0.5), 'Đúng ' + ok + '/' + Q.length + ' câu. Xem lại các bài có câu sai.', 'Correct ' + ok + '/' + Q.length + '. Review the lessons of the wrong answers.'); } });
    mk(); return {};
  } };
  /* Tra cứu: thuật ngữ cuối sách + bảng phiên âm, có ô tìm kiếm (không dấu cũng được) */
  SIMS['w6-lookup'] = { vi: 'Tra cứu thuật ngữ và phiên âm cuối sách', en: 'End-of-book terms and transliteration lookup', intro: '', fn(body) {
    const lab = shell(body, 'Gõ để tìm (có dấu hay không dấu đều được). Ý chính do nhóm viết lại ngắn; xem định nghĩa đầy đủ ở trang sách ghi bên cạnh. Ô “kiểm tra” là chữ mờ trên bản scan.', 'Type to search (with or without accents). Meanings are our own short rewording; see the full definition on the book page shown. “Kiểm tra” marks text that is unclear on the scan.', '<label>' + pr('Tìm', 'Search') + ' <input data-s type="search" maxlength="40" style="min-height:44px" aria-label="Tìm / Search"></label><div class="chl-wrap" data-o></div>');
    const draw = (q) => { const f = fold(q), g = BOOK_GLOSS.filter((r) => !f || fold(r[0] + ' ' + r[1]).includes(f)), p = BOOK_PHONETIC.filter((r) => !f || fold(r[0] + ' ' + r[1]).includes(f)); $('[data-o]', lab).innerHTML = '<h4>' + pr('Giải thích thuật ngữ (' + g.length + ')', 'Term notes (' + g.length + ')') + '</h4><table><tr><th>Thuật ngữ</th><th>Ý chính</th><th>Trang</th></tr>' + g.map((r) => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + r[2] + '</td></tr>').join('') + '</table><h4>' + pr('Bảng tra cứu phiên âm (' + p.length + ')', 'Transliteration table (' + p.length + ')') + '</h4><table><tr><th>Tên gốc</th><th>Phiên âm</th><th>Trang</th></tr>' + p.map((r) => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + (r[3] ? ' <em>(' + r[3] + ')</em>' : '') + '</td><td>' + r[2] + '</td></tr>').join('') + '</table>'; };
    lab.addEventListener('input', (e) => { if (e.target.matches('[data-s]')) draw(e.target.value); });
    draw(''); return {};
  } };

  D.lessons['khtn9-on-sinh'] = {
    gradeId: 9, number: 'ÔT', book: 'Khoa học tự nhiên 9', title: { vi: 'Ôn tập Sinh học (Bài 36–51)', en: 'Biology review (Lessons 36–51)' }, topic: TOPIC14, spreadLabels: ['Ôn tập'],
    pages: [{ number: 224, blocks: [{ t: 'banner' }, GOALS([['Hệ thống hoá kiến thức từ di truyền, biến dị đến tiến hoá và phát sinh sự sống.', 'Tie together heredity, variation, evolution and the origin of life.']]), H2('I', 'Bảng kéo thả tổng hợp', 'Drag-and-drop overview'), SIM('w6-review'), H2('II', 'Kiểm tra tổng hợp', 'Mixed test'), SIM('w6-test')] }]
  };
  D.lessons['khtn9-tra-cuu'] = {
    gradeId: 9, number: 'TC', book: 'Khoa học tự nhiên 9', title: { vi: 'Thuật ngữ và bảng tra cứu phiên âm cuối sách', en: 'End-of-book terms and transliteration table' }, topic: TOPIC14, spreadLabels: ['Tra cứu'],
    pages: [{ number: 227, blocks: [{ t: 'banner' }, P('Trang này tập hợp tên thuật ngữ, trang sách và bảng phiên âm ở cuối sách. Ý chính của thuật ngữ do nhóm viết lại ngắn; hãy đối chiếu định nghĩa đầy đủ trong sách in.', 'This page collects the end-of-book terms, their book pages and the transliteration table. Meanings are short rewordings by our team; check the printed book for full definitions.'), SIM('w6-lookup')] }]
  };

  /* ======================================================================
     12. ĐĂNG KÝ, DANH MỤC, KIỂM TRA CHÉO, XUẤT API
     ====================================================================== */
  window.LabSims = window.LabSims || {};
  Object.keys(SIMS).forEach((k) => { if (!window.LabSims[k]) window.LabSims[k] = SIMS[k]; });

  (function patchCatalog() {
    const g = (D.grades || []).find((x) => x.slug === 'khtn-9'); if (!g || !g.topics) return;
    let t13 = g.topics.find((x) => /Chương XIII\./.test(x.vi || ''));
    if (!t13) { t13 = { vi: 'Chương XIII. Di truyền học với con người và đời sống', en: 'Chapter XIII. Human genetics and everyday life', lessons: [] }; g.topics.push(t13); }
    if (!t13.lessons.some((l) => l.content === 'khtn9-bai48')) t13.lessons.push({ slug: 'bai-48', number: '48', vi: 'Ứng dụng công nghệ di truyền vào đời sống', en: 'Applications of genetic technology in life', content: 'khtn9-bai48' });
    let t14 = g.topics.find((x) => /Chương XIV\./.test(x.vi || ''));
    if (!t14) { t14 = { vi: 'Chương XIV. Tiến hoá', en: 'Chapter XIV. Evolution', lessons: [] }; g.topics.push(t14); }
    [['49', 'Khái niệm tiến hoá và các hình thức chọn lọc', 'The concept of evolution and forms of selection'], ['50', 'Cơ chế tiến hoá', 'Mechanisms of evolution'], ['51', 'Sự phát sinh và phát triển sự sống', 'Origin and development of life']].forEach((x) => { if (!t14.lessons.some((l) => l.content === 'khtn9-bai' + x[0])) t14.lessons.push({ slug: 'bai-' + x[0], number: x[0], vi: x[1], en: x[2], content: 'khtn9-bai' + x[0] }); });
    [['on-sinh', 'ÔT', 'Ôn tập Sinh học (Bài 36–51)', 'Biology review (Lessons 36–51)'], ['tra-cuu', 'TC', 'Thuật ngữ và bảng tra cứu phiên âm', 'Terms and transliteration table']].forEach((x) => { if (!t14.lessons.some((l) => l.content === 'khtn9-' + x[0])) t14.lessons.push({ slug: x[0], number: x[1], vi: x[2], en: x[3], content: 'khtn9-' + x[0] }); });
  })();

  /* kiểm tra chéo danh mục Bài 1–51: báo thiếu / trùng / thiếu nội dung */
  const catalogReport = () => {
    const g = (D.grades || []).find((x) => x.slug === 'khtn-9'), rep = { missing: [], duplicate: [], noContent: [] }; if (!g) return rep;
    const seen = {}; g.topics.forEach((t) => t.lessons.forEach((l) => { if (/^\d+$/.test(String(l.number))) { if (seen[l.number]) rep.duplicate.push(l.number); seen[l.number] = 1; } if (l.content && !D.lessons[l.content]) rep.noContent.push(l.content); }));
    for (let i = 1; i <= 51; i++) if (!seen[i]) rep.missing.push(i);
    return rep;
  };

  const failures = E.selfTest();
  if (failures.length && window.console) console.warn('[chromo-lab17] selfTest thất bại:', failures);
  window.ChromoLab17 = {
    engine: E, sims: SIMS, version: 'dot17', catalogReport,
    data: { glossary: BOOK_GLOSS, phonetic: BOOK_PHONETIC },
    hooks: {
      addFactor: 'Thêm nhân tố tiến hoá: mở rộng E.generation (tham số mới) rồi thêm thanh trượt trong evoLab (widget w50-source).',
      addTransgenic: 'Thêm ví dụ sinh vật chuyển gene: thêm một phần tử vào mảng ex của w48-trans hoặc w48-animal (id, gene, vi, en, prodVi, prodEn).',
      addHominin: 'Thêm nhóm người cổ: thêm dòng vào E.HOMO (from, to theo triệu năm, đánh dấu “kiểm tra”) và tên vào NAMES trong w51-human.',
      addTerm: 'Thêm thuật ngữ cuối sách: thêm vào BOOK_GLOSS hoặc BOOK_PHONETIC.'
    }
  };
})();

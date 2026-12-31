/* ==========================================================================
   PHIÊN DỊCH HAI CHIỀU VIỆT – ANH bằng THƯ VIỆN CÂU CÓ SẴN (Luyện nói, "Nói để dịch").
   Toàn hàm thuần: không gọi mạng, không lưu gì, không bịa bản dịch. Không có câu thì trả ok = false.
   Kiểm thử: tests/phien-dich.test.mjs. Màn hình: js/noi-de-dich.js.
   Câu trong thư viện: { en, vi, vai: 'em' | 'thay' }. Cách nói khác và câu cho thay số: js/data/cau-lop.js.
   ========================================================================== */
(function () {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;

  /* ---------- Số ---------- */
  const VI1 = { 'một': 1, 'hai': 2, 'ba': 3, 'bốn': 4, 'năm': 5, 'sáu': 6, 'bảy': 7, 'bẩy': 7, 'tám': 8, 'chín': 9 };
  const VI_CUOI = Object.assign({ 'mốt': 1, 'tư': 4, 'lăm': 5, 'nhăm': 5 }, VI1);
  const EN1 = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
  const EN10 = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
  /* Đọc một số tiếng Việt bắt đầu ở vị trí i. Trả [giá trị, số từ đã dùng] hoặc null. */
  function soVi(w, i, tram) {
    if (tram && w[i] === 'một' && w[i + 1] === 'trăm') {
      let n = 100, k = 2;
      if ((w[i + k] === 'linh' || w[i + k] === 'lẻ') && VI1[w[i + k + 1]]) return [n + VI1[w[i + k + 1]], k + 2];
      const s = soVi(w, i + k, false); if (s && s[0] >= 10) { n += s[0]; k += s[1]; }
      return [n, k];
    }
    if (w[i] === 'mười') { const d = w[i + 1]; return VI_CUOI[d] && d !== 'mốt' && d !== 'năm' ? [10 + VI_CUOI[d], 2] : [10, 1]; }
    const a = VI1[w[i]]; if (!a) return null;
    if (a >= 2 && (w[i + 1] === 'mươi' || w[i + 1] === 'mười')) { const d = VI_CUOI[w[i + 2]]; return d ? [a * 10 + d, 3] : [a * 10, 2]; }
    if (a >= 2 && (w[i + 1] === 'mốt' || w[i + 1] === 'lăm' || w[i + 1] === 'tư')) return [a * 10 + VI_CUOI[w[i + 1]], 2];
    return [a, 1];
  }
  function soEn(w, i) {
    const nho = (j) => { if (EN10[w[j]]) { const d = EN1[w[j + 1]]; return d >= 1 && d <= 9 ? [EN10[w[j]] + d, 2] : [EN10[w[j]], 1]; } return EN1[w[j]] !== undefined ? [EN1[w[j]], 1] : null; };
    if ((w[i] === 'one' || w[i] === 'a' || w[i] === '1') && w[i + 1] === 'hundred') { let k = 2; const v = w[i + 2] === 'and' ? nho(i + 3) : nho(i + 2); if (v && v[0] > 0) k += v[1] + (w[i + 2] === 'and' ? 1 : 0); return [100 + (v ? v[0] : 0), k]; }
    return nho(i);
  }
  function doiSo(w, en) {
    const r = [];
    for (let i = 0; i < w.length;) {
      let s = en ? soEn(w, i) : soVi(w, i, true);
      if (!en && w[i] === 'không' && /^(số|bằng)$/.test(w[i - 1] || '')) s = [0, 1];   /* "số không", "bằng không"; còn lại "không" là phủ định */
      if (s) { r.push(String(s[0])); i += s[1]; } else { r.push(w[i]); i++; }
    }
    return r;
  }

  /* ---------- Chuẩn hoá ---------- */
  const GON = { "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "can't": 'can not', cannot: 'can not', "won't": 'will not', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "couldn't": 'could not', "shouldn't": 'should not', "haven't": 'have not', "hasn't": 'has not', "let's": 'let us', "i'm": 'i am', "what's": 'what is', "who's": 'who is', "that's": 'that is', "it's": 'it is', "time's": 'time is', "where's": 'where is', "there's": 'there is', okay: 'ok', colour: 'color', favourite: 'favorite' };
  /* Một kiểu đặt dấu: hoà = hòa, khoẻ = khỏe, thuỷ = thủy; kĩ = kỹ. Vẫn giữ nguyên dấu tiếng Việt. */
  const DAU = [['òa', 'oà'], ['óa', 'oá'], ['ỏa', 'oả'], ['õa', 'oã'], ['ọa', 'oạ'], ['òe', 'oè'], ['óe', 'oé'], ['ỏe', 'oẻ'], ['õe', 'oẽ'], ['ọe', 'oẹ'], ['ùy', 'uỳ'], ['úy', 'uý'], ['ủy', 'uỷ'], ['ũy', 'uỹ'], ['ụy', 'uỵ']];
  const VIY = { 'kĩ': 'kỹ', 'kí': 'ký', 'lí': 'lý', 'bẩy': 'bảy' };
  const tach = (s) => String(s || '').normalize('NFC').toLowerCase().replace(/[’‘`]/g, "'");
  function tuEn(s) {
    const w = tach(s).replace(/[^a-z0-9'\s]/g, ' ').split(/\s+/).map((x) => x.replace(/^'+|'+$/g, '')).filter(Boolean), r = [];
    w.forEach((x) => { const g = GON[x] || x.replace(/'(re|ve|ll|d)$/, (m, k) => ({ re: ' are', ve: ' have', ll: ' will', d: ' would' })[k]); g.split(' ').forEach((y) => r.push(y)); });
    return doiSo(r, true);
  }
  function tuVi(s) {
    let w = tach(s).replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean).map((x) => { DAU.forEach((d) => { if (x.endsWith(d[0])) x = x.slice(0, -2) + d[1]; }); return VIY[x] || x; });
    w = doiSo(w, false);
    /* "thầy" và "cô" coi như một: câu có sẵn viết "thầy/cô" */
    return w.map((x) => (x === 'thầy' || x === 'cô' ? 'thầycô' : x)).filter((x, i, a) => !(x === 'thầycô' && a[i - 1] === x));
  }
  const DEM_VI = new Set(['ạ', 'nhé', 'nào', 'ơi', 'đi']);
  function boDem(w, lang) {
    const r = w.slice();
    if (lang === 'vi') while (r.length > 1 && DEM_VI.has(r[r.length - 1])) r.pop();
    else while (r.length > 1 && r[r.length - 1] === 'please') r.pop();
    return r;
  }
  const chuan = (s, lang) => boDem(lang === 'vi' ? tuVi(s) : tuEn(s), lang).join(' ');

  /* Khoá lỏng cho câu tiếng Việt: bỏ lời gọi và lời mời ở đầu câu, vì "Mời bạn ngồi xuống", "Các em ngồi xuống đi", "Ngồi xuống" là một ý.
     Thầy cô: bỏ "mời, hãy, bây giờ" và "các em, em, các bạn, bạn, cả lớp". Học sinh: chỉ bỏ "dạ, thưa cô, cô ơi" (chữ "em" là người nói, phải giữ). */
  const GOI = { thay: /^(?:(?:mời|hãy|nào|bây giờ|giờ|rồi) |(?:tất cả )?(?:các em học sinh|các em|các bạn|các con|cả lớp|lớp mình|em|bạn|con)(?! nào)(?: ơi| hãy)? )/, em: /^(?:dạ|vâng|ạ|thưa thầycô|thầycô ơi|bạn ơi) / };
  function long(k, vai) { let x = k.replace(/ giáo khoa(?= |$)/g, '').replace(/ (?:các em|các bạn|cả lớp|em|với|thôi|nha)$/, (m) => (vai === 'thay' || !/em$/.test(m) ? '' : m)), y; if (vai === 'em') x = x.replace(/ thầycô ơi$/, ''); for (let i = 0; i < 4; i++) { y = x.replace(GOI[vai], ''); if (y === x || !y) break; x = y; } return boDem(x.split(' '), 'vi').join(' '); }

  /* ---------- Hai câu khác nhau về số, phủ định, tên riêng thì không bao giờ coi là một ---------- */
  const PHU = { vi: new Set(['không', 'chưa', 'đừng', 'chẳng', 'chả']), en: new Set(['not', 'no', 'never']) };
  const soCua = (w) => w.filter((x) => /^\d+$/.test(x)).join(','), phuCua = (w, l) => w.filter((x) => PHU[l].has(x)).join(',');
  function khacNghia(a, b, lang) { const x = a.split(' '), y = b.split(' '); return soCua(x) !== soCua(y) || phuCua(x, lang) !== phuCua(y, lang); }
  /* Từ nhẹ: thừa hoặc thiếu đúng một từ này thì vẫn là câu đó (chỉ với câu từ bốn từ) */
  const NHE = { vi: new Set(['hãy', 'ra', 'thì', 'cả', 'các', 'với']), en: new Set(['the', 'a', 'an', 'please', 'now']) };
  function ganNhu(a, b, lang) {
    if (a === b) return true; const x = a.split(' '), y = b.split(' '), d = x.length > y.length ? x : y, n = d === x ? y : x;
    if (d.length - n.length !== 1 || n.length < 4 || khacNghia(a, b, lang)) return false;
    for (let i = 0; i < d.length; i++) if (NHE[lang].has(d[i]) && d.slice(0, i).concat(d.slice(i + 1)).join(' ') === n.join(' ')) return true;
    return false;
  }

  /* ---------- Chữ có dấu gạch chéo ---------- */
  function gach(s, goi, vai) {
    const g = goi === 'thầy' ? 'thầy' : 'cô', hoa = (m, x) => (m[0] !== m[0].toLowerCase() ? x[0].toUpperCase() + x.slice(1) : x);
    return String(s).replace(/(good morning)\/good afternoon/i, '$1').replace(/(thầy\/cô|cô\/thầy)(\/bạn)?/gi, (m) => hoa(m, g)).replace(/([\p{L}'-]+)\/[\p{L}'-]+(\/[\p{L}'-]+)*/gu, '$1');
  }
  /* Mọi cách viết của một câu tiếng Việt có gạch chéo, để so khớp */
  function bienThe(vi) {
    const m = String(vi).match(/([\p{L}]+(?:\/[\p{L}]+)+)/u); if (!m) return [vi];
    return m[1].split('/').reduce((a, x) => a.concat(bienThe(vi.replace(m[1], x))), []);
  }

  /* ---------- Thư viện ---------- */
  const TRONG = /\.\.\.|…/;
  function lap(cau, khac, dien, gop) {
    const L = { em: { vi: [], en: [] }, thay: { vi: [], en: [] } }, theoEn = {};
    const them = (vai, lang, s, x, kieu) => { const k = chuan(s, lang); if (k) L[vai][lang].push({ k: k, g: lang === 'vi' ? long(k, vai) : k, x: x, kieu: kieu }); };
    cau.forEach((c) => { const k = c.vai + '|' + c.en; if (!theoEn[k]) theoEn[k] = c; if (TRONG.test(c.en + c.vi)) return; const kieu = gop && gop[c.en] ? 'gop' : 'goc'; them(c.vai, 'en', gach(c.en), c, kieu); bienThe(c.vi).forEach((v) => them(c.vai, 'vi', v, c, kieu)); });
    /* Câu cho thay số: chỗ số thành "#" */
    const mau = [], thang = (s) => s.replace(/(^| )\d+(?= |$)/, '$1#');
    Object.keys(dien || {}).forEach((en) => ['em', 'thay'].forEach((vai) => { const c = theoEn[vai + '|' + en]; if (!c) return;
      const o = (s) => s.replace(TRONG, ' 7 '); mau.push({ vai: vai, x: c, k: dien[en], en: thang(chuan(o(c.en), 'en')), vi: bienThe(c.vi).map((v) => thang(chuan(o(v), 'vi'))) }); }));
    (khac || []).forEach((r) => { const c = theoEn[r[0] + '|' + r[3]]; if (!c) return; r[2].split('|').forEach((s) => { if (s.indexOf('#') >= 0) { const m = mau.find((z) => z.x === c); if (m) { const q = thang(chuan(s.replace('#', '7'), r[1])); if (r[1] === 'vi') m.vi.push(q); else m.enKhac = (m.enKhac || []).concat(q); } } else them(r[0], r[1], s, c, 'khac'); }); });
    return { L: L, mau: mau };
  }
  const SO = '(\\d+|' + Object.keys(EN10).join('|') + '|' + Object.keys(EN1).join('|') + ')';
  function thaySo(c, n, vaiVi) {
    const d = (s, lang) => { if (TRONG.test(s)) return s.replace(TRONG, ' ' + n).replace(/\s+([.?!])/g, '$1').replace(/\s{2,}/g, ' ') + (/[.?!]$/.test(s.replace(TRONG, '')) ? '' : '.');
      if (lang === 'en') return s.replace(new RegExp('\\b' + SO + '\\b', 'i'), n);
      const w = s.split(' '); for (let i = 0; i < w.length; i++) { const t = w[i].replace(/[.,!?]/g, '').toLowerCase(); if (/^\d+$/.test(t) || VI1[t] || t === 'mười') { w[i] = n + w[i].replace(/^[\p{L}\p{N}]+/u, ''); break; } } return w.join(' '); };
    return { en: d(c.en, 'en'), vi: d(c.vi, 'vi'), vai: c.vai };
  }
  function mot(q, lang, vai, TV) {
    const k = chuan(q, lang); if (!k) return null;
    const coEm = lang === 'vi' && k.split(' ').indexOf('em') >= 0, vais = coEm ? [vai] : [vai, vai === 'em' ? 'thay' : 'em'];
    for (const v of vais) {
      const D = TV.L[v][lang], T = D.filter((z) => z.k === k), a = T.find((z) => z.kieu === 'goc') || T.find((z) => z.kieu === 'gop') || T[0];
      /* một câu nói có thể mang hai nghĩa ("Em chào cô ạ": lúc đến hay lúc về): giữ câu còn lại để người dùng tự chọn */
      if (a) { const kia = lang === 'vi' && a.kieu === 'goc' && T.find((z) => z.kieu === 'goc' && chuan(z.x.en, 'en') !== chuan(a.x.en, 'en')); return { c: a.x, kieu: a.kieu, kia: kia ? kia.x : null }; }
      const so = k.match(/(?:^| )(\d+)(?= |$)/);
      if (so) { const h = k.replace(/(^| )\d+(?= |$)/, '$1#'); for (const m of TV.mau) { if (m.vai !== v) continue; const n = +so[1], K = lang === 'vi' ? m.vi : [m.en].concat(m.enKhac || []); if (n >= m.k[0] && n <= m.k[1] && K.some((z) => ganNhu(z, h, lang) || (lang === 'vi' && long(z, v) === long(h, v)))) return { c: thaySo(m.x, n), kieu: 'so' }; } }
      if (lang === 'vi') { const g = long(k, v), T2 = g.indexOf(' ') > 0 ? D.filter((z) => z.g === g && !khacNghia(z.k, k, lang)) : [], c = T2.find((z) => z.kieu === 'goc') || T2[0]; if (c) return { c: c.x, kieu: 'long' }; }
      const b = D.find((z) => ganNhu(z.k, k, lang)); if (b) return { c: b.x, kieu: 'nhe' };
    }
    return null;
  }
  /* Tìm bản dịch. o: { lang: 'vi' | 'en', vai: 'em' | 'thay', goi: 'thầy' | 'cô' }.
     Trả { ok, en, vi, cau: [{ en, vi }] }; thiếu một câu thì cả lượt chưa dịch được. */
  function tim(text, o, TV) {
    const ra = (L) => { const cau = L.map((r) => ({ en: gach(r.c.en, o.goi), vi: gach(r.c.vi, o.goi) })); return { ok: true, cau: cau, en: cau.map((c) => c.en).join(' '), vi: cau.map((c) => c.vi).join(' '), kieu: L.map((r) => r.kieu) }; };
    const ca = mot(text, o.lang, o.vai, TV); if (ca) { const r = ra([ca]); if (ca.kia) r.kia = { en: gach(ca.kia.en, o.goi), vi: gach(ca.kia.vi, o.goi) }; return r; }
    const P = String(text).split(/[.!?;\n]+/).map((s) => s.trim()).filter((s) => s && chuan(s, o.lang));
    if (P.length > 1) { const L = P.map((s) => mot(s, o.lang, o.vai, TV)); return L.every(Boolean) ? ra(L) : { ok: false, thieu: P.filter((s, i) => !L[i]) }; }
    /* Máy nghe thường không ghi dấu chấm: thử tách làm hai câu có sẵn, khớp đúng cả hai */
    const w = String(text).trim().split(/\s+/);
    for (let i = 2; i <= w.length - 2; i++) { const a = mot(w.slice(0, i).join(' '), o.lang, o.vai, TV), b = a && !/nhe|long/.test(a.kieu) && mot(w.slice(i).join(' '), o.lang, o.vai, TV); if (a && b && !/nhe|long/.test(b.kieu)) return ra([a, b]); }
    return { ok: false, thieu: [String(text).trim()] };
  }
  /* Trong nhiều bản nghe được, ưu tiên bản có trong thư viện */
  function chonNghe(ds, o, TV) { const D = (ds || []).filter(Boolean); for (const t of D) { const r = tim(t, o, TV); if (r.ok) return { nghe: t, r: r }; } return { nghe: D[0] || '', r: D[0] ? tim(D[0], o, TV) : { ok: false, thieu: [] } }; }
  /* Tối đa ba câu gần giống, tìm bằng hàm tìm kiếm sẵn có của Luyện nói (search(vai, chữ) → danh sách) */
  const NHO = new Set('các em có là và ở được cho này không một của thì mình thầy cô bạn đã bị lắm rồi nhé the a an is are you your i my to do can please we it of me and what'.split(' '));
  function ganGiong(text, o, search) {
    const cam = /(^|\s)(đừng|don't|do not)(\s|$)/i.test(tach(text)), hop = (r) => !cam || /đừng/i.test(r.x.vi);   /* nói "đừng…" thì không gợi ý câu bảo làm */
    const co = search(o.vai, text), diem = new Map(), w = tach(text).replace(/[^\p{L}\p{N}'\s]/gu, ' ').split(/\s+/).filter((x) => x.length > 1 && !NHO.has(x));
    co.filter(hop).slice(0, 3).forEach((r) => diem.set(r, 99));
    w.forEach((x, i) => { [[x, 1], [w[i + 1] ? x + ' ' + w[i + 1] : '', 3]].forEach((z) => { if (!z[0]) return; const L = search(o.vai, z[0]).filter(hop); L.forEach((r) => { const c = [...diem.keys()].find((y) => y.x === r.x) || r; diem.set(c, (diem.get(c) || 0) + z[1] / Math.sqrt(L.length)); }); }); });
    /* hàm tìm kiếm bỏ dấu ("mấy" = "máy"), nên chỉ giữ câu có chung ít nhất một từ đúng dấu */
    const chung = (r) => { const T = new Set(tach((o.lang === 'en' ? r.x.en : r.x.vi) + ' ').replace(/[^\p{L}\p{N}'\s]/gu, ' ').split(/\s+/)); return w.filter((x) => T.has(x)).length; };
    return [...diem.entries()].map((e) => [e[0], e[1] + 2 * chung(e[0]), chung(e[0])]).filter((e) => e[2] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map((e) => e[0].x);
  }

  /* ---------- Tốc độ đọc ---------- */
  const kep = (x, a, b) => Math.min(b, Math.max(a, x));
  const vung = (t) => (t <= 85 ? 'Chậm' : t <= 110 ? 'Vừa' : 'Nhanh');
  function rate(t, lang, heSo) {
    if (lang === 'vi') return +kep(0.9 * t / 100, 0.7, 1.1).toFixed(3);
    const P = [[70, 0.56], [75, 0.6], [100, 0.75], [125, 0.92], [130, 0.954]]; let r = P[0][1];
    for (let i = 1; i < P.length; i++) if (t >= P[i - 1][0]) r = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (kep(t, P[i - 1][0], P[i][0]) - P[i - 1][0]) / (P[i][0] - P[i - 1][0]);
    return +kep(r * (heSo || 1), 0.5, 1.1).toFixed(3);
  }
  /* Đo thời gian đọc thật rồi chỉnh nhẹ cho giọng đó: mỗi lần chỉ đi nửa đường tới mức đúng */
  const chinh = (heSo, tuPhut, dich) => +kep((heSo || 1) * Math.sqrt(dich / tuPhut), 0.7, 1.4).toFixed(3);

  /* ---------- Chia cụm ---------- */
  const NGAT = new Set(['and', 'but', 'because', 'if', 'then', 'so', 'when', 'or', 'to', 'on', 'in', 'at', 'with', 'from', 'for', 'about', 'before', 'after', 'that']);
  function chiaCum(en, dai) {
    const max = dai || 5, r = [], w = String(en).trim().split(/\s+/); let c = [];
    w.forEach((x) => { c.push(x); if (/[,;:.!?]$/.test(x) && c.length) { r.push(c); c = []; } }); if (c.length) r.push(c);
    const cat = (p) => { if (p.length <= max) return [p]; let k = 0, tot = 99; for (let i = 2; i <= p.length - 2; i++) if (NGAT.has(p[i].toLowerCase()) && !NGAT.has(p[i - 1].toLowerCase()) && Math.abs(i - p.length / 2) < tot) { tot = Math.abs(i - p.length / 2); k = i; } return k ? cat(p.slice(0, k)).concat(cat(p.slice(k))) : [p]; };
    /* cụm chỉ có một từ thì ghép vào cụm bên cạnh, trừ khi đó là một câu trọn */
    return r.reduce((a, p) => a.concat(cat(p)), []).reduce((a, p) => { const t = a[a.length - 1]; if (t && (p.length === 1 || (t.length === 1 && !/[.!?]$/.test(t[0])))) a[a.length - 1] = t.concat(p); else a.push(p); return a; }, []).map((p) => p.join(' '));
  }
  const soTu = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;
  /* Ước lượng lúc bắt đầu từng từ (giây) khi giọng không báo từng từ: theo độ dài từ, tốc độ, dấu câu */
  function uocLuong(text, t, lang) {
    const w = String(text).trim().split(/\s+/).filter(Boolean), nang = w.map((x) => (lang === 'vi' ? 1.6 : 1 + Math.min(9, x.replace(/[^\p{L}\p{N}]/gu, '').length) * 0.34)), nghi = w.map((x, i) => (i === w.length - 1 ? 0 : /[.!?]$/.test(x) ? 1.7 : /[,;:]$/.test(x) ? 0.9 : 0));
    const tong = nang.concat(nghi).reduce((a, b) => a + b, 0), giay = w.length / (lang === 'vi' ? 190 * t / 100 : t) * 60, r = []; let s = 0.12;
    w.forEach((x, i) => { r.push(+s.toFixed(3)); s += (nang[i] + nghi[i]) / tong * giay; }); return { tu: r, het: +s.toFixed(3) };
  }
  /* Từ thứ mấy đang được đọc, tính từ vị trí ký tự mà giọng báo về */
  const tuThu = (text, ki) => { const s = String(text).slice(0, ki + 1).trimStart(); return Math.max(0, s ? s.split(/\s+/).filter(Boolean).length - 1 : 0); };
  /* Chữ cái đầu cho bước Tự nói: "Open your books" → "O___ y___ b___"; số thì giấu hẳn */
  const giau = (tu) => { const m = String(tu).match(/^([^\p{L}\p{N}]*)([\p{L}\p{N}])([\p{L}\p{N}'’-]*)(.*)$/u); return !m ? tu : m[1] + (/\d/.test(m[2]) ? '_' : m[2]) + (m[3] ? '___' : /\d/.test(m[2]) ? '__' : '') + m[4]; };

  function soChuEn(n) { const D = Object.keys(EN1), C = Object.keys(EN10); return n < 20 ? D[n] : n < 100 ? C[Math.floor(n / 10) - 2] + (n % 10 ? ' ' + D[n % 10] : '') : 'one hundred' + (n % 100 ? ' and ' + soChuEn(n % 100) : ''); }
  const chuSo = (en) => String(en).replace(/(^|[^A-Za-z\d])(\d+)/g, (m, a, n) => a + (+n < 200 ? soChuEn(+n) : n));
  /* Chấm một câu vừa đọc: mỗi từ đang hiện là đúng, gần đúng (tính nửa) hoặc sai. pct = (đúng + gần đúng / 2) / tổng số từ.
     SC là SpeakCheck; alts là các bản máy nghe được. Trả { pct, dung, gan, sai, tu: ['dung'|'gan'|'sai'|''], nghe } */
  const chamCau = (en, alts, SC) => {
    const W = String(en).split(/\s+/).filter(Boolean), k = SC.best(chuSo(en), (alts || []).map(chuSo)); let j = 0;   /* máy nghe có lúc ghi 20, có lúc ghi twenty */
    const tu = W.map((w) => { const n = SC.words(chuSo(w)).length, a = k.words.slice(j, j + n); j += n; return !n ? '' : a.every((x) => x.ok === true) ? 'dung' : a.some((x) => !x.ok) ? 'sai' : 'gan'; });
    const dem = (x) => tu.filter((t) => t === x).length, dung = dem('dung'), gan = dem('gan'), sai = dem('sai'), tong = dung + gan + sai;
    return { pct: tong ? Math.round((dung + gan / 2) / tong * 100) : 0, dung, gan, sai, tu, nghe: k.heard };
  };
  root.PhienDich = { chuan, khacNghia, gach, lap, tim, chonNghe, ganGiong, rate, vung, chinh, chiaCum, soTu, uocLuong, tuThu, giau, chuSo, chamCau };
})();

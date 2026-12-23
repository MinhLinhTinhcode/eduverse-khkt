/* ==========================================================================
   LAB MODELS — hàm tính toán THUẦN cho khung thí nghiệm ảo (Giai đoạn 2).
   Không đụng DOM. Kiểm thử: tests/lab-kit.test.mjs.

   Quy ước chung của mỗi mô hình:
     measure(setup, rng?)  → một lần đo: { ok, values{...}, flags[], note{vi,en} }
       - setup: giá trị biến thay đổi + biến giữ nguyên do học sinh chọn
       - rng: hàm sinh số ngẫu nhiên có hạt giống (chỉ dùng khi bật sai số đo); bỏ trống = số đo lí tưởng
     Đơn vị SI ghi trong `units`. Khoảng hợp lệ ghi trong `range`. Ngoài khoảng → ok:false + flags.

   1. tir     KHTN 9 Bài 6  — Phản xạ toàn phần (ánh sáng đi từ môi trường chiết quang hơn ra không khí)
   2. ohm     KHTN 9 Bài 11 — Định luật Ohm (điện trở mẫu, ampe kế hai thang, định mức công suất)
   3. series  KHTN 9 Bài 19 — Dãy hoạt động hoá học (kim loại + dung dịch acid/muối)
   ========================================================================== */
(function () {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const round = (x, d) => { const k = Math.pow(10, d); return Math.round(x * k) / k; };
  const isNum = (x) => typeof x === 'number' && isFinite(x);

  /* ---------- số ngẫu nhiên có hạt giống (mulberry32) + phân phối chuẩn ---------- */
  function seeded(seed) {
    let a = (Number(seed) >>> 0) || 1;
    const next = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.gauss = () => {                                  // Box–Muller
      let u = 0, v = 0;
      while (u === 0) u = next();
      while (v === 0) v = next();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
    return next;
  }

  /* ======================================================================
     1. PHẢN XẠ TOÀN PHẦN
     Giả thiết: mặt phân cách phẳng, ánh sáng đơn sắc, môi trường 2 là không khí n₂ = 1,00.
     Chiết suất lấy theo bài 6 (thuỷ tinh n = 1,5 → góc tới hạn 41,8°). [CẦN GIÁO VIÊN DUYỆT] nước 1,33; kim cương 2,42.
     ====================================================================== */
  const TIR_MEDIA = {
    glass: { n: 1.5, vi: 'Thuỷ tinh', en: 'Glass' },
    water: { n: 1.33, vi: 'Nước', en: 'Water' },
    diamond: { n: 2.42, vi: 'Kim cương', en: 'Diamond' }
  };
  const tir = {
    id: 'tir',
    units: { i: '°', r: '°' },
    range: { i: [0, 89.9] },
    media: TIR_MEDIA,
    /* Góc tới hạn (độ); null khi n1 ≤ n2 (không thể phản xạ toàn phần). */
    critical(n1, n2) {
      n2 = n2 == null ? 1 : n2;
      if (!isNum(n1) || !isNum(n2) || n1 <= 0 || n2 <= 0) return null;
      return n1 > n2 ? Math.asin(n2 / n1) * R2D : null;
    },
    /* Định luật khúc xạ n1·sin i = n2·sin r. Trả r (độ) hoặc tir:true. */
    refract(n1, n2, i) {
      const s = n1 / n2 * Math.sin(i * D2R);
      if (s > 1 + 1e-12) return { tir: true, r: null };
      return { tir: false, r: Math.asin(Math.min(1, s)) * R2D };
    },
    /* Một lần đo bằng thước đo góc (độ chia 1°; sai số đo σ = 0,5° khi bật).
       setup.dir: 'out' = từ môi trường ra không khí (n1 = n, n2 = 1); 'in' = từ không khí vào môi trường (n1 = 1, n2 = n). */
    measure(setup, rng) {
      const med = TIR_MEDIA[setup.medium] || TIR_MEDIA.glass;
      const dir = setup.dir === 'in' ? 'in' : 'out';
      const n1 = dir === 'out' ? med.n : 1, n2 = dir === 'out' ? 1 : med.n;
      const i = Number(setup.i);
      if (!isNum(i)) return { ok: false, flags: ['invalid'], values: {}, note: { vi: 'Góc tới không hợp lệ.', en: 'The angle of incidence is not valid.' } };
      if (i < 0 || i > 89.9) return { ok: false, flags: ['range'], values: { i }, note: { vi: 'Góc tới phải từ 0° đến 89,9°.', en: 'The angle of incidence must be from 0° to 89.9°.' } };
      const res = tir.refract(n1, n2, i);
      let r = res.r;
      if (!res.tir && rng) r = Math.min(90, Math.max(0, r + 0.5 * rng.gauss()));
      const values = { n: med.n, n1, n2, dir, i: round(i, 1), r: res.tir ? null : round(r, 1), tir: res.tir };
      return {
        ok: true, values, flags: res.tir ? ['tir'] : [],
        note: res.tir
          ? { vi: 'Không có tia khúc xạ: toàn bộ ánh sáng bị phản xạ.', en: 'There is no refracted ray: all the light is reflected.' }
          : { vi: 'Có tia khúc xạ và một tia phản xạ yếu.', en: 'There is a refracted ray and a weak reflected ray.' }
      };
    }
  };

  /* ======================================================================
     2. ĐỊNH LUẬT OHM
     Giả thiết: điện trở mẫu không đổi theo nhiệt độ trong khoảng định mức; ampe kế, vôn kế lí tưởng.
     Nguồn 0–12 V. Điện trở 10 Ω, 20 Ω, 40 Ω, định mức 5 W (giá trị của bộ thí nghiệm mô phỏng, không lấy từ SGK).
     Ampe kế hai thang: 0,6 A (độ chia 0,02 A) và 3 A (độ chia 0,1 A).
     Vượt định mức: P > Pđm → cảnh báo, không cho ghi; P > 1,2·Pđm → điện trở cháy, mạch hở (I = 0).
     ====================================================================== */
  const OHM = {
    resistors: [10, 20, 40],
    pRated: 5,
    scales: { '0.6': { max: 0.6, div: 0.02 }, '3': { max: 3, div: 0.1 } },
    uMax: 12
  };
  const ohm = {
    id: 'ohm',
    units: { U: 'V', I: 'A', R: 'Ω', P: 'W' },
    range: { U: [0, 12] },
    cfg: OHM,
    current(U, R) { return R > 0 ? U / R : null; },
    power(U, R) { return R > 0 ? U * U / R : null; },
    measure(setup, rng) {
      const U = Number(setup.U), R = Number(setup.R), sc = OHM.scales[String(setup.scale)] || OHM.scales['3'];
      const base = { U, R, scale: sc.max };
      if (!isNum(U) || !isNum(R) || R <= 0) return { ok: false, flags: ['invalid'], values: base, note: { vi: 'Số liệu không hợp lệ.', en: 'The values are not valid.' } };
      if (U < 0 || U > OHM.uMax) return { ok: false, flags: ['range'], values: base, note: { vi: 'Nguồn chỉ cho từ 0 V đến 12 V.', en: 'The power supply gives 0 V to 12 V only.' } };
      if (setup.burned) return { ok: false, flags: ['burned'], values: Object.assign(base, { I: 0 }), note: { vi: 'Điện trở đã cháy, mạch hở: I = 0. Bấm Đặt lại để thay điện trở.', en: 'The resistor has burned out. The circuit is open, so I = 0. Press Reset to replace it.' } };
      const P = ohm.power(U, R), Itrue = ohm.current(U, R);
      if (P > 1.2 * OHM.pRated) return { ok: false, flags: ['burn'], values: Object.assign(base, { I: 0, P: round(P, 2) }), note: { vi: 'Công suất ' + round(P, 1) + ' W vượt xa định mức 5 W: điện trở cháy, mạch hở.', en: 'The power, ' + round(P, 1) + ' W, is far above the 5 W rating. The resistor burns out and the circuit opens.' } };
      const flags = [];
      if (P > OHM.pRated) flags.push('overrated');
      if (Itrue > sc.max) {
        flags.push('over');
        return { ok: false, flags, values: Object.assign(base, { I: null, P: round(P, 2) }), note: { vi: 'Quá thang đo: kim vượt vạch ' + String(sc.max).replace('.', ',') + ' A. Chuyển sang thang lớn hơn.', en: 'Over range: the needle goes past ' + sc.max + ' A. Switch to a larger scale.' } };
      }
      let I = Itrue;
      if (rng) I = Math.max(0, I + 0.5 * sc.div * rng.gauss());
      I = round(Math.round(I / (sc.div / 2)) * (sc.div / 2), 3);       // đọc tới nửa độ chia
      if (flags.indexOf('overrated') >= 0) return { ok: false, flags, values: Object.assign(base, { I, P: round(P, 2) }), note: { vi: 'Vượt định mức 5 W: điện trở nóng lên. Giảm U, không ghi lần đo này.', en: 'Above the 5 W rating: the resistor gets hot. Lower U and do not record this reading.' } };
      return { ok: true, flags, values: Object.assign(base, { I, P: round(P, 2) }), note: { vi: 'Số đo trong thang và dưới định mức.', en: 'The reading is within range and below the rating.' } };
    }
  };

  /* ======================================================================
     3. DÃY HOẠT ĐỘNG HOÁ HỌC
     Dãy (theo sách, tr. 93): K, Na, Ca, Mg, Al, Zn, Fe, Pb, H, Cu, Ag, Au.
     Quy tắc dùng ở THCS: kim loại đứng trước H đẩy được hydrogen khỏi dung dịch HCl loãng;
     kim loại (từ Mg trở về sau) đẩy được kim loại đứng sau nó khỏi dung dịch muối.
     Chỉ dùng Mg, Zn, Fe, Cu, Ag (không dùng K, Na, Ca vì phản ứng mạnh với nước).
     Phương trình Fe + AgNO₃ viết dạng Fe(NO₃)₂ (Fe dư). [CẦN GIÁO VIÊN DUYỆT]
     ====================================================================== */
  const SERIES = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', 'H', 'Cu', 'Ag', 'Au'];
  const METALS = {
    Mg: { vi: 'magnesium', en: 'magnesium', look: { vi: 'xám', en: 'grey' }, val: 2 },
    Zn: { vi: 'kẽm', en: 'zinc', look: { vi: 'xám', en: 'grey' }, val: 2 },
    Fe: { vi: 'sắt', en: 'iron', look: { vi: 'xám', en: 'grey' }, val: 2 },
    Cu: { vi: 'đồng', en: 'copper', look: { vi: 'đỏ', en: 'red-brown' }, val: 2 },
    Ag: { vi: 'bạc', en: 'silver', look: { vi: 'trắng bạc', en: 'silvery' }, val: 1 }
  };
  const SOLUTIONS = {
    HCl: { vi: 'dung dịch HCl loãng', en: 'dilute HCl', ion: 'H', colour: { vi: 'không màu', en: 'colourless' } },
    CuSO4: { vi: 'dung dịch CuSO₄', en: 'CuSO₄ solution', ion: 'Cu', colour: { vi: 'xanh lam', en: 'blue' } },
    AgNO3: { vi: 'dung dịch AgNO₃', en: 'AgNO₃ solution', ion: 'Ag', colour: { vi: 'không màu', en: 'colourless' } },
    ZnSO4: { vi: 'dung dịch ZnSO₄', en: 'ZnSO₄ solution', ion: 'Zn', colour: { vi: 'không màu', en: 'colourless' } },
    FeSO4: { vi: 'dung dịch FeSO₄', en: 'FeSO₄ solution', ion: 'Fe', colour: { vi: 'lục nhạt', en: 'pale green' } }
  };
  const SALT_OF = { Mg: { SO4: 'MgSO₄', NO3: 'Mg(NO₃)₂', Cl: 'MgCl₂' }, Zn: { SO4: 'ZnSO₄', NO3: 'Zn(NO₃)₂', Cl: 'ZnCl₂' }, Fe: { SO4: 'FeSO₄', NO3: 'Fe(NO₃)₂', Cl: 'FeCl₂' }, Cu: { SO4: 'CuSO₄', NO3: 'Cu(NO₃)₂', Cl: 'CuCl₂' } };
  const posOf = (x) => SERIES.indexOf(x);
  const series = {
    id: 'series',
    order: SERIES,
    metals: METALS,
    solutions: SOLUTIONS,
    /* Kim loại M có đẩy được "ion" X (H hoặc kim loại) khỏi dung dịch không? */
    displaces(M, X) {
      const a = posOf(M), b = posOf(X);
      if (a < 0 || b < 0 || M === X) return false;
      return a < b;
    },
    equation(M, S) {
      if (!series.displaces(M, SOLUTIONS[S].ion)) return null;
      if (S === 'HCl') return M + ' + 2HCl → ' + SALT_OF[M].Cl + ' + H₂↑';
      if (S === 'AgNO3') return M + ' + 2AgNO₃ → ' + SALT_OF[M].NO3 + ' + 2Ag↓';
      const X = SOLUTIONS[S].ion;
      return M + ' + ' + X + 'SO₄ → ' + SALT_OF[M].SO4 + ' + ' + X + '↓';
    },
    measure(setup) {
      const M = setup.metal, S = setup.solution;
      if (!METALS[M] || !SOLUTIONS[S]) return { ok: false, flags: ['invalid'], values: { metal: M, solution: S }, note: { vi: 'Chọn kim loại và dung dịch có trong bộ dụng cụ.', en: 'Choose a metal and a solution from the kit.' } };
      const X = SOLUTIONS[S].ion;
      if (M === X) return { ok: true, flags: ['same'], values: { metal: M, solution: S, reacts: false, eq: null }, note: { vi: 'Kim loại cùng loại với kim loại trong muối: không thấy biến đổi.', en: 'The metal is the same as the metal in the salt, so nothing changes.' } };
      const reacts = series.displaces(M, X), eq = series.equation(M, S);
      let note;
      if (!reacts) note = { vi: 'Không thấy biến đổi: không có phản ứng.', en: 'Nothing changes: there is no reaction.' };
      else if (S === 'HCl') note = { vi: 'Có bọt khí không màu (H₂) thoát ra trên bề mặt ' + METALS[M].vi + '.', en: 'Colourless gas bubbles (H₂) form on the ' + METALS[M].en + '.' };
      else {
        const dep = METALS[X];
        note = { vi: 'Có lớp kim loại màu ' + dep.look.vi + ' (' + dep.vi + ') bám trên bề mặt ' + METALS[M].vi + (S === 'CuSO4' ? '; màu xanh của dung dịch nhạt dần.' : '.'), en: 'A ' + dep.look.en + ' layer of ' + dep.en + ' forms on the ' + METALS[M].en + (S === 'CuSO4' ? ', and the blue colour fades.' : '.') };
      }
      return { ok: true, flags: reacts ? ['react'] : [], values: { metal: M, solution: S, reacts, eq }, note };
    },
    /* Từ các lần ghi của học sinh: mỗi kim loại phản ứng được với bao nhiêu dung dịch đã thử. */
    score(rows) {
      const s = {};
      rows.forEach((r) => {
        const m = r.metal; if (!METALS[m]) return;
        s[m] = s[m] || { tried: 0, reacted: 0 };
        s[m].tried++; if (r.reacts) s[m].reacted++;
      });
      return s;
    }
  };

  /* ======================================================================
     TIỆN ÍCH DÙNG CHUNG: hồi quy, CSV
     ====================================================================== */
  /* Đường thẳng y = a·x + b khớp nhất (bình phương tối thiểu). Cần ≥ 2 điểm có x khác nhau. */
  function linearFit(pts) {
    const p = pts.filter((q) => isNum(q.x) && isNum(q.y));
    if (p.length < 2) return null;
    const n = p.length, sx = p.reduce((s, q) => s + q.x, 0), sy = p.reduce((s, q) => s + q.y, 0);
    const sxx = p.reduce((s, q) => s + q.x * q.x, 0), sxy = p.reduce((s, q) => s + q.x * q.y, 0);
    const d = n * sxx - sx * sx;
    if (Math.abs(d) < 1e-12) return null;
    const a = (n * sxy - sx * sy) / d, b = (sy - a * sx) / n;
    return { a, b };
  }
  /* Đường thẳng qua gốc y = k·x. */
  function originFit(pts) {
    const p = pts.filter((q) => isNum(q.x) && isNum(q.y));
    const sxx = p.reduce((s, q) => s + q.x * q.x, 0);
    if (!p.length || sxx < 1e-12) return null;
    return { k: p.reduce((s, q) => s + q.x * q.y, 0) / sxx };
  }
  function csvCell(v) {
    if (v == null) return '';
    const s = String(v);
    return /[",;\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  /* Tạo CSV (UTF-8, có BOM để Excel đọc đúng tiếng Việt). meta: mảng [khoá, giá trị] in ở đầu tệp. */
  function toCSV(columns, rows, meta) {
    const lines = [];
    (meta || []).forEach((m) => lines.push(m.map(csvCell).join(',')));
    if (meta && meta.length) lines.push('');
    lines.push(columns.map((c) => csvCell(c.label)).join(','));
    rows.forEach((r) => lines.push(columns.map((c) => csvCell(c.csv ? c.csv(r) : r[c.key])).join(',')));
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  root.LabModels = { tir, ohm, series, seeded, linearFit, originFit, toCSV, round };
})();

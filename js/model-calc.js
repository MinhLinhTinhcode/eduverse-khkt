/* ==========================================================================
   MODEL CALC — hàm tính toán THUẦN cho 3 mô hình 3D (Giai đoạn 4). Không đụng DOM, không cần Three.js.
   Kiểm thử: tests/model-calc.test.mjs

   gen     KHTN 9 Bài 14 — khung dây quay trong từ trường: suất điện động / dòng điện cảm ứng theo góc quay
   alkane  KHTN 9 Bài 23 — lắp methane, ethane, propane: hoá trị C = 4, H = 1; góc liên kết tứ diện ≈ 109,5°
   dna     KHTN 9 Bài 38 — chuỗi xoắn kép: base bổ sung A–T, G–C; xoắn phải; hai mạch ngược chiều
   ========================================================================== */
(function () {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;
  const isNum = (x) => typeof x === 'number' && isFinite(x);
  const TAU = Math.PI * 2;

  /* ======================================================================
     1. MÁY PHÁT ĐIỆN XOAY CHIỀU ĐƠN GIẢN
     Giả thiết: từ trường đều B giữa hai cực; khung dây phẳng diện tích S, N vòng, quay đều với tốc độ góc ω.
     θ = góc giữa pháp tuyến của khung và đường sức từ (θ = 0: mặt khung vuông góc với đường sức).
     Từ thông Φ = N·B·S·cos θ;  suất điện động e = −dΦ/dt = N·B·S·ω·sin θ;  dòng điện i = e / R.
     Giá trị mô phỏng (không lấy từ SGK): B = 0,2 T; S = 0,01 m² (khung 10 cm × 10 cm); R = 2 Ω.
     ====================================================================== */
  const GEN = { B: 0.2, S: 0.01, R: 2, nMin: 1, nMax: 100, fMin: 0, fMax: 3 };
  const gen = {
    cfg: GEN,
    flux(N, theta) { return N * GEN.B * GEN.S * Math.cos(theta); },
    /* f: số vòng quay mỗi giây; θ: radian. Trả null khi số liệu ngoài khoảng hợp lệ. */
    emf(N, f, theta) {
      if (!isNum(N) || !isNum(f) || !isNum(theta) || N < GEN.nMin || N > GEN.nMax || f < GEN.fMin || f > GEN.fMax) return null;
      return N * GEN.B * GEN.S * (TAU * f) * Math.sin(theta);
    },
    current(N, f, theta) { const e = gen.emf(N, f, theta); return e == null ? null : e / GEN.R; },
    peak(N, f) { const e = gen.emf(N, f, Math.PI / 2); return e == null ? null : e / GEN.R; },
    /* Dòng điện đổi chiều mỗi nửa vòng: các góc (độ) dòng điện bằng 0 trong một vòng. */
    zeros() { return [0, 180]; }
  };

  /* ======================================================================
     2. ALKANE: LẮP PHÂN TỬ
     Phân tử = { atoms: [{ el: 'C'|'H' }], bonds: [[i, j], …] } (liên kết đơn).
     Hoá trị: C = 4, H = 1. Chỉ lắp mạch thẳng 1–3 carbon (methane, ethane, propane).
     Toạ độ: mỗi carbon là tâm tứ diện đều; góc giữa hai liên kết bất kì = arccos(−1/3) ≈ 109,47°.
     Độ dài liên kết vẽ theo tỉ lệ (C–C 1,54 Å, C–H 1,09 Å); bán kính quả cầu phóng đại để dễ nhìn.
     ====================================================================== */
  const VAL = { C: 4, H: 1 };
  const S3 = 1 / Math.sqrt(3);
  const TET = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((v) => v.map((x) => x * S3));
  const NAMES = { 1: ['methane', 'methane', 'CH₄'], 2: ['ethane', 'ethane', 'C₂H₆'], 3: ['propane', 'propane', 'C₃H₈'] };
  const deg = (r) => r * 180 / Math.PI;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const alkane = {
    VAL, TET, NAMES,
    bondAngle() { return deg(Math.acos(-1 / 3)); },
    empty() { return { atoms: [{ el: 'C' }], bonds: [] }; },
    degree(mol, i) { return mol.bonds.reduce((n, b) => n + (b[0] === i || b[1] === i ? 1 : 0), 0); },
    carbons(mol) { return mol.atoms.map((a, i) => (a.el === 'C' ? i : -1)).filter((i) => i >= 0); },
    /* Gắn thêm nguyên tử el vào nguyên tử i. Trả { ok, mol, warn } — không bao giờ cho C quá 4 liên kết. */
    add(mol, i, el) {
      const a = mol.atoms[i];
      if (!a || (el !== 'C' && el !== 'H')) return { ok: false, mol, warn: 'invalid' };
      if (a.el === 'H') return { ok: false, mol, warn: 'h-full' };
      if (alkane.degree(mol, i) >= VAL.C) return { ok: false, mol, warn: 'c-over' };
      if (el === 'C') {
        const cs = alkane.carbons(mol);
        if (cs.length >= 3) return { ok: false, mol, warn: 'too-long' };
        const cDeg = mol.bonds.filter((b) => (b[0] === i || b[1] === i) && mol.atoms[b[0] === i ? b[1] : b[0]].el === 'C').length;
        if (cDeg >= 2) return { ok: false, mol, warn: 'branch' };                  /* chỉ lắp mạch thẳng */
      }
      const m = { atoms: mol.atoms.concat([{ el }]), bonds: mol.bonds.concat([[i, mol.atoms.length]]) };
      return { ok: true, mol: m, warn: null };
    },
    /* Bỏ một nguyên tử: H bất kì, hoặc carbon ở đầu mạch (cùng các H của nó). Carbon đầu tiên (số 0) luôn giữ lại. */
    remove(mol, j) {
      const a = mol.atoms[j];
      if (!a || j === 0) return mol;
      const nb = mol.bonds.map((b) => (b[0] === j ? b[1] : b[1] === j ? b[0] : -1)).filter((x) => x >= 0);
      if (a.el === 'C' && nb.filter((o) => mol.atoms[o].el === 'C').length > 1) return mol;          /* carbon giữa mạch: không bỏ */
      const drop = new Set([j]);
      if (a.el === 'C') nb.forEach((o) => { if (mol.atoms[o].el === 'H') drop.add(o); });
      const map = {}; let k = 0;
      const atoms = mol.atoms.filter((x, i) => { if (drop.has(i)) return false; map[i] = k++; return true; });
      const bonds = mol.bonds.filter((b) => !drop.has(b[0]) && !drop.has(b[1])).map((b) => [map[b[0]], map[b[1]]]);
      return { atoms, bonds };
    },
    /* Kiểm tra: carbon thiếu liên kết, công thức, tên (khi đủ). */
    check(mol) {
      const cs = alkane.carbons(mol), hs = mol.atoms.length - cs.length;
      const under = cs.filter((i) => alkane.degree(mol, i) < VAL.C);
      const over = mol.atoms.map((a, i) => (alkane.degree(mol, i) > VAL[a.el] ? i : -1)).filter((i) => i >= 0);
      const complete = !under.length && !over.length && hs === 2 * cs.length + 2;
      const formula = 'C' + (cs.length > 1 ? cs.length : '') + (hs ? 'H' + (hs > 1 ? hs : '') : '');
      return { n: cs.length, h: hs, under, over, complete, formula, name: complete && NAMES[cs.length] ? NAMES[cs.length] : null };
    },
    full(n) {
      let m = alkane.empty();
      for (let k = 1; k < n; k++) m = alkane.add(m, alkane.carbons(m)[k - 1], 'C').mol;
      alkane.carbons(m).forEach((c) => { while (alkane.degree(m, c) < 4) m = alkane.add(m, c, 'H').mol; });
      return m;
    },
    /* Toạ độ 3D (Å). Carbon thứ k dùng bộ hướng tứ diện TET (k chẵn) hoặc −TET (k lẻ): mạch zig-zag đúng 109,47°. */
    positions(mol) {
      const P = new Array(mol.atoms.length), used = {};
      const cs = alkane.carbons(mol), order = [];
      /* thứ tự carbon theo mạch, bắt đầu từ nguyên tử 0 */
      const seen = new Set([0]); order.push(0);
      for (let q = 0; q < order.length; q++) {
        mol.bonds.forEach((b) => { const o = b[0] === order[q] ? b[1] : b[1] === order[q] ? b[0] : -1; if (o >= 0 && mol.atoms[o].el === 'C' && !seen.has(o)) { seen.add(o); order.push(o); } });
      }
      void cs;
      P[0] = [0, 0, 0];
      order.forEach((c, k) => {
        const sign = k % 2 ? -1 : 1, dirs = TET.map((v) => v.map((x) => x * sign));
        used[c] = used[c] || [];
        if (k > 0) used[c].push(k % 2 ? 0 : 1);                                    /* hướng về carbon trước */
        const next = order[k + 1];
        if (next != null) { const d = dirs[k % 2 ? 1 : 0]; P[next] = P[c].map((x, i) => x + 1.54 * d[i]); used[c].push(k % 2 ? 1 : 0); }
        mol.bonds.forEach((b) => {
          const o = b[0] === c ? b[1] : b[1] === c ? b[0] : -1;
          if (o < 0 || mol.atoms[o].el !== 'H') return;
          const free = [0, 1, 2, 3].find((x) => used[c].indexOf(x) < 0);
          used[c].push(free);
          P[o] = P[c].map((x, i) => x + 1.09 * dirs[free][i]);
        });
      });
      return P;
    },
    /* Góc (độ) giữa mọi cặp liên kết quanh nguyên tử i. */
    anglesAt(mol, P, i) {
      const nb = mol.bonds.map((b) => (b[0] === i ? b[1] : b[1] === i ? b[0] : -1)).filter((x) => x >= 0);
      const v = nb.map((o) => { const d = P[o].map((x, k) => x - P[i][k]); const L = Math.hypot(d[0], d[1], d[2]); return d.map((x) => x / L); });
      const out = [];
      for (let a = 0; a < v.length; a++) for (let c = a + 1; c < v.length; c++) out.push(deg(Math.acos(Math.max(-1, Math.min(1, dot(v[a], v[c]))))));
      return out;
    }
  };

  /* ======================================================================
     3. DNA
     Mô hình B-DNA đơn giản: 10 cặp base mỗi vòng xoắn (36°/cặp), mỗi cặp cao 0,34 nm, đường kính 2 nm.
     Xoắn PHẢI: theo trục z đi lên, góc θ tăng (ngược chiều kim đồng hồ khi nhìn từ trên xuống).
     Hai mạch đối song song: mạch 1 chạy 5′→3′ khi đi lên; mạch 2 chạy 5′→3′ khi đi xuống.
     Hai mạch đặt lệch 180° cho dễ nhìn (thực tế lệch nhau tạo rãnh lớn, rãnh nhỏ — mô hình không vẽ rãnh). [CẦN GIÁO VIÊN DUYỆT]
     ====================================================================== */
  const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const dna = {
    PAIR, rise: 0.34, perTurn: 10, radius: 1,
    complement(seq) { return String(seq).toUpperCase().split('').map((b) => PAIR[b] || '?').join(''); },
    isPair(a, b) { return PAIR[String(a).toUpperCase()] === String(b).toUpperCase(); },
    valid(seq) { return /^[ATGC]+$/i.test(String(seq)); },
    /* Toạ độ (nm) của nucleotide thứ i trên mạch s (1 hoặc 2). sep: khoảng tách hai mạch thêm ra (0 = đang xoắn). */
    pos(i, s, sep) {
      const th = i * TAU / dna.perTurn + (s === 2 ? Math.PI : 0), r = dna.radius + (sep || 0);
      return [r * Math.cos(th), r * Math.sin(th), i * dna.rise];
    },
    /* Chiều 5′→3′ của mạch s theo trục z: +1 đi lên, −1 đi xuống. */
    dir(s) { return s === 2 ? -1 : 1; },
    /* Kiểm tra chiều xoắn: >0 là xoắn phải (thành phần z của tích có hướng giữa hai vị trí liên tiếp chiếu trên mặt phẳng). */
    handedness() { const a = dna.pos(0, 1), b = dna.pos(1, 1); return (a[0] * b[1] - a[1] * b[0]) * Math.sign(b[2] - a[2]); },
    /* Chấm ghép base của học sinh: ans là chuỗi base học sinh chọn cho mạch 2. */
    grade(seq, ans) {
      const want = dna.complement(seq), got = String(ans || '').toUpperCase();
      const wrong = []; for (let i = 0; i < want.length; i++) if (got[i] !== want[i]) wrong.push(i);
      return { ok: !wrong.length && got.length === want.length, wrong, want };
    }
  };

  root.ModelCalc = { gen, alkane, dna };
})();

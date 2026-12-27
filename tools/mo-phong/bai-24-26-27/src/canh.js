/* Cảnh 3D "Nải chuối và lọ giấm": phân tử dạng quả cầu – thanh nối, nải chuối, lọ giấm trên bàn gỗ, nền vườn chuối.
   Vị trí nguyên tử lấy từ phantu.js. Mọi hình dựng bằng mã, không dùng ảnh hay mô hình tải về. */
import T from './t.js';
import * as K from './phantu.js';
const { WebGLRenderer, Scene, PerspectiveCamera, Color, Mesh, MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, SphereGeometry, CylinderGeometry, LatheGeometry, BoxGeometry, TorusGeometry,
  BufferGeometry, BufferAttribute, HemisphereLight, DirectionalLight, Vector3, Vector2, Quaternion, Group, Raycaster, CanvasTexture, RepeatWrapping,
  SRGBColorSpace, ACESFilmicToneMapping, PCFSoftShadowMap, PMREMGenerator, BackSide, DoubleSide, OrbitControls, RoomEnvironment, RoundedBoxGeometry } = T;
const BALL = { C: 0.42, H: 0.27, O: 0.4 }, VDW = { C: 1.7, H: 1.15, O: 1.52 };   // Å; mô hình đặc vẽ thu nhỏ 78%
const COL = { C: '#24272d', H: '#ffffff', O: '#dc1f26' }, UP = new Vector3(0, 1, 0);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; };

/* nền vườn chuối: vẽ nhỏ rồi phóng to nên mềm, không rối mắt */
const veLa = (g, x, y, L, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.3, -L * 0.2, L * 0.8, -L * 0.14, L, L * 0.12); g.bezierCurveTo(L * 0.75, L * 0.16, L * 0.3, L * 0.13, 0, 0); g.fill(); g.restore(); };
const nenVuon = () => cvs(150, 96, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#dff1e6'); s.addColorStop(0.55, '#c5e4c6'); s.addColorStop(1, '#a5cfa0'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  for (const [x, y, k, c1, c2] of [[14, 52, 30, '#a9d6a3', '#9ccb95'], [138, 50, 32, '#a9d6a3', '#98c990'], [40, 60, 22, '#b7dcb2', '#abd5a4'], [112, 62, 22, '#b7dcb2', '#abd5a4']]) {
    g.fillStyle = '#a8c795'; g.fillRect(x - k * 0.06, y, k * 0.12, h - y);
    for (let i = 0; i < 7; i++) veLa(g, x, y, k * (0.9 + 0.2 * (i % 2)), -Math.PI + (i / 6) * Math.PI, i % 2 ? c1 : c2);
  }
  g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(0, 0, w, h);
});
const goBan = () => { const t = cvs(512, 256, (g, w, h) => {
  g.fillStyle = '#b98252'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { g.fillStyle = ['#be8857', '#b57d4d', '#c08b5b', '#b37a4a'][i]; g.fillRect(0, i * 64, w, 64); }
  for (let i = 0; i < 170; i++) { const y = rnd() * h; g.strokeStyle = 'rgba(' + (rnd() < 0.5 ? '96,56,26,' : '226,178,128,') + (0.05 + rnd() * 0.13) + ')'; g.lineWidth = 0.6 + rnd() * 1.6; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + rnd() * 8 - 4, w * 0.6, y + rnd() * 8 - 4, w, y); g.stroke(); }
  g.fillStyle = 'rgba(70,38,16,.6)'; for (let i = 1; i < 4; i++) g.fillRect(0, i * 64 - 1, w, 2);
}); t.wrapS = t.wrapT = RepeatWrapping; return t; };

/* một quả chuối: ống cong, thon hai đầu, thiết diện năm cạnh bo tròn, cuống xanh, chót nâu */
function quaChuoi(R, from, to, r0) {
  const n = 40, m = 20, P = [], C = [], I = [], a = new Color('#f7c821'), b = new Color('#d9b21c'), gr = new Color('#93a83a'), br = new Color('#4a3320'), col = new Color();
  const spots = Array.from({ length: 9 }, () => [0.2 + rnd() * 0.65, rnd() * Math.PI * 2, 0.012 + rnd() * 0.02]);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ph = from + (to - from) * u, cx = R * Math.sin(ph), cy = R * Math.cos(ph);
    const r = r0 * (u < 0.17 ? 0.3 + 0.7 * K.smooth(0.05, 0.2, u) * 0.93 : 1) * (u > 0.78 ? Math.sqrt(Math.max(0.03, 1 - Math.pow((u - 0.78) / 0.225, 2.4))) : 1) * (0.93 + 0.1 * Math.sin(Math.PI * u));
    for (let j = 0; j <= m; j++) {
      const t = j / m * Math.PI * 2, k = r * (1 + 0.055 * Math.cos(5 * t)), x = Math.cos(t) * k, z = Math.sin(t) * k;
      P.push(cx + Math.sin(ph) * x, cy + Math.cos(ph) * x, z);
      col.copy(a).lerp(b, 0.5 - 0.5 * Math.cos(5 * t)); col.lerp(gr, 1 - K.smooth(0.08, 0.24, u)); if (u > 0.955) col.copy(br);
      for (const [su, st, sr] of spots) if (Math.hypot(u - su, Math.sin((t - st) / 2) * 0.16) < sr) col.lerp(br, 0.45);
      C.push(col.r, col.g, col.b);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const p = i * (m + 1) + j, q = p + m + 1; I.push(p, p + 1, q, p + 1, q + 1, q); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(C), 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

export function taoCanh(host, opt) {
  let reduced = !!opt.reduced;
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap; host.appendChild(renderer.domElement);
  const scene = new Scene(), camera = new PerspectiveCamera(34, 1, 0.1, 400);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false; controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = 0.08; controls.rotateSpeed = 0.75;
  controls.minPolarAngle = 0.25; controls.maxPolarAngle = Math.PI - 0.25;
  const pm = new PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
  scene.background = nenVuon();
  scene.add(new HemisphereLight(0xffffff, 0x9fb88a, 0.8));
  const sun = new DirectionalLight(0xfff2dc, 2.3); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  sun.position.set(-7, 13, 9); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -9, near: 1, far: 40 }); scene.add(sun, sun.target);

  /* ---------- nguyên tử và liên kết ---------- */
  const mol = new Group(); scene.add(mol);
  const sph = new SphereGeometry(1, 40, 28), cyl = new CylinderGeometry(1, 1, 1, 20), pick = [];
  const mat = Object.fromEntries(Object.entries(COL).map(([k, v]) => [k, new MeshPhysicalMaterial({ color: v, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 })]));
  const bMat = new MeshStandardMaterial({ color: '#8c96a3', roughness: 0.4 }), gold = new MeshBasicMaterial({ color: '#ffb700', side: BackSide, toneMapped: false });
  const aM = K.EL.map((e, i) => { const m = new Mesh(sph, mat[e]); m.castShadow = true; m.userData.atom = i; mol.add(m); pick.push(m); return m; });
  const aG = K.EL.map(() => { const m = new Mesh(sph, gold); m.visible = false; mol.add(m); return m; });
  const bM = [], bG = [];
  for (let i = 0; i < K.NB; i++) { bM.push([0, 1].map(() => { const m = new Mesh(cyl, bMat); m.castShadow = true; m.userData.bond = i; mol.add(m); pick.push(m); return m; })); bG.push([0, 1].map(() => { const m = new Mesh(cyl, gold); m.visible = false; mol.add(m); return m; })); }
  const va = new Vector3(), vb = new Vector3(), vd = new Vector3(), off = new Vector3(), q = new Quaternion(), Z = new Vector3(0, 0, 1);
  let cur = null, last = '';
  function build(c, solid, hl) {
    const key = c.toFixed(5) + solid.toFixed(4) + hl.join(); if (key === last) return; last = key;
    const S = K.atoms(c), B = K.bonds(c), k = S.scale; cur = { S, B, c };
    const inG = new Set(), sets = hl.map((h) => new Set(K.group(h, c))); sets.forEach((s) => s.forEach((i) => inG.add(i)));
    const rA = K.EL.map((e) => (BALL[e] + (VDW[e] * 0.78 - BALL[e]) * solid) * k);
    for (let i = 0; i < K.N; i++) {
      const m = aM[i], on = S.s[i] > 0; m.visible = on; aG[i].visible = on && inG.has(i); if (!on) continue;
      m.position.set(...S.P[i]); m.scale.setScalar(rA[i]); aG[i].position.copy(m.position); aG[i].scale.setScalar(rA[i] + 0.1 * k);
    }
    B.forEach(([i, j, w, d], n) => {
      const on = w > 0.01 && S.s[i] > 0 && S.s[j] > 0, G = on && sets.some((s) => s.has(i) && s.has(j));
      va.set(...S.P[i]); vb.set(...S.P[j]); vd.copy(vb).sub(va); const L = vd.length() || 1; vd.divideScalar(L); q.setFromUnitVectors(UP, vd); off.crossVectors(vd, Z).normalize();
      const r = (d > 0 ? 0.115 - 0.02 * d : 0.115) * k;
      for (let h = 0; h < 2; h++) {
        const show = on && (h === 0 || d > 0.01), m = bM[n][h], g = bG[n][h]; m.visible = show; g.visible = show && G; if (!show) continue;
        m.position.copy(va).add(vb).multiplyScalar(0.5).addScaledVector(off, (h ? -1 : 1) * 0.17 * d * k); m.quaternion.copy(q);
        const rr = r * (h ? d : w); m.scale.set(rr, L, rr); g.position.copy(m.position); g.quaternion.copy(q); g.scale.set(rr + 0.09 * k, L, rr + 0.09 * k);
      }
    });
  }

  /* ---------- bàn gỗ, nải chuối, lọ giấm ---------- */
  const wood = goBan(), table = new Mesh(new RoundedBoxGeometry(46, 1.2, 44, 3, 0.25), new MeshStandardMaterial({ map: wood, roughness: 0.62 })); wood.repeat.set(2, 4); table.position.z = 12.5;
  table.receiveShadow = true; scene.add(table);
  const still = new Group(); scene.add(still);                                    // tĩnh vật ở màn hình đầu
  const peel = new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.46, clearcoat: 0.25, clearcoatRoughness: 0.5, side: DoubleSide });
  const bunch = new Group();
  for (const [n, R, r0, spread, tilt, lift] of [[6, 3.0, 0.5, 2.3, 0, 0], [5, 2.7, 0.46, 1.8, 0.3, 0.42]]) for (let i = 0; i < n; i++) {
    const g = new Group(), m = new Mesh(quaChuoi(R, 0.05, 1.5 + rnd() * 0.08, r0), peel); m.castShadow = m.receiveShadow = true; m.position.y = lift; m.rotation.z = tilt;
    g.add(m); g.rotation.y = -Math.PI / 2 + (i / (n - 1) - 0.5) * spread + (tilt ? 0.12 : 0); bunch.add(g);
  }
  const crown = new Mesh(new CylinderGeometry(0.3, 0.5, 0.95, 14), new MeshStandardMaterial({ color: '#7d8a3a', roughness: 0.8 })); crown.position.y = 3.25; crown.castShadow = true;
  const cut = new Mesh(new CylinderGeometry(0.31, 0.3, 0.12, 14), new MeshStandardMaterial({ color: '#5b4326', roughness: 0.9 })); cut.position.y = 3.77; bunch.add(crown, cut);
  bunch.position.set(-2.5, 0.42, -1); still.add(bunch);
  const kinh = new MeshPhysicalMaterial({ color: '#eaf6f4', roughness: 0.05, transparent: true, opacity: 0.23, clearcoat: 1, side: DoubleSide, depthWrite: false });
  const lathe = (pts, m, s = 48) => { const x = new Mesh(new LatheGeometry(pts.map((p) => new Vector2(p[0], p[1])), s), m); return x; };
  function lo(r, h, neck, color, lvl) {                                            // lọ thuỷ tinh: thân, cổ, chất lỏng
    const g = new Group();
    if (color) { const liq = lathe([[0, 0.12], [r - 0.16, 0.12], [r - 0.09, 0.3], [r - 0.09, lvl - 0.02], [0, lvl]], new MeshPhysicalMaterial({ color, roughness: 0.08, transparent: true, opacity: color === '#e2a94a' ? 0.72 : 0.38, clearcoat: 0.4 })); liq.renderOrder = 1; g.add(liq); }
    const b = lathe([[0, 0], [r - 0.15, 0], [r, 0.18], [r, h * 0.78], [neck, h * 0.93], [neck, h], [neck + 0.1, h + 0.05], [neck, h + 0.1], [neck - 0.08, h]], kinh); b.renderOrder = 3; b.castShadow = false; g.add(b);
    const rim = new Mesh(new TorusGeometry(neck + 0.03, 0.06, 10, 48), new MeshStandardMaterial({ color: '#ffffff', roughness: 0.1, transparent: true, opacity: 0.55 })); rim.rotation.x = Math.PI / 2; rim.position.y = h + 0.05; rim.renderOrder = 4; g.add(rim);
    return g;
  }
  const jar = lo(1.55, 3.9, 1.25, '#e2a94a', 3.0); jar.position.set(2.9, 0, 0.2); jar.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const slice = new MeshStandardMaterial({ color: '#f6e6b4', roughness: 0.7 });
  for (let i = 0; i < 12; i++) { const s = new Mesh(new CylinderGeometry(0.4, 0.4, 0.2, 20), slice); const a = i * 2.4, rr = i % 3 ? 0.86 : 0.3; s.position.set(Math.cos(a) * rr, 0.35 + (i % 6) * 0.36, Math.sin(a) * rr); s.rotation.set(rnd() * 1.4 - 0.7, 0, rnd() * 1.4 - 0.7); jar.add(s); }
  const vai = new Mesh(new CylinderGeometry(1.32, 1.42, 0.34, 40), new MeshStandardMaterial({ color: '#f3ead8', roughness: 0.95 })); vai.position.y = 4.06; vai.castShadow = true; jar.add(vai);
  const day = new Mesh(new TorusGeometry(1.39, 0.05, 8, 48), new MeshStandardMaterial({ color: '#a5713c', roughness: 0.9 })); day.rotation.x = Math.PI / 2; day.position.y = 3.93; jar.add(day);
  const nhan = new Mesh(new CylinderGeometry(1.565, 1.565, 0.95, 40, 1, true, -0.62, 1.24), new MeshStandardMaterial({ roughness: 0.9, map: cvs(420, 210, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a5713c'; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#6b3f14'; g.font = '800 60px Nunito, "Segoe UI", sans-serif'; g.textAlign = 'center'; g.fillText('Giấm chuối', w / 2, h / 2 + 20); }) })); nhan.position.y = 1.55; nhan.renderOrder = 5; jar.add(nhan);
  still.add(jar);
  /* khí ethylene toả ra từ nải chuối (cảnh mở đầu 1): vài phân tử nhỏ, không đúng tỉ lệ */
  const gas = new Group(); for (let n = 0; n < 7; n++) { const g = new Group(); const p = K.atoms(0).P; for (let i = 0; i < 6; i++) { const m = new Mesh(sph, mat[K.EL[i]]); m.position.set(...p[i]); m.scale.setScalar(BALL[K.EL[i]] * 1.25); g.add(m); } g.userData = { x: (rnd() - 0.5) * 5, z: rnd() * 2.2, p: n / 7, r: rnd() * 6 }; gas.add(g); } scene.add(gas);

  /* ---------- ba lọ thử quỳ tím ---------- */
  const JR = new Group(); scene.add(JR); const papers = [], TIM = new Color('#5a3a9c'), DO = new Color('#d3070f'), JH = 3.7;
  K.CHAT.forEach((ch, k) => {
    const g = lo(1.45, JH, 1.05, ch.khi ? null : '#bfe4ef', 2.1); g.position.x = K.slotX(k); g.traverse((o) => { if (o.isMesh && o.material !== kinh) o.castShadow = true; });
    const pm1 = new MeshStandardMaterial({ color: TIM, roughness: 0.85, side: DoubleSide }), pp = new Mesh(new BoxGeometry(0.62, 3.1, 0.05), pm1); pp.castShadow = true; pp.userData.part = 'litmus'; pick.push(pp); g.add(pp); papers.push(pp); JR.add(g);
  });

  /* ---------- máy quay ---------- */
  const tanV = Math.tan(17 * Math.PI / 180), DIR = { home: new Vector3(0.05, 0.3, 1).normalize(), mol: new Vector3(0, 0.17, 1).normalize() };
  const SC = { home: [0.15, 1.95, 6, 4.1], banana: [-2.4, 2.7, 4.1, 3.3], vinegar: [2.9, 2.1, 2.9, 2.75] };
  let zoomMul = 1, padBottom = 0, scn = '', want = null; const tg = new Vector3(), tmp = new Vector3();
  function frameCam(sc, c, dt) {
    const V = SC[sc] || K.view(c), asp = camera.aspect || 1, pad = padBottom && sc !== 'home' ? Math.min(0.3, padBottom / host.clientHeight) : 0, hh = V[3] / (1 - pad), d = Math.max(V[2] / (tanV * asp), hh / tanV) * 1.06 + 1.2; tg.set(V[0], V[1] - pad * (d - 1.2) * tanV, 0);
    const isM = !SC[sc], jump = scn !== '' && (!SC[scn]) !== isM;
    if (scn === '' || jump) { controls.target.copy(tg); camera.position.copy(tg).addScaledVector(isM ? DIR.mol : DIR.home, d); }
    scn = sc; const k = reduced || jump ? 1 : 1 - Math.exp(-dt * 4.5);
    tmp.copy(camera.position).sub(controls.target); let dist = tmp.length(); tmp.divideScalar(dist);
    if (want) { tmp.lerp(want, reduced ? 1 : 1 - Math.exp(-dt * 7)).normalize(); if (tmp.distanceTo(want) < 0.004) want = null; }
    controls.target.lerp(tg, k); dist += (d * zoomMul - dist) * k; camera.position.copy(controls.target).addScaledVector(tmp, dist); controls.update();
  }
  function home() { zoomMul = 1; want = (SC[scn] ? DIR.home : DIR.mol).clone(); }
  const el = renderer.domElement, touches = new Map(); let pinch0 = 0, zoom0 = 1; const cz = (z) => Math.min(1.8, Math.max(0.4, z));
  el.addEventListener('wheel', (e) => { e.preventDefault(); zoomMul = cz(zoomMul * Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  el.addEventListener('pointerdown', (e) => { want = null; touches.set(e.pointerId, [e.clientX, e.clientY]); if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = zoomMul; } });
  el.addEventListener('pointermove', (e) => { if (!touches.has(e.pointerId)) return; touches.set(e.pointerId, [e.clientX, e.clientY]); if (touches.size === 2 && pinch0) { const [a, b] = [...touches.values()]; zoomMul = cz(zoom0 * pinch0 / Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1]))); } });
  const endT = (e) => { touches.delete(e.pointerId); if (touches.size < 2) pinch0 = 0; }; el.addEventListener('pointerup', endT); el.addEventListener('pointercancel', endT);

  /* ---------- chất lượng tự giảm: nét → bóng đổ ---------- */
  let quality = 2;
  function setQuality(v) { quality = v; const dpr = window.devicePixelRatio || 1; renderer.setPixelRatio(v === 2 ? Math.min(dpr, 2) : Math.min(dpr, 1) * (v === 1 ? 1 : 0.8)); if (v < 1) { renderer.shadowMap.enabled = false; sun.castShadow = false; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); } resize(); }
  function resize() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();
  const ray = new Raycaster(), nd = new Vector2();
  const project = (p) => { const v = new Vector3(p[0], p[1], p[2]).project(camera); return { x: (v.x + 1) / 2 * host.clientWidth, y: (1 - v.y) / 2 * host.clientHeight }; };
  return {
    kind: '3d', renderer, camera, controls, papers,
    frame({ sc, c, solid, hl }, t, dt) {
      const isM = !SC[sc], j = K.jars(c); mol.visible = isM; still.visible = !isM; JR.visible = isM && j > 0; gas.visible = sc === 'banana';
      if (isM) {
        build(c, solid, hl); const y0 = -4.5 - (1 - j) * 11; table.position.y = y0 - 0.6; table.visible = j > 0; JR.position.y = y0;
        papers.forEach((p, k) => { p.position.y = 1.95 + (1 - K.dip(c)) * 5.2; p.visible = c > 3.42; p.material.color.copy(TIM).lerp(DO, K.red(k, c)); });
      } else {
        table.position.y = -0.6; table.visible = true;
        gas.children.forEach((g) => { const u = g.userData, f = reduced ? u.p : (u.p + t * 0.09) % 1, s = 0.24 * Math.sin(Math.PI * f); g.position.set(-2.5 + u.x * (0.6 + 0.5 * f), 2.2 + f * 3.9, 1.7 + u.z); g.scale.setScalar(Math.max(0.001, s)); g.rotation.set(t * 0.3 + u.r, t * 0.4 + u.r, 0); });
      }
      frameCam(sc, c, dt); renderer.render(scene, camera);
    },
    setQuality, get quality() { return quality; }, setReduced(v) { reduced = v; }, home, setPad(v) { padBottom = v; },
    pos(list) { const o = [0, 0, 0]; if (!cur) return o; list.forEach((i) => cur.S.P[i].forEach((v, k) => (o[k] += v / list.length))); return o; },
    paperPos(k) { const v = new Vector3(0, 1.1, 0.05); papers[k].localToWorld(v); return [v.x, v.y, v.z]; }, jarTop: () => -4.5, project,
    hit(x, y) {
      const r = el.getBoundingClientRect(); nd.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height * 2 - 1)); ray.setFromCamera(nd, camera);
      const h = ray.intersectObjects(pick, false).find((q1) => { let o = q1.object; while (o) { if (!o.visible) return false; o = o.parent; } return true; }); if (!h) return null;
      const u = h.object.userData; if (u.part) return { part: u.part, p: h.point.toArray() };
      if (u.atom !== undefined) return { part: K.partOfAtom(u.atom, cur.c), p: h.object.position.toArray(), i: u.atom };
      const b = cur.B[u.bond]; return { part: K.partOfBond(b[0], b[1], cur.c, b[3]), p: h.object.position.toArray(), b: u.bond };
    }
  };
}

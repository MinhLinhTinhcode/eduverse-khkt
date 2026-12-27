/* Cảnh 3D "Chuỗi ngọc sự sống": một sợi DNA liền, hạt histone như ngọc trai, nền biển đêm.
   Mọi vị trí lấy từ cuon.js (một công thức cuộn ba tầng). Hình dựng bằng mã, không dùng ảnh hay mô hình tải về. */
import T from './t.js';
import * as K from './cuon.js';

const { WebGLRenderer, Scene, PerspectiveCamera, Color, Mesh, MeshStandardMaterial, MeshPhysicalMaterial, ShaderMaterial, SphereGeometry, CylinderGeometry,
  BufferGeometry, BufferAttribute, InstancedMesh, Object3D, HemisphereLight, DirectionalLight, Vector3, Quaternion, Points, Group,
  SRGBColorSpace, ACESFilmicToneMapping, PCFShadowMap, PMREMGenerator, BackSide, AdditiveBlending, DynamicDrawUsage, OrbitControls, RoomEnvironment } = T;

const LIN = (h) => new Color(h);                 // Color đổi sRGB → tuyến tính
const TEAL = LIN('#19b7b0'), CORAL = LIN('#ff7a52'), GOLD = LIN('#ffc21a');
export const BASE_COLORS = { A: '#ef476f', T: '#4cc9f0', G: '#8ac926', C: '#9b5de5' };
const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };
const v3 = (c) => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;

/* ---------- ống mềm theo đường tâm, khung vận chuyển song song ---------- */
function makeTube(n, rad) {
  const g = new BufferGeometry(), nv = n * (rad + 1);
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), S = new Float32Array(nv), A = new Float32Array(nv), C = new Float32Array(nv * 3);
  const idx = new (nv > 65535 ? Uint32Array : Uint16Array)((n - 1) * rad * 6);
  let o = 0;
  for (let k = 0; k < n - 1; k++) for (let r = 0; r < rad; r++) { const a = k * (rad + 1) + r, b = a + rad + 1; idx.set([a, b, a + 1, a + 1, b, b + 1], o); o += 6; }
  for (let k = 0; k < n; k++) for (let r = 0; r <= rad; r++) A[k * (rad + 1) + r] = r / rad;
  const pa = new BufferAttribute(P, 3), na = new BufferAttribute(N, 3), ca = new BufferAttribute(C, 3);
  pa.setUsage(DynamicDrawUsage); na.setUsage(DynamicDrawUsage); ca.setUsage(DynamicDrawUsage);
  g.setAttribute('position', pa); g.setAttribute('normal', na); g.setAttribute('aS', new BufferAttribute(S, 1)); g.setAttribute('aAng', new BufferAttribute(A, 1)); g.setAttribute('color', ca);
  g.setIndex(new BufferAttribute(idx, 1));
  return { g, n, rad, P, N, S, A, C, frameN: new Float32Array(n * 3), frameB: new Float32Array(n * 3) };
}
/* đường tâm cline (n×3), bán kính r(k), màu col(k) (tuỳ chọn) */
function fillTube(t, cline, radiusAt, colorAt, sArr) {
  const { n, rad, P, N, S, C, frameN, frameB } = t;
  let nx = 0, ny = 0, nz = 1;
  for (let k = 0; k < n; k++) {
    const a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1);
    let tx = cline[b * 3] - cline[a * 3], ty = cline[b * 3 + 1] - cline[a * 3 + 1], tz = cline[b * 3 + 2] - cline[a * 3 + 2];
    const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    if (k === 0) { if (Math.abs(tz) > 0.9) { nx = 1; ny = 0; nz = 0; } }
    const d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz;
    const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx;   // B = T × N
    frameN[k * 3] = nx; frameN[k * 3 + 1] = ny; frameN[k * 3 + 2] = nz; frameB[k * 3] = bx; frameB[k * 3 + 1] = by; frameB[k * 3 + 2] = bz;
    const r = radiusAt(k), cr = colorAt ? colorAt(k) : null;
    for (let j = 0; j <= rad; j++) {
      const ang = j / rad * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang), v = k * (rad + 1) + j;
      const ux = ca * nx + sa * bx, uy = ca * ny + sa * by, uz = ca * nz + sa * bz;
      P[v * 3] = cline[k * 3] + r * ux; P[v * 3 + 1] = cline[k * 3 + 1] + r * uy; P[v * 3 + 2] = cline[k * 3 + 2] + r * uz;
      N[v * 3] = ux; N[v * 3 + 1] = uy; N[v * 3 + 2] = uz;
      if (sArr) S[v] = sArr[k];
      if (cr) { C[v * 3] = cr.r; C[v * 3 + 1] = cr.g; C[v * 3 + 2] = cr.b; }
    }
  }
  t.g.attributes.position.needsUpdate = true; t.g.attributes.normal.needsUpdate = true;
  if (sArr) t.g.attributes.aS.needsUpdate = true; if (colorAt) t.g.attributes.color.needsUpdate = true;
}

/* Vật liệu DNA: hai mạch xanh ngọc – cam san hô xoắn phải (vẽ thành sọc xoắn trên ống), đoạn gene vàng */
function dnaMaterial(uni) {
  const m = new MeshStandardMaterial({ roughness: 0.35, metalness: 0.05 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = 'attribute float aS; attribute float aAng; varying float vS; varying float vAng;\n' +
      sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vS = aS; vAng = aAng;');
    sh.fragmentShader = `uniform float uHi; uniform vec2 uGene; varying float vS; varying float vAng;\n` +
      sh.fragmentShader
        .replace('vec4 diffuseColor = vec4( diffuse, opacity );', `
          float ph = fract(vS / ${K.HELIX.toFixed(4)} - vAng);
          float st = smoothstep(0.02, 0.08, abs(ph - 0.5) - 0.18);
          vec3 col = mix(${v3(CORAL)}, ${v3(TEAL)}, step(0.5, ph));
          col = mix(col * 0.55, col, st);
          float isGene = step(uGene.x, vS) * step(vS, uGene.y);
          col = mix(col, ${v3(GOLD)}, isGene);
          col *= mix(1.0, 0.45, uHi * (1.0 - isGene));
          vec4 diffuseColor = vec4(col, opacity);`)
        .replace('vec3 totalEmissiveRadiance = emissive;', `vec3 totalEmissiveRadiance = emissive + ${v3(GOLD)} * isGene * (0.08 + 0.55 * uHi);`);
  };
  return m;
}

export function taoCanh(host, opt) {
  let reduced = !!opt.reduced;
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  host.appendChild(renderer.domElement);
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.05, 4000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false; controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = 0.08; controls.rotateSpeed = 0.7;
  const pm = new PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.7;

  /* ---------- nền biển đêm ---------- */
  const sky = new Mesh(new SphereGeometry(1500, 32, 16), new ShaderMaterial({
    side: BackSide, depthWrite: false, uniforms: { uMoon: { value: new Vector3(-0.45, 0.55, -0.7).normalize() } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * p; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uMoon;
      void main(){ float y = vD.y; vec3 deep = vec3(0.008,0.035,0.085), mid = vec3(0.03,0.13,0.22), top = vec3(0.06,0.17,0.30);
        vec3 c = mix(deep, mid, smoothstep(-0.6, 0.1, y)); c = mix(c, top, smoothstep(0.1, 0.8, y));
        float m = max(dot(vD, uMoon), 0.0); c += vec3(0.55,0.7,0.9) * pow(m, 40.0) * 0.35 + vec3(0.9,0.95,1.0) * smoothstep(0.9993, 0.9997, m);
        float rays = pow(max(0.0, sin(vD.x * 18.0 + vD.z * 7.0) * 0.5 + 0.5), 6.0) * smoothstep(0.0, 0.9, y) * 0.04;
        gl_FragColor = vec4(c + vec3(0.3,0.6,0.8) * rays, 1.0); }`
  }));
  sky.frustumCulled = false; scene.add(sky);
  /* sinh vật phù du phát sáng: đi theo máy quay, trôi chậm */
  const NP = 700, pp = new Float32Array(NP * 3), pseed = new Float32Array(NP);
  for (let i = 0; i < NP; i++) { const r = 0.25 + Math.random() * 0.75, th = Math.random() * Math.PI * 2, ph = Math.acos(Math.random() * 2 - 1); pp.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3); pseed[i] = Math.random(); }
  const pg = new BufferGeometry(); pg.setAttribute('position', new BufferAttribute(pp, 3)); pg.setAttribute('seed', new BufferAttribute(pseed, 1));
  const plMat = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uT: { value: 0 }, uR: { value: 60 } },
    vertexShader: 'attribute float seed; uniform float uT; uniform float uR; varying float vA; void main(){ vec3 p = position * uR; p.y += mod(uT * (0.4 + seed) + seed * 50.0, 1.0) * uR * 0.12; vec4 mv = modelViewMatrix * vec4(p,1.0); vA = 0.35 + 0.65 * abs(sin(uT * (0.5 + seed) + seed * 20.0)); gl_PointSize = (2.0 + seed * 3.0) * 60.0 / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(0.45,0.95,0.95), vA * smoothstep(0.5, 0.0, d) * 0.6); }' });
  const plankton = new Points(pg, plMat); plankton.frustumCulled = false; scene.add(plankton);

  /* ---------- ánh sáng: trăng, ánh sáng biển, viền ấm ---------- */
  scene.add(new HemisphereLight(0x9fd8ff, 0x0a1a33, 0.9));
  const moon = new DirectionalLight(0xdbe9ff, 2.4); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.shadow.bias = -0.0005; moon.shadow.normalBias = 0.03; moon.shadow.radius = 3;
  scene.add(moon, moon.target);
  const rim = new DirectionalLight(0xffc48a, 0.9); scene.add(rim, rim.target);

  /* ---------- DNA: hai phân tử (bản gốc và bản sao), mỗi phân tử một ống liền ---------- */
  const SAMP = K.samples();
  const uni = { uHi: { value: 0 }, uGene: { value: new T.Vector2(K.GENE[0] * K.LR, K.GENE[1] * K.LR) } };
  const dnaMat = dnaMaterial(uni);
  const mols = [0, 1].map((mol) => {
    const t = makeTube(SAMP.length, 6); t.S.set(new Float32Array(t.n * 7).map((_, v) => SAMP[Math.floor(v / 7)])); t.g.attributes.aS.needsUpdate = true;
    const mesh = new Mesh(t.g, dnaMat); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh);
    return { mol, t, mesh, cline: new Float32Array(SAMP.length * 3) };
  });
  /* ---------- hạt histone: ngọc trai ---------- */
  const pearl = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, iridescence: 0.85, iridescenceIOR: 1.35, iridescenceThicknessRange: [200, 520], sheen: 0.6, sheenColor: new Color('#ffd6e6'), sheenRoughness: 0.35 });
  const beads = new InstancedMesh(new SphereGeometry(1, 22, 16), pearl, K.M * 2); beads.castShadow = true; beads.receiveShadow = true; beads.frustumCulled = false;
  beads.instanceMatrix.setUsage(DynamicDrawUsage); scene.add(beads);
  const PEARL = LIN('#f4eee4'), PEARL_G = LIN('#ffd36b');
  for (let i = 0; i < K.M * 2; i++) beads.setColorAt(i, PEARL);
  /* ---------- đoạn chi tiết: hai mạch và các cặp nucleotide A–T, G–C ---------- */
  const W0 = K.WIN[0] * K.LR, W1 = K.WIN[1] * K.LR, NW = Math.round((W1 - W0) / (K.HELIX / 12)) + 1;
  const sWin = new Float32Array(NW).map((_, i) => W0 + (W1 - W0) * i / (NW - 1));
  let seed = 42; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const NBP = Math.floor((W1 - W0) / K.BP), seq = Array.from({ length: NBP }, () => 'ATGC'[Math.floor(rnd() * 4)]);
  const strandMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.05 });
  const detail = [0, 1].map((mol) => {
    const axis = new Float32Array(NW * 3), s1 = new Float32Array(NW * 3), s2 = new Float32Array(NW * 3);
    const t1 = makeTube(NW, 5), t2 = makeTube(NW, 5);
    const m1 = new Mesh(t1.g, strandMat), m2 = new Mesh(t2.g, strandMat); [m1, m2].forEach((m) => { m.frustumCulled = false; m.castShadow = true; scene.add(m); });
    const rung = new InstancedMesh(new CylinderGeometry(0.032, 0.032, 1, 6), new MeshStandardMaterial({ roughness: 0.4 }), NBP * 2);
    rung.frustumCulled = false; rung.instanceMatrix.setUsage(DynamicDrawUsage); scene.add(rung);
    for (let i = 0; i < NBP; i++) { rung.setColorAt(i * 2, LIN(BASE_COLORS[seq[i]])); rung.setColorAt(i * 2 + 1, LIN(BASE_COLORS[PAIR[seq[i]]])); }
    return { mol, axis, s1, s2, t1, t2, m1, m2, rung };
  });
  const inGene = (s) => s >= K.GENE[0] * K.LR && s <= K.GENE[1] * K.LR;

  /* ---------- cập nhật hình theo trạng thái (chỉ khi c, rep đổi) ---------- */
  const dmy = new Object3D(), up = new Vector3(0, 1, 0), dir = new Vector3(), q = new Quaternion(), bp = [0, 0, 0];
  let last = { c: -1, rep: -1, hi: -1 };
  function build(c, rep) {
    const S = K.makeState(c, rep), hideW = 1 - smooth(1.2, 1.8, c);
    for (const M of mols) {
      K.buildCenterline(S, M.mol, SAMP, M.cline);
      fillTube(M.t, M.cline, (k) => {
        const s = SAMP[k]; let r = K.R_DNA * (M.mol === 1 ? K.dupAt(s, rep) : 1);
        if (s > W0 + 0.3 && s < W1 - 0.3) r *= 1 - hideW; return Math.max(r, 0.0001);
      }, null, null);
    }
    for (let mol = 0; mol < 2; mol++) for (let j = 0; j < K.M; j++) {
      const sc = K.bead(S, j, mol, bp) * K.R_BEAD; dmy.position.set(bp[0], bp[1], bp[2]); dmy.scale.setScalar(Math.max(sc, 0.0001)); dmy.updateMatrix(); beads.setMatrixAt(mol * K.M + j, dmy.matrix);
    }
    beads.instanceMatrix.needsUpdate = true;
    const showDet = hideW > 0.001;
    for (const D of detail) {
      const vis = showDet && (D.mol === 0 || rep > 0);
      D.m1.visible = D.m2.visible = D.rung.visible = vis; if (!vis) continue;
      const a = [0, 0, 0];
      for (let i = 0; i < NW; i++) { K.pos(S, sWin[i], D.mol, a); D.axis.set(a, i * 3); }
      // khung vận chuyển dọc trục đoạn chi tiết, hai mạch xoắn phải (B = T × N, góc tăng theo s)
      fillTube(D.t1, D.axis, () => 0, null, null);      // dùng để lấy khung
      const fN = D.t1.frameN, fB = D.t1.frameB, rr = 0.19;
      for (let i = 0; i < NW; i++) {
        const ph = 2 * Math.PI * sWin[i] / K.HELIX, p2 = ph + 0.72 * 2 * Math.PI;
        for (let k = 0; k < 3; k++) {
          D.s1[i * 3 + k] = D.axis[i * 3 + k] + rr * (Math.cos(ph) * fN[i * 3 + k] + Math.sin(ph) * fB[i * 3 + k]);
          D.s2[i * 3 + k] = D.axis[i * 3 + k] + rr * (Math.cos(p2) * fN[i * 3 + k] + Math.sin(p2) * fB[i * 3 + k]);
        }
      }
      const dupW = D.mol === 1 ? K.dupAt((W0 + W1) / 2, rep) : 1, sr = 0.05 * hideW * dupW;
      fillTube(D.t1, D.s1, () => sr, (i) => (inGene(sWin[i]) ? GOLD : TEAL), null);
      fillTube(D.t2, D.s2, () => sr, (i) => (inGene(sWin[i]) ? GOLD : CORAL), null);
      for (let b = 0; b < NBP; b++) {
        const f = (b + 0.5) * K.BP / (W1 - W0) * (NW - 1), i = Math.min(NW - 2, Math.floor(f)), w = f - i;
        for (let h = 0; h < 2; h++) {
          const src = h === 0 ? D.s1 : D.s2;
          const sx = src[i * 3] + (src[i * 3 + 3] - src[i * 3]) * w, sy = src[i * 3 + 1] + (src[i * 3 + 4] - src[i * 3 + 1]) * w, sz = src[i * 3 + 2] + (src[i * 3 + 5] - src[i * 3 + 2]) * w;
          const ax = D.axis[i * 3] + (D.axis[i * 3 + 3] - D.axis[i * 3]) * w, ay = D.axis[i * 3 + 1] + (D.axis[i * 3 + 4] - D.axis[i * 3 + 1]) * w, az = D.axis[i * 3 + 2] + (D.axis[i * 3 + 5] - D.axis[i * 3 + 2]) * w;
          dir.set(ax - sx, ay - sy, az - sz); const len = dir.length(); dir.normalize(); q.setFromUnitVectors(up, dir);
          dmy.position.set((sx + ax) / 2, (sy + ay) / 2, (sz + az) / 2); dmy.quaternion.copy(q); dmy.scale.set(hideW * dupW, len * 0.96, hideW * dupW); dmy.updateMatrix();
          D.rung.setMatrixAt(b * 2 + h, dmy.matrix);
        }
      }
      D.rung.instanceMatrix.needsUpdate = true;
    }
    last.c = c; last.rep = rep;
  }
  function paintGene(hi) {
    uni.uHi.value = hi;
    for (let mol = 0; mol < 2; mol++) for (let j = 0; j < K.M; j++) {
      const g = j + 0.5 >= K.GENE[0] && j + 0.5 <= K.GENE[1];
      const col = g ? PEARL_G.clone() : PEARL.clone(); if (!g) col.multiplyScalar(1 - 0.5 * hi);
      beads.setColorAt(mol * K.M + j, col);
    }
    beads.instanceColor.needsUpdate = true; last.hi = hi;
  }
  paintGene(0);

  /* ---------- máy quay: tự canh khung theo mức cuộn; người dùng xoay được, phóng to bằng lăn chuột hoặc chụm tay ---------- */
  const sFocus = (K.WIN[0] + 1.5) * K.LR;
  const LOGD = [Math.log(6.5), Math.log(19), Math.log(40), Math.log(92)];
  let zoomMul = 1, inited = false;
  function desired(c, rep) {
    const S = K.makeState(c, rep), p = K.pos(S, sFocus, 0), w = smooth(2.0, 2.9, c);
    const cy = S.x3tot / 2 - S.x3c, tx = p[0] * (1 - w), ty = p[1] + (cy - p[1]) * w, tz = p[2] * (1 - w);
    const i = Math.min(2, Math.floor(c)), f = c - i, d = Math.exp(LOGD[i] + (LOGD[i + 1] - LOGD[i]) * f);
    return { t: new Vector3(tx, ty, tz), d };
  }
  const tmpV = new Vector3();
  function stepCamera(c, rep, dt) {
    const D = desired(c, rep);
    if (!inited) { controls.target.copy(D.t); camera.position.copy(D.t).add(new Vector3(0.55, 0.22, 1).normalize().multiplyScalar(D.d)); inited = true; }
    const k = reduced ? 1 : 1 - Math.exp(-dt * 5);
    tmpV.copy(camera.position).sub(controls.target); const dist = tmpV.length(); tmpV.normalize();
    controls.target.lerp(D.t, k);
    const nd = dist + (D.d * zoomMul - dist) * k;
    camera.position.copy(controls.target).addScaledVector(tmpV, nd);
    camera.near = Math.max(0.03, nd * 0.01); camera.far = Math.max(3000, nd * 40); camera.updateProjectionMatrix();
    controls.update();
    // trăng và bóng đổ đi theo vùng đang xem
    const sc = D.d * 0.9;
    moon.target.position.copy(controls.target); moon.position.copy(controls.target).add(new Vector3(-0.5, 0.9, 0.6).multiplyScalar(sc * 2));
    Object.assign(moon.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc, near: 0.1, far: sc * 5 }); moon.shadow.camera.updateProjectionMatrix();
    rim.target.position.copy(controls.target); rim.position.copy(controls.target).add(new Vector3(0.6, 0.3, -1).multiplyScalar(sc * 2));
    plankton.position.copy(camera.position); plMat.uniforms.uR.value = Math.max(20, nd * 1.6);
  }
  /* phóng to: lăn chuột, chụm hai ngón */
  const el = renderer.domElement, touches = new Map(); let pinch0 = 0, zoom0 = 1;
  el.addEventListener('wheel', (e) => { e.preventDefault(); zoomMul = clampZ(zoomMul * Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  el.addEventListener('pointerdown', (e) => { touches.set(e.pointerId, [e.clientX, e.clientY]); if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = zoomMul; } });
  el.addEventListener('pointermove', (e) => { if (!touches.has(e.pointerId)) return; touches.set(e.pointerId, [e.clientX, e.clientY]); if (touches.size === 2 && pinch0) { const [a, b] = [...touches.values()]; zoomMul = clampZ(zoom0 * pinch0 / Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1]))); } });
  const endT = (e) => { touches.delete(e.pointerId); if (touches.size < 2) pinch0 = 0; };
  el.addEventListener('pointerup', endT); el.addEventListener('pointercancel', endT);
  function clampZ(z) { return Math.min(2.6, Math.max(0.35, z)); }

  /* ---------- chất lượng tự động ---------- */
  let quality = 2;
  function setQuality(qv) {
    quality = qv; const dpr = window.devicePixelRatio || 1;
    renderer.setPixelRatio(qv === 2 ? Math.min(dpr, 2) : Math.min(dpr, 1) * (qv === 1 ? 1 : 0.8));
    renderer.shadowMap.enabled = qv >= 1; moon.castShadow = qv >= 1; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); resize();
  }
  function resize() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();

  /* ---------- điểm neo của nhãn ---------- */
  function anchors(c, rep) {
    const S = K.makeState(c, rep), a = {}, p = (s, mol = 0) => K.pos(S, s, mol);
    const gmid = (K.GENE[0] + K.GENE[1]) / 2 * K.LR;
    if (c < 1.4) a.dna = p(sFocus - 1.6);
    if (c > 0.5 && c < 2.3) { const b = [0, 0, 0]; K.bead(S, K.WIN[0] + 1, 0, b); a.histone = b; }
    a.gene = p(c < 2 ? K.GENE[0] * K.LR + 1.2 : gmid);
    if (c > 1.5 && c < 2.7) a.fibre = p((K.WIN[0] - 14) * K.LR);
    if (c > 2.5) {
      const top = (S.x3tot - S.x3c) * 0.7, side = rep >= 1 ? -1 : 0, sep = K.sepAt(S, top, K.R3);
      a.chromatid = [side * sep - K.R3 - 2.2, top, 0];
      a.centromere = [0, 0, 5];
      if (rep >= 1) a.sisters = [0, -S.x3c * 0.95, 0];
    }
    return a;
  }
  function project(p) { const v = new Vector3(p[0], p[1], p[2]).project(camera); return { x: (v.x + 1) / 2 * host.clientWidth, y: (1 - v.y) / 2 * host.clientHeight, ok: v.z < 1 && v.z > -1 }; }

  return {
    renderer, scene, camera, controls,
    frame(c, rep, hi, t, dt) {
      if (Math.abs(c - last.c) > 1e-5 || Math.abs(rep - last.rep) > 1e-5) build(c, rep);
      if (Math.abs(hi - last.hi) > 1e-3) paintGene(hi);
      stepCamera(c, rep, dt);
      plMat.uniforms.uT.value = reduced ? 0 : t * 0.15;
      renderer.render(scene, camera);
    },
    setQuality, get quality() { return quality; }, setReduced(v) { reduced = v; }, anchors, project, resetZoom() { zoomMul = 1; }
  };
}
function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

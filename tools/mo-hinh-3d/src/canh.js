/* Cảnh 3D: máy phát điện xoay chiều, than, nồi hơi, tua-bin, nền vịnh núi đá vôi lúc hoàng hôn.
   Toàn bộ hình dựng bằng mã (three.js), không dùng ảnh hay mô hình tải về. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Group, Mesh, MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial,
  ShaderMaterial, CylinderGeometry, TorusGeometry, SphereGeometry, PlaneGeometry, BoxGeometry, IcosahedronGeometry, LatheGeometry,
  TubeGeometry, ExtrudeGeometry, ShapeGeometry, Shape, CatmullRomCurve3, CurvePath, LineCurve3, QuadraticBezierCurve3, Vector2, Vector3,
  DirectionalLight, HemisphereLight, PointLight, AmbientLight, InstancedMesh, Object3D, CanvasTexture, SRGBColorSpace, AdditiveBlending,
  DoubleSide, BackSide, ACESFilmicToneMapping, PCFShadowMap, PMREMGenerator, Raycaster, Sprite, SpriteMaterial, BufferGeometry,
  Float32BufferAttribute, BufferAttribute, Points, MathUtils, RepeatWrapping, Matrix4, Quaternion
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { W2, LINES_Y, LINES_Z, through } from './vatly.js';
const TAU = Math.PI * 2;

const AX_Y = 1.35;                 // độ cao trục quay
const LZ = 1.9;                    // chiều dài khung dây dọc trục
const MAG_X = 1.05;                // mặt cực nam châm
const RING_Z = [1.5, 1.82];        // hai vành khuyên
const TURB_Z = -3.7, BOIL_Z = -6.6;

function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }
function softDot(inner, outer) {
  return canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, inner); r.addColorStop(0.35, outer); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
}
/* Đường bao chữ nhật bo góc trong mặt phẳng (u: trục y cục bộ, v: trục z), dùng làm khung dây liền mạch. */
function roundedRectPath(hw, hl, r, x = 0) {
  const p = new CurvePath(), P = (y, z) => new Vector3(x, y, z);
  const q = (a, c, b) => p.add(new QuadraticBezierCurve3(a, c, b));
  p.add(new LineCurve3(P(-hw + r, hl), P(hw - r, hl))); q(P(hw - r, hl), P(hw, hl), P(hw, hl - r));
  p.add(new LineCurve3(P(hw, hl - r), P(hw, -hl + r))); q(P(hw, -hl + r), P(hw, -hl), P(hw - r, -hl));
  p.add(new LineCurve3(P(hw - r, -hl), P(-hw + r, -hl))); q(P(-hw + r, -hl), P(-hw, -hl), P(-hw, -hl + r));
  p.add(new LineCurve3(P(-hw, -hl + r), P(-hw, hl - r))); q(P(-hw, hl - r), P(-hw, hl), P(-hw + r, hl));
  return p;
}
const FLAME_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const FLAME_FS = `uniform float uT; uniform float uSeed; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0.0, a=0.5; for(int k=0;k<4;k++){ v+=a*n(p); p*=2.03; a*=0.5; } return v; }
void main(){
  vec2 uv = vUv; float y = uv.y;
  float d = fbm(vec2(uv.x*3.0 + uSeed, y*2.5 - uT*1.6)) - 0.5;
  float w = (1.0 - y) * 0.42 * (0.75 + 0.5*d);
  float x = abs(uv.x - 0.5 + d*0.18*y);
  float m = smoothstep(w, w*0.25, x) * smoothstep(0.0, 0.12, y) * smoothstep(1.0, 0.35, y);
  m *= 0.65 + 0.5 * fbm(vec2(uv.x*6.0 - uSeed, y*5.0 - uT*3.0));
  vec3 c = mix(vec3(1.0,0.25,0.03), vec3(1.0,0.62,0.12), smoothstep(0.15,0.6,m));
  c = mix(c, vec3(1.0,0.95,0.7), smoothstep(0.7,1.0,m));
  gl_FragColor = vec4(c * m * 1.4, m);
}`;
const SKY_VS = `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const SKY_FS = `varying vec3 vP; uniform vec3 uSun;
void main(){ float y = vP.y; vec3 top = vec3(0.18,0.22,0.43), mid = vec3(0.86,0.50,0.46), hor = vec3(1.0,0.72,0.42);
  vec3 c = mix(hor, mid, smoothstep(0.0,0.12,y)); c = mix(c, top, smoothstep(0.1,0.55,y));
  float s = max(dot(vP, normalize(uSun)), 0.0); c += vec3(1.0,0.62,0.28) * pow(s, 18.0) * 0.8 + vec3(1.0,0.9,0.7) * pow(s, 900.0) * 2.0;
  if (y < 0.0) c = mix(hor*0.75, vec3(0.20,0.24,0.38), smoothstep(0.0,-0.25,y));
  gl_FragColor = vec4(c, 1.0); }`;
const WATER_FS = `varying vec2 vUv; uniform float uT; uniform vec3 uSunX;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
void main(){ vec2 p = vUv - 0.5; float d = length(p);
  vec3 c = mix(vec3(0.95,0.62,0.45), vec3(0.22,0.27,0.43), smoothstep(0.02, 0.5, vUv.y < 0.5 ? 0.5 - vUv.y : 0.0) );
  c = mix(vec3(0.98,0.72,0.52), vec3(0.42,0.45,0.62), smoothstep(0.0, 0.55, 1.0 - vUv.y));
  float streak = exp(-pow((vUv.x - uSunX.x) * 9.0, 2.0)) * smoothstep(0.2, 1.0, vUv.y);
  float sh = 0.55 + 0.45 * sin(vUv.y * 420.0 + uT * 1.3 + sin(vUv.x * 60.0 + uT) * 2.0);
  c += vec3(1.0,0.75,0.45) * streak * sh * 0.55;
  gl_FragColor = vec4(c, 1.0); }`;

export function taoCanh(host, opts) {
  let reduced = opts.reduced;
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  host.appendChild(renderer.domElement);
  const scene = new Scene();
  scene.fog = new Fog(new Color(0.95, 0.66, 0.5), 60, 190);
  const camera = new PerspectiveCamera(40, 1, 0.1, 500);
  camera.position.set(9.6, 6.8, 9.4);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.0, -2.4); controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 3; controls.maxDistance = 22; controls.maxPolarAngle = Math.PI * 0.49; controls.enablePan = false;
  controls.rotateSpeed = 0.7; controls.zoomSpeed = 0.8;
  const pm = new PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;

  /* ---------- Ánh sáng: nắng chiều ấm, bóng đổ mềm ---------- */
  scene.add(new HemisphereLight(0xbcd2ff, 0xd8a77a, 0.75));
  const sun = new DirectionalLight(0xffd6a8, 2.6); sun.position.set(-7, 11, 7); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 9, bottom: -9, near: 1, far: 40 }); scene.add(sun);
  const fill = new DirectionalLight(0xffe9d6, 0.5); fill.position.set(8, 5, 6); scene.add(fill);

  /* ---------- Nền: bầu trời hoàng hôn, mặt nước, núi đá vôi nhiều lớp (vẽ cách điệu) ---------- */
  const sunDir = new Vector3(-0.35, 0.06, -1).normalize();
  scene.add(new Mesh(new SphereGeometry(300, 32, 16), new ShaderMaterial({ vertexShader: SKY_VS, fragmentShader: SKY_FS, uniforms: { uSun: { value: sunDir } }, side: BackSide, depthWrite: false, fog: false })));
  const waterMat = new ShaderMaterial({ vertexShader: FLAME_VS, fragmentShader: WATER_FS, uniforms: { uT: { value: 0 }, uSunX: { value: new Vector3(0.5 - sunDir.x * 0.5, 0, 0) } }, fog: false });
  const water = new Mesh(new PlaneGeometry(600, 600), waterMat); water.rotation.x = -Math.PI / 2; water.position.y = -1.2; waterMat.depthWrite = false; water.renderOrder = -20; scene.add(water);
  const karst = new Group(); scene.add(karst);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  /* Mỗi lớp núi là một vòng bao quanh cảnh: các khối đá vôi sườn dốc, đỉnh tròn; lớp xa nhạt dần vì sương chiều */
  const lin = (h) => new Color(h).toArray();
  const layers = [[70, lin('#33284a'), lin('#6e5070'), 9, 34], [100, lin('#4e3a5e'), lin('#8c6377'), 14, 30], [140, lin('#74506c'), lin('#b47f86'), 20, 26], [190, lin('#a06e7e'), lin('#dca293'), 28, 22]];
  layers.forEach(([R, top, bot, hMax, nT]) => {
    const towers = [];
    for (let k = 0; k < nT; k++) towers.push([rnd() * TAU, (0.012 + rnd() * 0.035) * (70 / R) * (1 + rnd()), hMax * (0.3 + rnd() * 0.7)]);
    const N = 900, pos = [], col = [], idx = [];
    const hAt = (a) => { let h = 0; for (const [c, w, th] of towers) { let d = Math.abs(a - c); d = Math.min(d, TAU - d) / w; if (d < 1) { const f = Math.pow(1 - Math.pow(d, 6), 0.3) * (1 - 0.12 * Math.sin(d * 5 + c * 9) * d); h = Math.max(h, th * f); } } return h; };
    for (let k = 0; k <= N; k++) {
      const a = k / N * TAU, h = hAt(a) + (h0 => h0 > 0.3 ? Math.sin(a * 97) * 0.25 : 0)(hAt(a));
      const x = Math.sin(a) * R, z = -Math.cos(a) * R;
      pos.push(x, -1.2, z, x, -1.2 + Math.max(0, h), z);
      col.push(...bot, ...top);
      if (k < N) { const i = k * 2; idx.push(i, i + 2, i + 1, i + 1, i + 2, i + 3); }
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const m = new MeshBasicMaterial({ vertexColors: true, fog: false, side: DoubleSide });
    karst.add(new Mesh(g, m));
    const refl = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.22, fog: false, depthWrite: false, side: DoubleSide })); refl.scale.y = -0.55; refl.position.y = -1.2 * 1.55; karst.add(refl);
  });
  karst.children.forEach((m, i) => { m.renderOrder = -10 + i; });
  const sunGlow = new Sprite(new SpriteMaterial({ map: softDot('rgba(255,240,200,1)', 'rgba(255,170,90,0.55)'), blending: AdditiveBlending, depthWrite: false, fog: false }));
  sunGlow.position.copy(sunDir).multiplyScalar(240); sunGlow.scale.set(60, 60, 1); scene.add(sunGlow);

  /* ---------- Bệ sáng màu ---------- */
  const base = new Mesh(new RoundedBoxGeometry(8, 0.4, 12.6, 4, 0.18), new MeshPhysicalMaterial({ color: 0xf2ebdf, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.4 }));
  base.position.set(0, -0.2, -2.7); base.receiveShadow = true; scene.add(base);

  const pick = [];               // các vật chạm được
  const mark = (o, part) => { o.traverse((m) => { if (m.isMesh) { m.userData.part = part; pick.push(m); } }); return o; };
  const shadowAll = (o) => o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const copper = new MeshPhysicalMaterial({ color: 0xd07a45, metalness: 1, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const brass = new MeshPhysicalMaterial({ color: 0xe0b860, metalness: 1, roughness: 0.25, clearcoat: 0.5 });
  const steel = new MeshPhysicalMaterial({ color: 0xc9d0d6, metalness: 1, roughness: 0.22 });
  const darkSteel = new MeshStandardMaterial({ color: 0x4a5057, metalness: 0.8, roughness: 0.45 });
  const wood = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, map: canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#9a6235'; g.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(${60 + rnd() * 40},${30 + rnd() * 20},10,${0.25 + rnd() * 0.3})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const y = rnd() * h; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + rnd() * 8 - 4, w * 0.6, y + rnd() * 8 - 4, w, y + rnd() * 6 - 3); g.stroke(); } }) });

  /* ---------- Nam châm: N đỏ, S xanh, bo góc, sơn bóng ---------- */
  const magnets = new Group(); scene.add(magnets);
  const mkMag = (sign, col, letter) => {
    const g = new Group();
    const m = new Mesh(new RoundedBoxGeometry(1.0, 2.0, 2.5, 5, 0.16), new MeshPhysicalMaterial({ color: col, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 }));
    g.add(m);
    const lab = new Mesh(new PlaneGeometry(0.62, 0.62), new MeshBasicMaterial({ transparent: true, map: canvasTex(128, 128, (c) => { c.fillStyle = '#fff'; c.font = '900 104px Nunito, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(letter, 64, 70); }) }));
    lab.rotation.x = -Math.PI / 2; lab.position.set(0, 1.002, 0.55); g.add(lab);
    const lab2 = lab.clone(); lab2.rotation.set(0, sign > 0 ? Math.PI / 2 : -Math.PI / 2, 0); lab2.position.set(sign * 0.501, 0.2, 0); g.add(lab2);
    const stand = new Mesh(new RoundedBoxGeometry(1.2, 0.36, 2.7, 3, 0.08), darkSteel); stand.position.y = -1.17; g.add(stand);
    g.position.set(sign * (MAG_X + 0.5), AX_Y, 0); mark(g, 'magnet'); shadowAll(g); magnets.add(g);
  };
  mkMag(-1, 0xd8343a, 'N'); mkMag(1, 0x2f6fd6, 'S');

  /* ---------- 18 đường sức từ (N → S) ---------- */
  const lineMatOff = new MeshStandardMaterial({ color: 0x4f8fe0, roughness: 0.4, transparent: true, opacity: 0.85 });
  const lines = [];
  const dotTex = softDot('rgba(255,255,230,1)', 'rgba(255,170,60,0.7)');
  for (const y of LINES_Y) for (const z of LINES_Z) {
    const g = new Group(); g.position.set(0, AX_Y + y, z);
    const mat = lineMatOff.clone();
    const cyl = new Mesh(new CylinderGeometry(0.02, 0.02, MAG_X * 2, 8), mat); cyl.rotation.z = Math.PI / 2; g.add(cyl);
    const head = new Mesh(new CylinderGeometry(0, 0.06, 0.15, 10), mat); head.rotation.z = -Math.PI / 2; head.position.x = 0.55; g.add(head);
    const hit = new Mesh(new CylinderGeometry(0.06, 0.06, MAG_X * 2, 5), new MeshBasicMaterial({ visible: false })); hit.rotation.z = Math.PI / 2; g.add(hit);
    hit.userData.part = 'lines'; pick.push(hit);
    const dots = [];
    for (let k = 0; k < 2; k++) { const s = new Sprite(new SpriteMaterial({ map: dotTex, blending: AdditiveBlending, depthWrite: false, transparent: true })); s.scale.set(0.16, 0.16, 1); s.visible = false; s.userData.o = k / 2 + (y + z) * 0.37; g.add(s); dots.push(s); }
    scene.add(g); lines.push({ y, z, g, mat, dots });
  }

  /* ---------- Trục thép, khung dây đồng, hai vành khuyên, chổi quét, tay quay ---------- */
  const rotor = new Group(); rotor.position.set(0, AX_Y, 0); scene.add(rotor);
  const shaft = new Mesh(new CylinderGeometry(0.075, 0.075, 7.4, 24), steel); shaft.rotation.x = Math.PI / 2; shaft.position.z = -1.6; rotor.add(shaft);
  mark(shaft, 'shaft');
  const coil = new Group(); rotor.add(coil);
  const coilPath = roundedRectPath(W2, LZ / 2, 0.2);
  for (let k = -1; k <= 1; k++) { const t = new Mesh(new TubeGeometry(roundedRectPath(W2 + k * 0.022, LZ / 2 + k * 0.022, 0.2, k * 0.05), 160, 0.034, 10, true), copper); coil.add(t); }
  const spoke = new Mesh(new BoxGeometry(0.06, W2 * 2, 0.06), darkSteel); spoke.position.z = LZ / 2 - 0.05; coil.add(spoke);
  const spoke2 = spoke.clone(); spoke2.position.z = -LZ / 2 + 0.05; coil.add(spoke2);
  mark(coil, 'coil');
  /* hai đầu dây của khung đi dọc trục tới hai vành khuyên (mỗi đầu một vành: máy XOAY CHIỀU) */
  const leadA = new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, W2, LZ / 2), new Vector3(0, 0.3, LZ / 2 + 0.25), new Vector3(0, 0.2, RING_Z[0])]), 30, 0.018, 6), copper);
  const leadB = new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, -W2, LZ / 2), new Vector3(0, -0.3, LZ / 2 + 0.3), new Vector3(0, -0.2, RING_Z[1])]), 30, 0.018, 6), copper);
  coil.add(leadA, leadB);
  const rings = new Group(); rotor.add(rings);
  for (const z of RING_Z) {
    const r = new Mesh(new CylinderGeometry(0.21, 0.21, 0.14, 40, 1, true), brass); r.rotation.x = Math.PI / 2; r.position.z = z; rings.add(r);
    const e1 = new Mesh(new TorusGeometry(0.21, 0.012, 8, 40), brass); e1.position.z = z + 0.07; rings.add(e1); const e2 = e1.clone(); e2.position.z = z - 0.07; rings.add(e2);
  }
  const insul = new Mesh(new CylinderGeometry(0.17, 0.17, (RING_Z[1] - RING_Z[0]) + 0.3, 24), new MeshStandardMaterial({ color: 0x2b2b30, roughness: 0.7 })); insul.rotation.x = Math.PI / 2; insul.position.z = (RING_Z[0] + RING_Z[1]) / 2; rings.add(insul);
  mark(rings, 'rings');
  const crank = new Group(); crank.position.z = 2.55; rotor.add(crank);
  const arm = new Mesh(new RoundedBoxGeometry(0.16, 0.85, 0.1, 2, 0.04), darkSteel); arm.position.y = 0.36; crank.add(arm);
  const knob = new Mesh(new CylinderGeometry(0.09, 0.1, 0.36, 20), new MeshPhysicalMaterial({ color: 0xf47c20, roughness: 0.3, clearcoat: 1 })); knob.rotation.x = Math.PI / 2; knob.position.set(0, 0.72, 0.2); crank.add(knob);
  knob.userData.crank = true; arm.userData.crank = true;
  const crankHit = new Mesh(new SphereGeometry(0.42, 10, 8), new MeshBasicMaterial({ visible: false })); crankHit.position.set(0, 0.6, 0.15); crankHit.userData.crank = true; crank.add(crankHit);
  shadowAll(rotor);
  /* bệ đỡ trục */
  for (const z of [2.2, -1.25, -2.55]) { const b = new Mesh(new RoundedBoxGeometry(0.26, AX_Y, 0.22, 2, 0.05), darkSteel); b.position.set(0, AX_Y / 2, z); b.castShadow = b.receiveShadow = true; scene.add(b); const bb = new Mesh(new TorusGeometry(0.1, 0.035, 8, 20), steel); bb.position.set(0, AX_Y, z); scene.add(bb); }
  const brushes = new Group(); scene.add(brushes);
  RING_Z.forEach((z) => {
    const holder = new Mesh(new RoundedBoxGeometry(0.2, 0.5, 0.18, 2, 0.04), brass); holder.position.set(0, AX_Y - 0.62, z); brushes.add(holder);
    const carbon = new Mesh(new RoundedBoxGeometry(0.13, 0.2, 0.11, 2, 0.03), new MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.85 })); carbon.position.set(0, AX_Y - 0.3, z); brushes.add(carbon);
    const post = new Mesh(new CylinderGeometry(0.05, 0.07, AX_Y - 0.82, 12), darkSteel); post.position.set(0, (AX_Y - 0.86) / 2, z); brushes.add(post);
  });
  mark(brushes, 'brushes'); shadowAll(brushes);

  /* ---------- Dây dẫn cong mềm và bóng đèn có dây tóc, đế gỗ ---------- */
  const LAMP = new Vector3(3.1, 0, 2.6);
  const wireMat = new MeshStandardMaterial({ color: 0xb8322e, roughness: 0.5 }), wireMat2 = new MeshStandardMaterial({ color: 0x26303a, roughness: 0.5 });
  const wA = new CatmullRomCurve3([new Vector3(0.1, AX_Y - 0.75, RING_Z[0]), new Vector3(0.6, 0.15, RING_Z[0] + 0.1), new Vector3(1.6, 0.06, 1.9), new Vector3(LAMP.x - 0.25, 0.25, LAMP.z - 0.05)]);
  const wB = new CatmullRomCurve3([new Vector3(0.1, AX_Y - 0.75, RING_Z[1]), new Vector3(0.7, 0.12, RING_Z[1] + 0.35), new Vector3(1.7, 0.06, 2.55), new Vector3(LAMP.x - 0.2, 0.25, LAMP.z + 0.12)]);
  const wires = new Group(); wires.add(new Mesh(new TubeGeometry(wA, 80, 0.03, 8), wireMat), new Mesh(new TubeGeometry(wB, 80, 0.03, 8), wireMat2)); shadowAll(wires); scene.add(wires);
  const lamp = new Group(); lamp.position.copy(LAMP); scene.add(lamp);
  const lb = new Mesh(new RoundedBoxGeometry(0.9, 0.22, 0.7, 3, 0.06), wood); lb.position.y = 0.11; lamp.add(lb);
  const sock = new Mesh(new CylinderGeometry(0.12, 0.15, 0.28, 24), brass); sock.position.y = 0.36; lamp.add(sock);
  const prof = []; for (let k = 0; k <= 24; k++) { const t = k / 24; const y = t * 0.62; const r = t < 0.25 ? 0.1 + t * 0.2 : 0.2 * Math.sin(Math.PI * Math.min(1, (t - 0.1) / 0.92)) + 0.03; prof.push(new Vector2(Math.max(0.001, r * (t > 0.97 ? (1 - t) * 30 : 1)), y)); }
  const glass = new Mesh(new LatheGeometry(prof, 40), new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.22, clearcoat: 1, depthWrite: false, side: DoubleSide }));
  glass.position.y = 0.5; lamp.add(glass);
  const filMat = new MeshBasicMaterial({ color: 0x553322 });
  const helix = []; for (let k = 0; k <= 80; k++) { const t = k / 80; const a = t * Math.PI * 14; helix.push(new Vector3(-0.08 + t * 0.16, 0.25 + Math.sin(a) * 0.018, Math.cos(a) * 0.018)); }
  const fil = new Mesh(new TubeGeometry(new CatmullRomCurve3(helix), 160, 0.006, 5), filMat); fil.position.y = 0.5; lamp.add(fil);
  for (const s of [-1, 1]) { const st = new Mesh(new CylinderGeometry(0.006, 0.006, 0.26, 5), new MeshBasicMaterial({ color: 0x777777 })); st.position.set(s * 0.08, 0.62, 0); lamp.add(st); }
  const glow = new Sprite(new SpriteMaterial({ map: softDot('rgba(255,247,215,1)', 'rgba(255,190,90,0.5)'), blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  glow.position.y = 0.78; glow.scale.set(1.3, 1.3, 1); lamp.add(glow);
  const bulbLight = new PointLight(0xffcf8a, 0, 6, 1.6); bulbLight.position.y = 0.78; lamp.add(bulbLight);
  mark(lamp, 'lamp'); lb.castShadow = sock.castShadow = true;

  /* ---------- Tua-bin nhiều cánh cong, cùng trục với khung dây ---------- */
  const turbine = new Group(); turbine.position.set(0, AX_Y, TURB_Z); scene.add(turbine);
  const hub = new Mesh(new CylinderGeometry(0.3, 0.3, 0.42, 32), steel); hub.rotation.x = Math.PI / 2; turbine.add(hub);
  const bladeShape = new Shape(); bladeShape.moveTo(0.28, -0.05); bladeShape.quadraticCurveTo(0.7, 0.12, 1.08, 0.02); bladeShape.lineTo(1.08, 0.1); bladeShape.quadraticCurveTo(0.7, 0.24, 0.28, 0.06); bladeShape.closePath();
  const bladeGeo = new ExtrudeGeometry(bladeShape, { depth: 0.36, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 10 }); bladeGeo.translate(0, 0, -0.18);
  for (let k = 0; k < 18; k++) { const b = new Mesh(bladeGeo, steel); b.rotation.z = k / 18 * Math.PI * 2; turbine.add(b); }
  const rim = new Mesh(new TorusGeometry(1.1, 0.04, 10, 64), brass); turbine.add(rim);
  mark(turbine, 'turbine'); shadowAll(turbine);
  const tFrame = new Mesh(new RoundedBoxGeometry(0.3, AX_Y - 0.05, 2.6, 2, 0.06), darkSteel); tFrame.position.set(1.35, (AX_Y - 0.05) / 2, TURB_Z); tFrame.castShadow = true; scene.add(tFrame);
  const tFrame2 = tFrame.clone(); tFrame2.position.x = -1.35; scene.add(tFrame2);
  const guard = new Mesh(new TorusGeometry(1.25, 0.05, 10, 64, Math.PI * 1.15), darkSteel); guard.position.copy(turbine.position); guard.rotation.z = -0.07 * Math.PI; guard.castShadow = true; scene.add(guard);
  const guardHit = guard; guardHit.userData.part = 'turbine'; pick.push(guardHit);

  /* ---------- Nồi hơi bằng đồng, có đinh tán, đồng hồ áp suất, ống hơi ---------- */
  const boiler = new Group(); boiler.position.set(0, 2.05, BOIL_Z); scene.add(boiler);
  const bp = []; const BL = 1.5, BR = 0.95;
  for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI / 2; bp.push(new Vector2(Math.max(0.001, BR * Math.sin(a)), -BL - 0.35 * Math.cos(a))); }
  for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI / 2; bp.push(new Vector2(Math.max(0.001, BR * Math.cos(a)), BL + 0.35 * Math.sin(a))); }
  const shell = new Mesh(new LatheGeometry(bp, 48), copper); shell.rotation.z = Math.PI / 2; boiler.add(shell);
  const rivetGeo = new SphereGeometry(0.03, 8, 6); const bandXs = [-1.2, -0.4, 0.4, 1.2];
  const rivets = new InstancedMesh(rivetGeo, brass, bandXs.length * 28); const dmy = new Object3D(); let ri = 0;
  for (const x of bandXs) {
    const band = new Mesh(new TorusGeometry(BR + 0.01, 0.035, 8, 60), brass); band.rotation.y = Math.PI / 2; band.position.x = x; boiler.add(band);
    for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2; dmy.position.set(x + 0.06, Math.cos(a) * (BR + 0.04), Math.sin(a) * (BR + 0.04)); dmy.updateMatrix(); rivets.setMatrixAt(ri++, dmy.matrix); }
  }
  boiler.add(rivets);
  const dialTex = canvasTex(256, 256, (g) => { g.fillStyle = '#f7f1e3'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#333'; g.lineWidth = 6; for (let k = 0; k <= 10; k++) { const a = Math.PI * 0.75 + k / 10 * Math.PI * 1.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); } g.strokeStyle = '#c62828'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 104, Math.PI * 1.9, Math.PI * 2.25); g.stroke(); });
  const gauge = new Group(); gauge.position.set(0.6, BR + 0.35, 0); boiler.add(gauge);
  const gStem = new Mesh(new CylinderGeometry(0.04, 0.04, 0.3, 10), brass); gStem.position.y = -0.18; gauge.add(gStem);
  const gBody = new Mesh(new CylinderGeometry(0.24, 0.24, 0.1, 32), brass); gBody.rotation.x = Math.PI / 2; gauge.add(gBody);
  const gFace = new Mesh(new CylinderGeometry(0.21, 0.21, 0.02, 32), new MeshBasicMaterial({ map: dialTex })); gFace.rotation.x = Math.PI / 2; gFace.rotation.y = Math.PI / 2; gFace.position.z = 0.052; gFace.rotation.set(Math.PI / 2, 0, 0); gauge.add(gFace);
  const needle = new Mesh(new BoxGeometry(0.012, 0.17, 0.01), new MeshBasicMaterial({ color: 0x111111 })); needle.geometry.translate(0, 0.08, 0); needle.position.z = 0.07; gauge.add(needle);
  const valve = new Mesh(new CylinderGeometry(0.07, 0.09, 0.32, 16), brass); valve.position.set(-0.8, BR + 0.12, 0); boiler.add(valve);
  const pipeCurve = new CatmullRomCurve3([new Vector3(1.0, BR + 0.02, 0).add(boiler.position), new Vector3(1.0, 3.55, BOIL_Z + 0.3), new Vector3(0.5, 3.4, (BOIL_Z + TURB_Z) / 2), new Vector3(0.2, AX_Y + 1.45, TURB_Z - 0.15), new Vector3(0.55, AX_Y + 1.05, TURB_Z)]);
  const pipe = new Mesh(new TubeGeometry(pipeCurve, 120, 0.09, 14), copper); scene.add(pipe);
  for (const t of [0.04, 0.5, 0.95]) { const f = new Mesh(new TorusGeometry(0.11, 0.035, 8, 24), brass); f.position.copy(pipeCurve.getPoint(t)); f.lookAt(pipeCurve.getPoint(t).add(pipeCurve.getTangent(t))); scene.add(f); }
  mark(boiler, 'boiler'); mark(pipe, 'boiler'); shadowAll(boiler); pipe.castShadow = true;
  /* lò đốt: thành sắt, ghi lò, than hồng, lửa mềm */
  const firebox = new Group(); firebox.position.set(0, 0, BOIL_Z); scene.add(firebox);
  const iron = new MeshStandardMaterial({ color: 0x3a3330, roughness: 0.8, metalness: 0.4 });
  const wallB = new Mesh(new RoundedBoxGeometry(2.6, 1.1, 0.14, 2, 0.04), iron); wallB.position.set(0, 0.55, -0.75); firebox.add(wallB);
  for (const s of [-1, 1]) { const w = new Mesh(new RoundedBoxGeometry(0.14, 1.1, 1.6, 2, 0.04), iron); w.position.set(s * 1.25, 0.55, 0); firebox.add(w); }
  const grate = new Mesh(new BoxGeometry(2.4, 0.06, 1.4), darkSteel); grate.position.y = 0.2; firebox.add(grate);
  shadowAll(firebox);
  const coalGeo = new IcosahedronGeometry(0.16, 1); { const p = coalGeo.attributes.position; for (let k = 0; k < p.count; k++) { const v = new Vector3().fromBufferAttribute(p, k); v.multiplyScalar(0.75 + rnd() * 0.5); p.setXYZ(k, v.x, v.y * 0.8, v.z); } coalGeo.computeVertexNormals(); }
  const coal = new InstancedMesh(coalGeo, new MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, emissive: 0xff4a10, emissiveIntensity: 0.0 }), 34);
  const coalCol = new Color();
  for (let k = 0; k < 34; k++) { dmy.position.set((rnd() - 0.5) * 2.0, 0.3 + rnd() * 0.18, (rnd() - 0.5) * 1.1); dmy.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); const s = 0.7 + rnd() * 0.7; dmy.scale.set(s, s, s); dmy.updateMatrix(); coal.setMatrixAt(k, dmy.matrix); coal.setColorAt(k, coalCol.setHSL(0.05, 0.4, 0.06 + rnd() * 0.06)); }
  firebox.add(coal);
  const ember = new Sprite(new SpriteMaterial({ map: softDot('rgba(255,180,80,1)', 'rgba(255,70,10,0.6)'), blending: AdditiveBlending, depthWrite: false })); ember.position.set(0, 0.42, 0.1); ember.scale.set(3.2, 1.2, 1); firebox.add(ember);
  const fireLight = new PointLight(0xff7a2a, 6, 6, 1.5); fireLight.position.set(0, 0.9, 0.6); firebox.add(fireLight);
  const flames = [];
  for (let k = 0; k < 7; k++) {
    const m = new ShaderMaterial({ vertexShader: FLAME_VS, fragmentShader: FLAME_FS, uniforms: { uT: { value: 0 }, uSeed: { value: k * 3.7 } }, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide });
    const f = new Mesh(new PlaneGeometry(0.75, 1.15), m); f.position.set(-0.9 + k * 0.3, 0.88, (k % 3 - 1) * 0.25); f.scale.setScalar(0.8 + (k % 3) * 0.18); firebox.add(f); flames.push(f);
  }
  mark(firebox, 'coal');
  /* hơi nước mềm: hạt mềm từ van an toàn và chỗ hơi phụt vào cánh tua-bin */
  const STEAM = reduced ? 50 : 120;
  const sPos = new Float32Array(STEAM * 3), sLife = new Float32Array(STEAM), sSrc = new Uint8Array(STEAM);
  const sGeo = new BufferGeometry(); sGeo.setAttribute('position', new BufferAttribute(sPos, 3)); sGeo.setAttribute('life', new BufferAttribute(sLife, 1));
  const sMat = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTex: { value: softDot('rgba(255,255,255,0.9)', 'rgba(255,255,255,0.35)') }, uScale: { value: 300 } },
    vertexShader: 'attribute float life; varying float vL; uniform float uScale; void main(){ vL = life; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = uScale * (0.25 + life * 0.9) / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D uTex; varying float vL; void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vec3(0.97,0.96,0.95), t.a * (1.0 - vL) * 0.55); }' });
  const steam = new Points(sGeo, sMat); steam.frustumCulled = false; scene.add(steam);
  const SRC = [new Vector3(-0.8, 2.05 + BR + 0.3, BOIL_Z), new Vector3(0.55, AX_Y + 1.0, TURB_Z)];
  for (let k = 0; k < STEAM; k++) { sLife[k] = Math.random(); sSrc[k] = k % 3 === 0 ? 0 : 1; }

  /* ---------- Hạt dòng điện: trên khung (quay theo khung) và ở mạch ngoài ---------- */
  const eTex = softDot('rgba(255,255,210,1)', 'rgba(255,214,0,0.8)');
  const mkDots = (n, parent) => { const a = []; for (let k = 0; k < n; k++) { const s = new Sprite(new SpriteMaterial({ map: eTex, blending: AdditiveBlending, depthWrite: false, transparent: true })); s.scale.set(0.11, 0.11, 1); parent.add(s); a.push(s); } return a; };
  const coilDots = mkDots(16, coil), extDots = mkDots(22, scene);
  const extPath = new CurvePath(); extPath.add(wA); extPath.add(new LineCurve3(wA.getPoint(1), new Vector3(LAMP.x, 0.75, LAMP.z))); extPath.add(new LineCurve3(new Vector3(LAMP.x, 0.75, LAMP.z), wB.getPoint(1)));
  const wBrev = new CatmullRomCurve3(wB.points.slice().reverse()); extPath.add(wBrev);

  /* ---------- Chế độ chất lượng tự động ---------- */
  let quality = 2;   // 2: đủ, 1: giảm độ nét, 0: tắt bóng đổ
  function setQuality(q) {
    quality = q; const dpr = window.devicePixelRatio || 1;
    renderer.setPixelRatio(q === 2 ? Math.min(dpr, 2) : Math.min(dpr, 1) * (q === 1 ? 1 : 0.8));
    renderer.shadowMap.enabled = q >= 1; sun.castShadow = q >= 1; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
    resize();
  }
  function resize() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();

  /* ---------- Cập nhật mỗi khung hình từ MỘT trạng thái ---------- */
  let tAcc = 0, ePhase = 0, cPhase = 0, glowSm = 0;
  const v3 = new Vector3();
  function update(st, dt, running) {
    tAcc += dt;
    rotor.rotation.z = st.theta; turbine.rotation.z = st.theta;
    const show = linesVisible;
    for (const L of lines) {
      L.g.visible = show;
      const on = through(st.theta, L.y);
      L.mat.color.setHex(on ? 0xff8a1f : 0x4f8fe0); L.mat.emissive = L.mat.emissive || new Color(); L.mat.emissive.setHex(on ? 0x6a2500 : 0x000000); L.mat.opacity = on ? 1 : 0.7;
      L.dots.forEach((d) => { d.visible = on && show; if (on) { const u = ((tAcc * (reduced ? 0.15 : 0.35) + d.userData.o) % 1); d.position.x = -MAG_X + u * MAG_X * 2; } });
    }
    /* đèn: độ sáng lấy từ trạng thái; khi máy chạy nhanh, dây tóc nóng lên/nguội đi có quán tính nên không nhấp nháy nhanh */
    const target = st.bright;
    glowSm = running ? glowSm + (target - glowSm) * (1 - Math.exp(-dt / 0.15)) : target;
    glowSm = Math.min(1, Math.max(0, glowSm || 0));
    lampBright = glowSm;
    filMat.color.setRGB(0.33 + glowSm * 0.67, 0.2 + glowSm * 0.75, 0.13 + glowSm * 0.5);
    glow.material.opacity = glowSm * 0.95; glow.scale.setScalar(0.8 + glowSm * 1.0); bulbLight.intensity = glowSm * 5;
    /* hạt dòng điện: vận tốc ∝ i, đổi chiều theo i */
    const v = st.i * 0.22 * (reduced ? 0.6 : 1);
    ePhase += v * dt; cPhase += v * dt * 1.4;
    extDots.forEach((d, k) => { const u = (((k / extDots.length + ePhase) % 1) + 1) % 1; extPath.getPointAt(u, v3); d.position.copy(v3); d.visible = Math.abs(st.i) > 0.02; });
    coilDots.forEach((d, k) => { const u = (((k / coilDots.length + cPhase) % 1) + 1) % 1; coilPath.getPointAt(u, v3); d.position.copy(v3); d.visible = Math.abs(st.i) > 0.02; });
    /* lửa, than hồng, hơi nước */
    flames.forEach((f) => { f.material.uniforms.uT.value = tAcc * (reduced ? 0.35 : 1); f.quaternion.copy(camera.quaternion); });
    fireLight.intensity = 5 + Math.sin(tAcc * 1.3) * 0.6 + Math.sin(tAcc * 2.1) * 0.4;
    coal.material.emissiveIntensity = 0.55 + Math.sin(tAcc * 0.9) * 0.12;
    ember.material.opacity = 0.75 + Math.sin(tAcc * 1.1) * 0.1;
    needle.rotation.z = -0.9 + Math.sin(tAcc * 0.4) * 0.05;
    waterMat.uniforms.uT.value = tAcc;
    const sp = steamBoost;
    for (let k = 0; k < STEAM; k++) {
      sLife[k] += dt * (sSrc[k] === 0 ? 0.35 : 0.6) * (reduced ? 0.5 : 1);
      if (sLife[k] > 1) { sLife[k] -= 1; }
      const l = sLife[k], s = SRC[sSrc[k]], j = (k * 0.618) % 1, jj = (k * 0.381) % 1;
      if (sSrc[k] === 0) { sPos[k * 3] = s.x + (j - 0.5) * 0.2 * (1 + l * 2); sPos[k * 3 + 1] = s.y + l * 1.8 * sp; sPos[k * 3 + 2] = s.z + (jj - 0.5) * 0.3 * (1 + l * 2); }
      else { sPos[k * 3] = s.x + 0.4 + l * 0.9 + (j - 0.5) * 0.3 * l; sPos[k * 3 + 1] = s.y - 0.2 + l * 1.3 + (jj - 0.5) * 0.3 * l; sPos[k * 3 + 2] = s.z + (j - 0.5) * 0.6 * l; }
    }
    sGeo.attributes.position.needsUpdate = true; sGeo.attributes.life.needsUpdate = true;
    controls.update();
    renderer.render(scene, camera);
  }
  let linesVisible = true, steamBoost = 1, lampBright = 0;
  /* ---------- Bay góc nhìn mềm ---------- */
  const VIEWS = {
    all: [new Vector3(9.6, 6.8, 9.4), new Vector3(0, 1.0, -2.4)],
    coal: [new Vector3(2.4, 2.0, BOIL_Z + 4.1), new Vector3(0, 0.6, BOIL_Z)],
    steam: [new Vector3(4.0, 4.4, BOIL_Z + 4.6), new Vector3(0.3, 2.6, (BOIL_Z + TURB_Z) / 2)],
    turbine: [new Vector3(3.6, 3.0, TURB_Z + 3.2), new Vector3(0, AX_Y, TURB_Z)],
    generator: [new Vector3(4.8, 3.8, 4.6), new Vector3(0, AX_Y - 0.1, -0.6)],
    gen: [new Vector3(2.5, 3.5, 7.4), new Vector3(0.9, 1.0, 0.5)]
  };
  let fly = null;
  function flyTo(name, dur = 1.8) {
    const v = VIEWS[name]; if (!v) return;
    if (reduced || dur === 0) { camera.position.copy(v[0]); controls.target.copy(v[1]); fly = null; return; }
    fly = { t: 0, dur, p0: camera.position.clone(), t0: controls.target.clone(), p1: v[0].clone(), t1: v[1].clone() };
  }
  function stepFly(dt) {
    if (!fly) return; fly.t += dt; const u = Math.min(1, fly.t / fly.dur), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e);
    /* đi vòng nhẹ lên cao giữa chừng cho êm */
    camera.position.y += Math.sin(Math.PI * e) * 0.6; if (u >= 1) fly = null;
  }
  /* ---------- Vị trí đặt nhãn bộ phận ---------- */
  const ANCHOR = {
    coil: () => coil.localToWorld(new Vector3(0, W2, -0.3)), magnet: () => new Vector3(-(MAG_X + 0.5), AX_Y + 1.1, 0.6), lines: () => new Vector3(0, AX_Y + 0.62, 0.55),
    rings: () => new Vector3(0, AX_Y + 0.25, (RING_Z[0] + RING_Z[1]) / 2), brushes: () => new Vector3(0, AX_Y - 0.4, RING_Z[1] + 0.1), shaft: () => new Vector3(0, AX_Y + 0.1, -1.9),
    lamp: () => new Vector3(LAMP.x, 1.2, LAMP.z), turbine: () => new Vector3(0, AX_Y + 1.15, TURB_Z), boiler: () => new Vector3(0, 2.05 + BR + 0.2, BOIL_Z), coal: () => new Vector3(0, 0.9, BOIL_Z + 0.5)
  };
  function screenOf(part) {
    const p = ANCHOR[part] ? ANCHOR[part]() : null; if (!p) return null; const q = p.clone().project(camera);
    return { x: (q.x + 1) / 2 * host.clientWidth, y: (1 - q.y) / 2 * host.clientHeight, behind: q.z > 1 };
  }
  const ray = new Raycaster(), ndc = new Vector2();
  function hit(clientX, clientY, list) {
    const r = renderer.domElement.getBoundingClientRect(); ndc.set((clientX - r.left) / r.width * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(list || pick, false); return h[0] || null;
  }
  const crankParts = [knob, arm, crankHit];
  function crankCenter() { const q = new Vector3(0, AX_Y, 2.55).project(camera); const r = renderer.domElement.getBoundingClientRect(); return { x: r.left + (q.x + 1) / 2 * r.width, y: r.top + (1 - q.y) / 2 * r.height }; }
  /* hướng của trục +z so với người nhìn: dương thì trục chĩa về phía người xem */
  function axisToward() { return camera.position.z - 2.55 > 0 ? 1 : -1; }

  return {
    renderer, scene, camera, controls, update, flyTo, stepFly, setQuality, get quality() { return quality; }, screenOf, hit, crankParts, crankCenter, axisToward,
    setLines(v) { linesVisible = v; }, setReduced(v) { reduced = v; }, setSteam(v) { steamBoost = v; }, get lampBright() { return lampBright; }, resize, VIEWS
  };
}

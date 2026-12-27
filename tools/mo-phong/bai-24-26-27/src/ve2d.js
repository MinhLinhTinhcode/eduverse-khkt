/* Bản 2D cho máy không chạy được 3D: lấy đúng vị trí nguyên tử, liên kết, lọ và giấy quỳ của cảnh, vẽ bằng canvas thường.
   Cùng nhãn, cùng câu hỏi, cùng nút. Thay cho WebGLRenderer nên phần còn lại của bài không phải đổi. */
export function ve2D(cv, lay) {
  const g = cv.getContext('2d'); let W = 1, H = 1, r = 1;
  const hex = (c, k = 1) => 'rgb(' + [c.r, c.g, c.b].map((v) => Math.round(Math.min(1, Math.pow(Math.max(0, v), 1 / 2.2) * k) * 255)).join() + ')';
  function render(sc, cam) {
    const { AT, BD, GA, GB, jars, strips, S, T } = lay(); sc.updateMatrixWorld(); cam.updateMatrixWorld(); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
    const p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(), m = new T.Matrix4(), rt = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), c = new T.Color();
    const px = (v) => { const u = v.clone().project(cam); return [(u.x + 1) / 2 * W, (1 - u.y) / 2 * H, u.z]; }, cho = (v, k) => Math.abs(px(v.clone().addScaledVector(rt, k))[0] - px(v)[0]);
    if (S.k > 0.5) {   // màn hình đầu: nải chuối và lọ giấm
      const u = Math.min(W / 13, H / 8), y = H * 0.72, x0 = W / 2; g.fillStyle = '#8a5530'; g.fillRect(0, y, W, H - y); g.lineCap = 'round';
      for (let i = -2; i <= 2; i++) { g.strokeStyle = i % 2 ? '#ffcf33' : '#f0b400'; g.lineWidth = u * 0.95; g.beginPath(); g.moveTo(x0 - 2.7 * u, y - 3.6 * u); g.quadraticCurveTo(x0 + (-2.7 + i * 1.4) * u, y - 3.1 * u, x0 + (-2.7 + i) * u, y - 0.5 * u); g.stroke(); }
      g.fillStyle = '#e59a35'; g.fillRect(x0 + 1.3 * u, y - 2.7 * u, 2.9 * u, 2.7 * u); g.strokeStyle = '#eafcff'; g.lineWidth = 4; g.strokeRect(x0 + 1.3 * u, y - 3.8 * u, 2.9 * u, 3.8 * u); g.fillStyle = '#e2d3ab'; g.fillRect(x0 + 1.1 * u, y - 4.2 * u, 3.3 * u, 0.6 * u); return;
    }
    if (jars.visible) strips.forEach((st, i) => {
      const o = new T.Vector3().setFromMatrixPosition(jars.children[i].matrixWorld), [x, y] = px(o), k = cho(o, 1); g.strokeStyle = '#eafcff'; g.lineWidth = 3;
      if (i) { g.fillStyle = i === 1 ? 'rgba(108,196,238,.45)' : 'rgba(242,184,67,.45)'; g.fillRect(x - 7.8 * k, y + 1.2 * k, 15.6 * k, 7.8 * k); } g.strokeRect(x - 8.1 * k, y - 9 * k, 16.2 * k, 18.4 * k);
      if (st.scale.x > 0.5) { const [a, b] = px(new T.Vector3().setFromMatrixPosition(st.matrixWorld)); g.fillStyle = hex(st.children[0].material.color); g.fillRect(a - 1.8 * k, b - 8 * k, 3.6 * k, 8 * k); g.fillStyle = hex(st.children[1].material.color); g.fillRect(a - 1.8 * k, b, 3.6 * k, 9 * k); }
    });
    const que = (M, mau) => { for (let i = 0; i < M.count; i++) { M.getMatrixAt(i, m); m.premultiply(M.matrixWorld).decompose(p, q, s); const d = new T.Vector3(0, s.y / 2, 0).applyQuaternion(q), a = px(p.clone().add(d)), b = px(p.clone().sub(d)); g.strokeStyle = mau; g.lineCap = 'butt'; g.lineWidth = Math.max(1, 2 * cho(p, s.x)); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } };
    const cau = (M, vien) => { const L = []; for (let i = 0; i < M.count; i++) { M.getMatrixAt(i, m); m.premultiply(M.matrixWorld).decompose(p, q, s); const a = px(p); L.push([a, cho(p, s.x), i]); } L.sort((a, b) => b[0][2] - a[0][2]).forEach(([a, R, i]) => { g.beginPath(); g.arc(a[0], a[1], R, 0, 7); if (vien) g.fillStyle = '#ffd23c'; else { M.getColorAt(i, c); const t = g.createRadialGradient(a[0] - R * 0.3, a[1] - R * 0.35, R * 0.1, a[0], a[1], R); t.addColorStop(0, hex(c, 1.35)); t.addColorStop(1, hex(c, 0.8)); g.fillStyle = t; } g.fill(); }); };
    que(GB, '#ffd23c'); cau(GA, true); que(BD, '#cfd6da'); cau(AT, false);
  }
  return { shadowMap: {}, render, setPixelRatio(v) { r = v; }, setSize(w, h) { W = w; H = h; cv.width = Math.round(w * r); cv.height = Math.round(h * r); } };
}

/* Phần dùng chung cho các trang dựng theo tệp mẫu của giáo viên (bai-14, bai-24-26-27, bai-38-39-40). Không gửi, không lưu dữ liệu nào. */
/* Lời đọc: tệp mp3 cùng tên miền; tải trước để đọc ngay và lần sau dùng được khi mất mạng */
export function taiAm() {
  const VOICE = {}, chung = window.__LOI_CHUNG || {}, WORDS = Object.assign({}, chung, window.__LOI || {});
  for (const k of Object.keys(chung).filter((x) => !/^[pw]_/.test(x)).concat(window.__AM || [])) {   // p_, w_ trong chung/: lời khen của trang Bài 42
    const u = (chung[k] ? '../chung/am/' : 'am/') + k + '.mp3', T = window.__TIENG; VOICE[k] = T ? T[u] : u; if (T) continue;   // __TIENG: bản gom một tệp (mot-tep.mjs)
    if (location.protocol.startsWith('http')) fetch(u).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b) VOICE[k] = URL.createObjectURL(b); }).catch(() => {});
  }
  return { VOICE, WORDS };
}
/* "Về bài học" quay lại đúng bài vừa mở: trang mở kèm #bai-NN. BAI = { số bài: trang SGK } */
export function veBai(el, BAI) {
  const m = location.hash.match(/^#bai-(\d+)$/), b = m && BAI[m[1]] ? m[1] : Object.keys(BAI)[0];
  el.href = '../../#/khtn-9/bai-' + b + '/' + BAI[b];
}
/* Điện thoại: chừa chỗ cho phụ đề ở đáy khung (đáy) và hàng nút ở trên (đỉnh) để không che mô hình */
export const nho = () => window.innerWidth <= 560;
export const chua = () => (nho() && !document.getElementById('app').classList.contains('wide') ? { day: 52, dinh: 46 } : { day: 0, dinh: 0 });
/* Thanh trượt: kéo bằng tay rồi thả gần một mức thì vào hẳn mức đó; phím mũi tên đi từng nấc 0,1 và không bị hút về mức cũ */
export function thanh(el) {
  const o = { tay: false }; el.addEventListener('pointerdown', () => { o.tay = true; });
  el.addEventListener('keydown', (e) => { o.tay = false; const d = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 }[e.key]; if (!d) return; e.preventDefault(); el.value = +el.value + d; el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change')); });
  return o;
}
/* nháy nhẹ khung hình khi chuyển thẳng sang một mức khác (không tua ngược phản ứng) */
export const nhay = (el, calm) => { if (!calm && el.animate) el.animate([{ opacity: 0.15 }, { opacity: 1 }], 320); };
/* Máy không chạy được 3D: thay bộ vẽ bằng ảnh chụp sẵn của từng mức (anh/0.webp … 4.webp, đã có nhãn), giữ nguyên câu hỏi và lời đọc */
export function anhThay(cv, S) {
  document.getElementById('app').classList.add('nhe');
  let W = 1, H = 1, pr = 1, cu = '';
  const g = cv.getContext('2d'), T = window.__TIENG, A = [0, 1, 2, 3, 4].map((k) => { const i = new Image(), u = 'anh/' + k + '.webp'; i.onload = () => { cu = ''; }; i.src = T ? T[u] : u; return i; });
  return { shadowMap: {}, setPixelRatio(x) { pr = Math.min(2, x); }, setSize(w, h) { W = w; H = h; cv.width = w * pr; cv.height = h * pr; cu = ''; },
    render() {
      const s = S(), k = s.dup && s.p > 2.5 ? 4 : Math.max(0, Math.min(4, Math.round(s.p))), i = A[k], q = k + '/' + W + '/' + H; if (q === cu || !i.naturalWidth) return; cu = q;
      const low = document.getElementById('low').hidden ? 0 : document.getElementById('dock').offsetHeight, h = H - low, z = Math.min(W / i.naturalWidth, h / i.naturalHeight), w = i.naturalWidth * z, c = i.naturalHeight * z;
      g.setTransform(pr, 0, 0, pr, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(i, (W - w) / 2, (h - c) / 2, w, c);
    } };
}
/* Nhãn nổi trên mô hình không được chui xuống dưới nút Về bài học, nhãn bản nháp hay hàng nút bên phải */
let lan = 0;
export function tranh() {
  if (lan++ % 4) return; const L = document.querySelectorAll('.rt'); if (!L.length) return;
  const K = ['bk', 'top'].map((k) => document.getElementById(k)).filter((e) => e && !e.hidden).map((e) => e.getBoundingClientRect());
  for (const t of L) {
    if (t.hidden || t.style.visibility === 'hidden') continue; const cu = parseFloat(t.style.marginTop) || 0, r = t.getBoundingClientRect(), y = r.top - cu; let d = 0;
    for (const [i, k] of K.entries()) if (r.left < k.right + (i ? 4 : 66) && r.right > k.left - 4 && y < k.bottom + (i ? 6 : 28) && y + r.height > k.top) d = Math.max(d, k.bottom + (i ? 8 : 30) - y);
    if (Math.abs(d - cu) > 1) t.style.marginTop = d ? d + 'px' : '';
  }
}

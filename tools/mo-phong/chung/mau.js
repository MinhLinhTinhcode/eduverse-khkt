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
export function veBai(el, BAI, mon = 'khtn-9') {   // mon: môn của bài; không có bài nào thì về danh sách bài Toán 9
  if (!Object.keys(BAI).length) { el.href = '../../#/toan-9'; return; }
  const m = location.hash.match(/^#bai-(\d+)$/), b = m && BAI[m[1]] ? m[1] : Object.keys(BAI)[0];
  el.href = '../../#/' + mon + '/bai-' + b + '/' + BAI[b];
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
  const DA = [];
  for (const t of L) {
    if (t.hidden || t.style.visibility === 'hidden') continue; const cu = parseFloat(t.style.marginTop) || 0, r = t.getBoundingClientRect(), y = r.top - cu; let d = 0;
    for (const [i, k] of K.entries()) if (r.left < k.right + (i ? 4 : 66) && r.right > k.left - 4 && y < k.bottom + (i ? 6 : 28) && y + r.height > k.top) d = Math.max(d, k.bottom + (i ? 8 : 30) - y);
    /* hai nhãn đè nhau (điện thoại): nhãn sau nhích lên trên nhãn trước */
    if (!d) for (const q of DA) if (r.left < q.r - 3 && r.right > q.l + 3 && y + d < q.b - 2 && y + d + r.height > q.t + 2) d = q.t - r.height - 2 - y;
    DA.push({ l: r.left, r: r.right, t: y + d, b: y + d + r.height });
    if (Math.abs(d - cu) > 1) t.style.marginTop = d ? d + 'px' : '';
  }
}
/* Ba nhiệm vụ nhỏ ở mục Khám phá. Chỉ tính khi em đã chạm hoặc kéo sau lúc nhận nhiệm vụ; xong thì reo, chờ đọc hết câu đang đọc rồi mới đọc nhiệm vụ sau.
   DS: [[điều kiện, câu hiện trên màn hình], …]; o: { mo: đang ở mục Khám phá?, ban: đang đọc?, say, ding }. Không lưu, không gửi gì. */
export function nhiemVu(DS, o) {
  const nv = { i: 0 }, het = 'Xong cả ba nhiệm vụ! Em tự do khám phá nhé.'; let cham = false, cho = false;
  const ve = () => { const e = document.getElementById('nv'); if (e) { xep(); e.innerHTML = nv.ruot(); e.className = 'nv' + (nv.i >= DS.length ? ' xong' : ''); if (e.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) e.animate([{ transform: 'scale(.92)', opacity: 0.3 }, { transform: 'none', opacity: 1 }], 320); } };
  nv.ruot = () => (nv.i < DS.length ? '<b>Nhiệm vụ ' + (nv.i + 1) + '/' + DS.length + '</b> ' + DS[nv.i][1] : het);
  nv.chu = () => '<span class="nv' + (nv.i >= DS.length ? ' xong' : '') + '" id="nv" role="status">' + nv.ruot() + '</span>';
  nv.doc = () => { cham = cho = false; return nv.i ? (nv.i < DS.length ? ['nv' + nv.i] : []) : ['kp', 'nv0']; };
  for (const k of ['pointerdown', 'keydown', 'input']) document.addEventListener(k, () => { cham = true; }, true);
  /* Khám phá gọn: lúc đầu chỉ thấy nhiệm vụ, thanh trượt ở khung mô hình và nút "Xem từ đầu". Nút khác nằm trong "Thêm".
     Nhiệm vụ cần nút nào thì nút đó hiện ngay (o.can: { số thứ tự nhiệm vụ: bộ chọn CSS }). Chỉ ẩn, hiện; không dời nút nên hình riêng trên nút giữ đúng. */
  let mo = false;
  const xep = () => {
    const s = document.getElementById('scr'), xem = document.getElementById('pl') || document.getElementById('play'); if (!s) return;
    if (!document.getElementById('nv') || !xem) { s.classList.remove('gon'); if (!document.querySelector('#steps [data-s="3"][aria-current]')) mo = false; return; }
    let t = document.getElementById('them');
    if (!t) {
      const h = document.createElement('div'); h.className = 'hang'; s.appendChild(h); h.appendChild(xem);
      t = document.createElement('button'); t.id = 'them'; t.type = 'button'; t.className = 'them'; h.appendChild(t);
      t.onclick = () => { mo = !mo; xep(); if (mo) (s.querySelector('.opts') || t).scrollIntoView({ block: 'nearest' }); };
    }
    const D = [...s.querySelectorAll('.opts > *, label')], can = [nv.i, nv.i - 1].map((k) => { const c = (o.can || {})[k], q = c && s.querySelector(c); return q && (q.closest('.stp') || q.closest('label') || q); });   /* nút của nhiệm vụ vừa xong còn ở lại, để em bấm tiếp không bị mất nút dưới tay */
    D.forEach((x) => x.classList.toggle('can', can.includes(x))); if (nv.i >= DS.length && !nv.tuDo) { nv.tuDo = true; mo = true; }
    s.classList.toggle('gon', !mo); t.textContent = mo ? 'Thu gọn' : 'Thêm'; t.setAttribute('aria-expanded', mo); t.hidden = !D.some((x) => !can.includes(x));
  };
  new MutationObserver(xep).observe(document.getElementById('scr'), { childList: true }); setTimeout(xep);
  /* tên mức đang đứng dưới thanh trượt (điện thoại chỉ hiện một tên cho to, dễ đọc) */
  const T = [...document.querySelectorAll('.tick > span')], K = document.getElementById('pk'); let nay = -1;
  if (K && T.length) setInterval(() => { const a = +K.min || 0, i = Math.round((K.value - a) / ((+K.max || 4) - a) * (T.length - 1)); if (i !== nay) { nay = i; T.forEach((x, j) => x.classList.toggle('nay', j === i)); } }, 120);
  setInterval(() => {
    if (!o.mo()) { cho = false; return; }
    if (nv.i < DS.length && cham && DS[nv.i][0]()) { nv.i++; cho = true; cham = nv.tha = false; o.ding(1); ve(); }
    if (cho && !o.ban()) { cho = false; o.say(nv.i >= DS.length ? ['nvhet'] : ['nvok' + (nv.i - 1), 'nv' + nv.i]); }
  }, 200);
  Object.defineProperty(nv, 'cham', { set(v) { cham = !!v; } });   // mẫu mới tự báo khi em vừa thả vật hay chạm chấm sáng
  return nv;
}

/* ---------- Trò "Nghe và tìm": nghe tên tiếng Anh, chạm đúng bộ phận trên mô hình (hoặc chọn nghĩa bằng nút). Không chấm điểm, không lưu ---------- */
export function ngheTim(o) {
  const t = { on: false, k: null, i: 0, ds: [] }, el = (id) => document.getElementById(id), tron = (L) => L.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const hoi = () => {
    const k = t.k = t.ds[t.i], P = o.PARTS[k], khac = tron(Object.keys(o.PARTS).filter((x) => x !== k && o.PARTS[x][1] !== P[1])); let xong = false; o.name(null);
    el('scr').innerHTML = o.head('Find the ' + P[0] + '.', 'Nghe, rồi chạm đúng bộ phận trên mô hình.', 'Câu ' + (t.i + 1) + '/' + t.ds.length + '. Em cũng có thể chọn nghĩa ở dưới.') +
      '<div class="two" id="ntc">' + tron([k, khac[0], khac[1]]).map((x) => '<button data-nt="' + x + '">' + o.PARTS[x][1] + '</button>').join('') + '</div><div class="fb" id="fb" role="status"></div><div class="two"><button id="ntn">Nghe lại</button><button id="ntq">Quay lại</button></div>';
    const tra = (x, trung) => {
      if (xong) return; const dung = x === k || trung, f = el('fb'); document.querySelectorAll('#ntc button').forEach((b) => { if (b.dataset.nt === x) b.className = dung ? 'good' : 'bad'; });
      if (!dung) { o.ding(0); f.className = 'fb no'; f.innerHTML = '<b>Chưa đúng.</b><span>Em nghe lại nhé.</span>'; o.say(['w_' + k]); return; }
      xong = true; o.ding(1); document.querySelectorAll('#ntc button').forEach((b) => { b.className = b.dataset.nt === k ? 'good' : ''; b.disabled = true; });
      f.className = 'fb ok'; f.innerHTML = '<b lang="en">' + P[0] + '</b><span>' + P[2] + ' ' + P[1] + '</span>'; o.name(k); const n = el('ntn'); n.textContent = t.i + 1 < t.ds.length ? 'Câu tiếp' : 'Xong'; n.className = 'go'; n.onclick = () => { if (++t.i < t.ds.length) hoi(); else het(); };
    };
    t.chon = tra; el('ntc').onclick = (e) => { const b = e.target.closest('button'); if (b && !b.disabled) tra(b.dataset.nt); }; el('ntn').onclick = () => o.say(['w_' + k]); el('ntq').onclick = () => o.go(3); o.say(['w_' + k]);
  };
  const het = () => { t.chon = () => {}; o.name(null); o.ding(1); el('scr').innerHTML = o.head('I know ' + t.ds.length + ' new words!', 'Em đã tìm đúng:', '') + '<div class="cards">' + t.ds.map((k) => '<div class="card"><b lang="en">' + o.PARTS[k][0] + '</b><span>' + o.PARTS[k][1] + '</span></div>').join('') + '</div><div class="two"><button id="ntn">Chơi lại</button><button id="ntq" class="go">Quay lại</button></div>'; el('ntn').onclick = () => t.mo(); el('ntq').onclick = () => o.go(3); };
  t.chon = () => {};
  /* chờ hai khung hình để mô hình đứng yên rồi mới lấy các bộ phận đang thấy được; cảnh có ít hơn hai bộ phận thì chuyển mức */
  t.mo = () => { t.on = true; o.don(); const thu = (L) => requestAnimationFrame(() => requestAnimationFrame(() => { if (!t.on) return; const A = tron(o.avail()); if (A.length < 2 && L.length) { o.muc(L[0]); thu(L.slice(1)); return; } if (!A.length) { o.go(3); return; } t.ds = A.slice(0, 3); t.i = 0; hoi();
    /* bảng câu hỏi làm khung hình đổi cỡ: chỉ giữ bộ phận vẫn còn thấy trong khung mới */
    requestAnimationFrame(() => requestAnimationFrame(() => { if (!t.on || t.i) return; const B = o.avail(), C = A.filter((k) => B.includes(k)).slice(0, 3); if (C.length && C.join() !== t.ds.join()) { t.ds = C; hoi(); } })); })); thu([3, 2, 1, 4]); };
  return t;
}

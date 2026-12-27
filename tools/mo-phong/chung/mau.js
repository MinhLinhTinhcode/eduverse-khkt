/* Phần dùng chung cho các trang dựng theo tệp mẫu của giáo viên (bai-14, bai-24-26-27, bai-39-40). Không gửi, không lưu dữ liệu nào. */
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

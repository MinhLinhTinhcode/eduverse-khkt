/* Hàm tính thuần của mô hình máy phát điện xoay chiều (không phụ thuộc giao diện).
   Quy ước góc quay θ: góc giữa pháp tuyến của khung dây và đường sức từ.
     θ = 0°   : mặt khung VUÔNG GÓC với đường sức → đường sức xuyên qua nhiều nhất, dòng điện bằng 0.
     θ = 90°  : mặt khung SONG SONG với đường sức → không đường sức nào xuyên qua, dòng điện lớn nhất.
   Từ thông Φ = B·S·cosθ  →  suất điện động e = B·S·ω·sinθ (đổi dấu sau mỗi nửa vòng).
   Cường độ dòng điện dùng đơn vị TƯƠNG ĐỐI: i = (n / n0)·sinθ, n là số vòng/giây, n0 = tốc độ quan sát.
   Khung đứng yên thật (n = 0) thì i = 0 ở mọi góc. */
export const W2 = 0.75;                 // nửa bề rộng khung dây (mét trong cảnh)
export const LINES_Y = [-0.6, -0.36, -0.12, 0.12, 0.36, 0.6];   // 6 hàng × 3 cột = 18 đường sức, đều nằm trong khung khi θ = 0
export const LINES_Z = [-0.55, 0, 0.55];
export const N0 = 0.4;                  // vòng/giây khi quan sát
export const N_MAX = 1.6;
export const N_OBS = 0.8;               // tốc độ quay đều dùng ở bước Quan sát
const TAU = Math.PI * 2;
export const wrap = (a) => ((a % TAU) + TAU) % TAU;
export const deg = (a) => Math.round(wrap(a) * 180 / Math.PI) % 360;
/* Đường sức thứ k có xuyên qua khung không: hình chiếu của khung lên mặt vuông góc với đường sức
   có bề rộng 2·W2·|cosθ| (theo trục y) và dài hết khung (theo trục z). */
export function through(theta, y) { return Math.abs(y) < W2 * Math.abs(Math.cos(theta)) - 1e-9; }
export function count(theta) { let c = 0; for (const y of LINES_Y) if (through(theta, y)) c += LINES_Z.length; return c; }
/* Một trạng thái duy nhất → mọi thứ hiển thị (đường sức, đèn, đồ thị, hạt dòng điện) đều lấy từ đây. */
export function state(theta, n) {
  const sn = Math.sin(theta), i = (n === 0 || Math.abs(sn) < 1e-9) ? 0 : (n / N0) * sn;
  const imax = N_MAX / N0;
  const s = Math.abs(i) < 1e-9 ? 0 : Math.sign(i);
  return {
    theta: wrap(theta), deg: deg(theta), n, count: count(theta), flux: Math.cos(theta),
    i, imax, dir: s,                                      // dir: +1 chiều thuận, −1 chiều ngược, 0 không có dòng
    bright: Math.pow(Math.min(1, Math.abs(i) / imax), 0.5), // độ sáng đèn tức thời 0…1
    f: n                                                  // máy 2 cực: tần số (Hz) = số vòng/giây
  };
}

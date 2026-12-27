/* Hàm tính thuần của máy phát điện xoay chiều một khung dây (không đụng giao diện).
   th: góc giữa pháp tuyến khung và đường sức (rad); th = 0: mặt khung vuông góc với đường sức. f: tốc độ quay (vòng/giây, 0,25–1).
   Từ thông tỉ lệ cos(th) nên dòng điện tỉ lệ f·sin(th). Giá trị tương đối, không phải ampe. Giả thiết: khung quay đều trong từ trường đều. */
export const ROWS=[-1,-.6,-.2,.2,.6,1],COLS=[-.85,0,.85],W=1.2;      // 18 đường sức; W: nửa bề cao của khung
export const dong=(th,f)=>f*Math.sin(th);
export const xuyen=(y,th)=>Math.abs(y)<W*Math.abs(Math.cos(th))-1e-6;   // đường sức ở độ cao y có xuyên qua khung không
export const demDuong=(th)=>ROWS.filter((y)=>xuyen(y,th)).length*COLS.length;

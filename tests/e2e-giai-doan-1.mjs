/* Kiểm thử giao diện Giai đoạn 1 (Playwright + Chrome). Cần máy chủ thử ở http://localhost:8788. */
import { chromium } from 'playwright';
const B='http://localhost:8788/';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const res=[]; const ok=(n,c,x='')=>{res.push((c?'PASS ':'FAIL ')+n+(x?' — '+x:''));};
async function page(w,h){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|Failed to load resource/.test(m.text()))errs.push(m.text())});await p.route('**/fonts.g*/**',r=>r.abort());p.errs=errs;return p;}
const go=async(p,h,t=900)=>{await p.goto(B+h,{waitUntil:'domcontentloaded'});await p.waitForTimeout(t);};

/* ---------- 360 px ---------- */
let p=await page(360,740);
await p.goto(B,{waitUntil:'domcontentloaded'}); await p.evaluate(()=>localStorage.clear()); await go(p,'#/',2600);
const gask=await p.$('#gask'); ok('Màn chào lần đầu có nút Học sinh/Giáo viên (360 px)', gask && await p.$('#gask [data-role-set="teacher"]'));
const tb=await p.$('#gask [data-role-set="teacher"]'); if(tb){const bb=await tb.boundingBox(); ok('Nút Giáo viên ở màn chào có kích thước ≥ 44 px cao', bb && bb.height>=44 && bb.width>0, JSON.stringify(bb));}
ok('Màn chào ghi "Sắp có" cho lớp 6, 7', (await p.$$eval('#gask .gsel__soon',e=>e.length))===2);
await p.screenshot({path:'/tmp/dev/shots/360-man-chao.png'});
await p.click('#gask [data-set-grade="7"]'); await p.waitForTimeout(400);
await p.evaluate(()=>{const b=document.querySelector('[data-open-drawer], .bar--top .brand, [data-dsb-open]'); if(b) b.click();}); await p.waitForTimeout(500);
const dr=await p.$eval('#dsb', el=>({role: !!el.querySelector('.dsb__role [data-role-set="teacher"]'), note: (el.querySelector('.gsel__note')||{}).textContent||'', nav:[...el.querySelectorAll('.dsb__a span')].map(s=>s.textContent)})).catch(()=>null);
ok('Menu trên điện thoại có nút Học sinh/Giáo viên', dr && dr.role);
ok('Chọn lớp 7: có dòng dẫn sang từ vựng Toán', dr && /từ vựng Toán/.test(dr.note), dr && dr.note);
ok('Menu đã ẩn Diễn đàn, Tin nhắn, Bạn bè; Cửa hàng bật lại (23/12)', dr && !dr.nav.some(t=>/Diễn đàn|Tin nhắn|Bạn bè/.test(t)) && dr.nav.some(t=>/Cửa hàng/.test(t)), dr && dr.nav.join(','));
await p.screenshot({path:'/tmp/dev/shots/360-menu.png'});
await p.evaluate(()=>localStorage.setItem('sgk.grade','9'));
await go(p,'#/',1200);
const enVis=await p.$$eval('.home--v5 .hm-h .en, .home--v5 .hero3 .en', els=>els.filter(e=>getComputedStyle(e).display!=='none'&&e.textContent.trim()).length).catch(()=>0);
ok('Trang chủ 360 px: dòng tiếng Anh của tiêu đề vẫn hiện', enVis>0, 'số dòng: '+enVis);
await p.screenshot({path:'/tmp/dev/shots/360-trang-chu.png'});
// mục 3: bài tập nhanh
await go(p,'#/lop-9/bai-1/hoc-nhanh',1400);
ok('Học nhanh giữ địa chỉ riêng …/hoc-nhanh', /\/hoc-nhanh$/.test(await p.evaluate(()=>location.hash)) && !!(await p.$('.duo')), await p.evaluate(()=>location.hash));
await p.screenshot({path:'/tmp/dev/shots/360-hoc-nhanh.png'});
await p.goBack(); await p.waitForTimeout(700);
ok('Bấm Quay lại: hộp học nhanh đóng', !(await p.$('.duo')), await p.evaluate(()=>location.hash));
await go(p,'#/lop-9/bai-1/hoc-nhanh',1200); await go(p,'#/khtn-9',800);
ok('Đổi sang trang khác: hộp học nhanh không còn che màn hình', !(await p.$('.duo')));
// mục 7: trang bị tắt
await go(p,'#/dien-dan',800); ok('#/dien-dan bị chặn, về trang chủ', (await p.evaluate(()=>location.hash))==='#/');
await go(p,'#/cua-hang',800); ok('#/cua-hang mở Cửa hàng xu (bật lại 23/12)', /Cửa hàng xu/.test(await p.$eval('h1',h=>h.textContent).catch(()=>'')));
await go(p,'#/xep-hang',1200); const rk=await p.evaluate(()=>document.body.innerText);
ok('Xếp hạng khi chưa đăng nhập: mời đăng nhập và vào lớp', /xem bảng xếp hạng của lớp/.test(rk));
// mục 11
await go(p,'#/nguon-hoc-lieu',800); ok('Trang Nguồn học liệu có nội dung', (await p.$$eval('.src__i',e=>e.length))>=8);
await p.screenshot({path:'/tmp/dev/shots/360-nguon.png',fullPage:false});
// mục 9
await go(p,'#/tu-vung-toan/9',1000);
const vt=await p.evaluate(()=>document.body.innerText);
ok('Từ vựng Toán 9: câu ví dụ có lại công thức x + 3y = 2', /x\s*\+\s*3y\s*=\s*2 is a linear equation/.test(vt));
ok('Từ vựng Toán 9: "system of equations" = hệ phương trình', /system of equations[\s\S]{0,40}hệ phương trình/.test(vt));
await p.screenshot({path:'/tmp/dev/shots/360-tu-vung.png'});
await go(p,'#/tu-vung-toan/6',1000); const v6=await p.evaluate(()=>document.body.innerText);
ok('Từ vựng Toán 6: "$400" hiện đúng (không bị coi là công thức)', /\$400/.test(v6));
// mục 10
await go(p,'#/giao-tiep/thay/nhom',900);   /* Luyện nói bản 3.0: thẻ tình huống, 6 mẫu câu cơ bản trước, rồi A2/B1/B2 */
const lv=await p.evaluate(()=>({h:[...document.querySelectorAll('.tk__h2')].map(e=>e.textContent), pairs:[...document.querySelectorAll('.cn__t b')].some(e=>/^Work in pairs\.$/.test(e.textContent))}));
ok('Câu giáo viên: 6 mẫu câu cơ bản hiện trước, câu khó xếp theo mức', /Mẫu câu cơ bản/.test(lv.h[0]||'') && lv.h.some(t=>/mức B1/.test(t)), JSON.stringify(lv.h));
ok('Có câu "Work in pairs." trong nhóm Làm nhóm', lv.pairs);
await p.screenshot({path:'/tmp/dev/shots/360-cau-giao-vien.png'});
ok('Không lỗi trong bảng điều khiển (360 px)', p.errs.length===0, p.errs.slice(0,3).join(' | '));

/* ---------- 1280 px ---------- */
const q=await page(1280,860);
await q.goto(B,{waitUntil:'domcontentloaded'}); await q.evaluate(()=>{localStorage.clear();localStorage.setItem('sgk.grade','9');localStorage.setItem('sgk.gradeAsk','1');});
await go(q,'#/',1500); await q.screenshot({path:'/tmp/dev/shots/1280-trang-chu.png'});
// tìm trang có thí nghiệm Hình 11.1
await go(q,'#/khtn-9/bai-11/53',1200);   /* #/khtn-9/bai-11 là trang đi kèm SGK; sách trong app ở …/53 */
for(let i=0;i<6 && !(await q.$('[data-lab="circ-h111"], .cl'));i++){ await q.keyboard.press('ArrowRight'); await q.waitForTimeout(400); }
const st=await q.evaluate(()=>{const o=document.querySelector('.cl'); if(!o) return null; return {status:(o.querySelector('.olab__status')||{}).textContent||'', gauges:(o.querySelector('[data-r="gauges"]')||{}).textContent||''};});
ok('Bài 11: mạch Hình 11.1 có ampe kế đã nối, đèn sáng bình thường', st && /0,6/.test(st.gauges) && !/cháy|Quá thang|Cảnh báo/.test(st.status), JSON.stringify(st));
const lab=await q.$('.cl'); if(lab){ await lab.scrollIntoViewIfNeeded(); await q.waitForTimeout(300); await q.screenshot({path:'/tmp/dev/shots/1280-bai11-mach.png'}); }
// mục 4: tương phản nút Ghi kết quả
await go(q,'#/khtn-9/bai-6',1200);
for(let i=0;i<6 && !(await q.$('[data-act="rec"]'));i++){ await q.keyboard.press('ArrowRight'); await q.waitForTimeout(400); }
const con=await q.evaluate(()=>{const b=document.querySelector('[data-act="rec"]'); if(!b) return null; const cs=getComputedStyle(b); const rgb=(s)=>s.match(/\d+(\.\d+)?/g).slice(0,3).map(Number); const L=(c)=>{const a=c.map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*a[0]+0.7152*a[1]+0.0722*a[2]}; const f=L(rgb(cs.color)), g=L(rgb(cs.backgroundColor)); return {fg:cs.color,bg:cs.backgroundColor,ratio:(Math.max(f,g)+0.05)/(Math.min(f,g)+0.05)};});
ok('Nút "Ghi kết quả" tương phản ≥ 4,5:1', con && con.ratio>=4.5, JSON.stringify(con));
if(await q.$('[data-act="rec"]')){ const r=await q.$('[data-act="rec"]'); await r.scrollIntoViewIfNeeded(); await r.click(); await q.waitForTimeout(300);
  const flip=await q.evaluate(()=>{const f=document.querySelector('.flip'); return f? getComputedStyle(f).opacity : 'none';});
  ok('Đang làm thí nghiệm: thanh lật trang ẩn đi', flip==='0' || flip==='none', 'opacity '+flip);
  await q.screenshot({path:'/tmp/dev/shots/1280-bai6-ghi-ket-qua.png'}); }
await go(q,'#/giao-tiep/thay/pl-mo',800); await q.screenshot({path:'/tmp/dev/shots/1280-cau-giao-vien.png'});
await go(q,'#/nguon-hoc-lieu',800); await q.screenshot({path:'/tmp/dev/shots/1280-nguon.png'});
const nav=await q.$$eval('#dsb .dsb__a span',e=>e.map(x=>x.textContent)); ok('Menu máy tính đã ẩn 3 mục mạng xã hội', !nav.some(t=>/Diễn đàn|Tin nhắn|Bạn bè/.test(t)), nav.join(','));
const roleDesk=await q.$('.bar--top .role [data-role-set="teacher"], .role [data-role-set="teacher"]'); ok('Máy tính: vẫn có nút Học sinh/Giáo viên', !!roleDesk);
ok('Không lỗi trong bảng điều khiển (1280 px)', q.errs.length===0, q.errs.slice(0,3).join(' | '));
console.log(res.join('\n'));
await b.close();

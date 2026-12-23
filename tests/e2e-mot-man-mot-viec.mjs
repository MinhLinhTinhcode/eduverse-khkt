/* Kiểm thử: mỗi màn hình một việc, mục lục sách, Góc giáo viên (≤ 3 chạm). Cần máy chủ thử ở http://localhost:8788. */
import { chromium } from 'playwright';
const B='http://localhost:8788/';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const res=[]; const ok=(n,c,x='')=>res.push((c?'PASS ':'FAIL ')+n+(x?' — '+x:''));
const errs=[];
async function pg(w,h){const p=await b.newPage({viewport:{width:w,height:h},hasTouch:w<500,isMobile:w<500});await p.route('**/fonts.g*/**',r=>r.abort());p.on('pageerror',e=>errs.push(e.message));return p;}
const p=await pg(360,740);
await p.goto(B); await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sgk.gradeAsk','1');localStorage.setItem('sgk.grade','9');});
await p.goto(B+'#/'); await p.waitForTimeout(1500);
const h=await p.evaluate(()=>({links:[...document.querySelectorAll('main a[href]')].map(a=>a.getAttribute('href')), tab:[...document.querySelectorAll('#tabbar a span:last-child')].map(s=>s.textContent), sw:document.documentElement.scrollWidth}));
ok('Trang Học chỉ có: Học tiếp + các cuốn sách (không trò chơi, xếp hạng, luyện tập)', h.links.every(l=>/^#\/(lop|toan|khtn)-\d+(\/bai-[\w-]+)?$/.test(l)), h.links.join(' '));
ok('Thanh dưới: Học, Giao tiếp, Xếp hạng, Tôi', h.tab.join(',')==='Học,Giao tiếp,Xếp hạng,Tôi', h.tab.join(','));
ok('Trang Học 360 px không tràn ngang', h.sw===360, ''+h.sw);
await p.screenshot({path:'/tmp/dev/shots/k3-360-hoc.png'});
await p.click('a[href="#/khtn-9"]'); await p.waitForTimeout(900);
const toc=await p.evaluate(()=>({h:location.hash, prac:document.querySelectorAll('.lesson__prac').length, first:(document.querySelector('.lesson__link')||{}).getAttribute?.('href'), ch:document.querySelectorAll('main h2, main h3').length}));
ok('Bấm sách mở mục lục theo chương, mỗi bài một nút Đọc bài (không có nút Luyện tập)', toc.h==='#/khtn-9'&&toc.prac===0&&/^#\/khtn-9\/bai-\d+$/.test(toc.first), JSON.stringify(toc));
await p.screenshot({path:'/tmp/dev/shots/k3-360-mucluc.png'});
const ll=await p.$('.lesson__link >> visible=true'); if(ll) await ll.click(); else { await p.click('summary >> visible=true').catch(()=>{}); await p.waitForTimeout(300); await p.click('.lesson__link >> visible=true'); } await p.waitForTimeout(1200);
const rd=await p.evaluate(()=>({h:location.hash, duo:!!document.querySelector('.duo'), book:!!document.querySelector('.book .page'), warm:!!document.querySelector('.warm'), tabs:[...document.querySelectorAll('.ws__tabs a, .wstab a, [class*="ws__tab"] a')].map(a=>a.textContent.trim().replace(/\s+/g,' ')).slice(0,8)}));
ok('Bấm bài mở trang đọc sách, không mở bài tập, không có dải khởi động', rd.book&&!rd.duo&&!rd.warm, JSON.stringify(rd));
// menu trượt
await p.goto(B+'#/'); await p.waitForTimeout(900);
await p.evaluate(()=>{const b=document.querySelector('.bar--top .brand, [data-open-drawer]'); b&&b.click();}); await p.waitForTimeout(500);
const nav=await p.$$eval('#dsb .dsb__a span',e=>e.map(x=>x.textContent));
ok('Menu không còn Luyện tập, Thử thách, Nhóm học, Bạn bè, Tin nhắn, Diễn đàn, Cửa hàng', !nav.some(t=>/Luyện tập|Thử thách|Nhóm|Bạn bè|Tin nhắn|Diễn đàn|Cửa hàng/.test(t)), nav.join(','));
for (const r of ['#/nhom','#/cuoc-thi','#/ban-be']) { await p.goto(B+r); await p.waitForTimeout(500); ok(r+' bị chặn', await p.evaluate(()=>location.hash)==='#/'); }
// Vai giáo viên: đếm chạm
await p.goto(B); await p.evaluate(()=>{localStorage.clear();}); await p.goto(B+'#/'); await p.waitForTimeout(2400);
let taps=0; const tap=async(sel)=>{const el=await p.$(sel+' >> visible=true'); if(!el) return false; await el.click(); taps++; await p.waitForTimeout(600); return true;};
await tap('#gask [data-role-set="teacher"]'); await tap('#gask [data-set-grade="9"]'); taps=0;   /* chọn vai ở màn chào lần đầu, không tính */
await p.goto(B+'#/'); await p.waitForTimeout(900);
const th=await p.evaluate(()=>[...document.querySelectorAll('.tch__a b')].map(b=>b.textContent));
ok('Chế độ Giáo viên: trang Học thành Góc giáo viên, đúng 2 việc', th.length===2, th.join(' | '));
await p.screenshot({path:'/tmp/dev/shots/k3-360-gocgv.png'});
await tap('a.tch__a[href="#/giao-tiep/thay"]'); await tap('a[href^="#/giao-tiep/thay/"]');
let said=false; await p.exposeFunction('__said',()=>{said=true;}).catch(()=>{});
await p.evaluate(()=>{window.speechSynthesis && (window.speechSynthesis.speak=function(){window.__said();});});
const okTap=await tap('.tk__b[data-say]');
ok('Giáo viên nghe 1 câu tiếng Anh trong ≤ 3 chạm', okTap && taps<=3, taps+' chạm');
await p.screenshot({path:'/tmp/dev/shots/k3-360-noi.png'});
await p.goto(B+'#/giao-vien/giao-bai'); await p.waitForTimeout(1000);
const opts=await p.evaluate(()=>[...document.querySelectorAll('[data-asg-lesson] optgroup')].map(o=>o.label));
ok('Giao bài từ Góc giáo viên: chỉ bài của lớp 9', opts.length>0 && opts.every(l=>/9$/.test(l)), opts.join(','));
await p.goto(B+'#/khtn-9/bai-11/giao-vien'); await p.waitForTimeout(1000);
const opts2=await p.evaluate(()=>[...document.querySelectorAll('[data-asg-lesson] optgroup')].map(o=>o.label));
ok('Giao bài mở từ KHTN 9 bài 11: chỉ hiện bài KHTN 9', opts2.join(',')==='Khoa học tự nhiên 9'||(opts2.length===1&&/Khoa học/.test(opts2[0])), opts2.join(','));
await p.screenshot({path:'/tmp/dev/shots/k3-360-giaobai.png'});
const q=await pg(1280,860);
await q.goto(B); await q.evaluate(()=>{localStorage.clear();localStorage.setItem('sgk.gradeAsk','1');localStorage.setItem('sgk.grade','9');});
await q.goto(B+'#/'); await q.waitForTimeout(1300); await q.screenshot({path:'/tmp/dev/shots/k3-1280-hoc.png'});
const nav2=await q.$$eval('#dsb .dsb__a span',e=>e.map(x=>x.textContent)); ok('Thanh bên máy tính gọn', !nav2.some(t=>/Luyện tập|Thử thách|Nhóm|Bạn bè/.test(t)), nav2.join(','));
await q.goto(B+'#/khtn-9/bai-6'); await q.waitForTimeout(1300); await q.screenshot({path:'/tmp/dev/shots/k3-1280-bai6.png'});
const tabs=await q.evaluate(()=>[...document.querySelectorAll('a,button')].filter(x=>x.offsetParent!==null).map(x=>x.textContent.trim()).filter(t=>/Trò chơi khởi động|Bảng xếp hạng|Khởi động/.test(t)));
ok('Trang bài: không còn tab Trò chơi khởi động, Bảng xếp hạng, dải Khởi động', tabs.length===0, tabs.join('|'));
ok('Không lỗi trang', errs.length===0, errs.slice(0,3).join(' | '));
console.log(res.join('\n')); await b.close();

/* Giữ nguyên hình, màu, lời văn, giọng đọc và trình tự của tệp mẫu do giáo viên gửi; phần sửa thêm ghi ở PHIEN_BAN.md (2.19). */
import { taiAm, veBai, nhay, nho, chua, thanh, anhThay, tranh, nhiemVu } from '../../chung/mau.js';
const THREE=window.THREE,{VOICE,WORDS}=taiAm();
const $=i=>document.getElementById(i),T=THREE,PI=Math.PI,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
/* p: 0 nhôm · 1 ấn viên bi, các lớp trượt · 2 thêm nguyên tố khác · 3 so sánh · 4 thép */
const S={begun:false,step:0,pred:-1,pos:0,ans:[-1,-1],sum:false,order:[],p:0,sound:true,cc:true};
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(4711),ease=x=>{x=cl(x);return x*x*(3-2*x)};
let R,nhe=false;try{if(/[?&]2d\b/.test(location.search))throw 0;R=new T.WebGLRenderer({canvas:$('cv'),alpha:true,antialias:true,powerPreference:'high-performance'})}catch(e){/* máy không chạy được 3D: hiện hình 2D chụp sẵn ở từng mức, cùng câu hỏi và lời đọc */nhe=true;R=anhThay($('cv'),()=>S)}
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.92;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,1,1200);
if(!nhe){const p=new T.PMREMGenerator(R);sc.environment=p.fromScene(new T.RoomEnvironment(),.03).texture;sc.environmentIntensity=.62;p.dispose()}
sc.add(new T.HemisphereLight(0xf2f8ff,0x7d8aa0,.7));const sun=new T.DirectionalLight(0xfff0d8,2.4);sun.position.set(-26,46,44);sun.target.position.set(9,0,0);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-38,right:38,top:26,bottom:-26,near:5,far:130});sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;sun.shadow.radius=4;sc.add(sun,sun.target);
const pm=(c,r=.4,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,...o}),me=(g,m,to=sc)=>{const x=new T.Mesh(g,m);x.castShadow=x.receiveShadow=true;to.add(x);return x};
/* ---------- Tinh thể: các lớp nguyên tử xếp khít ---------- */
const X0=9,X2=28,CY=5.4,LR=7.7,D=1.42,AR=D*.475,HY=D*Math.sqrt(2/3),ZS=D/(2*Math.sqrt(3)),NL=6;
/* lớp thứ k lệch so với lớp dưới một đoạn (D/2, ZS): xếp A, B, C */
const LAT=[];for(let k=0;k<NL;k++){const c=k%3;for(let j=-2;j<=2;j++)for(let i=-3;i<=2;i++){const x=(i+.5+(((j%2)+2)%2)*.5+c*.5)*D-(c===2?D:0),z=j*D*.866+c*ZS;LAT.push({k,i,j,x:x-.25*D,y:(k-(NL-1)/2)*HY,z:z-ZS})}}
/* một bước trượt đi theo hai nửa bước, len qua chỗ trũng giữa các nguyên tử lớp dưới */
const slip=f=>{const n=Math.floor(f+1e-9),u=cl(f-n),t=u<.5?2*u:2-2*u;return[(n+u)*D,t*ZS,.1*D*Math.sin(2*PI*u)**2]};
const PL=[1,3];/* mặt trượt nằm ngay trên lớp 1 và lớp 3 */
const SPEC={al:[0xb4c3d4,1,.24],cu:[0xd9621f,.82,.26],mg:[0x2fae6c,1.13,.3],mn:[0x8257e0,.84,.28],fe:[0x7488a6,1,.27],c:[0x1d2228,.46,.35]};
const sph=new T.SphereGeometry(1,nho()?16:22,nho()?11:15),mk=(k,n)=>{const [c,,r]=SPEC[k],m=new T.InstancedMesh(sph,pm(c,r,{metalness:k==='c'?.1:.62,clearcoat:.5,clearcoatRoughness:.25}),n);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;sc.add(m);return m};
const NA=LAT.length,AL=mk('al',NA*2),FR={cu:mk('cu',24),mg:mk('mg',24),mn:mk('mn',12)};
/* nguyên tử thêm vào: rải gần các mặt trượt, không đứng sát nhau */
const SUB=[];{const kinds=['cu','mg','cu','mg','mn'];const at=(k,i,j)=>LAT.findIndex(a=>a.k===k&&a.i===i&&a.j===j);const L=[[5,0,2],[5,-2,1],[5,2,0],[4,-1,2],[4,2,2],[4,1,-1],[3,-3,2],[3,1,2],[3,-1,0],[3,2,0],[2,-1,2],[2,2,1],[2,0,-1],[2,2,-2],[1,-2,2],[1,1,2],[1,2,0],[1,-1,-1],[0,0,2],[0,-3,1],[0,2,0],[5,-1,-2],[2,-3,-1],[4,3,-2]];L.forEach((a,n)=>{const q=at(...a);if(q>=0)SUB.push({a:q,s:kinds[n%5],d:rnd(),from:V((rnd()*2-1)*9,11+rnd()*5,4+rnd()*5)})})}
const isS=new Map(SUB.map((s,n)=>[s.a,n]));
/* nguyên tử to đẩy, nguyên tử nhỏ hút các nguyên tử quanh nó một chút */
const DIS=LAT.map((a,i)=>{const o=V();for(const s of SUB){const b=LAT[s.a],dx=a.x-b.x,dy=a.y-b.y,dz=a.z-b.z,l=Math.hypot(dx,dy,dz);if(l<.1||l>D*2.2)continue;const f=(SPEC[s.s][1]-1)*AR*1.0*Math.exp(-(l/D-1)*1.6)/l;o.x+=dx*f;o.y+=dy*f;o.z+=dz*f}return o});
/* ---------- Thép: sắt và carbon ---------- */
const FL_=1.86,FEA=[],CA=[];for(let x=0;x<6;x++)for(let y=0;y<5;y++)for(let z=0;z<4;z++){FEA.push(V((x-2.5)*FL_,(y-2)*FL_,(z-1.5)*FL_));if(x<5&&y<4&&z<3)FEA.push(V((x-2)*FL_,(y-1.5)*FL_,(z-1)*FL_))}
for(const [x,y,z] of [[0,1,3],[2,3,3],[3,0,3],[4,2,3],[1,4,2],[1,2,1],[3,3,1]]){const c=V((x+.5-2.5)*FL_,(y-2)*FL_,(z-1.5)*FL_);CA.push(c)}
const FR_=FL_*Math.sqrt(3)/4*.9,fe=mk('fe',FEA.length),ca=mk('c',CA.length);{const m=new T.Matrix4(),q=Q();FEA.forEach((p,i)=>{const v=p.clone();for(const c of CA){const d=v.clone().sub(c),l=d.length();if(l<FL_*1.05)v.add(d.multiplyScalar(.13*FL_/l*(l<FL_*.6?1:.4)))}FEA[i]=v;fe.setMatrixAt(i,m.compose(V(X2+v.x,CY+v.y,v.z),q,V(FR_,FR_,FR_)))});CA.forEach((p,i)=>ca.setMatrixAt(i,m.compose(V(X2+p.x,CY+p.y,p.z),q,V(.46,.46,.46))))}
/* ---------- Kính phóng to quanh mỗi khối nguyên tử ---------- */
const rimM=pm(0xf4c46a,.25,{metalness:.8,clearcoat:.6}),disM=new T.MeshBasicMaterial({color:0x10243f}),rayM=new T.MeshBasicMaterial({color:0xffe2a3,transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false});
const TOP=-6.4,BX=8.4,BH=3.4,BZ=6.2;
const lens=[-X0,X0,X2].map(x=>{const g=new T.Group();g.position.set(x,CY,0);sc.add(g);const r=me(new T.TorusGeometry(LR,.2,20,120),rimM,g);r.position.z=-4.4;const d=me(new T.CylinderGeometry(LR,LR,.12,90),disM,g);d.rotation.x=PI/2;d.position.z=-4.55;d.castShadow=false;d.receiveShadow=false;
 /* tia nối một chấm nhỏ trên vật thật với kính */
 const P=[[x-2.9,TOP-BH*.5,BZ/2+.06]],a=[...Array(41)].map((_,i)=>PI*(1.1+.8*i/40)).map(t=>[x+Math.cos(t)*(LR+.1),CY+Math.sin(t)*(LR+.1),-4.4]),ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(new Float32Array(a.slice(1).flatMap((q,i)=>[...P[0],...a[i],...q])),3));const f=new T.Mesh(ge,rayM);f.renderOrder=1;sc.add(f);const dot=me(new T.TorusGeometry(.26,.07,10,30),rimM);dot.position.set(...P[0]);return g});
/* ---------- Bàn, hai khối kim loại, máy ấn ---------- */
const rbox=(w,h,d,r,n=6)=>{const g=new T.BoxGeometry(w,h,d,n*2,n*2,n*2),p=g.attributes.position,v=V(),c=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);/* dồn điểm về góc để bo tròn */const f=(x,L)=>{const s=Math.sign(x),a=Math.abs(x)/(L/2);return s*(a>.99?L/2:a<.01?0:mix(L/2-r,L/2,0)*Math.min(1,a*1.3))};c.set(cl(v.x,-w/2+r,w/2-r),cl(v.y,-h/2+r,h/2-r),cl(v.z,-d/2+r,d/2-r));v.sub(c);if(v.lengthSq()>1e-9)v.normalize().multiplyScalar(r);v.add(c);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g};
const canv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const brush=canv(512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle='rgba('+(rnd()<.5?'255,255,255':'0,0,0')+','+(.03+.07*rnd())+')';g.fillRect(rnd()*w-80,rnd()*h,60+rnd()*300,1)}});
const wood=canv(1024,256,(g,w,h)=>{g.fillStyle='#b9814f';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){const y=rnd()*h,a=3+rnd()*5,f=rnd()*6;g.strokeStyle=rnd()<.6?'rgba(105,62,30,'+(.1+.16*rnd())+')':'rgba(238,190,136,.2)';g.lineWidth=.8+rnd()*2.4;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+a*Math.sin(x/w*2*PI+f));g.stroke()}});wood.colorSpace=T.SRGBColorSpace;wood.repeat.set(3,1);
const bench=me(rbox(70,1.6,17,.35),pm(0xffffff,.55,{map:wood,clearcoat:.3,clearcoatRoughness:.4}));bench.position.set(X0,TOP-BH-.8,-1.2);
const GN=72,mkBlock=(x,c)=>{const m=pm(c,.34,{metalness:.86,bumpMap:brush,bumpScale:.35,envMapIntensity:1.15}),b=me(rbox(BX,BH,BZ,.3),m);b.position.set(x,TOP-BH/2-.02,0);const s=2.4,g=new T.BufferGeometry(),P=new Float32Array((GN+1)*(GN+1)*3),U=[],I=[];for(let j=0;j<=GN;j++)for(let i=0;i<=GN;i++)U.push(i/GN,j/GN);for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const a=j*(GN+1)+i,b=a+GN+1;I.push(a,b,a+1,b,b+1,a+1)}g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(U),2));g.setIndex(I);const t=me(g,m);t.position.set(x,TOP,0);t.frustumCulled=false;return{b,t,P,s,d:-1}};
/* cắt mặt trên của khối để không che vết lõm */
const blk=[mkBlock(-X0,0xdde4ea),mkBlock(X0,0xc9c6c0)];blk.forEach(o=>{const g=o.b.geometry,p=g.attributes.position,ix=g.index.array,k=[];for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2],h=BH/2-.001;if(!(p.getY(a)>h&&p.getY(b)>h&&p.getY(c)>h))k.push(a,b,c)}g.setIndex(k)});
const RB=1.9,dentR=d=>Math.sqrt(Math.max(0,2*RB*d-d*d));
function dent(o,d){if(Math.abs(d-o.d)<1e-4)return;o.d=d;const a=dentR(d),W=BX/2-.3,Z=BZ/2-.3;for(let j=0,n=0;j<=GN;j++)for(let i=0;i<=GN;i++,n+=3){const f=t=>{t=t*2-1;return Math.sign(t)*Math.pow(Math.abs(t),1.45)},x=f(i/GN)*W,z=f(j/GN)*Z,r=Math.hypot(x,z);let y=0;if(d>.001)y=r<a?RB-d-Math.sqrt(RB*RB-r*r):d*.16*Math.exp(-Math.pow((r-a-.22)/.3,2))*cl((r-a)*6);o.P[n]=x;o.P[n+1]=y;o.P[n+2]=z}o.t.geometry.attributes.position.needsUpdate=true;o.t.geometry.computeVertexNormals()}
const stl=pm(0x74839a,.3,{metalness:.8}),paint=pm(0x145c78,.42,{clearcoat:.6}),ballM=pm(0xf3f6fa,.08,{metalness:1});
const pr=[-X0,X0].map(x=>{const p=me(rbox(1.3,6.6,1.3,.25),paint);p.position.set(x+3.1,TOP-BH+3.3,-4.1);const h=me(rbox(1.5,1.3,5.2,.3),paint);h.position.set(x+3.1,TOP+3.15,-2.4);const h2=me(rbox(4.4,1.3,1.5,.3),paint);h2.position.set(x+1.4,TOP+3.15,0);const g=new T.Group();sc.add(g);g.position.x=x;const b=me(new T.SphereGeometry(RB,48,32),ballM,g);b.position.y=RB;const s=me(new T.CylinderGeometry(.5,.5,3.6,28),stl,g);s.position.y=RB*1.75+1.4;const c=me(new T.CylinderGeometry(.95,.7,.7,28),stl,g);c.position.y=RB*1.95;return g});
/* dầm thép chữ I */
{const g=new T.Group();g.position.set(X2,TOP-BH,0);sc.add(g);const m=pm(0x8f2a22,.45,{metalness:.25,clearcoat:.4});for(const [w,h,y] of [[5,.6,.3],[1,3.4,2.2],[5,.6,4.1]]){const b=me(rbox(9.6,h,w,.12),m,g);b.position.y=y}for(let i=-3;i<=3;i+=2)for(const z of [-1.7,1.7]){const b=me(new T.CylinderGeometry(.24,.24,.24,6),stl,g);b.position.set(i,4.5,z)}}
/* mũi tên lực đẩy các lớp phía trên */
const arr=[-X0,X0].map(x=>{const g=new T.Group();sc.add(g);const m=pm(0xf0301c,.45,{emissive:0xa01808,emissiveIntensity:.4,envMapIntensity:.4});const s=me(new T.CylinderGeometry(.24,.24,2,20),m,g);s.rotation.z=PI/2;s.position.x=-1.9;const c=me(new T.LatheGeometry([[0,.95],[.62,0],[0,0]].map(q=>new T.Vector2(...q)),28),m,g);c.rotation.z=-PI/2;c.position.x=-.95;g.position.set(x-4.7,CY+HY*1.6,2.6);s.castShadow=c.castShadow=false;return g});
/* ---------- Máy bay ---------- */
const plane=new T.Group();plane.position.set(9,40,-6);sc.add(plane);{const w=pm(0xf3f6fa,.28,{metalness:.35,clearcoat:1}),bl=pm(0x1f6f8b,.35,{clearcoat:1}),L=[];for(let i=0;i<=60;i++){const u=i/60,r=u<.16?1.25*Math.sqrt(1-Math.pow(1-u/.16,2)):u<.62?1.25:1.25*(1-Math.pow((u-.62)/.38,1.7)*.86);L.push(new T.Vector2(Math.max(0,r),(.5-u)*20))}const f=me(new T.LatheGeometry(L,48),w,plane);f.rotation.z=-PI/2;/* mũi hướng +x */
 const slab=(P,t,m)=>{/* tấm cánh từ 4 điểm [x,y,z,độ dày], bo mép trước */const A=[],I=[],n=14;for(const [q0,q1] of [[P[0],P[1]],[P[3],P[2]]])for(let i=0;i<=n;i++){const u=i/n,h=t*q0[3]*2.4*Math.sqrt(u)*(1-u)*1.1;for(const s of [1,-1])A.push(mix(q0[0],q1[0],u),mix(q0[1],q1[1],u)+(P.v?0:s*h),mix(q0[2],q1[2],u)+(P.v?s*h:0))}const W=(n+1)*2;for(let i=0;i<n;i++)for(const s of [0,1]){const a=i*2+s,b=a+2,c=a+W,d=b+W;s?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d)}for(let i=0;i<n;i++){const a=W+i*2;I.push(a,a+1,a+2,a+2,a+1,a+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(A),3));g.setIndex(I);g.computeVertexNormals();me(g,m,plane)};w.side=bl.side=T.DoubleSide;
 for(const s of [1,-1]){slab([[2.6,-.5,s*.9,1],[-1.9,-.5,s*.9,1],[-4.6,.5,s*10,.35],[-3.3,.5,s*10,.35]],.5,w);slab([[-7.2,.35,s*.35,1],[-9.4,.35,s*.35,1],[-10.2,.6,s*3.7,.4],[-9.3,.6,s*3.7,.4]],.28,w);const e=me(new T.LatheGeometry([[.42,-1.3],[.66,-.7],[.72,.5],[.62,1.15],[.5,1.1],[.5,.2],[0,.2]].map(q=>new T.Vector2(...q)),30),bl,plane);e.rotation.z=-PI/2;e.position.set(.9,-1.35,s*3.7)}
 const F=[[-6.6,.8,0,1],[-9.6,.8,0,1],[-10.9,4.2,0,.45],[-9.7,4.2,0,.45]];F.v=1;slab(F,.3,bl);
 const win=new T.InstancedMesh(new T.SphereGeometry(.17,10,8),pm(0x17324d,.15,{clearcoat:1}),44),m=new T.Matrix4();for(let i=0;i<44;i++){const s=i%2?1:-1,x=5.7-(i>>1)*.52;m.compose(V(x,.36,s*1.2),Q(),V(.8,1.25,.35));win.setMatrixAt(i,m)}plane.add(win);const cw=me(new T.SphereGeometry(.62,20,14),pm(0x17324d,.12,{clearcoat:1}),plane);cw.position.set(8.75,.45,0);cw.scale.set(1.05,.62,1.25);plane.rotation.set(0,-.35,0)}
const clouds=[];{const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.92});for(const [x,y,z,s] of [[-8,32,-20,1.5],[24,48,-26,1.9],[27,33,-14,1.1],[-10,47,-24,1.2]]){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s);for(const [a,b,c,r] of [[0,0,0,1.7],[1.8,-.2,.3,1.25],[-1.8,-.3,0,1.2],[3,-.6,0,.75],[-3,-.6,.2,.7]]){const q=me(new T.SphereGeometry(r,24,16),m,g);q.position.set(a,b,c);q.scale.y=.72;q.castShadow=q.receiveShadow=false}sc.add(g);clouds.push(g)}}
/* ---------- Dựng hình theo tiến trình p và đồng hồ ck ---------- */
let ck=0;const mx=new T.Matrix4(),qI=Q(),sv=V(),tv=V(),Z0=new T.Matrix4().makeScale(0,0,0);
const wh={al:[],cu:[],mg:[],mn:[],fe:[],c:[],dur:[],steel:[],layer:[],dent:[]},tag={};
const POS=[LAT.map(()=>V()),LAT.map(()=>V())];
/* vị trí nguyên tử thứ i ở cột c, khi các lớp trên đã trượt f bước */
function atom(c,i,f,w,o){const a=LAT[i];let dx=0,dz=0,dy=0;for(const P of PL)if(a.k>P){/* mép trượt lan dần từ trái sang phải */const n=Math.floor(f+1e-9),fr=f-n,x=(a.x+6)/12,q=slip(n+(f>0&&fr>0?ease(fr*1.5-.5*x):0));dx+=q[0];dz+=q[1];dy+=q[2]}o.set((c?X0:-X0)+a.x+dx,CY+a.y+dy,a.z+dz);if(c&&w>0){const d=DIS[i];o.x+=d.x*w;o.y+=d.y*w;o.z+=d.z*w}return o}
function shape(){const p=S.p,al=sm(1.14,1.78,p);
 /* lực ấn: lần 1 chỉ bên nhôm, lần 2 cả hai bên, lực bằng nhau */
 const f1=sm(.26,.4,p)*(1-sm(.74,.84,p)),f2=sm(2.3,2.42,p)*(1-sm(2.76,2.86,p)),g1=sm(.34,.74,p),g2=sm(2.38,2.76,p),off=sm(1.55,1.62,p);
 const D1=.92,D2=.16,dA=D1*(p<1.58?g1:g2),dB=D2*g2;dent(blk[0],dA);dent(blk[1],dB);
 const dn1=sm(.12,.34,p)*(1-sm(.76,.95,p)),dn2=sm(2.16,2.38,p)*(1-sm(2.78,2.95,p));[p<1.58?dn1:dn2,p<1.58?0:dn2].forEach((d,i)=>{pr[i].position.y=TOP+mix(1.75,0,d)-[dA,dB][i]*(d>.98?1:d>.0&&(p<.5||p>2.1&&p<2.5)?1:0)-(d<=.98&&(p>.7&&p<1.58||p>2.7)?[dA,dB][i]*sm(.6,1,d):0)});
 const sA=p<1.58?g1:g2,sB=.13*f2*(1+.12*Math.sin(ck*7));let n=0;const cnt={cu:0,mg:0,mn:0};
 for(let c=0;c<2;c++){const f=c?sB:sA,w=c?al:0;for(let i=0;i<NA;i++){const o=atom(c,i,f,w,POS[c][i]),q=c?isS.get(i):undefined;let r=AR;if(q!==undefined){const s=SUB[q],u=ease((al-s.d*.45)/.55);if(u>0){const R_=AR*SPEC[s.s][1]*Math.min(1,u*3);tv.set(X0+s.from.x,CY+s.from.y,s.from.z).lerp(o,u);FR[s.s].setMatrixAt(cnt[s.s]++,mx.compose(tv,qI,sv.setScalar(R_)))}r=AR*(1-sm(.55,.95,u))}if(r>.01)AL.setMatrixAt(n++,mx.compose(o,qI,sv.setScalar(r)))}}
 AL.count=n;AL.instanceMatrix.needsUpdate=true;for(const k in cnt){FR[k].count=cnt[k];FR[k].instanceMatrix.needsUpdate=true}
 arr.forEach((a,i)=>{const f=i?f2:p<1.58?f1:f2;a.visible=f>.02;a.scale.setScalar(Math.max(.01,f));a.position.x=(i?X0:-X0)-4.9+(i?sB:sA)*D*1.5+.16*Math.sin(ck*5)});
 blk[1].t.material.color.setHex(0xdde4ea).lerp(new T.Color(0xc4bfb6),al);
 plane.position.y=40+.35*Math.sin(ck*.9);plane.rotation.x=.05*Math.sin(ck*.7);clouds.forEach((g,i)=>g.position.x+=0);
 const F=(c,k)=>LAT.map((a,i)=>i).filter(i=>LAT[i].j===2&&LAT[i].k===k).map(i=>POS[c][i]),sub=k=>al>.95?SUB.filter(s=>s.s===k&&LAT[s.a].j>=1).map(s=>POS[1][s.a]):[];
 wh.al=[...F(0,2),...F(0,4)];wh.layer=[...F(0,5),...F(0,3)];wh.cu=sub('cu');wh.mg=sub('mg');wh.mn=sub('mn');wh.dur=al>.95?[V(X0+2.6,TOP-BH*.6,BZ/2),V(X0-1,TOP-BH*.8,BZ/2)]:[];wh.dent=[...(dA>.3&&(p>.94&&p<1.55||p>2.94)?[V(-X0,TOP-dA*.6,.3)]:[]),...(p>2.94?[V(X0,TOP,.3)]:[])];wh.fe=FEA.filter(v=>v.z>FL_).map(v=>V(X2+v.x,CY+v.y,v.z));wh.c=CA.filter(v=>v.z>FL_).map(v=>V(X2+v.x,CY+v.y,v.z));wh.steel=[V(X2,TOP-BH+2.2,.6),V(X2+3,TOP-BH+4.1,2.4)];
 tag.g0=V(-X0,CY+LR-1,-4.4);tag.g1=V(X0,CY+LR-1,-4.4);tag.g2=V(X2,CY+LR+1,-4.4);tag.g3=wh.cu[1];tag.g4=wh.mg[1];tag.g5=wh.mn[0];tag.g6=wh.fe[4];tag.g7=wh.c[2]}
/* ---------- Góc nhìn: mỗi mức có một góc riêng, máy quay tự bay theo tiến trình ---------- */
const VW=[[-X0,CY,0,8.7,9.2,-.26,.14],[-X0,.6,0,13.6,10.4,-.2,.2],[X0,CY,0,8.7,9.2,.2,.14],[0,.6,0,13.6,18.2,0,.2],[X2,1.7,0,14.2,10.6,.2,.14]],VB=[9.5,1,0,14,29.5,-.06,.17],VI=[[9,39.6,-6,9,13.5,-.55,.12],[-X0,-5.6,0,6.4,8,-.3,.3],[X0,1,0,13,11,.24,.16]];
const vmix=(a,b,k)=>a.map((v,i)=>i===3||i===4?Math.exp(mix(Math.log(v),Math.log(b[i]),k)):mix(v,b[i],k));
const HOME={az:0,el:0,z:0,ov:0},C={...HOME},G={...HOME};let intro=null,tween=null,dirty=true,last=0,slow=0,frames=0,fine=true,ratio=Math.min(devicePixelRatio||1,2),VC=null;
const VS=[0,3.4,0,17,18.6,-.05,.14],wantV=()=>{if(!S.begun)return VS;if(intro)return VI[Math.max(0,intro.n)];const p=cl(S.p,0,4),i=Math.min(3,Math.floor(p)),k=ease((p-i)/[.2,.3,.22,.6][i]);return vmix(vmix(VW[i],VW[i+1],k),VB,ease(C.ov))};
const tg=Math.tan(15*PI/180);let vh=600;function place(){const v=VC||(VC=wantV()),pad=intro||!S.begun?0:Math.min(.18,46/vh),ph=pad&&$('stage').clientWidth<560?1:0,d=Math.max(v[3]/tg/(1-pad)*(ph?1.1:1),v[4]/tg/cam.aspect)*Math.exp(C.z),az=cl(v[5]+C.az,-1.35,1.35),el=cl(v[6]+C.el,-.5,1.2),y=v[1]-d*tg*pad*.4+ph*d*tg*.13;cam.position.set(v[0]+d*Math.sin(az)*Math.cos(el),y+d*Math.sin(el),v[2]+d*Math.cos(az)*Math.cos(el));cam.near=Math.max(.5,d*.08);cam.far=d+320;cam.updateProjectionMatrix();cam.lookAt(v[0],y,v[2]);cam.updateMatrixWorld()}
function size(){const b=$('stage').getBoundingClientRect();if(!b.width||!b.height)return;const ch=chua(),low=($('low').hidden||$('dock').hidden?0:$('dock').offsetHeight)+ch.day;R.setPixelRatio(ratio);R.setSize(b.width,b.height,false);vh=b.height-low-ch.dinh;cam.aspect=b.width/vh;cam.setViewOffset(b.width,vh,0,-ch.dinh,b.width,b.height);vh+=ch.dinh;dirty=true;if(last){shape();place();R.render(sc,cam)}}
const ro=new ResizeObserver(size);ro.observe($('stage'));
const zoom=k=>{G.z=cl(G.z+k,-1.3,.8);dirty=true},orbit=(x,y)=>{G.az=cl(G.az-x,-1.4,1.4);G.el=cl(G.el+y,-.6,1.2);dirty=true};
$('home').onclick=()=>{Object.assign(G,HOME);name(null);ovb()};
$('cv').addEventListener('wheel',e=>{e.preventDefault();if(!intro)zoom(e.deltaY*.0011)},{passive:false});
$('cv').addEventListener('keydown',e=>{const k={ArrowLeft:[.18,0],ArrowRight:[-.18,0],ArrowUp:[0,.14],ArrowDown:[0,-.14]}[e.key];if(k){orbit(...k);e.preventDefault()}else if(e.key==='+'||e.key==='=')zoom(-.16);else if(e.key==='-')zoom(.16)});
const pts=new Map();let drag=null;
$('cv').addEventListener('pointerdown',e=>{if(intro||!S.begun)return;$('cv').setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);drag=drag||{m:0}});
$('cv').addEventListener('pointermove',e=>{if(!drag||!pts.has(e.pointerId))return;const o=pts.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1],gap=()=>{const q=[...pts.values()];return Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1])};
 if(pts.size===2){const a=gap();pts.set(e.pointerId,[e.clientX,e.clientY]);const b=gap();if(b>20)zoom(Math.log(a/b));drag.m=99;return}pts.set(e.pointerId,[e.clientX,e.clientY]);drag.m+=Math.abs(dx)+Math.abs(dy);orbit(dx*.008,dy*.006)});
const end=e=>{if(!drag)return;if(e.type==='pointerup'&&pts.size===1&&drag.m<7){stopPlay();tap(e)}pts.delete(e.pointerId);if(!pts.size)drag=null};
$('cv').addEventListener('pointerup',end);$('cv').addEventListener('pointercancel',end);


/* ---------- Tên bộ phận ---------- */
const PARTS={al:['aluminium','nhôm, Al','/ˌæl.jəˈmɪn.i.əm/'],layer:['a layer of atoms','một lớp nguyên tử','/ə ˈleɪ.ər əv ˈæt.əmz/'],dent:['dent','vết lõm','/dent/'],cu:['copper','đồng, Cu','/ˈkɒp.ə/'],mg:['magnesium','magnesium, Mg','/mæɡˈniː.zi.əm/'],mn:['manganese','manganese, Mn','/ˈmæŋ.ɡə.niːz/'],dur:['duralumin','đuy-ra: hợp kim của nhôm','/djʊˈræl.jʊ.mɪn/'],fe:['iron','sắt, Fe','/aɪən/'],c:['carbon','carbon, C','/ˈkɑː.bən/'],steel:['steel','thép: hợp kim của sắt','/stiːl/']};
const v2=V(),scr=v=>{const b=$('stage').getBoundingClientRect();v2.copy(v).project(cam);return[(v2.x+1)/2*b.width,(1-v2.y)/2*b.height]};
const seen=k=>{const b=$('stage').getBoundingClientRect();return wh[k].find(v=>{const s=scr(v);return s[0]>16&&s[0]<b.width-16&&s[1]>60&&s[1]<vh-10})};
const avail=()=>{const p=S.p,o=p<1.3?['al','layer','dent']:p<2.3?['cu','mg','mn','al','dur']:p<3.3?['dent','al','cu','mg','mn','dur']:['c','fe','steel'];return o.filter(k=>wh[k].length&&seen(k))};
let sel=null,hit=null,lost=0;
function name(k){if(k&&chay){sang(null);big(null)}if(!k){sel=null;$('lab').hidden=true;dirty=true;return}sel=k;hit=null;const p=PARTS[k];$('lE').textContent=p[0];$('lV').textContent=p[1];$('lI').textContent=p[2];$('lab').hidden=false;say(['w_'+k]);dirty=true}
$('names').onclick=()=>{const a=avail();if(a.length)name(a[(a.indexOf(sel)+1)%a.length])};
function tap(e){const b=$('stage').getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let best=null,bd=70,h=null;for(const k of avail())wh[k].forEach((a,i)=>{const s=scr(a),d=Math.hypot(s[0]-x,s[1]-y)+(k==='layer'?26:k==='dur'||k==='steel'?12:0);if(d<bd){bd=d;best=k;h=i}});name(best);hit=h}
const TG={g0:()=>G.ov||S.p<1.3||S.p>2.15&&S.p<3.4,g1:()=>G.ov||S.p>1.2&&S.p<3.4,g2:()=>G.ov||S.p>3.4,g3:()=>S.p>1.85&&S.p<2.2,g4:()=>S.p>1.85&&S.p<2.2,g5:()=>S.p>1.85&&S.p<2.2,g6:()=>S.p>3.8,g7:()=>S.p>3.8};
function label(){const b=$('stage').getBoundingClientRect(),on=S.begun&&!intro&&!sel;const sm_=b.width<560;for(const k in TG){const t=$(k),bg=t.classList.contains('big'),a=bg&&sm_&&tag[k]?V(tag[k].x,CY-LR+.5,-4.4):tag[k],s=on&&a&&TG[k]()?scr(a):null;if(!s||s[0]<24||s[0]>b.width-24||s[1]<20||s[1]>vh-20){t.style.visibility='hidden';continue}t.style.visibility='visible';const y=t.classList.contains('big')?s[1]-t.offsetHeight*.5:s[1]-t.offsetHeight-12;t.style.transform='translate('+cl(s[0]-t.offsetWidth/2,6,b.width-t.offsetWidth-6)+'px,'+Math.max(bg&&s[0]<b.width-300?8:58,y)+'px)'}
 if(!sel)return;const L=wh[sel],a=L[hit??-1]||seen(sel);if(!a||!avail().includes(sel)){if(++lost>25)name(null);return}lost=0;const l=$('lab'),[X,Y]=scr(a),w=l.offsetWidth,h=l.offsetHeight,x=cl(X-w/2,8,b.width-w-8),y=Math.max(nho()?130:62,Y-h-18);l.style.transform='translate('+x+'px,'+y+'px)';l.style.setProperty('--tip',cl(X-x,20,w-20)+'px')}
/* ---------- Giọng đọc và phụ đề ---------- */
const au=new Audio();let queue=[],after=null,tm=0;
let dangDoc=false;function next(){clearTimeout(tm);const k=queue.shift();dangDoc=!!k;if(!k){$('sub').hidden=true;const f=after;after=null;f&&f();return}
 $('subt').textContent=WORDS[k];$('sub').hidden=!S.cc||!!intro||/^(w_|e_|v_|fin|kp|nv\d)/.test(k);const wait=()=>{tm=setTimeout(next,1300+WORDS[k].length*58)};if(!S.sound){wait();return}if(!VOICE[k]){wait();return}
 au.src=VOICE[k];au.play().catch(e=>{if(e.name!=='AbortError')wait()})}
au.onended=()=>{tm=setTimeout(next,220)};
function hush(){dangDoc=false;clearTimeout(tm);au.pause();queue=[];after=null;$('sub').hidden=true}
function say(l,f){hush();queue=[...l];after=f||null;next()}


/* ---------- Chuyển động ---------- */
function to(keys,f){if(calm){for(const k of keys)S.p=k.p;VC=null;tween=null;dirty=true;f&&f();return}tween={q:[...keys],f,t:0,a:null}}
function soft(on){fine=on;ratio=on?Math.min(devicePixelRatio||1,2):nho()?1.5:1;sun.castShadow=on;const b=$('qual');b.textContent=on?'Chất lượng hình: Cao':'Chất lượng hình: Nhẹ, chạy mượt';b.setAttribute('aria-pressed',!on);size()}
$('qual').onclick=()=>soft(!fine);
function loop(ms){requestAnimationFrame(loop);const raw=(ms-last)/1000||0,dt=Math.min(.05,raw);last=ms;let mov=!calm;if(!calm)ck+=dt;
 for(const k in C){const d=G[k]-C[k];if(Math.abs(d)>.0005){C[k]+=d*(1-Math.exp(-dt*(k==='ov'?3:8)));if(calm)C[k]=G[k];mov=true}else C[k]=G[k]}
 if(tween){const k=tween.q[0];if(!tween.a){tween.a={p:S.p};tween.t=0}tween.t+=Math.min(.12,raw)/k.d;const u=cl(tween.t),z=u*u*(3-2*u);S.p=mix(tween.a.p,k.p,z);if(u>=1){tween.q.shift();tween.a=null;if(!tween.q.length){const f=tween.f;tween=null;f&&f()}}mov=true}
 if(!mov&&!dirty)return;dirty=false;const w=wantV();if(!S.begun&&!calm)(G.az=.22*Math.sin(ms/3600));VC=VC&&!calm?VC.map((v,i)=>v+(w[i]-v)*(1-Math.exp(-dt*(intro?1.7:6)))):[...w];
 if(raw<.5){slow+=raw;if(++frames===45){if(slow/45>.036&&fine){if(ratio>1){ratio=Math.max(1,ratio-.5);size()}else if(sun.castShadow)sun.castShadow=false}slow=frames=0}}
 shape();place();R.render(sc,cam);label();tranh();if(!$('low').hidden&&(document.activeElement!==$('pk')||tween))$('pk').value=S.p}
const tt=thanh($('pk'));$('pk').oninput=e=>{stopPlay();hush();sang(null);big(null);tween=null;S.p=+e.target.value;dirty=true};$('pk').onchange=()=>{if(S.step===1&&!S.sum)to([{p:S.pos,d:1.2}]);else if(S.step===3){const r=Math.round(S.p);if(Math.abs(S.p-r)<(tt.tay?.13:.02)){to([{p:r,d:.4}]);say(['g'+r])}}};
/* phản hồi đúng, sai: màu, dấu, chữ, âm báo và tiếng Anh ngắn */
let ac=null;function ding(ok){if(!S.sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();(ok===2?[720]:ok?[523,659,784,1047]:[247,185]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*(ok?.09:.2);o.type=ok?'sine':'triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.32)})}catch(e){}}
const PR=[['Excellent!','Tuyệt vời!'],['Well done!','Giỏi lắm!'],['Great job!','Làm tốt lắm!']],EN2=[['Good try!'],['Almost!']];let nY=0,nN=0;
function fb(ok,t,ks=[]){const n=ok?nY++%3:nN++%2,w=(ok?PR:EN2)[n];const f=$('fb');f.className='fb '+(ok?'ok':'no');f.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="'+(ok?'#0b8a63':'#d5460f')+'"/><path stroke="#fff" d="'+(ok?'M7 12.5l3.4 3.4L17 9':'M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4')+'"/></svg><b><span lang="en">'+w[0]+'</span> '+(ok?w[1]:'Chưa đúng')+'</b><span>'+t+'</span>';ding(ok);hush();const s0=S.pos;tm=setTimeout(()=>{if(S.pos===s0)say([(ok?'e_y':'e_n')+n,ok?'v_y'+n:'v_n',...ks])},ok?520:480)}


/* ---------- Màn hình học ---------- */
const ico=k=>'<svg viewBox="0 0 64 48" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.5" aria-hidden="true">'+['<circle stroke="var(--dim)" cx="14" cy="32" r="8"/><path stroke="var(--dim)" d="M27 32H33M30 29l3 3-3 3"/><circle stroke="var(--key)" cx="48" cy="26" r="13"/>','<g stroke="var(--dim)"><circle cx="10" cy="38" r="6"/><circle cx="24" cy="38" r="6"/><circle cx="38" cy="38" r="6"/><circle cx="52" cy="38" r="6"/></g><circle stroke="var(--key)" cx="17" cy="23" r="9"/><circle stroke="var(--dim)" cx="34" cy="25" r="6"/><path stroke="var(--key)" d="M42 10H58M52 4l6 6-6 6"/>','<path stroke="var(--dim)" d="M32 6V42M18 42H46M10 14L54 22"/><path stroke="var(--dim)" d="M4 24a6 5 0 0 0 12 0L10 14Z"/><path stroke="var(--key)" d="M46 34a8 6 0 0 0 16 0L54 22Z"/>'][k]+'</svg>';
const head=(k,v,n='')=>'<div class="head"><h2 class="k" lang="en">'+k+'</h2><p class="v">'+v+'</p>'+(n?'<p class="n">'+n+'</p>':'')+'</div>';
const SEN=['In a pure metal,','layers of atoms slide easily.','In an alloy,','atoms of different sizes','make it hard for the layers to slide.'],MIX=[3,1,4,0,2];
const LV=[['Pure metal','Nhôm nguyên chất'],['Press the metal','Ấn viên bi thép vào nhôm'],['Alloy','Thêm nguyên tố khác vào nhôm'],['Same force','Lực ấn hai bên bằng nhau'],['Steel','Thép: hợp kim của sắt']];
const QS=[[['Các nguyên tử nhôm thế nào?',['Khác nhau','Giống nhau'],1]],[['Các lớp nguyên tử thế nào?',['Trượt lên nhau','Đứng yên'],0],['Mặt nhôm bị gì?',['Bị vỡ','Bị lõm'],1]],[['Kim loại cơ bản là gì?',['Nhôm','Đồng'],0],['Nguyên tử thêm vào có cỡ thế nào?',['Bằng nguyên tử nhôm','Khác nguyên tử nhôm'],1]],[['Các lớp ở đuy-ra thế nào?',['Dễ trượt','Khó trượt'],1],['Vết lõm nào nông hơn?',['Đuy-ra','Nhôm'],0]],[['Carbon nằm ở đâu?',['Khe giữa các nguyên tử sắt','Tách riêng ra ngoài'],0]]];
const HINT=[['Em so cỡ và màu của các quả cầu.'],['Em nhìn các hàng phía trên: có lệch so với hàng dưới không?','Em nhìn mặt khối nhôm dưới viên bi.'],['Em xem nguyên tử màu nào nhiều nhất.','Em so quả cầu màu cam, màu xanh với quả cầu màu bạc.'],['Em so hai khối: khối nào còn thẳng hàng?','Em so vết lõm trên hai khối kim loại.'],['Em tìm quả cầu nhỏ màu đen.']];
const YES=[['Các nguyên tử giống nhau, xếp thành từng lớp.'],['Các lớp dễ trượt nên kim loại biến dạng được.','Lõm mà không vỡ: đó là tính dẻo của kim loại.'],['Kim loại cơ bản chiếm thành phần chính.','Nguyên tử to, nhỏ xen vào làm các lớp gồ ghề.'],['Nguyên tử to nhỏ khác nhau cản các lớp trượt.','Đuy-ra cứng hơn nhôm nhiều.'],['Thép có dưới 2 % carbon. Gang có từ 2 % đến 5 %.']];
let playing=false;
function chrome(){const w=!S.begun||!!intro;$('app').classList.toggle('wide',w||playing);$('low').hidden=w;$('app').dataset.b=S.step;$('dock').hidden=S.step===0||nho()&&S.step<3||playing;$('names').hidden=playing;$('stop').hidden=!playing;$('bk').hidden=$('top').hidden=w;document.querySelectorAll('#steps button').forEach(b=>+b.dataset.s===S.step?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));size()}
const DUR=[1.4,8,6.5,8.5,4];
let bt=0;function big(k){const b=$('big');if(k===null){clearTimeout(bt);b.hidden=true;return}b.innerHTML='<div><p class="k" lang="en">'+LV[k][0]+'</p><p class="v">'+LV[k][1]+'</p></div>';b.hidden=true;void b.offsetWidth;b.hidden=false;clearTimeout(bt);bt=setTimeout(()=>{b.hidden=true},3000)}
/* "Xem từ đầu": tự chạy hết năm mức, có thuyết minh */
function stopPlay(){if(!playing)return;playing=false;tween=null;big(null);hush();chrome();if(S.step===3)go(3)}
$('stop').onclick=stopPlay;
function startPlay(){name(null);sang(null);Object.assign(G,HOME);tween=null;S.p=0;VC=null;nhay($('cv'),calm);playing=true;chrome();ding(2);const lv=k=>{if(!playing)return;big(k);let n=0;const nx=()=>{if(++n===2&&playing)k===4?say(['g5'],stopPlay):lv(k+1)};to([{p:k,d:k?DUR[k]*1.15:S.p>.01?1.8:.4}],nx);say(['g'+k],nx)};lv(0)}
/* Mỗi nút đứng thẳng vào đầu giai đoạn đó rồi chạy, không tua ngược qua giai đoạn khác; có thuyết minh */
let chay=null;const sang=id=>{chay=id;for(const k of ['j1','j2','j3']){const b=$(k);b&&b.setAttribute('aria-pressed',k===id)}};
function jump(a,b,d,id){stopPlay();name(null);G.ov=0;ovb();ding(2);tween=null;S.p=a;VC=null;nhay($('cv'),calm);sang(id);const lv=k=>{big(k);let n=0;const nx=()=>{if(++n===2&&chay){if(k<b)lv(k+1);else{sang(null);big(null)}}};to([...(k===a+1?[{p:a,d:calm?.01:.6}]:[]),{p:k,d:DUR[k]}],nx);say(['g'+k],nx)};lv(a+1)}
const ovb=()=>{const b=$('jv');if(b){b.setAttribute('aria-pressed',!!G.ov);b.textContent=G.ov?'Nhìn gần':'Nhìn tất cả'}};
function go(n){playing=false;big(null);chay=null;S.step=n;name(null);tween=null;hush();Object.assign(G,HOME);chrome();const s=$('scr');
 if(n===0){to([{p:0,d:S.p>.01?2:.1}]);s.innerHTML=head('Why are alloys harder?','Vì sao hợp kim thường cứng hơn kim loại nguyên chất?')+'<div class="opts">'+['Nguyên tử to hơn','Các lớp nguyên tử khó trượt','Hợp kim nặng hơn'].map((t,i)=>'<button class="o" data-p="'+i+'" aria-pressed="'+(S.pred===i)+'">'+ico(i)+t+'</button>').join('')+'</div><button class="go" id="nx"'+(S.pred<0?' disabled':'')+'>Xem thử</button>';say(['pred','e_pred']);$('nx').onclick=()=>{S.pos=0;S.sum=false;go(1)}}
 if(n===1)S.sum?summary():obs();
 if(n===2){sen();if(S.order.length<5)say(['exp'])}
 if(n===3){s.innerHTML=head('Try it yourself','Tự khám phá',NHV.chu())+'<div class="opts duo"><button id="j1">Ấn viên bi</button><button id="j2">Tạo hợp kim</button><button id="j3">So sánh</button><button id="jv" aria-pressed="false">Nhìn tất cả</button></div><button class="go" id="pl">Xem từ đầu</button>';say(NHV.doc());$('j1').onclick=()=>jump(0,1,DUR[1],'j1');$('j2').onclick=()=>jump(1,2,DUR[2],'j2');$('j3').onclick=()=>jump(2,3,DUR[3],'j3');$('jv').onclick=()=>{ding(2);G.ov=G.ov?0:1;dirty=true;ovb();if(G.ov&&!chay&&!playing)say(['toan'])};$('pl').onclick=startPlay;const P=Math.round(S.p);if(Math.abs(S.p-P)>.01)to([{p:P,d:.9}])}}
function obs(){const k=S.pos,q=QS[k];S.ans=[-1,-1];S.q=q.map(x=>x[2]);
 $('scr').innerHTML='<div class="dots" role="img" aria-label="Phần '+(k+1)+' trên 5">'+[0,1,2,3,4].map(i=>'<i class="'+(i<k?'done':i===k?'on':'')+'"></i>').join('')+'</div>'+head(...LV[k])+q.map((x,c)=>'<div class="q" id="q'+c+'"'+(c?' style="visibility:hidden"':'')+'><p class="v">'+x[0]+'</p><div class="two">'+x[1].map((t,v)=>'<button data-c="'+c+'" data-v="'+v+'" disabled>'+t+'</button>').join('')+'</div></div>').join('')+'<div class="fb" id="fb" role="status"></div><button class="go" id="nx" style="visibility:hidden">Tiếp</button>';$('nx').onclick=()=>{if(S.pos<4){S.pos++;obs()}else summary()};
 say(['o'+k]);if(S.p>k+.01||S.p<k-1.01){tween=null;S.p=Math.max(0,k-1);VC=null;nhay($('cv'),calm)}to([{p:k,d:DUR[k]}],()=>{if(S.step===1&&!S.sum)document.querySelectorAll('[data-c]').forEach(b=>b.disabled=false)})}
const PIC=k=>'<svg viewBox="0 0 64 44" width="64" height="44" aria-hidden="true">'+[0,1,2].map(j=>[0,1,2,3].map(i=>{const n=j*4+i,o=k&&{1:['#e27a3a',5.4],6:['#59c98b',8.4],11:['#e27a3a',5.4]}[n];return'<circle cx="'+(8+i*14+(j===1?7:0)+(!k&&j===0?5:0))+'" cy="'+(8+j*13)+'" r="'+(o?o[1]:6.7)+'" fill="'+(o?o[0]:'#b9c7d6')+'" stroke="#5d6f84" stroke-width="1"/>'}).join('')).join('')+'</svg>';
function summary(){S.sum=true;const row=(f,e,v)=>'<div><b class="fm">'+f+'</b><p><b class="k" lang="en">'+e+'</b><span class="v">'+v+'</span></p></div>';$('scr').innerHTML='<div class="big">'+row(PIC(0),'Pure metal','Các lớp dễ trượt: mềm, dẻo')+row(PIC(1),'Alloy','Các lớp khó trượt: thường cứng hơn')+'</div><p class="n">Hợp kim có ít nhất một kim loại cơ bản và một số kim loại hoặc phi kim khác.</p><p class="n">'+['Dự đoán của em khác với quan sát: có nguyên tử to hơn, có nguyên tử nhỏ hơn.','Em đã dự đoán đúng.','Dự đoán của em khác với quan sát: đuy-ra nhẹ gần như nhôm mà vẫn cứng hơn nhiều.'][Math.max(0,S.pred)]+'</p><button class="go" id="nx">Giải thích vì sao</button>';$('nx').onclick=()=>{S.order=[];go(2)};say(['sum'])}
function sen(){const done=S.order.length===5;
 if(done){$('scr').innerHTML='<div class="row"><img src="../../img/hinh/chuc-mung.webp" alt="" width="92" height="92"></div>'+head(SEN.join(' '),'Trong hợp kim, các nguyên tử có kích thước khác nhau làm các lớp khó trượt. Vì vậy, hợp kim thường cứng hơn kim loại nguyên chất.')+'<div class="row"><button id="re">Nghe lại</button><button class="go" id="nx">Tự khám phá</button></div>';$('scr').querySelector('.k').style.fontSize='25px';$('re').onclick=()=>say(['e_fin']);$('nx').onclick=()=>go(3);say(['e_fin','fin']);return}
 $('scr').innerHTML=head('Why?','Ghép thành câu giải thích')+'<div class="slot" aria-label="Câu của em">'+S.order.map(i=>'<button data-i="'+i+'" lang="en">'+SEN[i]+'</button>').join('')+'</div><div class="bank">'+MIX.filter(i=>!S.order.includes(i)).map(i=>'<button data-i="'+i+'" lang="en">'+SEN[i]+'</button>').join('')+'</div><p class="n" id="tip" role="status">'+(S.order.length?'':'Chạm các cụm từ theo đúng thứ tự.')+'</p>'}
$('scr').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.p){S.pred=+d.p;document.querySelectorAll('.o').forEach(x=>x.setAttribute('aria-pressed',x===b));$('nx').disabled=false;$('nx').className='go';void $('nx').offsetWidth;$('nx').className='go hot';$('nx').textContent='Xem em đoán đúng không';ding(2);say(['chon'])}
 if(d.c){const c=+d.c,L=S.q.length-1;if(S.ans[c]===S.q[c])return;if(+d.v!==S.q[c]){b.className='';void b.offsetWidth;b.className='bad';fb(false,HINT[S.pos][c],['h'+S.pos+c]);return}b.className='good';S.ans[c]=+d.v;fb(true,YES[S.pos][c],['y'+S.pos+c,c<L?'q'+S.pos+(c+1):'tiep']);b.parentNode.querySelectorAll('button').forEach(x=>{if(x!==b){x.className='';x.disabled=true}});
  if(c<L){$('q1').style.visibility='visible';$('q1').querySelector('button').focus({preventScroll:true})}else{$('nx').style.visibility='visible';$('nx').focus({preventScroll:true})}}
 if(d.i){const i=+d.i;if(b.parentNode.className==='slot'){S.order=S.order.filter(x=>x<i);sen()}else if(i===S.order.length){ding(2);S.order.push(i);sen();const f=$('scr').querySelector('.bank button');f&&f.focus({preventScroll:true})}else{ding(0);say(['s_no']);b.animate&&!calm&&b.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],260);$('tip').textContent=['Bắt đầu: vật liệu nào?','Các lớp nguyên tử thế nào?','Còn vật liệu kia?','Trong đó có gì khác?','Điều đó làm các lớp thế nào?'][S.order.length]}}};
$('steps').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.s;if(n===1){S.pos=0;S.sum=false}if(n===2)S.order=[];go(n)};

/* ---------- Mở đầu ---------- */
const SHOT=[['w_plane','i1','Aeroplane','Cần vật liệu vừa nhẹ, vừa bền',0],['w_soft','i2','Pure aluminium','Nhôm nguyên chất: nhẹ nhưng mềm',1],['w_all','i3','Alloy','Hợp kim của nhôm',2]];
function runIntro(){stopPlay();hush();name(null);intro={n:0};VC=null;$('cap').hidden=false;chrome();shot(0)}
function shot(n){if(!intro)return;if(n>2){done();return}const s=SHOT[n];intro.n=n;S.p=s[4];Object.assign(G,HOME);if(n)VC=[...VI[n]].map((v,i)=>i===3||i===4?v*(n===1?1.7:1.25):v);$('cE').textContent=s[2];$('cV').textContent=s[3];let ok=0;const nx=()=>{if(++ok===2)shot(n+1)};say([s[0],s[1]],nx);setTimeout(()=>intro&&intro.n===n&&nx(),n===1?4600:3400)}
function done(){hush();intro=null;tween=null;$('cap').hidden=true;S.p=S.step===0?0:S.p;VC=null;go(S.step)}
$('skip').onclick=done;$('begin').onclick=()=>{S.begun=true;$('start').hidden=true;if(calm)go(0);else runIntro()};
const sicon=()=>{$('snd').setAttribute('aria-pressed',S.sound);$('snd').innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>'+(S.sound?'<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')+'</svg>'};
$('snd').onclick=()=>{S.sound=!S.sound;sicon();if(!S.sound&&dangDoc){au.pause();clearTimeout(tm);tm=setTimeout(next,1500)}};$('cc').onclick=()=>{S.cc=!S.cc;$('cc').setAttribute('aria-pressed',S.cc);if(!S.cc)$('sub').hidden=true};
$('inf').onclick=()=>{hush();$('dlg').showModal()};$('close').onclick=()=>$('dlg').close();$('again').onclick=()=>{$('dlg').close();runIntro()};

function start(d){if(d&&d.begun){Object.assign(S,d);$('start').hidden=true}else S.p=2;ck=3.1;sicon();$('cc').setAttribute('aria-pressed',S.cc);if(S.begun)go(S.step);else chrome();requestAnimationFrame(loop)}
const gan=r=>Math.abs(S.p-r)<.1&&!tween&&!playing;/* điện thoại: mở sẵn ở mức nhẹ (không bóng đổ); bấm nút thông tin để chọn lại mức cao */
if(nho()||(navigator.deviceMemory||8)<=3)soft(false);
const NHV=nhiemVu([[()=>gan(1),'Kéo tới lúc các lớp nguyên tử nhôm trượt đi.'],[()=>sel==='cu','Tìm một nguyên tử đồng trong hợp kim.'],[()=>sel==='c','Tìm nguyên tử carbon trong thép.']],{mo:()=>S.step===3&&S.begun&&!intro&&!playing,ban:()=>dangDoc,say,ding});
start({});veBai($('bk'),{18:87,20:97});
window.__d={NHV,sel:()=>sel,nhe,get tween(){return !!tween},get playing(){return playing},S,G,C,wh,frame:(p,t)=>{stopPlay();tween=null;S.p=p;if(t)ck=t;VC=null;dirty=true},POS,LAT,SUB,AR,D,SPEC,atom,slip,vc:()=>VC,time:p=>{S.p=p;const t=performance.now();for(let i=0;i<20;i++){ck+=.02;S.p=p+i*.002;shape()}return (performance.now()-t)/20}};

/* Giữ nguyên hình, màu, lời văn, giọng đọc và trình tự của tệp mẫu do giáo viên gửi; phần sửa thêm ghi ở PHIEN_BAN.md (2.19). */
import { taiAm, veBai, nhay, nho, chua, thanh, anhThay, tranh, nhiemVu } from '../../chung/mau.js';
import { GEO } from './geo.js';
const THREE=window.THREE,{VOICE,WORDS}=taiAm();
const $=i=>document.getElementById(i),T=THREE,PI=Math.PI,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
/* p: 0 glucose rời · 1 nối mạch · 2 xoắn hoặc thành bó · 3 thử iodine · 4 enzyme. k: phần mở đầu */
const S={begun:false,step:0,pred:-1,pos:0,ans:[-1,-1],sum:false,order:[],p:0,k:0,sound:true,cc:true};
/* ---------- Hình dạng phân tử: tính từ hình học thật của glucose ----------
   Mỗi mạch là phép xoắn lặp lại: góc tau và bước h cho mỗi glucose. Tinh bột: xoắn trái, 6 glucose mỗi vòng.
   Cellulose: mỗi glucose lật nửa vòng nên mạch thẳng. */
const N=14,YS=16.5,YC=-12,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(4321),ease=x=>{x=cl(x);return x*x*(3-2*x)};
const levels=()=>{const p=S.p;return{b:cl(p),c:sm(1,2,p),io:p<=3?sm(2,3,p):1-sm(3,3.4,p),en:cl((p-3.4)/.6)}};
let R,nhe=false;try{if(/[?&]2d\b/.test(location.search))throw 0;R=new T.WebGLRenderer({canvas:$('cv'),alpha:true,antialias:true,powerPreference:'high-performance'})}catch(e){/* máy không chạy được 3D: hiện hình 2D chụp sẵn ở từng mức, cùng câu hỏi và lời đọc */nhe=true;R=anhThay($('cv'),()=>S)}
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,1,900);
if(!nhe){const p=new T.PMREMGenerator(R);sc.environment=p.fromScene(new T.RoomEnvironment(),.04).texture;sc.environmentIntensity=.42;p.dispose()}
sc.add(new T.HemisphereLight(0xfff6dc,0x5b7a4a,.7));const sun=new T.DirectionalLight(0xfff0d2,2.6);sun.position.set(-45,80,70);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-60,right:60,top:45,bottom:-45,near:10,far:220});sun.shadow.bias=-.0008;sun.shadow.normalBias=.12;sun.shadow.radius=3;sc.add(sun);
const mol=new T.Group(),props=new T.Group();sc.add(mol,props);
/* gộp nhiều hình nhỏ thành một, có màu riêng từng phần */
const up=V(0,1,0),merge=L=>{const P=[],Nn=[],C=[],I=[];for(const [g,m,c] of L){const o=P.length/3,p=g.attributes.position,n=g.attributes.normal,v=V(),nm=m.clone().invert().transpose(),k=new T.Color(c);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).transformDirection(m);Nn.push(v.x,v.y,v.z);C.push(k.r,k.g,k.b)}for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i)+o)}const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));G.setAttribute('normal',new T.BufferAttribute(new Float32Array(Nn),3));G.setAttribute('color',new T.BufferAttribute(new Float32Array(C),3));G.setIndex(I);return G};
const at_=(v,s=1)=>new T.Matrix4().compose(v,Q(),V(s,s,s)),stick=(a,b,r)=>{const d=b.clone().sub(a);return new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),Q().setFromUnitVectors(up,d.clone().normalize()),V(r,d.length(),r))};
const ball=new T.SphereGeometry(1,14,10),rodG=new T.CylinderGeometry(1,1,1,9,1,true),CC=0x4a3b30,CO=0xe2452c,HON=0xffa914;
const IX=n=>GEO.names.indexOf(n);
const brick=(A)=>{const X=A.map(a=>V(...a)),L=[];GEO.names.forEach((n,i)=>{if(n!=='O1')L.push([ball,at_(X[i],n[0]==='O'?.6:.5),n[0]==='O'?CO:CC])});for(const [i,j] of GEO.bonds){if(GEO.names[j]==='O1')continue;const m=X[i].clone().add(X[j]).multiplyScalar(.5);L.push([rodG,stick(X[i],m,.24),GEO.names[i][0]==='O'?CO:CC],[rodG,stick(m,X[j],.24),GEO.names[j][0]==='O'?CO:CC])}
 /* mảnh vàng mật ong lấp vòng sáu cạnh: "viên gạch" glucose */
 const r=['C1','C2','C3','C4','C5','O5'].map(n=>X[IX(n)]),c=r.reduce((s,v)=>s.add(v),V()).multiplyScalar(1/6),n=V();for(let i=0;i<6;i++)n.add(r[i].clone().sub(c).cross(r[(i+1)%6].clone().sub(c)));n.normalize();const P=[],Nr=[],I=[];for(const s of [1,-1]){const o=P.length/3,q=[c,...r].map(v=>v.clone().addScaledVector(n,s*.24));q.forEach(v=>{P.push(v.x,v.y,v.z);Nr.push(n.x*s,n.y*s,n.z*s)});for(let i=0;i<6;i++)s>0?I.push(o,o+1+i,o+1+(i+1)%6):I.push(o,o+1+(i+1)%6,o+1+i)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(Nr),3));g.setIndex(I);L.push([g,new T.Matrix4(),HON]);return merge(L)};
const cap=A=>{const c=V(...A[IX('C1')]),o=V(...A[IX('O1')]).sub(c);return merge([[ball,at_(o,.6),CO],[rodG,stick(V(),o,.27),CO]])};
const mat=()=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.36,clearcoat:.55,clearcoatRoughness:.25});
const mS=mat(),mC=mat(),iS=0,inst=(g,m,n)=>{const x=new T.InstancedMesh(g,m,n);x.frustumCulled=false;x.castShadow=x.receiveShadow=true;mol.add(x);return x};
const OFF=[[0,0],[1,0],[-1,0],[.5,1],[-.5,1],[.5,-1],[-.5,-1]];
const starch=inst(brick(GEO.a),mS,N),cel=inst(brick(GEO.b),mC,N*7),capS=inst(cap(GEO.a),mS,N),capC=inst(cap(GEO.b),mC,N),linkM=new T.MeshPhysicalMaterial({color:CO,roughness:.36,clearcoat:.5}),linkS=inst(rodG,linkM,N),linkC=inst(rodG,linkM,N*7);
const wat=inst(merge([[ball,at_(V(),.8),CO],[ball,at_(V(.78,.6,0),.5),0xffffff],[ball,at_(V(-.78,.6,0),.5),0xffffff]]),new T.MeshPhysicalMaterial({vertexColors:true,roughness:.2,clearcoat:1}),2*(N-1));
const mI=[0,1].map(()=>new T.MeshPhysicalMaterial({color:0x8f4a12,roughness:.18,clearcoat:1})),iod=mI.map(m=>inst(new T.SphereGeometry(1,20,14),m,7));
/* enzyme: khối tròn có khe ngậm */
const enz=[0x18a999,0x18a999].map(c=>{const g=new T.SphereGeometry(7.4,56,40),p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const u=v.clone().normalize(),k=Math.exp(-((u.y*2.6)**2+(u.z*1.1)**2))*(u.x<0?1:0);v.multiplyScalar(1+.07*Math.sin(u.x*5+1)*Math.sin(u.y*6)+.05*Math.sin(u.z*8+u.x*3)-.62*k*sm(.1,.8,-u.x));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshPhysicalMaterial({color:c,roughness:.42,clearcoat:.5}));m.castShadow=m.receiveShadow=true;mol.add(m);return m});
/* vị trí lúc rời: hai bên đi thành cặp giống nhau */
const loose=[...Array(N)].map((_,i)=>({p:V((i%7-3)*11+(rnd()-.5)*3+(i>6?4:-2),(i>6?-5.2:4.6)+(rnd()-.5)*2.4,(rnd()-.5)*8),q:Q().set(rnd()-.5,rnd()-.5,rnd()-.5,rnd()-.5).normalize(),f:V((rnd()-.5)*10,(rnd()-.5)*15,(rnd()-.5)*12),fq:Q().set(rnd()-.5,rnd()-.5,rnd()-.5,rnd()-.5).normalize()}));
const rn=A=>{const X=['C1','C2','C3','C4','C5','O5'].map(n=>V(...A[IX(n)])),c=X.reduce((s,v)=>s.add(v),V()).multiplyScalar(1/6),n=V();for(let i=0;i<6;i++)n.add(X[i].clone().sub(c).cross(X[(i+1)%6].clone().sub(c)));return n.normalize()};
loose.forEach((l,i)=>{const t=V((((i*37)%11)/11-.5)*.9,(((i*53)%13)/13-.5)*.9,1).normalize(),z=Q().setFromAxisAngle(V(0,0,1),i*1.7);l.qa=Q().setFromUnitVectors(V(0,0,1),t).multiply(z).multiply(Q().setFromUnitVectors(rn(GEO.a),V(0,0,1)));l.qb=Q().setFromUnitVectors(V(0,0,1),t).multiply(z).multiply(Q().setFromUnitVectors(rn(GEO.b),V(0,0,1)))});
const xax=V(1,0,0),frame=c=>{const F=GEO.amy,u=(1-c)*(F.length-1),i=Math.min(F.length-2,Math.floor(u)),k=u-i,a=F[i],b=F[i+1];return{tau:mix(a[0],b[0],k),h:mix(a[1],b[1],k),q:Q().set(...a.slice(2,6)).slerp(Q().set(...b.slice(2,6)),k),p:V(...[6,7,8].map(j=>mix(a[j],b[j],k)))}};
const celF={tau:Math.PI,h:GEO.cel[1],q:Q().set(...GEO.cel.slice(2,6)),p:V(...GEO.cel.slice(6))};
/* xoay để mặt vòng của cellulose hướng về người xem */
{const o=rn(GEO.b).applyQuaternion(celF.q),a=Math.atan2(-o.y,o.z),r=Q().setFromAxisAngle(xax,-a);celF.q.premultiply(r);celF.p.applyQuaternion(r)}
const put=(F,i,y)=>{const j=i-(N-1)/2,r=Q().setFromAxisAngle(xax,F.tau*(F===celF?i:j));return{p:F.p.clone().applyQuaternion(r).add(V(F.h*j,y,0)),q:F.q.clone().premultiply(r)}};
const mx=new T.Matrix4(),one=V(1,1,1),C1a=V(...GEO.a[IX('C1')]),O4a=V(...GEO.a[IX('O4')]),C1b=V(...GEO.b[IX('C1')]),O4b=V(...GEO.b[IX('O4')]),sv=V(),cW=new T.Color(1,1,1),cVi=new T.Color(0x5a49ff),cBr=new T.Color(0x8f4a12),cDk=new T.Color(0x3b14b8);
let pos={s:[],c:[]};
function shape(){const {b,c,io,en}=levels(),F=frame(c),G=b*(N+7.6),arr=i=>ease((G-i)/3.5),free=i=>ease((en*(N+4)-(N-1-i))/3),W=[];pos={s:[],c:[]};
 for(let i=0;i<N;i++){const l=loose[i];
  const a=put(F,i,YS),w=arr(i),e=free(i),x=V().lerpVectors(l.p.clone().add(V(0,YS,0)),a.p,w),q=l.qa.clone().slerp(a.q,w);if(e>0){x.lerp(V(l.p.x,YS+l.p.y,l.p.z),e);q.slerp(l.qa,e)}pos.s.push({p:x,q,w,e});
  const d=put(celF,i,YC);pos.c.push({p:V().lerpVectors(l.p.clone().add(V(0,YC,0)),d.p,w),q:l.qb.clone().slerp(d.q,w),w,e:0})}
 const lay=(mesh,capM,lk,A,C1,O4,off)=>{A.forEach((r,i)=>{mesh.setMatrixAt(i,mx.compose(r.p,r.q,one));const n=A[i+1],join=n?Math.min(sm(.75,1,n.w),1-Math.min(1,n.e*2.5)):0;const c1=C1.clone().applyQuaternion(r.q).add(r.p);capM.setMatrixAt(i,mx.compose(c1,r.q,sv.setScalar(Math.max(.001,1-join))));if(n&&join>.01){const o=O4.clone().applyQuaternion(n.q).add(n.p);lk.setMatrixAt(i,stick(c1,o,.27*join))}else lk.setMatrixAt(i,mx.makeScale(0,0,0))});capM.instanceMatrix.needsUpdate=true};
 lay(starch,capS,linkS,pos.s,C1a,O4a);lay(cel,capC,linkC,pos.c,C1b,O4b);
 /* các mạch cellulose khác tiến lại, xếp song song thành bó */
 for(let k=1;k<7;k++){const [oy,oz]=OFF[k],sx=(1-c)*(k%2?95:-95),far=1,s=Math.max(.001,sm(0,.35,c));for(let i=0;i<N;i++){const d=put(celF,i,YC),o=V(sx,oy*8.2*far,oz*4.3*far);d.p.add(o);if(oz)d.p.x+=GEO.cel[1]/4*oz;const m=N*k+i;cel.setMatrixAt(m,mx.compose(d.p,d.q,sv.setScalar(s)));if(i<N-1){const e=put(celF,i+1,YC);e.p.add(o);if(oz)e.p.x+=GEO.cel[1]/4*oz;linkC.setMatrixAt(m,stick(C1b.clone().applyQuaternion(d.q).add(d.p),O4b.clone().applyQuaternion(e.q).add(e.p),.27*s))}else linkC.setMatrixAt(m,mx.makeScale(0,0,0))}}cel.count=linkC.count=c>.01?N*7:N;
 /* mỗi chỗ nối tách ra một phân tử nước */
 [pos.s,pos.c].forEach((A,k)=>{for(let i=0;i<N-1;i++){const l=cl((G-(i+1)-2.4)/5),o=A[i].p.clone().add(A[i+1].p).multiplyScalar(.5);wat.setMatrixAt(k*(N-1)+i,mx.compose(o.add(V(l*3,l*8,3+l*7)),Q().setFromAxisAngle(up,l*4+i),sv.setScalar(l>0&&l<1?1.25*Math.sin(l*Math.PI):0)))}});
 for(let j=0;j<7;j++){const u=ease(io*1.6-j*.09),x0=52+j*3.4;iod[0].setMatrixAt(j,mx.compose(V(mix(x0,(j-3)*2.75,u),mix(YS+3*Math.sin(j*2),YS,u),mix(5,0,sm(.2,.7,u))),Q(),sv.setScalar(io>0?1.35:0)));iod[1].setMatrixAt(j,mx.compose(V(mix(x0,(j-3)*10.5,u),mix(YC+4*Math.sin(j*2),YC+(j%2?15.4:-15.4),u),mix(9,5,u)),Q(),sv.setScalar(io>0?1.35:0)))}
 for(const o of [starch,cel,linkS,linkC,wat,...iod])o.instanceMatrix.needsUpdate=true;
 const t=sm(.45,1,io);mS.color.copy(cW).lerp(cVi,t*.85);mS.emissive.set(0x2b10d8);mS.emissiveIntensity=t*.5;mI[0].color.copy(cBr).lerp(cDk,t);
 const s=sm(0,.12,en);enz[0].visible=enz[1].visible=s>.01;enz[0].scale.setScalar(Math.max(.001,s*(1-sm(.86,1,en))));enz[1].scale.setScalar(s||.001);enz[0].position.set(mix(34,-30,en),YS+1.2*Math.sin(en*22),0);enz[1].position.set(mix(46,24,sm(0,.35,en))+3*Math.abs(Math.sin(en*Math.PI*3)),YC+2*Math.sin(en*9),mix(26,13.5,sm(.1,.4,en))+4*Math.abs(Math.sin(en*Math.PI*3)));enz[1].rotation.z=.12*Math.sin(en*20);
 const k=S.k;props.visible=k>.002;props.scale.setScalar(Math.max(.001,k));mol.visible=k<.999;mol.scale.setScalar(Math.max(.001,1-k))}
/* ---------- Bát cơm và nón lá cho phần mở đầu ---------- */
const pm=(c,r=.4,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,...o}),pa=(g,m,p,r)=>{const x=new T.Mesh(g,m);if(p)x.position.set(...p);if(r)x.rotation.set(...r);x.castShadow=x.receiveShadow=true;props.add(x);return x},lat=(a,n=96)=>new T.LatheGeometry(a.map(q=>new T.Vector2(...q)),n);
pa(lat([[0,-9],[4.4,-9],[4.7,-7.6],[7.5,-6.2],[11,-2.4],[12.8,2.6],[13.2,4.4],[12.7,4.5],[12.2,2.6],[10.4,-2],[0,-5]]),pm(0xf7f4ec,.16,{clearcoat:1,side:T.DoubleSide}),[-19,0,0]);for(const [r,y] of [[13.05,3.7],[12.75,2.5],[4.75,-8]])pa(new T.TorusGeometry(r,.14,10,96),pm(0x1f55b5,.25,{clearcoat:1}),[-19,y,0],[Math.PI/2,0,0]);
{const g=new T.SphereGeometry(1,12,8),m=new T.InstancedMesh(g,pm(0xfffdf4,.3,{clearcoat:.6}),1100);for(let i=0;i<1100;i++){const r=Math.sqrt(rnd())*12,a=rnd()*7,y=3.6+4.4*Math.sqrt(Math.max(0,1-(r/12.6)**2))+(rnd()-.5)*.5-.5;m.setMatrixAt(i,mx.compose(V(-19+r*Math.cos(a),y,r*Math.sin(a)),Q().set(rnd()-.5,rnd()-.5,rnd()-.5,rnd()-.5).normalize(),V(.42,1.12,.42)))}m.castShadow=m.receiveShadow=true;props.add(m)}
{const nr=110,g=lat([[.15,7],[3.2,4.3],[7,1.2],[10.6,-1.7],[14.6,-5],[14.7,-5.25],[14.3,-5.2],[10.4,-2],[0,6.5]],nr*2),p=g.attributes.position,col=[];for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=.5+.5*Math.sin(a*46+Math.sin(a*7)*2);const c=new T.Color(0xefdcae).lerp(new T.Color(0xd3b46f),k*.75);col.push(c.r,c.g,c.b)}g.setAttribute('color',new T.BufferAttribute(new Float32Array(col),3));pa(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide}),[19,0,0],[.42,0,-.12]).name='non';
 const h=new T.Group();h.position.set(19,0,0);h.rotation.set(.42,0,-.12);props.add(h);for(let i=0;i<15;i++){const u=(i+1)/15,r=.2+14.45*u,x=new T.Mesh(new T.TorusGeometry(r,.1,8,110),pm(0xc39a52,.5));x.position.y=7.1-12.15*u;x.rotation.x=Math.PI/2;x.castShadow=true;h.add(x)}
 const st=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(-9.4,-1.2,1),V(-10,-8,2),V(-4.5,-13,4),V(4,-13,4),V(10,-8,2),V(9.4,-1.2,1)]),80,.42,10),pm(0xd9304c,.35,{sheen:1}));st.castShadow=true;h.add(st)}
/* ---------- Góc nhìn ---------- */
const HOME={az:0,el:.16,z:0,x:0,y:.6},C={...HOME},G={...HOME};let intro=null,tween=null,dirty=true,last=0,slow=0,frames=0,ratio=Math.min(devicePixelRatio||1,2);
const tg=Math.tan(15*PI/180);let vh=600;function place(){const pad=intro||!S.begun?0:Math.min(.2,46/vh),d=Math.max(27.5/tg/(1-pad),42/tg/cam.aspect)*Math.exp(C.z),ty=C.y+d*tg*pad*(d>28.5/tg/(1-pad)*Math.exp(C.z)*1.05?0:1);cam.position.set(C.x+d*Math.sin(C.az)*Math.cos(C.el),ty+d*Math.sin(C.el),d*Math.cos(C.az)*Math.cos(C.el));cam.near=d*.1;cam.far=d+260;cam.updateProjectionMatrix();cam.lookAt(C.x,ty,0)}
function size(){const b=$('stage').getBoundingClientRect();if(!b.width||!b.height)return;const ch=chua(),low=($('low').hidden||$('dock').hidden?0:$('dock').offsetHeight)+ch.day;R.setPixelRatio(ratio);R.setSize(b.width,b.height,false);vh=b.height-low-ch.dinh;cam.aspect=b.width/vh;cam.setViewOffset(b.width,vh,0,-ch.dinh,b.width,b.height);dirty=true}
const ro=new ResizeObserver(size);ro.observe($('stage'));
const zoom=k=>{G.z=cl(G.z+k,-1.5,.7);dirty=true},orbit=(x,y)=>{G.az-=x;G.el=cl(G.el+y,-1.3,1.3);dirty=true};
$('home').onclick=()=>{Object.assign(G,HOME);name(null)};
$('cv').addEventListener('wheel',e=>{e.preventDefault();if(!intro)zoom(e.deltaY*.0011)},{passive:false});
$('cv').addEventListener('keydown',e=>{const k={ArrowLeft:[.18,0],ArrowRight:[-.18,0],ArrowUp:[0,.14],ArrowDown:[0,-.14]}[e.key];if(k){orbit(...k);e.preventDefault()}else if(e.key==='+'||e.key==='=')zoom(-.16);else if(e.key==='-')zoom(.16)});
const pts=new Map();let drag=null;
$('cv').addEventListener('pointerdown',e=>{if(intro||!S.begun)return;$('cv').setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);drag=drag||{m:0}});
$('cv').addEventListener('pointermove',e=>{if(!drag||!pts.has(e.pointerId))return;const o=pts.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1],gap=()=>{const q=[...pts.values()];return Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1])};
 if(pts.size===2){const a=gap();pts.set(e.pointerId,[e.clientX,e.clientY]);const b=gap();if(b>20)zoom(Math.log(a/b));drag.m=99;return}pts.set(e.pointerId,[e.clientX,e.clientY]);drag.m+=Math.abs(dx)+Math.abs(dy);orbit(dx*.008,dy*.006)});
const end=e=>{if(!drag)return;if(e.type==='pointerup'&&pts.size===1&&drag.m<7){stopPlay();tap(e)}pts.delete(e.pointerId);if(!pts.size)drag=null};
$('cv').addEventListener('pointerup',end);$('cv').addEventListener('pointercancel',end);


/* ---------- Tên bộ phận ---------- */
const PARTS={glu:['glucose','glucose, đơn vị nhỏ','/ˈɡluː.kəʊz/',()=>S.p>3.7?[pos.s[N-2].p,pos.s[N-4].p,pos.s[N-6].p]:[pos.c[3].p,pos.s[3].p,pos.c[9].p,pos.s[9].p]],starch:['starch','tinh bột','/stɑːtʃ/',()=>[V(0,YS+(S.p>1.5?7:3),0),pos.s[4].p,pos.s[9].p]],cel:['cellulose','cellulose','/ˈsel.jə.ləʊs/',()=>[V(12,YC+(S.p>1.5?11:3),2),V(-14,YC,4),V(28,YC,4),V(0,YC-8,4)]],iod:['iodine','iodine','/ˈaɪ.ə.diːn/',()=>[V(31.5,YC+15.4,5),V(-10.5,YC-15.4,5)]],enz:['enzyme','enzyme trong cơ thể người','/ˈen.zaɪm/',()=>[enz[1].position,enz[0].position]]};
const avail=()=>{const p=S.p;return p<.6?['glu']:p<2.6?['starch','cel','glu']:p<3.35?['iod','starch','cel']:p<3.7?['starch','cel']:['enz','glu','cel']};
let sel=null;const v2=V(),scr=v=>{const b=$('stage').getBoundingClientRect();v2.copy(v).project(cam);return[(v2.x+1)/2*b.width,(1-v2.y)/2*b.height]};
function name(k){if(!k){sel=null;$('lab').hidden=true;dirty=true;return}sel=k;const p=PARTS[k];$('lE').textContent=p[0];$('lV').textContent=p[1];$('lI').textContent=p[2];$('lab').hidden=false;say(['w_'+k]);dirty=true}
$('names').onclick=()=>{stopPlay();const a=avail();name(a[(a.indexOf(sel)+1)%a.length])};
function tap(e){const b=$('stage').getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let best=null,bd=110;for(const k of avail())for(const a of PARTS[k][3]()){const s=scr(a),d=Math.hypot(s[0]-x,s[1]-y);if(d<bd){bd=d;best=k}}name(best)}
function label(){for(const [id,y] of [['tS',YS+11.5],['tC',YC+17]]){const t=$(id),b=$('stage').getBoundingClientRect(),q=scr(V(-40,y,0));t.style.transform='translate('+cl(q[0],8,b.width-150)+'px,'+cl(q[1]-18,8,b.height-60)+'px)'}
 if(!sel)return;if(!avail().includes(sel)){name(null);return}const l=$('lab'),b=$('stage').getBoundingClientRect(),[X,Y]=scr(PARTS[sel][3]()[0]),w=l.offsetWidth,h=l.offsetHeight,x=cl(X-w/2,8,b.width-w-8),y=Math.max(nho()?130:62,Y-h-16);l.style.transform='translate('+x+'px,'+y+'px)';l.style.setProperty('--tip',cl(X-x,20,w-20)+'px')}
/* ---------- Giọng đọc và phụ đề ---------- */
const au=new Audio();let queue=[],after=null,tm=0;
let dangDoc=false;function next(){clearTimeout(tm);const k=queue.shift();dangDoc=!!k;if(!k){$('sub').hidden=true;const f=after;after=null;f&&f();return}
 $('subt').textContent=WORDS[k];$('sub').hidden=!S.cc||!!intro||/^(w_|e_|v_|fin|kp|nv\d)/.test(k);const wait=()=>{tm=setTimeout(next,1300+WORDS[k].length*58)};if(!S.sound){wait();return}if(!VOICE[k]){wait();return}
 au.src=VOICE[k];au.play().catch(e=>{if(e.name!=='AbortError')wait()})}
au.onended=()=>{tm=setTimeout(next,220)};
function hush(){dangDoc=false;clearTimeout(tm);au.pause();queue=[];after=null;$('sub').hidden=true}
function say(l,f){hush();queue=[...l];after=f||null;next()}


/* ---------- Chuyển động ---------- */
function to(keys,f){if(calm){for(const k of keys)for(const a of ['p','k'])if(k[a]!==undefined)S[a]=k[a];tween=null;dirty=true;f&&f();return}tween={q:[...keys],f,t:0,a:null}}
function loop(ms){requestAnimationFrame(loop);const raw=(ms-last)/1000||0,dt=Math.min(.05,raw);last=ms;let mov=false;
 for(const k in C){const d=G[k]-C[k];if(Math.abs(d)>.0005){C[k]+=d*(1-Math.exp(-dt*(intro?2.6:8)));mov=true}else C[k]=G[k]}
 if(tween){const k=tween.q[0];if(!tween.a){tween.a={p:S.p,k:S.k};tween.t=0}tween.t+=Math.min(.12,raw)/k.d;const u=cl(tween.t),z=k.lin?u:u*u*u*(u*(6*u-15)+10);for(const a of ['p','k'])if(k[a]!==undefined)S[a]=mix(tween.a[a],k[a],z);mov=true;if(u>=1){tween.q.shift();tween.a=null;if(!tween.q.length){const f=tween.f;tween=null;f&&f()}}}
 if(!S.begun&&!calm){G.az=.35*Math.sin(ms/2600);mov=true}
 if(!mov&&!dirty)return;dirty=false;
 if(mov&&raw<.5){slow+=raw;if(++frames===40){if(slow/40>.034){if(ratio>1){ratio=Math.max(1,ratio-.5);size()}else if(sun.castShadow)sun.castShadow=false}slow=frames=0}}
 shape();place();R.render(sc,cam);label();tranh();if(!$('low').hidden&&(document.activeElement!==$('pk')||tween))$('pk').value=S.p}
const tt=thanh($('pk'));$('pk').oninput=e=>{stopPlay();hush();tween=null;S.p=+e.target.value;dirty=true};$('pk').onchange=()=>{if(S.step===1&&!S.sum)to([{p:S.pos,d:1.2}]);else if(S.step===3){const r=Math.round(S.p);if(Math.abs(S.p-r)<(tt.tay?.13:.02)){to([{p:r,d:.4}]);say(['g'+r])}}};
/* phản hồi đúng, sai: màu, dấu, chữ, âm báo và tiếng Anh ngắn */
let ac=null;function ding(ok){if(!S.sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();(ok===2?[720]:ok?[523,659,784,1047]:[247,185]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*(ok?.09:.2);o.type=ok?'sine':'triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.32)})}catch(e){}}
const PR=[['Excellent!','Tuyệt vời!'],['Well done!','Giỏi lắm!'],['Great job!','Làm tốt lắm!']],EN2=[['Good try!'],['Almost!']];let nY=0,nN=0;
function fb(ok,t,ks=[]){const n=ok?nY++%3:nN++%2,w=(ok?PR:EN2)[n];const f=$('fb');f.className='fb '+(ok?'ok':'no');f.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="'+(ok?'#0b8a63':'#d5460f')+'"/><path stroke="#fff" d="'+(ok?'M7 12.5l3.4 3.4L17 9':'M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4')+'"/></svg><b><span lang="en">'+w[0]+'</span> '+(ok?w[1]:'Chưa đúng')+'</b><span>'+t+'</span>';ding(ok);hush();const s0=S.pos;tm=setTimeout(()=>{if(S.pos===s0)say([(ok?'e_y':'e_n')+n,ok?'v_y'+n:'v_n',...ks])},ok?520:480)}


/* ---------- Màn hình học ---------- */
const hx=(x,y,r=8)=>'M'+[0,1,2,3,4,5].map(i=>(x+r*Math.cos(i*PI/3)).toFixed(1)+' '+(y+r*Math.sin(i*PI/3)).toFixed(1)).join('L')+'Z';
const ico=k=>'<svg viewBox="0 0 64 48" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.5" aria-hidden="true">'+[ '<path stroke="var(--key)" d="'+hx(17,24,11)+'"/><rect x="37" y="14" width="20" height="20" rx="3" stroke="var(--dim)"/>','<path stroke="var(--key)" d="M4 12c5-9 10-9 10 0s5 9 10 0 5-9 10 0 5 9 10 0 5-9 10 0"/><path stroke="var(--key)" d="M4 32H60M4 41H60"/>','<path stroke="var(--dim)" d="M12 8H40L52 20V42H12Z"/><path stroke="var(--key)" d="M20 26H42M20 34H42"/>'][k]+'</svg>';
const head=(k,v,n='')=>'<div class="head"><h2 class="k" lang="en">'+k+'</h2><p class="v">'+v+'</p>'+(n?'<p class="n">'+n+'</p>':'')+'</div>';
const SEN=['Starch and cellulose','are both made of glucose.','People have enzymes','for starch,','but not for cellulose.'],MIX=[3,0,4,2,1];
const LV=[['Glucose','Các đơn vị glucose rời'],['Chain','Glucose nối thành mạch'],['Coil and straight','Mạch xoắn và mạch thẳng'],['Iodine test','Nhỏ iodine'],['Enzyme','Enzyme trong cơ thể người']];
const QS=[[['Hai mạch đều xây từ chất nào?',['Glucose','Protein'],0]],[['Glucose nối lại thành gì?',['Mạch dài','Vòng tròn'],0]],[['Mạch nào xoắn lại?',['Tinh bột','Cellulose'],0],['Cellulose xếp thế nào?',['Rối vào nhau','Thẳng, thành bó'],1]],[['Chất nào thành xanh tím?',['Cellulose','Tinh bột'],1]],[['Chất nào bị thuỷ phân thành glucose?',['Tinh bột','Cellulose'],0]]];
const HINT=[['Em nhớ lại: các đơn vị ở hai hàng tên là gì?'],['Em dò từ glucose đầu đến glucose cuối.'],['Em nhìn hàng nào giống lò xo.','Em xoay mô hình để nhìn các mạch cellulose.'],['Em nhìn màu của từng hàng.'],['Em nhìn hàng nào có glucose rời ra.']];
const YES=[['Đều xây từ glucose.'],['Mỗi chỗ nối tách ra một phân tử nước.'],['Mạch tinh bột xoắn như lò xo.','Các mạch thẳng nằm sát nhau nên rất bền.'],['Iodine chui vào lòng xoắn của tinh bột.'],['Cơ thể người chỉ có enzyme thuỷ phân tinh bột.']];
function chrome(){$('app').classList.toggle('wide',!S.begun||!!intro);$('low').hidden=!S.begun||!!intro;$('app').dataset.b=S.step;$('dock').hidden=S.step===0||nho()&&S.step<3;$('bk').hidden=$('top').hidden=$('tS').hidden=$('tC').hidden=!S.begun||!!intro;document.querySelectorAll('#steps button').forEach(b=>+b.dataset.s===S.step?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));size()}
const DUR=[1.2,5.5,3.6,3.8,5.2];
let playing=false,pt=0;function big(k){const b=$('big');if(k===null){b.hidden=true;return}b.innerHTML='<div><p class="k" lang="en">'+LV[k][0]+'</p><p class="v">'+LV[k][1]+'</p></div>';b.hidden=false}
function stopPlay(){sang(null);if(!playing){big(null);return}hush();playing=false;clearTimeout(pt);tween=null;big(null);const b=$('pl');if(b){b.textContent='Xem từ đầu';b.className='go'}}
function startPlay(){name(null);playing=true;$('pl').textContent='Dừng lại';$('pl').className='';ding(2);const lv=k=>{if(!playing)return;big(k);let n=0;const nx=()=>{if(++n<2||!playing)return;if(k===4)say(['gx'],stopPlay);else lv(k+1)};to([{p:k,d:k?DUR[k]:.3,lin:1}],nx);say(['g'+k],nx)};tween=null;S.p=0;nhay($('cv'),calm);lv(0)}
/* Mỗi nút làm đúng một việc: Nhỏ iodine bắt đầu từ hai mạch chưa nhuộm; Thêm enzyme bắt đầu lúc không còn iodine (p = 3,4), không chạy ké phần iodine */
const sang=id=>{for(const k of ['ji','je']){const b=$(k);b&&b.setAttribute('aria-pressed',k===id)}};
function jump(n,id){stopPlay();name(null);ding(2);tween=null;S.p=n===4?3.4:2;nhay($('cv'),calm);big(n);say(['g'+n]);sang(id);to([{p:S.p,d:calm?.01:.7},{p:n,d:DUR[n],lin:1}],()=>{sang(null);big(null)})}
function go(n){stopPlay();big(null);S.step=n;name(null);tween=null;hush();chrome();const s=$('scr');S.k=0;
 if(n===0){to([{p:0,d:1.4}]);s.innerHTML=head('Why can we eat rice, but not paper?','Cơm và giấy đều xây từ glucose. Vì sao ta tiêu hoá được cơm mà không tiêu hoá được giấy?')+'<div class="opts">'+['Glucose khác nhau','Người thiếu enzyme cần thiết','Giấy cứng hơn'].map((t,i)=>'<button class="o" data-p="'+i+'" aria-pressed="'+(S.pred===i)+'">'+ico(i)+t+'</button>').join('')+'</div><button class="go" id="nx"'+(S.pred<0?' disabled':'')+'>Xem thử</button>';say(['pred','e_pred']);$('nx').onclick=()=>{S.pos=0;S.sum=false;go(1)}}
 if(n===1)S.sum?summary():obs();
 if(n===2){sen();if(S.order.length<5)say(['exp'])}
 if(n===3){s.innerHTML=head('Try it yourself','Tự khám phá',NHV.chu())+'<div class="opts"><button id="ji">Nhỏ iodine</button><button id="je">Thêm enzyme</button></div><button class="go" id="pl">Xem từ đầu</button>';say(NHV.doc());$('ji').onclick=()=>jump(3,'ji');$('je').onclick=()=>jump(4,'je');$('pl').onclick=()=>playing?stopPlay():startPlay();const P=Math.round(S.p);if(Math.abs(S.p-P)>.01)to([{p:P,d:.9}])}}
function obs(){const k=S.pos,q=QS[k];S.ans=[-1,-1];S.q=q.map(x=>x[2]);
 $('scr').innerHTML='<div class="dots" role="img" aria-label="Phần '+(k+1)+' trên 5">'+[0,1,2,3,4].map(i=>'<i class="'+(i<k?'done':i===k?'on':'')+'"></i>').join('')+'</div>'+head(...LV[k])+q.map((x,c)=>'<div class="q" id="q'+c+'"'+(c?' style="visibility:hidden"':'')+'><p class="v">'+x[0]+'</p><div class="two">'+x[1].map((t,v)=>'<button data-c="'+c+'" data-v="'+v+'" disabled>'+t+'</button>').join('')+'</div></div>').join('')+'<div class="fb" id="fb" role="status"></div><button class="go" id="nx" style="visibility:hidden">Tiếp</button>';$('nx').onclick=()=>{if(S.pos<4){S.pos++;obs()}else summary()};
 say(['o'+k]);if(S.p>k+.01||S.p<k-1.01){tween=null;S.p=Math.max(0,k-1);nhay($('cv'),calm)}to([{p:k,d:DUR[k],lin:k===1}],()=>{if(S.step===1&&!S.sum)document.querySelectorAll('[data-c]').forEach(b=>b.disabled=false)})}
function summary(){S.sum=true;$('scr').innerHTML='<div class="big"><div><svg viewBox="0 0 64 48" fill="none" stroke="var(--key)" stroke-width="5" stroke-linecap="round" aria-hidden="true"><path d="M4 24c5-22 11-22 11 0s5 22 11 0 6-22 11 0 6 22 11 0 6-22 11 0"/></svg><p><b class="k" lang="en">Starch</b><span class="v">Dự trữ năng lượng của thực vật</span></p></div><div><svg viewBox="0 0 64 48" fill="none" stroke="var(--key)" stroke-width="5" stroke-linecap="round" aria-hidden="true"><path d="M4 12H60M4 24H60M4 36H60"/></svg><p><b class="k" lang="en">Cellulose</b><span class="v">Tạo nên bộ khung thực vật</span></p></div></div><p class="n">'+['Dự đoán của em khác với quan sát: glucose ở hai bên như nhau.','Em đã dự đoán đúng.','Giấy cứng không phải lí do chính. Cơ thể người không có enzyme thuỷ phân cellulose.'][Math.max(0,S.pred)]+'</p><button class="go" id="nx">Giải thích vì sao</button>';$('nx').onclick=()=>{S.order=[];go(2)};to([{p:2,d:1.6}]);say(['sum'])}
function sen(){const done=S.order.length===5;
 if(done){$('scr').innerHTML='<div class="row"><img src="../../img/hinh/chuc-mung.webp" alt="" width="92" height="92"></div>'+head(SEN.join(' '),'Tinh bột và cellulose đều tạo từ glucose. Cơ thể người có enzyme thuỷ phân tinh bột, không có enzyme thuỷ phân cellulose.')+'<div class="row"><button id="re">Nghe lại</button><button class="go" id="nx">Tự khám phá</button></div>';$('scr').querySelector('.k').style.fontSize='25px';$('re').onclick=()=>say(['e_fin']);$('nx').onclick=()=>go(3);say(['e_fin','fin']);return}
 $('scr').innerHTML=head('Why?','Ghép thành câu giải thích')+'<div class="slot" aria-label="Câu của em">'+S.order.map(i=>'<button data-i="'+i+'" lang="en">'+SEN[i]+'</button>').join('')+'</div><div class="bank">'+MIX.filter(i=>!S.order.includes(i)).map(i=>'<button data-i="'+i+'" lang="en">'+SEN[i]+'</button>').join('')+'</div><p class="n" id="tip" role="status">'+(S.order.length?'':'Chạm các cụm từ theo đúng thứ tự.')+'</p>'}
$('scr').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.p){S.pred=+d.p;document.querySelectorAll('.o').forEach(x=>x.setAttribute('aria-pressed',x===b));$('nx').disabled=false;$('nx').className='go';void $('nx').offsetWidth;$('nx').className='go hot';$('nx').textContent='Xem em đoán đúng không';ding(2);say(['chon'])}
 if(d.c){const c=+d.c,L=S.q.length-1;if(S.ans[c]===S.q[c])return;if(+d.v!==S.q[c]){b.className='';void b.offsetWidth;b.className='bad';fb(false,HINT[S.pos][c],['h'+S.pos+c]);return}b.className='good';S.ans[c]=+d.v;fb(true,YES[S.pos][c],['y'+S.pos+c,c<L?'q'+S.pos+(c+1):'tiep']);b.parentNode.querySelectorAll('button').forEach(x=>{if(x!==b){x.className='';x.disabled=true}});
  if(c<L){$('q1').style.visibility='visible';$('q1').querySelector('button').focus({preventScroll:true})}else{$('nx').style.visibility='visible';$('nx').focus({preventScroll:true})}}
 if(d.i){const i=+d.i;if(b.parentNode.className==='slot'){S.order=S.order.filter(x=>x<i);sen()}else if(i===S.order.length){ding(2);S.order.push(i);sen();const f=$('scr').querySelector('.bank button');f&&f.focus({preventScroll:true})}else{ding(0);say(['s_no']);b.animate&&!calm&&b.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],260);$('tip').textContent=['Bắt đầu: nói về hai chất nào?','Chúng xây từ gì?','Con người có gì?','Dùng cho chất nào?','Không có cho chất nào?'][S.order.length]}}};
$('steps').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.s;if(n===1){S.pos=0;S.sum=false}if(n===2)S.order=[];go(n)};

/* ---------- Mở đầu ---------- */
const SHOT=[['w_rice','i1','Rice','Hạt gạo: nhiều tinh bột',{x:-19,y:0,z:-.62,az:-.25,el:.42},1],['w_leaf','i2','Leaf hat','Nón lá: nhiều cellulose',{x:19,y:-1,z:-.5,az:.3,el:.2},1],['w_glu','i3','Glucose','Cùng xây từ glucose',{},0]];
function runIntro(){stopPlay();hush();name(null);S.p=0;S.k=1;intro={n:-1};$('cap').hidden=false;chrome();shot(0,true)}
function shot(n,cut){if(!intro)return;if(n>2){done();return}const s=SHOT[n];intro.n=n;Object.assign(G,HOME,s[4]);if(cut)Object.assign(C,G);if(n===2)to([{k:0,d:1.8}]);$('cE').textContent=s[2];$('cV').textContent=s[3];let ok=0;const nx=()=>{if(++ok===2)shot(n+1)};say([s[0],s[1]],nx);setTimeout(nx,3000)}
function done(){hush();intro=null;tween=null;S.k=0;$('cap').hidden=true;Object.assign(G,HOME);go(S.step)}
$('skip').onclick=done;$('begin').onclick=()=>{S.begun=true;$('start').hidden=true;Object.assign(G,HOME);if(calm)go(0);else runIntro()};
const sicon=()=>{$('snd').setAttribute('aria-pressed',S.sound);$('snd').innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>'+(S.sound?'<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')+'</svg>'};
$('snd').onclick=()=>{S.sound=!S.sound;sicon();if(!S.sound&&dangDoc){au.pause();clearTimeout(tm);tm=setTimeout(next,1500)}};$('cc').onclick=()=>{S.cc=!S.cc;$('cc').setAttribute('aria-pressed',S.cc);if(!S.cc)$('sub').hidden=true};
$('inf').onclick=()=>{hush();$('dlg').showModal()};$('close').onclick=()=>$('dlg').close();$('again').onclick=()=>{$('dlg').close();runIntro()};

function start(d){if(d&&d.begun){Object.assign(S,d,{k:0});$('start').hidden=true}else S.k=1;sicon();$('cc').setAttribute('aria-pressed',S.cc);if(S.begun)go(S.step);else chrome();requestAnimationFrame(loop)}
const gan=r=>Math.abs(S.p-r)<.1&&!tween&&!playing;const NHV=nhiemVu([[()=>sel==='starch'&&S.p>1.5,'Kéo tới lúc mạch xoắn lại, rồi chạm vào tinh bột.'],[()=>gan(3),'Kéo tới lúc tinh bột chuyển màu xanh tím.'],[()=>sel==='enz','Tìm enzyme trong cơ thể người.']],{mo:()=>S.step===3&&S.begun&&!intro&&!playing,ban:()=>dangDoc,say,ding});
start({});veBai($('bk'),{30:135});
window.__d={NHV,sel:()=>sel,nhe,get tween(){return !!tween},get playing(){return playing},S,G,C,pos:()=>pos,GEO,frame:p=>{stopPlay();tween=null;S.p=p;dirty=true}};

/* Giữ nguyên hình, màu, lời văn, giọng đọc và trình tự của tệp mẫu do giáo viên gửi; phần sửa thêm ghi ở PHIEN_BAN.md (2.18). */
import { taiAm, veBai, nhay, nho, chua, thanh, nhiemVu } from '../../chung/mau.js';
import { GEO } from './geo.js';
import { BN, EL } from './phantu.js';
import { ve2D } from './ve2d.js';
const THREE=window.THREE,{VOICE,WORDS}=taiAm();
const $=i=>document.getElementById(i),T=THREE,PI=Math.PI,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
/* p: 0 ethylene · 1 cộng nước, thành ethylic alcohol · 2 tác dụng oxygen, thành acetic acid · 3 so sánh · 4 thử quỳ tím. k: phần mở đầu */
const S={begun:false,step:0,pred:-1,pos:0,ans:[-1,-1],sum:false,order:[],p:0,k:0,sound:true,cc:true};
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(4321),ease=x=>{x=cl(x);return x*x*(3-2*x)};
let R,nhe=false;try{if(/[?&]2d\b/.test(location.search))throw 0;R=new T.WebGLRenderer({canvas:$('cv'),alpha:true,antialias:true,powerPreference:'high-performance'})}catch(e){/* máy không chạy được 3D: vẽ 2D, cùng nhãn và câu hỏi */nhe=true;R=ve2D($('cv'),()=>({AT,BD,GA,GB,cam,jars,strips,S,T}))}
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,1,900);
if(!nhe){const p=new T.PMREMGenerator(R);sc.environment=p.fromScene(new T.RoomEnvironment(),.04).texture;sc.environmentIntensity=.5;p.dispose()}
sc.add(new T.HemisphereLight(0xfffbe6,0x3c6b4e,.75));const sun=new T.DirectionalLight(0xfff2d8,2.5);sun.position.set(-38,80,75);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-55,right:55,top:45,bottom:-45,near:10,far:220});sun.shadow.bias=-.0008;sun.shadow.normalBias=.12;sun.shadow.radius=3;sc.add(sun);
const mol=new T.Group(),props=new T.Group();sc.add(mol,props);
/* ---------- Ba phân tử: toạ độ thật (Å), từng nguyên tử được theo dõi qua các phản ứng ----------
   GEO.K: ethylene · nước đến gần · ethylic alcohol · oxygen đến gần · acetic acid và nước */
const NA=GEO.names,ix=k=>NA.indexOf(k),KF=GEO.K.map(a=>a.map(v=>V(...v))),el=n=>EL[n]||'H';
const RB={C:.44,H:.29,O:.42},RV={C:1.5,H:1.05,O:1.36},COL={C:new T.Color(0x3b4148),H:new T.Color(0xf6f8fa),O:new T.Color(0xe5322b)};
/* liên kết [a, b, bậc ở từng mốc] */

const MOLS=[{k:0,a:['Ca','Cb','H1','H2','H3','H4']},{k:2,a:['Ca','Cb','H1','H2','H3','H4','Ow','Hw','Hx']}],GRP={dbl:['Ca','Cb'],oh:['Ow','Hx'],cooh:['Cb','Oc','Ow','Hx']};
const inst=(g,m,n,sh=true)=>{const x=new T.InstancedMesh(g,m,n);x.frustumCulled=false;x.castShadow=x.receiveShadow=sh;mol.add(x);return x};
const ball=new T.SphereGeometry(1,40,28),rodG=new T.CylinderGeometry(1,1,1,18,1,true),up=V(0,1,0);
const mAt=new T.MeshPhysicalMaterial({roughness:.24,clearcoat:1,clearcoatRoughness:.12}),mBd=new T.MeshPhysicalMaterial({color:0xcfd6da,roughness:.32,metalness:.15,clearcoat:.6}),mGl=new T.MeshBasicMaterial({color:0xffd23c,side:T.BackSide,toneMapped:false});
const AT=inst(ball,mAt,40),BD=inst(rodG,mBd,60),GA=inst(ball,mGl,14,false),GB=inst(rodG,mGl,14,false);AT.setColorAt(0,COL.C);
const mx=new T.Matrix4(),sv=V(),qI=Q(),stick=(a,b,r)=>{const d=b.clone().sub(a),l=d.length();return mx.compose(a.clone().add(b).multiplyScalar(.5),Q().setFromUnitVectors(up,d.multiplyScalar(1/l)),V(r,l,r))};
let wh={};/* vị trí để gắn nhãn và chạm */
function shape(){const p=S.p,f=C.v,gl=C.g,q=Math.min(p,2),s=q<=1?0:2,u=q-(q<=1?0:1),ap=ease(u/.42),re=ease((u-.46)/.44),st=u<.44?ap:1+re,i0=s+Math.min(1,Math.floor(st)),w=Math.min(1,st-(i0-s)),X=NA.map((n,i)=>V().lerpVectors(KF[i0][i],KF[i0+1][i],w)),ord=BN.map(b=>mix(b[2+i0],b[3+i0],w));
 const tr=ease(p-2),lit=ease(p-3),low=ease((p-3)/.45),U=mix(9,4.7,tr),y0=mix(mix(0,-1,tr),10.8,low);let na=0,nb=0,ga=0,gb=0;wh={c:[],h:[],o:[],dbl:[],oh:[],cooh:[],wat:[],lit:[],top:[]};
 const add=(m,M,c)=>{m.setMatrixAt(nb,M)};
 const draw=(id,names,P,O,cx,cy,U,vis,grp,tags)=>{const at=n=>P[ix(n)].clone().multiplyScalar(U).add(V(cx,cy,0));
  for(const n of names){const e=el(n),r=mix(RB[e],RV[e],f)*U*vis,c=at(n);AT.setMatrixAt(na,mx.compose(c,qI,sv.setScalar(Math.max(.001,r))));AT.setColorAt(na++,COL[e]);if(tags)wh[e.toLowerCase()].push(c);if(grp.includes(n)&&gl>.01&&vis>.5)GA.setMatrixAt(ga++,mx.compose(c,qI,sv.setScalar(r+gl*U*.1)))}
  BN.forEach(([a,b],j)=>{const o=O[j];if(o<.02||!names.includes(a)||!names.includes(b))return;const A=at(a),B=at(b),d2=Math.max(0,o-1)*.17*U*(1-f),r=.125*U*Math.min(1,o)*vis*(o>1?mix(1,.82,o-1):1),g=grp.includes(a)&&grp.includes(b);let n=V(0,1,0);if(a==='Cb'&&b==='Oc'||a==='Oc'){const d=B.clone().sub(A).normalize();n=V(-d.y,d.x,0).normalize()}
   for(const h of d2>.01?[1,-1]:[0]){const D=n.clone().multiplyScalar(d2*h),a1=A.clone().add(D),b1=B.clone().add(D);BD.setMatrixAt(nb++,stick(a1,b1,Math.max(.001,r)));if(g&&gl>.01&&vis>.5&&f<.5)GB.setMatrixAt(gb++,stick(a1,b1,r+gl*U*.09))}});
  return at};
 /* phân tử chính: ethylene → ethylic alcohol → acetic acid */
 const far=p<.02,main=['Ca','Cb','H1','H2','H3','H4'];if(!far)main.push('Ow','Hw','Hx');
 const g0=p<.4?GRP.dbl:p>.86&&p<1.4?GRP.oh:p>1.86?GRP.cooh:[];
 const prod=p>=2,P=X.map(v=>v.clone()),nm=prod?['Ca','Cb','H1','H2','Ow','Hw','Hx','Oc']:p>1.02?[...main,'Oc','Od']:main;
 const oxGan=p>1.02&&p<1.44,nuGan=!far&&p<.44,cx0=27*tr-1.5*tr-7.5*ease((p-1.3)/.5)*(1-tr),kh=nuGan?['Ow','Hw','Hx']:oxGan?['Oc','Od']:[];
 if(kh.length)draw(3,kh,P,ord,cx0,y0,U,ease((p-(nuGan?.02:1.02))/.07),[],true);
 const at=draw(2,nm.filter(n=>!kh.includes(n)),P,ord,cx0,y0,U,1,g0,true);
 if(prod&&tr<.98){const v=1-ease(tr*2.2);if(v>.01){draw(3,['Od','H3','H4'],P,ord,27*tr+8*tr-7.5*(1-tr),y0-20*tr,U,v,[],false)}}
 if(p>1.75&&p<2.2)wh.wat.push(at('Od'));if(p>.08&&p<.45)wh.wat.push(at('Ow'));
 const mid=(...n)=>n.reduce((s,k)=>s.add(at(k)),V()).multiplyScalar(1/n.length);
 if(g0===GRP.dbl)wh.dbl.push(mid('Ca','Cb'));if(g0===GRP.oh)wh.oh.push(mid('Ow','Hx'));if(g0===GRP.cooh)wh.cooh.push(mid('Cb','Oc','Ow','Hx'));
 if(p>2.02)MOLS.forEach((m,i)=>{const O=BN.map(b=>b[2+m.k]),a=draw(i,m.a,KF[m.k],O,-27+27*i,y0,U,ease((p-2.3-.15*i)/.5),i?GRP.oh:GRP.dbl,p>2.6);if(p>2.6){const c=(...n)=>n.reduce((s,k)=>s.add(a(k)),V()).multiplyScalar(1/n.length);i?wh.oh.unshift(c('Ow','Hx')):wh.dbl.unshift(c('Ca','Cb'))}});
 AT.count=na;BD.count=nb;GA.count=ga;GB.count=gb;for(const o of [AT,BD,GA,GB])o.instanceMatrix.needsUpdate=true;AT.instanceColor.needsUpdate=true;
 /* ba lọ thử quỳ tím */
 jars.visible=low>.005;if(jars.visible){jars.position.y=mix(-56,-16,low);const dip=ease((p-3.35)/.3),red=ease((p-3.68)/.3);strips.forEach((g,i)=>g.position.y=mix(26,4.2,dip));strips.forEach(g=>g.scale.setScalar(Math.max(.001,ease((p-3.3)/.12))));redM.color.copy(VIO).lerp(RED,red);if(p>3.6)for(const i of [2,1,0])wh.lit.push(V(-27+27*i,jars.position.y+6,1))}
 wh.top=[0,1,2].map(i=>V(-27+27*i,y0+10.2,0));
 const k=S.k;props.visible=k>.002;props.scale.setScalar(Math.max(.001,k));mol.visible=k<.999;mol.scale.setScalar(Math.max(.001,1-k))}
/* ---------- Lọ thuỷ tinh và giấy quỳ ---------- */
const pm=(c,r=.4,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,...o}),lat=(a,n=72)=>new T.LatheGeometry(a.map(q=>new T.Vector2(...q)),n),glass=()=>pm(0xeafcff,.06,{transparent:true,opacity:.13,clearcoat:.6,depthWrite:false,side:T.DoubleSide,envMapIntensity:1});
const jars=new T.Group(),strips=[],VIO=new T.Color(0x5527b0),RED=new T.Color(0xbe0022),redM=pm(0x5527b0,.75);mol.add(jars);
[0,1,2].forEach(i=>{const j=new T.Group();j.position.x=-27+27*i;jars.add(j);const wall=new T.Mesh(lat([[0,-9.4],[7.4,-9.4],[8.1,-8.7],[8.2,5.4],[6.9,7.4],[6.9,8.9],[7.5,9.3]]),glass());wall.renderOrder=3;j.add(wall);const rim=new T.Mesh(new T.TorusGeometry(7.3,.28,10,72),pm(0xffffff,.1,{transparent:true,opacity:.6,clearcoat:1}));rim.rotation.x=Math.PI/2;rim.position.y=9.2;rim.renderOrder=4;j.add(rim);
 if(i){const w=new T.Mesh(lat([[0,-9],[7.3,-9],[7.8,-8.4],[7.8,-1.2],[0,-1.2]]),pm(i===1?0x6cc4ee:0xf2b843,.2,{transparent:true,opacity:.32,envMapIntensity:.3,depthWrite:false}));w.renderOrder=2;j.add(w)}
 const g=new T.Group(),v=new T.Mesh(new T.BoxGeometry(3.6,8,.3),pm(0x5527b0,.75)),lo=new T.Mesh(new T.BoxGeometry(3.6,9,.3),i===2?redM:pm(0x5527b0,.75));v.position.y=4;lo.position.y=-4.5;v.castShadow=lo.castShadow=true;g.add(v,lo);g.rotation.z=-.1;j.add(g);strips.push(g)});
/* ---------- Nải chuối và lọ giấm cho phần mở đầu ---------- */
const pa=(g,m,p,r,to=props)=>{const x=new T.Mesh(g,m);if(p)x.position.set(...p);if(r)x.rotation.set(...r);x.castShadow=x.receiveShadow=true;to.add(x);return x};
{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#a8683a';g.fillRect(0,0,512,256);for(let i=0;i<420;i++){g.strokeStyle='rgba('+(rnd()<.5?'70,34,14,':'222,160,98,')+(.05+rnd()*.16)+')';g.lineWidth=.6+rnd()*2.2;const y=rnd()*256;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(170,y+rnd()*14-7,340,y+rnd()*14-7,512,y);g.stroke()}for(const y of [84,170]){g.fillStyle='#4a2511';g.fillRect(0,y,512,3)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=pm(0xffffff,.55,{map:t});pa(new T.BoxGeometry(92,2.4,34),m,[0,-13.2,0])}
const finger=(L,bend)=>{const nu=44,nv=30,P=[],Cc=[],I=[],yl=new T.Color(0xffb800),gr=new T.Color(0x93a62c),br=new T.Color(0x4a3218),am=new T.Color(0xd98a00);for(let i=0;i<=nu;i++){const t=i/nu,a=bend*t,R0=L/bend,cx=R0*Math.sin(a),cy=-R0*(1-Math.cos(a)),r=t<.16?mix(.62,1.15,ease(t/.16)):t<.34?mix(1.15,1.95,ease((t-.16)/.18)):t<.78?1.95:t<.95?mix(1.95,.62,ease((t-.78)/.17)):mix(.62,.42,(t-.95)/.05);for(let j=0;j<=nv;j++){const b=j/nv*2*Math.PI,q=r*(1+.055*Math.cos(5*b)),n=Math.cos(b)*q,z=Math.sin(b)*q;P.push(cx+Math.sin(a)*n,cy+Math.cos(a)*n,z);const c=yl.clone().lerp(am,.28+.28*Math.cos(5*b)).lerp(gr,1-sm(.05,.3,t)).lerp(br,sm(.945,.96,t));if(rnd()<.02&&t>.3)c.lerp(br,.4);Cc.push(c.r,c.g,c.b)}}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,a+1,b,b,a+1,b+1)}const o=P.length/3,a=bend,R0=L/bend;P.push(R0*Math.sin(a)+Math.cos(a)*.12,-R0*(1-Math.cos(a))-Math.sin(a)*.12,0);Cc.push(br.r,br.g,br.b);for(let j=0;j<nv;j++)I.push(o,nu*(nv+1)+j,nu*(nv+1)+j+1);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(Cc),3));g.setIndex(I);g.computeVertexNormals();
 /* khép đường nối của pháp tuyến */const N=g.attributes.normal;for(let i=0;i<=nu;i++){const a=i*(nv+1),b=a+nv,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z);for(const k of [a,b])N.setXYZ(k,x/l,y/l,z/l)}return g};
{const h=new T.Group();h.position.set(-19,4.6,-1);h.rotation.set(0,-.25,0);props.add(h);const m=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.55,envMapIntensity:.6,side:T.DoubleSide});
 for(const [row,n,y,L,b,dr] of [[0,6,0,18.5,1.25,.12],[1,5,2.1,16.5,1.15,.42]])for(let i=0;i<n;i++){const a=((i+.5)/n-.5)*2.5,x=pa(finger(L*(1-.05*Math.abs(a)),b),m,null,null,h);x.rotation.set(0,-Math.PI/2+a,dr,'YXZ');x.position.set(-Math.sin(a)*1.4,y,Math.cos(a)*1.4);x.scale.setScalar(1.06)}
 const st=lat([[0,-2],[2.5,-1.8],[2.7,.4],[2.3,2.6],[1.5,4.4],[1.35,6.4],[0,6.5]],28);pa(st,pm(0x7f8a35,.7),[0,.6,0],null,h)}
{const h=new T.Group();h.position.set(20,-12,0);props.add(h);const wall=pa(lat([[0,.2],[8.6,.2],[9.6,1.4],[9.8,14.5],[7.3,18],[7.3,20.6]],96),glass(),null,null,h);wall.castShadow=false;wall.renderOrder=3;const w=pa(lat([[0,.8],[8.4,.8],[9.2,1.8],[9.35,13.2],[0,13.2]],96),pm(0xe07f10,.2,{transparent:true,opacity:.58,envMapIntensity:.3,depthWrite:false}),null,null,h);w.renderOrder=2;w.castShadow=false;
 for(let i=0;i<13;i++){const a=i*2.4,r=2+5.2*((i*7%13)/13),x=pa(new T.CylinderGeometry(1.75,1.75,.75,26),pm(0xfbe9b4,.6),[r*Math.cos(a),2.2+((i*5)%13)*.8,r*Math.sin(a)],[rnd()*2.2,0,rnd()*2.2],h);pa(new T.CylinderGeometry(.55,.55,.79,14),pm(0xc99b4e,.7),null,null,x)}
 const cl0=[];for(let i=0;i<=20;i++){const t=i/20;cl0.push([t<.62?7.9*t/.62:7.9+1.5*(t-.62)/.38,t<.62?1.1*(1-(t/.62)**4)+20.9:20.9-3.4*(t-.62)/.38])}const g=lat(cl0,120),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z),k=cl((r-7.4)/2);if(k>0){const q=1+.075*k*Math.sin(Math.atan2(z,x)*17);p.setXYZ(i,x*q,y,z*q)}}g.computeVertexNormals();pa(g,pm(0xe2d3ab,.95,{side:T.DoubleSide,envMapIntensity:.6}),null,null,h);pa(new T.TorusGeometry(8.25,.34,10,90),pm(0xc4483a,.6),[0,19.6,0],[Math.PI/2,0,0],h)}
/* ---------- Góc nhìn ---------- */
const HOME={az:0,el:.16,z:0,x:0,y:.6},C={...HOME,g:0,v:0},G={...HOME,g:0,v:0};let intro=null,tween=null,dirty=true,last=0,slow=0,frames=0,ratio=Math.min(devicePixelRatio||1,2);
const tg=Math.tan(15*PI/180);let vh=600;function place(){const hH=intro||!S.begun?27.5:mix(mix(27.5,19,ease((S.p-2.2)/.7)),30.5,ease((S.p-3)/.45)),pad=intro||!S.begun?0:Math.min(.2,46/vh),d=Math.max(hH/tg/(1-pad),42/tg/cam.aspect)*Math.exp(C.z),ty=C.y+d*tg*pad*(d>(hH+1)/tg/(1-pad)*Math.exp(C.z)*1.05?0:1);cam.position.set(C.x+d*Math.sin(C.az)*Math.cos(C.el),ty+d*Math.sin(C.el),d*Math.cos(C.az)*Math.cos(C.el));cam.near=d*.1;cam.far=d+260;cam.updateProjectionMatrix();cam.lookAt(C.x,ty,0);cam.updateMatrixWorld()}
function size(){const b=$('stage').getBoundingClientRect();if(!b.width||!b.height)return;const ch=chua(),low=($('low').hidden||$('dock').hidden?0:$('dock').offsetHeight)+ch.day;R.setPixelRatio(ratio);R.setSize(b.width,b.height,false);vh=b.height-low-ch.dinh;cam.aspect=b.width/vh;cam.setViewOffset(b.width,vh,0,-ch.dinh,b.width,b.height);dirty=true;if(last){shape();place();R.render(sc,cam)}}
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
const PARTS={c:['carbon','nguyên tử carbon','/ˈkɑː.bən/'],h:['hydrogen','nguyên tử hydrogen','/ˈhaɪ.drə.dʒən/'],o:['oxygen','nguyên tử oxygen','/ˈɒk.sɪ.dʒən/'],dbl:['double bond','liên kết đôi C=C','/ˌdʌb.əl ˈbɒnd/'],oh:['hydroxyl group','nhóm –OH','/haɪˈdrɒk.sɪl ɡruːp/'],cooh:['carboxyl group','nhóm –COOH','/kɑːˈbɒk.sɪl ɡruːp/'],wat:['water','phân tử nước H₂O','/ˈwɔː.tə/'],lit:['litmus paper','giấy quỳ tím','/ˈlɪt.məs ˌpeɪ.pə/']};
const avail=()=>['dbl','oh','cooh','lit','wat','c','h','o'].filter(k=>wh[k]&&wh[k].length);
let sel=null;const v2=V(),scr=v=>{const b=$('stage').getBoundingClientRect();v2.copy(v).project(cam);return[(v2.x+1)/2*b.width,(1-v2.y)/2*b.height]};
function name(k){if(!k){sel=null;$('lab').hidden=true;dirty=true;return}sel=k;const p=PARTS[k];$('lE').textContent=p[0];$('lV').textContent=p[1];$('lI').textContent=p[2];$('lab').hidden=false;say(['w_'+k]);dirty=true}
$('names').onclick=()=>{stopPlay();const a=avail();name(a[(a.indexOf(sel)+1)%a.length])};
let hit=null;function tap(e){const b=$('stage').getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let best=null,bd=60;for(const k of avail())for(const a of wh[k]){const s=scr(a),d=Math.hypot(s[0]-x,s[1]-y)-(['dbl','oh','lit'].includes(k)?6:k==='cooh'?-4:0);if(d<bd){bd=d;best=k;hit=wh[k].indexOf(a)}}name(best);if(best)sel=best}
const TAG=[['Ethylene','CH₂<b>=</b>CH₂'],['Ethylic alcohol','CH₃–CH₂–<b>OH</b>'],['Acetic acid','CH₃–<b>COOH</b>']];
function label(){const b=$('stage').getBoundingClientRect(),p=S.p,one=p<.78?0:p<1.78?1:2,trio=p>2.55,mv=(p>.05&&p<.78)||(p>1.05&&p<1.78)||(p>2.02&&!trio);
 [0,1,2].forEach(i=>{const t=$('t'+i),on=S.begun&&!intro&&(trio?$('big').hidden:!mv&&i===one);t.style.visibility=on?'visible':'hidden';if(!on)return;const w=t.offsetWidth,h=t.offsetHeight;if(trio){const q=scr(wh.top[i]),cw=b.width/3;t.style.transform='translate('+cl(q[0]-w/2,Math.max(4,i*cw-6),Math.min(b.width-w-4,(i+1)*cw-w+6))+'px,'+Math.max(nho()?84:60,q[1]-h)+'px)'}else t.style.transform='translate(12px,86px)'});
 if(!sel)return;if(!avail().includes(sel)){name(null);return}const l=$('lab'),A=wh[sel],a=A[Math.min(hit||0,A.length-1)],[X,Y]=scr(a),w=l.offsetWidth,h=l.offsetHeight,x=cl(X-w/2,8,b.width-w-8),y=Math.max(nho()?130:62,Y-h-22);l.style.transform='translate('+x+'px,'+y+'px)';l.style.setProperty('--tip',cl(X-x,20,w-20)+'px')}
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
const glow=()=>!S.begun||intro?0:S.step===0?0:S.step===1&&!S.sum&&S.pos<4&&S.ans[0]!==S.q[0]?0:1;
function loop(ms){requestAnimationFrame(loop);const raw=(ms-last)/1000||0,dt=Math.min(.05,raw);last=ms;let mov=false;G.g=glow();
 for(const k in C){const d=G[k]-C[k];if(Math.abs(d)>.0005){C[k]+=d*(1-Math.exp(-dt*(intro?2.6:k==='g'?4:8)));mov=true}else C[k]=G[k]}
 if(tween){const k=tween.q[0];if(!tween.a){tween.a={p:S.p,k:S.k};tween.t=0}tween.t+=Math.min(.12,raw)/k.d;const u=cl(tween.t),z=k.lin?u:u*u*u*(u*(6*u-15)+10);for(const a of ['p','k'])if(k[a]!==undefined)S[a]=mix(tween.a[a],k[a],z);mov=true;if(u>=1){tween.q.shift();tween.a=null;if(!tween.q.length){const f=tween.f;tween=null;f&&f()}}}
 if(!S.begun&&!calm){G.az=.3*Math.sin(ms/2600);mov=true}
 if(!mov&&!dirty)return;dirty=false;
 if(mov&&raw<.5){slow+=raw;if(++frames===40){if(slow/40>.034){if(ratio>1){ratio=Math.max(1,ratio-.5);size()}else if(sun.castShadow)sun.castShadow=false}slow=frames=0}}
 shape();place();R.render(sc,cam);label();if(!$('low').hidden&&(document.activeElement!==$('pk')||tween))$('pk').value=S.p}
const tt=thanh($('pk'));$('pk').oninput=e=>{stopPlay();hush();tween=null;S.p=+e.target.value;dirty=true};$('pk').onchange=()=>{if(S.step===1&&!S.sum)to([{p:S.pos,d:1.2}]);else if(S.step===3){const r=Math.round(S.p);if(Math.abs(S.p-r)<(tt.tay?.13:.02)){to([{p:r,d:.4}]);say(['g'+r])}}};
/* phản hồi đúng, sai: màu, dấu, chữ, âm báo và tiếng Anh ngắn */
let ac=null;function ding(ok){if(!S.sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();(ok===2?[720]:ok?[523,659,784,1047]:[247,185]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*(ok?.09:.2);o.type=ok?'sine':'triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.32)})}catch(e){}}
const PR=[['Excellent!','Tuyệt vời!'],['Well done!','Giỏi lắm!'],['Great job!','Làm tốt lắm!']],EN2=[['Good try!'],['Almost!']];let nY=0,nN=0;
function fb(ok,t,ks=[]){const n=ok?nY++%3:nN++%2,w=(ok?PR:EN2)[n];const f=$('fb');f.className='fb '+(ok?'ok':'no');f.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="'+(ok?'#0b8a63':'#d5460f')+'"/><path stroke="#fff" d="'+(ok?'M7 12.5l3.4 3.4L17 9':'M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4')+'"/></svg><b><span lang="en">'+w[0]+'</span> '+(ok?w[1]:'Chưa đúng')+'</b><span>'+t+'</span>';ding(ok);hush();const s0=S.pos;tm=setTimeout(()=>{if(S.pos===s0)say([(ok?'e_y':'e_n')+n,ok?'v_y'+n:'v_n',...ks])},ok?520:480)}


/* ---------- Màn hình học ---------- */
const ico=k=>'<svg viewBox="0 0 64 48" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.5" aria-hidden="true">'+['<path stroke="var(--dim)" d="M18 24H46"/><circle cx="12" cy="24" r="7" stroke="var(--key)"/><circle cx="32" cy="24" r="7" fill="var(--paper,#fff)" stroke="var(--key)"/><circle cx="52" cy="24" r="7" stroke="var(--key)"/>','<path stroke="var(--dim)" d="M4 24H26"/><path stroke="var(--key)" d="M32 24L44 12M32 24L44 36"/><circle cx="29" cy="24" r="6" stroke="var(--dim)"/><circle cx="49" cy="9" r="6" stroke="var(--key)"/><circle cx="49" cy="39" r="6" stroke="var(--key)"/>','<path stroke="var(--key)" d="M32 5C40 17 45 23 45 30A13 13 0 0 1 19 30C19 23 24 17 32 5Z"/>'][k]+'</svg>';
const head=(k,v,n='')=>'<div class="head"><h2 class="k" lang="en">'+k+'</h2><p class="v">'+v+'</p>'+(n?'<p class="n">'+n+'</p>':'')+'</div>';
const SEN=['These three substances','each have two carbon atoms.','Their molecular structures','are different,','so they behave differently.'],MIX=[3,0,4,2,1];
const LV=[['Ethylene','Khí toả ra từ quả chín'],['Add water','Phản ứng cộng nước vào ethylene'],['Add oxygen','Lên men giấm: ethylic alcohol và oxygen'],['Three molecules','Đặt ba phân tử cạnh nhau'],['Litmus test','Thử bằng giấy quỳ tím ẩm']];
const QS=[[['Giữa hai carbon có mấy liên kết?',['Một','Hai'],1]],[['Nhóm nào vừa xuất hiện?',['–OH','–COOH'],0],['Liên kết đôi còn không?',['Vẫn còn','Hết rồi'],1]],[['Cuối phân tử giờ là nhóm nào?',['–OH','–COOH'],1]],[['Cả ba giống nhau ở điểm nào?',['Đều có 2 carbon','Đều có –OH'],0]],[['Chất nào làm quỳ tím hoá đỏ?',['Ethylic alcohol','Acetic acid'],1]]];
const HINT=[['Em đếm số thanh nối giữa hai quả cầu đen.'],['Em đếm số quả cầu đỏ vừa thêm vào.','Em đếm lại số thanh nối giữa hai carbon.'],['Em đếm số quả cầu đỏ ở cuối phân tử.'],['Ethylene không có quả cầu đỏ nào.'],['Em nhìn lọ nào có giấy màu đỏ.']];
const YES=[['Liên kết đôi C=C.'],['–OH là nhóm đặc trưng của ethylic alcohol.','Liên kết kém bền trong liên kết đôi bị phá vỡ.'],['Nhóm –COOH. Một phân tử nước tách ra.'],['Khác nhau ở phần tô vàng.'],['Nhóm –COOH làm acetic acid có tính acid.']];
function chrome(){$('app').classList.toggle('wide',!S.begun||!!intro);$('low').hidden=!S.begun||!!intro;$('app').dataset.b=S.step;$('dock').hidden=S.step===0||nho()&&S.step<3;$('bk').hidden=$('top').hidden=!S.begun||!!intro;document.querySelectorAll('#steps button').forEach(b=>+b.dataset.s===S.step?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));size()}
const DUR=[1.2,5,5,2.6,4.2];
let playing=false,pt=0;const PT={1:['CH₂=CH₂ + H₂O','t°, H⁺','C₂H₅OH'],2:['C₂H₅OH + O₂','men giấm','CH₃COOH + H₂O']};
function big(k){const b=$('big');if(k===null){b.hidden=true;return}b.innerHTML='<div><p class="k" lang="en">'+LV[k][0]+'</p><p class="v">'+(PT[k]?PT[k][0]+' <span class="mt"><i>'+PT[k][1]+'</i>⟶</span> '+PT[k][2]:LV[k][1])+'</p></div>';b.hidden=false;clearTimeout(bt);if(!PT[k])bt=setTimeout(()=>{b.hidden=true;dirty=true},2400)}
let bt=0;
function stopPlay(){sang(null);if(!playing){big(null);return}hush();playing=false;clearTimeout(pt);tween=null;big(null);const b=$('pl');if(b){b.textContent='Xem từ đầu';b.className='go'}}
function startPlay(){name(null);playing=true;$('pl').textContent='Dừng lại';$('pl').className='';ding(2);const lv=k=>{if(!playing)return;big(k);let n=0;const nx=()=>{if(++n<2||!playing)return;if(k===4)say(['gx'],stopPlay);else lv(k+1)};to([{p:k,d:k?DUR[k]:.3,lin:1}],nx);say(['g'+k],nx)};tween=null;S.p=0;nhay($('cv'),calm);lv(0)}
/* Mỗi nút làm đúng một việc: đứng thẳng vào chất đầu của phản ứng đó (không tua ngược, không chạy ké phản ứng khác), rồi chạy phản ứng */
let nut=null;const sang=id=>{nut=id;for(const k of ['jw','jo','jt']){const b=$(k);b&&b.setAttribute('aria-pressed',k===id)}};
function jump(n,id){stopPlay();name(null);tween=null;ding(2);S.p=n-1;nhay($('cv'),calm);big(n);say(['g'+n]);sang(id);to([{p:n-1,d:calm?.01:.9},{p:n,d:DUR[n],lin:1}],()=>{sang(null);big(null)})}
const fill=v=>{G.v=v;dirty=true;const b=$('jf');if(b){b.setAttribute('aria-pressed',!!v);b.textContent=v?'Mô hình rỗng':'Mô hình đặc'}};
function go(n){stopPlay();big(null);nut=null;S.step=n;name(null);tween=null;hush();G.v=0;chrome();const s=$('scr');S.k=0;
 if(n===0){to([{p:0,d:1.4}]);s.innerHTML=head('What makes vinegar sour?','Giấm có acetic acid. Cồn có ethylic alcohol. Cả hai đều có 2 carbon. Vì sao chỉ giấm chua?')+'<div class="opts">'+['Nhiều carbon hơn','Nhóm nguyên tử khác','Nhiều nước hơn'].map((t,i)=>'<button class="o" data-p="'+i+'" aria-pressed="'+(S.pred===i)+'">'+ico(i)+t+'</button>').join('')+'</div><button class="go" id="nx"'+(S.pred<0?' disabled':'')+'>Xem thử</button>';say(['pred','e_pred']);$('nx').onclick=()=>{S.pos=0;S.sum=false;go(1)}}
 if(n===1)S.sum?summary():obs();
 if(n===2){sen();if(S.order.length<5)say(['exp'])}
 if(n===3){s.innerHTML=head('Try it yourself','Tự khám phá',NHV.chu())+'<div class="opts duo"><button id="jw">Thêm nước</button><button id="jo">Thêm oxygen</button><button id="jt">Thử quỳ tím</button><button id="jf" aria-pressed="false">Mô hình đặc</button></div><button class="go" id="pl">Xem từ đầu</button>';say(NHV.doc());$('jw').onclick=()=>jump(1,'jw');$('jo').onclick=()=>jump(2,'jo');$('jt').onclick=()=>jump(4,'jt');$('jf').onclick=()=>{ding(2);fill(G.v?0:1);if(!playing&&!nut)say([G.v?'dac':'rong'])};$('pl').onclick=()=>playing?stopPlay():startPlay();const P=Math.round(S.p);if(Math.abs(S.p-P)>.01)to([{p:P,d:.9}])}}
function obs(){const k=S.pos,q=QS[k];S.ans=[-1,-1];S.q=q.map(x=>x[2]);
 $('scr').innerHTML='<div class="dots" role="img" aria-label="Phần '+(k+1)+' trên 5">'+[0,1,2,3,4].map(i=>'<i class="'+(i<k?'done':i===k?'on':'')+'"></i>').join('')+'</div>'+head(...LV[k])+q.map((x,c)=>'<div class="q" id="q'+c+'"'+(c?' style="visibility:hidden"':'')+'><p class="v">'+x[0]+'</p><div class="two">'+x[1].map((t,v)=>'<button data-c="'+c+'" data-v="'+v+'" disabled>'+t+'</button>').join('')+'</div></div>').join('')+'<div class="fb" id="fb" role="status"></div><button class="go" id="nx" style="visibility:hidden">Tiếp</button>';$('nx').onclick=()=>{if(S.pos<4){S.pos++;obs()}else summary()};
 say(['o'+k]);if(S.p>k+.01||S.p<k-1.01){tween=null;S.p=Math.max(0,k-1);nhay($('cv'),calm)}to([{p:k,d:DUR[k],lin:1}],()=>{if(S.step===1&&!S.sum)document.querySelectorAll('[data-c]').forEach(b=>b.disabled=false)})}
function summary(){S.sum=true;const row=(f,e,v)=>'<div><b class="fm">'+f+'</b><p><b class="k" lang="en">'+e+'</b><span class="v">'+v+'</span></p></div>';$('scr').innerHTML='<div class="big">'+row('C=C','Ethylene','Liên kết đôi, dễ cộng nước')+row('–OH','Ethylic alcohol','Quỳ tím không đổi màu')+row('–COOH','Acetic acid','Quỳ tím hoá đỏ, vị chua')+'</div><p class="n">'+['Dự đoán của em khác với quan sát: cả hai chất đều có 2 carbon.','Em đã dự đoán đúng.','Nước không làm giấm chua. Nhóm –COOH mới làm acetic acid có tính acid.'][Math.max(0,S.pred)]+'</p><button class="go" id="nx">Giải thích vì sao</button>';$('nx').onclick=()=>{S.order=[];go(2)};to([{p:3,d:1.8}]);say(['sum'])}
function sen(){const done=S.order.length===5;
 if(done){$('scr').innerHTML='<div class="row"><img src="../../img/hinh/chuc-mung.webp" alt="" width="92" height="92"></div>'+head(SEN.join(' '),'Ba chất đều có hai nguyên tử carbon. Cấu tạo phân tử khác nhau nên tính chất khác nhau.')+'<div class="row"><button id="re">Nghe lại</button><button class="go" id="nx">Tự khám phá</button></div>';$('scr').querySelector('.k').style.fontSize='25px';$('re').onclick=()=>say(['e_fin']);$('nx').onclick=()=>go(3);say(['e_fin','fin']);return}
 $('scr').innerHTML=head('Why?','Ghép thành câu giải thích')+'<div class="slot" aria-label="Câu của em">'+S.order.map(i=>'<button data-i="'+i+'" lang="en">'+SEN[i]+'</button>').join('')+'</div><div class="bank">'+MIX.filter(i=>!S.order.includes(i)).map(i=>'<button data-i="'+i+'" lang="en">'+SEN[i]+'</button>').join('')+'</div><p class="n" id="tip" role="status">'+(S.order.length?'':'Chạm các cụm từ theo đúng thứ tự.')+'</p>'}
$('scr').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.p){S.pred=+d.p;document.querySelectorAll('.o').forEach(x=>x.setAttribute('aria-pressed',x===b));$('nx').disabled=false;$('nx').className='go';void $('nx').offsetWidth;$('nx').className='go hot';$('nx').textContent='Xem em đoán đúng không';ding(2);say(['chon'])}
 if(d.c){const c=+d.c,L=S.q.length-1;if(S.ans[c]===S.q[c])return;if(+d.v!==S.q[c]){b.className='';void b.offsetWidth;b.className='bad';fb(false,HINT[S.pos][c],['h'+S.pos+c]);return}b.className='good';S.ans[c]=+d.v;fb(true,YES[S.pos][c],['y'+S.pos+c,c<L?'q'+S.pos+(c+1):'tiep']);b.parentNode.querySelectorAll('button').forEach(x=>{if(x!==b){x.className='';x.disabled=true}});
  if(c<L){$('q1').style.visibility='visible';$('q1').querySelector('button').focus({preventScroll:true})}else{$('nx').style.visibility='visible';$('nx').focus({preventScroll:true})}}
 if(d.i){const i=+d.i;if(b.parentNode.className==='slot'){S.order=S.order.filter(x=>x<i);sen()}else if(i===S.order.length){ding(2);S.order.push(i);sen();const f=$('scr').querySelector('.bank button');f&&f.focus({preventScroll:true})}else{ding(0);say(['s_no']);b.animate&&!calm&&b.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],260);$('tip').textContent=['Bắt đầu: nói về mấy chất?','Chúng giống nhau ở đâu?','Cái gì của chúng khác nhau?','Giống hay khác?','Kết quả là gì?'][S.order.length]}}};
$('steps').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.s;if(n===1){S.pos=0;S.sum=false}if(n===2)S.order=[];go(n)};

/* ---------- Mở đầu ---------- */
const SHOT=[['w_ban','i1','Ripe bananas','Nải chuối chín toả ra khí ethylene',{x:-19,y:0,z:-.5,az:-.25,el:.3},1],['w_vin','i2','Vinegar','Chuối lên men thành giấm chuối',{x:20,y:-1,z:-.55,az:.25,el:.16},1],['w_two','i3','Two carbon atoms','Ba chất, mỗi chất hai carbon',{},0]];
function runIntro(){stopPlay();hush();name(null);S.p=3;S.k=1;intro={n:-1};$('cap').hidden=false;chrome();shot(0,true)}
function shot(n,cut){if(!intro)return;if(n>2){done();return}const s=SHOT[n];intro.n=n;Object.assign(G,HOME,s[4]);if(cut)Object.assign(C,G);if(n===2)to([{k:0,d:1.8}]);$('cE').textContent=s[2];$('cV').textContent=s[3];let ok=0;const nx=()=>{if(++ok===2)shot(n+1)};say([s[0],s[1]],nx);setTimeout(nx,3000)}
function done(){hush();intro=null;tween=null;S.k=0;$('cap').hidden=true;Object.assign(G,HOME);go(S.step)}
$('skip').onclick=done;$('begin').onclick=()=>{S.begun=true;$('start').hidden=true;Object.assign(G,HOME);if(calm)go(0);else runIntro()};
const sicon=()=>{$('snd').setAttribute('aria-pressed',S.sound);$('snd').innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>'+(S.sound?'<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')+'</svg>'};
$('snd').onclick=()=>{S.sound=!S.sound;sicon();if(!S.sound&&dangDoc){au.pause();clearTimeout(tm);tm=setTimeout(next,1500)}};$('cc').onclick=()=>{S.cc=!S.cc;$('cc').setAttribute('aria-pressed',S.cc);if(!S.cc)$('sub').hidden=true};
$('inf').onclick=()=>{hush();$('dlg').showModal()};$('close').onclick=()=>$('dlg').close();$('again').onclick=()=>{$('dlg').close();runIntro()};

function start(d){if(d&&d.begun){Object.assign(S,d,{k:0});$('start').hidden=true}else S.k=1;sicon();$('cc').setAttribute('aria-pressed',S.cc);if(S.begun)go(S.step);else chrome();requestAnimationFrame(loop)}
const gan=r=>Math.abs(S.p-r)<.1&&!tween&&!playing;const NHV=nhiemVu([[()=>sel==='dbl','Tìm liên kết đôi trong ethylene.'],[()=>gan(2),'Kéo tới lúc có acetic acid.'],[()=>gan(4),'Kéo tới lúc giấy quỳ tím đổi màu.']],{mo:()=>S.step===3&&S.begun&&!intro&&!playing,ban:()=>dangDoc,say,ding});
start({});veBai($('bk'),{24:111,26:118,27:123});
window.__d={NHV,sel:()=>sel,nhe,cam,get tween(){return !!tween},get playing(){return playing},S,G,C,wh:()=>wh,frame:p=>{stopPlay();tween=null;S.p=p;dirty=true}};

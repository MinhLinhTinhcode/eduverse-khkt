/* Giữ nguyên hình, màu, lời văn, giọng đọc và trình tự của tệp mẫu do giáo viên gửi; phần sửa thêm ghi ở PHIEN_BAN.md (2.18). */
import { taiAm, veBai, nho, chua, nhiemVu } from '../../chung/mau.js';
import { ROWS, COLS, W, dong, xuyen } from './vatly.js';
const THREE=window.THREE,{VOICE,WORDS}=taiAm();
const $=i=>document.getElementById(i),T=THREE,PI=Math.PI,TAU=2*PI,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* th: góc giữa pháp tuyến khung và đường sức. th = 0: mặt khung vuông góc với đường sức */
const S={begun:false,step:0,pred:-1,pos:0,ans:[-1,-1],sum:false,order:[],th:-PI/4,f:.5,play:false,sound:true,cc:true};
const NL=ROWS.length*COLS.length,HL=1.3;
/* Từ thông tỉ lệ cos(th); suất điện động e = -dΦ/dt tỉ lệ f·sin(th) */
const cur=(th=S.th,f=S.f)=>dong(th,f),crosses=y=>xuyen(y,S.th);
const PARTS=[['coil','coil','khung dây','/kɔɪl/'],['magnet','magnet','nam châm','/ˈmæɡ.nət/'],['lines','magnetic field lines','đường sức từ','/mæɡˌnet.ɪk ˈfiːld laɪnz/'],['rings','slip rings','vành khuyên','/ˈslɪp rɪŋz/'],['brushes','brushes','chổi quét','/ˈbrʌʃ.ɪz/'],['shaft','shaft','trục quay','/ʃɑːft/'],['lamp','lamp','bóng đèn','/læmp/'],['turbine','turbine','tua-bin','/ˈtɜː.baɪn/'],['boiler','boiler','nồi hơi','/ˈbɔɪ.lə/']];

/* ---------- Giọng đọc ---------- */
const au=new Audio();let queue=[],after=null,tm=0;
let dangDoc=false;function next(){clearTimeout(tm);const k=queue.shift();dangDoc=!!k;if(!k){$('sub').hidden=true;const f=after;after=null;f&&f();return}
 $('subt').textContent=WORDS[k];$('sub').hidden=!S.cc||!!intro||/^(w_|e_|v_|fin|kp|nv\d)/.test(k);
 const wait=()=>{tm=setTimeout(next,1200+WORDS[k].length*45)};if(!S.sound){wait();return}if(!VOICE[k]){wait();return}
 au.src=VOICE[k];au.play().catch(e=>{if(e.name!=='AbortError')wait()})}
au.onended=()=>{tm=setTimeout(next,180)};
function hush(){dangDoc=false;clearTimeout(tm);au.pause();queue=[];after=null;$('sub').hidden=true}
function say(l,f){hush();queue=[...l];after=f||null;next()}

/* ---------- Vật liệu, ánh sáng ---------- */
let R;try{R=new T.WebGLRenderer({canvas:$('cv'),alpha:true,antialias:true,powerPreference:'high-performance'})}catch(e){$('start').querySelector('p').textContent='Trình duyệt này chưa bật đồ hoạ 3D. Em mở bằng Chrome, Edge hoặc Safari bản mới nhé.';$('begin').hidden=true;throw e}
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,80);
{const p=new T.PMREMGenerator(R);sc.environment=p.fromScene(new T.RoomEnvironment(),.04).texture;sc.environmentIntensity=.55;p.dispose()}
sc.add(new T.HemisphereLight(0xbfe6ee,0x7a5a48,.7));
const sun=new T.DirectionalLight(0xffd9b0,2.6);sun.position.set(-4.5,7.5,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:22});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=5;sc.add(sun);
const mat=(c,r=.45,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}),gloss=c=>new T.MeshPhysicalMaterial({color:c,roughness:.32,clearcoat:.7,clearcoatRoughness:.18});
const M={N:gloss(0xd22b26),S:gloss(0x1f5fd0),coil:mat(0xe08a4c,.24,.85),rings:mat(0xf0c566,.2,.9),brushes:mat(0x2f383c,.6,.2),shaft:mat(0xd3dde0,.22,.9),wood:mat(0x9a5b33,.55),handle:gloss(0xf2641f),steel:mat(0x9fb0b6,.3,.85),iron:mat(0x55656b,.42,.7),blade:mat(0xc9d6da,.25,.9,{side:T.DoubleSide}),boiler:mat(0xb8663c,.3,.8),base:mat(0xa9c3c4,.75),rim:mat(0x2a6673,.5,.1),coal:mat(0x14181a,.5,.1,{flatShading:true}),ember:mat(0x3a1408,.7,0,{flatShading:true,emissive:0xff4a10,emissiveIntensity:1.6}),wireA:mat(0xd8372f,.4),wireB:mat(0x26343a,.4)};
const glass=new T.MeshPhysicalMaterial({color:0xfff6e4,transparent:true,opacity:.26,roughness:.05,clearcoat:1,emissive:0xffa53a,emissiveIntensity:0,depthWrite:false});
const PM={magnet:[M.N,M.S],coil:[M.coil],rings:[M.rings],brushes:[M.brushes],shaft:[M.shaft],lamp:[],turbine:[M.blade],boiler:[M.boiler]};
const picks=[],anchor={coil:[0,1.25,0],magnet:[-2,1.3,0],lines:[0,.6,.85],rings:[0,.3,2.1],brushes:[.45,.1,2.1],shaft:[0,.06,1.55],lamp:[2.3,-.35,2.6],turbine:[0,1.05,-2.75],boiler:[-2.9,1.4,-3.4]};
const add=(g,geo,m,p,part,sh=1)=>{const x=new T.Mesh(geo,m);if(p)x.position.set(...p);if(sh){x.castShadow=true;x.receiveShadow=true}g.add(x);if(part){x.userData.part=part;picks.push(x)}return x};
const V3=a=>new T.Vector3(...a),up=new T.Vector3(0,1,0);
const rod=(g,a,b,r,m,part)=>{const A=V3(a),B=V3(b),d=B.clone().sub(A),x=add(g,new T.CylinderGeometry(r,r,d.length(),28),m,null,part);x.position.copy(A).add(B).multiplyScalar(.5);x.quaternion.setFromUnitVectors(up,d.normalize());return x};
/* đường gấp khúc bo góc -> ống tròn liền */
const bend=(p,r)=>{const P=p.map(V3),o=[P[0]];for(let i=1;i<P.length-1;i++){const a=P[i-1].clone().sub(P[i]),b=P[i+1].clone().sub(P[i]),k=Math.min(r,a.length()*.48,b.length()*.48);const q=new T.QuadraticBezierCurve3(P[i].clone().addScaledVector(a.normalize(),k),P[i],P[i].clone().addScaledVector(b.normalize(),k));o.push(...q.getPoints(7))}o.push(P[P.length-1]);return new T.CatmullRomCurve3(o,false,'centripetal')};
const pipe=(g,c,r,m,part,n=200)=>add(g,new T.TubeGeometry(c,n,r,14),m,null,part);

/* ---------- Dựng mô hình ---------- */
const base=add(sc,new T.CylinderGeometry(5.3,5.3,.22,96),M.base,[0,-2.03,-.7]);base.castShadow=false;add(sc,new T.CylinderGeometry(5.42,5.2,.3,96),M.rim,[0,-2.14,-.7]).castShadow=false;
for(const [m,x] of [[M.N,-2],[M.S,2]]){add(sc,new T.RoundedBoxGeometry(.95,2.5,2.6,6,.16),m,[x,0,0],'magnet');add(sc,new T.RoundedBoxGeometry(.8,.5,1.7,4,.08),M.iron,[x,-1.42,0])}
add(sc,new T.RoundedBoxGeometry(4.8,.26,1.7,4,.08),M.iron,[0,-1.78,0]);
const letters=()=>{for(const [t,x] of [['N',-2],['S',2]]){const c=document.createElement('canvas');c.width=c.height=256;const k=c.getContext('2d');k.fillStyle='#fff';k.font='900 200px Nunito,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(t,128,140);const x2=new T.CanvasTexture(c);x2.colorSpace=T.SRGBColorSpace;x2.anisotropy=4;const m=new T.MeshBasicMaterial({map:x2,transparent:true,toneMapped:false});add(sc,new T.PlaneGeometry(.74,.74),m,[x,.5,1.306],null,0)}};
const rot=new T.Group();sc.add(rot);
rod(rot,[0,0,-3.2],[0,0,3.05],.06,M.shaft,'shaft');
const LOOP=bend([[0,-.13,2.3],[0,-.13,HL],[0,-W,HL],[0,-W,-HL],[0,W,-HL],[0,W,HL],[0,.13,HL],[0,.13,1.85]],.2);
pipe(rot,LOOP,.062,M.coil,'coil',320);
const face=add(rot,new T.PlaneGeometry(2*HL,2*W),new T.MeshBasicMaterial({color:0xffc59a,transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false}),null,'coil',0);face.rotation.y=PI/2;
for(const z of [1.85,2.3]){add(rot,new T.TorusGeometry(.25,.07,18,60),M.rings,[0,0,z],'rings');const d=add(rot,new T.CylinderGeometry(.22,.22,.1,40),M.wood,[0,0,z],'rings');d.rotation.x=PI/2}
rod(rot,[0,0,3.05],[0,.74,3.05],.055,M.shaft,'crank');add(rot,new T.SphereGeometry(.09,20,16),M.shaft,[0,0,3.05]);const kn=add(rot,new T.CylinderGeometry(.11,.13,.42,28),M.handle,[0,.74,3.27],'crank');kn.rotation.x=PI/2;
const hit=add(rot,new T.SphereGeometry(.45,8,6),new T.MeshBasicMaterial({visible:false}),[0,.74,3.2],'crank',0);
/* tua-bin: 18 cánh cong */
{const s=add(rot,new T.SphereGeometry(.27,28,20),M.iron,[0,0,-2.75],'turbine');s.scale.z=.8;add(rot,new T.TorusGeometry(1.02,.045,14,72),M.steel,[0,0,-2.75],'turbine');
for(let i=0;i<18;i++){const g=new T.PlaneGeometry(.3,.78,6,6),p=g.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j)+.39,a=.95-.45*y;p.setXYZ(j,x*Math.cos(a),y+.24,x*Math.sin(a)+x*x*1.3)}g.computeVertexNormals();const b=add(rot,g,M.blade,[0,0,-2.75],'turbine');b.rotation.z=i*TAU/18}}
/* chổi quét, dây, đèn */
const EA=new T.CatmullRomCurve3([[.45,0,1.85],[.95,-.05,1.9],[1.2,-.9,2.15],[1.35,-1.72,2.4],[1.75,-1.88,2.55],[2.12,-1.72,2.55]].map(V3)),EB=new T.CatmullRomCurve3([[2.42,-1.72,2.75],[2.1,-1.88,3],[1.35,-1.84,3],[.98,-1.4,2.8],[.85,-.5,2.5],[.45,0,2.3]].map(V3));
for(const z of [1.85,2.3]){add(sc,new T.RoundedBoxGeometry(.24,.17,.14,4,.03),M.brushes,[.42,0,z],'brushes');rod(sc,[.56,-1.9,z],[.56,-.02,z],.028,M.iron)}
pipe(sc,EA,.035,M.wireA);pipe(sc,EB,.035,M.wireB);
const LX=2.3,LZ=2.6,lamp=new T.Group();lamp.position.set(LX,-1.92,LZ);sc.add(lamp);
add(lamp,new T.LatheGeometry([[0,0],[.5,0],[.52,.05],[.5,.14],[.3,.2],[0,.2]].map(a=>new T.Vector2(...a)),48),M.wood,null,'lamp');
add(lamp,new T.CylinderGeometry(.165,.18,.32,32),M.rings,[0,.35,0],'lamp');for(let i=0;i<4;i++)add(lamp,new T.TorusGeometry(.175,.022,10,36),M.rings,[0,.27+i*.07,0]).rotation.x=PI/2;
const bg=new T.LatheGeometry([[.15,.5],[.17,.6],[.25,.74],[.37,.9],[.43,1.08],[.4,1.26],[.29,1.41],[.14,1.49],[0,1.51]].map(a=>new T.Vector2(...a)),56);add(lamp,bg,glass,null,'lamp',0);
const fil=new T.MeshBasicMaterial({color:0x5b4030,toneMapped:false}),fp=[];for(let i=0;i<=60;i++){const u=i/60;fp.push(new T.Vector3((u-.5)*.3,1.08+.03*Math.sin(u*TAU*7),.03*Math.cos(u*TAU*7)))}
add(lamp,new T.TubeGeometry(new T.CatmullRomCurve3(fp),160,.01,6),fil,null,null,0);for(const s of [-1,1])rod(lamp,[s*.05,.5,0],[s*.15,1.08,0],.01,M.steel);
const tex=(a,b,c)=>{const e=document.createElement('canvas');e.width=e.height=128;const k=e.getContext('2d'),g=k.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,a);g.addColorStop(.35,b);g.addColorStop(1,c);k.fillStyle=g;k.fillRect(0,0,128,128);return new T.CanvasTexture(e)};
const spr=(map,add_)=>{const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false,...(add_?{blending:T.AdditiveBlending}:{})}));sc.add(s);return s};
const halo=spr(tex('rgba(255,226,160,.95)','rgba(255,170,70,.4)','rgba(255,130,30,0)'),1);halo.position.set(LX,-.84,LZ);
const bulb=new T.PointLight(0xffa850,0,5,1.5);bulb.position.set(LX-.1,-.75,LZ+.3);sc.add(bulb);
/* nồi hơi, than, lửa */
const BX=-2.9,BZ=-3.4,bo=new T.Group();bo.position.set(BX,0,BZ);sc.add(bo);
add(bo,new T.LatheGeometry([[0,-.78],[.5,-.76],[.74,-.62],[.8,-.4],[.8,.7],[.72,1],[.5,1.24],[.2,1.36],[0,1.38]].map(a=>new T.Vector2(...a)),64),M.boiler,null,'boiler');
for(const y of [-.45,.72]){add(bo,new T.TorusGeometry(.81,.035,12,64),M.rings,[0,y,0]).rotation.x=PI/2;for(let i=0;i<20;i++){const a=i*TAU/20;add(bo,new T.SphereGeometry(.028,8,6),M.rings,[.83*Math.cos(a),y+.09,.83*Math.sin(a)],null,0)}}
{const g=new T.Group();g.rotation.y=.15;bo.add(g);const d=add(g,new T.CylinderGeometry(.2,.2,.07,36),M.rings,[0,.25,.82]);d.rotation.x=PI/2;add(g,new T.CircleGeometry(.165,36),mat(0xffffff,.5),[0,.25,.862],null,0);const n=add(g,new T.PlaneGeometry(.022,.14),mat(0xc22a1a,.5),[.03,.29,.868],null,0);n.rotation.z=-.7}
for(let i=0;i<4;i++){const a=i*TAU/4+.78;rod(bo,[.62*Math.cos(a),-1.92,.62*Math.sin(a)],[.62*Math.cos(a),-.6,.62*Math.sin(a)],.05,M.iron)}
const STP=bend([[BX,1.3,BZ],[BX,2,BZ],[-.62,2,-3.2],[-.62,1.15,-3.2]],.35);pipe(sc,STP,.115,M.steel);add(sc,new T.CylinderGeometry(.12,.17,.2,28),M.steel,[-.62,1.12,-3.2]);
const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(77);
for(let i=0;i<64;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*1.12,h=Math.max(0,.85-r)*.42,x=add(sc,new T.IcosahedronGeometry(.11+rnd()*.12,0),r<.62&&i%2?M.ember:M.coal,[BX+Math.cos(a)*r,-1.83+h,BZ+Math.sin(a)*r]);x.rotation.set(rnd()*3,rnd()*3,0);x.scale.y=.8}
const fire=new T.PointLight(0xff6a1f,9,4.5,1.5);fire.position.set(BX+.2,-1.05,BZ+1);sc.add(fire);
const tf=tex('rgba(255,236,170,.9)','rgba(255,130,30,.55)','rgba(230,50,0,0)'),ts=tex('rgba(255,255,255,.75)','rgba(255,255,255,.3)','rgba(255,255,255,0)');
const FL=[...Array(20)].map((_,i)=>({s:spr(tf,1),a:rnd()*TAU,r:rnd()*.42,p:i/20})),SM=[...Array(20)].map((_,i)=>({s:spr(ts),a:rnd()*TAU,p:i/20}));
/* đường sức, điểm xuyên, hạt dòng điện */
const inst=(g,geo,m,n)=>{const x=new T.InstancedMesh(geo,m,n);x.frustumCulled=false;g.add(x);return x},mx=new T.Matrix4(),v=new T.Vector3(),v2=new T.Vector3(),s3=new T.Vector3(),qx=new T.Quaternion().setFromUnitVectors(up,new T.Vector3(1,0,0)),q0=new T.Quaternion();
const LN=[];for(const y of ROWS)for(const z of COLS)LN.push([y,z]);const flat=()=>new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
const lines=inst(sc,new T.CylinderGeometry(1,1,3.05,8),flat(),NL),heads=inst(sc,new T.ConeGeometry(1,2.6,16),flat(),NL),dots=inst(sc,new T.SphereGeometry(1,16,12),flat(),NL);
add(sc,new T.BoxGeometry(2.9,2.3,2.2),new T.MeshBasicMaterial({visible:false}),null,'lines',0);
const track=(c,n)=>{const P=c.getSpacedPoints(400),L=c.getLength();return{n,L,at(u,o){u=((u%1)+1)%1*400;const i=Math.floor(u);return o.lerpVectors(P[i],P[i+1]||P[400],u-i)}}},gold=new T.MeshBasicMaterial({color:0xffe45c,toneMapped:false}),qs=new T.SphereGeometry(.078,14,10);
const FLOW=[[rot,LOOP,16],[sc,EA,6],[sc,EB,6]].map(([g,c,n])=>[inst(g,qs,gold,n),track(c,n)]);
const cHot=new T.Color(0xff8436),cCold=new T.Color(0xd3f4f7),cDim=new T.Color(0x5fa9b5),cc=new T.Color();const mixL=LN.map(()=>0);let selPart=null;
function pose(time,dt){
 rot.rotation.z=S.th;const tan=Math.tan(S.th),show=S.step>0&&!intro,k=1-Math.exp(-dt*14);
 LN.forEach(([y,z],i)=>{const on=show&&crosses(y);mixL[i]+=((on?1:0)-mixL[i])*k;const m=mixL[i],r=(.011+.012*m)*(selPart==='lines'?1.8:1);
  lines.setMatrixAt(i,mx.compose(v.set(0,y,z),qx,s3.set(r,1,r)));heads.setMatrixAt(i,mx.compose(v.set(-1.2,y,z),qx,s3.set(.042+.02*m,.075,.042+.02*m)));cc.copy(show?cDim:cCold).lerp(cHot,m);lines.setColorAt(i,cc);heads.setColorAt(i,cc);
  dots.setMatrixAt(i,mx.compose(v.set(on?-y*tan:0,y,z),q0,s3.setScalar(on?.062:0)))});
 for(const o of [lines,heads,dots])o.instanceMatrix.needsUpdate=true;lines.instanceColor.needsUpdate=heads.instanceColor.needsUpdate=true;
 /* điện lượng dịch chuyển tỉ lệ -cos(th) nên hạt chạy tới rồi chạy lui */
 for(const [o,t] of FLOW){for(let i=0;i<t.n;i++)o.setMatrixAt(i,mx.compose(t.at((i+.5)/t.n-.6*Math.cos(S.th)/t.L,v),q0,s3.setScalar(1)));o.instanceMatrix.needsUpdate=true;o.visible=S.step>0||!!intro}
 const i=S.step===0&&!intro?0:Math.abs(cur()),b=i<.008?0:Math.pow(i,.6);glass.emissiveIntensity=b*1.5;glass.opacity=.26+b*.45;fil.color.setRGB(.36+b*.64,.25+b*.65,.19+b*.45);halo.scale.setScalar(.8+b*2.6);halo.material.opacity=b;bulb.intensity=b*9;
 for(const o of FL){const u=(o.p+time*.85)%1,s=Math.sin(u*PI);o.s.position.set(BX+Math.cos(o.a)*o.r*(1-u*.6),-1.65+u*.95,BZ+Math.sin(o.a)*o.r*(1-u*.6));o.s.scale.set(.34*s+.12,.62*s+.12,1);o.s.material.opacity=s*.8}
 for(const o of SM){const u=(o.p+time*.55)%1;o.s.position.set(-.62+u*.25+Math.cos(o.a)*u*.25,1-u*2.1,-3.15+u*.5+Math.sin(o.a)*u*.2);o.s.scale.setScalar(.2+u*.6);o.s.material.opacity=(1-u)*.6*Math.min(1,u*8)}
 fire.intensity=9+1.6*Math.sin(time*9)+1.1*Math.sin(time*23);
}
/* ---------- Góc nhìn: chuyển mềm ---------- */
const HOME={az:.5,el:.33,d:12.2,x:.2,y:-.35,z:.35},C={...HOME},G={...HOME};let intro=null,tween=null,dirty=true,last=0,clock=0,slow=0,frames=0,ratio=Math.min(devicePixelRatio||1,2);
const place=()=>{const d=C.d*Math.max(1,1.2/cam.aspect);cam.position.set(C.x+d*Math.sin(C.az)*Math.cos(C.el),C.y+d*Math.sin(C.el),C.z+d*Math.cos(C.az)*Math.cos(C.el));cam.lookAt(C.x,C.y,C.z)};
function size(){const b=$('stage').getBoundingClientRect();if(!b.width||!b.height)return;const ch=chua(),low=($('low').hidden?0:$('graph').hidden?0:$('graph').offsetHeight)+ch.day,vh=b.height-low-ch.dinh;R.setPixelRatio(ratio);R.setSize(b.width,b.height,false);cam.aspect=b.width/vh;cam.setViewOffset(b.width,vh,0,-ch.dinh,b.width,b.height);cam.updateProjectionMatrix();graph(true);dirty=true}
const ro=new ResizeObserver(size);ro.observe($('stage'));
const zoom=k=>{G.d=Math.min(19,Math.max(5,G.d*k));dirty=true},orbit=(x,y)=>{G.az-=x;G.el=Math.min(1.45,Math.max(-.08,G.el+y));dirty=true};
$('home').onclick=()=>{Object.assign(G,HOME);name(null)};
$('cv').addEventListener('wheel',e=>{e.preventDefault();if(!intro)zoom(Math.exp(e.deltaY*.0011))},{passive:false});
$('cv').addEventListener('keydown',e=>{const k={ArrowLeft:[.18,0],ArrowRight:[-.18,0],ArrowUp:[0,.14],ArrowDown:[0,-.14]}[e.key];if(k){orbit(...k);e.preventDefault()}else if(e.key==='+'||e.key==='=')zoom(.85);else if(e.key==='-')zoom(1.18)});
const ray=new T.Raycaster(),pt=new T.Vector2(),pts=new Map(),plane=new T.Plane(new T.Vector3(0,0,1),-3.2);let drag=null;
const aim=e=>{const b=$('cv').getBoundingClientRect();pt.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(pt,cam)},ang=()=>ray.ray.intersectPlane(plane,v)?Math.atan2(v.y,v.x):null;
$('cv').addEventListener('pointerdown',e=>{if(intro||!S.begun)return;$('cv').setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);aim(e);const h=ray.intersectObjects(picks,false),cr=S.step>0&&!tween&&ray.intersectObject(hit,false).length>0;drag={moved:0,cr,a:cr?ang():0,hit:h.find(o=>o.object.userData.part!=='lines')||h[0]};if(cr)setPlay(false)});
$('cv').addEventListener('pointermove',e=>{if(!drag||!pts.has(e.pointerId))return;const o=pts.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1],gap=()=>{const q=[...pts.values()];return Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1])};
 if(pts.size===2){const a=gap();pts.set(e.pointerId,[e.clientX,e.clientY]);const b=gap();if(b>20)zoom(a/b);drag.moved=99;return}
 pts.set(e.pointerId,[e.clientX,e.clientY]);drag.moved+=Math.abs(dx)+Math.abs(dy);if(drag.cr){aim(e);const a=ang();if(a!==null){S.th+=Math.atan2(Math.sin(a-drag.a),Math.cos(a-drag.a));drag.a=a;dirty=true}}else orbit(dx*.008,dy*.006)});
const end=e=>{if(!drag)return;if(e.type==='pointerup'&&pts.size===1){if(drag.moved<7){const p=drag.hit&&drag.hit.object.userData.part;name(PARTS.findIndex(x=>x[0]===p))}else if(drag.cr&&S.step===1&&!S.sum)turn(S.pos*PI/2,.7);else if(drag.cr&&S.step===3)noiGoc()}pts.delete(e.pointerId);if(!pts.size)drag=null};
$('cv').addEventListener('pointerup',end);$('cv').addEventListener('pointercancel',end);
/* tên bộ phận nổi ngay trên mô hình */
let ni=-1;function name(i){for(const k in PM)for(const m of PM[k]){m.emissive.set(0);m.emissiveIntensity=0}
 if(i===null||i<0){selPart=null;$('lab').hidden=true;dirty=true;return}ni=i;const p=PARTS[i];selPart=p[0];for(const m of PM[p[0]]||[]){m.emissive.set(0xff7a2a);m.emissiveIntensity=p[0]==='magnet'?.1:.4}
 $('lE').textContent=p[1];$('lV').textContent=p[2];$('lI').textContent=p[3];$('lab').hidden=false;say(['w_'+p[0]]);dirty=true}
$('names').onclick=()=>name((ni+1)%PARTS.length);
function label(){if(!selPart)return;const l=$('lab'),b=$('stage').getBoundingClientRect();v2.set(...anchor[selPart]);if(selPart==='coil')v2.applyAxisAngle(new T.Vector3(0,0,1),S.th);v2.project(cam);const X=(v2.x+1)/2*b.width,Y=(1-v2.y)/2*b.height,w=l.offsetWidth,h=l.offsetHeight,x=Math.min(b.width-w-8,Math.max(8,X-w/2)),y=Math.max(nho()?130:66,Y-h-14);l.style.transform='translate('+x+'px,'+y+'px)';l.style.setProperty('--tip',Math.min(w-20,Math.max(20,X-x))+'px')}

/* ---------- Đồ thị: đường cong vẽ một lần, chỉ chấm vàng di chuyển ---------- */
let gd=null;function graph(re){const g=$('gr'),w=g.clientWidth,h=g.clientHeight;if(!w||$('low').hidden)return;
 if(re||!gd){const l=26,r=w-26,m=h/2,A=h/2-9,X=t=>l+(r-l)*t/4,Y=i=>m-A*i;let d='';for(let k=0;k<=240;k++)d+=(k?'L':'M')+X(k/60).toFixed(1)+' '+Y(cur(TAU*S.f*k/60)).toFixed(1);
  g.innerHTML='<path d="M'+l+' '+m+'H'+(r+4)+'M'+l+' 2V'+(h-2)+'" stroke="#6f939c" stroke-width="1.5"/><text x="6" y="16" font-size="17" font-weight="800" fill="#fff">i</text><text x="'+(r+10)+'" y="'+(m+5)+'" font-size="17" font-weight="800" fill="#fff">t</text><path d="'+d+'" fill="none" stroke="#ff9550" stroke-width="3.5" stroke-linejoin="round"/><line id="gl" stroke="#ffe45c" stroke-width="2"/><circle id="gc" r="8" fill="#ffe45c"/>';gd={X,Y,m}}
 const n=4*S.f,t=(((S.th/TAU)%n)+n)%n/S.f,x=gd.X(t),y=gd.Y(cur()),c=$('gc'),q=$('gl');c.setAttribute('cx',x);c.setAttribute('cy',y);q.setAttribute('x1',x);q.setAttribute('x2',x);q.setAttribute('y1',gd.m);q.setAttribute('y2',y)}
/* hình đứng yên mà đèn vẫn sáng: nói rõ đây chỉ là một khoảnh khắc, để em không nghĩ khung đứng yên cũng có dòng điện */
let lastN=-1;function hud(){$('dungh').hidden=!(S.step>0&&!S.play&&!tween&&!intro);const n=ROWS.filter(crosses).length*3;if(n!==lastN){lastN=n;$('cnt').innerHTML='<b>'+n+'</b>đường sức'}const a=$('ang');if(a&&S.play)a.value=Math.round(((S.th%TAU)+TAU)%TAU*180/PI)}

/* ---------- Chuyển động ---------- */
function setPlay(p){S.play=p;const b=$('play');if(b){b.textContent=p?'Dừng':'Quay';b.setAttribute('aria-pressed',p)}dirty=true}
function turn(a,dur,f){let to=a;while(to<S.th-1e-3)to+=TAU;if(to-S.th>PI*1.5)to-=TAU;setPlay(false);if(calm){S.th=to;dirty=true;f&&f();return}tween={a:S.th,b:to,t:0,d:dur,f}}
function loop(ms){requestAnimationFrame(loop);const raw=(ms-last)/1000||0,dt=Math.min(.05,raw);last=ms;let mov=false;
 for(const k in C){const d=G[k]-C[k];if(Math.abs(d)>.0004){C[k]+=d*(1-Math.exp(-dt*(intro?2.6:9)));mov=true}else C[k]=G[k]}
 if(intro){S.th+=dt*TAU*.4;mov=true}else if(tween){tween.t+=Math.min(.25,raw)/tween.d;const u=Math.min(1,tween.t),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;S.th=tween.a+(tween.b-tween.a)*e;mov=true;if(u>=1){const f=tween.f;tween=null;f&&f()}}else if(S.play||!S.begun&&!calm){S.th+=dt*TAU*(S.begun?S.f:.2);mov=true}
 const live=intro||tween||S.play||!S.begun;if(live&&!calm)clock+=dt;
 if(!mov&&!dirty&&!mixL.some((m,i)=>Math.abs(m-(S.step>0&&!intro&&crosses(LN[i][0])?1:0))>.01))return;dirty=false;
 /* máy yếu: giảm độ nét rồi tắt bóng để giữ mượt */
 if(mov&&raw<.5){slow+=raw;if(++frames===45){const f=slow/45;if(f>.03){if(ratio>1){ratio=Math.max(1,ratio-.5);size()}else if(sun.castShadow)sun.castShadow=false}slow=frames=0}}
 place();pose(clock,dt);R.render(sc,cam);if(!$('low').hidden){graph();hud()}label()}

/* phản hồi đúng, sai: màu, dấu, chữ, âm báo và tiếng Anh ngắn */
let ac=null;function ding(ok){if(!S.sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();(ok===2?[720]:ok?[523,659,784,1047]:[247,185]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*(ok?.09:.2);o.type=ok?'sine':'triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.32)})}catch(e){}}
const PR=[['Excellent!','Tuyệt vời!'],['Well done!','Giỏi lắm!'],['Great job!','Làm tốt lắm!']],EN2=[['Good try!'],['Almost!']];let nY=0,nN=0;
function fb(ok,t,ks=[]){const n=ok?nY++%3:nN++%2,w=(ok?PR:EN2)[n];const f=$('fb');f.className='fb '+(ok?'ok':'no');f.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="'+(ok?'#0b8a63':'#d5460f')+'"/><path stroke="#fff" d="'+(ok?'M7 12.5l3.4 3.4L17 9':'M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4')+'"/></svg><b><span lang="en">'+w[0]+'</span> '+(ok?w[1]:'Chưa đúng')+'</b><span>'+t+'</span>';ding(ok);hush();const s0=S.pos;tm=setTimeout(()=>{if(S.pos===s0)say([(ok?'e_y':'e_n')+n,ok?'v_y'+n:'v_n',...ks])},ok?520:480)}

/* ---------- Màn hình học: mỗi màn một việc ---------- */
const ico=k=>'<svg viewBox="0 0 64 48" fill="none" stroke-linecap="round" aria-hidden="true"><path d="M4 10H60M4 24H60M4 38H60" stroke="'+(k===2?'transparent':'var(--dim)')+'" stroke-width="2"/>'+(k===0?'<path d="M32 3V45" stroke="var(--key)" stroke-width="7"/>':k===1?'<path d="M14 24H50" stroke="var(--key)" stroke-width="7"/>':'<path d="M6 40V6M6 24H58" stroke="var(--dim)" stroke-width="2"/><path d="M6 13H56" stroke="var(--key)" stroke-width="5"/>')+'</svg>';
const head=(k,v,n='')=>'<div class="head"><h2 class="k" lang="en">'+k+'</h2><p class="v">'+v+'</p>'+(n?'<p class="n">'+n+'</p>':'')+'</div>';
const SEN=['The current is zero','when','the most field lines','pass through','the coil.'],MIX=[3,1,4,0,2];
function chrome(){$('app').dataset.b=S.step;$('app').classList.toggle('wide',!S.begun||!!intro);$('low').hidden=!S.begun||!!intro;$('graph').hidden=$('cnt').hidden=S.step===0;$('bk').hidden=$('top').hidden=!S.begun||!!intro;document.querySelectorAll('#steps button').forEach(b=>+b.dataset.s===S.step?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));size()}
function go(n){S.step=n;name(null);tween=null;hush();setPlay(false);chrome();const s=$('scr');
 if(n===0){S.th=-PI/4;s.innerHTML=head('When is the current zero?','Khi nào dòng điện bằng 0?')+'<div class="opts">'+['Khung vuông góc','Khung song song','Không khi nào'].map((t,i)=>'<button class="o" data-p="'+i+'" aria-pressed="'+(S.pred===i)+'">'+ico(i)+t+'</button>').join('')+'</div><button class="go" id="nx"'+(S.pred<0?' disabled':'')+'>Xem thử</button>';say(['pred','e_pred']);$('nx').onclick=()=>{S.pos=0;S.sum=false;go(1)}}
 if(n===1)S.sum?summary():obs();
 if(n===2){sen();say(['exp'])}
 if(n===3){s.innerHTML=head('Try it yourself','Tự khám phá',NHV.chu())+'<button class="go" id="play">Quay</button><label><span class="v">Góc</span><input type="range" id="ang" min="0" max="359"></label><label><span class="v">Tốc độ</span><input type="range" id="spd" min="1" max="4" value="'+S.f*4+'"></label>';
  say(NHV.doc());$('play').onclick=()=>{ding(2);setPlay(!S.play);say([S.play?'quay':'dung'])};$('ang').value=Math.round(((S.th%TAU)+TAU)%TAU*180/PI)%360;$('ang').oninput=e=>{const a=e.target.value*PI/180;hush();setPlay(false);S.th=a};$('ang').onchange=noiGoc;$('spd').oninput=e=>{const f=S.f;S.f=e.target.value/4;graph(true);dirty=true;if(S.f!==f)say([S.f>f?'nhanh':'cham'])};setPlay(!calm)}}
/* dừng tay ở đâu thì thuyết minh vị trí đó */
function noiGoc(){const d=((S.th/PI*180)%180+180)%180;say([d<8||d>172?'goc0':Math.abs(d-90)<8?'goc90':'dung'])}
function obs(){const k=S.pos,par=k%2;S.ans=[-1,-1];$('scr').innerHTML='<div class="dots" role="img" aria-label="Vị trí '+(k+1)+' trên 4">'+[0,1,2,3].map(i=>'<i class="'+(i<k?'done':i===k?'on':'')+'"></i>').join('')+'</div>'+head(par?'Parallel':'Perpendicular',par?'Khung song song với đường sức':'Khung vuông góc với đường sức')+
 '<div class="q"><p class="v">Đường sức xuyên qua?</p><div class="two"><button data-c="0" data-v="0">Nhiều nhất</button><button data-c="0" data-v="1">Không có</button></div></div><div class="q" id="q2" style="visibility:hidden"><p class="v">Dòng điện?</p><div class="two"><button data-c="1" data-v="0">Bằng 0</button><button data-c="1" data-v="1">Lớn nhất</button></div></div><div class="fb" id="fb" role="status"></div><button class="go" id="nx" style="visibility:hidden">Tiếp</button>';$('nx').onclick=()=>{if(S.pos<3){S.pos++;obs()}else summary()};
 const B=$('scr').querySelectorAll('[data-c]');B.forEach(b=>b.disabled=true);turn(k*PI/2,k?1.8:1.1,()=>{B.forEach(b=>b.disabled=false);say(['o'+k])})}
function summary(){S.sum=true;$('scr').innerHTML='<div class="big"><div>'+ico(0)+'<p><b class="k" lang="en">No current</b><span class="v">Vuông góc: bằng 0</span></p></div><div>'+ico(1)+'<p><b class="k" lang="en">Maximum</b><span class="v">Song song: lớn nhất</span></p></div></div><p class="n">'+(S.pred===0?'Em đã dự đoán đúng.':S.pred===1?'Dự đoán của em ngược với quan sát.':'Dòng điện thay đổi liên tục, có lúc bằng 0.')+'</p><button class="go" id="nx">Giải thích vì sao</button>';$('nx').onclick=()=>{S.order=[];go(2)};say(['sum']);setPlay(!calm)}
function sen(){const done=S.order.length===5&&S.order.every((x,i)=>x===i);
 if(done){$('scr').innerHTML='<div class="row"><img src="../../img/hinh/chuc-mung.webp" alt="" width="92" height="92"></div>'+head(SEN.join(' '),'Dòng điện bằng 0 khi số đường sức từ xuyên qua khung dây nhiều nhất.')+'<div class="row"><button id="re">Nghe lại</button><button class="go" id="nx">Tự khám phá</button></div>';$('scr').querySelector('.k').style.fontSize='25px';$('re').onclick=()=>say(['e_fin']);$('nx').onclick=()=>go(3);/* hình khớp với câu: khung vuông góc, nhiều đường sức nhất, đèn tắt */turn(0,1.1);say(['e_fin','fin']);return}
 $('scr').innerHTML=head('Why?','Ghép thành câu giải thích')+'<div class="slot" aria-label="Câu của em">'+S.order.map(i=>'<button data-i="'+i+'" lang="en">'+SEN[i]+'</button>').join('')+'</div><div class="bank">'+MIX.filter(i=>!S.order.includes(i)).map(i=>'<button data-i="'+i+'" lang="en">'+SEN[i]+'</button>').join('')+'</div><p class="n" id="tip" role="status">'+(S.order.length?'':'Chạm các cụm từ theo đúng thứ tự.')+'</p>'}
$('scr').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.p){S.pred=+d.p;document.querySelectorAll('.o').forEach(x=>x.setAttribute('aria-pressed',x===b));$('nx').disabled=false;$('nx').className='go';void $('nx').offsetWidth;$('nx').className='go hot';$('nx').textContent='Xem em đoán đúng không';ding(2);say(['chon'])}
 if(d.c){if(S.ans[1]===S.pos%2)return;const ok=+d.v===S.pos%2;b.className=ok?'good':'';if(!ok){void b.offsetWidth;b.className='bad';fb(false,d.c==='0'?'Em nhìn số đường sức ở góc dưới mô hình.':'Em nhìn ngọn đèn và chấm vàng trên đồ thị.',['h'+d.c]);return}fb(true,d.c==='0'?(S.pos%2?'Không đường sức nào xuyên qua khung.':'Tất cả đường sức đều xuyên qua khung.'):(S.pos%2?'Đèn sáng nhất, dòng điện lớn nhất.':'Đèn tắt, dòng điện bằng 0.'),['y'+S.pos%2+d.c,d.c==='0'?'q1':'tiep']);S.ans[+d.c]=+d.v;b.parentNode.querySelectorAll('button').forEach(x=>{if(x!==b){x.className='';x.disabled=true}});
  if(d.c==='0'){$('q2').style.visibility='visible';$('q2').querySelector('button').focus({preventScroll:true})}else{$('nx').style.visibility='visible';$('nx').focus({preventScroll:true})}}
 if(d.i){const i=+d.i;if(b.parentNode.className==='slot'){S.order=S.order.filter(x=>x!==i);sen()}else if(i===S.order.length){ding(2);S.order.push(i);sen();const f=$('scr').querySelector('.bank button');f&&f.focus({preventScroll:true})}else{ding(0);say(['s_no']);b.animate&&!calm&&b.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],260);$('tip').textContent=['Bắt đầu: dòng điện thế nào?','Xảy ra khi nào?','Số đường sức nhiều hay ít?','Chúng làm gì?','Xuyên qua cái gì?'][S.order.length]}}};
$('steps').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.s;if(n===1){S.pos=0;S.sum=false}if(n===2)S.order=[];go(n)};
/* ---------- Mở đầu, chạy theo lời đọc ---------- */
const SHOT=[['i1','Coal','Than cháy',{az:-.75,el:.16,d:6.2,x:BX,y:-1,z:BZ}],['i2','Steam','Nước sôi thành hơi',{az:-.55,el:.2,d:8,x:BX+.7,y:.7,z:BZ}],['i3','Turbine','Hơi nước quay tua-bin',{az:-.35,el:.62,d:7,x:-.4,y:.2,z:-2.8}],['i4','Generator','Tua-bin quay máy phát điện',HOME]];
function runIntro(){hush();name(null);setPlay(false);tween=null;intro={n:-1};$('cap').hidden=false;chrome();shot(0,true)}
function shot(n,cut){if(!intro)return;if(n>3){done();return}intro.n=n;Object.assign(G,SHOT[n][3]);if(cut)Object.assign(C,G);$('cE').textContent=SHOT[n][1];$('cV').textContent=SHOT[n][2];say([SHOT[n][0]],()=>{tm=setTimeout(()=>shot(n+1),700)})}
function done(){hush();intro=null;$('cap').hidden=true;Object.assign(G,HOME);go(S.step)}
$('skip').onclick=done;$('begin').onclick=()=>{S.begun=true;$('start').hidden=true;calm?go(0):runIntro()};
const sicon=()=>{$('snd').setAttribute('aria-pressed',S.sound);$('snd').innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>'+(S.sound?'<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')+'</svg>'};
$('snd').onclick=()=>{S.sound=!S.sound;sicon();if(!S.sound&&dangDoc){au.pause();clearTimeout(tm);tm=setTimeout(next,1500)}};$('cc').onclick=()=>{S.cc=!S.cc;$('cc').setAttribute('aria-pressed',S.cc)};
$('inf').onclick=()=>{hush();setPlay(false);$('dlg').showModal()};$('close').onclick=()=>$('dlg').close();$('again').onclick=()=>{$('dlg').close();runIntro()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)au.pause();else if(au.src&&!au.ended&&(queue.length||after))au.play().catch(()=>{})});
function start(d){if(d&&d.begun){Object.assign(S,d,{play:false});$('start').hidden=true}sicon();$('cc').setAttribute('aria-pressed',S.cc);if(S.begun)go(S.step);else chrome();requestAnimationFrame(loop);(document.fonts?document.fonts.load('900 40px Nunito').catch(()=>{}):Promise.resolve()).then(()=>{letters();dirty=true})}
const NHV=nhiemVu([[()=>Math.abs(Math.sin(S.th))<.09&&!S.play,'Xoay khung tới lúc đèn tắt.'],[()=>Math.abs(Math.cos(S.th))<.09&&!S.play,'Xoay khung tới lúc đèn sáng nhất.'],[()=>S.play&&S.f>=.9,'Bấm quay, rồi cho khung quay thật nhanh.']],{can:{0:'#ang',1:'#ang',2:'#spd'},mo:()=>S.step===3&&S.begun&&!intro,ban:()=>dangDoc,say,ding});
start({});veBai($('bk'),{14:71});
window.__d={NHV,sel:()=>null,cur,crosses,get tween(){return !!tween},S,G,C};

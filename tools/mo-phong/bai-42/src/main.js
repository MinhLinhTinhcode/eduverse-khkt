/* Giữ nguyên hình, màu, lời văn, giọng đọc và trình tự của tệp mẫu do giáo viên gửi; phần sửa thêm ghi ở PHIEN_BAN.md (2.19). */
import { taiAm, veBai, nhay, nho, chua, thanh, anhThay, tranh, nhiemVu } from '../../chung/mau.js';
const THREE=window.THREE,{VOICE,WORDS}=taiAm();
const $=i=>document.getElementById(i),T=THREE,PI=Math.PI,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
/* p: 0 DNA duỗi · 1 quấn histone · 2 sợi nhiễm sắc · 3 nhiễm sắc thể. e: 0 đơn, 1 kép */
const S={begun:false,step:0,pred:-1,pos:0,ans:[-1,-1],sum:false,order:[],p:0,e:0,dup:0,gene:true,sound:true,cc:true};
$('motes').innerHTML=[...Array(26)].map((_,i)=>'<circle class="mote" style="animation-delay:-'+(i*1.7%16)+'s" cx="'+(i*379%1000)+'" cy="'+(i*233%800)+'" r="'+(1+i%4*.7)+'" opacity="'+(.15+i%5*.09)+'"/>').join('');

/* ---------- Một sợi duy nhất: công thức cuộn ba tầng, dùng chung cho GPU và CPU ----------
   t: vị trí dọc sợi, mỗi đơn vị là một hạt histone. Mỗi tầng tăng góc quấn và rút ngắn chiều dọc
   theo sqrt(1-k²) nên chiều dài sợi gần như được giữ nguyên: cuộn lại chứ không cắt bớt. */
const NB=560,TW=10.68,LW=10.73,LK=1.7,K1=.9952,RB=1,R2=2.7,TH=1.006,D1=LW*Math.sqrt(1-K1*K1)+LK,K2=R2*TH/D1,R3=8.5,K3=.9886,SC=85,SG=26,SE=22,S0=NB*D1*Math.sqrt(1-K2*K2),YC=SC*Math.sqrt(1-K3*K3),R0=.21,TURN=13.8,GA=.03,GB=90;
const U={uA:{value:0},uB:{value:0},uC:{value:0},uE:{value:0},uG:{value:1}};
const F=x=>Number(x).toFixed(5);
const GL=`
uniform float uA,uB,uC,uE,uSide;attribute float aI;varying float vT,vAO;
float q1(float x){return sqrt(max(0.,1.-x*x));}
float th(float x){return tanh(clamp(x,-12.,12.));}
float s2(float x){float h=1./cosh(clamp(x,-12.,12.));return h*h;}
float PH(float s){return (s+${F(1.6*SG)}*(th((s-${F(SC)})/${F(SG)})+th(${F(SC/SG)}))+${F(.9*SE)}*(th((s-${F(S0)})/${F(SE)})+th((s+${F(S0)})/${F(SE)})))/${F(R3)};}
float RD(float s){return ${F(R3)}/(1.+1.6*s2((s-${F(SC)})/${F(SG)})+.9*s2((s-${F(S0)})/${F(SE)})+.9*s2((s+${F(S0)})/${F(SE)}));}
float SEP(float y){float d=y-${F(YC)};return mix(mix(mix(.72,1.75,smoothstep(0.,.35,uA)),4.4,smoothstep(0.,.5,uB)),5.6+7.4*(1.-exp(-d*d/81.))+.05*abs(d),smoothstep(0.,1.,uC));}
void fr(float t,float in1,out vec3 P,out vec3 N,out vec3 B,out vec3 D,out float ph1){
 float i=floor(t+.5),f=t-i,u=max(0.,1.-2.*abs(f)),q=.5*sign(f)*(1.-pow(u,1.7)),dq=1.7*pow(max(u,1e-4),.7);
 float lw=${F(LW)}*q1(${F(K1)}*uA),X=i*(lw+${F(LK)})+q*lw+f*${F(LK)};ph1=-${F(TW)}*uA*(i+q);
 float s=X*q1(${F(K2)}*uB),an=uC*${F(K3)}*PH(s);
 vec3 er=vec3(cos(an),0.,sin(an)),ep=vec3(-sin(an),0.,cos(an));float y=s*q1(${F(K3)}*uC),R=RD(s)*smoothstep(0.,.5,uC);
 P=er*R+vec3(0.,y,0.);D=normalize(ep*${F(K3)}*uC+vec3(0.,1.,0.)*q1(${F(K3)}*uC));N=er;B=cross(D,N);
 float a2=-${F(TH)}*uB*X/${F(D1)};vec3 n2=cos(a2)*N+sin(a2)*B,e2=-sin(a2)*N+cos(a2)*B;P+=n2*${F(R2)}*smoothstep(0.,.5,uB);
 D=normalize(D*q1(${F(K2)}*uB)-e2*${F(K2)}*uB);N=n2;B=cross(D,N);
 if(in1>.5){float ro=${F(RB)}*smoothstep(0.,.2,uA)*(1.-.3*uA*pow(1.-u,3.));vec3 n1=cos(ph1)*N+sin(ph1)*B,e1=-sin(ph1)*N+cos(ph1)*B;P+=n1*ro;D=normalize(D*(lw*dq+${F(LK)})-e1*ro*${F(TW)}*uA*dq);N=n1;B=cross(D,N);}
}
void fin(float t,inout vec3 P){
 float i=floor(t+.5),lw=${F(LW)}*q1(${F(K1)}*uA),s=(i+(t-i))*(lw+${F(LK)})*q1(${F(K2)}*uB),an=uC*${F(K3)}*PH(s),R=RD(s)*smoothstep(0.,.5,uC);
 vec3 ax=vec3(cos(an)*R,s*q1(${F(K3)}*uC),sin(an)*R);float r2=length(P-ax),r3=length(P.xz);
 vAO=mix(1.,mix(.28,.55,uC)+mix(.72,.45,uC)*smoothstep(1.4,3.9,r2),uB)*mix(1.,.3+.7*smoothstep(R*.55,R+3.4,r3),uC);P.x+=uSide*uE*SEP(P.y);}
`;
const CALC=[`
attribute vec4 aD;attribute vec3 aCol;varying vec3 vC;
void calc(out vec3 P,out vec3 Nn){float t=aI+aD.x;vec3 C,N,B,D;float f1;fr(t,1.,C,N,B,D,f1);float w=${F(TURN*2*PI)}*t;
 vec3 oa=cos(w)*N+sin(w)*B,ob=cos(w+2.5)*N+sin(w+2.5)*B;
 if(aD.y<1.5){float g=aD.y<.5?w:w+2.5;vec3 o=cos(g)*N+sin(g)*B,e=-sin(g)*N+cos(g)*B,d=normalize(D*.68+e),b=cross(d,o);Nn=cos(aD.w)*o+sin(aD.w)*b;P=C+o*${F(R0)}+Nn*.062;}
 else{vec3 d=normalize(ob-oa),n=cross(d,D);Nn=cos(aD.w)*D+sin(aD.w)*n;P=C+mix(oa,ob,aD.z)*${F(R0)}+Nn*.027;}
 vC=aCol;vT=t;fin(t,P);}`,`
attribute vec4 aD;varying vec2 vS;
void calc(out vec3 P,out vec3 Nn){float t=aI+aD.x;vec3 C,N,B,D;float f1;fr(t,1.,C,N,B,D,f1);Nn=cos(aD.w)*N+sin(aD.w)*B;P=C+Nn*(abs(aI)<5.5?.285*smoothstep(.3,.75,uB):.265);vS=vec2(${F(TURN*2*PI)}*t,aD.w);vT=t;fin(t,P);}`,`
void calc(out vec3 P,out vec3 Nn){vec3 C,N,B,D;float f1;fr(aI,0.,C,N,B,D,f1);float hv=1.-smoothstep(.02,.24,uA),hz=1.-smoothstep(.5,1.,hv);P=C+B*7.*hv;
 vec3 q=position;P+=(N*q.x*.74+B*q.y*.74+D*q.z*.62)*hz;Nn=normalize(N*q.x/.74+B*q.y/.74+D*q.z/.62);vT=aI;fin(aI,P);vAO=max(vAO,.2);}`];
const gene=`float gn=uG*step(${F(GA)},vT)*step(vT,${F(GB)});`;
const COL=[`vec3 c=vC;${gene}if(vC.g>.0&&vC.b<1.5)c=mix(c,vec3(1.,.66,.08),gn*step(vK(),.5));`,'',''];
const FRAG=[`${gene}vec3 c=mix(vC,vec3(1.,.5,.01),gn*vStr);`,`${gene}float k=smoothstep(-.25,.25,sin(vS.x-vS.y));vec3 c=mix(vec3(.92,.12,.05),vec3(0.,.47,.43),k);c=mix(c,vec3(.0,.58,.56),uC*.6);c=mix(c,mix(vec3(1.,.36,.0),vec3(1.,.58,.03),k),gn);`,`${gene}vec3 c=mix(mix(vec3(.96,.88,.85),vec3(1.,.5,.4),uC*.8),vec3(1.,.62,.16),gn*.55*smoothstep(0.,1.,uC));`];
function patch(m,k,side,depth){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uSide:{value:side}});let v=s.vertexShader.replace('#include <common>','#include <common>\n'+GL+(k===0?'varying float vStr;':'')+CALC[k]);
  if(depth)v=v.replace('#include <begin_vertex>','vec3 transformed,nn0;calc(transformed,nn0);');
  else{v=v.replace('#include <beginnormal_vertex>','vec3 gP,objectNormal;calc(gP,objectNormal);'+(k===0?'vStr=aD.y<1.5?1.:0.;':'')).replace('#include <begin_vertex>','vec3 transformed=gP;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uG,uC;varying float vT,vAO;'+(k===0?'varying vec3 vC;varying float vStr;':k===1?'varying vec2 vS;':'')).replace('#include <color_fragment>',FRAG[k]+'diffuseColor.rgb=c*vAO;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.42,.0)*gn*'+(k===0?'.35*vStr':k===1?'.4*vAO':'.12*uC')+';')}
  s.vertexShader=v};m.customProgramCacheKey=()=>'c'+k+(depth?'d':'');return m}

/* ---------- Dựng cảnh ---------- */
let R,nhe=false;try{if(/[?&]2d\b/.test(location.search))throw 0;R=new T.WebGLRenderer({canvas:$('cv'),alpha:true,antialias:true,powerPreference:'high-performance'})}catch(e){/* máy không chạy được 3D: hiện hình 2D chụp sẵn ở từng mức, cùng câu hỏi và lời đọc */nhe=true;R=anhThay($('cv'),()=>S)}
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,5000),root=new T.Group();sc.add(root);
if(!nhe){const p=new T.PMREMGenerator(R);sc.environment=p.fromScene(new T.RoomEnvironment(),.04).texture;sc.environmentIntensity=.34;p.dispose()}
sc.add(new T.HemisphereLight(0xaee6f5,0x1a2f55,.45));const sun=new T.DirectionalLight(0xfff0dc,2.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=5;sc.add(sun,sun.target);const rim=new T.DirectionalLight(0x57c8ff,1.1);rim.position.set(-3,1,-4);sc.add(rim);
const attr=(a,n)=>new T.BufferAttribute(new Float32Array(a),n);
function tube(nu,nr,rows){/* rows: danh sách [kind, u, v, màu] theo vòng */}
/* thứ tự hạt 0, 1, -1, 2, -2... để chỉ vẽ phần nhìn thấy */
const ids=[0];for(let i=1;i<=NB;i++)ids.push(i,-i);
const inst=(g,l)=>{const G=new T.InstancedBufferGeometry();G.index=g.index;for(const k in g.attributes)G.setAttribute(k,g.attributes[k]);G.setAttribute('aI',new T.InstancedBufferAttribute(new Float32Array(l),1));G.instanceCount=l.length;return G};
const cA=[0,.46,.42],cB=[.93,.11,.05],BC={A:[.26,.73,.13],T:[1,.21,.37],G:[.16,.47,1],C:[.58,.35,1]};
const detail=(()=>{const D=[],C=[],I=[],P=[];let n=0;const ring=(u,k,v,c,nr)=>{for(let j=0;j<=nr;j++){D.push(u,k,v,j/nr*2*PI);C.push(...c);P.push(0,0,0);n++}},join=(a,b,nr)=>{for(let j=0;j<nr;j++)I.push(a+j,b+j,a+j+1,b+j,b+j+1,a+j+1)};
 const nu=230;for(const k of [0,1]){for(let i=0;i<=nu;i++){ring(i/nu-.5,k,0,k?cB:cA,8);if(i)join(n-18,n-9,8)}}
 const sq='ATGCCGTAGATCGGCTAACGTTAGCCATGACT',pr={A:'T',T:'A',G:'C',C:'G'};for(let i=0;i<138;i++){const b=sq[(i*7+(i>>3))%sq.length],u=(i+.5)/138-.5;ring(u,2,0,BC[b],5);ring(u,2,.5,BC[b],5);join(n-12,n-6,5);ring(u,2,.5,BC[pr[b]],5);ring(u,2,1,BC[pr[b]],5);join(n-12,n-6,5)}
 const g=new T.BufferGeometry();g.setAttribute('position',attr(P,3));g.setAttribute('aD',attr(D,4));g.setAttribute('aCol',attr(C,3));g.setIndex(I);return g})();
const cord=(nu,nr)=>{const D=[],P=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nr;j++){D.push(i/nu-.5,0,0,j/nr*2*PI);P.push(0,0,0);if(i&&j){const b=i*(nr+1)+j,a=b-nr-1;I.push(a-1,b-1,a,b-1,b,a)}}const g=new T.BufferGeometry();g.setAttribute('position',attr(P,3));g.setAttribute('aD',attr(D,4));g.setIndex(I);return g};
const WIN=5,near=ids.filter(i=>Math.abs(i)<=WIN),far=ids.filter(i=>Math.abs(i)>WIN),gd=inst(detail,near),gc=inst(cord(28,6),far),gn_=inst(cord(60,8),near),gb=inst(new T.SphereGeometry(1,28,20),near),gB=inst(new T.SphereGeometry(1,12,8),far);
const sets=[-1,1].map(side=>{const g=new T.Group();[[gd,0,new T.MeshPhysicalMaterial({roughness:.28,clearcoat:.8,clearcoatRoughness:.2,side:T.DoubleSide})],[gc,1,new T.MeshStandardMaterial({roughness:.38,side:T.DoubleSide})],[gn_,1,new T.MeshStandardMaterial({roughness:.38,side:T.DoubleSide})],[gb,2,new T.MeshPhysicalMaterial({roughness:.22,clearcoat:1,clearcoatRoughness:.12,iridescence:1,iridescenceIOR:1.9,iridescenceThicknessMinimum:260,iridescenceThicknessMaximum:260})],[gB,2,new T.MeshStandardMaterial({roughness:.3,metalness:.05})]].forEach(([geo,k,m])=>{const x=new T.Mesh(geo,patch(m,k,side));x.customDepthMaterial=patch(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}),k,side,true);x.frustumCulled=false;x.castShadow=x.receiveShadow=true;g.add(x)});root.add(g);return g});
/* tế bào và nhân: vỏ trong mờ, chỉ sáng ở viền */
const shell=(r,c,p,pos)=>{const m=new T.Mesh(new T.SphereGeometry(r,64,48),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color(c)},o:{value:1}},vertexShader:'varying float f;void main(){vec4 m=modelViewMatrix*vec4(position,1.);f=1.-abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}',fragmentShader:'uniform vec3 c;uniform float o;varying float f;void main(){gl_FragColor=vec4(c,o*(.1+.8*pow(f,'+p+')));}'}));m.position.set(...pos);sc.add(m);return m};
const cell=shell(640,0x5fd9e6,'2.6',[150,-60,-120]),nuc=shell(135,0xffa98a,'2.2',[20,0,-20]);
const omat=new T.MeshStandardMaterial({color:0x3f8fb0,roughness:.5,transparent:true}),cmat=new T.MeshStandardMaterial({color:0xd9806a,roughness:.5,transparent:true}),deco=new T.Group();sc.add(deco);
const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(91);
for(let i=0;i<12;i++){const a=rnd()*2*PI,r=270+rnd()*240,x=new T.Mesh(new T.SphereGeometry(1,24,18),omat);x.position.set(150+Math.cos(a)*r,-60+Math.sin(a)*r*.9,-120+(rnd()-.5)*200);x.scale.set(46,20,20);x.rotation.set(rnd(),rnd(),rnd()*3);deco.add(x)}
for(let i=0;i<9;i++){const a=i/9*2*PI+.4,c=new T.Group();c.position.set(20+Math.cos(a)*82,Math.sin(a)*82,-30+(rnd()-.5)*50);c.rotation.z=rnd()*3;for(const s of [-1,1]){const cv=new T.CatmullRomCurve3([-24,-10,2,14,24].map(y=>new T.Vector3(s*(4+7*(1-Math.exp(-((y-2)**2)/90))),y,0))),g=new T.TubeGeometry(cv,70,6,14),P=g.attributes.position,N=g.attributes.normal;for(let j=0;j<P.count;j++){const k=Math.floor(j/15)/70,b=.9*Math.sin(k*58)-9*Math.pow(Math.abs(k-.5)*2,14)*.6;P.setXYZ(j,P.getX(j)+N.getX(j)*b,P.getY(j)+N.getY(j)*b,P.getZ(j)+N.getZ(j)*b)}g.computeVertexNormals();c.add(new T.Mesh(g,cmat))}deco.add(c)}
/* bản CPU của công thức: chỉ cần tâm hạt và tâm sợi để gắn nhãn, chọn bộ phận */
const q1=x=>Math.sqrt(Math.max(0,1-x*x)),se=x=>1/Math.cosh(cl(x,-12,12))**2,PH=s=>(s+1.6*SG*(Math.tanh((s-SC)/SG)+Math.tanh(SC/SG))+.9*SE*(Math.tanh((s-S0)/SE)+Math.tanh((s+S0)/SE)))/R3,RD=s=>R3/(1+1.6*se((s-SC)/SG)+.9*se((s-S0)/SE)+.9*se((s+S0)/SE)),V=(x,y,z)=>new T.Vector3(x,y,z);
const step=()=>(LW*q1(K1*U.uA.value)+LK)*q1(K2*U.uB.value)*q1(K3*U.uC.value);
function at(t,on1,side=-1){const a=U.uA.value,b=U.uB.value,c=U.uC.value,i=Math.floor(t+.5),f=t-i,u=Math.max(0,1-2*Math.abs(f)),q=.5*Math.sign(f)*(1-u**1.7),lw=LW*q1(K1*a),X=i*(lw+LK)+q*lw+f*LK,h1=-TW*a*(i+q),s=X*q1(K2*b),an=c*K3*PH(s),R_=RD(s)*sm(0,.5,c);
 let N=V(Math.cos(an),0,Math.sin(an)),D=V(-Math.sin(an)*K3*c,q1(K3*c),Math.cos(an)*K3*c).normalize(),B=D.clone().cross(N),P=N.clone().multiplyScalar(R_).add(V(0,s*q1(K3*c),0));const a2=-TH*b*X/D1,n2=N.clone().multiplyScalar(Math.cos(a2)).addScaledVector(B,Math.sin(a2)),e2=N.clone().multiplyScalar(-Math.sin(a2)).addScaledVector(B,Math.cos(a2));P.addScaledVector(n2,R2*sm(0,.5,b));D=D.multiplyScalar(q1(K2*b)).addScaledVector(e2,-K2*b).normalize();N=n2;B=D.clone().cross(N);
 if(on1)P.addScaledVector(N,Math.cos(h1)*RB*sm(0,.2,a)).addScaledVector(B,Math.sin(h1)*RB*sm(0,.2,a));const d=P.y-YC;P.x+=side*U.uE.value*mix(mix(mix(.72,1.75,sm(0,.35,a)),4.4,sm(0,.5,b)),5.6+7.4*(1-Math.exp(-d*d/81))+.05*Math.abs(d),sm(0,1,c));return P.applyMatrix4(root.matrixWorld)}
function shape(){const p=S.p;U.uA.value=Math.sin(PI/2*cl(p));U.uB.value=Math.sin(PI/2*cl(p-1));U.uC.value=Math.sin(PI/2*cl(p-2));U.uE.value=S.e;U.uG.value=S.gene?1:0;root.rotation.z=-PI/2*(1-sm(2,3,p));root.updateMatrixWorld();sets[1].visible=S.e>.001;for(const g of sets){g.children[0].visible=U.uB.value<.78;g.children[2].visible=U.uB.value>.3}}

/* ---------- Góc nhìn: khoảng cách bám theo mức cuộn ---------- */
const HOME={az:.32,el:.2,z:0},C={...HOME},G={...HOME};let intro=null,tween=null,dirty=true,last=0,slow=0,frames=0,ratio=Math.min(devicePixelRatio||1,2);
const FIT=[[2.3,1.5],[6.6,3.6],[17,8.5],[29,50]],tg=Math.tan(15*PI/180),fd=k=>{const [w,h]=FIT[k];return Math.max((h+(k===2?S.e*2:0))/tg,(w+(k===3?S.e*7:0))/tg/cam.aspect)};
const tgt=V(0,0,0);function place(){const k=Math.min(2,Math.floor(S.p)),d=Math.exp(mix(Math.log(fd(k)),Math.log(fd(k+1)),sm(0,1,S.p-k)*.6+(S.p-k)*.4)+C.z),c=U.uC.value;tgt.set(RD(0)*sm(0,.5,c)*(1-sm(.3,1,c)),0,0);if(c<.001)tgt.set(0,0,0);tgt.applyMatrix4(root.matrixWorld);
 cam.position.set(tgt.x+d*Math.sin(C.az)*Math.cos(C.el),tgt.y+d*Math.sin(C.el),tgt.z+d*Math.cos(C.az)*Math.cos(C.el));cam.near=d*.04;cam.far=d*12+2500;cam.updateProjectionMatrix();cam.lookAt(tgt);
 const w=d*tg*1.35;sun.target.position.copy(tgt);sun.position.copy(tgt).add(V(-.9,1.5,1.6).multiplyScalar(w*2));Object.assign(sun.shadow.camera,{left:-w*cam.aspect,right:w*cam.aspect,top:w*1.2,bottom:-w*1.2,near:w*.5,far:w*9});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0012;sun.shadow.normalBias=.0;
 const vis=sm(190,420,d);nuc.material.uniforms.o.value=vis;cell.material.uniforms.o.value=sm(420,1500,d);nuc.visible=deco.visible=vis>.01;cell.visible=d>430;cmat.opacity=vis;omat.opacity=sm(500,1300,d);
 /* chỉ vẽ số hạt nằm trong khung nhìn */
 const n=S.p>2.02?NB:Math.min(NB,Math.ceil(d*tg*cam.aspect*2.6/step())+4),m=Math.max(0,(n-WIN)*2);gc.instanceCount=gB.instanceCount=Math.min(far.length,m)}
function size(){const b=$('stage').getBoundingClientRect();if(!b.width||!b.height)return;const ch=chua(),low=($('low').hidden||$('dock').hidden?0:$('dock').offsetHeight)+ch.day,vh=b.height-low-ch.dinh;R.setPixelRatio(ratio);R.setSize(b.width,b.height,false);cam.aspect=b.width/vh;cam.setViewOffset(b.width,vh,0,-ch.dinh,b.width,b.height);dirty=true}
const ro=new ResizeObserver(size);ro.observe($('stage'));
const zoom=k=>{G.z=cl(G.z+k,-1.1,1.6);dirty=true},orbit=(x,y)=>{G.az-=x;G.el=cl(G.el+y,-1.3,1.3);dirty=true};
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
const lift=(v,y)=>v.add(V(0,y,0));
const PARTS={dna:['DNA','DNA','/ˌdiː.en ˈeɪ/',()=>[-.13,-.2,-.07].map(t=>at(t,1))],pair:['base pair','cặp base','/ˈbeɪs ˌpeə/',()=>[at(-.012,1)]],histone:['histone protein','protein histone','/ˈhɪs.təʊn ˌprəʊ.tiːn/',()=>[0,1,-1].map(i=>at(i,0))],fibre:['chromatin fibre','sợi nhiễm sắc','/ˈkrəʊ.mə.tɪn ˌfaɪ.bə/',()=>[-12,-20,-5,14].map(i=>at(i,0))],chrom:['chromosome','nhiễm sắc thể','/ˈkrəʊ.mə.səʊm/',()=>[V(0,-24,0),V(0,30,0)]],sis:['sister chromatids','hai chromatid chị em','/ˌsɪs.tə ˈkrəʊ.mə.tɪdz/',()=>[V(-13,-30,0),V(13,-30,0)]],cen:['centromere','tâm động','/ˈsen.trə.mɪə/',()=>[V(0,YC,4)]],gene:['gene','gene, một đoạn DNA','/dʒiːn/',()=>S.p<.5?[at(.1,1),at(.16,1)]:S.p<1.5?[at(1,1),at(2,1)]:S.p<2.5?[at(20,0),at(12,0)]:[at(52,0),at(62,0)]],nuc:['nucleus','nhân tế bào','/ˈnjuː.kli.əs/',()=>[V(20,95,-20)]]};
const avail=()=>{const p=S.p;return p<.5?['dna','pair',...(S.gene?['gene']:[])]:p<1.5?['histone','dna',...(S.gene?['gene']:[])]:p<2.5?['fibre','histone',...(S.gene?['gene']:[])]:['chrom',...(S.e>.5?['sis']:[]),'cen',...(S.gene?['gene']:[]),'nuc']};
let sel=null,keepZ=null;const v2=V(0,0,0),scr=v=>{const b=$('stage').getBoundingClientRect();v2.copy(v).project(cam);return[(v2.x+1)/2*b.width,(1-v2.y)/2*b.height]};
function name(k){if(keepZ!==null){G.z=keepZ;keepZ=null}if(!k){sel=null;$('lab').hidden=true;dirty=true;return}sel=k;if(k==='nuc'){keepZ=G.z;G.z=1.25}const p=PARTS[k];$('lE').textContent=p[0];$('lV').textContent=p[1];$('lI').textContent=p[2];$('lab').hidden=false;say(['w_'+k]);dirty=true}
$('names').onclick=()=>{stopPlay();const a=avail();name(a[(a.indexOf(sel)+1)%a.length])};
function tap(e){const b=$('stage').getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let best=null,bd=110;for(const k of avail()){if(k==='nuc')continue;for(const a of PARTS[k][3]()){const s=scr(a),d=Math.hypot(s[0]-x,s[1]-y);if(d<bd){bd=d;best=k}}}name(best)}
function label(){if(!sel)return;if(!avail().includes(sel)){name(null);return}const l=$('lab'),b=$('stage').getBoundingClientRect(),[X,Y]=scr(PARTS[sel][3]()[0]),w=l.offsetWidth,h=l.offsetHeight,x=cl(X-w/2,8,b.width-w-8),y=Math.max(nho()?130:62,Y-h-16);l.style.transform='translate('+x+'px,'+y+'px)';l.style.setProperty('--tip',cl(X-x,20,w-20)+'px')}

/* ---------- Giọng đọc và phụ đề ---------- */
const au=new Audio();let queue=[],after=null,tm=0;
let dangDoc=false;function next(){clearTimeout(tm);const k=queue.shift();dangDoc=!!k;if(!k){$('sub').hidden=true;const f=after;after=null;f&&f();return}
 $('subt').textContent=WORDS[k];$('sub').hidden=!S.cc||!!intro||/^(w_|e_|v_|fin|kp|nv\d)/.test(k);const wait=()=>{tm=setTimeout(next,1300+WORDS[k].length*58)};if(!S.sound){wait();return}if(!VOICE[k]){wait();return}
 au.src=VOICE[k];au.play().catch(e=>{if(e.name!=='AbortError')wait()})}
au.onended=()=>{tm=setTimeout(next,220)};
function hush(){dangDoc=false;clearTimeout(tm);au.pause();queue=[];after=null;$('sub').hidden=true}
function say(l,f){hush();queue=[...l];after=f||null;next()}

/* ---------- Chuyển động ---------- */
function to(keys,f){/* keys: [{p,e,d}] chạy nối tiếp */if(calm){for(const k of keys)Object.assign(S,k.p===undefined?{}:{p:k.p},k.e===undefined?{}:{e:k.e});tween=null;dirty=true;f&&f();return}tween={q:[...keys],f,t:0,a:null}}
function loop(ms){requestAnimationFrame(loop);const raw=(ms-last)/1000||0,dt=Math.min(.05,raw);last=ms;let mov=false;
 for(const k in C){const d=G[k]-C[k];if(Math.abs(d)>.0004){C[k]+=d*(1-Math.exp(-dt*(intro?2.2:8)));mov=true}else C[k]=G[k]}
 if(tween){const k=tween.q[0];if(!tween.a){tween.a={p:S.p,e:S.e};tween.t=0}tween.t+=Math.min(.12,raw)/k.d;const u=cl(tween.t),z=u*u*u*(u*(6*u-15)+10);if(k.p!==undefined)S.p=mix(tween.a.p,k.p,z);if(k.e!==undefined)S.e=mix(tween.a.e,k.e,z);mov=true;if(u>=1){tween.q.shift();tween.a=null;if(!tween.q.length){const f=tween.f;tween=null;f&&f()}}}
 if(!S.begun&&!calm){G.az+=dt*.12;mov=true}
 if(!mov&&!dirty)return;dirty=false;
 if(mov&&raw<.5){slow+=raw;if(++frames===40){if(slow/40>.034){if(ratio>1){ratio=Math.max(1,ratio-.5);size()}else if(sun.castShadow)sun.castShadow=false}slow=frames=0}}
 shape();place();R.render(sc,cam);label();tranh();if(!$('low').hidden){$('bar').style.width=100*step()/(LW+LK)+'%';if(document.activeElement!==$('pk')||tween)$('pk').value=S.p;$('leg').style.visibility=S.p<.6?'visible':'hidden'}}
const tt=thanh($('pk'));$('pk').oninput=e=>{stopPlay();hush();tween=null;goal=null;S.p=+e.target.value;dirty=true;if(Math.abs(S.e-S.dup)>.001)to([{e:S.dup,d:.9}])};$('pk').onchange=()=>{if(S.step===1&&!S.sum)to([{p:Math.min(3,S.pos),e:S.dup,d:1.2}]);else if(S.step===3){const r=Math.round(S.p);if(Math.abs(S.p-r)<(tt.tay?.1:.02)){to([{p:r,e:S.dup,d:Math.abs(S.e-S.dup)>.001?.9:.4}]);say([r===3&&S.dup?'g4':'g'+r])}}};

/* phản hồi đúng, sai: màu, dấu, chữ, âm báo và tiếng Anh ngắn */
let ac=null;function ding(ok){if(!S.sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();(ok===2?[720]:ok?[523,659,784,1047]:[247,185]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*(ok?.09:.2);o.type=ok?'sine':'triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.32)})}catch(e){}}
const PR=[['Excellent!','Tuyệt vời!'],['Well done!','Giỏi lắm!'],['Great job!','Làm tốt lắm!']],EN2=[['Good try!'],['Almost!']];let nY=0,nN=0;
function fb(ok,t,ks=[]){const n=ok?nY++%3:nN++%2,w=(ok?PR:EN2)[n];const f=$('fb');f.className='fb '+(ok?'ok':'no');f.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="'+(ok?'#0b8a63':'#d5460f')+'"/><path stroke="#fff" d="'+(ok?'M7 12.5l3.4 3.4L17 9':'M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4')+'"/></svg><b><span lang="en">'+w[0]+'</span> '+(ok?w[1]:'Chưa đúng')+'</b><span>'+t+'</span>';ding(ok);hush();const s0=S.pos;tm=setTimeout(()=>{if(S.pos===s0)say([(ok?'e_y':'e_n')+n,ok?'v_y'+n:'v_n',...ks])},ok?520:480)}

/* ---------- Màn hình học ---------- */
const ico=k=>'<svg viewBox="0 0 64 48" fill="none" stroke-linecap="round" stroke-width="5" aria-hidden="true"><path stroke="var(--key)" d="'+['M5 24H18M27 24H38M47 24H59','M4 24c6-26 12-26 12 0s6 26 6 0 6-26 6 0 6 26 6 0 6-26 6 0 6 26 6 0 4-18 12 0','M20 24H44'][k]+'"/>'+(k===0?'<path stroke="var(--dim)" stroke-width="3" d="M22 12L23 36M42 12L43 36"/>':k===2?'<path stroke="var(--dim)" stroke-width="3" d="M3 24H12M8 19l5 5-5 5M61 24H52M56 19l-5 5 5 5"/>':'')+'</svg>';
const head=(k,v,n='')=>'<div class="head"><h2 class="k" lang="en">'+k+'</h2><p class="v">'+v+'</p>'+(n?'<p class="n">'+n+'</p>':'')+'</div>';
const SEN=['DNA wraps','around histone proteins','and coils many times.','This packs long DNA','into a small chromosome.'],MIX=[3,1,4,0,2],LV=[['DNA','Sợi DNA duỗi thẳng'],['Histone','DNA quấn quanh hạt histone'],['Chromatin fibre','Sợi nhiễm sắc'],['Chromosome','Nhiễm sắc thể'],['Sister chromatids','DNA đã nhân đôi']];
function chrome(){$('app').classList.toggle('wide',!S.begun||!!intro);$('low').hidden=!S.begun||!!intro;$('app').dataset.b=S.step;$('dock').hidden=S.step===0||nho()&&S.step<3;$('bk').hidden=$('top').hidden=!S.begun||!!intro;document.querySelectorAll('#steps button').forEach(b=>+b.dataset.s===S.step?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));size()}
let goal=null;
/* Cuộn từ đầu: duỗi nhanh về DNA, rồi dừng ở từng mức và gọi tên trên mô hình */
let playing=false,pt=0;
function big(k){const b=$('big');if(k===null){b.hidden=true;return}b.innerHTML='<div><p class="k" lang="en">'+LV[k][0]+'</p><p class="v">'+LV[k][1]+'</p></div>';b.hidden=false}
function stopPlay(){if(!playing)return;playing=false;hush();clearTimeout(pt);tween=null;goal=null;big(null);const b=$('pl');if(b){b.textContent='Cuộn từ đầu';b.className='go'}}
function startPlay(){name(null);playing=true;goal=3;$('pl').textContent='Dừng lại';$('pl').className='';ding(2);
 const lv=k=>{if(!playing)return;big(k);say([['w_dna','g0'],['w_histone','g1'],['w_fibre','g2'],['w_chrom',S.dup?'g4':'g3']][k],()=>{if(!playing)return;if(k===3){stopPlay();return}big(null);to([{p:k+1,d:2.4}],()=>lv(k+1))})};
 if(S.p>.01||Math.abs(S.e-S.dup)>.001)to([{p:0,e:S.dup,d:S.p>1?1.5:.7}],()=>lv(0));else lv(0)}
/* mức sẽ dừng lại khi các chuyển động xong */
function dupTo(v,f){stopPlay();const end=tween&&goal!==null?goal:S.p;S.dup=v;const q=[];if(S.p>1.02)q.push({p:1,d:2.4});if(Math.abs(S.e-v)>.001)q.push({e:v,d:1.7});if(end>1.02||Math.abs(end-S.p)>.01)q.push({p:end,d:end>1.02?3.4:1});goal=end;if(q.length)to(q,()=>{goal=null;f&&f()});else f&&f()}
function go(n){stopPlay();S.step=n;name(null);tween=null;hush();chrome();const s=$('scr');
 if(n===0){S.e=S.dup=0;to([{p:0,d:1.6}]);s.innerHTML=head('How does long DNA fit in a tiny nucleus?','DNA rất dài nằm gọn trong nhân rất nhỏ bằng cách nào?')+'<div class="opts">'+['Bị cắt ngắn','Cuộn xoắn lại','Tự co lại'].map((t,i)=>'<button class="o" data-p="'+i+'" aria-pressed="'+(S.pred===i)+'">'+ico(i)+t+'</button>').join('')+'</div><button class="go" id="nx"'+(S.pred<0?' disabled':'')+'>Xem thử</button>';say(['pred','e_pred']);$('nx').onclick=()=>{S.pos=0;S.sum=false;go(1)}}
 if(n===1)S.sum?summary():obs();
 if(n===2){sen();if(S.order.length<5)say(['exp'])}
 if(n===3){s.innerHTML=head('Try it yourself','Tự khám phá',NHV.chu())+'<div class="opts"><button class="o" id="tg" aria-pressed="'+S.gene+'">Tô sáng gene</button><button class="o" id="td" aria-pressed="'+!!S.dup+'">Nhân đôi DNA</button></div><button class="go" id="pl">Cuộn từ đầu</button>';
  say(NHV.doc());$('tg').onclick=()=>{S.gene=!S.gene;$('tg').setAttribute('aria-pressed',S.gene);ding(2);dirty=true;if(!playing)say([S.gene?'gen1':'gen0'])};$('td').onclick=()=>{const v=S.dup?0:1;$('td').setAttribute('aria-pressed',!!v);ding(2);dupTo(v);say([v?'doi1':'doi0'])};$('pl').onclick=()=>playing?stopPlay():startPlay();
  goal=null;const P=Math.round(S.p);if(Math.abs(S.p-P)>.01||Math.abs(S.e-S.dup)>.01)to([{p:P,e:S.dup,d:.9}])}}
const HINT=[['Em nhìn thước Độ dài: đang đầy hay ngắn?'],['So thước Độ dài với lúc trước nhé.','Em dò theo sợi: có chỗ nào hở không?'],['So thước Độ dài với lúc trước nhé.','Kéo thanh Duỗi thử xem, sợi có rời ra không?'],['Thước Độ dài còn lại bao nhiêu?','Kéo thanh Duỗi thử xem, sợi có rời ra không?'],['Kéo thanh Duỗi rồi đếm số sợi nhé.']],YES=[['Sợi đang duỗi thẳng.'],['Sợi quấn vào hạt nên ngắn lại.','DNA vẫn là một sợi liền.'],['Chuỗi hạt cuộn lại thành sợi dày.','DNA vẫn là một sợi liền.'],['Cuộn thêm nhiều mức nên rất gọn.','DNA vẫn là một sợi liền.'],['Mỗi chromatid có một phân tử DNA.']];
function obs(){const k=S.pos;S.ans=[-1,-1];const q=k===4?[['Có mấy phân tử DNA?',['1','2'],1]]:[['Sợi trông thế nào?',['Mảnh và dài','Dày, ngắn hơn'],k?1:0],...(k?[['DNA có bị đứt không?',['Vẫn liền','Bị đứt'],0]]:[])];S.q=q.map(x=>x[2]);
 $('scr').innerHTML='<div class="dots" role="img" aria-label="Mức '+(k+1)+' trên 5">'+[0,1,2,3,4].map(i=>'<i class="'+(i<k?'done':i===k?'on':'')+'"></i>').join('')+'</div>'+head(...LV[k])+q.map((x,c)=>'<div class="q" id="q'+c+'"'+(c?' style="visibility:hidden"':'')+'><p class="v">'+x[0]+'</p><div class="two">'+x[1].map((t,v)=>'<button data-c="'+c+'" data-v="'+v+'" disabled>'+t+'</button>').join('')+'</div></div>').join('')+'<div class="fb" id="fb" role="status"></div><button class="go" id="nx" style="visibility:hidden">Tiếp</button>';$('nx').onclick=()=>{if(S.pos<4){S.pos++;obs()}else summary()};
 const on=()=>{if(S.step===1&&!S.sum)document.querySelectorAll('[data-c]').forEach(b=>b.disabled=false)};if(k<4){S.e=S.dup=0;to([{p:k,d:k?3.4:1.2}],()=>{on();say(['o'+k])})}else{say(['o4']);dupTo(1,on)}}
function summary(){S.sum=true;$('scr').innerHTML='<div class="big"><div>'+ico(1)+'<p><b class="k" lang="en">Coils, not cuts</b><span class="v">Cuộn xoắn, không bị cắt</span></p></div></div><p class="n">'+['Dự đoán của em khác với quan sát: sợi vẫn liền.','Em đã dự đoán đúng.','DNA không tự co lại. Sợi quấn quanh histone rồi cuộn xoắn.'][Math.max(0,S.pred)]+'</p><button class="go" id="nx">Giải thích vì sao</button>';$('nx').onclick=()=>{S.order=[];go(2)};say(['sum'])}
function sen(){const done=S.order.length===5;
 if(done){$('scr').innerHTML='<div class="row"><img src="../../img/hinh/chuc-mung.webp" alt="" width="92" height="92"></div>'+head(SEN.join(' '),'DNA liên kết với protein histone tạo thành sợi nhiễm sắc. Sợi nhiễm sắc cuộn xoắn qua nhiều mức độ, tạo nên nhiễm sắc thể.')+'<div class="row"><button id="re">Nghe lại</button><button class="go" id="nx">Tự khám phá</button></div>';$('scr').querySelector('.k').style.fontSize='25px';$('re').onclick=()=>say(['e_fin']);$('nx').onclick=()=>go(3);say(['e_fin','fin']);if(!calm&&!S.dup)to([{p:0,d:2},{p:1,d:3},{p:2,d:3},{p:3,d:3.4}]);return}
 $('scr').innerHTML=head('Why?','Ghép thành câu giải thích')+'<div class="slot" aria-label="Câu của em">'+S.order.map(i=>'<button data-i="'+i+'" lang="en">'+SEN[i]+'</button>').join('')+'</div><div class="bank">'+MIX.filter(i=>!S.order.includes(i)).map(i=>'<button data-i="'+i+'" lang="en">'+SEN[i]+'</button>').join('')+'</div><p class="n" id="tip" role="status">'+(S.order.length?'':'Chạm các cụm từ theo đúng thứ tự.')+'</p>'}
$('scr').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.p){S.pred=+d.p;document.querySelectorAll('.o').forEach(x=>x.setAttribute('aria-pressed',x===b));$('nx').disabled=false;$('nx').className='go';void $('nx').offsetWidth;$('nx').className='go hot';$('nx').textContent='Xem em đoán đúng không';ding(2);say(['chon'])}
 if(d.c){const c=+d.c,L=S.q.length-1;if(S.ans[c]===S.q[c])return;if(+d.v!==S.q[c]){b.className='';void b.offsetWidth;b.className='bad';fb(false,HINT[S.pos][c],['h'+S.pos+c]);return}b.className='good';S.ans[c]=+d.v;fb(true,YES[S.pos][c],['y'+S.pos+c,c<L?'q'+S.pos+(c+1):'tiep']);b.parentNode.querySelectorAll('button').forEach(x=>{if(x!==b){x.className='';x.disabled=true}});
  if(c<L){$('q1').style.visibility='visible';$('q1').querySelector('button').focus({preventScroll:true})}else{$('nx').style.visibility='visible';$('nx').focus({preventScroll:true})}}
 if(d.i){const i=+d.i;if(b.parentNode.className==='slot'){S.order=S.order.filter(x=>x<i);sen()}else if(i===S.order.length){ding(2);S.order.push(i);sen();const f=$('scr').querySelector('.bank button');f&&f.focus({preventScroll:true})}else{ding(0);say(['s_no']);b.animate&&!calm&&b.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],260);$('tip').textContent=['Bắt đầu: DNA làm gì?','Quấn quanh cái gì?','Rồi sao nữa?','Kết quả là gì?','Xếp gọn vào đâu?'][S.order.length]}}};
$('steps').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.s;if(n===1){S.pos=0;S.sum=false}if(n===2)S.order=[];go(n)};
const SHOT=[['w_cell','i1','Cell','Tế bào',2.75],['w_nuc','i2','Nucleus','Nhân tế bào',1.3],['w_chrom','i3','Chromosome','Nhiễm sắc thể',0],['w_dna','i4','DNA','Sợi DNA mảnh và rất dài',0]];
function runIntro(){stopPlay();hush();name(null);S.p=3;S.e=1;intro={n:-1};$('cap').hidden=false;chrome();shot(0,true)}
function shot(n,cut){if(!intro)return;if(n>3){done();return}const s=SHOT[n];intro.n=n;Object.assign(G,HOME,{z:s[4]});if(cut)Object.assign(C,G);if(n===2)to([{e:0,d:.01}]);if(n===3)to([{p:0,d:4.6}]);$('cE').textContent=s[2];$('cV').textContent=s[3];let ok=0;const nx=()=>{if(++ok===2)shot(n+1)};say([s[0],s[1]],nx);setTimeout(nx,n===3?5200:3000)}
function done(){hush();intro=null;tween=null;S.e=S.dup=0;$('cap').hidden=true;Object.assign(G,HOME);go(S.step)}
$('skip').onclick=done;$('begin').onclick=()=>{S.begun=true;$('start').hidden=true;Object.assign(G,HOME);if(calm)go(0);else runIntro()};
const sicon=()=>{$('snd').setAttribute('aria-pressed',S.sound);$('snd').innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>'+(S.sound?'<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')+'</svg>'};
$('snd').onclick=()=>{S.sound=!S.sound;sicon();if(!S.sound&&dangDoc){au.pause();clearTimeout(tm);tm=setTimeout(next,1500)}};$('cc').onclick=()=>{S.cc=!S.cc;$('cc').setAttribute('aria-pressed',S.cc);if(!S.cc)$('sub').hidden=true};
$('inf').onclick=()=>{hush();$('dlg').showModal()};$('close').onclick=()=>$('dlg').close();$('again').onclick=()=>{$('dlg').close();runIntro()};
function start(d){if(d&&d.begun){Object.assign(S,d);$('start').hidden=true}else S.p=1.0;sicon();$('cc').setAttribute('aria-pressed',S.cc);if(S.begun)go(S.step);else chrome();requestAnimationFrame(loop)}
const gan=r=>Math.abs(S.p-r)<.1&&!tween&&!playing;const NHV=nhiemVu([[()=>gan(1),'Kéo tới lúc DNA quấn quanh hạt histone.'],[()=>gan(3),'Cuộn sợi thật gọn thành nhiễm sắc thể.'],[()=>S.dup&&S.e>.9&&gan(3),'Làm ra nhiễm sắc thể có hai chromatid.']],{can:{2:'#td'},mo:()=>S.step===3&&S.begun&&!intro&&!playing,ban:()=>dangDoc,say,ding});
start({});veBai($('bk'),{42:181});
window.__d={NHV,sel:()=>sel,nhe,get tween(){return !!tween},get playing(){return playing},S,G,C,U,at,frame:(p,e=0)=>{tween=null;S.p=p;S.e=e;dirty=true}};

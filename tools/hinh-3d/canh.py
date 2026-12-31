from lib import *
import os,time,sys
M=lambda n,c,**k: mat(n,c,**k)
def star(c,s,e=(0,0,0),col='#ffc21a'):
    P=[((1 if i%2==0 else .56)*math.sin(i*math.pi/5),(1 if i%2==0 else .56)*math.cos(i*math.pi/5)) for i in range(10)]
    return poly(P,.12,M('sao',col,rough=.25,sss=.1,coat=.6),c,e,.13,s)
def heart(c,s,e=(0,0,0),col='#ff3b57'):
    def f(P):
        q=(P-V(c))@rotm(e)/s;x=np.sqrt(q[...,0]**2+.006);z=q[...,2]
        a=np.linalg.norm(np.stack([x-.36,q[...,1]*1.25,z-.25],-1),axis=-1)-.44;b=cap(np.stack([x,q[...,1]*1.25,z],-1),(.34,0,.15),(0,0,-.62),.40,.07);return smin(a,b,.12)*s
    return mesh(f,V(c)-1.3*s,V(c)+1.3*s,.03*s*1.4,'tim',M('tim'+col,col,rough=.22,sss=.2,coat=.7))
def sun(c,s):
    m=M('mt','#ffc21a',rough=.3,sss=.2,coat=.5);sph(c,.36*s,m,(1,.6,1));m2=M('mt2','#ff9d1c',rough=.3,coat=.5)
    for i in range(8): a=i*math.pi/4;tube([(c[0]+s*.52*math.cos(a),c[1],c[2]+s*.52*math.sin(a)),(c[0]+s*.66*math.cos(a),c[1],c[2]+s*.66*math.sin(a))],.065*s,m2)
def bubble(c,s,col,t=None,tc='#ffffff',tick=False):
    m=M('bb',col,rough=.3,sss=.1,coat=.5);P=[]
    for (x,z,a0) in((.55,.32,0),(-.55,.32,90),(-.55,-.32,180),(.55,-.32,270)):
        for k in range(9): a=math.radians(a0+k*90/8);P.append((x+.22*math.cos(a),z+.22*math.sin(a)))
        if a0==180: P+=[(-.42,-.54),(-.50,-.86),(-.10,-.54)]
    poly(P,.12,m,c,(0,0,0),.08,s);f=(c[0],c[1]-.17,c[2])
    if t: text(t,M('bt',tc,rough=.3),f,1.05*s,d=.05)
    if tick: tube([(f[0]-.30*s,f[1]-.03,f[2]),(f[0]-.08*s,f[1]-.03,f[2]-.22*s),(f[0]+.34*s,f[1]-.03,f[2]+.26*s)],.075*s,M('bt',tc,rough=.3)).data.splines[0].order_u=2
def hoi(c,s,col):
    m=M('hoi'+col,col,rough=.22,sss=.1,coat=.7);P=[(c[0]+s*x,c[1],c[2]+s*z) for x,z in((-.34,.42),(-.30,.72),(0,.86),(.30,.72),(.36,.44),(.18,.20),(0,.06),(0,-.14))]
    tube(P,.125*s,m);sph((c[0],c[1],c[2]-.48*s),.15*s,m)
def flask(c,s,col,e=(0,0,0)):
    O=[];g=M('kinhbinh','#dff4ff',rough=.05,coat=1,trans=.92);q=M('dd',col,rough=.2,sss=.2,coat=.8,emit=.55);T=lambda v:tuple(V(c)+np.array(Euler([math.radians(x) for x in e]).to_matrix())@(V(v)*s))
    prof=[(0,0),(.44,0),(.52,.05),(.50,.14),(.17,.72),(.16,1.08),(.21,1.12),(.21,1.17),(.13,1.17),(.12,.74),(.45,.12),(.42,.05),(0,.05)]
    def lathe(p,m):
        N=72;vs=[(r*math.cos(2*math.pi*j/N),r*math.sin(2*math.pi*j/N),z) for r,z in p for j in range(N)];fs=[(i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j) for i in range(len(p)-1) for j in range(N)]
        me=bpy.data.meshes.new('l');me.from_pydata([T(v) for v in vs],[],fs);ob=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(ob);me.materials.append(m);me.shade_smooth();return ob
    lathe(prof,g);lathe([(0,.055),(.41,.055),(.44,.12),(.30,.38),(0,.38)],q)
    for x,z,r in((-.16,.24,.06),(.12,.30,.045),(.05,.15,.05)): sph(T((x,-.36+.5*z,z)),r*s,M('bot','#ffffff',rough=.1,emit=.4))
    return T
def setsq(c,s,e=(0,0,0)):
    m=M('eke','#ffbe1a',rough=.3,sss=.1,coat=.5);A=[(-.5,-.6),(.75,-.6),(-.5,.95)];B=[(-.24,-.36),(.24,-.36),(-.24,.26)];o=poly(A,.08,m,c,e,.05,s,(B[::-1],))
    R=np.array(Euler([math.radians(x) for x in e]).to_matrix());d=M('vach','#a85c00')
    for z in np.arange(-.40,.62,.17): p=V([-.47,-.10,z])*s;q=V([-.36,-.10,z])*s;tube([tuple(V(c)+R@p),tuple(V(c)+R@q)],.018*s,d)
def book(c,s):
    b=M('bia','#ff7a1f',rough=.4,coat=.3);w=M('giay','#fffdf6',rough=.7,coat=0);k=M('dong','#7db7dd',rough=.6)
    for q in(-1,1):
        box((c[0]+q*.50*s,c[1]+.03,c[2]),(1.02*s,.07,1.18*s),b,(-14,0,q*16),.04);box((c[0]+q*.48*s,c[1]-.07,c[2]+.02),(.92*s,.12,1.04*s),w,(-14,0,q*16),.04)
        for i in range(4):
            z=c[2]+(.30-.2*i)*s;y=c[1]-.15-(z-c[2])*-.25;tube([(c[0]+q*.16*s,y-.0,z),(c[0]+q*(.78 if i<3 else .5)*s,y-.17,z)],.02,k)
def laptop(c,s):
    d=M('may','#33506e',rough=.35,coat=.5);sc=M('man','#8fe0ff',rough=.2,coat=.8,emit=.35);g=M('de','#b9cbd9',rough=.3,coat=.4)
    box(c,(1.5*s,.09,1.0*s),d,(-10,0,0),.05);box((c[0],c[1]-.052,c[2]),(1.32*s,.03,.82*s),sc,(-10,0,0),.02);box((c[0],c[1]-.18,c[2]-.56*s),(1.66*s,.55*s,.09),g,(4,0,0),.04)
    k=M('kt','#0f5fae');tube([(c[0]-.42*s,c[1]-.10,c[2]+.22*s),(c[0]-.20*s,c[1]-.09,c[2]+.04*s),(c[0]-.42*s,c[1]-.06,c[2]-.14*s)],.045*s,k).data.splines[0].order_u=2;tube([(c[0]-.05*s,c[1]-.06,c[2]-.15*s),(c[0]+.34*s,c[1]-.06,c[2]-.15*s)],.045*s,k)
def ball(c,r):
    sph(c,r,M('bong','#ffffff',rough=.3,coat=.6));k=M('den','#22364a',rough=.35,coat=.5);t=(1+5**.5)/2
    R=rotm((12,8,5))
    for v in [(0,s*1,q*t) for s in(-1,1) for q in(-1,1)]+[(s*1,q*t,0) for s in(-1,1) for q in(-1,1)]+[(q*t,0,s*1) for s in(-1,1) for q in(-1,1)]:
        n=R@(V(v)/np.linalg.norm(v));e=Vector(n).to_track_quat('Z','Y').to_euler();bpy.ops.mesh.primitive_cone_add(vertices=5,radius1=r*.37,radius2=r*.34,depth=r*.14,location=V(c)+n*r*.945,rotation=e);o=add(k);b=o.modifiers.new('b','BEVEL');b.width=r*.05;b.segments=4
def house(c,s):
    box((c[0],c[1],c[2]),(1.0*s,.7*s,.8*s),M('tuong','#fff0cf',rough=.5),(0,0,-14),.05);poly([(-.78,0),(.78,0),(0,.72)],.95*s,M('mai','#ff6a2b',rough=.35,coat=.4),(c[0],c[1],c[2]+.38*s),(0,0,-14),.07,s);box((c[0]-.10*s,c[1]-.36*s,c[2]-.12*s),(.28*s,.08,.5*s),M('cua','#2b8fe0',rough=.4),(0,0,-14),.03)
def spark(cs,col): 
    for a,b in cs: tube([a,b],.05,M('tia'+col,col,rough=.3,coat=.5))
def kinhbh():
    m=M('gong','#ff8a1f',rough=.3,coat=.6);g=M('trong','#c9f3ff',rough=.02,coat=1,trans=.97);P=[]
    for (x,z,a0) in((.66,.16,0),(-.66,.16,90),(-.66,-.16,180),(.66,-.16,270)):
        for k in range(9): a=math.radians(a0+k*90/8);P.append((x+.24*math.cos(a),z+.24*math.sin(a)))
    f=lambda q:(q[0],-1.20+.42*q[0]**2,1.43+q[1]*1.18);
    tube([f(q) for q in P]+[f(P[0])],.06,m)
from bach_tuoc import dung
A0,B0=(-.86,-.2,1.0),(.86,-.2,1.0)
UPR=[B0,(1.45,-.3,.90),(1.55,-.35,1.80)];UPL=[A0,(-1.45,-.3,.90),(-1.55,-.35,1.80)]
HIPR=[B0,(1.62,-.25,.98),(1.02,-.62,.66)];HIPL=[A0,(-1.62,-.25,.98),(-1.02,-.62,.66)]
OMR=[B0,(1.45,-.75,.62),(.74,-1.22,.62)];OML=[A0,(-1.45,-.75,.62),(-.74,-1.22,.62)]
XR=[B0,(1.30,-.45,.72),(1.42,-.70,.46)];XL=[A0,(-1.30,-.45,.72),(-1.42,-.70,.46)]
E=lambda **k:dict(dict(mieng='ha',nghieng=(0,4,-3),vay=(12,20),may=((.50,8),(.52,10)),L=HIPL,R=UPR),**k)     # hoc sinh: khan do
T=lambda **k:E(**dict(dict(khan=False,kinh=True),**k))                                                      # giao vien: kinh, no xanh
def bong(c,col,k): return lambda:bubble(c,k,col)
C={
 'linhvat':(E(),None),
 'em-chao':(E(L=UPL,R=HIPR,nghieng=(0,-4,3)),lambda:sun((1.72,.2,2.75),.62)),
 'chao':(T(L=UPL,R=HIPR,nghieng=(0,-4,3)),lambda:sun((1.72,.2,2.75),.62)),
 'trat-tu':(T(mieng='o',L=XL,R=XR,nhin=(.25,.2)),lambda:(bubble((1.62,-.1,2.72),.76,'#8b5cf6'),text('Shh',M('sh','#ffffff',rough=.3),(1.62,-.32,2.74),.56,d=.02))),
 'mo-sach':(T(mieng='cuoi',nhin=(0,-.45),L=[A0,(-1.45,-.7,.7),(-1.02,-1.35,.40)],R=[B0,(1.45,-.7,.7),(1.02,-1.35,.40)],nghieng=(0,0,0)),lambda:book((0,-1.72,.30),.92)),
 'hoi':(T(mieng='cuoi',nhin=(.40,.5),R=HIPR,L=UPL),lambda:(bubble((1.60,-.1,2.72),.70,'#ff9b1f'),hoi((1.60,-.34,2.68),.48,'#ffffff'))),
 'khen-ngoi':(T(mat='cuoi',mieng='to',L=HIPL,R=UPR),lambda:(star((-1.55,-.1,2.55),.42,(0,12,0)),spark([((-1.98,0,2.05),(-2.22,0,2.12)),((-1.05,0,2.98),(-1.05,0,3.22))],'#2f7df0'))),
 've':(T(mat='cuoi',L=UPL,R=HIPR),lambda:house((1.72,.2,2.55),.78)),
 'xin-phep':(E(mieng='o',nhin=(0,.3),L=[A0,(-1.35,-.3,1.1),(-1.40,-.3,2.25)],R=XR),lambda:spark([((-1.72,-.2,2.62),(-1.92,-.2,2.80)),((-1.40,-.2,2.76),(-1.40,-.2,3.02)),((-1.86,-.2,2.30),(-2.12,-.2,2.36))],'#2f7df0')),
 'hoi-gv':(E(mieng='lech',nhin=(.40,.55),L=HIPL,R=OMR,may=((.48,0),(.62,8))),lambda:hoi((1.70,0,2.72),.78,'#8b5cf6')),
 'tra-loi':(E(L=UPL,R=HIPR),lambda:bubble((1.65,-.1,2.70),.68,'#2f7df0',tick=True)),
 'tin':(E(mieng='cuoi',nhin=(0,-.40),L=XL,R=XR,nghieng=(0,0,0)),lambda:laptop((0,-1.75,.36),.90)),
 'gv-tin':(T(mieng='cuoi',nhin=(0,-.40),L=XL,R=XR,nghieng=(0,0,0)),lambda:laptop((0,-1.75,.36),.90)),
 'toan':(E(L=UPL,R=[B0,(1.35,-.6,.8),(1.12,-1.05,.62)]),lambda:(setsq((1.42,-1.25,.62),.76,(0,8,0)),text('+',M('cong','#ff3b57',rough=.25,coat=.6),(1.75,0,2.62),1.05),text('÷',M('chia','#8b5cf6',rough=.25,coat=.6),(-.70,0,3.05),.8,(0,-10,0)))),
 'gv-toan':(T(L=UPL,R=[B0,(1.35,-.6,.8),(1.12,-1.05,.62)]),lambda:(setsq((1.42,-1.25,.62),.76,(0,8,0)),text('+',M('cong','#ff3b57',rough=.25,coat=.6),(1.75,0,2.62),1.05),text('÷',M('chia','#8b5cf6',rough=.25,coat=.6),(-.70,0,3.05),.8,(0,-10,0)))),
 'khtn':(E(L=HIPL,R=[B0,(1.35,-.6,.75),(1.18,-1.02,.62)]),lambda:(flask((1.42,-1.25,.02),.92,'#8b5cf6'),kinhbh(),[sph((1.42+a,-1.2,b+.06),q,M('bb%d'%i,'#b79bff',rough=.1,coat=1,sss=.2)) for i,(a,b,q) in enumerate(((.06,1.26,.10),(.22,1.54,.075),(.02,1.78,.055)))])),
 'gv-khtn':(T(L=UPL,R=[B0,(1.35,-.6,.75),(1.18,-1.02,.62)]),lambda:(flask((1.42,-1.25,.02),.92,'#23b0c0'),[sph((1.42+a,-1.2,b+.06),q,M('bg%d'%i,'#8fe6ee',rough=.1,coat=1,sss=.2)) for i,(a,b,q) in enumerate(((.06,1.26,.10),(.22,1.54,.075),(.02,1.78,.055)))])),
 'cam-on':(E(mat='cuoi',mieng='cuoi',L=OML,R=OMR,nghieng=(8,0,0)),lambda:(heart((0,-1.42,.62),.50),heart((1.60,0,2.65),.26,(0,14,0),'#ff8fa0'))),
 'co-gang':(E(mat=('mo','cuoi'),L=HIPL,R=[B0,(1.45,-.5,.75),(1.25,-1.0,1.40)]),lambda:heart((-1.55,0,2.60),.36,(0,-12,0))),
 'chuc-mung':(E(mat='cuoi',mieng='to',L=UPL,R=UPR,chan=1,nhay=.14,vay=(30,30),nghieng=(0,-3,0)),lambda:(star((-1.85,-.1,2.75),.25,(0,-18,0)),star((1.90,-.1,2.70),.28,(0,16,0)),spark([((-1.0,0,3.10),(-1.1,0,3.34)),((1.0,0,3.10),(1.1,0,3.34))],'#2f7df0'))),
 'ra-choi':(E(mat='cuoi',mieng='to',L=UPL,R=XR),lambda:ball((1.45,-1.15,.22),.46)),
 'suc-khoe':(E(mat='cuoi',mieng='cuoi',L=XL,R=XR,nghieng=(5,0,0),may=((.42,18),(.42,18))),lambda:(sph((-.02,-.40,2.42),.50,M('tui','#bfeaff',rough=.15,sss=.2,coat=1),(1.15,.75,.40),(34,0,0)),sph((-.02,-.22,2.66),.13,M('nap','#ff5a5a',rough=.3,coat=.5)),tube([(.16,-1.10,.98),(.74,-1.58,1.12)],.055,M('nk','#ffffff',rough=.2,coat=.8)),tube([(.62,-1.48,1.09),(.76,-1.60,1.125)],.066,M('nkd','#ff3030',rough=.2,coat=.8)))),
 '_n1':(E(mieng='ha',nhin=(.35,.1),L=HIPL,R=UPR),lambda:bubble((-1.05,.1,3.05),.62,'#ff9b1f')),
 '_n2':(E(mieng='cuoi',nhin=(-.35,-.1),L=XL,R=HIPR,khan=False),lambda:bubble((.95,.1,3.02),.62,'#2f7df0')),
 '_e1':(E(mat='cuoi',mieng='to',L=HIPL,R=UPR),None),
 '_e2':(E(mieng='ha',nhin=(-.3,0),L=UPL,R=HIPR,khan=False),lambda:star((1.25,0,2.95),.36,(0,10,0))),
}
def dna():
    A,B,R=M('a','#8b5cf6',rough=.25,sss=.1,coat=.6),M('b','#ff5f8f',rough=.25,sss=.1,coat=.6),M('r','#ffd04a',rough=.3,coat=.4);n=60
    f=lambda t,p:(.62*math.cos(t*4*math.pi*.75+p),.62*math.sin(t*4*math.pi*.75+p),2.6*t-.2)
    for m,p in((A,0),(B,math.pi)): tube([f(i/n,p) for i in range(n+1)],.13,m)
    for i in range(1,12): t=i/12;tube([f(t,0),f(t,math.pi)],.055,R)
def cap3(P,a,b,r): return cap(P,a,b,r,r)
def magnet():
    r=M('do','#f0322c',rough=.25,sss=.1,coat=.7);w=M('trang','#e6eef5',rough=.25,coat=.6,metal=.3)
    tube([(-.72,0,1.75)]+[(-.72*math.cos(a),0,.75-.78*math.sin(a)) for a in np.linspace(0,math.pi,15)]+[(.72,0,1.75)],.27,r)
    for s in(-1,1): cyl((s*.72,0,1.95),.285,.55,w,bev=.08)
    poly([(.12,.55),(-.28,-.05),(-.02,-.05),(-.14,-.58),(.30,.10),(.04,.10),(.26,.55)],.08,M('set','#ffc21a',rough=.25,coat=.6),(0,0,2.25),(0,0,0),.05,.85)
def bulb():
    g=M('kbong','#ffd34a',rough=.12,sss=.35,coat=1,emit=.25);mesh(lambda P:smin(np.linalg.norm(P-V([0,0,1.45]),axis=-1)-.88,cap(P,(0,0,1.0),(0,0,.42),.5,.40),.3),(-1.1,-1.1,-.1),(1.1,1.1,2.5),.025,'bong',g)
    m=M('ren','#9db4c6',rough=.25,metal=.6,coat=.4)
    for i in range(3): bpy.ops.mesh.primitive_torus_add(major_radius=.36-.02*i,minor_radius=.085,major_segments=64,location=(0,0,.12-.17*i));add(m).data.shade_smooth()
    sph((0,0,-.38),.20,M('day','#3b5368',rough=.4),(1,1,.6));r=M('tr','#ffab1a',rough=.3,coat=.5)
    for a in(10,50,130,170): a=math.radians(a);tube([(1.15*math.cos(a),0,1.5+1.12*math.sin(a)),(1.42*math.cos(a),0,1.5+1.36*math.sin(a))],.06,r)
def prism():
    T=[(-1.0,-.75),(1.0,-.75),(0,1.0)];Q=[]
    for i,(cx,cz) in enumerate(T):
        kx,kz=cx*.86,(cz-(-.17))*.86-.17;a0=(-150,-90+0,30)[i]
        a0=(150+90-60,-90,30-0)[i]
        for j in range(13): a=math.radians((150,-90,30)[i]+120*j/12);Q.append((kx+.11*math.cos(a),kz+.11*math.sin(a)))
    poly(Q,.7,M('lk','#9fe2ff',rough=.05,coat=1,trans=.25,sss=.0),(0,0,1.05),(0,0,-24),.07,1.0)
    tube([(-1.35,-.4,.94),(-.45,-.4,1.2)],.05,M('tia','#fff3b8',emit=.8))
    for i,c in enumerate(('#ff3d3d','#ff9a1f','#ffd91f','#2fc46b','#2f9bff','#8b5cf6')): poly([(0,.05),(1.0,.29),(1.0,.14),(0,-.02)],.05,M('m%d'%i,c,rough=.3,emit=.25),(.45,-.45,1.28-.055*i),(0,3+7.5*i*.9,0),.012)
def wind():
    w=M('canh','#ffffff',rough=.3,sss=.1,coat=.6);cyl((0,.1,.55),.10,2.0,M('tru','#c4d6e4',rough=.35,coat=.5),r2=.06);sph((0,0,1.6),.17,M('tam','#ff8a1f',rough=.3,coat=.6))
    for a in(90,210,330):
        a=math.radians(a);d=V([math.cos(a),0,math.sin(a)]);sph(tuple(V([0,-.04,1.6])+d*.62),1,w,(.52,.05,.14),(0,-math.degrees(a),0))
    sph((0,.1,-.55),1,M('co','#38c172',rough=.6,sss=.1),(1.35,.8,.32));sun((1.25,.5,2.35),.62)
def mol():
    b=M('tk','#b7c7d4',rough=.3,coat=.5);c=(0,0,1.2);sph(c,.58,M('C','#2f4a66',rough=.2,coat=.8))
    for p,r,k in(((-1.05,-.1,1.9),.42,'#ff3d3d'),((1.05,-.1,1.9),.42,'#2f9bff'),((.1,-.3,.0),.40,'#ffc21a')): tube([c,p],.11,b);sph(p,r,M('n'+k,k,rough=.2,sss=.1,coat=.8))
def globe():
    m=M('td','#2ba3f5',rough=.25,sss=.1,coat=.7,vc=True)
    rng=np.random.RandomState(4);W=rng.normal(size=(9,3))*2.0;ph=rng.rand(9)*6.28
    F=lambda n:sum(np.sin(n@W[i]+ph[i]) for i in range(9))
    def f(P): d=np.linalg.norm(P-V([0,0,1.1]),axis=-1);n=(P-V([0,0,1.1]))/(d[...,None]+1e-6);return d-1.08-.055*ss(.5,1.0,F(n))
    def col(v): n=(v-V([0,0,1.1]));n/=np.linalg.norm(n,axis=1)[:,None];k=ss(.6,.85,F(n))[:,None];c=lin('#1b8df0')+(lin('#35c46f')-lin('#1b8df0'))*k;i=ss(.90,.94,np.abs(n[:,2]))[:,None];return c+(lin('#ffffff')-c)*i
    mesh(f,(-1.25,-1.25,-.15),(1.25,1.25,2.35),.022,'td',m,col);w=M('may','#ffffff',rough=.6,sss=.2)
    for c,s in(((-.75,-1.0,1.55),.22),((.7,-1.05,.75),.2)):
        for dx,r in((-1,.7),(0,1),(1,.75)): sph((c[0]+dx*s*.95,c[1],c[2]),s*r,w)
def screen():
    d=M('vo','#2f4a66',rough=.3,coat=.6);box((0,0,1.35),(2.35,.16,1.55),d,bev=.08);box((0,-.09,1.38),(2.08,.04,1.26),M('mh','#c8f0ff',rough=.2,coat=.8,emit=.2),bev=.02);box((0,.05,.35),(.35,.12,.55),M('co2','#a9bfd0',rough=.3));box((0,0,.08),(1.1,.5,.09),M('co2','#a9bfd0',rough=.3),bev=.04)
    for x,z,w,c in((-.45,1.75,.8,'#ff8a1f'),(-.1,1.42,1.0,'#23b877'),(-.35,1.09,.6,'#8b5cf6')): box((x,-.15,z),(w,.09,.2),M('k'+c,c,rough=.3,coat=.5),bev=.04)
    sph((.72,-.15,1.75),.13,M('ch','#ffc21a',rough=.3))
D={'dien':bulb,'tu':magnet,'quang':prism,'nangluong':wind,'hoa':lambda:(flask((0,0,-.25),1.9,'#23c07c'),[sph((a,0,b),r,M('bh%d'%i,'#7fe8b8',rough=.1,coat=1,sss=.2)) for i,(a,b,r) in enumerate(((.05,2.22,.13),(.32,2.5,.09)))]),'phantu':mol,'trai':globe,'sinh':dna,'toan':lambda:(setsq((-.12,0,.95),1.28),text('+',M('cg','#8b5cf6',rough=.25,coat=.6),(.85,-.2,2.0),1.5)),'tin':screen}
def vua(tep,ra,s=400,le=.03):
    """cat sat hinh, dat giua o vuong"""
    from PIL import Image
    a=Image.open(tep).convert('RGBA');b=a.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();w=int(max(b[2]-b[0],b[3]-b[1])*(1+2*le));o=Image.new('RGBA',(w,w));o.paste(a,(w//2-(b[0]+b[2])//2,w//2-(b[1]+b[3])//2));o.resize((s,s),Image.LANCZOS).save(ra,'WEBP',quality=88,method=6)
def doi(a,b,ra):
    from PIL import Image
    A,B=[Image.open(x).convert('RGBA') for x in(a,b)];A,B=[q.crop(q.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()) for q in(A,B)]
    n=A.width;W=Image.new('RGBA',(int(n*2.2),int(n*2)));W.alpha_composite(B.resize((int(B.width*.88),int(B.height*.88)),Image.LANCZOS),(int(n*.74),0));W.alpha_composite(A,(0,int(n*.20)));W.save('cuoi/_doi.png');vua('cuoi/_doi.png',ra)
if __name__=='__main__':
    import time
    px,spp=int(sys.argv[1]),int(sys.argv[2]);os.makedirs('cuoi',exist_ok=True)
    for k in sys.argv[3:] or list(C):
        t=time.time();f=f'cuoi/{k}.png'
        if k.startswith('d-'): reset();D[k[2:]]();canh_may(px,spp,cam=(0,-9.2,2.2),look=(0,0,{'d-nangluong':.95,'d-quang':1.0,'d-tu':1.4,'d-hoa':1.0}.get(k,1.12)),lens={'d-nangluong':84,'d-quang':100,'d-tu':86}.get(k,92));chup(f)
        else: o,them=C[k];dung(o,px,spp,f,them)
        if k[0]!='_': vua(f,f'cuoi/{k}.webp')
        print(k,round(time.time()-t),flush=True)
    if os.path.exists('cuoi/_n2.png'): doi('cuoi/_n1.png','cuoi/_n2.png','cuoi/nhom.webp')
    if os.path.exists('cuoi/_e2.png'): doi('cuoi/_e1.png','cuoi/_e2.png','cuoi/em-nhom.webp')

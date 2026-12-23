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
H=heo
C={
 'chao':lambda:(H(dict(ao='thay',non=False,L=42)),sun((1.45,.3,2.75),.75)),
 'trat-tu':lambda:(H(dict(ao='thay',non=False,mieng='o',L=-40,R=-40)),bubble((1.42,.1,2.70),.80,'#8b5cf6'),text('Shh',M('sh','#ffffff',rough=.3),(1.42,-.14,2.72),.62,(0,0,0),.03)),
 'mo-sach':lambda:(H(dict(ao='thay',non=False,L=-25,R=-25,mieng='cuoi',mat='cuoi')),book((0,-1.62,.22),.92)),
 'hoi':lambda:(H(dict(ao='thay',non=False,mat='len',mieng='cuoi',L=35)),bubble((1.35,.1,2.72),.72,'#ffc21a'),hoi((1.35,-.12,2.68),.50,'#8a3b00')),
 'khen-ngoi':lambda:(H(dict(ao='thay',non=False,mat='cuoi',L=42,R=-35)),star((1.32,-.1,2.62),.48,(0,-12,0)),spark([((-1.5,0,2.35),(-1.72,0,2.6)),((-.95,0,2.65),(-1.02,0,2.95)),((-1.75,0,1.9),(-2.02,0,1.98))],'#25b877')),
 'mon-hoc':lambda:(H(dict(ao='thay',non=False,L=-35,R=-35)),flask((1.15,-1.2,-.18),.9,'#23c07c'),setsq((-1.18,-1.2,.34),.64,(0,-8,0))),
 've':lambda:(H(dict(ao='thay',non=False,mat='cuoi',L=42)),house((1.28,.3,2.45),.84)),
 'em-chao':lambda:(H(dict(L=42)),sun((1.62,.3,2.62),.66)),
 'xin-phep':lambda:(H(dict(L=60,mat='len',mieng='o')),spark([((-1.55,-.2,2.45),(-1.72,-.2,2.72)),((-1.18,-.2,2.62),(-1.2,-.2,2.94)),((-1.80,-.2,2.12),(-2.08,-.2,2.22))],'#ffab1a')),
 'hoi-gv':lambda:(H(dict(mat='len',mieng='meu',L=-35)),hoi((1.5,0,2.52),.82,'#8b5cf6')),
 'tra-loi':lambda:(H(dict(L=20)),bubble((1.5,.1,2.62),.66,'#23b877',tick=True)),
 'tin':lambda:(H(dict(L=-30,R=-30,mieng='cuoi')),laptop((0,-1.66,.32),.92)),
 'toan':lambda:(H(dict(L=20,mieng='cuoi')),setsq((1.12,-1.15,.52),.78,(0,8,0)),text('+',M('cong','#ff3b57',rough=.25,coat=.6),(1.68,0,2.62),1.1),text('÷',M('mot','#8b5cf6',rough=.25,coat=.6),(-1.62,0,2.35),1.0,(0,-10,0))),
 'khtn':lambda:(H(dict(L=-30,R=-30)),flask((1.16,-1.25,-.12),.95,'#8b5cf6'),kinhbh(),[sph((1.16+a,-1.2,b-.06),r,M('bb%d'%i,'#b79bff',rough=.1,coat=1,sss=.2)) for i,(a,b,r) in enumerate(((.06,1.32,.10),(.24,1.62,.075),(.02,1.86,.055)))]),
 'cam-on':lambda:(H(dict(mat='nham',mieng='cuoi',L=-28,R=-28)),heart((0,-1.55,.34),.62),heart((1.65,0,2.55),.30,(0,14,0),'#ff8fa0'),heart((-1.7,0,2.35),.22,(0,-14,0),'#ff8fa0')),
 'suc-khoe':lambda:(H(dict(non=False,mat='nham',mieng='meu',L=-45,R=-45)),tube([(.12,-1.28,.86),(.72,-1.75,1.02)],.055,M('nk','#ffffff',rough=.2,coat=.8)),tube([(.60,-1.66,.99),(.74,-1.77,1.025)],.066,M('nkd','#ff3030',rough=.2,coat=.8)),sph((-.05,-.42,2.02),.5,M('tui','#bfeaff',rough=.15,sss=.2,coat=1),(1.15,.75,.42),(38,0,0)),sph((-.05,-.22,2.30),.13,M('nap','#ff5a5a',rough=.3,coat=.5)),[sph((x,-.2,z),q,M('gi%d'%i,'#6fd0ff',rough=.05,coat=1),(.8,.8,1.2)) for i,(x,z,q) in enumerate(((1.35,2.15,.12),(-1.32,1.95,.10)))]),
 'ra-choi':lambda:(H(dict(mat='cuoi',L=42)),ball((1.18,-1.2,.16),.46)),
 'chuc-mung':lambda:(H(dict(mat='cuoi',L=48,R=-30)),star((1.36,0,2.60),.46,(0,12,0)),spark([((-1.55,0,2.2),(-1.8,0,2.3)),((-1.05,0,2.72),(-1.1,0,2.98))],'#25b877')),
 'co-gang':lambda:(H(dict(L=40,mieng='cuoi')),heart((1.6,0,2.55),.42,(0,12,0))),
 'gv-toan':lambda:(H(dict(ao='thay',non=False,L=30,mieng='cuoi')),setsq((1.05,-1.2,.50),.76,(0,8,0)),text('+',M('cong','#ff3b57',rough=.25,coat=.6),(1.50,0,2.62),1.0),text('÷',M('chia','#8b5cf6',rough=.25,coat=.6),(-1.42,0,2.5),.95,(0,-10,0))),
 'gv-khtn':lambda:(H(dict(ao='thay',non=False,L=42,R=-30)),flask((1.12,-1.25,-.12),.95,'#23c07c'),[sph((1.12+a,-1.2,b),rr,M('bg%d'%i,'#7fe8b8',rough=.1,coat=1,sss=.2)) for i,(a,b,rr) in enumerate(((.06,1.26,.10),(.24,1.56,.075),(.02,1.80,.055)))]),
 'gv-tin':lambda:(H(dict(ao='thay',non=False,L=-30,R=-30,mieng='cuoi')),laptop((0,-1.66,.30),.90)),
 'nhom':lambda:(doi(),bubble((-.75,.6,2.62),.46,'#ffc21a'),bubble((.42,.6,2.72),.46,'#23b877')),
 'em-nhom':lambda:(doi('ha'),star((-.62,.4,2.62),.42,(0,-10,0)),spark([((-1.25,.4,2.6),(-1.5,.4,2.72)),((-.02,.4,2.68),(.2,.4,2.84))],'#ff6a8a')),
 'linhvat':lambda:(H(dict(L=42)),),
}
def dat(f,p,k,yaw=0):
    a=set(bpy.data.objects);f();bpy.context.view_layer.update();T=Matrix.Translation(p)@Matrix.Rotation(math.radians(yaw),4,'Z')@Matrix.Scale(k,4)
    for o in set(bpy.data.objects)-a: o.matrix_world=T@o.matrix_world
def doi(m='cuoi'):
    dat(lambda:heo(dict(L=-35,R=-35,mieng='ha')),(-.74,-.5,.0),.68,14);dat(lambda:heo(dict(non=False,mat='cuoi',mieng=m,L=-20,R=40)),(.78,.35,.42),.68,-14)
def kinhbh():
    m=M('gong','#ff8a1f',rough=.3,coat=.6);g=M('trong','#c9f3ff',rough=.02,coat=1,trans=.97);P=[]
    for (x,z,a0) in((.58,.12,0),(-.58,.12,90),(-.58,-.12,180),(.58,-.12,270)):
        for k in range(9): a=math.radians(a0+k*90/8);P.append((x+.24*math.cos(a),z+.24*math.sin(a)))
    f=lambda q:(q[0],-1.06+.55*q[0]**2,1.36+q[1]);
    tube([f(q) for q in P]+[f(P[0])],.06,m)
def DUO(em):
    pass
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
if __name__=='__main__':
    px,spp=int(sys.argv[1]),int(sys.argv[2]);os.makedirs("cuoi",exist_ok=True)
    for k in sys.argv[3:]:
        t=time.time();reset()
        if k.startswith('d-'): D[k[2:]]();canh_may(px,spp,cam=(0,-9.2,2.2),look=(0,0,{'d-nangluong':.95,'d-quang':1.0,'d-tu':1.4,'d-hoa':1.0}.get(k,1.12)),lens={'d-nangluong':84,'d-quang':100,'d-tu':86}.get(k,92))
        else: C[k]();canh_may(px,spp,cam=(-.9,-9.6,1.85),look={'mo-sach':(.02,0,1.16),'tin':(.02,0,1.18),'gv-tin':(.02,0,1.16),'nhom':(.10,0,1.42),'em-nhom':(.10,0,1.42),'ve':(.02,0,1.48),'xin-phep':(-.10,0,1.40),'khen-ngoi':(-.10,0,1.40)}.get(k,(.02,0,1.36)),lens=80 if k in('nhom','em-nhom') else 79 if k in('khen-ngoi','xin-phep') else 84)
        chup(f'cuoi/{k}.png');print(k,round(time.time()-t),flush=True)

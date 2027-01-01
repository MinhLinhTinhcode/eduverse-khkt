"""Anh bia rieng cho cac thi nghiem dien con lai (Bai 11, 12, 13). python bia_dien.py 960 60 tulap dothi ...  -> bia/<ten>.webp"""
from bia import *
DO=lambda: M('dd','#e3201f',rough=.25,coat=.8)
XANH=lambda: M('dx','#1769d6',rough=.25,coat=.8)
DONG=lambda: M('dongthau','#c98f2b',rough=.2,metal=1)
def chu(s,p,z,c='#16202c',rx=90,rz=0):
    cu=bpy.data.curves.new('tx','FONT');cu.body=s;cu.size=z;cu.extrude=.006;cu.offset=.006;cu.align_x='CENTER';cu.align_y='CENTER';cu.font=FONT;o=bpy.data.objects.new('tx',cu);bpy.context.collection.objects.link(o);cu.materials.append(M('chu'+c,c,rough=.5));o.location=p;o.rotation_euler=(math.radians(rx),0,math.radians(rz));return o
def dau():
    global FONT
    import glob
    f=[q for q in glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)];FONT=bpy.data.fonts.load(f[0]) if f else bpy.data.fonts.get('Bfont')
def sang(p,en,c=(1,.78,.38)):
    l=bpy.data.lights.new('s','POINT');l.energy=en;l.color=c;l.shadow_soft_size=.15;o=bpy.data.objects.new('s',l);bpy.context.collection.objects.link(o);o.location=p;o.visible_camera=False;o.visible_transmission=False;o.visible_glossy=False
def den1(x,y,z,k=1,mau='#ffcf57',em=3.2,en=22):
    """bong den nho: bau sang, chan dong, de den"""
    cyl((x,y,z+.06*k),.34*k,.12*k,M('dedn','#26323e',rough=.2,coat=1),bev=.03);r=DONG();cyl((x,y,z+.24*k),.135*k,.26*k,r,bev=.02)
    for i in range(3): bpy.ops.mesh.primitive_torus_add(major_radius=.14*k,minor_radius=.02*k,major_segments=48,location=(x,y,z+(.18+.07*i)*k));add(r).data.shade_smooth()
    sph((x,y,z+.66*k),.33*k,M('bau'+mau,mau,rough=.08,coat=1,emit=em),(1,1,1.06));sang((x,y-.1,z+.7*k),en)
def denthat(x,y,h,manh=1,en=60):
    """bong den thuy tinh nhu anh bia 'dien', cao h, dung tren de; manh: do sang day toc"""
    cu=set(bpy.context.scene.objects);den();bpy.context.view_layer.update();L=[o for o in bpy.context.scene.objects if o not in cu];Q=np.array([o.matrix_world@Vector(p) for o in L if o.type!='LIGHT' for p in o.bound_box]);lo=Q.min(0);hi=Q.max(0);k=h/(hi[2]-lo[2]);g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g)
    for o in L:
        if o.parent is None: o.parent=g
        if o.type=='LIGHT': o.data.energy*=k*k*manh
        for m in (o.data.materials if hasattr(o.data,'materials') else []):
            if m and m.name.startswith('daytoc'): next(q for q in m.node_tree.nodes if q.type=='BSDF_PRINCIPLED').inputs['Emission Strength'].default_value=26*manh
    g.scale=(k,)*3;g.location=(x-(lo[0]+hi[0])/2*k,y,.17*h/2-lo[2]*k);cyl((x,y,.10*h/2),.62*h/2,.20*h/2,M('dedn2','#26323e',rough=.2,coat=1),bev=.04*h/2);sang((x,y-.5*h/2,.95*h/2),en)
def pin(x,y,z,L=1.1,r=.25):
    cyl((x-.12*L,y,z),r,L*.66,M('pinx','#1f8f5f',rough=.2,coat=1),(0,90,0),bev=.03);cyl((x+.33*L,y,z),r,L*.26,M('pinv','#e8b02e',rough=.2,metal=.9),(0,90,0),bev=.03);cyl((x+.50*L,y,z),r*.36,.1,M('pinb','#dfe5ea',rough=.15,metal=1),(0,90,0),bev=.02)
    chu('+',(x+.33*L,y-r-.005,z),.26,'#7a1010');chu('1,5 V',(x-.12*L,y-r-.005,z),.19,'#ffffff')
def khoa(x,y):
    box((x,y,.09),(1.35,.55,.16),M('dek','#26323e',rough=.2,coat=1),bev=.05);d=DONG()
    for s in(-1,1): cyl((x+s*.48,y,.24),.085,.2,d,bev=.02)
    tube([(x-.48,y,.33),(x+.30,y,.78)],.045,d);sph((x+.34,y,.80),.11,M('numk','#d4202c',rough=.2,coat=1))
def tulap(px,spp):
    phong('#3f7fb0','#d6ecfa','go',px,spp,(0,-7.6,4.2),(0,-.1,.5),50,mo=(0,-.5,.5));denthat(-1.75,.55,1.75,en=35);khoa(1.55,.75);pin(-.35,-1.25,.27,1.35,.27);trobang(1.75,-1.2,0,L=1.6)
    for c,x in((DO(),.15),(XANH(),.55)): 
        P=[(x+.42*math.cos(a)*(1-.03*a/6),.35+.34*math.sin(a),.05+.012*a) for a in np.linspace(0,4*math.pi,50)];day(P+[(x+.9,.15,.05)],.035,c)
    day([(-3.6,-1.2,.05),(-2.6,-1.45,.05),(-1.9,-1.25,.05)],.04,DO())
def bangdo(w,h,y,z,e=-12):
    R=rotm((e,0,0));T=lambda a,b,d=0:tuple(V((0,y,z))+R@V([a,-d,b]));box((0,y,z),(w+.22,.12,h+.22),M('khung','#1c2a3c',rough=.2,coat=1),(e,0,0),.06);box(T(0,0,.06),(w,.03,h),M('giaydo','#fffef8',rough=.5,coat=.2),(e,0,0),.02);return T,90+e
def dothi(px,spp):
    phong('#7a4fb0','#e6dcfa','go',px,spp,(0,-7.6,2.5),(0,0,1.15),50,mo=(0,-.2,1.2));T,r=bangdo(4.2,2.3,.5,1.35);k=M('tr','#16202c',rough=.4);l=M('lu','#c5d6e4',rough=.6)
    for i in range(1,8): tube([T(-1.7+i*.45,-.85,.085),T(-1.7+i*.45,.95,.085)],.008,l)
    for i in range(1,5): tube([T(-1.7,-.85+i*.42,.085),T(1.75,-.85+i*.42,.085)],.008,l)
    tube([T(-1.7,-.85,.09),T(1.85,-.85,.09)],.022,k);tube([T(-1.7,-.85,.09),T(-1.7,1.0,.09)],.022,k);chu('I',T(-1.9,.92,.1),.24,rx=r);chu('U',T(1.9,-1.02,.1),.24,rx=r)
    for c,m in(('#e3201f',1.15),('#1769d6',.48)):
        q=M('duong'+c,c,rough=.25,coat=.8);tube([T(-1.7,-.85,.11),T(-.15,-.85+1.55*m,.11)] if m>1 else [T(-1.7,-.85,.11),T(1.5,-.85+3.2*m*.72,.11)],.04,q)
        for i in range(1,5): a=(.39 if m>1 else .78)*i;sph(T(-1.7+a,-.85+a*(m if m>1 else m*.72),.13),.075,q)
    trobang(-1.0,-1.5,0,L=1.5);trobang(1.0,-1.5,2,L=1.5)
def daydan(px,spp):
    phong('#b0642a','#fbe6cf','#f3e7d6',px,spp,(0,-7.6,3.4),(0,0,.62),50,mo=(0,-.5,.6));c=M('dongdo','#d9773a',rough=.16,metal=1);g=M('goi','#26323e',rough=.25,coat=1)
    for y,L,r in((.95,1.5,.045),(0,2.3,.045),(-1.1,2.3,.13)):
        x0=-2.35;cyl((x0+L,y,.46),r,2*L,c,(0,90,0),bev=.01)
        for x in(x0+.12,x0+2*L-.12): box((x,y,.2),(.22,.34,.4),g,bev=.05);sph((x,y,.46+r),.07,M('oc','#dfe5ea',rough=.12,metal=1),(1,1,.6))
    X=1.95;
    for s in(-1,1): cyl((X+s*.42,1.15,.62),.62,.10,M('vanh','#e0a04a',rough=.4,coat=.4),(0,90,0),bev=.03)
    for i in range(11): bpy.ops.mesh.primitive_torus_add(major_radius=.40,minor_radius=.036,major_segments=72,location=(X-.34+.068*i,1.15,.62),rotation=(0,math.pi/2,0));add(c).data.shade_smooth()
def vongmau(px,spp):
    phong('#2a9db0','#d6f6f4','go',px,spp,(0,-7.4,3.6),(0,-.1,.55),50,mo=(0,-.4,.6));bac=M('bac','#dfe5ea',rough=.12,metal=1);N='#8a4b1f';D='#15181c';V_='#f4c21a';K='#d9a520';Do='#d8231f';C='#f0801d';L_='#1f5fd0';T_='#8a3fb8'
    for j,(x,y,than,B) in enumerate(((-1.05,1.1,'#e9cfa0',(N,D,Do,K)),(.95,-.05,'#9fd0e8',(V_,T_,C,K)),(-1.0,-1.3,'#e9cfa0',(L_,D,D,K)))):
        th=M('th'+than,than,rough=.25,coat=.8);z=.34;mesh(lambda P:smin(cap(P,(x-.62,y,z),(x+.62,y,z),.235,.235),np.minimum(np.linalg.norm(P-V([x-.66,y,z]),axis=-1)-.315,np.linalg.norm(P-V([x+.66,y,z]),axis=-1)-.315),.07),(x-1.15,y-.5,z-.5),(x+1.15,y+.5,z+.5),.02,'dt%d'%j,th)
        for xx,c,r in zip((-.66,-.24,.12,.66),B,(.322,.243,.243,.322)): cyl((x+xx,y,z),r,.15,M('vg'+c,c,rough=.2,coat=.8,metal=.7 if c==K else 0),(0,90,0),bev=.01)
        for s in(-1,1): tube([(x+s*.95,y,z),(x+s*1.75,y,z),(x+s*1.85,y,z-.1),(x+s*1.87,y,.02)],.035,bac)
def sosanh(px,spp):
    phong('#123a63','#4f8fc4','go',px,spp,(.15,-9.1,4.2),(.15,0,.55),50,mau=(1,.9,.75),nen=.4,mo=(0,-.4,.6));d,x=DO(),XANH();t=DONG();box((0,0,.25),(.07,3.6,.5),M('ngan','#eaf3fa',rough=.4,coat=.4),bev=.03)
    for a in(-2.6,-1.15): denthat(a,-.2,1.15,.02,2)
    day([(-2.2,-.2,.09),(-1.5,-.2,.09)],.045,d);day([(-2.9,-.2,.09),(-3.4,-.4,.05),(-4.6,-.3,.05)],.045,d);day([(-.8,-.2,.09),(-.45,-.75,.05),(-1.6,-1.35,.05),(-4.2,-1.5,.05)],.045,x)
    for y in(.75,-.95): denthat(1.95,y,1.15,1,18);day([(.85,-.1,.15),(1.05,y*.8,.1),(1.62,y,.09)],.045,d);day([(2.28,y,.09),(2.85,y*.8,.1),(3.05,-.1,.15)],.045,x)
    for a in(.85,3.05): cyl((a,-.1,.12),.11,.24,t,bev=.03)
    day([(.85,-.1,.15),(.45,-.9,.05),(.6,-1.9,.05),(.9,-3,.05)],.045,d);day([(3.05,-.1,.15),(3.6,-.2,.05),(5,-.1,.05)],.045,x)
def dayden(px,spp):
    phong('#1b2450','#5a5fb0','#3a2d5e',px,spp,(0,-7.8,1.7),(0,0,1.35),50,mau=(1,.9,.85),nen=.3,mo=(0,0,1.3));w=M('daydien','#0f7a4a',rough=.4,coat=.4);C=('#ff4d4d','#ffc93a','#43d17a','#4aa8ff','#ff7ac8','#ffa23a','#9a7bff')
    for q,(z0,y) in enumerate(((2.75,.6),(1.75,-.1))):
        f=lambda u:(-4.2+8.4*u,y,z0-(1.1 if q==0 else .95)*(1-(2*((u*2)%1)-1)**2)*.55);tube([f(u) for u in np.linspace(0,.9999,90)],.035,w)
        for i in range(10):
            p=f((i+.5+.25*q)/10.3);c=C[(i+q*3)%7];cyl((p[0],p[1],p[2]-.11),.075,.2,w,bev=.02);sph((p[0],p[1],p[2]-.36),.155,M('bd'+c,c,rough=.1,coat=1,emit=3.2),(1,1,1.35));sang((p[0],p[1]-.2,p[2]-.36),5,tuple(hexc(c)[:3]))
def dongho(c,R=.72):
    w=M('mdh','#fffef8',rough=.4,coat=.3);cyl(c,R,.22,M('vdh','#e0872a',rough=.2,coat=1),(90,0,0),bev=.05);cyl((c[0],c[1]-.10,c[2]),R*.88,.06,w,(90,0,0),bev=.01);k=M('kdh','#16202c',rough=.4);y=c[1]-.145
    for i in range(12): a=i*math.pi/6;tube([(c[0]+R*.70*math.sin(a),y,c[2]+R*.70*math.cos(a)),(c[0]+R*.80*math.sin(a),y,c[2]+R*.80*math.cos(a))],.022 if i%3==0 else .012,k)
    tube([(c[0],y-.02,c[2]),(c[0]+R*.40*math.sin(1.1),y-.02,c[2]+R*.40*math.cos(1.1))],.035,k);tube([(c[0],y-.03,c[2]),(c[0],y-.03,c[2]+R*.62)],.025,M('kdo','#e3141a',rough=.25,coat=.8));sph((c[0],y-.03,c[2]),.06,k)
def diennang(px,spp):
    phong('#c26a12','#ffe7bd','go',px,spp,(0,-8.6,2.7),(0,0,1.0),50,mo=(0,-.2,1));denthat(-2.05,.2,2.2,en=50);dongho((.05,.3,.90),.82);a0,a1=donghoa((2.05,.5,.78),'A',.4,'#1c2a3c',5,('0','1','2','3','4','5'),-14);day([(-1.45,0,.1),(-.9,-.75,.05),(1.1,-.9,.05),a0],.045,DO());day([a1,(3.3,-.5,.05),(5,-.2,.05)],.045,XANH());day([(-2.65,0,.1),(-3.2,-.3,.05),(-5,0,.05)],.045,XANH())
def dinhmuc(px,spp):
    phong('#0f5a66','#b9ecea','go',px,spp,(0,-8.2,2.5),(0,0,1.08),50,mo=(0,-.2,1));denthat(-1.45,.3,2.35,en=60);e=(-14,0,-8);R=rotm(e);c=(1.25,-.1,.95);box(c,(2.55,.10,1.62),M('the','#fffdf4',rough=.4,coat=.5),e,.10);f=lambda a,b:tuple(V(c)+R@V([a,-.06,b]))
    chu('220 V',f(0,.34),.50,'#c4211b',76,-8);chu('60 W',f(0,-.30),.50,'#0a5fb0',76,-8);tube([f(-1.1,.62),(-.35,-.1,1.2),(-1.0,-.12,.62),(-1.45,-.2,.52)],.02,M('chi','#b98a4a',rough=.7));cyl(f(-1.1,.62),.07,.06,DONG(),(76,0,-8),bev=.01)
def congto(px,spp):
    phong('#3a6fa5','#dcebf8','#e8eef4',px,spp,(0,-7.6,1.9),(0,0,1.25),50,mo=(0,-.3,1.3));box((0,.3,1.3),(2.9,.75,2.45),M('hopct','#eef2f5',rough=.25,coat=.8),bev=.22);box((0,-.10,1.62),(2.35,.08,1.25),M('kct','#27333f',rough=.2,coat=1),bev=.08)
    for i,s in enumerate('013265'):
        r=i==5;box((-.875+.35*i,-.17,1.82),(.31,.06,.48),M('so'+str(r),'#d4202c' if r else '#0f161d',rough=.3,coat=.6),bev=.03);chu(s,(-.875+.35*i,-.205,1.82),.34,'#ffffff')
    chu('kWh',(0,-.15,1.38),.24,'#ffe27a');cyl((0,-.14,1.14),.62,.035,M('dia','#dfe5ea',rough=.15,metal=1),bev=.005);box((.1,-.66,1.14),(.16,.14,.045),M('vachd','#d4202c',rough=.3))
    for i,c in enumerate((DO(),XANH(),DO(),XANH())): x=-.9+.6*i;cyl((x,-.02,.30),.10,.14,DONG(),(90,0,0),bev=.02);day([(x,-.12,.28),(x*1.05,-.28,.1),(x*1.5,-.9,.05),(x*2.6,-2.2,.05)],.055,c)
TEN=dict(tulap=tulap,dothi=dothi,daydan=daydan,vongmau=vongmau,sosanh=sosanh,dayden=dayden,diennang=diennang,dinhmuc=dinhmuc,congto=congto)
def chay():
    from PIL import Image
    os.makedirs('bia',exist_ok=True)
    for k in sys.argv[3:]:
        t=time.time();reset();dau();TEN[k](int(sys.argv[1]),int(sys.argv[2]));chup(f'bia/{k}.png');Image.open(f'bia/{k}.png').convert('RGB').resize((640,400),Image.LANCZOS).save(f'bia/{k}.webp','WEBP',quality=84,method=6);print('XONG',k,round(time.time()-t),flush=True)
if __name__=='__main__': chay()

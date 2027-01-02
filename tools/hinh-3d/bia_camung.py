"""Anh bia rieng: do tieu cu (Bai 9), nam cham va cuon day, khi nao co dong dien (Bai 14). python bia_camung.py 960 60 tieucu namcham camung -> bia/<ten>.webp"""
from bia_quang import *
import bia_dien
def nam(c,L,h,xoay=0,bacphai=True):
    """thanh nam cham N do, S xanh, chu nhin tu phia truoc; c: tam"""
    R=rotm((0,0,xoay))
    for s in(-1,1):
        b=(s>0)==bacphai;box(tuple(V(c)+R@V([s*L/4,0,0])),(L/2-.01,h,h),M('ncN' if b else 'ncS','#e0241c' if b else '#1a5fd8',rough=.16,coat=1),(0,0,xoay),.05)
        chu('N' if b else 'S',tuple(V(c)+R@V([s*L*.33,-h/2-.008,0])),h*.62,'#ffffff',90,xoay)
def cuon(c,R,n,day,r=.05,mau='#d9773a'):
    """cuon day dong truc ngang Ox"""
    P=[(c[0]+day*(a/(2*math.pi*n)-.5),c[1]+R*math.sin(a),c[2]+R*math.cos(a)) for a in np.linspace(0,2*math.pi*n,n*40)];tube(P,r,M('dc'+mau,mau,rough=.16,metal=1));return P[0],P[-1]
def dienke(c,g=26,k=1):
    """dien ke so 0 o giua, kim lech g do"""
    x,y,z=c;box((x,y,z),(1.9*k,.62*k,1.5*k),M('vok','#1c2a3c',rough=.2,coat=1),bev=.10*k);f=y-.315*k;box((x,f,z+.10*k),(1.62*k,.03,1.08*k),M('matk','#fffef8',rough=.4,coat=.3),bev=.02);o=(x,f-.03,z-.30*k);t=M('vk','#1b2733',rough=.5)
    P=lambda a,r:(o[0]+r*k*math.sin(math.radians(a)),o[1],o[2]+r*k*math.cos(math.radians(a)))
    for i in range(-5,6): tube([P(i*10,.80),P(i*10,.66 if i%5==0 else .72)],.014*k if i%5==0 else .008*k,t)
    tube([P(g,0),P(g,.76)],.018*k,M('kimk','#e3201f',rough=.3,coat=.6));sph(o,.06*k,DONG());chu('0',P(0,.90),.15*k)
def namcham(px,spp):
    phong('#2f5fa8','#cfe3fa','go',px,spp,(.75,-9.0,3.3),(.65,0,.95),50,mo=(0,-.6,.9));a,b=cuon((.55,-.2,1.02),.82,9,1.35,.058);nam((-1.15,-.2,1.02),2.5,.56)
    for x in(-.05,1.15): box((x,-.2,.10),(.18,.9,.20),M('goi','#26323e',rough=.25,coat=1),bev=.04)
    dienke((2.75,.75,.78),30,1.0);d=DO();tube([a,(a[0]-.02,-.2,.3),(.1,-1.3,.06),(1.7,-1.2,.06),(2.3,.2,.06)],.035,d);tube([b,(1.5,-.5,.9),(1.75,-.7,.06),(2.5,-.5,.06),(2.9,.2,.06)],.035,XANH())
def camung(px,spp):
    phong('#3b2a6b','#9a7fe0','go',px,spp,(.05,-9.1,3.7),(.05,-.1,.85),50,mau=(1,.92,.85),nen=.38,mo=(0,-.6,.8));cyl((-1.55,.1,.92),.27,2.3,M('loi','#dfe6ec',rough=.15,metal=1),(0,90,0),bev=.03);a,b=cuon((-1.55,.1,.92),.38,13,1.75,.055,'#1fae6a');c,e=cuon((.75,.1,1.0),.86,8,1.15,.06)
    for x in(-2.35,-.8,.3,1.25): box((x,.1,.14),(.16,.8,.28),M('goi','#26323e',rough=.25,coat=1),bev=.04)
    khoa(-2.3,-1.35);pin(-.55,-1.35,.25,1.15,.24);den1(2.75,-.35,0,1.25,'#ffcf57',2.2,26);d=M('xl','#17834f',rough=.3,coat=.8);tube([a,(-2.75,-.2,.5),(-3.1,-.9,.06),(-2.85,-1.35,.2)],.035,d);tube([(-1.8,-1.35,.2),(-1.4,-1.38,.1),(-1.1,-1.35,.22)],.035,d);tube([(0,-1.35,.25),(.1,-.9,.06),(-.45,-.5,.3),b],.035,d)
    tube([e,(1.7,-.4,.7),(2.2,-.5,.07),(2.45,-.4,.08)],.035,DO());tube([c,(.25,-.9,.2),(1.2,-1.35,.05),(2.6,-1.2,.05),(2.85,-.8,.08)],.035,XANH())
def tieucu(px,spp):
    phong('#0f6b5c','#9fe3cf','#dff3ea',px,spp,(0,-8.4,2.1),(0,0,1.02),50,mo=(0,-.2,1.0));box((0,-.35,.14),(6.5,.10,.28),M('thuoc','#fff3c9',rough=.3,coat=.7),(-14,0,0),.03);R=rotm((-14,0,0))
    for i in range(-30,31): tube([tuple(V((0,-.35,.14))+R@V([i*.105,-.055,.13])),tuple(V((0,-.35,.14))+R@V([i*.105,-.055,.02 if i%10==0 else .07]))],.009 if i%10==0 else .005,M('v','#1b2733'))
    for i,s in((-20,'200'),(-10,'100'),(0,'0'),(10,'100'),(20,'200')): chu(s,tuple(V((0,-.35,.14))+R@V([i*.105,-.06,-.06])),.15,rx=76)
    g=M('tk','#dff6ff',rough=0,coat=0,trans=1);next(q for q in g.node_tree.nodes if q.type=='BSDF_PRINCIPLED').inputs['IOR'].default_value=1.25;sph((0,.2,1.30),.84,g,(.24,1,1));v=DONG();bpy.ops.mesh.primitive_torus_add(major_radius=.85,minor_radius=.05,major_segments=96,location=(0,.2,1.30),rotation=(0,math.pi/2,0));add(v).data.shade_smooth();cyl((0,.2,.26),.06,.46,v,bev=.02)
    for s,m in((-1,M('hopF','#26323e',rough=.2,coat=1)),(1,M('man','#fffdf6',rough=.7,coat=0))):
        e=-s*26;c=(s*1.89,.2,1.30);box(c,(1.35,.10,1.45),m,(0,0,e),.04);cyl((c[0],.2,.3),.06,.55,v,bev=.02);chuF(tuple(V(c)+rotm((0,0,e))@V([0,-.06,0])),e,1.35,s>0,M('chuF%d'%s,'#ff2a08',rough=.3,emit=1.4 if s<0 else .9))
        t=M('mt','#0b4f8f',rough=.3,coat=.6);tube([(s*.12,-.55,.52),(s*1.78,-.55,.52)],.022,t);poly_mui(s,t)
def poly_mui(s,t):
    for q in(-1,1): tube([(s*1.80,-.55,.52),(s*1.62,-.55,.52+q*.09)],.022,t)
bia_dien.TEN.update(tieucu=tieucu,namcham=namcham,camung=camung)
if __name__=='__main__': bia_dien.chay()

"""Anh bia rieng cho cac thi nghiem anh sang (Bai 5, 6, 8). python bia_quang.py 960 60 khucxa phanxa thaukinh -> bia/<ten>.webp"""
from bia_dien import *
import bia_dien
def tia(a,b,em=1.5,r=.04): m=M('tia%g'%em,'#ff1408',rough=.3,emit=em);tube([a,tuple((V(a)+V(b))/2),b],r,m)
def dia(ra,px,spp,i):
    """vong chia do dat nghieng, ban ban tru thuy tinh, den va tia sang; ra: anh sang tu thuy tinh ra khong khi"""
    phong('#0f2f4f','#3f7fa8','go',px,spp,(0,-5.6,6.6),(0,-.05,.1),50,nen=.5,mo=(0,-.3,.2));cyl((0,0,.05),2.15,.10,M('dia','#f7fafb',rough=.35,coat=.6),bev=.03);k=M('vachd','#1b2733',rough=.5)
    for a in range(0,360,5):
        t=math.radians(a);L=.22 if a%30==0 else .16 if a%10==0 else .09;tube([(1.98*math.sin(t),1.98*math.cos(t),.105),((1.98-L)*math.sin(t),(1.98-L)*math.cos(t),.105)],.014 if a%30==0 else .008,k)
    for y in np.arange(-1.6,1.61,.32): tube([(0,y-.09,.107),(0,y+.09,.107)],.011,k)
    g=M('ttinh','#bfeeff',rough=.0,coat=0,trans=1);next(q for q in g.node_tree.nodes if q.type=='BSDF_PRINCIPLED').inputs['IOR'].default_value=1.18
    P=[(1.25*math.cos(a),1.25*math.sin(a)) for a in np.linspace(math.pi,2*math.pi,60)];cu=bpy.data.curves.new('bt','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=.16;cu.bevel_depth=.02;s=cu.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=True
    for p,q in zip(s.points,P): p.co=(q[0],q[1],0,1)
    o=bpy.data.objects.new('bt',cu);bpy.context.collection.objects.link(o);cu.materials.append(g);o.location=(0,0,.29)
    z=.29;t=math.radians(i);h=-1 if ra else 1;at=lambda th,sx,sy,r:(sx*r*math.sin(th),sy*r*math.cos(th),z);O=(0,0,z);s=math.sin(t)*(1.5 if ra else 1/1.5);tia(at(t,-1,h,2.35),O)
    if s<1: tia(O,at(math.asin(s),1,-h,1.95),1.3)
    tia(O,at(t,1,h,1.95),1.5 if s>=1 else .5,.04 if s>=1 else .02)
    c=at(t,-1,h,2.62);e=-math.degrees(math.atan2(-c[0]*1.0,c[1]*1.0))*-1;box((c[0],c[1],.30),(.50,.62,.42),M('hopden','#26323e',rough=.2,coat=1),(0,0,math.degrees(math.atan2(-c[0],c[1]))),.07);f=at(t,-1,h,2.28);sph(f,.10,DONG())
    pass
def khucxa(px,spp): dia(False,px,spp,52)
def phanxa(px,spp): dia(True,px,spp,52)
def chuF(c,goc,k,nguoc,m):
    """chu F sang tren mat phang dung; c: tam, goc: huong quay quanh truc dung, k: co. Nhin man tu phia thau kinh thi anh chi lon tren xuong duoi"""
    R=rotm((0,0,goc));q=-1 if nguoc else 1
    for x,z,w,h in ((-.17,0,.11,.62),(.03,.255,.40,.11),(-.01,.0,.32,.11)): box(tuple(V(c)+R@V([x*k,0,q*z*k])),(w*k,.05,h*k),m,(0,0,goc),.015)
def thaukinh(px,spp):
    phong('#1b2a55','#4f6fb0','go',px,spp,(1.1,-8.0,2.5),(.05,0,1.0),50,mau=(1,.92,.82),nen=.42,mo=(0,-.1,1.0));box((0,0,.10),(6.6,.34,.16),M('ray','#dfe6ec',rough=.2,metal=.7),bev=.04)
    for i in range(27): tube([(-3.2+.246*i,-.175,.06),(-3.2+.246*i,-.175,.12 if i%5 else .17)],.009,M('v','#1b2733'))
    X=-2.25;box((X,0,1.28),(1.05,.16,1.15),M('hopF','#26323e',rough=.2,coat=1),(0,0,24),.06);cyl((X,0,.42),.07,.56,DONG(),bev=.02);chuF(tuple(V((X,0,1.28))+rotm((0,0,24))@V([0,-.085,0])),24,1.15,False,M('chuF','#ff2a08',rough=.3,emit=1.5))
    g=M('tk','#dff6ff',rough=0,coat=0,trans=1);next(q for q in g.node_tree.nodes if q.type=='BSDF_PRINCIPLED').inputs['IOR'].default_value=1.25;sph((-.35,0,1.28),.78,g,(.24,1,1));v=DONG();bpy.ops.mesh.primitive_torus_add(major_radius=.79,minor_radius=.055,major_segments=96,location=(-.35,0,1.28),rotation=(0,math.pi/2,0));add(v).data.shade_smooth();cyl((-.35,0,.33),.06,.36,v,bev=.02)
    box((2.15,0,1.30),(.07,1.9,1.75),M('man','#fffdf6',rough=.7,coat=0),(0,0,28),.03);cyl((2.15,0,.30),.07,.40,v,bev=.02);chuF(tuple(V((2.15,0,1.30))+rotm((0,0,-62))@V([0,-.04,0])),-62,1.5,True,M('anhF','#ff2a08',rough=.6,emit=.9))
bia_dien.TEN.update(khucxa=khucxa,phanxa=phanxa,thaukinh=thaukinh)
if __name__=='__main__': bia_dien.chay()

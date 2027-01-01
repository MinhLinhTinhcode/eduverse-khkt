"""Anh bia rieng cho ba thi nghiem Bai 19: kim loai voi nuoc, acid, dung dich muoi. python bia_hoa.py 960 60 natri satdong bacbam -> bia/<ten>.webp"""
from bia_dien import *
import bia_dien
def bot(): return M('bk','#ffffff',rough=.02,coat=1,emit=.35)
def trong(n=1.03):
    """giam khuc xa cua dung dich de thay ro vat ben trong"""
    for m in bpy.data.materials:
        if m.name.startswith('nuoc'): next(k for k in m.node_tree.nodes if k.type=='BSDF_PRINCIPLED').inputs['IOR'].default_value=n
def dinhsat(x,y,z,h,nghieng=8):
    """dinh sat dung, mui o duoi"""
    s=M('sat','#aab3bb',rough=.22,metal=1);R=rotm((0,nghieng,0));P=lambda t:tuple(V((x,y,z))+R@V([0,0,t]));cyl(P(h*.52),.055*h/1.2,h*.86,s,(0,nghieng,0),bev=.004);cyl(P(h*.97),.15*h/1.2,.05,s,(0,nghieng,0),bev=.01)
    bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=.0,radius2=.055*h/1.2,depth=h*.10,location=P(h*.045),rotation=(0,math.radians(nghieng),0));add(s).data.shade_smooth()
def lx(x,y,z,R,n,buoc,r,m):
    P=[(x+R*math.cos(a),y+R*math.sin(a),z+buoc*a/(2*math.pi)) for a in np.linspace(0,2*math.pi*n,n*36)];tube(P,r,m);return P
def natri(px,spp):
    phong('#1f7fc4','#d3f0ff','go',px,spp,(0,-7.4,3.5),(0,0,.95),50,mo=(0,-1.0,1.2));ong(-.35,1.16,'#bfe6fa',R=1.30,r=1.24,H=1.62,z0=.05);trong(1.12);rng=np.random.RandomState(4);b=bot();z=1.25
    sph((-.55,-.35,z+.10),.30,M('na','#e6ebef',rough=.22,metal=.85,emit=.10),(1.1,1,.86));g=M('gon','#ffffff',rough=.1,emit=.25)
    for q in(.42,.62): bpy.ops.mesh.primitive_torus_add(major_radius=q,minor_radius=.012,major_segments=96,location=(-.55,-.35,z+.005));add(g).data.shade_smooth()
    for i in range(64): a=rng.uniform(-.5,3.64);d=rng.uniform(.26,.52);sph((-.55+d*math.cos(a),-.35+d*math.sin(a)*.9,z+rng.uniform(-.02,.50)*(1-d)),rng.uniform(.016,.050),b)
    for i in range(14): sph((-.55+.75*(i/14)+rng.uniform(-.05,.05),-.35+.34*(i/14)+rng.uniform(-.05,.05),z+.02),rng.uniform(.015,.035),b)
    cyl((1.85,-.55,.05),.62,.07,M('dia','#f7fafb',rough=.25,coat=1),bev=.03)
    s=M('sat','#aab3bb',rough=.22,metal=1);cyl((1.80,-.75,.15),.05,.80,s,(0,90,8),bev=.01);cyl((1.41,-.805,.15),.12,.05,s,(0,90,8),bev=.01);c=M('cud','#d9763f',rough=.2,metal=1)
    tube([(1.55+.075*a/6.283*1.0,-.36+.11*math.sin(a),.21+.11*math.cos(a)) for a in np.linspace(0,6.283*8,220)],.026,c)
def satdong(px,spp):
    phong('#d9772f','#ffe9c9','go',px,spp,(0,-6.9,2.2),(0,0,1.02),50,mo=(0,-.3,1.0));rng=np.random.RandomState(5);b=bot()
    for x in(-.95,.95): ong(x,1.45,'#e8f4f7',R=.50,r=.45,H=2.05,z0=.12);trong(1.06);cyl((x,0,.08),.62,.14,M('deg','#a8682c',rough=.35,coat=.5),bev=.04)
    dinhsat(-1.02,-.05,.22,1.25,6)
    for i in range(95): t=rng.rand();a=rng.uniform(0,6.28);d=rng.uniform(.08,.34);sph((-.95+d*math.cos(a),-.05+d*math.sin(a),.32+1.18*t),rng.uniform(.014,.036),b)
    lx(.95,0,.30,.20,9,.115,.034,M('cud','#d9763f',rough=.16,metal=1))
def bacbam(px,spp):
    phong('#0f3f86','#7fb6ee','go',px,spp,(0,-6.6,2.0),(0,0,1.02),50,nen=.5,mo=(0,-.3,1.0));ong(0,1.55,'#8cc8ff',R=.86,r=.80,H=2.15,z0=.10);trong();rng=np.random.RandomState(6);P=lx(0,0,.34,.40,7,.165,.055,M('cub','#e07a3c',rough=.2,metal=.85,emit=.10));tube([P[-1],(.30,0,1.62),(.12,0,1.95),(0,0,2.55)],.055,M('cub','#e07a3c',rough=.2,metal=.85,emit=.10))
    L=[M('ag1','#ffffff',rough=.3,metal=.3,emit=.40),M('ag2','#c3ced8',rough=.3,metal=.4,emit=.20)]
    for i in range(520):
        p=V(P[int(rng.rand()*(len(P)-1)*.97)]);n=V((p[0],p[1],0));n=n/np.linalg.norm(n);d=n*rng.uniform(.6,1)+V((rng.uniform(-.5,.5),rng.uniform(-.5,.5),rng.uniform(-.5,.7)));d=d/np.linalg.norm(d);l=rng.uniform(.07,.22);e=p+d*l;q=np.hypot(e[0],e[1]);e=e*V((min(1,.70/q),min(1,.70/q),1));tube([tuple(p),tuple((p+e)/2+V((0,0,.01))),tuple(e)],rng.uniform(.006,.012),L[i%2])
bia_dien.TEN.update(natri=natri,satdong=satdong,bacbam=bacbam)
if __name__=='__main__': bia_dien.chay()

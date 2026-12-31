import bpy,numpy as np,math,sys
from skimage.measure import marching_cubes
from mathutils import Vector,Matrix,Euler
V=np.array
def hexc(h,a=1):
    f=lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in(1,3,5))+(a,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import addon_utils
    try: addon_utils.enable('cycles')
    except Exception as e: print(e)
def mat(name,col,rough=.35,sss=0,coat=.3,vc=False,emit=0,trans=0,metal=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;b=next(x for x in n.nodes if x.type=='BSDF_PRINCIPLED');I=b.inputs
    c=hexc(col);I['Base Color'].default_value=c;I['Roughness'].default_value=rough;I['Metallic'].default_value=metal
    if sss: I['Subsurface Weight'].default_value=sss;I['Subsurface Radius'].default_value=(.25,.2,.2);I['Subsurface Scale'].default_value=.25
    I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.15
    if emit: I['Emission Color'].default_value=c;I['Emission Strength'].default_value=emit
    if trans: I['Transmission Weight'].default_value=trans;I['IOR'].default_value=1.2
    if vc:
        a=n.nodes.new('ShaderNodeVertexColor');a.layer_name='c';n.links.new(a.outputs['Color'],I['Base Color'])
    return m
# ---- SDF
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def rotm(e): return np.array(Euler([math.radians(x) for x in e]).to_matrix())
def ell(P,c,r,e=(0,0,0)):
    q=(P-V(c))@rotm(e);r=V(r);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1)+1e-9
    return k0*(k0-1)/k1
def cap(P,a,b,ra,rb):
    a=V(a,dtype=float);b=V(b,dtype=float);d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def mesh(f,lo,hi,step,name,m,colf=None):
    lo=V(lo,dtype=np.float32);hi=V(hi,dtype=np.float32);n=np.ceil((hi-lo)/step).astype(int)
    ax=[lo[i]+step*np.arange(n[i]) for i in range(3)];out=np.empty(n,np.float32)
    for i,x in enumerate(ax[0]):
        Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij');out[i]=f(np.stack([np.full_like(Y,x),Y,Z],-1))
    v,fc,_,_=marching_cubes(out,0,spacing=(step,)*3);v=v+lo
    me=bpy.data.meshes.new(name);me.from_pydata(v.tolist(),[],fc[:,::-1].tolist());me.update()
    if colf is not None:
        a=me.color_attributes.new('c','FLOAT_COLOR','POINT');c=colf(v);a.data.foreach_set('color',np.concatenate([c,np.ones((len(c),1))],1).astype(np.float32).ravel())
    ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);me.materials.append(m);me.shade_smooth()
    s=ob.modifiers.new('s','SMOOTH');s.iterations=4;s.factor=.5
    return ob
def lin(h): return V(hexc(h)[:3])
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def tube(pts,r,m,name='t',taper=None):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=8;cu.use_fill_caps=True;cu.resolution_u=16
    s=cu.splines.new('NURBS');s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts): p.co=(*q,1)
    s.use_endpoint_u=True;s.order_u=min(4,len(pts));ob=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(ob);cu.materials.append(m)
    for q in(pts[0],pts[-1]): sph(q,r,m)
    return ob
def add(m,**k): o=bpy.context.object;o.data.materials.append(m);return o
def sph(c,r,m,s=(1,1,1),e=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,location=c,rotation=[math.radians(x) for x in e]);o=add(m);o.scale=[r*x for x in s];o.data.shade_smooth();return o
def cyl(c,r,h,m,e=(0,0,0),r2=None,bev=.03):
    bpy.ops.mesh.primitive_cone_add(vertices=96,radius1=r,radius2=r if r2 is None else r2,depth=h,location=c,rotation=[math.radians(x) for x in e]);o=add(m)
    if bev: b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=5;b.limit_method='ANGLE'
    o.data.shade_smooth();return o
def box(c,s,m,e=(0,0,0),bev=.05):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=[math.radians(x) for x in e]);o=add(m);o.scale=s;bpy.context.view_layer.update()
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=6;o.data.shade_smooth();return o
def poly(pts,d,m,c=(0,0,0),e=(0,0,0),bev=.05,scale=1,holes=()):
    """hình phẳng dày d trong mặt xz, vát tròn cạnh"""
    cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=d/2;cu.bevel_depth=bev;cu.bevel_resolution=6
    for P in (pts,)+tuple(holes):
        s=cu.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=True
        for p,q in zip(s.points,P): p.co=(q[0]*scale,q[1]*scale,0,1)
    o=bpy.data.objects.new('p',cu);bpy.context.collection.objects.link(o);cu.materials.append(m);o.location=c;o.rotation_euler=(Euler([math.radians(x) for x in e]).to_matrix()@Euler((math.pi/2,0,0)).to_matrix()).to_euler();return o
def text(t,m,c,size=1,e=(0,0,0),d=.12):
    cu=bpy.data.curves.new('tx','FONT');cu.body=t;cu.size=size;cu.extrude=d;cu.bevel_depth=.05*size;cu.bevel_resolution=6;cu.offset=.012*size;cu.align_x='CENTER';cu.align_y='CENTER'
    o=bpy.data.objects.new('tx',cu);bpy.context.collection.objects.link(o);cu.materials.append(m);o.location=c;o.rotation_euler=(Euler([math.radians(x) for x in e]).to_matrix()@Euler((math.pi/2,0,0)).to_matrix()).to_euler();return o

def canh_may(px=480,spp=48,cam=(0,-9.2,1.75),look=(0.08,0,1.12),lens=88,shadow=False):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.use_denoising=True;s.cycles.device='CPU';s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=px;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='Standard';s.view_settings.exposure=.32;s.cycles.max_bounces=6
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND');bg.inputs[0].default_value=(.80,.90,1,1);bg.inputs[1].default_value=.42
    def area(loc,size,e,c,t=(0,0,1)):
        l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=e;l.color=c;ob=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(ob);ob.location=loc;ob.rotation_euler=(Vector(t)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    area((-3.2,-4.5,5.2),3,215,(1,.96,.9));area((4.5,-3,2.2),3,55,(.85,.93,1));area((2.5,4,4),2.5,170,(.8,.92,1));area((-3.5,3,1.5),2,90,(1,.85,.75))
    if shadow: bpy.ops.mesh.primitive_plane_add(size=30,location=(0,0,.02));bpy.context.object.is_shadow_catcher=True
    c=bpy.data.cameras.new('c');c.lens=lens;ob=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(ob);ob.location=cam;ob.rotation_euler=(Vector(look)-Vector(cam)).to_track_quat('-Z','Y').to_euler();s.camera=ob
def chup(f): bpy.context.scene.render.filepath=f;bpy.ops.render.render(write_still=True)

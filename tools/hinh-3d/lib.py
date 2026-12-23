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

def heo(o):
    """o: mat mo|cuoi|nham|len ; mieng ha|cuoi|o|meu ; L,R = góc nâng vây (độ, 0 ngang, 70 giơ cao, -50 buông); ao em|thay ; non; than"""
    o=dict(dict(mat='mo',mieng='ha',L=-35,R=-35,Ly=0,Ry=0,ao='em',non=True),**o)
    skin=mat('da','#2e9bf0',.38,.35,.35,vc=True)
    def fl(P,s,a,y):
        a=math.radians(a);d=V([s*math.cos(a),0,math.sin(a)]);y=math.radians(y);d=V([d[0]*math.cos(y),-math.sin(y)*1.0,d[2]]);d/=np.linalg.norm(d)
        b=V([s*.92,-.22,.90]);u=np.cross(d,[0,1,0]);u/=np.linalg.norm(u);w=np.cross(d,u);M=np.stack([d,w,u],1)
        q=(P-(b+d*.44))@M;t=np.clip((q[...,0]+.45)/.95,0,1);q2=q.copy();q2[...,2]+=.16*(t**2)*(1 if a>-.2 else -1)
        r=V([.56,.13,.27]);k0=np.linalg.norm(q2/r,axis=-1);k1=np.linalg.norm(q2/(r*r),axis=-1)+1e-9;return k0*(k0-1)/k1
    def tail(P):
        d=cap(P,(.2,.75,.65),(.95,.95,.72),.42,.25);d=smin(d,cap(P,(.95,.95,.72),(1.42,.8,1.28),.25,.13),.18)
        a=ell(P,(1.24,.76,1.70),(.20,.12,.42),(0,-34,0));b=ell(P,(1.80,.76,1.42),(.20,.12,.42),(0,68,0));return smin(d,smin(a,b,.12),.14)
    def body(P):
        d=ell(P,(0,0,1.0),(1.02,.92,.98));d=smin(d,ell(P,(0,-.05,1.35),(.86,.8,.72)),.3)
        d=smin(d,ell(P,(0,-.93,.98),(.47,.42,.19),(-6,0,0)),.13)
        if o['mieng'] in('ha','o'): d=smin(d,ell(P,(0,-.84,.62 if o['mieng']=='ha' else .69),(.34,.32,.12),(12,0,0)),.10)
        else: d=smin(d,ell(P,(0,-.90,.82),(.40,.34,.13)),.05)
        if o['mieng']=='ha': d=smax(d,-ell(P,(0,-1.0,.775),(.36,.42,.115),(4,0,0)),.05)
        if o['mieng']=='o': d=smax(d,-ell(P,(0,-1.1,.80),(.17,.4,.1)),.04)
        f=smin(ell(P,(0,.42,2.0),(.11,.34,.42),(-28,0,0)),ell(P,(0,.72,2.24),(.07,.26,.16),(-15,0,0)),.12) if not o['non'] else 9
        d=smin(d,f,.16) if not o['non'] else d
        d=smin(d,tail(P),.18);d=smin(d,fl(P,-1,o['L'],o['Ly']),.10);return smin(d,fl(P,1,o['R'],o['Ry']),.10)
    def col(v):
        x,y,z=v.T;top,bl,wh,pk=lin('#0f6fd8'),lin('#2ba3f5'),lin('#fffaf2'),lin('#ff8f9c')
        c=bl+(top-bl)*ss(.9,2.1,z)[:,None]
        # bụng trắng: mặt trước, dưới mõm
        r=np.sqrt((x/.80)**2+((z-.42)/.55)**2);b=(1-ss(.80,1.02,r))*(y<-.25)
        r2=np.sqrt((x/.46)**2+((z-.72)/.20)**2);b=np.maximum(b,(1-ss(.85,1.02,r2))*(y<-.6))
        c=c+(wh-c)*b[:,None]
        for s in(-1,1):
            d=np.sqrt((x-s*.68)**2+(z-.98)**2*1.5);k=(1-ss(.04,.24,d))*(y<-.2)*.85;c=c+(pk-c)*k[:,None]
        if o['mieng'] in('ha','o'):
            m=ell(v,(0,-1.0,.775),(.36,.42,.115),(4,0,0)) if o['mieng']=='ha' else ell(v,(0,-1.1,.80),(.17,.4,.1));k=1-ss(.012,.035,m);c=c+(lin('#7d1f33')-c)*k[:,None]
        return c
    mesh(body,(-2.0,-1.6,-.15),(2.4,1.5,2.75),.021,'than',skin,col)
    if o['mieng']=='ha': sph((0,-1.0,.69),.2,mat('luoi','#ff7f8f',.3,.3,.5),(1.05,1.0,.42),(-6,0,0))
    ink=mat('muc','#0c1626',.2,0,.8)
    if o['mieng']=='cuoi': tube([(-.33,-1.17,.93),(-.2,-1.29,.86),(0,-1.335,.84),(.2,-1.29,.86),(.33,-1.17,.93)],.018,mat('m1','#0f4f8f',.4))
    if o['mieng']=='meu': tube([(-.2,-1.26,.83),(-.08,-1.33,.875),(.08,-1.33,.875),(.2,-1.26,.83)],.018,mat('m1','#0f4f8f',.4))
    # mắt
    for s in(-1,1):
        c=V([s*.415,-.60,1.36]);R=.325
        if o['mat'] in('mo','len'):
            white=mat('w','#ffffff',.12,.1,1);sph(c,R,white)
            g=V([-s*.10,-1,.10 if o['mat']=='mo' else .42]);g/=np.linalg.norm(g)
            def disc(g,ang,off,m,cc=c,RR=R):
                h=math.cos(ang);rot=Vector(g).to_track_quat('Z','Y').to_euler();r0=RR*math.sin(ang);bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,location=cc);ob=bpy.context.object;ob.scale=[RR+off]*3;ob.rotation_euler=rot
                import bmesh;bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,h),plane_no=(0,0,1),clear_inner=True);bm.to_mesh(ob.data);bm.free();ob.data.materials.append(m);ob.data.shade_smooth()
            disc(g,1.02,.006,mat('iris2','#4cc3f5',.12,0,1));disc(g,.86,.010,mat('iris','#1558b8',.12,0,1));disc(g,.64,.014,mat('pup','#060b16',.08,0,1))
            glow=mat('sang','#ffffff',.2,0,0,emit=2.2)
            for (dx,dz,q) in((-.13,.14,.075),(.12,-.12,.036)):
                n=V([dx+g[0]*R,g[1]*R,dz+g[2]*R]);n=n/np.linalg.norm(n)*(R+.012);sph(c+n,q,glow,(1,1,1.05))
        else:
            k=1 if o['mat']=='cuoi' else -1;tube([(c[0]+a,-.945+.62*(c[0]+a)**2,1.34+k*(.17*(1-(a/.24)**2)-.04)) for a in np.linspace(-.24,.24,7)],.042,ink)
    if o['ao']=='em':
        red=mat('khan','#e8231f',.55,.1,.1)
        def kh(P):
            q=P-V([0,0,.47]);q=q@rotm((10,0,0));sx,sy=.955,.875;r=np.linalg.norm(q[...,:2]/V([sx,sy]),axis=-1);dr=(r-1)*.9;return np.sqrt((dr/.085)**2+(q[...,2]/.135)**2)*.085-.085
        mesh(kh,(-1.2,-1.2,.1),(1.2,1.2,.9),.022,'khan',red)
        sph((0,-.98,.30),.125,red,(1.15,.8,1));
        for s in(-1,1): poly([(-.09,.05),(.09,.05),(.21,-.32),(0,-.24),(-.13,-.30)] if s>0 else [(-.09,.05),(.09,.05),(.13,-.30),(0,-.24),(-.21,-.32)],.035,red,(s*.07,-1.0,.25),(-24,s*-20,s*8),.03)
    if o['non']:
        T=Matrix.Translation((.03,-.02,1.76))@Euler((math.radians(-7),math.radians(o.get('nghieng',9)),0)).to_matrix().to_4x4()
        straw=mat('non','#f3d79a',.6,.1,.1);n=straw.node_tree;b=next(x for x in n.nodes if x.type=='BSDF_PRINCIPLED')
        N=180;prof=[(0.0,.74),(.05,.735),(.12,.66)]+[(.12+1.0*t,.66-.62*t+.045*math.sin(math.pi*t)) for t in np.linspace(.03,1,60)]
        prof=[(r+.0,z+.010*abs(math.sin(i*math.pi/7.5)) ) for i,(r,z) in enumerate(prof)]
        prof+=[(1.135,.03),(1.12,.005),(1.09,.01)]+[(.12+.97*t-.02,.61-.60*t+.045*math.sin(math.pi*t)) for t in np.linspace(.97,.0,20)]
        vs=[(1.04*r*math.cos(2*math.pi*j/N),1.04*r*math.sin(2*math.pi*j/N),z*1.32-.06) for r,z in prof for j in range(N)];fs=[(i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j) for i in range(len(prof)-1) for j in range(N)]
        me=bpy.data.meshes.new('non');me.from_pydata(vs,[],fs);me.update();ob=bpy.data.objects.new('non',me);bpy.context.collection.objects.link(ob);me.materials.append(straw);me.shade_smooth();ob.matrix_world=T
        # vân lá toả tròn
        a=me.color_attributes.new('c','FLOAT_COLOR','POINT');A,B=lin('#f2cf86'),lin('#cf943c');C=[]
        for i,(r,z) in enumerate(prof):
            for j in range(N): k=.5+.5*math.sin(j*2*math.pi/N*45);w=.55*k+.35*(i%8<1);C+=[*(A+(B-A)*min(1,w)),1]
        a.data.foreach_set('color',C);at=n.nodes.new('ShaderNodeVertexColor');at.layer_name='c';n.links.new(at.outputs['Color'],b.inputs['Base Color'])
    if o['ao']=='thay':
        gold=mat('kinh','#5b2d91',.25,0,.8)
        for s in(-1,1):
            bpy.ops.mesh.primitive_torus_add(major_radius=.36,minor_radius=.034,major_segments=96,minor_segments=24,location=(s*.425,-.88,1.35),rotation=(math.radians(82),0,math.radians(s*17)));add(gold).data.shade_smooth()
            tube([(s*.77,-.76,1.38),(s*.92,-.4,1.42),(s*.95,0,1.42)],.03,gold)
        tube([(-.075,-.98,1.40),(0,-1.0,1.44),(.075,-.98,1.40)],.03,gold)
        bow=mat('no','#ffb21f',.4,.1,.4)
        for s in(-1,1): sph((s*.19,-.97,.36),.16,bow,(1.15,.5,.8),(0,s*-14,0))
        sph((0,-1.0,.36),.075,bow)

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

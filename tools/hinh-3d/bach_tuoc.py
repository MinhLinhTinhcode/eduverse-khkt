"""Bach tuoc vang, linh vat cua EduVerse: tam xuc tu (2 tay, 4 chan truoc, 2 chan sau), hai vay nhu bach tuoc Dumbo.
Dung bang ma, khong lay tu kho hinh nao. Goi dung(dict, px, spp, tep, them)."""
import sys
from lib import *
import bmesh,time,os
BONG=True
def bez(p,n=12):
    p=[V(q,dtype=float) for q in p];out=[]
    for t in np.linspace(0,1,n):
        q=p
        while len(q)>1: q=[q[i]*(1-t)+q[i+1]*t for i in range(len(q)-1)]
        out.append(q[0])
    return out
def limb(P,pts,r0,r1,tip=None,k=.05):
    """xuc tu: thuon dan, dau tron phong nhe"""
    n=len(pts)-1;d=None
    for i in range(n):
        a=r0+(r1-r0)*(i/n);b=r0+(r1-r0)*((i+1)/n);q=cap(P,pts[i],pts[i+1],a,b);d=q if d is None else np.minimum(d,q)
    if tip: d=smin(d,np.linalg.norm((P-pts[-1])/V([1,.72,1]),axis=-1)-tip,.08)
    return d
O=dict(mat='mo',mieng='ha',nhin=(0,0),mi=0,mitilt=0,L=[(-.78,-.2,1.0),(-1.25,-.35,.75),(-1.35,-.5,1.1)],R=[(.78,-.2,1.0),(1.35,-.3,1.05),(1.45,-.35,1.75)],chan=0,nghieng=(0,0,0),nhay=0,co=(1,1,1),vay=(18,18),kinh=False,khan=True)
FY=1.40
def dung(o,px=512,spp=64,f='x.png',them=None,cam=None):
    o=dict(O,**o);reset()
    LP=bez(o['L'],14);RP=bez(o['R'],14)
    legs=[];w=o['chan']
    for a in(-66,-22,22,66):
        t=math.sin(math.radians(a));c=math.cos(math.radians(a));legs.append(bez([(t*.50,-c*.30,.66),(t*.66,-c*.48,.46-.1*w),(t*(.90+.14*w),-c*(.68+.05*w),.36-.26*w)],9))
    back=[bez([(t*.42,.25,.62),(t*.62,.42,.46),(t*.80,.5,.36-.2*w)],7) for t in(-1,1)]
    def head(P):
        d=ell(P,(0,0,1.36),(1.20,1.0,.92));d=smin(d,ell(P,(0,.03,1.88),(.92,.78,.74)),.6)
        d=smin(d,cap(P,(0,.05,2.30),(0,.08,2.58),.34,.17),.40);d=smin(d,ell(P,(0,0,.78),(.66,.58,.36)),.25)
        for s in(-1,1): d=smin(d,ell(P,(s*.62,-.58,1.14),(.28,.24,.20)),.25)
        return d
    def fin(P,s,a):
        q=(P-V([s*.60,.10,2.10]));q=q@rotm((0,-s*(a-14),0));q=q.copy();q[...,0]*=s;x=q[...,0];q[...,1]=q[...,1]*2.0
        return cap(q,(.02,0,.0),(.64,0,.24),.40,.20)*.6
    mz=1.04
    def mouth(P):
        if o['mieng']=='ha': return np.maximum(ell(P,(0,-1.0,mz+.07),(.27,.5,.30)),P[...,2]-(mz+.065+.10*P[...,0]**2*6))
        if o['mieng']=='to': return np.maximum(ell(P,(0,-1.0,mz+.09),(.34,.5,.38)),P[...,2]-(mz+.09+.7*P[...,0]**2))
        if o['mieng']=='o': return ell(P,(0,-1.0,mz),(.105,.5,.125))
        return np.full(P.shape[:-1],9.)
    def body(P):
        d=head(P)
        for s,a in((-1,o['vay'][0]),(1,o['vay'][1])): d=smin(d,fin(P,s,a),.10)
        for l in legs+back: d=smin(d,limb(P,l,.30,.225),.09)
        d=smin(d,limb(P,LP,.21,.15,.19),.10);d=smin(d,limb(P,RP,.21,.15,.19),.10)
        return smax(d,-mouth(P),.035)
    def front(x,z):
        a,b=-2.,0.
        for _ in range(36):
            m=(a+b)/2
            if head(V([[x,m,z]],dtype=float))[0]>0: a=m
            else: b=m
        return b
    armd=lambda v,L:np.min([np.linalg.norm(v-p,axis=-1) for p in L],0)
    def col(v):
        x,y,z=v.T;A,B=lin('#ffc20a'),lin('#ffd83a')
        c=lin('#ffb400')+(B-lin('#ffb400'))*ss(.1,1.5,z)[:,None]
        c=c+(lin('#ffa31a')-c)*(ss(.80,1.25,np.abs(x))*ss(2.0,2.25,z))[:,None]          # dau vay am hon
        c=c+(lin('#2a86ff')-c)*(ss(2.435,2.465,z-.22*x*x)*(np.abs(x)<.45))[:,None]          # chop nhung muc xanh
        for s in(-1,1):
            r=np.sqrt(((x-s*.70)/.19)**2+((z-1.12)/.125)**2);c=c+(lin('#ff7a3d')-c)*((1-ss(.35,1.1,r))*(y<-.2)*.60)[:,None]
        for L in(LP,RP):                                                      # dau tay sang mau
            q=np.linalg.norm(v-L[-1],axis=-1);c=c+(lin('#fff0b0')-c)*((1-ss(.20,.33,q))*.85)[:,None]
        m=mouth(v);c=c+(lin('#7a1431')-c)*(1-ss(.008,.03,m))[:,None];return c
    skin=mat('da','#ffffff',.42,.30,.22,vc=True);b=next(x for x in skin.node_tree.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Subsurface Radius'].default_value=(.30,.20,.06);b.inputs['Sheen Weight'].default_value=0 if BONG else .25
    if BONG: b.inputs['Roughness'].default_value=.16;b.inputs['Coat Weight'].default_value=1;b.inputs['Coat Roughness'].default_value=.015;b.inputs['Coat IOR'].default_value=1.75;b.inputs['Subsurface Weight'].default_value=.22
    mesh(body,(-2.3,-1.7,-.55),(2.3,1.3,3.2),.0165,'than',skin,col)
    if o['mieng'] in('ha','to'):
        k=1 if o['mieng']=='ha' else 1.3;sph((0,front(0,mz-.1)+.20,mz-.135*k),.17*k,mat('luoi','#ff7288',.3,.3,.6),(1.0,1,.55),(-8,0,0))
        if o['mieng']=='to': sph((0,front(0,mz)+.14,mz+.10),.2,mat('rang','#ffffff',.2,.1,.8),(.95,.5,.22))
    ink=mat('muc','#3a1c08',.15,0,1);glow=mat('sang','#ffffff',.2,0,0,emit=2.4)
    if o['mieng']=='cuoi': tube([(x,front(x,mz+.02-.09*math.cos(x/.2*1.35))-.006,mz+.02-.09*math.cos(x/.2*1.35)) for x in np.linspace(-.2,.2,9)],.022,ink)
    if o['mieng']=='lech': tube([(x,front(x,mz-.03+.10*((x+.12)/.3)**2)-.006,mz-.03+.10*((x+.12)/.3)**2) for x in np.linspace(-.16,.24,9)],.024,ink)
    # mat
    ex,ez=.44,1.43
    for i,s in enumerate((-1,1)):
        k=o['mat'] if isinstance(o['mat'],str) else o['mat'][i];x=s*ex;y=front(x,ez)
        if k=='mo' or k=='hep':
            c=V([x,y+.13,ez]);R=V([.315,.24,.385]);N=(128,64)
            bpy.ops.mesh.primitive_uv_sphere_add(segments=N[0],ring_count=N[1],location=c);e=bpy.context.object;e.scale=R;e.rotation_euler=(0,0,math.radians(s*12));e.data.shade_smooth()
            me=e.data;vs=np.array([q.co[:] for q in me.vertices]);gx,gz=o['nhin'];X=vs[:,0]-gx*.30-s*-.0;Z=vs[:,2]-gz*.26;r=np.sqrt((X/.86)**2+(Z/.90)**2)
            cc=np.tile(lin('#ffffff'),(len(vs),1));iris=lin('#3b1d7a')+(lin('#a65bff')-lin('#3b1d7a'))*ss(.25,-.75,Z)[:,None] if False else lin('#35a0ff')+(lin('#0f2f8f')-lin('#35a0ff'))*ss(-.75,.25,Z)[:,None]
            w=(1-ss(.93,.985,r))[:,None];cc=cc+(iris-cc)*w;rp=np.sqrt((X/.56)**2+((Z-.04)/.62)**2);cc=cc+(lin('#081230')-cc)*(1-ss(.9,1.0,rp))[:,None]
            cc[vs[:,1]>-.05]=lin('#ffffff')
            a=me.color_attributes.new('c','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.concatenate([cc,np.ones((len(cc),1))],1).astype(np.float32).ravel());e.data.materials.append(mat('mat','#ffffff',.08,0,1,vc=True))
            def on(u,w_): 
                n=V([u,-math.sqrt(max(0,1-u*u-w_*w_)),w_]);a=math.radians(s*12);p=n*R;return c+V([p[0]*math.cos(a)-p[1]*math.sin(a),p[0]*math.sin(a)+p[1]*math.cos(a),p[2]])
            hz=.42 if not o['mi'] else -.02;sph(on(-.30+gx*.25,hz+gz*.2),.075 if not o['mi'] else .055,glow,(1,.5,1.15));sph(on(.34+gx*.25,-.30+gz*.2),.036,glow,(1,.5,1));sph(on(.18+gx*.25,.52+gz*.2),.024,glow,(1,.5,1)) if not o['mi'] else None
            cover=o['mi'] if k=='mo' else .42
            if cover>0:                                                       # mi mat: tao than thai
                lid=mat('mi','#ffc52a',.16 if BONG else .42,.25,1 if BONG else .2);bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,location=c);l=bpy.context.object;l.scale=R*1.055;l.rotation_euler=(0,0,math.radians(s*12))
                bm=bmesh.new();bm.from_mesh(l.data);t=math.radians(-s*o['mitilt']);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,1-2*cover),plane_no=(math.sin(t),0,math.cos(t)),clear_inner=True);bm.to_mesh(l.data);bm.free();l.data.materials.append(lid);l.data.shade_smooth()
                so=l.modifiers.new('s','SOLIDIFY');so.thickness=.06;so.offset=1
        else:
            g=1 if k=='cuoi' else -1
            tube([(x+u,front(x+u,ez+g*(.15*(1-(u/.22)**2)-.05))-.004,ez+g*(.15*(1-(u/.22)**2)-.05)) for u in np.linspace(-.22,.22,9)],.040,ink)
        by,ba=o.get('may',((.44,8),(.44,8)))[i];z0=ez+by                          # long may ngan, dam
        if k!='khong': tube([(x+u,front(x+u,z0+s*-u*math.tan(math.radians(ba))+.03*(1-(u/.12)**2))-.004,z0+s*-u*math.tan(math.radians(ba))+.03*(1-(u/.12)**2)) for u in np.linspace(-.12,.12,5)],.032,mat('may','#b06400',.4,0,.3))
    if o['khan']:
        red=mat('khan','#e3202a',.6,.1,.05)
        def kh(P):
            q=(P-V([0,-.02,.72]))@rotm((8,0,0));r=np.linalg.norm(q[...,:2]/V([.86,.79]),axis=-1);return np.sqrt(((r-1)*.76/.07)**2+(q[...,2]/.115)**2)*.07-.07
        mesh(kh,(-1.1,-1.1,.4),(1.1,1.0,1.05),.02,'khan',red);sph((0,-.88,.60),.105,red,(1.15,.8,1))
        for s in(-1,1): poly([(-.07,.05),(.07,.05),(.17,-.30),(.0,-.22),(-.10,-.28)] if s>0 else [(-.07,.05),(.07,.05),(.10,-.28),(0,-.22),(-.17,-.30)],.03,red,(s*.06,-.93,.56),(-22,s*-22,s*8),.025)
    if o['kinh']:
        g=mat('gong','#5b2d91',.2,0,1)
        for s in(-1,1):
            y=front(s*ex,ez);bpy.ops.mesh.primitive_torus_add(major_radius=.415,minor_radius=.034,major_segments=96,minor_segments=24,location=(s*ex*1.02,y-.075,ez),rotation=(math.radians(88),0,math.radians(s*15)));add(g).data.shade_smooth()
            tube([(s*.83,y+.06,ez+.04),(s*1.02,y+.36,ez+.09),(s*1.10,y+.72,ez+.09)],.028,g)
        y0=front(0,ez);tube([(-.06,y0-.05,ez+.05),(0,y0-.07,ez+.09),(.06,y0-.05,ez+.05)],.028,g)
        n=mat('no','#2f7df0',.3,.1,.8)
        for s in(-1,1): sph((s*.21,-.86,.60),.17,n,(1.15,.5,.8),(0,s*-14,0))
        sph((0,-.90,.60),.08,n)
    if them: them()
    # dang nguoi
    piv=bpy.data.objects.new('piv',None);bpy.context.collection.objects.link(piv);piv.location=(0,0,.5);bpy.context.view_layer.update()
    for ob in list(bpy.context.scene.objects):
        if ob is not piv and ob.type in('MESH','CURVE','FONT') and not ob.name.startswith('ngoai'): ob.parent=piv;ob.matrix_parent_inverse=piv.matrix_world.inverted()
    piv.rotation_euler=[math.radians(a) for a in o['nghieng']];piv.scale=o['co'];piv.location=(0,0,.5+o['nhay'])
    canh_may(px,spp,cam=cam or (-.45,-12.4,1.9),look=(0,-.2,1.45),lens=72)
    if BONG:
        for ob in bpy.context.scene.objects:
            if ob.type=='LIGHT':
                ob.visible_glossy=False
                if ob.location.y>0: ob.data.energy*=.45
        def area(loc,sz,e,c,t=(0,0,1.4)):
            l=bpy.data.lights.new('l','AREA');l.shape='ELLIPSE';l.size,l.size_y=sz;l.energy=e;l.color=c;ob=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(ob);ob.location=loc;ob.rotation_euler=(Vector(t)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
        area((-5.6,-2.2,2.4),(.55,3.2),70,(1,1,1));area((5.8,-1.8,2.2),(.45,3.2),60,(.9,.96,1));area((-2.6,-2.6,6.2),(1.5,1.1),62,(1,1,1))
    bpy.context.scene.view_settings.exposure=.20 if BONG else .25
    chup(f)
def star(c,s,e,col='#ffc21a'):
    P=[((1 if i%2==0 else .56)*math.sin(i*math.pi/5),(1 if i%2==0 else .56)*math.cos(i*math.pi/5)) for i in range(10)]
    p=poly(P,.12,mat('sao',col,.25,.1,.7),c,e,.13,s);p.name='ngoai'

"""Anh bia thi nghiem (8:5, phu kin khung). python bia.py 960 60 ohm kimloai dien tu ...  -> bia/<ten>.webp"""
import sys,os,math,time
from canh import *
import bmesh
def phong(tren,duoi,ban,px,spp,cam,look,lens,mau=(1,.95,.88),nen=.55,mo=None):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.use_denoising=True;s.cycles.device='CPU';s.render.film_transparent=False
    s.render.resolution_x=px;s.render.resolution_y=px*5//8;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.view_settings.view_transform='Khronos PBR Neutral';s.view_settings.exposure=.12;s.cycles.max_bounces=12;s.cycles.transmission_bounces=12
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND');bg.inputs[0].default_value=(.85,.92,1,1);bg.inputs[1].default_value=nen
    # tuong: chuyen mau tren-duoi, tu phat sang nhe
    bpy.ops.mesh.primitive_plane_add(size=40,location=(0,9,4),rotation=(math.pi/2,0,0));o=bpy.context.object;m=bpy.data.materials.new('tuong');m.use_nodes=True;n=m.node_tree;n.nodes.clear()
    g=n.nodes.new('ShaderNodeNewGeometry');x=n.nodes.new('ShaderNodeSeparateXYZ');r=n.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=-1;r.inputs[2].default_value=6.5;c=n.nodes.new('ShaderNodeValToRGB');c.color_ramp.elements[0].color=hexc(duoi);c.color_ramp.elements[1].color=hexc(tren);e=n.nodes.new('ShaderNodeEmission');e.inputs[1].default_value=1.0;u=n.nodes.new('ShaderNodeOutputMaterial')
    n.links.new(g.outputs['Position'],x.inputs[0]);n.links.new(x.outputs['Z'],r.inputs[0]);n.links.new(r.outputs[0],c.inputs[0]);n.links.new(c.outputs[0],e.inputs[0]);n.links.new(e.outputs[0],u.inputs[0]);o.data.materials.append(m)
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,1.2,-.25));b=bpy.context.object;b.scale=(30,9,.5)
    if ban=='go': b.data.materials.append(go())
    else: b.data.materials.append(M('ban',ban,rough=.18,coat=.8))
    def den(loc,sz,en,c,t=(0,0,.8)):
        l=bpy.data.lights.new('l','AREA');l.size=sz;l.energy=en;l.color=c;ob=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(ob);ob.location=loc;ob.rotation_euler=(Vector(t)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    den((-4,-3.5,5.5),2.4,430,mau);den((4.5,-2.5,3.2),2,150,(.8,.9,1));den((1.5,5,4.5),2.2,300,(.9,.95,1))
    k=bpy.data.cameras.new('c');k.lens=lens;ob=bpy.data.objects.new('c',k);bpy.context.collection.objects.link(ob);ob.location=cam;ob.rotation_euler=(Vector(look)-Vector(cam)).to_track_quat('-Z','Y').to_euler();s.camera=ob
    k.dof.use_dof=True;k.dof.focus_distance=(Vector(mo or look)-Vector(cam)).length;k.dof.aperture_fstop=1.6 if lens<60 else 2.4
def go():
    m=bpy.data.materials.new('go');m.use_nodes=True;n=m.node_tree;b=next(x for x in n.nodes if x.type=='BSDF_PRINCIPLED');t=n.nodes.new('ShaderNodeTexCoord');p=n.nodes.new('ShaderNodeMapping');p.inputs['Scale'].default_value=(.35,5,1);q=n.nodes.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=2.2;q.inputs['Detail'].default_value=8;q.inputs['Distortion'].default_value=1.2
    c=n.nodes.new('ShaderNodeValToRGB');c.color_ramp.elements[0].position=.3;c.color_ramp.elements[0].color=hexc('#9a5f2c');c.color_ramp.elements[1].position=.72;c.color_ramp.elements[1].color=hexc('#dca566')
    n.links.new(t.outputs['Object'],p.inputs[0]);n.links.new(p.outputs[0],q.inputs[0]);n.links.new(q.outputs[0],c.inputs[0]);n.links.new(c.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.32;b.inputs['Coat Weight'].default_value=.35;b.inputs['Coat Roughness'].default_value=.12;return m
def day(P,r,m): return tube(P,r,m)
def donghoa(c,chu,ti,mau,vach,so,quay):
    """dong ho kim: hop den bong, mat trang, kim do. ti: 0..1"""
    R=rotm((-20,0,quay));T=lambda x,y,z:tuple(V(c)+R@V([x,y,z]));e=(-20,0,quay)
    box(c,(1.62,.62,1.5),M('hop'+chu,mau,rough=.16,coat=1),e,.12);box(T(0,-.315,.12),(1.36,.03,.98),M('mat'+chu,'#fffef8',rough=.5,coat=.2),e,.05)
    k=M('vach'+chu,'#16202c',rough=.4);O=(0,-.335,-.28);L=.78
    f=lambda t,l:T(O[0]+l*math.sin(math.radians(-50+100*t)),O[1],O[2]+l*math.cos(math.radians(-50+100*t)))
    for i in range(vach*5+1): t=i/(vach*5);to=i%5==0;tube([f(t,L-(.11 if to else .06)),f(t,L)],.011 if to else .006,k)
    E=tuple(math.radians(a) for a in e)
    def chuv(s,p,z,mm):
        cu=bpy.data.curves.new('tx','FONT');cu.body=s;cu.size=z;cu.extrude=.004;cu.offset=.006;cu.align_x='CENTER';cu.align_y='CENTER';o=bpy.data.objects.new('tx',cu);bpy.context.collection.objects.link(o);cu.materials.append(mm);o.location=p;o.rotation_euler=(Euler(E).to_matrix()@Euler((math.pi/2,0,0)).to_matrix()).to_euler()
    for i,x in enumerate(so): chuv(x,f(i/(len(so)-1),L-.20),.125,k)
    chuv(chu,T(0,-.338,-.10),.27,M('chu'+chu,'#0a5fb0' if chu=='A' else '#c4211b',rough=.4))
    tube([T(0,-.352,-.28),f(ti,L-.05)],.013,M('kim','#e3141a',rough=.25,coat=.8));sph(T(0,-.36,-.28),.055,M('truc','#20262e',rough=.2,metal=.8))
    for s,cl in((-1,'#e02424'),(1,'#20262e')): cyl(T(s*.42,-.33,-.58),.085,.13,M('coc'+cl,cl,rough=.2,coat=1),(70,0,quay),bev=.02)
    return T(-.42,-.42,-.58),T(.42,-.42,-.58)
def ohm(px,spp):
    phong('#1d8fb8','#bfeefa','go',px,spp,(.0,-7.4,2.9),(0,0,.80),50,mo=(0,-.4,.8))
    a0,a1=donghoa((-1.55,.35,.80),'A',1/3,'#1c2a3c',6,('0','1','2','3'),12);v0,v1=donghoa((1.55,.35,.80),'V',6/15,'#1c2a3c',5,('0','3','6','9','12','15'),-12)
    # dien tro 6 ohm: xanh lam, den, vang kim, vang kim; dat tren de su
    th=M('than','#e9cfa0',rough=.28,coat=.7);bac=M('bac','#dfe5ea',rough=.12,metal=1);z=.42;y=-1.55
    mesh(lambda P:smin(cap(P,(-.42,y,z),(.42,y,z),.20,.20),np.minimum(np.linalg.norm(P-V([-.46,y,z]),axis=-1)-.265,np.linalg.norm(P-V([.46,y,z]),axis=-1)-.265),.06),(-.9,y-.4,z-.4),(.9,y+.4,z+.4),.018,'dt',th)
    for x,c,r in((-.46,'#1f5fd0',.272),(-.17,'#15181c',.206),(.12,'#d9a520',.206),(.46,'#d9a520',.272)):
        cyl((x,y,z),r,.11,M('v'+c+str(x),c,rough=.2,coat=.8,metal=.7 if c=='#d9a520' else 0),(0,90,0),bev=.01)
    for s in(-1,1):
        tube([(s*.68,y,z),(s*1.12,y,z)],.032,bac);box((s*1.12,y,.2),(.26,.26,.44),M('tru%d'%s,'#c98f2b',rough=.2,metal=1),bev=.04);sph((s*1.12,y,.46),.10,bac,(1,1,.7))
    do,xanh=M('dd','#e3201f',rough=.25,coat=.8),M('dx','#1769d6',rough=.25,coat=.8)
    day([a1,(-.95,-.62,.05),(-1.0,-1.1,.05),(-1.12,y,.42)],.045,do)                        # ampe ke noi tiep
    day([a0,(-2.35,-.9,.05),(-3.3,-.9,.05),(-5.0,-.2,.05)],.045,do)
    day([v0,(.75,-.55,.05),(.1,-.85,.05),(-.7,-.95,.05),(-1.05,-1.2,.06),(-1.12,y+.05,.44)],.036,do)   # von ke mac hai dau dien tro
    day([v1,(1.95,-.75,.05),(1.55,-1.25,.05),(1.12,y,.44)],.036,xanh)
    day([(1.12,y,.40),(1.5,-1.95,.05),(2.6,-1.9,.05),(5.0,-1.2,.05)],.045,xanh)
def h111(px,spp):
    """Hinh 11.1: bong den sang, ampe ke, ba dien tro (mau nhu trong js/tn-den.js)"""
    den();bpy.context.view_layer.update();L=[o for o in bpy.context.scene.objects];Q=np.array([o.matrix_world@Vector(p) for o in L if o.type!='LIGHT' for p in o.bound_box]);lo=Q.min(0);hi=Q.max(0);k=2.35/(hi[2]-lo[2])
    g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g)
    for o in L:
        if o.parent is None: o.parent=g
    g.scale=(k,)*3;X=-1.35;g.location=(X-(lo[0]+hi[0])/2*k,.55,.30-lo[2]*k)
    for o in L:
        if o.type=='LIGHT': o.data.energy*=k*k
    phong('#123a63','#4f8fc4','go',px,spp,(0,-8.3,3.1),(0,0,1.0),50,mau=(1,.9,.75),nen=.38,mo=(0,-.3,1))
    l=bpy.data.lights.new('sang','POINT');l.energy=90;l.color=(1,.78,.38);l.shadow_soft_size=.25;o=bpy.data.objects.new('sang',l);bpy.context.collection.objects.link(o);o.location=(X,.05,1.75);o.visible_camera=False;o.visible_transmission=False;o.visible_glossy=False
    bpy.ops.mesh.primitive_plane_add(size=5.2,location=(X,3.2,2.0),rotation=(math.pi/2,0,0));q=bpy.context.object;m=bpy.data.materials.new('quang');m.use_nodes=True;n=m.node_tree;n.nodes.clear();t=n.nodes.new('ShaderNodeTexCoord');v=n.nodes.new('ShaderNodeVectorMath');v.operation='LENGTH';r=n.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=0;r.inputs[2].default_value=2.5;r.inputs[3].default_value=.62;r.inputs[4].default_value=0;r.interpolation_type='SMOOTHSTEP';e=n.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=hexc('#ffd257');e.inputs[1].default_value=1.1;tr=n.nodes.new('ShaderNodeBsdfTransparent');x=n.nodes.new('ShaderNodeMixShader');u=n.nodes.new('ShaderNodeOutputMaterial')   # quang sang quanh den
    n.links.new(t.outputs['Object'],v.inputs[0]);n.links.new(v.outputs['Value'],r.inputs[0]);n.links.new(r.outputs[0],x.inputs[0]);n.links.new(tr.outputs[0],x.inputs[1]);n.links.new(e.outputs[0],x.inputs[2]);n.links.new(x.outputs[0],u.inputs[0]);q.data.materials.append(m)
    box((X,.55,.17),(1.5,1.0,.34),M('de','#26323e',rough=.2,coat=1),bev=.10)
    a0,a1=donghoa((1.55,.55,.86),'A',.4/.6,'#1c2a3c',6,('0','0,2','0,4','0,6'),-10)
    su,bac=M('su','#fbf6ea',rough=.18,coat=.9),M('bac','#dfe5ea',rough=.12,metal=1)
    for i,c in enumerate(('#17a673','#f08a1d','#d93025')):
        x=(i-1)*1.62;y=-1.35;z=.22;cyl((x,y,z),.20,.98,su,(0,90,0),bev=.05);cyl((x-.33,y,z),.21,.17,M('m'+c,c,rough=.2,coat=1),(0,90,0),bev=.02);tube([(x-.70,y,z),(x+.70,y,z)],.03,bac)
        cu=bpy.data.curves.new('tx','FONT');cu.body='R'+str(i+1);cu.size=.25;cu.extrude=.004;cu.offset=.006;cu.align_x='CENTER';cu.align_y='CENTER';o=bpy.data.objects.new('tx',cu);bpy.context.collection.objects.link(o);cu.materials.append(M('chuR%d'%i,'#1b2733',rough=.5));o.location=(x+.09,y-.19,z+.08);o.rotation_euler=(math.radians(68),0,0)
    do,den_=M('dd','#e3201f',rough=.25,coat=.8),M('dx','#1769d6',rough=.25,coat=.8)
    day([(X+.72,.20,.2),(-.2,-.25,.05),(.5,-.2,.05),a0],.045,do);day([(X-.72,.20,.2),(-2.7,-.2,.05),(-5,.1,.05)],.045,do);day([a1,(2.6,-.5,.05),(3.4,-.5,.05),(5.2,0,.05)],.045,den_)
def trobang(x,y,i,q=0,L=1.62):
    """dien tro su trang, dai mau o mot dau, nhan R1..R3 (nhu js/tn-den.js, js/tn-mach.js)"""
    su,bac=M('su','#fbf6ea',rough=.18,coat=.9),M('bac','#dfe5ea',rough=.12,metal=1);c=('#17a673','#f08a1d','#d93025')[i];z=.22
    cyl((x,y,z),.20,.98,su,(0,90,0),bev=.05);cyl((x-.33,y,z),.21,.17,M('m'+c,c,rough=.2,coat=1),(0,90,0),bev=.02);tube([(x-L/2,y,z),(x+L/2,y,z)],.03,bac)
    cu=bpy.data.curves.new('tx','FONT');cu.body='R'+str(i+1);cu.size=.25;cu.extrude=.004;cu.offset=.006;cu.align_x='CENTER';cu.align_y='CENTER';o=bpy.data.objects.new('tx',cu);bpy.context.collection.objects.link(o);cu.materials.append(M('chuR%d'%i,'#1b2733',rough=.5));o.location=(x+.09,y-.19,z+.08);o.rotation_euler=(math.radians(68),0,0)
def noitiep(px,spp):
    """Hinh 12.2: hai ampe ke chi nhu nhau, R1 noi tiep R2"""
    phong('#1f7fa8','#c9eefa','go',px,spp,(0,-7.9,3.0),(0,0,.72),50,mo=(0,-.5,.8))
    a0,a1=donghoa((-1.55,.45,.82),'A',.5,'#1c2a3c',6,('0','0,5','1','1,5'),10);b0,b1=donghoa((1.55,.45,.82),'A',.5,'#1c2a3c',6,('0','0,5','1','1,5'),-10)
    do,xanh=M('dd','#e3201f',rough=.25,coat=.8),M('dx','#1769d6',rough=.25,coat=.8);y=-1.45;trobang(-.95,y,0,L=1.7);trobang(.95,y,1,L=1.7)
    for x in(-1.82,0,1.82): cyl((x,y,.2),.10,.36,M('tru','#c98f2b',rough=.2,metal=1),bev=.03)
    day([a1,(-.9,-.45,.05),(-1.9,-.75,.05),(-1.95,-1.2,.1),(-1.82,y,.3)],.045,do);day([a0,(-2.6,-.5,.05),(-3.6,-.6,.05),(-5.2,0,.05)],.045,do)
    day([b0,(.9,-.45,.05),(1.9,-.75,.05),(1.95,-1.2,.1),(1.82,y,.3)],.045,xanh);day([b1,(2.6,-.5,.05),(3.6,-.6,.05),(5.2,0,.05)],.045,xanh)
def songsong(px,spp):
    """Hinh 12.4: mach chinh re thanh hai nhanh R1, R2"""
    phong('#2f8f7a','#d3f5e6','go',px,spp,(.35,-8.5,3.7),(.35,0,.62),50,mo=(.35,-.5,.7))
    a0,a1=donghoa((-2.05,.55,.82),'A',1.6/3,'#1c2a3c',6,('0','1','2','3'),14)
    do,xanh=M('dd','#e3201f',rough=.25,coat=.8),M('dx','#1769d6',rough=.25,coat=.8);X0,X1=-.45,2.75;Y=(-.05,-1.45)
    for i in(0,1): trobang(1.15,Y[i],i,L=1.9)
    tr=M('tru','#c98f2b',rough=.2,metal=1)
    for x in(X0,X1): cyl((x,-.75,.18),.15,.34,tr,bev=.04)
    day([a1,(-1.3,-.35,.05),(-.95,-.75,.05),(X0,-.75,.22)],.05,do);day([a0,(-3.2,-.6,.05),(-4.2,-.6,.05),(-5.6,0,.05)],.05,do)
    for i,s in((0,1),(1,-1)):
        day([(X0,-.75,.24),(X0+.12,-.75+s*.45,.2),(.2,Y[i],.22)],.045,do);day([(2.1,Y[i],.22),(X1-.12,-.75+s*.45,.2),(X1,-.75,.24)],.045,xanh)
    day([(X1,-.75,.22),(3.2,-.75,.05),(4.0,-.6,.05),(5.6,-.2,.05)],.05,xanh)
def ong(x,h,mau,y=0,R=.27,r=.235,H=1.75,z0=.16):
    g=M('tt','#ffffff',rough=.0,coat=0,trans=1);next(q for q in g.node_tree.nodes if q.type=='BSDF_PRINCIPLED').inputs['IOR'].default_value=1.25
    def quayv(p,m,N=80):
        vs=[(x+a*math.cos(2*math.pi*j/N),y+a*math.sin(2*math.pi*j/N),z0+b) for a,b in p for j in range(N)];fs=[(i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j) for i in range(len(p)-1) for j in range(N)]
        me=bpy.data.meshes.new('l');me.from_pydata(vs,[],fs);o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);me.materials.append(m);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();me.shade_smooth()
    day_=lambda q,k:[(q*math.sin(a),k-q*math.cos(a)) for a in np.linspace(.0001,math.pi/2,14)]
    quayv(day_(R,R)+[(R,H),(R+.05,H+.03),(R+.05,H+.06),(r,H+.05)]+[(r,R)]+day_(r,R)[::-1],g)
    q=M('nuoc%f'%x,mau,rough=.0,coat=0,trans=.96);next(k for k in q.node_tree.nodes if k.type=='BSDF_PRINCIPLED').inputs['IOR'].default_value=1.33
    quayv([(a*.985,b) for a,b in day_(r,R)]+[(r*.985,h),(.0001,h)],q)
def kimloai(px,spp):
    phong('#2aa58c','#d9fbe9','go',px,spp,(0,-7.6,2.35),(0,0,1.0),52,mo=(0,-.2,1.0))
    gg=go();
    for z,y,d in((1.28,0,.95),(.10,0,1.0)): 
        bpy.ops.mesh.primitive_cube_add(size=1,location=(0,y,z));o=bpy.context.object;o.scale=(4.5,d,.13);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        if z>1:
            for x in(-1.5,-.5,.5,1.5):
                bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.31,depth=1,location=(x,0,z));k=bpy.context.object;q=o.modifiers.new('b','BOOLEAN');q.object=k;q.operation='DIFFERENCE';q.solver='EXACT';k.hide_render=True;k.hide_viewport=False;k.display_type='WIRE'
        o.data.materials.append(gg)
    for s in(-1,1): box((s*2.18,0,.69),(.13,.95,1.2),gg,bev=.02)
    ong(-1.5,1.15,'#f4fbff');ong(-.5,1.15,'#f4fbff');ong(.5,1.15,'#7cc8ff');ong(1.5,1.15,'#e9f8ff')
    rng=np.random.RandomState(3);bt=M('bk','#ffffff',rough=.02,coat=1,emit=.35)
    # Zn trong HCl: suoi bot khi; Mg: bot manh hon; dinh sat trong CuSO4: dong do bam; dong trong HCl: khong phan ung
    zn=M('zn','#aab4be',rough=.35,metal=1)
    for i in range(6): sph((-1.5+rng.uniform(-.09,.09),rng.uniform(-.09,.09),.30+rng.uniform(0,.12)),.075,zn,(1,.8,.7),tuple(rng.uniform(0,90,3)))
    for i in range(34): sph((-1.5+rng.uniform(-.17,.17),rng.uniform(-.19,-.02),rng.uniform(.42,1.28)),rng.uniform(.012,.030),bt)
    box((-.5,0,.66),(.17,.03,.92),M('mg','#dfe4e8',rough=.25,metal=1),(0,6,20),.008)
    for i in range(85): sph((-.5+rng.uniform(-.19,.19),rng.uniform(-.2,0),rng.uniform(.28,1.30)),rng.uniform(.012,.036),bt)
    cu=M('cu','#e2602c',rough=.5,metal=.2,emit=.25);sat=M('sat','#8b949c',rough=.3,metal=1)
    tube([(.42,-.03,.34),(.55,-.03,1.27)],.05,cu);tube([(.55,-.03,1.27),(.60,-.03,1.62)],.045,sat);cyl((.605,-.03,1.64),.10,.035,sat,(0,8,0),bev=.008)
    for i in range(40): t=rng.rand();sph((.42+.13*t+rng.uniform(-.05,.05),-.03+rng.uniform(-.06,.03),.34+.9*t),rng.uniform(.016,.032),cu)
    tube([(1.5+.13*math.cos(a*2*math.pi),.13*math.sin(a*2*math.pi),.36+a*.13) for a in np.linspace(0,6,70)],.024,M('cud','#d9763f',rough=.2,metal=1))
MAU={'dien':('#1b6fb8','#ffe3a6','#134a78'),'tu':('#5a48c9','#d9d4ff','#2c2470'),'quang':('#0e1638','#33407e','#10183a'),'nangluong':('#1f8fe6','#e8f7ff','#5fae3f'),'hoa':('#1f9f8a','#dffbea','#0f6156'),'phantu':('#e0763a','#ffeecb','#8c3f18'),'trai':('#0f2f66','#6fb6ee','#0c2147'),'sinh':('#7a3fb8','#ffd9ec','#46206f'),'toan':('#d8485f','#ffe6c9','#8a2137'),'tin':('#1f8fc4','#d6f6ff','#12506f')}
CAM={'nangluong':((0,-9.6,2.0),(0,0,1.15)),'tu':((0,-9.6,2.3),(0,0,1.45)),'quang':((0,-8.6,2.5),(0,0,1.0)),'hoa':((0,-9.0,2.3),(0,0,1.05))}
def den():
    g=M('thuytinh','#fff6e0',rough=0,coat=0,trans=1);next(q for q in g.node_tree.nodes if q.type=='BSDF_PRINCIPLED').inputs['IOR'].default_value=1.12
    f=lambda k:lambda P:smin(np.linalg.norm(P-V([0,0,1.55]),axis=-1)-(.88-k),cap(P,(0,0,1.05),(0,0,.42),.5-k,.36-k),.3)
    mesh(f(0),(-1.1,-1.1,-.05),(1.1,1.1,2.6),.022,'v',g)
    d=M('daytoc','#ffb03a',emit=26);b=M('gia','#c9d2da',rough=.15,metal=1)
    tube([(-.34+.68*i/60,.07*math.cos(i*1.05),1.62+.07*math.sin(i*1.05)+.10*math.sin(math.pi*i/60)) for i in range(61)],.017,d)
    for s in(-1,1): tube([(s*.10,0,.35),(s*.14,0,.95),(s*.34,0,1.62)],.016,b)
    sph((0,0,.62),.12,M('truth','#eaf6ff',rough=.05,trans=.8),(1,1,2.2))
    m=M('ren','#c8a24a',rough=.22,metal=1);cyl((0,0,.10),.335,.62,m,bev=.03)
    for i in range(4): bpy.ops.mesh.primitive_torus_add(major_radius=.345,minor_radius=.045,major_segments=72,location=(0,0,.32-.14*i));add(m).data.shade_smooth()
    sph((0,0,-.24),.16,M('day','#2b3440',rough=.4),(1,1,.6))
    l=bpy.data.lights.new('b','POINT');l.energy=60;l.color=(1,.72,.35);l.shadow_soft_size=.3;o=bpy.data.objects.new('b',l);bpy.context.collection.objects.link(o);o.location=(0,0,1.6)
def langkinh():
    g=M('tl','#ffffff',rough=0,coat=0,trans=1);next(q for q in g.node_tree.nodes if q.type=='BSDF_PRINCIPLED').inputs['IOR'].default_value=1.45
    poly([(-1.0,0),(1.0,0),(0,1.73)],1.5,g,(0,.2,0),(0,0,-14),.03)
    poly([(-3.6,.42),(-.62,.86),(-.62,.90),(-3.6,.47)],.02,M('tt','#ffffff',emit=5),(0,-.62,0),(0,0,0),.004)
    for i,c in enumerate(('#ff2a2a','#ff8a14','#ffe01a','#27d05e','#1fa0ff','#3a4bff','#9a3cff')):
        y0=.94-.022*i;y1=lambda k:.70-.17*(i+k);poly([(.58,y0),(3.6,y1(0)),(3.6,y1(1)),(.58,y0-.022)],.02,M('c%d'%i,c,emit=3.2),(0,-.62,0),(0,0,0),.002)
def ethanol():
    ca=[M('C','#2a2f36',rough=.18,coat=1),M('O','#e3201f',rough=.18,coat=1),M('H','#f4f7fa',rough=.18,coat=1),M('lk','#aeb9c4',rough=.25,metal=.6)]
    C1,C2,O=V([-1.15,0,1.0]),V([.15,0,1.75]),V([1.45,0,1.0]);A=[(C1,.42,0),(C2,.42,0),(O,.40,1)];T=1.02
    h=lambda c,d:(c+T*V(d)/np.linalg.norm(d),.27,2)
    Hs=[(C1,h(C1,(-.94,0,-.33+.66))),(C1,h(C1,(-.25,-.82,-.52))),(C1,h(C1,(-.25,.82,-.52))),(C2,h(C2,(0,-.82,.57))),(C2,h(C2,(0,.82,.57))),(O,h(O,(.90,0,.44)))]
    for a,b in((C1,C2),(C2,O)): tube([tuple(a),tuple(b)],.095,ca[3])
    for a,b in Hs: tube([tuple(a),tuple(b[0])],.085,ca[3]);sph(tuple(b[0]),b[1],ca[2])
    for c,r,k in A: sph(tuple(c),r,ca[k])
    p=bpy.data.objects.new('p',None);bpy.context.collection.objects.link(p);bpy.context.view_layer.update()
    for o in list(bpy.context.scene.objects):
        if o is not p: o.parent=p
    p.rotation_euler=(0,0,math.radians(-28));bpy.context.view_layer.update()
    for o in list(bpy.context.scene.objects):
        if o is not p: q=o.matrix_world.copy();o.parent=None;o.matrix_world=q
    bpy.data.objects.remove(p)
def diacau():
    m=bpy.data.materials.new('dc');m.use_nodes=True;n=m.node_tree;b=next(x for x in n.nodes if x.type=='BSDF_PRINCIPLED');t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.abspath('datcau.png'));n.links.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.28;b.inputs['Coat Weight'].default_value=.6
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=64,radius=1.15,location=(0,0,1.45),rotation=(math.radians(14),0,math.radians(-106-90)));o=add(m);o.data.shade_smooth()
    k=M('vang','#d6a13a',rough=.18,metal=1);tube([(1.30*math.sin(a),.0,1.45+1.30*math.cos(a)) for a in np.linspace(0,math.pi,30)],.045,k);cyl((0,0,.10),.10,.35,k);cyl((0,0,-.10),.62,.10,k,bev=.04)
    for q in(-1,1): sph((0,0,1.45+q*1.24),.07,k)
def tuabin():
    w=M('tr','#f7fafc',rough=.25,coat=.6)
    for x,y,h,g in((-.2,0,2.45,30),(2.3,2.6,2.7,50),(-2.7,3.2,2.5,85)):
        cyl((x,y,h/2),.085,h,w,r2=.045,bev=0);box((x,y+.06,h+.03),(.15,.42,.16),w,bev=.05);sph((x,y-.20,h+.03),.10,w,(1,1.3,1))
        for k in range(3):
            a=math.radians(g+120*k);P=[];
            for t,c in((0,.05),(.12,.13),(.3,.12),(.7,.07),(1,.015)): P.append((t*1.25,c))
            P=[(u,v) for u,v in P]+[(u,-v*.35) for u,v in P[::-1]];poly(P,.02,w,(x,y-.22,h+.03),(0,-math.degrees(a),0),.012)
    c=M('co','#5fae3f',rough=.75,coat=0)
    for x,y,r,z in((-.2,.2,3.4,.42),(3.0,3,3.2,.5),(-3.2,3.6,3.4,.5)): sph((x,y,-z*.55),1,c,(r,2.0,z))
def chude(k,px,spp):
    a,b,c=MAU[k];dict(den=den,dien=den,quang=langkinh,phantu=ethanol,trai=diacau,nangluong=tuabin).get(k,D[k])();bpy.context.view_layer.update();moi=list(bpy.context.scene.objects)
    Q=np.array([o.matrix_world@Vector(p) for o in moi if o.type!='LIGHT' for p in o.bound_box]);lo=Q.min(0);hi=Q.max(0);cx=(lo[0]+hi[0])/2;h=hi[2]-lo[2];w=hi[0]-lo[0];L=62
    for o in moi: o.location.z+=.02-lo[2];o.location.x-=cx
    d=9.6 if k=='nangluong' else 8.4 if k=='quang' else max(h*L/(.74*22.5),w*L/(.80*36));phong(a,b,c,px,spp,(0,-d,h*.5+d*.13),(0,0,h*.5),L,mo=(0,0,h*.5))
def cho(k,px,spp):
    reset();ohm(px,spp) if k=='ohm' else h111(px,spp) if k=='h111' else noitiep(px,spp) if k=='noitiep' else songsong(px,spp) if k=='songsong' else kimloai(px,spp) if k=='kimloai' else chude(k,px,spp);chup(f'bia/{k}.png')
    from PIL import Image
    Image.open(f'bia/{k}.png').convert('RGB').resize((640,400),Image.LANCZOS).save(f'bia/{k}.webp','WEBP',quality=84,method=6)
if __name__=='__main__':
    os.makedirs('bia',exist_ok=True)
    for k in sys.argv[3:]: t=time.time();cho(k,int(sys.argv[1]),int(sys.argv[2]));print('XONG',k,round(time.time()-t),flush=True)

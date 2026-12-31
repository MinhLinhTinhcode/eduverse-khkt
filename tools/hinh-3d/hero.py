"""Linh vat trang dau: nhun, bat nhay, vay tay, nhay mat. python hero.py 640 28 linhvat chao -> khung/hero-<ten>_*.png"""
import sys,os,time,copy
from dong import *
def dang(o,ten):
    o=copy.deepcopy(dict(bach_tuoc.O,**o));a=o['nghieng'];g=1 if a[1]>=0 else -1;v=o['vay']
    up=lambda dz,dx:dict(L=[(-.86,-.2,1.0),(-1.40-dx,-.3,1.15),(-1.45-dx,-.35,1.95+dz)],R=[(.86,-.2,1.0),(1.40+dx,-.3,1.15),(1.45+dx,-.35,1.95+dz)])
    vui=dict(mat='cuoi',mieng='to')
    if ten=='nghi': return o
    if ten=='chop': o['mat']='nham';return o
    if ten=='nhun': o.update(co=(1.07,1.07,.88),chan=.35,vay=(v[0]-8,v[1]-8),nghieng=(4,0,0),**vui);return o
    if ten=='bat': o.update(co=(.96,.96,1.07),chan=.7,nhay=.30,vay=(34,34),nghieng=(0,0,0),**up(0,0),**vui);return o
    if ten=='cao': o.update(co=(1,1,1.02),chan=1,nhay=.52,vay=(42,42),nghieng=(0,g*4,0),**up(.12,.12),**vui);return o
    if ten[0]=='v':
        t=int(ten[1])/3;q=tuthe(o,t);q['nghieng']=(0,g*7,a[2]);q.update(vui);return q
    if ten=='nhay': o.update(mat=('mo','cuoi') if g>0 else ('cuoi','mo'),mieng='to',nghieng=(0,g*9,a[2]),vay=(v[0]+14,v[1]+14));return o
def dungyen(f):
    """mat troi dung yen tren troi, khong nhay theo linh vat"""
    if not f: return None
    def g():
        co=set(bpy.context.scene.objects);f()
        for o in bpy.context.scene.objects:
            if o not in co: o.name='ngoai'+o.name
    return g
TEN=['nghi','chop','nhun','bat','cao','v0','v1','v2','v3','nhay']
if __name__=='__main__':
    px,spp=int(sys.argv[1]),int(sys.argv[2]);os.makedirs('khung',exist_ok=True)
    for k in sys.argv[3:]:
        o,them=C[k]
        for t in TEN:
            f=f'khung/hero-{k}_{t}.png'
            if not os.path.exists(f): a=time.time();dung(dang(o,t),px,spp,f,dungyen(them));print('XONG',k,t,round(time.time()-a),flush=True)

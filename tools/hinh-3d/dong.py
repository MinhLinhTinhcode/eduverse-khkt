"""Cu dong cua linh vat: moi canh dung 5 tu the (0..4) va 1 lan chop mat, ghep thanh anh dong .webp"""
import sys,os,math,time,copy
import bach_tuoc
from canh import *
STEP=float(os.environ.get('BUOC','.021'))
_m=bach_tuoc.mesh
def _mesh(f,lo,hi,step,name,m,colf=None): return _m(f,lo,hi,max(step,STEP),name,m,colf)
bach_tuoc.mesh=_mesh
def tuthe(o,t,nham=False):
    """t: 0..1, mot nua nhip; t=0 la dung tu the anh tinh"""
    o=copy.deepcopy(dict(bach_tuoc.O,**o));s=math.sin(t*math.pi/2)
    for k,d in(('L',-1),('R',1)):
        P=[list(p) for p in o[k]];e=P[-1]
        if e[2]>1.5: e[0]+=d*.40*s;e[2]-=.10*s;P[1][0]+=d*.04*s          # tay gio cao: vay
        elif e[2]>.9: e[2]+=.16*s;e[0]+=d*.06*s
        elif abs(e[0])>1.3: e[2]+=.12*s;e[0]+=d*.05*s                    # tay buong: nhun
        o[k]=[tuple(p) for p in P]
    o['vay']=(o['vay'][0]+16*s,o['vay'][1]+16*s)
    a=o['nghieng'];o['nghieng']=(a[0],a[1]-(5*s if a[1]>=0 else -5*s),a[2])
    o['co']=(1-.025*s,1-.02*s,1+.045*s)
    if o['chan']: o['nhay']=o['nhay']+.16*s
    if nham:
        m=o['mat'];o['mat']='nham' if isinstance(m,str) else ('nham',m[1])
    return o
if __name__=='__main__':
    px,spp=int(sys.argv[1]),int(sys.argv[2]);os.makedirs('khung',exist_ok=True)
    for k in sys.argv[3:]:
        o,them=C[k];o0=dict(bach_tuoc.O,**o);mo=o0['mat']!='cuoi'
        ds=[(i/4,False,str(i)) for i in range(5)]+([(0,True,'n')] if mo else [])
        for t,n,ten in ds:
            f=f'khung/{k}_{ten}.png'
            if os.path.exists(f): continue
            a=time.time();dung(tuthe(o,t,n),px,spp,f,them);print(k,ten,round(time.time()-a),flush=True)

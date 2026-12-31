"""Ghep cac tu the thanh anh dong. python ghep.py <thu muc img/hinh>"""
import sys,os,glob,zlib
from PIL import Image,ImageChops
def mo(k,t): return Image.open(f'khung/{k}_{t}.png').convert('RGBA')
def hop(L):
    B=[a.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox() for a in L];return min(b[0] for b in B),min(b[1] for b in B),max(b[2] for b in B),max(b[3] for b in B)
def vuong(b,le=.03): w=int(max(b[2]-b[0],b[3]-b[1])*(1+2*le));return (b[0]+b[2])//2-w//2,(b[1]+b[3])//2-w//2,w
def cat(a,v):
    o=Image.new('RGBA',(v[2],v[2]));o.paste(a,(-v[0],-v[1]));return o
def khung(k): return {t:mo(k,t) for t in '01234n' if os.path.exists(f'khung/{k}_{t}.png')}
def luu(F,k,s,ra):
    r=zlib.crc32(k.encode())%900                       # moi con nghi mot nhip khac nhau
    vay=[(t,75) for t in '1234']+[('4',90)]+[(t,75) for t in '321']
    ds=[('0',600+r)]+vay+([('0',80)]+vay if s>=400 else [])+[('0',1000)]      # hinh lon vay hai lan, hinh nho mot lan cho nhe
    if 'n' in F: ds+=[('n',130),('0',700+r//2)]
    P={t:a.resize((s,s),Image.LANCZOS) for t,a in F.items()};L=[P[t] for t,_ in ds]
    f=f'{ra}/dong/{k}.webp';L[0].save(f,'WEBP',save_all=True,append_images=L[1:],duration=[d for _,d in ds],loop=0,quality=66,alpha_quality=70,method=6,minimize_size=True);return os.path.getsize(f)
if __name__=='__main__':
    ra=sys.argv[1];goc=sys.argv[2];os.makedirs(ra+'/dong',exist_ok=True);T=0
    for k in sorted({os.path.basename(f).rsplit('_',1)[0] for f in glob.glob('khung/*.png')}):
        if k[0]=='_': continue
        F=khung(k);v0=vuong(hop([F['0']]));v=vuong(hop(list(F.values())))
        s=420 if k in('linhvat','chao') else 300 if k in('em-chao','chuc-mung','co-gang','hoi-gv') else 160
        n=luu({t:cat(a,v) for t,a in F.items()},k,s,ra);T+=n;print(k,n)
        S=Image.open(f'{goc}/{k}.webp').convert('RGBA');q=400/v[2];w=round(v0[2]*q);o=Image.new('RGBA',(400,400));o.paste(S.resize((w,w),Image.LANCZOS),(round((v0[0]-v[0])*q),round((v0[1]-v[1])*q)));o.save(f'{ra}/{k}.webp','WEBP',quality=88,method=6)
    for a,b,k in(('_n1','_n2','nhom'),('_e1','_e2','em-nhom')):
        A,B=khung(a),khung(b)
        if len(A)<5 or len(B)<5: continue
        ha,hb=hop(list(A.values())),hop(list(B.values()));G={}
        for t in '01234n':
            p,q=[X.get(t,X['0']).crop(h) for X,h in((A,ha),(B,hb))];n=p.width;W=Image.new('RGBA',(int(n*2.2),int(n*2)));W.alpha_composite(q.resize((int(q.width*.88),int(q.height*.88)),Image.LANCZOS),(int(n*.74),0));W.alpha_composite(p,(0,int(n*.20)));G[t]=W
        v=vuong(hop(list(G.values())));G={t:cat(x,v) for t,x in G.items()};n=luu(G,k,160,ra);T+=n;print(k,n);G['0'].resize((400,400),Image.LANCZOS).save(f'{ra}/{k}.webp','WEBP',quality=88,method=6)
    print('tong',T)

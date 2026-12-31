"""Ghep hinh dong trang dau. python ghephero.py <thu muc img/hinh>"""
import sys,os
from ghep import *
from hero import TEN
KB=[('nghi',900),('nhun',110),('bat',80),('cao',130),('bat',80),('nhun',110),('bat',80),('cao',130),('bat',80),('nhun',120),('nghi',160)]+[('v0',80),('v1',80),('v2',80),('v3',110),('v2',80),('v1',80)]*2+[('v0',140),('nhay',800),('nghi',700),('chop',130),('nghi',900)]
for k in('linhvat','chao'):
    F={t:Image.open(f'khung/hero-{k}_{t}.png').convert('RGBA') for t in TEN};v=vuong(hop(list(F.values())),.02);F={t:cat(a,v) for t,a in F.items()};s=360
    P={t:a.resize((s,s),Image.LANCZOS) for t,a in F.items()};L=[P[t] for t,_ in KB];f=f'{sys.argv[1]}/dong/{k}.webp'
    L[0].save(f,'WEBP',save_all=True,append_images=L[1:],duration=[d for _,d in KB],loop=0,quality=56,alpha_quality=60,method=6,minimize_size=True);F['nghi'].resize((400,400),Image.LANCZOS).save(f'{sys.argv[1]}/{k}.webp','WEBP',quality=90,method=6);print(k,os.path.getsize(f),v)

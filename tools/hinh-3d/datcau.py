"""Ban do Trai Dat cho anh bia, ve tu du lieu Natural Earth (mien cong cong) kem trong goi geopandas 0.14"""
import shapefile
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
W,H=4096,2048;a=Image.new('L',(W,H),0);d=ImageDraw.Draw(a)
r=shapefile.Reader('ne/geopandas/datasets/naturalearth_lowres/naturalearth_lowres.shp')
for s in r.shapes():
    P=list(s.parts)+[len(s.points)]
    for i in range(len(P)-1): d.polygon([((x+180)/360*W,(90-y)/180*H) for x,y in s.points[P[i]:P[i+1]]],fill=255)
m=np.asarray(a.filter(ImageFilter.GaussianBlur(1.5)))/255.
lat=np.abs(np.linspace(90,-90,H))[:,None];lon=np.linspace(-180,180,W)[None];rng=np.random.RandomState(1)
n=sum(np.asarray(Image.fromarray(rng.rand(2**k,2**(k+1)).astype('f4')).resize((W,H),Image.BICUBIC))/2.0**(k-3) for k in(3,4,5,6,7));n=(n-n.min())/(n.max()-n.min())
la=np.linspace(90,-90,H)[:,None];kho=np.exp(-((la-23)/9)**2)*((lon>-17)&(lon<75))+np.exp(-((la+25)/8)**2)*((lon>115)&(lon<145))+.7*np.exp(-((la-42)/6)**2)*((lon>75)&(lon<112))+.6*np.exp(-((la-37)/8)**2)*((lon>-118)&(lon<-102))
kho=np.clip(kho*1.2+(n-.5)*.4*(kho>.15),0,1)[...,None]
g=np.array([46,140,70])*(.75+.5*n[...,None]);x=g*(1-kho)+np.array([222,184,120])*kho;bang=np.clip((lat-66+8*(n-.5))/6,0,1)[...,None];x=x*(1-bang)+245*bang
bien=np.array([18,98,190])*(.85+.3*n[...,None]);o=x*m[...,None]+bien*(1-m[...,None]);Image.fromarray(np.clip(o,0,255).astype('u1')).save('datcau.png')

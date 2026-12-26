import sys; sys.path.insert(0,'/home/claude')
from cut import *
def holes(a,minsz=60,ymax=999,mn=244):
    lb,k=nd.label(a.min(2)>=246); ed=set(np.unique(np.r_[lb[0],lb[-1],lb[:,0],lb[:,-1]]))
    ids=[i for i,s in enumerate(nd.find_objects(lb),1) if i not in ed and (lb[s]==i).sum()>=minsz and s[0].stop<ymax]
    return np.isin(lb,ids)
def drop(c,m):
    """갇힌 흰 칸을 지우고 가장자리를 둘레 선 색으로"""
    m2=nd.binary_dilation(m,iterations=1); band=nd.binary_dilation(m,iterations=3)&~m2; core=~nd.binary_dilation(m,iterations=3)&(c[...,3]>250)
    ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True); F=c[ix[0],ix[1]][...,:3].astype(float); v=F-255
    al=np.clip(((c[...,:3]-255.)*v).sum(2)/np.maximum((v*v).sum(2),1),0,1); o=c.copy(); e=band&(al<.97)
    o[...,:3][e]=F[e]; o[...,3][e]=(al[e]*255); o[...,3][m2]=0; return o
def lit(o,darks,col,minA=30,tol=60,rad=0):
    r=o.astype(float).copy()
    for dk in darks:
        d=np.sqrt(((o[...,:3].astype(float)-dk)**2).sum(2)); m=(d<tol*.55)&(o[...,3]>200); 
        lb,k=nd.label(m); sz=np.bincount(lb.ravel()); keep=np.isin(lb,[i for i in range(1,k+1) if sz[i]>=minA])
        keep=nd.binary_opening(keep,iterations=1) if not rad else nd.binary_dilation(cv2.erode(keep.astype('uint8'),np.ones((2*rad+1,)*2,'uint8'))>0,iterations=rad+2)&(d<tol)
        w=cv2.GaussianBlur(nd.binary_dilation(keep,iterations=1).astype('float32'),(3,3),.7)*np.clip(1.5-d/tol,0,1)
        ys=np.linspace(0,1,o.shape[0])[:,None]
        c=np.array(col,float); r[...,:3]=r[...,:3]*(1-w[...,None])+c*w[...,None]
    return r.round().clip(0,255).astype('uint8')
Y=(255,222,128); O=(255,196,112)
H={'camp-tent-1':(.72,[(110,78,68)],O,400),'camp-tent-3':(1,[(94,62,54),(82,50,43)],Y,60),'camp-tent-3-day':(1,0,0,0),
'camp-treehouse-1':(.84,[(96,113,56),(88,104,50)],O,300),'camp-treehouse-3':(1,[(52,82,108),(60,92,118)],Y,14),'camp-treehouse-3-day':(1,0,0,0),
'camp-petalhouse-1':(.72,[(86,98,112)],Y,60),'camp-petalhouse-3':(1,[(86,98,112),(78,88,100)],Y,14),'camp-petalhouse-4':(1,[(86,98,112),(78,88,100)],Y,14),'camp-petalhouse-4-day':(1,0,0,0)}
from collections import Counter
for n,(z,dk,col,mA) in H.items():
    a=load(n); c=cut(a)
    if 'tent-3' in n: c=drop(c,holes(a,60,400))
    ys,xs=np.where(c[...,3]>8); box=(ys.min(),ys.max()+1,xs.min(),xs.max()+1)
    if n.endswith('-day'): box=BX
    BX=box; o=c[box[0]:box[1],box[2]:box[3]]
    if dk:
        h=cv2.cvtColor(o[...,:3],cv2.COLOR_RGB2HSV); q=(o[...,3]>250)&(h[...,2]<135); print(n,Counter(map(tuple,(o[...,:3][q]//6*6).tolist())).most_common(5))
    W=round(900*z); 
    def out(o,nm):
        im=Image.fromarray(o); im=im.resize((W,round(im.height*W/im.width)),Image.LANCZOS)
        if z<1: P=Image.new('RGBA',(900,im.height),(0,0,0,0)); P.paste(im,((900-W)//2,0)); im=P
        im.save(M+nm+'.webp',quality=86,method=6)
    out(o,n)
    if dk: out(lit(o,dk,col,mA,rad=5 if n in('camp-tent-1','camp-tent-3','camp-treehouse-1') else 0),n+'-lit')
a=load('icons8'); c=cut(a); m=holes(a,60); c=drop(c,m); lb,k=nd.label(nd.binary_dilation(c[...,3]>20,iterations=4))
B=sorted([s for i,s in enumerate(nd.find_objects(lb),1) if (lb[s]==i).sum()>3000],key=lambda s:(s[0].start>250,s[1].start))
for s,nm in zip(B,'map bag can basket cafe book note flask'.split()): save(bb(c[s]),f'ic8-{nm}.webp',h=min(bb(c[s]).shape[0],220))

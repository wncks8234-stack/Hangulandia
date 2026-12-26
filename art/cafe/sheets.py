from PIL import Image,ImageDraw,ImageFont
from block2 import SPEC,Z,RX,RY,LX,LY,drawbox,f,fb,fs
import json
def proj(sc):
    return lambda u,v,z=0:(sc*(RX*u+LX*v),sc*(RY*u+LY*v-z))
def bbox(du,dv,h,sc):
    p=proj(sc);pts=[p(u,v,z) for u in (0,du) for v in (0,dv) for z in (0,h)]
    xs=[a for a,_ in pts];ys=[b for _,b in pts];return min(xs),min(ys),max(xs),max(ys)
def chairparts(): # seat + back as (u0,v0,du,dv,h)
    du,dv,hc,_=SPEC['chair'];return [(0,0,du,dv,0.5*Z),(du-0.1,0,0.1,dv,hc*Z)]
def parts(n):
    if n=='chair':return chairparts()
    du,dv,hc,_=SPEC[n];return [(0,0,du,dv,hc*Z)]
def size(n,sc):
    P=parts(n);bs=[bbox(du,dv,h,sc) for (_,_,du,dv,h) in P]
    x0=min(b[0] for b in bs);y0=min(b[1] for b in bs);x1=max(b[2] for b in bs);y1=max(b[3] for b in bs)
    du=max(a+c for a,_,c,_,_ in P);dv=max(b+d for _,b,_,d,_ in P)
    ax,ay=proj(sc)(du/2,dv/2,0)   # 발 위치 = 바닥 칸 가운데
    return x0,y0,x1,y1,ax,ay
def sheet(names,sc,out,labels):
    W,H=1536,1024;im=Image.new('RGB',(W,H),'white');d=ImageDraw.Draw(im)
    sizes=[size(n,sc) for n in names];ws=[s[2]-s[0] for s in sizes]
    gap=(W-sum(ws))/(len(names)+1);x=gap;base=H*0.62
    for n,s,w in zip(names,sizes,ws):
        x0,y0,x1,y1,ax,ay=s;ox=x-x0;oy=base-y1+ (y1-y0)/2
        p=lambda u,v,z=0,ox=ox,oy=oy:(proj(sc)(u,v,z)[0]+ox,proj(sc)(u,v,z)[1]+oy)
        for (u0,v0,du,dv,h) in parts(n):drawbox(d,p,u0,v0,du,dv,h,(175,175,175),ol=(60,60,60))
        if labels:
            d.text((x+w/2,oy+y1+40),SPEC[n][3],font=fb,fill=(30,30,30),anchor='mm')
            d.text((x+w/2,oy+y1+75),f'{round(w/sc)}×{round((y1-y0)/sc)}',font=f,fill=(90,90,90),anchor='mm')
        x+=w+gap
    im.save(out)
sheet(['ju','ck','ca'],4,'sheet-machines.png',False);sheet(['ju','ck','ca'],4,'sheet-machines-guide.png',True)
sheet(['table','chair','show','plant'],2.6,'sheet-furniture.png',False);sheet(['table','chair','show','plant'],2.6,'sheet-furniture-guide.png',True)
rows=[]
for n in ['char','ju','ck','ca','table','chair','show','plant']:
    x0,y0,x1,y1,ax,ay=size(n,1)
    rows.append((n,SPEC[n][3],SPEC[n][0],SPEC[n][1],SPEC[n][2],round(x1-x0),round(y1-y0),round(ax-x0),round(ay-y0)))
json.dump(rows,open('spec.json','w'),ensure_ascii=False)
for r in rows:print(r)

from PIL import Image, ImageDraw
import math
S=4; W=220*S
def lp(name,label,emb):
    im=Image.new('RGBA',(W,W),(0,0,0,0)); d=ImageDraw.Draw(im)
    c=W//2; r=int(W*0.47)
    d.ellipse([c-r,c-r,c+r,c+r],fill=(63,49,41,255),outline=(43,33,28,255),width=3*S)
    for k in range(6):
        rr=int(r*(0.92-k*0.07)); d.ellipse([c-rr,c-rr,c+rr,c+rr],outline=(84,68,58,255),width=S)
    d.arc([c-int(r*0.85),c-int(r*0.85),c+int(r*0.85),c+int(r*0.85)],200,250,fill=(120,102,90,255),width=4*S)
    lr=int(r*0.45); d.ellipse([c-lr,c-lr,c+lr,c+lr],fill=label,outline=(255,255,255,200),width=2*S)
    emb(d,c,c-lr*0.2,lr*1.05)
    hr=int(r*0.03); y=c+int(lr*0.62); d.ellipse([c-hr,y-hr,c+hr,y+hr],fill=(63,49,41,255))
    im.resize((220,220),Image.LANCZOS).save(f'cf-mu-{name}.webp',quality=92)
def carrot(d,x,y,lr):
    s=lr*0.55; d.polygon([(x-s*0.35,y-s*0.2),(x+s*0.35,y-s*0.2),(x,y+s*0.9)],fill=(240,140,60,255))
    for dx in(-0.15,0,0.15): d.ellipse([x+dx*s-s*0.12,y-s*0.65,x+dx*s+s*0.12,y-s*0.15],fill=(110,170,90,255))
def rain(d,x,y,lr):
    s=lr*0.5
    for dx,dy in((-0.5,0.0),(0.0,0.3),(0.5,-0.05)):
        X,Y=x+dx*s,y+dy*s; d.ellipse([X-s*0.18,Y,X+s*0.18,Y+s*0.36],fill=(90,140,200,255)); d.polygon([(X-s*0.16,Y+s*0.1),(X+s*0.16,Y+s*0.1),(X,Y-s*0.3)],fill=(90,140,200,255))
def sun(d,x,y,lr):
    s=lr*0.26; d.ellipse([x-s,y-s,x+s,y+s],fill=(250,190,60,255))
    for k in range(8):
        a=k*math.pi/4; d.line([x+math.cos(a)*s*1.35,y+math.sin(a)*s*1.35,x+math.cos(a)*s*1.85,y+math.sin(a)*s*1.85],fill=(250,190,60,255),width=int(s*0.25))
def tea(d,x,y,lr):
    s=lr*0.5; d.rounded_rectangle([x-s*0.55,y-s*0.05,x+s*0.45,y+s*0.6],radius=int(s*0.2),fill=(120,160,110,255))
    d.arc([x+s*0.25,y+s*0.05,x+s*0.75,y+s*0.45],270,90,fill=(120,160,110,255),width=int(s*0.12))
    for dx in(-0.25,0.05): d.arc([x+dx*s-s*0.15,y-s*0.6,x+dx*s+s*0.15,y-s*0.1],100,260,fill=(170,150,130,255),width=int(s*0.09))
lp('cafe',(252,231,166,255),carrot); lp('cafe2',(205,222,240,255),rain); lp('cafe3',(255,220,170,255),sun); lp('cafe4',(222,236,214,255),tea)
ims=[Image.open(f'cf-mu-{n}.webp') for n in ('cafe','cafe2','cafe3','cafe4')]
o=Image.new('RGBA',(880,220),(255,246,236,255))
for i,m in enumerate(ims): o.alpha_composite(m,(i*220,0))
o.save('all.png')

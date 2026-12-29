from PIL import Image,ImageDraw,ImageFont,ImageFilter
import sys
import numpy as np,colorsys,subprocess,os
R='/home/claude/hangulandia/';M=R+'assets/media/'
from fontTools.ttLib import TTFont
fp='/tmp/hand.ttf'
f=TTFont(R+'src/rain/a/yoolmi-hand.woff');f.flavor=None;f.save(fp);cm=f.getBestCmap()
def vtext(size,cols,fs,gap,cw,ink,blur=0):
    im=Image.new('RGBA',size,(0,0,0,0));d=ImageDraw.Draw(im);F=ImageFont.truetype(fp,fs);x=size[0]-cw/2
    for c in cols:
        y=fs*.55
        for ch in c:
            assert ch==' ' or ord(ch) in cm,ch
            if ch!=' ': d.text((x,y),ch,font=F,fill=ink,anchor='mm',stroke_width=1,stroke_fill=ink);y+=gap
            else:y+=gap*.45
        x-=cw
    return im
def persp(im,quad,size):
    w,h=im.size;src=[(0,0),(w,0),(w,h),(0,h)];A=[]
    for (X,Y),(x,y) in zip(src,quad):
        A+= [[x,y,1,0,0,0,-X*x,-X*y],[0,0,0,x,y,1,-Y*x,-Y*y]]
    b=[v for p in src for v in p];k=np.linalg.solve(np.array(A,float),np.array(b,float));return im.transform(size,Image.PERSPECTIVE,k,Image.BICUBIC)
# L7
a=Image.open(M+'film-L1.webp').convert('RGB');W,H=a.size;p=np.asarray(a).astype(float)/255
# 낮빛: 분홍 · 보라를 걷어 내고 밝게
g=p.copy();lum=p.mean(2,keepdims=True)
yy=np.arange(H)[:,None]/H
# 하늘 마스크: 위쪽에서 이어진 하늘색 영역
import scipy.ndimage as nd
r,gc,b=p[...,0],p[...,1],p[...,2]
L0=p.mean(2)
sky=(L0>.64)&(b>.57)&(yy<.345)
mt=((b-r)>.09)&(yy>.295)&(yy<.41)&(L0<.8)&(np.arange(W)[None,:]>150)
mt=nd.binary_opening(nd.binary_closing(mt,iterations=2),iterations=1)
sky&=~mt
sky[395:450,300:372]|=(~mt[395:450,300:372])&(L0>.64)[395:450,300:372]
sky[:, :6]=sky[:,6:7];sky[:,-6:]=sky[:,-7:-6]
lab,n=nd.label(sky);keep=np.zeros_like(sky)
for i in range(1,n+1):
    c=(lab==i)
    if c.sum()>40: keep|=c
keep=nd.binary_closing(keep,iterations=3)&(yy<.345);keep[:3]=keep[3];m=nd.gaussian_filter(keep.astype(float),1.0)[...,None]
t=np.clip(yy/.34,0,1)[...,None];blue=np.array([.53,.79,.97])*(1-t)+np.array([.90,.96,.98])*t
# 구름: 둘레 하늘보다 붉고 밝은 곳, 세 덩이만
xx=np.arange(W)[None,:];box=np.zeros_like(L0)
for X0,Y0,X1,Y1 in[(0,95,180,200),(110,195,318,262),(530,160,800,250),(800,40,900,100)]:box[Y0:Y1,X0:X1]=1
base=nd.median_filter(r[:, 420:470].mean(1),41)[:,None]
cloud=np.clip((r-base-.035)/.07,0,1)*box*(np.arange(H)[:,None]<265);cloud=nd.gaussian_filter(cloud,.8)[...,None]
day=blue*(1-cloud*.92)+np.array([1,1,.995])*cloud*.92
# 산: 보라 → 옅은 초록빛 파랑
mt=nd.gaussian_filter((mt&~keep).astype(float),.8)[...,None]
land=p*np.array([1.0,1.04,1.0]);land=np.clip(1-(1-land)*.86,0,1);land=land*.94+np.array([1,.99,.92])*.06
land=land*(1-mt)+(np.array([.60,.76,.84])+(L0[...,None]-.6)*.3)*mt
o=land*(1-m)+day*m
X=np.arange(W)[None,:]*np.ones((H,1));Yp=np.arange(H)[:,None]*np.ones((1,W))
Z=(keep|nd.binary_dilation((b-r)>.04,iterations=2))&(X>196)&(X<900)&(Yp>395)&(Yp<492)&(L0>.36)&~((r>b*1.25)&(L0<.6))
Z[395:434,225:560]=True;Z[395:455,225:360]=True
Z=nd.gaussian_filter(nd.binary_closing(Z,iterations=3).astype(float),.8)
rx=[196,250,330,430,520,610,700,790,900];ry=[425,410,436,418,434,420,440,424,470]
from scipy.interpolate import PchipInterpolator
rd=PchipInterpolator(rx,ry)(np.clip(np.arange(W),196,900))[None,:]
in_=np.clip(Yp-rd+.5,0,1)[...,None];fill=day*(1-in_)+np.array([.66,.80,.86])*in_
o=o*(1-Z[...,None])+fill*Z[...,None]
im=Image.fromarray((np.clip(o,0,1)*255).astype('uint8'))
# 안내문: 흐린 글씨를 지우고 한글
d=ImageDraw.Draw(im);pap=Image.new('RGB',(W,H),(253,241,212));mk=Image.new('L',(W,H),0);ImageDraw.Draw(mk).rounded_rectangle((364,596,606,800),10,fill=255);im.paste(pap,(0,0),mk.filter(ImageFilter.GaussianBlur(4)))
T=vtext((250*3,212*3),['글 모르던 백성도','이제 스스로','읽을 수','있느니라'],86,80,165,(66,48,38,255)).resize((250,212),Image.LANCZOS);im.paste(T,(362,598),T)
# 앞사람 머리를 다시 위에
fr=Image.fromarray((np.clip(land,0,1)*255).astype('uint8'));hm=Image.new('L',(W,H),0);hd=ImageDraw.Draw(hm);hd.polygon([(275,860),(275,800),(300,768),(355,751),(410,768),(440,800),(445,860)],fill=255);im.paste(fr,(0,0),hm)
im=im.crop((9,9,W-9,H-18)).resize((W,H),Image.LANCZOS);im.save('L7.png')
# L8
a=Image.open(M+'film-L2.webp').convert('RGB');q=np.asarray(a).astype(float)/255
q=np.clip(q*np.array([1.05,1.03,.97])+.015,0,1);im=Image.fromarray((q*255).astype('uint8'))
quad=[(357,954),(668,983),(590,1092),(246,1062)]
T=vtext((900,420),['  보고 싶은','   당신에게'],88,74,146,(58,42,34,235));T=persp(T,quad,im.size)
# 붓과 손에 가리는 곳은 비움
msk=Image.new('L',im.size,255);ImageDraw.Draw(msk).polygon([(470,900),(500,1000),(560,1012),(600,960),(690,960),(690,900)],fill=0);T.putalpha(Image.composite(T.getchannel('A'),Image.new('L',im.size,0),msk));im.paste(T,(0,0),T)
# 입: 옅은 미소
S=4;c=im.crop((510,745,630,815)).resize((480,280),Image.LANCZOS);cd=ImageDraw.Draw(c)
px=im.getpixel((575,708));cd.rounded_rectangle((195,112,290,172),20,fill=im.getpixel((548,775)));cd.arc((200,94,284,158),20,160,fill=(120,72,58),width=9);c=c.resize((120,70),Image.LANCZOS);im.paste(c,(510,745))
im.save('L8.png')
s=Image.new('RGB',(1810,1350));s.paste(Image.open('L7.png'),(0,0));s.paste(im,(910,0));s.save('l78.png')

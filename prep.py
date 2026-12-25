# 새 그림 없이 쓸 재료: 앱 그림 · 받은 그림으로 장면 바탕 만들기
import cv2,numpy as np,os
from PIL import Image,ImageDraw,ImageFilter
M='/home/claude/promo/media/';A='art/'
def sv(im,k):im.convert('RGB').resize((1024,1536),Image.LANCZOS).save(A+k+'.png')
def op(k):return Image.open(A+k+'.png').convert('RGB')
def sp(k,w=None):
    im=Image.open(M+k+'.webp').convert('RGBA')
    if w and w!=im.width:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS);im=im.filter(ImageFilter.UnsharpMask(2,80,2)) if w>300 else im
    return im
# 연구소 바탕
def blur(k,o,r=16,b=1.0):sv(op(k).filter(ImageFilter.GaussianBlur(r)).point(lambda v:min(255,int(v*b))),o)
def base():  # 앱 연구소 바탕 · 흐린 바탕 (python3 prep.py 로 직접 돌릴 때만)
    h=Image.open(M+'cf-lab-st-holo.webp').convert('RGB');sv(h.crop((0,568,852,1846)),'L_holo')
    c=Image.open(M+'cf-lab-st-cap.webp').convert('RGB');sv(c.crop((0,300,852,1578)),'L_cap')
# 흐린 바탕
    blur('A1a','P_kit',14,1.02);blur('E5a','P_desk',34);blur('E3a','P_gar',22)
# 캡슐 빼기
def clean(k,o,box):
    im=cv2.imread(A+k+'.png');m=np.zeros(im.shape[:2],np.uint8);x0,y0,x1,y1=box;cv2.ellipse(m,((x0+x1)//2,(y0+y1)//2),((x1-x0)//2,(y1-y0)//2),0,0,360,255,-1);s=cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);r=cv2.inpaint(s,cv2.resize(m,(512,768)),9,cv2.INPAINT_TELEA);r=cv2.resize(r,(1024,1536),interpolation=cv2.INTER_CUBIC);a=cv2.GaussianBlur(m,(0,0),4)[...,None]/255.;cv2.imwrite(A+o+'.png',(im*(1-a)+r*a).astype(np.uint8))
def fill(k,o,box,up,dn,yr):  # 캡슐 자리를 부드러운 색으로 (잔이 앞을 가림)
    im=cv2.imread(A+k+'.png');x0,y0,x1,y1=box;Y=np.mgrid[0:1536,0:1024][0].astype(np.float32);u=np.clip((Y-yr+50)/100,0,1)[...,None];lay=np.float32(up)*(1-u)+np.float32(dn)*u;m=np.zeros(im.shape[:2],np.uint8);cv2.ellipse(m,((x0+x1)//2,(y0+y1)//2),((x1-x0)//2+6,(y1-y0)//2+6),0,0,360,255,-1);a=cv2.GaussianBlur(m,(0,0),5)[...,None]/255.;cv2.imwrite(A+o+'.png',(im*(1-a)+lay*a).astype(np.uint8))
# 유리잔(직접 그림): 비었을 때 f=0, 가득 f=1
def glass(f,w=520):
    S=2;W=w*S;H=int(W*1.42);im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im);t=int(W*.028);BR=(96,62,46,255)
    top,bot=int(H*.16),int(H*.95);xl=lambda y:W*.14+(y-top)/(bot-top)*W*.10;xr=lambda y:W-xl(y)
    d.polygon([(xl(top),top),(xr(top),top),(xr(bot),bot),(xl(bot),bot)],fill=(235,247,255,120))
    if f>0:
        y=int(bot-t-(bot-top)*.80*f);e=W*.035
        d.polygon([(xl(y)+t*1.4,y),(xr(y)-t*1.4,y),(xr(bot)-t*1.4,bot-t*1.4),(xl(bot)+t*1.4,bot-t*1.4)],fill=(255,158,66,255));d.ellipse([xl(y)+t*1.4,y-e,xr(y)-t*1.4,y+e],fill=(255,187,104,255))
        if f>=1:
            for x,yy,r in((.36,.55,.018),(.62,.68,.024),(.45,.80,.016),(.58,.47,.013)):d.ellipse([W*x-W*r,H*yy-W*r,W*x+W*r,H*yy+W*r],fill=(255,196,120,255))
    d.line([(xl(top),top),(xl(bot),bot-t),(xl(bot)+t,bot),(xr(bot)-t,bot),(xr(bot),bot-t),(xr(top),top)],fill=BR,width=t,joint='curve');d.ellipse([xl(top)-t/2,top-W*.045,xr(top)+t/2,top+W*.045],outline=BR,width=t)
    d.line([(W*.25,H*.30),(W*.285,H*.62)],fill=(255,255,255,190),width=int(W*.035));d.ellipse([W*.275,H*.66,W*.31,H*.66+W*.035],fill=(255,255,255,190))
    return im.resize((w,H//S),Image.LANCZOS)
if __name__=='__main__':
    base()
    for k in('A3a','A3b','A3b2'):
        im=op(k);print(k,im.size)
    for f in range(0,11):glass(f/10).save(f'art/_glass{f}.png')
    z=[op(k).resize((341,512)) for k in('A3a','A3b','A3b2','L_holo','P_kit','P_desk')];m=Image.new('RGB',(341*6,512));[m.paste(a,(i*341,0)) for i,a in enumerate(z)];m.paste(glass(1,200),(700,100),glass(1,200));m.save('/tmp/p.jpg')
def shadow(im,cx,cy,rx,ry,a=70):
    s=Image.new('RGBA',im.size,(0,0,0,0));ImageDraw.Draw(s).ellipse([cx-rx,cy-ry,cx+rx,cy+ry],fill=(140,80,45,a));return Image.alpha_composite(im.convert('RGBA'),s.filter(ImageFilter.GaussianBlur(9)))
def tray(k,o,cook=True,gl=True):
    im=op(k).convert('RGBA');cx,by=512,1172
    if gl:
        im=shadow(im,cx+14,by-6,170,34);g=glass(1,330);im.alpha_composite(g,(cx-165,by-g.height+22))
    if cook:
        p=sp('cf-pr-ck',370);bb=p.getbbox();p=p.crop(bb);im=shadow(im,cx+215,1262,190,34);im.alpha_composite(p,(cx+215-p.width//2,1268-p.height))
    sv(im,o)
def plane():
    im=cv2.imread(A+'B4b.png');h,w=im.shape[:2];x0,y0,x1,y1=int(.27*w),int(.26*h),int(.92*w),int(.49*h);c=im[y0:y1,x0:x1];g=c.astype(int);d=((g[...,0]<125)&(g.sum(2)<430)).astype(np.uint8);d=cv2.morphologyEx(d,cv2.MORPH_CLOSE,np.ones((5,5)))
    n,l,s,_=cv2.connectedComponentsWithStats(d);d=(l==1+s[1:,4].argmax()).astype(np.uint8);f=cv2.copyMakeBorder(d,1,1,1,1,cv2.BORDER_CONSTANT);cv2.floodFill(f,None,(0,0),2);a=((f!=2)*255).astype(np.uint8)[1:-1,1:-1];a=cv2.GaussianBlur(cv2.erode(a,np.ones((2,2))),(0,0),.8);x,y,ww,hh=cv2.boundingRect(a);cv2.imwrite(A+'_plane.png',np.dstack([c,a])[y:y+hh,x:x+ww])
def rim(k):  # 캡슐이 가리던 탁자 테두리 다시 그리기
    im=cv2.imread(A+k+'.png');S=np.array([(x,930-22*(1-((x-512)/190.)**2)) for x in range(318,735,4)]);fl=im[870:885,250:300].reshape(-1,3).mean(0);tb=np.median(im[1300:1320,430:600].reshape(-1,3),0);lay=im.copy()
    cv2.rectangle(lay,(270,810),(790,1330),tuple(map(float,tb)),-1);cv2.fillPoly(lay,[np.int32(np.vstack([S,[(770,935),(770,800),(300,800),(300,935)]]))],tuple(map(float,fl)));cv2.polylines(lay,[np.int32(S*16)],False,(58,100,158),7,cv2.LINE_AA,4)
    m=np.zeros(im.shape[:2],np.uint8);cv2.ellipse(m,(520,1050),(240,250),0,0,360,255,-1);cv2.ellipse(m,(665,890),(95,85),0,0,360,255,-1);m=cv2.GaussianBlur(m,(0,0),7)[...,None]/255.;cv2.imwrite(A+k+'.png',(im*(1-m)+lay*m).astype(np.uint8))
if __name__=='__main__':
    clean('A3a','P_t0',(310,830,760,1235));rim('P_t0')
    fill('A3b','P_g0',(338,862,672,1212),(172,212,250),(142,199,252),1090)
    e=cv2.imread(A+'A3b2.png')
    for x,y in((150,1014),(236,998)):cv2.ellipse(e,(x+1,y+1),(9,12),0,0,360,(48,56,74),-1,cv2.LINE_AA);cv2.circle(e,(x-2,y-4),4,(250,252,255),-1,cv2.LINE_AA)
    cv2.imwrite(A+'_a3.png',e);fill('_a3','_g1',(336,868,672,1312),(150,226,255),(142,199,252),1150)
    from film1 import load
    g=load('_g1','P_g0');base=cv2.imread(A+'P_g0.png');m=np.zeros((1536,1024),np.uint8);cv2.ellipse(m,(505,1235),(300,95),0,0,360,255,-1);a=cv2.GaussianBlur(m,(0,0),26)[...,None]/255.;cv2.imwrite(A+'P_g1.png',(g*(1-a)+base*a).astype(np.uint8))
    tray('P_t0','P_table');tray('P_t0','P_one',cook=False);tray('P_g0','P_guestA');tray('P_g1','P_guestB');plane()
    for k,o in(('P_one','P_one'),('P_table','P_table'),('P_guestA','P_guestA'),('P_guestB','P_guestB'),('E3c','P_door'),('A1a','P_d1'),('A7c','P_d2'),('A2a','P_d3'),('A2b','P_d4')):
        im=cv2.imread(A+k+'.png');cv2.imwrite(A+o+'.png',np.vstack([cv2.resize(im[:24],(1024,150),interpolation=cv2.INTER_LINEAR),im])[:1536])
    # 세 친구 (세 칸)
    m=Image.new('RGB',(1024,1536),(255,250,238))
    for i,(k,cx) in enumerate((('E4e',.475),('E4f',.46),('E4g',.44))):
        im=op(k);w=330;x=int(1024*cx);z=1.0;m.paste(im.crop((x-165,0,x+165,1536)),(8+i*339,0))
    m.save(A+'P_three.png')
    for k,o,z in(('I1','P_env',.86),('E6f','P_let',.87)):
        im=cv2.imread(A+k+'.png');q=cv2.resize(im,None,fx=z,fy=z,interpolation=cv2.INTER_AREA);h,w=q.shape[:2];x=(1024-w)//2;y=(1536-h)//2;cv2.imwrite(A+o+'.png',cv2.copyMakeBorder(q,y,1536-h-y,x,1024-w-x,cv2.BORDER_REFLECT))
    im=cv2.imread(A+'E5f.png');y=cv2.imread(A+'E5d.png')[430:1130,60:960];h,w=y.shape[:2];P=np.float32([(480+140,780+48),(480+425,780+53),(480+391,780+278),(480+104,780+248)]);T=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),P);g=cv2.warpPerspective(y,T,(1024,1536),flags=cv2.INTER_AREA);m=cv2.warpPerspective(np.full((h,w),255,np.uint8),T,(1024,1536));m=cv2.GaussianBlur(m,(0,0),1)[...,None]/255.*.92;cv2.imwrite(A+'P_f.png',(im*(1-m)+g*m).astype(np.uint8))

# 초대장 인트로 최종안: 챗GPT 그림 5장(I1~I5) + 율미 손글씨. 휘는 효과 없음
from intro import *
def fit(k):
    im=cv2.resize(art(k),(1080,1620),interpolation=cv2.INTER_CUBIC);r=cv2.resize(art('I3'),(1080,1620),interpolation=cv2.INTER_AREA);q=np.median(r[20:180].reshape(-1,3),0)/np.median(im[20:180].reshape(-1,3),0)
    return cv2.copyMakeBorder(np.clip(im*q,0,255).astype(np.uint8),150,150,0,0,cv2.BORDER_REFLECT)
IM={k:fit(k) for k in('I1','I2','I3','I4')}
def card2():
    c=art('I5');h,w=c.shape[:2];m=np.zeros((h+2,w+2),np.uint8);b=cv2.GaussianBlur(c,(0,0),2)
    for y in(8,h-8):cv2.floodFill(b.copy(),m,(8,y),0,(13,)*3,(13,)*3,4|(255<<8)|cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE)
    a=255-m[1:-1,1:-1];a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((41,41),np.uint8));n,l,st,_=cv2.connectedComponentsWithStats(a);i=1+st[1:,4].argmax();x,y,ww,hh=st[i][:4];print('카드',x,y,ww,hh)
    M=Image.new('L',(ww*3,hh*3),0);ImageDraw.Draw(M).rounded_rectangle([6,6,ww*3-7,hh*3-7],165,fill=255);M=np.array(M.resize((ww,hh),Image.LANCZOS));s=np.dstack([c[y:y+hh,x:x+ww],M]);k=960/ww;s=cv2.resize(s,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);H0=s.shape[0];p0,p1=int(H0*.36),int(H0*.66);ad=1300-H0
    s=np.vstack([s[:p0],cv2.resize(s[p0:p1],(s.shape[1],p1-p0+ad),interpolation=cv2.INTER_CUBIC),s[p1:]]);return pm(Image.fromarray(s[:,:,[2,1,0,3]]))
CC=card2()
sh=np.zeros((1420,1080,4),np.float32);cv2.rectangle(sh,(70,70),(1010,1350),(0,0,0,255),-1);SH=cv2.GaussianBlur(sh,(0,0),18);SH[...,:3]=SH[...,3:]/255*np.float32([110,110,170])
def txt(t,n,c=BR): 
    f=F(n);o=Image.new('RGBA',(int(f.getlength(t)+60),int(n*1.6)),(0,0,0,0));ImageDraw.Draw(o).text((o.width/2,o.height/2),t,font=f,fill=c+(255,),anchor='mm');return pm(o)
PT2=txt('Para ti',78,(122,78,52))
def scene(t):
    k=lerp(1.07,1.0,back(seg(t,0,.45),.8))+.012*seg(t,.45,3.2);a=IM['I1'];f=a
    if t>.8:f=mixf(a,IM['I2'],ez(seg(t,.8,.92)))
    f=f.copy()
    if t<1.0:put(f,PT2,540,1200,1,0,1)
    else:put(f,PT2,540,1200)
    if t>1.32:f=mixf(f,_pt(IM['I3']),ez(seg(t,1.32,1.40)))
    if t>2.25:f=mixf(f,_pt(IM['I4']),ez(seg(t,2.25,2.36)))
    g=math.sin(math.pi*seg(t,.8,1.5))
    if g>0:glow(f,540,830,520,(150,225,255),.35*g)
    f=cv2.warpAffine(f,np.float32([[k,0,540*(1-k)],[0,k,960*(1-k)]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);put(f,LG,540,1462,pop(t,1.8));return f
def _pt(im):
    f=im.copy();put(f,PT2,540,1200);return f
def f2(t):
    f=scene(min(t,3.6))
    r=ez(seg(t,2.95,3.45));cy=lerp(2720,960,r)
    if r>0:f=bright(f,.18*r,(190,190,235)) if r<1 else bright(f,.18,(190,190,235));put(f,SH,548,cy+14,1,0,.32);put(f,CC,540,cy)
    a=3.4
    if t>a:
        u=seg(t,a+1.65,a+2.6);e=ez(u);R=330*back((t-a)/.42,1.2) if u==0 else lerp(330,1250,e**1.7);q=1-ez(seg(u,0,.25));f=window(f,540,975,max(R,1),e) if False else window(f,540,lerp(975,960,e),max(R,1),e)
        put(f,TT,540,600,.80*pop(t,a+.15),al=q);put(f,LB3,540,1372,.86*pop(t,a+.32),al=q)
    return f
LB3=label('(1) EL PAÍS MARCHITO',72,(250,205,198))
if __name__=='__main__':
    if len(sys.argv)>1:
        Fm=[cv2.resize(f2(float(x)),(270,480),interpolation=cv2.INTER_AREA) for x in sys.argv[2:]]
        while len(Fm)%7:Fm.append(np.zeros_like(Fm[0]))
        cv2.imwrite(sys.argv[1],np.vstack([np.hstack(Fm[i:i+7]) for i in range(0,len(Fm),7)]),[1,90])
    else:
        p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-i','int2.wav','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','INT2.mp4'],stdin=subprocess.PIPE)
        for i in range(int(6.1*30)):p.stdin.write(f2(i/30).tobytes())
        p.stdin.close();p.wait()

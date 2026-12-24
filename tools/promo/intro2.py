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
LU=arc('COREANA YOOLMI',112,1150)
def _news():  # 큰 소식 이름표 + 반짝 선
    f=F(84);q=int(f.getlength('¡GRAN NOTICIA!'));w,h=q+90,128;S=2;o=Image.new('RGBA',((w+220)*S,(h+150)*S),(0,0,0,0));d=ImageDraw.Draw(o);x,y=110*S,75*S
    d.rounded_rectangle([x,y,x+w*S,y+h*S],34*S,fill=(240,138,62,255));d.text((x+w*S/2,y+h*S/2),'¡GRAN NOTICIA!',font=F(84*S),fill=CM+(255,),anchor='mm')
    cx,cy=x+w*S/2,y+h*S/2
    for a in(-158,-140,-112,-90,-68,-40,-22,22,158):
        r=math.radians(a);c,sn=math.cos(r),math.sin(r);k=min((w/2+20)/max(abs(c),1e-3),(h/2+20)/max(abs(sn),1e-3))*S;d.line([(cx+c*k,cy+sn*k),(cx+c*(k+34*S),cy+sn*(k+34*S))],fill=(246,190,84,255),width=9*S)
    return pm(o.resize((w+220,h+150),Image.LANCZOS))
NW=_news();HG=txt('HANGULANDIA',132);EP=txt('Episodio 1',86,(150,104,80));NM_=txt('El país marchito',112,(214,92,66))
INTRO=5.4
def scene(t):
    k=lerp(1.06,1.0,back(seg(t,0,.4),.8));f=IM['I1']
    if t>.6:f=mixf(f,IM['I2'],ez(seg(t,.6,.72)))
    f=_pt(f)
    if t>1.0:f=mixf(f,_pt(IM['I3']),ez(seg(t,1.0,1.08)))
    if t>1.7:f=mixf(f,_pt(IM['I4']),ez(seg(t,1.7,1.8)))
    g=math.sin(math.pi*seg(t,.6,1.25))
    if g>0:glow(f,540,830,520,(150,225,255),.35*g)
    put(f,LU,540,345,1,al=1-ez(seg(t,2.4,2.6)))
    return cv2.warpAffine(f,np.float32([[k,0,540*(1-k)],[0,k,960*(1-k)]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE) if abs(k-1)>1e-4 else f
def _pt(im):
    f=im.copy();put(f,PT2,540,1200);return f
def f2(t):
    f=scene(min(t,2.8));r=ez(seg(t,2.35,2.8));cy=lerp(2720,960,r)
    if r>0:
        f=bright(f,.18*r,(190,190,235));put(f,SH,548,cy+14,1,0,.32);put(f,CC,540,cy)
    put(f,NW,540,540,pop(t,2.85,.32)*(1+.02*math.sin(t*5)));put(f,HG,540,825,pop(t,3.1,.36));put(f,EP,540,1035,pop(t,3.4,.34));put(f,NM_,540,1160,pop(t,3.52,.36))
    return bright(f,ez(seg(t,4.85,INTRO)),(28,18,22))
if __name__=='__main__':
    if len(sys.argv)>1:
        Fm=[cv2.resize(f2(float(x)),(270,480),interpolation=cv2.INTER_AREA) for x in sys.argv[2:]]
        while len(Fm)%7:Fm.append(np.zeros_like(Fm[0]))
        cv2.imwrite(sys.argv[1],np.vstack([np.hstack(Fm[i:i+7]) for i in range(0,len(Fm),7)]),[1,90])
    else:
        p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-i','int2.wav','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','INT2.mp4'],stdin=subprocess.PIPE)
        for i in range(int(INTRO*30)):p.stdin.write(f2(i/30).tobytes())
        p.stdin.close();p.wait()

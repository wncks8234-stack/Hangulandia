from film1 import *
from PIL import ImageFont
F=lambda n:ImageFont.truetype('hand.ttf',n)
BR=(84,54,44)
def cover(u,tt=1.2):
    """u=0 표지, u=1 장면 속으로"""
    v=ez(min(1,u/.6));scene=Image.fromarray(cv2.resize(load('C1a'),(1280,1920),interpolation=cv2.INTER_CUBIC)[:,:,::-1]);bg=Image.new('RGB',(W,H),(252,212,205));k=lerp(.62,1,v)
    im=scene.resize((int(1280*k),int(H*k)),Image.LANCZOS);cx,cy=W/2,lerp(960,960,u);R=lerp(372,1250,u**1.7);fx,fy=lerp(.515,.5,v),lerp(.525,.5,v)
    m=Image.new('L',(W*2,H*2),0);ImageDraw.Draw(m).ellipse([2*(cx-R),2*(cy-R),2*(cx+R),2*(cy+R)],fill=255);m=m.resize((W,H),Image.LANCZOS)
    L=Image.new('RGB',(W,H),(252,212,205));L.paste(im,(int(cx-im.width*fx),int(cy-im.height*fy)));bg.paste(L,(0,0),m)
    a=1-min(1,u*2.5)
    if a>0:
        o=Image.new('RGBA',(W,H),(0,0,0,0));T='EL PAÍS DEL HANGUL';f=F(104);w=[f.getlength(ch)+5 for ch in T];tot=sum(w);Rr=860;C=(W/2,462+Rr);x=-tot/2
        for col,sw in(((255,252,238,255),13),(BR+(255,),0)):
            x=-tot/2
            for ch,q in zip(T,w):
                th=(x+q/2)/Rr;g=Image.new('RGBA',(260,260),(0,0,0,0));ImageDraw.Draw(g).text((130,130),ch,font=f,fill=col,anchor='mm',stroke_width=sw,stroke_fill=col) if False else ImageDraw.Draw(g).text((130-q/2,170),ch,font=f,fill=col,anchor='ls',stroke_width=sw,stroke_fill=col)
                g=g.rotate(-math.degrees(th),resample=Image.BICUBIC);o.alpha_composite(g,(int(C[0]+Rr*math.sin(th)-130),int(C[1]-Rr*math.cos(th)-130)));x+=q
        d=ImageDraw.Draw(o);t='(1) EL PAÍS MARCHITO';f=F(72);q=f.getlength(t);d.rounded_rectangle([W/2-q/2-34,1392,W/2+q/2+34,1500],26,fill=(255,252,238,255));d.text((W/2,1446),t,font=f,fill=BR,anchor='mm')
        o.putalpha(o.getchannel('A').point(lambda v:int(v*a)));bg.paste(o,(0,0),o)
    return np.array(bg)[:,:,::-1]
if __name__=='__main__':
    P=[cover(0),cover(.42),cover(1)];g=np.full((960+60,540*3+80,3),255,np.uint8)
    for i,p in enumerate(P):g[30:990,20+i*560:560+i*560]=cv2.resize(p,(540,960),interpolation=cv2.INTER_AREA)
    cv2.imwrite('1편_첫장면_예시.png',g)

# 2~6편 음악: 편마다 3곡(1 = 시리즈 주제 왈츠의 변주, 2 · 3 = 새 곡). 하프 중심, 실제 악기 녹음(CC0). 한 칸 3초 × 18 = 54초
import songs3 as S3, re, math, sys, numpy as np, soundfile as sf
from songs3 import *
D=54.0;S3.D=D
Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'maj7':(0,4,7,11),'m6':(0,3,7,9),'6':(0,4,7,9),'dim':(0,3,6,9),'sus':(0,5,7,10),'m9':(0,3,7,10)}
def chord(c,tr):
    b=None
    if '/' in c:c,b=c.split('/')
    m=re.match(r'([A-G][#b]?)(.*)',c);r=p(m[1]+'4')%12;iv=Q[m[2]];b=(p(b+'4')%12 if b else r);return (r+tr)%12,[(r+i+tr)%12 for i in iv],(b+tr)%12
def near(pc,lo): return lo+(pc-lo)%12
def voicing(ch):  # 하프: 낮은 밑음, 5도, 그 위로 벌려서
    r,pcs,b=ch;v=[near(b,36)];x=v[0]+5
    for pc in ([pcs[2]] if b==r else [r])+[pcs[1]]+([pcs[3]] if len(pcs)>3 else [r])+[pcs[2],pcs[1]]:
        n=near(pc,x+1);n=n if n-x<11 else n;v.append(n);x=n
    return v
def lead(prev,pcs,lo,hi):  # 현: 앞 화음에서 가장 가깝게
    o=[]
    for q in prev:
        c=[n for n in range(lo,hi) if n%12 in pcs and n not in o];o.append(min(c,key=lambda n:abs(n-q)))
    return sorted(o)
TH=dict(
S=(3,2,dict(I1='Dmaj7|F#4:2 E4:1 D4:3',I2='Gmaj7|F#5:1 E5:1 D5:1 B4:3',A1='D F#7/A#|F#4:2 G4:1 E4:2 C#4:1',A2='Bm G|D4:2 F#4:1 B4:2 A4:1',A3='D/F# Em7|A4:2 F#4:1 G4:2 E4:1',A4='Asus A7|E4:2 D4:1 C#4:3',M1='Bm Em6|D4:2 C#4:1 B3:3',M2='Gm6 A7|Bb3:2 D4:1 C#4:3',B1='D Dmaj7/F#|A4:2 G4:1 F#4:2 C#5:1',B2='G Gm6|B4:2 A4:1 Bb4:2 G4:1',B3='D/A B7|F#4:2 A4:1 D#4:2 F#4:1',B4='Em7 A7|G4:2 B4:1 D5:2 C#5:1',E1='G A7|B4:2 D5:1 C#5:2 E5:1',E2='D|D5:6')),
N1=(4,0,dict(I1='Am7|E4:1 C5:1 B4:2',I2='Fmaj7|A4:1 C5:1 E5:2',A1='C G/B|E4:1.5 F4:.5 G4:1 D5:1',A2='Am Em|C5:1.5 B4:.5 A4:1 G4:1',A3='F C/E|A4:1 F4:1 G4:1 E4:1',A4='Dm7 G|F4:1 A4:1 B4:2',M1='Am E/G#|E4:1 A4:1 G#4:1 B4:1',M2='Dm6 E7|A4:1 F4:1 G#4:2',B1='F G|C5:1.5 D5:.5 B4:1 G4:1',B2='Em Am|B4:1 G4:1 C5:2',B3='Dm7 G7|A4:1 D5:1 F5:1 E5:1',B4='C/E Gsus|E5:1 D5:1 C5:1 D5:1',E1='F G|A4:1 C5:1 D5:1 B4:1',E2='C|C5:4')),
N2=(3,0,dict(I1='Dm7|F4:1 A4:1 C5:1 B4:3',I2='G7|D5:2 C5:1 B4:3',A1='C Am|G4:1 C5:1 E5:1 D5:2 C5:1',A2='F Dm|A4:2 C5:1 F4:3',A3='Em A7|G4:1 B4:1 E5:1 C#5:2 A4:1',A4='Dm7 G7|F5:2 D5:1 B4:3',M1='Fm6 C/E|Ab4:2 F4:1 G4:3',M2='D7 Gsus|F#4:2 A4:1 G4:3',B1='Am Em|C5:2 B4:1 G4:3',B2='F C/E|A4:1 B4:1 C5:1 G4:3',B3='Dm7 Fm6|F4:1 A4:1 D5:1 Ab4:3',B4='C/G G7|E5:2 D5:1 B4:2 D5:1',E1='F G7|A4:2 D5:1 B4:2 G4:1',E2='C|C5:6')),
N3=(4,0,dict(I1='C|G4:.5 A4:.5 B4:1 C5:2',I2='F|A4:1 C5:1 B4:1 G4:1',A1='C Em|E5:1 D5:.5 C5:.5 B4:1 G4:1',A2='F C|A4:1 B4:.5 C5:.5 G4:2',A3='Dm7 Am|F4:1 A4:1 C5:1.5 B4:.5',A4='D7 G|A4:1 F#4:1 G4:1 B4:1',M1='Am F|C5:1 B4:1 A4:2',M2='Dm G|F4:1 A4:1 B4:2',B1='F G|C5:.5 D5:.5 E5:1 D5:2',B2='Em Am|B4:1 D5:1 C5:2',B3='Dm7 G7|A4:.5 B4:.5 C5:1 F5:1 D5:1',B4='C G7|E5:1.5 C5:.5 D5:2',E1='F G7|A4:1 C5:1 F5:1 D5:1',E2='C|E5:4')),
N4=(3,0,dict(I1='Cmaj7|B4:2 G4:1 E4:3',I2='Am7|C5:1 B4:1 A4:1 G4:3',A1='Cmaj7 A7|E4:1 G4:1 B4:1 C#5:2 B4:1',A2='Dm7 G7|A4:2 F4:1 B4:3',A3='Em7 A7|D5:2 B4:1 C#5:2 G4:1',A4='Dm7 G7|F4:1 A4:1 C5:1 B4:3',M1='Am E7|A4:2 C5:1 B4:2 G#4:1',M2='F G|A4:3 G4:3',B1='Fmaj7 Fm6|E5:2 C5:1 D5:2 Ab4:1',B2='C/E Am|G4:2 C5:1 B4:2 A4:1',B3='D7 D7|A4:1 C5:1 E5:1 F#4:3',B4='Dm7 G7|F5:2 E5:1 D5:2 B4:1',E1='Dm7 G7|A4:1 D5:1 F5:1 E5:2 D5:1',E2='Cmaj7|B4:3 C5:3')),
N5=(4,0,dict(I1='C|G4:2 C5:2',I2='F/C|A4:1.5 G4:.5 F4:2',A1='C F|G4:1 C5:1 D5:.5 E5:.5 C5:1',A2='G Am|D5:1.5 B4:.5 C5:2',A3='F C/E|A4:1 C5:1 G4:1.5 E4:.5',A4='Dm7 G|F4:1 G4:1 D5:1 B4:1',M1='Am Em|C5:1 B4:1 G4:2',M2='F E7|A4:1 C5:1 B4:1 G#4:1',B1='Am F|E5:1.5 D5:.5 C5:1 A4:1',B2='C G|G4:1 E5:1 D5:2',B3='F Em|C5:1 A4:1 B4:1 G4:1',B4='Dm7 G|F5:1 E5:1 D5:1 B4:1',E1='F G|C5:1 F5:1 E5:1 D5:1',E2='C|C5:4')),
N6=(3,0,dict(I1='Am|E4:3 A4:2 B4:1',I2='F|C5:3 A4:3',A1='F G|A4:2 B4:1 D5:3',A2='C Am|E5:2 D5:1 C5:3',A3='Dm7 Em|A4:1 C5:1 F5:1 E5:2 B4:1',A4='F G|C5:2 A4:1 D5:3',M1='Dm Am|F4:2 E4:1 A4:3',M2='E7 Am|G#4:2 B4:1 A4:3',B1='C G/B|E5:2 G5:1 D5:3',B2='Am Em|C5:2 E5:1 B4:3',B3='F C/E|A4:1 B4:1 C5:1 G4:3',B4='Dm7 G|F4:2 C5:1 B4:3',E1='F G|A4:1 C5:1 F5:1 D5:2 B4:1',E2='C|C5:6')),
N7=(4,0,dict(I1='C|E4:1 G4:1 A4:.5 B4:.5 G4:1',I2='F|A4:1 G4:1 F4:2',A1='C G/B|C5:1 B4:.5 C5:.5 D5:1 G4:1',A2='Am F|E5:1 C5:1 A4:2',A3='Dm7 G|F4:1 A4:1 G4:1 B4:1',A4='C G|E4:.5 F4:.5 G4:1 D5:2',M1='Am E7/G#|A4:1 C5:1 B4:2',M2='F G|C5:1 A4:1 B4:2',B1='F G/F|A4:1 C5:1 B4:1.5 D5:.5',B2='Em Am|G4:1 B4:1 C5:2',B3='Dm Fm6|D5:1 F5:1 D5:1 Ab4:1',B4='C/G G|G4:1 C5:1 D5:1 B4:1',E1='F G|A4:1 C5:1 D5:1.5 B4:.5',E2='C|C5:4')),
N8=(3,0,dict(I1='C|G4:1 E4:1 G4:1 B4:3',I2='F|A4:1 C5:1 E5:1 D5:3',A1='C F|E5:2 D5:1 C5:2 A4:1',A2='G/B C|B4:1 D5:1 F5:1 E5:3',A3='Am D7|C5:2 E5:1 D5:2 F#4:1',A4='Dm7 G|A4:1 F4:1 A4:1 B4:3',M1='Am Em|E5:2 C5:1 B4:3',M2='F E7|A4:2 C5:1 G#4:3',B1='Em Am|G4:2 B4:1 C5:3',B2='Dm G|F4:2 A4:1 B4:3',B3='C/E F|G4:1 C5:1 E5:1 F5:2 C5:1',B4='D7 G7|A4:2 F#4:1 G4:2 F5:1',E1='F G7|C5:2 A4:1 D5:2 B4:1',E2='C|C5:6')),
N9=(4,0,dict(I1='Am|A4:1 E4:1 C5:2',I2='F|A4:1 F4:1 C5:2',A1='F G|C5:1.5 A4:.5 B4:1 D5:1',A2='Em Am|G4:1 B4:1 E5:1.5 D5:.5',A3='F C/E|C5:1 F5:1 E5:1.5 C5:.5',A4='Dm7 G|D5:1 A4:1 B4:2',M1='Am Dm6|E4:1 C5:1 B4:1 A4:1',M2='F E7|A4:1 C5:1 B4:1 G#4:1',B1='C G/B|G5:1.5 E5:.5 D5:1 B4:1',B2='Am F|C5:1 E5:1 A4:1 C5:1',B3='C/E F|G4:1 C5:1 F5:1 E5:1',B4='Dm7 Gsus|D5:1.5 C5:.5 C5:1 B4:1',E1='F G|A4:1 C5:1 F5:1 D5:1',E2='C|C5:4')),
N10=(3,0,dict(I1='Cmaj7|E4:1 G4:1 B4:1 D5:3',I2='Abmaj7|C5:2 Eb5:1 G4:3',A1='C E7|G4:2 C5:1 B4:2 G#4:1',A2='Am C7/G|A4:2 C5:1 Bb4:3',A3='F Fm6|A4:1 C5:1 F5:1 D5:2 Ab4:1',A4='C/G G7|G4:2 E5:1 D5:2 B4:1',M1='Am Fm6|C5:2 A4:1 Ab4:3',M2='Dm7 G7|F4:2 A4:1 B4:3',B1='F Em|C5:2 A4:1 B4:3',B2='Dm C|A4:2 F4:1 G4:3',B3='F G|A4:1 B4:1 C5:1 D5:3',B4='Em G7|G5:2 E5:1 D5:3',E1='F G7|C5:2 F5:1 E5:2 D5:1',E2='C|C5:6')))
PL={2:('I1 I2 A1 A2 A3 A4 M1 B1 B2 B3 B4 M1 M2 H A1 A2 E1 E2',(.18,.22,.42,.48,.5,.42,.25,.7,.62,.55,.6,.35,.45,0,.92,.9,.5,.45)),
3:('I1 A1 A2 I2 H A1 A2 A3 A4 B1 B2 B3 B4 A1 A2 I2 E1 E2',(.3,.6,.62,.32,.08,.5,.58,.62,.66,.6,.62,.6,.45,.92,.9,.3,.5,.45)),
4:('I1 I2 M1 A1 A2 A3 A4 B1 B2 B3 H B4 A1 A2 A3 A4 I2 E2',(.15,.2,.25,.7,.58,.55,.55,.55,.5,.62,.08,.55,.95,.95,.85,.7,.28,.4)),
5:('I1 A1 A2 A3 A4 B1 B2 B3 B4 A1 A2 A3 A4 B1 B2 M1 H E2',(.25,.45,.48,.5,.5,.45,.48,.55,.55,.5,.56,.62,.7,.9,.88,.4,.1,.4)),
6:('I1 M1 M2 H A1 A2 A3 A4 B1 B2 M1 H B3 B4 A1 A2 E1 E2',(.15,.22,.28,.06,.42,.5,.55,.6,.92,.88,.25,.08,.45,.65,.98,.95,.75,.5))}
# 편 → 3곡: (주제, 옮김, 여린 독주, 주 독주, 높은 겹침, 뜯는 현, 피아노 바탕, 하프 무늬)
CF={2:[('S',-2,'clarinet','clarinet','violins',0,0,0),('N1',2,'grand','grand','violins',0,1,1),('N2',5,'clarinet','oboe','flute',1,0,0)],
3:[('S',5,'flute','clarinet','flute',1,0,0),('N3',7,'flute','flute','violins',1,0,1),('N4',5,'clarinet','clarinet','violins',1,1,0)],
4:[('S',0,'oboe','flute','violins',0,1,2),('N5',2,'horn','cello','violins',0,1,1),('N6',3,'oboe','flute','violins',0,0,2)],
5:[('S',3,'grand','clarinet','flute',1,1,0),('N7',-3,'grand','grand','flute',1,1,1),('N8',7,'clarinet','clarinet','violins',1,0,0)],
6:[('S',-3,'grand','cello','violins',0,1,2),('N9',-2,'grand','cello','violins',0,1,1),('N10',4,'flute','flute','violins',0,0,2)]}
OC=dict(cello=-12,horn=-12,clarinet=0,grand=0,flute=0,oboe=0,violins=0,bassoon=-12)
RNG=dict(cello=(40,72),horn=(45,72),clarinet=(52,84),grand=(40,96),flute=(62,94),oboe=(60,86),violins=(58,86))
VL=dict(clarinet=.42,grand=.46,flute=.42,oboe=.30,cello=.46,horn=.12,violins=.36)
def fit(k,m):
    m+=OC[k];lo,hi=RNG[k]
    while m<lo:m+=12
    while m>hi:m-=12
    return m
def make(ep,i):
    th,tr,sl,ml,hl,pz,pi,hp=CF[ep][i];me,_,T=TH[th];nb=6 if me==3 else 4;Bt=3/nb;S=Song(100*ep+i,Bt);pl,en=PL[ep];pl=pl.split();prev=[48,55,64,69] if me==4 else [50,57,62,69];pend=None
    for s,(w,e) in enumerate(zip(pl,en)):
        b=s*nb
        if w=='H':
            r=chord(T['A1'].split('|')[0].split()[0],tr);S.n('charp' if s%2 else 'grand',b+nb*.45,near(r[2],55),nb*1.4,.2,0,1.6);continue
        cs,ms=T[w].split('|');cs=cs.split();n=len(cs);cd=nb/n;L=[(q.split(':')[0],float(q.split(':')[1])) for q in ms.split()];last=s==len(pl)-1;nx=pl[s+1] if not last else None
        for ci,c in enumerate(cs):
            ch=chord(c,tr);v=voicing(ch);cb=b+ci*cd;g=.20+.32*e
            if last:S.roll('charp',cb,v+[v[-1]+3 if (v[-1]+3)%12 in ch[1] else v[-1]+4 if (v[-1]+4)%12 in ch[1] else v[-1]+5],nb*2,.42,.11)
            elif e<.33:S.roll('charp',cb,v[:4+(e>.2)],cd*1.6,g,.10)
            else:
                st=.5;N=int(cd/st)
                if me==3:pt=[(0,1,2,3,2,1),(0,2,3,4,3,2),(0,1,2,3,4,3)][hp]*2
                else:pt=[(0,1,2,3),(0,2,3,4),(0,1,3,2)][(hp+ci)%3]*2
                for q in range(N):S.n('charp',cb+q*st,v[pt[q]%len(v)],2.4/Bt,g*(1.18 if q==0 else .72+.16*math.sin(math.pi*q/N)),-.12,.9)
            if pi and .33<=e:S.n('grand',cb,near(ch[2],36),cd*1.1,.20+.12*e,.05,.7);S.n('grand',cb+cd*.5,near(ch[1][2],48),cd*.8,.13+.10*e,.05,.7)
            if pz and e>=.42:
                S.n('cpizz',cb,near(ch[2],38),.8,.30+.25*e,.25,.3)
                for q in ((1,2) if me==3 else (1,)):
                    for m in (near(ch[1][1],57),near(ch[1][2],60)):S.n('vpizz',cb+q,m,.6,.16+.18*e,-.25,.25)
            if e>=.3:
                pv=lead(prev,ch[1],47,75);prev=pv;a=.07+.24*e
                if e<.5:pv=pv[1:3]
                for j,m in enumerate(pv):
                    k='cello' if m<55 else 'viola' if m<66 else 'violins';S.n(k,cb,m,cd+.35/Bt,a*(1 if j==0 else .8),(.3,.1,-.1,-.3)[min(3,j)],.9,.5)
                if e>=.55:S.n('cello',cb,near(ch[2],36),cd+.3/Bt,.10+.28*e,.3,.8,.3)
        k=sl if e<.45 else ml;vv=VL[k]*(.62+.55*e);S_=[(x,d) for x,d in L];bb=b
        ns=[fit(k,p(x)+tr) for x,_ in L]
        for z in range(1,len(ns)):  # 옥타브 튀지 않게
            while ns[z]-ns[z-1]>9 and p(L[z][0])-p(L[z-1][0])<9:ns[z]-=12
            while ns[z-1]-ns[z]>9 and p(L[z-1][0])-p(L[z][0])<9:ns[z]+=12
        for z,((x,d),m) in enumerate(zip(L,ns)):
            f=1.0+.10*math.sin(math.pi*z/max(1,len(L)-1))+(.05 if z==0 else 0);dd=d+(.14/Bt if z<len(L)-1 else .1)
            if last:dd=nb
            S.n(k,bb,m,dd,vv*f,.12 if k!='grand' else .05,.5 if k!='grand' else 1.0,{'clarinet':.05,'flute':.04,'oboe':.05,'cello':.12,'horn':.15,'violins':.2}.get(k,0))
            if e>=.8 or (last and e>.4):S.n(hl,bb,fit(hl,p(x)+tr),dd,VL[hl]*(.3+.5*e),-.25,.8,{'violins':.2,'flute':.05}.get(hl,.1))
            if e>=.9 and z==0:S.n('glock',bb,near((p(x)+tr)%12,86),2,.10,.35,1.0)
            bb+=d
    lv=dict(charp=(1.12,.34),grand=(.8,.3),clarinet=(.62,.42),flute=(.6,.5),oboe=(.5,.55),cello=(.62,.48),viola=(.58,.55),violins=(.52,.6),horn=(.42,.7),glock=(.16,.8),vpizz=(.5,.4),cpizz=(.6,.35))
    S.done(f'm{ep}_{i+1}',lv)
if __name__=='__main__':
    import re as _r
    src=open('songs3.py').read()
    for ep in (int(x) for x in (sys.argv[1] if len(sys.argv)>1 else '23456')):
        for i in range(3):make(ep,i)

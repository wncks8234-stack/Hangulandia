# 2~6편 추가 음악 15곡(4 · 5 · 6번): 편마다 박자 · 빠르기 · 악기를 완전히 다르게, 공연장 울림과 화음 색은 같게
import songs3 as S3, soundfile as sf, sys, math, numpy as np
import songsep as E
from songsep import *
def one(path,sh=0):
    x,sr=sf.read(path,always_2d=True);x=x[:,:2] if x.shape[1]>1 else np.repeat(x,2,1);x=soxr.resample(x.astype(np.float32),sr*2**(-sh/12),S3.SR);e=np.abs(x).max(1);a=max(0,int(np.argmax(e>.04*e.max()))-100);x=x[a:];w=9600;r=max(np.sqrt((x[i:i+w]**2).mean()) for i in range(0,max(1,len(x)-w),w));return (x/r*(.018 if 'Cymbals' in path else .05)).astype(np.float32)
_sm={}
def smp(k):
    if k not in _sm:
        P_=B+'vsco/VSCO 1 Percussion/';_sm[k]=one(P_+("varWood/Camo's Shaker/shake%s.wav"%k[2:] if k[0]=='s' else 'varMetal/Cymbals/susp/susp_hit_softmall_roll2_cresc.wav' if k=='cy' else 'varMetal/Cymbals/susp/susp_hit_softmall_p.wav'))
    return _sm[k]
def hit(S,k,b,v,pan=0,end=None):
    x=smp(k);t=S.tm(b)+S.r.normal(0,.006)
    if end:t-=len(x)/S3.SR*.72
    y=S.b.setdefault('perc',np.zeros((int((D+6)*S3.SR),2),np.float32));i=int(max(0,t)*S3.SR);a=(pan+1)*np.pi/4;n=min(len(x),len(y)-i);y[i:i+n]+=x[:n]*np.float32([np.cos(a),np.sin(a)])*1.414*v
def shk(S,b,v,k): hit(S,'sh%d'%(1+k%8),b,v*S.r.uniform(.8,1.1),.35)
def two(T,w): return T.get(w) or T[dict(I2='B4',M2='A4',E1='B4',E2='A1')[w]]
X=dict(
 X24=(8,2,'A','sneak','bassoon','clarinet',dict(I1='Am Am|A3:1 -:1 C4:1 -:1 E4:1 D#4:1 E4:2',A1='Am Dm6|A4:1 B4:1 C5:1 A4:1 F4:2 D4:1 E4:1',A2='E7 Am|G#4:1 B4:1 D5:1 B4:1 C5:2 A4:2',A3='Dm6 Am|F4:1 A4:1 D5:2 C5:1 B4:1 A4:2',A4='B7 E7|D#4:1 F#4:1 A4:2 G#4:3 -:1',M1='Fmaj7 E7|C5:3 A4:1 B4:2 G#4:2',B1='C G|E5:2 D5:1 C5:1 D5:2 B4:2',B2='F C|A4:1 C5:1 F5:2 E5:2 C5:2',B3='Dm Am|D5:1 E5:1 F5:1 D5:1 C5:2 A4:2',B4='Bdim E7|B4:1 D5:1 F5:2 E5:2 G#4:2',E2='A|A4:8')),
 X25=(3,-1,'G','glass','vibes','vibes',dict(I1='Gmaj7|B4:1 F#4:2',A1='Cmaj7 D|G4:1.5 B4:.5 A4:1',A2='Bm7 Em|F#4:1 D5:1 B4:1',A3='Am7 D7|C5:1.5 A4:.5 F#4:1',A4='G Gmaj7|D5:2 B4:1',M1='Cm6 G|Eb5:1.5 D5:.5 B4:1',B1='Em7 A7|G4:1 B4:1 C#5:1',B2='Dmaj7 Bm7|A4:1.5 F#4:.5 D5:1',B3='Am7 Cm6|E5:1 C5:1 G4:1',B4='Am7 D7|B4:1 C5:1 F#5:1',E2='Gmaj7|D5:3')),
 X26=(5,1,'E','five','clarinet','clarinet',dict(I1='Em|E4:1 B4:1 G4:1 F#4:2',A1='Em C|B4:1 G4:1 E4:1 G4:1 C5:1',A2='D Bm|A4:2 F#4:1 D5:1 B4:1',A3='C Am|G4:1 C5:1 E5:1 D5:1 C5:1',A4='B7 B7|D#5:2 B4:1 A4:1 F#4:1',M1='Am6 Em|F#4:2 A4:1 G4:2',B1='G D|D5:2 B4:1 A4:1 F#4:1',B2='Em C|G4:1 B4:1 E5:1 E5:1 C5:1',B3='Am D7|C5:1 E5:1 A5:1 F#5:1 D5:1',B4='C B7|E5:2 C5:1 B4:1 D#5:1',E2='E|B4:5')),
 X34=(8,5,'C','bossa','flute','flute',dict(I1='Cmaj7 A7|G4:3 E4:1 C#5:3 -:1',A1='Cmaj7 Cmaj7|B4:1.5 G4:1.5 E4:1 G4:1.5 B4:1.5 D5:1',A2='D7 D7|E5:3 C5:1 A4:1.5 F#4:1.5 A4:1',A3='Dm7 G7|F5:1.5 D5:1.5 A4:1 B4:3 -:1',A4='Em7 A7|D5:1.5 B4:1.5 G4:1 C#5:3 -:1',M1='Fmaj7 Fm6|E5:3 C5:1 D5:1.5 Ab4:2.5',B1='Fmaj7 Fm6|A4:1.5 C5:1.5 E5:1 D5:3 C5:1',B2='Em7 A7|B4:1.5 D5:1.5 G4:1 C#5:3 B4:1',B3='Dm7 G7|A4:1.5 F4:1.5 C5:1 B4:3 G4:1',B4='Dm7 G7|F5:1.5 E5:1.5 D5:1 B4:3 -:1',E2='Cmaj7|E5:8')),
 X35=(8,-2,'C','swing','clarinet','vibes',dict(I1='C6 Am7|E4:1 G4:1 A4:1 C5:1 B4:2 G4:2',A1='C6 C6|G4:.67 A4:.33 C5:1 E5:2 D5:.67 C5:.33 A4:1 G4:2',A2='Dm7 G7|F4:.67 A4:.33 D5:1 C5:2 B4:.67 A4:.33 F4:1 G4:2',A3='C6 A7|E5:1 D5:.67 C5:.33 G4:2 C#5:1 B4:.67 A4:.33 G4:2',A4='D7 G7|F#4:1 A4:1 C5:2 B4:1 D5:1 G4:2',M1='Am7 D7|C5:2 A4:2 F#4:1 A4:1 D5:2',B1='Fmaj7 Bdim|A4:1 C5:1 E5:2 D5:.67 C5:.33 B4:1 Ab4:2',B2='Em7 A7|G4:1 B4:1 D5:2 C#5:2 A4:2',B3='Dm7 Fm6|F5:1 D5:1 A4:2 Ab4:1 C5:1 D5:2',B4='C6 G7|E5:1 C5:1 G4:2 F5:1 D5:1 B4:2',E2='C6|E5:8')),
 X36=(9,2,'C','paris','clarinet','violins',dict(I1='C F G7|E5:2 G5:1 F5:2 A4:1 B4:3',A1='C G7 C|G4:1 C5:1 E5:1 D5:2 B4:1 C5:3',A2='F C G7|A4:1 C5:1 F5:1 E5:2 C5:1 D5:3',A3='Am E7 Am|C5:1 B4:1 A4:1 G#4:2 B4:1 A4:3',A4='D7 D7 G7|F#4:1 A4:1 C5:1 B4:1 A4:1 F#4:1 G4:3',M1='Dm Am E7|F5:2 D5:1 C5:2 A4:1 G#4:3',B1='F G7 C|A4:2 C5:1 B4:2 D5:1 C5:3',B2='Am Dm G7|E5:2 C5:1 D5:2 A4:1 B4:3',B3='C E7 Am|G5:2 E5:1 D5:2 B4:1 C5:3',B4='F D7 G7|A4:1 C5:1 E5:1 F#5:2 D5:1 G4:3',E2='C|G5:9')),
 X44=(12,2,'C','sail','horn','violins',dict(I1='C G/B|G4:6 D5:6',A1='C F|C5:3 D5:1 E5:2 F5:3 E5:1 C5:2',A2='C/E G|G4:3 C5:3 D5:6',A3='Am F|E5:3 D5:1 C5:2 A4:4 C5:2',A4='Dm7 G|D5:3 F5:3 E5:2 D5:4',M1='Am Em|A4:3 B4:1 C5:2 B4:6',B1='F G|A4:3 C5:3 B4:3 D5:3',B2='Em Am|E5:3 B4:3 C5:6',B3='F C/E|F5:3 E5:1 C5:2 G4:6',B4='Dm7 Gsus|A4:3 D5:3 C5:2 D5:4',E2='C|C5:12')),
 X45=(4,4,'C','drive','grand','violins',dict(I1='Am|C5:2 E5:2',A1='F G|A4:.5 C5:.5 G5:1 D5:1.5 B4:.5',A2='Em Am|E5:1 B4:.5 D5:.5 C5:2',A3='F G|C5:.5 F5:.5 A5:1 G5:1.5 D5:.5',A4='C Gsus|E5:1.5 C5:.5 D5:2',M1='Dm Am|F5:1 D5:1 E5:2',B1='Am F|A4:.5 C5:.5 E5:1 F5:1 C5:1',B2='C G|G5:1.5 E5:.5 D5:2',B3='F Dm|A5:1 G5:.5 F5:.5 D5:2',B4='Am G|C5:1 E5:1 D5:1.5 B4:.5',E2='C|E5:4')),
 X46=(8,5,'C','march','oboe','flute',dict(I1='C C|G4:1 C5:1 E5:2 D5:1 C5:1 G4:2',A1='C G|E5:1.5 D5:.5 C5:1 E5:1 D5:1 B4:1 G4:2',A2='Am Em|C5:1.5 B4:.5 A4:1 C5:1 B4:2 G4:2',A3='F C|A4:1 C5:1 F5:1 E5:1 E5:1 C5:1 G4:2',A4='D7 G|A4:1 F#4:1 A4:1 C5:1 B4:3 -:1',M1='Am E|A4:2 C5:2 B4:2 G#4:2',B1='F G|F5:2 E5:1 C5:1 D5:2 B4:2',B2='E7 Am|G#4:1 B4:1 E5:2 C5:3 -:1',B3='Dm A7|D5:1 F5:1 A5:2 G5:2 C#5:2',B4='Dm7 G7|F5:1 E5:1 D5:1 C5:1 B4:2 D5:2',E2='C|C5:8')),
 X54=(4,7,'C','solo','grand','grand',dict(I1='C|E5:.5 D5:.5 C5:1 G4:2',A1='C Am|G4:.5 C5:.5 D5:.5 E5:.5 C5:2',A2='F G|A4:.5 C5:.5 F5:.5 E5:.5 D5:2',A3='Em Am|G5:1 E5:.5 B4:.5 C5:1.5 D5:.5',A4='Dm7 G|F5:.5 E5:.5 D5:1 B4:2',M1='Fm6 C|Ab4:1 C5:1 G4:2',B1='F C/E|A4:1 F5:1 E5:1.5 C5:.5',B2='Dm Am|D5:1 A4:1 C5:2',B3='F Fm6|A5:1 G5:.5 F5:.5 D5:1 Ab4:1',B4='C/G G7|E5:1 C5:.5 E5:.5 D5:2',E2='C|G5:4')),
 X55=(6,-2,'C','minuet','oboe','violins',dict(I1='C G7|C5:1 D5:1 E5:1 D5:2 G4:1',A1='C G7|E5:2 F5:.5 E5:.5 D5:2 G4:1',A2='G7 C|F5:1 D5:1 B4:1 C5:2 G4:1',A3='F C|A4:1 C5:1 F5:1 E5:1 D5:1 C5:1',A4='D7 G|F#4:1 A4:1 C5:1 B4:3',M1='Am Dm|A4:1 B4:1 C5:1 D5:2 F5:1',B1='G7 C|G4:1 B4:1 D5:1 E5:2 C5:1',B2='A7 Dm|C#5:1 E5:1 G5:1 F5:2 D5:1',B3='G7 C|F5:1 E5:1 D5:1 E5:1 G4:1 C5:1',B4='Dm7 G7|A4:1 D5:1 F5:1 E5:1 D5:1 B4:1',E2='C|C5:6')),
 X56=(4,3,'C','lofi','upright','vibes',dict(I1='Cmaj7|-:.5 G4:.5 B4:1 E5:2',A1='Fmaj7 Em7|A4:.75 C5:.25 E5:1 D5:1 B4:1',A2='Dm7 G7|F4:.75 A4:.25 C5:1 B4:2',A3='Em7 Am7|G4:.5 B4:.5 D5:1 C5:2',A4='Dm7 G7|A4:.5 C5:.5 F5:1 E5:.75 D5:.25 B4:1',M1='Fmaj7 Fm6|C5:1 A4:1 Ab4:2',B1='Am7 D7|E5:.75 D5:.25 C5:1 A4:1 F#4:1',B2='Gmaj7 Em7|B4:.75 D5:.25 F#5:1 E5:2',B3='Am7 D7|C5:.5 E5:.5 G5:1 F#5:2',B4='Dm7 G7|F5:1 D5:1 B4:2',E2='Cmaj7|B4:4')),
 X64=(6,2,'C','grandw','violins','violins',dict(I1='Am E7|E4:3 B4:2 G#4:1',A1='C G/B|E5:2 G5:1 D5:3',A2='Am Em|C5:2 E5:1 B4:3',A3='F C/E|A4:2 F5:1 E5:3',A4='Dm7 G7|D5:1 E5:1 F5:1 D5:3',M1='F Fm6|C5:2 A4:1 Ab4:3',B1='F G|A5:2 F5:1 G5:3',B2='E7 Am|G#5:2 E5:1 A5:3',B3='Dm7 G7|F5:2 D5:1 B4:3',B4='C/G G7|G5:2 E5:1 D5:3',E2='C|G5:6')),
 X65=(4,-2,'C','hymn','grand','horn',dict(I1='C|G4:2 E4:2',A1='C Am|E4:1 G4:1 C5:2',A2='F C|A4:1.5 G4:.5 E4:2',A3='Dm7 G|F4:1 A4:1 D5:2',A4='C/E Gsus|C5:1 G4:1 D5:2',M1='Am Em|A4:1 C5:1 B4:2',B1='F G|A4:1 C5:1 B4:1 D5:1',B2='Em Am|E5:2 C5:2',B3='F C/E|F5:1 E5:1 C5:1 G4:1',B4='Dm7 G|D5:1.5 C5:.5 B4:2',E2='C|E5:4')),
 X66=(6,0,'C','violin','violin','violin',dict(I1='Am Dm|A4:3 F5:2 D5:1',A1='Am F|E5:2 C5:1 A4:2 C5:1',A2='C G|G5:2 E5:1 D5:3',A3='Dm Am|F5:2 D5:1 C5:2 A4:1',A4='F E7|A4:1 C5:1 F5:1 E5:2 G#4:1',M1='Dm6 Am|B4:2 D5:1 C5:3',B1='C G/B|E5:2 G5:1 B5:2 G5:1',B2='Am Em|A5:2 E5:1 G5:3',B3='F C/E|F5:1 A5:1 F5:1 E5:3',B4='Dm7 G|D5:2 F5:1 D5:2 B4:1',E2='C|G5:6')))
E.OC.update(vibes=0,upright=0,violin=0,bassoon=-12);E.RNG.update(vibes=(58,86),upright=(40,96),violin=(57,92),bassoon=(43,72));E.VL.update(vibes=.36,upright=.44,violin=.34,bassoon=.36)
S3.LEAD.update(bassoon=.04)
ATT={'clarinet':.05,'flute':.04,'oboe':.05,'cello':.12,'horn':.15,'violins':.18,'violin':.06,'bassoon':.03}
def acc(S,st,b,cd,Bt,c,v,ch,e,ci,s,nx,rnd):
    n=lambda k,o,m,d,vv,pan=0,rel=.4,att=0:S.n(k,b+o,m,d,vv,pan,rel,att)
    root=near(ch[2],36);bs=near(ch[2],28);mid=sorted(near(p_,55) for p_ in ch[1]);g=.18+.30*e
    if st=='sneak':
        n('cpizz',0,root,.8,g*1.25,.2,.25);n('cpizz',2,near(ch[1][2],38),.8,g,.2,.25)
        if e>=.3:
            for o in(1,3):[n('vpizz',o,m,.5,g*.62,-.25,.2) for m in mid[:3] if m>=55]
        if e>=.6:n('bass',0,bs,1.5,g*1.2,.05,.2);[n('laspic',o,mid[1] if o%1==0 else mid[2],.4,g*.5,.1,.15) for o in(0,.5,1,1.5,2,2.5,3,3.5)]
    elif st=='glass':
        S.roll('charp',b,v[:5],cd*1.7,g*1.05,.13)
        if e>=.4:n('violins',0,mid[-1]+12 if mid[-1]<70 else mid[-1],cd+.2,.10+.12*e,-.3,.9,.6);n('viola',0,mid[1],cd+.2,.10+.14*e,.1,.9,.6)
        if e>=.3:n('basso',0,bs,cd+.1,.10+.2*e,.1,.8,.3)
        if e>=.55:[n('grand',o*Bt**0*cd/6,[v[2],v[3],v[4],v[5%len(v)],v[4],v[3]][o]+12,1,.14+.10*e,.2,1.0) for o in range(6)]
    elif st=='five':
        pt=[0,2,3,4,3] if ci==0 else [0,3,4,2,3];N=5
        for q in range(N):n('grand',q*.5,v[pt[q]%len(v)],1.2,g*(1.15 if q==0 else .72),-.1,.6)
        if e>=.4:n('cello',0,near(ch[2],38),cd+.2,.10+.26*e,.3,.7,.3)
        if e>=.55:[n('vspic' if m>=60 else 'laspic',q*.5,m,.3,g*(.7 if q%2==0 else .48),-.25,.15) for q in range(N) for m in(mid[q%3]+(12 if e>.8 else 0),)];n('bass',0,bs,2,g*1.1,.05,.2)
        if e>=.85:n('horn',0,mid[0],cd,.10,.3,.6,.2)
    elif st=='bossa':
        n('bass',0,bs,1.4,g*1.45,.05,.15);n('bass',1.5,near(ch[1][2],bs+3),.45,g*.95,.05,.12);n('bass',2,near(ch[1][2],bs+3),1.4,g*1.2,.05,.15);n('bass',3.5,bs,.45,g*.8,.05,.12)
        for o,d in((0,.8),(1.5,.5),(3,.7)) if ci==0 else((.5,.6),(2,.8),(3.5,.4)):[n('upright',o+i*.01,m,d,g*.72,-.2,.18) for i,m in enumerate(mid)]
        if e>=.4:[shk(S,b+q*.5,(.10 if q%2 else .055)*(.6+e),rnd+q) for q in range(8)]
        if e>=.6:n('violins',0,mid[-1]+12 if mid[-1]<68 else mid[-1],cd+.2,.10+.10*e,-.35,.8,.5);n('viola',0,mid[1],cd+.2,.10+.12*e,.2,.8,.5)
    elif st=='swing':
        w=[bs,near(ch[1][1],bs),near(ch[1][2],bs),near((nx[2]-1)%12,bs-2) if nx else bs]
        [n('bass',q,m,.92,g*(1.45 if q%2==0 else 1.3),.05,.12) for q,m in enumerate(w)]
        for o,d in((.67,.4),(2.67,.9)) if (ci+s)%2 else((0,.5),(1.67,1.0)):[n('upright',o+i*.01,m,d,g*.70,-.2,.2) for i,m in enumerate(mid)]
        if e>=.4:[shk(S,b+o,vv*(.6+e),rnd+int(o)) for o,vv in((1,.11),(1.67,.05),(3,.11),(3.67,.05))]
        if e>=.85:[n('violins',0,mid[-1]+12 if mid[-1]<68 else mid[-1],cd+.1,.18,-.35,.8,.5)]
    elif st=='paris':
        n('bass',0,bs,1,g*1.5,.05,.2);[n('upright',o,m,.5,g*.55,-.15,.2) for o in(1,2) for m in mid[:3]]
        if e>=.45:[n('vpizz',o,m,.5,g*.6,-.3,.2) for o in(1,2) for m in mid[1:3] if m>=55]
        if e>=.6:n('cello',0,near(ch[1][1],43),cd+.1,.10+.18*e,.3,.6,.25)
    elif st=='sail':
        pt=[0,1,2,3,2,1]
        [n('charp',q,v[pt[q]],3,g*(1.1 if q==0 else .7),-.15,.8) for q in range(6)]
        if e>=.45:n('cello',0,near(ch[2],36),cd+.2,.12+.30*e,.3,.8,.35);n('viola',0,mid[0] if mid[0]>=50 else mid[1],cd+.2,.10+.22*e,.1,.8,.4);n('basso',0,bs,cd,.08+.2*e,.2,.8,.3)
        if e>=.7:[n('laspic',q,mid[[0,1,2][q%3]],.5,g*(.75 if q%3==0 else .5),.2,.15) for q in range(6)]
    elif st=='drive':
        pt=[0,2,3,4,3,2,3,2]
        [n('grand',q*.25,v[pt[q]%len(v)],.8,g*(1.1 if q==0 else .85 if q==4 else .62),-.12,.35) for q in range(int(cd*4))]
        if e>=.4:n('cello',0,near(ch[2],36),cd+.2,.12+.30*e,.3,.7,.3)
        if e>=.55:[n('cspic' if m<55 else 'laspic',q*.5,m,.3,g*(.9 if q%2==0 else .6),.2,.15) for q in range(int(cd*2)) for m in(near(ch[1][2],48),)];n('bass',0,bs,1,g*1.2,.05,.2)
        if e>=.85:n('horn',0,mid[1],cd,.11,.3,.6,.2)
    elif st=='march':
        n('cpizz',0,root,.7,g*1.35,.2,.22);n('cpizz',2,near(ch[1][2],38),.7,g*1.1,.2,.22);[n('vpizz',o,m,.5,g*.62,-.25,.2) for o in(1,3) for m in mid[:3] if m>=55]
        if e>=.45:n('bassoon',0,near(ch[2],43),.8,.20+.14*e,.3,.2);n('bassoon',2,near(ch[1][2],43),.8,.18+.12*e,.3,.2)
        if e>=.6:n('horn',0,mid[0],1.6,.08+.05*e,.35,.4,.1);n('horn',2,mid[1],1.6,.07+.05*e,.35,.4,.1);n('viola',0,mid[1],cd+.1,.10+.16*e,.1,.7,.4)
    elif st=='solo':
        pt=[0,2,3,2];[n('grand',q*.5,v[pt[q%4]],1.0,g*(1.05 if q%4==0 else .66),-.15,.45) for q in range(int(cd*2))]
        if e>=.85:n('grand',0,root-12 if root-12>=28 else root,cd,g*.9,-.2,.6)
    elif st=='minuet':
        n('cpizz',0,root,.8,g*1.3,.25,.25);[n('vpizz' if m>=55 else 'cpizz',o,m,.6,g*.6,-.2,.2) for o in(1,2) for m in mid[:2]]
        if e>=.45:n('viola',0,mid[1],cd+.1,.10+.2*e,.15,.6,.35);n('cello',0,near(ch[1][1],43),cd+.1,.08+.2*e,.3,.6,.3)
        if e>=.6:n('bassoon',0,near(ch[2],43),1.6,.16+.1*e,.35,.3)
    elif st=='lofi':
        n('bass',0,bs,1.1,g*1.45,.05,.15);n('bass',1.33 if cd<=2 else 2.33,near(ch[1][2],bs+3),.5,g*1.0,.05,.12);[n('upright',o+i*.012,m,d,g*.72,-.2,.3) for o,d in((.03,1.2),(1.36,.55)) for i,m in enumerate(mid)]
        if e>=.38:[shk(S,b+q*.5+(.08 if q%2 else 0),(.09 if q%2 else .045)*(.6+e),rnd+q) for q in range(int(cd*2))]
        if e>=.6:n('violins',0,mid[-1]+12 if mid[-1]<68 else mid[-1],cd+.2,.08+.12*e,-.35,.8,.6)
    elif st in('grandw','hymn','violin'):
        if st=='grandw':n('basso',0,bs,cd,.12+.26*e,.2,.7,.2);[n('viola' if m>=48 else 'cello',o,m,.8,.12+.20*e,.1,.35,.08) for o in(1,2) for m in mid[:3]];S.roll('charp',b,v,cd*1.4,g*.8,.05)
        elif st=='hymn':
            [n('grand',i*.012,m,cd,g*(1 if i==0 else .75),-.08,.8) for i,m in enumerate([root]+mid)]
            if e>=.45:[n(k,0,m,cd+.2,.10+.30*e,q,.9,.45) for k,m,q in(('cello',near(ch[2],36),.3),('viola',mid[0] if mid[0]>=50 else mid[1],.05),('violins',mid[2],-.3))]
            if e>=.8:n('violins',0,mid[1]+12,cd+.2,.30,-.35,.9,.4);n('basso',0,bs,cd,.3,.2,.8,.2)
        else:
            pt=[0,2,3,4,3,2];[n('charp',q*.5,v[pt[q]],2.4,g*(1.1 if q==0 else .72),-.15,.9) for q in range(6)]
            if e>=.45:n('cello',0,near(ch[2],38),cd+.2,.12+.26*e,.3,.8,.35);n('viola',0,mid[1],cd+.2,.08+.2*e,.1,.8,.45)
            if e>=.8:n('violins',0,mid[2],cd+.2,.26,-.35,.8,.4);n('basso',0,bs,cd,.26,.2,.8,.2)
LINE=[('X24','X25','X26'),('X34','X35','X36'),('X44','X45','X46'),('X54','X55','X56'),('X64','X65','X66')]
def makex(ep,i):
    nb,tr,_,st,sl,hl,T=X[LINE[ep-2][i]];Bt=3/nb;S=Song(700+10*ep+i,Bt,.05 if st in('bossa','swing','march','lofi','drive') else .07);pl,en=PL[ep];pl=pl.split();N=len(pl);seqc=[]
    for s,w in enumerate(pl):
        if w=='H':continue
        cs=two(T,w).split('|')[0].split();seqc+=[(s,ci,c) for ci,c in enumerate(cs)]
    for z,(s,ci,c) in enumerate(seqc):
        w,e=pl[s],en[s];cs=two(T,w).split('|')[0].split();cd=nb/len(cs);ch=chord(c,tr);v=voicing(ch);b=s*nb+ci*cd;last=s==N-1;nx=chord(seqc[z+1][2],tr) if z+1<len(seqc) else None
        if last:
            m=[near(q,55) for q in ch[1]];S.roll('charp' if st in('glass','sail','violin','grandw','paris','sneak') else 'grand' if st in('five','drive','solo','hymn','march','minuet') else 'upright',b,sorted([near(ch[2],36),near(ch[1][2],43)]+m+[near(ch[1][1],67)]),nb*1.8,.30,.09)
            for k,q,pn in(('cello',near(ch[2],36),.3),('viola',sorted(m)[1],.1),('violins',sorted(m)[-1]+(12 if sorted(m)[-1]<60 else 0),-.3)):
                if st not in('solo','lofi','bossa','swing'):S.n(k,b,q,nb,.24,pn,1,.5)
            if st in('bossa','swing','lofi','paris'):S.n('bass',b,near(ch[2],28),nb*.6,.5,.05,.3)
        elif e<.24 and st not in('sneak','five'):S.roll('charp' if st in('glass','sail','violin','grandw','paris') else 'upright' if st in('bossa','swing','lofi') else 'grand',b,v[:4],cd*1.5,.18+.3*e,.10)
        else:acc(S,st,b,cd,Bt,c,v,ch,e,ci,s,nx,z*3)
        if ci==0 and s and e-en[s-1]>.35 and st in('grandw','hymn','drive','sail'):hit(S,'cy',b,.5*e,-.2,end=True)
    for s,(w,e) in enumerate(zip(pl,en)):
        b=s*nb
        if w=='H':S.n('grand' if st!='glass' else 'vibes',b+nb*.5,near(chord(two(T,'A1').split('|')[0].split()[0],tr)[2],57),nb*1.2,.2,0,1.6);continue
        L=[(q.split(':')[0],float(q.split(':')[1])) for q in two(T,w).split('|')[1].split()];last=s==N-1;k=sl;k2=hl
        if k!=k2 and .5<=e<.8 and w[0]=='B':k,k2=k2,k   # 둘째 가락은 다른 악기가 받음
        ns=[None if x=='-' else fit(k,p(x)+tr) for x,_ in L];stac=st in('sneak','march') and True;bb=b;pv=None
        for z,((x,d),m) in enumerate(zip(L,ns)):
            if m is not None:
                if pv is not None:
                    dx=p(x)-p(px)
                    while m-pv>9 and dx<9:m-=12
                    while pv-m>9 and dx>-9:m+=12
                dd=nb if last else d*(.62 if stac and d<=1 else 1)+(0 if stac else .10/Bt);vv=E.VL[k]*(.62+.55*e)*(1+.10*math.sin(math.pi*z/max(1,len(L)-1))+(.06 if abs((bb-b)%(nb/2))<.01 else 0));S.n(k,bb,m,dd,vv,.1,.2 if stac and d<=1 else 1.0 if k in('grand','upright','vibes') else .5,ATT.get(k,0))
                if e>=.8 or (last and e>.4):
                    k3=k2 if k2!=k else('violins' if st not in('solo','lofi','swing','glass') else 'grand' if st=='solo' else 'flute');m3=fit(k3,p(x)+tr)+(12 if st=='solo' else 0);S.n(k3,bb,m3,dd,E.VL[k3]*(.30+.45*e)*(1.6 if k3=='horn' else 1),-.25,.6,ATT.get(k3,0))
                    if st in('sneak','glass','minuet') and d>=1:S.n('glock',bb,near((p(x)+tr)%12,84),1.5,.10,.35,1)
                pv,px=m,x
            bb+=d
    lv=dict(charp=(1.12,.34),grand=(.86,.28),upright=(.85,.18),clarinet=(.62,.38),flute=(.6,.42),oboe=(.5,.5),bassoon=(.55,.4),cello=(.62,.48),viola=(.58,.55),violins=(.52,.6),violin=(.55,.55),horn=(.42,.7),glock=(.16,.8),vpizz=(.55,.4),cpizz=(.7,.35),bass=(1.0,.10),basso=(.6,.45),vibes=(.7,.42),perc=(1.0,.35),vspic=(.5,.45),laspic=(.5,.45),cspic=(.5,.45))
    S.done(f'm{ep}_{i+4}',lv)
if __name__=='__main__':
    for a in (sys.argv[1:] or [f'{e}{i}' for e in range(2,7) for i in(4,5,6)]):makex(int(a[0]),int(a[1])-4)

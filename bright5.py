# 5편 밝은 노래 3곡(7 · 8 · 9번). 한 칸 3초 × 18 = 54초, 장면 바뀌는 곳에 맞춤. 실제 악기 녹음만 씀
# 악기 받기(npm): @minicut/music-samples-1·2(CC0), tonejs-instrument-{flute,clarinet,guitar-nylon,guitar-acoustic,contrabass}-mp3, @audio-samples/piano-velocity6·9 → SMP 폴더에 풀기
import os,re,glob,math,sys,numpy as np,soundfile as sf,songs3 as S3
from songs3 import *
from real import f0,NM
from songsep import chord,near
S3.D=54.0;SMP=os.environ['SMP']+'/';V=SMP+'minicut-music-samples-%d-1.0.0/package/VSCO-2-CE/'
SRC=dict(grand=(SMP+'piano-velocity*/package/audio/*.ogg',r'^([A-G]#?)(\d)v(\d+)'),violins=(V%2+'Strings/Violin Section/susVib/*.wav',r'_([A-G]#?)(\d)_v(\d)'),cello=(V%2+'Strings/Cello Section/susvib/*.wav',r'_([A-G]#?)(\d)_v(\d)'),horn=(V%1+'Brass/F Horn/sus/*.wav',r'_([A-G]#?)(\d)_v(\d)'),
 **{k:(SMP+f'tonejs-instrument-{n}-mp3/package/*.mp3',r'^([A-G]s?)(\d)()\.mp3') for k,n in dict(flute='flute',clarinet='clarinet',nylon='guitar-nylon',steel='guitar-acoustic',cb='contrabass').items()})
_c={}
def load(k):
    if k in _c:return _c[k]
    g,rx=SRC[k];Lx=[]
    for f in sorted(glob.glob(g)):
        m=re.search(rx,os.path.basename(f))
        if not m:continue
        x,sr=sf.read(f,always_2d=True);x=(x[:,:2] if x.shape[1]>1 else np.repeat(x,2,1)).astype(np.float32);x=soxr.resample(x,sr,44100) if sr!=44100 else x;sr=44100
        e=np.abs(x).max(1);a=max(0,int(np.argmax(e>.03*e.max()))-120);x=x[a:];nm=m[1].replace('s','#');rm=np.sqrt((x[int(.03*sr):int(.6*sr)]**2).mean());s,mm,hz=f0(x.mean(1).astype(float),sr,NM[nm]);Lx.append((nm,int(m[2]),int(m[3] or 1),x,rm,hz,mm))
    o=int(np.median([(q[6]//12-1)-q[1] for q in Lx]));Z=[];vs=sorted({q[2] for q in Lx})
    for v in vs:
        md=np.median([q[4] for q in Lx if q[2]==v])
        for n,oc,vv,x,rm,hz,_ in Lx:
            if vv==v:
                m=12*(oc+o+1)+NM[n];t=12*math.log2(hz/(440*2**((m-69)/12)));Z.append((m,v,x*(md/rm)**.6/md*.08,t if abs(t)<.6 else 0))
    print(k,len(Z),'옥타브',o,min(z[0] for z in Z),max(z[0] for z in Z));_c[k]=(Z,vs);return _c[k]
S3.load=load
_nt=S3.note
def note(k,m,dur,v,rel,att,lay=0):
    if k!='soft':return _nt(k,m,dur,v,rel,att,lay)
    y=_nt('nylon',m,dur,v,rel,0,lay);b,a=sg.butter(2,1500/(SR/2));y=sg.lfilter(b,a,y,axis=0).astype(np.float32);n=min(len(y),int(.035*SR));y[:n]*=(np.sin(np.linspace(0,np.pi/2,n))**1.5)[:,None]
    e=np.abs(y).max(1);w=int(.02*SR);e=sg.lfilter(np.ones(w)/w,1,e);t=.5*e.max();g=np.where(e>t,(t/np.maximum(e,1e-6))**.6,1).astype(np.float32);return y*g[:,None]
S3.note=note
EN=(.28,.40,.52,.55,.58,.62,.60,.64,.68,.58,.68,.82,.92,.95,1.0,.22,.40,.50)
FORM='I1 I2 A1 A2 A3 A4 B1 B2 B3 A1 A2 B1 A3 C1 C2 P1 P2 E'.split()
# 화음 | 가락 (도 기준, 나중에 옮김)
T7=dict(I1='C Fmaj7|G4:1.5 C5:.5 E5:2 -:1 E5:1 D5:1 C5:1',I2='C G|G4:1.5 C5:.5 E5:1 F5:1 D5:4',
 A1='C G/B|E5:1.5 D5:.5 C5:1 G4:1 B4:1 C5:1 D5:2',A2='Am F|C5:1.5 B4:.5 C5:1 E5:1 A4:3 C5:1',A3='C/E Dm7|G5:1.5 F5:.5 E5:1 C5:1 F5:1 E5:1 D5:2',A4='F G|A4:1 C5:1 F5:1 E5:1 D5:3 G4:1',
 B1='F G|A5:1.5 G5:.5 F5:1 C5:1 G5:1.5 F5:.5 D5:2',B2='Em Am|B4:1 E5:1 G5:1.5 F5:.5 E5:3 C5:1',B3='Dm7 G7|F5:1 E5:1 D5:1 A5:1 G5:2 B4:2',
 C1='F G|A5:2 F5:1 A5:1 G5:1.5 F5:.5 D5:1 G5:1',C2='C C|E5:1.5 D5:.5 C5:1 D5:1 C5:4',P1='Am7 D7|E5:1 -:1 C5:1 -:1 F#5:2 -:2',P2='Dm7 G7|F5:1.5 E5:.5 D5:1 C5:1 B4:2 D5:2',E='C C|C5:8')
T8=dict(I1='C G/B|G4:1 C5:1 D5:1 E5:3 D5:2 C5:1 B4:3',I2='F G|A4:1 C5:1 E5:1 F5:3 E5:2 C5:1 D5:3',
 A1='C F|G5:2 E5:1 C5:2 E5:1 F5:2 A5:1 C5:3',A2='G C|B4:2 D5:1 G5:2 F5:1 E5:3 -:3',A3='Am Em|C5:2 E5:1 A5:2 G5:1 G5:2 E5:1 B4:3',A4='F G|A4:2 C5:1 F5:2 E5:1 D5:3 -:3',
 B1='Dm G|F5:1 E5:1 F5:1 A5:2 F5:1 G5:2 D5:1 B4:3',B2='C/E F|G5:1 F5:1 E5:1 C5:2 E5:1 A5:3 F5:3',B3='D7 G7|F#5:1 E5:1 D5:1 A5:2 F#5:1 G5:3 F5:3',
 C1='F G|A5:2 G5:1 F5:2 A5:1 G5:2 B5:1 D5:3',C2='C C|C6:3 G5:2 E5:1 C5:3 -:3',P1='F Fm6|A4:3 C5:3 Ab4:3 -:3',P2='Dm7 G7|F5:2 E5:1 D5:2 C5:1 B4:3 D5:3',E='C C|C5:12')
T9=dict(I1='Cmaj7 F|E5:1 G5:.5 E5:.5 C5:1 A4:1',I2='Am G|C5:.5 E5:.5 G5:1 F5:.5 D5:1.5',
 A1='C G|G4:.5 C5:.5 E5:.75 F5:.25 D5:1 B4:.5 D5:.5',A2='Am F|C5:.5 E5:.5 A5:.75 G5:.25 F5:1.5 E5:.5',A3='C/E F|G5:.75 E5:.25 C5:.5 E5:.5 F5:.5 A5:.5 G5:.5 F5:.5',A4='Dm7 G|E5:.5 D5:.5 F5:.75 E5:.25 D5:2',
 B1='F G|C5:.5 F5:.5 A5:.75 G5:.25 G5:.5 D5:.5 B4:1',B2='E7 Am|B4:.5 E5:.5 G#5:1 A5:1.5 E5:.5',B3='Dm7 G7|F5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 B4:1',
 C1='F G|A5:1 F5:.5 A5:.5 G5:1 B5:.5 D5:.5',C2='C Fmaj7|C6:1.5 B5:.5 A5:1 G5:1',P1='Fmaj7 Fm6|E5:1 C5:1 D5:2',P2='Em7 G7|G4:.5 B4:.5 E5:1 F5:1 D5:1',E='C C|E5:4')
def drum(S,b,v,f,pan=0):
    x,sr=sf.read(f,always_2d=True);x=np.repeat(x[:,:1],2,1).astype(np.float32);x=soxr.resample(x,sr,SR);x/=np.abs(x).max();x=x[:int(.8*SR)]*np.linspace(1,0,min(len(x),int(.8*SR)))[:,None]
    y=S.b.setdefault('dr',np.zeros((int(60*SR),2),np.float32));i=max(0,int((S.tm(b)+S.r.normal(0,.004))*SR));y[i:i+len(x)]+=x*v
BD=V%2+'VSCO 1 Percussion/drums/bass/bdrum_mp_1.wav';WB=SMP+'minicut-music-samples-1-1.0.0/package/VCSL/Idiophones/Struck Idiophones/Woodblock/wood_click_pp_rr%d.wav'
def gtr(ch,lo=43):  # 기타 코드: 밑음 + 위 넉 줄
    v=[near(ch[2],40)];x=v[0]+4
    for i in range(4):
        x=min(n for n in range(x+1,x+13) if n%12 in {q%12 for q in ch[1]} and n-x>=3);v.append(x)
    return v
def song(no,T,nb,tr,lead,dbl):
    S=Song(900+no,3/nb,.03)
    for s,w in enumerate(FORM):
        e=EN[s];c,mel=T[w].split('|');cs=[chord(x,tr) for x in c.split()];b=s*nb;h=nb/2;last=w=='E';quiet=e<.3 and s
        for ci,ch in enumerate(cs):
            q=b+ci*h;g=gtr(ch);g_=.20+.26*e;mid=[near(x,55) for x in ch[1][:3]];mid.sort()
            if last:
                if ci==0:
                    S.roll({7:'nylon',8:'soft',9:'grand'}[no],q,g+[g[-1]+(near(ch[0],g[-1]+1)-g[-1])],nb*1.6,.42,.05)
                    for k,m,p_ in(('cello',near(ch[2],36),.3),('violins',near(ch[1][1],60),-.3)):S.n(k,q,m,nb,.22,p_,1.2,.4)
                continue
            if quiet:S.roll({7:'nylon',8:'soft',9:'grand'}[no],q,g,h*1.2,.3,.05);continue
            if no==7:   # 통기타 스트로크 4/4 + 콘트라베이스
                if s<2:[S.n('steel',q+i*.5,g[[0,2,3,4,3,2,3,4][i]],1.6,g_*(1.1 if i==0 else .75),-.3,.4) for i in range(8)]
                else:
                    for o,vv,up in((0,1,0),(1,.62,0),(1.5,.5,1),(2.5,.62,1),(3,.72,0),(3.5,.48,1)):
                        for i,m in enumerate(g[::-1][:4] if up else (g if o==0 else g[1:])):S.n('steel',q+o+i*.03,m,.9 if o!=0 else 1.4,g_*vv*.62,-.32,.25,j=.004)
                    S.n('cb',q,near(ch[2],28),1.4,g_*1.2,.05,.15);S.n('cb',q+2.5,near(ch[1][2] if ci==0 else ch[2],28),1.1,g_*.95,.05,.15)
            elif no==8: # 나일론 기타 분산 6/8 + 저음
                pt=[0,2,3,4,3,2];[S.n('soft',q+i,g[pt[i]],2.6,g_*(1.0 if i==0 else .85 if i==3 else .70),-.2,.6) for i in range(6)]
                if s>1:S.n('cb',q,near(ch[2],28),2.4,g_*1.15,.05,.15);S.n('cb',q+3,near(ch[1][2],28),1.8,g_*.8,.05,.15)
                if e>.6:[S.n('grand',q+o,m,.7,g_*.42,.2,.15) for o in(2,5) for m in mid]
            else:       # 피아노 + 현
                pt=[0,2,3,4,3,2,4,3] if s>1 else [0,3,4,3]
                k=h/len(pt);[S.n('grand',q+i*k,g[pt[i]],1,g_*(1.05 if i==0 else .60),-.15,.35) for i in range(len(pt))]
                if s>1:S.n('cb',q,near(ch[2],28),h*.9,g_*1.1,.05,.2)
                if e>.5:[S.n('nylon',q+o*h,m,.5,g_*.5,.35,.2) for o in(.25,.75) for m in g[1:4]]
            if e>=.58:
                S.n('cello',q,near(ch[2],36),h+.1,.08+.20*e,.3,.6,.25)
                for i,m in enumerate(mid[1:]):S.n('violins',q,m+(12 if m<60 else 0),h+.1,.05+.13*e,-.35,.7,.35)
            if e>=.9:S.n('horn',q,near(ch[1][1],52),h,.09,.3,.6,.15)
            if s>=2 and e>.5:
                drum(S,q,.20*e,BD)
                if e>.6 and no!=8:[drum(S,q+o*h,.035*e*(1 if i%2 else .7),WB%(1+i%3)) for i,o in enumerate((.25,.75) if no!=8 else (1/3,5/6))]
        bb=b;L=[(x.split(':')[0],float(x.split(':')[1])) for x in mel.split()]
        for i,(x,d) in enumerate(L):
            if x!='-':
                m=p(x)+tr;k=lead if not(no==9 and w[0]=='B') else 'flute';d=nb if last else d;vv=(.30+.26*e)*(1.08 if bb-b in(0,h) else 1)*(.72 if quiet else 1)
                if k=='flute' and m<62:m+=12
                S.n(k,bb,m,d+(.1 if k!='grand' else .3),vv*(1 if k!='flute' else .78),.12,.35 if k!='grand' else .8,.03 if k in('flute','clarinet') else 0)
                if e>=.8 and dbl:S.n(dbl,bb,m-12 if dbl=='clarinet' or m>82 else m,d+.1,vv*.5,-.2,.5,.08)
            bb+=d if not last else 0
    if os.environ.get('STEM'):print({k:round(float(20*np.log10(np.sqrt((x[int(9*SR):int(27*SR)]**2).mean())*1)),1) for k,x in S.b.items()})
    S.done(f'm5_{no}',dict(grand=(.86,.24),steel=(.75,.16),nylon=(.95,.20),soft=(.62,.42),cb=(1.0,.08),flute=(.62,.36),clarinet=(.55,.36),violins=(.5,.5),cello=(.55,.42),horn=(.45,.6),dr=(.9,.2)))
if __name__=='__main__':
    for a in sys.argv[1:] or '789':song(*{'7':(7,T7,8,2,'grand','violins'),'8':(8,T8,12,0,'flute','clarinet'),'9':(9,T9,4,-1,'grand','violins')}[a])

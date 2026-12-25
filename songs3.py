# 3번 방향 새 음악 3곡: 큰 콘서트 하프 중심, 부드럽게. 음질: 고급 리샘플(soxr) · 직접 만든 홀 울림 · 눌리지 않는 음량 맞춤 · 48kHz 24bit
import real,soxr,soundfile as sf,glob,re,os
from real import *
from songs import p,P,LEAD
from pedalboard import Pedalboard,HighpassFilter,LowShelfFilter,HighShelfFilter,PeakFilter,Compressor,Limiter
import pyloudnorm as pl
SR=48000;D=49.5;R=np.random.default_rng(4)
_c={}
def load(k):
    if k in _c:return _c[k]
    if k=='charp':
        L=[]
        for f in sorted(glob.glob(B+'vcsl/Chordophones/Composite Chordophones/Concert Harp/*.wav')):
            m=re.search(r'_([A-G]#?)(\d)_(mf|mp|p|f)',f);x,sr=sf.read(f,always_2d=True);x=x.astype(np.float32);e=np.abs(x).max(1);a=max(0,int(np.argmax(e>.02*e.max()))-200);x=x[a:]
            rm=np.sqrt((x[int(.03*sr):int(.7*sr)]**2).mean());s,mm,hz=f0(x.mean(1).astype(float),sr,NM[m.group(1)]);L.append([m.group(1),int(m.group(2)),2 if m.group(3)=='f' else 1,x,rm,hz,mm])
        o=int(np.median([(q[6]//12-1)-q[1] for q in L]));Z=[]
        for v in(1,2):
            md=np.median([q[4] for q in L if q[2]==v])
            for n,oc,vv,x,rm,hz,_ in L:
                if vv!=v:continue
                m=12*(oc+o+1)+NM[n];t=12*math.log2(hz/(440*2**((m-69)/12)));Z.append((m,v,x*(md/rm)**.5/md*.08,t if abs(t)<.6 else 0))
        print('콘서트 하프',len(Z),'음역',min(z[0] for z in Z),max(z[0] for z in Z));_c[k]=(Z,[1,2])
    else:_c[k]=inst(k)
    return _c[k]
_n={}
def tone(k,m,lay):
    if (k,m,lay) not in _n:
        Z,vs=load(k);C=[z for z in Z if z[1]==vs[min(lay,len(vs)-1)]];z=min(C,key=lambda z:abs(z[0]-m)+(.3 if z[0]>m else 0));r=2**((m-z[0]-z[3])/12);y=soxr.resample(z[2],44100*r,SR,quality='VHQ').astype(np.float32);_n[(k,m,lay)]=y
    return _n[(k,m,lay)]
def note(k,m,dur,v,rel,att,lay=0):
    y=tone(k,m,lay);n=min(len(y),int((dur+rel)*SR));y=y[:n].copy();q=min(n-1,int(dur*SR));y[q:]*=(np.cos(np.linspace(0,np.pi/2,n-q))**2)[:,None]
    f=min(n,int(.12*SR));
    if n==len(tone(k,m,lay)):y[-f:]*=np.linspace(1,0,f)[:,None]
    if att:a=min(n,int(att*SR));y[:a]*=(np.sin(np.linspace(0,np.pi/2,a))**1.4)[:,None]
    if v<.6 and k in('charp','grand'):  # 여리게 칠수록 둥근 소리
        c=2600+11000*v;b,a=sg.butter(1,c/(SR/2));y=sg.lfilter(b,a,y,axis=0).astype(np.float32)*.6+y*.4
    return y*v
def hall(T=2.6,seed=1):  # 공연장 울림: 높은 소리는 빨리, 낮은 소리는 천천히 사라짐
    r=np.random.default_rng(seed);n=int(T*1.5*SR);t=np.arange(n)/SR;o=np.zeros((n,2))
    for lo,hi,d in((90,300,1.0),(300,900,1.0),(900,2500,.82),(2500,6000,.58),(6000,12000,.34)):
        b=sg.butter(2,[lo/(SR/2),hi/(SR/2)],'band',output='sos');o+=sg.sosfilt(b,r.normal(0,1,(n,2)),axis=0)*np.exp(-6.9*t/(T*d))[:,None]*{90:.55,300:.8,900:1,2500:1.15,6000:1.2}[lo]
    o*=np.clip((t-.012)/.05,0,1)[:,None]
    for ms,g,pn in((13,.5,-.6),(19,.42,.7),(27,.36,-.3),(34,.3,.4),(43,.24,-.8),(55,.2,.6)):
        i=int(ms/1000*SR);o[i,0]+=g*(1-pn)*9;o[i,1]+=g*(1+pn)*9
    return o/np.sqrt((o**2).sum(0).mean())
IR=hall()
class Song:
    def __init__(s,seed,B,rub=.06): s.b={};s.r=np.random.default_rng(seed);s.B=B;s.rub=rub;s.ph=s.r.uniform(0,6,2)
    def tm(s,b):
        t=b*s.B;t+=s.rub*(math.sin(t*2*math.pi/6+s.ph[0])+math.sin(t*2*math.pi/9.4+s.ph[1]))*.5*min(1,t/2)
        if t>D-6:t+=(t-(D-6))**2*(.04 if D<50 else .022)
        return t
    def n(s,k,b,m,d,v,pan=0,rel=.4,att=0,lay=0,j=.012):
        ld=LEAD.get(k,0);t0=s.tm(b);x=note(k,m,max(.1,s.tm(b+d)-t0+ld),float(np.clip(v*s.r.normal(1,.05),.03,1)),rel,att,lay);t=max(0,t0+s.r.normal(0,j)-ld);y=s.b.setdefault(k,np.zeros((int((D+6)*SR),2),np.float32));i=int(t*SR);a=(pan+1)*np.pi/4;y[i:i+len(x)]+=(x*np.float32([np.cos(a),np.sin(a)])*1.414)[:len(y)-i]
    def roll(s,k,b,ms,d,v,step=.07,pan=-.1,rel=1.0):  # 하프 굴리기
        for i,m in enumerate(ms):s.n(k,b+i*step/s.B,m,d,v*(.86+.14*i/len(ms)),pan,rel)
    def arp(s,b,c,v,pat,step,ring=2.4):  # 하프는 울림을 끊지 않아요
        c=P(c)
        for i,q in enumerate(pat):s.n('charp',b+i*step,c[q%len(c)]+12*(q//len(c)),ring/s.B,v*(1.18 if i==0 else .72+.16*math.sin(math.pi*i/len(pat))),-.12,.9)
    def mel(s,k,b,L,v,pan=0,leg=.12,rel=.4,att=0,**q):
        ns=[p(x) for x,_ in L if x!='-'];lo,hi=min(ns),max(ns);n=len(L)
        for i,(x,d) in enumerate(L):
            if x!='-':m=p(x);s.n(k,b,m,d+leg/s.B*(i<n-1),v*(.84+.2*(m-lo)/max(1,hi-lo)+.06*math.sin(math.pi*i/max(1,n-1))),pan,rel,att,**q)
            b+=d
    def pad(s,L,v=1):  # 현: 천천히 들어왔다 나감
        for b,d,ms,a in L:
            ms=P(ms)
            for i,m in enumerate(ms):
                k='cello' if m<55 else 'viola' if m<67 else 'violins';s.n(k,b,m,d+.35/s.B,a*v*(1 if i==0 else .8),(.3,.05,-.3)[min(2,i)],.9,.55)
    def done(s,name,lv):
        dry=np.zeros((int((D+6)*SR),2));wet=np.zeros_like(dry)
        EQ=dict(charp=[HighpassFilter(38),PeakFilter(3200,-2.5,.8),LowShelfFilter(220,1.0)],grand=[HighpassFilter(35),PeakFilter(300,-1.5,.8)],flute=[HighpassFilter(180),PeakFilter(3000,-2,.9)],oboe=[HighpassFilter(180),PeakFilter(1500,-3,.8)],clarinet=[HighpassFilter(120)],cello=[HighpassFilter(45)],viola=[HighpassFilter(110)],violins=[HighpassFilter(170),PeakFilter(3500,-2,.7)],horn=[HighpassFilter(60)])
        for k,x in s.b.items():
            g,w=lv.get(k,(1,.25));x=Pedalboard(EQ.get(k,[HighpassFilter(40)]))(x.T.copy(),SR).T*g;dry+=x;wet+=x*w
        W_=np.stack([sg.fftconvolve(wet[:,c],IR[:,c])[:len(dry)] for c in(0,1)],1);b=sg.butter(2,160/(SR/2),'high',output='sos');y=dry+sg.sosfilt(b,W_,axis=0);y=y[:int(D*SR)];t=np.arange(len(y))/SR
        if D<50:y*=np.interp(t,[0,4,9,17,24,34,37,39,49],10**(np.array([0,0,-.5,-1,-1,.5,-1,1,1])/20))[:,None]
        y=Pedalboard([HighShelfFilter(2400,3.0),HighShelfFilter(6500,5.0),Compressor(-22,1.4,40,300)])(y.T.astype(np.float32),SR).T
        e=int(1.8*SR);y[-e:]*=(np.cos(np.linspace(0,np.pi/2,e))**1.5)[:,None];m=pl.Meter(SR);y=y*10**((-15.5-m.integrated_loudness(y))/20)
        pk=.84;a=np.abs(y).max(1);need=np.minimum(1,pk/np.maximum(a,1e-6));w=int(.004*SR);from scipy.ndimage import minimum_filter1d,gaussian_filter1d;gg=gaussian_filter1d(minimum_filter1d(need,w*8),w*2);y=np.clip(y*gg[:,None],-.89,.89);print('눌린 정도 최대 %.1fdB'%(20*np.log10(gg.min())))
        sf.write(name+'.wav',y,SR,subtype='PCM_24');print(name,'%.1f LUFS 최대 %.2f'%(m.integrated_loudness(y),np.abs(y).max()))
UP=(0,1,2,3,4,3,2,3)
def a():  # 하프 · 플루트 · 오보에 (F장조): 3번을 부드럽게 다시
    S=Song(31,.75);S.roll('charp',0,P('F2 C3 A3 E4 G4'),6,.42,.10);S.mel('flute',1.5,[('C5',.75),('Bb4',.5),('A4',1.3)],.26,.15,rel=.6,att=.05)
    for b,c,v in((4,'F2 C3 F3 A3 E4',.40),(8,'Bb2 F3 A3 D4 F4',.40),(12,'G2 D3 F3 Bb3 D4',.38),(16,'Bb2 F3 G3 Db4 F4',.36)):S.arp(b,c,v,UP,.5)
    S.mel('flute',4,[('A4',1),('Bb4',.5),('C5',.5),('E5',1.5),('D5',.5),('D5',1),('C5',.5),('Bb4',.5),('A4',2),('Bb4',1.5),('A4',.5),('G4',1),('F4',1),('G4',1.5),('F4',.5),('Db5',1),('C5',1.1)],.40,.12,rel=.35,att=.04)
    S.pad([(8,4,'Bb2 F3 D4',.13),(12,4,'G2 D3 Bb3',.15),(16,4,'Bb2 G3 Db4',.16)])
    S.roll('charp',20,P('A2 Eb3 G3 C4'),3,.30,.09);S.roll('charp',22,P('D2 A2 F#3 C4'),4,.26,.11);S.mel('oboe',20,[('Eb5',1),('D5',1),('C5',1),('A4',1.4)],.20,-.15,rel=.8,att=.06)
    S.n('charp',25.2,p('E4'),4,.24);S.mel('charp',28,[('C4',.5),('E4',.5),('G4',1),('Bb4',1),('A4',1)],.32,-.1,rel=1.5,leg=2)
    for b,c,v in((32,'F2 C3 F3 A3 E4',.38),(36,'D2 A2 F3 A3 C4',.40),(40,'Bb2 F3 A3 D4 F4',.44),(44,'C3 G3 Bb3 C4 F4',.46)):S.arp(b,c,v,UP,.5)
    S.mel('oboe',32,[('A4',1),('Bb4',.5),('C5',.5),('F5',1.5),('E5',.5),('F5',1),('E5',.5),('D5',.5),('C5',2)],.26,-.15,rel=.4,att=.05)
    S.mel('flute',40,[('D5',1),('E5',.5),('F5',.5),('A5',1.5),('G5',.5),('F5',1),('E5',1),('D5',.5),('E5',.5),('C5',1.2)],.42,.12,rel=.5,att=.04)
    S.pad([(32,4,'F2 C3 A3',.14),(36,4,'D3 A3 F4',.18),(40,4,'Bb2 F3 D4',.24),(44,4,'C3 G3 E4',.27),(48,4,'Bb2 F3 D4 A4',.17)])
    S.roll('charp',48,P('Bb2 F3 A3 D4'),5,.34,.10);S.mel('charp',49,[('A4',1),('G4',1),('C5',1)],.30,-.1,rel=1.5,leg=2)
    for b,c in((52,'F2 C3 F3 A3 E4'),(56,'Bb2 F3 A3 D4 G4')):S.arp(b,c,.50,UP if b==52 else UP[:4],.5)
    S.arp(58,'C3 G3 Bb3 E4 G4',.48,(0,1,2,3),.5)
    S.mel('flute',52,[('A5',1.5),('G5',.5),('E5',1),('F5',1),('G5',1),('F5',.5),('D5',.5),('E5',1),('G5',1),('A5',4.5)],.50,.12,rel=1.2,att=.04);S.mel('clarinet',52,[('F4',2),('C4',2),('D4',2),('C4',2),('C4',5)],.22,.3,rel=1,att=.1)
    S.pad([(52,4,'F2 C3 A3 C5',.32),(56,2,'Bb2 F3 D4 A4',.32),(58,2,'C3 G3 E4 Bb4',.32),(60,6,'F2 C3 A3 E4 A4',.28)])
    S.roll('charp',60,P('F2 C3 F3 A3 C4 E4 A4 C5'),8,.44,.11)
    S.done('new1',dict(charp=(1.15,.34),flute=(.62,.5),oboe=(.5,.55),clarinet=(.45,.5),cello=(.62,.5),viola=(.6,.55),violins=(.52,.6)))
def b():  # 하프 · 클라리넷 왈츠 (D장조, 3박)
    S=Song(32,.5);W3=(0,1,2,3,2,1)
    S.roll('charp',0,P('D2 A2 F#3 C#4 E4'),6,.42,.10);S.mel('clarinet',1,[('F#4',2),('E4',1),('D4',1.8)],.26,.15,rel=.7,att=.08)
    M=['D2 A2 F#3 A3','A#2 F#3 C#4 E4','B2 F#3 D4 F#4','G2 D3 B3 D4','E2 B2 G3 D4','G2 E3 Bb3 D4','F#2 D3 A3 D4','F2 D3 Ab3 B3']
    for i,c in enumerate(M):S.arp(6+3*i,c,.40-.008*i,W3,.5)
    S.mel('clarinet',6,[('F#4',2),('G4',1),('E4',2),('C#4',1),('D4',2),('F#4',1),('B4',2),('A4',1),('G4',2),('F#4',1),('E4',2),('Bb3',1),('A3',2),('D4',1),('B3',2),('D4',1)],.40,.15,rel=.35,att=.05)
    S.pad([(12,3,'B2 F#3 D4',.12),(15,3,'G2 D3 B3',.13),(18,3,'E3 B3 G4',.14),(21,3,'E3 Bb3 G4',.15),(24,3,'F#3 A3 D4',.14),(27,3,'F3 Ab3 D4',.14)])
    S.roll('charp',30,P('E2 Bb2 G3 D4'),4,.28,.10);S.roll('charp',33,P('A2 E3 G3 C#4'),6,.24,.12);S.mel('clarinet',30,[('Bb3',2),('D4',1),('C#4',3)],.24,.15,rel=.9,att=.08)
    S.n('charp',38,p('A3'),6,.22);S.mel('charp',42,[('A4',1),('B4',1),('C#5',1),('D5',3)],.30,-.1,rel=1.6,leg=1.6);S.roll('charp',45,P('D3 A3'),4,.2)
    G=['D2 A2 F#3 A3','F#2 C#3 A3 C#4','G2 D3 B3 D4','G2 D3 Bb3 E4','A2 D3 F#3 A3','B2 F#3 A3 D#4','E2 B2 G3 D4','A2 E3 G3 C#4']
    for i,c in enumerate(G):S.arp(48+3*i,c,.38+.012*i,W3,.5)
    S.mel('clarinet',48,[('A4',2),('G4',1),('F#4',2),('C#5',1),('B4',2),('A4',1),('Bb4',2),('G4',1),('F#4',2),('A4',1),('D#4',2),('F#4',1),('G4',2),('B4',1),('D5',2),('C#5',1)],.44,.15,rel=.4,att=.05)
    S.pad([(48,3,'D3 A3 F#4',.14),(51,3,'F#3 A3 C#5',.15),(54,3,'G2 D3 B3 D4',.18),(57,3,'G2 E3 Bb3 D4',.19),(60,3,'A2 F#3 D4',.21),(63,3,'B2 F#3 D#4 A4',.23),(66,3,'E3 B3 G4 B4',.26),(69,3,'A2 E3 C#4 G4',.27),(72,6,'G2 D3 B3 F#4',.17)])
    S.roll('charp',72,P('G2 D3 B3 F#4'),7,.34,.10);S.mel('charp',73.5,[('F#5',1),('E5',1),('D5',1),('B4',1.5)],.28,-.1,rel=1.6,leg=1.6)
    for i,c in enumerate(('D2 A2 F#3 A3','A#2 F#3 C#4 E4','B2 F#3 D4 F#4','A2 E3 G3 C#4')):S.arp(78+3*i,c,.50,W3,.5)
    S.mel('violins',78,[('F#5',2),('G5',1),('E5',2),('C#5',1),('B4',2),('D5',1),('C#5',2),('E5',1),('D5',8)],.40,-.25,rel=1.4,att=.18);S.mel('clarinet',78,[('F#4',2),('G4',1),('E4',2),('C#4',1),('D4',2),('F#4',1),('G4',2),('E4',1),('F#4',8)],.40,.2,rel=1.3,att=.06)
    S.pad([(78,3,'D3 A3 D4',.28),(81,3,'C#3 A#3 E4',.28),(84,3,'B2 F#3 D4',.28),(87,3,'A2 E3 C#4',.28),(90,9,'D2 A2 F#3 A3',.26)]);S.roll('charp',90,P('D2 A2 D3 F#3 A3 D4 F#4 A4'),9,.42,.12)
    S.done('new2',dict(charp=(1.15,.34),clarinet=(.62,.42),cello=(.62,.5),viola=(.6,.55),violins=(.55,.6)))
def c():  # 하프 · 피아노 · 첼로 자장가 (G장조)
    S=Song(33,.75,.08);H=(0,1,2,3,4,3,2,1)
    S.roll('charp',0,P('G2 D3 B3 F#4'),6,.40,.11);S.mel('grand',1,[('D5',1),('B4',1),('F#4',1.6)],.26,.08,rel=.8,leg=.5)
    for b,c,v in((4,'G2 D3 G3 B3 F#4',.36),(8,'B2 F#3 A3 D4 F#4',.36),(12,'C3 G3 B3 E4 G4',.36),(16,'C3 G3 A3 Eb4 G4',.34)):S.arp(b,c,v,H,.5)
    S.mel('grand',4,[('B4',1.5),('C5',.5),('D5',1),('F#5',1),('E5',.5),('D5',1.5),('A4',2),('G4',1),('B4',1),('E5',1.5),('D5',.5),('Eb5',1.5),('D5',.5),('C5',1),('A4',1.2)],.40,.08,rel=.8,leg=.5)
    S.mel('cello',8,[('B2',4),('C3',2),('G3',2),('A3',2),('G3',2.2)],.24,.3,rel=.8,att=.35)
    S.roll('charp',20,P('A2 E3 G3 C4'),3,.28,.10);S.roll('charp',22,P('D2 A2 F#3 C4 Eb4'),4,.23,.12);S.mel('grand',20,[('C5',1),('B4',1),('A4',1),('F#4',1.5)],.26,.08,rel=1.2,leg=.6)
    S.n('grand',25.2,p('B3'),4,.17,.05,1.2);S.mel('grand',28,[('D4',1),('F#4',1),('G4',1),('A4',1)],.24,.08,rel=1.2,leg=.7);S.roll('charp',29,P('G2 D3'),4,.2)
    for b,c,v in((32,'G2 D3 G3 B3 F#4',.36),(36,'E2 B2 G3 B3 D4',.38),(40,'C3 G3 B3 E4 G4',.42),(44,'D3 A3 C4 E4 A4',.44)):S.arp(b,c,v,H,.5)
    S.mel('cello',32,[('B3',1.5),('C4',.5),('D4',1),('F#4',1),('G4',1.5),('F#4',.5),('E4',1),('B3',1),('E4',1),('D4',1),('C4',1),('B3',1),('A3',1),('C4',1),('E4',1),('D4',1.2)],.42,.2,rel=.6,att=.12)
    S.pad([(36,4,'E3 G3 B3',.10),(40,4,'G3 E4',.17),(44,2,'A3 E4 G4',.2),(46,2,'A3 D4 F#4',.21),(48,4,'C3 G3 E4 B4',.16)])
    S.roll('charp',48,P('C3 G3 B3 E4'),5,.33,.10);S.mel('grand',49,[('B4',1),('D5',1),('E5',1)],.30,.08,rel=1.4,leg=.7)
    S.arp(52,'G2 D3 G3 B3 F#4',.48,H,.5);S.arp(56,'C3 G3 B3 E4 G4',.48,H[:4],.5);S.arp(58,'D3 A3 C4 F#4 A4',.48,H[:4],.5)
    T=[('B4',1.5),('C5',.5),('D5',1),('F#5',1),('E5',1),('G5',1),('F#5',1.5),('C5',.5),('B4',6)];S.mel('grand',52,T,.52,.08,rel=1.2,leg=.5);S.mel('violins',52,T,.30,-.25,rel=1.4,att=.2);S.mel('horn',52,[('D4',4),('E4',2),('F#4',2),('D4',5)],.10,.35,rel=1,att=.2)
    S.pad([(52,4,'G2 D3 G3 B3',.29),(56,2,'C3 G3 E4',.30),(58,2,'D3 A3 C4',.30),(60,6,'G2 D3 B3 D4',.27)]);S.roll('charp',60,P('G2 D3 G3 B3 D4 F#4 B4 D5'),8,.42,.12)
    S.done('new3',dict(charp=(1.05,.34),grand=(.85,.3),cello=(.72,.45),viola=(.6,.55),violins=(.5,.62),horn=(.35,.7)))
if __name__=='__main__':a();b();c()

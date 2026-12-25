# 4편 요즘 릴스 느낌 5곡 (모두 새로 지은 곡). 신스는 직접 만들고, 피아노·마림바·박수·셰이커·콩가는 VCSL 실제 녹음(CC0)
import numpy as np,soundfile as sf,glob,re,sys,math,soxr,pyloudnorm as pl
from scipy import signal as sg
from scipy.ndimage import minimum_filter1d,gaussian_filter1d
from pedalboard import Pedalboard,Reverb,HighpassFilter,LowpassFilter,Compressor,HighShelfFilter,LowShelfFilter,PeakFilter,Chorus,Distortion
SR=48000;D=54.0;N=int(D*SR);V='/home/claude/samples/vcsl/'
NM=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def p(s):
    m=re.match(r'([A-G])([#b]?)(-?\d)',s);return NM[m[1]]+{'#':1,'b':-1,'':0}[m[2]]+12*(int(m[3])+1)
hz=lambda m:440*2**((m-69)/12)
R=np.random.default_rng(7)
def rd(f):
    x,sr=sf.read(f,always_2d=True);x=x[:,:2] if x.shape[1]>1 else np.repeat(x,2,1);x=soxr.resample(x,sr,SR).astype(np.float32);e=np.abs(x).max(1);x=x[max(0,int(np.argmax(e>.04*e.max()))-60):];return x/np.abs(x).max()
def trim(x,s,f=.03):
    n=min(len(x),int(s*SR));x=x[:n].copy();q=min(n,int(f*SR));x[-q:]*=np.linspace(1,0,q)[:,None];return x
_k={}
def smp(k,pat,s=1.):
    if k not in _k:_k[k]=[trim(rd(f),s) for f in sorted(glob.glob(V+pat))];assert _k[k],k
    return _k[k][R.integers(len(_k[k]))]
def detect(x,m):  # 녹음의 실제 음높이가 이름에서 얼마나 벗어났나(반음)
    y=x[int(.08*SR):int(.08*SR)+32768].mean(1);F=np.abs(np.fft.rfft(y*np.hanning(len(y)),2**19));fr=np.fft.rfftfreq(2**19,1/SR);b=None
    for o in(-12,0,12,24):
        c=hz(m+o);s=0
        for h in(1,2,3,4):
            if c*h*1.6>SR/2:break
            i,j=np.searchsorted(fr,[c*h*.97,c*h*1.03]);s+=math.log(F[i:j].max()+1e-6)
            i,j=np.searchsorted(fr,[c*(h-.5)*.97,c*(h-.5)*1.03]);s-=.8*math.log(F[i:j].max()+1e-6)
        if b is None or s>b[0]:
            i,j=np.searchsorted(fr,[c*.97,c*1.03]);b=(s,12*math.log2(fr[i+F[i:j].argmax()]/hz(m)))
    return b[1]
KEYS=dict(fm=('Electrophones/TX81Z/FM Piano/*_vl2.wav',r'_([A-G]#?)(-?\d)_'),up=('Chordophones/Zithers/Upright Piano, Knight/Sustains/*vl2_rr1_*.wav',r'_([A-G]#?)(-?\d)\.'),mar=('Idiophones/Struck Idiophones/Marimba/*_med_01.wav',r'_([A-G]#?)(-?\d)_'))
_i={}
def inst(k):
    if k not in _i:
        L=[]
        for f in sorted(glob.glob(V+KEYS[k][0])):
            m=re.search(KEYS[k][1],f);n=p(m[1]+m[2]);x=rd(f)
            if len(x)>SR*.3 and 30<=n<=98:L.append([n,detect(np.pad(x,((0,SR),(0,0))),n),x])
        o=12*round(np.median([q[1] for q in L])/12);_i[k]=[(n+o,q-o if abs(q-o)<.7 else 0,x) for n,q,x in L];print(k,len(L),'옥타브 이동',o,'어긋남',[round(q[1]-o,1) for q in L],'음역',min(q[0] for q in _i[k]),max(q[0] for q in _i[k]))
    return _i[k]
_n={}
def key(k,m,s,rel=.25):
    if (k,m) not in _n:
        z=min(inst(k),key=lambda z:abs(z[0]-m));r=2**((m-z[0]-z[1])/12);_n[k,m]=soxr.resample(z[2],SR*r,SR).astype(np.float32)
    x=_n[k,m];n=min(len(x),int((s+rel)*SR));x=x[:n].copy();q=min(n,int(rel*SR));x[n-q:]*=(np.cos(np.linspace(0,np.pi/2,q))**2)[:,None];return x
def saw(f,n,ph=0):  # 계단 잡음 없는 톱니파(polyBLEP)
    d=f/SR;t=(ph+np.arange(n)*d)%1;y=2*t-1;a=t<d;q=t[a]/d;y[a]-=q+q-q*q-1;b=t>1-d;q=(t[b]-1)/d;y[b]-=q*q+q+q+1;return y
def lp(x,c,q=.7):return sg.sosfilt(sg.butter(2,min(c,SR*.45)/(SR/2),output='sos'),x,axis=0)
def env(n,a,r):e=np.ones(n);i=min(n,int(a*SR));e[:i]=np.linspace(0,1,i);j=min(n,int(r*SR));e[-j:]*=np.linspace(1,0,j)**1.5;return e[:,None]
def pad(ms,s,cut=2200,voices=5,det=.10):
    n=int((s+.35)*SR);o=np.zeros((n,2))
    for m in ms:
        for i in range(voices):
            a=(i/(voices-1)-.5)*2;w=saw(hz(m+a*det),n,R.random());g=(a*.8+1)*np.pi/4;o+=w[:,None]*[np.cos(g),np.sin(g)]
    return (lp(o,cut)*env(n,.03,.35)/len(ms)/voices*1.6).astype(np.float32)
def pluck(m,s=.5,br=1.,kind=0):  # 통통 튀는 신스: 밝게 시작해서 둥글어짐
    n=int((s+.5)*SR);t=np.arange(n)/SR;o=np.zeros((n,2))
    for a,g in((-.07,(1,.45)),(.07,(.45,1)),(0,(.7,.7))):o+=(saw(hz(m+a),n,R.random()) if kind==0 else sg.square((R.random()+t*hz(m+a))*2*np.pi)*.5)[:,None]*g
    b=lp(o,5200*br+800);d=lp(o,900+hz(m));k=np.exp(-t/.07)[:,None];return ((b*k+d*(1-k))*np.exp(-t/(s*.55))[:,None]*env(n,.003,.05)*.5).astype(np.float32)
def bass(m,s,kind='sub'):
    n=int((s+.04)*SR);t=np.arange(n)/SR;f=hz(m);y=np.sin(2*np.pi*f*t)+.22*np.sin(4*np.pi*f*t)
    if kind=='funk':w=saw(f,n);k=np.exp(-t/.09);y=.55*np.sin(2*np.pi*f*t)+.7*(lp(w,1500)*k+lp(w,420)*(1-k))
    y=np.tanh(y*1.3)*.75;return (np.stack([y,y],1)*env(n,.005,.04)).astype(np.float32)
def kick(soft=0):
    t=np.arange(int(.38*SR))/SR;f=47+(95 if soft else 150)*np.exp(-t/.028);y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.13);c=lp(R.normal(0,1,len(t)),5000)*np.exp(-t/.004)*(.06 if soft else .16);y=np.tanh((y+c)*1.5);y*=np.clip((.38-t)/.05,0,1);return np.stack([y,y],1)
def noise(s,up=True):  # 올라가는 바람 소리
    n=int(s*SR);t=np.linspace(0,1,n);x=R.normal(0,1,(n,2));o=np.zeros((n,2));e=np.linspace(0,1,9)
    for i in range(8):
        c=300*2**(i*.62);b=sg.sosfilt(sg.butter(2,[c/(SR/2),c*1.6/(SR/2)],'band',output='sos'),x,axis=0);z=t if up else 1-t;o+=b*np.exp(-((z-e[i+1])/.16)**2)[:,None]
    return o*((t**2.0 if up else (1-t)**2.5)[:,None])*.5
class T:
    def __init__(s,name,bpm,drop1,drop2,brk,fin,swing=0):
        s.name,s.B=name,240/bpm;s.bal={};s.b={};s.kt=[];s.sw=swing;s.d1,s.d2,s.br,s.fi=drop1,drop2,brk,fin
    def t(s,bar,st):return bar*s.B+st*s.B/16+(s.sw*s.B/16 if st%2==1 else 0)
    def add(s,bus,x,t,g=1,pan=0):
        i=int(max(0,t)*SR)
        if i>=N:return
        y=s.b.setdefault(bus,np.zeros((N,2),np.float32));x=x[:N-i];a=(pan+1)*np.pi/4;y[i:i+len(x)]+=x*np.float32([np.cos(a),np.sin(a)])*1.414*g
    def hit(s,bus,x,bar,st,g=1,pan=0,h=.004):s.add(bus,x,s.t(bar,st)+R.normal(0,h),g*R.uniform(.9,1.06),pan)
    def kick(s,bar,sts,g=1,soft=0):
        for q in sts:s.add('kick',kick(soft),s.t(bar,q),g);s.kt.append(s.t(bar,q))
    def seq(s,bar,txt,fn,bus,g=1,pan=0,h=.004):  # "시작:음:길이"
        for w in txt.split():
            a=w.split(':');st=float(a[0]);l=float(a[2]) if len(a)>2 else 2;v=.72 if a[1].islower() else 1
            acc=1.08 if st%4==0 else .9
            for n in a[1].split('+'):s.add(bus,fn(p(n),l*s.B/16),s.t(int(bar+st//16),st%16)+R.normal(0,h),g*v*acc*R.uniform(.93,1.05),pan)
    def rise(s,a,b,g=.4):s.add('fx',noise((b-a)*s.B),a*s.B,g)
    def crash(s,bar,g=.4):s.add('fx',trim(smp('cr','Idiophones/Struck Idiophones/Suspended Cymbal 1/*[hH]it*',3.5),3.5,2),bar*s.B,g);s.add('fx',noise(1.6,False),bar*s.B,.3)
    def clap(s,bar,sts=(4,12),g=.55):
        for q in sts:s.hit('clap',smp('cl','Idiophones/Struck Idiophones/Claps/Clap_*.wav',.35),bar,q,g,0,.002);s.hit('clap',smp('sn','Membranophones/Struck Membranophones/Snare Drum, Modern 1/*HitSN_v3*',.2),bar,q,g*.35,0,.001)
    def hats(s,bar,sts,g=.16,pan=.25):
        for q in sts:s.hit('hat',smp('hh','Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitC_v2*',.09),bar,q,g*(1 if q%4==2 else .7),pan)
    def ohat(s,bar,sts,g=.14):
        for q in sts:s.hit('hat',smp('oh','Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitLoose*',.22),bar,q,g,.15)
    def shk(s,bar,g=.2,st=1):
        for q in range(0,16,st):s.hit('hat',smp('sd','Idiophones/Struck Idiophones/Shaker, Small/*Double_Down*',.13) if q%4==0 else smp('su','Idiophones/Struck Idiophones/Shaker, Small/*Double_Up*',.11),bar,q,g*(1 if q%4==2 else .6 if q%2==0 else .38),-.3)
    def conga(s,bar,txt,g=.32):
        for w in txt.split():q,k=w.split(':');s.hit('perc',smp('c'+k,f'Membranophones/Struck Membranophones/Conga/{dict(q="Quinto_HitN",c="Conga_HitN",t="Tumba_HitN")[k]}*v2*',.4),bar,float(q),g,dict(q=.35,c=-.2,t=-.4)[k])
    def done(s,lv,pump=.55,lofi=False):
        mix=np.zeros((N,2));wet=np.zeros((N,2));dl=np.zeros((N,2));duck=np.ones(N);w=int(min(.30,s.B/4*.75)*SR);c=1-pump*(1-np.linspace(0,1,w)**1.3)
        for k in s.kt:
            i=int(k*SR);j=min(N,i+w);
            if i<N:duck[i:j]=np.minimum(duck[i:j],c[:j-i])
        duck=gaussian_filter1d(duck,60)
        for k,x in s.b.items():
            g,rv,de,du=(lv.get(k,(1,.0,0,0))+(0,0,0))[:4];hp=dict(kick=28,bass=30,clap=220,hat=2500,perc=120,fx=200).get(k,170);x=Pedalboard([HighpassFilter(hp)])(x.T.copy(),SR).T*g
            if du:x=x*(1-du*(1-duck))[:,None]
            ac=np.abs(x).max(1)>1e-4;tg=dict(kick=-14.5,bass=-16.5,lead=-20,keys=-20,pad=-24.5,stab=-23,hook=-22,clap=-24,hat=-30,perc=-28,fx=-30).get(k,-24);x=x*10**((tg-10*np.log10((x[ac]**2).mean()+1e-12))/20)*(s.bal.get(k,1))
            mix+=x;wet+=x*rv;dl+=x*de
        q=int(s.B*3/16*SR);acc=np.zeros((N,2));z=Pedalboard([HighpassFilter(400),LowpassFilter(4200)])(dl.T.astype(np.float32),SR).T
        for i in range(1,6):
            y=np.zeros((N,2));y[q*i:]=z[:N-q*i]*.55**i;acc+=y[:,::-1] if i%2 else y
        wet+=acc*.4;mix+=acc;mix+=Pedalboard([HighpassFilter(220),Reverb(room_size=.72,damping=.45,wet_level=1,dry_level=0,width=1)])(wet.T.astype(np.float32),SR).T*duck[:,None]**.5
        ch=[PeakFilter(300,-1.5,.8),LowShelfFilter(110,-3.5),PeakFilter(3000,2.5,.6),HighShelfFilter(4500,4),HighShelfFilter(8000,4),Compressor(-18,2.2,12,140)]
        if lofi:ch=[LowpassFilter(9500),LowShelfFilter(200,1.5),Compressor(-18,2,15,160)]
        y=Pedalboard(ch)(mix.T.astype(np.float32),SR).T
        lo=sg.sosfilt(sg.butter(2,130/(SR/2),output='sos'),y,axis=0);y=y-lo+lo.mean(1,keepdims=True)
        tt=[0,(s.d1-1)*s.B,s.d1*s.B,(s.d2-2)*s.B,s.d2*s.B-.15,s.d2*s.B,s.br*s.B,s.br*s.B+.4,s.fi*s.B,D];y*=10**(np.interp(np.arange(N)/SR,tt,[-6,-4,0,-1.5,-4,.8,.8,-4,-3,-3])/20)[:,None]
        e=int(2.2*SR);y[-e:]*=(np.cos(np.linspace(0,np.pi/2,e))**1.4)[:,None];M=pl.Meter(SR)
        for _ in range(2):
            y=y*10**((-14-M.integrated_loudness(y))/20);a=np.abs(y).max(1);gg=np.minimum(1,.86/np.maximum(a,1e-6));gg=gaussian_filter1d(minimum_filter1d(gg,int(.012*SR)),int(.003*SR));y=np.clip(y*gg[:,None],-.89,.89)
        sf.write(s.name+'.wav',y,SR,subtype='PCM_16');r=lambda a,b:M.integrated_loudness(y[int(a*SR):int(b*SR)])
        S=np.abs(np.fft.rfft(y.mean(1)))**2;f=np.fft.rfftfreq(N,1/SR);bd=[S[(f>=a)&(f<b)].sum()/S.sum()*100 for a,b in((20,120),(120,500),(500,2000),(2000,6000),(6000,20000))]
        print(s.name,'%.1f LUFS 피크 %.2f 최대눌림 %.1fdB'%(M.integrated_loudness(y),np.abs(y).max(),20*np.log10(gg.min())),'구간',['%.0f'%r(a*s.B,b*s.B) for a,b in((0,s.d1),(s.d1,s.d2-2),(s.d2-2,s.d2),(s.d2,s.br),(s.br,s.fi))],'대역%',['%.1f'%b for b in bd],'드롭 %.2f %.2f 쉼 %.2f 끝 %.2f'%tuple(q*s.B for q in(s.d1,s.d2,s.br,s.fi)))
    def on(s,b):return s.d1<=b<s.d2-2 or s.d2<=b<s.br
def P(c):return [p(x) for x in c.split()]
nb=lambda s:int(math.ceil(D/s.B))
mar=lambda m,l:key('mar',m,l,.3)
fm=lambda m,l:lp(lp(key('fm',m,l,.2),3400),4200).astype(np.float32)
up=lambda m,l:key('up',m,l,.3)
bs=lambda k:(lambda m,l:bass(m,l,k))
def a():  # 1 여행 하우스 · 120bpm · 마림바 + 콩가
    s=T('m4_7',120,6,19,23,25);C=['F3 A3 C4 E4','G3 B3 D4 E4','A3 C4 E4 G4','E3 G3 B3 D4'];Bn=['F1','G1','A1','E1']
    Mo=['0:A4 3:C5 6:E5 8:D5 11:C5 14:G4','0:B4 3:D5 6:G5 8:E5 11:D5 14:B4','0:C5 3:E5 6:G5 8:E5 11:D5 14:C5','0:B4:3 4:G4 7:A4 10:B4 13:D5']
    Hk=['0:E5:3 3:C5 6:A5:4 10:G5 12:E5:3','0:D5:3 3:B4 6:G5:4 10:E5 12:D5:3','0:C5 2:D5 4:E5:3 8:G5:3 11:E5 13:C5','0:B4:4 6:D5 8:E5:6']
    for b in range(nb(s)):
        i=b%4;c=P(C[i]);f=s.on(b)
        if b<s.fi:s.seq(b,Mo[i],mar,'lead',.55 if not f else .75,.1)
        if b<s.d1 or s.br<=b<s.fi:s.add('pad',pad(c,s.B,700+250*min(b,6)),b*s.B,.5)
        if f:
            s.add('pad',pad(c,s.B,2600 if b<s.d2 else 4200),b*s.B,.62);s.kick(b,(0,4,8,12),1);s.shk(b,.22);s.ohat(b,(2,6,10,14),.13);s.conga(b,'3:c 6:q 7:q 10:t 11:t 14:c' if b%2 else '3:c 6:q 10:t 14:c 15:q',.3)
            if b>=s.d1+2:s.clap(b)
            for q,l in((2,2),(6,2),(10,2),(14,2)):s.seq(b,f'{q}:{Bn[i]}:{l}',bs('sub'),'bass',.8,0,0)
            for q in(0,3,6,10,13):s.add('stab',np.sum([pluck(m+12,.22) for m in c],0)*.3,s.t(b,q),.5)
            if b>=s.d2 or s.d1+4<=b<s.d2-4:s.seq(b,Hk[i],lambda m,l:pluck(m,.4,1.2),'hook',.42 if b>=s.d2 else .3,-.1)
        elif 2<=b<s.d1:s.shk(b,.10,2)
        if s.d2-2<=b<s.d2:s.add('pad',pad([m+12 for m in c],s.B,1200+1500*(b-s.d2+2)),b*s.B,.5);s.clap(b,(0,4,8,12) if b<s.d2-1 else range(0,14,2),.3)
        if b==s.fi:s.add('pad',pad(P('F3 A3 C4 E4 G4'),3.5,1800),b*s.B,.6);s.seq(b,'0:F1:14',bs('sub'),'bass',.6);s.seq(b,'0:A4 3:C5 6:E5 8:G5 12:C6:8',mar,'lead',.7)
    s.rise(s.d1-2,s.d1);s.rise(s.d2-2,s.d2,.5);s.crash(s.d1);s.crash(s.d2,.5);s.crash(s.fi,.3)
    s.done(dict(kick=(.95,),bass=(.75,0,0,1),pad=(.55,.25,0,1),stab=(.55,.25,.15,.8),lead=(.8,.22,.22,.2),hook=(.8,.25,.25,.3),clap=(.7,.12),hat=(.8,.03),perc=(.8,.12),fx=(.5,.3)))
def b():  # 2 라틴 팝 · 100bpm · 부드러운 뎀보우
    s=T('m4_8',100,5,15,19,21);C=['D3 F#3 A3 C#4','B2 F#3 A3 D4','G3 B3 D4 F#4','A3 C#4 E4 B4'];Bn=['D2','B1','G1','A1']
    Mo=['0:F#4+A4:3 3:F#4 6:A4+C#5:4 11:A4','0:F#4+B4:3 3:F#4 6:A4+D5:4 11:B4','0:G4+B4:3 3:D4 6:B4+D5:4 11:B4','0:E4+A4:3 3:C#5 6:B4+E5:4 11:C#5']
    Hk=['0:A5:3 3:F#5 6:E5 8:F#5:5 14:E5','0:D5:3 3:E5 6:F#5:4 11:D5 14:B4','0:B4 2:D5 4:F#5:3 7:G5 10:F#5 12:D5:3','0:E5:5 6:C#5 8:B4 10:A4 12:C#5:4']
    for b in range(nb(s)):
        i=b%4;c=P(C[i]);f=s.on(b)
        if b<s.fi:s.seq(b,Mo[i],fm,'lead',.6)
        if b<s.fi:s.add('pad',pad(c,s.B,900 if not f else 2000),b*s.B,.45)
        if f:
            s.kick(b,(0,4,8,12),.9,1);s.clap(b,(3,6,11,14),.42);s.shk(b,.2);s.conga(b,'2:q 7:c 10:q 15:t',.26);s.ohat(b,(2,10),.1)
            s.seq(b,f'0:{Bn[i]}:3 3:{Bn[i]}:3 6:{Bn[i]}:2 8:{Bn[i]}:3 11:{Bn[i]}:3 14:{Bn[i]}:2',bs('sub'),'bass',.85,0,0)
            if b>=s.d1+2:s.seq(b,Hk[i],lambda m,l:pluck(m-(0 if b>=s.d2 else 12),.42,.8),'hook',.42)
            if b>=s.d2:s.seq(b,Hk[i],lambda m,l:mar(m,l),'lead',.45,.3)
        elif 2<=b<s.d1:s.shk(b,.1,2)
        if s.d2-2<=b<s.d2:s.clap(b,(0,4,8,12) if b<s.d2-1 else range(0,14,2),.28)
        if b==s.fi:s.seq(b,'0:D2:12',bs('sub'),'bass',.6);s.seq(b,'0:D4+F#4+A4+C#5:14 4:E5 7:F#5 10:A5:8',fm,'lead',.6);s.add('pad',pad(P('D3 A3 C#4 F#4'),3,1500),b*s.B,.5)
    s.rise(s.d1-1,s.d1);s.rise(s.d2-2,s.d2,.5);s.crash(s.d1,.3);s.crash(s.d2,.5)
    s.done(dict(kick=(.95,),bass=(.75,0,0,.8),pad=(.5,.25,0,.8),lead=(.95,.2,.16,.2),hook=(.8,.22,.28,.2),clap=(.7,.1),hat=(.8,.03),perc=(.9,.12),fx=(.5,.3)),.45)
def c():  # 3 꿈꾸는 피아노 팝 · 105bpm · 피아노 아르페지오가 크게 터짐
    s=T('m4_9',105,5,16,20,22);C=['Eb3 G3 Bb3 F4','C3 G3 Bb3 Eb4','Ab3 C4 Eb4 G4','Bb3 D4 F4 G4'];Bn=['Eb2','C2','Ab1','Bb1']
    Ar=['0:Eb4 2:Bb4 4:G4 6:F5 8:Bb4 10:G4 12:Eb5 14:Bb4','0:C4 2:G4 4:Eb4 6:D5 8:Bb4 10:G4 12:Eb5 14:G4','0:C4 2:Ab4 4:Eb4 6:G5 8:Eb5 10:C5 12:Ab4 14:C5','0:D4 2:Bb4 4:F4 6:G5 8:F5 10:D5 12:Bb4 14:F4']
    Hk=['0:G5:5 6:F5 8:Bb5:6 14:G5','0:Eb5:5 6:D5 8:G5:4 12:F5 14:Eb5','0:C5:3 4:Eb5 6:G5:5 12:Ab5 14:G5','0:F5:7 8:D5:3 12:F5:4']
    for b in range(nb(s)):
        i=b%4;c=P(C[i]);f=s.on(b)
        if b<s.fi:s.seq(b,Ar[i],lambda m,l:up(m,.5),'lead',.6 if not f else .7,.05,.006)
        if b>=2 and b<s.fi:s.add('pad',pad(c,s.B,800 if not f else 3200 if b<s.d2 else 5200,7,.14),b*s.B,.4 if not f else .62)
        if f:
            s.kick(b,(0,7,10) if b<s.d2 else (0,4,8,12),1);s.clap(b);s.hats(b,range(0,16,2),.16);s.shk(b,.12)
            s.seq(b,f'0:{Bn[i]}:6 7:{Bn[i]}:3 10:{Bn[i]}:6',bs('sub'),'bass',.85,0,0)
            if b>=s.d2 or s.d1+4<=b:s.seq(b,Hk[i],lambda m,l:pluck(m,.7,1.1),'hook',.42)
            if b>=s.d2:s.seq(b,Hk[i],lambda m,l:up(m,l),'lead',.6)
        if s.d2-2<=b<s.d2:s.clap(b,(0,4,8,12) if b<s.d2-1 else range(0,14,2),.28)
        if b==s.fi:s.seq(b,'0:Eb2:14',bs('sub'),'bass',.5);s.seq(b,'0:Eb3+Bb3+G4:16 2:Bb4 4:F5 6:G5 8:Bb5:10',up,'lead',.6,0,.008)
    s.rise(s.d1-2,s.d1);s.rise(s.d2-2,s.d2,.55);s.crash(s.d1,.35);s.crash(s.d2,.55)
    s.done(dict(kick=(.95,),bass=(.75,0,0,.8),pad=(.55,.35,0,1),lead=(1.,.28,.14,.15),hook=(.75,.3,.3,.3),clap=(.75,.18),hat=(.8,.03),fx=(.5,.35)))
def d():  # 4 포근한 로파이 · 90bpm
    s=T('m4_10',90,4,14,17,18,.32);C=['F3 A3 C4 E4 G4','E3 G3 B3 D4','D3 F3 A3 C4 E4','G3 B3 D4 F4 A4'];Bn=['F1','E1','D2','G1']
    Mo=['0:C5:3 3:E5 6:G5:4 11:E5 14:D5','2:B4 4:D5:3 7:G5 10:E5:4','0:A4:3 3:C5 6:F5:3 9:E5 12:C5:3','2:B4 4:D5 6:F5:3 10:E5 12:D5:4']
    for b in range(nb(s)):
        i=b%4;c=P(C[i]);f=s.on(b)
        if b<s.fi:
            for q,g in((0,.5),(6.5,.32),(10,.36)):
                for j,m in enumerate(c):s.add('keys',fm(m,.9 if q==0 else .4),s.t(b,q)+j*.012,g*.55)
            if b>=1:s.seq(b,Mo[i],up if b<s.d2 else mar,'lead',.62,.08,.012)
        if f:
            s.kick(b,(0,7,10) if b%2 else (0,10),.9,1);s.clap(b,(4,12),.5);s.hats(b,range(0,16,2),.2);s.shk(b,.1)
            s.seq(b,f'0:{Bn[i]}:6 7:{Bn[i]}:2 10:{Bn[i]}:5',bs('sub'),'bass',.8,0,.004)
            if b>=s.d2:s.seq(b,Mo[i],lambda m,l:pluck(m,.4,.5),'hook',.3,-.2);s.add('pad',pad(c,s.B,1800),b*s.B,.4)
        if b==s.fi:s.seq(b,'0:F2+C3+A3+E4+G4:16 4:C5 6:E5 8:G5:12',fm,'keys',.5,0,.01);s.seq(b,'0:F1:14',bs('sub'),'bass',.5)
    s.rise(s.d1-1,s.d1,.2);s.rise(s.d2-1,s.d2,.3);s.crash(s.d2,.25)
    s.done(dict(kick=(.95,),bass=(.8,0,0,.5),keys=(1.,.18,.05,.4),pad=(.45,.3,0,.6),lead=(.95,.2,.2,.1),hook=(.7,.2,.3),clap=(.75,.1),hat=(.8,.03),fx=(.4,.3)),.3,True)
def e():  # 5 펑키 디스코 팝 · 112bpm · 통통 베이스
    s=T('m4_11',112,6,17,21,23);C=['A3 C4 E4 G4','D4 F#4 A4 C5','G3 B3 D4 F#4','E4 G4 B4 D5'];Bn=['A1','D2','G1','E1'];O=['A2','D3','G2','E2']
    Fi=['E2','A2','D2','B1']
    Hk=['0:E5 2:G5 3:A5:3 7:G5 10:E5:4','0:F#5 2:A5 3:F#5:3 7:E5 10:D5:4','0:D5 2:F#5 3:G5:3 7:F#5 10:D5 13:B4','0:E5:3 3:D5 6:B4 8:D5:3 11:E5 14:G5']
    for b in range(nb(s)):
        i=b%4;c=P(C[i]);f=s.on(b)
        if b<s.fi:
            for q in ((2,5,8,11,14) if f else (0,3,6,10)):s.add('stab',np.sum([lp(key('fm',m,.12,.08),3600) for m in c],0)*.5,s.t(b,q)+R.normal(0,.004),.6 if f else .5)
            if b>=(2 if b<s.d1 else 0):s.seq(b,f'0:{Bn[i]}:2 3:{Bn[i]}:1.5 6:{O[i]}:1 8:{Bn[i]}:2 11:{Fi[i]}:1.5 14:{O[i]}:1',bs('funk'),'bass',.8 if f else .5,0,.003)
        if f:
            s.kick(b,(0,4,8,12),.95);s.clap(b);s.ohat(b,(2,6,10,14),.16);s.hats(b,range(0,16),.09);s.shk(b,.12)
            s.add('pad',pad([m+12 for m in c[:3]],s.B,3000 if b<s.d2 else 4800),b*s.B,.3)
            if (b-s.d1)%8>=2 or b>=s.d2:s.seq(b,Hk[i],lambda m,l:pluck(m,.35,1.1,1),'hook',.42)
            if b>=s.d2:s.seq(b,Hk[i],lambda m,l:mar(m,l),'lead',.5,.25)
        elif b<s.d1:s.hats(b,(2,6,10,14),.14);s.clap(b,(4,12),.18)
        if s.d2-2<=b<s.d2:s.clap(b,(0,4,8,12) if b<s.d2-1 else range(0,14,2),.3)
        if b==s.fi:s.seq(b,'0:A1:3 3:A2:2',bs('funk'),'bass',.7);s.seq(b,'0:A3+C4+E4+G4+B4:14 3:E5 6:G5 8:B5:8',fm,'stab',.6)
    s.rise(s.d1-1,s.d1,.35);s.rise(s.d2-2,s.d2,.5);s.crash(s.d1,.35);s.crash(s.d2,.5)
    s.done(dict(kick=(.95,),bass=(.8,0,0,.6),pad=(.4,.3,0,1),stab=(.9,.15,.1,.4),lead=(.8,.2,.15),hook=(.75,.2,.25,.2),clap=(.75,.12),hat=(.8,.03),fx=(.5,.3)),.45)
def f():  # 1번 + 5번 합침 · 120bpm · 셰이커/하이햇/심벌/박수 연타 없음, 슝 소리는 유지
    s=T('m4_12',120,6,19,23,25);C=['F3 A3 C4 E4','G3 B3 D4 E4','A3 C4 E4 G4','E3 G3 B3 D4'];Bn=['F1','G1','A1','E1'];O=['F2','G2','A2','E2'];Fi=['C2','D2','E2','B1']
    Mo=['0:A4 3:C5 6:E5 8:D5 11:C5 14:G4','0:B4 3:D5 6:G5 8:E5 11:D5 14:B4','0:C5 3:E5 6:G5 8:E5 11:D5 14:C5','0:B4:3 4:G4 7:A4 10:B4 13:D5']
    Hk=['0:C5 2:E5 3:A5:3 7:G5 10:E5:4','0:B4 2:D5 3:G5:3 7:E5 10:D5:4','0:C5 2:E5 3:G5:3 7:A5 10:E5 13:D5','0:B4:3 3:D5 6:E5 8:G5:3 11:E5 14:D5']
    J=s.d1+4  # 여기서 5번의 화음 찍기와 가락이 들어옴(20초, 다른 나라 이름 직전)
    for b in range(nb(s)):
        i=b%4;c=P(C[i]);f=s.on(b)
        if b<s.fi and b<s.d2:s.seq(b,Mo[i],mar,'lead',.55 if b<s.d1 else .8 if b<J else .5,.1)
        if s.br<=b<s.fi:s.seq(b,Mo[i],mar,'lead',.6,.1)
        if b<s.d1 or s.br<=b<s.fi:s.add('pad',pad(c,s.B,700+250*min(b,6)),b*s.B,.5)
        if s.d1-3<=b<s.d1 or s.d2-2<=b<s.d2 or s.br<=b<s.fi:s.seq(b,f'0:{Bn[i]}:3 6:{O[i]}:1 8:{Bn[i]}:3',bs('funk'),'bass',.4,0,.003)
        if f:
            s.add('pad',pad(c,s.B,2600 if b<s.d2 else 4200),b*s.B,.5);s.kick(b,(0,4,8,12),1);s.conga(b,'3:c 6:q 7:q 10:t 11:t 14:c' if b%2 else '3:c 6:q 10:t 14:c',.34)
            s.seq(b,f'0:{Bn[i]}:2 3:{Bn[i]}:1.5 6:{O[i]}:1 8:{Bn[i]}:2 11:{Fi[i]}:1.5 14:{O[i]}:1',bs('funk'),'bass',.8,0,.003)
            if b>=s.d1+2:
                for q in(4,12):s.hit('clap',smp('cl','Idiophones/Struck Idiophones/Claps/Clap_*.wav',.3),b,q,.5,0,.002)
            if b>=J:
                for q in(2,5,8,11,14):s.add('stab',np.sum([lp(key('fm',m,.12,.08),3600) for m in c],0)*.5,s.t(b,q)+R.normal(0,.004),.6)
                s.seq(b,Hk[i],lambda m,l:pluck(m,.35,1.0),'hook',.32 if b<s.d2 else .45,-.1)
            if b>=s.d2:s.seq(b,Hk[i],mar,'lead',.8,.2)
        if s.d2-2<=b<s.d2:s.add('pad',pad([m+12 for m in c],s.B,1200+1500*(b-s.d2+2)),b*s.B,.5);s.conga(b,'0:t 4:t 8:c 12:q' if b<s.d2-1 else '0:t 2:t 4:c 6:c 8:c 10:q 12:q 14:q',.32)
        if b==s.fi:s.add('pad',pad(P('F3 A3 C4 E4 G4'),3.5,1800),b*s.B,.6);s.seq(b,'0:F1:14',bs('sub'),'bass',.6);s.seq(b,'0:A4 3:C5 6:E5 8:G5 12:C6:8',mar,'lead',.7)
    s.rise(s.d1-2,s.d1);s.rise(s.d2-2,s.d2,.5)
    for b in(s.d1,s.d2):s.add('fx',noise(1.6,False),b*s.B,.3)
    s.done(dict(kick=(.95,),bass=(.8,0,0,.7),pad=(.5,.25,0,1),stab=(.8,.18,.1,.5),lead=(.8,.22,.2,.2),hook=(.8,.22,.22,.25),clap=(.7,.15),perc=(.8,.12),fx=(.5,.3)))
if __name__=='__main__':
    for k in (sys.argv[1] if len(sys.argv)>1 else 'abcde'):globals()[k]()

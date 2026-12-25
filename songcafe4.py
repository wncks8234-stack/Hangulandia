# 3편 새 음악 2차: 밝고 부드럽고 템포 있는 카페 3곡 (진짜 피아노·기타·콘트라베이스 녹음)  python3 songcafe4.py → m3_12~14.wav
# 소리: Salamander Grand Piano(Alexander Holm, CC BY 3.0) · tonejs-instruments(CC BY 3.0) · MuseScore General(MIT). npm에서 /tmp/smp로 받음
import glob,os,re,math,numpy as np,soxr,soundfile as sf,pyloudnorm as pl,mido,subprocess
from scipy.ndimage import maximum_filter1d,uniform_filter1d
from pedalboard import *
from pedalboard.io import AudioFile
SR=48000;D=54.0;SF='/usr/share/sounds/sf3/MuseScore_General_Full.sf3';Q='/tmp/smp/'
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def P(s):
    m=re.match(r'([A-G])([#sb]?)(\d)',s);return 12*(int(m[3])+1)+N[m[1]]+{'#':1,'s':1,'b':-1,'':0}[m[2]]
V=lambda s:[P(x) for x in s.split()]
def mel(t,bar=0):
    return [((bar+i)*4+float(a),float(d),P(n)) for i,b in enumerate(t.split('|')) for a,n,d in (x.split(':') for x in b.split())]
_s={}
def bank(k):
    if k not in _s:
        L=[]
        for f in glob.glob(Q+{'p6':'audio-samples-piano-velocity6*/package/audio/*.ogg','p9':'audio-samples-piano-velocity9*/package/audio/*.ogg','p12':'audio-samples-piano-velocity12*/package/audio/*.ogg'}.get(k,f'tonejs-instrument-{k}-mp3*/package/*.mp3')):
            if k=='guitar-nylon' and os.path.basename(f)=='D5.mp3':continue  # 반음 높게 녹음된 음
            with AudioFile(f) as h:x=h.read(h.frames).T;r=h.samplerate
            if x.shape[1]==1:x=np.repeat(x,2,1)
            e=np.abs(x).max(1);a=max(0,int(np.argmax(e>.03*e.max()))-int(.002*r));L.append((P(os.path.basename(f)),x[a:].astype(np.float32),r))
        _s[k]=sorted(L,key=lambda z:z[0]);print(k,len(L),'음',L and (_s[k][0][0],_s[k][-1][0]),'길이 %.1f초'%np.median([len(z[1])/z[2] for z in L]))
    return _s[k]
_t={}
def tone(k,m):
    if (k,m) not in _t:
        p,x,r=min(bank(k),key=lambda z:abs(z[0]-m));_t[(k,m)]=soxr.resample(x,r*2**((m-p)/12),SR,quality='VHQ').astype(np.float32)
    return _t[(k,m)]
class T:
    def __init__(s,bpm,swing,seed):s.q=60/bpm;s.sw=swing;s.r=np.random.default_rng(seed);s.a={};s.m={}
    def sec(s,b):
        f=b%1
        if abs(f-.5)<.02:b+=s.sw
        return b*s.q
    def n(s,k,b,d,p,v,j=.006,lag=0,rel=.18):   # v 0~1 녹음 악기
        t=max(0,s.sec(b)+lag+s.r.normal(0,j));v=float(np.clip(v*s.r.normal(1,.05),.05,1));src=k
        if k.startswith('pno'):src='p6' if v<.45 else 'p9' if v<.72 else 'p12'
        else:src={'nyl':'guitar-nylon','ac':'guitar-acoustic','cb':'contrabass','fl':'flute'}[k]
        x=tone(src,p);n=min(len(x),int((d*s.q+rel)*SR));y=x[:n].copy();r=min(n,int(rel*SR));y[-r:]*=(np.cos(np.linspace(0,np.pi/2,r))**2)[:,None]
        B=s.a.setdefault(k,np.zeros((int((D+6)*SR),2),np.float32));i=int(t*SR);y=y[:len(B)-i];B[i:i+len(y)]+=y*(v**1.1)
    def ch(s,k,b,d,ps,v,st=.006,**q):
        for i,p in enumerate(ps):s.n(k,b,d,p,v*(1 if i in(0,len(ps)-1) else .88),.003,i*st,**q)
    def swish(s,b):  # 북 위를 쓰는 브러시: 금속 소리 없이 '사악'
        from scipy import signal as sg
        B=s.a.setdefault('sw',np.zeros((int((D+6)*SR),2),np.float32))
        for q,d,v in((0,.95,.55),(1,.42,1),(1.5,.4,.4),(2,.95,.55),(3,.42,1),(3.5,.4,.4)):
            n=int(d*s.q*SR);u=np.arange(n)/n;x=s.r.normal(0,1,(n+400,2));z=sg.sosfilt(sg.butter(2,[900,4200],'band',fs=SR,output='sos'),x,axis=0)[400:]
            e=np.sin(np.pi*u**(.8 if d>.5 else .45))**2;i=int(max(0,s.sec(b+q)+s.r.normal(0,.004))*SR);B[i:i+n]+=(z*e[:,None]*v*s.r.normal(1,.06)).astype(np.float32)
    def g(s,k,b,d,p,v,j=.005,lag=0):          # GM 악기·드럼
        t=max(0,s.sec(b)+lag+s.r.normal(0,j));s.m.setdefault(k,[]).append((t,t+max(.04,d*s.q),p,int(np.clip(s.r.normal(v,4),8,120))))
    def gm(s,k,prog,dr):
        m=mido.MidiFile(ticks_per_beat=1000);tr=mido.MidiTrack();m.tracks.append(tr);c=9 if dr else 0;tr.append(mido.MetaMessage('set_tempo',tempo=1000000))
        if dr:tr.append(mido.Message('control_change',channel=9,control=0,value=0))
        tr.append(mido.Message('program_change',channel=c,program=prog));l=0
        for t,o,p,v in sorted([(a,1,p,v) for a,b,p,v in s.m[k]]+[(b,0,p,0) for a,b,p,v in s.m[k]]):
            q=int(t*1000);tr.append(mido.Message('note_on' if o else 'note_off',channel=c,note=p,velocity=v,time=q-l));l=q
        m.save('/tmp/_g.mid');subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','0.6','-r',str(SR),'-F','/tmp/_g.wav',SF,'/tmp/_g.mid'],check=True,capture_output=True)
        x=sf.read('/tmp/_g.wav',always_2d=True)[0].astype(np.float32);y=np.zeros((int((D+6)*SR),2),np.float32);n=min(len(x),len(y));y[:n]=x[:n];return y
    def mix(s,name,parts):  # 이름:(GM프로그램|None,드럼?,dB,좌우,울림,효과)
        dry=0;wet=0
        for k,(pg,dr,db,pan,rv,fx) in parts.items():
            x=s.a[k] if pg is None else s.gm(k,pg,dr)
            if fx:x=Pedalboard(fx)(x.T,SR).T
            r=np.sqrt((x[np.abs(x).max(1)>2e-3]**2).mean());x=x/r*10**(db/20);a=(pan+1)*np.pi/4;x=x*np.float32([np.cos(a),np.sin(a)])*1.414;dry=dry+x;wet=wet+x*rv
        w=Pedalboard([HighpassFilter(280),Reverb(room_size=.55,damping=.5,wet_level=1,dry_level=0,width=1),LowpassFilter(8500)])(wet.T.astype(np.float32),SR).T
        y=Pedalboard([HighpassFilter(35),PeakFilter(300,-1.5,.8),HighShelfFilter(7000,3),Compressor(-18,1.5,25,200)])((dry+w).T.astype(np.float32),SR).T[:int(D*SR)]
        f=int(1.6*SR);y[-f:]*=(np.cos(np.linspace(0,np.pi/2,f))**1.5)[:,None];M=pl.Meter(SR);y=y*10**((-16-M.integrated_loudness(y))/20)
        g=np.minimum(1,.86/np.maximum(maximum_filter1d(np.abs(y).max(1),721),1e-6));y=y*uniform_filter1d(g,721)[:,None]
        sf.write(name+'.wav',y,SR,subtype='PCM_16');print(name,'LUFS %.1f peak %.2f 눌림 %.2f%%'%(M.integrated_loudness(y),np.abs(y).max(),100*(g<.97).mean()))
def brush(s,b,lv=1,fill=False):  # 부드러운 브러시 드럼 한 마디
    for q in(0,2):s.g('dr',b+q,.1,36,52*lv)
    for q in(1,3):s.g('dr',b+q,.1,38,50*lv)
    for h in range(8):s.g('hh',b+h/2,.08,42,(46 if h%2==0 else 34)*lv)
    if fill:s.g('dr',b+3.5,.1,38,40*lv)
def piano():  # 12번 산책하는 피아노: 116bpm 다장조, 통통 튀는 피아노
    s=T(116,.06,11)
    A=[('C2','E4 G4 B4'),('A1','E4 G4 C5'),('D2','F4 A4 C5'),('G1','F4 A4 B4'),('E2','D4 G4 B4'),('A1','E4 G4 C#5'),('D2','F4 A4 C5','G1','F4 A4 B4'),('C2','E4 G4 A4')]
    Bp=[('F1','E4 A4 C5'),('E2','D4 G4 B4'),('D2','F4 A4 C5'),('C2','E4 G4 B4'),('F1','E4 A4 C5'),('E2','D4 G4 B4','A1','E4 G4 C#5'),('D2','F4 A4 C5'),('G1','F4 A4 B4')]
    form=[A[0],A[3]]+A+Bp+A[:7]
    for i,c in enumerate(form):
        b=i*4;H=[(P(c[0]),V(c[1]))]*2 if len(c)<3 else [(P(c[0]),V(c[1])),(P(c[2]),V(c[3]))];B=10<=i<18
        for h,(r,v) in enumerate(H):
            r+=12 if r<31 else 0;v=[x-12 for x in v]
            for q in(.5,1.5) if not B else(0,1,1.5):s.ch('pnoL',b+h*2+q,.32 if not B else .6,v,.36)
            if i>1:s.n('cb',b+h*2,1.1,r if h==0 or len(c)>2 else r+7,.8 if h==0 else .66)
            if i>1 and h:s.n('cb',b+3.5,.4,r+7 if len(c)<3 else r,.5)
            if i<2:s.n('pnoL',b+h*2,.5,r+12+(7 if h else 0),.4)
        if i>1:brush(s,b,1.0,i%4==1)
        if i>1:
            for q in range(8):s.g('sh',b+q/2,.06,82 if q%2 else 82,44 if q%2 else 30)
        if B:
            for p in H[0][1][:3]:s.g('st',b,3.8,p,46)
        if i>=18:
            for q,j in((0,0),(1,1),(2,2),(3,1)):s.n('nyl',b+q,.9,H[int(q>=2)][1][j],.45);s.n('nyl',b+q+.5,.5,H[int(q>=2)][1][2],.35)
    M='0:E5:.5 .5:G5:.5 1:C6:1.3 2.5:B5:.5 3:G5:.9|0:A5:.5 .5:G5:.5 1:E5:2.2|0:D5:.5 .5:F5:.5 1:A5:1.3 2.5:G5:.5 3:F5:.9|0:G5:.5 .5:F5:.5 1:D5:2.2|0:E5:.5 .5:G5:.5 1:B5:1.3 2.5:C6:.5 3:B5:.9|0:A5:.5 .5:G5:.5 1:E5:2.2|0:D5:.5 .5:F5:.5 1:A5:.9 2:G5:.5 2.5:B4:.5 3:D5:.9'
    for b,d,p in mel(M+'|0:C5:2.4',2)+mel(M,18):
        s.n('pno',b,d,p,.72,rel=.3)
        if b>=72:s.n('pno',b,d,p-12,.38,rel=.3)
    for b,d,p in mel('0:A5:1.4 1.5:G5:.5 2:F5:.9 3:A5:.9|0:G5:1.4 1.5:E5:.5 2:B4:1.8|0:F5:1.4 1.5:E5:.5 2:D5:.9 3:F5:.9|0:E5:2.8|0:A5:1.4 1.5:B5:.5 2:C6:.9 3:A5:.9|0:B5:.9 1:G5:.9 2:A5:1.8|0:D6:1.4 1.5:C6:.5 2:A5:.9 3:F5:.9|0:G5:.9 1:A5:.9 2:B5:1.8',10):s.n('pno',b,d,p,.68,rel=.35);s.g('gl',b,d,p+12,34)
    b=100;s.ch('pno',b,6,V('C3 G3 E4 A4 C5 E5'),.55,.03,rel=1);s.n('pno',b,6,P('C6'),.6,rel=1);s.n('cb',b,4,P('C2'),.75,rel=.8);s.n('pno',b+1,5,P('G6'),.3,rel=1);s.g('dr',b,.1,36,44)
    s.mix('m3_12',dict(pno=(None,0,-18.5,.05,.13,[HighShelfFilter(3500,2)]),pnoL=(None,0,-24.5,-.18,.10,[]),cb=(None,0,-20.5,0,.02,[LowpassFilter(3000)]),dr=(40,1,-24.5,0,.06,[]),hh=(40,1,-30,.2,.05,[]),sh=(0,1,-31.5,-.3,.05,[]),st=(48,0,-31,0,.3,[LowpassFilter(5000)]),gl=(10,0,-35,.3,.3,[]),nyl=(None,0,-27,.35,.12,[])))
def guitar():  # 13번 햇살 드는 기타: 112bpm 사장조, 손가락으로 뜯는 기타 + 피아노 멜로디
    s=T(112,.03,12)
    C={'G':'G2 D3 G3 B3 D4','D':'F#2 D3 A3 D4 F#4','Em':'E2 B2 G3 B3 D4','C':'C3 G3 B3 E4 G4','Gb':'B2 D3 G3 B3 D4','Am':'A2 E3 G3 C4 E4','D7':'D3 A3 C4 F#4 A4','Bm':'B2 F#3 A3 D4 F#4'}
    A=['G','D','Em','C','Gb','Am','D7','G'];form=['G','C']+A+['C','D','Bm','Em']+A+['Am','D7']
    for i,k in enumerate(form):
        b=i*4;v=V(C[k])
        for q,j in enumerate((0,2,3,1,4,3,2,3)):s.n('nyl',b+q/2,1.1,v[j],.62 if q==0 else .5 if q in(3,4) else .42,rel=.35)
        if i>1:
            r=v[0]-(12 if v[0]>42 else 0);s.n('cb',b,1.4,r,.78);s.n('cb',b+1.5,.5,r,.45);s.n('cb',b+2,1.5,r+7 if r+7<48 else r,.66)
            for q in range(8):s.g('sh',b+q/2,.06,82,46 if q%2 else 30)
        if i>=6:
            brush(s,b,.9,i%4==1)
        if 10<=i<14 or i>=18:
            for p in v[2:]:s.g('st',b,3.8,p,44)
            for q in(1,3):s.g('cl',b+q,.1,39,38)
    M='0:D5:.5 .5:G5:.5 1:B5:1.6 3:A5:.5 3.5:G5:.5|0:A5:1.4 1.5:F#5:.5 2:D5:1.8|0:E5:.5 .5:G5:.5 1:B5:1.6 3:A5:.5 3.5:G5:.5|0:G5:1.4 1.5:F#5:.5 2:E5:1.8|0:D5:.5 .5:G5:.5 1:B5:1.6 3:D6:.9|0:C6:.9 1:B5:.5 1.5:A5:.5 2:E5:1.8|0:F#5:.9 1:G5:.5 1.5:A5:.9 3:F#5:.9|0:G5:2.8'
    for b,d,p in mel(M,2)+mel(M,14):s.n('pno',b,d,p,.62 if b<56 else .7,rel=.35)
    for b,d,p in mel(M,14):s.n('nyl2' if 0 else 'pno',b,d,p-12,.3,rel=.3)
    for b,d,p in mel('0:E5:.9 1:G5:.9 2:B5:1.8|0:A5:1.4 1.5:F#5:.5 2:D5:1.8|0:D5:.9 1:F#5:.9 2:A5:1.8|0:G5:1.4 1.5:F#5:.5 2:E5:1.8',10)+mel('0:C6:.9 1:B5:.5 1.5:A5:.5 2:E5:1.8|0:F#5:.9 1:G5:.5 1.5:A5:.9 3:F#5:.9',22):s.n('pno',b,d,p,.66,rel=.35);s.g('gl',b,d,p+12,34)
    b=96;s.ch('nyl',b,6,V('G2 D3 G3 B3 D4 G4'),.6,.035,rel=1);s.n('cb',b,4,P('G1')+12,.7,rel=.8);s.n('pno',b,5,P('G5'),.6,rel=1);s.n('pno',b+1,5,P('B5'),.35,rel=1);s.n('pno',b+1.5,5,P('D6'),.32,rel=1)
    s.mix('m3_13',dict(nyl=(None,0,-20.5,-.2,.10,[HighpassFilter(70)]),pno=(None,0,-18.5,.12,.15,[HighShelfFilter(3500,2)]),cb=(None,0,-21.5,0,.02,[LowpassFilter(2500)]),dr=(40,1,-25,0,.06,[]),hh=(40,1,-31.5,.2,.05,[]),sh=(0,1,-30.5,.35,.05,[]),st=(48,0,-30,0,.3,[LowpassFilter(5000)]),cl=(0,1,-33,-.2,.2,[]),gl=(10,0,-35,-.3,.3,[])))
def trio():  # 14번(부드럽게) 카페 재즈 트리오: 132bpm 스윙 바장조, 피아노·콘트라베이스·브러시
    s=T(132,.14,13)
    A=[('F','D7'),('Gm','C7'),('F','F7'),('Bb','Bo'),('Fc','D7'),('Gm','C7'),('F6','F6'),('Gm','C7')];Bp=[('Bb','Bb'),('Bb','Bb'),('Am','Am'),('D7','D7'),('Gm','Gm'),('C7','C7'),('Am','D7'),('Gm','C7')]
    C={'F':('F2','E3 A3 C4 G4'),'D7':('D2','F#3 C4 E4 A4'),'Gm':('G2','F3 Bb3 D4 A4'),'C7':('C2','E3 Bb3 D4 A4'),'F7':('F2','Eb3 A3 D4 G4'),'Bb':('Bb1','D3 A3 C4 F4'),'Bo':('B1','D3 Ab3 B3 F4'),'Fc':('C2','E3 A3 C4 F4'),'F6':('F2','D3 A3 C4 G4'),'Am':('A1','G3 C4 E4 B4')}
    form=[('F','D7'),('Gm','C7')]+A+Bp+A+[('Gm','C7')]
    nx=lambda i:P(C[form[i+1][0]][0]) if i+1<len(form) else P('F2')
    for i,(x,y) in enumerate(form):
        b=i*4;r1=P(C[x][0]);r2=P(C[y][0]);n=nx(i);up=lambda m:m if m>=33 else m+12
        w=[r1,r1+(4 if x not in('Gm','Am','Bo') else 3),r2,(up(n)+(1 if s.r.random()<.5 else -1))] if x!=y else [r1,r1+4 if x not in('Gm','Am') else r1+3,r1+7,up(n)+1]
        for q,p in enumerate(w):s.n('cb',b+q,.85,up(p),.78 if q%2==0 else .68,rel=.12)
        pat=[((.5,.3,x),(2,.9,y)),((0,1.2,x),(2.5,.4,y)),((1.5,.4,x),(3,.7,y))][i%3]
        for q,d,k in pat:s.ch('pnoL',b+q,d,V(C[k][1]),.34)
        s.swish(b)
        for q in(1,3):s.g('dr',b+q,.1,38,34)
        for q in(0,2):s.g('dr',b+q,.1,36,34)
        if i%4==1:s.g('dr',b+3.5,.1,38,46)
    M='0:C5:.5 .5:D5:.5 1:F5:.9 2:A5:1.4 3.5:G5:.5|0:Bb5:.9 1:G5:.5 1.5:E5:.9 2.5:C5:1.2|0:C5:.5 .5:D5:.5 1:F5:.9 2:A5:1.4 3.5:C6:.5|0:D6:.9 1:Bb5:.9 2:D6:.9 3:Ab5:.9|0:C6:1.4 1.5:A5:.5 2:A5:.9 3:F#5:.9|0:G5:.5 .5:A5:.5 1:Bb5:.9 2:G5:.5 2.5:E5:1.2|0:F5:1.4 1.5:D5:.5 2:C5:1.5|2:E5:.5 2.5:G5:.5 3:A5:.5 3.5:Bb5:.5'
    for b,d,p in mel(M,2)+mel(M,18):s.n('pno',b,d,p,.7,rel=.2)
    for b,d,p in mel(M,18):s.g('vb',b,d+.4,p,48)
    for b,d,p in mel('0:D5:1.4 1.5:F5:.5 2:A5:1.8|0:G5:.9 1:F5:.9 2:D5:1.8|0:C5:1.4 1.5:E5:.5 2:G5:1.8|0:F#5:.9 1:A5:.9 2:C6:1.8|0:Bb5:1.4 1.5:A5:.5 2:G5:.9 3:D5:.9|0:E5:.9 1:G5:.9 2:Bb5:1.8|0:A5:.9 1:E5:.9 2:F#5:.9 3:A5:.9|0:G5:.9 1:Bb5:.9 2:C5:.9 3:E5:.9',10):s.n('pno',b,d,p,.66,rel=.3)
    for b,d,p in mel('0:G5:.5 .5:A5:.5 1:Bb5:.9 2:G5:.5 2.5:E5:1.2',26):s.n('pno',b,d,p,.62,rel=.3)
    b=108;s.ch('pno',b,7,V('F3 C4 E4 A4 D5 G5'),.5,.035,rel=1);s.n('cb',b,4,P('F2'),.75,rel=.8);s.n('pno',b+1,6,P('C6'),.34,rel=1);s.n('pno',b+2,6,P('F6'),.3,rel=1)
    s.mix('m3_14s',dict(pno=(None,0,-18.5,.05,.12,[]),pnoL=(None,0,-25,-.2,.10,[]),cb=(None,0,-19.5,0,.03,[LowpassFilter(3200)]),dr=(40,1,-27,0,.06,[]),sw=(None,0,-33,.22,.08,[]),vb=(11,0,-30,.3,.25,[])))
if __name__=='__main__':piano();guitar();trio()

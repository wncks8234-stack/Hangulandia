# 3편 새 음악: 현대적이고 밝은 카페 3곡 (FluidR3 GM 음원 + 악기별 믹스)  python3 songcafe3.py → m3_7~9.wav
import mido,subprocess,numpy as np,soundfile as sf,pyloudnorm as pl,re
from pedalboard import *
SR=48000;D=54.0;SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def P(s):
    m=re.match(r'([A-G])([#b]?)(\d)$',s);return 12*(int(m[3])+1)+N[m[1]]+{'#':1,'b':-1,'':0}[m[2]]
def mel(t,bar=0):  # "0:A4:.75 1.5:E5:1" 마디는 | 로
    o=[]
    for i,b in enumerate(t.split('|')):
        for x in b.split():
            a,n,d=x.split(':');o.append(((bar+i)*4+float(a),float(d),P(n)))
    return o
def V(s):return [P(x) for x in s.split()]
class T:
    def __init__(s,bpm,swing,seed):s.q=60/bpm;s.sw=swing;s.r=np.random.default_rng(seed);s.t={}
    def sec(s,b):
        f=b%.5
        if abs(f-.25)<.02:b+=s.sw*.25
        return b*s.q
    def n(s,k,b,d,p,v,j=.007,lag=0):
        t=max(0,s.sec(b)+lag+s.r.normal(0,j));s.t.setdefault(k,[]).append((t,t+max(.05,d*s.q*.95),p,int(np.clip(s.r.normal(v,4),12,120))))
    def ch(s,k,b,d,ps,v,st=.008,lag=0):
        for i,p in enumerate(ps):s.n(k,b,d,p,v-(4 if 0<i<len(ps)-1 else 0),.004,lag+i*st)
    def render(s,k,prog,drum=False):
        m=mido.MidiFile(ticks_per_beat=1000);tr=mido.MidiTrack();m.tracks.append(tr);c=9 if drum else 0
        tr.append(mido.MetaMessage('set_tempo',tempo=1000000));tr.append(mido.Message('program_change',channel=c,program=prog))
        ev=sorted([(a,1,p,v) for a,b,p,v in s.t[k]]+[(b,0,p,0) for a,b,p,v in s.t[k]]);l=0
        for t,o,p,v in ev:
            q=int(t*1000);tr.append(mido.Message('note_on' if o else 'note_off',channel=c,note=p,velocity=v,time=q-l));l=q
        f=f'/tmp/_{k}';m.save(f+'.mid');subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','0.5','-r',str(SR),'-F',f+'.wav',SF,f+'.mid'],check=True,capture_output=True)
        x=sf.read(f+'.wav',always_2d=True)[0].astype(np.float32);y=np.zeros((int((D+2)*SR),2),np.float32);n=min(len(x),len(y));y[:n]=x[:n];return y
def mix(s,name,parts):  # parts: 이름,(프로그램,드럼?,크기dB,좌우,울림,효과)
    dry=0;wet=0
    for k,(pg,dr,db,pan,rv,fx) in parts.items():
        x=s.render(k,pg,dr);x=Pedalboard(fx)(x.T,SR).T if fx else x
        r=np.sqrt((x[np.abs(x).max(1)>1e-3]**2).mean());x=x/r*10**(db/20);a=(pan+1)*np.pi/4;x=x*np.float32([np.cos(a),np.sin(a)])*1.414;dry=dry+x;wet=wet+x*rv
    w=Pedalboard([HighpassFilter(250),Reverb(room_size=.42,damping=.55,wet_level=1,dry_level=0,width=1)])(wet.T.astype(np.float32),SR).T
    y=dry+w;y=Pedalboard([HighpassFilter(32),LowShelfFilter(110,-1),PeakFilter(320,-1.5,.8),HighShelfFilter(9000,1.5),Compressor(-17,1.8,18,160)])(y.T.astype(np.float32),SR).T[:int(D*SR)]
    y[-int(2.2*SR):]*=(np.cos(np.linspace(0,np.pi/2,int(2.2*SR)))**1.5)[:,None]
    m=pl.Meter(SR)
    y=y*10**((-16-m.integrated_loudness(y))/20)
    e=np.abs(y).max(1);from scipy.ndimage import maximum_filter1d,uniform_filter1d
    g=np.minimum(1,.84/np.maximum(maximum_filter1d(e,481),1e-6));y=y*uniform_filter1d(g,481)[:,None];print('  눌린 곳 %.2f%%'%(100*(g<.98).mean()))
    y=np.clip(y,-.89,.89);sf.write(name+'.wav',y,SR,subtype='PCM_16');print(name,'%.1fs LUFS %.1f peak %.2f'%(len(y)/SR,m.integrated_loudness(y),np.abs(y).max()))

def lofi():
    s=T(96,.28,1)
    A=[('F2','A3 C4 E4 G4'),('E2','G3 Bb3 D4 E4','A2','G3 C#4 E4 A4'),('D2','F3 A3 C4 E4'),('C2','Bb3 D4 Eb4 G4','F2','A3 Eb4 F4 A4'),('Bb1','F3 A3 C4 D4'),('A1','G3 C4 E4','D2','F#3 C4 E4 A4'),('G1','F3 Bb3 D4 A4'),('C2','F3 Bb3 D4 G4')]
    Bp=[('Bb1','D4 F4 A4 C5'),('C2','E3 Bb3 D4 G4'),('A1','E3 G3 C4 E4'),('D2','F3 A3 C4 E4'),('G1','F3 Bb3 D4 F4'),('C2','E3 Bb3 D4 A4'),('F2','A3 C4 E4 G4'),('C2','F3 Bb3 D4 G4')]
    form=[A[0],A[7]]+A+Bp+[A[4],A[7]]
    for i,c in enumerate(form):
        b=i*4;two=len(c)>2;f=min(1,.75+i*.06)
        if two:s.ch('ep',b,1.75,V(c[1]),60*f);s.ch('ep',b+2,1.5,V(c[3]),62*f)
        else:s.ch('ep',b,1.4,V(c[1]),60*f);s.ch('ep',b+1.75,.6,V(c[1]),48*f);s.ch('ep',b+2.5,1.3,V(c[1]),56*f)
        if i>1:
            r=P(c[0])+(12 if P(c[0])<31 else 0);r2=P(c[2])+(12 if P(c[2])<31 else 0) if two else r+7
            s.n('bass',b,1.4,r,84);s.n('bass',b+1.75,.25,r,62);s.n('bass',b+2,1.2,r2,80);nx=P(form[min(i+1,len(form)-1)][0]);nx+=12 if nx<31 else 0;s.n('bass',b+3.5,.45,nx+(1 if i%2 else -1),66)
            for h in range(8):s.n('dr',b+h/2,.1,42,46 if h%2 else 60)
            for q,v in((0,86),(1.75,58),(2.5,78)):s.n('dr',b+q,.1,36,v)
            for q in(1,3):s.n('dr',b+q,.1,38,66,lag=.012)
            if i%2:s.n('dr',b+3.75,.1,38,30)
            if i%4==3:s.n('dr',b+3.5,.2,46,48)
        else:
            for h in range(8):s.n('dr',b+h/2,.1,42,34+i*8+(0 if h%2 else 8))
            if i:s.n('dr',b+3,.1,37,60);s.n('dr',b+3.5,.1,37,66)
    m=mel('0:A4:.75 .75:C5:.75 1.5:E5:1.5 3.5:D5:.5|0:D5:.9 1:Bb4:.5 1.5:G4:.5 2:C#5:.9 3:E5:.9|0:F5:1.5 1.5:E5:.5 2:D5:.5 2.5:C5:.5 3:A4:1|0:Bb4:.75 .75:C5:.75 1.5:Eb5:.9 2.5:C5:.5 3:A4:.9|0:D5:1.4 1.5:F5:.5 2:A5:.9 3:G5:.5 3.5:F5:.5|0:E5:1.4 1.5:C5:.4 2:F#5:.7 2.75:A5:.6 3.5:F#5:.4|0:G5:.9 1:F5:.5 1.5:D5:.5 2:Bb4:.9 3:A4:.5 3.5:G4:.5|.5:D5:.5 1:C5:2.2',2)
    for b,d,p in m:s.n('gtr',b,d,p,74)
    m=mel('0:F5:.75 .75:A5:.75 1.5:C6:1.8|0:Bb5:.75 .75:A5:.75 1.5:G5:.9 2.5:E5:.5 3:D5:.9|0:E5:.75 .75:G5:.75 1.5:B5:.4 2:C6:1.8|0:A5:.75 .75:F5:.75 1.5:E5:.9 3:D5:.9|0:D5:.5 .5:F5:.5 1:A5:.9 2:Bb5:.9 3:A5:.9|0:G5:.9 1:E5:.5 1.5:D5:.5 2:E5:1.8|0:F5:.7 .75:E5:.7 1.5:C5:2|1:G4:.5 1.5:A4:.5 2:C5:.9 3:D5:.9',10)
    for b,d,p in m:s.n('vib',b,d+.6,p,66);s.n('gtr',b,d,p-12,54)
    for b,d,p in mel('0:D5:.9 1:F5:.9 2:A5:1.8|0:G5:.9 1:E5:.9 2:G4:.5 2.5:A4:.5 3:C5:.9',18):s.n('gtr',b,d,p,70)
    s.ch('ep',80,5,V('F2 C3 A3 C4 E4 G4'),62,.045);s.n('bass',80,4,P('F2'),76);s.n('vib',80.5,4,P('A5'),50);s.n('vib',81,4,P('C6'),46);s.n('dr',80,.1,36,70)
    mix(s,'m3_7',dict(ep=(4,0,-21,-.12,.10,[Chorus(.7,.18,7,0,.3),LowpassFilter(5200)]),bass=(32,0,-19,0,.0,[LowpassFilter(2400)]),dr=(8,1,-24,.03,.05,[LowpassFilter(9000)]),gtr=(26,0,-20.5,.16,.16,[]),vib=(11,0,-24,-.25,.2,[])))
def pop():
    s=T(104,0,2)
    C={'G':('G2','G3 B3 D4 G4 B4'),'D':('F#2','F#3 A3 D4 F#4 A4'),'Em':('E2','G3 B3 E4 G4 D5'),'C':('C3','G3 C4 E4 G4 D5'),'Am':('A2','G3 A3 C4 E4 A4'),'Ds':('D3','A3 D4 G4 A4 D5'),'Bm':('B2','F#3 B3 D4 F#4 B4')}
    form=['G','C']+['G','D','Em','C']*2+['C','D','Bm','Em','C','D','G','Ds']+['G','D','C','Ds']
    for i,k in enumerate(form):
        b=i*4;r,v=C[k];v=V(v);r=P(r);hot=10<=i<18
        for q,d,x in((0,.9,74),(1,.4,54),(1.5,.9,68),(2.5,.45,64),(3,.4,58),(3.5,.45,64)):s.ch('ag',b+q,d,v if x>60 else v[1:],x-(8 if i<2 else 0),.011 if q%1==0 else .007)
        if i>=2:
            for q,d,x in((0,1.4,84),(1.5,.45,70),(2,1.4,80),(3.5,.45,68)):s.n('bass',b+q,d,r-(12 if r>=45 else 0) if q!=3.5 else r-(12 if r>=45 else 0)+7,x)
            for q in(0,2):s.n('dr',b+q,.1,36,84)
            s.n('dr',b+1.5 if hot else b+2.5,.1,36,62)
            for q in(1,3):s.n('dr',b+q,.1,39,58);s.n('dr',b+q,.1,37,62)
            for h in range(16):s.n('sh',b+h/4,.08,70,(62 if h%4==2 else 44 if h%2==0 else 30))
            if hot:s.ch('pad',b,3.9,v[:4],50);[s.n('pno',b+q,.45,v[j%5]+12,50) for j,q in zip((0,2,4,3,2,4,3,1),np.arange(8)/2)]
    A='0:B4:.5 .5:D5:.5 1:G5:.9 2:F#5:.5 2.5:G5:.4 3:D5:.9|0:A4:.5 .5:D5:.5 1:F#5:.9 2:E5:.5 2.5:D5:1.2|0:B4:.5 .5:D5:.5 1:G5:.9 2:A5:.5 2.5:G5:.4 3:E5:.9|0:E5:.5 .5:D5:.5 1:C5:.5 1.5:D5:1.8'
    for b,d,p in mel(A,2):s.n('ld',b,d,p,80)
    for b,d,p in mel(A[:A.rfind('|')]+'|0:E5:.5 .5:G5:.5 1:A5:.5 1.5:G5:2',6):s.n('ld',b,d,p,84)
    for b,d,p in mel('0:G5:1.4 1.5:E5:.5 2:G5:.9 3:A5:.9|0:F#5:1.4 1.5:D5:.5 2:A5:1.8|0:B5:1.4 1.5:A5:.5 2:F#5:.9 3:D5:.9|0:G5:1.4 1.5:F#5:.5 2:E5:1.8|0:E5:.5 .5:G5:.5 1:C6:.9 2:B5:.5 2.5:A5:.5 3:G5:.9|0:A5:1.4 1.5:F#5:.5 2:D5:.9 3:E5:.9|0:G5:2.8|1:D5:.5 1.5:E5:.5 2:G5:.9 3:A5:.9',10):s.n('ld',b,d,p,84);s.n('gl',b,d,p+12,40)
    for b,d,p in mel('0:B5:.9 1:G5:.9 2:F#5:.5 2.5:G5:.4 3:D5:.9|0:A5:.9 1:F#5:.9 2:E5:.5 2.5:D5:1.2|0:E5:.9 1:G5:.9 2:B5:.9 3:A5:.9|0:A5:.9 1:G5:.9 2:F#5:1.8',18):s.n('ld',b,d,p,80)
    s.ch('ag',88,5,V('G2 D3 G3 B3 D4 G4'),74,.03);s.n('bass',88,4,P('G1')+12,78);s.n('ld',88,3,P('G5'),70);s.n('gl',88.5,3,P('D6'),42);s.n('gl',89,3,P('G6'),40);s.n('dr',88,.1,36,76)
    mix(s,'m3_8',dict(ag=(25,0,-20.5,-.2,.07,[HighpassFilter(120)]),bass=(33,0,-19.5,0,0,[LowpassFilter(2500)]),dr=(8,1,-23,0,.06,[]),sh=(8,1,-33,.3,.05,[]),pad=(49,0,-31,0,.3,[LowpassFilter(4000)]),pno=(0,0,-27,.3,.15,[]),ld=(0,0,-19.5,.08,.14,[]),gl=(9,0,-32,-.3,.3,[])))
def city():
    s=T(112,.12,3)
    A=[('D2','F#3 A3 C#4 E4'),('C#2','E3 G#3 B3 E4'),('B1','A3 C#4 D4 F#4'),('E2','G#3 B3 D4 F#4')]
    A=[('D2','F#3 A3 C#4 E4'),('C#2','E3 G#3 B3 E4'),('F#1','A3 C#4 E4 G#4'),('E2','D4 E4 G#4 B4')]
    Bp=[('B1','A3 C#4 D4 F#4'),('E2','G#3 B3 D4 F#4'),('A1','G#3 B3 C#4 E4'),('F#1','A3 C#4 E4 G#4'),('D2','F#3 A3 C#4 E4'),('E2','G#3 B3 D4 F#4'),('A1','G#3 B3 C#4 E4'),('E2','A3 B3 D4 F#4')]
    form=A+A*2+Bp+A[:3]+[Bp[7]]
    for i,(r,v) in enumerate(form):
        b=i*4;v=V(v);r=P(r);r+=12 if r<33 else 0;f=.8 if i<4 else 1;hot=12<=i<20
        for q,d,x in((0,1.2,66),(1.5,.35,54),(2.75,.9,62)):s.ch('ep',b+q,d,v,x*f)
        for q in(.5,1.25,2,3,3.5):s.ch('gt',b+q,.12,[p+12 for p in v[1:]],52*f,.004)
        if i>=2:
            for q,p,d,x in((0,r,.7,90),(.75,r,.2,60),(1.5,r+12,.3,74),(2,r,.45,82),(2.75,r+7,.3,70),(3.25,r+12,.2,64),(3.5,r+7,.4,72)):s.n('bass',b+q,d,p,x)
        if i>=4:
            for q in range(4):s.n('dr',b+q,.1,36,80 if q%2==0 else 66)
            for q in(1,3):s.n('dr',b+q,.1,38,74)
            for h in range(16):s.n('dr',b+h/4,.08,42,(56 if h%4==2 else 44 if h%2==0 else 26))
            if i%4==3:s.n('dr',b+3.5,.2,46,60);s.n('dr',b+3.75,.1,38,44)
        elif i>=2:
            for h in range(8):s.n('dr',b+h/2,.08,42,36+(8 if h%2 else 0)+i*3)
        if hot:s.ch('st',b,3.8,[p+12 for p in v[1:]],52)
    L='0:C#5:.7 .75:E5:.7 1.5:F#5:1 2.75:A5:.4 3.25:F#5:.6|0:E5:1.2 1.5:B4:.4 2:C#5:1.6|0:C#5:.7 .75:E5:.7 1.5:G#5:1 2.75:A5:.4 3.25:G#5:.6|0:F#5:.7 .75:E5:.7 1.5:B4:2'
    for q in(4,8):
        for b,d,p in mel(L,q):s.n('ld',b,d,p,78 if q==4 else 84)
    for b,d,p in mel('0:D5:.5 .5:F#5:.5 1:A5:1.4 2.5:B5:.5 3:A5:.9|0:G#5:1.4 1.5:F#5:.4 2:E5:1.8|0:E5:.5 .5:G#5:.5 1:B5:1.4 2.5:C#6:.5 3:B5:.9|0:A5:1.4 1.5:G#5:.4 2:E5:1.8|0:F#5:.7 .75:A5:.7 1.5:C#6:1.4 3:B5:.9|0:B5:.7 .75:G#5:.7 1.5:F#5:.9 2.5:E5:1.2|0:E5:.7 .75:C#5:.7 1.5:B4:.4 2:C#5:1.8|1:E5:.5 1.5:F#5:.5 2:A5:.9 3:B5:.9',12):s.n('ld',b,d,p,86)
    for b,d,p in mel(L,20):s.n('ld',b,d,p,82)
    s.ch('ep',96,4,V('A2 E3 G#3 B3 C#4 E4'),66,.03);s.n('bass',96,3,P('A1'),82);s.n('ld',96,3,P('C#5'),66);s.n('dr',96,.1,36,76);s.n('dr',96,.5,49,38)
    mix(s,'m3_9',dict(ep=(5,0,-21,-.15,.1,[Chorus(.9,.2,7,0,.35)]),gt=(28,0,-29,.4,.06,[HighpassFilter(300)]),bass=(33,0,-18.5,0,0,[LowpassFilter(3000)]),dr=(8,1,-21.5,0,.05,[]),st=(48,0,-29,0,.3,[LowpassFilter(6000)]),ld=(26,0,-19.5,.1,.18,[])))
if __name__=='__main__':lofi();pop();city()

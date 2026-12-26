import sys,numpy as np,scipy.signal as sg,subprocess
sys.path.insert(0,'/home/claude/hangulandia/content/audio')
import synth; synth.SR=44100
from synth import *
SR=44100
def ens(m,dur,vel=.1,att=.35,rel=.7,bright=.55,seed=1):  # 현악 합주: 여러 대가 조금씩 다르게
    r=np.random.default_rng(seed+int(m*7)); n=int((dur+rel)*SR); t=np.arange(n)/SR; out=np.zeros((2,n))
    for i in range(6):
        f=hz(m)*2**(r.uniform(-7,7)/1200)*(1+.0035*np.sin(2*np.pi*r.uniform(4.8,5.8)*t+r.uniform(0,6))*np.clip((t-.25)/.6,0,1))
        ph=2*np.pi*np.cumsum(f)/SR+r.uniform(0,6); s=sum(bright**(k-1)/k**.5*np.sin(k*ph) for k in range(1,8)if hz(m)*k<9000)
        p=r.uniform(.15,.85); out[0]+=s*np.cos(p*np.pi/2); out[1]+=s*np.sin(p*np.pi/2)
    e=np.clip(t/att,0,1)**1.4*np.where(t<dur,1,np.clip((dur+rel-t)/rel,0,1))
    b,a=sg.butter(2,min(4200,hz(m)*7)/(SR/2)); return sg.lfilter(b,a,out,axis=1)*e*vel/3
def mbox(m,vel=.2):  # 오르골
    n=int(2.6*SR);t=np.arange(n)/SR;f=hz(m)
    s=np.sin(2*np.pi*f*t)*np.exp(-t*2.6)+.32*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*6)+.12*np.sin(2*np.pi*f*6.2*t)*np.exp(-t*16)
    return s*np.minimum(1,t/.002)*vel
def pizz(m,vel=.3): return ks(m,.35,vel,damp=.985,bright=.45)
def cym(dur,vel,rng):  # 부풀어 오르는 심벌
    n=int(dur*SR);x=rng.normal(0,1,n);b,a=sg.butter(2,[3500/(SR/2),11000/(SR/2)],'band');t=np.arange(n)/n
    return sg.lfilter(b,a,x)*t**2.6*vel
class M(Song):
    def st(s,x,t,g=1):
        i=int(t*SR);n=min(x.shape[1],len(s.L)-i);s.L[i:i+n]+=x[0,:n]*g;s.R[i:i+n]+=x[1,:n]*g
    def out(s,f,mix,rl=1.9,rd=2.6,lufs=-16):
        L,R=s.L[:s.N+int(1.0*SR)],s.R[:s.N+int(1.0*SR)];n=int(rl*SR);t=np.arange(n)/SR;o=[]
        for i,x in enumerate((L,R)):
            ir=np.random.default_rng(9+i).normal(0,1,n)*np.exp(-t*rd);b,a=sg.butter(1,5200/(SR/2));ir=sg.lfilter(b,a,ir);ir/=np.sqrt((ir**2).sum());o.append(x+mix*sg.fftconvolve(x,ir)[:len(x)])
        y=np.stack(o,1);y/=np.abs(y).max()*1.1;y.astype('<f4').tofile(f+'.raw')
        subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i',f+'.raw',f+'.wav'],check=True)
# ---------- A 초대장 : 90bpm, 13.5마디 = 36초, 라장조 ----------
def A():
    S=M(90,13.5,seed=3);B=S.BEAT;r=S.rng;at=lambda bar,bt:(bar*4+bt)*B
    def pn(m,d,v,t,p=0): S.add(piano_soft(m,d,v*r.uniform(.92,1.06),rng=r),t+r.uniform(0,.012),p)
    # 1 문 (0) : 오르골 두 마디 앞머리
    for bt,m in [(1.5,81),(2,78),(2.5,76),(3,74)]: S.add(mbox(m+12,.10),at(0,bt),-.2)
    # 2 오리 (마디1~2) : 오르골 주제 + 통통 피치카토
    th=[(0,81),(1,86),(1.5,88),(2,90),(3,88),(3.5,86),(4,83),(5,86),(5.5,83),(6,81)]
    for bt,m in th: S.add(mbox(m,.17),at(1,bt),-.15)
    for bar,(rt,ch) in zip((1,2),((50,(62,66,69)),(43,(59,62,67)))):
        for bt in (0,2): S.add(pizz(rt,.34),at(bar,bt),.1)
        for bt in (1,3):
            for m in ch: S.add(pizz(m,.13),at(bar,bt)+.01*(m-59)/6,.25)
        S.st(ens(rt+12,4*B,.035),at(bar,0))
    # 3 톡톡톡 (마디3~4.5) : 숨죽임
    for bt in range(6): S.add(pizz(47 if bt<4 else 45,.26),at(3,bt))
    for i,m in enumerate((59,62,66)): S.st(ens(m,5.6*B,.028+.004*i,att=2.2,rel=.3),at(3,0))
    for bt,m in [(.5,78),(1.5,78),(2.5,81),(3.5,83),(4.5,85),(5,86),(5.5,88)]: S.add(mbox(m,.10),at(3,bt),.2)
    # 4 씨앗 (12초=마디4.5) : 반짝
    t=at(4,2)
    for i,m in enumerate((74,78,81,85,86,90,93,98)): S.add(mbox(m,.13),t+i*.075,-.5+i*.14)
    for m in (43,55,62,66,71): S.st(ens(m,3*B,.05,att=.5),t)
    for m in (45,57,61,64,69): S.st(ens(m,2.8*B,.045,att=.5),t+3*B)
    for bt,m in [(2,86),(3,85),(4,81),(5,79)]: S.add(mbox(m,.13),t+bt*B)
    # 5 혼자 (16초=마디6~7) : 피아노 몇 음만
    for bt,m,v in [(0,47,.16),(0,62,.10),(.5,66,.08),(1,74,.15),(2,73,.12),(3,69,.12),(4,43,.15),(4,62,.09),(4.5,67,.08),(5,71,.13),(6,69,.10),(7,64,.09)]: pn(m,3*B,v,at(6,bt),-.1)
    S.add(flute_soft([(0,73.6),(.2,74),(1.5*B,74),(1.6*B,73),(2.6*B,73),(2.75*B,69),(4*B,69)],.075,rng=r),at(6,4),.25)
    S.add(cym(2*B,.05,r),at(7,2)); 
    # 6 피어남 (21.3초=마디8~10) + 7 모두 (29.3초=마디11~13.5)
    CH=[(50,(62,66,69)),(49,(61,64,69)),(47,(59,62,66)),(43,(59,62,67)),(42,(57,62,66)),(43,(59,62,67)),(45,(61,64,69)),(45,(61,64,67)),(43,(59,62,67)),(45,(61,64,69)),(50,(62,66,69))]
    for i,(rt,ch) in enumerate(CH):
        t=at(8,2*i);last=i==len(CH)-1;d=(2 if not last else 2.6)*B;f=1 if i<8 else .95
        S.st(ens(rt,d,.085*f,att=.12,rel=.5),t);S.st(ens(rt-12,d,.05*f,att=.15,rel=.5),t)
        for m in ch: S.st(ens(m,d,.055*f,att=.14,rel=.5),t)
        S.add(bass(rt-12,d*.9,.16),t);S.add(kick(.22),t)
        if not last:
            arp=[rt,ch[0],ch[1],ch[2],ch[0]+12,ch[2],ch[1],ch[2]]
            for k,m in enumerate(arp): pn(m+(12 if k else 0),B*.9,.085 if k else .13,t+k*B/4,-.25)
            S.add(noise_hit(r,.12,5000,12000,30,.02),t+B);
    mel=[(0,1,81),(1,.5,86),(1.5,.5,88),(2,1.5,90),(3.5,.5,88),(4,1,86),(5,.5,88),(5.5,.5,86),(6,2,83),(8,1,81),(9,.5,86),(9.5,.5,88),(10,1.5,91),(11.5,.5,90),(12,1.5,88),(13.5,.5,86),(14,2,88),(16,1,83),(17,.5,86),(17.5,.5,90),(18,1,88),(19,.5,85),(19.5,.5,88),(20,2.4,86)]
    for bt,d,m in mel:
        t=at(8,bt);S.st(ens(m-12,d*B*.97,.085,att=.08,rel=.25,bright=.6,seed=4),t);S.st(ens(m,d*B*.97,.035,att=.1,rel=.25,bright=.5,seed=8),t)
        S.add(mbox(m,.10),t,.3)
        if d>=1: S.add(flute_soft([(0,m-.4),(.12,m),(d*B*.95,m)],.045,rng=r),t,.3)
    S.add(cym(2*B,.05,r),at(10,2))
    S.out('musA',.30)
# ---------- B 토순이 항공 : 120bpm, 18마디 = 36초, 다장조→이륙에서 라장조 ----------
def BB():
    S=M(120,18,seed=5);B=S.BEAT;r=S.rng;at=lambda bar,bt:(bar*4+bt)*B
    P={'C':(48,(64,67,71,74)),'Am':(45,(64,67,71,72)),'Dm':(50,(60,65,69,76)),'G':(43,(59,65,69,76)),
       'D':(50,(66,69,73,76)),'Bm':(47,(66,69,73,74)),'Gm7':(43,(66,71,74,69)),'A':(45,(64,67,73,78)),'F#m':(42,(64,69,73,76)),'Em':(40,(67,71,74,78))}
    sh=lambda v:noise_hit(r,.09,6000,14000,45,v)
    cl=lambda v:noise_hit(r,.16,1100,5000,24,v)
    seq=['C','Am','Dm','G','C','Am','Dm','D','Bm','Gm7','A','D','F#m','Gm7','A','Gm7','A','D']
    lvl=[0,0,1,1,1,2,2,3,3,2,2,2,3,3,3,3,3,4]
    for b,(c,l) in enumerate(zip(seq,lvl)):
        rt,ch=P[c];t=at(b,0)
        if l==0:
            S.st(ens(rt,3.8*B,.04,att=.8),t)
            for m in ch: S.st(ens(m,3.8*B,.026,att=1),t)
            continue
        if l==4:
            for m in (rt-12,rt,*ch): S.st(ens(m,3*B,.05,att=.05,rel=1),t)
            for i,m in enumerate(ch): S.add(ep(m,3*B,.12),t+i*.03,-.2)
            S.add(bass(rt-12,3*B,.35),t);S.add(kick(.3),t);continue
        for bt in (0,1.5,2.5,3.5)if l>1 else(0,2.5): 
            for m in ch: S.add(ep(m,.42*B,.055),t+bt*B,-.25)
        for bt,o in ((0,0),(1.5,0),(2,7),(3,12 if l>1 else 7),(3.5,7)): S.add(bass(rt-12+o,.45*B,.30 if l>1 else .22),t+bt*B)
        for k in range(8): S.add(sh(.028 if k%2 else .016),t+k*B/2,.4)
        for bt in (0,2)if l<3 else(0,1,2,3): S.add(kick(.26 if l<3 else .30),t+bt*B)
        if l>1:
            for bt in (1,3): S.add(cl(.055 if l<3 else .08),t+bt*B,.1)
        if l>=3:
            for m in ch[:3]: S.st(ens(m,3.9*B,.030,att=.1),t)
            arp=[ch[0],ch[2],ch[1],ch[3]]
            for k in range(8): S.add(ks(arp[k%4]+(12 if k%4==3 else 0),.35,.045,damp=.992,rng=r),t+k*B/2+.01,.5)
    def tune(bar,notes,v=.17,oct=0,st=False):
        for bt,d,m in notes:
            S.add(marimba(m+oct,v),at(bar,bt),-.1);S.add(bell(m+oct,.3,v*.35,decay=4),at(bar,bt),.15)
            if st: S.st(ens(m,d*B*.95,.05,att=.05,rel=.2,seed=3),at(bar,bt))
    tune(2,[(0,1,79),(1,.5,76),(1.5,1,79),(2.5,1.5,83),(4,1,84),(5,.5,83),(5.5,1,79),(6.5,1.5,76),(8,1,77),(9,.5,76),(9.5,1,77),(10.5,.5,81),(11,1,79)])
    tune(5,[(0,.5,76),(.5,.5,79),(1.5,.5,83),(2,1,84),(3,1,79),(4,.5,77),(4.5,.5,81),(5.5,.5,84),(6,1,86),(7,.5,88),(7.5,.5,85)])
    S.add(cym(4*B,.10,r),at(6,0))
    tune(7,[(0,1,81),(1,.5,86),(1.5,1,88),(2.5,1.5,90),(4,1,88),(5,.5,86),(5.5,1,85),(6.5,1.5,81)],.18,0,True)
    tune(9,[(0,.5,86),(.5,.5,83),(1.5,.5,79),(2,1.5,83),(4,.5,85),(4.5,.5,81),(5.5,.5,79),(6,1.5,85),(8,.5,86),(8.5,.5,90),(9.5,.5,93),(10,1.5,90)],.16)
    S.add(cym(3*B,.09,r),at(11,1))
    tune(12,[(0,1,81),(1,.5,85),(1.5,1,88),(2.5,1.5,90),(4,1,91),(5,.5,90),(5.5,1,88),(6.5,1.5,86),(8,1,85),(9,.5,88),(9.5,1,90),(10.5,1.5,88)],.18,0,True)
    tune(15,[(0,1,83),(1,.5,86),(1.5,1,90),(2.5,1.5,91),(4,1,90),(5,.5,88),(5.5,1,85),(6.5,1.5,88),(8,3,86)],.18,0,True)
    S.out('musB',.18,1.3,4)
if __name__=="__main__": A();BB()

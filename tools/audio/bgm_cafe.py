# 한글 카페 배경음악: 아늑한 보사노바 (나일론 기타 느낌 피아노 + 베이스 + 브러시), 16마디 반복 곡
import numpy as np, scipy.signal as sg, subprocess, sys
SR=32000; BPM=92; BEAT=60/BPM; E8=BEAT/2; BAR=4*BEAT; NB=16
T=NB*BAR; N=int(T*SR)
rng=np.random.default_rng(7)
L=np.zeros(N+SR*3); R=np.zeros(N+SR*3)
def hz(m): return 440*2**((m-69)/12)
def add(sig,t,pan=0.0,g=1.0):
    i=max(0,int(t*SR)); n=len(sig)
    a=np.cos((pan+1)*np.pi/4); b=np.sin((pan+1)*np.pi/4)
    L[i:i+n]+=sig*g*a; R[i:i+n]+=sig*g*b
def ep(m,dur,vel=0.5):  # 부드러운 일렉트릭 피아노 (FM)
    n=int((dur+1.2)*SR); t=np.arange(n)/SR; f=hz(m)
    idx=1.6*np.exp(-t*6)+0.25
    mod=np.sin(2*np.pi*f*t)*idx
    env=np.minimum(1,t/0.006)*np.exp(-t*1.6)
    rel=np.clip((dur+0.25-t)/0.25,0,1); env*=np.where(t<dur,1,rel)
    trem=1+0.06*np.sin(2*np.pi*4.5*t)
    return np.sin(2*np.pi*f*t+mod)*env*trem*vel
def pluck(m,dur,vel=0.6,bright=0.5):  # 나일론 줄 (Karplus-Strong)
    f=hz(m); p=int(SR/f); n=int((dur+0.6)*SR)
    buf=rng.uniform(-1,1,p); out=np.zeros(n)
    buf=np.convolve(buf,[0.5,0.5],'same')
    d=0.996-(1-bright)*0.004
    for k in range(n):
        out[k]=buf[k%p]; buf[k%p]=d*0.5*(buf[k%p]+buf[(k+1)%p])
    env=np.where(np.arange(n)/SR<dur,1,np.clip((dur+0.6-np.arange(n)/SR)/0.6,0,1))
    return out*env*vel
def bass(m,dur,vel=0.7):
    n=int((dur+0.3)*SR); t=np.arange(n)/SR; f=hz(m)
    env=np.minimum(1,t/0.01)*np.exp(-t*2.2)*np.where(t<dur,1,np.clip((dur+0.3-t)/0.3,0,1))
    return (np.sin(2*np.pi*f*t)+0.25*np.sin(4*np.pi*f*t)*np.exp(-t*5))*env*vel
def brush(vel):
    n=int(0.12*SR); t=np.arange(n)/SR
    x=rng.normal(0,1,n); b,a=sg.butter(2,[3000/(SR/2),9000/(SR/2)],'band'); x=sg.lfilter(b,a,x)
    return x*np.exp(-t*38)*vel
def rim(vel):
    n=int(0.06*SR); t=np.arange(n)/SR
    return (np.sin(2*np.pi*1750*t)*0.6+rng.normal(0,0.3,n))*np.exp(-t*90)*vel
def bell(m,dur,vel=0.3):  # 멜로디: 부드러운 비브라폰
    n=int((dur+1.5)*SR); t=np.arange(n)/SR; f=hz(m)
    vib=1+0.004*np.sin(2*np.pi*5.5*t)
    s=np.sin(2*np.pi*f*t*vib)+0.18*np.sin(2*np.pi*4*f*t)*np.exp(-t*8)
    env=np.minimum(1,t/0.01)*np.exp(-t*1.3)
    return s*env*vel
# F장조 코드 진행 (16마디): 루트, 코드 음(보이싱)
CH=[('F',[53,57,60,64],41),('Dm',[53,57,60,62],38),('Gm',[53,58,62,65],43),('C',[52,58,62,64],36),
    ('F',[53,57,60,64],41),('Am',[52,55,60,64],45),('D7',[54,57,60,64],38),('Gm',[53,58,62,65],43),
    ('Bb',[53,57,62,64],46),('Bbm',[53,56,61,65],46),('Am',[52,55,60,64],45),('D7',[54,57,60,64],38),
    ('Gm',[53,58,62,65],43),('C',[52,58,62,64],36),('F',[53,57,60,64],41),('C',[52,58,62,64],36)]
COMP=[0,3,6,8,11,14]  # 두 마디 보사 리듬(8분음표 자리)
for b,(nm,vo,root) in enumerate(CH):
    t0=b*BAR
    for pos in COMP:
        bar=pos//8; 
        if bar!=b%2: continue
        tt=t0+(pos%8)*E8; dur=E8*1.6
        for j,m in enumerate(vo): add(ep(m,dur,0.16+0.02*(j==3)),tt+j*0.012,pan=-0.35)
    # 베이스: 1, 2&, 3, 4&
    for pos,mm in [(0,root),(3,root+7),(4,root+7),(7,root)]:
        add(bass(mm-12+12,E8*1.4,0.55 if pos in(0,4) else 0.35),t0+pos*E8,pan=0.0)
    # 브러시·림
    for e in range(8): add(brush(0.028 if e%2 else 0.018),t0+e*E8+rng.uniform(-0.004,0.004),pan=0.25)
    for pos in ([0,3,6] if b%2==0 else [2,5]): add(rim(0.03),t0+pos*E8,pan=0.4)
# 멜로디 (5~8, 13~16마디): 짧고 느린 노래
MEL={4:[(0,72,2),(2,69,1),(3,67,1)],5:[(0,69,3),(3,72,1)],6:[(0,74,2),(2,72,1),(3,69,1)],7:[(0,67,4)],
     12:[(0,70,2),(2,69,1),(3,67,1)],13:[(0,67,2),(2,70,2)],14:[(0,69,3),(3,65,1)],15:[(0,67,4)]}
for b,notes in MEL.items():
    for beat,m,d in notes: add(bell(m,d*BEAT*0.95,0.20),b*BAR+beat*BEAT,pan=0.35)
# 반복 이음: 끝에 남는 소리를 앞에 더함
L[:3*SR]+=L[N:N+3*SR]; R[:3*SR]+=R[N:N+3*SR]; L=L[:N]; R=R[:N]
# 리버브
ir_n=int(1.1*SR); t=np.arange(ir_n)/SR; ir=rng.normal(0,1,ir_n)*np.exp(-t*4.5); ir/=np.sqrt((ir**2).sum())
def rev(x):
    y=sg.fftconvolve(np.concatenate([x,x[:ir_n]]),ir)  # 원형: 반복 이음
    y=y[:N+ir_n]; y[:ir_n]+=y[N:N+ir_n]; return y[:N]
L2=L+0.22*rev(L); R2=R+0.22*rev(R)
b,a=sg.butter(2,9000/(SR/2)); L2=sg.lfilter(b,a,L2); R2=sg.lfilter(b,a,R2)
st=np.stack([L2,R2],1); st/=np.abs(st).max()*1.05
out=sys.argv[1]
(st*32767).astype(np.int16).tofile(out+'.raw')
subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i',out+'.raw','-af','loudnorm=I=-16:TP=-2:LRA=7','-ar',str(SR),'-c:a','aac','-b:a','80k',out],check=True)
print('len',T)

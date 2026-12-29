# 2부 소리: 노래 m7_1 + 앱 녹음(나 · 비 · 나비) + 작은 효과음 → story7.wav
import subprocess,numpy as np,scipy.io.wavfile as w
from warp7 import GI
SR=48000;W='/home/claude/wx/';MD='/home/claude/dev/assets/media/'
dec=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
FX=lambda k:np.fromfile(W+f'fx/{k}.f32',np.float32)[:,None]*np.ones((1,2),np.float32)
o=dec('m7_1.wav')[:78*SR];n=len(o);dk=np.ones(n);fx=np.zeros((n+SR*3,2))
def put(a,t,v,d=0):
    t=GI(t);i=int(t*SR);fx[i:i+len(a)]+=a*v
    if d:dk[int((t-.15)*SR):int((t+d)*SR)]=.5
r=np.random.default_rng(2);nz=lambda s:r.normal(0,1,int(s*SR))
def lp(x,a):
    from scipy.signal import butter,sosfilt;return sosfilt(butter(2,a,output='sos',fs=SR),x)
# 비 소리(25.6-28.2), 모닥불 타닥(15.4-18.6)
x=lp(nz(3.0),3500)-lp(nz(3.0),500);e=np.interp(np.arange(len(x))/SR,[0,.5,2.4,3.0],[0,1,1,0]);put(np.stack([x*e]*2,1),25.5,.045)
for t in np.sort(r.uniform(15.6,18.7,26)):k=int(.012*SR);c=r.normal(0,1,k)*np.exp(-np.arange(k)/SR/.003);put(np.stack([c]*2,1),t,.03+.05*r.random())
for k,t,v in(('pop',1.17,.5),('swish',3.25,.7),('pop',4.75,.55),('swish',13.62,.9),('pop',24.3,.7),('pop',25.85,.6),('pop',27.0,.7),('ding',33.25,.8),('no',37.35,.0),('clack',39.3,.9),('combo',40.05,.6),('swish',46.95,.5),('combo',56.45,.6),('pop',56.4,.6)):
    if v:put(FX(k),t,v)
for k,t in(('0001',23.15),('0004',26.95),('0001',34.95),('0161',40.45)):put(dec(MD+f'vs-{k}.mp3'),t,1.1,.9)
c=int(.12*SR);dk=np.convolve(dk,np.ones(c)/c,'same');y=np.tanh((o*dk[:,None]*.9+fx[:n])*1.02);w.write('story7.wav',SR,(y*32000).astype(np.int16));print('최대',abs(y).max())

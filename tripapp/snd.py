import subprocess,numpy as np,scipy.io.wavfile as w,sys,os
from comp import *
SR=48000;D='/home/claude/film/';n=int(N/30*SR)
def dec(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout;return np.frombuffer(r,np.float32).reshape(-1,2).copy()
src=D+'usual.mp3' if os.path.exists(D+'usual.mp3') else '/home/claude/promo/m3_2.wav'   # usual.mp3 = 율미가 늘 쓰는 곡. 없으면 임시로 「아침 산책」
b=dec(src);b=b[np.argmax(np.abs(b).max(1)>.01):][:n];
# 조용한 앞부분을 부드럽게 올려 크기를 고르게(천천히 바뀌는 값, 최대 +10dB)
from scipy.ndimage import gaussian_filter1d
h=SR//10;r=np.sqrt(np.array([(b[i:i+h]**2).mean() for i in range(0,len(b),h)])+1e-9);r=np.exp(gaussian_filter1d(np.log(r),15,mode='nearest'));g=np.clip((np.median(r)/r)**.85,.5,3.2);b*=np.interp(np.arange(len(b)),np.arange(len(g))*h+h/2,g)[:,None].astype(np.float32)
b*=.10/np.sqrt((b**2).mean());o=np.zeros((n+SR*3,2),np.float32);o[:len(b)]=b
e=np.ones(n,np.float32);e[:int(.3*SR)]=np.linspace(0,1,int(.3*SR));e[-int(1.6*SR):]=np.linspace(1,0,int(1.6*SR))**1.5;o[:n]*=e[:,None]
def put(k,t,v):
    a=w.read(D+f'fx/{k}.wav')[1].astype(np.float32)/32768;i=int(t*SR);o[i:i+len(a)]+=a[:,None]*v
def whoosh(t,d,v,up=1):   # 비행기 슝
    m=int(d*SR);r=np.random.default_rng(3);x=r.normal(0,1,(m,2));u=np.linspace(0,1,m);y=np.zeros_like(x);from scipy import signal as sg
    for c,p in((260,.2),(480,.4),(900,.55),(1700,.7),(3000,.82)):
        z=sg.sosfilt(sg.butter(2,[c/(SR/2),c*1.7/(SR/2)],'band',output='sos'),x,axis=0);y+=z*np.exp(-((u-(p if up else 1-p))/.22)**2)[:,None]
    y*=(np.sin(np.pi*u)**.8)[:,None];y/=np.abs(y).max();i=int(t*SR);o[i:i+m]+=(y*v).astype(np.float32)
T_=lambda f:q_(f)/30
for _,i,_,_ in TAPS:put('tap',i/30,.7)
put('till',T_(m['buy'])+.05,.9);put('paper',T_(m['buy']+14),.7);put('land',T_(m['buy']+52),.5);whoosh(T_(m['off'])+.3,2.0,.20);put('swish',T_(m['shut']),.5);put('swish',T_(m['open']),.5)
whoosh(T_(m['land']+2),1.5,.14,0);whoosh(T_(m['home']+4),1.5,.14,0);put('clack',T_(m['bag']+8),1.0);put('pop',T_(m['bag']+36),.7);put('tada',T_(m['postal'])+.1,.6);put('paper',T_(m['pass']),.6)
o=np.tanh(o[:n]*1.05)/1.02;w.write(D+'mix.wav',SR,(o*32000).astype(np.int16));print(N/30,src,round(float(np.sqrt((o**2).mean())),3))

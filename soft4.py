# 4번 「살금살금」을 부드럽게: 빠르기 · 박자 그대로, 쨍한 앞소리와 높은 소리만 누르고 따뜻한 울림을 조금. 이어서 당근 뽑는 "툭" 소리를 얹음 → m2_4s.wav
import numpy as np,soundfile as sf,librosa
from pedalboard import Pedalboard,HighShelfFilter,PeakFilter,LowShelfFilter,LowpassFilter,Reverb,Compressor
x,sr=sf.read('m2_4.wav',dtype='float32');N=len(x);o=[]
for c in x.T:  # 때리는 소리(셰이커 · 뜯는 소리 끝)만 줄임
    S=librosa.stft(c,n_fft=4096,hop_length=512);H,P=librosa.decompose.hpss(S,margin=1.0);f=librosa.fft_frequencies(sr=sr,n_fft=4096)[:,None]
    g=np.interp(f,[0,300,1200,4000,24000],[.9,.75,.42,.25,.15]);o.append(librosa.istft(H+P*g,hop_length=512,length=N))
y=np.stack(o,1).astype(np.float32)
b=Pedalboard([PeakFilter(1300,-2.5,.8),PeakFilter(2800,-4.5,.8),HighShelfFilter(4200,-6,.7),LowpassFilter(9000),LowShelfFilter(220,1.2,.7),Compressor(-20,1.8,25,250),Reverb(room_size=.55,damping=.85,wet_level=.13,dry_level=.92,width=.9)])
y=b(y.T,sr).T
a0,_=sf.read('m2_6s.wav',dtype='float32');a1,_=sf.read('m2_6.wav',dtype='float32')
r=lambda q:float(np.sqrt((q[int(2*sr):int(48*sr)]**2).mean()));y*=r(x)/r(y)*1.05
# "툭": 낮은 현 한 번 뜯는 소리 + 아주 작은 흙 소리 (예전 소리에서 빼낸 것)
d=(a0[:min(len(a0),len(a1))]-a1[:min(len(a0),len(a1))]);print('차이 7.0~7.4',np.abs(d[int(7*sr):int(7.4*sr)]).max(),'7.55~7.9',np.abs(d[int(7.55*sr):int(7.9*sr)]).max())
i=int(7.585*sr);k=d[i:i+9600].copy();k*=np.minimum(np.arange(9600)/60,1)[:,None]*np.minimum((9600-np.arange(9600))/2400,1)[:,None]
for t,g in((7.6,.8),(8.8,.8),(10.0,.9)):j=int((t-.015)*sr);y[j:j+9600]+=k*g
p=np.abs(y).max();y*=min(1,.9/p);sf.write('m2_4s.wav',y,sr);print('peak',p,r(x),r(y),len(y)/sr)
F=librosa.fft_frequencies(sr=sr);q=lambda z:[round(float(10*np.log10((np.abs(librosa.stft(z.mean(1)))**2)[(F>=u)&(F<v)].sum())),1) for u,v in((0,500),(500,1500),(1500,4000),(4000,9000),(9000,24000))]
print(q(x));print(q(y));print('빠르기',librosa.beat.beat_track(y=x.mean(1),sr=sr)[0],librosa.beat.beat_track(y=y.mean(1),sr=sr)[0])

# 앱 소리(진짜 효과음 · 녹음) + 카페 노래
import json,subprocess,numpy as np,scipy.io.wavfile as w,sys
from comp import *
SR=48000;D='/home/claude/film/';MD='/home/claude/dev/assets/media/'
def dec(f,ss=0):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout;return np.frombuffer(r,np.float32).reshape(-1,2).copy()
n=int(N/30*SR);mus=np.zeros((n,2),np.float32);b=dec(D+'usual.mp3')[:n+SR];nz=np.argmax(np.abs(b).max(1)>.01);b=b[nz:nz+n];b=b*(.105/np.sqrt((b**2).mean()));mus[:len(b)]=b
fx=np.zeros((n+SR*3,2),np.float32);duck=np.ones(n+SR*3,np.float32)
def put(a,t,v):
    i=int(t*SR)
    if i>=n:return
    if a.ndim==1:a=np.stack([a,a],1)
    a=a[:n+SR*2-i];fx[i:i+len(a)]+=a*v
F_=lambda k:w.read(D+f'fx/{k}.wav')[1].astype(np.float32)/32768
vo={}
q=json.load(open('/home/claude/dev/src/data/quiz/voice-words.json'));s=json.load(open('/home/claude/dev/src/data/quiz/voice-sentences.json'))
def voice(t):
    k=t.strip();return ('vs-'+q[k]) if k in q else ('ss-'+s[k]) if k in s else next(('ss-'+v for x,v in s.items() if x.rstrip('.!')==k.rstrip('.!')),None)
log=[]
for k in 'lg':
    mp=J[k]['map'];last={}
    for ms,name in J[k]['snd']:
        if ms<mp[0]:continue
        f=next((i for i,x in enumerate(mp) if x>=ms),None);i=fidx(k,f) if f is not None else None
        if i is None or abs(SEQ[i][1]-f)>3 or SEQ[i][0]!=k:continue
        t=i/30
        if name.startswith('ko:'):
            v=voice(name[3:]);log.append((round(t,1),name,v))
            if v:put(dec(MD+v+'.mp3'),t,1.0);a=int(max(0,t-.15)*SR);duck[a:a+int(1.1*SR)]=.45
        else:
            if t-last.get(name,-9)<.07:continue
            last[name]=t;log.append((round(t,1),name))
            try:put(F_(name),t,.85)
            except FileNotFoundError:print('없는 소리',name)
for fk,i,_,_ in TAPS:put(F_('tap'),i/30,.7)
put(F_('swish'),R0/30+.25,.9)
k=int(.12*SR);duck=np.convolve(duck,np.ones(k)/k,'same')
mus*=.62*duck[:n,None];e=np.ones(n,np.float32);e[:int(.3*SR)]=np.linspace(0,1,int(.3*SR));e[-int(1.6*SR):]=np.linspace(1,0,int(1.6*SR))**1.5
o=mus*e[:,None]+fx[:n]*np.minimum(1,np.linspace(n/SR/.4,0,n))[:,None];o=np.tanh(o*1.05)/1.02
w.write(D+'mix.wav',SR,(o*32000).astype(np.int16));print(N/30,log)

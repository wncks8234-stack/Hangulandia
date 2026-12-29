import re,subprocess,numpy as np,scipy.io.wavfile as w
from comp import *
SR=48000;MD='/home/claude/dev/assets/media/'
def dec(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
FX=lambda k:np.fromfile(D+f'fx/{k}.f32',np.float32)
n=int(N/30*SR);b=dec(D+'usual.wav');b=b[np.argmax(np.abs(b).max(1)>.01):][:n];b=b*(.105/np.sqrt((b**2).mean()));fx=np.zeros((n+SR*3,2),np.float32);dk=np.ones(n+SR*3,np.float32)
def put(a,t,v):
    i=int(t*SR);a=np.stack([a,a],1) if a.ndim==1 else a
    if 0<=i<n:fx[i:i+len(a)]+=a[:len(fx)-i]*v
q=json.load(open('/home/claude/dev/src/data/quiz/voice-words.json'));last={};log=[]
for f,k in J['w']['snd']:
    i=fidx('w',f)
    if i is None or abs(SEQ[i][1]-f)>4:continue
    t=i/30;v=None
    if k.startswith('au:'):continue   # 찍는 시계가 가짜라 순서가 밀림 → 아래에서 화면에 맞춰 넣음
    elif k.startswith('ko:'):v='vs-'+q[k[3:]]
    elif k.startswith('fx:'):
        k=k[3:]
        if t-last.get(k,-9)>.1:last[k]=t;put(FX(k),t,.8);log.append((round(t,1),k))
        continue
    if v and t-last.get(v,-9)>.5:last[v]=t;put(dec(MD+v+'.mp3'),t,1.);a=int(max(0,t-.15)*SR);dk[a:a+int(1.1*SR)]=.45;log.append((round(t,1),v))
for f in(m['lupa0']+22,m['bru']+16,m['pzok']+6):t=fidx('w',f)/30;put(dec(MD+'vs-'+q['오리']+'.mp3'),t,1.);a=int(max(0,t-.15)*SR);dk[a:a+int(1.1*SR)]=.45;log.append((round(t,1),'오리'))
for fk,i,_,_ in TAPS:put(FX('tap'),i/30,.6)
c=int(.12*SR);dk=np.convolve(dk,np.ones(c)/c,'same');e=np.ones(n,np.float32);e[:SR//3]=np.linspace(0,1,SR//3);e[-int(1.4*SR):]=np.linspace(1,0,int(1.4*SR))**1.5
m_=np.zeros((n,2),np.float32);m_[:len(b)]=b;o=np.tanh((m_*.62*dk[:n,None]*e[:,None]+fx[:n])*1.05)/1.02;w.write(D+'mix.wav',SR,(o*32000).astype(np.int16));print(N/30,log)

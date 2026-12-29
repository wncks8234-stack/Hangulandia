# 이야기 소리: m4_12(56초) + 좌석에 뿅 · 콩콩 · 탑승권. fx는 앱 효과음
import numpy as np,scipy.io.wavfile as w
sr,m=w.read('/home/claude/promo/m4_12.wav');o=np.zeros((56*sr,2),np.float32);m=m.astype(np.float32)/32768;o[:len(m)]=m[:56*sr]
def put(k,t,v):a=w.read(f'/home/claude/film/fx/{k}.wav')[1].astype(np.float32)/32768;i=int(t*sr);o[i:i+len(a)]+=a[:,None]*v
for t in(21.9,22.5,23.2,23.9,24.6,25.1):put('pop',t+.05,.75)
for t0 in(12.1,15.1,18.1):put('land',t0+.55+.34,.35);put('land',t0+1.95+.34,.35)
put('combo',29.4,.6);put('paper',48.35,.7);put('ding',48.6,.6)
w.write('/home/claude/film/story.wav',sr,(np.tanh(o)*32000).astype(np.int16))

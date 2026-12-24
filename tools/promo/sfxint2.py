from sfx import whoosh,rustle,thud,shimmer,mix
import numpy as np
from real import note
from songs import p,fx,SR
from pedalboard import Pedalboard,Reverb
T=6.1;y=np.zeros((int(T*SR)+8*SR,2),np.float32)
def add(k,t,m,d,v,g=1):
    x=note(k,p(m) if isinstance(m,str) else m,d,v,.6);i=int(t*SR);y[i:i+len(x)]+=x*g
for i,m in enumerate(('D3','A3','D4','F#4','A4','D5','F#5')):add('harp',1.30+i*.045,m,3,.5+.03*i)   # 토순이가 나올 때 하프
for t,m,v in((1.82,'F#4',.46),(1.98,'A4',.46),(2.14,'D5',.52),(2.34,'F#5',.6)):add('grand',t,m,2.6,v,1.0)   # 시리즈 멜로디
for m in('D2','A2','D3'):add('grand',2.34,m,3,.4,.9)
add('glock',2.38,'D6',2,.3,.35);add('harp',3.42,'A4',2,.4);add('harp',3.58,'D5',2,.45);add('harp',3.76,'F#5',2,.45)
for m,v in(('D2',.42),('A2',.36),('E3',.3)):add('grand',5.1,m,3,v,1)
y=fx(y,.78,.22,40)[:int(T*SR)]
for t,x,g in((.0,thud(.35),1),(.02,rustle(.12),1),(.8,rustle(.2,.3),1),(2.95,whoosh(.5,.10),1),(3.02,rustle(.1),1),(5.0,whoosh(1.0,.12),1)):
    i=int(t*SR);n=min(len(x),len(y)-i);y[i:i+n]+=(x[:n,None]*g*.55).astype(np.float32)
y/=np.abs(y).max()*1.05;y.astype('<f4').tofile('t2.raw')
import subprocess;subprocess.run('ffmpeg -y -v error -f f32le -ar 44100 -ac 2 -i t2.raw -af loudnorm=I=-15:TP=-2:LRA=11 -ar 48000 int2.wav',shell=True,check=True)

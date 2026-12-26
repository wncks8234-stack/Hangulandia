from sfx import whoosh,rustle,thud,shimmer,mix
import numpy as np
from real import note
from songs import p,fx,SR
from pedalboard import Pedalboard,Reverb
T=8.4;y=np.zeros((int(T*SR)+8*SR,2),np.float32)
def add(k,t,m,d,v,g=1):
    x=note(k,p(m) if isinstance(m,str) else m,d,v,.6);i=int(t*SR);y[i:i+len(x)]+=x*g
for i,m in enumerate(('D3','A3','D4','F#4','A4','D5','F#5')):add('harp',.92+i*.04,m,3,.5+.03*i)
for t,m,v in((1.45,'F#4',.42),(1.6,'A4',.42),(1.75,'D5',.5)):add('grand',t,m,2.2,v)
for i,m in enumerate(('A3','D4','E4','A4','D5','E5','A5')):add('harp',2.62+i*.035,m,3,.55+.04*i)   # 큰 소식!
add('glock',2.88,'A5',2,.5,.4);add('glock',2.9,'D6',2,.4,.3)
for m,v in(('D2',.5),('A2',.45),('F#3',.42),('A3',.4),('D4',.42)):add('grand',3.12,m,4,v)
for t,m,v in((3.12,'F#5',.55),(3.42,'E5',.42),(3.54,'D5',.42),(3.95,'A4',.32)):add('grand',t,m,3,v)
y=fx(y,.78,.22,40)[:int(T*SR)]
for t,x,g in((.0,thud(.35),1),(.02,rustle(.12),1),(.6,rustle(.2,.3),1),(2.3,whoosh(.5,.10),1),(2.4,rustle(.1),1)):
    i=int(t*SR);n=min(len(x),len(y)-i);y[i:i+n]+=(x[:n,None]*g*.55).astype(np.float32)
y/=np.abs(y).max()*1.05;y.astype('<f4').tofile('t2.raw')
import subprocess;subprocess.run('ffmpeg -y -v error -f f32le -ar 44100 -ac 2 -i t2.raw -af loudnorm=I=-15:TP=-2:LRA=11 -ar 48000 int2.wav',shell=True,check=True)

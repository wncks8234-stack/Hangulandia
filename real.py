# 진짜 악기 녹음(VSCO-2-CE · VCSL, 둘 다 CC0)으로 연주하는 도구
import numpy as np,soundfile as sf,glob,re,os,pickle,math
from scipy import signal as sg
from scipy.ndimage import map_coordinates
SR=44100;B='/home/claude/samples/'
VC=B+'vcsl/';VS=B+'vsco/'
SRC=dict(
 upright=(VC+'Chordophones/Zithers/Upright Piano, Knight/Sustains/*.wav',r'vl(\d)'),
 grand=(VC+'Chordophones/Zithers/Grand Piano, Steinway B/Sus/*.wav',r'vl(\d)'),
 harp=(VC+'Chordophones/Composite Chordophones/Folk Harp/*Normal*.wav',r'_v(\d)'),
 vibes=(VC+'Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/*Main.wav',r'_v(\d)'),
 recorder=(VC+'Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/SusVib/*.wav',None),
 cello=(VS+'Strings/Cello Section/susvib/*.wav',r'_v(\d)'),viola=(VS+'Strings/Viola Section/susvib/*.wav',r'_v(\d)'),
 violins=(VS+'Strings/Violin Section/susVib/*.wav',r'_v(\d)'),violin=(VS+'Strings/Solo Violin/Arco Vib/*.wav',None),
 vpizz=(VS+'Strings/Violin Section/Pizz/*.wav',r'_v(\d)'),cpizz=(VS+'Strings/Cello Section/pizzT/*.wav',r'_v(\d)'),
 bass=(VS+'Strings/Solo Contrabass/Pizz/*.wav',r'_v(\d)'),basso=(VS+'Strings/Solo Contrabass/SusVib/*.wav',r'_v(\d)'),
 clarinet=(VS+'Woodwinds/Clarinet/susLong/*.wav',r'_v(\d)'),flute=(VS+'Woodwinds/Flute/susvib/*.wav',None),oboe=(VS+'Woodwinds/Oboe/Vib/*.wav',r'_v(\d)'),
 bassoon=(VS+'Woodwinds/Bassoon/vib/*.wav',r'_v(\d)'),horn=(VS+'Brass/F Horn/sus/*.wav',r'_v(\d)'),vspic=(VS+'Strings/Violin Section/Spic/*.wav',r'_v(\d)'),cspic=(VS+'Strings/Cello Section/spic/*.wav',r'_v(\d)'),laspic=(VS+'Strings/Viola Section/spic/*.wav',r'_v(\d)'),glock=(VS+'Percussion/Glock/*.wav',None))
NM={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def f0(x,sr,g):  # 이름의 음이름(옥타브는 모름) 근처에서 실제 높이 찾기
    n=min(len(x),int(1.2*sr));a=int(.12*sr);y=x[a:n]
    if len(y)<4000:y=x
    y=y-y.mean();F=np.abs(np.fft.rfft(y*np.hanning(len(y)),2**18));fr=np.fft.rfftfreq(2**18,1/sr);best=None
    for o in range(0,9):
        m=12*(o+1)+g;c=440*2**((m-69)/12)
        if c<25 or c>5000:continue
        s=0;ps=[]
        for h in range(1,9):
            if c*h>sr/2.2:break
            i0,i1=np.searchsorted(fr,[c*h*.972,c*h*1.029]);k=i0+F[i0:i1].argmax();s+=math.log(F[k]+1e-9)*(1 if h<4 else .6)
            j0,j1=np.searchsorted(fr,[c*(h-.5)*.97,c*(h-.5)*1.03]);s-=math.log(F[j0:j1].max()+1e-9)*(1 if h<4 else .6)
            if h<=3:ps.append((F[k],fr[k]/h))
        s/=min(8,h)
        if best is None or s>best[0]:best=(s,m,max(ps)[1])
    return best
_I={}
def inst(k):
    if k in _I:return _I[k]
    p=f'/home/claude/samples/{k}.pkl'
    if os.path.exists(p):_I[k]=pickle.load(open(p,'rb'));return _I[k]
    g,vp=SRC[k];L=[]
    for f in sorted(glob.glob(g.replace('[','[[]'))):
        b=os.path.basename(f);m=re.search(r'_([A-G]#?)(-?\d)(?=[_.])',b)
        if not m:continue
        if '_rr2' in b and k not in('vibes',):continue
        x,sr=sf.read(f,always_2d=True);x=x.astype(np.float32)
        if x.shape[1]==1:x=np.repeat(x,2,1)
        x=x[:,:2]
        if sr!=SR:x=sg.resample_poly(x,SR,sr).astype(np.float32) if sr%SR else x[::sr//SR]
        e=np.abs(x).max(1);pk=e.max();a=max(0,int(np.argmax(e>pk*(.03 if k in('upright','grand','harp','vibes','glock','bass','vpizz','cpizz') else .06)))-int(.004*SR));x=x[a:a+int(9*SR)]
        v=int(re.search(vp,b).group(1)) if vp and re.search(vp,b) else (2 if b.endswith('_f.wav') else 1)
        rm=np.sqrt((x[int(.05*SR):int(.8*SR)]**2).mean());L.append([m.group(1),int(m.group(2)),v,x,rm])
    # 같은 음을 가진 모든 층에서 옥타브 다수결
    off=[]
    for q in L:
        s,mm,hz=f0(q[3].mean(1).astype(float),SR,NM[q[0]]);off.append((mm//12-1)-q[1]);q.append(hz)
    o=int(np.median(off));Z=[]
    for (nm,oc,v,x,rm,hz) in L:
        m=12*(oc+o+1)+NM[nm];c=440*2**((m-69)/12);t=12*math.log2(hz/c) if .93<hz/c<1.07 else 0
        if m>100:t=0
        Z.append((m,v,x,rm,max(-.6,min(.6,t))))
    vs=sorted({z[1] for z in Z});md={v:np.median([z[3] for z in Z if z[1]==v]) for v in vs};Z=[(m,v,x*((md[v]/max(rm,1e-6))**.55)/md[v]*.08,t) for m,v,x,rm,t in Z]
    print(k,len(Z),'음역',min(z[0] for z in Z),max(z[0] for z in Z),'층',vs,'옥타브+%d'%o,'조율 %.2f'%np.median([z[3] for z in Z]))
    _I[k]=(Z,vs);pickle.dump(_I[k],open(p,'wb'));return _I[k]
RG=np.random.default_rng(3)
def note(k,m,dur,vel,rel=.25,att=.0):  # vel 0~1
    Z,vs=inst(k);lay=vs[min(len(vs)-1,int(vel*len(vs)))];C=[z for z in Z if z[1]==lay];z=min(C,key=lambda z:abs(z[0]-m)+(.3 if z[0]>m else 0));_,_,x,t=z
    r=2**((m-z[0]-t+RG.normal(0,.02))/12);n=min(int((dur+rel)*SR),int(len(x)/r)-2);p=np.arange(n)*r;i=p.astype(int);fr=(p-i)[:,None].astype(np.float32)
    N=len(x);a,b,c,d=x[np.maximum(i-1,0)],x[i],x[np.minimum(i+1,N-1)],x[np.minimum(i+2,N-1)]
    y=b+.5*fr*(c-a+fr*(2*a-5*b+4*c-d+fr*(3*(b-c)+d-a)))
    e=np.ones(n,np.float32);R=int(rel*SR);q=max(0,min(n-1,int(dur*SR)));w=n-q;e[q:]=np.cos(np.linspace(0,np.pi/2,w))**2
    if att>0:A=min(n,int(att*SR));e[:A]*=np.sin(np.linspace(0,np.pi/2,A))**1.3
    return y*e[:,None]*(.25+.75*vel)
class Mix:
    def __init__(s,T=49.5): s.T=T;s.b={}
    def add(s,bus,x,t,pan=0,g=1):
        y=s.b.setdefault(bus,np.zeros((int((s.T+4)*SR),2),np.float32));i=max(0,int(t*SR));n=min(len(x),len(y)-i)
        if n>0:a=(pan+1)*np.pi/4;y[i:i+n]+=x[:n]*np.float32([np.cos(a),np.sin(a)])*1.414*g
if __name__=='__main__':
    for k in SRC:inst(k)

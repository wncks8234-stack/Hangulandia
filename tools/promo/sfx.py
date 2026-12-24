from music import *
r=np.random.default_rng(11)
def bp(x,lo,hi): b,a=sg.butter(2,[lo/(SR/2),min(hi,SR*.45)/(SR/2)],'band');return sg.lfilter(b,a,x)
def T(d): return np.arange(int(d*SR))/SR
def bellhit(v=.5):  # 문 종
    t=T(1.6);return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*d) for f,a,d in[(2093,1,3),(2637*1.01,.5,4),(4186*1.02,.35,7),(6271,.15,11)])*v/2*np.minimum(1,t/.002)
def whoosh(d=.7,v=.3,lo=300,hi=3500,pk=.5):
    t=T(d)/d;x=bp(r.normal(0,1,len(t)),lo,hi);return x*np.where(t<pk,(t/pk)**2,((1-t)/(1-pk))**1.6)*v
def pat(v=.25):  t=T(.12);return (np.sin(2*np.pi*(170*t-300*t*t))*np.exp(-t*38)+.35*bp(r.normal(0,1,len(t)),500,2500)*np.exp(-t*60))*v
def knock(v=.5,f=620): t=T(.22);return (np.sin(2*np.pi*f*t)*np.exp(-t*34)+.5*np.sin(2*np.pi*f*2.6*t)*np.exp(-t*60)+.25*bp(r.normal(0,1,len(t)),1500,6000)*np.exp(-t*120))*v
def thud(v=.6): t=T(.35);return (np.sin(2*np.pi*np.cumsum(95*np.exp(-t*9)+48)/SR)*np.exp(-t*12)+.4*bp(r.normal(0,1,len(t)),200,1800)*np.exp(-t*45))*v
def pop(v=.5): t=T(.18);return np.sin(2*np.pi*np.cumsum(380+1500*t/.18)/SR)*np.exp(-t*20)*v
def shimmer(v=.12,n=14,d=1.2):
    o=np.zeros(int((d+1)*SR))
    for i in range(n): x=mbox(r.choice([86,90,93,98,102]),v*r.uniform(.4,1));k=int(i/n*d*SR);o[k:k+len(x)]+=x[:len(o)-k]
    return o
def clap(d=2.5,v=.1):  # 여럿이 박수
    o=np.zeros(int((d+.3)*SR))
    for _ in range(int(d*70)):
        k=int(r.uniform(0,d)*SR);t=T(.05);x=bp(r.normal(0,1,len(t)),900,r.uniform(2500,5500))*np.exp(-t*90)*r.uniform(.3,1);o[k:k+len(x)]+=x
    e=np.linspace(0,1,len(o));return o*np.minimum(1,e*8)*np.minimum(1,(1-e)*3)*v*3
def rustle(v=.15,d=.35): t=T(d);return bp(r.normal(0,1,len(t)),2500,9000)*(np.sin(np.pi*t/d)**1.5)*(1+.7*np.sin(2*np.pi*23*t))*v
def flap(v=.16): t=T(.03);return bp(r.normal(0,1,len(t)),1400,6500)*np.exp(-t*170)*v
def water(d=.9,v=.1):
    o=bp(r.normal(0,1,int(d*SR)),1800,7000)*.35
    for _ in range(int(d*26)): k=int(r.uniform(0,d-.08)*SR);t=T(.06);f=r.uniform(900,2400);o[k:k+len(t)]+=np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*60)*.6
    e=np.linspace(0,1,len(o));return o*np.sin(np.pi*e)**.6*v
def ding2(v=.3): # 딩동 안내음
    o=np.zeros(int(2.6*SR))
    for k,m in((0,76),(.5,72)): x=bell(m,1.0,v,decay=2.4)+.4*bell(m+12,1,v*.5,decay=4);i=int(k*SR);o[i:i+len(x)]+=x[:len(o)-i]
    return o
def engine(d,v=.3):
    t=T(d);e=(t/d)**1.8;x=bp(r.normal(0,1,len(t)),90,900)*e+.5*bp(r.normal(0,1,len(t)),800,4500)*e**2;return x*np.minimum(1,(d-t)/.5)*v
def wind(d,v=.05): t=T(d);x=bp(r.normal(0,1,len(t)),250,1100);return x*(.6+.4*np.sin(2*np.pi*.35*t))*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.6)*v
def mix(name,mus,ev,mg=.8,T=37):
    N=int(T*SR);y=np.zeros((N,2));raw=np.fromfile(mus+'.raw','<f4').reshape(-1,2);k=min(N,len(raw));y[:k]=raw[:k]*mg
    for t,x,p in ev:
        i=int(t*SR);n=min(len(x),N-i);
        if n>0: y[i:i+n,0]+=x[:n]*np.cos((p+1)*np.pi/4)*1.2;y[i:i+n,1]+=x[:n]*np.sin((p+1)*np.pi/4)*1.2
    y[-int(.7*SR):]*=np.linspace(1,0,int(.7*SR))[:,None]**1.2
    (y/max(1,np.abs(y).max()*1.02)).astype('<f4').tofile('t.raw')
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','t.raw','-af','loudnorm=I=-15:TP=-3:LRA=11','-ar','48000',name],check=True)
def goA():
    e=[(1.1,bellhit(.42),.1),(1.45,bellhit(.3),.1),(1.85,bellhit(.2),.1),(2.55,whoosh(.9,.2),0),(2.8,knock(.16,240),-.2)]
    e+=[(4+k*.3333,pat(.34),(-.25,.25)[k%2]) for k in range(6)]
    e+=[(5.75,whoosh(.4,.16),0),(6.05,shimmer(.05,6,.4),.2),(8.05,thud(.3),0),(8.25,knock(.12,900),0)]
    e+=[(9.333,knock(.55),0),(10.0,knock(.6,660),0),(10.667,knock(.66,700),0),(11.2,shimmer(.05,8,.7),0),(12.0,pop(.5),0),(12.02,whoosh(.6,.22,pk=.15),0),(12.1,shimmer(.09,16,1.4),0),(14.6,rustle(.16),.1)]
    e+=[(16,wind(5.2,.16),0),(18.3,shimmer(.035,5,1.0),0),(19.9,rustle(.14),-.1),(21.35,pat(.3),0),(22.35,water(1.0,.17),.1),(23.3,pop(.34),0),(23.4,shimmer(.06,9,.8),0),(24.5,whoosh(2.4,.16,400,5000,.7),0)]
    e+=[(27.0,whoosh(.35,.14),0),(28.0,whoosh(.35,.14),0),(29.35,clap(2.6,.10),0),(32.4,bellhit(.3),.1),(34.3,shimmer(.07,12,1.2),0)]
    mix('mixA.wav','musA',e)
def goB():
    e=[(.25,ding2(.26),0)]
    t=1.7
    while t<3.75: e.append((t,flap(r.uniform(.08,.17)),r.uniform(-.5,.5)));t+=r.uniform(.018,.05) if t<3 else r.uniform(.04,.1)
    e+=[(3.75,knock(.22,1100),0),(5.05,pop(.16),0),(6.3,rustle(.17),.1),(8.5,thud(.75),.2),(8.52,knock(.25,300),.2),(10.05,knock(.18,350),0)]
    e+=[(12+k*.25,pat(.22),-.4+k*.1) for k in range(8)]+[(12,bp(r.normal(0,1,2*SR),300,1500)*.035,0)]
    e+=[(13.2,engine(3.2,.42),0),(16.0,whoosh(1.5,.34,200,4000,.25),.3)]
    e+=[(tt,bell(m,.6,.16,decay=3),0) for tt,m in((19.2,81),(20.7,85),(22.2,88))]
    e+=[(24,whoosh(2.0,.2,300,3000,.5),0),(28.0,thud(.18),0),(28.1,clap(2.0,.09),0),(30.05,pop(.16),0),(32.6,whoosh(1.8,.18,300,3000,.4),.3),(34.0,ding2(.2),0)]
    mix('mixB.wav','musB',e)
if __name__=='__main__': goA();goB()

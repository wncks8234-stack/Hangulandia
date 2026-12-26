import pickle,numpy as np,soundfile as sf
P=pickle.load(open('/home/claude/samples/cpizz.pkl','rb'));Z=[]
def walk(o):
    if isinstance(o,(tuple,list)):
        if any(isinstance(x,np.ndarray) and x.ndim==2 for x in o):Z.append((o[0],0,next(x for x in o if isinstance(x,np.ndarray) and x.ndim==2)))
        else:[walk(x) for x in o]
walk(P);Z=[z for z in Z if np.isscalar(z[0])];low=min(Z,key=lambda x:x[0]);print(len(Z),low[0],low[2].shape)
d=low[2].astype(np.float64);e=np.abs(d).max(1);o=max(0,int(np.argmax(e>.12*e.max()))-60);d=d[o:o+9600];d=d*np.exp(-np.arange(len(d))/2400)[:,None];d/=np.abs(d).max()
m,sr=sf.read('m2_6.wav');print(sr,np.abs(m).max(),m.shape)
for t,g in((7.6,.42),(8.8,.42),(10.0,.46)):
    i=int((t-.01)*sr);m[i:i+len(d)]+=d*g
r=np.random.default_rng(2);n=int(.55*sr);w=r.normal(size=(n,2));F=np.fft.rfft(w,axis=0);fr=np.fft.rfftfreq(n,1/sr);w=np.fft.irfft(F*(1/(1+(fr/420)**3))[:,None],n,axis=0);w/=np.abs(w).max();k=np.arange(n)/sr;w*=(np.minimum(k/.012,1)*np.exp(-k/.13))[:,None]
i=int(43.48*sr);m[i:i+n]+=w*.34
p=np.abs(m).max();sf.write('m2_6s.wav',m*min(1,.95/p),sr);print('peak',p)

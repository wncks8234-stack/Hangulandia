import glob,cv2,numpy as np,sys
D=glob.glob('/tmp/claude-tool-results/3c17d54c*/')[0]
def F(a):
    r=sorted(glob.glob(D+'*blob-*.png'));return [f for f in r if int(f.split('blob-')[1].split('-')[0])>=a]
def join(fs,ks):
    assert len(fs)==2*len(ks),(len(fs),len(ks))
    for i,k in enumerate(ks):
        p=[cv2.resize(cv2.imread(f),(1024,768),interpolation=cv2.INTER_AREA) for f in fs[2*i:2*i+2]];assert cv2.imread(fs[2*i]).shape[1]==1269
        a,b=p[0][-1].astype(int),p[1][0].astype(int);print(k,'이음매',round(np.abs(a-b).mean(),1));cv2.imwrite(f'art/{k}.png',np.vstack(p))

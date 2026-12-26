
import json
from fontTools import subset
t=open('src.html').read();d=json.load(open('../out/dio.json'));p=json.load(open('../out/ph.json'))
d={k:[q for q in v] for k,v in d.items()}
p={k:{a:[b[:4] for b in sorted(v,key=lambda b:-(b[2]-b[0]))] for a,v in x.items()} for k,x in p.items()}
t=t.replace('__DIO__',json.dumps(d)).replace('__PH__',json.dumps(p));open('index.html','w').write(t)
o=subset.Options();o.flavor='woff2';f=subset.load_font('/tmp/yh.ttf',o);s=subset.Subsetter(o);s.populate(text=''.join(set(t)));s.subset(f);subset.save_font(f,'yh.woff2',o)

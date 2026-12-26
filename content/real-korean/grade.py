from PIL import Image,ImageEnhance
import sys,os
def g(n,o,size=None,q=86):
    a=Image.open('out/'+n+'.png');al=a.getchannel('A') if a.mode=='RGBA' and n=='dio' else None;c=a.convert('RGB')
    r,gg,b=c.split();r=r.point(lambda v:min(255,int(v*1.02+2)));b=b.point(lambda v:int(v*.975));c=Image.merge('RGB',(r,gg,b))
    c=ImageEnhance.Color(c).enhance(1.3);c=ImageEnhance.Contrast(c).enhance(1.08);c=ImageEnhance.Brightness(c).enhance(1.05)
    if al:c.putalpha(al)
    if size:c.thumbnail(size,Image.LANCZOS)
    c.save('/home/claude/world/site/img/'+o+'.webp',quality=q,method=6);print(o,c.size,os.path.getsize('/home/claude/world/site/img/'+o+'.webp'))
os.makedirs('site/img',exist_ok=True)
for n,o in [('dio','town'),('ph_street','street'),('ph_cafe','cafe'),('ph_snack','snack'),('ph_sub','sub'),('ph_book','book')]:
    if os.path.exists('out/'+n+'.png'):g(n,o)

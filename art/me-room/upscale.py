import ncnn,numpy as np,sys,time
from PIL import Image
net=ncnn.Net();net.opt.num_threads=2;net.load_param('m/models/realesrgan-x4plus-anime.param');net.load_model('m/models/realesrgan-x4plus-anime.bin')
def run(a):
    ex=net.create_extractor();x=(a.astype(np.float32)/255).transpose(2,0,1).copy();ex.input('data',ncnn.Mat(x));r,o=ex.extract('output');return np.array(o).transpose(1,2,0)
def up(im,T=192,P=12):
    a=np.asarray(im);h,w=a.shape[:2];b=np.pad(a,((P,P),(P,P),(0,0)),'reflect');out=np.zeros((h*4,w*4,3),np.float32)
    for y in range(0,h,T):
        for x in range(0,w,T):
            hh=min(T,h-y);ww=min(T,w-x);r=run(b[y:y+hh+2*P,x:x+ww+2*P]);out[y*4:(y+hh)*4,x*4:(x+ww)*4]=r[P*4:(P+hh)*4,P*4:(P+ww)*4]
    return Image.fromarray((out.clip(0,1)*255+.5).astype(np.uint8))
if __name__=='__main__':
    for l in sys.argv[1:]:
        t=time.time();S=Image.new('RGB',(1536,512));S.paste(Image.open(f'/home/claude/art-in/room-{l}_a.png').convert('RGB').crop((0,0,1024,512)),(0,0));S.paste(Image.open(f'/home/claude/art-in/room-{l}_b.png').convert('RGB').crop((0,0,512,512)),(1024,0));S.save(f'src-{l}.png');up(S).save(f'x4-{l}.png');print(l,round(time.time()-t),'s',flush=True)

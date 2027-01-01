# 상세 페이지를 위에서 아래로 천천히 내려가는 영상(60초). python3 site/build_site.py /tmp/site 뒤에 python3 tools/promo/landing_scroll.py 30 나올파일.mp4 (약 12분)
import sys,time,subprocess,bisect,threading,functools,http.server,os
from playwright.sync_api import sync_playwright
FPS=int(sys.argv[1]);OUT=sys.argv[2];D=60
K=[(0,0),(2.6,0),(5.2,940),(6.6,962),(8.8,1700),(10.8,2060),(12.2,2085),(14.6,3220),(15.8,3245),(17.8,3797),(26.2,3830),(28.4,4790),(30,4855),(32,5700),(35,5725),(37.2,6568),(41,6600),(43,7420),(44,7470),(46,8080),(47,8120),(48.8,8940),(50.8,8960),(52.4,9610),(54.6,9630),(56.2,10420),(57,10460),(59.2,12070),(60,12070)]
X=[k[0] for k in K];Y=[k[1] for k in K];n=len(K)
h=[X[i+1]-X[i] for i in range(n-1)];d=[(Y[i+1]-Y[i])/h[i] for i in range(n-1)];m=[0]*n
for i in range(1,n-1):
    if d[i-1]*d[i]>0:
        a=2*h[i]+h[i-1];b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i])
def pos(t):
    i=min(max(bisect.bisect_right(X,t)-1,0),n-2);s=(t-X[i])/h[i]
    return (1+2*s)*(1-s)**2*Y[i]+s*(1-s)**2*h[i]*m[i]+s*s*(3-2*s)*Y[i+1]+s*s*(s-1)*h[i]*m[i+1]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def copyfile(s,a,b):
        try:super().copyfile(a,b)
        except Exception:pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=''+os.environ.get('SITE','/tmp/site')+''));threading.Thread(target=srv.serve_forever,daemon=True).start()
INIT='''(()=>{const P=performance,pn=P.now.bind(P),dn=Date.now,st=setTimeout.bind(window),ct=clearTimeout.bind(window),ra=requestAnimationFrame.bind(window);let r=1,b=0,o=0;const v=()=>b+(pn()-o)*r;const d0=dn()-pn();
window.__rate=x=>{b=v();o=pn();r=x;document.querySelectorAll('video').forEach(e=>{e.playbackRate=Math.max(.0625,x)})};
P.now=v;Date.now=()=>Math.round(d0+v());window.requestAnimationFrame=f=>ra(()=>f(v()));
window.setTimeout=(f,t=0,...a)=>st(f,t/r,...a);const I={};let id=1e7;const adj=t=>t===4200?2900:t;
window.setInterval=(f,t=0,...a)=>{const k=++id;const go=()=>{I[k]=st(()=>{go();typeof f==='function'&&f(...a)},adj(t)/r)};go();return k};
const ci=clearInterval.bind(window);window.clearInterval=k=>{if(k in I){ct(I[k]);delete I[k]}else ci(k)};const ct0=window.clearTimeout;window.clearTimeout=k=>{if(k in I){ct(I[k]);delete I[k]}else ct(k)};
const pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(this.closest('#h-teacher')&&!this.__c){this.__c=1;const e=this;const q=()=>{if(e.currentTime>3.2){e.pause();e.__s=1}ra(q)};q()}if(this.__s)return Promise.resolve();this.playbackRate=Math.max(.0625,r);return pl.call(this)}})()'''
SLOW=max(1,.40*FPS);N=int((float(sys.argv[3]) if len(sys.argv)>3 else D)*FPS)
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-vf','scale=1920:1080:flags=lanczos,format=yuv420p','-c:v','libx264','-crf','17','-preset','medium','-color_range','tv','-movflags','+faststart',OUT],stdin=subprocess.PIPE)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None,args=['--no-sandbox','--hide-scrollbars'])
    c=b.new_context(viewport={'width':1248,'height':702},device_scale_factor=1920/1248,locale='es-MX');g=c.new_page();g.add_init_script(INIT)
    err=[];g.on('pageerror',lambda e:err.append(str(e)[:100]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/');g.wait_for_timeout(5500)
    g.evaluate("document.querySelector('#h-teacher video').removeAttribute('controls')");g.add_style_tag(content='html{scroll-behavior:auto!important}')
    s=c.new_cdp_session(g);s.send('Animation.enable');s.send('Animation.setPlaybackRate',{'playbackRate':1/SLOW});g.evaluate('x=>__rate(x)',1/SLOW)
    t0=time.time();late=0
    for i in range(N):
        t=i/FPS;g.evaluate("y=>{scrollTo(0,y);const n=document.querySelector('.navwrap');n.style.opacity=Math.max(0,1-y/160);}",pos(t));w=t0+t*SLOW-time.time()
        if w>0:time.sleep(w)
        else:late=max(late,-w)
        ff.stdin.write(g.screenshot(type='jpeg',quality=96))
        if i%(FPS*5)==0:print(i,N,round(time.time()-t0),'늦음',round(late,2),flush=True)
    b.close()
ff.stdin.close();ff.wait();print('끝',err[:3],late)

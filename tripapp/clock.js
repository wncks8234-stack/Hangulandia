// 가짜 시계: 한 장면(1/30초)씩 앱을 움직임. __step(ms)
(()=>{if(window.__step)return;const RD=Date,rST=window.setTimeout.bind(window);let now=0;let T0=new RD(2026,11,28,11,0,0).getTime();window.__jump=ms=>{T0+=ms};let id=1;const Q=new Map();let raf=[];
window.__snd=[];window.__now=()=>now;window.__log=k=>window.__snd.push([Math.round(now),k]);
class D extends RD{constructor(...a){if(a.length)super(...a);else super(T0+now)}static now(){return T0+now}}window.Date=D;performance.now=()=>now;
const add=(f,ms,rep,a)=>{const i=id++;Q.set(i,{t:now+Math.max(rep?4:0,+ms||0),f,rep:rep?Math.max(4,+ms||4):0,a,n:i});return i};
window.setTimeout=(f,ms,...a)=>add(f,ms,0,a);window.setInterval=(f,ms,...a)=>add(f,ms,1,a);window.clearTimeout=window.clearInterval=i=>{Q.delete(i)};
window.requestAnimationFrame=f=>{const i=id++;raf.push([i,f]);return i};window.cancelAnimationFrame=i=>{raf=raf.filter(r=>r[0]!==i)};
let sd=7;Math.random=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
const tick=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>r();c.port2.postMessage(0)});
const anim=dt=>{for(const a of document.getAnimations({subtree:true})){try{if(a.playState==='finished'||a.playState==='idle')continue;if(!a.__h){a.__h=1;a.pause();if(a.currentTime==null)a.currentTime=0;continue}
 const e=a.effect.getComputedTiming().endTime,t=(a.currentTime||0)+dt*(a.__r||1);if(isFinite(e)&&t>=e)a.finish();else a.currentTime=t}catch(x){}}
 document.querySelectorAll('svg').forEach(s=>{if(s.ownerSVGElement)return;if(s.querySelector('animate,animateTransform,animateMotion')){if(!s.__p){s.__p=1;s.pauseAnimations();s.__t=0}s.__t+=dt/1000;s.setCurrentTime(s.__t)}})};
const imgs=async()=>{for(let i=0;i<60;i++){const w=[...document.images].filter(m=>!m.complete&&m.loading!=='lazy');if(!w.length)return;await new Promise(r=>rST(r,10))}};
window.__step=async dt=>{const end=now+dt;for(let g=0;g<4000;g++){let b=null;for(const q of Q.values())if(q.t<=end&&(!b||q.t<b.t||q.t===b.t&&q.n<b.n))b=q;if(!b)break;now=Math.max(now,b.t);if(b.rep)b.t+=b.rep;else Q.delete(b.n);try{typeof b.f==='function'?b.f(...b.a):0}catch(e){console.error('T '+e)}await tick()}
 now=end;const R=raf;raf=[];for(const r of R){try{r[1](now)}catch(e){console.error('R '+e)}}await tick();anim(dt);await imgs();return Math.round(now)};
window.speechSynthesis&&(window.speechSynthesis.speak=()=>{});
})();

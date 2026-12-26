// 앱을 진짜처럼 켜고 터치로 다니는 도우미
const T=require('/tmp/tg.js');const {chromium}=require('playwright');
exports.T=T;exports.start=async(o={})=>{const b=await chromium.launch({args:['--autoplay-policy=user-gesture-required']});
const c=await b.newContext({viewport:{width:o.w||390,height:o.h||780},isMobile:true,hasTouch:true,deviceScaleFactor:o.s||1});
await c.addInitScript(o=>{if(!sessionStorage.getItem('qa')){sessionStorage.setItem('qa','1');localStorage.clear();for(const k in o)localStorage.setItem(k,o[k])}},Object.assign({},T.BASE,{'yoolmi-lang':'ko','yoolmi-ai-pick':'1','yoolmi-paid':'1','yoolmi-hw-LH-w1':'1','yoolmi-book-cons':'1'},o.ls||{}));
const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(o.log&&o.log.test(m.text()))console.log(m.text())});
await p.goto('http://localhost:'+(process.env.PORT||8791)+'/Hangulandia/index.html');for(let i=0;i<60;i++){await p.waitForTimeout(500);if(i>5&&await p.evaluate(()=>{const s=document.getElementById('hl-sp');return !s||s.classList.contains('rdy')}))break}
await p.touchscreen.tap((o.w||390)/2,(o.h||780)*.8);await p.waitForTimeout(o.wait||4500);
p.F=()=>p.frames().find(f=>{const e=f.name();return 0})||null;
p.cur=async()=>{const h=await p.$('#hl-f');return h.contentFrame()};
p.tapSel=async(sel,i=0)=>{const f=await p.cur();const r=await f.evaluate(([s,i])=>{const e=[...document.querySelectorAll(s)].filter(x=>x.getBoundingClientRect().width)[i];if(!e)return null;const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},[sel,i]);if(!r){console.log('없음',sel);return false}await p.touchscreen.tap(...r);return true};
return{b,p}};

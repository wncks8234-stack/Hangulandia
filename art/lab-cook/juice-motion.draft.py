p='/home/claude/hangulandia/src/shared/lab.js';t=open(p).read()
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:100]);t=t.replace(a,b)
# 그림
r("    dough:[150,84,","""    board:[190,58,`<path d="M4 40v8q0 7 7 7h168q7 0 7-7v-8z" fill="#D79C5F" ${SK}/><path d="M24 5H166Q172 5 174 10L186 38Q188 44 181 44H9Q2 44 4 38L16 10Q18 5 24 5z" fill="#F3CB94" ${SK}/><path d="M30 15h54M108 34h48" stroke="#E2AE72" stroke-width="4" stroke-linecap="round"/>`],
    carrot:[116,56,`<path d="M88 22Q92 4 104 8 104 14 100 20 112 16 113 26 110 32 101 30 110 38 103 45 92 44 88 34z" fill="#8DC05A" ${SK}/><path d="M92 28C92 46 76 48 58 45 36 41 14 36 5 30 3 28 3 26 5 25 16 18 40 12 62 10 80 9 92 14 92 28z" fill="#F59A3E" ${SK}/><path d="M34 19q3 5 2 9M56 40q-3-5-2-9M70 13q3 5 2 9" fill="none" stroke="#DB7A25" stroke-width="3.5" stroke-linecap="round"/><path d="M42 20q18-5 34-4" fill="none" stroke="#FFC98A" stroke-width="4" stroke-linecap="round"/>`],
    applew:[70,74,`<path d="M35 22C28 12 6 14 6 38 6 58 20 71 30 69 34 67 36 67 40 69 50 71 64 58 64 38 64 14 42 12 35 22z" fill="#E4574F" ${SK}/><path d="M35 22q0-9 4-15" fill="none" ${SK}/><path d="M40 13q8-11 19-7-4 11-19 7z" fill="#8DC05A" ${SK}/><path d="M15 38q0-11 8-14" fill="none" stroke="#FFB3A6" stroke-width="5" stroke-linecap="round"/>`],
    lemonw:[80,58,`<path d="M5 30Q11 26 14 22C24 4 56 4 66 22 69 26 71 27 75 29 71 32 69 33 66 37 56 55 24 55 14 37 11 33 9 33 5 30z" fill="#FFD94F" ${SK}/><path d="M23 24q6-9 16-9" fill="none" stroke="#FFF3B8" stroke-width="5" stroke-linecap="round"/>`],
    berryh:[64,64,`<path d="M32 59C15 50 8 36 12 26 17 17 27 20 32 22 37 20 47 17 52 26 56 36 49 50 32 59z" fill="#F0606C" ${SK}/><path d="M32 51C22 44 17 35 19 29 23 24 29 28 32 29 35 28 41 24 45 29 47 35 42 44 32 51z" fill="#FFD3D0"/><path d="M32 33v10" stroke="#F0606C" stroke-width="4" stroke-linecap="round"/>`],
    blueh:[64,64,`<circle cx="32" cy="33" r="22" fill="#5D68B8" ${SK}/><circle cx="32" cy="33" r="14.500" fill="#C9B7EC"/><path d="M32 25v3M25 35l3-1M39 35l-3-1M29 41l1-3M35 41l-1-3" stroke="#6D5AA8" stroke-width="3" stroke-linecap="round"/>`],
    knife:[136,44,`<path d="M88 9H7Q3 9 4 14C10 33 34 38 60 38H88z" fill="#E6EFF3" ${SK}/><path d="M14 17h56" stroke="#fff" stroke-width="5" stroke-linecap="round"/><rect x="86" y="6" width="46" height="17" rx="8" fill="#F28A7C" ${SK}/>`],
    jbase:[120,62,`<path d="M24 4H96L108 48Q110 58 100 58H20Q10 58 12 48z" fill="#A9DDD2" ${SK}/><circle cx="60" cy="33" r="11" fill="#FFF8E9" ${SK}/><path d="M60 27v6" stroke="#F28A7C" stroke-width="4" stroke-linecap="round"/><path d="M27 14l-5 22" stroke="#DDF4EE" stroke-width="5" stroke-linecap="round"/>`],
    jar:[120,118,`<defs><clipPath id="hljc"><path d="M20 22H88L82 108Q81 113 76 113H32Q27 113 26 108z"/></clipPath></defs><path d="M88 34H102Q112 34 111 46L108 72Q107 84 96 84H86" fill="none" stroke="#67402A" stroke-width="12" stroke-linecap="round"/><path d="M88 34H102Q112 34 111 46L108 72Q107 84 96 84H86" fill="none" stroke="#DDF0F2" stroke-width="6" stroke-linecap="round"/><path d="M8 17L20 24 26 108Q27 114 32 114H76Q81 114 82 108L90 17z" fill="#fff" fill-opacity=".72"/><g clip-path="url(#hljc)"><path class="jj" d="M0 38Q14 31 28 38T56 38 84 38 112 38V230H0z" fill="var(--jc,#F59B3C)"/></g><path d="M8 17L20 24 26 108Q27 114 32 114H76Q81 114 82 108L90 17z" fill="none" ${SK}/><path d="M30 34l4 54" stroke="#fff" stroke-opacity=".85" stroke-width="5" stroke-linecap="round"/>`],
    lid:[96,24,`<rect x="36" y="2" width="24" height="12" rx="6" fill="#F28A7C" ${SK}/><rect x="4" y="9" width="88" height="13" rx="6.500" fill="#F7A08F" ${SK}/>`],
    dough:[150,84,""")
# 메뉴별: w = 통째 과일, s = 썬 조각
r("ju1:{p:['ice','coin']}, ju2:{p:['ice','apple']}, ju3:{p:['berry','cream']}, ju4:{p:['ice','lemon'],fz:1}, ju5:{p:['blue','ice']},",
"""ju1:{w:[['carrot',122,95]],s:['coin','coin','coin','coin','coin']}, ju2:{w:[['carrot',88,58],['applew',54,132]],s:['coin','apple','coin','apple','coin']}, ju3:{w:[['berry',46,48],['berry',46,94],['carrot',70,146]],s:['berryh','coin','berryh','berryh','coin']}, ju4:{w:[['carrot',86,58],['lemonw',62,136]],s:['lemon','coin','lemon','coin','lemon'],fz:1}, ju5:{w:[['blue',34,38],['blue',34,72],['carrot',82,136]],s:['blueh','coin','blueh','coin','blueh']},""")
r("""@@""","") if "@@" in t else None
# CSS
r("#hlb #mk .pr{width:10px","""#hlb #mk.ju:not([data-n="3"]) .rl,#hlb #mk.ju:not([data-n="3"]) .gh{opacity:0}
/* 주스 부엌: 0 도마 위 과일 · 1 썬 과일 · 2 착즙기 · 3 얼음 컵 */
#hlb #mk .kb{display:none;left:50%;bottom:0;width:190px;height:190px;margin-left:-95px}#hlb #mk.ju .kb{display:block}#hlb .kb *{position:absolute}#hlb .kb .sv *{position:static}
#hlb .kb .bd,#hlb .kb .jc{left:0;bottom:0;width:190px;height:190px;opacity:0}#hlb #mk[data-n="0"] .bd,#hlb #mk[data-n="1"] .bd,#hlb #mk[data-n="2"] .jc{opacity:1}
#hlb .kb .wh,#hlb .kb .cu{left:0;top:0;width:100%;height:100%}#hlb #mk:not([data-n="0"]) .wh,#hlb #mk[data-n="0"] .cu{opacity:0}#hlb .ng #mk[data-n="0"] .wh{filter:brightness(0);opacity:.5}
#hlb .kb .jj{transform:translateY(80px);transition:transform .9s cubic-bezier(.3,0,.3,1)}#hlb #mk[data-n="2"] .jj{transform:none}
#hlb #mk.ju .lt{transition:opacity .4s,left .55s,bottom .55s}
#hlb #mk .pr{width:10px""")
for i in '12345':pass
import re
r("ju1:[.05,.3,.55,1],ju2:[.05,.3,.56,1],ju3:[.05,.3,.56,1],ju4:[.05,.3,.56,1],ju5:[.05,.32,.6,1],","ju1:[.04,.04,.04,1],ju2:[.04,.04,.04,1],ju3:[.04,.04,.04,1],ju4:[.04,.04,.04,1],ju5:[.04,.04,.04,1],")
r("aimY=()=>mkT()+(","aimY=()=>mk==='ju'?B-[72,72,110,110][NK]:mkT()+(")
r("lvT=LVS[NK];if(fast)lvl=lvT}","lvT=LVS[NK];if(fast)lvl=lvT;if(mk==='ju')ltPos()}\n"+"""/* 글자 방울 자리: 도마 → 착즙기 → 컵 */
function ltPos(){const L=$('mk').querySelectorAll('.lt'),P=NK<2?[[0,48]]:NK===2?[[-20,84],[8,102]]:[[-.14,.17],[.12,.33],[-.06,.47]];L.forEach((e,i)=>{const q=P[i%P.length];if(NK<3){e.style.left=MW/2+q[0]-15+'px';e.style.bottom=q[1]-15+'px'}else{e.style.left=MW*(CX+q[0])-15+'px';e.style.bottom=MH*q[1]-15+'px'}})}
/* 부엌 채우기 */
function kitchen(){const k=$('mk').querySelector('.kb');if(mk!=='ju')return;k.style.setProperty('--jc',col);const at=(n,w,x,b,rot,cls='')=>svg(n,`left:${x-w/2}px;bottom:${b}px;width:${w}px;height:${w*SV[n][1]/SV[n][0]}px;rotate:${rot||0}deg`).replace('class="sv"',`class="sv ${cls}"`);
 k.innerHTML=`<div class="bd">${at('board',186,95,0)}<div class="wh">${CK.w.map(([n,w,x])=>at(n,w,x,28,0,'f')).join('')}</div><div class="cu">${CK.s.map((n,i)=>at(n,42,29+i*33,24+(i%2)*9,[-12,8,-4,14,-8][i],'f')).join('')}</div></div><div class="jc">${at('jbase',116,95,0,0,'jb')}<div class="jr" style="left:35px;bottom:52px;width:120px;height:118px">${at('jar',120,60,0)}</div>${at('lid',90,84,148,0,'ld')}</div>`}""")
# 움직임
i=t.index(" if(mk==='ju'){const pour=()=>{");j=t.index(" else if(mk==='ck'){const db=m.querySelector('.db');")
t=t[:i]+""" if(mk==='ju'){const kb=m.querySelector('.kb'),qs=s=>kb.querySelector(s),qa=s=>[...kb.querySelectorAll(s)];
  if(t.length<3){const e=el(`<b class="lt">${t}</b>`,m);pop(e,n===2?1500:900)}
  if(n===0){/* 과일 썰기: 칼이 왼쪽에서 오른쪽으로 톡톡톡 */const K=[-52,-14,24],F=[{transform:'translate(70px,-110px) rotate(-14deg)',opacity:0}];K.forEach((a,k)=>{const f=.2+k*.2;F.push({transform:`translate(${a}px,-46px) rotate(-10deg)`,opacity:1,offset:f},{transform:`translate(${a}px,2px) rotate(0deg)`,offset:f+.08,easing:'ease-out'})});F.push({transform:'translate(60px,-60px) rotate(-10deg)',opacity:1,offset:.86},{transform:'translate(90px,-110px)',opacity:0});tool('knife',126,222,bt-26,F,1250);
   K.forEach((a,k)=>later(()=>{sfx('drop');sfx('tik');puff('drop',182+a,bt-44,6,col);sq(qs('.bd'),.02,.05,300)},(.28+k*.2)*1250));
   later(()=>{stage(1);qa('.cu .f').forEach((e,k)=>an(e,spr(q=>({transform:`translate(${(95-(29+k*33))*.5*(1-q)}px,${-10*(1-q)}px) scale(${.7+.3*q})`})),420,{...lin,delay:k*25,fill:'both'}))},(.28+.4)*1250+40)}
  else if(n===1){/* 착즙하기: 썬 과일이 통에 들어가 드르륵 갈림 */const jr=qs('.jr'),ld=qs('.ld'),jj=qs('.jj');stage(2);jj.style.transition='none';jj.style.transform='translateY(80px)';
   an(qs('.bd'),[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(26px)'}],260);an(qs('.jc'),spr(q=>({opacity:Math.min(1,Math.max(0,q*3)),transform:`translateY(${-46*(1-q)}px)`})),460,lin);an(ld,[{opacity:0,transform:'translateY(-60px) rotate(12deg)'},{opacity:0,transform:'translateY(-60px) rotate(12deg)',offset:.8},{opacity:1,transform:'none'}],720);
   CK.s.forEach((k,z)=>{const e=el(svg(k,`left:${26+z*8%30}px;top:${62+z*6%20}px;width:32px;height:32px`),jr),a=z*70-140;an(e,[{transform:`translate(${(z-2)*14}px,-130px) rotate(${a}deg)`,opacity:0},{transform:`translate(${(z-2)*8}px,-80px) rotate(${a*.6}deg)`,opacity:1,offset:.2},{transform:'none',opacity:1,offset:.42},{transform:`translate(${z%2?14:-10}px,-22px) rotate(${a+200}deg) scale(.85)`,opacity:1,offset:.6},{transform:`translate(${z%2?-10:14}px,4px) rotate(${a+420}deg) scale(.6)`,opacity:.9,offset:.78},{transform:`translate(0,-6px) rotate(${a+640}deg) scale(.2)`,opacity:0}],1500,{delay:z*40,fill:'both'}).finished.then(()=>e.remove(),()=>{})});
   later(()=>{sfx('whir');jj.style.transition=jj.style.transform='';an(qs('.jc'),Array.from({length:17},(_,z)=>({transform:z===16?'none':`translate(${z%2?2:-2}px,${z%4>1?1:-1}px)`})),880,lin);for(let z=0;z<5;z++)later(()=>puff('fizz',192+rnd(-22,22),bt-76,2,'#fff'),z*150)},720)}
  else{/* 얼음 컵에 따르기: 얼음 → 통이 기울어 주르륵 → 장식 */const jr=qs('.jr'),jj=qs('.jj');stage(3);lvT=.04;lvl=.04;const L2=.57,rx=x-(200-95)-35;
   m.querySelectorAll('.lt').forEach(e=>an(e,[{opacity:1},{opacity:0,offset:.12},{opacity:0,offset:.7},{opacity:1}],1700));
   an(m.querySelector('.gh'),[{opacity:0},{opacity:$('lbx').classList.contains('ng')?.5:.42}],300);an(qs('.jc'),[{opacity:1},{opacity:1}],1500).finished.then(()=>an(qs('.jc'),[{opacity:0},{opacity:0}],1),()=>{});[qs('.jb'),qs('.ld')].forEach((e,z)=>an(e,[{opacity:1,transform:'none'},{opacity:0,transform:z?'translateY(-40px)':'translateY(20px)'}],260));
   jj.style.transform='none';const tx=rx+52,ty=-(MH*.8+4),up=`translate(${tx}px,${ty}px)`;an(jr,[{transform:'none',opacity:1},{transform:up,opacity:1,offset:.24},{transform:`${up} rotate(-62deg)`,offset:.4},{transform:`${up} rotate(-74deg)`,opacity:1,offset:.76},{transform:`${up} rotate(-20deg)`,opacity:1,offset:.88},{transform:`translate(${tx+50}px,${ty-30}px)`,opacity:0}],1500);
   later(()=>rain(['ice'],3,x,bt-MH*.14,MW*.14,30,90),120);
   later(()=>{sfx('pour');const p=m.querySelector('.pr'),y1=MH*.93;p.style.cssText=`left:${MW*CX-5}px;top:${-MH*.1}px;height:${y1+MH*.1}px;background:${col}`;an(p,[{opacity:1,transform:'scaleY(0)'},{opacity:1,transform:'none',offset:.2},{opacity:1,transform:'scaleY(.5)',offset:.85},{opacity:0,transform:'translateY(30px) scaleY(.3)'}],720,{easing:'linear'});amp=11;lvT=L2+.12;jj.style.transform='translateY(80px)';[120,320,500].forEach(d=>later(()=>puff('drop',x,bt-MH*(.1+lvl*.8),7,col),d))},620);
   later(()=>{lvT=1;amp=5;jj.style.transform='';const g=m.querySelector('.tp'),c=(1-L2+.03)*100;g.style.clipPath=`inset(-20% -20% ${100-c}% -20%)`;an(g,[{opacity:0,transform:'translateY(-90px) rotate(-8deg)'},{opacity:1,offset:.25},{opacity:1,transform:'translateY(5px)',offset:.7},{opacity:1,transform:'none'}],620).finished.then(()=>{lvl=1;g.style.opacity=0;an(g,[{opacity:0},{opacity:0}],1)},()=>{});sfx('ppok');puff('spark',x,tp+20,14,'#fff');sq(m,.04,.05,560)},1330);
   if(CK.fz)for(let i=0;i<7;i++)later(()=>puff('fizz',x+rnd(-MW*.2,MW*.2),bt-MH*.1,2,'#fff'),900+i*130)}}
"""+t[j:]
r("await wait(mk==='ju'?1150:1450)}","await wait(mk==='ju'?[0,1400,1650,2050][NK]||1450:1450)}")
r(" else if(k==='good')"," else if(k==='whir'){tn(c,t,90,170,.8,'sawtooth',.09*v);nz(c,t,.85,700,1.2,.4*v)}\n else if(k==='pour'){for(let z=0;z<6;z++)tn(c,t+z*.1,300+z*50,460+z*60,.09,'sine',.14*v);nz(c,t,.6,1500,1.5,.16*v)}\n else if(k==='good')")
r("T('재료 넣기','Ingredientes'),T('섞기','Mezclar'),T('완성하기','El toque final')","T('과일 썰기','Cortar'),T('착즙하기','Licuar'),T('컵에 따르기','Servir con hielo')")
r("$('mk').querySelectorAll('img').forEach(g=>{g.onload=mkFit;g.src=`media/cf-m-${sel}.webp`});","$('mk').querySelectorAll('img').forEach(g=>{g.onload=mkFit;g.src=`media/cf-m-${sel}.webp`});kitchen();")
import re
m=re.search(r'<div id="mk"[^`]*?<i? ?',t);k=t.index('id="mk"');print(t[k-20:k+300])
open('/tmp/lab.new.js','w').write(t)

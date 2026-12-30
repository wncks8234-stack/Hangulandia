/* ---------- 2026-12-28 율미: 교재에 칠하기 · 메모 ----------
   저장: 이 기기(yl-mk-사람-교재)에 바로 적고, 5초 뒤 서버(web_notes)에. 자리는 자르기 전 쪽 전체에 대한 비율이라 화면 크기 · 확대가 달라도 그대로 */
var MK={tool:'',on:false,id:'',d:null,ls:false},MKC={y:'#FFE680',p:'#FFC9D6',b:'#BFE3FF'};
function mkKey(id){return 'yl-mk-'+(myUid()||'guest')+'-'+id;}
function mkLoad(id){MK.id=id;MK.on=false;MK.tool='';MK.ls=false;var d=null;try{d=JSON.parse(localStorage.getItem(mkKey(id))||'null');}catch(e){}MK.d={v:1,h:(d&&d.h)||[],m:(d&&d.m)||[],s:(d&&d.s)||[],r:(d&&d.r)||0,b:(d&&d.b)||{}};}
/* 표지에 적는 이름: 스페인어 이름은 앞 이름만 */
function mkName(){var n=String((S&&S.name)||'').trim();if(/^[\u0000-\u024f\s]+$/.test(n))n=n.split(/\s+/)[0];return n.slice(0,12);}
function mkPath(t){var d='M'+t[0][0].toFixed(1)+' '+t[0][1].toFixed(1);if(t.length<3)return d+'L'+t[t.length-1][0].toFixed(1)+' '+(t[t.length-1][1]+.1).toFixed(1);for(var i=1;i<t.length-1;i++)d+='Q'+t[i][0].toFixed(1)+' '+t[i][1].toFixed(1)+' '+((t[i][0]+t[i+1][0])/2).toFixed(1)+' '+((t[i][1]+t[i+1][1])/2).toFixed(1);return d+'L'+t[t.length-1][0].toFixed(1)+' '+t[t.length-1][1].toFixed(1);}
function mkSave(){nbLater(MK.id);try{localStorage.setItem(mkKey(MK.id),JSON.stringify(MK.d));}catch(e){toast(lc('이 기기에 자리가 없어 저장하지 못했어요','No hay espacio en este dispositivo para guardar'));}}
function mkId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
var MKI='<svg viewBox="0 0 27 27" aria-hidden="true"><path d="M3.5 3.5h20v13l-7 7h-13z" fill="#FFDF6B" stroke="#8A6A1F" stroke-width="1.5" stroke-linejoin="round"/><path d="M23.5 16.5h-7v7M8 9h11M8 13h7" fill="none" stroke="#8A6A1F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var MKP='<svg viewBox="0 0 27 27" aria-hidden="true"><path d="M5 22l1.4-5.4L18.2 4.8a2.2 2.2 0 0 1 3.1 0l.9.9a2.2 2.2 0 0 1 0 3.1L10.4 20.6z" fill="#BFD4F5" stroke="#2F62B5" stroke-width="1.6" stroke-linejoin="round"/><path d="M15.8 7.2l4 4" stroke="#2F62B5" stroke-width="1.6"/></svg>',MKE='<svg viewBox="0 0 27 27" aria-hidden="true"><path d="M10.2 22L4.6 16.4a2 2 0 0 1 0-2.8L13.7 4.500a2 2 0 0 1 2.8 0l6 6a2 2 0 0 1 0 2.800L13.300 22z" fill="#F7C9C0" stroke="#7B5A50" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 9.200l8.800 8.800M8 22h14" fill="none" stroke="#7B5A50" stroke-width="1.6" stroke-linecap="round"/></svg>';
function mkBar(){var el=document.getElementById('bkpane'),o=el&&el.querySelector('.mkt'),h=el&&el.querySelector('.rdt'),b=el&&el.querySelector('.mkb'),a=el&&el.querySelector('.rda');if(o)o.remove();if(!h||!a)return;b.classList.toggle('on',MK.on);b.textContent=MK.on?lc('표시 끝내기','Listo'):lc('표시하기','Marcar');
  a.classList.toggle('dw',!!MK.tool);a.classList.toggle('er',MK.tool==='e');if(!MK.on)return;
  h.insertAdjacentHTML('afterend','<div class="mkt">'+[['y',lc('노란 형광펜','Marcador amarillo')],['p',lc('분홍 형광펜','Marcador rosa')],['b',lc('파란 형광펜','Marcador azul')]].map(function(x){var on=MK.tool===x[0];return '<button data-mk="'+x[0]+'" class="'+(on?'on':'')+'" aria-pressed="'+on+'" aria-label="'+x[1]+'"><i style="--c:'+MKC[x[0]]+'"></i></button>';}).join('')+[['k',lc('펜','Bolígrafo'),MKP],['m',lc('메모','Nota'),MKI],['e',lc('지우개','Borrador'),MKE]].map(function(x){var on=MK.tool===x[0];return '<button data-mk="'+x[0]+'" class="ic'+(on?' on':'')+'" aria-pressed="'+on+'" aria-label="'+x[1]+'" title="'+x[1]+'">'+x[2]+'</button>';}).join('')+'<button class="r'+(MK.ls?' on':'')+'" data-mk="l" aria-pressed="'+MK.ls+'">'+lc('모아 보기','Ver todo')+'</button></div>');}
function mkTool(k){if(k==='l'){mkList(!MK.ls);return;}mkList(false);MK.tool=MK.tool===k?'':k;mkClose();mkBar();var n=MK.tool;if(!n)return;
  var tch=matchMedia('(pointer:coarse)').matches;if(n==='m')toast(lc('메모를 붙일 곳을 눌러 주세요','Toca donde quieras pegar la nota'));else if(tch){var q=false;try{q=localStorage.getItem('yl-mk-h');localStorage.setItem('yl-mk-h','1');}catch(e){}if(!q)toast(lc('한 손가락으로 칠하고, 두 손가락으로 넘겨요','Marca con un dedo y desplázate con dos'),3600);}}
/* 한 쪽에 있는 표시 그리기 */
function mkPaint(p){if(!p.c||!MK.d)return;var L=p.el.querySelector('.mkl');if(!L){L=document.createElement('div');L.className='mkl';}p.el.appendChild(L);var k=p.c,X=function(x){return ((x-k.m)/(1-2*k.m)*100).toFixed(3)+'%';},Y=function(y){return ((y-k.t)/(1-k.t-k.b)*100).toFixed(3)+'%';};
  L.innerHTML=MK.d.h.concat(MK.tmp&&MK.tmp.p===p.n?[MK.tmp]:[]).filter(function(h){return h.p===p.n&&h.r;}).map(function(h){return h.r.map(function(r){return '<u style="left:'+X(r[0])+';top:'+Y(r[1])+';width:'+(r[2]/(1-2*k.m)*100).toFixed(3)+'%;height:'+(r[3]/(1-k.t-k.b)*100).toFixed(3)+'%;background:'+(MKC[h.c]||MKC.y)+'"></u>';}).join('');}).join('')
   +(function(){var q=MK.d.s.concat(MK.tmp&&MK.tmp.t?[MK.tmp]:[]).filter(function(x){return x.p===p.n;});return q.length?'<svg class="mkp" preserveAspectRatio="none" viewBox="'+[k.m*k.vw,k.t*k.vh,k.vw*(1-2*k.m),k.vh*(1-k.t-k.b)].map(function(v){return v.toFixed(2);}).join(' ')+'">'+q.map(function(x){return '<path d="'+mkPath(x.t.map(function(a){return [a[0]*k.vw,a[1]*k.vh];}))+'"/>';}).join('')+'</svg>':'';})()
   +(p.n===1&&MK.id==='LH-1'&&mkName()?'<em class="mknm" style="left:'+X(.125)+';top:'+Y(.39)+'">'+esc(mkName())+'</em>':'')
   +MK.d.m.filter(function(m){return m.p===p.n;}).map(function(m){return '<button data-mkm="'+esc(m.id)+'" style="left:'+X(m.x)+';top:'+Y(m.y)+'" aria-label="'+esc(lc('메모','Nota')+': '+(m.s||'').slice(0,60))+'">'+MKI+'</button>';}).join('');}
/* 글줄 찾기: 가까운 글자들을 한 줄로 묶음 [x0,y0,x1,y1,글] */
function mkLines(p,doc){if(p.ln)return Promise.resolve(p.ln);return doc.getPage(p.n).then(function(pg){var v=pg.getViewport({scale:1});return pg.getTextContent().then(function(c){var I=[];c.items.forEach(function(t){if(!t.width||!t.str)return;var q=v.convertToViewportPoint(t.transform[4],t.transform[5]),h=t.height||Math.abs(t.transform[3])||10;I.push({x:q[0]/v.width,X:(q[0]+t.width)/v.width,y:(q[1]-h*.92)/v.height,Y:(q[1]+h*.28)/v.height,s:t.str.replace(/[\u0000-\u001f]/g,' ')});});
    I.sort(function(a,b){return a.x-b.x;});var R=[];I.forEach(function(i){var cy=(i.y+i.Y)/2,h=i.Y-i.y,l=null;for(var k=R.length-1;k>=0;k--){var r=R[k];if(cy>r[1]&&cy<r[3]&&i.x-r[2]<.03&&i.x>=r[0]-.002&&h<(r[3]-r[1])*1.9){l=r;break;}}if(l){if(i.x<l[2]-.004&&i.s.trim()&&l[4].slice(-i.s.length)===i.s)return;/* 겹쳐 찍힌 같은 글자 */l[4]+=i.s;l[2]=Math.max(l[2],i.X);l[1]=Math.min(l[1],i.y);l[3]=Math.max(l[3],i.Y);l[5].push(i);}else R.push([i.x,i.y,i.X,i.Y,i.s,[i]]);});
    p.ln=R.filter(function(r){return r[4].trim();}).sort(function(a,b){return a[1]-b[1];});return p.ln;});}).catch(function(){return [];});}
/* 끌기 시작 a → 지금 b: 같은 줄이면 한 칸, 아래로 끌면 사이 줄까지 */
function mkSel(ln,a,b){var near=function(q){var o=null,d=.014;ln.forEach(function(l){var dy=q[1]<l[1]?l[1]-q[1]:q[1]>l[3]?q[1]-l[3]:0,dx=q[0]<l[0]?l[0]-q[0]:q[0]>l[2]?q[0]-l[2]:0,s=dy+dx*.12;if(dy<.012&&s<d){d=s;o=l;}});return o;},A=near(a),B=near(b)||null,x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]);
  if(!A){if(x1-x0<.012)return null;return {r:[[x0,a[1]-.009,x1-x0,.018]],s:''};}
  /* 단어째로: f ~ t에 조금이라도(글자 폭의 1/4) 걸친 단어들 → [왼쪽, 오른쪽, 글] */
  var wd=function(l,f,t){var W=[],w=null;l[5].forEach(function(i){if(!i.s.trim()){w=null;return;}if(/\s/.test(i.s)){w=null;var n=i.s.length,u=(i.X-i.x)/n,k=0;i.s.split(/(\s+)/).forEach(function(q){if(q.trim())W.push([i.x+k*u,i.x+(k+q.length)*u,q]);k+=q.length;});return;}if(w){w[1]=Math.max(w[1],i.X);w[2]+=i.s;}else W.push(w=[i.x,i.X,i.s]);});
    W=W.filter(function(q){return Math.min(q[1],t)-Math.max(q[0],f)>Math.min(.006,(q[1]-q[0])*.25);});return W.length?[W[0][0],W[W.length-1][1],W.map(function(q){return q[2];}).join(' ')]:null;},mid=(A[1]+A[3])/2;
  if(!B||(b[1]>A[1]-.004&&b[1]<A[3]+.004)){var S=ln.filter(function(l){return l[1]<mid&&l[3]>mid&&l[2]>x0&&l[0]<x1;});if(!S.length||x1-x0<.008)return null;var K=S.sort(function(p,q){return p[0]-q[0];}).map(function(l){return wd(l,x0,x1);}).filter(Boolean);if(!K.length)return null;return {r:[[K[0][0],A[1],K[K.length-1][1]-K[0][0],A[3]-A[1]]],s:K.map(function(k){return k[2];}).join(' ')};}
  var up=b[1]<a[1],P=up?B:A,Q=up?A:B,xs=up?b[0]:a[0],xe=up?a[0]:b[0],c0=Math.min(A[0],B[0]),c1=Math.max(A[2],B[2]),R=[],T=[];
  ln.forEach(function(l){var m=(l[1]+l[3])/2;if(l!==P&&l!==Q&&(m<=P[3]||m>=Q[1]||l[2]<c0||l[0]>c1))return;var f=l===P?Math.max(l[0],xs):l[0],t=l===Q?Math.min(l[2],xe):l[2];var k=wd(l,f,t);if(!k)return;R.push([k[0],l[1],k[1]-k[0],l[3]-l[1]]);T.push(k[2]);});return R.length?{r:R,s:T.join(' ')}:null;}
/* 교재 판에 붙이기 */
function mkBind(area,P,doc,hand){var st=null,n=0;
  function at(e,p){var r=p.el.getBoundingClientRect(),k=p.c;return [k.m+(e.clientX-r.left)/r.width*(1-2*k.m),k.t+(e.clientY-r.top)/r.height*(1-k.t-k.b)];}
  function drop(){if(st){var p=st.p;st=null;MK.tmp=null;mkPaint(p);}}
  function rub(e){var g=e.target,p=null;P.forEach(function(q){var r=q.el.getBoundingClientRect();if(e.clientY>=r.top&&e.clientY<r.bottom&&e.clientX>=r.left&&e.clientX<r.right)p=q;});if(!p||!p.c)return;var a=at(e,p),l=MK.d.h.length;MK.d.h=MK.d.h.filter(function(h){return h.p!==p.n||!h.r.some(function(r){return a[0]>r[0]-.004&&a[0]<r[0]+r[2]+.004&&a[1]>r[1]-.004&&a[1]<r[1]+r[3]+.004;});});var ls=MK.d.s.length;MK.d.s=MK.d.s.filter(function(x){return x.p!==p.n||!x.t.some(function(q){return Math.hypot(q[0]-a[0],(q[1]-a[1])*1.414)<.014;});});if(MK.d.h.length!==l||MK.d.s.length!==ls){mkSave();mkPaint(p);}}
  area.addEventListener('pointerdown',function(e){if(!MK.tool||e.button||!e.isPrimary)return;if(e.target.closest('button'))return;var g=e.target.closest('.rdg'),p=g&&P[+g.dataset.p-1];if(!p||!p.c)return;var rc=area.getBoundingClientRect();if(e.clientX>rc.left+area.clientWidth)return;hand();
    st={p:p,a:at(e,p),x:e.clientX,y:e.clientY,t:MK.tool,ln:p.ln||null,n:++n};if(!p.ln){var m=st.n;mkLines(p,doc).then(function(l){if(st&&st.n===m)st.ln=l;});}try{area.setPointerCapture(e.pointerId);}catch(x){}if(st.t==='e')rub(e);});
  area.addEventListener('pointermove',function(e){if(!st||!e.isPrimary)return;if(st.t==='e'){rub(e);return;}if(st.t==='k'){var q=at(e,st.p),T=MK.tmp&&MK.tmp.t;if(!T){MK.tmp={p:st.p.n,t:[st.a]};T=MK.tmp.t;}var z=T[T.length-1];if(Math.hypot(q[0]-z[0],(q[1]-z[1])*1.414)>.0022){T.push(q);mkPaint(st.p);}return;}if(st.t==='m'||!st.ln)return;var s=mkSel(st.ln,st.a,at(e,st.p));MK.tmp=s?{p:st.p.n,c:st.t,r:s.r,s:s.s}:null;mkPaint(st.p);});
  area.addEventListener('pointercancel',drop);area.addEventListener('touchstart',function(e){if(e.touches.length>1)drop();},{passive:true});
  area.addEventListener('pointerup',function(e){if(!st||!e.isPrimary)return;var s=st,h=MK.tmp;st=null;MK.tmp=null;if(s.t==='m'){if(Math.hypot(e.clientX-s.x,e.clientY-s.y)<12){var m={id:mkId(),p:s.p.n,x:+s.a[0].toFixed(4),y:+s.a[1].toFixed(4),s:'',at:Date.now()};MK.d.m.push(m);MK.tool='';mkBar();mkPaint(s.p);mkOpen(m.id,true);}return;}
    if(h&&h.t){if(h.t.length>1){MK.d.s.push({id:mkId(),p:h.p,at:Date.now(),t:h.t.map(function(q){return [+q[0].toFixed(4),+q[1].toFixed(4)];})});mkSave();}mkPaint(s.p);return;}
    if(h){h.id=mkId();h.at=Date.now();h.s=h.s.replace(/\s+/g,' ').trim().slice(0,160);h.r=h.r.map(function(r){return r.map(function(v){return +v.toFixed(4);});});MK.d.h.push(h);mkSave();}mkPaint(s.p);});
  P.forEach(function(p){p.el.addEventListener('mkready',function(){mkPaint(p);});});}
function mkRepaint(n){if(RDR.st&&RDR.st.P)RDR.st.P.forEach(function(p){if(!n||p.n===n)mkPaint(p);});}
/* 메모 쪽지 */
function mkClose(){var o=document.querySelector('.mkn');if(!o)return;var id=o.dataset.id;o.remove();var m=MK.d&&MK.d.m.filter(function(x){return x.id===id;})[0];if(m&&!m.s.trim()){MK.d.m=MK.d.m.filter(function(x){return x!==m;});mkSave();mkRepaint(m.p);}}
function mkOpen(id,nw){mkClose();MK.t=Date.now();var m=MK.d.m.filter(function(x){return x.id===id;})[0],el=document.getElementById('bkpane');if(!m||!el)return;var o=document.createElement('div');o.className='mkn';o.dataset.id=id;o.innerHTML='<textarea maxlength="1000" aria-label="'+lc('메모','Nota')+'" placeholder="'+lc('여기에 적어요','Escribe aquí')+'"></textarea><p><button data-mkd>'+lc('지우기','Borrar')+'</button><button data-mkc>'+lc('닫기','Cerrar')+'</button></p>';var t=o.firstChild;t.value=m.s;el.appendChild(o);
  var b=el.querySelector('[data-mkm="'+id+'"]'),R=el.getBoundingClientRect();if(b){var r=b.getBoundingClientRect(),x=Math.max(8,Math.min(R.width-o.offsetWidth-8,r.left-R.left-20)),y=r.bottom-R.top+2;if(y+o.offsetHeight>R.height-8)y=Math.max(8,r.top-R.top-o.offsetHeight-2);o.style.left=x+'px';o.style.top=y+'px';}
  t.addEventListener('input',function(){m.s=t.value;m.at=Date.now();mkSave();});t.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();mkClose();}});if(nw)t.focus({preventScroll:true});}
/* 모아 보기: 칠한 문장과 메모를 쪽 차례로 */
function mkList(on){var el=document.getElementById('bkpane'),o=el&&el.querySelector('.mkls');if(o)o.remove();MK.ls=on;if(!el)return;['.rda','.rdp','.rdf'].forEach(function(s){var q=el.querySelector(s);if(q)q.classList.toggle('of',on);});if(on){mkClose();MK.tool='';var A=MK.d.h.map(function(h){return {p:h.p,y:h.r[0][1],c:MKC[h.c]||MKC.y,s:h.s||lc('형광펜','Marcador'),id:h.id};}).concat(MK.d.m.map(function(m){return {p:m.p,y:m.y,m:1,s:m.s,id:m.id};})).concat(MK.d.s.reduce(function(a,x){var o=a.filter(function(q){return q.p===x.p;})[0];if(o)o.n++;else a.push({p:x.p,y:x.t[0][1],k:1,n:1});return a;},[]).map(function(o){o.s=lc('펜으로 표시한 곳 '+o.n+'개',o.n===1?'1 marca con bolígrafo':o.n+' marcas con bolígrafo');return o;})).sort(function(a,b){return a.p-b.p||a.y-b.y;});
   el.insertAdjacentHTML('beforeend','<div class="mkls"><h3>'+lc('내가 표시한 것','Mis marcas y notas')+'</h3>'+(A.length?A.map(function(a){return '<button class="mr'+(a.m?' hw':'')+'" data-mkg="'+a.p+'"'+(a.m?' data-mko="'+esc(a.id)+'"':'')+'>'+(a.m||a.k?(a.m?MKI:MKP).replace('<svg','<svg width="20" height="20" style="flex:none;margin-top:2px"'):'<i style="--c:'+a.c+'"></i>')+'<span>'+esc(a.s)+'</span><small>'+lc(a.p+'쪽','pág. '+a.p)+'</small></button>';}).join(''):'<p>'+lc('아직 없어요. 형광펜으로 칠하거나 메모를 붙여 보세요','Aún no hay nada. Marca una frase o pega una nota')+'</p>')+'</div>');}mkBar();}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.mkb,[data-mk],[data-mkm],[data-mkd],[data-mkc],[data-mkg]');if(!b){if(Date.now()-(MK.t||0)>450&&!(e.target.closest&&e.target.closest('.mkn')))mkClose();return;}
  if(b.classList.contains('mkb')){if(MK.ls)mkList(false);mkClose();MK.on=!MK.on;MK.tool=MK.on?'y':'';mkBar();return;}
  if(b.dataset.mk){mkTool(b.dataset.mk);return;}if(b.dataset.mkm){if(Date.now()-(MK.t||0)>450)mkOpen(b.dataset.mkm);return;}if(b.dataset.mkc!==undefined){mkClose();return;}
  if(b.dataset.mkd!==undefined){if(!b.dataset.ok&&b.closest('.mkn').querySelector('textarea').value.trim()){b.dataset.ok=1;b.textContent=lc('정말 지울까요?','¿Borrar la nota?');return;}var id=b.closest('.mkn').dataset.id,m=MK.d.m.filter(function(x){return x.id===id;})[0];if(m){m.s='';mkClose();}return;}
  if(b.dataset.mkg){var id2=b.dataset.mko;mkList(false);RDR.follow=RDR.id!==BD.id&&RDR.follow;rdBack();RDR.st.go(+b.dataset.mkg,false);if(id2)setTimeout(function(){mkOpen(id2);},450);}});
/* ---------- 2026-12-28 17:26 사장님: 책갈피 · 표시 · 메모를 서버에 ----------
   서버: web_notes_list(표지 책갈피 · 개수) · web_notes_get(교재를 펼 때) · web_notes_set(고친 뒤 5초, 화면을 떠날 때).
   이용 기간이 모두 끝나도 3개월 보관, 그 안에 다시 결제하면 그대로 보임(web_notes_purge가 매일 정리).
   합치기: d.b = 마지막으로 맞춘 표시들(id → 고친 때). 여기서 새로 적은 것 · 지운 것을 가려서, 다른 기기 것과 겹쳐도 잃지 않음 */
var NB={ld:0,keep:null,n:{},tm:{},bz:{},pg:{},big:0};
function nbOn(){return !!((!DEMO||window.__nbT)&&myUid());}
function nbRpc(n,b,ka){return window.__nbT&&DEMO?window.__nbT(n,b):ka?api('/rest/v1/rpc/'+n,b,false,true):rpc(n,b);}
function nbLs(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
function nbGet(id){return MK.id===id&&MK.d?MK.d:nbLs(mkKey(id));}
function nbSig(d){var o={};['h','m','s'].forEach(function(k){(d&&d[k]||[]).forEach(function(x){if(k!=='m'||String(x.s||'').trim())o[x.id]=x.at||1;});});return o;}
function nbDirty(d){if(!d)return false;var a=nbSig(d),b=d.b||{},k;for(k in a)if(a[k]!==b[k])return true;for(k in b)if(!(k in a))return true;return false;}
function nbPage(id,p,z){var o=nbLs(rdKey(id))||{},t=o.p===p?o.t||0:Date.now();try{localStorage.setItem(rdKey(id),JSON.stringify({p:p,z:z,t:t}));}catch(e){}if(o.p!==p){NB.pg[id]=1;nbLater(id);}}
function nbLater(id,ms){if(!nbOn()||!id||NB.tm[id])return;NB.tm[id]=setTimeout(function(){NB.tm[id]=0;nbPush(id);},ms||5000);}
/* 서버 것 v를 이 기기 것에 합침. 열려 있는 메모가 끊기지 않게 같은 물건은 그대로 두고 내용만 바꿈 */
function nbMerge(id,v){var d=nbGet(id)||{v:1,h:[],m:[],s:[]},b=d.b||{},sd=v.d||{};
  ['h','m','s'].forEach(function(k){var S1={},out=[],has={};(sd[k]||[]).forEach(function(x){if(x&&x.id)S1[x.id]=x;});
    (d[k]||[]).forEach(function(x){has[x.id]=1;var y=S1[x.id],ch=(x.at||1)!==b[x.id];if(y){if(!ch||(y.at||1)>(x.at||1)){for(var q in y)x[q]=y[q];}out.push(x);}else if(ch)out.push(x);});
    (sd[k]||[]).forEach(function(y){if(y&&y.id&&!has[y.id]&&!(y.id in b))out.push(y);});d[k]=out;});
  d.v=1;d.r=v.r||0;d.b=nbSig(sd);try{localStorage.setItem(mkKey(id),JSON.stringify(d));}catch(e){}
  var o=nbLs(rdKey(id))||{};if((v.t||0)>(o.t||0)&&v.p)try{localStorage.setItem(rdKey(id),JSON.stringify({p:v.p,z:o.z||1,t:v.t}));}catch(e){}
  if(MK.id===id&&MK.d===d)mkRepaint();if(nbDirty(d))nbLater(id);}
/* 교재를 펼 때: 서버 것을 먼저 받음. 2.5초 넘으면 이 기기 것으로 먼저 펴고 나중에 합침 */
function nbPull(id){if(!nbOn())return Promise.resolve();return new Promise(function(ok){var t=setTimeout(ok,2500);nbRpc('web_notes_get',{p_book:id}).then(function(v){if(v&&v.ok)nbMerge(id,v);}).catch(function(){}).then(function(){clearTimeout(t);ok();});});}
function nbPush(id,ka,n){if(!nbOn())return;if(NB.bz[id]&&!ka){nbLater(id);return;}var d=nbGet(id),o=nbLs(rdKey(id))||{},dt=nbDirty(d);if(!dt&&!NB.pg[id])return;
  var sg=dt?nbSig(d):null,body={p_book:id,p_page:o.p||1,p_page_at:o.t||0,p_data:dt?{h:d.h,m:d.m.filter(function(x){return String(x.s||'').trim();}),s:d.s}:null,p_rev:(d&&d.r)||0};
  if(ka&&JSON.stringify(body).length>55000)ka=0;NB.bz[id]=1;NB.pg[id]=0;
  nbRpc('web_notes_set',body,ka).then(function(v){NB.bz[id]=0;if(!v)return;
    if(v.ok){if(dt){var e=nbGet(id);if(e){e.r=v.r;e.b=sg;try{localStorage.setItem(mkKey(id),JSON.stringify(e));}catch(x){}if(nbDirty(e))nbLater(id);}}return;}
    if(v.why==='newer'){nbMerge(id,v);if((n||0)<3)nbPush(id,0,(n||0)+1);}
    else if(v.why==='big'&&!NB.big){NB.big=1;toast(lc('이 교재에 표시가 아주 많아요. 새로 적은 것은 이 기기에만 남아요','Hay muchísimas marcas aquí. Lo nuevo queda solo en este dispositivo'),4200);}
  }).catch(function(){NB.bz[id]=0;NB.pg[id]=1;});}
function nbFlush(){if(!nbOn())return;for(var id in NB.tm)if(NB.tm[id]){clearTimeout(NB.tm[id]);NB.tm[id]=0;nbPush(id,1);}}
document.addEventListener('visibilitychange',function(){if(document.hidden)nbFlush();});window.addEventListener('pagehide',nbFlush);window.addEventListener('online',function(){lessonsNb();});
function lessonsNb(){if(!S||!nbOn())return;(S.lessons||[]).forEach(function(x){if(x.pdf&&x.open&&(NB.pg[x.id]||nbDirty(nbGet(x.id))))nbLater(x.id);});}
/* 처음 한 번: 책갈피와 개수만 받아서 표지에 꽂음 */
function nbList(cb){if(NB.ld||!nbOn())return;NB.ld=1;nbRpc('web_notes_list',{}).then(function(v){if(!v||!v.ok)return;NB.keep=v.keep||null;(v.books||[]).forEach(function(x){NB.n[x.b]=x;var o=nbLs(rdKey(x.b))||{};if((x.t||0)>(o.t||0)){try{localStorage.setItem(rdKey(x.b),JSON.stringify({p:x.p,z:o.z||1,t:x.t}));}catch(e){}}else if((o.t||0)>(x.t||0))NB.pg[x.b]=1;});lessonsNb();if(cb)cb();}).catch(function(){NB.ld=0;});}
/* 끝난 레벨에 적어 둔 것이 있으면 언제까지 보관하는지 */
function nbKeepT(lv){var a=Object.keys(NB.n).filter(function(b){var x=NB.n[b];return (!lv||b.indexOf(lv+'-')===0)&&(x.n>0||x.p>1);});if(!a.length)return '';return NB.keep?lc('교재에 적은 것은 '+fmtMD(NB.keep)+'까지 보관해요. 그 안에 다시 시작하면 그대로 보여요.','Guardamos tus notas del material hasta el '+fmtMD(NB.keep)+'. Si vuelves antes, estarán ahí.'):lc('교재에 적은 것도 그대로 있어요.','Tus notas del material siguen guardadas.');}
/* 처음 교재를 폈을 때 한 번 */
function nbHello(el){if(!isPaid()&&!nbOn())return;var k='yl-nb-hi-'+(myUid()||'guest');try{if(localStorage.getItem(k))return;}catch(e){return;}
  el.insertAdjacentHTML('beforeend','<div class="nbh" role="note"><b>'+lc('칠하고 적은 것은 저절로 저장돼요','Tus marcas y notas se guardan solas')+'</b><p>'+lc('이용 기간이 끝나도 3개월 동안 보관해요. 그 안에 다시 시작하면 그대로 보여요.','Al terminar tu acceso las guardamos 3 meses. Si vuelves en ese plazo, estarán ahí.')+'</p><button data-nbh>'+lc('알겠어요','Entendido')+'</button></div>');
  var x=el.querySelector('.nbh'),off=function(){try{localStorage.setItem(k,'1');}catch(e){}if(x)x.remove();x=null;};el.querySelector('[data-nbh]').onclick=off;/* 교재를 계속 가리지 않게 9초 뒤 저절로 닫힘 */setTimeout(off,9000);}
/* 내 흔적: 읽던 쪽 · 표시 수 */
function rdMark(id){var p=0;try{p=(JSON.parse(localStorage.getItem(rdKey(id))||'{}')||{}).p||0;}catch(e){}return p>1?'<em class="bkm" aria-label="'+esc(lc('책갈피 '+p+'쪽','Marcapáginas: pág. '+p))+'"><span>'+p+'</span></em>':'';}
function rdMine(id){var p=0,n=0,d;try{p=(JSON.parse(localStorage.getItem(rdKey(id))||'{}')||{}).p||0;d=JSON.parse(localStorage.getItem(mkKey(id))||'null');if(d)n=(d.h||[]).length+(d.m||[]).length+(d.s||[]).length;var v=NB.n[id];if(v&&v.r!==((d&&d.r)||0)&&!nbDirty(d))n=v.n;}catch(e){}var a=[];if(p>1)a.push(lc('책갈피 '+p+'쪽','Marcapáginas: pág. '+p));if(n)a.push(lc('표시 '+n+'개',n===1?'1 marca':n+' marcas'));return a.length?'<small class="my">'+a.join(' · ')+'</small>':'';}
/* 서재 */
function crShelfHtml(lv,cls){var A=lessonsOf(lv),any=A.some(function(x){return x.pdf;});if(!any)return '<p class="rdm">'+esc(lc(lvName(lv)+' 교재는 만들고 있어요','El material de '+lvName(lv)+' está en camino'))+'</p>';
  /* 2026-12-28 율미: 속지 말고 표지, 2 × 2로 크게, 받침 막대 없이 */
  var nm=mkName(),h='<div class="crsf">'+A.map(function(x){return '<button data-crb="'+esc(x.id)+'"'+(x.open&&x.pdf?'':' class="off"')+'><span class="bcv"><img src="'+IMG+'book-'+esc(lv)+'-cvl.webp" alt="" width="640" height="905">'+(x.open&&x.pdf&&nm?'<em class="mknm">'+esc(nm)+'</em>':'')+(x.open&&x.pdf?rdMark(x.id):'')+'</span><span><b>'+lc('교재 ','Material ')+x.no+'</b><small>'+esc(title(x))+'</small>'+(x.open&&x.pdf?rdMine(x.id):'')+'</span></button>';}).join('')+'</div>';
  return '<div class="'+cls+'">'+h+'</div>';}
function rdShelf(){var el=document.getElementById('bkpane'),L=byId(BD.id);if(!el||!L)return;bookTok++;mkClose();MK.on=false;MK.tool='';RDR.shelf=true;RDR.id='';RDR.st=null;el.innerHTML='<div class="crsh"><h3>'+lc('어떤 교재를 펼까요?','¿Qué material abrimos?')+'</h3>'+crShelfHtml(L.level,'')+'</div>';crTop();}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-crb],[data-rdx],[data-rdf],[data-crt]');if(!b)return;var L=byId(BD.id);if(!L)return;var c=document.body.classList;
  if(b.dataset.rdx!==undefined){if(c.contains('crbo')){c.remove('crbo');CR.tab='b';crMode('pick');return;}rdShelf();return;}
  if(b.dataset.rdf!==undefined){RDR.follow=RDR.due=true;RDR.at=CR.t||SEG.at;rdBack();rdJump(true);return;}
  if(b.dataset.crt!==undefined){if(b.dataset.crt==='r'){crHome();return;}CR.tab=b.dataset.crt;var pv=b.dataset.crt==='v'?crFirst(L):null;if(!fsOn())fsSet(true,true);else crDraw();window.scrollTo(0,0);if(pv){location.hash='#/lesson/'+pv.id;return;}crDeal();return;}
  var x=byId(b.dataset.crb);if(!x)return;if(!x.open){location.hash='#/billing';return;}
  if(CR.v==='pick'){crChoose(L,{b:x.id},'b',b.querySelector('.bcv'));return;}
  CR.ab=x.id;RDR.pt='';crOpenBook(L);});

/* 관리자 '강의 조각': 율미가 조각 시작·끝 · 연결할 책 · 떠올리기 문제를 넣는 곳. 저장 = 그 강의 조각 통째로 바꿈(admin_lesson_parts_set) */
var ADP={id:'LH-1',rows:null,msg:'',busy:false,pl:null};
function adpT(x){x=Math.max(0,Math.floor(+x||0));return Math.floor(x/60)+':'+('0'+x%60).slice(-2);}
function adpS(v){v=String(v||'').trim();if(!v)return NaN;var m=v.match(/^(\d+):(\d{1,2})$/);if(m)return +m[1]*60+(+m[2]);return /^\d+$/.test(v)?+v:NaN;}
function adpRows(){if(ADP.rows)return ADP.rows;var P=ptOf(ADP.id);ADP.rows=((P&&P.parts)||[]).map(function(p){return {ko:p.ko,es:p.es||'',s:p.s,e:p.e,book:p.book||'',rq:(p.recall&&p.recall.ko)||'',rqe:(p.recall&&p.recall.es)||'',ro:(p.recall&&p.recall.o||[]).join(' / '),ra:p.recall?(p.recall.a|0)+1:1};});return ADP.rows;}
function adpGrab(){var R=[];[].forEach.call(document.querySelectorAll('.adpr'),function(tr){var g=function(k){var e=tr.querySelector('[data-f="'+k+'"]');return e?e.value:'';};R.push({ko:g('ko'),es:g('es'),s:adpS(g('s')),e:adpS(g('e')),book:g('book'),rq:g('rq'),rqe:g('rqe'),ro:g('ro'),ra:+g('ra')||1});});ADP.rows=R;return R;}
function vAdParts(){if(PT.d===null){ptLoad(function(){if(AD.tab==='lp')route();});return '<p class="sm">불러오는 중…</p>';}
  var rows=adpRows(),P=ptOf(ADP.id),L=byId(ADP.id),bks=PTBK[ADP.id]||[];
  var pick='<div class="adpk">'+LVS.map(function(l){return '<span class="adpl"><b>'+({LH:'씨앗',SS:'새싹',GE:'꽃잎'}[l])+'</b>'+(S.lessons||[]).filter(function(x){return x.level===l;}).map(function(x){return '<button data-adpl="'+x.id+'" aria-pressed="'+(x.id===ADP.id)+'">'+x.no+'</button>';}).join('')+'</span>';}).join('')+'</div>';
  var h='<p class="sm" style="margin:0 0 12px">강의 하나를 학습 목표 단위로 나눠요. 조각은 4~12분, 앱 맵의 그림책과 같은 이름으로 이어져요. 영상 파일은 그대로예요. 학생은 조각을 골라 보고, 끝나면 떠올리기 1문제(점수 없음)를 봐요.</p>'+pick+
    '<h3 class="adph">'+esc(L?({LH:'씨앗',SS:'새싹',GE:'꽃잎'}[L.level]||L.level)+' '+L.no+'강 · '+(L.title_ko||title(L)):ADP.id)+'</h3>'+
    '<p class="sm">'+(P&&P.ready?'영상 연결됨 · 학생에게 보여요':'아직 영상이 연결되지 않았어요. 시각은 미리 넣어 둘 수 있고, 영상이 연결되는 순간 학생에게 보여요.')+'</p>'+
    '<div class="adpv" id="adpv">'+(P&&P.ready?'<button class="pill ghost" data-adpp>미리 보기 열기</button>':'')+'</div>'+
    '<div class="adpt">'+rows.map(function(r,i){var opt='<option value="">책 없음</option>'+bks.map(function(b){return '<option value="'+b+'"'+(r.book===b?' selected':'')+'>'+esc(PTBN[b]?PTBN[b][0]:b)+'</option>';}).join('');
      return '<div class="adpr"><div class="adpr1"><b>'+(i+1)+'</b><input data-f="ko" value="'+esc(r.ko)+'" placeholder="조각 이름 (한국어)" maxlength="60"><input data-f="es" value="'+esc(r.es)+'" placeholder="Nombre (español)" maxlength="80"></div>'+
        '<div class="adpr2"><label>시작 <input data-f="s" value="'+(isNaN(r.s)?'':adpT(r.s))+'" placeholder="0:00" inputmode="numeric"></label>'+(P&&P.ready?'<button class="lk" data-adpq="s" data-i="'+i+'">앞뒤 5초</button>':'')+'<label>끝 <input data-f="e" value="'+(isNaN(r.e)?'':adpT(r.e))+'" placeholder="5:00" inputmode="numeric"></label>'+(P&&P.ready?'<button class="lk" data-adpq="e" data-i="'+i+'">앞뒤 5초</button>':'')+'<label>책 <select data-f="book">'+opt+'</select></label><button class="lk" data-adpd="'+i+'">빼기</button></div>'+
        '<details'+(r.rq?' open':'')+'><summary>떠올리기 문제'+(r.rq?' ✓':' (선택)')+'</summary><div class="adpr3"><input data-f="rq" value="'+esc(r.rq)+'" placeholder="질문 (한국어)"><input data-f="rqe" value="'+esc(r.rqe)+'" placeholder="Pregunta (español)"><input data-f="ro" value="'+esc(r.ro)+'" placeholder="보기를 / 로 나눠요 (예: ㄱ / ㄴ / ㄷ)"><label>정답 <input data-f="ra" value="'+(r.ra||1)+'" inputmode="numeric" style="width:3em"> 번</label></div></details></div>';}).join('')+'</div>'+
    '<p class="adpb"><button class="pill ghost" data-adpa>조각 더하기</button>'+(rows.length?'':'<button class="pill ghost" data-adpb>그림책 '+bks.length+'권으로 초안</button>')+'<button class="pill" data-adps'+(ADP.busy?' disabled':'')+'>저장</button></p>'+(ADP.msg?'<p class="sm" role="status">'+esc(ADP.msg)+'</p>':'');
  return h;}
function adpSave(){var R=adpGrab(),bad='';var out=R.map(function(r,i){if(!r.ko.trim())bad=bad||(i+1)+'번 조각 이름이 비었어요';if(isNaN(r.s)||isNaN(r.e)||r.e<=r.s)bad=bad||(i+1)+'번 조각 시각을 확인해 주세요 (끝이 시작보다 뒤)';if(r.e-r.s>1800)bad=bad||(i+1)+'번 조각이 30분보다 길어요';
    var o=r.ro.split('/').map(function(x){return x.trim();}).filter(Boolean);var rc=r.rq.trim()&&o.length>=2?{ko:r.rq.trim(),es:r.rqe.trim()||undefined,o:o,a:Math.max(0,Math.min(o.length-1,(r.ra|0)-1))}:undefined;
    return {ko:r.ko.trim(),es:r.es.trim(),s:r.s,e:r.e,book:r.book,recall:rc};});
  for(var i=1;i<R.length;i++)if(R[i].s<R[i-1].e-1){bad=bad||(i+1)+'번 조각이 앞 조각과 겹쳐요';}
  if(bad){ADP.msg=bad;route();return;}
  ADP.busy=true;ADP.msg='저장하는 중…';route();
  rpc('admin_lesson_parts_set',{p_lesson:ADP.id,p_parts:out}).then(function(r){ADP.busy=false;ADP.msg=r&&r.ok?'저장했어요 · 조각 '+r.n+'개':'저장하지 못했어요';PT.d=null;ADP.rows=null;ptLoad(function(){route();});route();}).catch(function(){ADP.busy=false;ADP.msg='저장하지 못했어요. 다시 해 주세요.';route();});}
function adpPreview(at){var box=document.getElementById('adpv');if(!box)return;var play=function(){if(at==null||!ADP.pl)return;try{ADP.pl.setCurrentTime(Math.max(0,at-5));ADP.pl.play();clearTimeout(ADP.pt);ADP.pt=setTimeout(function(){try{ADP.pl.pause();}catch(e){}},10500);}catch(e){}};
  if(ADP.pl&&box.querySelector('iframe')){play();return;}
  rpc('web_play_v2',{p_lesson:ADP.id,p_device:devId()}).then(function(r){if(!r||!r.ok){box.innerHTML='<p class="sm">영상을 열 수 없어요 ('+esc(r&&r.why||'')+')</p>';return;}
    box.innerHTML='<div class="player"></div>';var f=document.createElement('iframe');f.src=r.url;f.allow='autoplay;encrypted-media;fullscreen';box.firstChild.appendChild(f);
    var go=function(){ADP.pl=new window.playerjs.Player(f);ADP.pl.on('ready',play);};if(window.playerjs)go();else{var sc=document.createElement('script');sc.src=pjsSrc(r.url);sc.onload=go;document.head.appendChild(sc);}});}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-adpl],[data-adpa],[data-adpb],[data-adps],[data-adpd],[data-adpp],[data-adpq]');if(!t)return;
  if(t.dataset.adpl){ADP.id=t.dataset.adpl;ADP.rows=null;ADP.msg='';ADP.pl=null;route();return;}
  if(t.dataset.adpp!==undefined){adpPreview(null);return;}
  if(t.dataset.adpq){var R=adpGrab(),r=R[+t.dataset.i];if(r)adpPreview(r[t.dataset.adpq]);return;}
  var R=adpGrab();
  if(t.dataset.adpa!==undefined){var last=R[R.length-1];R.push({ko:'',es:'',s:last&&!isNaN(last.e)?last.e:0,e:NaN,book:'',rq:'',rqe:'',ro:'',ra:1});}
  else if(t.dataset.adpb!==undefined){(PTBK[ADP.id]||[]).forEach(function(b){R.push({ko:PTBN[b][0],es:PTBN[b][1],s:NaN,e:NaN,book:b,rq:'',rqe:'',ro:'',ra:1});});}
  else if(t.dataset.adpd!==undefined){R.splice(+t.dataset.adpd,1);}
  else if(t.dataset.adps!==undefined){adpSave();return;}
  ADP.rows=R;ADP.msg='';route();});


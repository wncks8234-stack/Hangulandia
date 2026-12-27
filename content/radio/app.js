(function(){var D=__DATA__;
var d=document,LS=window.localStorage;function g(k){try{return LS.getItem(k)}catch(e){return null}}function put(k,v){try{LS.setItem(k,v)}catch(e){}}
function K(){return (g('yoolmi-lang')||'ko')!=='es'}function L(k,e){return K()?k:e}
function lv(){try{var v=JSON.parse(g('yoolmi-level')||'null');return v&&v.level?+v.level:0}catch(e){return 0}}
var W={so:{c:'SS',b:'ss',n:['소피아','Sofía'],s:['새싹 무전','Radio de Brote'],av:'/_blob/cf7c447fe4c825157774c6ad53791159',d:['약속 · 날씨 · 카페','Citas, clima, cafés'],ch:1},da:{c:'GE',b:'ge',n:['다니엘','Daniel'],s:['꽃잎 무전','Radio de Pétalo'],av:'/_blob/5455d3f070fd6ede3ddb1df17d39a792',d:['부탁 · 이유 · 높임말','Favores, razones, respeto'],ch:2}};
var CN={AR:['아르헨티나','Argentina'],BO:['볼리비아','Bolivia'],CL:['칠레','Chile'],CO:['콜롬비아','Colombia'],CR:['코스타리카','Costa Rica'],CU:['쿠바','Cuba'],EC:['에콰도르','Ecuador'],SV:['엘살바도르','El Salvador'],ES:['스페인','España'],US:['미국','Estados Unidos'],GT:['과테말라','Guatemala'],HN:['온두라스','Honduras'],MX:['멕시코','México'],NI:['니카라과','Nicaragua'],PA:['파나마','Panamá'],PY:['파라과이','Paraguay'],PE:['페루','Perú'],PR:['푸에르토리코','Puerto Rico'],DO:['도미니카 공화국','República Dominicana'],UY:['우루과이','Uruguay'],VE:['베네수엘라','Venezuela'],KR:['한국','Corea']};
function cc(){try{var v=JSON.parse(g('yoolmi-country')||'null');return CN[v]?v:'MX'}catch(e){return 'MX'}}
function open(w,n){var X=W[w];if(lv()>(w==='so'?1:2)||g('yoolmi-grad-'+X.c)==='1'||g('yoolmi-hw-'+X.c+'-w'+n)==='1')return true;return ['a','b','c'].every(function(b){return !!g('yoolmi-book-'+X.b+n+b)})}
function E(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
var R=null,au=null,run=0,tm=[],busy=false;
function duck(v){try{window.parent.__hlDuck&&window.parent.__hlDuck(v)}catch(e){}}
function hush(){run++;busy=false;tm.forEach(clearTimeout);tm=[];if(au){try{au.stop()}catch(e){}au=null}duck(false);if(R)[].forEach.call(R.querySelectorAll('.rt-s.on'),function(x){x.classList.remove('on')})}
function again(id,el){if(busy)return;if(au){try{au.stop()}catch(e){}}if(R)[].forEach.call(R.querySelectorAll('.rt-s.on'),function(x){x.classList.remove('on')});play(id,el)}
function wait(f,ms){var r=run;tm.push(setTimeout(function(){if(r===run)f()},ms))}
/* 녹음 파일만 씀. 기기 음성으로 넘어가지 않음 */
function play(id,el,end){var r=run,dn=false;au=window.hlVo;duck(true);if(el)el.classList.add('on');var f=function(ok){if(dn)return;dn=true;if(el)el.classList.remove('on');if(r!==run)return;duck(false);end&&end(ok)};if(au)au.play(id,f);else f(false)}
/* 누르고 있는 동안만 스페인어 */
function hold(el,es,on,off,used){var t=0,h=false,x=0,y=0;el.__h=function(){return h};
el.addEventListener('pointerdown',function(e){if(e.button)return;h=false;x=e.clientX;y=e.clientY;clearTimeout(t);t=setTimeout(function(){h=true;put('yoolmi-rt-hold','1');on();el.classList.add('es');used&&used()},260)});
var up=function(){clearTimeout(t);if(el.classList.contains('es')){el.classList.remove('es');off();setTimeout(function(){h=false},120)}};
el.addEventListener('pointermove',function(e){if(!h&&(Math.abs(e.clientX-x)>12||Math.abs(e.clientY-y)>12))clearTimeout(t)});
['pointerup','pointercancel','pointerleave'].forEach(function(k){el.addEventListener(k,up)});el.addEventListener('contextmenu',function(e){e.preventDefault()})}
function lamp(v){if(R){var l=R.querySelector('.rt-lp');l&&l.classList.toggle('on',!!v)}}
/* 위: 불 + 작은 화면 + 닫기 */
function head(w,t,sub,back,root){var h=E('div','rt-h');h.appendChild(E('span','rt-lp'));var s=E('div','rt-d');if(w){var a=E('span','rt-av'),i=E('img');i.src=W[w].av;i.dataset.w=w;i.alt='';a.appendChild(i);s.appendChild(a)}
var n=E('div','rt-n',t);if(sub)n.appendChild(E('small','',sub));s.appendChild(n);var g2=E('span','rt-sg');for(var k=0;k<4;k++)g2.appendChild(E('i'));s.appendChild(g2);h.appendChild(s);
var x=E('button','rt-x',root?'✕':'‹');x.type='button';if(!root)x.style.fontSize='30px';x.setAttribute('aria-label',root?L('닫기','Cerrar'):L('돌아가기','Volver'));x.onclick=back;h.appendChild(x);return h}
function frame(w,t,sub,back,root){hush();if(!R){R=E('div','rt');R.setAttribute('role','dialog');d.body.appendChild(R)}R.innerHTML='';R.setAttribute('aria-label',t);R.appendChild(head(w,t,sub,back,root));var p=E('div','rt-p');R.appendChild(p);return p}
var call=null;/* 맵에서 울린 무전을 받은 때: 끝나면 목록이 아니라 맵으로 */
function shut(){hush();if(R){R.remove();R=null}if(call){var f=call;call=null;f()}}
/* 로딩: 신호를 잡는 무전기 */
function start(){hush();shut();R=E('div','rt');R.setAttribute('role','dialog');R.setAttribute('aria-label',L('무전기','Radio'));var x=E('div','rt-ld'),v=E('div');for(var i=0;i<3;i++)v.appendChild(E('u'));var m=E('img');m.src='media/radio-icon-call.webp';m.alt='';v.appendChild(m);x.appendChild(v);var b=E('b','',L('치익… 신호를 찾고 있어요','Bzz… buscando señal'));b.setAttribute('role','status');x.appendChild(b);R.appendChild(x);d.body.appendChild(R);R.onclick=function(){R.onclick=null;pickCh()};wait(function(){if(R){R.onclick=null;pickCh()}},1700)}
/* 채널: 소피아 · 다니엘 */
function pickCh(){var p=frame('',L('누구와 이야기할까요?','¿Con quién quieres hablar?'),L('친구를 누르면 채널이 맞춰져요','Toca a un amigo'),shut,true);if(R)R.onclick=null;var c=E('div','rt-c'),r=E('div','rt-cc'),dl=E('div','rt-dl'),nd=E('i'),dn=false;dl.setAttribute('aria-hidden','true');dl.appendChild(nd);
['so','da'].forEach(function(w,i){var X=W[w],ok=met(w),b=E('button','rt-ch'+(ok?'':' lk'));b.type='button';var a=E('span'),m=E('img');m.src=X.av;m.dataset.w=w;m.alt='';a.appendChild(m);b.appendChild(a);b.appendChild(d.createTextNode(ok?L(X.n[0],X.n[1]):'? ? ?'));b.appendChild(E('small','',ok?L(X.d[0],X.d[1]):L(i?'꽃잎 레벨부터 만날 수 있어요':'새싹 레벨부터 만날 수 있어요',i?'Lo conocerás en Pétalo':'La conocerás en Brote')));
if(ok)b.onclick=function(){if(dn)return;dn=true;put('yoolmi-chatok-'+w,'1');var o=d.querySelector('.mp-chat a.mp-fr[href*="c='+w+'"]');o&&o.classList.remove('nw');b.classList.add('on');nd.style.left=(i?75:25)+'%';lamp(1);wait(function(){list(w)},850)};else b.setAttribute('aria-disabled','true');r.appendChild(b)});
c.appendChild(r);c.appendChild(dl);var s=E('div','rt-sp');s.setAttribute('aria-hidden','true');for(var k=0;k<4;k++)s.appendChild(E('i'));c.appendChild(s);p.appendChild(c)}
function met(w){var a=d.querySelector('.mp-chat a.mp-fr[href*="c='+w+'"]');return a?!a.classList.contains('lk'):open(w,1)}
function list(w){var X=W[w],p=frame(w,L(X.n[0],X.n[1]),L('채널 '+X.ch+' · 이야기를 골라요','Canal '+X.ch+' · Temas'),pickCh);var b=E('div','rt-b');
for(var n=1;n<9;n++)(function(n){var T=D[w+n],ok=open(w,n),r=E('button','rt-l'+(ok?'':' lk'));r.type='button';r.appendChild(E('i','',n));var s=E('span','',T.t[K()?0:1]);s.appendChild(E('small','',ok?T.c[K()?0:1]:L('이 챕터 강의 조각 3개를 보면 열려요','Se abre con las 3 clases')));r.appendChild(s);if(g('yoolmi-rt-'+w+n))r.appendChild(E('b','',L('마쳤어요','Hecho')));
if(ok)r.onclick=function(){talk(w,n)};else r.setAttribute('aria-disabled','true');b.appendChild(r)})(n);
var ox=0;try{ox=(JSON.parse(g('yoolmi-ox')||'[]')||[]).filter(function(x){return !x.r&&x.b===w}).length}catch(e){}
var q=E('button','rt-g',L('문법 물어보기','Preguntar gramática')+(ox?L(' · 틀린 문제 '+ox,' · '+ox+' errores'):''));q.type='button';q.onclick=function(){shut();(window.parent.__hlGo||function(u){location.href=u})('Carta.dc.html?c='+w)};b.appendChild(q);p.appendChild(b)}
function talk(w,n){var T=D[w+n],C=CN[cc()],step=0,help=[],log=[],quiet=g('yoolmi-rt-text')==='1';
/* 그 대화의 친구 말이 모두 녹음됐을 때만 소리로 (몇 문장만 소리가 나는 일 없게) */var vo=function(s){return s[2]||(window.hlVo&&window.hlVo.f(s[0].replace('{P}',C[0])))||0};/* 번호가 없어도 녹음표에 있으면 소리로 */var full=T.T.every(function(t){var a=vo;return t[0].every(a)&&t[1].every(function(o){return o[2].every(a)})});var F=function(p){return p.map(function(s){return [s[0].replace('{P}',C[0]),s[1].replace('{P}',C[1]),full&&vo(s)||0]})};
var p0=frame(w,L(W[w].n[0],W[w].n[1]),n+'. '+T.t[K()?0:1],function(){call?shut():list(w)});var b=E('div','rt-b'),a=E('div','rt-a');p0.appendChild(b);R.appendChild(a);
var down=function(){b.scrollTo({top:b.scrollHeight,behavior:'smooth'})};
var note=function(s){if(!help.some(function(x){return x[0]===s[0]}))help.push(s)};
/* 말풍선. 녹음이 다 있는 친구 말만 소리로 먼저, 아니면 글자로 */
function say(p,me,then){var m=E('div','rt-m in'+(me?' me':'')),u=E('div','rt-u'),hid=!me&&!quiet&&p.every(function(s){return s[2]}),els=[];
p.forEach(function(s,i){var e=E('span','rt-s');var draw=function(){e.lang='ko';if(hid){e.innerHTML='';var v=E('span','rt-w');for(var k=0;k<14;k++){var q=E('em');q.style.height=(8+((k*7+i*5+s[0].length)%5)*5)+'px';v.appendChild(q)}e.appendChild(v);e.setAttribute('aria-label',L('다시 듣기','Escuchar otra vez'))}else{e.textContent=s[0];e.removeAttribute('aria-label')}};draw();e.__d=draw;
hold(e,s[1],function(){e.lang='es';e.textContent=s[1]},draw,function(){if(!me)note(s)});
if(s[2])e.addEventListener('click',function(){if(e.__h())return;again(s[2],e)});els.push(e);u.appendChild(e)});
if(hid){var t=E('button','rt-t',L('글자 보기','Ver el texto'));t.type='button';t.onclick=function(){hid=false;els.forEach(function(x){x.__d()});t.remove()};u.appendChild(t)}
m.appendChild(u);b.appendChild(m);log.push([p,me]);down();lamp(!me);
var i=0,fin=function(){busy=false;lamp(0);then&&then()};busy=true;var go=function(){if(i>=p.length)return fin();var s=p[i],e=els[i];i++;if(!quiet&&s[2])play(s[2],e,function(){wait(go,280)});else if(i>=p.length)wait(fin,me?350:500);else go()};wait(go,350)}
function hint(){var i=E('div','rt-i',g('yoolmi-rt-hold')?'':L('문장을 꾹 누르면 스페인어로 보여요','Mantén pulsada una frase para verla en español'));return i}
/* 고르기 */
function opts(q,A,pick){a.innerHTML='';if(q)a.appendChild(q);shuf(A).forEach(function(o){var e=E('button','rt-o',o.k);e.type='button';e.lang='ko';hold(e,o.e,function(){e.lang='es';e.textContent=o.e},function(){e.lang='ko';e.textContent=o.k},function(){put('yoolmi-rt-hold','1')});e.addEventListener('click',function(){if(e.__h()||e.classList.contains('no')||a.__b)return;pick(o,e)});a.appendChild(e)});a.appendChild(hint());a.__b=false;setTimeout(down,60)}
var J=function(p,i){return p.map(function(s){return s[i]}).join(' ')};
function turn(){var t=T.T[step];a.__b=true;a.style.visibility='hidden';say(F(t[0]),false,function(){a.style.visibility='';opts(null,t[1].map(function(o){var x=F(o[1]);return {ok:o[0],p:x,r:F(o[2]),k:J(x,0),e:J(x,1)}}),function(o,e){a.__b=true;hush();
var rep=o.r;if(w==='so'&&n===1&&step===3&&o.ok&&cc()==='MX')rep=F([['아, 다니엘하고 같아요!','¡Ah, igual que Daniel!']]).concat(rep);
if(!o.ok)e.classList.add('no');say(o.p,true,function(){say(rep,false,function(){if(o.ok){step++;if(step<4)turn();else last()}else{a.__b=false;if(e.isConnected)e.classList.add('no');down()}})})})})}
function last(){a.style.visibility='';var q=E('div','rt-q',T.q[0]);hold(q,T.q[1],function(){q.textContent=T.q[1]},function(){q.textContent=T.q[0]});opts(q,T.a.map(function(x,i){return {k:x[0],e:x[1],ok:!i}}),function(o,e){if(!o.ok){e.classList.add('no');var h=a.querySelector('.rt-i');h.textContent=L('앞에서 들은 말을 다시 떠올려 봐요','Recuerda lo que escuchaste antes');return}a.__b=true;e.classList.add('ok');put('yoolmi-rt-'+w+n,'1');wait(end,900)})}
function end(){hush();lamp(0);b.innerHTML='';a.innerHTML='';a.__b=false;
var row=function(s,me){var m=E('div','rt-m'+(me?' me':'')),u=E('div','rt-u');s.forEach(function(x){var k=E('span','rt-s',x[0]);k.lang='ko';if(x[2])k.addEventListener('click',function(){hush();play(x[2],k)});u.appendChild(k);var e=E('span','rt-e',x[1]);e.lang='es';e.style.display='block';u.appendChild(e)});m.appendChild(u);b.appendChild(m)};
if(help.length){b.appendChild(E('div','rt-z',L('스페인어로 본 문장, 한 번 더','Frases que viste en español, una vez más')));row(help,false)}
b.appendChild(E('div','rt-z',L('오늘 나눈 대화','La conversación de hoy')));log.forEach(function(x){row(x[0],x[1])});b.scrollTop=0;
var k=E('button','rt-go',L('마치기','Terminar'));k.type='button';k.onclick=function(){call?shut():list(w)};a.appendChild(k);
var h=help.filter(function(x){return x[2]}),i=0,nx=function(){if(i<h.length)play(h[i++][2],null,function(){wait(nx,500)})};if(!quiet)wait(nx,600)}
/* 소리를 못 켜는 곳: 처음부터 글자로 (녹음이 있는 대화에서만 보임) */
if(full){var z=E('button','rt-t',quiet?L('소리로 듣기','Con sonido'):L('글자로 하기','Sin sonido'));z.type='button';z.style.margin='0';z.onclick=function(){quiet=!quiet;put('yoolmi-rt-text',quiet?'1':'0');talk(w,n)};R.firstChild.insertBefore(z,R.firstChild.lastChild)}
turn()}
window.__radioOpen=open;window.__radioCall=function(w,n,done){if(R)return;put('yoolmi-chatok-'+w,'1');var o=d.querySelector('.mp-chat a.mp-fr[href*="c='+w+'"]');o&&o.classList.remove('nw');call=done||function(){};talk(w,n)};window.__radio=list;window.__radioOn=start;window.__radioD=D;
/* 2026-12-27 사장님: 새 친구는 무전으로 찾아옴. 모르는 무전 → 응답하기 → 얼굴 · 이름 → 첫 대화로 */
window.__rtCall=function(w,both,done){if(R)return false;var X=W[w],nm=L(X.n[0],X.n[1]),end=function(){put('yoolmi-meet-'+w,'1');if(both)put('yoolmi-meet-so','1');put('yoolmi-chatok-'+w,'1');/* 방금 온 첫 무전이 맵에서 또 울리지 않게 */var o=(g('yoolmi-rt-rung')||'').split(',').filter(function(x){return x&&x!=='-'});if(o.indexOf(w+'1')<0)put('yoolmi-rt-rung',o.concat(w+'1').join(','));done&&done()};
var p=frame('',L('모르는 무전이 왔어요','Una llamada desconocida'),L('누굴까요?','¿Quién será?'),function(){end();shut()},true);lamp(1);
var c=E('div','rt-ld rt-in'),v=E('div');for(var i=0;i<3;i++)v.appendChild(E('u'));var m=E('img');m.src='media/radio-icon-call.webp';m.alt='';v.appendChild(m);c.appendChild(v);c.appendChild(E('b','',L('치익… 거기 누구 있어요?','Bzz… ¿Hay alguien ahí?')));p.appendChild(c);
var a=E('div','rt-a'),k=E('button','rt-go',L('응답하기','Responder')),z=E('button','rt-g',L('나중에 할게요','Más tarde'));k.type=z.type='button';z.style.margin='6px auto 0';z.onclick=function(){end();shut()};a.appendChild(k);a.appendChild(z);R.appendChild(a);
k.onclick=function(){end();var p=frame(w,nm,L('채널 '+X.ch+' · 새 친구','Canal '+X.ch+' · Nueva amistad'),function(){shut()},true);lamp(1);var c=E('div','rt-ld rt-in'),f=E('div','rt-ch'),q=E('span'),m=E('img');m.src=X.av;m.dataset.w=w;m.alt='';q.appendChild(m);f.appendChild(q);f.appendChild(d.createTextNode(nm));f.appendChild(E('small','',L(X.d[0],X.d[1])));c.appendChild(f);p.appendChild(c);
var go=function(){if(!R||!c.isConnected)return;R.onclick=null;call=function(){};talk(w,1)};wait(go,2600);setTimeout(function(){if(R&&c.isConnected)R.onclick=function(e){if(!e.target.closest('.rt-x'))go()}},500)};return true};
d.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('.mp-chat summary'):null;if(!a)return;e.preventDefault();e.stopPropagation();if(!R)start()},true);
setInterval(function(){if(au&&(d.hidden||!(window.innerWidth>0)))hush()},700)})();

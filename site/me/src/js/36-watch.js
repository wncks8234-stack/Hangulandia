/* ---------- 영상에서 멈춤 · 건너뜀 · 나간 순간 (2027-01-02 사장님: 어디서 멈추고 지루해하는지) ----------
   강의 번호와 영상 시각(초)만 서버 watch_log로. 흐름 기록(36-flow.js)과 같은 규칙: FL.ok(실제 주소 · 추적 거부 아님) · 관리자와 시험 계정 기기(yl-noflow) 빼기 · 이름과 IP 없음 · 90일 뒤 지움.
   서버 스위치(app_config의 watch_log)가 켜진 때만 보냄. pause 3초 넘게 멈춤 · skip 8초 넘게 앞으로 · out 나감 · end 조각이나 강의 끝에서 나감.
   나갔다가 10분 안에 이어 본 것은 서버가 합계에서 뺌(watch_daily). 부르는 곳은 22-video-player.js의 hookProgress */
var WX={on:0,L:null,f:null,t:-1,at:0,op:0,st:0,pl:false,ed:null,pz:0,sk:null,skt:0,q:[],tm:0,iv:0};/* on: 0 아직 안 물음 · 1 묻는 중 · 2 켜짐 · 3 꺼짐 */
function wxNo(){return !FL.ok||!S||!!S.admin||flNo();}
function wxAsk(){if(WX.on)return;if(FL.t){WX.on=2;return;}WX.on=1;
  fetch(SB+'/rest/v1/app_config?select=value&key=eq.watch_log',{headers:{apikey:KEY}}).then(function(r){return r.json();}).then(function(a){WX.on=a&&a[0]&&a[0].value===true?2:3;if(WX.on===3)WX.q=[];else if(WX.q.length)wxSend();}).catch(function(){WX.on=0;});}
function wxOpen(L,f){wxLeave();WX.L=null;if(wxNo())return;wxAsk();WX.L=L;WX.f=f;WX.t=-1;WX.op=Date.now();WX.st=0;WX.pl=false;WX.ed=null;WX.sk=null;
  if(!WX.iv)WX.iv=setInterval(function(){if(WX.L&&!WX.f.isConnected){wxLeave();WX.L=null;}if(!WX.L){clearInterval(WX.iv);WX.iv=0;}},4000);/* 다른 화면으로 가서 영상 칸이 없어짐 */}
function wxMine(L){return !!WX.L&&WX.L.id===L.id&&!wxNo();}
/* 조각이나 강의가 끝나는 자리: 여기서 멈추거나 나간 것은 지루해서가 아님 */
function wxEdge(t){var L=WX.L,P=ptOf(L.id);return !!(L.duration&&t>=L.duration-5)||!!P&&(P.parts||[]).some(function(p){return Math.abs(t-p.e)<=3;});}
function wxPut(k,s,e){if(WX.on===3)return;var r={k:k,v:WX.L.id,s:Math.floor(s),w:WX.st?Math.min(86400,Math.round((Date.now()-WX.st)/1000)):0};if(e!==undefined)r.e=Math.floor(e);WX.q.push(r);if(WX.q.length>40)WX.q.shift();if(!WX.tm)WX.tm=setTimeout(wxSend,5000);}
function wxPlay(L){if(!wxMine(L))return;clearTimeout(WX.pz);WX.pz=0;WX.pl=true;WX.ed=null;WX.at=Date.now();if(!WX.st)WX.st=WX.at;}
function wxTick(L,t){if(!wxMine(L))return;var n=Date.now(),d=t-WX.t,el=WX.pl?(n-WX.at)/1000:0;if(WX.pl&&!WX.st)WX.st=n;
  /* 흐른 시간보다 훨씬 앞으로 가면 건너뛴 것(2배속까지는 보통 재생). 막대를 여러 번 끌면 3초 동안 하나로 모음. 처음 3초는 보던 곳부터 이어 여는 중 */
  if(WX.t>=0&&WX.st&&n-WX.op>3000){if(d>el*2+3){if(!WX.sk)WX.sk={a:WX.t,b:t};else WX.sk.b=t;clearTimeout(WX.skt);WX.skt=setTimeout(wxSkip,3000);}else if(d<-3&&WX.sk)WX.sk.b=t;}
  WX.t=t;WX.at=n;}
function wxSkip(){clearTimeout(WX.skt);var k=WX.sk;WX.sk=null;if(k&&WX.L&&!wxNo()&&k.b-k.a>=8&&!wxEdge(k.a))wxPut('skip',k.a,k.b);}
function wxPause(L){if(!wxMine(L))return;WX.pl=false;var t=WX.t;if(t<0)return;if(wxEdge(t))WX.ed=t;if(document.hidden){wxLeave();return;}
  clearTimeout(WX.pz);WX.pz=setTimeout(function(){WX.pz=0;if(!WX.pl&&WX.L===L&&WX.st&&!wxEdge(t)&&Math.abs(WX.t-t)<3)wxPut('pause',t);},3000);}
function wxLeave(){clearTimeout(WX.pz);WX.pz=0;if(!WX.L||!WX.st||WX.t<0||wxNo())return;if(WX.sk)wxSkip();
  var t=WX.ed===null?WX.t:WX.ed;wxPut(wxEdge(t)?'end':'out',t);WX.st=0;wxSend();}
function wxSend(){clearTimeout(WX.tm);WX.tm=0;if(!WX.q.length||WX.on<2)return;if(WX.on===3||wxNo()){WX.q=[];return;}
  var ev=WX.q.splice(0,20),a=store();if(WX.q.length)WX.tm=setTimeout(wxSend,500);if(FL.t){window.__ylwx=(window.__ylwx||[]).concat(ev);return;}if(!a)return;
  if(a.exp-Date.now()<5000)token().then(function(at){wxPost(ev,at);}).catch(function(){});else wxPost(ev,a.at);}
function wxPost(ev,at){fetch(SB+'/rest/v1/rpc/watch_log_add',{method:'POST',keepalive:true,headers:{apikey:KEY,Authorization:'Bearer '+at,'Content-Type':'application/json'},body:JSON.stringify({p_ev:ev})}).then(function(r){return r.ok?r.json():undefined;}).then(function(x){if(x===false)try{localStorage.setItem('yl-noflow','1');}catch(e){}else if(x===null)WX.on=3;}).catch(function(){});}
/* 가려질 때: 컴퓨터에서 다른 탭을 보며 듣는 것은 나간 것이 아님. 휴대폰은 가려지면 영상이 멈춤 */
document.addEventListener('visibilitychange',function(){if(document.hidden){if(!WX.pl||window.matchMedia('(pointer:coarse)').matches)wxLeave();else wxSend();}});window.addEventListener('pagehide',wxLeave);


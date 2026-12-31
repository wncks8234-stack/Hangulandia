function ofLoad(){if(OF.rep||OF.busy)return;OF.busy=true;(DEMO?Promise.resolve(OFDEMO):rpc('admin_agent_reports',{})).then(function(r){OF.rep=r||[];OF.busy=false;if(/^#\/?admin/.test(location.hash)&&AD.tab==='of')route();}).catch(function(){OF.rep=[];OF.busy=false;});}
function ofLast(k){var r=(OF.rep||[]).filter(function(x){return x.agent===OFK[k];});return r[0]||null;}
function ofStats(){
  var L=(AD.list||[]).filter(function(x){return !x.staff;}),now=Date.now(),D=86400000;
  var act=L.filter(function(x){return LVS.some(function(l){return adOpen(x,l);});});
  return {all:L.length,act:act.length,nw:L.filter(function(x){return x.joined&&now-new Date(x.joined)<7*D;}).length,
    away:act.filter(function(x){return !x.last_seen||now-new Date(x.last_seen)>7*D;}).length,
    soon:act.filter(function(x){return LVS.some(function(l){var v=x.levels&&x.levels[l];return v&&v.ends_at&&new Date(v.ends_at)-now>0&&new Date(v.ends_at)-now<7*D;});}).length};
}
function ofInfo(k){
  var r=ofLast(k),st=ofStats();
  if(k==='ym'){var a=[];if(st.nw)a.push('이번 주에 새 학생이 '+st.nw+'명 왔어요.');if(st.away)a.push('이용 중인데 일주일 넘게 안 온 학생이 '+st.away+'명이에요.');if(st.soon)a.push('7일 안에 이용이 끝나는 학생이 '+st.soon+'명이에요.');
    var lines=(r?r.lines:[]).concat(a);return {lines:lines.length?lines:['오늘은 챙길 일이 없어요.'],status:r?r.status:(a.length?'warn':'ok'),at:r&&r.at,ask:r?r.ask:[],
      notes:[['새 학생',st.nw],['이용 중',st.act],['쉬는 중',st.away],['곧 끝남',st.soon]]};}
  if(!r)return {lines:['아직 점검 보고가 없어요. 첫 점검이 끝나면 여기에 보여요.'],status:'ok',at:null,ask:[],notes:[['점검','-'],['주의','-'],['고칠 것','-'],['물어볼 것','-']]};
  var nt=(r.notes||[]).slice(0,4).map(function(x){return [x.t,x.n];});while(nt.length<4)nt.push(['','']);
  return {lines:r.lines.length?r.lines:['괜찮아요. 이상 없어요.'],status:r.status,at:r.at,ask:r.ask||[],notes:nt};
}
function ofChar(k,pose,cx,by,extra,big,w){var A=OFA[k];w=w||A.w*A.s;var im='<img src="'+IMG+A.img+'-'+pose+'.webp" alt="" draggable="false">';return big===false?'<span class="of-ch" style="'+ofPos(cx,by,w)+'">'+im+'</span>':'<button class="of-ch'+(extra||'')+'" data-ofc="'+k+'" aria-label="'+A.n+' 보고 듣기" style="'+ofPos(cx,by,w)+'">'+im+'</button>';}
/* 의자에 앉은 그림(sm = 회의실 의자, sd = 자기 책상 의자): 방 의자 자리에 덮어 앉혀요. [가운데 x, 의자 다리 끝 y, 폭] (방 1202×798 기준) */
var OFS={sm:{ym:[410,505,140],ts:[800,505,140],ct:[792,698,168]},sd:{ym:[886,533,158],ts:[836,538,160],ct:[862,562,166]}};
function ofBoard(rm,notes){var b=OFR[rm].bd,C=['#FFF3B8','#E3F0D6','#FBDDE2','#DDEBF7'];
  return '<div class="of-bd" style="left:'+b[0]+'%;top:'+b[1]+'%;width:'+b[2]+'%;height:'+b[3]+'%">'+notes.map(function(n,i){return '<span class="of-nt" style="background:'+C[i]+'"><b>'+esc(String(n[1]))+'</b><small>'+esc(n[0])+'</small></span>';}).join('')+'</div>';}
function ofWhen(at){if(!at)return '';var d=new Date(at);return (d.getMonth()+1)+'/'+d.getDate()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
function ofScene(rm,big){
  var h='<img class="of-rm" src="'+IMG+'rm-'+rm+'.webp" alt="" draggable="false">';
  if(rm==='mt'){
    if(OF.meet){var sp=ofSpeaker();h+=['ym','ts','ct'].map(function(k){var p=OFS.sm[k];return ofChar(k,'sm',p[0],p[1],(OF.say===k||sp===k)?' on talk':'',big,p[2]);}).join('');
      h+='<span class="of-seat" style="left:'+(330/OFW*100)+'%;top:'+(560/OFH*100)+'%">사장님 자리</span>';}
    var bad=['ym','ts','ct'].map(function(k){var i=ofInfo(k);return [OFA[k].n,i.status==='ok'?'괜찮음':i.status==='warn'?'주의':'고칠 것'];});
    h+=ofBoard('mt',bad);
  }else{
    var i=ofInfo(rm),A=OFA[rm],speak=OF.say===rm,quiet=i.status==='ok';
    h+=ofBoard(rm,i.notes);
    if(speak)h+=ofChar(rm,2,600,690,' on',big);else if(quiet)h+=ofChar(rm,4,560,640,'',big);else{var q=OFS.sd[rm];h+=ofChar(rm,'sd',q[0],q[1],'',big,q[2]);}
  }
  return h;
}
function ofBubble(k){var i=ofInfo(k),A=OFA[k];
  return '<div class="of-bb" role="status" style="--c:'+A.c+'"><span class="of-who"><img src="'+IMG+A.img+'-3.webp" alt=""><b>'+A.n+'</b><small>'+A.job+(i.at?' · '+ofWhen(i.at)+' 점검':'')+'</small><em class="of-st '+i.status+'">'+(i.status==='ok'?'괜찮음':i.status==='warn'?'주의':'고칠 것')+'</em></span>'+
    '<ul>'+i.lines.slice(0,6).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>'+
    (i.ask&&i.ask.length?'<p class="of-ask"><b>사장님 결정이 필요해요</b>'+i.ask.slice(0,3).map(function(x){return '<span>'+esc(x)+'</span>';}).join('')+'</p>':'')+'</div>';}

/* 아침 보고 회의: agent='meeting' 보고의 lines를 "반장: …", "토순이: …", "고양이: …" 대본으로 읽어 한 줄씩 보여 줘요. 없으면 셋의 최신 보고 첫 줄로 만들어요. */
var OFT={step:0,timer:null};
var OFSP={'반장':'ym','율미':'ym','토순이':'ts','고양이':'ct'};
function ofMeetScript(){
  var m=(OF.rep||[]).filter(function(x){return x.agent==='meeting';})[0],out=[];
  if(m){(m.lines||[]).forEach(function(l){var t=String(l),mm=t.match(/^\s*(반장|율미|토순이|고양이)\s*[:：]\s*(.+)$/);out.push(mm?{k:OFSP[mm[1]],t:mm[2]}:{k:'',t:t});});return {at:m.at,lines:out,ask:m.ask||[]};}
  var ask=[];['ts','ct','ym'].forEach(function(k){var i=ofInfo(k);out.push({k:k,t:i.lines[0]});ask=ask.concat(i.ask||[]);});
  out.push({k:'ym',t:'오늘은 여기까지예요. 결정이 필요한 건 아래에 모아 뒀어요.'});return {at:null,lines:out,ask:ask};
}
function ofMeetStart(){clearInterval(OFT.timer);OFT.step=1;OFT.timer=setInterval(function(){var n=ofMeetScript().lines.length;if(!OF.meet||OFT.step>=n){clearInterval(OFT.timer);OFT.timer=null;if(OF.meet)route();return;}OFT.step++;if(/^#\/?admin/.test(location.hash)&&AD.tab==='of'&&!OFX.on)route();},1900);}
function ofMeetTalk(){
  var S=ofMeetScript(),n=Math.min(OFT.step||1,S.lines.length),done=n>=S.lines.length;
  var rows=S.lines.slice(0,n).map(function(l,i){var A=OFA[l.k];return '<li class="of-ml'+(i===n-1&&!done?' now':'')+'" style="--c:'+(A?A.c:'#E7D3B8')+'">'+(A?'<img src="'+IMG+A.img+'-3.webp" alt=""><b>'+A.n+'</b>':'')+'<span>'+esc(l.t)+'</span></li>';}).join('');
  return '<div class="of-talk"><p class="of-mh sm">'+(S.at?ofWhen(S.at)+' 아침 보고 회의':'오늘 보고로 만든 회의')+(done?'':' · <button class="lk" data-ofms="1">전부 보기</button>')+'</p><ol class="of-meet" aria-live="polite">'+rows+'</ol>'+
    (done?((S.ask||[]).length?'<div class="of-bb" style="--c:#F6C9A0"><b>사장님 결정이 필요해요</b><ul>'+S.ask.slice(0,5).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></div>':'')+'<p class="sm of-mt2">직접 이야기하고 싶으시면 채팅에서 "소집"이라고 해 주세요. 셋이 바로 회의해요.</p>':'')+'</div>';
}
function ofSpeaker(){if(!OF.meet)return '';var S=ofMeetScript(),n=Math.min(OFT.step||1,S.lines.length);return n<S.lines.length||OFT.timer?(S.lines[n-1]||{}).k:'';}
/* 2026-12-24 밤 율미: '오늘 보고 한눈에' 판. 세 사람 칸(상태 · 핵심 한 줄 · 숫자 4개 · 최근 점검 점) + 토순이 흐름 8칸 + 사장님이 정할 것(같은 질문은 합침) + 회의 정리 한 줄 */
var OFB={ym:'yoolmi',ts:'tosuni',ct:'cat'};
function ofbTok(x){return String(x||'').replace(/[^가-힣A-Za-z0-9 ]/g,' ').split(/\s+/).filter(function(w){return w.length>1;});}
function ofbSame(a,b){var A=ofbTok(a),B=ofbTok(b);if(!A.length||!B.length)return false;var n=0;A.forEach(function(w){if(B.some(function(v){return v.indexOf(w)===0||w.indexOf(v)===0;}))n++;});return n/Math.min(A.length,B.length)>=0.5;}
function ofbAgo(at){if(!at)return '';var m=Math.round((Date.now()-new Date(at))/6e4);return m<60?m+'분 전':m<1440?Math.round(m/60)+'시간 전':Math.round(m/1440)+'일 전';}
function vOfBoard(){
  var R=OF.rep;if(!R)return '';
  var last=function(a){return R.filter(function(r){return r.agent===a;})[0];};
  var ST={ok:'괜찮음',warn:'주의',bad:'고칠 것'};
  var cards=['ym','ts','ct'].map(function(k){var a=OFB[k],r=last(a),hist=R.filter(function(x){return x.agent===a;}).slice(0,10).reverse();
    var st=r?r.status:'grey',lines=(r&&r.lines)||[],flow='';
    var fl=lines.filter(function(x){return /^흐름\s*:/.test(x);})[0];
    if(k==='ts'){var cs=fl?(fl.match(/[🟢🟡🔴⚪]/gu)||[]):[];var M={'🟢':'green','🟡':'yellow','🔴':'red','⚪':'grey'};
      flow='<div class="ofb-flow" title="운영 흐름 8칸">'+OPSFLOW.map(function(n,i){var c=cs[i]?M[cs[i]]:'none';return '<i class="'+c+'" title="'+(i+1)+'. '+esc(n.t)+'"></i>';}).join('')+'<small>'+(cs.length?'운영 흐름 8칸':'흐름 8칸은 다음 점검부터')+'</small></div>';}
    var head=lines.filter(function(x){return !/^흐름\s*:/.test(x);})[0]||'아직 보고가 없어요';
    var notes=((r&&r.notes)||[]).slice(0,4).map(function(n){return '<div><b>'+esc(String(n.n))+'</b><small>'+esc(n.t)+'</small></div>';}).join('');
    var dots='<div class="ofb-h" aria-label="최근 점검 '+hist.length+'번">'+hist.map(function(x){return '<i class="'+x.status+'" title="'+adDate(x.at)+' '+(ST[x.status]||'')+'"></i>';}).join('')+'<small>최근 '+hist.length+'번</small></div>';
    return '<button class="ofb-c" data-ofr="'+k+'"><span class="ofb-t"><i class="of-dot '+st+'"></i><b>'+OFA[k].n+'</b><small>'+OFA[k].job+' · '+(r?ofbAgo(r.at):'')+'</small><em class="'+st+'">'+(ST[st]||'')+'</em></span>'+
      '<span class="ofb-l">'+esc(head)+'</span>'+(notes?'<span class="ofb-n">'+notes+'</span>':'')+flow+dots+'</button>';}).join('');
  // 사장님이 정할 것: 최근 보고(사람마다 마지막 것 + 회의)에서 모아서 같은 질문은 합쳐요
  var srcs=['yoolmi','tosuni','cat','meeting'].map(last).filter(Boolean),asks=[];
  var WHO={yoolmi:'반장',tosuni:'토순이',cat:'고양이',meeting:'회의'};
  srcs.forEach(function(r){(r.ask||[]).forEach(function(q){var hit=asks.filter(function(x){return ofbSame(x.q,q);})[0];if(hit){if(hit.who.indexOf(WHO[r.agent])<0)hit.who.push(WHO[r.agent]);}else asks.push({q:q,who:[WHO[r.agent]]});});});
  asks.sort(function(a,b){return b.who.length-a.who.length;});
  var ask=asks.length?'<div class="ofb-a"><h3>사장님이 정할 것 <small>'+asks.length+'개</small></h3><ol>'+asks.slice(0,6).map(function(x){return '<li>'+esc(x.q)+'<small>'+x.who.join(' · ')+(x.who.length>1?' 같이 물음':'')+'</small></li>';}).join('')+'</ol></div>':'';
  var mt=last('meeting'),sum='';
  if(mt&&mt.lines&&mt.lines.length){var z=mt.lines.slice().reverse().filter(function(x){return /^(반장|율미)\s*:/.test(x);})[0]||mt.lines[mt.lines.length-1];sum='<p class="ofb-m"><b>회의 정리</b><span>'+esc(z.replace(/^(반장|율미)\s*:\s*/,''))+'</span><small>'+ofbAgo(mt.at)+'</small></p>';}
  return '<section class="ofb" aria-label="오늘 보고 한눈에"><h2 class="adh" style="margin-top:0">오늘 보고 한눈에</h2>'+sum+'<div class="ofb-g">'+cards+'</div>'+ask+'</section>';
}
function vAdOffice(){
  if(OFX.on)return vOfArc();
  ofLoad();var rm=OF.room,R=OFR[rm];
  var tiles=['mt','ym','ts','ct'].filter(function(x){return x!==rm;}).map(function(x){var lab=x==='mt'?'회의실':OFA[x].n;var st=x==='mt'?'':ofInfo(x).status;
    return '<button class="of-tile" data-ofr="'+x+'" style="view-transition-name:of-'+x+'"><span class="of-mini">'+ofScene(x,false)+'</span><span class="of-lab">'+(st?'<i class="of-dot '+st+'"></i>':'')+lab+'</span></button>';}).join('');
  var talk='';
  if(rm==='mt'){
    talk=OF.meet?ofMeetTalk():'<p class="of-call"><button class="pill" data-ofm="1">소집하기</button><span class="sm">반장 · 토순이 · 고양이가 아침 보고 회의를 들려줘요</span></p>';
  }else talk='<div class="of-talk">'+(OF.say===rm?ofBubble(rm):'<p class="sm">'+OFA[rm].n+'를 누르면 오늘 보고를 들려줘요</p>')+'</div>';
  return vOfBoard()+'<section class="of" aria-label="오피스"><div class="of-hd"><b class="hand">'+R.n+'</b>'+(rm==='mt'&&OF.meet?'<button class="lk" data-ofm="0">회의 끝내기</button>':'')+'</div>'+
    '<div class="of-sc" style="view-transition-name:of-'+rm+'">'+ofScene(rm,true)+'</div>'+talk+
    '<div class="of-tiles" role="tablist" aria-label="다른 방">'+tiles+'</div><p class="of-arl"><button class="lk" data-ofx="1">보고 기록 보기</button></p></section>';
}

/* 보고 기록(아카이브) */
var OFDEMO=[{id:4,agent:'meeting',at:new Date().toISOString(),status:'warn',lines:['토순이: 서버는 괜찮아요. 오류는 시험 계정에서만 났어요.','고양이: 그런데 강의실 제목이 작은 폰에서 잘려요. 스페인어가 더 심해요.','반장: 학생이 매일 보는 곳이니 오늘 먼저 고쳐요.','고양이: 홈페이지 버튼 그림자도 있어요. 홈페이지라 사장님 허락이 필요해요.','토순이: 배포는 고친 뒤 한 번에 하면 돼요.'],notes:[],ask:['홈페이지 버튼 그림자를 지울까요?']},{id:3,agent:'cat',at:new Date().toISOString(),status:'warn',lines:['홈페이지 버튼에 그림자가 있어요.','강의실 제목이 작은 폰에서 잘려요.'],notes:[{t:'찍은 화면',n:100},{t:'걸린 화면',n:30}],ask:['홈페이지 버튼 그림자를 지울까요?']},{id:2,agent:'tosuni',at:new Date(Date.now()-3e6).toISOString(),status:'ok',lines:['서버 정상, DB 15MB.'],notes:[],ask:[]},{id:1,agent:'yoolmi',at:new Date(Date.now()-864e5).toISOString(),status:'ok',lines:['오늘은 챙길 일이 없어요.'],notes:[],ask:[]}];
var OFX={on:false,ag:'',mon:'',months:null,list:null,busy:false,open:{},ed:null,del:null,gone:{},err:''};
var OFN={yoolmi:['ym','반장'],tosuni:['ts','토순이'],cat:['ct','고양이'],meeting:['mt','회의']};
function ofMonKey(d){d=d?new Date(d):new Date();var k=new Date(d.getTime()+9*3600e3);return k.getUTCFullYear()+'-'+String(k.getUTCMonth()+1).padStart(2,'0');}
function ofMonName(m){var p=m.split('-');return p[0]+'년 '+(+p[1])+'월';}
function ofArcLoad(){if(OFX.busy)return;OFX.busy=true;OFX.err='';
  var dm=function(){var L=OFDEMO,ms={};L.forEach(function(x){var k=ofMonKey(x.at);ms[k]=(ms[k]||0)+1;});return [Object.keys(ms).sort().reverse().map(function(k){return {m:k,n:ms[k]};}),L.filter(function(x){return ofMonKey(x.at)===OFX.mon&&(!OFX.ag||x.agent===OFX.ag);})];};
  if(DEMO&&!OFX.mon)OFX.mon=ofMonKey();
  var go=DEMO?Promise.resolve(dm()):rpc('admin_agent_report_months',{}).then(function(ms){ms=ms||[];if(!OFX.mon)OFX.mon=(ms[0]&&ms[0].m)||ofMonKey();return Promise.all([ms,rpc('admin_agent_reports_month',{p_month:OFX.mon,p_agent:OFX.ag||null})]);});
  go.then(function(r){OFX.months=r[0];OFX.list=r[1]||[];OFX.busy=false;route();}).catch(function(){OFX.list=[];OFX.months=OFX.months||[];OFX.busy=false;OFX.err='불러오지 못했어요. 새로고침해 주세요.';route();});}
function ofSave(id,form){var f=new FormData(form),lines=String(f.get('lines')||'').split('\n').map(function(x){return x.trim();}).filter(Boolean),ask=String(f.get('ask')||'').split('\n').map(function(x){return x.trim();}).filter(Boolean),st=f.get('status');
  var P={status:st,lines:lines,ask:ask};
  (DEMO?Promise.resolve(true):rpc('admin_agent_report_edit',{p_id:+id,p:P})).then(function(){(OFX.list||[]).forEach(function(r){if(String(r.id)===String(id)){r.status=st;r.lines=lines;r.ask=ask;r.edited_at=new Date().toISOString();}});OFX.ed=null;OF.rep=null;route();}).catch(function(){OFX.err='저장하지 못했어요. 다시 해 주세요.';route();});}
function ofDel(id,back){(DEMO?Promise.resolve(true):rpc('admin_agent_report_remove',{p_id:+id,p_back:!!back})).then(function(){OFX.del=null;OF.rep=null;
  if(back){delete OFX.gone[id];OFX.list=null;OFX.months=null;}else{OFX.gone[id]=1;(OFX.months||[]).forEach(function(m){if(m.m===OFX.mon)m.n=Math.max(0,m.n-1);});}route();}).catch(function(){OFX.err=back?'되살리지 못했어요. 다시 해 주세요.':'지우지 못했어요. 다시 해 주세요.';route();});}
function vOfArc(){
  if(OFX.list===null)ofArcLoad();
  var ms=OFX.months||[],cur=OFX.mon||ofMonKey();
  var mons=(ms.length?ms:[{m:cur,n:0}]).map(function(x){return '<button class="of-fc'+(x.m===cur?' on':'')+'" data-ofxmo="'+x.m+'">'+ofMonName(x.m)+' <small>'+x.n+'</small></button>';}).join('');
  var chips=[['','전체'],['yoolmi','반장'],['tosuni','토순이'],['cat','고양이'],['meeting','회의']].map(function(c){return '<button class="of-fc sm'+(OFX.ag===c[0]?' on':'')+'" data-ofxa="'+c[0]+'">'+c[1]+'</button>';}).join('');
  var L=OFX.list||[],day='',h='';
  L.forEach(function(r){var d=new Date(r.at),k=(d.getMonth()+1)+'월 '+d.getDate()+'일';if(k!==day){day=k;h+='<h3 class="of-day">'+k+'</h3>';}
    var n=OFN[r.agent]||['mt',r.agent],img=n[0]==='mt'?'<i class="of-mt">회의</i>':'<img src="'+IMG+n[0]+'-3.webp" alt="">',id=String(r.id),op=!!OFX.open[id],ln=r.lines||[],ak=r.ask||[];
    var head='<span class="of-arh">'+img+'<b>'+n[1]+'</b><small>'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+(r.edited_at?' · 고침':'')+'</small><em class="of-st '+r.status+'">'+(r.status==='ok'?'괜찮음':r.status==='warn'?'주의':'고칠 것')+'</em></span>';
    if(OFX.gone[id]){h+='<div class="of-ar gone"><span class="sm">지웠어요.</span> <button class="lk" data-ofxu="'+id+'">되살리기</button></div>';return;}
    if(OFX.ed===id){h+='<form class="of-ar of-ed" data-ofxs="'+id+'">'+head+
      '<label>상태 <select name="status">'+[['ok','괜찮음'],['warn','주의'],['bad','고칠 것']].map(function(o){return '<option value="'+o[0]+'"'+(o[0]===r.status?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></label>'+
      '<label>보고 (한 줄에 하나)<textarea name="lines" rows="'+Math.max(3,ln.length+1)+'">'+esc(ln.join('\n'))+'</textarea></label>'+
      '<label>사장님 결정이 필요한 것 (한 줄에 하나)<textarea name="ask" rows="2">'+esc(ak.join('\n'))+'</textarea></label>'+
      '<span class="of-acts"><button class="pill" type="submit">저장</button><button class="lk" type="button" data-ofxc="1">취소</button></span></form>';return;}
    h+='<div class="of-ar'+(op?' op':'')+'"><button class="of-arb" data-ofxo="'+id+'" aria-expanded="'+op+'">'+head+(op?'':'<span class="of-ar1">'+esc(ln[0]||'')+'</span>')+'</button>'+
      (op?'<ul>'+ln.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>'+(ak.length?'<p class="of-ask"><b>사장님 결정이 필요해요</b>'+ak.map(function(x){return '<span>'+esc(x)+'</span>';}).join('')+'</p>':'')+
        (OFX.del===id?'<p class="of-acts"><span class="sm">이 보고를 지울까요? 나중에 되살릴 수 있어요.</span><button class="lk red" data-ofxd="'+id+'">지우기</button><button class="lk" data-ofxc="1">취소</button></p>'
          :'<p class="of-acts"><button class="lk" data-ofxe="'+id+'">고치기</button><button class="lk" data-ofxq="'+id+'">지우기</button></p>'):'')+'</div>';});
  if(OFX.list===null)h='<p class="sm">불러오는 중…</p>';else if(!L.length)h='<p class="sm">이 달에는 보고가 없어요.</p>';
  return '<section class="of"><div class="of-hd"><b class="hand">보고 기록</b><button class="lk" data-ofx="0">오피스로</button></div>'+
    '<div class="of-fcs" aria-label="달">'+mons+'</div><div class="of-fcs" aria-label="담당">'+chips+'</div>'+(OFX.err?'<p class="err">'+OFX.err+'</p>':'')+h+'</section>';
}
function ofGo(fn){if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.startViewTransition(function(){fn();route();});else{fn();route();}}
function ofClick(el){
  var D=el.dataset;
  if(D.ofx){OFX.on=D.ofx==='1';if(OFX.on){OFX.list=null;OFX.months=null;OFX.ed=OFX.del=null;}route();window.scrollTo(0,0);return;}
  if(D.ofxmo){OFX.mon=D.ofxmo;OFX.list=null;OFX.open={};OFX.ed=OFX.del=null;route();return;}
  if(D.ofxa!==undefined){OFX.ag=D.ofxa;OFX.list=null;OFX.open={};OFX.ed=OFX.del=null;route();return;}
  if(D.ofxo){OFX.open[D.ofxo]=!OFX.open[D.ofxo];OFX.del=null;route();return;}
  if(D.ofxe){OFX.ed=D.ofxe;OFX.del=null;route();return;}
  if(D.ofxq){OFX.del=D.ofxq;route();return;}
  if(D.ofxc){OFX.ed=OFX.del=null;route();return;}
  if(D.ofxd){ofDel(D.ofxd,false);return;}
  if(D.ofxu){ofDel(D.ofxu,true);return;}
  if(el.dataset.ofr){var r=el.dataset.ofr;ofGo(function(){OF.room=r;OF.say='';});return;}
  if(el.dataset.ofms){OFT.step=999;clearInterval(OFT.timer);OFT.timer=null;route();return;}
  if(el.dataset.ofm){var m=el.dataset.ofm==='1';ofGo(function(){OF.meet=m;OF.say='';});if(m)ofMeetStart();else{clearInterval(OFT.timer);OFT.timer=null;}return;}
  if(el.dataset.ofc){var k=el.dataset.ofc;OF.say=OF.say===k?'':k;route();}
}
function vAdPay(T){
  if(AD.pay===null&&!AD.payBusy){AD.payBusy=true;payCfg().then(function(){return Promise.all([rpc('admin_pay_list',{p_limit:30}),rpc('admin_pay_blocked',{p_limit:30}).catch(function(){return [];}),rpc('admin_pay_consents',{p_limit:50}).catch(function(){return [];})]);}).then(function(a){var r=a[0];AD.blk=a[1]||[];AD.cons=a[2]||[];AD.pay=r||[];AD.payBusy=false;if(/^#\/?admin/.test(location.hash))route();}).catch(function(){AD.pay=[];AD.payBusy=false;AD.payErr=1;if(/^#\/?admin/.test(location.hash))route();});}
  var env=PAY.cfg&&PAY.cfg.env,st=env==='live'?'<b class="ok">실제 결제 중</b>':env==='sandbox'?'<b>테스트 모드</b> · 관리자 계정에만 결제창이 떠요':'<b>결제 꺼짐</b> · 학생에게는 "질문하기로 알려 주세요"가 보여요';
  var S5=[['학생','결제 화면에서 구매하기','카드 · PayPal · 애플페이 · 구글페이'],
    ['Paddle','돈을 받아요','영국 회사 · 판매 대행(판매자는 Paddle)'],
    ['우리 서버','결제 알림을 받아요','서명을 확인하고 레벨을 열어요'],
    ['학생','바로 공부 시작','학생 공간 강의 · 교재 · 앱이 함께 열림'],
    ['Paddle','세금을 내고 정산해요','학생 나라에 세금 · 수수료 빼고 사장님께']];
  var flow='<ol class="pyf">'+S5.map(function(s,i){return '<li><span class="pyn">'+(i+1)+'</span><small>'+s[0]+'</small><b>'+s[1]+'</b><span class="sm">'+s[2]+'</span></li>';}).join('')+'</ol>';
  var refund='<p class="pyr"><span>환불</span>paddle.net에서 신청 → Paddle이 정책대로 정하고 결제한 수단으로 돌려줌 → 우리 서버가 그 기간을 자동으로 닫음</p>';
  var M=function(p,tax){var net=p/(1+tax),fee=p*0.05+0.5;return [ (p-net).toFixed(2), fee.toFixed(2), (net-fee).toFixed(2)];};
  var rows=[['한국 학생',0.10],['멕시코 학생',0.16],['아르헨티나 · 스페인 학생',0.21]].map(function(c){var a=M(5,c[1]),b=M(10,c[1]);
    return '<tr><th>'+c[0]+' <small>세금 '+Math.round(c[1]*100)+'%</small></th><td>−'+a[0]+'</td><td>−'+a[1]+'</td><td><b>'+a[2]+'</b></td><td>−'+b[0]+'</td><td>−'+b[1]+'</td><td><b>'+b[2]+'</b></td></tr>';}).join('');
  var money='<div class="pyt"><table><thead><tr><th></th><th colspan="3">씨앗 US$5</th><th colspan="3">새싹 · 꽃잎 US$10</th></tr><tr><th></th><th>세금</th><th>수수료</th><th>받는 돈</th><th>세금</th><th>수수료</th><th>받는 돈</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '<p class="sm">달러 기준(멕시코는 100 · 200페소로 받아서 거의 같아요) · 가격에 세금이 들어 있어요(미국 등은 세금을 따로 붙여요) · 수수료는 건마다 5% + 0.5달러 · 세금은 Paddle이 학생 나라(한국 국세청, 멕시코 SAT 등)에 대신 내요</p>';
  var who='<div class="pyw"><div><h3>자동으로 되는 것</h3><ul><li>결제 확인과 레벨 열기 (씨앗 30일 · 새싹 · 꽃잎 60일)</li><li>레벨마다 산 날부터 따로 세기 (같은 레벨을 다시 사면 이어서)</li><li>끝나기 7일 전부터 무료 늘리기 (강의 · 교재만, 앱은 원래 날에 닫힘)</li><li>환불되면 기간 닫기</li><li>학생 나라 세금 계산 · 신고 · 납부</li></ul></div>'+
    '<div><h3>사장님이 하는 것</h3><ul><li>환불 요청이 오면 Paddle에서 환불 누르기</li><li>정산 받은 돈의 한국 세금 신고 (종합소득세)</li><li>결제가 안 된다는 학생 연락 답하기 (WhatsApp)</li></ul></div></div>';
  var P=AD.pay,list;
  if(P===null)list='<p class="sm">불러오는 중…</p>';
  else if(!P.length)list='<p class="sm">'+(AD.payErr?'불러오지 못했어요. 새로고침해 주세요.':'아직 결제가 없어요.')+'</p>';
  else list='<ul class="adg">'+P.map(function(x){return '<li><span>'+adDate(x.at)+'</span>'+lvName(x.level)+' · US$'+(+x.amount).toFixed(2)+' · '+esc(String(x.email||'').split('@')[0])+(x.env==='sandbox'?' · 테스트':'')+'<small>'+(x.status==='refunded'?'환불됨':x.status==='active'?adKDate(x.ends_at)+'까지':esc(x.status))+'</small></li>';}).join('')+'</ul>';
  var top='<p class="adp">지금 상태: '+st+'</p>';
  if(T==='pay')return top+'<h2 class="adh">결제가 되면</h2>'+flow+refund+'<h2 class="adh">한 건에 받는 돈</h2>'+money+who;
  return top+(AD.blk&&AD.blk.length?'<h2 class="adh">막힌 결제 · 환불해 주세요</h2><p class="sm">결제는 됐지만 살 수 없는 레벨이라 열지 않았어요. Paddle → 거래에서 이 거래를 찾아 환불해 주세요.</p><ul class="adg">'+AD.blk.map(function(x){return '<li><span>'+adDate(x.at)+'</span>'+esc(lvName(x.level||'')||'?')+' · '+esc(String(x.email||'').split('@')[0])+' · '+esc(x.txn_id||'')+(x.env==='sandbox'?' · 테스트':'')+'<small>'+esc(x.why||'')+'</small></li>';}).join('')+'</ul>':'')+'<h2 class="adh">최근 결제</h2>'+list+'<h2 class="adh">약관 동의 기록</h2>'+((AD.cons||[]).length?'<ul class="adg">'+AD.cons.map(function(x){var d=new Date(x.at);return '<li><span>'+adDate(x.at)+' '+d.toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false,timeZone:'Asia/Seoul'})+'</span>'+(x.level==='ALL'?'세 레벨':lvName(x.level))+' '+x.days+'일'+(x.gift?' · 선물':'')+' · '+esc(x.email||'')+'<small>약관 '+esc(x.terms)+' · '+(x.lang==='es'?'스페인어':'한국어')+' 화면 · '+esc(x.txn||'')+'</small></li>';}).join('')+'</ul>':'<p class="sm">아직 없어요. 결제하면 동의한 시각이 여기 남아요.</p>');
}
/* 2026-12-31 12:38 사장님: 레벨은 켜기 · 끄기와 '언제까지' 두 가지만. 켜면 산 날처럼 30 · 60 · 60일(PDAY), 날짜를 바꾸면 바로 저장. 학생을 끌 때만 한 번 더 물음 */
function adPlus(n){var d=new Date(Date.now()+9*3600000);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function adLvRow(x,l){var o=adOpen(x,l),v=x.levels[l],ask=AD.close===x.id+l,n=o?Math.round((Date.parse(kstDay(v.ends_at))-Date.parse(adPlus(0)))/864e5):0;
  return '<div class="adl'+(o?' on':'')+'">'+lvIcon(l,'')+'<div class="adl-t"><b>'+lvName(l)+'</b><small>'+(o?(n>3650?'계속':n?n+'일 남음':'오늘까지'):'꺼짐')+'</small></div>'+
    (ask?'<span class="adl-q"><button class="lk red" data-adset="'+l+'" data-adend="">끄기</button><button class="lk" data-adclose="">취소</button></span>':
      (o?'<input type="date" value="'+adKDate(v.ends_at)+'" min="'+adPlus(0)+'" max="2099-12-31" data-addate="'+l+'" aria-label="'+lvName(l)+' 언제까지">':'')+
      '<button class="adsw" role="switch" aria-checked="'+o+'" aria-label="'+lvName(l)+'" '+(o?(x.role==='admin'?'data-adset="'+l+'" data-adend=""':'data-adclose="'+l+'"'):'data-adset="'+l+'" data-adend="'+adPlus(PDAY[l])+'"')+'></button>')+'</div>';}
var ADDT=0;
document.addEventListener('change',function(e){var i=e.target;if(!i||!i.dataset||!i.dataset.addate||!i.closest('.adl'))return;clearTimeout(ADDT);var u=AD.sel;
  /* 컴퓨터에서 연도를 치는 동안에는 0002년 같은 값이 지나가므로 잠깐 기다렸다가, 오늘 뒤 날짜만 저장 */
  ADDT=setTimeout(function(){var v=i.value;if(!v||v<adPlus(0)||v>'2099-12-31'){toast('오늘부터 2099년까지 고를 수 있어요');return;}if(AD.sel===u)adSet(u,i.dataset.addate,v);},900);});
/* 우리 계정이면 지금 화면에도 바로. 새로 켰을 때는 결제 직후 화면(온보딩)부터 다시 볼 수 있게 이 기기에 표시 */
function adMe(uid){return DEMO?uid==='me':uid===myUid();}
function adOnb(l){try{if(l)localStorage.setItem('yl-adonb',l);var k=localStorage.getItem('yl-adonb');if(!k||!ONB||!mine().some(function(p){return p.level===k;}))return;ONB.ready=false;ONB.seen=mine().length>1;WL.sk=0;}catch(e){}}
function adMine(l,end,fresh){(DEMO?Promise.resolve(null):rpc('my_space')).then(function(j){var ad=S.admin;
    if(j){S=j;S.admin=ad;}else{S.purchases=(S.purchases||[]).filter(function(p){return p.level!==l;});if(end)S.purchases.push({level:l,active:true,starts_at:new Date().toISOString(),ends_at:end+'T14:59:59Z'});S.purchases.sort(function(a,b){return LVORD[b.level]-LVORD[a.level];});S.lessons.forEach(function(x){x.open=x.free||mine().some(function(p){return p.level===x.level;});});}
    PAYC.ld=0;PAYC.d=null;PT.d=null;if(fresh)adOnb(l);else if(!end)try{localStorage.removeItem('yl-adonb');}catch(e){}
    route();}).catch(function(){});}
/* 당근 · 당근 지폐(카페 돈, 12/31 12:42 사장님): 몇 개인지 쓰고 주기 · 빼기 */
function adGive(id,k,n,v,im){return '<form class="adk2" data-adk="'+id+'" data-k="'+k+'"><img src="'+im+'" alt=""><div class="adl-t"><b>'+n+'</b><small>'+(+v||0).toLocaleString('ko')+(k==='c'?'개':'')+'</small></div><input type="number" name="n" min="1" max="99999" inputmode="numeric" placeholder="50" aria-label="'+n+' 수"><button class="lk" type="submit" value="1">주기</button><button class="lk" type="submit" value="-1">빼기</button></form>';}
/* 12/31 12:48 사장님: 강의 · 미션과 상관없이 앱 챕터와 시험을 여는 스위치. 산 레벨 안에서만, 공부 기록은 그대로(서버 student_open) */
function adOp(x,k,n,s){var o=!!(x.open&&x.open[k]);return '<div class="adl"><div class="adl-t"><b>'+n+'</b><small>'+s+'</small></div><button class="adsw" role="switch" aria-checked="'+o+'" aria-label="'+n+'" data-adop="'+k+'" data-adon="'+(o?0:1)+'"></button></div>';}
function adOpen2(uid,k,on){if(AD.sb)return;AD.sb=1;var x=(AD.list||[]).filter(function(y){return y.id===uid;})[0];
  rpc('admin_set_open',{p_user:uid,p_key:k,p_on:on}).then(function(r){AD.sb=0;if(r&&r.ok===false){toast('저장하지 못했어요');return;}
    if(x){x.open=x.open||{};x.open[k]=on;}if(k==='exam'&&adMe(uid))S.exam_open=on;
    toast((k==='ch'?'앱 챕터를 ':'시험을 ')+(on?'열었어요':'원래대로 했어요'));route();adLog(uid);
  }).catch(function(){AD.sb=0;toast(t('netErr'));});}
function adDetail(x){
  var rows=LVS.map(function(l){return adLvRow(x,l);}).join('');
  var log=AD.log===null?'<p class="sm">불러오는 중…</p>':(AD.log.length?'<ul class="adg">'+AD.log.map(function(g){return '<li><span>'+adDate(g.at)+'</span>'+esc(adLogTxt(g))+'<small>'+esc(String(g.by||'').split('@')[0])+'</small></li>';}).join('')+'</ul>':'<p class="sm">아직 기록이 없어요.</p>');
  var bn=AD.bk&&AD.bk.list?AD.bk.list.length:0,c=(AD.lv&&AD.lv.can)||{},can=['SS','GE'].filter(function(l){return c[l];}).map(lvName).join(' · ');
  return '<h1 class="hi hand">'+esc(x.name||String(x.email||'').split('@')[0])+'</h1><p class="adme">'+esc(x.email||'')+'<br>'+[x.country?esc(x.country):'','가입 '+adDate(x.joined),'최근 '+(x.last_seen?adDate(x.last_seen):'-'),'마친 강의 '+x.lessons_done].filter(Boolean).join(' · ')+'</p>'+adApp(x)+(x.role==='admin'&&adMe(x.id)?'<p class="adp ad-me">켜고 끄면 이 계정의 학생 화면이 그대로 바뀌어요. 모두 끄면 결제 전 화면이에요.</p>':'')+'<div class="adls">'+rows+'</div>'+
    adGive(x.id,'c','당근',x.carrots,'/_me/rain/a/carrot.webp')+adGive(x.id,'b','당근 지폐',x.coins,IMG+'nw/bill.webp')+
    '<div class="adls adls2">'+adOp(x,'ch','앱 챕터 모두 열기','강의와 미션을 안 해도 모든 에피소드')+adOp(x,'exam','시험 바로 열기','강의를 다 안 들어도')+'</div><div class="adfs">'+
    (x.staff?'':adF('u2','레벨 허락',AD.lv?(can?can+' 살 수 있어요':'없어요'):'',adLvBox(x)))+
    adF('u4','앱 기록 되돌리기',AD.bk?(bn?'사본 '+bn+'개':'사본 없음'):'',adRescueBox(x))+
    adF('u5','겪은 오류',AD.er?(AD.er.length?AD.er.length+'가지':'없음'):'',adErrBox())+
    adF('u6','변경 기록',AD.log?(AD.log.length?AD.log.length+'건':'없음'):'',log)+'</div>';
}
function adLvBox(x){
  var v=AD.lv;if(x.staff)return '';
  if(!v)return '<p class="sm">불러오는 중…</p>';
  var tt=v.test,u=v.unlocks||{},c=v.can||{};
  var test=tt?'레벨 테스트: <b>'+lvName(tt.best)+'</b> (한글 '+tt.h+'/6 · 생활 표현 '+tt.l+'/7 · 문법 '+tt.g+'/12 · '+tt.tries+'번)':'레벨 테스트: 아직 안 봤어요';
  var row=function(l,on,lbl,off){return '<div class="adlv">'+lvIcon(l,'lvi')+'<div class="adlvt"><b>'+lbl+'</b><small>'+(c[l]?'살 수 있어요':'아직 못 사요')+'</small></div><div class="adlva">'+
    (on?'<button class="chip" data-adul="'+l+'" data-adon="0">'+off+'</button>':'<button class="chip" data-adul="'+l+'" data-adon="1">'+lbl+'</button>')+'</div></div>';};
  return '<p class="adp">'+test+'</p>'+
    row('SS',u.SS&&u.SS.on,'새싹 결제 열기','새싹 허락 취소')+
    row('GE',u.GE&&u.GE.on,'꽃잎 올라가기 합격','꽃잎 합격 취소');
}
function adUnlock(uid,l,on){
  rpc('admin_unlock_level',{p_user:uid,p_level:l,p_on:on,p_note:null}).then(function(r){
    if(r&&r.ok===false){toast('저장하지 못했어요');return;}
    toast(on?(l==='SS'?'새싹 결제를 열었어요':'꽃잎 합격을 기록했어요'):'취소했어요');adLog(uid);
  }).catch(function(){toast(t('netErr'));});
}
function adSet(uid,l,end){var x=(AD.list||[]).filter(function(y){return y.id===uid;})[0],was=!!(x&&adOpen(x,l));
  if(AD.sb)return;AD.sb=1;
  rpc('admin_set_access',{p_user:uid,p_level:l,p_ends:end||null,p_note:null}).then(function(r){AD.sb=0;
    if(r&&r.ok===false){toast('저장하지 못했어요');return;}
    AD.close=null;if(x&&x.levels)x.levels[l]={ends_at:end?end+'T14:59:59Z':null};toast(lvName(l)+(end?(was?' '+end.replace(/-/g,'.')+'까지로 바꿨어요':'을 켰어요'):'을 껐어요'));route();adLoad();adLog(uid);
    if(adMe(uid))adMine(l,end,!!end&&!was);
  }).catch(function(){AD.sb=0;toast(t('netErr'));route();});
}

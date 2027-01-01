/* ---------- 홈 글 (2026-12-23 율미 결정): 관리자 화면에서 쓴 글이 모든 학생 홈에 보여요 ----------
   칸: word 오늘의 한마디 · pick 율미 추천 · now 한국은 지금. 스페인어 필수, 한국어 화면에서 한국어가 없으면 스페인어. */
var HF={d:null,busy:false};
var HFK={word:['율미의 오늘의 한마디','La frase de hoy de Yoolmi'],pick:['율미 추천','Yoolmi recomienda'],now:['한국은 지금','Corea ahora']};
var HFIMG=SB+'/storage/v1/object/public/home-img/';
function hfLoad(){if(HF.busy)return;HF.busy=true;rpc('home_feed').then(function(r){HF.d=r||{};HF.busy=false;if(/^#\/?(home)?$/.test(location.hash)||!location.hash)route();}).catch(function(){HF.d={};HF.busy=false;});}
function hfT(p,k){return lang==='ko'&&p[k+'_ko']?p[k+'_ko']:p[k+'_es'];}
function hfImg(p,cls){return p.img?'<img class="'+cls+'" src="'+esc(/^https:/.test(p.img)?p.img:HFIMG+p.img)+'" alt="" loading="lazy" onerror="this.remove()">':'';}
function hfBody(x){return esc(x||'').replace(/\n/g,'<br>');}
function homeCont(){var m=mine();if(!m.length)return '';var L=contLesson&&contLesson();if(!L)return '';var q=pct(L),ko=lang==='ko';
  return '<a class="hcont" href="#/lesson/'+L.id+'">'+lvIcon(L.level,'hcoi')+'<span><small>'+esc(lvName(L.level))+' · '+esc(t('lessonN',{n:L.no}))+(q&&!L.done?' · '+q+'%':'')+'</small><b>'+esc(title(L))+'</b></span><em>'+(L.done?lc('다시 보기','Repasar'):q?lc('이어 보기','Seguir'):lc('시작','Empezar'))+' →</em></a>';}
function homeFeed(){
  if(!HF.d){hfLoad();return '';}
  var d=HF.d,ko=lang==='ko',h='';
  if(d.word)h+='<section class="hfw">'+(d.word.img?hfImg(d.word,'hfwi'):img('yoolmi-smile','','hfwi'))+'<div><small>'+lc(HFK.word[0],HFK.word[1])+'</small><b class="hand">'+esc(hfT(d.word,'title'))+'</b>'+(hfT(d.word,'body')?'<p>'+hfBody(hfT(d.word,'body'))+'</p>':'')+(d.word.link?'<a class="lk" href="'+esc(d.word.link)+'" target="_blank" rel="noopener">'+lc('더 보기','Ver más')+' →</a>':'')+'</div></section>';
  ['pick','now'].forEach(function(k){var a=d[k]||[];if(!a.length)return;
    h+='<section class="hfs"><h2 class="st">'+lc(HFK[k][0],HFK[k][1])+'</h2><div class="hfc">'+a.map(function(p){var inner=hfImg(p,'hfci')+'<span class="hfct"><b>'+esc(hfT(p,'title'))+'</b>'+(hfT(p,'body')?'<span>'+hfBody(hfT(p,'body'))+'</span>':'')+(p.link?'<em class="lk">'+lc('보러 가기','Ver')+' →</em>':'')+'</span>';
      return p.link?'<a class="hfcard" href="'+esc(p.link)+'" target="_blank" rel="noopener">'+inner+'</a>':'<div class="hfcard">'+inner+'</div>';}).join('')+'</div></section>';});
  return h?'<div class="hf">'+h+'</div>':'';
}
/* 관리자: 홈 탭 */
var HA={list:null,busy:false,ed:null};
function haLoad(){HA.busy=true;rpc('admin_home_list').then(function(r){HA.list=r||[];HA.busy=false;if(/^#\/?admin/.test(location.hash))route();}).catch(function(){HA.list=[];HA.busy=false;});}
function haLocal(iso){if(!iso)return '';var d=new Date(iso),z=function(n){return String(n).padStart(2,'0');};return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'T'+z(d.getHours())+':'+z(d.getMinutes());}
function haStat(p){var n=Date.now(),s=new Date(p.starts_at).getTime(),e=p.ends_at?new Date(p.ends_at).getTime():0;
  return p.hidden?'숨김':s>n?'예약 · '+adDate(p.starts_at):e&&e<=n?'끝남':'학생에게 보이는 중';}
function vAdHome(){
  if(!HA.list&&!HA.busy)haLoad();
  var e=HA.ed||{kind:'word'},KN={word:'오늘의 한마디',pick:'율미 추천',now:'한국은 지금'};
  var h='<p class="sm" style="margin:0 0 14px">여기에 쓴 글은 로그인한 <b>모든 학생의 홈</b>에 보여요. 스페인어는 꼭 쓰고, 한국어는 쓰면 한국어 화면에 나와요(없으면 스페인어). 한마디는 최근 글 1개, 추천 · 한국은 지금은 최근 3개까지 보여요. 고정하면 맨 앞에 와요.</p>';
  h+='<h2 class="adh">'+(e.id?'글 고치기':'새 글 쓰기')+'</h2><form class="hafm" data-haf="1">'+(e.id?'<input type="hidden" name="id" value="'+e.id+'">':'')+
    '<label>칸<select name="kind">'+['word','pick','now'].map(function(k){return '<option value="'+k+'"'+(e.kind===k?' selected':'')+'>'+KN[k]+'</option>';}).join('')+'</select></label>'+
    '<label>제목 (스페인어) *<input name="title_es" required maxlength="120" value="'+esc(e.title_es||'')+'"></label>'+
    '<label>내용 (스페인어)<textarea name="body_es" rows="3" maxlength="1200">'+esc(e.body_es||'')+'</textarea></label>'+
    '<label>제목 (한국어)<input name="title_ko" maxlength="120" value="'+esc(e.title_ko||'')+'"></label>'+
    '<label>내용 (한국어)<textarea name="body_ko" rows="3" maxlength="1200">'+esc(e.body_ko||'')+'</textarea></label>'+
    '<label>링크 (선택, https://…)<input name="link" type="url" placeholder="https://" value="'+esc(e.link||'')+'"></label>'+
    '<div class="haim"><span>그림 (선택)</span>'+(e.img?'<img src="'+esc(/^https:/.test(e.img)?e.img:HFIMG+e.img)+'" alt=""><button type="button" class="lk" data-hai="0">그림 빼기</button>':'')+'<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-hup="1" aria-label="그림 올리기"><input type="hidden" name="img" value="'+esc(e.img||'')+'"></div>'+
    '<div class="hadt"><label>보이기 시작<input type="datetime-local" name="starts_at" value="'+haLocal(e.starts_at)+'"></label><label>끝 (선택)<input type="datetime-local" name="ends_at" value="'+haLocal(e.ends_at)+'"></label></div>'+
    '<p class="sm">시작을 비우면 지금 바로 보여요. 이 기기 시간(한국이면 한국 시간)으로 정해요.</p>'+
    '<div class="hack"><label><input type="checkbox" name="pinned"'+(e.pinned?' checked':'')+'> 맨 앞에 고정</label><label><input type="checkbox" name="hidden"'+(e.hidden?' checked':'')+'> 숨겨 두기</label></div>'+
    '<p class="hago"><button class="pill" type="submit">'+(e.id?'고친 내용 저장':'올리기')+'</button>'+(e.id?' <button type="button" class="lk" data-hae="">새 글 쓰기로</button>':'')+'</p></form>';
  h+='<h2 class="adh">올린 글</h2>';
  if(!HA.list)return h+'<p class="sm">불러오는 중…</p>';
  if(!HA.list.length)return h+'<p class="sm">아직 올린 글이 없어요.</p>';
  h+='<ul class="hal">'+HA.list.map(function(p){return '<li>'+hfImg(p,'halim')+'<span class="halt"><small>'+KN[p.kind]+(p.pinned?' · 고정':'')+' · '+haStat(p)+'</small><b>'+esc(p.title_es)+'</b>'+(p.title_ko?'<span>'+esc(p.title_ko)+'</span>':'')+'</span>'+
    '<span class="halb"><button class="lk" data-hae="'+p.id+'">고치기</button><button class="lk" data-hah="'+p.id+'">'+(p.hidden?'보이기':'숨기기')+'</button><button class="lk" data-har="'+p.id+'">지우기</button></span></li>';}).join('')+'</ul>';
  return h;
}
function haSave(f){var g=function(n){return f[n]?f[n].value:'';},toISO=function(v){return v?new Date(v).toISOString():'';};
  var p={id:g('id'),kind:g('kind'),title_es:g('title_es'),body_es:g('body_es'),title_ko:g('title_ko'),body_ko:g('body_ko'),link:g('link').trim(),img:g('img'),starts_at:toISO(g('starts_at')),ends_at:toISO(g('ends_at')),pinned:f.pinned.checked,hidden:f.hidden.checked};
  var isNew=!p.id;rpc('admin_home_save',{p:p}).then(function(r){if(!r||!r.ok){toast({title_es:'스페인어 제목을 써 주세요',link:'링크는 https:// 로 시작해야 해요'}[r&&r.why]||'저장하지 못했어요');return;}
    toast(isNew?'올렸어요. 학생 홈에 보여요':'고쳤어요');HA.ed=null;HF.d=null;haLoad();}).catch(function(){toast(t('netErr'));});}
function haUpload(inp){var fl=inp.files&&inp.files[0];if(!fl)return;if(fl.size>5242880){toast('5MB보다 작은 그림을 올려 주세요');return;}
  var ext=(fl.name.split('.').pop()||'png').toLowerCase().replace(/[^a-z0-9]/g,'')||'png',name=Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;
  toast('그림 올리는 중…');
  token().then(function(at){return fetch(SB+'/storage/v1/object/home-img/'+name,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+at,'Content-Type':fl.type||'image/png','x-upsert':'false'},body:fl});})
  .then(function(r){if(!r.ok)throw 0;var f=inp.form;HA.ed=haForm(f);HA.ed.img=name;route();toast('그림을 올렸어요');}).catch(function(){toast('그림을 올리지 못했어요');});}
function haForm(f){var g=function(n){return f[n]?f[n].value:'';};return {id:g('id')||null,kind:g('kind'),title_es:g('title_es'),body_es:g('body_es'),title_ko:g('title_ko'),body_ko:g('body_ko'),link:g('link'),img:g('img'),starts_at:g('starts_at')?new Date(g('starts_at')).toISOString():null,ends_at:g('ends_at')?new Date(g('ends_at')).toISOString():null,pinned:f.pinned.checked,hidden:f.hidden.checked};}
function haClick(el){var d=el.dataset;
  if(d.hae!==undefined){HA.ed=d.hae?JSON.parse(JSON.stringify((HA.list||[]).filter(function(p){return String(p.id)===d.hae;})[0]||null)):null;route();window.scrollTo(0,0);return true;}
  if(d.hai!==undefined){var f=document.querySelector('form[data-haf]');if(f){HA.ed=haForm(f);HA.ed.img='';route();}return true;}
  if(d.hah){var p=(HA.list||[]).filter(function(x){return String(x.id)===d.hah;})[0];if(!p)return true;var q=JSON.parse(JSON.stringify(p));q.hidden=!p.hidden;
    rpc('admin_home_save',{p:q}).then(function(){toast(q.hidden?'숨겼어요':'다시 보여요');HF.d=null;haLoad();}).catch(function(){toast(t('netErr'));});return true;}
  if(d.har){if(!confirm('이 글을 지울까요? 학생 홈에서 바로 사라져요.'))return true;
    rpc('admin_home_remove',{p_id:+d.har}).then(function(){toast('지웠어요');HF.d=null;haLoad();}).catch(function(){toast(t('netErr'));});return true;}
  return false;}

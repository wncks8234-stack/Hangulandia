/* ---------- auth ---------- */
function store(){try{return JSON.parse(localStorage.getItem(AUTH)||'null');}catch(e){return null;}}
function save(a){try{localStorage.setItem(AUTH,JSON.stringify(a));}catch(e){}}
function clear(){try{localStorage.removeItem(AUTH);}catch(e){}}
function fromHash(){
  var h=location.hash.replace(/^#/,'');
  if(!/access_token=|error=/.test(h))return null;
  var p={};h.split('&').forEach(function(kv){var i=kv.indexOf('=');if(i>0)p[decodeURIComponent(kv.slice(0,i))]=decodeURIComponent(kv.slice(i+1).replace(/\+/g,' '));});
  history.replaceState(null,'',location.pathname+location.search+'#/home');
  if(p.error)return {error:p.error_description||p.error};
  return {at:p.access_token,rt:p.refresh_token,exp:Date.now()+(parseInt(p.expires_in,10)||3600)*1000};
}
function login(pick){
  if(DEMO)return;flow('login','go',1);
  var back=location.origin+'/me';
  try{if(/^#\/lesson\//.test(location.hash))sessionStorage.setItem('yl-next',location.hash);}catch(e){} /* 앱에서 강의로 바로 왔는데 로그인이 먼저면, 로그인 뒤 그 강의로 */
  location.href=SB+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(back)+(pick?'&prompt=select_account':'');
}
var refreshing=null;
function refresh(){
  var a=store();if(!a||!a.rt)return Promise.reject(new Error('nologin'));
  if(refreshing)return refreshing;
  refreshing=fetch(SB+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:a.rt})})
   .then(function(r){if(!r.ok)throw new Error('nologin');return r.json();})
   .then(function(j){var n={at:j.access_token,rt:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000};save(n);refreshing=null;return n;})
   .catch(function(e){refreshing=null;throw e;});
  return refreshing;
}
function token(){var a=store();if(!a)return Promise.reject(new Error('nologin'));if(a.exp-Date.now()<60000)return refresh().then(function(n){return n.at;});return Promise.resolve(a.at);}
function api(path,body,again,ka){
  return token().then(function(at){
    return fetch(SB+path,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+at,'Content-Type':'application/json'},body:JSON.stringify(body||{}),keepalive:!!ka});
  }).then(function(r){
    if(r.status===401&&!again)return refresh().then(function(){return api(path,body,true);});
    if(r.status===401)throw new Error('nologin');
    if(!r.ok)return r.text().then(function(x){throw new Error(x||('http '+r.status));});
    return r.json();
  });
}
function rpc(n,b){if(DEMO)return demoRpc(n,b);return api('/rest/v1/rpc/'+n,b).catch(function(e){
  if(String(e&&e.message)==='nologin'){if(BOOTED){clear();$root.innerHTML=vLogin(null,1);}}else logErr('rpc '+n+': '+(e&&e.message||e));throw e;});}
/* 2026-12-25 출시 점검 P0-4: 학생 공간 오류도 서버 오류 기록(client_errors, 앱과 같은 함수 · 하루 50개 · 30일 뒤 지움)에 남겨 운영 현황에서 봐요 */
var BOOTED=false,ELOG={n:0,seen:{}};
function logErr(m){try{if(DEMO||!store())return;m=String(m||'').slice(0,400);if(!m||ELOG.seen[m]||ELOG.n>=15)return;ELOG.seen[m]=1;ELOG.n++;
  api('/rest/v1/rpc/log_client_error',{p_ver:'me-web',p_page:('me:'+(location.hash||'#/home').replace(/^#\/?/,'').split('/')[0]+' '+innerWidth+'x'+innerHeight).slice(0,60),p_msg:m+(navigator.onLine===false?' [offline]':'')}).catch(function(){});}catch(_){}}
window.addEventListener('error',function(e){if(e&&e.message)logErr('js: '+e.message+' @'+String(e.filename||'').split('/').pop()+':'+(e.lineno||0));});
/* 2027-01-02: 약속(promise) 오류에는 자리가 없어서 1/1 'S is not defined'가 어디서 났는지 알 수 없었어요 → 'js:' 오류처럼 '@파일:줄'을 남김. 주소의 ? · # 뒤는 안 남김.
   '@me:줄'이면 우리 코드, '@<anonymous>'면 화면 밖에서 넣은 코드(점검 도구 · 콘솔) */
function errAt(r){var L=String(r&&r.stack||'').split('\n').map(function(x){return x.replace(/[?#][^:\s)]*/,'');}).filter(function(x){return /:\d+:\d+\)?$/.test(x);})[0],m=L&&/([^\/\s(@]*):(\d+):\d+\)?$/.exec(L);return m?' @'+(m[1]||'?')+':'+m[2]:'';}
window.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;if(r&&String(r.message)==='nologin')return;logErr('promise: '+String(r&&r.message||r).slice(0,300)+errAt(r));});
function logout(){bookClear();
  nbFlush();var a=store();clear();
  if(a&&!DEMO)fetch(SB+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+a.at}}).catch(function(){});
  location.href=SA?'/me':lang==='ko'?'/ko':'/';
}


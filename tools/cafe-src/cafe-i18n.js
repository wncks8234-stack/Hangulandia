/* owner 2026-12-22: 카페 화면은 고른 언어 하나로 — 버튼·안내만 바꾸고, 손님 말·문제·연구소(#lab)는 그대로. 표: tools/cafe-src/cafe-es.json */
(function(){const ES=__CAFE_ES__;const KO=(()=>{try{return (localStorage.getItem('yoolmi-lang')||'es')==='ko'}catch(e){return false}})();
 const ALLOW='.qhd,.ansb,.hintb,.lsn,.rch,.rstamp,.tp,.tag2>small';const skp=(e)=>!!e.closest(SKIP)&&!e.closest(ALLOW);const H={test:s=>/[가-힣]/.test(String(s).replace(/\d원/g,''))}/* 12/26: 3,000원 같은 값은 스페인어 화면에도 그대로 */,LAT=/[A-Za-zÁÉÍÓÚáéíóúñ¡¿]/,SKIP='#lab,#hlb,.qz,.opts,.opw,.opt,.opt2,.ticket,.req,.bub,.talk,.say,.say2,.ask,.wrr,.wra,.wrt,.wrh,.tk,.rk-kwt,.ymtag,script,style,[data-noi18n]';
 const RX=(ES.rx||[]).map(r=>[new RegExp(r[0]),r[1]]);const T=ES.t||{};const KODROP={'Gira tu teléfono':1,'Cosas que aún no tienes · cambian cada día de café':1};
 const one=(s)=>{if(T[s]!=null)return T[s];for(const [re,to] of RX){const m=s.match(re);if(m){const out=to.replace(/\$(\d)/g,(_,i)=>{const g=m[+i]||'';return T[g]!=null?T[g]:g});if(!H.test(out))return out}}return null};
 const tr=(t)=>{const s=t.replace(/\u00a0/g,' ').trim();if(!s||!H.test(s))return null;let out=one(s);
  if(out==null&&s.indexOf(' · ')>0&&!LAT.test(s)){const P=s.split(' · ').map(x=>one(x.trim()));if(P.every(x=>x!=null))out=P.join(' · ')}
  return out==null?null:out};
 const pick=(t)=>{const s=t.trim();const i=s.lastIndexOf(' · ');if(i<0)return null;const a=s.slice(0,i),b=s.slice(i+3);
  if(H.test(a)&&!H.test(b)&&LAT.test(b))return t.replace(s,KO?a:b);if(!H.test(a)&&LAT.test(a)&&H.test(b))return t.replace(s,KO?b:a);return null};
 const fix=(n)=>{const el=n.parentElement;if(!el||skp(el)||(KO&&el.matches('.prn')))return;/* 12/26: 한국어 화면에서 로마자 발음이 지워지던 것 */const v=n.nodeValue;if(KO){if(KODROP[v.trim()]){n.nodeValue='';return}const o=pick(v);if(o!=null&&o!==v)n.nodeValue=o;return}
  let o=pick(v);if(o==null)o=tr(v);if(o!=null&&o!==v)n.nodeValue=o};
 const fixA=(e)=>{if(KO||skp(e))return;for(const a of ['aria-label','title','placeholder']){const v=e.getAttribute(a);if(!v)continue;const o=pick(v)||tr(v);if(o&&o!==v)e.setAttribute(a,o)}};
 const sub=(e)=>{if(skp(e))return;const p=e.parentElement;if(!p)return;if(KO){e.style.display='none';return}const es=(e.textContent||'').trim();if(!es)return;let first=true;
  for(const c of [...p.childNodes]){if(c.nodeType===3&&c.nodeValue.trim()){if(first){c.nodeValue=es;first=false}else c.nodeValue=''}}if(!first)e.style.display='none'};
 const walk=(r)=>{if(r.nodeType===3){fix(r);if(r.parentElement)r.parentElement.querySelectorAll(':scope>i.es,:scope>i.esi').forEach(sub);return}if(r.nodeType!==1)return;const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())fix(n);if(!KO){fixA(r);r.querySelectorAll('[aria-label],[title],[placeholder]').forEach(fixA)}if(r.matches('i.es,i.esi'))sub(r);r.querySelectorAll('i.es,i.esi').forEach(sub);if(r.parentElement&&r.matches&&r.parentElement.querySelector(':scope>i.es,:scope>i.esi'))r.parentElement.querySelectorAll(':scope>i.es,:scope>i.esi').forEach(sub)};
 let busy=false;const mo=new MutationObserver(L=>{if(busy)return;busy=true;try{for(const m of L){if(m.type==='characterData'){fix(m.target);const pe=m.target.parentElement;if(pe&&pe.matches('i.es,i.esi'))sub(pe)}else if(m.type==='attributes'){if(m.target.nodeType===1)fixA(m.target)}else m.addedNodes.forEach(walk)}}catch(e){}busy=false});
 walk(document.body);mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','placeholder']});})();

/* ---------- 휴대폰: 단어장을 PDF로 저장 (2026-12-31 14:17 사장님) ----------
   휴대폰에서 단어장은 인쇄 창 대신 PDF 파일 하나로 저장. 교재는 어디서나 인쇄만(파일 없음). 컴퓨터는 둘 다 인쇄.
   종이(wbPages)를 화면 밖에 그대로 펼친 뒤, 보이는 자리대로 그림판에 옮겨 그리고 쪽마다 그림 한 장인 PDF를 만듦. 바깥 도구는 쓰지 않음 */
function wpOn(){return PN.k==='wd'&&dkMob();}
function wpImg(u){return new Promise(function(ok){var i=new Image();i.crossOrigin='anonymous';i.onload=function(){ok(i);};i.onerror=function(){ok(null);};i.src=u;setTimeout(function(){ok(i.naturalWidth?i:null);},12000);});}
/* 글자: 줄마다 끊어 보이는 자리에 */
function wpText(x,n,P,cs){var s=n.nodeValue,r=document.createRange(),L=[],c=null;if(!s.trim())return;
  for(var i=0;i<s.length;i++){r.setStart(n,i);r.setEnd(n,i+1);var b=r.getClientRects()[0];if(!b||!b.width)continue;if(c&&Math.abs(b.top-c.t)<3)c.s+=s.charAt(i);else{c={s:s.charAt(i),l:b.left,t:b.top,h:b.height};L.push(c);}}
  L.forEach(function(c){wpPut(x,c.s,c.l-P.left,c.t-P.top,c.h,cs);});}
function wpPut(x,s,l,t,h,cs){x.font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;x.fillStyle=cs.color;x.textAlign='left';x.textBaseline='alphabetic';var m=x.measureText('가g'),a=m.fontBoundingBoxAscent||m.actualBoundingBoxAscent,d=m.fontBoundingBoxDescent||m.actualBoundingBoxDescent;x.fillText(s,l,t+(h+a-d)/2);}
function wpEl(x,e,P,I){var cs=getComputedStyle(e),b=e.getBoundingClientRect(),l=b.left-P.left,t=b.top-P.top,w=b.width,h=b.height;if(cs.display==='none'||cs.visibility==='hidden')return;
  if(e.tagName==='IMG'){var im=I[e.dataset.u];if(im&&w){var k=Math.min(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*k,ih=im.naturalHeight*k;x.drawImage(im,l+(w-iw)/2,t+(h-ih)/2,iw,ih);}return;}
  var line=function(x1,y1,x2,y2,wd,col){x.strokeStyle=col;x.lineWidth=wd;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();};
  if(cs.backgroundImage!=='none'&&e.tagName==='I'){line(l+w/2,t,l+w/2,t+h,1,'#EFE7DD');line(l,t+h/2,l+w,t+h/2,1,'#EFE7DD');}
  var bt=parseFloat(cs.borderTopWidth)||0,bb=parseFloat(cs.borderBottomWidth)||0;
  if(bt){x.save();x.strokeStyle=cs.borderTopColor;x.lineWidth=bt;if(cs.borderTopStyle==='dashed')x.setLineDash([5,4]);x.beginPath();var R=parseFloat(cs.borderTopLeftRadius)||0,o=bt/2;if(R&&x.roundRect)x.roundRect(l+o,t+o,w-bt,h-bt,R);else x.rect(l+o,t+o,w-bt,h-bt);x.stroke();x.restore();}
  else if(bb)line(l,t+h-bb/2,l+w,t+h-bb/2,bb,cs.borderBottomColor);
  if(e.tagName==='LI'){var q=document.createRange();q.selectNodeContents(e);var f=q.getClientRects()[0],ol=e.parentNode;if(f)wpPut(x,(ol.start+[].indexOf.call(ol.children,e))+'.',l,f.top-P.top,f.height,cs);}
  [].forEach.call(e.childNodes,function(n){if(n.nodeType===3){if(cs.color!=='rgba(0, 0, 0, 0)'&&cs.color!=='transparent')wpText(x,n,P,cs);}else if(n.nodeType===1)wpEl(x,n,P,I);});}
/* 쪽마다 JPEG 한 장인 PDF. pt = 종이 크기 */
function wpFile(J,pw,ph,ti){var E=new TextEncoder(),A=[],at=0,of=[],put=function(v){if(typeof v==='string')v=E.encode(v);A.push(v);at+=v.length;},obj=function(n,f){of[n]=at;put(n+' 0 obj\n');f();put('\nendobj\n');},N=J.length,hx='FEFF'+ti.split('').map(function(c){return ('000'+c.charCodeAt(0).toString(16)).slice(-4);}).join('').toUpperCase();
  put('%PDF-1.4\n');obj(1,function(){put('<</Type/Catalog/Pages 2 0 R>>');});obj(2,function(){put('<</Type/Pages/Count '+N+'/Kids['+J.map(function(_,i){return (4+i*3)+' 0 R';}).join(' ')+']>>');});obj(3,function(){put('<</Title<'+hx+'>/Author(Coreana Yoolmi)>>');});
  J.forEach(function(p,i){var n=4+i*3,c='q '+pw+' 0 0 '+ph+' 0 0 cm /I Do Q';obj(n,function(){put('<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+pw+' '+ph+']/Resources<</XObject<</I '+(n+2)+' 0 R>>>>/Contents '+(n+1)+' 0 R>>');});obj(n+1,function(){put('<</Length '+c.length+'>>stream\n'+c+'\nendstream');});
    obj(n+2,function(){put('<</Type/XObject/Subtype/Image/Width '+p.w+'/Height '+p.h+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+p.b.length+'>>stream\n');put(p.b);put('\nendstream');});});
  var M=4+N*3,x0=at;put('xref\n0 '+M+'\n0000000000 65535 f \n');for(var i=1;i<M;i++)put(('0000000000'+of[i]).slice(-10)+' 00000 n \n');put('trailer\n<</Size '+M+'/Root 1 0 R/Info 3 0 R>>\nstartxref\n'+x0+'\n%%EOF');
  return new Blob(A,{type:'application/pdf'});}
function wpMake(html,say){var lt=WB.ps==='lt',H=document.createElement('div');H.className='wpof'+(lt?' lt':'');H.setAttribute('aria-hidden','true');
  var T=document.createElement('template');T.innerHTML=html;var U={};[].forEach.call(T.content.querySelectorAll('img'),function(i){i.dataset.u=i.getAttribute('src');U[i.dataset.u]=1;i.removeAttribute('src');i.removeAttribute('onerror');});H.appendChild(T.content);document.body.appendChild(H);
  var I={},S1=[].slice.call(H.querySelectorAll('.wbp')),J=[],miss=0,tx=H.textContent,F=['400','700'].map(function(w){return document.fonts&&document.fonts.load?document.fonts.load(w+" 20px 'Noto Sans KR'",tx).catch(function(){}):0;});
  return Promise.all(F.concat(Object.keys(U).map(function(u){return wpImg(u).then(function(i){if(i)I[u]=i;else miss++;});}))).then(function(){if(miss)throw new Error('그림 '+miss+'장 못 받음');
    var c=Promise.resolve();S1.forEach(function(s,i){c=c.then(function(){say(lc('PDF 만드는 중 ','Creando el PDF ')+(i+1)+' / '+S1.length);return new Promise(function(r){setTimeout(r,16);});}).then(function(){
      var P=s.getBoundingClientRect(),k=2,cv=document.createElement('canvas'),x=cv.getContext('2d');cv.width=Math.round(P.width*k);cv.height=Math.round(P.height*k);x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.scale(k,k);wpEl(x,s,P,I);
      return new Promise(function(r,no){cv.toBlob(function(b){b?b.arrayBuffer().then(function(a){J.push({w:cv.width,h:cv.height,b:new Uint8Array(a)});cv.width=cv.height=0;r();}):no(new Error('toBlob'));},'image/jpeg',.9);});});});return c;})
   .then(function(){H.remove();return J;},function(e){H.remove();throw e;});}
function wpGo(){if(PN.busy||!isPaid())return;var W=prWords();if(!W.length){toast(lc('고른 것이 없어요','Nada elegido'));return;}
  var md=PR.wlv==='MD',s=md?mdSet():(WBSET[PR.wlv]||[])[PN.tp],ly=WDL.filter(function(x){return x[0]===WB.lay;})[0]||WDL[0],nm=wdLv(PR.wlv)+' '+lc(s[0],s[1])+' '+lc(ly[1],ly[2]),lt=WB.ps==='lt';
  var B=function(){return document.querySelector('#pn [data-pngo]');},say=function(x){PN.busy=x;var b=B();if(b){b.disabled=!!x;b.textContent=x||pnLab();}},old=document.querySelector('#pn .wps');if(old)old.remove();say(lc('준비하는 중…','Preparando…'));
  wpMake(wbPages(W),say).then(function(J){say('');var bl=wpFile(J,lt?612:595.28,lt?792:841.89,nm),fn=nm.normalize('NFC').replace(/[^0-9A-Za-zÀ-ÿ가-힣 ]/g,'').replace(/ +/g,'-')+'.pdf',f=null;try{f=new File([bl],fn,{type:'application/pdf'});}catch(e){}
    var u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},120000);
    var b=B();if(!b)return;var p=document.createElement('p');p.className='wps';p.setAttribute('role','status');p.textContent=lc('저장했어요. 휴대폰 ‘파일’ 앱의 다운로드에서 열어요. ','¡Listo! Ábrelo en la app Archivos, en Descargas. ');
    if(f&&navigator.canShare&&navigator.canShare({files:[f]})){var q=document.createElement('button');q.type='button';q.className='lk';q.textContent=lc('다른 앱으로 보내기','Enviar a otra app');q.onclick=function(e){e.stopPropagation();navigator.share({files:[f]}).catch(function(){});};p.appendChild(q);}
    b.insertAdjacentElement('afterend',p);p.scrollIntoView({block:'nearest'});
  }).catch(function(e){say('');logErr('wb pdf: '+(e&&e.message||e));toast(lc('PDF를 만들지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.','No pudimos crear el PDF. Revisa tu conexión e inténtalo de nuevo.'));});}

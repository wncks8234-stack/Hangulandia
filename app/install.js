/* Hangulandia: "install as app" guide for browser visitors */
(function(){
  if (window.top !== window) return;
  /* never inside the Android app itself */
  try { var __ua = navigator.userAgent || ''; if (/YoolmiApp/i.test(__ua) || (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) return; } catch(e){}
  /* Samsung Internet ignores every page-side dark-mode opt-out, so guide the user instead */
  try {
    var sua = navigator.userAgent || '';
    if (/SamsungBrowser/i.test(sua) && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches && !sessionStorage.getItem('hl-sdark')) {
      var sko = false; try { sko = (localStorage.getItem('yoolmi-lang') || '') === 'ko'; } catch(e){}
      var ST = sko ? { t: '색이 어둡게 보이나요?', s: '삼성 인터넷의 다크 모드가 앱 색을 바꾸고 있어요. 오른쪽 아래 ≡ 메뉴에서 ‘라이트 모드’를 누르거나, 크롬으로 열어 주세요.', a: '크롬으로 열기', b: '닫기' }
                   : { t: '¿Ves los colores oscuros?', s: 'El modo oscuro de Samsung Internet cambia los colores de la app. Toca el menú ≡ abajo a la derecha y elige “Modo claro”, o ábrela en Chrome.', a: 'Abrir en Chrome', b: 'Cerrar' };
      var showS = function(){
        if (document.getElementById('hl-sp')) { setTimeout(showS, 400); return; }
        if (!document.body || document.getElementById('hl-sdark')) return;
        var w = document.createElement('div'); w.id = 'hl-sdark';
        w.innerHTML = '<style>#hl-sdark{position:fixed;left:0;right:0;top:0;z-index:2147483001;display:flex;justify-content:center;padding:calc(10px + env(safe-area-inset-top)) 10px 0;font-family:"Yoolmi Hand","Fredoka","Noto Sans KR",sans-serif;color:#3F3129}#hl-sdark .c{width:100%;max-width:380px;box-sizing:border-box;background:#FFFBF3;border:1.8px solid #8A766B;border-radius:22px;padding:14px 16px 12px;box-shadow:0 10px 30px rgba(60,40,25,.25)}#hl-sdark .t{font-weight:700;font-size:16px}#hl-sdark .s{font-family:Yoolmi Hand,Fredoka,Noto Sans KR,sans-serif;font-size:13px;font-weight:500;color:#6B5D52;line-height:1.45;margin-top:4px}#hl-sdark .bt{display:flex;gap:8px;margin-top:10px}#hl-sdark a,#hl-sdark button{font:inherit;font-weight:700;font-size:14px;color:#3F3129;border-radius:999px;border:1.5px solid #8A766B;min-height:42px;display:flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer}#hl-sdark a{flex:1.6;background:#F4D36B;border-width:2px}#hl-sdark button{flex:1;background:#FFFBF3}</style>'+
          '<div class="c"><div class="t">'+ST.t+'</div><div class="s">'+ST.s+'</div><div class="bt"><a href="intent://'+location.host+location.pathname+location.search+'#Intent;scheme=https;package=com.android.chrome;end">'+ST.a+'</a><button type="button">'+ST.b+'</button></div></div>';
        document.body.appendChild(w);
        w.querySelector('button').onclick = function(){ try { sessionStorage.setItem('hl-sdark','1'); } catch(e){} w.remove(); };
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(showS, 800); }); else setTimeout(showS, 800);
    }
  } catch(e){}
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  if (standalone) return;
  /* ---------- 2026-12-23 율미 결정: QR·학생 공간 '앱 받기'로 오면 앱 화면 대신 설치 화면을 먼저 ----------
     안드로이드 크롬·엣지·삼성: 설치 버튼 → 폰의 설치 창. 다른 브라우저·카톡·인스타: 크롬으로 넘김.
     아이폰 사파리: 공유 → 홈 화면에 추가 → 추가 안내(설치 끝은 알 수 없어서 '다 했어요'). 카톡: 사파리로 넘김. 인스타 등: ··· → 외부 브라우저.
     아이폰은 홈 화면 앱의 저장소가 따로라 로그인은 설치한 앱 안에서. '설치 없이 쓰기'는 작은 링크로 남김(7일 동안 다시 안 띄움). */
  var gls = function(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e){ return null; } };
  var gDirect = /[?&](install=1|d=(and|ios|pc))/.test(location.search) || /[?&]gate=1/.test(location.search);
  var gSkip = +(gls('hl-gate-skip') || 0) > Date.now() && !/[?&]gate=1/.test(location.search);
  if (gDirect && !gSkip) {
    window.__hlGate = true;
    var gua = navigator.userAgent || '';
    var gIOS = /iPhone|iPad|iPod/i.test(gua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var gIPad = /iPad/i.test(gua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var gAnd = /Android/i.test(gua);
    var gKakao = /KAKAOTALK/i.test(gua);
    var gInApp = gKakao || /Instagram|FBAN|FBAV|FB_IAB|Line\/|NAVER\(inapp|TikTok|musical_ly|BytedanceWebview|; wv\)/i.test(gua);
    var gIOSv = (function(){ var m = gua.match(/OS (\d+)_(\d+)/); return m ? (+m[1] + (+m[2]) / 100) : 0; })();
    var gCriOS = /CriOS|EdgiOS/i.test(gua);
    var gSafari = gIOS && /Safari/i.test(gua) && !gCriOS && !/FxiOS|OPiOS/i.test(gua) && !gInApp;
    var gSam = /SamsungBrowser/i.test(gua);
    var gChromeA = gAnd && /Chrome\//.test(gua) && !gInApp && !/Firefox|OPR|UCBrowser|YaBrowser|MiuiBrowser|HuaweiBrowser|HeyTapBrowser/i.test(gua);
    var gKo = (gls('yoolmi-lang') || (/^ko/i.test(navigator.language || '') ? 'ko' : 'es')) === 'ko';
    var gDeferred = null, gState = 'start', gEl = null, gTimer = 0;
    var GK = {
      title: '한글란디아를 앱으로 설치해요', sub: '홈 화면에 토순이 아이콘이 생기고, 앱처럼 전체 화면으로 열려요. 무료예요.',
      install: '앱 설치하기', again: '다시 설치하기', waiting: '설치 준비 중…',
      ok: '설치됐어요!', okSub: '홈 화면의 토순이 아이콘으로 열어 주세요. 로그인은 앱 안에서 구글로 해요.',
      manualT: '설치 창이 안 뜨면 이렇게 해요', ifNot: '안 열리면 이렇게 해요', and1: '오른쪽 위 ⋮ 메뉴를 눌러요', and2: '‘앱 설치’ 또는 ‘홈 화면에 추가’를 눌러요', and3: '‘설치’를 누르면 끝!',
      already: '이미 설치했다면 홈 화면에서 토순이 아이콘을 찾아 열어요.',
      sam1: '아래쪽 ≡ 메뉴를 눌러요', sam2: '‘페이지 추가’ → ‘홈 화면’을 눌러요',
      toChrome: '크롬으로 열기', toChromeSub: '이 브라우저에서는 설치가 안 돼요. 크롬으로 열면 버튼 한 번으로 설치할 수 있어요.',
      toSafari: '사파리로 열기', inSub: '이 앱 안에서는 설치가 안 돼요. 브라우저로 열어 주세요.',
      igT: '오른쪽 위 ··· 를 누르고 ‘외부 브라우저에서 열기’를 눌러요', igA: '오른쪽 위 ⋮ 를 누르고 ‘다른 브라우저로 열기’를 눌러요',
      ios1: '아래쪽 공유 버튼을 눌러요', ios1p: '오른쪽 위 공유 버튼을 눌러요', ios1c: '주소창 오른쪽의 공유 버튼을 눌러요', ios1n: '(안 보이면 ⋯ 를 누르고 ‘공유’)',
      ios2: '‘홈 화면에 추가’를 눌러요', ios2n: '(안 보이면 목록을 위로 올려요)', ios3: '‘추가’를 누르면 끝!',
      iosNote: '설치한 앱에서 구글로 한 번 더 로그인해요. 아이폰은 사파리와 앱이 따로 저장해요.',
      iosDone: '다 했어요', iosOk: '잘했어요!', iosOkSub: '이제 홈 화면의 토순이 아이콘으로 열어 주세요. 이 화면은 닫아도 돼요.',
      oldIOS: '이 아이폰에서는 사파리에서만 설치할 수 있어요. 주소를 복사해 사파리에 붙여 넣어 주세요.',
      copy: '주소 복사', copied: '복사했어요! 브라우저 주소창에 붙여 넣어요.',
      pc: '휴대폰으로 설치해요', pcSub: '한글란디아는 휴대폰 앱이에요. 휴대폰 카메라로 coreanayoolmi.com/me 의 QR을 찍거나, 휴대폰에서 이 주소를 열어 주세요.',
      pcInstall: '이 컴퓨터에 설치하기',
      skip: '설치 없이 브라우저에서 쓰기', skip2: '그래도 안 되면 브라우저에서 쓰기', wifi: '처음 열 때 그림을 받아요. 와이파이에서 열면 빨라요.'
    }, GE = {
      title: 'Instala Hangulandia como app', sub: 'Tendrás el ícono de Tosuni en tu pantalla de inicio y se abrirá a pantalla completa. Es gratis.',
      install: 'Instalar app', again: 'Instalar otra vez', waiting: 'Preparando la instalación…',
      ok: '¡Listo, ya está instalada!', okSub: 'Ábrela con el ícono de Tosuni en tu pantalla de inicio. Inicia sesión con Google dentro de la app.',
      manualT: 'Si no aparece la ventana, hazlo así', ifNot: 'Si no se abre, hazlo así', and1: 'Toca el menú ⋮ arriba a la derecha', and2: 'Toca “Instalar app” o “Agregar a pantalla de inicio”', and3: 'Toca “Instalar”. ¡Listo!',
      already: 'Si ya la instalaste, búscala en tu pantalla de inicio con el ícono de Tosuni.',
      sam1: 'Toca el menú ≡ abajo', sam2: 'Toca “Agregar página” → “Pantalla de inicio”',
      toChrome: 'Abrir en Chrome', toChromeSub: 'En este navegador no se puede instalar. En Chrome se instala con un solo botón.',
      toSafari: 'Abrir en Safari', inSub: 'Dentro de esta app no se puede instalar. Ábrela en el navegador.',
      igT: 'Toca ··· arriba a la derecha y elige “Abrir en el navegador”', igA: 'Toca ⋮ arriba a la derecha y elige “Abrir en otro navegador”',
      ios1: 'Toca el botón Compartir abajo', ios1p: 'Toca el botón Compartir arriba a la derecha', ios1c: 'Toca el botón Compartir junto a la dirección', ios1n: '(si no lo ves, toca ⋯ y luego Compartir)',
      ios2: 'Toca “Agregar a inicio”', ios2n: '(si no aparece, desliza la lista hacia arriba)', ios3: 'Toca “Agregar”. ¡Listo!',
      iosNote: 'En la app instalada vuelves a iniciar sesión con Google una vez. En iPhone, Safari y la app guardan por separado.',
      iosDone: 'Ya lo hice', iosOk: '¡Muy bien!', iosOkSub: 'Ahora ábrela con el ícono de Tosuni en tu pantalla de inicio. Puedes cerrar esta página.',
      oldIOS: 'En este iPhone solo se puede instalar desde Safari. Copia la dirección y pégala en Safari.',
      copy: 'Copiar dirección', copied: '¡Copiada! Pégala en la barra del navegador.',
      pc: 'Instálala en tu celular', pcSub: 'Hangulandia es una app para celular. Escanea el código QR de coreanayoolmi.com/me con la cámara o abre esta dirección en tu celular.',
      pcInstall: 'Instalar en esta computadora',
      skip: 'Usar en el navegador sin instalar', skip2: 'Si no funciona, úsala en el navegador', wifi: 'La primera vez descarga las imágenes. Con wifi es más rápido.'
    };
    var G = gKo ? GK : GE;
    var gURL = 'https://coreanayoolmi.com/app' + (gAnd ? '?d=and' : gIOS ? '?d=ios' : '');
    var gHere = location.href.replace(/#.*$/, '');
    var intentChrome = 'intent://' + location.host + location.pathname + location.search + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(gHere) + ';end';
    var kakaoOut = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(gHere);
    var SHARE = '<svg class="hg-gi" viewBox="0 0 24 24" fill="none" stroke="#3E6FB0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
    var PLUS = '<svg class="hg-gi" viewBox="0 0 24 24" fill="none" stroke="#3F3129" stroke-width="2.2" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
    var DOTS = '<svg class="hg-gi" viewBox="0 0 24 24" fill="#3F3129"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
    var CHECK = '<svg class="hg-gok" viewBox="0 0 48 48" fill="none" stroke="#5D8A4E" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="20"/><path d="M15 25l6 6 12-13"/></svg>';
    var gcss = "@font-face{font-family:'Yoolmi Hand';src:url('_blob/fdf719355f79415321576ee0daa9ad2c') format('truetype');font-display:swap;size-adjust:110%}" +
      '#hl-gate{color-scheme:only light;position:fixed;inset:0;z-index:2147483600;background:#FBF9F5;color:#3F3129;font-family:"Noto Sans KR",system-ui,sans-serif;overflow-y:auto;-webkit-overflow-scrolling:touch}' +
      '#hl-gate .hg-w{max-width:440px;margin:0 auto;padding:calc(18px + env(safe-area-inset-top)) 22px calc(28px + env(safe-area-inset-bottom));min-height:100%;box-sizing:border-box;display:flex;flex-direction:column}' +
      '#hl-gate .hg-tp{display:flex;justify-content:flex-end;gap:4px}#hl-gate .hg-tp button{background:none;border:0;font:inherit;font-size:13px;color:#8A7B70;padding:8px 6px;min-height:40px}#hl-gate .hg-tp button.on{color:#3F3129;font-weight:700}' +
      '#hl-gate .hg-hd{text-align:center;margin:10px 0 18px}#hl-gate .hg-hd img{width:88px;height:88px;border-radius:24px;border:1px solid #E6DCCD}' +
      '#hl-gate h1{font-family:"Yoolmi Hand","Fredoka","Noto Sans KR",sans-serif;font-weight:400;font-size:27px;line-height:1.25;margin:14px 0 6px}#hl-gate .hg-hd p{margin:0;font-size:14px;line-height:1.6;color:#6B5D52}' +
      '#hl-gate .hg-pill{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:54px;border:0;border-radius:99px;background:#F4D36B;color:#3F3129;font:inherit;font-weight:700;font-size:17px;text-decoration:none;cursor:pointer;margin:6px 0}' +
      '#hl-gate .hg-pill[disabled]{opacity:.6}#hl-gate .hg-pill2{background:#fff;border:1px solid #E6DCCD;font-size:15px;min-height:48px}' +
      '#hl-gate ol{list-style:none;margin:6px 0 10px;padding:0;display:flex;flex-direction:column;gap:10px}#hl-gate li{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #EFE6D8;border-radius:14px;padding:12px 14px;font-size:15px;line-height:1.45}' +
      '#hl-gate li .hg-n{flex:none;width:26px;height:26px;border-radius:50%;background:#FBE7A6;font-size:13px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}#hl-gate li small{display:block;font-size:12px;color:#8A7B70}#hl-gate .hg-gi{width:22px;height:22px;flex:none}' +
      '#hl-gate .hg-st{font-size:13px;font-weight:700;color:#6B5D52;margin:16px 0 4px}#hl-gate .hg-note{font-size:13px;line-height:1.55;background:#E3EFD9;border-radius:12px;padding:10px 12px;margin:8px 0}' +
      '#hl-gate .hg-sm{font-size:13px;line-height:1.55;color:#6B5D52;margin:6px 0;text-align:center}#hl-gate .hg-ok{text-align:center;margin:8px 0 6px}#hl-gate .hg-gok{width:56px;height:56px}#hl-gate .hg-ok b{display:block;font-size:20px;margin-top:6px}' +
      '#hl-gate .hg-sp{flex:1}#hl-gate.ios .hg-w{padding-bottom:calc(56px + env(safe-area-inset-bottom))}#hl-gate .hg-skip{display:block;margin:18px auto 0;background:none;border:0;font:inherit;font-size:13px;color:#82601C;font-weight:700;min-height:44px;cursor:pointer}' +
      '#hl-gate .hg-ar{position:fixed;left:50%;bottom:calc(6px + env(safe-area-inset-bottom));transform:translateX(-50%);width:0;height:0;border-left:14px solid transparent;border-right:14px solid transparent;border-top:18px solid #F4D36B;animation:hlb 1s ease-in-out infinite}' +
      '#hl-gate .hg-ar.top{bottom:auto;top:calc(4px + env(safe-area-inset-top));left:auto;right:18px;transform:none;border-top:0;border-bottom:18px solid #F4D36B}' +
      '@keyframes hlb{50%{margin-bottom:8px}}#hl-gate .hg-ar.top{animation:hlt 1s ease-in-out infinite}@keyframes hlt{50%{margin-top:8px}}';
    var li = function(n, ic, t, s){ return '<li><span class="hg-n">' + n + '</span>' + (ic || '') + '<span>' + t + (s ? '<small>' + s + '</small>' : '') + '</span></li>'; };
    var copyBtn = function(){ return '<button type="button" class="hg-pill hg-pill2" data-g="copy">' + G.copy + '</button><p class="hg-sm" data-g="cmsg" hidden>' + G.copied + '</p>'; };
    function body(){
      if (gState === 'ok') return '<div class="hg-ok">' + CHECK + '<b>' + G.ok + '</b></div><p class="hg-sm">' + G.okSub + '</p>';
      if (gState === 'iosok') return '<div class="hg-ok">' + CHECK + '<b>' + G.iosOk + '</b></div><p class="hg-sm">' + G.iosOkSub + '</p>';
      /* 안드로이드 */
      if (gAnd) {
        if (gKakao) return '<a class="hg-pill" href="' + kakaoOut + '">' + G.toChrome + '</a><p class="hg-sm">' + G.inSub + '</p><p class="hg-st">' + G.ifNot + '</p><ol>' + li(1, DOTS, G.igA) + '</ol>' + copyBtn();
        if (gInApp || (!gChromeA && !gSam)) return '<a class="hg-pill" href="' + intentChrome + '">' + G.toChrome + '</a><p class="hg-sm">' + (gInApp ? G.inSub : G.toChromeSub) + '</p>' + (gInApp ? '<p class="hg-st">' + G.ifNot + '</p><ol>' + li(1, DOTS, G.igA) + '</ol>' : '') + copyBtn();
        var top = gDeferred ? '<button type="button" class="hg-pill" data-g="go">' + (gState === 'again' ? G.again : G.install) + '</button>'
          : '<button type="button" class="hg-pill" disabled>' + G.waiting + '</button>';
        var man = gState === 'manual' || gState === 'again' ? '<p class="hg-st">' + G.manualT + '</p><ol>' + (gSam ? li(1, '', G.sam1) + li(2, PLUS, G.sam2) : li(1, DOTS, G.and1) + li(2, PLUS, G.and2) + li(3, '', G.and3)) + '</ol><p class="hg-sm">' + G.already + '</p>' + (gSam ? '<a class="hg-pill hg-pill2" href="' + intentChrome + '">' + G.toChrome + '</a>' : '') : '';
        if (gState === 'manual' && !gDeferred) top = '';
        return top + man + '<p class="hg-sm">' + G.wifi + '</p>';
      }
      /* 아이폰·아이패드 */
      if (gIOS) {
        if (gKakao) return '<a class="hg-pill" href="' + kakaoOut + '">' + G.toSafari + '</a><p class="hg-sm">' + G.inSub + '</p>' + copyBtn();
        if (gInApp) return '<p class="hg-note">' + G.inSub + '</p><ol>' + li(1, '', G.igT) + '</ol>' + copyBtn();
        if (gCriOS && gIOSv < 16.4 || (!gSafari && !gCriOS)) return '<p class="hg-note">' + G.oldIOS + '</p>' + copyBtn();
        var s1 = gCriOS ? G.ios1c : gIPad ? G.ios1p : G.ios1;
        return '<ol>' + li(1, SHARE, s1, gCriOS ? '' : G.ios1n) + li(2, PLUS, G.ios2, G.ios2n) + li(3, '', G.ios3) + '</ol><p class="hg-note">' + G.iosNote + '</p>' +
          '<button type="button" class="hg-pill" data-g="iosdone">' + G.iosDone + '</button>' + (gCriOS || gIPad ? '<i class="hg-ar top"></i>' : '<i class="hg-ar"></i>');
      }
      /* 컴퓨터 */
      return '<p class="hg-note">' + G.pcSub + '</p>' + (gDeferred ? '<button type="button" class="hg-pill" data-g="go">' + G.pcInstall + '</button>' : '');
    }
    /* 2026-12-23 율미 결정: '설치 없이 쓰기'는 설치가 안 되는 상황에서만 보여요 */
    function skipOn(){
      if (gState === 'ok') return false;
      if (gState === 'iosok' || gState === 'again' || gState === 'manual') return true;
      if (!gAnd && !gIOS) return true;                                   /* 컴퓨터 */
      if (gAnd) return gInApp || (!gChromeA && !gSam);                    /* 앱 안 브라우저, 크롬 없음 */
      return gInApp || !(gSafari || (gCriOS && gIOSv >= 16.4));           /* 아이폰: 사파리·새 크롬이 아니면 */
    }
    function draw(){
      if (!document.body) return;
      if (!gEl) {
        var st = document.createElement('style'); st.textContent = gcss; document.head.appendChild(st);
        gEl = document.createElement('div'); gEl.id = 'hl-gate'; if (gIOS) gEl.className = 'ios'; gEl.setAttribute('role', 'dialog'); gEl.setAttribute('aria-modal', 'true');
        document.body.appendChild(gEl);
        gEl.addEventListener('click', onClick);
        document.documentElement.style.overflow = 'hidden';
      }
      var isPC = !gAnd && !gIOS;
      gEl.innerHTML = '<div class="hg-w"><div class="hg-tp"><button type="button" data-g="ko" class="' + (gKo ? 'on' : '') + '">한국어</button><button type="button" data-g="es" class="' + (gKo ? '' : 'on') + '">Español</button></div>' +
        '<div class="hg-hd"><img src="icon-192.png" alt=""><h1>' + (isPC ? G.pc : G.title) + '</h1>' + (isPC ? '' : '<p>' + G.sub + '</p>') + '</div>' + body() +
        '<div class="hg-sp"></div>' + (skipOn() ? '<button type="button" class="hg-skip" data-g="skip">' + (gState === 'iosok' ? G.skip2 : G.skip) + '</button>' : '') + '</div>';
      gEl.setAttribute('aria-label', G.title);
    }
    function close(){ if (gEl) { gEl.remove(); gEl = null; } document.documentElement.style.overflow = ''; window.__hlGate = false; }
    function onClick(e){
      var b = e.target.closest('[data-g]'); if (!b) return; var k = b.getAttribute('data-g');
      if (k === 'ko' || k === 'es') { e.preventDefault(); gKo = k === 'ko'; G = gKo ? GK : GE; gls('yoolmi-lang', k); draw(); return; }
      if (k === 'skip') { e.preventDefault(); e.stopPropagation(); gls('hl-gate-skip', String(Date.now() + 7 * 86400000)); gls('hl-inst-hide', String(Date.now() + 7 * 86400000)); close(); return; }
      if (k === 'copy') { e.preventDefault(); var done = function(){ var m = gEl && gEl.querySelector('[data-g="cmsg"]'); if (m) m.hidden = false; };
        try { navigator.clipboard.writeText(gURL).then(done, function(){ window.prompt(G.copy, gURL); }); } catch (x) { window.prompt(G.copy, gURL); } return; }
      if (k === 'iosdone') { e.preventDefault(); gState = 'iosok'; gls('hl-inst-hide', String(Date.now() + 30 * 86400000)); draw(); return; }
      if (k === 'go') { e.preventDefault(); if (!gDeferred) return; var d = gDeferred; gDeferred = null;
        d.prompt(); d.userChoice.then(function(r){ if (r && r.outcome === 'accepted') { gState = 'ok'; gls('hl-inst-hide', String(Date.now() + 365 * 86400000)); } else { gState = 'again'; } draw(); }).catch(function(){ gState = 'manual'; draw(); });
        draw(); return; }
    }
    window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); gDeferred = e; if (gState !== 'again' && gState !== 'ok') gState = 'start'; clearTimeout(gTimer); draw(); });
    window.addEventListener('appinstalled', function(){ gState = 'ok'; gls('hl-inst-hide', String(Date.now() + 365 * 86400000)); draw(); });
    var gStart = function(){ draw(); if (gAnd && (gChromeA || gSam) && !gInApp) gTimer = setTimeout(function(){ if (!gDeferred && gState === 'start') { gState = 'manual'; draw(); } }, 3500); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', gStart); else gStart();
  }
  var ls = function(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e){ return null; } };
  /* a brand-new student finishes the first run first; the guide then shows when the tour ends or on the next launch */
  var firstRunDone = ls('yoolmi-onb') === 'done' && ls('yoolmi-tour-main') === 'done';
  var until = +(ls('hl-inst-hide') || 0);
  if (Date.now() < until && !/[?&]install=1/.test(location.search)) return;
  var ko = (ls('yoolmi-lang') || '') === 'ko';
  var ua = navigator.userAgent || '';
  var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var iosSafari = ios && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|KAKAOTALK|Instagram|FBAN|FBAV|Line/i.test(ua);
  var inApp = /KAKAOTALK|Instagram|FBAN|FBAV|Line|WhatsApp/i.test(ua);
  var sam = /SamsungBrowser/i.test(ua);
  var deferred = null;
  var TK = {
    title: '한글 나라를 앱으로 설치해요',
    sub: '홈 화면에 토순이 아이콘이 생기고, 앱처럼 전체 화면으로 열려요.',
    btn: '앱 설치하기', later: '나중에',
    ios1: '아래쪽 공유 버튼을 눌러요 (안 보이면 ⋯ 를 누르고 ‘공유’)', ios2: '‘홈 화면에 추가’를 눌러요', ios3: '‘웹 앱으로 열기’가 켜진 채로 ‘추가’를 누르면 끝!',
    iosOther: '사파리(Safari)로 이 주소를 열어 주세요. 아이폰은 사파리에서만 설치할 수 있어요.',
    inapp: '오른쪽 위 메뉴에서 ‘다른 브라우저로 열기’(크롬/사파리)를 누른 뒤 설치해 주세요.',
    and1: '오른쪽 위 ⋮ 메뉴를 눌러요', and2: '‘앱 설치’ 또는 ‘홈 화면에 추가’를 눌러요',
    sam1: '오른쪽 아래 ≡ 메뉴를 눌러요', sam2: '‘페이지 추가’(또는 ‘현재 페이지 추가’)를 눌러요', sam3: '‘홈 화면’을 고르면 끝!', chrome: '크롬으로 열어 설치하기',
    done: '설치가 시작됐어요! 홈 화면의 토순이 아이콘으로 열어 주세요.'
  }, TE = {
    title: 'Instala Hangulandia como app',
    sub: 'Tendrás el ícono de Tosuni en tu pantalla de inicio y se abrirá a pantalla completa.',
    btn: 'Instalar app', later: 'Ahora no',
    ios1: 'Toca el botón Compartir abajo (si no lo ves, toca ⋯ y luego Compartir)', ios2: 'Toca “Agregar a inicio”', ios3: 'Deja activado “Abrir como app web” y toca “Agregar”. ¡Listo!',
    iosOther: 'Abre esta dirección en Safari. En iPhone solo se puede instalar desde Safari.',
    inapp: 'Toca el menú arriba a la derecha y elige “Abrir en el navegador” (Chrome/Safari) para instalar.',
    and1: 'Toca el menú ⋮ arriba a la derecha', and2: 'Toca “Instalar app” o “Agregar a inicio”',
    sam1: 'Toca el menú ≡ abajo a la derecha', sam2: 'Toca “Agregar página” (o “Agregar página actual”)', sam3: 'Elige “Pantalla de inicio”. ¡Listo!', chrome: 'Abrir en Chrome para instalar',
    done: '¡Instalación iniciada! Abre la app con el ícono de Tosuni.'
  };
  var T = ko ? TK : TE;
  var css = "@font-face{font-family:'Yoolmi Hand';src:url('_blob/fdf719355f79415321576ee0daa9ad2c') format('truetype');font-display:swap;size-adjust:110%}"+'#hl-inst{color-scheme:only light;position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;justify-content:center;padding:0 10px calc(10px + env(safe-area-inset-bottom));pointer-events:none;font-family:"Yoolmi Hand","Fredoka","Noto Sans KR",sans-serif;color:#3F3129}'+
  '#hl-inst .c{pointer-events:auto;width:100%;max-width:380px;box-sizing:border-box;background:#FFFBF3;border:1.8px solid #8A766B;border-radius:24px;padding:16px 16px 14px;box-shadow:0 10px 30px rgba(60,40,25,.25);transform:translateY(130%);transition:transform .45s cubic-bezier(.2,1.2,.4,1)}'+
  '#hl-inst.on .c{transform:none}'+
  '#hl-inst .h{display:flex;gap:12px;align-items:center}#hl-inst .h img{width:56px;height:56px;border-radius:16px;border:1.4px solid #8A766B;flex:none}'+
  '#hl-inst .t{font-weight:700;font-size:17px;line-height:1.3}#hl-inst .s{font-family:Yoolmi Hand,Fredoka,Noto Sans KR,sans-serif;font-size:13px;font-weight:500;color:#6B5D52;line-height:1.4;margin-top:2px}'+
  '#hl-inst ol{margin:12px 0 0;padding:0;list-style:none;display:grid;gap:7px}#hl-inst li{display:flex;align-items:center;gap:9px;font-size:14px;font-weight:700;line-height:1.35}'+
  '#hl-inst li b{flex:none;width:24px;height:24px;border-radius:50%;background:#F4D36B;border:1.3px solid #8A766B;display:flex;align-items:center;justify-content:center;font-size:13px}'+
  '#hl-inst li svg{flex:none}#hl-inst .note{margin-top:10px;font-family:Yoolmi Hand,Fredoka,Noto Sans KR,sans-serif;font-size:13px;font-weight:500;background:#FFF1C4;border-radius:12px;padding:8px 10px;line-height:1.4}'+
  '#hl-inst .bt{display:flex;gap:8px;margin-top:12px}#hl-inst button{font:inherit;font-weight:700;font-size:15px;color:#3F3129;border-radius:999px;border:1.5px solid #8A766B;min-height:46px;cursor:pointer}'+
  '#hl-inst a.go{display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:14px;line-height:1.2;color:#3F3129;text-decoration:none;border-radius:999px;border:1.5px solid #8A766B;min-height:46px;padding:0 10px}#hl-inst .go{flex:1.6;background:#F4D36B;border-width:2px}#hl-inst .no{flex:1;background:#FFFBF3}'+
  '#hl-inst .arrow{position:fixed;left:50%;bottom:calc(4px + env(safe-area-inset-bottom));transform:translateX(-50%);width:0;height:0;border-left:12px solid transparent;border-right:12px solid transparent;border-top:14px solid #8A766B;display:none}';
  var shareIc = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3E6FB0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  var plusIc = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3F3129" stroke-width="2.2" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  var el, shown = false;
  function hide(days){ if (el) el.classList.remove('on'); ls('hl-inst-hide', String(Date.now() + days*86400000)); setTimeout(function(){ if (el) el.remove(); }, 500); }
  function build(){
    if (window.__hlGate || document.getElementById('hl-gate')) { setTimeout(build, 1500); return; }
    if ((!/[?&]install=1/.test(location.search) && document.getElementById('hl-sp')) || document.querySelector('[aria-modal="true"] video')) { setTimeout(build, 600); return; }
    /* wait until the whole first run (language, intro, login, Tosuni's hello, home tour) is over, then speak the chosen language */
    /* owner 2026-12-21: 큐알코드·홈페이지 '앱 받기'(?install=1)로 온 사람은 첫 실행 전에 바로 설치 안내 */
    var direct = /[?&]install=1/.test(location.search);
    if (!(ls('yoolmi-tour') === 'done' || firstRunDone || direct)) { setTimeout(build, 1500); return; }
    T = (ls('yoolmi-lang') || (direct && /^ko/i.test(navigator.language || '') ? 'ko' : '')) === 'ko' ? TK : TE;
    if (shown || !document.body) return; shown = true;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'hl-inst'; el.setAttribute('role','dialog'); el.setAttribute('aria-label', T.title);
    var body = '';
    if (deferred) body = '';
    else if (inApp) body = '<div class="note">'+T.inapp+'</div>';
    else if (iosSafari) body = '<ol><li><b>1</b>'+shareIc+T.ios1+'</li><li><b>2</b>'+plusIc+T.ios2+'</li><li><b>3</b>'+T.ios3+'</li></ol>';
    else if (ios) body = '<div class="note">'+T.iosOther+'</div>';
    else if (sam) body = '<ol><li><b>1</b>'+T.sam1+'</li><li><b>2</b>'+plusIc+T.sam2+'</li><li><b>3</b>'+T.sam3+'</li></ol>';
    else body = '<ol><li><b>1</b>'+T.and1+'</li><li><b>2</b>'+T.and2+'</li></ol>';
    el.innerHTML = '<div class="c"><div class="h"><img src="icon-192.png" alt=""><div><div class="t">'+T.title+'</div><div class="s">'+T.sub+'</div></div></div>'+body+
      '<div class="bt">'+(deferred?'<button type="button" class="go">'+T.btn+'</button>':(sam?'<a class="go" href="intent://'+location.host+location.pathname+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(location.href)+';end">'+T.chrome+'</a>':''))+'<button type="button" class="no">'+T.later+'</button></div></div>'+(iosSafari?'<i class="arrow"></i>':'');
    document.body.appendChild(el);
    if (iosSafari) el.querySelector('.arrow').style.display = 'block';
    el.querySelector('.no').onclick = function(e){ if (e) { e.preventDefault(); e.stopPropagation(); } hide(7); };  /* 2026-12-23: 나중에 = 7일, 보던 화면 그대로 */
    var go = el.querySelector('.go');
    if (go) go.onclick = function(){ if (!deferred) return; deferred.prompt(); deferred.userChoice.then(function(r){ if (r && r.outcome === 'accepted'){ el.querySelector('.s').textContent = T.done; setTimeout(function(){ hide(30); }, 2500); } else hide(1); }); deferred = null; };
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ el.classList.add('on'); }); });
  }
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferred = e; if (shown && el){ el.remove(); shown = false; } setTimeout(build, 600); });
  window.addEventListener('appinstalled', function(){ hide(365); });
  window.addEventListener('load', function(){ setTimeout(function(){ if (!shown) build(); }, 2500); });
})();

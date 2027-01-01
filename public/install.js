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
  if (!standalone) try { standalone = window.matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement && !/iPhone|iPad/i.test(navigator.userAgent || ''); } catch(e){}
  /* ---------- 2026-12-25 23:51 율미 결정: 웹(브라우저 탭)으로 앱을 쓰는 경우는 없어야 해요 → 늘 설치 화면으로 막아요 ----------
     열리는 곳 = 휴대폰 · 태블릿에 설치한 앱뿐. 컴퓨터는 설치한 창도 막아요(휴대폰 앱). '설치 없이 쓰기'와 7일 건너뛰기는 없앴어요.
     예외: 자동 점검(webdriver)과 내 컴퓨터 시험 주소(localhost). ?gate=1 이면 거기서도 막는 화면을 볼 수 있어요. */
  var __u = navigator.userAgent || '', __touch = (navigator.maxTouchPoints || 0) > 1;
  var __mob = /Android|iPhone|iPad|iPod/i.test(__u) || (__touch && (navigator.platform === 'MacIntel' || (/Linux/i.test(navigator.platform || '') && !/CrOS/i.test(__u))));
  /* 2026-12-31 10:50 사장님: 설치 단추(주소 끝 ?d=and)를 눌렀는데 이미 깔린 앱이 켜지면 안 됨. 크롬이 링크를 앱으로 넘겨 버린 경우, 앱을 시작하지 않고 '이미 설치돼 있어요'만.
     삼성 인터넷은 홈 화면 추가가 지금 주소(?d=and)를 그대로 저장할 수 있어서, 학생 화면이 붙여 준 누른 시각(t)이 2분 안일 때만(2027-01-01 13:32 사장님: 삼성 인터넷에서 앱이 그냥 켜짐).
     탭으로 열렸을 때는 t를 주소에서 지워서 홈 화면 아이콘에 저장되지 않게 */
  var __t = +((/[?&]t=(\d{13})(?!\d)/.exec(location.search) || [])[1] || 0), __now = !!__t && Math.abs(Date.now() - __t) < 120000;
  var __have = standalone && __mob && /[?&]d=and/.test(location.search) && (__now || !/SamsungBrowser/i.test(__u));
  /* 2027-01-01 13:38 사장님: 학생 화면 아이콘과 한글란디아는 완전히 별개. 학생 화면 아이콘으로 연 창(앱처럼 열리는 옛 아이콘) 안에서 앱 주소가 열리면 display-mode가 standalone이라
     '설치한 앱'으로 잘못 알고 시작했음. 그 창에서 온 주소에는 w=1이 붙음 → 시작하지 않고 크롬으로 설치하게 */
  var __win = standalone && __mob && /[?&]w=1/.test(location.search);
  if (__win) __have = false;
  if (__t && !standalone) try { history.replaceState(history.state, '', location.pathname + location.search.replace(/([?&])t=\d+&?/, '$1').replace(/[?&]$/, '') + location.hash); } catch(e){}
  if (standalone && __mob && !__have && !__win) return;
  if (!__have && !__win && !/[?&]gate=1/.test(location.search) && (navigator.webdriver || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) return;
  /* ---------- 2026-12-23 율미 결정: QR·학생 공간 '앱 받기'로 오면 앱 화면 대신 설치 화면을 먼저 ----------
     안드로이드 크롬·엣지·삼성: 설치 버튼 → 폰의 설치 창. 다른 브라우저·카톡·인스타: 크롬으로 넘김.
     아이폰 사파리: 공유 → 홈 화면에 추가 → 추가 안내(설치 끝은 알 수 없어서 '다 했어요'). 카톡: 사파리로 넘김. 인스타 등: ··· → 외부 브라우저.
     아이폰은 홈 화면 앱의 저장소가 따로라 로그인은 설치한 앱 안에서. '설치 없이 쓰기'는 작은 링크로 남김(7일 동안 다시 안 띄움). */
  var gls = function(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e){ return null; } };
  {
    window.__hlInstallGate = true; /* 2026-12-29 토순이: __hlGate(미리 받기 함수)를 덮어써서 "is not a function" 오류가 났어요 */
    var gua = navigator.userAgent || '';
    var gIOS = /iPhone|iPad|iPod/i.test(gua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var gIPad = /iPad/i.test(gua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var gAnd = /Android/i.test(gua) || (__mob && !gIOS);
    var gKakao = /KAKAOTALK/i.test(gua);
    var gInApp = gKakao || /Instagram|FBAN|FBAV|FB_IAB|Line\/|NAVER\(inapp|TikTok|musical_ly|BytedanceWebview|; wv\)/i.test(gua);
    var gIOSv = (function(){ var m = gua.match(/OS (\d+)_(\d+)/); return m ? (+m[1] + (+m[2]) / 100) : 0; })();
    var gCriOS = /CriOS|EdgiOS/i.test(gua);
    var gSafari = gIOS && /Safari/i.test(gua) && !gCriOS && !/FxiOS|OPiOS/i.test(gua) && !gInApp;
    var gSam = /SamsungBrowser/i.test(gua);
    var gChromeA = gAnd && /Chrome\//.test(gua) && !gInApp && !/Firefox|OPR|UCBrowser|YaBrowser|MiuiBrowser|HuaweiBrowser|HeyTapBrowser/i.test(gua);
    var gKo = (gls('yoolmi-lang') || (/^ko/i.test(navigator.language || '') ? 'ko' : 'es')) === 'ko';
    /* 설치한 앱에서 구글로 나갔다가 탭으로 돌아온 경우(태블릿): 로그인은 뒤에서 마치고, 아이콘으로 돌아가라고 안내 */
    var gBack = gls('hl-auth-from-app') === '1', gOauth = /[?&]code=/.test(location.search) || !!gls('hl-auth-pending');
    /* 2026-12-31 10:52 사장님: 설치 전에 용량 · 시간을 알리고 정말 할지 묻기. 학생 화면에서 이미 물었으면(ok=1) 다시 묻지 않음 */
    var gYes = /[?&]ok=1/.test(location.search), gAsk = false;
    /* ob=1: 학생 화면의 처음 안내에서 옴. 설치하는 동안 그쪽에서 홈 화면 링크 이야기가 이어지므로 돌아가는 단추를 둠 */
    var gOb = /[?&]ob=1/.test(location.search);
    var toMe = function(){ return gOb ? '<button type="button" class="hg-pill" data-g="me">' + G.toMe + '</button>' : ''; };
    var gDeferred = null, gState = __have ? 'have' : __win ? 'win' : gBack ? 'back' : 'start', gEl = null, gTimer = 0;
    var GK = {
      title: '한글란디아를 앱으로 설치해요', sub: '홈 화면에 토순이 아이콘이 생기고, 앱처럼 전체 화면으로 열려요. 무료예요.',
      askT: '정말 앱을 설치할까요?', askA: '용량 약 120MB', askB: '와이파이로 1~4분', askS: '처음 열 때 한 번만 받아요', askY: '설치하기', askN: '나중에', toMe: '수업 화면으로 돌아가기',
      install: '앱 설치하기', again: '다시 설치하기', waiting: '설치 준비 중…',
      ok: '설치됐어요!', okSub: '홈 화면의 토순이 아이콘으로 열어 주세요. 로그인은 앱 안에서 구글로 해요.',
      manualT: '설치 창이 안 뜨면 이렇게 해요', ifNot: '안 열리면 이렇게 해요', and1: '오른쪽 위 ⋮ 메뉴를 눌러요', and2: '‘앱 설치’ 또는 ‘홈 화면에 추가’를 눌러요', and3: '‘설치’를 누르면 끝!',
      have: '이미 설치돼 있어요', haveSub: '다음부터는 홈 화면이나 앱 목록의 토순이 아이콘으로 열어요. 새로 설치하고 싶으면 아이콘을 길게 눌러 지운 뒤 다시 설치해 주세요.', haveGo: '앱 시작하기', win: '앱은 크롬에서 설치해요', winSub: '지금은 학생 화면 창 안이라 설치할 수 없어요. 크롬으로 열면 설치 버튼이 나와요.', winGo: '앱이 이미 있어요',
      already: '이미 설치했다면 홈 화면에서 토순이 아이콘을 찾아 열어요.',
      sam1: '아래쪽 ≡ 메뉴를 눌러요', sam2: '‘페이지 추가’ → ‘홈 화면’을 눌러요',
      toChrome: '크롬으로 열기', toChromeSub: '이 브라우저에서는 설치가 안 돼요. 크롬으로 열면 버튼 한 번으로 설치할 수 있어요.',
      noChrome: '크롬이 없나요? 먼저 크롬을 받아 주세요',
      toSafari: '사파리로 열기', inSub: '이 앱 안에서는 설치가 안 돼요. 브라우저로 열어 주세요.',
      igT: '오른쪽 위 ··· 를 누르고 ‘외부 브라우저에서 열기’를 눌러요', igA: '오른쪽 위 ⋮ 를 누르고 ‘다른 브라우저로 열기’를 눌러요',
      ios1: '아래쪽 공유 버튼을 눌러요', ios1p: '오른쪽 위 공유 버튼을 눌러요', ios1c: '주소창 오른쪽의 공유 버튼을 눌러요', ios1n: '(안 보이면 ⋯ 를 누르고 ‘공유’)',
      ios2: '‘홈 화면에 추가’를 눌러요', ios2n: '(안 보이면 목록을 위로 올려요)', ios3: '‘웹 앱으로 열기’가 켜진 채로 ‘추가’를 누르면 끝!',
      iosNote: '설치한 앱에서 구글로 한 번 더 로그인해요. 아이폰은 사파리와 앱이 따로 저장해요.',
      iosDone: '다 했어요', iosOk: '잘했어요!', iosOkSub: '이제 홈 화면의 토순이 아이콘으로 열어 주세요. 이 화면은 닫아도 돼요.',
      oldIOS: '이 아이폰에서는 사파리에서만 설치할 수 있어요. 주소를 복사해 사파리에 붙여 넣어 주세요.',
      copy: '주소 복사', copied: '복사했어요! 브라우저 주소창에 붙여 넣어요.',
      pc: '휴대폰으로 설치해요', pcSub: '한글란디아는 휴대폰 앱이에요. 휴대폰 카메라로 coreanayoolmi.com/me 의 QR을 찍거나, 휴대폰에서 이 주소를 열어 주세요.',
      back: '앱에서 이어서 해요', backSub: '이 창은 닫고, 홈 화면의 토순이 아이콘을 눌러 주세요.', backNo: '아이콘이 없어요', wifi: '처음 열 때 그림과 소리 약 120MB를 받아요. 와이파이로 1~4분쯤 걸려요.'
    }, GE = {
      title: 'Instala Hangulandia como app', sub: 'Tendrás el ícono de Tosuni en tu pantalla de inicio y se abrirá a pantalla completa. Es gratis.',
      askT: '¿Quieres instalar la app?', askA: 'Unos 120 MB', askB: '1 a 4 min con wifi', askS: 'Se descarga una sola vez, al abrirla', askY: 'Instalar', askN: 'Más tarde', toMe: 'Volver a mi clase',
      install: 'Instalar app', again: 'Instalar otra vez', waiting: 'Preparando la instalación…',
      ok: '¡Listo, ya está instalada!', okSub: 'Ábrela con el ícono de Tosuni en tu pantalla de inicio. Inicia sesión con Google dentro de la app.',
      manualT: 'Si no aparece la ventana, hazlo así', ifNot: 'Si no se abre, hazlo así', and1: 'Toca el menú ⋮ arriba a la derecha', and2: 'Toca “Instalar app” o “Agregar a la pantalla principal”', and3: 'Toca “Instalar”. ¡Listo!',
      have: 'Ya está instalada', haveSub: 'Ábrela con el ícono de Tosuni en tu pantalla de inicio o en la lista de apps. Si quieres instalarla de nuevo, mantén presionado el ícono, elimínala y vuelve a instalarla.', haveGo: 'Abrir la app', win: 'Instala la app desde Chrome', winSub: 'Estás dentro de tu página de clases y aquí no se puede instalar. En Chrome verás el botón para instalarla.', winGo: 'Ya tengo la app',
      already: 'Si ya la instalaste, búscala en tu pantalla de inicio con el ícono de Tosuni.',
      sam1: 'Toca el menú ≡ abajo', sam2: 'Toca “Agregar página” → “Pantalla de inicio”',
      toChrome: 'Abrir en Chrome', toChromeSub: 'En este navegador no se puede instalar. En Chrome se instala con un solo botón.',
      noChrome: '¿No tienes Chrome? Descárgalo primero',
      toSafari: 'Abrir en Safari', inSub: 'Dentro de esta app no se puede instalar. Ábrela en el navegador.',
      igT: 'Toca ··· arriba a la derecha y elige “Abrir en el navegador”', igA: 'Toca ⋮ arriba a la derecha y elige “Abrir en otro navegador”',
      ios1: 'Toca el botón Compartir abajo', ios1p: 'Toca el botón Compartir arriba a la derecha', ios1c: 'Toca el botón Compartir junto a la dirección', ios1n: '(si no lo ves, toca ⋯ y luego Compartir)',
      ios2: 'Toca “Agregar a inicio”', ios2n: '(si no aparece, desliza la lista hacia arriba)', ios3: 'Deja activado “Abrir como app web” y toca “Agregar”. ¡Listo!',
      iosNote: 'En la app instalada vuelves a iniciar sesión con Google una vez. En iPhone, Safari y la app guardan por separado.',
      iosDone: 'Ya lo hice', iosOk: '¡Muy bien!', iosOkSub: 'Ahora ábrela con el ícono de Tosuni en tu pantalla de inicio. Puedes cerrar esta página.',
      oldIOS: 'En este iPhone solo se puede instalar desde Safari. Copia la dirección y pégala en Safari.',
      copy: 'Copiar dirección', copied: '¡Copiada! Pégala en la barra del navegador.',
      pc: 'Instálala en tu celular', pcSub: 'Hangulandia es una app para celular. Escanea el código QR de coreanayoolmi.com/me con la cámara o abre esta dirección en tu celular.',
      back: 'Sigue en la app', backSub: 'Cierra esta ventana y toca el ícono de Tosuni en tu pantalla de inicio.', backNo: 'No tengo el ícono', wifi: 'La primera vez descarga unos 120 MB de dibujos y sonidos: de 1 a 4 minutos con wifi.'
    };
    var G = gKo ? GK : GE;
    var gURL = 'https://coreanayoolmi.com/app' + (gAnd ? '?d=and' : gIOS ? '?d=ios' : '');
    var gHere = location.href.replace(/#.*$/, '');
    var intentChrome = 'intent://' + location.host + location.pathname + location.search + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(gHere) + ';end';
    var winChrome = 'intent://' + location.host + location.pathname + '?d=and&ok=1#Intent;scheme=https;package=com.android.chrome;end';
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
      '#hl-gate .hg-sm{font-size:13px;line-height:1.55;color:#6B5D52;margin:6px 0;text-align:center;word-break:keep-all}#hl-gate .hg-ok{text-align:center;margin:8px 0 6px}#hl-gate .hg-gok{width:56px;height:56px}#hl-gate .hg-ok b{display:block;font-size:20px;margin-top:6px}' +
      '#hl-gate .hg-aq{display:flex;justify-content:center;gap:22px;margin:6px 0;font-size:16px}' +
      '#hl-gate .hg-sp{flex:1}#hl-gate.ios .hg-w{padding-bottom:calc(56px + env(safe-area-inset-bottom))}#hl-gate .hg-skip{display:block;margin:18px auto 0;background:none;border:0;font:inherit;font-size:13px;color:#82601C;font-weight:700;min-height:44px;cursor:pointer}#hl-gate .hg-nc{margin:2px auto 6px;min-height:0;padding:13px 8px;text-align:center;text-decoration:underline;text-underline-offset:4px}' +
      '#hl-gate .hg-ar{position:fixed;left:50%;bottom:calc(6px + env(safe-area-inset-bottom));transform:translateX(-50%);width:0;height:0;border-left:14px solid transparent;border-right:14px solid transparent;border-top:18px solid #F4D36B;animation:hlb 1s ease-in-out infinite}' +
      '#hl-gate .hg-ar.top{bottom:auto;top:calc(4px + env(safe-area-inset-top));left:auto;right:18px;transform:none;border-top:0;border-bottom:18px solid #F4D36B}' +
      '@keyframes hlb{50%{margin-bottom:8px}}#hl-gate .hg-ar.top{animation:hlt 1s ease-in-out infinite}@keyframes hlt{50%{margin-top:8px}}';
    var li = function(n, ic, t, s){ return '<li><span class="hg-n">' + n + '</span>' + (ic || '') + '<span>' + t + (s ? '<small>' + s + '</small>' : '') + '</span></li>'; };
    var copyBtn = function(){ return '<button type="button" class="hg-pill hg-pill2" data-g="copy">' + G.copy + '</button><p class="hg-sm" data-g="cmsg" hidden>' + G.copied + '</p>'; };
    /* 2026-12-30 12:05 사장님: 크롬이 없는 폰은 '크롬으로 열기'를 눌러도 같은 화면으로 돌아와 막혔어요 → 플레이 스토어의 크롬으로 */
    var noChrome = function(){ return '<a class="hg-skip hg-nc" href="https://play.google.com/store/apps/details?id=com.android.chrome">' + G.noChrome + '</a>'; };
    function body(){
      if (gState === 'win') return '<a class="hg-pill" href="' + winChrome + '">' + G.toChrome + '</a>' + noChrome() + copyBtn() + '<button type="button" class="hg-skip" data-g="open">' + G.winGo + '</button>';
      if (gState === 'have') return '<div class="hg-ok">' + CHECK + '<b>' + G.have + '</b></div><p class="hg-sm">' + G.haveSub + '</p><button type="button" class="hg-pill hg-pill2" data-g="open">' + G.haveGo + '</button>';
      if (gState === 'back' && (gAnd || gIOS)) return '';
      if (gState === 'ok') return '<div class="hg-ok">' + CHECK + '<b>' + G.ok + '</b></div><p class="hg-sm">' + G.okSub + '</p>' + toMe();
      if (gState === 'iosok') return '<div class="hg-ok">' + CHECK + '<b>' + G.iosOk + '</b></div><p class="hg-sm">' + G.iosOkSub + '</p>' + toMe();
      /* 안드로이드 */
      if (gAnd) {
        if (gKakao) return '<a class="hg-pill" href="' + kakaoOut + '">' + G.toChrome + '</a><p class="hg-sm">' + G.inSub + '</p><p class="hg-st">' + G.ifNot + '</p><ol>' + li(1, DOTS, G.igA) + '</ol>' + copyBtn();
        if (gInApp || (!gChromeA && !gSam)) return '<a class="hg-pill" href="' + intentChrome + '">' + G.toChrome + '</a><p class="hg-sm">' + (gInApp ? G.inSub : G.toChromeSub) + '</p>' + noChrome() + (gInApp ? '<p class="hg-st">' + G.ifNot + '</p><ol>' + li(1, DOTS, G.igA) + '</ol>' : '') + copyBtn();
        if (gAsk && gDeferred) return '<p class="hg-aq"><b>' + G.askA + '</b><b>' + G.askB + '</b></p><p class="hg-sm">' + G.askS + '</p><button type="button" class="hg-pill" data-g="yes">' + G.askY + '</button><button type="button" class="hg-skip hg-nc" data-g="no">' + G.askN + '</button>';
        var top = gDeferred ? '<button type="button" class="hg-pill" data-g="go">' + (gState === 'again' ? G.again : G.install) + '</button>'
          : '<button type="button" class="hg-pill" disabled>' + G.waiting + '</button>';
        var man = gState === 'manual' || gState === 'again' ? '<p class="hg-st">' + G.manualT + '</p><ol>' + (gSam ? li(1, '', G.sam1) + li(2, PLUS, G.sam2) : li(1, DOTS, G.and1) + li(2, PLUS, G.and2) + li(3, '', G.and3)) + '</ol><p class="hg-sm">' + G.already + '</p>' + (gSam ? '<a class="hg-pill hg-pill2" href="' + intentChrome + '">' + G.toChrome + '</a>' + noChrome() : '') : '';
        if (gState === 'manual' && !gDeferred) top = '';
        return top + man + '<p class="hg-sm">' + G.wifi + '</p>';
      }
      /* 아이폰·아이패드 */
      if (gIOS) {
        if (gKakao) return '<a class="hg-pill" href="' + kakaoOut + '">' + G.toSafari + '</a><p class="hg-sm">' + G.inSub + '</p>' + copyBtn();
        if (gInApp) return '<p class="hg-note">' + G.inSub + '</p><ol>' + li(1, '', G.igT) + '</ol>' + copyBtn();
        if (gCriOS && gIOSv < 16.4 || (!gSafari && !gCriOS)) return '<p class="hg-note">' + G.oldIOS + '</p>' + copyBtn();
        var s1 = gCriOS ? G.ios1c : gIPad ? G.ios1p : G.ios1;
        return '<ol>' + li(1, SHARE, s1, gCriOS ? '' : G.ios1n) + li(2, PLUS, G.ios2, G.ios2n) + li(3, '', G.ios3) + '</ol><p class="hg-note">' + G.iosNote + '</p><p class="hg-sm">' + G.wifi + '</p>' +
          '<button type="button" class="hg-pill" data-g="iosdone">' + G.iosDone + '</button>' + (gCriOS || gIPad ? '<i class="hg-ar top"></i>' : '<i class="hg-ar"></i>');
      }
      /* 컴퓨터 */
      return '<p class="hg-note">' + G.pcSub + '</p>' + copyBtn();
    }
    function draw(){
      if (!document.body) return;
      if (!gEl) {
        var st = document.createElement('style'); st.textContent = gcss; document.head.appendChild(st);
        gEl = document.createElement('div'); gEl.id = 'hl-gate'; if (gIOS) gEl.className = 'ios'; gEl.setAttribute('role', 'dialog'); gEl.setAttribute('aria-modal', 'true');
        document.body.appendChild(gEl);
        gEl.addEventListener('click', onClick);
        ['pointerdown', 'touchstart', 'keydown'].forEach(function(n){ gEl.addEventListener(n, function(e){ e.stopPropagation(); }, { passive: true }); });
        document.documentElement.style.overflow = 'hidden';
      }
      var isPC = !gAnd && !gIOS;
      gEl.innerHTML = '<div class="hg-w"><div class="hg-tp"><button type="button" data-g="ko" class="' + (gKo ? 'on' : '') + '">한국어</button><button type="button" data-g="es" class="' + (gKo ? '' : 'on') + '">Español</button></div>' +
        '<div class="hg-hd"><img src="icon-192.png" alt=""><h1>' + (isPC ? G.pc : gState === 'have' ? 'HANGULANDIA' : gState === 'win' ? G.win : gState === 'back' ? G.back : gAsk && gDeferred ? G.askT : G.title) + '</h1>' + (isPC || gState === 'have' || (gAsk && gDeferred) ? '' : gState === 'win' ? '<p>' + G.winSub + '</p>' : gState === 'back' ? '<p>' + G.backSub + '</p>' : '<p>' + G.sub + '</p>') + '</div>' + body() +
        '<div class="hg-sp"></div>' + (gState === 'back' ? '<button type="button" class="hg-skip" data-g="backno">' + G.backNo + '</button>' : '') + '</div>';
      gEl.setAttribute('aria-label', G.title);
    }
    /* 막힌 동안 앱은 뒤에서 돌지 않게(소리 · 이야기 영상 · 데이터). 로그인 마무리 중이면 그대로 둬요 */
    function quiet(){ if (gOauth) return; var n = 0, t = setInterval(function(){ var f = document.getElementById('hl-f'); if (f && f.src && !/about:blank$/.test(f.src)) f.src = 'about:blank'; [].forEach.call(document.querySelectorAll('video,audio'), function(m){ try { m.pause(); m.muted = true; } catch(e){} }); if (++n > 60) clearInterval(t); }, 300); }
    function arm(){ clearTimeout(gTimer); if (gAnd && (gChromeA || gSam) && !gInApp) gTimer = setTimeout(function(){ if (!gDeferred && gState === 'start') { gState = 'manual'; draw(); } }, 3500); }
    function onClick(e){
      var b = e.target.closest('[data-g]'); if (!b) return; var k = b.getAttribute('data-g');
      if (k === 'ko' || k === 'es') { e.preventDefault(); gKo = k === 'ko'; G = gKo ? GK : GE; gls('yoolmi-lang', k); draw(); return; }
      if (k === 'backno') { e.preventDefault(); gState = 'start'; draw(); arm(); return; }
      if (k === 'open') { e.preventDefault(); location.replace(location.pathname); return; }
      if (k === 'copy') { e.preventDefault(); var done = function(){ var m = gEl && gEl.querySelector('[data-g="cmsg"]'); if (m) m.hidden = false; };
        try { navigator.clipboard.writeText(gURL).then(done, function(){ window.prompt(G.copy, gURL); }); } catch (x) { window.prompt(G.copy, gURL); } return; }
      if (k === 'iosdone') { e.preventDefault(); gState = 'iosok'; gls('hl-inst-hide', String(Date.now() + 30 * 86400000)); draw(); return; }
      if (k === 'me') { e.preventDefault(); try { window.close(); } catch (x) {} setTimeout(function(){ location.href = 'https://coreanayoolmi.com/me'; }, 400); return; }
      if (k === 'no') { e.preventDefault(); gAsk = false; draw(); return; }
      if (k === 'go' && !gYes && gDeferred) { e.preventDefault(); gAsk = true; draw(); return; }
      if (k === 'go' || k === 'yes') { e.preventDefault(); if (!gDeferred) return; gYes = true; gAsk = false; var d = gDeferred; gDeferred = null;
        d.prompt(); d.userChoice.then(function(r){ if (r && r.outcome === 'accepted') { gState = 'ok'; gls('hl-inst-hide', String(Date.now() + 365 * 86400000)); } else { gState = 'again'; } draw(); }).catch(function(){ gState = 'manual'; draw(); });
        draw(); return; }
    }
    window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); gDeferred = e; if (gState !== 'again' && gState !== 'ok' && gState !== 'back' && gState !== 'have' && gState !== 'win') gState = 'start'; clearTimeout(gTimer); draw(); });
    window.addEventListener('appinstalled', function(){ gState = 'ok'; gls('hl-inst-hide', String(Date.now() + 365 * 86400000)); draw(); });
    var gStart = function(){ draw(); arm(); quiet(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', gStart); else gStart();
  }
})();

/* 맵 배경이 살아 움직이게 (2026-12-27 사장님: "생동감 있게 살아 움직이는 것처럼"). 쓰는 곳: Mapa
   그림은 그대로 두고, 그림 안의 불꽃 · 연기 · 풀 · 구름 · 물 자리만 WebGL로 천천히 움직인다. WebGL이 없거나 "움직임 줄이기"면 멈춘 그림 그대로.
   HLLive.show(장면 상자, 'p-b1') 지금 보이는 장면 하나만 그린다.
   자리는 그림 크기를 1로 본 값. F 불꽃 [가운데 x, 바닥 y, 폭, 높이] · S 연기 [x, 바닥 y, 폭, 높이, 진하기] · P 풀 [x, 바닥 y, 폭, 높이, 세기]
   C 구름 [x, y, 반폭, 반높이] · W 흐르는 물 [x0, y0, x1, y1] · L 잔잔한 물 · G 푸른 잎이 있는 네모 · A 깃발 · M 안개 [x, y, 반폭, 반높이, 진하기] */
(() => {
  'use strict';
  const D = document, W = window;
  const SC = [[.21, .19, .25, .1], [.86, .255, .19, .08], [.29, .32, .14, .06]];
  const SEED = { C: SC,
    F: [[.147, .695, .14, .105], [.345, .54, .085, .06], [.825, .565, .08, .06]],
    S: [[.147, .60, .09, .3, .5], [.345, .485, .07, .24, .5], [.825, .505, .07, .26, .5], [.16, .52, .06, .16, .4]],
    P: [[.05, .62, .16, .11], [.25, .625, .1, .1], [.33, .62, .1, .09], [.03, .80, .13, .15], [.145, .81, .12, .1], [.05, .915, .15, .12], [.70, .62, .12, .08], [.785, .70, .11, .13], [.86, .73, .12, .1], [.905, .685, .12, .13], [.97, .6, .1, .08], [.955, .82, .12, .16], [.89, .87, .13, .1], [.95, .955, .12, .06]] };
  const SEEDR = { C: SC, G: [[0, .5, .38, .84], [.62, .5, 1, .9]], P: [[.08, .66, .2, .16], [.17, .64, .12, .14], [.06, .8, .16, .18], [.25, .64, .1, .1], [.31, .6, .08, .09], [.78, .66, .1, .12], [.86, .64, .12, .14], [.93, .76, .14, .18], [.97, .64, .1, .12], [.68, .6, .08, .09]] };
  const SCL = [[.08, .075, .16, .06], [.95, .08, .14, .06], [.8, .125, .14, .05]];
  const TREE = [[0, .13, .42, .62], [.6, .13, 1, .62], [0, .5, .3, .98], [.64, .5, 1, 1], [.28, .26, .46, .62], [.56, .26, .72, .62]];
  const SIDE = [[0, .2, .44, 1], [.56, .2, 1, 1]];
  const PUFF = [[.1, .36, .24, .1], [.9, .4, .24, .12], [.08, .58, .2, .1], [.93, .62, .18, .1], [.2, .27, .16, .05], [.8, .3, .16, .06]];
  const FOG = [[.2, .06, .5, .1, .5], [.75, .14, .5, .12, .5], [.1, .82, .3, .12, .4], [.92, .8, .3, .14, .4], [.6, .3, .4, .06, .3]];
  const DC = [[.18, .175, .16, .05], [.82, .235, .12, .04], [.92, .76, .16, .08], [.08, .84, .16, .08], [.95, .95, .16, .07]];
  const PC = [[.15, .125, .15, .05], [.9, .1, .13, .045], [.95, .87, .16, .1], [.08, .89, .14, .1]];
  const DGR = [[.3, .96, .14, .09], [.36, .885, .09, .05], [.66, .82, .08, .04], [.42, .76, .07, .035]];
  const T = {
    's-b1': SEED, 's-b2': SEED, 's-b3': SEED, 's-b4': SEED, 's-r1': SEEDR, 's-r2': SEEDR, 's-r3': SEEDR, 's-r4': SEEDR,
    's-w': { C: SC, G: SEEDR.G, P: SEEDR.P, W: [[.03, .49, .95, 1]], rv: 1 },
    'p-b1': { C: [[.08, .08, .2, .06], [.93, .09, .16, .05]], F: [[.275, .33, .075, .05], [.777, .458, .085, .065], [.09, .758, .08, .06]], S: [[.275, .29, .07, .24, .55], [.777, .41, .08, .2, .55], [.09, .71, .07, .14, .5]],
      P: [[.08, .6, .17, .11], [.27, .455, .1, .07], [.19, .58, .1, .05], [.06, .85, .16, .09], [.06, .99, .13, .09], [.17, .95, .09, .05], [.73, .6, .1, .12], [.92, .63, .16, .13], [.81, .65, .1, .08], [.9, .76, .13, .08], [.92, .85, .14, .08], [.94, .99, .18, .1], [.81, .945, .08, .04]] },
    'p-b2': { C: [[.18, .045, .17, .05], [.77, .13, .12, .035], [.95, .09, .1, .04], [.06, .55, .12, .08]], F: [[.28, .295, .075, .05], [.18, .448, .09, .065], [.82, .245, .09, .045]], S: [[.28, .255, .07, .18, .5], [.18, .4, .08, .13, .5], [.84, .21, .08, .22, .5]],
      P: [[.14, .69, .16, .14], [.08, .83, .14, .12], [.33, .4, .07, .06], [.86, .72, .15, .1], [.06, .97, .12, .07], [.17, .94, .09, .05], [.96, .96, .12, .07], [.93, .73, .12, .05], [.17, .78, .09, .04], [.82, .8, .1, .05], [.87, .85, .1, .05], [.26, .57, .08, .04]] },
    'p-b3': { C: SCL.concat(PUFF), S: [[.27, .27, .07, .18, .4], [.77, .27, .07, .16, .4]], P: [[.33, .42, .08, .09], [.27, .53, .09, .09], [.21, .62, .11, .1], [.15, .73, .13, .12], [.08, .84, .15, .13], [.68, .44, .08, .1], [.73, .55, .09, .1], [.8, .64, .11, .11], [.86, .75, .13, .13], [.93, .84, .14, .12], [.05, .97, .12, .07], [.16, .94, .09, .05], [.82, .945, .09, .05], [.95, .975, .12, .07]] },
    'p-r1': { C: SCL, G: TREE }, 'p-r2': { C: SCL.concat([[.06, .56, .12, .07], [.95, .58, .1, .08]]), G: SIDE, P: [[.1, .24, .14, .12, .6], [.23, .31, .08, .05, .6], [.885, .36, .12, .1, .6]] },
    'p-r3': { C: SCL.concat(PUFF), G: SIDE },
    'p-w1': { C: SCL, G: TREE, W: [[0, .23, .42, .84]] }, 'p-w2': { C: SCL.concat([[.95, .58, .1, .08]]), G: SIDE, W: [[0, .24, .4, .84]] }, 'p-w3': { C: [[.95, .08, .14, .06], [.8, .125, .14, .05], [.9, .4, .24, .12], [.93, .62, .18, .1]], G: SIDE, W: [[.28, .2, .42, .3], [.2, .27, .4, .42], [.1, .38, .34, .5], [0, .48, .26, .77]] },
    'p-top': { C: SCL.concat([[.12, .27, .2, .06], [.2, .45, .24, .08], [.85, .24, .16, .03], [.3, .57, .24, .05]]), G: [[0, .6, .32, 1], [.7, .78, 1, 1], [.5, .55, .7, .68]], A: [[.655, .43, .775, .495]], S: [[.895, .455, .07, .16, .35]] },
    'p-d1': { C: [[.1, .045, .14, .045], [.91, .04, .14, .045]], G: [[0, .25, .46, 1], [.54, .25, 1, 1]] }, 'p-d2': { C: [[.1, .045, .14, .045], [.91, .04, .14, .045], [.12, .17, .2, .06], [.9, .19, .2, .07], [.12, .32, .22, .09], [.9, .34, .2, .1], [.85, .44, .16, .05]], G: [[0, .33, .4, 1], [.6, .33, 1, 1]] },
    'p-d3': { C: [[.9, .06, .15, .05], [.68, .095, .12, .02], [.15, .33, .24, .08], [.85, .3, .24, .08], [.12, .48, .22, .1], [.85, .5, .24, .1]], G: [[0, .55, .45, 1], [.55, .55, 1, 1]] },
    'g-b1': { dk: 1, M: FOG, C: DC, S: [[.29, .36, .09, .24, .6], [.6, .28, .05, .12, .4]], P: [[.08, .44, .2, .13, .3], [.33, .97, .14, .05], [.37, .885, .08, .03], [.86, .59, .13, .08, .7], [.79, .485, .08, .03]], W: [[.15, .62, .24, .78]] },
    'g-b2': { dk: 1, M: FOG, C: DC, S: [[.38, .31, .07, .2, .5], [.62, .27, .05, .1, .4]], P: [[.09, .42, .2, .14, .3], [.28, .945, .12, .05], [.31, .86, .08, .03], [.64, .79, .08, .03], [.61, .605, .07, .03], [.41, .73, .07, .025]], L: [[.05, .48, .93, .6]], W: [[.83, .59, .93, .78]] },
    'g-b3': { dk: 1, M: FOG, C: DC, S: [[.27, .28, .07, .18, .4], [.64, .26, .06, .16, .4]], P: [[.17, .44, .22, .1, .3], [.3, .97, .12, .07], [.31, .86, .08, .03], [.64, .79, .08, .03], [.87, .585, .13, .07, .7], [.3, .57, .09, .05]] },
    'g-b4': { dk: 1, M: FOG, C: DC.slice(2), S: [[.3, .24, .08, .22, .5], [.55, .24, .08, .22, .5]], P: [[.14, .38, .28, .13, .3], [.27, .99, .12, .04], [.31, .885, .09, .03], [.39, .75, .07, .025], [.68, .66, .08, .04], [.36, .64, .07, .03]], L: [[.54, .565, .94, .64]], W: [[.85, .63, .93, .78]] },
    'g-r1': { C: PC.concat([[.34, .265, .1, .03]]), P: [[.12, .45, .24, .2, .5], [.24, .65, .28, .12], [.76, .63, .4, .11], [.82, .505, .1, .04]], G: [[0, .5, 1, .72]], W: [[.1, .67, .23, .81]] },
    'g-r2': { C: [[.1, .08, .12, .05], [.93, .07, .12, .06], [.95, .87, .16, .1], [.08, .89, .14, .1], [.75, .16, .16, .04]], P: [[.1, .44, .26, .2, .5]], G: [[0, .4, 1, .7]], L: [[.03, .48, .93, .64]], W: [[.82, .62, .91, .78]] },
    'g-r3': { C: [[.9, .1, .13, .03], [.08, .12, .1, .03], [.95, .85, .16, .1], [.06, .82, .14, .08], [.3, .22, .14, .035]], P: [[.18, .44, .34, .13, .4], [.85, .62, .24, .09]], G: [[0, .4, 1, .72]], W: [[.48, .24, .53, .31], [.68, .24, .74, .31]] },
    'g-r4': { C: [[.12, .09, .12, .04], [.95, .13, .12, .04], [.3, .24, .14, .035], [.9, .3, .12, .04], [.95, .88, .16, .12], [.06, .88, .12, .12]], P: [[.13, .4, .28, .13, .4], [.77, .615, .1, .05]], G: [[0, .4, 1, .7]], L: [[.53, .56, .93, .635]], W: [[.84, .61, .93, .78]] }
  };
  const get = (k) => T[k] || T[k.slice(0, 3)] || null;
  const MW = 195, MH = 292, IW = 780, IH = 1170;
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D I,A,B;uniform float t,dk,rv;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+3.7)*.3+n(p*4.3+9.1)*.15;}
void main(){vec4 a=texture2D(A,v),b=texture2D(B,v);vec2 d=vec2(0.);float ph=a.g*6.283;
d.x+=a.r*(.0085*sin(t*1.05+ph+v.x*4.)+.0032*sin(t*2.3+ph*2.+v.y*14.));
d.x+=a.a*.02*sin(t*.2+ph);d.y+=a.a*.003*sin(t*.33+ph);
float f=a.b;if(f>.004){float g=n(vec2(v.x*26.,v.y*30.+t*3.1))-.5,k=n(vec2(ph+t*2.4,v.x*9.))-.5;d.x+=f*(.034*g+.008*sin(t*3.7+ph));d.y+=f*.022*k;}
float s=b.b;if(s>.004)d.x+=s*.007*sin(v.y*42.+t*1.25);
if(b.a>.004)d.y+=b.a*.0065*sin(v.x*52.-t*3.4);
if(b.g>.004){d.x+=b.g*.0032*sin(v.y*210.+t*1.5+3.*sin(v.x*9.));d.y+=b.g*.0012*sin(v.x*46.+t*1.1);}
vec3 c;float w=b.r;if(w>.02){vec2 fl=rv>.5?vec2((v.x-.5)*.055,.034)*smoothstep(.47,.8,v.y)*w:vec2(0.,.034)*w;float sp=rv>.5?.34:.8,jt=n(v*vec2(7.,9.)),p0=fract(t*sp+jt),p1=fract(t*sp+jt+.5);d.x+=w*.0016*sin(v.y*90.-t*3.);
vec2 q0=v+d-fl*(p0-.5),q1=v+d-fl*(p1-.5);float k0=1.-abs(1.-2.*p0),w0=k0*smoothstep(.35,.9,texture2D(B,q0).r)+.004,w1=(1.-k0)*smoothstep(.35,.9,texture2D(B,q1).r)+.004;vec3 b0=texture2D(I,v+d).rgb,m=(texture2D(I,q0).rgb*w0+texture2D(I,q1).rgb*w1)/(w0+w1);float o=smoothstep(.25,.75,w);m+=(m-vec3(.45,.76,.95))*.35*(w0*w1)/((w0+w1)*(w0+w1))*4.*(1.-dk);c=mix(b0,m,o);}
else c=texture2D(I,v+d).rgb;
if(f>.004)c*=1.+f*.1*(n(vec2(t*5.,ph))-.35);
if(s>.004){float q=dk>.5?fb(vec2(v.x*5.-t*.07,v.y*11.+t*.13)):fb(vec2(v.x*13.+.5*sin(v.y*16.+t*.6),v.y*10.+t*.42));vec3 sc=dk>.5?vec3(.24,.22,.28):vec3(.93,.9,.9);c=mix(c,sc,s*smoothstep(.36,.78,q)*(dk>.5?.75:.62));}
gl_FragColor=vec4(c,1.);}`;
  let gl = null, cv = null, pr = null, U = {}, cur = null, raf = 0, last = 0, t0 = 0, dead = false, slow = 0, gap = 33; const TX = {};
  const calm = () => { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  function init() {
    if (gl || dead) return !!gl;
    try {
      cv = D.createElement('canvas'); cv.width = IW; cv.height = IH; cv.setAttribute('aria-hidden', 'true');
      gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) { dead = true; return false; }
      const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      ['I', 'A', 'B', 't', 'dk', 'rv'].forEach((k) => { U[k] = gl.getUniformLocation(pr, k); }); gl.uniform1i(U.I, 0); gl.uniform1i(U.A, 1); gl.uniform1i(U.B, 2);
      cv.addEventListener('webglcontextlost', () => { dead = true; stop(); gl = null; });
    } catch (e) { console.warn('[live]', e && e.message); dead = true; gl = null; return false; }
    return true;
  }
  const tex = (up) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach((q) => gl.texParameteri(gl.TEXTURE_2D, q[0], q[1])); up(); return x; };
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function maps(R, im) { // 자리표 두 장: A = 흔들림 · 박자 · 불 · 구름, B = 흐르는 물 · 잔물 · 연기 · 깃발
    const a = new Float32Array(MW * MH * 4), b = new Float32Array(MW * MH * 4); for (let i = 0; i < MW * MH; i++) a[i * 4 + 1] = .5;
    const each = (x0, y0, x1, y1, fn) => { for (let y = Math.max(0, Math.floor(y0 * MH)); y < Math.min(MH, Math.ceil(y1 * MH)); y++) for (let x = Math.max(0, Math.floor(x0 * MW)); x < Math.min(MW, Math.ceil(x1 * MW)); x++) fn((y * MW + x) * 4, (x + .5) / MW, (y + .5) / MH); };
    let px = null; if (R.G || R.W || R.L) { const c = D.createElement('canvas'); c.width = MW; c.height = MH; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, MW, MH); px = g.getImageData(0, 0, MW, MH).data; }
    const gate = (box, ok, put, foam) => { const m = new Float32Array(MW * MH); box.forEach((q) => each(q[0], q[1], q[2], q[3], (i, x, y) => { if (ok(px[i], px[i + 1], px[i + 2])) m[i / 4] = Math.min(1, 30 * Math.min(x - q[0] + (q[0] <= 0 ? 1 : 0), q[2] - x + (q[2] >= 1 ? 1 : 0), y - q[1], q[3] - y + (q[3] >= 1 ? 1 : 0))); })); if (foam) { /* 물속의 흰 물결 · 거품도 같이 흐르게: 물 가까이의 흰 점 */ const o = m.slice(); box.forEach((q) => each(q[0], q[1], q[2], q[3], (i, x, y) => { const k = i / 4; if (o[k] || px[i] < 185 || px[i + 2] < 215 || px[i + 2] < px[i] - 4) return; if (R.rv && Math.abs(x - .5) > .03 + (y - .48) * .95) return; const X = k % MW, Y = (k / MW) | 0; for (let j = -foam; j <= foam; j++) for (let e = -foam; e <= foam; e++) { const xx = X + e, yy = Y + j; if (xx >= 0 && xx < MW && yy >= 0 && yy < MH && o[yy * MW + xx]) { m[k] = 1; return; } } })); } const r = 2;
      for (let y = r; y < MH - r; y++) for (let x = 0; x < MW; x++) { let s = 0, c = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = x + i; if (X < 0 || X >= MW) continue; s += m[(y + j) * MW + X]; c++; } const v = s / c; if (v > 0) put((y * MW + x) * 4, v, x / MW, y / MH); } };
    if (R.G) gate(R.G, (r, g, bl) => g > r + 6 && g > bl + 26, (i, v, x, y) => { a[i] = Math.max(a[i], v * v * .62); a[i + 1] = .5 + .32 * Math.sin(x * 11 + y * 7); });
    (R.P || []).forEach((q, n) => { const s = q[4] == null ? 1 : q[4]; each(q[0] - q[2] * .75, q[1] - q[3] * 1.25, q[0] + q[2] * .75, q[1], (i, x, y) => { const u = (q[1] - y) / q[3], e = 1 - ss(.55, 1.45, Math.abs(x - q[0]) / (q[2] / 2)), v = s * Math.pow(Math.min(1, u), 1.35) * e * (1 - ss(1, 1.25, u)); if (v > a[i]) { a[i] = v; a[i + 1] = (n * .37) % 1; } }); });
    (R.C || []).forEach((q, n) => each(q[0] - q[2], q[1] - q[3], q[0] + q[2], q[1] + q[3], (i, x, y) => { const r = Math.hypot((x - q[0]) / q[2], (y - q[1]) / q[3]), v = 1 - ss(.62, 1, r); if (v > a[i + 3] && a[i] < .1) { a[i + 3] = v; a[i + 1] = (n * .29 + .1) % 1; } }));
    (R.F || []).forEach((q, n) => each(q[0] - q[2], q[1] - q[3] * 1.3, q[0] + q[2], q[1], (i, x, y) => { const u = (q[1] - y) / q[3], e = 1 - ss(.45, 1, Math.abs(x - q[0]) / (q[2] / 2 * (1 - .5 * Math.min(1, u)))), v = Math.pow(Math.min(1, u), .9) * e * (1 - ss(1.02, 1.3, u)); if (v > a[i + 2]) { a[i + 2] = v; a[i] *= 1 - v; a[i + 1] = (n * .41 + .13) % 1; } }));
    (R.S || []).forEach((q, n) => each(q[0] - q[2] * 1.6, q[1] - q[3], q[0] + q[2] * 1.6, q[1], (i, x, y) => { const u = (q[1] - y) / q[3], cx = q[0] + .018 * Math.sin(u * 5 + n), hw = q[2] * (.28 + .85 * u), v = q[4] * (1 - ss(.3, 1, Math.abs(x - cx) / hw)) * ss(0, .14, u) * (1 - ss(.45, 1, u)); b[i + 2] = Math.max(b[i + 2], v); }));
    (R.M || []).forEach((q) => each(q[0] - q[2], q[1] - q[3], q[0] + q[2], q[1] + q[3], (i, x, y) => { const v = q[4] * (1 - ss(.2, 1, Math.hypot((x - q[0]) / q[2], (y - q[1]) / q[3]))); b[i + 2] = Math.max(b[i + 2], v); }));
    const blue = R.dk ? (r, g, bl) => bl > r + 8 && bl >= g - 2 : (r, g, bl) => bl > r + 34 && bl > 150;
    if (R.W) gate(R.W, blue, (i, v) => { b[i] = v; a[i] *= 1 - v; a[i + 3] *= 1 - v; }, R.rv ? 5 : 2);
    if (R.L) gate(R.L, blue, (i, v) => { b[i + 1] = v; a[i] *= 1 - v; });
    (R.A || []).forEach((q) => each(q[0], q[1], q[2], q[3], (i, x, y) => { b[i + 3] = ss(0, .5, (x - q[0]) / (q[2] - q[0])) * (1 - ss(.35, .5, Math.abs(y - (q[1] + q[3]) / 2) / (q[3] - q[1]))) * (1 - ss(.9, 1, (x - q[0]) / (q[2] - q[0]))); }));
    return [a, b].map((m) => { const o = new Uint8Array(m.length); for (let i = 0; i < m.length; i++) o[i] = Math.max(0, Math.min(255, Math.round(m[i] * 255))); return o; });
  }
  function load(k, im) { if (TX[k]) return TX[k]; const R = get(k), M = maps(R, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    const ks = Object.keys(TX); if (ks.length >= 3) { const o = ks[0]; TX[o].forEach((x) => gl.deleteTexture(x)); delete TX[o]; } // 폰 메모리: 세 장면까지만
    TX[k] = [tex(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im))].concat(M.map((m) => tex(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, MW, MH, 0, gl.RGBA, gl.UNSIGNED_BYTE, m)))); return TX[k]; }
  function bind() { const x = TX[cur.k], R = get(cur.k); x.forEach((q, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, q); }); gl.uniform1f(U.dk, R.dk ? 1 : 0); gl.uniform1f(U.rv, R.rv ? 1 : 0); }
  const hidden = () => D.hidden || !(W.innerWidth > 0) || D.body.classList.contains('jrbo') || !!D.querySelector('#hl-shelf.on,#hl-trek,.pf-wrap,.jrheal,[data-sx="1"]');
  function frame(now) { raf = 0; if (!cur || dead) return; raf = requestAnimationFrame(frame); if (now - last < gap - 4) return; const dt = now - last; last = now; if (cur.chk++ % 12 === 0) cur.off = hidden(); if (cur.off) return;
    if (dt < 400) { slow = slow * .96 + dt * .04; if (slow > 62 && gap < 60) gap = 66; } // 느린 폰은 초당 15장으로
    t0 += Math.min(dt, 100) / 1000; gl.uniform1f(U.t, t0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (cv && cv.parentNode) cv.remove(); cur = null; }
  let want = null, wt = 0;
  function show(box, k) { if (dead || (want && want.box === box) || (cur && cur.box === box && !want)) return; want = { box: box, k: k }; clearTimeout(wt); wt = setTimeout(go, 260); }
  function go() { const q = want; want = null; if (!q || dead || calm()) return; if (cur && cur.box === q.box) return; const im = q.box.querySelector('img'); if (!im || !get(q.k)) return stop(); if (!im.complete || !im.naturalWidth) { im.addEventListener('load', () => show(q.box, q.k), { once: true }); return; }
    if (!init()) return; try { stop(); cur = { box: q.box, k: q.k, chk: 0, off: false }; load(q.k, im); bind(); gl.viewport(0, 0, IW, IH); gl.uniform1f(U.t, t0); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.style.cssText = im.style.cssText + ';opacity:0;transition:opacity .5s ease'; im.after(cv); requestAnimationFrame(() => requestAnimationFrame(() => { cv.style.opacity = '1'; })); last = 0; raf = requestAnimationFrame(frame); } catch (e) { console.warn('[live]', e && e.message); dead = true; stop(); } }
  W.HLLive = { show: show, stop: stop, on: () => cur && cur.k, dead: () => dead, _step: (s) => { t0 = s; if (cur) { gl.uniform1f(U.t, t0); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv.toDataURL('image/jpeg', .85); } }, _maps: maps, _get: get };
})();

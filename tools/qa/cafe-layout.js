// 3D 카페 배치 검사 (매뉴얼 2·8번): 단계마다 칸 지도로 물건 겹침·손님 길·서빙 점·직원 자리·기본 화분 자리를 확인.
// 쓰는 법: python3 tools/build.py --channel test && node tools/qa/cafe-layout.js
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
 await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await p.goto('file://'+path.resolve(__dirname,'../../.build/out/Cafe.dc.html'));await p.waitForTimeout(800);
 const res=await p.evaluate(()=>{const out=[];
  for(let L=0;L<3;L++){const B=BLAY(L),N=B.N,va=VAL[L],K=(u,v)=>cellKind(L,u,v),bad=(m)=>out.push(`단계${L+1}: ${m}`);
   const T=B.tables,tb=CW.world.table,at=(t,d)=>[t[0]+d[0],t[1]+d[1]];
   T.forEach((t,i)=>T.forEach((s,j)=>{if(i<j&&Math.abs(t[0]-s[0])<1.75&&Math.abs(t[1]-s[1])<1.05)bad(`테이블 ${i+1}·${j+1} 겹침`)}));
   // 12/17 길 찾기(BFS): 문에서 걸을 수 있는 칸(block·out 아님)만 밟아 각 자리 앞(approach)까지 가는 길이 있어야 함
   const st=.1,key=(u,v)=>Math.round(u/st)+','+Math.round(v/st),walk=(u,v)=>{const k=K(u,v);return k!=='block'&&k!=='out'};
   const d0=Math.round((N-1.55)/st)*st,seen=new Set(),q=[[.5,d0]];seen.add(key(.5,d0));/* 격자 위 점에서 시작해야 키가 겹치지 않음 */while(q.length){const [u,v]=q.shift();for(const [du,dv] of [[st,0],[-st,0],[0,st],[0,-st]]){const a=+(u+du).toFixed(2),b=+(v+dv).toFixed(2),k=key(a,b);if(!seen.has(k)&&walk(a,b)){seen.add(k);q.push([a,b])}}}
   const near=(p)=>{for(let du=-.2;du<=.2;du+=.1)for(let dv=-.2;dv<=.2;dv+=.1)if(seen.has(key(p[0]+du,p[1]+dv)))return true;return false};
   T.forEach((t,i)=>{const b=tb.block;if(t[1]+b[2]<BV[1]+1)bad(`테이블 ${i+1}이 카운터 줄에 걸침`);if(t[0]+b[1]>N-.3||t[0]+b[0]<.3||t[1]+b[3]>N-.3)bad(`테이블 ${i+1}이 방 밖`);
    // 손님이 실제로 걷는 길(gRoute): 문 → 입구 기둥 → 걷는 줄 → 자리 앞
    const ap=at(t,tb.approach),ex=ENTU(L),R=[[.5,N-1.55],[ex,N-1.55],[ex,va],[ap[0],va],ap],pts=[];for(let j=1;j<R.length;j++)for(let k=0;k<=20;k++)pts.push([R[j-1][0]+(R[j][0]-R[j-1][0])*k/20,R[j-1][1]+(R[j][1]-R[j-1][1])*k/20]);
    const own=(u,v)=>u>=t[0]+b[0]&&u<=t[0]+b[1]&&v>=t[1]+b[2]&&v<=t[1]+b[3];const blk=pts.filter(([u,v])=>K(u,v)==='block'&&!own(u,v));
    if(blk.length)bad(`테이블 ${i+1} 의자로 가는 길이 막힘 (${blk.length}곳)`);
    if(!near(ap))bad(`테이블 ${i+1} 자리 앞까지 문에서 이어지는 길이 없음(BFS)`);
    const sv=at(t,tb.serve);if(K(...sv)==='block'||sv[1]>N-.1||sv[0]<.1)bad(`테이블 ${i+1} 서빙 점이 막힘/방 밖`);if(!near(sv))bad(`테이블 ${i+1} 서빙 점까지 길이 없음(BFS)`)});
   // 12/17 그리는 순서: 바닥 물건 상자(u0,u1,v0,v1)와 코드가 쓰는 깊이 값(화면 y). 화면에서 겹치고 한 축으로 완전히 앞에 있는 쪽이 깊이 값도 커야 함
   const G=GEO(N),Y=(u,v)=>G.p(u,v)[1],X=(u,v)=>G.p(u,v)[0],objs=[];
   T.forEach((t,i)=>{objs.push({n:`테이블${i+1}`,u0:t[0]-.45,u1:t[0]+.45,v0:t[1]-.45,v1:t[1]+.45,d:Y(t[0]+.45,t[1]+.45)});objs.push({n:`의자${i+1}`,u0:t[0]-1.15,u1:t[0]-.55,v0:t[1]-.3,v1:t[1]+.3,d:Y(t[0]-.55,t[1]+.3)})});
   if(B.show)objs.push({n:'진열장',u0:B.show[0],u1:B.show[0]+1.5,v0:B.show[1],v1:B.show[1]+1,d:Y(B.show[0]+1.5,B.show[1]+1)});
   const sx=o=>[X(o.u0,o.v1),X(o.u1,o.v0)];
   for(const a of objs)for(const c of objs){if(a===c)continue;const [ax0,ax1]=sx(a),[cx0,cx1]=sx(c);if(ax1<=cx0||cx1<=ax0)continue;
    const front=a.u0>=c.u1-1e-6||a.v0>=c.v1-1e-6;if(front&&a.d<=c.d)bad(`그리는 순서: ${a.n}가 ${c.n}보다 앞인데 뒤에 그려짐`)}
   /* 12/21 사장님: 토순이는 카운터 앞에서 기다림 → 카운터 바로 앞 통로 칸이어야 함 */if(B.fix){/* 12/22 고정 진열대: 토순이는 ㄱ자 계산대 앞 띠, 다람쥐는 막히지 않은 칸 */const c=B.fix.ctr;if(!['path','staff'].includes(K(...B.tos))||B.tos[1]<c[1]+c[3]||B.tos[1]>c[1]+c[3]+.7||B.tos[0]<c[0]||B.tos[0]>c[0]+c[2])bad('토순이 자리가 계산대 바로 앞이 아님');if(['block','out'].includes(K(...B.sq)))bad('다람쥐 자리가 막힘')}else{if(K(...B.tos)!=='path'||B.tos[1]<=2.9||B.tos[1]>=3.5||B.tos[0]<B.c0||B.tos[0]>B.c0+B.cL)bad('토순이 자리가 카운터 바로 앞이 아님');if(K(...B.sq)!=='staff')bad('다람쥐 자리가 통로가 아님');}
   if(['block','out'].includes(K(...B.bear)))bad('곰 자리가 막힘');
   if(!fitsFree(L,B.plant[0],B.plant[1],.3))bad(`기본 화분 자리가 자유 칸이 아님 (${B.plant})`);
   const m=B.fix?{}:B.mach;Object.entries(m).forEach(([k,a])=>{const z=BSZ[k];if(a[0]<B.k0-.01||a[0]+z[0]>B.k0+B.kL+.01||a[1]<0||a[1]+z[1]>1.01)bad(`${k} 기계가 작업대 밖`)});
   const ks=Object.entries(m).sort((a,b)=>a[1][0]-b[1][0]);for(let i=1;i<ks.length;i++)if(ks[i-1][1][0]+BSZ[ks[i-1][0]][0]>ks[i][1][0]+.01)bad(`${ks[i-1][0]}·${ks[i][0]} 기계 겹침`);
   if(B.show&&B.show[0]+1.5>N-.3)bad('진열장이 방 밖');}
  return out});
 await b.close();
 if(res.length){console.log('배치 검사 실패:\n'+res.join('\n'));process.exit(1)}console.log('cafe-layout ok (3단계)')})();

// 3D 카페 배치 검사 (매뉴얼 2·8번): 단계마다 칸 지도로 물건 겹침·손님 길·서빙 점·직원 자리·기본 화분 자리를 확인.
// 쓰는 법: python3 tools/build.py --channel test && node tools/qa/cafe-layout.js
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
 await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await p.goto('file://'+path.resolve(__dirname,'../../.build/out/Cafe.dc.html'));await p.waitForTimeout(800);
 const res=await p.evaluate(()=>{const out=[];
  for(let L=0;L<3;L++){const B=BLAY(L),N=B.N,va=VAL[L],K=(u,v)=>cellKind(L,u,v),bad=(m)=>out.push(`단계${L+1}: ${m}`);
   const T=B.tables;
   const isl=i=>L===2&&isBar(i);T.forEach((t,i)=>T.forEach((s,j)=>{if(i<j&&Math.abs(t[0]-s[0])<1.75&&Math.abs(t[1]-s[1])<1.05)bad(`테이블 ${i+1}·${j+1} 겹침`)}));
   T.forEach((t,i)=>{if(t[1]-.5<4.1)bad(`테이블 ${i+1}이 카운터 줄에 걸침`);if(!isl(i)&&(t[0]+.5>N-.3||t[0]-1.2<.3)||t[1]+.5>N-.3)bad(`테이블 ${i+1}이 방 밖`);
    // 문 → 걷는 줄 → 의자까지 길
    /* 12/17 손님 길(gRoute): 문 → 입구 기둥 → 걷는 줄 → 자리 앞 */const ap=isl(i)?[t[0]-.35,t[1]+.95]:[t[0]-.85,t[1]-.72],ex=ENTU(L),R=[[.5,N-1.55],[ex,N-1.55],[ex,va],[ap[0],va],ap],pts=[];for(let j=1;j<R.length;j++)for(let k=0;k<=20;k++)pts.push([R[j-1][0]+(R[j][0]-R[j-1][0])*k/20,R[j-1][1]+(R[j][1]-R[j-1][1])*k/20]);
    const own=(u,v)=>isl(i)?islBlock(t,u,v):u>=t[0]-1.2&&u<=t[0]+.5&&v>=t[1]-.5&&v<=t[1]+.5;const blk=pts.filter(([u,v])=>K(u,v)==='block'&&!own(u,v));
    if(blk.length)bad(`테이블 ${i+1} 의자로 가는 길이 막힘 (${blk.length}곳)`);
    const sv=isl(i)?[t[0]+.55,t[1]+.55]:[t[0]-.2,t[1]+.95];if(K(...sv)==='block'||sv[1]>N-.1||sv[0]<.1)bad(`테이블 ${i+1} 서빙 점이 막힘/방 밖`)});
   if(K(...B.tos)!=='staff')bad('토순이 자리가 통로가 아님');if(K(...B.sq)!=='staff')bad('다람쥐 자리가 통로가 아님');
   if(['block','out'].includes(K(...B.bear)))bad('곰 자리가 막힘');
   if(!fitsFree(L,B.plant[0],B.plant[1],.3))bad(`기본 화분 자리가 자유 칸이 아님 (${B.plant})`);
   const m=B.mach;Object.entries(m).forEach(([k,a])=>{const z=BSZ[k];if(a[0]<B.k0-.01||a[0]+z[0]>B.k0+B.kL+.01||a[1]<0||a[1]+z[1]>1.01)bad(`${k} 기계가 작업대 밖`)});
   const ks=Object.entries(m).sort((a,b)=>a[1][0]-b[1][0]);for(let i=1;i<ks.length;i++)if(ks[i-1][1][0]+BSZ[ks[i-1][0]][0]>ks[i][1][0]+.01)bad(`${ks[i-1][0]}·${ks[i][0]} 기계 겹침`);
   if(B.show&&B.show[0]+1.5>N-.3)bad('진열장이 방 밖');}
  return out});
 await b.close();
 if(res.length){console.log('배치 검사 실패:\n'+res.join('\n'));process.exit(1)}console.log('cafe-layout ok (3단계)')})();

// 영업 문제 3모양 전체 검사: 은행의 모든 문제로 모양마다 만들어 봄. node tools/qa/cafe/q3_check.js [show]
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..','..','..');
const h=fs.readFileSync(path.join(R,'tools/static/Cafe.dc.html'),'utf8');const i=h.indexOf('window.__QB=')+12;let d=0,j=i,q=0;for(;j<h.length;j++){const c=h[j];if(q){if(c==='\\')j++;else if(c==='"')q=0}else if(c==='"')q=1;else if(c==='{')d++;else if(c==='}'&&--d===0)break}
global.window={__QB:JSON.parse(h.slice(i,j+1))};
const Q3=new Function('window',fs.readFileSync(path.join(R,'tools/cafe-src/q3.js'),'utf8')+';return Q3')(window);
const bad=[],cnt={},ex={};
for(const p of ['juE','juH','ckE','ckH','caE','caH'])for(const x of window.__QB[p])for(const s of ['pick','err','order'])for(let n=0;n<12;n++){
 const k=p.slice(0,2),o=Q3.make(k,x,s),id=p+'/'+s+'/'+x[0];
 const made=s==='pick'?o.ans.length===1&&o.opts.length>1&&!o.fix:s==='err'?!!o.fix:o.ans.length>1;const key=p+' '+s;cnt[key]=cnt[key]||[0,0];cnt[key][made?0:1]++;
 const op=o.opts.slice();for(const a of o.ans){const z=op.indexOf(a);if(z<0){bad.push(id+' 정답이 보기에 없음');break}op.splice(z,1)}
 if(o.ans.length===1&&o.opts.filter(a=>a===o.ans[0]).length!==1)bad.push(id+' 정답 조각이 2개');
 if(o.ans.length===1&&new Set(o.opts).size!==o.opts.length&&!o.fix)bad.push(id+' 같은 보기');
 if(k==='ju'&&s==='pick'&&!o.fix&&o.ans.length===1&&new Set(o.opts.map(Q3.key)).size!==o.opts.length)bad.push(id+' 소리가 같은 보기 '+o.opts);
 if(!o.show||/undefined|\u0001/.test(o.show+o.opts))bad.push(id+' 이상한 글자');
 if(n===0)(ex[key]=ex[key]||[]).push([o.ask||o.listen,o.made||o.sent||o.pre||'',o.opts.join(' / '),'=',o.ans.join('+'),o.ex&&s==='err'?o.ex.slice(0,30):'',o.kind||''].join(' | ').replace('\u0001','＿'))}
const N=60000,c={pick:0,err:0,order:0};let l='',rep=0;for(let n=0;n<N;n++){const s=Q3.shape();c[s]++;if(s===l&&s!=='pick')rep++;l=s}
console.log('비율',Object.entries(c).map(([a,b])=>a+' '+(b/N*100).toFixed(1)+'%').join(' · '),'· 틀린곳/순서 연속',rep);
console.log(Object.entries(cnt).map(([a,b])=>a+' '+b[0]+(b[1]?' (다른 모양으로 '+b[1]+')':'')).join('\n'));
console.log('문제',[...new Set(bad)].length,[...new Set(bad)].slice(0,15));
if(process.argv[2]){const n=+process.argv[2]||8;for(const a in ex){console.log('##',a);const v=ex[a];for(let t=0;t<n;t++)console.log('  ',v[Math.floor(Math.random()*v.length)])}}
process.exit(bad.length?1:0);

const fs=require('fs');let s=fs.readFileSync('/home/claude/dev/src/shell/shell.js','utf8');
const cut=n=>{const i=s.indexOf('function '+n+'(');let d=0,j=s.indexOf('{',i);for(let k=j;;k++){if(s[k]==='{')d++;if(s[k]==='}'&&!--d)return s.slice(i,k+1)}};
const strip=x=>x;eval(['tapMake','fxMake','fxMake2','fxMake3'].map(cut).join('\n')+';globalThis.T=tapMake;globalThis.A=fxMake;globalThis.B=fxMake2;globalThis.C=fxMake3');
const c={sampleRate:48000,createBuffer:(a,n)=>{const f=new Float32Array(n);return{getChannelData:()=>f}}};fs.mkdirSync('/home/claude/wx/fx',{recursive:true});
const L={tap:()=>T(c),ok:()=>A(c,'ok')};for(const k of['win','pop','swish','paper','clack','ding'])L[k]=()=>B(c,k);for(const k of['combo','tada','bell','drop'])L[k]=()=>C(c,k);
for(const k in L)fs.writeFileSync('/home/claude/wx/fx/'+k+'.f32',Buffer.from(L[k]().getChannelData(0).buffer));console.log(Object.keys(L)+'');

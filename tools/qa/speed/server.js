// 로컬 측정 서버: gzip, Range, 요청 기록. node server.js <dir> <port> <prefix>
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2'};
exports.serve=(dir,port,prefix='/',o={})=>{const gz=new Map();const log=[];const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(!u.startsWith(prefix)){r.writeHead(404);return r.end();}
 u=u.slice(prefix.length)||'index.html';let f=path.join(dir,u);if(!fs.existsSync(f)&&fs.existsSync(f+'.html'))f+='.html';if(!f.startsWith(dir)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){log.push(['404',u]);r.writeHead(404);return r.end();}
 const h={'content-type':T[path.extname(f)]||(o.type&&o.type(u))||'application/octet-stream','cache-control':(o.cache&&o.cache(u))||'no-cache'};let b=fs.readFileSync(f);log.push([200,u,b.length]);
 const m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||'');if(m){const a=+m[1],z=m[2]?Math.min(+m[2],b.length-1):b.length-1;h['content-range']=`bytes ${a}-${z}/${b.length}`;h['accept-ranges']='bytes';r.writeHead(206,h);return r.end(b.slice(a,z+1));}
 if(/\.(html|js|mjs|css|json|svg)$/.test(f)&&/gzip/.test(q.headers['accept-encoding']||'')){const k=f+fs.statSync(f).mtimeMs;if(!gz.has(k))gz.set(k,zlib.gzipSync(b));b=gz.get(k);h['content-encoding']='gzip';}
 h['content-length']=b.length;r.writeHead(200,h);r.end(b);}).listen(port);s.log=log;return s;};
if(require.main===module)exports.serve(process.argv[2],+process.argv[3],process.argv[4]||'/');

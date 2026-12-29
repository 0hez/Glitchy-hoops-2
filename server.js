// Serves the game and runs the shared park.
const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let f;try{f=path.join(__dirname,path.normalize(decodeURIComponent(req.url.split('?')[0])))}catch{f=''}
 if(f.endsWith(path.sep))f+='index.html';
 fs.stat(f,(err,st)=>{if(err||!st.isFile()||!f.startsWith(__dirname)||/node_modules|[\\/]\./.test(f.slice(__dirname.length))){res.writeHead(404);return res.end('Not found')}
  const head={'Content-Type':types[path.extname(f)]||'application/octet-stream','Accept-Ranges':'bytes'},m=/bytes=(\d+)-(\d*)/.exec(req.headers.range||'');
  let start=0,end=st.size-1,code=200;if(m&&+m[1]<st.size){start=+m[1];if(m[2])end=Math.min(end,+m[2]);code=206;head['Content-Range']=`bytes ${start}-${end}/${st.size}`}
  head['Content-Length']=end-start+1;res.writeHead(code,head);fs.createReadStream(f,{start,end}).pipe(res)})});
const state={t:'state',lock:false,msg:'',banner:''};
const MAX=200,players=new Map();let next=1;
const send=(p,d)=>{if(p&&p.ws.readyState==1&&p.ws.bufferedAmount<1e6)p.ws.send(JSON.stringify(d))};
const endMatch=p=>{const o=players.get(p.opp);p.opp=null;p.spot=null;if(o&&o.opp==p.id){o.opp=null;send(o,{t:'left'})}};
new WebSocketServer({server,maxPayload:16000}).on('connection',ws=>{if(players.size>=MAX)return ws.close();
 const p={id:next++,ws,hello:null,s:null,bad:0};players.set(p.id,p);send(p,state);
 ws.on('message',raw=>{let d;try{d=JSON.parse(raw)}catch{return}if(!d)return;
  if(d.t=='hello'){const first=!p.hello;p.hello={t:'hello',id:p.id,p:d.p,m:d.m};for(const o of players.values())if(o!==p&&o.hello){send(o,p.hello);if(first)send(p,o.hello)}}
  else if(d.t=='admin'){const ok=!!process.env.ADMIN_KEY&&d.key===process.env.ADMIN_KEY;if(!ok){if(++p.bad>5)ws.close();return send(p,{t:'admin',ok})}
   if(d.cmd=='lock'){state.lock=true;state.msg=String(d.text||'Updating, check back soon').slice(0,120)}if(d.cmd=='unlock')state.lock=false;if(d.cmd=='banner')state.banner=String(d.text||'').slice(0,120);
   send(p,{t:'admin',ok,online:players.size});if(d.cmd!='check')for(const o of players.values())send(o,state)}
  else if(d.t=='s')p.s=d.s;
  else if(d.t=='queue'){p.spot=String(d.spot);const o=[...players.values()].find(o=>o!==p&&o.spot===p.spot&&!o.opp);if(o){p.opp=o.id;o.opp=p.id;p.spot=o.spot=null;send(p,{t:'match',opp:o.id});send(o,{t:'match',opp:p.id})}}
  else if(d.t=='unqueue')p.spot=null;
  else if(d.t=='leave')endMatch(p);
  else if(d.t=='won'){send(players.get(p.opp),{t:'won'})}});
 ws.on('error',()=>{});
 ws.on('close',()=>{endMatch(p);players.delete(p.id);for(const o of players.values())send(o,{t:'bye',id:p.id})})});
setInterval(()=>{const list=[...players.values()].filter(p=>p.s).map(p=>[p.id,p.s]);for(const p of players.values())send(p,{t:'all',list:list.filter(([id])=>id!=p.id)})},100);
server.listen(process.env.PORT||8000);

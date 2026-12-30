// Serves the game and runs the shared park.
const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let f;try{f=path.join(__dirname,path.normalize(decodeURIComponent(req.url.split('?')[0])))}catch{f=''}
 if(f.endsWith(path.sep))f+='index.html';
 fs.stat(f,(err,st)=>{if(err||!st.isFile()||!f.startsWith(__dirname)||/node_modules|[\\/]\./.test(f.slice(__dirname.length))){res.writeHead(404);return res.end('Not found')}
  const head={'Content-Type':types[path.extname(f)]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'no-cache'},m=/bytes=(\d+)-(\d*)/.exec(req.headers.range||'');
  let start=0,end=st.size-1,code=200;if(m&&+m[1]<st.size){start=+m[1];if(m[2])end=Math.min(end,+m[2]);code=206;head['Content-Range']=`bytes ${start}-${end}/${st.size}`}
  head['Content-Length']=end-start+1;res.writeHead(code,head);fs.createReadStream(f,{start,end}).pipe(res)})});
// rev stays 0 until the admin changes something, so the admin's device can restore settings after a restart
const state={t:'state',rev:0,lock:false,msg:'',banner:'',cfg:{},gift:null};
const text=v=>String(v||'').slice(0,120);
const apply=(cmd,d)=>{
 if(cmd=='lock'){state.lock=true;state.msg=text(d.text)}else if(cmd=='unlock')state.lock=false;else if(cmd=='banner')state.banner=text(d.text);
 else if(cmd=='world')state.world={weather:['clear','sunset','night','rain','snow'].includes(d.weather)?d.weather:'clear',court:/^#[0-9a-f]{6}$/i.test(d.court)?d.court:''};
 else if(cmd=='ui'&&d.ui&&JSON.stringify(d.ui).length<12000)state.ui=d.ui;
 else if(cmd=='body'&&/^([a-z0-9]{8,32}|\*)$/.test(d.uid)){const all={...state.bodies},b=d.body&&Object.fromEntries(['heightCm','weightKg','wingspanCm','shoulder'].map(k=>[k,+d.body[k]]));
  if(b&&!Object.values(b).every(Number.isFinite))return false;
  if(d.uid=='*')state.bodies=b?{'*':b}:{};else{if(b)all[d.uid]=b;else delete all[d.uid];if(Object.keys(all).length>300)return false;state.bodies=all}}
 else if(cmd=='cfg'&&d.cfg&&typeof d.cfg=='object')state.cfg=d.cfg;
 else if(cmd=='gift'&&d.amount>0)state.gift={id:Date.now(),amount:Math.min(100000,Math.round(d.amount))};
 else if(cmd=='restore'&&!state.rev&&d.saved){const s=d.saved;Object.assign(state,{lock:!!s.lock,msg:text(s.msg),banner:text(s.banner),cfg:s.cfg||{},world:s.world,ui:s.ui,bodies:s.bodies,gift:s.gift||null})}
 else return false;state.rev++;return true};
const roster=()=>[...players.values()].filter(p=>p.hello).map(p=>({name:String(p.hello.p?.name||'Player').slice(0,14),at:p.opp?'in a match':p.s?'on '+String(p.s.map).slice(0,12):'in menus'}));
const MAX=200,players=new Map();let next=1;
const send=(p,d)=>{if(p&&p.ws.readyState==1&&p.ws.bufferedAmount<1e6)p.ws.send(JSON.stringify(d))};
// got next: one game per court, first in line plays next, the player who stayed on keeps the court
const held=new Map();let seq=0;
const hold=(p,spot)=>held.set(spot,{id:p.id,until:Date.now()+8000});
const line=s=>[...players.values()].filter(p=>p.spot===s&&!p.opp).sort((a,b)=>a.qt-b.qt);
const taken=s=>[...players.values()].some(p=>p.opp&&p.court===s);
function pair(s){if(taken(s))return;const w=line(s),h=held.get(s);let a=w[0],b=w[1];
 if(h&&h.until>Date.now()){a=w.find(p=>p.id===h.id);b=w.find(p=>p!==a)}
 if(!a||!b)return;held.delete(s);a.opp=b.id;b.opp=a.id;a.court=b.court=s;a.spot=b.spot=null;send(a,{t:'match',opp:b.id,host:true});send(b,{t:'match',opp:a.id})}
const endMatch=p=>{const o=players.get(p.opp);p.opp=null;p.spot=null;if(o&&o.opp==p.id){o.opp=null;hold(o,o.court);send(o,{t:'left'})}};
const unhold=p=>{for(const[s,h]of held)if(h.id===p.id)held.delete(s)};
new WebSocketServer({server,maxPayload:100000}).on('connection',ws=>{if(players.size>=MAX)return ws.close();
 const p={id:next++,ws,hello:null,s:null,bad:0};players.set(p.id,p);send(p,state);
 ws.on('message',raw=>{let d;try{d=JSON.parse(raw)}catch{return}if(!d)return;
  if(d.t=='hello'){const first=!p.hello;const uid=String(d.uid||''),b=state.bodies?.[uid]||state.bodies?.['*'];if(b&&d.p){d.p.body={...d.p.body,...b};send(p,{t:'body',uid,body:b})}
   p.hello={t:'hello',id:p.id,uid,p:d.p,m:d.m};for(const o of players.values())if(o!==p&&o.hello){send(o,p.hello);if(first)send(p,o.hello)}}
  else if(d.t=='admin'){const ok=!!process.env.ADMIN_KEY&&d.key===process.env.ADMIN_KEY;if(!ok){if(++p.bad>5)ws.close();return send(p,{t:'admin',ok})}
   p.admin=true;const changed=apply(d.cmd,d);
   if(changed&&d.cmd=='body'){for(const o of players.values()){if(d.body)send(o,{t:'body',uid:d.uid,body:(state.bodies[d.uid])});if(d.body&&o.hello&&(d.uid=='*'||o.hello.uid==d.uid))o.hello.p={...o.hello.p,body:{...o.hello.p?.body,...d.body}}}send(p,state)}
   else if(changed)for(const o of players.values())send(o,state);
   send(p,{t:'admin',ok,cmd:d.cmd,changed,online:players.size,players:roster()})}
  else if(d.t=='s')p.s=d.s;
  else if(d.t=='queue'){if(state.lock&&!p.admin)return;const spot=String(d.spot);if(p.spot!==spot){p.spot=spot;p.qt=++seq}pair(spot)}
  else if(d.t=='r')send(players.get(p.opp),{t:'r',d:d.d});
  else if(d.t=='unqueue'){p.spot=null;unhold(p)}
  else if(d.t=='leave')endMatch(p);
  else if(d.t=='won'){const o=players.get(p.opp);if(o&&o.opp==p.id){send(o,{t:'won'});hold(p,p.court);o.opp=p.opp=null}}});
 ws.on('error',()=>{});
 ws.on('close',()=>{endMatch(p);unhold(p);players.delete(p.id);for(const o of players.values())send(o,{t:'bye',id:p.id})})});
setInterval(()=>{const all=[...players.values()],list=all.filter(p=>p.s).map(p=>[p.id,p.s]),busy=[...new Set(all.filter(p=>p.opp).map(p=>p.court).concat([...held].filter(([,h])=>h.until>Date.now()).map(([s])=>s)))];
 for(const p of all)send(p,{t:'all',list:list.filter(([id])=>id!=p.id),busy,pos:p.spot?line(p.spot).indexOf(p)+1:0})},100);
server.listen(process.env.PORT||8000);

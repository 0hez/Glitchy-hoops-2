// Serves the game and runs the shared park.
const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://x');
 if(u.pathname=='/api/song'&&req.method=='POST')return upload(req,res,u);
 if(u.pathname=='/api/poses')return posesApi(req,res);
 const song=/^\/songs\/([a-f0-9]{16})$/.exec(u.pathname);if(song)return play(req,res,song[1]);let f;try{f=path.join(__dirname,path.normalize(decodeURIComponent(req.url.split('?')[0])))}catch{f=''}
 if(f.endsWith(path.sep))f+='index.html';
 fs.stat(f,(err,st)=>{if(err||!st.isFile()||!f.startsWith(__dirname)||/node_modules|[\\/]\./.test(f.slice(__dirname.length))){res.writeHead(404);return res.end('Not found')}
  const head={'Content-Type':types[path.extname(f)]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'no-cache'},m=/bytes=(\d+)-(\d*)/.exec(req.headers.range||'');
  let start=0,end=st.size-1,code=200;if(m&&+m[1]<st.size){start=+m[1];if(m[2])end=Math.min(end,+m[2]);code=206;head['Content-Range']=`bytes ${start}-${end}/${st.size}`}
  head['Content-Length']=end-start+1;res.writeHead(code,head);fs.createReadStream(f,{start,end}).pipe(res)})});
// rev stays 0 until the admin changes something, so the admin's device can restore settings after a restart
const state={t:'state',rev:0,lock:false,msg:'',banner:'',cfg:{},gift:null};
// ---------- permanent storage: Upstash Redis if its two variables are set, otherwise files in DATA_DIR
const crypto=require('crypto'),URL_=process.env.UPSTASH_REDIS_REST_URL,TOKEN=process.env.UPSTASH_REDIS_REST_TOKEN,DIR=process.env.DATA_DIR||path.join(__dirname,'.data');
const redis=async cmd=>{const r=await fetch(URL_,{method:'POST',headers:{Authorization:'Bearer '+TOKEN},body:JSON.stringify(cmd),signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error('storage '+r.status);return(await r.json()).result};
const read=async k=>{if(URL_)return JSON.parse(await redis(['GET','ghh:'+k]));try{return JSON.parse(await fs.promises.readFile(path.join(DIR,k+'.json'),'utf8'))}catch(e){if(e.code=='ENOENT')return null;throw e}};
const write=async(k,v)=>{if(URL_)return redis(['SET','ghh:'+k,JSON.stringify(v)]);await fs.promises.mkdir(DIR,{recursive:true});const f=path.join(DIR,k+'.json');await fs.promises.writeFile(f+'.tmp',JSON.stringify(v));await fs.promises.rename(f+'.tmp',f)};
let loaded=false,timer=null;
// songs the owner uploads, stored in pieces
const remove=async k=>{if(URL_)return redis(['DEL','ghh:'+k]);await fs.promises.rm(path.join(DIR,k+'.json'),{force:true})},cache=new Map(),PIECE=700000;
function upload(req,res,u){const done=(code,o)=>{if(res.headersSent)return;res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(o))};
 let key='';try{key=decodeURIComponent(req.headers['x-admin-key']||'')}catch{}
 if(!process.env.ADMIN_KEY||key!==process.env.ADMIN_KEY){req.resume();return done(403,{err:'Wrong admin key'})}
 const parts=[];let size=0;req.on('data',c=>{size+=c.length;if(size>10e6){done(413,{err:'Song is over 10 MB'});req.destroy()}else parts.push(c)});
 req.on('end',async()=>{try{const b=Buffer.concat(parts),id=crypto.randomBytes(8).toString('hex'),n=Math.ceil(b.length/PIECE);if(!n)return done(400,{err:'Empty file'});
   for(let i=0;i<n;i++)await write('song_'+id+'_'+i,b.subarray(i*PIECE,(i+1)*PIECE).toString('base64'));await write('song_'+id,{n});
   done(200,{src:'songs/'+id,title:(u.searchParams.get('title')||'Song').slice(0,60),artist:''})}catch(e){console.error(e.message);done(500,{err:'Could not store the song'})}})}
const fetchSong=async id=>{const m=await read('song_'+id);if(!m)throw Error('missing');const parts=[];for(let i=0;i<m.n;i++)parts.push(Buffer.from(await read('song_'+id+'_'+i),'base64'));return Buffer.concat(parts)};
async function play(req,res,id){try{if(!cache.has(id)){cache.set(id,fetchSong(id));if(cache.size>12)cache.delete(cache.keys().next().value)}
  const b=await cache.get(id),m=/bytes=(\d+)-(\d*)/.exec(req.headers.range||''),head={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes'};
  let start=0,end=b.length-1,code=200;if(m&&+m[1]<b.length){start=+m[1];if(m[2])end=Math.min(end,+m[2]);code=206;head['Content-Range']=`bytes ${start}-${end}/${b.length}`}
  head['Content-Length']=end-start+1;res.writeHead(code,head);res.end(b.subarray(start,end+1))}catch{cache.delete(id);res.writeHead(404);res.end('Not found')}}
const dropSong=async src=>{const id=src.slice(6),m=await read('song_'+id);if(!m)return;cache.delete(id);for(let i=0;i<m.n;i++)await remove('song_'+id+'_'+i);await remove('song_'+id)};
// one saved MyCourt per player. Only the device that made it (or the admin) can change it.
async function court(p,d){const id=String(d.uid||'');if(!/^[a-z0-9]{8,32}$/.test(id))return;const k='court_'+id,c=await read(k)||{h:'',lists:{}};
 const out=()=>({t:'court',uid:id,lists:c.lists,cur:c.cur});if(d.op!='set')return send(p,out());
 const h=crypto.createHash('sha256').update(String(d.secret||'')).digest('hex'),admin=!!process.env.ADMIN_KEY&&d.key===process.env.ADMIN_KEY;
 if(!admin&&(!d.secret||(c.h&&c.h!==h)))return;if(!c.h&&!admin)c.h=h;
 const i=d.idx|0;if(i<0||i>9||!Array.isArray(d.list))return;const list=cleanProps(d.list);if(!list||JSON.stringify(list).length>20000)return;c.lists[i]=list;if(Number.isInteger(d.cur))c.cur=d.cur;
 await write(k,c);for(const o of players.values())if(o!==p&&o.hello)send(o,out())}
const cleanProps=a=>a.length<=150&&a.filter(o=>o&&/^[A-Za-z ]{1,20}$/.test(o.t)&&[o.x,o.z,o.s,o.r].every(Number.isFinite)&&/^#[0-9a-f]{6}$/i.test(o.c)).map(({t,x,z,r,s,c})=>({t,x:Math.round(x*100)/100,z:Math.round(z*100)/100,r:(r|0)&3,s:Math.min(4,Math.max(.3,s)),c}));
const flush=async()=>{clearTimeout(timer);timer=null;if(!loaded)return;try{await write('state',state)}catch(e){console.error(e.message);keep()}};
const keep=()=>{if(!timer)timer=setTimeout(flush,2000)};
const load=async()=>{try{const s=await read('state');if(s)Object.assign(state,s);loaded=true;state.durable=!!(URL_||process.env.DATA_DIR);
  if(!state.durable)console.warn('No permanent storage set up: saves can be lost on restart');for(const p of players.values())send(p,state)}
 catch(e){console.error('Could not load saves:',e.message);setTimeout(load,15000)}};
// player accounts: username + password. The password is stored only as a salted hash, devices keep a random token.
const sha=v=>crypto.createHash('sha256').update(v).digest('hex'),scrypt=(pw,salt)=>new Promise((ok,no)=>crypto.scrypt(pw,salt,32,(e,k)=>e?no(e):ok(k.toString('hex'))));
const NAME=/^[A-Za-z0-9][A-Za-z0-9 ._'-]{1,10}[A-Za-z0-9]$/,keyOf=n=>'acct_'+sha(n.toLowerCase()),fails=new Map();let queue=Promise.resolve();
const clean=d=>{const e=Object.entries(d||{});return e.length<=40&&JSON.stringify(d||{}).length<=60000&&e.every(([n,v])=>/^ghh[.-][\w.-]{1,30}$/.test(n)&&typeof v=='string')?d:null};
async function account(p,d){const reply=o=>send(p,{t:'saved',op:d.op,...o}),no=err=>reply({ok:false,err});
 if(!loaded)return no('The server is starting. Try again in a moment.');
 const name=String(d.name||'').trim(),pass=String(d.pass||'');if(!NAME.test(name))return no('Username: 3 to 12 letters or numbers.');
 const k=keyOf(name),a=await read(k),token=crypto.randomBytes(24).toString('hex');
 if(d.op=='signup'){if(pass.length<4||pass.length>64)return no('Password: at least 4 characters.');if(a)return no('That username is taken.');
  if((p.made=(p.made||0)+1)>3)return no('Too many new accounts. Try later.');
  const salt=crypto.randomBytes(16).toString('hex');await write(k,{name,salt,hash:await scrypt(pass,salt),tokens:[sha(token)],data:{}});return reply({ok:true,name,token})}
 if(d.op=='login'){const f=fails.get(k)||{n:0,until:0};if(f.until>Date.now()||(p.tries=(p.tries||0)+1)>12)return no('Too many tries. Wait 10 minutes.');
  if(!a||await scrypt(pass,a.salt)!==a.hash){if(++f.n>=5){f.n=0;f.until=Date.now()+600000}fails.set(k,f);return no('Wrong username or password.')}
  fails.delete(k);a.tokens=[...a.tokens,sha(token)].slice(-5);await write(k,a);return reply({ok:true,name:a.name,token,data:a.data})}
 if(!a||!a.tokens.includes(sha(String(d.token||''))))return reply({ok:false,auth:true,err:'Please log in again.'});
 if(d.op=='check')return reply({ok:true});
 if(d.op=='save'){const data=clean(d.data);if(!data)return no('Save too big.');a.data=data;await write(k,a);return reply({ok:true})}
 if(d.op=='rename'){const next=String(d.next||'').trim();if(!NAME.test(next))return no('Username: 3 to 12 letters or numbers.');
  const nk=keyOf(next);if(nk!=k&&await read(nk))return no('That username is taken.');
  await write(nk,{...a,name:next});if(nk!=k)await write(k,null);return reply({ok:true,name:next})}}
const playerSave=(p,d)=>{queue=queue.then(()=>account(p,d)).catch(e=>{console.error(e.message);send(p,{t:'saved',op:d.op,ok:false,err:'Could not reach storage. Try again.'})})};
const text=v=>String(v||'').slice(0,120);
const apply=(cmd,d)=>{
 if(cmd=='lock'){state.lock=true;state.msg=text(d.text)}else if(cmd=='unlock')state.lock=false;else if(cmd=='banner')state.banner=text(d.text);
 else if(cmd=='world')state.world={weather:['clear','sunset','night','rain','snow'].includes(d.weather)?d.weather:'clear',court:/^#[0-9a-f]{6}$/i.test(d.court)?d.court:''};
 else if(cmd=='ui'&&d.ui&&JSON.stringify(d.ui).length<12000)state.ui=d.ui;
 else if(cmd=='body'&&/^([a-z0-9]{8,32}|\*)$/.test(d.uid)){const all={...state.bodies},b=d.body&&Object.fromEntries(['heightCm','weightKg','wingspanCm','shoulder'].map(k=>[k,+d.body[k]]));
  if(b&&!Object.values(b).every(Number.isFinite))return false;
  if(d.uid=='*')state.bodies=b?{'*':b}:{};else{if(b)all[d.uid]=b;else delete all[d.uid];if(Object.keys(all).length>300)return false;state.bodies=all}}
 else if(cmd=='props'&&/^[a-z0-9_]{1,16}$/i.test(d.map)&&Array.isArray(d.list)&&d.list.length<=150){
  const list=d.list.filter(o=>o&&/^[A-Za-z ]{1,20}$/.test(o.t)&&[o.x,o.z,o.s,o.r].every(Number.isFinite)&&/^#[0-9a-f]{6}$/i.test(o.c)).map(({t,x,z,r,s,c})=>({t,x:Math.round(x*100)/100,z:Math.round(z*100)/100,r:(r|0)&3,s:Math.min(4,Math.max(.3,s)),c}));
  const all={...state.props,[d.map]:list};if(Object.keys(all).length>20||JSON.stringify(all).length>60000)return false;state.props=all}
 else if(cmd=='cfg'&&d.cfg&&typeof d.cfg=='object')state.cfg=d.cfg;
 else if(cmd=='npc'&&d.npc&&typeof d.npc=='object'){const ids=Object.keys(d.npc.cleared||{}).filter(k=>/^[a-z0-9_]{1,16}:[A-Za-z0-9 ]{1,24}$/i.test(k)).slice(0,80);state.npc={n:Math.max(0,Math.min(16,d.npc.n|0)),cleared:Object.fromEntries(ids.map(k=>[k,1]))}}
 else if(cmd=='music'){
  if(d.list!==null&&!(Array.isArray(d.list)&&d.list.length<=60&&d.list.every(t=>t&&/^(music\d+\.mp3|songs\/[a-f0-9]{16})$/.test(t.src))))return false;
  const next=d.list&&d.list.map(t=>({src:t.src,title:String(t.title||'Song').slice(0,60),artist:String(t.artist||'').slice(0,60)}));
  for(const t of state.music||[])if(t.src.startsWith('songs/')&&!next?.some(n=>n.src==t.src))dropSong(t.src).catch(e=>console.error(e.message));
  state.music=next}
 else if(cmd=='gift'&&d.amount>0)state.gift={id:Date.now(),amount:Math.min(100000,Math.round(d.amount))};
 else if(cmd=='restore'&&!state.rev&&d.saved){const s=d.saved;Object.assign(state,{lock:!!s.lock,msg:text(s.msg),banner:text(s.banner),cfg:s.cfg||{},world:s.world,ui:s.ui,bodies:s.bodies,props:s.props,npc:s.npc,gift:s.gift||null})}
 else return false;state.rev++;keep();return true};
const roster=()=>[...players.values()].filter(p=>p.hello).map(p=>({name:String(p.hello.p?.name||'Player').slice(0,14),at:p.opp?'in a match':p.s?'on '+String(p.s.map).slice(0,12):'in menus'}));
const MAX=200,players=new Map();let next=1;
const send=(p,d)=>{if(p&&p.ws.readyState==1&&p.ws.bufferedAmount<(d.t=='all'||d.d?.H?32768:1e6))p.ws.send(JSON.stringify(d))};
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
  else if(d.t=='acct')playerSave(p,d);
  else if(d.t=='s')p.s=d.s;
  else if(d.t=='chat'){const text=String(d.text||'').trim().slice(0,80),now=Date.now();if(!p.hello||!text||now-(p.said||0)<700)return;p.said=now;for(const o of players.values())send(o,{t:'chat',id:p.id,you:o===p,text})}
  else if(d.t=='court')queue=queue.then(()=>court(p,d)).catch(e=>console.error(e.message));
  else if(d.t=='who')send(p,{t:'who',list:[...players.values()].filter(o=>o.hello).map(o=>{const s=o.s,map=String(s?.map||''),mc=map.startsWith('mc:');
    return{id:o.id,you:o===p,id:o.id,uid:o.hello.uid,name:String(o.hello.p?.name||'Player').slice(0,14),match:!!o.opp,mc:mc?map.slice(3):null,park:s?.pk&&!mc?{map,x:+s.x||0,z:+s.z||0}:null,playing:!!s}})});
  else if(d.t=='queue'){if(state.lock&&!p.admin)return;const spot=String(d.spot);if(p.spot!==spot){p.spot=spot;p.qt=++seq}pair(spot)}
  else if(d.t=='r')send(players.get(p.opp),{t:'r',d:d.d});
  else if(d.t=='unqueue'){p.spot=null;unhold(p)}
  else if(d.t=='leave')endMatch(p);
  else if(d.t=='won'){const o=players.get(p.opp);if(o&&o.opp==p.id){send(o,{t:'won'});hold(p,p.court);o.opp=p.opp=null}}});
 ws.on('error',()=>{});
 ws.on('close',()=>{endMatch(p);unhold(p);players.delete(p.id);for(const o of players.values())send(o,{t:'bye',id:p.id})})});
setInterval(()=>{const all=[...players.values()],list=all.filter(p=>p.s).map(p=>[p.id,p.s]),busy=[...new Set(all.filter(p=>p.opp).map(p=>p.court).concat([...held].filter(([,h])=>h.until>Date.now()).map(([s])=>s)))];
 for(const p of all)send(p,{t:'all',list:list.filter(([id])=>id!=p.id),busy,pos:p.spot?line(p.spot).indexOf(p)+1:0})},100);
process.on('SIGTERM',()=>flush().finally(()=>process.exit(0)));
load().finally(()=>server.listen(process.env.PORT||8000));

// ---------- Motion Pause poses: anyone can read, only the admin key can publish
async function posesApi(req,res){const done=(c,o)=>{res.writeHead(c,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(o))};
 try{if(req.method!='POST')return done(200,await read('poses')||{});
  let key='';try{key=decodeURIComponent(req.headers['x-admin-key']||'')}catch{}
  if(!process.env.ADMIN_KEY||key!==process.env.ADMIN_KEY){req.resume();return done(403,{})}
  let body='';for await(const c of req){body+=c;if(body.length>20000)return done(413,{})}
  const d=JSON.parse(body);if(d.check)return done(200,{ok:true});const all=await read('poses')||{};all[String(d.move).slice(0,60)]=d.parts;await write('poses',all);done(200,{ok:true})
 }catch{done(500,{})}}

'use strict';
// Live server console, banners, the update lock, and prices the admin can change for everyone.
(()=>{
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
const read=k=>{try{return JSON.parse(get(k))}catch{return null}};
const css=document.createElement('style');css.textContent=`#banner{z-index:995!important}
#lock{z-index:998!important;background:#77777799!important;backdrop-filter:grayscale(1) brightness(.6);-webkit-backdrop-filter:grayscale(1) brightness(.6);text-transform:uppercase;gap:12px!important}
#lock .pad{font-size:88px;line-height:1}#lock .big{font:900 44px 'Big Shoulders Display',system-ui;letter-spacing:3px;text-shadow:0 3px 8px #000}#lock .note{font-size:15px;text-transform:none}
#devp #adm div{display:block}#devp #adm .line{display:flex;align-items:center;gap:8px;margin:4px 0}#adm .line span{flex:1}
#devp #adm input[type=number]{width:90px;margin:0;flex:none}#adm summary{padding:8px 0;font-weight:800}
#adm .live{background:#0008;border-radius:8px;padding:8px;margin:8px 0;white-space:pre-wrap}
#adm .log{max-height:110px;overflow:auto;font:12px ui-monospace,monospace;opacity:.85}
#devp #adm button{display:block;width:100%;margin:6px 0}`;document.head.append(css);

// ---------- prices and rewards ----------
const G=window.GHH,copy=o=>JSON.parse(JSON.stringify(o));
const clothes=Object.entries(DATA.clothing).flatMap(([slot,items])=>Object.entries(items).filter(([id,it])=>!it.drip).map(([id,it])=>({key:slot+'.'+id,it,def:it.price||0})));
const DEF={point:25,chargeClothes:false,looks:[...G.PRICE],need:[...G.NEED],earn:{basket:10,green:15,win:500,career:250},clothes:Object.fromEntries(clothes.map(c=>[c.key,c.def]))};
const num=(v,d,lo=0)=>Number.isFinite(v)?clamp(Math.round(v),lo,100000):d;
function applyCfg(c={}){
 const C={point:num(c.point,DEF.point,1),chargeClothes:!!c.chargeClothes,looks:DEF.looks.map((d,i)=>num(c.looks?.[i],d)),need:DEF.need.map((d,i)=>num(c.need?.[i],d)),
  earn:Object.fromEntries(Object.entries(DEF.earn).map(([k,d])=>[k,num(c.earn?.[k],d)])),clothes:Object.fromEntries(clothes.map(x=>[x.key,num(c.clothes?.[x.key],x.def)]))};
 window.CFG=C;C.looks.forEach((v,i)=>G.PRICE[i]=v);C.need.forEach((v,i)=>G.NEED[i]=v);for(const x of clothes)x.it.price=C.clothes[x.key]}
applyCfg(read('ghh-cfg')||{});

// ---------- lock and banner, what every player sees ----------
let key=get('ghh-admin')||'',ok=false,pending=!!key,last={},online=0,draft=null;
const banner=el('div',{id:'banner',hidden:true}),note=el('div',{className:'note'}),pin=el('div',{id:'pin',hidden:true});
const lock=el('div',{id:'lock',hidden:true},el('div',{className:'pad',textContent:'🔒'}),el('div',{className:'big',textContent:'Updating'}),note,
 el('button',{type:'button',className:'row2',textContent:'Developer',onclick:()=>{const k=prompt('Admin key');if(k){key=k;cmd('check')}}}));
document.body.append(banner,lock,pin);
const locked=()=>!!last.lock&&!ok&&!pending;
function toMenu(){if(game.mode!='menu'){$('leave').click();if(game.mode!='menu')$('leave').click()}
 else if(!$('panel').hidden)$('back').click();
 $('mk')?.remove();$('gate')?.remove();document.querySelector('.k2')?.remove();if($('roster'))$('roster').hidden=true}
function paint(){banner.hidden=!last.banner;banner.textContent=last.banner||'';lock.hidden=!locked();note.textContent=last.msg||'';
 if(locked())toMenu();
 pin.hidden=!(ok&&get('ghh-pin'));pin.textContent='Online: '+online;live.textContent=!ok?'Connect with your admin key to see what is live.':
  `Game: ${last.lock?'🔒 LOCKED for everyone but you':'🔓 open'}\nBanner players see: ${last.banner||'(none)'}\n${last.lock&&last.msg?'Lock message: '+last.msg+'\n':''}Online now: ${online}`}
addEventListener('keydown',e=>{if(locked()){e.stopImmediatePropagation();e.preventDefault()}},true);
setInterval(()=>{if(locked())toMenu()},300);

// ---------- the console ----------
const log=el('div',{className:'log'}),status=el('b',{textContent:key?'● Connecting…':'● Not connected'}),live=el('div',{className:'live'}),who=el('div');
const say=t=>{log.prepend(el('div',{textContent:new Date().toLocaleTimeString()+'  '+t}));while(log.children.length>30)log.lastChild.remove()};
let waiting=0;
function cmd(c,extra={}){
 if(!key){status.textContent='● Type your admin key first';return}
 if(!window.net.ready()){if(c!='check'){say('✗ Not sent: no connection to the server');flash('Not connected')}return}
 if(!waiting)waiting=setTimeout(()=>{waiting=0;status.textContent='● No answer from the server';say('✗ No answer. Is the new server.js deployed?')},5000);
 window.net.send({t:'admin',key,cmd:c,...extra})}
const btn=(t,f)=>el('button',{type:'button',textContent:t,onclick:f});
const keyIn=el('input',{type:'password',placeholder:'Admin key'}),msgIn=el('input',{placeholder:'Message for players',maxLength:120}),giftIn=el('input',{type:'number',placeholder:'VC',min:1});
const message=()=>msgIn.value.trim();
const prices=el('div');
function field(label,value,set){return el('div',{className:'line'},el('span',{textContent:label}),el('input',{type:'number',min:0,value,'aria-label':label,oninput:e=>{if(e.target.value!=='')set(+e.target.value)}}))}
const group=(t,...k)=>el('details',{},el('summary',{textContent:t}),...k);
function drawPrices(){const d=draft=copy(window.CFG),charge=el('input',{type:'checkbox',checked:d.chargeClothes,onchange:e=>d.chargeClothes=e.target.checked});charge.style.cssText='width:22px;height:22px;flex:none';
 prices.replaceChildren(
  group('Skin version prices (VC)',...d.looks.slice(1).map((v,i)=>field('Version '+(i+2),v,n=>d.looks[i+1]=n))),
  group('Clothes prices (VC)',el('div',{className:'line'},el('span',{textContent:'Charge your own player for clothes'}),charge),...clothes.map(x=>field(x.it.name,d.clothes[x.key],n=>d.clothes[x.key]=n))),
  group('Attribute points',field('VC per point',d.point,n=>d.point=n)),
  group('VC players earn',...[['basket','Made basket'],['green','Green make'],['win','Win'],['career','MyCAREER win']].map(([k,t])=>field(t,d.earn[k],n=>d.earn[k]=n))),
  group('REP needed to unlock players',...d.need.slice(1).map((v,i)=>field(CHARS[G.ORDER[i+1]],v,n=>d.need[i+1]=n))))}
const adm=el('div',{id:'adm'},el('div',{textContent:'● LIVE SERVER CONSOLE'}),status,keyIn,
 btn('Connect',()=>{key=keyIn.value.trim()||key;status.textContent='● Connecting…';if(!window.net.ready()){status.textContent='● No connection to the server';say('✗ Not connected yet, try again');window.net.connect();return}cmd('check',{ask:1});say('Connecting…')}),
 btn('Log out of admin',()=>{key='';ok=false;pending=false;put('ghh-admin',null);status.textContent='● Logged out';who.replaceChildren();paint()}),
 live,msgIn,
 btn('Send banner',()=>message()?cmd('banner',{text:message()}):say('✗ Type a message first')),
 btn('Clear banner',()=>cmd('banner',{text:''})),
 btn('🔒 Lock game',()=>{if(confirm('Lock the game for everyone but you?'))cmd('lock',{text:message()})}),
 btn('🔓 Unlock game',()=>cmd('unlock')),
 group('Give everyone VC',giftIn,btn('Send gift',()=>{const n=Math.round(+giftIn.value);if(n>0&&confirm(`Give every player ${n} VC?`))cmd('gift',{amount:n})})),
 group('Prices and rewards',prices,btn('Save prices for everyone',()=>cmd('cfg',{cfg:draft})),btn('Back to default prices',()=>{if(confirm('Reset every price and reward?'))cmd('cfg',{cfg:DEF})})),
 group('Players online',who),
 btn('Pin or unpin online count',()=>{put('ghh-pin',get('ghh-pin')?'':'1');paint()}),
 group('Activity log',log));
log.parentElement.open=true;drawPrices();
const pane=$('devp');new MutationObserver(()=>{if(pane.dataset.w!='login'&&pane.children.length&&!pane.contains(adm))pane.prepend(adm)}).observe(pane,{childList:true,attributes:true});
const DONE={banner:()=>(msgIn.value='',0)||last.banner?'✓ Banner is live: "'+last.banner+'"':'✓ Banner cleared',lock:()=>'✓ Game LOCKED for everyone but you',unlock:()=>'✓ Game unlocked',
 cfg:()=>'✓ Prices saved for everyone',gift:()=>'✓ Sent '+last.gift?.amount+' VC to everyone',restore:()=>'✓ Server restarted: your settings were put back'};
const restore=()=>{const s=read('ghh-live');if(ok&&last.rev===0&&s)cmd('restore',{saved:s})};
window.onServer=d=>{
 if(d.t=='state'){last=d;
  applyWorld(d.world);
  if(d.rev){applyCfg(d.cfg);put('ghh-cfg',JSON.stringify(d.cfg));
   if(ok)put('ghh-live',JSON.stringify(d));
   if(d.gift&&get('ghh-gift')!=String(d.gift.id)){put('ghh-gift',d.gift.id);const n=num(d.gift.amount,0);profile.vc+=n;saveProfile();header();flash('+'+n+' VC gift','#ffd23f')}}
  else restore();
 }else{clearTimeout(waiting);waiting=0;pending=false;const first=!ok;ok=d.ok;
  if(!ok){key='';put('ghh-admin',null);status.textContent='● Wrong key (or ADMIN_KEY is not set in Render)';say('✗ Wrong admin key');flash('Wrong admin key')}
  else{put('ghh-admin',key);keyIn.value='';status.textContent='● Connected ✓';online=d.online;
   who.replaceChildren(...(d.players||[]).map(p=>el('div',{textContent:p.name+' · '+p.at})));
   if(first){say('✓ Connected to the server');flash('Admin connected ✓','#3ddc6e');if(last.rev)put('ghh-live',JSON.stringify(last))}
   if(d.changed){if(d.cmd=='cfg')setTimeout(drawPrices);const t=DONE[d.cmd]?.();if(t){say(t);flash(t.slice(2).split(':')[0],'#3ddc6e')}}
   restore()}}
 paint()};
setInterval(()=>{if(key&&(ok||pending))cmd('check')},1500);
// ---------- world settings everyone sees, plus the owner's MOD button on every screen ----------
let world={weather:'clear',court:''},seen='';
const base=Object.fromEntries(Object.entries(DATA.courts).map(([k,c])=>[k,JSON.stringify(c)]));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function paintWorld(id){for(const[k,c]of Object.entries(DATA.courts)){const o=JSON.parse(base[k]);Object.assign(c,o);
  if(world.court){c.floorA=rgb(world.court);c.floorB=rgb(world.court).map(v=>v*.8)}
  if(world.weather=='night')Object.assign(c,{night:1,sunColor:[.25,.3,.55]});if(world.weather=='sunset')c.sunColor=[1,.45,.2];if(world.weather=='rain'||world.weather=='snow')c.sunColor=[.5,.55,.65]}
 setCourt(id)}
let here='city';const realSet=setCourt;window.setCourt=id=>{here=id;realSet(id)};
function applyWorld(w){const s=JSON.stringify(w||null);if(!w||s==seen)return;seen=s;world=w;const keep=here;paintWorld(keep)}
const sky=document.body.appendChild(el('canvas',{id:'wx'}));sky.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;background:none';
const drops=Array.from({length:160},()=>[Math.random(),Math.random(),.5+Math.random()]);
(function fall(t){requestAnimationFrame(fall);const w=world.weather,on=w=='rain'||w=='snow';sky.hidden=!on;if(!on)return;const W=sky.width=innerWidth,H=sky.height=innerHeight,x=sky.getContext('2d');x.strokeStyle='#bcd6ff99';x.fillStyle='#fffc';
 for(const[a,b,s]of drops){const y=(b+t/1000*s*(w=='rain'?1.4:.12))%1*H,px=a*W+(w=='snow'?Math.sin(t/700+b*9)*12:0);x.beginPath();if(w=='rain'){x.moveTo(px,y);x.lineTo(px-3,y+16*s);x.stroke()}else{x.arc(px,y,2*s,0,7);x.fill()}}})(0);
const tint=el('input',{type:'color',value:'#b83a2e'}),text=el('input',{placeholder:'Banner message',maxLength:120});
const send=patch=>cmd('world',{...world,...patch});
const clearBtn=btn('',()=>{const i=window.nearCourt?.()??-1;if(i>=0){window.clearCourt(i);clearLabel()}});
const clearLabel=()=>{const i=window.nearCourt?.()??-1;clearBtn.disabled=i<0;clearBtn.textContent=i<0?'Clear court (walk up to one)':(window.courtCleared(i)?'Bring NPCs back: ':'Clear NPCs: ')+window.parkApi.C[i][0]};
setInterval(clearLabel,300);
let fly=null,rise=0;
const hold=(t,v)=>{const b=btn(t,()=>{});b.style.cssText='width:64px;height:48px;touch-action:none';b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);rise=v};b.onpointerup=b.onpointercancel=()=>rise=0;return b};
const lift=document.body.appendChild(el('div',{hidden:true},hold('▲',1),hold('▼',-1),btn('Land',()=>land())));lift.style.cssText='position:fixed;right:10px;bottom:260px;z-index:40;display:flex;flex-direction:column;gap:8px';
const land=()=>{fly=null;rise=0;lift.hidden=true;lift.style.display='none'};land();
const flyBtn=btn('Fly around',()=>{if(game.mode!='mypark')return flash('Fly works in My Park');fly=[me.x,6,me.z+6];lift.hidden=false;lift.style.display='flex';panel.hidden=true;panel.style.display='none'});
let aim=[0,0,-1];const flyCam=cameraGoal;cameraGoal=()=>{const g=flyCam();if(!fly||game.mode!='mypark')return g;aim=norm(sub(g.look,g.eye));return{eye:[...fly],look:add(fly,aim,6),shift:[0,0],stiff:14}};
const walk=update;update=dt=>{if(!fly)return walk(dt);if(game.mode!='mypark'){land();return walk(dt)}
 const l=hypot(aim[0],aim[2])||1,fx_=aim[0]/l,fz=aim[2]/l,v=14*dt,x=input.x,y=input.y;
 fly=[clamp(fly[0]+(-y*fx_-x*fz)*v,-60,60),clamp(fly[1]+rise*9*dt,1,50),clamp(fly[2]+(-y*fz+x*fx_)*v,-40,80)];
 input.x=input.y=0;walk(dt);input.x=x;input.y=y};
const part=(title,...k)=>el('section',{},el('h4',{textContent:title}),el('div',{className:'mgrid'},...k));
const songs=el('div',{className:'msongs'}),drawSongs=()=>songs.replaceChildren(...(window.MUSIC?window.MUSIC.controls(drawSongs):[]));
const show_=on=>{panel.hidden=!on;if(on)drawSongs()};
const ICON={clear:'☀️ Day',sunset:'🌇 Sunset',night:'🌙 Night',rain:'🌧 Rain',snow:'❄️ Snow'};
const panel=el('div',{id:'modsheet',hidden:true},el('div',{className:'mhead'},el('b',{textContent:'MOD TOOLS'}),btn('✕',()=>show_(false))),
 part('Weather for everyone (saved)',...Object.entries(ICON).map(([w,t])=>btn(t,()=>send({weather:w})))),
 part('Court color',el('label',{},'Pick ',tint),btn('Set color',()=>send({court:tint.value})),btn('Default color',()=>send({court:''}))),
 part('Park',flyBtn,clearBtn),
 part('Players',text,btn('📣 Send banner',()=>cmd('banner',{text:text.value.trim()})),btn('Clear banner',()=>cmd('banner',{text:''})),btn('🔒 Lock game',()=>{if(confirm('Lock the game for everyone but you?'))cmd('lock',{text:text.value.trim()})}),btn('🔓 Unlock',()=>cmd('unlock'))),
 el('section',{},el('h4',{textContent:'Sound system (everyone)'}),songs));
const mod=btn('🛡 MOD',()=>{if(!key){const k=prompt('Admin key');if(!k)return;key=k;pending=true;cmd('check');return}show_(panel.hidden)});mod.id='modbtn';
const dock=document.body.appendChild(el('div',{},mod));document.body.append(panel);
document.head.appendChild(el('style')).textContent=`#modbtn{height:36px;padding:0 14px;border-radius:18px;border:1px solid #c084fc;background:#150f28e6;color:#fff;font:900 13px system-ui}
#modsheet{position:fixed;z-index:2147483000;left:6px;right:6px;bottom:calc(env(safe-area-inset-bottom,0px) + 6px);max-width:460px;margin:0 auto;max-height:68vh;overflow-y:auto;box-sizing:border-box;padding:0 12px 12px;border-radius:20px;border:1px solid #c084fc;background:#100c1ef7;color:#fff;font:600 13px system-ui}#modsheet[hidden]{display:none}
#modsheet .mhead{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;padding:10px 0;background:#100c1e;font-size:15px}
#modsheet h4{margin:12px 0 6px;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#c9b6ff}
#modsheet .mgrid{display:grid;grid-template-columns:1fr 1fr;gap:6px}#modsheet button{min-height:42px;padding:6px 10px;border:1px solid #ffffff26;border-radius:12px;background:#ffffff14;color:#fff;font:700 13px system-ui;touch-action:manipulation}#modsheet button:disabled{opacity:.45}
#modsheet input[type=color]{width:46px;height:34px;vertical-align:middle}#modsheet input:not([type=color]):not([type=file]){grid-column:1/-1;min-height:40px;box-sizing:border-box;padding:0 10px;border-radius:10px;border:1px solid #ffffff33;background:#0006;color:#fff;font-size:16px}
#modsheet label{display:flex;gap:8px;align-items:center}#modsheet .msongs>*{display:block;width:100%;margin:5px 0;box-sizing:border-box;text-align:left}`;
dock.style.cssText='position:fixed;right:8px;top:calc(env(safe-area-inset-top,0px) + 6px);z-index:2147483000';
window.sendWorld=w=>{if(key)send({weather:w})};
setInterval(()=>{const on=get('ghh-admin')||location.hash=='#owner';dock.style.display=on?'block':'none';if(!on&&!panel.hidden)panel.hidden=true},300);
paint();
})();

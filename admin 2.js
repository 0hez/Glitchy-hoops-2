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
const clothes=Object.entries(DATA.clothing).flatMap(([slot,items])=>Object.entries(items).map(([id,it])=>({key:slot+'.'+id,it,def:it.price||0})));
const DEF={point:25,chargeClothes:false,looks:[...G.PRICE],need:[...G.NEED],earn:{basket:5,green:15,win:150,career:250},clothes:Object.fromEntries(clothes.map(c=>[c.key,c.def]))};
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
 $('mk')?.remove();$('courts')?.remove();$('gate')?.remove();document.querySelector('.k2')?.remove();if($('roster'))$('roster').hidden=true}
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
paint();
})();
